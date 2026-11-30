import { z } from "zod";
import { visibilityKeySchema, type VisibilityKey } from "./features.js";

/**
 * Advertising campaigns.
 *
 * A campaign is authored by Admin and matched to a placement at request time.
 * The portal never decides eligibility for itself: it asks for the campaigns
 * that are *eligible* for this site and placement, and renders nothing when the
 * answer is empty. That is what lets a `REQUIRED` placement collapse honestly
 * instead of showing an empty card.
 */

/** The three reviewed creative looks. Kept in step with `AdTheme` in `@advo/ui`. */
export const AD_THEMES = ["cafe", "tech", "style"] as const;
export type AdTheme = (typeof AD_THEMES)[number];
export const adThemeSchema = z.enum(AD_THEMES);

export const AD_CAMPAIGN_STATUSES = ["DRAFT", "ACTIVE", "PAUSED", "ENDED"] as const;
export type AdCampaignStatus = (typeof AD_CAMPAIGN_STATUSES)[number];
export const adCampaignStatusSchema = z.enum(AD_CAMPAIGN_STATUSES);

/** The Explore feed a featured campaign belongs to. */
export const AD_EXPLORE_CATEGORIES = [
  "PROMOTIONS",
  "EVENTS",
  "HOLIDAYS",
  "JOBS",
] as const;
export type AdExploreCategory = (typeof AD_EXPLORE_CATEGORIES)[number];
export const adExploreCategorySchema = z.enum(AD_EXPLORE_CATEGORIES);

const uuidStringSchema = z.string().uuid();

/**
 * The creative itself.
 *
 * Only reviewed fields — the portal composes the layout, so a campaign can
 * never inject markup or arbitrary styling into the guest page.
 */
export const adCreativeSchema = z
  .object({
    /** The sponsoring business, shown as the credit line. */
    business: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(240).default(""),
    /** Call-to-action label; the destination stays platform-controlled for now. */
    cta: z.string().trim().max(60).default("Learn more"),
    theme: adThemeSchema.default("cafe"),
    /** Optional reviewed image; the illustrated artwork is used when absent. */
    imageUrl: z.union([z.string().trim().url().max(500), z.literal("")]).optional(),
    /** Optional contact phone or WhatsApp number. */
    phone: z.string().trim().max(40).optional(),
    /** Optional target website or promo link. */
    url: z.union([z.string().trim().url().max(500), z.literal("")]).optional(),
  })
  .strict();

export type AdCreative = z.infer<typeof adCreativeSchema>;

/**
 * Who a campaign may be served to.
 *
 * Empty lists mean everyone — the natural default for a platform-wide campaign.
 * A campaign that names other resellers must not leak into this portal, which is
 * the acceptance case "campaign is active but its audience is another reseller".
 */
export const adTargetingSchema = z
  .object({
    resellerIds: z.array(uuidStringSchema).max(500).default([]),
    siteIds: z.array(uuidStringSchema).max(2000).default([]),
  })
  .strict();

export type AdTargeting = z.infer<typeof adTargetingSchema>;

/**
 * A business that buys advertising.
 *
 * Recorded by Advo staff in Phase One; a self-service login attaches later.
 */
export const advertiserInputSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    contactName: z.string().trim().max(80).nullable().default(null),
    phone: z.string().trim().max(40).nullable().default(null),
    email: z.string().trim().email().max(160).nullable().default(null),
    notes: z.string().trim().max(500).default(""),
    active: z.boolean().default(true),
  })
  .strict();

export type AdvertiserInput = z.infer<typeof advertiserInputSchema>;

/**
 * The commercial terms of a paid campaign.
 *
 * The server re-quotes these on save; the client only chooses the product, the
 * duration and the qualifying context. Prices are never sent from the browser.
 */
export const adCampaignCommercialSchema = z
  .object({
    advertiserId: uuidStringSchema,
    productKey: z.string().trim().min(1).max(64),
    durationDays: z.coerce.number().int().min(1).max(366),
    premium: z.boolean().default(false),
    /** An Advo Partner whose referral produced the sale, when there is one. */
    partnerResellerId: uuidStringSchema.nullable().default(null),
    /** The partner's referral code, resolved to a reseller by the server. */
    partnerCode: z.string().trim().min(4).max(24).nullable().default(null),
    voucherCode: z.string().trim().max(40).nullable().default(null),
  })
  .strict();

export type AdCampaignCommercial = z.infer<typeof adCampaignCommercialSchema>;

export const adCampaignInputSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    status: adCampaignStatusSchema.default("DRAFT"),
    /** The placements this campaign may be served for; at least one. */
    placements: z.array(visibilityKeySchema).min(1).max(5),
    creative: adCreativeSchema,
    targeting: adTargetingSchema.default({ resellerIds: [], siteIds: [] }),
    startsAt: z.coerce.date().nullable().default(null),
    endsAt: z.coerce.date().nullable().default(null),
    /** Null keeps a house campaign (or the current terms when editing). */
    commercial: adCampaignCommercialSchema.nullable().default(null),
    /** Which Explore feed the creative is placed in; null for banner-only. */
    exploreCategory: adExploreCategorySchema.nullable().default(null),
  })
  .strict()
  .refine((value) => !value.startsAt || !value.endsAt || value.startsAt <= value.endsAt, {
    message: "The campaign cannot end before it starts",
    path: ["endsAt"],
  });

export type AdCampaignInput = z.infer<typeof adCampaignInputSchema>;

/** One campaign as delivered to a portal, already filtered for the placement. */
export type DeliveredAdCampaign = {
  id: string;
  placement: VisibilityKey;
  creative: AdCreative;
};

export const AD_PAYMENT_METHODS = [
  "CASH",
  "MOBILE_MONEY",
  "BANK_TRANSFER",
  "OTHER",
] as const;
export type AdPaymentMethod = (typeof AD_PAYMENT_METHODS)[number];
export const adPaymentMethodSchema = z.enum(AD_PAYMENT_METHODS);

export const AD_PAYMENT_STATES = ["CONFIRMED", "REFUNDED"] as const;
export type AdPaymentState = (typeof AD_PAYMENT_STATES)[number];

/** What the admin records when an advertiser has paid. */
export const adCampaignPaymentInputSchema = z
  .object({
    method: adPaymentMethodSchema,
    reference: z.string().trim().max(80).nullable().default(null),
  })
  .strict();

export type AdCampaignPaymentInput = z.infer<
  typeof adCampaignPaymentInputSchema
>;

/** A mobile-money prompt Advo sends to the advertiser's phone. */
export const adMobilePaymentInputSchema = z
  .object({
    phoneNumber: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{9,15}$/, "Use a phone number like +255712345678"),
    firstName: z.string().trim().min(1).max(60),
    lastName: z.string().trim().min(1).max(60),
    email: z.string().trim().email().max(160),
  })
  .strict();

export type AdMobilePaymentInput = z.infer<typeof adMobilePaymentInputSchema>;

export const AD_PAYMENT_ATTEMPT_STATES = [
  "CREATED",
  "DISPATCHING",
  "PENDING",
  "UNKNOWN",
  "COMPLETED",
  "FAILED",
  "EXPIRED",
  "VOIDED",
  "NEEDS_REVIEW",
] as const;
export type AdPaymentAttemptStatus =
  (typeof AD_PAYMENT_ATTEMPT_STATES)[number];

export type AdPaymentAttemptView = {
  id: string;
  campaignId: string;
  state: AdPaymentAttemptStatus;
  amountTzs: string;
  phoneNumber: string;
  providerReference: string | null;
  expiresAt: string | null;
  completedAt: string | null;
  lastError: string | null;
  paymentId: string | null;
  createdAt: string;
};

/** The result of turning a guest promotion lead into a campaign. */
export type PromotionConversion = {
  requestId: string;
  advertiser: { id: string; name: string };
  campaign: AdCampaignView;
};

export type AdCampaignPaymentView = {
  id: string;
  amountTzs: string;
  creditAppliedTzs: string;
  method: AdPaymentMethod;
  reference: string | null;
  state: AdPaymentState;
  receivedAt: string;
  recognizedAt: string | null;
  refundedAt: string | null;
  refundReason: string | null;
};

/**
 * The campaign's billing position.
 *
 * `NOT_BILLABLE` is a house campaign; `CREDIT_ONLY` is a paid campaign granted
 * entirely as free advertising, which needs no cash but still carries a price.
 */
export type AdCampaignPaymentState =
  | "NOT_BILLABLE"
  | "UNPAID"
  | "PAID"
  | "REFUNDED"
  | "CREDIT_ONLY";

/** One discount as it was applied when the campaign was agreed. */
export type AgreedDiscount = {
  id: string | null;
  name: string;
  kind: string;
  amountTzs: string;
  stackable: boolean;
  isCredit: boolean;
  source: "PARTNER" | "RULE";
};

/** Review position of a self-service campaign. */
export const AD_CAMPAIGN_REVIEW_STATES = [
  "NOT_SUBMITTED",
  "PENDING_REVIEW",
  "APPROVED",
  "REJECTED",
] as const;
export type AdCampaignReviewState =
  (typeof AD_CAMPAIGN_REVIEW_STATES)[number];
export const adCampaignReviewStateSchema = z.enum(AD_CAMPAIGN_REVIEW_STATES);

export const adCampaignReviewSchema = z
  .object({
    decision: z.enum(["approve", "reject"]),
    note: z.string().trim().max(500).nullable().default(null),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.decision === "reject" &&
      (!value.note || value.note.trim().length < 3)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Give a reason when rejecting a campaign",
      });
    }
  });
export type AdCampaignReviewInput = z.infer<typeof adCampaignReviewSchema>;

/** One campaign as the admin screens read it back. */
export type AdCampaignView = {
  id: string;
  name: string;
  status: AdCampaignStatus;
  placements: string[];
  creative: AdCreative;
  targeting: AdTargeting;
  startsAt: string | null;
  endsAt: string | null;
  /** Null for an Advo house campaign. */
  advertiser: { id: string; name: string } | null;
  productKey: string | null;
  exploreCategory: AdExploreCategory | null;
  /** The guest promotion lead this campaign came from, when it came from one. */
  promotionRequestId: string | null;
  durationDays: number | null;
  premiumPlacement: boolean;
  partnerResellerId: string | null;
  /** The agreed price snapshot; money is a decimal string on the wire. */
  basePriceTzs: string | null;
  premiumSurchargeTzs: string | null;
  subtotalTzs: string | null;
  discountTotalTzs: string | null;
  cashDueTzs: string | null;
  creditAppliedTzs: string | null;
  discounts: AgreedDiscount[];
  agreedAt: string | null;
  reviewState: AdCampaignReviewState;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  paymentState: AdCampaignPaymentState;
  payments: AdCampaignPaymentView[];
};

/**
 * Whether a campaign is eligible for a placement at an instant.
 *
 * Dates are half-open on the way in and inclusive on the way out: a campaign
 * that starts this second is live, and one whose end has passed is not.
 */
export function isCampaignEligible(
  campaign: { status: string; placements: string[]; targeting: AdTargeting; startsAt?: Date | null; endsAt?: Date | null },
  placement: string,
  audience: { resellerId: string; siteId: string },
  now: Date = new Date(),
): boolean {
  if (campaign.status !== "ACTIVE") return false;
  if (!campaign.placements.includes(placement)) return false;
  if (campaign.startsAt && campaign.startsAt > now) return false;
  if (campaign.endsAt && campaign.endsAt < now) return false;

  const { resellerIds, siteIds } = campaign.targeting;
  const targetsReseller = resellerIds.length === 0 || resellerIds.includes(audience.resellerId);
  const targetsSite = siteIds.length === 0 || siteIds.includes(audience.siteId);
  // A campaign naming a specific audience must match on both axes it names.
  if (resellerIds.length > 0 && !targetsReseller) return false;
  if (siteIds.length > 0 && !targetsSite) return false;
  return true;
}

/** Filters a campaign list down to the ones this site may actually be served. */
export function eligibleCampaigns<T extends { status: string; placements: string[]; targeting: AdTargeting; startsAt?: Date | null; endsAt?: Date | null }>(
  campaigns: readonly T[],
  placement: string,
  audience: { resellerId: string; siteId: string },
  now: Date = new Date(),
): T[] {
  return campaigns.filter((campaign) => isCampaignEligible(campaign, placement, audience, now));
}
