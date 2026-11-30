import type {
  AdCampaignPaymentInput,
  AdMobilePaymentInput,
  AdPaymentAttemptView,
} from "@advo/contracts";
import {
  prisma,
  type AdCampaignPayment,
  type AdPaymentAttempt,
  type Prisma,
} from "@advo/db";
import {
  PaymentProviderError,
  type MobilePaymentRequest,
  type ProviderPaymentStatus,
} from "@advo/payments";
import {
  compactIdempotencyKey,
  sha256Hex,
  stableStringify,
} from "../../common/crypto.js";
import {
  badRequest,
  conflict,
  isUniqueViolation,
  notFound,
} from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { getPaymentProvider, webhookUrl } from "../../common/providers.js";
import { platformAccount, postJournal } from "../ledger/ledger.service.js";
import { bumpCampaignGeneration } from "../subscriptions/portal-cache.js";
import {
  accrueAdPartnerCommission,
  reverseAdPartnerCommission,
} from "./ad-partner-commissions.service.js";

type Tx = Prisma.TransactionClient;

const OPEN_AD_ATTEMPT_STATES = [
  "CREATED",
  "DISPATCHING",
  "PENDING",
  "UNKNOWN",
] as const;

export function adPaymentAttemptView(
  row: AdPaymentAttempt,
): AdPaymentAttemptView {
  return {
    id: row.id,
    campaignId: row.campaignId,
    state: row.state,
    amountTzs: row.amountTzs.toString(),
    phoneNumber: row.phoneNumber,
    providerReference: row.providerReference,
    expiresAt: row.expiresAt?.toISOString() ?? null,
    completedAt: row.completedAt?.toISOString() ?? null,
    lastError: row.lastError,
    paymentId: row.paymentId,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listCampaignPaymentAttempts(campaignId: string) {
  const campaign = await prisma.adCampaign.findUnique({
    where: { id: campaignId },
    select: { id: true },
  });
  if (!campaign) notFound("Campaign not found");
  const rows = await prisma.adPaymentAttempt.findMany({
    where: { campaignId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return rows.map(adPaymentAttemptView);
}

export function paymentView(row: AdCampaignPayment) {
  return {
    id: row.id,
    amountTzs: row.amountTzs.toString(),
    creditAppliedTzs: row.creditAppliedTzs.toString(),
    method: row.method,
    reference: row.reference,
    state: row.state,
    receivedAt: row.receivedAt.toISOString(),
    recognizedAt: row.recognizedAt?.toISOString() ?? null,
    refundedAt: row.refundedAt?.toISOString() ?? null,
    refundReason: row.refundReason,
  };
}

/**
 * Records money Advo received for a campaign.
 *
 * Cash goes to the cash account and the same amount to deferred advertising
 * revenue: it becomes revenue only when the campaign actually goes live. Free
 * credit is never posted here — it is not money.
 */
export async function recordCampaignPayment(
  adminUserId: string,
  campaignId: string,
  input: AdCampaignPaymentInput,
) {
  const result = await prisma.$transaction(async (tx) => {
    const campaign = await tx.adCampaign.findUnique({
      where: { id: campaignId },
      include: { payments: true },
    });
    if (!campaign) notFound("Campaign not found");
    if (campaign.cashDueTzs === null) {
      badRequest("This is a house campaign; there is nothing to bill");
    }
    if (campaign.payments.some((payment) => payment.state === "CONFIRMED")) {
      conflict("This campaign has already been paid");
    }

    const cashDue = campaign.cashDueTzs;
    if (cashDue <= 0n) {
      badRequest("Nothing is due for this campaign; activate it instead");
    }

    const payment = await tx.adCampaignPayment.create({
      data: {
        campaignId,
        amountTzs: cashDue,
        creditAppliedTzs: campaign.creditAppliedTzs ?? 0n,
        method: input.method,
        reference: input.reference,
        receivedAt: new Date(),
        confirmedByUserId: adminUserId,
      },
    });

    await postJournal(tx, {
      sourceKey: `ad_payment:${payment.id}`,
      sourceType: "ad_payment",
      description: `Advertising payment — ${campaign.name}`,
      actorUserId: adminUserId,
      lines: [
        { account: platformAccount("PLATFORM_CASH_RECEIVED"), debit: cashDue },
        {
          account: platformAccount("PLATFORM_ADVERTISING_DEFERRED"),
          credit: cashDue,
        },
      ],
    });

    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_campaign.payment_recorded",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: {
        paymentId: payment.id,
        amountTzs: cashDue.toString(),
        method: input.method,
        reference: input.reference,
      },
    });

    await accrueAdPartnerCommission(
      tx,
      {
        id: campaign.id,
        name: campaign.name,
        partnerResellerId: campaign.partnerResellerId,
        productKey: campaign.productKey,
      },
      {
        id: payment.id,
        amountTzs: payment.amountTzs,
        receivedAt: payment.receivedAt,
      },
    );
    return payment;
  });
  bumpCampaignGeneration();
  return paymentView(result);
}

/**
 * Moves a confirmed payment from deferred to revenue when the campaign starts.
 *
 * Called from the status change that publishes the campaign, inside the same
 * transaction, so a campaign can never go live without its revenue recognised.
 */
export async function recognizeCampaignRevenue(tx: Tx, campaignId: string) {
  const payments = await tx.adCampaignPayment.findMany({
    where: { campaignId, state: "CONFIRMED", recognizedAt: null },
  });
  for (const payment of payments) {
    await postJournal(tx, {
      sourceKey: `ad_revenue:${payment.id}`,
      sourceType: "ad_revenue",
      description: "Advertising revenue recognised on activation",
      lines: [
        {
          account: platformAccount("PLATFORM_ADVERTISING_DEFERRED"),
          debit: payment.amountTzs,
        },
        {
          account: platformAccount("PLATFORM_ADVERTISING_REVENUE"),
          credit: payment.amountTzs,
        },
      ],
    });
    await tx.adCampaignPayment.update({
      where: { id: payment.id },
      data: { recognizedAt: new Date() },
    });
  }
}

/**
 * Refunds the confirmed payment and pauses a live campaign.
 *
 * The journal reverses exactly the entries the payment produced: revenue when
 * it was already recognised, deferred otherwise.
 */
export async function refundCampaignPayment(
  adminUserId: string,
  campaignId: string,
  reason: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    const campaign = await tx.adCampaign.findUnique({
      where: { id: campaignId },
      include: { payments: { orderBy: { createdAt: "desc" } } },
    });
    if (!campaign) notFound("Campaign not found");
    const payment = campaign.payments.find((row) => row.state === "CONFIRMED");
    if (!payment)
      badRequest("This campaign has no confirmed payment to refund");

    await postJournal(tx, {
      sourceKey: `ad_refund:${payment.id}`,
      sourceType: "ad_refund",
      description: `Advertising refund — ${campaign.name}`,
      actorUserId: adminUserId,
      lines: payment.recognizedAt
        ? [
            {
              account: platformAccount("PLATFORM_ADVERTISING_REVENUE"),
              debit: payment.amountTzs,
            },
            {
              account: platformAccount("PLATFORM_CASH_RECEIVED"),
              credit: payment.amountTzs,
            },
          ]
        : [
            {
              account: platformAccount("PLATFORM_ADVERTISING_DEFERRED"),
              debit: payment.amountTzs,
            },
            {
              account: platformAccount("PLATFORM_CASH_RECEIVED"),
              credit: payment.amountTzs,
            },
          ],
    });

    const refunded = await tx.adCampaignPayment.update({
      where: { id: payment.id },
      data: {
        state: "REFUNDED",
        refundedAt: new Date(),
        refundReason: reason,
      },
    });

    await reverseAdPartnerCommission(tx, payment.id, reason);

    if (campaign.status === "ACTIVE") {
      await tx.adCampaign.update({
        where: { id: campaignId },
        data: { status: "PAUSED" },
      });
    }

    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_campaign.refunded",
      targetType: "AdCampaign",
      targetId: campaignId,
      reason,
      metadata: {
        paymentId: payment.id,
        amountTzs: payment.amountTzs.toString(),
        paused: campaign.status === "ACTIVE",
      },
    });
    return refunded;
  });
  bumpCampaignGeneration();
  return paymentView(result);
}

/**
 * Sends a mobile-money request to the advertiser's phone.
 *
 * The prompt lands on the phone; nothing is considered paid until the signed
 * webhook (or a provider lookup) says so.
 */
export async function startCampaignMobilePayment(
  adminUserId: string,
  campaignId: string,
  input: AdMobilePaymentInput,
): Promise<AdPaymentAttemptView> {
  const provider = getPaymentProvider();
  let prepared: { attempt: AdPaymentAttempt; dispatch: boolean };
  try {
    prepared = await prisma.$transaction(async (tx) => {
      const campaign = await tx.adCampaign.findUnique({
        where: { id: campaignId },
        include: {
          payments: { where: { state: "CONFIRMED" } },
          adPaymentAttempts: {
            where: { state: { in: [...OPEN_AD_ATTEMPT_STATES] } },
            orderBy: { createdAt: "desc" },
          },
        },
      });
      if (!campaign) notFound("Campaign not found");
      if (campaign.cashDueTzs === null) {
        badRequest("This is a house campaign; there is nothing to bill");
      }
      if (campaign.payments.length > 0) {
        conflict("This campaign has already been paid");
      }
      const cashDue = campaign.cashDueTzs;
      if (cashDue <= 0n) {
        badRequest("Nothing is due for this campaign; activate it instead");
      }

      const open = campaign.adPaymentAttempts[0];
      if (open) return { attempt: open, dispatch: open.state === "CREATED" };

      const request: MobilePaymentRequest = {
        amountTzs: Number(cashDue),
        phoneNumber: input.phoneNumber,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        webhookUrl: webhookUrl(),
        metadata: { campaignId, purpose: "AD_CAMPAIGN" },
      };
      const created = await tx.adPaymentAttempt.create({
        data: {
          campaignId,
          provider: provider.name,
          providerAccountId: provider.accountId,
          idempotencyKey: compactIdempotencyKey("ad"),
          requestPayload: request as unknown as Prisma.InputJsonValue,
          requestHash: sha256Hex(stableStringify(request)),
          amountTzs: cashDue,
          phoneNumber: input.phoneNumber,
          customerName: `${input.firstName} ${input.lastName}`.trim(),
          createdByUserId: adminUserId,
        },
      });
      return { attempt: created, dispatch: true };
    });
  } catch (error) {
    // The partial unique index makes a second in-flight request impossible;
    // the loser of the race returns the attempt the winner created.
    if (isUniqueViolation(error)) {
      const open = await prisma.adPaymentAttempt.findFirst({
        where: {
          campaignId,
          state: { in: [...OPEN_AD_ATTEMPT_STATES] },
        },
        orderBy: { createdAt: "desc" },
      });
      if (open) {
        return open.state === "CREATED"
          ? dispatchAdPaymentAttempt(open.id)
          : adPaymentAttemptView(open);
      }
    }
    throw error;
  }

  if (!prepared.dispatch) return adPaymentAttemptView(prepared.attempt);
  return dispatchAdPaymentAttempt(prepared.attempt.id);
}

/** Sends the saved request once; an ambiguous failure is reconciled later. */
export async function dispatchAdPaymentAttempt(
  attemptId: string,
): Promise<AdPaymentAttemptView> {
  const claimed = await prisma.adPaymentAttempt.updateMany({
    where: {
      id: attemptId,
      state: { in: ["CREATED", "UNKNOWN"] },
      providerReference: null,
    },
    data: { state: "DISPATCHING" },
  });
  const attempt = await prisma.adPaymentAttempt.findUniqueOrThrow({
    where: { id: attemptId },
  });
  if (claimed.count === 0) return adPaymentAttemptView(attempt);

  try {
    const result = await getPaymentProvider().createMobilePayment(
      attempt.requestPayload as unknown as MobilePaymentRequest,
      attempt.idempotencyKey,
    );
    const updated = await prisma.adPaymentAttempt.update({
      where: { id: attemptId },
      data: {
        providerReference: result.reference,
        state: result.status === "pending" ? "PENDING" : "FAILED",
        expiresAt: result.expiresAt ? new Date(result.expiresAt) : null,
        lastError:
          result.status === "pending"
            ? null
            : `Provider returned ${result.status}`,
      },
    });
    return adPaymentAttemptView(updated);
  } catch (error) {
    const ambiguous = error instanceof PaymentProviderError && error.ambiguous;
    const updated = await prisma.adPaymentAttempt.update({
      where: { id: attemptId },
      data: {
        state: ambiguous ? "UNKNOWN" : "FAILED",
        lastError:
          error instanceof Error ? error.message.slice(0, 500) : String(error),
      },
    });
    return adPaymentAttemptView(updated);
  }
}

/**
 * Asks the provider what happened and applies the answer.
 *
 * This is the same truth path the webhook uses, so a missed or late webhook
 * cannot leave a paid campaign looking unpaid.
 */
export async function checkAdPaymentAttempt(
  actorUserId: string | null,
  attemptId: string,
): Promise<AdPaymentAttemptView> {
  const attempt = await prisma.adPaymentAttempt.findUnique({
    where: { id: attemptId },
  });
  if (!attempt) notFound("Payment attempt not found");
  if (
    !attempt.providerReference &&
    (attempt.state === "CREATED" || attempt.state === "UNKNOWN")
  ) {
    return dispatchAdPaymentAttempt(attemptId);
  }
  if (!attempt.providerReference) return adPaymentAttemptView(attempt);

  let truth;
  try {
    truth = await getPaymentProvider().getPayment(attempt.providerReference);
  } catch (error) {
    const updated = await prisma.adPaymentAttempt.update({
      where: { id: attemptId },
      data: {
        lastCheckedAt: new Date(),
        lastError:
          error instanceof Error ? error.message.slice(0, 500) : String(error),
      },
    });
    return adPaymentAttemptView(updated);
  }

  await prisma.$transaction((tx) =>
    applyAdvertisingPaymentOutcome(tx, {
      providerAccountId: attempt.providerAccountId,
      reference: attempt.providerReference!,
      status: truth.status,
      amountTzs: BigInt(truth.amountTzs),
      currency: truth.currency,
      feeTzs: truth.feeTzs !== undefined ? BigInt(truth.feeTzs) : null,
      source: "lookup",
      actorUserId,
    }),
  );
  const refreshed = await prisma.adPaymentAttempt.findUniqueOrThrow({
    where: { id: attemptId },
  });
  return adPaymentAttemptView(refreshed);
}

export type AdvertisingPaymentOutcome =
  | { kind: "applied"; campaignId: string }
  | { kind: "duplicate"; campaignId: string }
  | { kind: "pending" }
  | { kind: "ignored"; reason: string }
  | { kind: "mismatch"; reason: string }
  | { kind: "unmatched" };

/**
 * The advertising branch of the single provider-truth state change.
 *
 * Called from the webhook path when no customer `PaymentAttempt` owns the
 * reference, and from the manual check above.
 */
export async function applyAdvertisingPaymentOutcome(
  tx: Tx,
  input: {
    providerAccountId: string;
    reference: string;
    status: ProviderPaymentStatus | string;
    amountTzs: bigint;
    currency: string;
    feeTzs?: bigint | null;
    source: "webhook" | "lookup";
    actorUserId?: string | null;
  },
): Promise<AdvertisingPaymentOutcome> {
  const found = await tx.adPaymentAttempt.findUnique({
    where: {
      providerAccountId_providerReference: {
        providerAccountId: input.providerAccountId,
        providerReference: input.reference,
      },
    },
  });
  if (!found) return { kind: "unmatched" };

  await tx.$queryRaw`SELECT id FROM "AdPaymentAttempt" WHERE id = ${found.id}::uuid FOR UPDATE`;
  const attempt = await tx.adPaymentAttempt.findUniqueOrThrow({
    where: { id: found.id },
  });

  if (input.status === "pending") {
    await tx.adPaymentAttempt.update({
      where: { id: attempt.id },
      data: { state: "PENDING", lastCheckedAt: new Date() },
    });
    return { kind: "pending" };
  }

  if (input.status !== "completed") {
    if (attempt.state === "COMPLETED") {
      return {
        kind: "ignored",
        reason: `late ${input.status} after completion`,
      };
    }
    const terminal =
      input.status === "voided"
        ? "VOIDED"
        : input.status === "expired"
          ? "EXPIRED"
          : "FAILED";
    await tx.adPaymentAttempt.update({
      where: { id: attempt.id },
      data: { state: terminal, lastCheckedAt: new Date() },
    });
    return { kind: "ignored", reason: `attempt ${terminal.toLowerCase()}` };
  }

  if (attempt.state === "COMPLETED") {
    return { kind: "duplicate", campaignId: attempt.campaignId };
  }

  if (input.currency !== "TZS" || input.amountTzs !== attempt.amountTzs) {
    await tx.adPaymentAttempt.update({
      where: { id: attempt.id },
      data: {
        state: "NEEDS_REVIEW",
        amountReceivedTzs: input.amountTzs,
        lastCheckedAt: new Date(),
        lastError: `Expected ${attempt.amountTzs} TZS, got ${input.amountTzs} ${input.currency}`,
      },
    });
    return { kind: "mismatch", reason: "amount_or_currency" };
  }

  await tx.$queryRaw`SELECT id FROM "AdCampaign" WHERE id = ${attempt.campaignId}::uuid FOR UPDATE`;
  const campaign = await tx.adCampaign.findUniqueOrThrow({
    where: { id: attempt.campaignId },
  });
  const existing = await tx.adCampaignPayment.findFirst({
    where: { campaignId: campaign.id, state: "CONFIRMED" },
  });
  if (existing) {
    await tx.adPaymentAttempt.update({
      where: { id: attempt.id },
      data: {
        state: "COMPLETED",
        completedAt: attempt.completedAt ?? new Date(),
        paymentId: existing.id,
        lastCheckedAt: new Date(),
      },
    });
    return { kind: "duplicate", campaignId: campaign.id };
  }

  const payment = await tx.adCampaignPayment.create({
    data: {
      campaignId: campaign.id,
      amountTzs: input.amountTzs,
      creditAppliedTzs: campaign.creditAppliedTzs ?? 0n,
      method: "MOBILE_MONEY",
      reference: input.reference,
      receivedAt: new Date(),
      confirmedByUserId: attempt.createdByUserId,
    },
  });
  await postJournal(tx, {
    sourceKey: `ad_payment:${payment.id}`,
    sourceType: "ad_payment",
    description: `Advertising payment — ${campaign.name}`,
    actorUserId: attempt.createdByUserId,
    lines: [
      {
        account: platformAccount("PLATFORM_CASH_RECEIVED"),
        debit: input.amountTzs,
      },
      {
        account: platformAccount("PLATFORM_ADVERTISING_DEFERRED"),
        credit: input.amountTzs,
      },
    ],
  });
  await tx.adPaymentAttempt.update({
    where: { id: attempt.id },
    data: {
      state: "COMPLETED",
      completedAt: new Date(),
      amountReceivedTzs: input.amountTzs,
      paymentId: payment.id,
      lastCheckedAt: new Date(),
      lastError: null,
    },
  });
  await audit(tx, {
    actorUserId: attempt.createdByUserId ?? null,
    action: "ad_campaign.payment_recorded",
    targetType: "AdCampaign",
    targetId: campaign.id,
    metadata: {
      paymentId: payment.id,
      amountTzs: input.amountTzs.toString(),
      method: "MOBILE_MONEY",
      reference: input.reference,
      source: input.source,
    },
  });

  await accrueAdPartnerCommission(
    tx,
    {
      id: campaign.id,
      name: campaign.name,
      partnerResellerId: campaign.partnerResellerId,
      productKey: campaign.productKey,
    },
    {
      id: payment.id,
      amountTzs: payment.amountTzs,
      receivedAt: payment.receivedAt,
    },
  );
  bumpCampaignGeneration();
  return { kind: "applied", campaignId: campaign.id };
}
