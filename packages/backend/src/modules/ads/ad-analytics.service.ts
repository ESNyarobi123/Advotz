import { createHash } from "node:crypto";
import {
  isCampaignEligible,
  type AdAnalyticsOverview,
  type AdCampaignAnalytics,
  type AdClickTarget,
  type AdEventInput,
  type AdPerformanceDay,
  type AdTargeting,
} from "@advo/contracts";
import { prisma } from "@advo/db";
import { badRequest, notFound } from "../../common/errors.js";
import { enforceRateLimit } from "../../common/rate-limit.js";

export type AdEventContext = {
  ip: string;
  userAgent: string | null;
  now?: Date;
};

/**
 * Pepper for the visitor hash. The deployment's encryption secret is already
 * required and unique per installation; the fallback keeps tests runnable.
 */
const VISITOR_SALT =
  process.env.AD_EVENT_SALT ??
  process.env.SECRETS_ENCRYPTION_KEY ??
  "advo-ads-events";

/** UTC day, used both as the dedupe bucket and the reporting day. */
function utcDay(at: Date): string {
  return at.toISOString().slice(0, 10);
}

/**
 * Salted, truncated hash of address + user agent + day.
 *
 * The day is part of the hash so yesterday's key cannot be matched to today's,
 * and the address itself is never written down.
 */
function visitorKeyFor(
  ip: string,
  userAgent: string | null,
  day: string,
): string {
  return createHash("sha256")
    .update(`${day}|${ip}|${userAgent ?? ""}|${VISITOR_SALT}`)
    .digest("hex")
    .slice(0, 32);
}

/**
 * Records one impression or click from a guest portal.
 *
 * The campaign must actually be running on this hotspot and placement right
 * now; a sold banner position must also be reserved for it. Anything else is
 * refused so a stale cached page or a forged call cannot create reach that was
 * never delivered.
 */
export async function recordPortalAdEvent(
  slug: string,
  input: AdEventInput,
  context: AdEventContext,
) {
  const now = context.now ?? new Date();
  await enforceRateLimit("portal-ad-event-ip", context.ip, 600, 60);

  const site = await prisma.site.findFirst({
    where: { slug, archivedAt: null },
    select: {
      id: true,
      resellerId: true,
      reseller: { select: { status: true } },
    },
  });
  if (!site || site.reseller.status !== "ACTIVE")
    notFound("WiFi location not found");

  const campaign = await prisma.adCampaign.findUnique({
    where: { id: input.campaignId },
    select: {
      id: true,
      status: true,
      placements: true,
      targeting: true,
      startsAt: true,
      endsAt: true,
    },
  });
  if (!campaign) notFound("Campaign not found");

  const audience = { resellerId: site.resellerId, siteId: site.id };
  const eligible = isCampaignEligible(
    {
      status: campaign.status,
      placements: campaign.placements,
      targeting: (campaign.targeting ?? {
        resellerIds: [],
        siteIds: [],
      }) as AdTargeting,
      startsAt: campaign.startsAt,
      endsAt: campaign.endsAt,
    },
    input.placement,
    audience,
    now,
  );
  if (!eligible)
    badRequest("This campaign is not running here", "AD_EVENT_INVALID");

  if (input.placement === "ads.banner" && input.position !== null) {
    const slot = await prisma.adBannerSlot.findFirst({
      where: {
        siteId: site.id,
        campaignId: campaign.id,
        position: input.position,
        state: { not: "RELEASED" },
        startsAt: { lte: now },
        endsAt: { gt: now },
      },
      select: { id: true },
    });
    if (!slot)
      badRequest(
        "This banner position is not reserved for the campaign",
        "AD_EVENT_INVALID",
      );
  }

  const day = utcDay(now);
  const visitorKey = visitorKeyFor(context.ip, context.userAgent, day);
  await enforceRateLimit("portal-ad-event-visitor", visitorKey, 300, 60);

  const data = {
    campaignId: campaign.id,
    siteId: site.id,
    placement: input.placement,
    position: input.position,
    type: input.type,
    target: input.target,
    visitorKey,
    bucket: day,
    occurredAt: now,
  };

  if (input.type === "IMPRESSION") {
    // The partial unique index keeps one counted view per visitor per campaign
    // per day, so rotation and re-renders do not inflate unique reach.
    const result = await prisma.adEvent.createMany({
      data: [data],
      skipDuplicates: true,
    });
    return { recorded: result.count === 1 };
  }

  await prisma.adEvent.create({ data });
  return { recorded: true };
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

function clickThroughRate(impressions: number, clicks: number): number {
  if (impressions <= 0) return 0;
  return Math.round((clicks / impressions) * 10_000) / 10_000;
}

type DayRow = { day: string; impressions: number; clicks: number };

/** Every day in the range, including days with no delivery. */
function fillDays(
  rows: DayRow[],
  days: number,
  start: Date,
): AdPerformanceDay[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const out: AdPerformanceDay[] = [];
  for (let i = 0; i < days; i += 1) {
    const at = new Date(start);
    at.setUTCDate(start.getUTCDate() + i);
    const date = utcDay(at);
    const row = byDay.get(date);
    out.push({
      date,
      impressions: Number(row?.impressions ?? 0),
      clicks: Number(row?.clicks ?? 0),
    });
  }
  return out;
}

export async function campaignAdAnalytics(
  campaignId: string,
  days = 30,
  now: Date = new Date(),
): Promise<AdCampaignAnalytics> {
  const campaign = await prisma.adCampaign.findUnique({
    where: { id: campaignId },
    select: { id: true, name: true, status: true },
  });
  if (!campaign) notFound("Campaign not found");

  const from = rangeStart(days, now);
  const where = { campaignId, occurredAt: { gte: from, lte: now } };

  const [totals, distinct, targetRows, dayRows] = await Promise.all([
    prisma.adEvent.groupBy({
      by: ["type"],
      where,
      _count: { _all: true },
    }),
    prisma.$queryRaw<{ visitors: bigint }[]>`
      SELECT COUNT(DISTINCT "visitorKey")::bigint AS visitors
      FROM "AdEvent"
      WHERE "campaignId" = ${campaignId}::uuid
        AND "type" = 'IMPRESSION'
        AND "occurredAt" >= ${from}
        AND "occurredAt" <= ${now}
    `,
    prisma.adEvent.groupBy({
      by: ["target"],
      where: {
        campaignId,
        type: "CLICK",
        occurredAt: { gte: from, lte: now },
      },
      _count: { _all: true },
    }),
    prisma.$queryRaw<DayRow[]>`
      SELECT to_char("occurredAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
             COUNT(*) FILTER (WHERE "type" = 'IMPRESSION')::int AS impressions,
             COUNT(*) FILTER (WHERE "type" = 'CLICK')::int AS clicks
      FROM "AdEvent"
      WHERE "campaignId" = ${campaignId}::uuid
        AND "occurredAt" >= ${from}
        AND "occurredAt" <= ${now}
      GROUP BY 1
      ORDER BY 1
    `,
  ]);

  const impressions =
    totals.find((row) => row.type === "IMPRESSION")?._count._all ?? 0;
  const clicks = totals.find((row) => row.type === "CLICK")?._count._all ?? 0;

  return {
    campaignId: campaign.id,
    campaignName: campaign.name,
    status: campaign.status,
    days,
    from: from.toISOString(),
    to: now.toISOString(),
    impressions,
    uniqueViewers: Number(distinct[0]?.visitors ?? 0n),
    clicks,
    ctr: clickThroughRate(impressions, clicks),
    byTarget: targetRows
      .filter((row) => row.target !== null)
      .map((row) => ({
        target: row.target as AdClickTarget,
        clicks: row._count._all,
      }))
      .sort((a, b) => b.clicks - a.clicks),
    byDay: fillDays(dayRows, days, from),
  };
}

type CampaignRow = {
  campaignId: string;
  name: string;
  status: string;
  impressions: number;
  uniqueViewers: number;
  clicks: number;
};

export async function advertisingOverview(
  days = 30,
  now: Date = new Date(),
): Promise<AdAnalyticsOverview> {
  const from = rangeStart(days, now);
  const where = { occurredAt: { gte: from, lte: now } };

  const [totals, distinct, dayRows, campaignRows] = await Promise.all([
    prisma.adEvent.groupBy({
      by: ["type"],
      where,
      _count: { _all: true },
    }),
    prisma.$queryRaw<{ visitors: bigint }[]>`
      SELECT COUNT(DISTINCT "visitorKey")::bigint AS visitors
      FROM "AdEvent"
      WHERE "type" = 'IMPRESSION'
        AND "occurredAt" >= ${from}
        AND "occurredAt" <= ${now}
    `,
    prisma.$queryRaw<DayRow[]>`
      SELECT to_char("occurredAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
             COUNT(*) FILTER (WHERE "type" = 'IMPRESSION')::int AS impressions,
             COUNT(*) FILTER (WHERE "type" = 'CLICK')::int AS clicks
      FROM "AdEvent"
      WHERE "occurredAt" >= ${from}
        AND "occurredAt" <= ${now}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<CampaignRow[]>`
      SELECT e."campaignId" AS "campaignId",
             c."name" AS name,
             c."status"::text AS status,
             COUNT(*) FILTER (WHERE e."type" = 'IMPRESSION')::int AS impressions,
             COUNT(DISTINCT e."visitorKey") FILTER (WHERE e."type" = 'IMPRESSION')::int AS "uniqueViewers",
             COUNT(*) FILTER (WHERE e."type" = 'CLICK')::int AS clicks
      FROM "AdEvent" e
      JOIN "AdCampaign" c ON c."id" = e."campaignId"
      WHERE e."occurredAt" >= ${from}
        AND e."occurredAt" <= ${now}
      GROUP BY e."campaignId", c."name", c."status"
      ORDER BY impressions DESC, clicks DESC
      LIMIT 20
    `,
  ]);

  const impressions =
    totals.find((row) => row.type === "IMPRESSION")?._count._all ?? 0;
  const clicks = totals.find((row) => row.type === "CLICK")?._count._all ?? 0;

  return {
    days,
    from: from.toISOString(),
    to: now.toISOString(),
    impressions,
    uniqueViewers: Number(distinct[0]?.visitors ?? 0n),
    clicks,
    ctr: clickThroughRate(impressions, clicks),
    byDay: fillDays(dayRows, days, from),
    campaigns: campaignRows.map((row) => ({
      campaignId: row.campaignId,
      name: row.name,
      status: row.status,
      impressions: Number(row.impressions),
      uniqueViewers: Number(row.uniqueViewers),
      clicks: Number(row.clicks),
      ctr: clickThroughRate(Number(row.impressions), Number(row.clicks)),
    })),
  };
}
