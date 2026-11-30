import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import { createAdProduct } from "./pricing.service.js";
import { createAdPartnerPolicy } from "./ad-partner-commissions.service.js";
import {
  recordCampaignPayment,
  refundCampaignPayment,
} from "./campaign-payments.service.js";
import { adRevenueCsv, adRevenueReport } from "./ad-revenue.service.js";

const auth = new AuthService();
let adminId: string;
let advertiserId: string;
let partnerId: string;
let campaignActiveId: string;
let campaignDeferredId: string;
let campaignRefundedId: string;

const now = new Date();
const DAY = 86_400_000;
const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

async function makeCampaign(input: {
  name: string;
  productKey: string;
  partnerResellerId: string | null;
  placements: Array<"ads.banner" | "ads.explore">;
  exploreCategory?: "PROMOTIONS";
}) {
  const campaign = await createCampaign(adminId, {
    name: input.name,
    status: "DRAFT",
    placements: input.placements,
    creative,
    targeting: { resellerIds: [], siteIds: [] },
    startsAt: null,
    endsAt: null,
    exploreCategory: input.exploreCategory ?? null,
    commercial: {
      advertiserId,
      productKey: input.productKey,
      durationDays: 30,
      premium: false,
      partnerResellerId: input.partnerResellerId,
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
  await createAdProduct(adminId, {
    key: "promo-basic",
    name: "Basic Promotion",
    channel: "PROMOTIONS",
    premiumSurchargeBps: 0,
    partnerDiscountBps: 0,
    commissionEligible: true,
    maxInventory: null,
    active: true,
    sortOrder: 1,
    rates: [{ durationDays: 30, priceTzs: 20_000n, active: true }],
  });

  const advertiser = await prisma.advertiser.create({
    data: { name: "Kimara Coffee", email: "amina@kimara.test" },
  });
  advertiserId = advertiser.id;

  const owner = await prisma.user.create({
    data: {
      role: "RESELLER",
      email: "partner@advo.test",
      name: "Partner",
      passwordHash: "not-used",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
    },
  });
  const partner = await prisma.reseller.create({
    data: {
      ownerUserId: owner.id,
      businessName: "Partner WiFi",
      slug: "partner-wifi",
      registrationSource: "ADMIN",
      status: "ACTIVE",
    },
  });
  partnerId = partner.id;

  await createAdPartnerPolicy(adminId, {
    name: "Partner 10%",
    partnerResellerId: partnerId,
    productKey: null,
    mode: "PERCENTAGE",
    basisPoints: 1_000,
    fixedTzs: null,
    holdDays: 0,
    active: true,
    effectiveFrom: new Date(now.getTime() - DAY),
    effectiveTo: null,
  });

  campaignActiveId = await makeCampaign({
    name: "Active banner",
    productKey: "captive-banner",
    partnerResellerId: partnerId,
    placements: ["ads.banner"],
  });
  campaignDeferredId = await makeCampaign({
    name: "Deferred promotion",
    productKey: "promo-basic",
    partnerResellerId: null,
    placements: ["ads.explore"],
    exploreCategory: "PROMOTIONS",
  });
  campaignRefundedId = await makeCampaign({
    name: "Refunded banner",
    productKey: "captive-banner",
    partnerResellerId: null,
    placements: ["ads.banner"],
  });

  await recordCampaignPayment(adminId, campaignActiveId, {
    method: "CASH",
    reference: "REV-A",
  });
  await setCampaignStatus(adminId, campaignActiveId, "ACTIVE", "go live");
  await recordCampaignPayment(adminId, campaignDeferredId, {
    method: "CASH",
    reference: "REV-B",
  });
  await recordCampaignPayment(adminId, campaignRefundedId, {
    method: "CASH",
    reference: "REV-C",
  });
  await refundCampaignPayment(adminId, campaignRefundedId, "test refund");
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertising revenue report", () => {
  it("reports cash, recognised and deferred positions", async () => {
    const report = await adRevenueReport(30, undefined, now);
    expect(report.totals.cashReceivedTzs).toBe("80000");
    expect(report.totals.recognizedTzs).toBe("30000");
    expect(report.totals.deferredTzs).toBe("20000");
    expect(report.totals.refundedTzs).toBe("30000");
    expect(report.totals.partnerCommissionTzs).toBe("3000");
    expect(report.totals.netRevenueTzs).toBe("27000");
    expect(report.totals.campaigns).toBe(3);
    expect(report.totals.payments).toBe(3);
    expect(report.byDay).toHaveLength(30);
    expect(report.byDay[29]?.cashReceivedTzs).toBe("80000");
  });

  it("breaks revenue down by channel, advertiser and partner", async () => {
    const report = await adRevenueReport(30, undefined, now);
    expect(
      report.byChannel.find((row) => row.channel === "CAPTIVE_PORTAL"),
    ).toMatchObject({
      cashReceivedTzs: "60000",
      recognizedTzs: "30000",
      campaigns: 2,
    });
    expect(
      report.byChannel.find((row) => row.channel === "PROMOTIONS"),
    ).toMatchObject({ cashReceivedTzs: "20000", campaigns: 1 });

    expect(report.byAdvertiser[0]).toMatchObject({
      advertiserId,
      name: "Kimara Coffee",
      cashReceivedTzs: "80000",
      recognizedTzs: "30000",
      campaigns: 3,
    });
    expect(report.byPartner[0]).toMatchObject({
      partnerResellerId: partnerId,
      name: "Partner WiFi",
      cashReceivedTzs: "30000",
      commissionTzs: "3000",
      campaigns: 1,
    });
  });

  it("filters the whole report by channel", async () => {
    const report = await adRevenueReport(30, "CAPTIVE_PORTAL", now);
    expect(report.channel).toBe("CAPTIVE_PORTAL");
    expect(report.totals.cashReceivedTzs).toBe("60000");
    expect(report.totals.recognizedTzs).toBe("30000");
    expect(report.totals.deferredTzs).toBe("0");
    expect(report.totals.refundedTzs).toBe("30000");
    expect(report.totals.campaigns).toBe(2);
    expect(report.byPartner[0]?.commissionTzs).toBe("3000");
  });

  it("exports the payments behind the filter as CSV", async () => {
    const { filename, csv } = await adRevenueCsv(30, undefined, now);
    expect(filename).toMatch(/^advo-advertising-revenue-30d-\d{8}\.csv$/);
    const lines = csv.trim().split("\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain("amount_tzs");
    expect(csv).toContain("Active banner");
    expect(csv).toContain("Deferred promotion");
    expect(csv).toContain("Refunded banner");
    expect(csv).toContain("REFUNDED");
  });
});
