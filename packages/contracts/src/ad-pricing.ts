import { z } from "zod";

/**
 * The one advertising engine's price catalogue and quote rules.
 *
 * Money is whole TZS in `bigint`, the same convention as every other amount in
 * the platform. The calculation lives here as a pure function so the API can
 * run exactly the same code the admin screen previews — and so a client can
 * never decide its own price.
 */

export const AD_CHANNELS = [
  "CAPTIVE_PORTAL",
  "PROMOTIONS",
  "EVENTS",
  "HOLIDAYS",
  "JOBS",
] as const;
export type AdChannel = (typeof AD_CHANNELS)[number];
export const adChannelSchema = z.enum(AD_CHANNELS);

export const AD_DISCOUNT_ELIGIBILITIES = [
  "ALL",
  "PARTNER",
  "FIRST_TIME",
  "RETURNING",
  "BULK",
  "VOUCHER",
  "NEGOTIATED",
] as const;
export type AdDiscountEligibility = (typeof AD_DISCOUNT_ELIGIBILITIES)[number];
export const adDiscountEligibilitySchema = z.enum(AD_DISCOUNT_ELIGIBILITIES);

export const AD_DISCOUNT_KINDS = ["PERCENTAGE", "FIXED"] as const;
export type AdDiscountKind = (typeof AD_DISCOUNT_KINDS)[number];
export const adDiscountKindSchema = z.enum(AD_DISCOUNT_KINDS);

/** Whole TZS, positive; mirrors `tzsAmountSchema` without importing the barrel. */
const priceTzsSchema = z
  .union([z.number().int(), z.string().regex(/^\d{1,15}$/)])
  .transform((value) => BigInt(value))
  .refine((value) => value > 0n, "Amount must be positive");

export const adProductRateInputSchema = z
  .object({
    durationDays: z.coerce.number().int().min(1).max(366),
    priceTzs: priceTzsSchema,
    active: z.boolean().default(true),
  })
  .strict();

export type AdProductRateInput = z.infer<typeof adProductRateInputSchema>;

function refineProduct(
  value: {
    rates: Array<{ durationDays: number }>;
  },
  ctx: z.RefinementCtx,
) {
  const seen = new Set<number>();
  for (const rate of value.rates) {
    if (seen.has(rate.durationDays)) {
      ctx.addIssue({
        code: "custom",
        path: ["rates"],
        message: `Duration ${rate.durationDays} days is listed twice`,
      });
    }
    seen.add(rate.durationDays);
  }
}

const adProductFields = {
  name: z.string().trim().min(1).max(80),
  channel: adChannelSchema,
  /** Added on top of the rate when the premium placement is chosen. */
  premiumSurchargeBps: z.coerce.number().int().min(0).max(20_000).default(0),
  /** Automatic Advo Partner discount on this product. */
  partnerDiscountBps: z.coerce.number().int().min(0).max(10_000).default(0),
  commissionEligible: z.boolean().default(true),
  maxInventory: z.coerce
    .number()
    .int()
    .min(1)
    .max(100_000)
    .nullable()
    .default(null),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9_999).default(0),
  rates: z.array(adProductRateInputSchema).min(1).max(24),
};

export const adProductInputSchema = z
  .object({
    key: z
      .string()
      .trim()
      .min(2)
      .max(64)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, digits and dashes"),
    ...adProductFields,
  })
  .strict()
  .superRefine(refineProduct);

export type AdProductInput = z.infer<typeof adProductInputSchema>;

/** The key is permanent: campaigns store it, so editing never renames it. */
export const adProductUpdateSchema = z
  .object(adProductFields)
  .strict()
  .superRefine(refineProduct);
export type AdProductUpdateInput = z.infer<typeof adProductUpdateSchema>;

export const adDiscountInputSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    code: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, "Use letters, digits, dashes or underscores")
      .nullable()
      .default(null),
    kind: adDiscountKindSchema,
    valueBps: z.coerce
      .number()
      .int()
      .min(1)
      .max(10_000)
      .nullable()
      .default(null),
    amountTzs: priceTzsSchema.nullable().default(null),
    eligibility: adDiscountEligibilitySchema.default("ALL"),
    /** Empty = every channel. */
    channels: z.array(adChannelSchema).max(AD_CHANNELS.length).default([]),
    startsAt: z.coerce.date().nullable().default(null),
    endsAt: z.coerce.date().nullable().default(null),
    maxUses: z.coerce
      .number()
      .int()
      .min(1)
      .max(1_000_000)
      .nullable()
      .default(null),
    maxDiscountTzs: priceTzsSchema.nullable().default(null),
    stackable: z.boolean().default(false),
    /** Free advertising: its value is never counted as cash revenue. */
    isCredit: z.boolean().default(false),
    active: z.boolean().default(true),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.kind === "PERCENTAGE" && value.valueBps === null) {
      ctx.addIssue({
        code: "custom",
        path: ["valueBps"],
        message: "A percentage discount needs a percentage",
      });
    }
    if (value.kind === "FIXED" && value.amountTzs === null) {
      ctx.addIssue({
        code: "custom",
        path: ["amountTzs"],
        message: "A fixed discount needs an amount",
      });
    }
    if (value.kind === "PERCENTAGE" && value.amountTzs !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["amountTzs"],
        message: "A percentage discount cannot also carry a fixed amount",
      });
    }
    if (value.kind === "FIXED" && value.valueBps !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["valueBps"],
        message: "A fixed discount cannot also carry a percentage",
      });
    }
    if (
      (value.eligibility === "VOUCHER" || value.eligibility === "NEGOTIATED") &&
      !value.code
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["code"],
        message: "A voucher or negotiated discount needs a code",
      });
    }
    if (value.isCredit && value.valueBps !== 10_000) {
      ctx.addIssue({
        code: "custom",
        path: ["valueBps"],
        message: "Free advertising credits must be 100%",
      });
    }
    if (
      value.startsAt &&
      value.endsAt &&
      value.endsAt.getTime() <= value.startsAt.getTime()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "The end must be after the start",
      });
    }
  });

export type AdDiscountInput = z.infer<typeof adDiscountInputSchema>;
export const adDiscountUpdateSchema = adDiscountInputSchema;
export type AdDiscountUpdateInput = AdDiscountInput;

export const adQuoteInputSchema = z
  .object({
    productKey: z.string().trim().min(1).max(64),
    durationDays: z.coerce.number().int().min(1).max(366),
    premium: z.boolean().default(false),
    buyer: z
      .object({
        partner: z.boolean().default(false),
        priorCampaigns: z.coerce.number().int().min(0).default(0),
        quantity: z.coerce.number().int().min(1).max(1_000).default(1),
      })
      .strict()
      .default(() => ({ partner: false, priorCampaigns: 0, quantity: 1 })),
    /**
     * When the quote is for a known advertiser, the API counts that advertiser's
     * campaigns itself instead of trusting the client's first-time flag.
     */
    advertiserId: z.string().uuid().nullable().default(null),
    /** Names the Advo Partner whose referral produced the sale. */
    partnerResellerId: z.string().uuid().nullable().default(null),
    /** The partner's referral code; resolved to a reseller by the API. */
    partnerCode: z.string().trim().min(4).max(24).nullable().default(null),
    voucherCode: z.string().trim().max(40).nullable().default(null),
    /** Preview clock; the API uses now. */
    at: z.coerce.date().optional(),
  })
  .strict();

export type AdQuoteInput = z.infer<typeof adQuoteInputSchema>;

/**
 * The service-facing shape: the two optional contexts are filled by the API
 * when it has them, so a direct caller does not have to pass `null` explicitly.
 */
export type AdQuoteRequest = Omit<
  AdQuoteInput,
  "advertiserId" | "partnerResellerId" | "partnerCode"
> & {
  advertiserId?: string | null;
  partnerResellerId?: string | null;
  partnerCode?: string | null;
};

/* ─────────────────────────────── The engine ─────────────────────────────── */

export type AdPricingRate = {
  durationDays: number;
  priceTzs: bigint;
  active?: boolean;
};

export type AdPricingProduct = {
  key: string;
  name: string;
  channel: AdChannel;
  premiumSurchargeBps: number;
  partnerDiscountBps: number;
  rates: readonly AdPricingRate[];
};

/** The rules the database stores, in the shape the engine consumes. */
export type AdPricingDiscount = {
  id: string;
  code: string | null;
  name: string;
  kind: AdDiscountKind;
  valueBps: number | null;
  amountTzs: bigint | null;
  eligibility: AdDiscountEligibility;
  channels: readonly AdChannel[];
  startsAt: Date | null;
  endsAt: Date | null;
  maxUses: number | null;
  usedCount: number;
  maxDiscountTzs: bigint | null;
  stackable: boolean;
  isCredit: boolean;
  active: boolean;
};

export type AdQuoteDiscount = {
  /** null for the product's automatic partner discount. */
  id: string | null;
  name: string;
  kind: AdDiscountKind;
  amountTzs: bigint;
  stackable: boolean;
  isCredit: boolean;
  source: "PARTNER" | "RULE";
};

export type AdQuote = {
  productKey: string;
  productName: string;
  channel: AdChannel;
  durationDays: number;
  premium: boolean;
  basePriceTzs: bigint;
  premiumSurchargeTzs: bigint;
  subtotalTzs: bigint;
  discounts: AdQuoteDiscount[];
  discountTotalTzs: bigint;
  /** What the advertiser pays in cash. */
  cashDueTzs: bigint;
  /** Free advertising granted; never counted as revenue. */
  creditAppliedTzs: bigint;
  partnerDiscountApplied: boolean;
};

export type AdPricingErrorCode =
  | "PRODUCT_INACTIVE"
  | "RATE_UNAVAILABLE"
  | "VOUCHER_INVALID"
  | "VOUCHER_EXHAUSTED";

export class AdPricingError extends Error {
  readonly code: AdPricingErrorCode;

  constructor(code: AdPricingErrorCode, message: string) {
    super(message);
    this.name = "AdPricingError";
    this.code = code;
  }
}

const BPS = 10_000n;

function percentageOf(amount: bigint, bps: number): bigint {
  return (amount * BigInt(bps)) / BPS;
}

function channelMatches(rule: AdPricingDiscount, channel: AdChannel): boolean {
  return rule.channels.length === 0 || rule.channels.includes(channel);
}

function withinWindow(rule: AdPricingDiscount, at: Date): boolean {
  if (rule.startsAt && rule.startsAt.getTime() > at.getTime()) return false;
  if (rule.endsAt && rule.endsAt.getTime() < at.getTime()) return false;
  return true;
}

function ruleAmount(rule: AdPricingDiscount, subtotal: bigint): bigint {
  let amount =
    rule.kind === "PERCENTAGE"
      ? percentageOf(subtotal, rule.valueBps ?? 0)
      : (rule.amountTzs ?? 0n);
  if (rule.maxDiscountTzs !== null && amount > rule.maxDiscountTzs) {
    amount = rule.maxDiscountTzs;
  }
  return amount > subtotal ? subtotal : amount;
}

function isEligible(
  rule: AdPricingDiscount,
  context: {
    channel: AdChannel;
    partner: boolean;
    priorCampaigns: number;
    quantity: number;
    voucherCode: string | null;
    at: Date;
  },
): boolean {
  if (!rule.active || !withinWindow(rule, context.at)) return false;
  if (!channelMatches(rule, context.channel)) return false;
  if (rule.maxUses !== null && rule.usedCount >= rule.maxUses) return false;

  switch (rule.eligibility) {
    case "ALL":
      return true;
    case "PARTNER":
      return context.partner;
    case "FIRST_TIME":
      return context.priorCampaigns === 0;
    case "RETURNING":
      return context.priorCampaigns > 0;
    case "BULK":
      return context.quantity >= 2;
    case "VOUCHER":
    case "NEGOTIATED":
      return (
        context.voucherCode !== null &&
        rule.code !== null &&
        rule.code.toLowerCase() === context.voucherCode.toLowerCase()
      );
  }
}

/**
 * Prices one advertising purchase.
 *
 * Discounts do not stack by default: the highest eligible one applies alone.
 * When an Admin marks rules as stackable, the engine compares "best single"
 * against "every stackable rule plus the best non-stackable one" and keeps
 * whichever is larger, capped at the subtotal.
 */
export function quoteAdPrice(input: {
  product: AdPricingProduct;
  discounts: readonly AdPricingDiscount[];
  durationDays: number;
  premium?: boolean;
  partner?: boolean;
  priorCampaigns?: number;
  quantity?: number;
  voucherCode?: string | null;
  at?: Date;
}): AdQuote {
  const at = input.at ?? new Date();
  const partner = input.partner ?? false;
  const priorCampaigns = input.priorCampaigns ?? 0;
  const quantity = input.quantity ?? 1;
  const premium = input.premium ?? false;
  const voucherCode = input.voucherCode?.trim() || null;

  const rate = input.product.rates.find(
    (candidate) =>
      candidate.durationDays === input.durationDays &&
      candidate.active !== false,
  );
  if (!rate) {
    throw new AdPricingError(
      "RATE_UNAVAILABLE",
      `${input.product.name} is not sold for ${input.durationDays} days`,
    );
  }

  const basePriceTzs = rate.priceTzs;
  const premiumSurchargeTzs = premium
    ? percentageOf(basePriceTzs, input.product.premiumSurchargeBps)
    : 0n;
  const subtotalTzs = basePriceTzs + premiumSurchargeTzs;

  const candidates: AdQuoteDiscount[] = [];
  const partnerDiscountApplied =
    partner && input.product.partnerDiscountBps > 0;
  if (partnerDiscountApplied) {
    candidates.push({
      id: null,
      name: "Advo Partner discount",
      kind: "PERCENTAGE",
      amountTzs: percentageOf(subtotalTzs, input.product.partnerDiscountBps),
      stackable: false,
      isCredit: false,
      source: "PARTNER",
    });
  }

  const context = {
    channel: input.product.channel,
    partner,
    priorCampaigns,
    quantity,
    voucherCode,
    at,
  };

  // A code the advertiser typed must resolve to a real rule, or the quote would
  // silently ignore it. Exhausted codes say so separately.
  if (voucherCode) {
    const matching = input.discounts.filter(
      (rule) =>
        rule.code !== null &&
        rule.code.toLowerCase() === voucherCode.toLowerCase() &&
        (rule.eligibility === "VOUCHER" || rule.eligibility === "NEGOTIATED"),
    );
    if (matching.length === 0) {
      throw new AdPricingError(
        "VOUCHER_INVALID",
        `"${voucherCode}" is not a valid advertising voucher`,
      );
    }
    if (
      matching.every(
        (rule) => rule.maxUses !== null && rule.usedCount >= rule.maxUses,
      )
    ) {
      throw new AdPricingError(
        "VOUCHER_EXHAUSTED",
        `"${voucherCode}" has reached its usage limit`,
      );
    }
  }

  for (const rule of input.discounts) {
    if (!isEligible(rule, context)) continue;
    const amountTzs = ruleAmount(rule, subtotalTzs);
    if (amountTzs <= 0n) continue;
    candidates.push({
      id: rule.id,
      name: rule.name,
      kind: rule.kind,
      amountTzs,
      stackable: rule.stackable,
      isCredit: rule.isCredit,
      source: "RULE",
    });
  }

  const chosen = chooseDiscounts(candidates);
  const discountTotalTzs = chosen.reduce(
    (sum, discount) => sum + discount.amountTzs,
    0n,
  );
  const cappedTotal =
    discountTotalTzs > subtotalTzs ? subtotalTzs : discountTotalTzs;
  const creditAppliedTzs = chosen
    .filter((discount) => discount.isCredit)
    .reduce((sum, discount) => sum + discount.amountTzs, 0n);
  const cashDueTzs = subtotalTzs - cappedTotal;

  return {
    productKey: input.product.key,
    productName: input.product.name,
    channel: input.product.channel,
    durationDays: input.durationDays,
    premium,
    basePriceTzs,
    premiumSurchargeTzs,
    subtotalTzs,
    discounts: chosen,
    discountTotalTzs: cappedTotal,
    cashDueTzs,
    creditAppliedTzs:
      creditAppliedTzs > cappedTotal ? cappedTotal : creditAppliedTzs,
    partnerDiscountApplied,
  };
}

function chooseDiscounts(
  candidates: readonly AdQuoteDiscount[],
): AdQuoteDiscount[] {
  if (candidates.length === 0) return [];

  const best = (items: readonly AdQuoteDiscount[]) =>
    items.reduce((winner, item) =>
      item.amountTzs > winner.amountTzs ? item : winner,
    );

  const bestSingle = best(candidates);
  const stackable = candidates.filter((discount) => discount.stackable);
  if (stackable.length === 0) return [bestSingle];

  const nonStackable = candidates.filter((discount) => !discount.stackable);
  const stacked = [
    ...stackable,
    ...(nonStackable.length > 0 ? [best(nonStackable)] : []),
  ];
  const stackedTotal = stacked.reduce(
    (sum, discount) => sum + discount.amountTzs,
    0n,
  );

  return stackedTotal > bestSingle.amountTzs && stackedTotal > 0n
    ? stacked
    : [bestSingle];
}
