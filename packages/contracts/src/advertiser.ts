import { z } from "zod";
import { adCreativeSchema, type AdCampaignView, type AgreedDiscount } from "./ads.js";

/** Delivery of one campaign in the advertiser's dashboard window. */
export type AdvertiserPerformance = {
  impressions: number;
  uniqueViewers: number;
  clicks: number;
  /** Clicks ÷ impressions, 0–1. */
  ctr: number;
};

export type AdvertiserCampaignView = AdCampaignView & {
  performance: AdvertiserPerformance;
  /** A priced campaign with a product and duration can be renewed. */
  renewalEligible: boolean;
};

export type AdvertiserProfile = {
  id: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  active: boolean;
  /** Null when the account was created by Advo staff and never claimed. */
  verifiedAt: string | null;
};

/**
 * Everything the advertiser dashboard needs in one read.
 *
 * Delivery is measured over the window the dashboard asks for (30 days by
 * default); spend is the cash Advo actually received across all campaigns.
 */
export type AdvertiserDashboard = {
  advertiser: AdvertiserProfile;
  days: number;
  from: string;
  to: string;
  totals: {
    campaigns: number;
    active: number;
    /** Self-service campaigns waiting on Advo review. */
    pendingReview: number;
    impressions: number;
    uniqueViewers: number;
    clicks: number;
    ctr: number;
    spendTzs: string;
  };
  campaigns: AdvertiserCampaignView[];
};

/**
 * The terms a renewal would be sold on today.
 *
 * Quoted on the server from the current catalogue, never from the previous
 * campaign's snapshot: a renewal is a new sale at the current price.
 */
export type AdvertiserRenewalQuote = {
  campaignId: string;
  name: string;
  productKey: string;
  durationDays: number;
  premiumPlacement: boolean;
  startsAt: string;
  endsAt: string;
  basePriceTzs: string;
  premiumSurchargeTzs: string;
  subtotalTzs: string;
  discountTotalTzs: string;
  cashDueTzs: string;
  creditAppliedTzs: string;
  discounts: AgreedDiscount[];
};

/* ─────────────────────────── Self-service booking ─────────────────────────── */

export const advertiserQuoteInputSchema = z
  .object({
    productKey: z.string().trim().min(1).max(64),
    durationDays: z.coerce.number().int().min(1).max(366),
    premium: z.boolean().default(false),
    voucherCode: z.string().trim().max(40).nullable().default(null),
  })
  .strict();
export type AdvertiserQuoteInput = z.infer<typeof advertiserQuoteInputSchema>;

export const advertiserBookingInputSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    productKey: z.string().trim().min(1).max(64),
    durationDays: z.coerce.number().int().min(1).max(366),
    premium: z.boolean().default(false),
    creative: adCreativeSchema,
    /**
     * Public hotspots to run on. Empty means the whole AdvoWiFi network; the
     * server resolves each hotspot to its operating site before saving.
     */
    hotspotIds: z.array(z.string().uuid()).max(50).default([]),
    voucherCode: z.string().trim().max(40).nullable().default(null),
  })
  .strict();
export type AdvertiserBookingInput = z.infer<
  typeof advertiserBookingInputSchema
>;

/**
 * A draft that has not been approved yet may have its creative corrected — in
 * particular after a rejection, so the advertiser can answer the review note
 * and resubmit without creating a second booking.
 */
export const advertiserCreativeInputSchema = z
  .object({ creative: adCreativeSchema })
  .strict();
export type AdvertiserCreativeInput = z.infer<
  typeof advertiserCreativeInputSchema
>;

export type AdvertiserProductView = {
  key: string;
  name: string;
  channel: string;
  premiumSurchargeBps: number;
  partnerDiscountBps: number;
  rates: Array<{ durationDays: number; priceTzs: string }>;
};

export type AdvertiserHotspotView = {
  id: string;
  name: string;
  city: string;
  region: string;
  category: string;
  description: string;
  imageUrl: string | null;
};

export type AdvertiserBookingQuote = {
  productKey: string;
  productName: string;
  channel: string;
  durationDays: number;
  premium: boolean;
  basePriceTzs: string;
  premiumSurchargeTzs: string;
  subtotalTzs: string;
  discountTotalTzs: string;
  cashDueTzs: string;
  creditAppliedTzs: string;
  discounts: AgreedDiscount[];
};
