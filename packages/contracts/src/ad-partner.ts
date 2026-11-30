import { z } from "zod";

/** How an Advo Partner's referral commission is calculated. */
export const AD_PARTNER_COMMISSION_MODES = ["PERCENTAGE", "FIXED"] as const;
export type AdPartnerCommissionMode =
  (typeof AD_PARTNER_COMMISSION_MODES)[number];
export const adPartnerCommissionModeSchema = z.enum(
  AD_PARTNER_COMMISSION_MODES,
);

export const AD_PARTNER_COMMISSION_STATES = [
  "PENDING_HOLD",
  "AVAILABLE",
  "REVERSED",
] as const;
export type AdPartnerCommissionState =
  (typeof AD_PARTNER_COMMISSION_STATES)[number];
export const adPartnerCommissionStateSchema = z.enum(
  AD_PARTNER_COMMISSION_STATES,
);

/** A partner code an Advo Partner gives the advertiser it referred. */
export const adPartnerCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{4,24}$/, "Use 4–24 letters, digits or dashes");

export const adPartnerCodeInputSchema = z
  .object({
    code: adPartnerCodeSchema.nullable(),
  })
  .strict();
export type AdPartnerCodeInput = z.infer<typeof adPartnerCodeInputSchema>;

const partnerPolicyFields = {
  name: z.string().trim().min(2).max(120),
  /** Null applies the rule to every partner. */
  partnerResellerId: z.string().uuid().nullable().default(null),
  /** Null applies the rule to every advertising product. */
  productKey: z.string().trim().min(1).max(80).nullable().default(null),
  mode: adPartnerCommissionModeSchema,
  basisPoints: z.coerce
    .number()
    .int()
    .min(1)
    .max(10_000)
    .nullable()
    .default(null),
  fixedTzs: z.coerce
    .number()
    .int()
    .min(1)
    .max(1_000_000_000)
    .nullable()
    .default(null),
  holdDays: z.coerce.number().int().min(0).max(365).default(0),
  active: z.boolean().default(true),
  effectiveFrom: z.coerce.date().default(() => new Date()),
  effectiveTo: z.coerce.date().nullable().default(null),
};

function refinePartnerPolicy(
  value: {
    mode: AdPartnerCommissionMode;
    basisPoints: number | null;
    fixedTzs: number | null;
    effectiveFrom: Date;
    effectiveTo: Date | null;
  },
  ctx: z.RefinementCtx,
) {
  if (value.mode === "PERCENTAGE" && !value.basisPoints) {
    ctx.addIssue({
      code: "custom",
      path: ["basisPoints"],
      message: "A percentage policy needs basis points",
    });
  }
  if (value.mode === "FIXED" && !value.fixedTzs) {
    ctx.addIssue({
      code: "custom",
      path: ["fixedTzs"],
      message: "A fixed policy needs an amount",
    });
  }
  if (value.effectiveTo && value.effectiveTo <= value.effectiveFrom) {
    ctx.addIssue({
      code: "custom",
      path: ["effectiveTo"],
      message: "The policy must end after it starts",
    });
  }
}

export const adPartnerPolicyInputSchema = z
  .object(partnerPolicyFields)
  .strict()
  .superRefine(refinePartnerPolicy);
export type AdPartnerPolicyInput = z.infer<typeof adPartnerPolicyInputSchema>;

export const adPartnerPolicyUpdateSchema = z
  .object({ ...partnerPolicyFields, active: z.boolean().optional() })
  .strict()
  .superRefine(refinePartnerPolicy);
export type AdPartnerPolicyUpdate = z.infer<typeof adPartnerPolicyUpdateSchema>;

export type AdPartnerPolicyView = {
  id: string;
  name: string;
  partnerResellerId: string | null;
  partnerName: string | null;
  productKey: string | null;
  productName: string | null;
  mode: AdPartnerCommissionMode;
  basisPoints: number | null;
  fixedTzs: string | null;
  holdDays: number;
  active: boolean;
  effectiveFrom: string;
  effectiveTo: string | null;
  createdAt: string;
};

export type AdPartnerCommissionView = {
  id: string;
  partnerResellerId: string;
  partnerName: string;
  campaignId: string;
  campaignName: string;
  paymentId: string;
  policyName: string;
  baseTzs: string;
  amountTzs: string;
  state: AdPartnerCommissionState;
  availableAt: string;
  releasedAt: string | null;
  reversedAt: string | null;
  reversalReason: string | null;
  createdAt: string;
};

export type AdPartnerSummary = {
  /** Not yet withdrawable. */
  pendingTzs: string;
  /** Withdrawable through the partner's normal wallet. */
  availableTzs: string;
  reversedTzs: string;
  count: number;
  partners: number;
};

export type AdPartnerCodeRow = {
  resellerId: string;
  businessName: string;
  status: string;
  code: string | null;
};

export const adPartnerCodeResolveSchema = z.object({
  code: z.string().trim().min(1).max(24),
});
export type AdPartnerCodeResolve = z.infer<typeof adPartnerCodeResolveSchema>;

/** One campaign referred by this partner, with what it earned them. */
export type PartnerReferralRow = {
  campaignId: string;
  name: string;
  advertiserName: string;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  paid: boolean;
  commissionTzs: string;
  commissionState: AdPartnerCommissionState | null;
};

/** A partner's own view of the referrals and commission they earned. */
export type PartnerDashboard = {
  partner: {
    resellerId: string;
    businessName: string;
    code: string | null;
  };
  totals: {
    pendingTzs: string;
    availableTzs: string;
    reversedTzs: string;
    commissionCount: number;
  };
  referrals: PartnerReferralRow[];
  commissions: AdPartnerCommissionView[];
};

/** How many months of statement a partner may ask for. */
export const partnerStatementQuerySchema = z
  .object({
    months: z.coerce.number().int().min(1).max(24).default(6),
  })
  .strict();
export type PartnerStatementQuery = z.infer<typeof partnerStatementQuerySchema>;

export const PARTNER_STATEMENT_KINDS = [
  "COMMISSION_RELEASE",
  "COMMISSION_REVERSAL",
  "WITHDRAWAL",
] as const;
export type PartnerStatementKind = (typeof PARTNER_STATEMENT_KINDS)[number];

/** One month of the partner's advertising payout statement. */
export type PartnerStatementMonth = {
  /** `YYYY-MM`, in UTC. */
  month: string;
  /** Commissions whose hold finished this month. */
  releasedTzs: string;
  /** Commissions removed because their payment was refunded. */
  reversedTzs: string;
  /** Withdrawals from the reseller wallet completed this month. */
  withdrawnTzs: string;
  /** `released - reversed - withdrawn`. */
  netTzs: string;
  entries: number;
};

export type PartnerStatementEntry = {
  id: string;
  at: string;
  kind: PartnerStatementKind;
  label: string;
  amountTzs: string;
  /** Withdrawal state; null for commission rows. */
  state: string | null;
};

/**
 * A partner's monthly statement: advertising commission releases and reversals
 * next to what left their wallet, newest month first.
 */
export type PartnerStatement = {
  partner: {
    resellerId: string;
    businessName: string;
    code: string | null;
  };
  months: PartnerStatementMonth[];
  entries: PartnerStatementEntry[];
};
