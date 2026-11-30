import type { AdCampaignView, AgreedDiscount } from "./ads.js";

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
