import { z } from "zod";

/**
 * How paid featured campaigns sit among organic Explore listings.
 *
 * The positions are configuration, not code: an Admin can reserve the top N
 * places for paid content and insert one more after every N organic rows.
 * Organic content always fills the page when nothing is sold.
 */
export const explorePlacementSettingsSchema = z
  .object({
    enabled: z.boolean().default(false),
    /** Paid campaigns reserved at the top of the feed. */
    featuredSlots: z.coerce.number().int().min(0).max(5).default(2),
    /** One paid insert after this many organic listings. */
    sponsoredEvery: z.coerce.number().int().min(1).max(10).default(4),
  })
  .strict();

export type ExplorePlacementSettings = z.infer<
  typeof explorePlacementSettingsSchema
>;

export const DEFAULT_EXPLORE_PLACEMENT: ExplorePlacementSettings = {
  enabled: false,
  featuredSlots: 2,
  sponsoredEvery: 4,
};

export type ExploreFeedEntry<T> = {
  type: "organic" | "sponsored";
  item: T;
};

/**
 * Combines the two feeds according to the configured rules.
 *
 * Paid items left over after the reserved top slots are inserted after every
 * `sponsoredEvery` organic rows and then appended, so a campaign bought on a
 * quiet category is still delivered.
 */
export function placeExploreFeed<T>(input: {
  organic: readonly T[];
  sponsored: readonly T[];
  settings?: ExplorePlacementSettings;
  now?: Date;
}): Array<ExploreFeedEntry<T>> {
  const settings = input.settings ?? DEFAULT_EXPLORE_PLACEMENT;
  if (!settings.enabled) {
    return input.organic.map((item) => ({ type: "organic", item }));
  }

  const featured = input.sponsored.slice(0, settings.featuredSlots);
  const inserted = input.sponsored.slice(settings.featuredSlots);
  const entries: Array<ExploreFeedEntry<T>> = featured.map((item) => ({
    type: "sponsored",
    item,
  }));

  let pending = 0;
  let organicSinceInsert = 0;
  for (const item of input.organic) {
    entries.push({ type: "organic", item });
    organicSinceInsert += 1;
    if (
      pending < inserted.length &&
      organicSinceInsert >= settings.sponsoredEvery
    ) {
      entries.push({ type: "sponsored", item: inserted[pending]! });
      pending += 1;
      organicSinceInsert = 0;
    }
  }
  for (; pending < inserted.length; pending += 1) {
    entries.push({ type: "sponsored", item: inserted[pending]! });
  }

  return entries;
}
