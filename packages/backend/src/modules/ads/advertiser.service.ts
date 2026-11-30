import type {
  AdExploreCategory,
  AdMobilePaymentInput,
  AdPaymentAttemptView,
  AdvertiserBookingInput,
  AdvertiserBookingQuote,
  AdvertiserCampaignView,
  AdvertiserCreativeInput,
  AdvertiserDashboard,
  AdvertiserHotspotView,
  AdvertiserProductView,
  AdvertiserQuoteInput,
  AdvertiserRenewalQuote,
} from "@advo/contracts";
import {
  prisma,
  type AdCampaign,
  type AdCampaignPayment,
  type Prisma,
} from "@advo/db";
import { audit } from "../../common/events.js";
import { badRequest, forbidden, notFound } from "../../common/errors.js";
import { campaignView } from "../subscriptions/entitlements.service.js";
import { quoteCommercialSnapshot } from "../subscriptions/campaigns.service.js";
import { bumpCampaignGeneration } from "../subscriptions/portal-cache.js";
import { campaignAdAnalytics } from "./ad-analytics.service.js";
import {
  checkAdPaymentAttempt,
  listCampaignPaymentAttempts,
  startCampaignMobilePayment,
} from "./campaign-payments.service.js";
import { quoteAdPricing } from "./pricing.service.js";

const campaignIncludes = {
  advertiser: { select: { id: true, name: true } },
  payments: { orderBy: { createdAt: "desc" } },
} as const;

const DAY_MS = 86_400_000;

/** The advertiser row belonging to a signed-in advertiser account. */
async function advertiserFor(userId: string) {
  const advertiser = await prisma.advertiser.findUnique({
    where: { userId },
  });
  if (!advertiser) notFound("Advertiser account not found");
  if (!advertiser.active) {
    forbidden("This advertiser account is inactive. Contact Advo support.");
  }
  return advertiser;
}

function startOfUtcDay(now: Date): Date {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

function rangeStart(days: number, now: Date): Date {
  const start = startOfUtcDay(now);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start;
}

function rate(impressions: number, clicks: number): number {
  if (impressions <= 0) return 0;
  return Math.round((clicks / impressions) * 10_000) / 10_000;
}

type PerformanceRow = {
  campaignId: string;
  impressions: number;
  uniqueViewers: number;
  clicks: number;
};

/** Delivery for every campaign this advertiser owns, in one grouped query. */
async function performanceByCampaign(
  advertiserId: string,
  from: Date,
  now: Date,
): Promise<Map<string, PerformanceRow>> {
  const rows = await prisma.$queryRaw<PerformanceRow[]>`
    SELECT e."campaignId" AS "campaignId",
           COUNT(*) FILTER (WHERE e."type" = 'IMPRESSION')::int AS impressions,
           COUNT(DISTINCT e."visitorKey") FILTER (WHERE e."type" = 'IMPRESSION')::int AS "uniqueViewers",
           COUNT(*) FILTER (WHERE e."type" = 'CLICK')::int AS clicks
    FROM "AdEvent" e
    JOIN "AdCampaign" c ON c."id" = e."campaignId"
    WHERE c."advertiserId" = ${advertiserId}::uuid
      AND e."occurredAt" >= ${from}
      AND e."occurredAt" <= ${now}
    GROUP BY e."campaignId"
  `;
  return new Map(rows.map((row) => [row.campaignId, row]));
}

/** Distinct people across all of the advertiser's campaigns in the window. */
async function uniqueViewersFor(
  advertiserId: string,
  from: Date,
  now: Date,
): Promise<number> {
  const [row] = await prisma.$queryRaw<{ visitors: bigint }[]>`
    SELECT COUNT(DISTINCT e."visitorKey")::bigint AS visitors
    FROM "AdEvent" e
    JOIN "AdCampaign" c ON c."id" = e."campaignId"
    WHERE c."advertiserId" = ${advertiserId}::uuid
      AND e."type" = 'IMPRESSION'
      AND e."occurredAt" >= ${from}
      AND e."occurredAt" <= ${now}
  `;
  return Number(row?.visitors ?? 0n);
}

function campaignWithPerformance(
  row: AdCampaign & {
    advertiser?: { id: string; name: string } | null;
    payments?: AdCampaignPayment[];
  },
  performance: PerformanceRow | undefined,
): AdvertiserCampaignView {
  const impressions = performance?.impressions ?? 0;
  const clicks = performance?.clicks ?? 0;
  return {
    ...campaignView(row),
    performance: {
      impressions,
      uniqueViewers: performance?.uniqueViewers ?? 0,
      clicks,
      ctr: rate(impressions, clicks),
    },
    renewalEligible:
      Boolean(row.productKey && row.durationDays) && row.status !== "DRAFT",
  };
}

/**
 * The advertiser's own dashboard.
 *
 * Everything is scoped through `Advertiser.userId`, so one business can never
 * read another's campaigns even if it guesses a campaign id.
 */
export async function advertiserDashboard(
  userId: string,
  days = 30,
  now: Date = new Date(),
): Promise<AdvertiserDashboard> {
  const advertiser = await advertiserFor(userId);
  const from = rangeStart(days, now);

  const [rows, performance, uniqueViewers] = await Promise.all([
    prisma.adCampaign.findMany({
      where: { advertiserId: advertiser.id },
      orderBy: { createdAt: "desc" },
      include: campaignIncludes,
    }),
    performanceByCampaign(advertiser.id, from, now),
    uniqueViewersFor(advertiser.id, from, now),
  ]);

  const campaigns = rows.map((row) =>
    campaignWithPerformance(row, performance.get(row.id)),
  );

  let spendTzs = 0n;
  for (const campaign of campaigns) {
    for (const payment of campaign.payments) {
      if (payment.state === "CONFIRMED") {
        spendTzs += BigInt(payment.amountTzs);
      }
    }
  }

  const impressions = campaigns.reduce(
    (total, campaign) => total + campaign.performance.impressions,
    0,
  );
  const clicks = campaigns.reduce(
    (total, campaign) => total + campaign.performance.clicks,
    0,
  );

  return {
    advertiser: {
      id: advertiser.id,
      name: advertiser.name,
      contactName: advertiser.contactName,
      phone: advertiser.phone,
      email: advertiser.email,
      active: advertiser.active,
      verifiedAt: advertiser.verifiedAt?.toISOString() ?? null,
    },
    days,
    from: from.toISOString(),
    to: now.toISOString(),
    totals: {
      campaigns: campaigns.length,
      active: campaigns.filter((campaign) => campaign.status === "ACTIVE")
        .length,
      pendingReview: campaigns.filter(
        (campaign) => campaign.reviewState === "PENDING_REVIEW",
      ).length,
      impressions,
      uniqueViewers,
      clicks,
      ctr: rate(impressions, clicks),
      spendTzs: spendTzs.toString(),
    },
    campaigns,
  };
}

/** One campaign, only when it belongs to the signed-in advertiser. */
async function ownedCampaign(userId: string, campaignId: string) {
  const advertiser = await advertiserFor(userId);
  const campaign = await prisma.adCampaign.findFirst({
    where: { id: campaignId, advertiserId: advertiser.id },
    include: campaignIncludes,
  });
  if (!campaign) notFound("Campaign not found");
  return { advertiser, campaign };
}

export async function advertiserCampaignAnalytics(
  userId: string,
  campaignId: string,
  days = 30,
  now: Date = new Date(),
) {
  await ownedCampaign(userId, campaignId);
  return campaignAdAnalytics(campaignId, days, now);
}

type RenewalTerms = {
  quote: Awaited<ReturnType<typeof quoteAdPricing>>;
  startsAt: Date;
  endsAt: Date;
};

/**
 * A renewal is a new sale at today's catalogue price, starting when the
 * previous campaign ends (or now, when it has already ended).
 */
async function renewalTerms(
  advertiserId: string,
  campaign: AdCampaign,
  now: Date,
): Promise<RenewalTerms> {
  if (!campaign.productKey || !campaign.durationDays) {
    badRequest("This campaign has no sold product to renew");
  }
  const startsAt =
    campaign.endsAt && campaign.endsAt > now ? campaign.endsAt : now;
  const endsAt = new Date(startsAt.getTime() + campaign.durationDays * DAY_MS);
  const quote = await quoteAdPricing({
    productKey: campaign.productKey,
    durationDays: campaign.durationDays,
    premium: campaign.premiumPlacement,
    buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
    advertiserId,
    partnerResellerId: campaign.partnerResellerId,
    voucherCode: null,
    at: now,
  });
  return { quote, startsAt, endsAt };
}

function renewalQuoteView(
  campaign: AdCampaign,
  terms: RenewalTerms,
): AdvertiserRenewalQuote {
  const { quote, startsAt, endsAt } = terms;
  return {
    campaignId: campaign.id,
    name: campaign.name,
    productKey: quote.productKey,
    durationDays: quote.durationDays,
    premiumPlacement: quote.premium,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    basePriceTzs: quote.basePriceTzs.toString(),
    premiumSurchargeTzs: quote.premiumSurchargeTzs.toString(),
    subtotalTzs: quote.subtotalTzs.toString(),
    discountTotalTzs: quote.discountTotalTzs.toString(),
    cashDueTzs: quote.cashDueTzs.toString(),
    creditAppliedTzs: quote.creditAppliedTzs.toString(),
    discounts: quote.discounts.map((discount) => ({
      ...discount,
      amountTzs: discount.amountTzs.toString(),
    })),
  };
}

export async function advertiserRenewalQuote(
  userId: string,
  campaignId: string,
  now: Date = new Date(),
): Promise<AdvertiserRenewalQuote> {
  const { advertiser, campaign } = await ownedCampaign(userId, campaignId);
  const terms = await renewalTerms(advertiser.id, campaign, now);
  return renewalQuoteView(campaign, terms);
}

/**
 * Creates the renewal as a draft at the quoted price.
 *
 * It is deliberately a draft: Advo still reviews creative and activation, and
 * a priced renewal cannot go live before its payment is confirmed.
 */
export async function renewAdvertiserCampaign(
  userId: string,
  campaignId: string,
  now: Date = new Date(),
): Promise<AdvertiserCampaignView> {
  const { advertiser, campaign } = await ownedCampaign(userId, campaignId);
  const terms = await renewalTerms(advertiser.id, campaign, now);
  const { quote } = terms;

  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.adCampaign.create({
      data: {
        name: `${campaign.name.replace(/\s*\(renewal\)$/, "")} (renewal)`,
        status: "DRAFT",
        placements: campaign.placements,
        creative: campaign.creative as Prisma.InputJsonValue,
        targeting: campaign.targeting as Prisma.InputJsonValue,
        startsAt: terms.startsAt,
        endsAt: terms.endsAt,
        exploreCategory: campaign.exploreCategory,
        advertiserId: advertiser.id,
        productKey: quote.productKey,
        durationDays: quote.durationDays,
        premiumPlacement: quote.premium,
        partnerResellerId: campaign.partnerResellerId,
        basePriceTzs: quote.basePriceTzs,
        premiumSurchargeTzs: quote.premiumSurchargeTzs,
        subtotalTzs: quote.subtotalTzs,
        discountTotalTzs: quote.discountTotalTzs,
        cashDueTzs: quote.cashDueTzs,
        creditAppliedTzs: quote.creditAppliedTzs,
        discountSnapshot: quote.discounts.map((discount) => ({
          ...discount,
          amountTzs: discount.amountTzs.toString(),
        })) as unknown as Prisma.InputJsonValue,
        agreedAt: now,
        createdByUserId: userId,
      },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: userId,
      action: "ad_campaign.renewed",
      targetType: "AdCampaign",
      targetId: created.id,
      metadata: {
        sourceCampaignId: campaign.id,
        cashDueTzs: quote.cashDueTzs.toString(),
        startsAt: terms.startsAt.toISOString(),
        endsAt: terms.endsAt.toISOString(),
      },
    });
    return created;
  });
  bumpCampaignGeneration();
  return campaignWithPerformance(row, undefined);
}

/**
 * Submits an advertiser's draft for Advo review.
 *
 * A rejected draft may be resubmitted; approval is the gate for paying and for
 * the campaign ever going live.
 */
export async function submitAdvertiserCampaign(
  userId: string,
  campaignId: string,
): Promise<AdvertiserCampaignView> {
  const { campaign } = await ownedCampaign(userId, campaignId);
  if (campaign.status !== "DRAFT") {
    badRequest("Only a draft campaign can be submitted for review");
  }
  if (campaign.reviewState === "PENDING_REVIEW") {
    return campaignWithPerformance(campaign, undefined);
  }
  if (campaign.reviewState === "APPROVED") {
    badRequest("This campaign has already been approved");
  }

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.adCampaign.update({
      where: { id: campaignId },
      data: {
        reviewState: "PENDING_REVIEW",
        submittedAt: new Date(),
        reviewedAt: null,
        reviewedByUserId: null,
        reviewNote: null,
      },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: userId,
      action: "ad_campaign.submitted_for_review",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: { name: updated.name },
    });
    return updated;
  });
  return campaignWithPerformance(row, undefined);
}

/**
 * Corrects the creative of a draft that has not been approved.
 *
 * This is the loop a rejection is meant to close: the advertiser fixes what the
 * review note names and resubmits the same campaign. A campaign under review or
 * already approved is refused, so a reviewer's decision never applies to
 * content they did not see.
 */
export async function updateAdvertiserCreative(
  userId: string,
  campaignId: string,
  input: AdvertiserCreativeInput,
): Promise<AdvertiserCampaignView> {
  const { advertiser, campaign } = await ownedCampaign(userId, campaignId);
  if (campaign.status !== "DRAFT") {
    badRequest("A campaign that has left draft cannot have its creative changed");
  }
  if (campaign.reviewState === "PENDING_REVIEW") {
    badRequest(
      "This campaign is with Advo for review; wait for the decision before changing it",
    );
  }
  if (campaign.reviewState === "APPROVED") {
    badRequest(
      "An approved campaign cannot be changed; create a new booking instead",
    );
  }
  await assertAdvertiserImage(advertiser.id, input.creative.imageUrl);

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.adCampaign.update({
      where: { id: campaignId },
      data: { creative: input.creative },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: userId,
      action: "ad_campaign.creative_updated",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: {
        name: updated.name,
        reviewState: updated.reviewState,
        title: input.creative.title,
      },
    });
    return updated;
  });
  bumpCampaignGeneration();
  return campaignWithPerformance(row, undefined);
}

export async function advertiserPaymentAttempts(
  userId: string,
  campaignId: string,
): Promise<AdPaymentAttemptView[]> {
  await ownedCampaign(userId, campaignId);
  return listCampaignPaymentAttempts(campaignId);
}

export async function startAdvertiserMobilePayment(
  userId: string,
  campaignId: string,
  input: AdMobilePaymentInput,
): Promise<AdPaymentAttemptView> {
  const { campaign } = await ownedCampaign(userId, campaignId);
  if (campaign.reviewState !== "APPROVED") {
    badRequest("Advo must approve this campaign before it can be paid");
  }
  return startCampaignMobilePayment(userId, campaignId, input);
}

export async function checkAdvertiserPaymentAttempt(
  userId: string,
  attemptId: string,
): Promise<AdPaymentAttemptView> {
  const advertiser = await advertiserFor(userId);
  const attempt = await prisma.adPaymentAttempt.findUnique({
    where: { id: attemptId },
    select: {
      id: true,
      campaign: { select: { advertiserId: true } },
    },
  });
  if (!attempt || attempt.campaign.advertiserId !== advertiser.id) {
    notFound("Payment attempt not found");
  }
  return checkAdPaymentAttempt(userId, attemptId);
}

/* ───────────────────────────── Self-service booking ───────────────────────────── */

/**
 * A self-service booking may only use a creative image this advertiser uploaded.
 *
 * A pasted external URL would let a booking render content nobody reviewed and
 * could change after approval, so it is refused; the advertiser uploads the file
 * and the stored asset is what the portal serves.
 */
async function assertAdvertiserImage(
  advertiserId: string,
  imageUrl: string | undefined,
) {
  const url = imageUrl?.trim();
  if (!url) return;
  const match = /\/api\/v1\/media\/([0-9a-f-]{36})$/i.exec(url);
  if (!match) {
    badRequest("Upload the creative image from your advertiser account");
  }
  const asset = await prisma.mediaAsset.findFirst({
    where: {
      id: match[1],
      kind: "CAMPAIGN_CREATIVE",
      ownerType: "ADVERTISER",
      ownerId: advertiserId,
    },
    select: { id: true },
  });
  if (!asset) {
    badRequest("That creative image does not belong to your account");
  }
}

const EXPLORE_CHANNELS = new Set(["PROMOTIONS", "EVENTS", "HOLIDAYS", "JOBS"]);

export async function advertiserProducts(): Promise<AdvertiserProductView[]> {
  const rows = await prisma.adProduct.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      rates: {
        where: { active: true },
        orderBy: { durationDays: "asc" },
      },
    },
  });
  return rows
    .filter((row) => row.rates.length > 0)
    .map((row) => ({
      key: row.key,
      name: row.name,
      channel: row.channel,
      premiumSurchargeBps: row.premiumSurchargeBps,
      partnerDiscountBps: row.partnerDiscountBps,
      rates: row.rates.map((rate) => ({
        durationDays: rate.durationDays,
        priceTzs: rate.priceTzs.toString(),
      })),
    }));
}

/**
 * Bookable public hotspots.
 *
 * A hotspot with no operating site cannot receive a paid campaign, so it is
 * left out rather than offered and then refused at checkout.
 */
export async function advertiserHotspots(): Promise<AdvertiserHotspotView[]> {
  const rows = await prisma.publicHotspot.findMany({
    where: { active: true, siteId: { not: null } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      city: true,
      region: true,
      category: true,
      description: true,
      imageUrl: true,
    },
  });
  return rows;
}

function bookingQuoteView(
  quote: Awaited<ReturnType<typeof quoteAdPricing>>,
): AdvertiserBookingQuote {
  return {
    productKey: quote.productKey,
    productName: quote.productName,
    channel: quote.channel,
    durationDays: quote.durationDays,
    premium: quote.premium,
    basePriceTzs: quote.basePriceTzs.toString(),
    premiumSurchargeTzs: quote.premiumSurchargeTzs.toString(),
    subtotalTzs: quote.subtotalTzs.toString(),
    discountTotalTzs: quote.discountTotalTzs.toString(),
    cashDueTzs: quote.cashDueTzs.toString(),
    creditAppliedTzs: quote.creditAppliedTzs.toString(),
    discounts: quote.discounts.map((discount) => ({
      ...discount,
      amountTzs: discount.amountTzs.toString(),
    })),
  };
}

export async function advertiserBookingQuote(
  userId: string,
  input: AdvertiserQuoteInput,
): Promise<AdvertiserBookingQuote> {
  const advertiser = await advertiserFor(userId);
  const quote = await quoteAdPricing({
    productKey: input.productKey,
    durationDays: input.durationDays,
    premium: input.premium,
    buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
    advertiserId: advertiser.id,
    partnerResellerId: null,
    voucherCode: input.voucherCode,
  });
  return bookingQuoteView(quote);
}

/**
 * Creates a self-service booking as a draft.
 *
 * The advertiser chooses a product, creative and (optionally) public hotspots.
 * Placement and Explore category come from the product channel, never from the
 * browser. Dates stay open until activation, so a slow review does not consume
 * paid days — activation sets the sold period starting then.
 */
export async function createAdvertiserCampaign(
  userId: string,
  input: AdvertiserBookingInput,
): Promise<AdvertiserCampaignView> {
  const advertiser = await advertiserFor(userId);
  await assertAdvertiserImage(advertiser.id, input.creative.imageUrl);

  const product = await prisma.adProduct.findUnique({
    where: { key: input.productKey },
    include: { rates: true },
  });
  if (!product) notFound("Advertising product not found");
  if (!product.active) badRequest("This advertising product is not on sale");
  const hasRate = product.rates.some(
    (rate) => rate.active && rate.durationDays === input.durationDays,
  );
  if (!hasRate) badRequest("That duration is not sold for this product");

  const explore = EXPLORE_CHANNELS.has(product.channel);
  const placements = explore ? ["ads.explore"] : ["ads.banner"];
  const exploreCategory = explore
    ? (product.channel as AdExploreCategory)
    : null;

  let siteIds: string[] = [];
  if (input.hotspotIds.length > 0) {
    const unique = [...new Set(input.hotspotIds)];
    const hotspots = await prisma.publicHotspot.findMany({
      where: { id: { in: unique }, active: true, siteId: { not: null } },
      select: { id: true, siteId: true },
    });
    if (hotspots.length !== unique.length) {
      badRequest("One or more chosen hotspots cannot take this campaign");
    }
    siteIds = [...new Set(hotspots.map((row) => row.siteId!))];
  }

  const commercial = await quoteCommercialSnapshot({
    advertiserId: advertiser.id,
    productKey: input.productKey,
    durationDays: input.durationDays,
    premium: input.premium,
    partnerResellerId: null,
    partnerCode: null,
    voucherCode: input.voucherCode,
  });

  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.adCampaign.create({
      data: {
        name: input.name,
        status: "DRAFT",
        placements,
        creative: input.creative,
        targeting: { resellerIds: [], siteIds },
        startsAt: null,
        endsAt: null,
        exploreCategory,
        createdByUserId: userId,
        reviewState: "NOT_SUBMITTED",
        ...commercial,
      },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: userId,
      action: "ad_campaign.self_booked",
      targetType: "AdCampaign",
      targetId: created.id,
      metadata: {
        productKey: created.productKey,
        cashDueTzs: created.cashDueTzs?.toString() ?? null,
        hotspots: siteIds.length,
      },
    });
    return created;
  });
  bumpCampaignGeneration();
  return campaignWithPerformance(row, undefined);
}
