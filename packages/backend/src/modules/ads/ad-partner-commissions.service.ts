import type {
  AdPartnerCodeRow,
  AdPartnerCommissionState,
  AdPartnerCommissionView,
  AdPartnerPolicyInput,
  AdPartnerPolicyUpdate,
  AdPartnerPolicyView,
  AdPartnerSummary,
  PartnerDashboard,
  PartnerStatement,
  PartnerStatementEntry,
  PartnerStatementMonth,
} from "@advo/contracts";
import { prisma, type Prisma } from "@advo/db";
import { audit } from "../../common/events.js";
import { badRequest, conflict, notFound } from "../../common/errors.js";
import {
  platformAccount,
  postJournal,
  resellerAccount,
} from "../ledger/ledger.service.js";

type Tx = Prisma.TransactionClient;
type Db = Tx | typeof prisma;

const DAY_MS = 86_400_000;

/** The campaign facts a commission needs; kept narrow so both payment paths can pass it. */
export type CommissionableCampaign = {
  id: string;
  name: string;
  partnerResellerId: string | null;
  productKey: string | null;
};

export type CommissionablePayment = {
  id: string;
  amountTzs: bigint;
  receivedAt: Date;
};

/**
 * Resolves the partner of a sale from an id or its referral code.
 *
 * A code must name an active Advo Partner. Sending both a code and an id is
 * allowed only when they name the same business, so a sale can never be
 * attributed to two partners.
 */
export async function resolvePartnerReseller(
  partnerResellerId: string | null | undefined,
  partnerCode: string | null | undefined,
): Promise<string | null> {
  const code = partnerCode?.trim().toUpperCase() || null;
  if (!code) return partnerResellerId ?? null;

  const partner = await prisma.reseller.findFirst({
    where: { adPartnerCode: code, status: "ACTIVE" },
    select: { id: true },
  });
  if (!partner) badRequest("Invalid or inactive Advo Partner code");
  if (partnerResellerId && partnerResellerId !== partner.id) {
    badRequest("The partner code and partner do not match");
  }
  return partner.id;
}

/** Most specific active rule wins: partner over all, product over all. */
async function selectPolicy(
  tx: Db,
  partnerResellerId: string,
  productKey: string | null,
  at: Date,
) {
  const candidates = await tx.adPartnerCommissionPolicy.findMany({
    where: {
      active: true,
      effectiveFrom: { lte: at },
      AND: [
        { OR: [{ effectiveTo: null }, { effectiveTo: { gt: at } }] },
        {
          OR: [{ partnerResellerId: null }, { partnerResellerId }],
        },
        {
          OR: [{ productKey: null }, { productKey: productKey ?? "__none__" }],
        },
      ],
    },
    orderBy: { effectiveFrom: "desc" },
  });

  const score = (row: (typeof candidates)[number]) =>
    (row.partnerResellerId ? 2 : 0) + (row.productKey ? 1 : 0);
  return (
    candidates.sort(
      (a, b) =>
        score(b) - score(a) ||
        b.effectiveFrom.getTime() - a.effectiveFrom.getTime(),
    )[0] ?? null
  );
}

function commissionAmount(
  policy: {
    mode: "PERCENTAGE" | "FIXED";
    basisPoints: number | null;
    fixedTzs: bigint | null;
  },
  baseTzs: bigint,
): bigint {
  let amount: bigint;
  if (policy.mode === "FIXED") {
    amount = policy.fixedTzs ?? 0n;
  } else {
    amount = (baseTzs * BigInt(policy.basisPoints ?? 0)) / 10_000n;
  }
  if (amount > baseTzs) amount = baseTzs;
  return amount < 0n ? 0n : amount;
}

async function releaseCommission(tx: Tx, accrualId: string, at = new Date()) {
  const accrual = await tx.adPartnerCommission.findUniqueOrThrow({
    where: { id: accrualId },
  });
  if (accrual.state !== "PENDING_HOLD") return false;

  await postJournal(tx, {
    sourceKey: `ad-commission-release:${accrual.id}`,
    sourceType: "ad_commission_release",
    description: `Advertising partner commission released (${accrual.id})`,
    lines: [
      {
        account: resellerAccount(
          accrual.partnerResellerId,
          "RESELLER_COMMISSION_PENDING",
        ),
        debit: accrual.amountTzs,
      },
      {
        account: resellerAccount(accrual.partnerResellerId, "RESELLER_PAYABLE"),
        credit: accrual.amountTzs,
      },
    ],
  });
  await tx.adPartnerCommission.update({
    where: { id: accrual.id },
    data: { state: "AVAILABLE", releasedAt: at },
  });
  return true;
}

/**
 * Accrues the partner's share of one confirmed advertising payment.
 *
 * Runs inside the payment's transaction. The unique `paymentId` makes a
 * duplicate webhook a no-op rather than a second commission.
 */
export async function accrueAdPartnerCommission(
  tx: Tx,
  campaign: CommissionableCampaign,
  payment: CommissionablePayment,
): Promise<{ accrualId: string; amountTzs: bigint } | null> {
  if (!campaign.partnerResellerId) return null;
  if (payment.amountTzs <= 0n) return null;

  const existing = await tx.adPartnerCommission.findUnique({
    where: { paymentId: payment.id },
    select: { id: true },
  });
  if (existing) return null;

  const partner = await tx.reseller.findUnique({
    where: { id: campaign.partnerResellerId },
    select: { id: true, status: true },
  });
  if (!partner || partner.status !== "ACTIVE") return null;

  const policy = await selectPolicy(
    tx,
    partner.id,
    campaign.productKey,
    payment.receivedAt,
  );
  if (!policy) return null;

  const amountTzs = commissionAmount(policy, payment.amountTzs);
  if (amountTzs <= 0n) return null;

  const availableAt = new Date(
    payment.receivedAt.getTime() + policy.holdDays * DAY_MS,
  );
  const accrual = await tx.adPartnerCommission.create({
    data: {
      partnerResellerId: partner.id,
      campaignId: campaign.id,
      paymentId: payment.id,
      policyId: policy.id,
      policySnapshot: {
        name: policy.name,
        mode: policy.mode,
        basisPoints: policy.basisPoints,
        fixedTzs: policy.fixedTzs?.toString() ?? null,
        holdDays: policy.holdDays,
        productKey: policy.productKey,
        partnerResellerId: policy.partnerResellerId,
        effectiveFrom: policy.effectiveFrom.toISOString(),
      },
      baseTzs: payment.amountTzs,
      amountTzs,
      availableAt,
      state: "PENDING_HOLD",
    },
  });

  await postJournal(tx, {
    sourceKey: `ad-commission:${accrual.id}`,
    sourceType: "ad_commission_accrual",
    description: `Advertising partner commission — ${campaign.name}`,
    lines: [
      { account: platformAccount("COMMISSION_EXPENSE"), debit: amountTzs },
      {
        account: resellerAccount(partner.id, "RESELLER_COMMISSION_PENDING"),
        credit: amountTzs,
      },
    ],
  });

  await audit(tx, {
    actorUserId: null,
    action: "ad_partner_commission.accrued",
    targetType: "AdPartnerCommission",
    targetId: accrual.id,
    metadata: {
      partnerResellerId: partner.id,
      campaignId: campaign.id,
      paymentId: payment.id,
      amountTzs: amountTzs.toString(),
      holdDays: policy.holdDays,
    },
  });

  if (policy.holdDays === 0) {
    await releaseCommission(tx, accrual.id, payment.receivedAt);
  }
  return { accrualId: accrual.id, amountTzs };
}

/**
 * Reverses the partner's commission when its payment is refunded.
 *
 * A held commission is removed from the hold account; a released one is taken
 * back from the partner's payable balance, which can leave it negative until
 * later earnings cover the clawback.
 */
export async function reverseAdPartnerCommission(
  tx: Tx,
  paymentId: string,
  reason: string,
): Promise<boolean> {
  const accrual = await tx.adPartnerCommission.findUnique({
    where: { paymentId },
  });
  if (!accrual || accrual.state === "REVERSED") return false;

  const source =
    accrual.state === "PENDING_HOLD"
      ? "RESELLER_COMMISSION_PENDING"
      : "RESELLER_PAYABLE";
  await postJournal(tx, {
    sourceKey: `ad-commission-reversal:${accrual.id}`,
    sourceType: "ad_commission_reversal",
    description: `Advertising partner commission reversed (${accrual.id})`,
    lines: [
      {
        account: resellerAccount(accrual.partnerResellerId, source),
        debit: accrual.amountTzs,
      },
      {
        account: platformAccount("COMMISSION_EXPENSE"),
        credit: accrual.amountTzs,
      },
    ],
  });
  await tx.adPartnerCommission.update({
    where: { id: accrual.id },
    data: {
      state: "REVERSED",
      reversedAt: new Date(),
      reversalReason: reason,
    },
  });
  await audit(tx, {
    actorUserId: null,
    action: "ad_partner_commission.reversed",
    targetType: "AdPartnerCommission",
    targetId: accrual.id,
    reason,
    metadata: {
      partnerResellerId: accrual.partnerResellerId,
      amountTzs: accrual.amountTzs.toString(),
      fromState: accrual.state,
    },
  });
  return true;
}

/** Releases every hold whose campaign period has finished. */
export async function releaseDueAdPartnerCommissions(
  now = new Date(),
): Promise<number> {
  const due = await prisma.adPartnerCommission.findMany({
    where: { state: "PENDING_HOLD", availableAt: { lte: now } },
    select: { id: true },
    take: 200,
  });
  let released = 0;
  for (const row of due) {
    const changed = await prisma.$transaction(async (tx) => {
      return releaseCommission(tx, row.id, now);
    });
    if (changed) released += 1;
  }
  return released;
}

function policyView(
  row: Prisma.AdPartnerCommissionPolicyGetPayload<{
    include: { partnerReseller: { select: { businessName: true } } };
  }>,
  productName: string | null,
): AdPartnerPolicyView {
  return {
    id: row.id,
    name: row.name,
    partnerResellerId: row.partnerResellerId,
    partnerName: row.partnerReseller?.businessName ?? null,
    productKey: row.productKey,
    productName,
    mode: row.mode,
    basisPoints: row.basisPoints,
    fixedTzs: row.fixedTzs?.toString() ?? null,
    holdDays: row.holdDays,
    active: row.active,
    effectiveFrom: row.effectiveFrom.toISOString(),
    effectiveTo: row.effectiveTo?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

async function productNames(keys: Array<string | null>) {
  const unique = [
    ...new Set(keys.filter((key): key is string => Boolean(key))),
  ];
  if (unique.length === 0) return new Map<string, string>();
  const rows = await prisma.adProduct.findMany({
    where: { key: { in: unique } },
    select: { key: true, name: true },
  });
  return new Map(rows.map((row) => [row.key, row.name]));
}

export async function listAdPartnerPolicies(): Promise<AdPartnerPolicyView[]> {
  const rows = await prisma.adPartnerCommissionPolicy.findMany({
    orderBy: [{ active: "desc" }, { createdAt: "desc" }],
    include: { partnerReseller: { select: { businessName: true } } },
  });
  const names = await productNames(rows.map((row) => row.productKey));
  return rows.map((row) =>
    policyView(
      row,
      row.productKey ? (names.get(row.productKey) ?? null) : null,
    ),
  );
}

async function assertPolicyTargets(
  input: AdPartnerPolicyInput | AdPartnerPolicyUpdate,
) {
  if (input.partnerResellerId) {
    const reseller = await prisma.reseller.findUnique({
      where: { id: input.partnerResellerId },
      select: { id: true },
    });
    if (!reseller) notFound("Advo Partner not found");
  }
  if (input.productKey) {
    const product = await prisma.adProduct.findUnique({
      where: { key: input.productKey },
      select: { key: true },
    });
    if (!product)
      notFound(`Advertising product "${input.productKey}" not found`);
  }
}

export async function createAdPartnerPolicy(
  adminUserId: string,
  input: AdPartnerPolicyInput,
): Promise<AdPartnerPolicyView> {
  await assertPolicyTargets(input);
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.adPartnerCommissionPolicy.create({
      data: {
        name: input.name,
        partnerResellerId: input.partnerResellerId,
        productKey: input.productKey,
        mode: input.mode,
        basisPoints: input.mode === "PERCENTAGE" ? input.basisPoints : null,
        fixedTzs: input.mode === "FIXED" ? BigInt(input.fixedTzs ?? 0) : null,
        holdDays: input.holdDays,
        active: input.active,
        effectiveFrom: input.effectiveFrom,
        effectiveTo: input.effectiveTo,
        createdByUserId: adminUserId,
      },
      include: { partnerReseller: { select: { businessName: true } } },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_partner_policy.created",
      targetType: "AdPartnerCommissionPolicy",
      targetId: created.id,
      metadata: {
        name: created.name,
        mode: created.mode,
        partnerResellerId: created.partnerResellerId,
        productKey: created.productKey,
      },
    });
    return created;
  });
  const names = await productNames([row.productKey]);
  return policyView(
    row,
    row.productKey ? (names.get(row.productKey) ?? null) : null,
  );
}

export async function updateAdPartnerPolicy(
  adminUserId: string,
  policyId: string,
  input: AdPartnerPolicyUpdate,
): Promise<AdPartnerPolicyView> {
  await assertPolicyTargets(input);
  const existing = await prisma.adPartnerCommissionPolicy.findUnique({
    where: { id: policyId },
    select: { id: true },
  });
  if (!existing) notFound("Partner commission policy not found");
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.adPartnerCommissionPolicy.update({
      where: { id: policyId },
      data: {
        name: input.name,
        partnerResellerId: input.partnerResellerId,
        productKey: input.productKey,
        mode: input.mode,
        basisPoints: input.mode === "PERCENTAGE" ? input.basisPoints : null,
        fixedTzs: input.mode === "FIXED" ? BigInt(input.fixedTzs ?? 0) : null,
        holdDays: input.holdDays,
        active: input.active ?? true,
        effectiveFrom: input.effectiveFrom,
        effectiveTo: input.effectiveTo,
      },
      include: { partnerReseller: { select: { businessName: true } } },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_partner_policy.updated",
      targetType: "AdPartnerCommissionPolicy",
      targetId: updated.id,
      metadata: { name: updated.name, active: updated.active },
    });
    return updated;
  });
  const names = await productNames([row.productKey]);
  return policyView(
    row,
    row.productKey ? (names.get(row.productKey) ?? null) : null,
  );
}

export async function deleteAdPartnerPolicy(
  adminUserId: string,
  policyId: string,
  reason: string,
) {
  const existing = await prisma.adPartnerCommissionPolicy.findUnique({
    where: { id: policyId },
    select: { id: true, _count: { select: { accruals: true } } },
  });
  if (!existing) notFound("Partner commission policy not found");
  if (existing._count.accruals > 0) {
    conflict("This policy has paid commissions; deactivate it instead");
  }
  await prisma.$transaction(async (tx) => {
    await tx.adPartnerCommissionPolicy.delete({ where: { id: policyId } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_partner_policy.deleted",
      targetType: "AdPartnerCommissionPolicy",
      targetId: policyId,
      reason,
    });
  });
  return { deleted: true };
}

export async function listAdPartnerCodes(): Promise<AdPartnerCodeRow[]> {
  const rows = await prisma.reseller.findMany({
    where: { status: { in: ["ACTIVE", "SUSPENDED"] } },
    orderBy: { businessName: "asc" },
    select: {
      id: true,
      businessName: true,
      status: true,
      adPartnerCode: true,
    },
  });
  return rows.map((row) => ({
    resellerId: row.id,
    businessName: row.businessName,
    status: row.status,
    code: row.adPartnerCode,
  }));
}

export async function setAdPartnerCode(
  adminUserId: string,
  resellerId: string,
  code: string | null,
) {
  const reseller = await prisma.reseller.findUnique({
    where: { id: resellerId },
    select: { id: true, businessName: true, adPartnerCode: true },
  });
  if (!reseller) notFound("Reseller not found");
  const normalized = code ? code.trim().toUpperCase() : null;

  if (normalized) {
    const taken = await prisma.reseller.findFirst({
      where: { adPartnerCode: normalized, id: { not: resellerId } },
      select: { id: true },
    });
    if (taken) conflict("That partner code is already assigned");
  }

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.reseller.update({
      where: { id: resellerId },
      data: { adPartnerCode: normalized },
      select: {
        id: true,
        businessName: true,
        status: true,
        adPartnerCode: true,
      },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: normalized
        ? "reseller.ad_partner_code_set"
        : "reseller.ad_partner_code_cleared",
      targetType: "Reseller",
      targetId: resellerId,
      metadata: { before: reseller.adPartnerCode, after: normalized },
    });
    return updated;
  });
  return {
    resellerId: row.id,
    businessName: row.businessName,
    status: row.status,
    code: row.adPartnerCode,
  } satisfies AdPartnerCodeRow;
}

export async function resolveAdPartnerCode(code: string) {
  const row = await prisma.reseller.findFirst({
    where: {
      adPartnerCode: code.trim().toUpperCase(),
      status: "ACTIVE",
    },
    select: { id: true, businessName: true, adPartnerCode: true },
  });
  if (!row) notFound("No active Advo Partner has that code");
  return {
    resellerId: row.id,
    businessName: row.businessName,
    code: row.adPartnerCode,
  };
}

function commissionView(
  row: Prisma.AdPartnerCommissionGetPayload<{
    include: {
      partnerReseller: { select: { businessName: true } };
      campaign: { select: { name: true } };
      policy: { select: { name: true } };
    };
  }>,
): AdPartnerCommissionView {
  return {
    id: row.id,
    partnerResellerId: row.partnerResellerId,
    partnerName: row.partnerReseller.businessName,
    campaignId: row.campaignId,
    campaignName: row.campaign.name,
    paymentId: row.paymentId,
    policyName: row.policy.name,
    baseTzs: row.baseTzs.toString(),
    amountTzs: row.amountTzs.toString(),
    state: row.state,
    availableAt: row.availableAt.toISOString(),
    releasedAt: row.releasedAt?.toISOString() ?? null,
    reversedAt: row.reversedAt?.toISOString() ?? null,
    reversalReason: row.reversalReason,
    createdAt: row.createdAt.toISOString(),
  };
}

const commissionInclude = {
  partnerReseller: { select: { businessName: true } },
  campaign: { select: { name: true } },
  policy: { select: { name: true } },
} as const;

export async function listAdPartnerCommissions(filter: {
  days?: number;
  state?: AdPartnerCommissionState;
  now?: Date;
}) {
  const days = filter.days ?? 90;
  const now = filter.now ?? new Date();
  const from = new Date(now.getTime() - days * DAY_MS);
  const rows = await prisma.adPartnerCommission.findMany({
    where: {
      createdAt: { gte: from },
      ...(filter.state ? { state: filter.state } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: commissionInclude,
  });
  return rows.map(commissionView);
}

export async function adPartnerCommissionSummary(
  now = new Date(),
): Promise<AdPartnerSummary> {
  const [totals, partners] = await Promise.all([
    prisma.adPartnerCommission.groupBy({
      by: ["state"],
      _count: { _all: true },
      _sum: { amountTzs: true },
    }),
    prisma.adPartnerCommission.findMany({
      distinct: ["partnerResellerId"],
      select: { partnerResellerId: true },
    }),
  ]);
  const sum = (state: AdPartnerCommissionState) =>
    (
      totals.find((row) => row.state === state)?._sum.amountTzs ?? 0n
    ).toString();
  return {
    pendingTzs: sum("PENDING_HOLD"),
    availableTzs: sum("AVAILABLE"),
    reversedTzs: sum("REVERSED"),
    count: totals.reduce((total, row) => total + row._count._all, 0),
    partners: partners.length,
  };
}

/**
 * One partner's own view: their code, what was referred, and what it earned.
 *
 * Scoped by the reseller id from the authenticated session, never from a query,
 * so a partner cannot read another partner's referrals or commission.
 */
export async function partnerCommissionDashboard(
  resellerId: string,
): Promise<PartnerDashboard> {
  const reseller = await prisma.reseller.findUnique({
    where: { id: resellerId },
    select: { id: true, businessName: true, adPartnerCode: true },
  });
  if (!reseller) notFound("Reseller not found");

  const [totals, commissions, campaigns] = await Promise.all([
    prisma.adPartnerCommission.groupBy({
      by: ["state"],
      where: { partnerResellerId: resellerId },
      _count: { _all: true },
      _sum: { amountTzs: true },
    }),
    prisma.adPartnerCommission.findMany({
      where: { partnerResellerId: resellerId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: commissionInclude,
    }),
    prisma.adCampaign.findMany({
      where: { partnerResellerId: resellerId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        advertiser: { select: { name: true } },
        payments: { select: { state: true } },
        partnerCommissions: {
          where: { partnerResellerId: resellerId },
          select: { amountTzs: true, state: true },
        },
      },
    }),
  ]);

  const sum = (state: AdPartnerCommissionState) =>
    (totals.find((row) => row.state === state)?._sum.amountTzs ?? 0n).toString();

  return {
    partner: {
      resellerId: reseller.id,
      businessName: reseller.businessName,
      code: reseller.adPartnerCode,
    },
    totals: {
      pendingTzs: sum("PENDING_HOLD"),
      availableTzs: sum("AVAILABLE"),
      reversedTzs: sum("REVERSED"),
      commissionCount: totals.reduce(
        (total, row) => total + row._count._all,
        0,
      ),
    },
    referrals: campaigns.map((campaign) => {
      const commission = campaign.partnerCommissions[0];
      return {
        campaignId: campaign.id,
        name: campaign.name,
        advertiserName: campaign.advertiser?.name ?? "Advo house",
        status: campaign.status,
        startsAt: campaign.startsAt?.toISOString() ?? null,
        endsAt: campaign.endsAt?.toISOString() ?? null,
        paid: campaign.payments.some((payment) => payment.state === "CONFIRMED"),
        commissionTzs: commission?.amountTzs.toString() ?? "0",
        commissionState: commission?.state ?? null,
      };
    }),
    commissions: commissions.map(commissionView),
  };
}

/* ───────────────────────────── Payout statement ───────────────────────────── */

function utcMonthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function csvCell(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * The partner's monthly statement.
 *
 * Every advertising commission that finished its hold is a release in that
 * month; one removed by a refund is a reversal. Withdrawals come from the
 * reseller wallet, which also holds ordinary sales commission, so they are
 * shown as wallet withdrawals and only completed ones count towards the month's
 * payout. Scoped by the session's reseller id.
 */
export async function partnerStatement(
  resellerId: string,
  months = 6,
  now: Date = new Date(),
): Promise<PartnerStatement> {
  const reseller = await prisma.reseller.findUnique({
    where: { id: resellerId },
    select: { id: true, businessName: true, adPartnerCode: true },
  });
  if (!reseller) notFound("Reseller not found");

  const count = Math.min(Math.max(Math.trunc(months), 1), 24);
  const from = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1), 1),
  );

  const [commissions, withdrawals] = await Promise.all([
    prisma.adPartnerCommission.findMany({
      where: {
        partnerResellerId: resellerId,
        OR: [{ releasedAt: { gte: from } }, { reversedAt: { gte: from } }],
      },
      include: { campaign: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
    prisma.withdrawal.findMany({
      where: {
        ownerType: "RESELLER",
        ownerId: resellerId,
        createdAt: { gte: from },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        amountTzs: true,
        state: true,
        createdAt: true,
      },
    }),
  ]);

  type Bucket = {
    released: bigint;
    reversed: bigint;
    withdrawn: bigint;
    entries: number;
  };
  const buckets = new Map<string, Bucket>();
  for (let index = 0; index < count; index += 1) {
    const key = utcMonthKey(
      new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1)),
    );
    buckets.set(key, { released: 0n, reversed: 0n, withdrawn: 0n, entries: 0 });
  }

  const entries: PartnerStatementEntry[] = [];

  for (const row of commissions) {
    const amountTzs = row.amountTzs.toString();
    if (row.releasedAt && row.releasedAt >= from) {
      const bucket = buckets.get(utcMonthKey(row.releasedAt));
      if (bucket) {
        bucket.released += row.amountTzs;
        bucket.entries += 1;
      }
      entries.push({
        id: `${row.id}:release`,
        at: row.releasedAt.toISOString(),
        kind: "COMMISSION_RELEASE",
        label: row.campaign.name,
        amountTzs,
        state: null,
      });
    }
    if (row.reversedAt && row.reversedAt >= from) {
      const bucket = buckets.get(utcMonthKey(row.reversedAt));
      if (bucket) {
        bucket.reversed += row.amountTzs;
        bucket.entries += 1;
      }
      entries.push({
        id: `${row.id}:reversal`,
        at: row.reversedAt.toISOString(),
        kind: "COMMISSION_REVERSAL",
        label: row.campaign.name,
        amountTzs,
        state: null,
      });
    }
  }

  for (const row of withdrawals) {
    const bucket = buckets.get(utcMonthKey(row.createdAt));
    if (bucket) {
      bucket.entries += 1;
      // Only a completed payout has actually left the wallet; a request that
      // failed or was rejected puts the money back.
      if (row.state === "COMPLETED") bucket.withdrawn += row.amountTzs;
    }
    entries.push({
      id: row.id,
      at: row.createdAt.toISOString(),
      kind: "WITHDRAWAL",
      label: "Wallet withdrawal",
      amountTzs: row.amountTzs.toString(),
      state: row.state,
    });
  }

  entries.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));

  const monthsView: PartnerStatementMonth[] = [];
  for (const [month, bucket] of buckets) {
    monthsView.push({
      month,
      releasedTzs: bucket.released.toString(),
      reversedTzs: bucket.reversed.toString(),
      withdrawnTzs: bucket.withdrawn.toString(),
      netTzs: (
        bucket.released -
        bucket.reversed -
        bucket.withdrawn
      ).toString(),
      entries: bucket.entries,
    });
  }

  return {
    partner: {
      resellerId: reseller.id,
      businessName: reseller.businessName,
      code: reseller.adPartnerCode,
    },
    months: monthsView,
    entries: entries.slice(0, 200),
  };
}

/** The same statement as a CSV a partner can keep or send to their accountant. */
export async function partnerStatementCsv(
  resellerId: string,
  months = 6,
  now: Date = new Date(),
): Promise<{ filename: string; csv: string }> {
  const statement = await partnerStatement(resellerId, months, now);
  const header = ["month", "date", "type", "reference", "amount_tzs", "state"];
  const rows = statement.entries.map((entry) =>
    [
      entry.at.slice(0, 7),
      entry.at,
      entry.kind,
      entry.label,
      entry.amountTzs,
      entry.state ?? "",
    ]
      .map(csvCell)
      .join(","),
  );
  return {
    filename: `advo-partner-statement-${statement.months[0]?.month ?? now.toISOString().slice(0, 10)}.csv`,
    csv: [header.join(","), ...rows].join("\n"),
  };
}
