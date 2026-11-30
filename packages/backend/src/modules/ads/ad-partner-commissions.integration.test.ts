import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import { accountBalance, resellerAccount } from "../ledger/ledger.service.js";
import { createCampaign } from "../subscriptions/campaigns.service.js";
import { createAdProduct } from "./pricing.service.js";
import {
  accrueAdPartnerCommission,
  adPartnerCommissionSummary,
  createAdPartnerPolicy,
  listAdPartnerCommissions,
  partnerCommissionDashboard,
  partnerStatement,
  partnerStatementCsv,
  releaseDueAdPartnerCommissions,
  resolveAdPartnerCode,
  setAdPartnerCode,
} from "./ad-partner-commissions.service.js";
import {
  recordCampaignPayment,
  refundCampaignPayment,
} from "./campaign-payments.service.js";

const auth = new AuthService();
let adminId: string;
let advertiserId: string;
let partnerAId: string;
let partnerBId: string;
let campaignAId: string;
let campaignBId: string;
let campaignCId: string;
let paymentAId: string;
let paymentBId: string;
let paymentCId: string;

const DAY = 86_400_000;
const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

async function makePartner(businessName: string, slug: string) {
  const owner = await prisma.user.create({
    data: {
      role: "RESELLER",
      email: `${slug}@advo.test`,
      name: businessName,
      passwordHash: "not-used",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
    },
  });
  return prisma.reseller.create({
    data: {
      ownerUserId: owner.id,
      businessName,
      slug,
      registrationSource: "ADMIN",
      status: "ACTIVE",
    },
  });
}

async function makeCampaign(
  name: string,
  partnerResellerId: string,
): Promise<string> {
  const campaign = await createCampaign(adminId, {
    name,
    status: "DRAFT",
    placements: ["ads.banner"],
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: null,
    endsAt: null,
    commercial: {
      advertiserId,
      productKey: "captive-banner",
      durationDays: 30,
      premium: false,
      partnerResellerId,
      partnerCode: null,
      voucherCode: null,
    },
  } as never);
  return campaign.id;
}

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;

  await createAdProduct(adminId, {
    key: "captive-banner",
    name: "Captive Portal banner",
    channel: "CAPTIVE_PORTAL",
    premiumSurchargeBps: 0,
    partnerDiscountBps: 0,
    commissionEligible: true,
    maxInventory: null,
    active: true,
    sortOrder: 0,
    rates: [{ durationDays: 30, priceTzs: 30_000n, active: true }],
  });

  const advertiser = await prisma.advertiser.create({
    data: { name: "Kimara Coffee", email: "amina@kimara.test" },
  });
  advertiserId = advertiser.id;

  partnerAId = (await makePartner("Partner A", "partner-a")).id;
  partnerBId = (await makePartner("Partner B", "partner-b")).id;
  await setAdPartnerCode(adminId, partnerBId, "MBEZI-AD");

  // Partner-specific rule wins over the later global one for partner A.
  await createAdPartnerPolicy(adminId, {
    name: "Partner A 20%",
    partnerResellerId: partnerAId,
    productKey: null,
    mode: "PERCENTAGE",
    basisPoints: 2_000,
    fixedTzs: null,
    holdDays: 0,
    active: true,
    effectiveFrom: new Date(Date.now() - DAY),
    effectiveTo: null,
  });
  // Global fallback for any other partner, held for 30 days.
  await createAdPartnerPolicy(adminId, {
    name: "Default 10% held",
    partnerResellerId: null,
    productKey: null,
    mode: "PERCENTAGE",
    basisPoints: 1_000,
    fixedTzs: null,
    holdDays: 30,
    active: true,
    effectiveFrom: new Date(Date.now() - DAY),
    effectiveTo: null,
  });

  campaignAId = await makeCampaign("Partner A campaign", partnerAId);
  campaignBId = await makeCampaign("Partner B campaign", partnerBId);

  const paymentA = await recordCampaignPayment(adminId, campaignAId, {
    method: "CASH",
    reference: "PAY-A",
  });
  paymentAId = paymentA.id;
  const paymentB = await recordCampaignPayment(adminId, campaignBId, {
    method: "CASH",
    reference: "PAY-B",
  });
  paymentBId = paymentB.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertising partner commissions", () => {
  it("accrues the most specific policy and releases a zero-day hold", async () => {
    const accrual = await prisma.adPartnerCommission.findUniqueOrThrow({
      where: { paymentId: paymentAId },
    });
    expect(accrual.partnerResellerId).toBe(partnerAId);
    expect(accrual.baseTzs).toBe(30_000n);
    expect(accrual.amountTzs).toBe(6_000n);
    expect(accrual.state).toBe("AVAILABLE");
    expect(accrual.releasedAt).not.toBeNull();

    expect(
      await accountBalance(
        prisma,
        resellerAccount(partnerAId, "RESELLER_PAYABLE"),
      ),
    ).toBe(6_000n);
  });

  it("holds a 30-day commission off the withdrawable balance", async () => {
    const accrual = await prisma.adPartnerCommission.findUniqueOrThrow({
      where: { paymentId: paymentBId },
    });
    expect(accrual.amountTzs).toBe(3_000n);
    expect(accrual.state).toBe("PENDING_HOLD");
    expect(
      await accountBalance(
        prisma,
        resellerAccount(partnerBId, "RESELLER_PAYABLE"),
      ),
    ).toBe(0n);
    expect(
      await accountBalance(
        prisma,
        resellerAccount(partnerBId, "RESELLER_COMMISSION_PENDING"),
      ),
    ).toBe(3_000n);
  });

  it("reverses accrual and ledger when the payment is refunded", async () => {
    await refundCampaignPayment(adminId, campaignAId, "advertiser cancelled");
    const accrual = await prisma.adPartnerCommission.findUniqueOrThrow({
      where: { paymentId: paymentAId },
    });
    expect(accrual.state).toBe("REVERSED");
    expect(accrual.reversalReason).toBe("advertiser cancelled");
    expect(
      await accountBalance(
        prisma,
        resellerAccount(partnerAId, "RESELLER_PAYABLE"),
      ),
    ).toBe(0n);
    expect(
      await accountBalance(
        prisma,
        resellerAccount(partnerAId, "RESELLER_COMMISSION_PENDING"),
      ),
    ).toBe(0n);
  });

  it("releases held commissions once the hold has elapsed", async () => {
    const released = await releaseDueAdPartnerCommissions(
      new Date(Date.now() + 31 * DAY),
    );
    expect(released).toBeGreaterThanOrEqual(1);
    const accrual = await prisma.adPartnerCommission.findUniqueOrThrow({
      where: { paymentId: paymentBId },
    });
    expect(accrual.state).toBe("AVAILABLE");
    expect(
      await accountBalance(
        prisma,
        resellerAccount(partnerBId, "RESELLER_PAYABLE"),
      ),
    ).toBe(3_000n);
  });

  it("resolves a referral code and stores the partner on a new sale", async () => {
    const resolved = await resolveAdPartnerCode("mbezi-ad");
    expect(resolved.resellerId).toBe(partnerBId);

    const campaign = await createCampaign(adminId, {
      name: "Code referral",
      status: "DRAFT",
      placements: ["ads.banner"],
      creative,
      targeting: { resellerIds: [], siteIds: [] },
      startsAt: null,
      endsAt: null,
      commercial: {
        advertiserId,
        productKey: "captive-banner",
        durationDays: 30,
        premium: false,
        partnerResellerId: null,
        partnerCode: "mbezi-ad",
        voucherCode: null,
      },
    } as never);
    campaignCId = campaign.id;
    expect(campaign.partnerResellerId).toBe(partnerBId);

    const paymentC = await recordCampaignPayment(adminId, campaignCId, {
      method: "CASH",
      reference: "PAY-C",
    });
    paymentCId = paymentC.id;
    const accrual = await prisma.adPartnerCommission.findFirst({
      where: { campaignId: campaignCId },
    });
    expect(accrual?.partnerResellerId).toBe(partnerBId);
    expect(accrual?.amountTzs).toBe(3_000n);
    expect(accrual?.state).toBe("PENDING_HOLD");
  });

  it("does not accrue twice for the same payment", async () => {
    const before = await prisma.adPartnerCommission.count();
    const payment = await prisma.adCampaignPayment.findUniqueOrThrow({
      where: { id: paymentCId },
    });
    const campaign = await prisma.adCampaign.findUniqueOrThrow({
      where: { id: campaignCId },
    });
    const duplicate = await prisma.$transaction((tx) =>
      accrueAdPartnerCommission(
        tx,
        {
          id: campaign.id,
          name: campaign.name,
          partnerResellerId: campaign.partnerResellerId,
          productKey: campaign.productKey,
        },
        {
          id: payment.id,
          amountTzs: payment.amountTzs,
          receivedAt: payment.receivedAt,
        },
      ),
    );
    expect(duplicate).toBeNull();
    expect(await prisma.adPartnerCommission.count()).toBe(before);
  });

  it("summarises pending and available commission", async () => {
    const summary = await adPartnerCommissionSummary();
    expect(summary.pendingTzs).toBe("3000");
    expect(summary.availableTzs).toBe("3000");
    expect(summary.reversedTzs).toBe("6000");
    expect(summary.partners).toBe(2);
    expect(summary.count).toBe(3);

    const rows = await listAdPartnerCommissions({ days: 30 });
    expect(rows.length).toBe(3);
    expect(rows[0]?.partnerName).toBeTruthy();
  });

  it("shows each partner only their own code, referrals and totals", async () => {
    const b = await partnerCommissionDashboard(partnerBId);
    expect(b.partner.code).toBe("MBEZI-AD");
    expect(b.totals).toMatchObject({
      pendingTzs: "3000",
      availableTzs: "3000",
      reversedTzs: "0",
      commissionCount: 2,
    });
    expect(b.referrals).toHaveLength(2);
    expect(
      b.referrals.every((row) => row.commissionState !== null),
    ).toBe(true);
    expect(b.commissions.every((row) => row.partnerResellerId === partnerBId)).toBe(
      true,
    );

    const a = await partnerCommissionDashboard(partnerAId);
    expect(a.partner.code).toBeNull();
    expect(a.totals).toMatchObject({
      pendingTzs: "0",
      availableTzs: "0",
      reversedTzs: "6000",
      commissionCount: 1,
    });
    expect(a.referrals.map((row) => row.campaignId)).toEqual([campaignAId]);
    expect(a.commissions[0]?.partnerResellerId).toBe(partnerAId);
  });
});

describe("partner payout statement", () => {
  it("summarises releases, reversals and completed withdrawals by month", async () => {
    const destination = await prisma.payoutDestination.create({
      data: {
        ownerType: "RESELLER",
        ownerId: partnerAId,
        recipientName: "Partner A",
        phone: "+255700000000",
        verifiedAt: new Date(),
      },
    });
    const now = new Date();
    const requested = new Date(now.getTime() - 5 * DAY);
    await prisma.withdrawal.create({
      data: {
        ownerType: "RESELLER",
        ownerId: partnerAId,
        destinationId: destination.id,
        destinationSnapshot: {},
        amountTzs: 1_500n,
        providerFeeTzs: 0n,
        platformFeeTzs: 0n,
        totalDebitTzs: 1_500n,
        feeQuoteSnapshot: {},
        quotedAt: requested,
        state: "COMPLETED",
        requestIdempotencyKey: "statement-1",
        createdAt: requested,
      },
    });
    await prisma.withdrawal.create({
      data: {
        ownerType: "RESELLER",
        ownerId: partnerAId,
        destinationId: destination.id,
        destinationSnapshot: {},
        amountTzs: 2_000n,
        providerFeeTzs: 0n,
        platformFeeTzs: 0n,
        totalDebitTzs: 2_000n,
        feeQuoteSnapshot: {},
        quotedAt: now,
        state: "REJECTED",
        requestIdempotencyKey: "statement-2",
        createdAt: now,
      },
    });

    const statement = await partnerStatement(partnerAId, 6);
    expect(statement.partner).toMatchObject({
      resellerId: partnerAId,
      businessName: "Partner A",
      code: null,
    });
    expect(statement.months).toHaveLength(6);

    const monthKey = `${now.getUTCFullYear()}-${String(
      now.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    expect(statement.months[0]).toMatchObject({
      month: monthKey,
      releasedTzs: "6000",
      reversedTzs: "6000",
      withdrawnTzs: "1500",
      netTzs: "-1500",
      entries: 4,
    });
    expect(
      statement.entries.map((row) => row.kind).sort(),
    ).toEqual([
      "COMMISSION_RELEASE",
      "COMMISSION_REVERSAL",
      "WITHDRAWAL",
      "WITHDRAWAL",
    ]);
    expect(
      statement.entries.find((row) => row.state === "COMPLETED")?.amountTzs,
    ).toBe("1500");
    expect(
      statement.entries.find((row) => row.state === "REJECTED")?.amountTzs,
    ).toBe("2000");
  });

  it("keeps each partner's statement to their own wallet", async () => {
    const b = await partnerStatement(partnerBId, 6);
    expect(b.entries.filter((row) => row.kind === "WITHDRAWAL")).toEqual([]);
    expect(
      b.entries.every((row) => row.kind !== "COMMISSION_REVERSAL"),
    ).toBe(true);
  });

  it("exports the statement as CSV", async () => {
    const { filename, csv } = await partnerStatementCsv(partnerAId, 6);
    expect(filename).toMatch(/^advo-partner-statement-\d{4}-\d{2}\.csv$/);
    expect(csv.split("\n")[0]).toBe(
      "month,date,type,reference,amount_tzs,state",
    );
    expect(csv).toContain("COMMISSION_RELEASE");
    expect(csv).toContain("COMMISSION_REVERSAL");
    expect(csv).toContain("WITHDRAWAL");
    expect(csv).toContain(",COMPLETED");
  });
});
