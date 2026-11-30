import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import { createCampaign } from "../subscriptions/campaigns.service.js";
import { createAdProduct } from "./pricing.service.js";
import {
  advertiserCampaignAnalytics,
  advertiserDashboard,
  advertiserPaymentAttempts,
  advertiserRenewalQuote,
  renewAdvertiserCampaign,
} from "./advertiser.service.js";

const auth = new AuthService();
let adminId: string;
let advertiserUserId: string;
let advertiserId: string;
let otherUserId: string;
let otherAdvertiserId: string;
let campaignId: string;
let otherCampaignId: string;

const now = new Date("2026-12-01T09:00:00Z");
const DAY = 86_400_000;

const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

/** A real OTP ticket for an email, exactly as the signup form obtains one. */
async function verifiedTicket(email: string) {
  const start = await auth.requestRegistrationOtp({
    email,
    role: "ADVERTISER",
  });
  if (!("devOtp" in start) || !start.devOtp) {
    throw new Error("Test OTP was not exposed");
  }
  const ticket = await auth.verifyRegistrationOtp({
    email,
    role: "ADVERTISER",
    code: start.devOtp,
  });
  return ticket.verificationToken;
}

async function campaignFor(
  ownerAdvertiserId: string,
  name: string,
  status: "ACTIVE" | "PAUSED" | "DRAFT" | "ENDED",
) {
  return createCampaign(adminId, {
    name,
    status,
    placements: ["ads.banner"],
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: new Date(now.getTime() - 40 * DAY),
    endsAt: new Date(now.getTime() - 10 * DAY),
    commercial: {
      advertiserId: ownerAdvertiserId,
      productKey: "captive-banner",
      durationDays: 30,
      premium: false,
      partnerResellerId: null,
      voucherCode: null,
    },
  } as never);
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

  // A record Advo staff entered before the business registered.
  const staffRow = await prisma.advertiser.create({
    data: {
      name: "Kimara Coffee",
      contactName: "Amina Juma",
      email: "amina@kimara.test",
      phone: "+255712345678",
      createdByUserId: adminId,
    },
  });
  advertiserId = staffRow.id;

  const registration = await auth.registerAdvertiser({
    businessName: "Kimara Coffee",
    contactName: "Amina Juma",
    email: "amina@kimara.test",
    phone: "+255712345678",
    password: "AdvertiserPass1",
    acceptTerms: true,
    verificationToken: await verifiedTicket("amina@kimara.test"),
  });
  advertiserUserId = registration.userId;
  expect(registration.advertiserId).toBe(advertiserId);
  expect(registration.claimed).toBe(true);

  const other = await auth.registerAdvertiser({
    businessName: "Mbezi Bites",
    contactName: "Juma Ally",
    email: "juma@mbezi.test",
    phone: "+255712999888",
    password: "AdvertiserPass2",
    acceptTerms: true,
    verificationToken: await verifiedTicket("juma@mbezi.test"),
  });
  otherUserId = other.userId;
  otherAdvertiserId = other.advertiserId;

  campaignId = (await campaignFor(advertiserId, "Coffee banner", "PAUSED")).id;
  otherCampaignId = (
    await campaignFor(otherAdvertiserId, "Bites banner", "PAUSED")
  ).id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertiser self-service", () => {
  it("claims the staff-entered record instead of duplicating it", async () => {
    const rows = await prisma.advertiser.findMany({
      where: { email: "amina@kimara.test" },
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.id).toBe(advertiserId);
    expect(rows[0]?.userId).toBe(advertiserUserId);
    expect(rows[0]?.verifiedAt).not.toBeNull();
    expect(rows[0]?.registrationSource).toBeNull();
  });

  it("refuses a second account on the same email", async () => {
    await expect(
      auth.registerAdvertiser({
        businessName: "Kimara Coffee 2",
        contactName: "Someone Else",
        email: "amina@kimara.test",
        phone: "+255712000111",
        password: "AdvertiserPass3",
        acceptTerms: true,
      }),
    ).rejects.toThrow(/already exists/);
  });

  it("signs the advertiser in with no reseller or agent scope", async () => {
    const login = await auth.login(
      { email: "amina@kimara.test", password: "AdvertiserPass1" },
      {},
      3600,
    );
    expect(login.user.role).toBe("ADVERTISER");
    expect(login.user.resellerId).toBeNull();
    expect(login.user.agentId).toBeNull();
  });

  it("shows only the signed-in advertiser's campaigns", async () => {
    const dashboard = await advertiserDashboard(advertiserUserId, 30, now);
    expect(dashboard.advertiser.id).toBe(advertiserId);
    expect(dashboard.campaigns.map((campaign) => campaign.id)).toEqual([
      campaignId,
    ]);
    expect(dashboard.totals.campaigns).toBe(1);
    expect(dashboard.totals.active).toBe(0);
    expect(dashboard.totals.spendTzs).toBe("0");
    expect(dashboard.campaigns[0]?.renewalEligible).toBe(true);
  });

  it("quotes a renewal at today's catalogue price", async () => {
    const quote = await advertiserRenewalQuote(
      advertiserUserId,
      campaignId,
      now,
    );
    expect(quote.productKey).toBe("captive-banner");
    expect(quote.durationDays).toBe(30);
    expect(quote.cashDueTzs).toBe("30000");
    // The old campaign ended ten days ago, so the renewal starts now.
    expect(new Date(quote.startsAt).getTime()).toBe(now.getTime());
    expect(new Date(quote.endsAt).getTime()).toBe(now.getTime() + 30 * DAY);
  });

  it("creates the renewal as a draft owned by the same advertiser", async () => {
    const renewal = await renewAdvertiserCampaign(
      advertiserUserId,
      campaignId,
      now,
    );
    expect(renewal.id).not.toBe(campaignId);
    expect(renewal.status).toBe("DRAFT");
    expect(renewal.name).toBe("Coffee banner (renewal)");
    expect(renewal.cashDueTzs).toBe("30000");
    expect(renewal.paymentState).toBe("UNPAID");
    expect(renewal.advertiser?.id).toBe(advertiserId);

    const dashboard = await advertiserDashboard(advertiserUserId, 30, now);
    expect(dashboard.campaigns.map((row) => row.id)).toContain(renewal.id);
    expect(dashboard.totals.campaigns).toBe(2);
  });

  it("reports analytics only for the owner's campaign", async () => {
    const report = await advertiserCampaignAnalytics(
      advertiserUserId,
      campaignId,
      30,
      now,
    );
    expect(report.campaignId).toBe(campaignId);
    expect(report.impressions).toBe(0);

    await expect(
      advertiserCampaignAnalytics(advertiserUserId, otherCampaignId, 30, now),
    ).rejects.toThrow(/Campaign not found/);

    await expect(
      advertiserPaymentAttempts(otherUserId, campaignId),
    ).rejects.toThrow(/Campaign not found/);
  });

  it("rejects a renewal on another advertiser's campaign", async () => {
    await expect(
      renewAdvertiserCampaign(advertiserUserId, otherCampaignId, now),
    ).rejects.toThrow(/Campaign not found/);
  });
});
