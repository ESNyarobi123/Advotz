import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import { createAdProduct } from "./pricing.service.js";
import { convertPromotionRequest } from "./promotion-conversion.service.js";

const auth = new AuthService();
let adminId: string;
let resellerId: string;
let siteId: string;

async function lead(overrides: Record<string, unknown> = {}) {
  return prisma.promotionRequest.create({
    data: {
      siteId,
      resellerId,
      packageCode: "2W",
      durationLabel: "2 weeks",
      priceTzs: 18_000n,
      fullName: "Amina Juma",
      mobile: "+255712345678",
      email: "amina@example.com",
      business: "Kimara Coffee",
      location: "Kimara",
      description: "Fresh coffee and breakfast",
      offer: "20% off breakfast",
      ...overrides,
    },
  });
}

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;

  const owner = await prisma.user.create({
    data: {
      role: "RESELLER",
      email: "owner@advo.test",
      name: "Owner",
      passwordHash: "not-used",
      status: "ACTIVE",
      emailVerifiedAt: new Date(),
    },
  });
  const reseller = await prisma.reseller.create({
    data: {
      ownerUserId: owner.id,
      businessName: "Kimara WiFi",
      slug: "kimara-wifi",
      registrationSource: "ADMIN",
      status: "ACTIVE",
    },
  });
  resellerId = reseller.id;
  const site = await prisma.site.create({
    data: {
      resellerId,
      name: "Kimara Mwisho",
      slug: "kimara-mwisho",
      state: "READY",
    },
  });
  siteId = site.id;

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
    rates: [
      { durationDays: 7, priceTzs: 10_000n, active: true },
      { durationDays: 14, priceTzs: 18_000n, active: true },
      { durationDays: 21, priceTzs: 25_000n, active: true },
      { durationDays: 30, priceTzs: 30_000n, active: true },
    ],
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("promotion request conversion", () => {
  it("creates the advertiser and a draft campaign at the quoted price", async () => {
    const request = await lead();
    const result = await convertPromotionRequest(adminId, request.id);

    expect(result.advertiser.name).toBe("Kimara Coffee");
    expect(result.campaign.status).toBe("DRAFT");
    expect(result.campaign.productKey).toBe("captive-banner");
    expect(result.campaign.durationDays).toBe(14);
    expect(result.campaign.cashDueTzs).toBe("18000");
    expect(result.campaign.promotionRequestId).toBe(request.id);
    expect(result.campaign.targeting.siteIds).toEqual([siteId]);
    expect(result.campaign.placements).toEqual(["ads.banner"]);

    const stored = await prisma.promotionRequest.findUniqueOrThrow({
      where: { id: request.id },
    });
    expect(stored.state).toBe("COMPLETED");
    expect(stored.resolvedByUserId).toBe(adminId);

    const advertiser = await prisma.advertiser.findFirstOrThrow({
      where: { phone: "+255712345678" },
    });
    expect(advertiser.name).toBe("Kimara Coffee");
    expect(advertiser.contactName).toBe("Amina Juma");
  });

  it("refuses to convert the same lead twice", async () => {
    const converted = await prisma.promotionRequest.findFirstOrThrow({
      where: { state: "COMPLETED" },
    });
    await expect(
      convertPromotionRequest(adminId, converted.id),
    ).rejects.toThrow(/already been converted/);
  });

  it("reuses an existing advertiser with the same phone", async () => {
    const advertiser = await prisma.advertiser.findFirstOrThrow();
    const request = await lead({ offer: "Free refill" });
    const result = await convertPromotionRequest(adminId, request.id);
    expect(result.advertiser.id).toBe(advertiser.id);
    expect(await prisma.advertiser.count()).toBe(1);
  });

  it("refuses a lead whose quoted price no longer matches the catalogue", async () => {
    const request = await lead({ priceTzs: 1_000n });
    await expect(convertPromotionRequest(adminId, request.id)).rejects.toThrow(
      /was quoted 1000 TZS/,
    );
    expect(
      (
        await prisma.promotionRequest.findUniqueOrThrow({
          where: { id: request.id },
        })
      ).state,
    ).toBe("NEW");
  });

  it("refuses a rejected lead", async () => {
    const request = await lead({ state: "REJECTED" });
    await expect(convertPromotionRequest(adminId, request.id)).rejects.toThrow(
      /rejected or void/,
    );
  });
});
