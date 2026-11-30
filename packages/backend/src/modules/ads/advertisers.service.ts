import type { AdvertiserInput } from "@advo/contracts";
import { prisma, type Advertiser } from "@advo/db";
import { conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";

function advertiserView(row: Advertiser, campaignCount = 0) {
  return {
    id: row.id,
    name: row.name,
    contactName: row.contactName,
    phone: row.phone,
    email: row.email,
    notes: row.notes,
    active: row.active,
    campaignCount,
    /// Whether the business has claimed this record with its own login.
    hasAccount: row.userId !== null,
    verifiedAt: row.verifiedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listAdvertisers() {
  const rows = await prisma.advertiser.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: { _count: { select: { campaigns: true } } },
  });
  return rows.map((row) => advertiserView(row, row._count.campaigns));
}

export async function createAdvertiser(
  adminUserId: string,
  input: AdvertiserInput,
) {
  return prisma.$transaction(async (tx) => {
    const row = await tx.advertiser.create({
      data: { ...input, createdByUserId: adminUserId },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "advertiser.created",
      targetType: "Advertiser",
      targetId: row.id,
      metadata: { name: row.name },
    });
    return advertiserView(row);
  });
}

export async function updateAdvertiser(
  adminUserId: string,
  advertiserId: string,
  input: AdvertiserInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.advertiser.findUnique({
      where: { id: advertiserId },
      include: { _count: { select: { campaigns: true } } },
    });
    if (!existing) notFound("Advertiser not found");

    const row = await tx.advertiser.update({
      where: { id: advertiserId },
      data: input,
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "advertiser.updated",
      targetType: "Advertiser",
      targetId: row.id,
      metadata: {
        before: {
          name: existing.name,
          active: existing.active,
          contactName: existing.contactName,
        },
        after: {
          name: row.name,
          active: row.active,
          contactName: row.contactName,
        },
      },
    });
    return advertiserView(row, existing._count.campaigns);
  });
}

/** A business with campaign history is deactivated; deleting it would orphan the record. */
export async function deleteAdvertiser(
  adminUserId: string,
  advertiserId: string,
  reason: string,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.advertiser.findUnique({
      where: { id: advertiserId },
      include: { _count: { select: { campaigns: true } } },
    });
    if (!existing) notFound("Advertiser not found");
    if (existing._count.campaigns > 0) {
      conflict(
        `"${existing.name}" has ${existing._count.campaigns} campaign(s); deactivate it instead`,
      );
    }

    await tx.advertiser.delete({ where: { id: advertiserId } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "advertiser.deleted",
      targetType: "Advertiser",
      targetId: advertiserId,
      reason,
      metadata: { name: existing.name },
    });
    return { ok: true };
  });
}
