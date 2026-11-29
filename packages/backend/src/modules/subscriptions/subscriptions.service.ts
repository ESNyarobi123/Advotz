import {
  prisma,
  type InvoiceStatus,
  type PlatformPlan,
  type Prisma,
} from "@advo/db";
import {
  planFeaturesWithDefaults,
  tierRank,
  validatePlanFeatures,
  type CommercialPromise,
  type PlanFeatures,
  type PlanTier,
  type PlanType,
  type PlatformPlanInput,
} from "@advo/contracts";
import { loadCapacityTiers } from "./capacity-tiers.service.js";
import {
  badRequest,
  conflict,
  forbidden,
  notFound,
} from "../../common/errors.js";
import { audit, emitOutbox, OutboxEventType } from "../../common/events.js";
import {
  confirmOpenPayment,
  ensurePaymentAttempt,
  type Payer,
} from "../payments/payments.service.js";

type Tx = Prisma.TransactionClient;
const DAY_MS = 86_400_000;
const sellablePlan = {
  active: true,
  lifecycle: "PUBLISHED",
  visibility: "PUBLIC",
} as const;

/**
 * The caps a subscription is currently bound by.
 *
 * `null` means unlimited — never `0`, which would read as "none allowed" to
 * anyone not holding the convention in their head.
 */
export type Entitlements = {
  planCode: string;
  planVersion: number;
  maxSites: number | null;
  maxDevices: number | null;
  /** Legacy reseller-wide package cap, kept for plans written before the catalog. */
  maxPackages: number | null;
  /** The catalog's per-site active-package cap. */
  maxPackagesPerSite: number | null;
};

/** Whether the stored JSON carries its own limits, so a legacy row can still be read. */
function hasStoredLimits(raw: unknown): boolean {
  return Boolean(
    raw &&
    typeof raw === "object" &&
    "limits" in (raw as Record<string, unknown>),
  );
}

/**
 * The caps a plan version grants.
 *
 * A plan written by the feature editor owns its limits outright — including an
 * explicit "unlimited", which is why the presence of the `limits` key is what
 * decides, rather than the value being `null`. Rows predating the feature catalog
 * keep falling back to the legacy reseller-wide columns.
 */
export function planLimitsOf(
  plan: Pick<
    PlatformPlan,
    "features" | "maxSites" | "maxDevices" | "maxPackages"
  >,
) {
  const features = planFeaturesWithDefaults(plan.features);
  const stored = hasStoredLimits(plan.features);
  return {
    sites: stored ? features.limits.sites : (plan.maxSites ?? null),
    devices: stored ? features.limits.devices : (plan.maxDevices ?? null),
    packagesPerSite: stored ? features.limits.wifi_packages_per_site : null,
    packagesTotal: stored ? null : (plan.maxPackages ?? null),
  };
}

/** The entitlement snapshot stored on a subscription when it moves to a plan. */
export function entitlementsOf(plan: PlatformPlan): Entitlements {
  const limits = planLimitsOf(plan);
  return {
    planCode: plan.code,
    planVersion: plan.version,
    maxSites: limits.sites,
    maxDevices: limits.devices,
    maxPackages: limits.packagesTotal,
    maxPackagesPerSite: limits.packagesPerSite,
  };
}

/**
 * The feature set a plan version will store.
 *
 * Feature limits win; the legacy columns only fill in limits that were not part
 * of the feature payload, so both representations stay in step.
 */
export function resolvePlanFeatures(input: PlatformPlanInput): PlanFeatures {
  const features = planFeaturesWithDefaults(input.features);
  if (hasStoredLimits(input.features)) return features;
  return {
    ...features,
    limits: {
      sites: input.maxSites ?? null,
      devices: input.maxDevices ?? null,
      wifi_packages_per_site: input.maxPackages ?? null,
    },
  };
}

/**
 * Rejects a plan whose feature configuration would not behave as written.
 *
 * Validation runs against the **raw** payload, not the normalized one: the
 * normalizer strips unknown keys, so validating only what it returns would let
 * a typo'd feature key look saved while doing nothing.
 */
function assertPublishable(
  features: unknown,
  commercialPromise: CommercialPromise,
  catalog: {
    planType?: string | null;
    tierKey?: string | null;
    tiers?: readonly PlanTier[];
  } = {},
) {
  const issues = validatePlanFeatures(features, {
    commercialPromise,
    planType: (catalog.planType as PlanType | null | undefined) ?? null,
    tierKey: catalog.tierKey ?? null,
    tiers: catalog.tiers,
  });
  if (issues.length > 0) {
    badRequest(
      `This plan cannot be published: ${issues.map((issue) => `${issue.key} — ${issue.message}`).join("; ")}`,
    );
  }
}

export function planSnapshot(plan: PlatformPlan) {
  return {
    id: plan.id,
    code: plan.code,
    version: plan.version,
    name: plan.name,
    description: plan.description,
    priceTzs: plan.priceTzs.toString(),
    priceFrom: plan.priceFrom,
    periodDays: plan.periodDays,
    tierKey: plan.tierKey,
    planType: plan.planType,
    maxSites: planLimitsOf(plan).sites,
    maxDevices: planLimitsOf(plan).devices,
    maxPackages:
      planLimitsOf(plan).packagesPerSite ?? planLimitsOf(plan).packagesTotal,
    maxPackagesPerSite: planLimitsOf(plan).packagesPerSite,
    commercialPromise: plan.commercialPromise,
    lifecycle: plan.lifecycle,
    features: planFeaturesWithDefaults(plan.features),
    isDemo: plan.isDemo,
  };
}

// ───────────────────────────── Plans (Admin) ─────────────────────────────

/**
 * A tier sells exactly two options: one Partner, one Independent.
 *
 * Publishing a second live plan into the same slot would make the reseller
 * chooser show three prices for one package, so both axes together act as a
 * unique key — but only while a plan is tagged and actually on sale.
 */
async function assertCatalogSlotFree(
  tx: Tx | typeof prisma,
  input: PlatformPlanInput,
  currentPlanId?: string | null,
) {
  if (!input.tierKey || !input.planType || input.lifecycle !== "PUBLISHED")
    return;
  const clash = await tx.platformPlan.findFirst({
    where: {
      tierKey: input.tierKey,
      planType: input.planType,
      active: true,
      lifecycle: "PUBLISHED",
      ...(currentPlanId ? { NOT: { id: currentPlanId } } : {}),
    },
    select: { code: true, version: true },
  });
  if (clash) {
    conflict(
      `"${input.tierKey}" already sells a ${input.planType.toLowerCase()} option (${clash.code} v${clash.version}) — edit that plan instead of adding a second one.`,
    );
  }
}

/** The mutable columns of a plan, shared by create and update so the two cannot drift. */
function planFields(input: PlatformPlanInput) {
  const features = resolvePlanFeatures(input);
  return {
    name: input.name,
    description: input.description,
    priceTzs: input.priceTzs,
    periodDays: input.periodDays,
    // The catalog axes travel with the version they were published on, so a
    // reprice of Growth never re-tags Starter's Partner option.
    priceFrom: input.priceFrom ?? false,
    tierKey: input.tierKey ?? null,
    planType: (input.planType as PlanType | null | undefined) ?? null,
    trialEligible: input.trialEligible,
    trialDays: input.trialEligible ? (input.trialDays ?? null) : null,
    maxSites: features.limits.sites,
    maxDevices: features.limits.devices,
    maxPackages: features.limits.wifi_packages_per_site,
    features: features as unknown as Prisma.InputJsonValue,
    lifecycle: input.lifecycle,
    visibility: input.visibility,
    commercialPromise: input.commercialPromise,
    // A published version is sellable; a draft never is.
    active: input.lifecycle === "PUBLISHED",
    isDemo: input.isDemo,
  };
}

/** Editing a plan creates a new version; paid invoices keep their own snapshot. */
export async function upsertPlan(
  adminUserId: string,
  input: PlatformPlanInput,
) {
  const tiers = await loadCapacityTiers();
  return prisma.$transaction(async (tx) => {
    const latest = await tx.platformPlan.findFirst({
      where: { code: input.code },
      orderBy: { version: "desc" },
    });
    if (input.lifecycle === "PUBLISHED") {
      assertPublishable(input.features, input.commercialPromise, {
        planType: input.planType,
        tierKey: input.tierKey,
        tiers,
      });
    }
    await assertCatalogSlotFree(tx, input, latest?.id);
    if (latest)
      await tx.platformPlan.updateMany({
        where: { code: input.code, active: true },
        data: { active: false },
      });
    const plan = await tx.platformPlan.create({
      data: {
        code: input.code,
        version: (latest?.version ?? 0) + 1,
        publishedAt: input.lifecycle === "PUBLISHED" ? new Date() : null,
        ...planFields(input),
      },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "plan.versioned",
      targetType: "PlatformPlan",
      targetId: plan.id,
      metadata: { code: plan.code, version: plan.version },
    });
    return plan;
  });
}

/**
 * Edits a specific plan row.
 *
 * Two paths, chosen by whether anything already depends on the row:
 *
 * - **Nothing references it** — the row is corrected in place (including its code), so a
 *   typo does not leave a trail of versions nobody ever sold.
 * - **Subscriptions or invoices exist** — a new version is published and the edited row is
 *   retired. Live subscribers keep the terms they signed up for, and their invoices keep
 *   the snapshot they were billed against.
 */
export async function updatePlan(
  adminUserId: string,
  planId: string,
  input: PlatformPlanInput,
) {
  const existing = await prisma.platformPlan.findUnique({
    where: { id: planId },
    include: { _count: { select: { subscriptions: true, invoices: true } } },
  });
  if (!existing) notFound("Plan not found");

  const referenced =
    existing._count.subscriptions > 0 || existing._count.invoices > 0;
  if (input.lifecycle === "PUBLISHED") {
    assertPublishable(input.features, input.commercialPromise, {
      planType: input.planType,
      tierKey: input.tierKey,
      tiers: await loadCapacityTiers(),
    });
  }

  if (!referenced) {
    if (input.code !== existing.code) {
      const clash = await prisma.platformPlan.findFirst({
        where: {
          code: input.code,
          version: existing.version,
          NOT: { id: planId },
        },
        select: { id: true },
      });
      if (clash)
        conflict(
          `Version ${existing.version} of "${input.code}" already exists`,
        );
    }
    return prisma.$transaction(async (tx) => {
      await assertCatalogSlotFree(tx, input, planId);
      const fields = planFields(input);
      if (fields.active) {
        await tx.platformPlan.updateMany({
          where: { code: input.code, active: true, NOT: { id: planId } },
          data: { active: false },
        });
      }
      const updated = await tx.platformPlan.update({
        where: { id: planId },
        data: {
          code: input.code,
          ...fields,
          publishedAt: fields.active
            ? (existing.publishedAt ?? new Date())
            : null,
        },
      });
      await audit(tx, {
        actorUserId: adminUserId,
        action: "plan.updated",
        targetType: "PlatformPlan",
        targetId: planId,
        metadata: {
          code: updated.code,
          version: updated.version,
          lifecycle: updated.lifecycle,
          before: {
            code: existing.code,
            name: existing.name,
            priceTzs: existing.priceTzs.toString(),
            lifecycle: existing.lifecycle,
          },
        },
      });
      return updated;
    });
  }

  return prisma.$transaction(async (tx) => {
    const latest = await tx.platformPlan.findFirst({
      where: { code: input.code },
      orderBy: { version: "desc" },
    });
    await assertCatalogSlotFree(tx, input, existing.id);
    const fields = planFields(input);
    await tx.platformPlan.updateMany({
      where: { code: input.code, active: true },
      data: { active: false },
    });
    const created = await tx.platformPlan.create({
      data: {
        code: input.code,
        version: (latest?.version ?? 0) + 1,
        publishedAt: fields.active ? new Date() : null,
        ...fields,
      },
    });
    // The edited row can live under a different code, in which case the sweep above missed it.
    if (existing.active && existing.id !== created.id) {
      await tx.platformPlan.update({
        where: { id: existing.id },
        data: { active: false },
      });
    }
    await audit(tx, {
      actorUserId: adminUserId,
      action: "plan.versioned",
      targetType: "PlatformPlan",
      targetId: created.id,
      metadata: {
        code: created.code,
        version: created.version,
        supersededPlanId: existing.id,
        supersededVersion: existing.version,
      },
    });
    return created;
  });
}

export async function archivePlan(adminUserId: string, planId: string) {
  return setPlanActive(
    adminUserId,
    planId,
    false,
    "Archived from the plans screen",
  );
}

/**
 * Hard-deletes a plan row.
 *
 * Only allowed while nothing points at it: `Subscription.planId` and
 * `SubscriptionInvoice.planId` are `Restrict`, so a referenced plan must be archived
 * instead — deleting would either fail at the database or orphan billing history.
 */
export async function deletePlan(
  adminUserId: string,
  planId: string,
  reason: string,
) {
  const plan = await prisma.platformPlan.findUnique({
    where: { id: planId },
    include: { _count: { select: { subscriptions: true, invoices: true } } },
  });
  if (!plan) notFound("Plan not found");

  const references = plan._count.subscriptions + plan._count.invoices;
  if (references > 0) {
    conflict(
      `${plan.name} is referenced by ${plan._count.subscriptions} subscription(s) and ${plan._count.invoices} invoice(s) — archive it instead of deleting.`,
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.platformPlan.delete({ where: { id: planId } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "plan.deleted",
      targetType: "PlatformPlan",
      targetId: planId,
      reason,
      metadata: {
        code: plan.code,
        version: plan.version,
        name: plan.name,
        priceTzs: plan.priceTzs.toString(),
      },
    });
  });
  return { deleted: true };
}

/**
 * Turns a plan on or off.
 *
 * Activating retires whichever version of the same code was live, so a code always
 * resolves to exactly one sellable plan — otherwise checkout could pick either one.
 */
export async function setPlanActive(
  adminUserId: string,
  planId: string,
  active: boolean,
  reason: string,
) {
  const plan = await prisma.platformPlan.findUnique({ where: { id: planId } });
  if (!plan) notFound("Plan not found");
  if (active)
    assertPublishable(
      plan.features,
      plan.commercialPromise as CommercialPromise,
      {
        planType: plan.planType,
        tierKey: plan.tierKey,
        tiers: await loadCapacityTiers(),
      },
    );

  return prisma.$transaction(async (tx) => {
    if (active) {
      await tx.platformPlan.updateMany({
        where: { code: plan.code, active: true, NOT: { id: planId } },
        data: { active: false, lifecycle: "ARCHIVED" },
      });
    }
    const updated = await tx.platformPlan.update({
      where: { id: planId },
      // Activating is publishing; deactivating is retiring. Both move the lifecycle.
      data: {
        active,
        lifecycle: active ? "PUBLISHED" : "ARCHIVED",
        publishedAt: active
          ? (plan.publishedAt ?? new Date())
          : plan.publishedAt,
      },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: active ? "plan.activated" : "plan.archived",
      targetType: "PlatformPlan",
      targetId: planId,
      reason,
      metadata: { code: plan.code, version: plan.version },
    });
    return updated;
  });
}

/**
 * Publishes a draft version.
 *
 * Validates the feature configuration and the commercial promise, then makes the
 * version the one sellable plan for its code. Nothing about live subscribers
 * changes until a migration is run against them — publishing a price or feature
 * change is not silently applied to people already paying.
 */
export async function publishPlan(adminUserId: string, planId: string) {
  const plan = await prisma.platformPlan.findUnique({ where: { id: planId } });
  if (!plan) notFound("Plan not found");
  if (plan.lifecycle === "ARCHIVED")
    conflict(
      "An archived version cannot be published; create a new version instead",
    );
  assertPublishable(
    plan.features,
    plan.commercialPromise as CommercialPromise,
    {
      planType: plan.planType,
      tierKey: plan.tierKey,
      tiers: await loadCapacityTiers(),
    },
  );

  return prisma.$transaction(async (tx) => {
    await tx.platformPlan.updateMany({
      where: { code: plan.code, active: true, NOT: { id: planId } },
      data: { active: false, lifecycle: "ARCHIVED" },
    });
    const published = await tx.platformPlan.update({
      where: { id: planId },
      data: { lifecycle: "PUBLISHED", active: true, publishedAt: new Date() },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "plan.published",
      targetType: "PlatformPlan",
      targetId: planId,
      metadata: {
        code: published.code,
        version: published.version,
        commercialPromise: published.commercialPromise,
      },
    });
    return published;
  });
}

/**
 * A read-only preview of what a plan version would mean.
 *
 * Runs the same validation as publishing — without persisting anything — so the
 * admin sees the conflict *before* it can reach a subscriber.
 */
export async function previewPlan(planId: string) {
  const plan = await prisma.platformPlan.findUnique({ where: { id: planId } });
  if (!plan) notFound("Plan not found");
  const features = planFeaturesWithDefaults(plan.features);
  const promise = plan.commercialPromise as CommercialPromise;
  return {
    planId: plan.id,
    code: plan.code,
    version: plan.version,
    lifecycle: plan.lifecycle,
    commercialPromise: promise,
    features,
    limits: planLimitsOf(plan),
    // Preview validates the raw stored payload so a typo'd key is visible here too.
    issues: validatePlanFeatures(plan.features, {
      commercialPromise: promise,
      planType: (plan.planType as PlanType | null) ?? null,
      tierKey: plan.tierKey,
      tiers: await loadCapacityTiers(),
    }),
  };
}

/**
 * Admin plan list, newest version first within each code, with the usage figures the
 * cards show. Money is aggregated with `_sum` server-side so a truncated list can never
 * misstate revenue, and `_count` tells the UI whether a row may still be deleted.
 */
export async function listPlans() {
  const [plans, paid, live] = await Promise.all([
    prisma.platformPlan.findMany({
      orderBy: [{ code: "asc" }, { version: "desc" }],
      include: { _count: { select: { subscriptions: true, invoices: true } } },
    }),
    prisma.subscriptionInvoice.groupBy({
      by: ["planId"],
      where: { status: "PAID" },
      _sum: { amountTzs: true },
      _count: true,
    }),
    prisma.subscription.groupBy({ by: ["planId"], _count: true }),
  ]);

  const revenueByPlan = new Map(paid.map((row) => [row.planId, row]));
  const subscriptionsByPlan = new Map(
    live.map((row) => [row.planId, row._count]),
  );

  return plans.map((plan) => ({
    ...plan,
    subscriptions: subscriptionsByPlan.get(plan.id) ?? 0,
    paidInvoiceCount: revenueByPlan.get(plan.id)?._count ?? 0,
    paidRevenueTzs: revenueByPlan.get(plan.id)?._sum.amountTzs ?? 0n,
  }));
}

/** Only published, sellable versions reach the reseller catalog. */
export async function listActivePlans() {
  const [plans, tiers] = await Promise.all([
    prisma.platformPlan.findMany({ where: sellablePlan }),
    loadCapacityTiers(),
  ]);
  // A catalog is a matrix, not a price list: tiers in the order they are sold,
  // and inside a tier the cheaper Partner option before Independent. Untagged
  // plans (created before the two axes existed) sort after the matrix.
  return plans.sort((a, b) => {
    const byRank = tierRank(a.tierKey, tiers) - tierRank(b.tierKey, tiers);
    if (byRank !== 0) return byRank;
    if (a.priceTzs === b.priceTzs) return a.name.localeCompare(b.name);
    return a.priceTzs < b.priceTzs ? -1 : 1;
  });
}

// ───────────────────────────── Subscription (Reseller) ───────────────────

export async function ensureSubscription(
  tx: Tx | typeof prisma,
  resellerId: string,
) {
  return tx.subscription.upsert({
    where: { resellerId },
    create: { resellerId, state: "NONE" },
    update: {},
  });
}

const invoiceSelect = {
  id: true,
  amountTzs: true,
  status: true,
  planSnapshot: true,
  periodStart: true,
  periodEnd: true,
  paidAt: true,
  createdAt: true,
  order: {
    select: {
      paymentState: true,
      attempts: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 1,
        select: { id: true, state: true, lastError: true, lastCheckedAt: true },
      },
    },
  },
} satisfies Prisma.SubscriptionInvoiceSelect;

const invoiceOrder = [
  { createdAt: "desc" },
  { id: "desc" },
] satisfies Prisma.SubscriptionInvoiceOrderByWithRelationInput[];

function invoiceView({
  order,
  planSnapshot,
  ...invoice
}: Prisma.SubscriptionInvoiceGetPayload<{ select: typeof invoiceSelect }>) {
  const latest = order?.attempts[0];
  return {
    ...invoice,
    plan: planSnapshot,
    payment: latest
      ? { state: latest.state, lastError: latest.lastError }
      : null,
    paymentState: order?.paymentState ?? null,
  };
}

export async function getSubscriptionView(
  resellerId: string,
  includeInvoices = true,
) {
  const [sub, invoices] = await Promise.all([
    prisma.subscription.findUnique({
      where: { resellerId },
      include: { plan: true },
    }),
    includeInvoices
      ? prisma.subscriptionInvoice.findMany({
          where: { resellerId },
          orderBy: invoiceOrder,
          take: 24,
          select: invoiceSelect,
        })
      : [],
  ]);
  const now = new Date();
  return {
    state: sub ? effectiveState(sub, now) : "NONE",
    storedState: sub?.state ?? "NONE",
    plan: sub?.plan ?? null,
    entitlements: sub?.entitlements ?? null,
    currentPeriodStart: sub?.currentPeriodStart ?? null,
    currentPeriodEnd: sub?.currentPeriodEnd ?? null,
    trialUsed: Boolean(sub?.trialUsedAt),
    asOf: now,
    invoices: invoices.map(invoiceView),
  };
}

const INVOICE_PAGE_SIZE = 8;
const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const invoiceReferencePattern = /^[\da-f]{8}-[\da-f]{4}$/i;

export async function listSubscriptionInvoices(
  resellerId: string,
  query: { page: number; status?: InvoiceStatus; q?: string },
) {
  const { page, status, q } = query;
  const where: Prisma.SubscriptionInvoiceWhereInput = {
    resellerId,
    status,
    OR: q
      ? [
          {
            planSnapshot: {
              path: ["name"],
              string_contains: q.replace(/[\\%_]/g, "\\$&"),
              mode: "insensitive",
            },
          },
          ...(uuidPattern.test(q) ? [{ id: q }] : []),
          ...(invoiceReferencePattern.test(q)
            ? [
                {
                  id: {
                    gte: `${q}-0000-0000-000000000000`,
                    lte: `${q}-ffff-ffff-ffffffffffff`,
                  },
                },
              ]
            : []),
        ]
      : undefined,
  };
  // Keep the totals and page on the same snapshot as payments settle.
  const [total, paid, rows] = await prisma.$transaction(
    [
      prisma.subscriptionInvoice.count({ where }),
      prisma.subscriptionInvoice.aggregate({
        where: { resellerId, status: "PAID" },
        _sum: { amountTzs: true },
      }),
      prisma.subscriptionInvoice.findMany({
        where,
        orderBy: invoiceOrder,
        skip: (page - 1) * INVOICE_PAGE_SIZE,
        take: INVOICE_PAGE_SIZE,
        select: invoiceSelect,
      }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return {
    invoices: rows.map(invoiceView),
    total,
    page,
    pageSize: INVOICE_PAGE_SIZE,
    totalPaidTzs: paid._sum.amountTzs ?? 0n,
  };
}

export async function getSubscriptionInvoice(
  resellerId: string,
  invoiceId: string,
) {
  const where = { id: invoiceId, resellerId };
  const invoice = await prisma.subscriptionInvoice.findUnique({
    where,
    select: invoiceSelect,
  });
  if (!invoice) notFound("Subscription invoice not found");
  const attempt = invoice.order?.attempts[0];
  if (
    invoice.status === "OPEN" &&
    invoice.order?.paymentState === "UNPAID" &&
    attempt
  ) {
    const outcome = await confirmOpenPayment(attempt);
    if (outcome !== undefined) {
      return invoiceView(
        await prisma.subscriptionInvoice.findUniqueOrThrow({
          where,
          select: invoiceSelect,
        }),
      );
    }
  }
  return invoiceView(invoice);
}

export const SUBSCRIPTION_GRACE_PERIOD_DAYS = 3;

function effectiveState(
  sub: { state: string; currentPeriodEnd: Date | null },
  now = new Date(),
) {
  if (sub.state === "ACTIVE" && sub.currentPeriodEnd) {
    if (sub.currentPeriodEnd <= now) {
      const graceEnd = new Date(
        sub.currentPeriodEnd.getTime() +
          SUBSCRIPTION_GRACE_PERIOD_DAYS * DAY_MS,
      );
      return now < graceEnd ? "PAST_DUE" : "EXPIRED";
    }
  }
  if (
    sub.state === "TRIALING" &&
    sub.currentPeriodEnd &&
    sub.currentPeriodEnd <= now
  ) {
    return "EXPIRED";
  }
  if (
    sub.state === "PAST_DUE" &&
    sub.currentPeriodEnd &&
    sub.currentPeriodEnd.getTime() + SUBSCRIPTION_GRACE_PERIOD_DAYS * DAY_MS <=
      now.getTime()
  )
    return "EXPIRED";
  return sub.state;
}

export async function startTrial(
  resellerId: string,
  planId: string,
  actorUserId: string,
) {
  return prisma.$transaction(async (tx) => {
    const reseller = await tx.reseller.findUniqueOrThrow({
      where: { id: resellerId },
      include: { owner: true },
    });
    if (!reseller.owner.emailVerifiedAt || reseller.status !== "ACTIVE") {
      forbidden("Verify your contact details before starting a trial");
    }
    // Lock the reseller row first: when no subscription exists yet the
    // `FOR UPDATE` on the Subscription table locks nothing, so two concurrent
    // first-trial requests would both pass the trialUsedAt guard.
    await tx.$queryRaw`SELECT id FROM "Reseller" WHERE id = ${resellerId}::uuid FOR UPDATE`;
    const sub = await ensureSubscription(tx, resellerId);
    if (sub.trialUsedAt)
      conflict("The trial has already been used for this business");
    if (effectiveState(sub) === "ACTIVE")
      conflict("A paid subscription is already active");
    const plan = await tx.platformPlan.findFirst({
      where: { id: planId, ...sellablePlan },
    });
    if (!plan) notFound("Plan not found");
    if (!plan.trialEligible || !plan.trialDays)
      badRequest("This plan has no trial");

    const now = new Date();
    const updated = await tx.subscription.update({
      where: { id: sub.id },
      data: {
        state: "TRIALING",
        planId: plan.id,
        entitlements: entitlementsOf(plan),
        currentPeriodStart: now,
        currentPeriodEnd: new Date(now.getTime() + plan.trialDays * DAY_MS),
        trialUsedAt: now,
      },
    });
    await tx.reseller.update({
      where: { id: resellerId },
      data: { onboardingStep: "SITE" },
    });
    await audit(tx, {
      actorUserId,
      action: "subscription.trial_started",
      targetType: "Subscription",
      targetId: sub.id,
      resellerId,
    });
    return updated;
  });
}

export async function checkoutSubscription(
  resellerId: string,
  input: { planId: string; idempotencyKey: string } & Payer,
) {
  const order = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Reseller" WHERE id = ${resellerId}::uuid FOR UPDATE`;
    const existingOrder = await tx.order.findUnique({
      where: {
        resellerId_requestIdempotencyKey: {
          resellerId,
          requestIdempotencyKey: input.idempotencyKey,
        },
      },
      include: { invoice: { select: { planId: true } } },
    });
    if (existingOrder) {
      if (
        existingOrder.purpose !== "PLATFORM_SUBSCRIPTION" ||
        existingOrder.invoice?.planId !== input.planId
      ) {
        conflict("This checkout reference is already in use");
      }
      return existingOrder;
    }

    const reseller = await tx.reseller.findUniqueOrThrow({
      where: { id: resellerId },
    });
    if (reseller.status !== "ACTIVE")
      forbidden("Account must be active to purchase a plan");
    const plan = await tx.platformPlan.findFirst({
      where: { id: input.planId, ...sellablePlan },
    });
    if (!plan) notFound("Plan not found");
    const sub = await ensureSubscription(tx, resellerId);
    const snapshot = planSnapshot(plan);
    const invoice = await tx.subscriptionInvoice.create({
      data: {
        resellerId,
        subscriptionId: sub.id,
        planId: plan.id,
        planSnapshot: snapshot,
        amountTzs: plan.priceTzs,
        periodDays: plan.periodDays,
      },
    });
    return tx.order.create({
      data: {
        purpose: "PLATFORM_SUBSCRIPTION",
        resellerId,
        invoiceId: invoice.id,
        amountTzs: plan.priceTzs,
        priceSnapshot: snapshot,
        requestIdempotencyKey: input.idempotencyKey,
      },
    });
  });
  const attempt = await ensurePaymentAttempt(order.id, input);
  return {
    orderId: order.id,
    invoiceId: order.invoiceId,
    payment: { state: attempt.state, lastError: attempt.lastError },
  };
}

/** Fulfillment for a verified PLATFORM_SUBSCRIPTION receipt; safe to call repeatedly. */
export async function activateSubscriptionForOrder(
  orderId: string,
  paymentAttemptId: string,
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    if (!order.invoiceId || !["PAID", "OVERPAID"].includes(order.paymentState))
      return "not_paid";
    // Serialize paid invoices for this reseller so parallel confirmations extend the same period in turn.
    await tx.$queryRaw`SELECT id FROM "Reseller" WHERE id = ${order.resellerId}::uuid FOR UPDATE`;
    const invoice = await tx.subscriptionInvoice.findUniqueOrThrow({
      where: { id: order.invoiceId },
    });
    if (invoice.status === "PAID") return "already_active";

    const priorPaid = await tx.subscriptionInvoice.count({
      where: { resellerId: invoice.resellerId, status: "PAID" },
    });
    const sub = await tx.subscription.findUniqueOrThrow({
      where: { id: invoice.subscriptionId },
    });
    const now = new Date();
    const paidThrough =
      sub.state === "ACTIVE" &&
      sub.currentPeriodEnd &&
      sub.currentPeriodEnd > now
        ? sub.currentPeriodEnd
        : null;
    const start = paidThrough ?? now;
    const end = new Date(start.getTime() + invoice.periodDays * DAY_MS);
    const plan = await tx.platformPlan.findUniqueOrThrow({
      where: { id: invoice.planId },
    });

    await tx.subscriptionInvoice.update({
      where: { id: invoice.id },
      data: {
        status: "PAID",
        paidAt: now,
        periodStart: start,
        periodEnd: end,
        isFirstPayment: priorPaid === 0,
      },
    });
    await tx.subscription.update({
      where: { id: sub.id },
      data: {
        state: "ACTIVE",
        planId: plan.id,
        entitlements: entitlementsOf(plan),
        currentPeriodStart:
          paidThrough && sub.planId === plan.id
            ? (sub.currentPeriodStart ?? now)
            : now,
        currentPeriodEnd: end,
      },
    });
    await tx.order.update({
      where: { id: order.id },
      data: { fulfillmentState: "FULFILLED" },
    });
    await tx.reseller.updateMany({
      where: {
        id: invoice.resellerId,
        onboardingStep: { in: ["PROFILE", "PLAN"] },
      },
      data: { onboardingStep: "SITE" },
    });
    await emitOutbox(
      tx,
      OutboxEventType.SUBSCRIPTION_ACTIVATED,
      "SubscriptionInvoice",
      invoice.id,
      {
        invoiceId: invoice.id,
        paymentAttemptId,
      },
    );
    await audit(tx, {
      action: "subscription.activated",
      targetType: "Subscription",
      targetId: sub.id,
      resellerId: invoice.resellerId,
      metadata: {
        invoiceId: invoice.id,
        periodEnd: end.toISOString(),
        firstPayment: priorPaid === 0,
      },
    });
    return "activated";
  });
}

/** Scheduled: mark lapsed subscriptions PAST_DUE (during grace period) or EXPIRED. Existing paid WiFi grants remain honoured. */
export async function expireSubscriptions(now = new Date()) {
  const graceThreshold = new Date(
    now.getTime() - SUBSCRIPTION_GRACE_PERIOD_DAYS * 86400_000,
  );
  const pastDueRes = await prisma.subscription.updateMany({
    where: {
      state: "ACTIVE",
      currentPeriodEnd: { lt: now, gte: graceThreshold },
    },
    data: { state: "PAST_DUE" },
  });
  const expiredRes = await prisma.subscription.updateMany({
    where: {
      OR: [
        { state: "ACTIVE", currentPeriodEnd: { lt: graceThreshold } },
        { state: "PAST_DUE", currentPeriodEnd: { lt: graceThreshold } },
        { state: "TRIALING", currentPeriodEnd: { lt: now } },
      ],
    },
    data: { state: "EXPIRED" },
  });
  return pastDueRes.count + expiredRes.count;
}

/** New customer sales/grants require an active or trialing subscription. */
export async function assertCanSell(resellerId: string) {
  const sub = await prisma.subscription.findUnique({ where: { resellerId } });
  const reseller = await prisma.reseller.findUnique({
    where: { id: resellerId },
  });
  const ok =
    reseller?.status === "ACTIVE" &&
    sub &&
    (sub.state === "ACTIVE" || sub.state === "TRIALING") &&
    (!sub.currentPeriodEnd || sub.currentPeriodEnd > new Date());
  return Boolean(ok);
}

export async function currentEntitlements(
  resellerId: string,
): Promise<Entitlements | null> {
  const sub = await prisma.subscription.findUnique({ where: { resellerId } });
  if (!sub || !(sub.state === "ACTIVE" || sub.state === "TRIALING"))
    return null;
  if (sub.currentPeriodEnd && sub.currentPeriodEnd < new Date()) return null;
  return (sub.entitlements as Entitlements | null) ?? null;
}
