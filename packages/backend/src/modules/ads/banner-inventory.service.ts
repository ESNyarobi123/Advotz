import {
  AD_BANNER_POSITIONS,
  isCampaignEligible,
  type AdBannerSlotInput,
  type AdBannerSlotView,
  type DeliveredAdCampaign,
  type DeliveredBannerSlot,
} from "@advo/contracts";
import { prisma, type AdBannerSlot, type AdCampaign } from "@advo/db";
import { badRequest, conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { bumpCampaignGeneration } from "../subscriptions/portal-cache.js";

type SlotRow = AdBannerSlot & {
  campaign?: { id: string; name: string } | null;
};

function slotView(row: SlotRow): AdBannerSlotView {
  return {
    id: row.id,
    siteId: row.siteId,
    position: row.position,
    campaignId: row.campaignId,
    campaignName: row.campaign?.name ?? null,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    state: row.state,
    createdAt: row.createdAt.toISOString(),
  };
}

/** The database exclusion constraint's name; Prisma surfaces it in the message. */
function isOverlapViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    String((error as { message?: unknown }).message ?? "").includes(
      "AdBannerSlot_no_overlap",
    )
  );
}

export async function listSiteBannerSlots(siteId: string) {
  const rows = await prisma.adBannerSlot.findMany({
    where: { siteId },
    include: { campaign: { select: { id: true, name: true } } },
    orderBy: [{ position: "asc" }, { startsAt: "asc" }],
  });
  return rows.map(slotView);
}

/**
 * Reserves one commercial position for a campaign's period.
 *
 * The exclusion constraint is the authority on double booking: two admins
 * racing for the same slot cannot both commit, even though the pre-check reads
 * cleanly for both.
 */
export async function createBannerSlot(
  adminUserId: string,
  input: AdBannerSlotInput,
) {
  if (input.position < 1 || input.position > 6) {
    badRequest("Positions 1–6 are sold; banner 7 belongs to Advo");
  }
  const [site, campaign] = await Promise.all([
    prisma.site.findUnique({
      where: { id: input.siteId },
      select: { id: true },
    }),
    prisma.adCampaign.findUnique({ where: { id: input.campaignId } }),
  ]);
  if (!site) notFound("Site not found");
  if (!campaign) notFound("Campaign not found");
  if (!campaign.placements.includes("ads.banner")) {
    badRequest("This campaign does not run on the captive portal banner");
  }
  if (campaign.status === "ENDED") {
    badRequest("An ended campaign cannot hold a banner position");
  }
  if (campaign.startsAt && input.startsAt < campaign.startsAt) {
    badRequest("The reservation cannot start before the campaign does");
  }
  if (campaign.endsAt && input.endsAt > campaign.endsAt) {
    badRequest("The reservation cannot end after the campaign does");
  }

  try {
    const row = await prisma.$transaction(async (tx) => {
      const created = await tx.adBannerSlot.create({
        data: {
          siteId: input.siteId,
          campaignId: input.campaignId,
          position: input.position,
          startsAt: input.startsAt,
          endsAt: input.endsAt,
          createdByUserId: adminUserId,
        },
        include: { campaign: { select: { id: true, name: true } } },
      });
      await audit(tx, {
        actorUserId: adminUserId,
        action: "ad_banner_slot.created",
        targetType: "AdBannerSlot",
        targetId: created.id,
        metadata: {
          siteId: created.siteId,
          campaignId: created.campaignId,
          position: created.position,
          startsAt: created.startsAt.toISOString(),
          endsAt: created.endsAt.toISOString(),
        },
      });
      return created;
    });
    bumpCampaignGeneration();
    return slotView(row);
  } catch (error) {
    if (isOverlapViolation(error)) {
      conflict(
        `Banner ${input.position} is already reserved for part of that period at this hotspot`,
      );
    }
    throw error;
  }
}

export async function releaseBannerSlot(
  adminUserId: string,
  slotId: string,
  reason: string,
) {
  const existing = await prisma.adBannerSlot.findUnique({
    where: { id: slotId },
  });
  if (!existing) notFound("Banner reservation not found");
  if (existing.state === "RELEASED") {
    badRequest("This reservation has already been released");
  }

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.adBannerSlot.update({
      where: { id: slotId },
      data: { state: "RELEASED" },
      include: { campaign: { select: { id: true, name: true } } },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_banner_slot.released",
      targetType: "AdBannerSlot",
      targetId: slotId,
      reason,
      metadata: {
        siteId: updated.siteId,
        position: updated.position,
        campaignId: updated.campaignId,
      },
    });
    return updated;
  });
  bumpCampaignGeneration();
  return slotView(row);
}

/** Marks every reservation whose period has passed; the slot is free again. */
export async function sweepBannerSlots(now = new Date()) {
  const result = await prisma.adBannerSlot.updateMany({
    where: { state: { not: "RELEASED" }, endsAt: { lt: now } },
    data: { state: "RELEASED" },
  });
  if (result.count > 0) bumpCampaignGeneration();
  return result.count;
}

/**
 * What each of the seven positions shows at this moment.
 *
 * A position with no eligible campaign is empty; the portal fills the seventh
 * with Advo's own rotation and falls back to internal content when nothing is
 * sold. `reserved` tells the caller a slot inventory exists, so it must not
 * fall back to the old site-wide campaign carousel.
 */
export async function bannerSlotsForSite(
  siteId: string,
  audience: { resellerId: string; siteId: string },
  now: Date = new Date(),
): Promise<{
  slots: DeliveredBannerSlot[];
  reserved: number;
  nextBoundaryAt: Date | null;
}> {
  const rows = await prisma.adBannerSlot.findMany({
    where: {
      siteId,
      state: { not: "RELEASED" },
      startsAt: { lte: now },
      endsAt: { gt: now },
    },
    include: { campaign: true },
  });

  const byPosition = new Map<number, AdCampaign>();
  for (const row of rows) {
    if (!row.campaign) continue;
    if (
      isCampaignEligible(
        {
          status: row.campaign.status,
          placements: row.campaign.placements,
          targeting: (row.campaign.targeting ?? {
            resellerIds: [],
            siteIds: [],
          }) as { resellerIds: string[]; siteIds: string[] },
          startsAt: row.campaign.startsAt,
          endsAt: row.campaign.endsAt,
        },
        "ads.banner",
        audience,
        now,
      )
    ) {
      byPosition.set(row.position, row.campaign);
    }
  }

  // The portal entry must be rebuilt when any reservation starts or ends.
  let nextBoundaryAt: Date | null = null;
  for (const row of rows) {
    for (const at of [row.startsAt, row.endsAt]) {
      if (at.getTime() <= now.getTime()) continue;
      if (!nextBoundaryAt || at < nextBoundaryAt) nextBoundaryAt = at;
    }
  }

  const slots = AD_BANNER_POSITIONS.map((position) => {
    const campaign = byPosition.get(position);
    const delivered: DeliveredAdCampaign | null = campaign
      ? {
          id: campaign.id,
          placement: "ads.banner",
          creative: campaign.creative as DeliveredAdCampaign["creative"],
        }
      : null;
    return {
      position,
      campaign: delivered,
      internal:
        position === AD_BANNER_POSITIONS[AD_BANNER_POSITIONS.length - 1],
    };
  });

  return { slots, reserved: rows.length, nextBoundaryAt };
}
