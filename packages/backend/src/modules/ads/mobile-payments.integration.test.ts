import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { FakePaymentProvider } from "@advo/payments";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { setPaymentProviderForTests } from "../../common/providers.js";
import { AuthService } from "../auth/auth.service.js";
import { applyPaymentOutcome } from "../payments/payments.service.js";
import {
  createCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import { createAdvertiser } from "./advertisers.service.js";
import { createAdProduct } from "./pricing.service.js";
import {
  checkAdPaymentAttempt,
  startCampaignMobilePayment,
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

const payer = {
  phoneNumber: "+255712345678",
  firstName: "Amina",
  lastName: "Juma",
  email: "amina@example.com",
};

async function pricedCampaign(name: string) {
  return createCampaign(adminId, {
    name,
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
}

beforeAll(async () => {
  await resetTestDatabase();
  setPaymentProviderForTests(new FakePaymentProvider());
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
  const campaign = await pricedCampaign("Mobile paid campaign");
  campaignId = campaign.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertising mobile payments", () => {
  it("sends one prompt and returns the same open attempt on retry", async () => {
    const first = await startCampaignMobilePayment(adminId, campaignId, payer);
    expect(first.state).toBe("PENDING");
    expect(first.providerReference).not.toBeNull();

    const again = await startCampaignMobilePayment(adminId, campaignId, payer);
    expect(again.id).toBe(first.id);
  });

  it("confirms the payment from the provider's completed outcome", async () => {
    const attempt = await prisma.adPaymentAttempt.findFirstOrThrow({
      where: { campaignId },
    });
    const outcome = await applyPaymentOutcome({
      providerAccountId: attempt.providerAccountId,
      reference: attempt.providerReference!,
      status: "completed",
      amountTzs: 30_000n,
      currency: "TZS",
      source: "webhook",
    });
    expect(outcome.kind).toBe("applied");

    const payment = await prisma.adCampaignPayment.findFirstOrThrow({
      where: { campaignId, state: "CONFIRMED" },
    });
    expect(payment.amountTzs).toBe(30_000n);
    expect(payment.method).toBe("MOBILE_MONEY");

    const refreshed = await prisma.adPaymentAttempt.findUniqueOrThrow({
      where: { id: attempt.id },
    });
    expect(refreshed.state).toBe("COMPLETED");
    expect(refreshed.paymentId).toBe(payment.id);
    expect(
      await prisma.journal.findUnique({
        where: { sourceKey: `ad_payment:${payment.id}` },
      }),
    ).not.toBeNull();
  });

  it("records a duplicate webhook only once", async () => {
    const attempt = await prisma.adPaymentAttempt.findFirstOrThrow({
      where: { campaignId },
    });
    const outcome = await applyPaymentOutcome({
      providerAccountId: attempt.providerAccountId,
      reference: attempt.providerReference!,
      status: "completed",
      amountTzs: 30_000n,
      currency: "TZS",
      source: "webhook",
    });
    expect(outcome.kind).toBe("duplicate");
    expect(
      await prisma.adCampaignPayment.count({
        where: { campaignId, state: "CONFIRMED" },
      }),
    ).toBe(1);
  });

  it("lets the paid campaign go live and rejects a changed amount", async () => {
    const live = await setCampaignStatus(adminId, campaignId, "ACTIVE", "paid");
    expect(live.status).toBe("ACTIVE");

    const second = await pricedCampaign("Mismatch campaign");
    const attempt = await startCampaignMobilePayment(adminId, second.id, payer);
    const mismatched = await applyPaymentOutcome({
      providerAccountId: (
        await prisma.adPaymentAttempt.findUniqueOrThrow({
          where: { id: attempt.id },
        })
      ).providerAccountId,
      reference: attempt.providerReference!,
      status: "completed",
      amountTzs: 20_000n,
      currency: "TZS",
      source: "webhook",
    });
    expect(mismatched.kind).toBe("mismatch");
    expect(
      (
        await prisma.adPaymentAttempt.findUniqueOrThrow({
          where: { id: attempt.id },
        })
      ).state,
    ).toBe("NEEDS_REVIEW");

    await expect(
      setCampaignStatus(adminId, second.id, "ACTIVE", "not paid"),
    ).rejects.toThrow(/Record the campaign payment/);
  });

  it("reconciles through the provider lookup", async () => {
    const third = await pricedCampaign("Lookup campaign");
    const attempt = await startCampaignMobilePayment(adminId, third.id, payer);
    // The fake provider reports the request as pending until it is completed.
    const checked = await checkAdPaymentAttempt(adminId, attempt.id);
    expect(checked.state).toBe("PENDING");
  });
});
