import { z } from "zod";

/**
 * Advertising delivery events.
 *
 * An impression is one person seeing a creative once per day; the server hashes
 * the viewer (address + user agent + day) so repeat rotations do not inflate
 * reach and no personal data is stored. A click records where the guest went.
 */
export const AD_EVENT_TYPES = ["IMPRESSION", "CLICK"] as const;
export type AdEventType = (typeof AD_EVENT_TYPES)[number];
export const adEventTypeSchema = z.enum(AD_EVENT_TYPES);

/** Placements whose creative is shown to a guest and therefore measurable. */
export const AD_MEASURED_PLACEMENTS = ["ads.banner", "ads.explore"] as const;
export type AdMeasuredPlacement = (typeof AD_MEASURED_PLACEMENTS)[number];
export const adMeasuredPlacementSchema = z.enum(AD_MEASURED_PLACEMENTS);

export const AD_CLICK_TARGETS = [
  "detail",
  "website",
  "whatsapp",
  "phone",
] as const;
export type AdClickTarget = (typeof AD_CLICK_TARGETS)[number];
export const adClickTargetSchema = z.enum(AD_CLICK_TARGETS);

export const adEventInputSchema = z
  .object({
    campaignId: z.string().uuid(),
    placement: adMeasuredPlacementSchema,
    /** Sold banner position (1–7); null for a site-wide campaign or Explore row. */
    position: z.coerce.number().int().min(1).max(7).nullable().default(null),
    type: adEventTypeSchema,
    target: adClickTargetSchema.nullable().default(null),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.type === "CLICK" && !value.target) {
      ctx.addIssue({
        code: "custom",
        path: ["target"],
        message: "A click must name its destination",
      });
    }
    if (value.type === "IMPRESSION" && value.target) {
      ctx.addIssue({
        code: "custom",
        path: ["target"],
        message: "An impression has no destination",
      });
    }
    if (value.placement === "ads.explore" && value.position !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["position"],
        message: "Explore rows are not sold by position",
      });
    }
  });

export type AdEventInput = z.infer<typeof adEventInputSchema>;

export type AdPerformanceDay = {
  /** UTC day, `YYYY-MM-DD`. */
  date: string;
  impressions: number;
  clicks: number;
};

export type AdClickBreakdown = {
  target: AdClickTarget;
  clicks: number;
};

export type AdCampaignAnalytics = {
  campaignId: string;
  campaignName: string;
  status: string;
  days: number;
  from: string;
  to: string;
  impressions: number;
  /** Distinct people who saw the creative in the period. */
  uniqueViewers: number;
  clicks: number;
  /** Clicks ÷ impressions, 0–1. */
  ctr: number;
  byTarget: AdClickBreakdown[];
  byDay: AdPerformanceDay[];
};

export type AdAnalyticsCampaignRow = {
  campaignId: string;
  name: string;
  status: string;
  impressions: number;
  uniqueViewers: number;
  clicks: number;
  ctr: number;
};

export type AdAnalyticsOverview = {
  days: number;
  from: string;
  to: string;
  impressions: number;
  uniqueViewers: number;
  clicks: number;
  ctr: number;
  byDay: AdPerformanceDay[];
  /** Best performing campaigns first, at most twenty. */
  campaigns: AdAnalyticsCampaignRow[];
};

export const adAnalyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
});
export type AdAnalyticsQuery = z.infer<typeof adAnalyticsQuerySchema>;
