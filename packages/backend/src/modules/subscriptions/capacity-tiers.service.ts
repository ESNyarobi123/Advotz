import type {
  CapacityTierInput,
  CapacityTierUpdateInput,
  PlanTier,
} from "@advo/contracts";
import { prisma, type CapacityTier } from "@advo/db";
import { conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";

/** What the admin screen sees: the plan-facing shape plus how many plans use it. */
export type AdminCapacityTier = PlanTier & {
  planCount: number;
  createdAt: string;
  updatedAt: string;
};

export function capacityTierOf(row: CapacityTier): PlanTier {
  return {
    key: row.key,
    label: row.label,
    limits: {
      sites: row.sites,
      devices: row.devices,
      wifi_packages_per_site: row.packagesPerSite,
    },
    sortOrder: row.sortOrder,
    active: row.active,
  };
}

function dataFromInput(input: CapacityTierInput | CapacityTierUpdateInput) {
  return {
    label: input.label,
    sites: input.limits.sites,
    devices: input.limits.devices,
    packagesPerSite: input.limits.wifi_packages_per_site,
    sortOrder: input.sortOrder,
    active: input.active,
  };
}

export async function listCapacityTiers(): Promise<AdminCapacityTier[]> {
  const [rows, counts] = await Promise.all([
    prisma.capacityTier.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    }),
    prisma.platformPlan.groupBy({
      by: ["tierKey"],
      where: { tierKey: { not: null } },
      _count: { _all: true },
    }),
  ]);
  const planCounts = new Map(
    counts
      .filter(
        (row): row is typeof row & { tierKey: string } => row.tierKey !== null,
      )
      .map((row) => [row.tierKey, row._count._all]),
  );

  return rows.map((row) => ({
    ...capacityTierOf(row),
    planCount: planCounts.get(row.key) ?? 0,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

/**
 * Every tier, active or not.
 *
 * Publish validation uses this list: an existing plan must keep validating after
 * its tier is deactivated, otherwise reactivating it would become impossible.
 */
export async function loadCapacityTiers(): Promise<PlanTier[]> {
  const rows = await prisma.capacityTier.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
  return rows.map(capacityTierOf);
}

/** The picker list: only tiers the admin currently offers for new plans. */
export async function listActiveCapacityTiers(): Promise<PlanTier[]> {
  const rows = await prisma.capacityTier.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
  return rows.map(capacityTierOf);
}

export async function createCapacityTier(
  adminUserId: string,
  input: CapacityTierInput,
): Promise<AdminCapacityTier> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.capacityTier.findUnique({
      where: { key: input.key },
    });
    if (existing) {
      conflict(`A capacity tier with key "${input.key}" already exists`);
    }
    const row = await tx.capacityTier.create({
      data: { key: input.key, ...dataFromInput(input) },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "capacity_tier.created",
      targetType: "CapacityTier",
      targetId: row.key,
      metadata: { label: row.label, limits: capacityTierOf(row).limits },
    });
    return {
      ...capacityTierOf(row),
      planCount: 0,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  });
}

export async function updateCapacityTier(
  adminUserId: string,
  key: string,
  input: CapacityTierUpdateInput,
): Promise<AdminCapacityTier> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.capacityTier.findUnique({ where: { key } });
    if (!existing) notFound(`Capacity tier "${key}" not found`);

    const row = await tx.capacityTier.update({
      where: { key },
      data: dataFromInput(input),
    });

    // Plans own their limits: re-capping a tier changes the default new plans
    // start from and the tier card, but never rewrites a plan already sold or
    // about to be sold on its own capacity.
    const planCount = await tx.platformPlan.count({ where: { tierKey: key } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "capacity_tier.updated",
      targetType: "CapacityTier",
      targetId: row.key,
      metadata: {
        before: capacityTierOf(existing),
        after: capacityTierOf(row),
        planCount,
      },
    });
    return {
      ...capacityTierOf(row),
      planCount,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  });
}

export async function deleteCapacityTier(
  adminUserId: string,
  key: string,
  reason: string,
): Promise<{ ok: true }> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.capacityTier.findUnique({ where: { key } });
    if (!existing) notFound(`Capacity tier "${key}" not found`);

    const planCount = await tx.platformPlan.count({ where: { tierKey: key } });
    if (planCount > 0) {
      conflict(
        `"${existing.label}" is used by ${planCount} plan${planCount === 1 ? "" : "s"}; move ${planCount === 1 ? "it" : "them"} to another tier or deactivate it instead`,
      );
    }

    await tx.capacityTier.delete({ where: { key } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "capacity_tier.deleted",
      targetType: "CapacityTier",
      targetId: key,
      reason,
      metadata: {
        label: existing.label,
        limits: capacityTierOf(existing).limits,
      },
    });
    return { ok: true };
  });
}
