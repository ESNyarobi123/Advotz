import { prisma } from "@advo/db";
import { sweepGrants } from "../access/grants.service.js";
import { releaseDueCommissions } from "../commissions/commissions.service.js";
import { processInboxEvent } from "../payments/inbox.service.js";
import { reconcilePaymentAttempt } from "../payments/payments.service.js";
import { applyDuePlanMigrations } from "../subscriptions/plan-migrations.service.js";
import { expireSubscriptions } from "../subscriptions/subscriptions.service.js";
import { reconcilePayoutAttempt } from "../withdrawals/payouts.service.js";
import { retryBlockedProvisions } from "../network/sites.service.js";
import { sampleActiveUsage } from "../usage/usage.service.js";
import { sweepBannerSlots } from "../ads/banner-inventory.service.js";
import { checkAdPaymentAttempt } from "../ads/campaign-payments.service.js";
import { releaseDueAdPartnerCommissions } from "../ads/ad-partner-commissions.service.js";

const STALE_MS = 2 * 60_000;

/**
 * Safety net for lost webhooks, lost outbox deliveries and crashed workers. Each step is
 * idempotent; the provider lookup is the source of truth for payments/payouts.
 */
export async function runSweepers(now = new Date()) {
  const staleBefore = new Date(now.getTime() - STALE_MS);
  const report: Record<string, number | string> = {};

  const inbox = await prisma.webhookInboxEvent.findMany({
    where: { state: "RECEIVED", receivedAt: { lt: staleBefore } },
    select: { id: true },
    take: 100,
  });
  for (const e of inbox) await safe(() => processInboxEvent(e.id));
  report.inboxRetried = inbox.length;

  const payments = await prisma.paymentAttempt.findMany({
    where: {
      state: { in: ["PENDING", "UNKNOWN"] },
      updatedAt: { lt: staleBefore },
      OR: [{ lastCheckedAt: null }, { lastCheckedAt: { lt: staleBefore } }],
    },
    select: { id: true },
    take: 100,
  });
  for (const p of payments) await safe(() => reconcilePaymentAttempt(p.id));
  report.paymentsReconciled = payments.length;

  const payouts = await prisma.payoutAttempt.findMany({
    where: {
      state: { in: ["PENDING", "UNKNOWN"] },
      updatedAt: { lt: staleBefore },
      OR: [{ lastCheckedAt: null }, { lastCheckedAt: { lt: staleBefore } }],
    },
    select: { id: true },
    take: 100,
  });
  for (const p of payouts) await safe(() => reconcilePayoutAttempt(p.id));
  report.payoutsReconciled = payouts.length;

  // An advertising prompt the advertiser approved is confirmed by lookup even
  // if the webhook was lost.
  const adPayments = await prisma.adPaymentAttempt.findMany({
    where: {
      state: { in: ["PENDING", "UNKNOWN"] },
      updatedAt: { lt: staleBefore },
      OR: [{ lastCheckedAt: null }, { lastCheckedAt: { lt: staleBefore } }],
    },
    select: { id: true },
    take: 100,
  });
  for (const attempt of adPayments) {
    await safe(() => checkAdPaymentAttempt(null, attempt.id));
  }
  report.adPaymentsReconciled = adPayments.length;

  report.commissionsReleased = await safe(() => releaseDueCommissions(now));
  report.subscriptionsExpired = await safe(() => expireSubscriptions(now));
  // A site blocked on a Controller permission recovers on its own once Omada is fixed.
  report.sitesReprovisioned = await safe(() => retryBlockedProvisions(now));
  // A scheduled plan migration must land on its date even if no admin is looking.
  report.planMigrationsApplied = await safe(() => applyDuePlanMigrations(now));
  // An expired banner reservation stops holding the position.
  report.bannerSlotsReleased = await safe(() => sweepBannerSlots(now));
  // A partner commission becomes withdrawable once its hold has elapsed.
  report.adPartnerCommissionsReleased = await safe(() =>
    releaseDueAdPartnerCommissions(now),
  );
  const grants = await safe(() => sweepGrants(now));
  if (typeof grants === "object") {
    report.grantsExpired = grants.expired;
    report.grantsActivationFailed = grants.activationFailed;
  }
  // Read-only Controller sample. Never authorizes, disconnects or throttles.
  const usage = await safe(() => sampleActiveUsage(now));
  if (typeof usage === "object") {
    report.usageSampled = usage.sampled;
    report.usageFromController = usage.controller;
    report.usageEstimated = usage.estimated;
  }
  await prisma.portalContext.deleteMany({ where: { expiresAt: { lt: new Date(now.getTime() - 24 * 3600_000) } } });
  return report;
}

async function safe<T>(fn: () => Promise<T>): Promise<T | string> {
  try {
    return await fn();
  } catch (err) {
    console.error("[sweeper]", err);
    return `error: ${err instanceof Error ? err.message : String(err)}`;
  }
}
