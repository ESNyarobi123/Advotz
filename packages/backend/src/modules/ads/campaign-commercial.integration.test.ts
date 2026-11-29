import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createCampaign,
  listCampaigns,
  updateCampaign,
} from "../subscriptions/campaigns.service.js";
import {
  createAdDiscount,
  createAdProduct,
  updateAdProduct,
} from "./pricing.service.js";
import {
  createAdvertiser,
  deleteAdvertiser,
  updateAdvertiser,
} from "./advertisers.service.js";

const auth = new AuthService();
let adminId: string;
let productId: string;
let advertiserId: string;

const creative = {
  business: "Kimara Coffee",
  title: "Take a break",
  description: "",
  cta: "Learn more",
  theme: "cafe" as const,
};

function campaignInput(overrides: Record<string, unknown> = {}) {
  return {
    name: "Paid campaign",
    status: "DRAFT" as const,
    placements: ["ads.banner"] as const,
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
    ...overrides,
  };
}

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;

  const product = await createAdProduct(adminId, {
    key: "test-banner",
    name: "Test banner",
    channel: "CAPTIVE_PORTAL",
    premiumSurchargeBps: 5_000,
    partnerDiscountBps: 0,
    commissionEligible: true,
    maxInventory: null,
    active: true,
    sortOrder: 0,
    rates: [
      { durationDays: 14, priceTzs: 18_000n, active: true },
      { durationDays: 30, priceTzs: 30_000n, active: true },
    ],
  });
  productId = product.id;

  const advertiser = await createAdvertiser(adminId, {
    name: "Kimara Coffee",
    contactName: "Amina",
    phone: "+255700000000",
    email: null,
    notes: "",
    active: true,
  });
  advertiserId = advertiser.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("campaign commercial terms", () => {
  it("stores the agreed price snapshot when a paid campaign is created", async () => {
    const campaign = await createCampaign(adminId, campaignInput() as never);
    expect(campaign.advertiser).toEqual({
      id: advertiserId,
      name: "Kimara Coffee",
    });
    expect(campaign.productKey).toBe("test-banner");
    expect(campaign.durationDays).toBe(30);
    expect(campaign.basePriceTzs).toBe("30000");
    expect(campaign.cashDueTzs).toBe("30000");
    expect(campaign.agreedAt).not.toBeNull();
  });

  it("never reprices a sold campaign when the catalogue changes", async () => {
    await updateAdProduct(adminId, productId, {
      name: "Test banner",
      channel: "CAPTIVE_PORTAL",
      premiumSurchargeBps: 5_000,
      partnerDiscountBps: 0,
      commissionEligible: true,
      maxInventory: null,
      active: true,
      sortOrder: 0,
      rates: [
        { durationDays: 14, priceTzs: 20_000n, active: true },
        { durationDays: 30, priceTzs: 45_000n, active: true },
      ],
    });

    const [campaign] = await listCampaigns();
    expect(campaign!.cashDueTzs).toBe("30000");

    // Editing the creative keeps the agreed terms.
    const edited = await updateCampaign(
      adminId,
      campaign!.id,
      campaignInput({
        name: "Paid campaign v2",
        creative: { ...creative, title: "New headline" },
        commercial: null,
      }) as never,
    );
    expect(edited.cashDueTzs).toBe("30000");
    expect(edited.name).toBe("Paid campaign v2");

    // Re-agreeing explicitly reprices against the current catalogue.
    const reAgreed = await updateCampaign(
      adminId,
      campaign!.id,
      campaignInput({
        name: "Paid campaign v2",
        commercial: {
          advertiserId,
          productKey: "test-banner",
          durationDays: 14,
          premium: false,
          partnerResellerId: null,
          voucherCode: null,
        },
      }) as never,
    );
    expect(reAgreed.durationDays).toBe(14);
    expect(reAgreed.cashDueTzs).toBe("20000");
  });

  it("applies first-time discounts to a new advertiser only", async () => {
    await createAdDiscount(adminId, {
      name: "First campaign 10%",
      code: null,
      kind: "PERCENTAGE",
      valueBps: 1_000,
      amountTzs: null,
      eligibility: "FIRST_TIME",
      channels: [],
      startsAt: null,
      endsAt: null,
      maxUses: null,
      maxDiscountTzs: null,
      stackable: false,
      isCredit: false,
      active: true,
    });

    // This advertiser already has one campaign, so it no longer qualifies.
    const returning = await createCampaign(
      adminId,
      campaignInput({
        name: "Returning campaign",
        commercial: {
          advertiserId,
          productKey: "test-banner",
          durationDays: 30,
          premium: false,
          partnerResellerId: null,
          voucherCode: null,
        },
      }) as never,
    );
    expect(returning.discountTotalTzs).toBe("0");
    expect(returning.cashDueTzs).toBe("45000");

    const fresh = await createAdvertiser(adminId, {
      name: "New Business",
      contactName: null,
      phone: null,
      email: null,
      notes: "",
      active: true,
    });
    const first = await createCampaign(
      adminId,
      campaignInput({
        name: "First campaign",
        commercial: {
          advertiserId: fresh.id,
          productKey: "test-banner",
          durationDays: 30,
          premium: false,
          partnerResellerId: null,
          voucherCode: null,
        },
      }) as never,
    );
    expect(first.discountTotalTzs).toBe("4500");
    expect(first.cashDueTzs).toBe("40500");
  });

  it("keeps a house campaign free of commercial terms", async () => {
    const house = await createCampaign(
      adminId,
      campaignInput({
        name: "House campaign",
        commercial: null,
      }) as never,
    );
    expect(house.advertiser).toBeNull();
    expect(house.productKey).toBeNull();
    expect(house.cashDueTzs).toBeNull();
  });

  it("deactivates an advertiser with history instead of deleting it", async () => {
    await expect(
      deleteAdvertiser(adminId, advertiserId, "no longer buying"),
    ).rejects.toThrow(/deactivate it instead/);

    const paused = await updateAdvertiser(adminId, advertiserId, {
      name: "Kimara Coffee",
      contactName: "Amina",
      phone: "+255700000000",
      email: null,
      notes: "",
      active: false,
    });
    expect(paused.active).toBe(false);
  });
});
