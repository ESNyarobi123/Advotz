import { prisma } from "@advo/db";
import { decryptSecret, encryptSecret, generateVoucherCode, voucherLookupHash } from "../../common/crypto.js";
import { conflict, forbidden, isUniqueViolation, tenantDenied } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { preferenceFromRow, resolvedPlanFor } from "../subscriptions/entitlements.service.js";
import { currentEntitlements } from "../subscriptions/subscriptions.service.js";

export async function listVoucherGroups(resellerId: string, siteId?: string) {
  const sitePackageFilter = siteId
    ? { packageRevision: { package: { assignments: { some: { siteId } } } } }
    : {};
  const groups = await prisma.voucherGroup.findMany({
    where: { resellerId, ...sitePackageFilter },
    include: {
      reseller: { select: { businessName: true } },
      packageRevision: {
        include: {
          package: {
            select: {
              assignments: {
                where: { ...(siteId ? { siteId } : {}), site: { archivedAt: null } },
                select: { site: { select: { name: true, portalTitle: true, portalPreference: true } } },
                take: 2,
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  if (groups.length === 0) return [];
  const voucherScope = { resellerId, groupId: { in: groups.map((group) => group.id) } };
  const [plan, counts, inUseRows, creators, sales] = await Promise.all([
    resolvedPlanFor(resellerId),
    prisma.voucher.groupBy({
      by: ["groupId", "state"],
      where: voucherScope,
      _count: true,
    }),
    // Redeemed + grant still live = "in use"; redeemed after grant ends = "used".
    prisma.voucher.groupBy({
      by: ["groupId"],
      where: {
        ...voucherScope,
        state: "REDEEMED",
        grant: { state: { in: ["ACTIVE", "PENDING_ACTIVATION"] } },
      },
      _count: true,
    }),
    prisma.auditEvent.findMany({
      where: {
        resellerId, action: "voucher_group.created", targetType: "VoucherGroup",
        targetId: { in: groups.map((group) => group.id) },
      },
      select: { targetId: true, actor: { select: { name: true } } },
    }),
    prisma.voucher.groupBy({
      by: ["groupId"],
      where: { ...voucherScope, soldAt: { not: null }, saleSiteId: siteId },
      _count: true,
    }),
  ]);
  const inUseByGroup = new Map(inUseRows.map((row) => [row.groupId, row._count]));
  const creatorByGroup = new Map(creators.map((event) => [event.targetId, event.actor?.name ?? null]));
  const salesByGroup = new Map(sales.map((row) => [row.groupId, row._count]));
  return groups.map(({ reseller, packageRevision: { package: wifiPackage, ...packageRevision }, ...g }) => {
    const assignments = wifiPackage.assignments;
    const site = assignments.length === 1 ? assignments[0]?.site : undefined;
    const logoUrl = site && plan?.features.branding.logo_upload
      ? preferenceFromRow(site.portalPreference).branding.logo_url ?? null
      : null;
    const byState = Object.fromEntries(
      counts.filter((c) => c.groupId === g.id).map((c) => [c.state, c._count]),
    ) as Record<string, number>;
    const unused = byState.UNUSED ?? 0;
    const redeemed = byState.REDEEMED ?? 0;
    const inUse = inUseByGroup.get(g.id) ?? 0;
    const used = Math.max(0, redeemed - inUse) + (byState.EXPIRED ?? 0);
    return {
      ...g,
      packageRevision,
      resellerName: reseller.businessName,
      createdByName: creatorByGroup.get(g.id) ?? null,
      branding: {
        name: site?.portalTitle?.trim() || site?.name.trim() || reseller.businessName.trim() || "Advo WiFi",
        logoUrl,
      },
      counts: {
        ...byState,
        UNUSED: unused,
        IN_USE: inUse,
        USED: used,
        SOLD: salesByGroup.get(g.id) ?? 0,
        GENERATED: Object.values(byState).reduce((sum, count) => sum + count, 0),
        VOID: (byState.REVOKED ?? 0) + (byState.DELETED ?? 0),
      },
    };
  });
}

/** A batch is created and audited in one transaction, so a retry cannot leave a partial group behind. */
const VOUCHER_CODE_ATTEMPTS = 5;

/** Unique six-digit codes for one batch draw (retries the generator on collision). */
function allocateVoucherCodes(count: number): string[] {
  const codes = new Set<string>();
  let guard = 0;
  while (codes.size < count) {
    codes.add(generateVoucherCode());
    if (++guard > count * 40) {
      throw new Error("Could not allocate unique voucher codes in the six-digit space");
    }
  }
  return [...codes];
}

export async function createVoucherGroup(resellerId: string, actorUserId: string, input: { name: string; packageId: string; count: number }) {
  const pkg = await prisma.wifiPackage.findFirst({ where: { id: input.packageId, resellerId, status: "ACTIVE" } });
  if (!pkg?.currentRevisionId) tenantDenied("Package not found");
  const packageRevisionId = pkg.currentRevisionId;
  const ent = await currentEntitlements(resellerId);
  if (!ent) forbidden("An active trial or subscription is required to create voucher groups");

  for (let attempt = 1; ; attempt++) {
    // Draw a unique-in-batch set first — six digits are a small space, so a
    // birthday collision inside a 500-code batch is real without this.
    const codes = allocateVoucherCodes(input.count);
    try {
      return await prisma.$transaction(async (tx) => {
        const group = await tx.voucherGroup.create({
          data: { resellerId, packageRevisionId, name: input.name },
        });
        await tx.voucher.createMany({
          data: codes.map((code) => ({
            resellerId,
            groupId: group.id,
            codeLookup: voucherLookupHash(code),
            codeEnc: encryptSecret(code),
          })),
        });
        await audit(tx, {
          actorUserId,
          action: "voucher_group.created",
          targetType: "VoucherGroup",
          targetId: group.id,
          resellerId,
          metadata: { count: codes.length },
        });
        return { ...group, created: codes.length };
      });
    } catch (err) {
      // A collision on the keyed hash aborts the whole transaction, so redraw the
      // batch instead of retrying a single row.
      if (isUniqueViolation(err) && attempt < VOUCHER_CODE_ATTEMPTS) continue;
      throw err;
    }
  }
}

async function ownedGroup(resellerId: string, groupId: string) {
  const group = await prisma.voucherGroup.findFirst({ where: { id: groupId, resellerId } });
  if (!group) tenantDenied();
  return group;
}

export async function renameVoucherGroup(resellerId: string, groupId: string, name: string) {
  await ownedGroup(resellerId, groupId);
  return prisma.voucherGroup.update({ where: { id: groupId }, data: { name } });
}

export async function listVouchers(resellerId: string, groupId: string) {
  await ownedGroup(resellerId, groupId);
  const vouchers = await prisma.voucher.findMany({
    where: { groupId, resellerId, state: { not: "DELETED" } },
    include: { grant: { select: { id: true, state: true, expiresAt: true } } },
    orderBy: { createdAt: "asc" },
  });
  return vouchers.map((v) => ({
    id: v.id,
    code: decryptSecret(v.codeEnc),
    state: v.state,
    redeemedAt: v.redeemedAt,
    soldAt: v.soldAt,
    saleAmountTzs: v.saleAmountTzs,
    grant: v.grant,
  }));
}

export async function recordVoucherSale(
  resellerId: string,
  actorUserId: string,
  groupId: string,
  voucherId: string,
  input: { amountTzs: bigint; siteId?: string },
) {
  return prisma.$transaction(async (tx) => {
    const voucher = await tx.voucher.findFirst({
      where: { id: voucherId, resellerId, groupId },
      include: { group: { include: { packageRevision: { select: { packageId: true } } } } },
    });
    if (!voucher) tenantDenied("Voucher not found");
    if (voucher.soldAt) {
      if (voucher.saleAmountTzs === input.amountTzs && voucher.saleSiteId === (input.siteId ?? null)) return { ok: true };
      conflict("A sale has already been recorded for this voucher.");
    }
    if (input.siteId && !(await tx.packageSiteAssignment.findFirst({
      where: { siteId: input.siteId, resellerId, packageId: voucher.group.packageRevision.packageId, site: { archivedAt: null } },
      select: { siteId: true },
    }))) tenantDenied("This voucher package is not assigned to that site.");

    const updated = await tx.voucher.updateMany({
      where: { id: voucherId, soldAt: null, state: { in: ["UNUSED", "REDEEMED"] } },
      data: { soldAt: new Date(), saleAmountTzs: input.amountTzs, saleSiteId: input.siteId ?? null },
    });
    if (updated.count === 0) {
      const current = await tx.voucher.findUnique({ where: { id: voucherId }, select: { soldAt: true, saleAmountTzs: true, saleSiteId: true } });
      if (current?.soldAt && current.saleAmountTzs === input.amountTzs && current.saleSiteId === (input.siteId ?? null)) return { ok: true };
      conflict("This voucher is no longer available to record as sold.");
    }
    await audit(tx, {
      actorUserId, resellerId, action: "voucher.sale_recorded", targetType: "Voucher", targetId: voucherId,
      metadata: { amountTzs: input.amountTzs.toString(), siteId: input.siteId ?? null },
    });
    return { ok: true };
  });
}

export async function voidVoucher(resellerId: string, actorUserId: string, groupId: string, voucherId: string) {
  return prisma.$transaction(async (tx) => {
    const voucher = await tx.voucher.findFirst({ where: { id: voucherId, groupId, resellerId } });
    if (!voucher) tenantDenied("Voucher not found");
    if (voucher.state === "REVOKED") return { ok: true };
    const result = await tx.voucher.updateMany({
      where: { id: voucher.id, state: "UNUSED", soldAt: null },
      data: { state: "REVOKED" },
    });
    if (result.count === 0) conflict("Only unused vouchers without a recorded sale can be voided.");
    await audit(tx, { actorUserId, resellerId, action: "voucher.voided", targetType: "Voucher", targetId: voucherId });
    return { ok: true };
  });
}

/** Leading = + - @ tab/CR are neutralised so spreadsheets do not evaluate cells as formulas. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportVoucherGroupCsv(resellerId: string, actorUserId: string, groupId: string) {
  const group = await ownedGroup(resellerId, groupId);
  const rev = await prisma.packageRevision.findUniqueOrThrow({ where: { id: group.packageRevisionId } });
  const vouchers = await listVouchers(resellerId, groupId);
  const rows = [
    ["code", "package", "price_tzs", "duration_minutes", "max_devices", "state"].map(csvCell).join(","),
    ...vouchers.map((v) =>
      [v.code, rev.name, rev.priceTzs.toString(), String(Math.round(rev.durationSeconds / 60)), String(rev.maxDevices), v.state]
        .map(csvCell)
        .join(","),
    ),
  ];
  await prisma.$transaction((tx) =>
    audit(tx, { actorUserId, action: "voucher_group.exported", targetType: "VoucherGroup", targetId: groupId, resellerId }),
  );
  return { filename: `vouchers-${group.name.replace(/[^a-z0-9]+/gi, "-")}.csv`, csv: rows.join("\n") };
}

export async function deleteUnusedVouchers(resellerId: string, actorUserId: string, groupId: string) {
  await ownedGroup(resellerId, groupId);
  const res = await prisma.voucher.updateMany({ where: { groupId, resellerId, state: "UNUSED", soldAt: null }, data: { state: "DELETED" } });
  await prisma.$transaction((tx) =>
    audit(tx, { actorUserId, action: "voucher_group.unused_deleted", targetType: "VoucherGroup", targetId: groupId, resellerId, metadata: { count: res.count } }),
  );
  return { deleted: res.count };
}

export async function archiveVoucherGroup(resellerId: string, actorUserId: string, groupId: string) {
  await ownedGroup(resellerId, groupId);
  const redeemedActive = await prisma.voucher.count({ where: { groupId, resellerId, state: "UNUSED" } });
  if (redeemedActive > 0) conflict("Delete unused vouchers before archiving the group");
  await prisma.voucherGroup.update({ where: { id: groupId }, data: { state: "ARCHIVED" } });
  await prisma.$transaction((tx) => audit(tx, { actorUserId, action: "voucher_group.archived", targetType: "VoucherGroup", targetId: groupId, resellerId }));
  return { archived: true };
}
