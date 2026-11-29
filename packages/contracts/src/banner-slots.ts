import { z } from "zod";
import type { DeliveredAdCampaign } from "./ads.js";

/**
 * Captive-portal banner inventory.
 *
 * Six positions are sold per hotspot; the seventh is Advo's own rotation and is
 * never reserved by an advertiser.
 */
export const AD_BANNER_POSITIONS = [1, 2, 3, 4, 5, 6, 7] as const;
export const AD_COMMERCIAL_BANNER_POSITIONS = [1, 2, 3, 4, 5, 6] as const;
export type AdBannerPosition = (typeof AD_BANNER_POSITIONS)[number];

export const adBannerSlotInputSchema = z
  .object({
    siteId: z.string().uuid(),
    campaignId: z.string().uuid(),
    position: z.coerce.number().int().min(1).max(6),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
  })
  .strict()
  .refine((value) => value.endsAt > value.startsAt, {
    message: "The reservation must end after it starts",
    path: ["endsAt"],
  });

export type AdBannerSlotInput = z.infer<typeof adBannerSlotInputSchema>;

export type AdBannerSlotState = "RESERVED" | "ACTIVE" | "RELEASED";

export type AdBannerSlotView = {
  id: string;
  siteId: string;
  position: number;
  campaignId: string | null;
  campaignName: string | null;
  startsAt: string;
  endsAt: string;
  state: AdBannerSlotState;
  createdAt: string;
};

/** What the portal renders for one of the seven positions right now. */
export type DeliveredBannerSlot = {
  position: number;
  campaign: DeliveredAdCampaign | null;
  /** Position 7 is always Advo's own content. */
  internal: boolean;
};
