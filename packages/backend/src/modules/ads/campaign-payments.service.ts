import type { AdCampaignPaymentInput } from "@advo/contracts";
import { prisma, type AdCampaignPayment, type Prisma } from "@advo/db";
import { badRequest, conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { platformAccount, postJournal } from "../ledger/ledger.service.js";
import { bumpCampaignGeneration } from "../subscriptions/portal-cache.js";

type Tx = Prisma.TransactionClient;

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
