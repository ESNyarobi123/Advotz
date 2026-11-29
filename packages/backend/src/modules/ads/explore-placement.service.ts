import {
  DEFAULT_EXPLORE_PLACEMENT,
  explorePlacementSettingsSchema,
  isCampaignEligible,
  type AdCreative,
  type AdExploreCategory,
  type AdTargeting,
  type ExplorePlacementSettings,
} from "@advo/contracts";
import { prisma } from "@advo/db";
import { audit } from "../../common/events.js";
import { bumpCampaignGeneration } from "../subscriptions/portal-cache.js";

export const EXPLORE_PLACEMENT_SETTING_KEY = "portal.explorePlacement";

export async function getExplorePlacementSettings(): Promise<ExplorePlacementSettings> {
  const row = await prisma.systemSetting.findUnique({
    where: { key: EXPLORE_PLACEMENT_SETTING_KEY },
  });
  const parsed = explorePlacementSettingsSchema.safeParse(row?.value ?? {});
  return parsed.success ? parsed.data : DEFAULT_EXPLORE_PLACEMENT;
}

export async function saveExplorePlacementSettings(
  adminUserId: string,
  input: ExplorePlacementSettings,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.systemSetting.findUnique({
      where: { key: EXPLORE_PLACEMENT_SETTING_KEY },
    });
    await tx.systemSetting.upsert({
      where: { key: EXPLORE_PLACEMENT_SETTING_KEY },
      create: {
        key: EXPLORE_PLACEMENT_SETTING_KEY,
        value: input,
        updatedBy: adminUserId,
      },
      update: {
        value: input,
        updatedBy: adminUserId,
        version: { increment: 1 },
      },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "explore_placement.updated",
      targetType: "SystemSetting",
      targetId: EXPLORE_PLACEMENT_SETTING_KEY,
      metadata: {
        before: existing?.value ?? null,
        after: input,
      },
    });
    return input;
  });
  bumpCampaignGeneration();
  return input;
}

/** One paid Explore row, shaped like a listing so the guest feed stays one list. */
export type SponsoredExploreItem = {
  id: string;
  category: AdExploreCategory;
  title: string;
  organization: string;
  summary: string;
  description: string;
  imageUrl: string | null;
  link: string | null;
  contactPhone: string | null;
};

/** Deterministic hourly rotation keeps competing campaigns fair without a counter. */
function rotationKey(id: string, bucket: number): number {
  let hash = 2_166_136_261 ^ bucket;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
}

export async function sponsoredExploreItems(
  audience: { resellerId: string; siteId: string },
  category: AdExploreCategory,
  now: Date = new Date(),
): Promise<SponsoredExploreItem[]> {
  const rows = await prisma.adCampaign.findMany({
    where: {
      status: "ACTIVE",
      placements: { has: "ads.explore" },
      exploreCategory: category,
    },
    take: 60,
  });

  const bucket = Math.floor(now.getTime() / 3_600_000);
  return rows
    .filter((row) =>
      isCampaignEligible(
        {
          status: row.status,
          placements: row.placements,
          targeting: (row.targeting ?? {
            resellerIds: [],
            siteIds: [],
          }) as AdTargeting,
          startsAt: row.startsAt,
          endsAt: row.endsAt,
        },
        "ads.explore",
        audience,
        now,
      ),
    )
    .sort((a, b) => rotationKey(a.id, bucket) - rotationKey(b.id, bucket))
    .map((row) => {
      const creative = row.creative as AdCreative;
      return {
        id: row.id,
        category,
        title: creative.title,
        organization: creative.business,
        summary: creative.description,
        description: creative.description,
        imageUrl: creative.imageUrl ?? null,
        link: creative.url ?? null,
        contactPhone: creative.phone ?? null,
      };
    });
}
