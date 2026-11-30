import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  reviewCampaign,
  setCampaignStatus,
} from "../subscriptions/campaigns.service.js";
import { createAdProduct } from "./pricing.service.js";
import { recordCampaignPayment } from "./campaign-payments.service.js";
import { uploadAdvertiserCreative } from "../media/media.service.js";
import {
  advertiserBookingQuote,
  advertiserHotspots,
  advertiserProducts,
  createAdvertiserCampaign,
  submitAdvertiserCampaign,
} from "./advertiser.service.js";

const auth = new AuthService();
let adminId: string;
let advertiserUserId: string;
let advertiserId: string;
let hotspotId: string;
let siteId: string;

const DAY = 86_400_000;
const creative = {
  business: "Kimara Coffee",
  title: "Fresh breakfast",
  description: "20% off before 10am",
  cta: "See the offer",
  theme: "cafe" as const,
};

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
    premiumSurchargeBps: 1_000,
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
    rates: [{ durationDays: 7, priceTzs: 5_000n, active: true }],
  });

  const registration = await auth.registerAdvertiser({
    businessName: "Kimara Coffee",
    contactName: "Amina Juma",
    email: "amina@kimara.test",
    phone: "+255712345678",
    password: "AdvertiserPass1",
    acceptTerms: true,
  });
  advertiserUserId = registration.userId;
  advertiserId = registration.advertiserId;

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
  const site = await prisma.site.create({
    data: {
      resellerId: reseller.id,
      name: "Kimara Mwisho",
      slug: "kimara-mwisho",
      state: "READY",
    },
  });
  siteId = site.id;
  const hotspot = await prisma.publicHotspot.create({
    data: {
      name: "Kimara Mwisho",
      city: "Dar es Salaam",
      region: "Dar es Salaam",
      latitude: -6.8,
      longitude: 39.2,
      siteId,
      active: true,
    },
  });
  hotspotId = hotspot.id;
  await prisma.publicHotspot.create({
    data: {
      name: "Marketing only",
      city: "Dar es Salaam",
      region: "Dar es Salaam",
      latitude: -6.7,
      longitude: 39.3,
      active: true,
    },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertiser self-service booking", () => {
  it("lists only products with active rates and bookable hotspots", async () => {
    const products = await advertiserProducts();
    expect(products.map((row) => row.key)).toEqual([
      "captive-banner",
      "promo-basic",
    ]);
    expect(products[0]?.rates).toEqual([
      { durationDays: 30, priceTzs: "30000" },
    ]);

    const hotspots = await advertiserHotspots();
    expect(hotspots).toHaveLength(1);
    expect(hotspots[0]?.id).toBe(hotspotId);
  });

  it("quotes on the server before booking", async () => {
    const quote = await advertiserBookingQuote(advertiserUserId, {
      productKey: "captive-banner",
      durationDays: 30,
      premium: false,
      voucherCode: null,
    });
    expect(quote.cashDueTzs).toBe("30000");
    expect(quote.basePriceTzs).toBe("30000");
    expect(quote.discounts).toEqual([]);
  });

  it("creates a reviewed draft targeting the chosen hotspot", async () => {
    const booking = await createAdvertiserCampaign(advertiserUserId, {
      name: "Kimara breakfast",
      productKey: "captive-banner",
      durationDays: 30,
      premium: false,
      creative,
      hotspotIds: [hotspotId],
      voucherCode: null,
    });
    expect(booking.status).toBe("DRAFT");
    expect(booking.reviewState).toBe("NOT_SUBMITTED");
    expect(booking.placements).toEqual(["ads.banner"]);
    expect(booking.targeting.siteIds).toEqual([siteId]);
    expect(booking.startsAt).toBeNull();
    expect(booking.endsAt).toBeNull();
    expect(booking.cashDueTzs).toBe("30000");
    expect(booking.advertiser?.id).toBe(advertiserId);
  });

  it("derives Explore placement and category from the product channel", async () => {
    const booking = await createAdvertiserCampaign(advertiserUserId, {
      name: "Coffee promotion",
      productKey: "promo-basic",
      durationDays: 7,
      premium: false,
      creative,
      hotspotIds: [],
      voucherCode: null,
    });
    expect(booking.placements).toEqual(["ads.explore"]);
    expect(booking.exploreCategory).toBe("PROMOTIONS");
    expect(booking.targeting).toEqual({ resellerIds: [], siteIds: [] });
  });

  it("accepts only a creative image the advertiser uploaded", async () => {
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    );
    const asset = await uploadAdvertiserCreative(advertiserUserId, {
      buffer: png,
      fileName: "breakfast.png",
    });
    expect(asset.url).toContain("/api/v1/media/");
    expect(asset.contentType).toBe("image/webp");

    const booking = await createAdvertiserCampaign(advertiserUserId, {
      name: "Image booking",
      productKey: "promo-basic",
      durationDays: 7,
      premium: false,
      creative: { ...creative, imageUrl: asset.url },
      hotspotIds: [],
      voucherCode: null,
    });
    expect(booking.creative.imageUrl).toBe(asset.url);

    await expect(
      createAdvertiserCampaign(advertiserUserId, {
        name: "External image",
        productKey: "promo-basic",
        durationDays: 7,
        premium: false,
        creative: {
          ...creative,
          imageUrl: "https://example.com/unreviewed.png",
        },
        hotspotIds: [],
        voucherCode: null,
      }),
    ).rejects.toThrow(/Upload the creative image/);

    const other = await prisma.advertiser.create({
      data: { name: "Other Business" },
    });
    const foreign = await prisma.mediaAsset.create({
      data: {
        kind: "CAMPAIGN_CREATIVE",
        ownerType: "ADVERTISER",
        ownerId: other.id,
        contentType: "image/webp",
        bytes: new Uint8Array([1]),
        byteSize: 1,
        originalBytes: 1,
        width: 1,
        height: 1,
        checksum: "foreign",
      },
    });
    await expect(
      createAdvertiserCampaign(advertiserUserId, {
        name: "Foreign image",
        productKey: "promo-basic",
        durationDays: 7,
        premium: false,
        creative: {
          ...creative,
          imageUrl: `https://api.advowifi.com/api/v1/media/${foreign.id}`,
        },
        hotspotIds: [],
        voucherCode: null,
      }),
    ).rejects.toThrow(/does not belong to your account/);
  });

  it("refuses a hotspot with no operating site and an unsold duration", async () => {
    const marketingOnly = await prisma.publicHotspot.findFirstOrThrow({
      where: { name: "Marketing only" },
    });
    await expect(
      createAdvertiserCampaign(advertiserUserId, {
        name: "Nowhere",
        productKey: "captive-banner",
        durationDays: 30,
        premium: false,
        creative,
        hotspotIds: [marketingOnly.id],
        voucherCode: null,
      }),
    ).rejects.toThrow(/cannot take this campaign/);

    await expect(
      createAdvertiserCampaign(advertiserUserId, {
        name: "Bad duration",
        productKey: "captive-banner",
        durationDays: 7,
        premium: false,
        creative,
        hotspotIds: [],
        voucherCode: null,
      }),
    ).rejects.toThrow(/not sold/);
  });

  it("starts the sold period when the approved booking is activated", async () => {
    const dashboard = await prisma.adCampaign.findFirstOrThrow({
      where: { advertiserId, name: "Kimara breakfast" },
    });
    await submitAdvertiserCampaign(advertiserUserId, dashboard.id);
    await reviewCampaign(adminId, dashboard.id, {
      decision: "approve",
      note: null,
    });
    await recordCampaignPayment(adminId, dashboard.id, {
      method: "CASH",
      reference: "BOOKING",
    });
    const active = await setCampaignStatus(
      adminId,
      dashboard.id,
      "ACTIVE",
      "go live",
    );
    expect(active.status).toBe("ACTIVE");
    expect(active.startsAt).not.toBeNull();
    expect(active.endsAt).not.toBeNull();
    const span =
      new Date(active.endsAt!).getTime() - new Date(active.startsAt!).getTime();
    expect(span).toBe(30 * DAY);
  });
});
