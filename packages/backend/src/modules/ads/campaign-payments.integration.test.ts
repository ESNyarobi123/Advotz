import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  listCampaigns,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import { createAdvertiser } from "./advertisers.service.js";
import { createAdDiscount, createAdProduct } from "./pricing.service.js";
import {
  recordCampaignPayment,
  refundCampaignPayment,
} from "./campaign-payments.service.js";

const auth = new AuthService();
let adminId: string;
let advertiserId: string;
let campaignId: string;

const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

async function journalBalanced(sourceKey: string) {
  const journal = await prisma.journal.findUnique({
    where: { sourceKey },
    include: { lines: true },
  });
  expect(journal).not.toBeNull();
  const debits = journal!.lines.reduce((sum, line) => sum + line.debitTzs, 0n);
  const credits = journal!.lines.reduce(
    (sum, line) => sum + line.creditTzs,
    0n,
  );
  expect(debits).toBe(credits);
  return journal!;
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
    key: "test-banner",
    name: "Test banner",
    channel: "CAPTIVE_PORTAL",
    premiumSurchargeBps: 0,
    partnerDiscountBps: 0,
    commissionEligible: true,
    maxInventory: null,
    active: true,
    sortOrder: 0,
    rates: [{ durationDays: 30, priceTzs: 30_000n, active: true }],
  });

  const advertiser = await createAdvertiser(adminId, {
    name: "Kimara Coffee",
    contactName: null,
    phone: null,
    email: null,
    notes: "",
    active: true,
  });
  advertiserId = advertiser.id;

  const campaign = await createCampaign(adminId, {
    name: "Paid campaign",
    status: "DRAFT",
    placements: ["ads.banner"],
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: null,
    endsAt: null,
    commercial: {
      advertiserId,
      productKey: "test-banner",
      durationDays: 30,
      premium: false,
      partnerResellerId: null,
      voucherCode: null,
    },
  } as never);
  campaignId = campaign.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("campaign payments", () => {
  it("refuses to activate a priced campaign before payment", async () => {
    await expect(
      setCampaignStatus(adminId, campaignId, "ACTIVE", "go live"),
    ).rejects.toThrow(/Record the campaign payment/);
  });

  it("records the payment in cash and deferred revenue", async () => {
    const payment = await recordCampaignPayment(adminId, campaignId, {
      method: "MOBILE_MONEY",
      reference: "MPESA-123",
    });
    expect(payment.amountTzs).toBe("30000");
    expect(payment.state).toBe("CONFIRMED");

    await journalBalanced(`ad_payment:${payment.id}`);

    await expect(
      recordCampaignPayment(adminId, campaignId, {
        method: "CASH",
        reference: null,
      }),
    ).rejects.toThrow(/already been paid/);

    const [campaign] = await listCampaigns();
    expect(campaign!.paymentState).toBe("PAID");
  });

  it("recognises revenue when the campaign goes live", async () => {
    await setCampaignStatus(adminId, campaignId, "ACTIVE", "approved");
    const payment = await prisma.adCampaignPayment.findFirstOrThrow({
      where: { campaignId },
    });
    expect(payment.recognizedAt).not.toBeNull();
    await journalBalanced(`ad_revenue:${payment.id}`);
  });

  it("refunds the payment and pauses the campaign", async () => {
    const refunded = await refundCampaignPayment(
      adminId,
      campaignId,
      "advertiser changed plans",
    );
    expect(refunded.state).toBe("REFUNDED");

    const campaign = await prisma.adCampaign.findUniqueOrThrow({
      where: { id: campaignId },
    });
    expect(campaign.status).toBe("PAUSED");

    const payment = await prisma.adCampaignPayment.findFirstOrThrow({
      where: { campaignId },
    });
    await journalBalanced(`ad_refund:${payment.id}`);
  });

  it("lets a fully credited campaign go live without cash", async () => {
    await createAdDiscount(adminId, {
      name: "Free launch credit",
      code: null,
      kind: "PERCENTAGE",
      valueBps: 10_000,
      amountTzs: null,
      eligibility: "ALL",
      channels: [],
      startsAt: null,
      endsAt: null,
      maxUses: null,
      maxDiscountTzs: null,
      stackable: false,
      isCredit: true,
      active: true,
    });

    const advertiser = await createAdvertiser(adminId, {
      name: "Credited Business",
      contactName: null,
      phone: null,
      email: null,
      notes: "",
      active: true,
    });
    const campaign = await createCampaign(adminId, {
      name: "Credited campaign",
      status: "DRAFT",
      placements: ["ads.banner"],
      creative,
      targeting: { resellerIds: [], siteIds: [] },
      startsAt: null,
      endsAt: null,
      commercial: {
        advertiserId: advertiser.id,
        productKey: "test-banner",
        durationDays: 30,
        premium: false,
        partnerResellerId: null,
        voucherCode: null,
      },
    } as never);
    expect(campaign.cashDueTzs).toBe("0");
    expect(campaign.creditAppliedTzs).toBe("30000");
    expect(campaign.paymentState).toBe("CREDIT_ONLY");

    const live = await setCampaignStatus(
      adminId,
      campaign.id,
      "ACTIVE",
      "free launch",
    );
    expect(live.status).toBe("ACTIVE");

    // No cash journal exists for a credit-only campaign.
    const journals = await prisma.journal.count({
      where: { sourceType: "ad_payment" },
    });
    expect(journals).toBe(1);
  });

  it("leaves house campaigns unbilled", async () => {
    const house = await createCampaign(adminId, {
      name: "House campaign",
      status: "ACTIVE",
      placements: ["ads.banner"],
      creative,
      targeting: { resellerIds: [], siteIds: [] },
      startsAt: null,
      endsAt: null,
      commercial: null,
    } as never);
    expect(house.paymentState).toBe("NOT_BILLABLE");
  });
});
