import type {
  AdChannel,
  AdRevenueAdvertiserRow,
  AdRevenueChannelRow,
  AdRevenueDay,
  AdRevenuePartnerRow,
  AdRevenueReport,
} from "@advo/contracts";
import { prisma, type Prisma } from "@advo/db";

const DAY_MS = 86_400_000;

function rangeStart(days: number, now: Date): Date {
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start;
}

const paymentInclude = {
  campaign: {
    select: {
      id: true,
      name: true,
      productKey: true,
      advertiserId: true,
      partnerResellerId: true,
      advertiser: { select: { name: true } },
      partnerReseller: { select: { businessName: true } },
    },
  },
} as const;

type RevenuePayment = Prisma.AdCampaignPaymentGetPayload<{
  include: typeof paymentInclude;
}>;

type Loaded = {
  payments: RevenuePayment[];
  commissions: Array<{
    paymentId: string;
    partnerResellerId: string;
    amountTzs: bigint;
    state: string;
  }>;
  channelOf: Map<string, AdChannel>;
  from: Date;
  to: Date;
};

async function loadRevenue(
  days: number,
  channel: AdChannel | undefined,
  now: Date,
): Promise<Loaded> {
  const from = rangeStart(days, now);
  const products = await prisma.adProduct.findMany({
    select: { key: true, channel: true },
  });
  const channelOf = new Map(products.map((row) => [row.key, row.channel]));

  const all = await prisma.adCampaignPayment.findMany({
    // No upper bound: a payment recorded moments after the report's `now` is
    // still today's cash, and future-dated receipts cannot exist.
    where: { receivedAt: { gte: from } },
    include: paymentInclude,
    orderBy: { receivedAt: "asc" },
  });
  const payments = channel
    ? all.filter(
        (row) =>
          row.campaign.productKey !== null &&
          channelOf.get(row.campaign.productKey) === channel,
      )
    : all;

  const paymentIds = payments.map((row) => row.id);
  const commissions =
    paymentIds.length === 0
      ? []
      : await prisma.adPartnerCommission.findMany({
          where: { paymentId: { in: paymentIds } },
          select: {
            paymentId: true,
            partnerResellerId: true,
            amountTzs: true,
            state: true,
          },
        });

  return { payments, commissions, channelOf, from, to: now };
}

function sum(
  payments: RevenuePayment[],
  predicate: (row: RevenuePayment) => boolean,
) {
  return payments.reduce(
    (total, row) => (predicate(row) ? total + row.amountTzs : total),
    0n,
  );
}

function fillDays(
  payments: RevenuePayment[],
  days: number,
  from: Date,
): AdRevenueDay[] {
  const totals = new Map<string, bigint>();
  for (const payment of payments) {
    const day = payment.receivedAt.toISOString().slice(0, 10);
    totals.set(day, (totals.get(day) ?? 0n) + payment.amountTzs);
  }
  const out: AdRevenueDay[] = [];
  for (let i = 0; i < days; i += 1) {
    const at = new Date(from);
    at.setUTCDate(from.getUTCDate() + i);
    const date = at.toISOString().slice(0, 10);
    out.push({ date, cashReceivedTzs: (totals.get(date) ?? 0n).toString() });
  }
  return out;
}

export async function adRevenueReport(
  days = 30,
  channel?: AdChannel,
  now: Date = new Date(),
): Promise<AdRevenueReport> {
  const loaded = await loadRevenue(days, channel, now);
  const { payments, commissions, channelOf, from } = loaded;

  const cashReceivedTzs = sum(payments, () => true);
  const recognizedTzs = sum(
    payments,
    (row) => row.state === "CONFIRMED" && row.recognizedAt !== null,
  );
  const deferredTzs = sum(
    payments,
    (row) => row.state === "CONFIRMED" && row.recognizedAt === null,
  );
  const refundedTzs = sum(payments, (row) => row.state === "REFUNDED");
  const partnerCommissionTzs = commissions
    .filter((row) => row.state !== "REVERSED")
    .reduce((total, row) => total + row.amountTzs, 0n);

  const byChannel = new Map<
    string,
    {
      channel: AdChannel | null;
      cash: bigint;
      recognized: bigint;
      campaigns: Set<string>;
    }
  >();
  for (const payment of payments) {
    const channelKey = payment.campaign.productKey
      ? (channelOf.get(payment.campaign.productKey) ?? null)
      : null;
    const key = channelKey ?? "NONE";
    const bucket = byChannel.get(key) ?? {
      channel: channelKey,
      cash: 0n,
      recognized: 0n,
      campaigns: new Set<string>(),
    };
    bucket.cash += payment.amountTzs;
    if (payment.state === "CONFIRMED" && payment.recognizedAt) {
      bucket.recognized += payment.amountTzs;
    }
    bucket.campaigns.add(payment.campaign.id);
    byChannel.set(key, bucket);
  }
  const channelRows: AdRevenueChannelRow[] = [...byChannel.values()]
    .map((row) => ({
      channel: row.channel,
      cashReceivedTzs: row.cash.toString(),
      recognizedTzs: row.recognized.toString(),
      campaigns: row.campaigns.size,
    }))
    .sort((a, b) => Number(b.cashReceivedTzs) - Number(a.cashReceivedTzs));

  const byAdvertiser = new Map<
    string,
    {
      advertiserId: string | null;
      name: string;
      cash: bigint;
      recognized: bigint;
      campaigns: Set<string>;
    }
  >();
  for (const payment of payments) {
    const id = payment.campaign.advertiserId;
    const key = id ?? "none";
    const bucket = byAdvertiser.get(key) ?? {
      advertiserId: id,
      name: payment.campaign.advertiser?.name ?? "Advo house",
      cash: 0n,
      recognized: 0n,
      campaigns: new Set<string>(),
    };
    bucket.cash += payment.amountTzs;
    if (payment.state === "CONFIRMED" && payment.recognizedAt) {
      bucket.recognized += payment.amountTzs;
    }
    bucket.campaigns.add(payment.campaign.id);
    byAdvertiser.set(key, bucket);
  }
  const advertiserRows: AdRevenueAdvertiserRow[] = [...byAdvertiser.values()]
    .map((row) => ({
      advertiserId: row.advertiserId,
      name: row.name,
      cashReceivedTzs: row.cash.toString(),
      recognizedTzs: row.recognized.toString(),
      campaigns: row.campaigns.size,
    }))
    .sort((a, b) => Number(b.cashReceivedTzs) - Number(a.cashReceivedTzs))
    .slice(0, 50);

  const commissionByPartner = new Map<string, bigint>();
  for (const row of commissions) {
    if (row.state === "REVERSED") continue;
    commissionByPartner.set(
      row.partnerResellerId,
      (commissionByPartner.get(row.partnerResellerId) ?? 0n) + row.amountTzs,
    );
  }
  const byPartner = new Map<
    string,
    { name: string; cash: bigint; campaigns: Set<string> }
  >();
  for (const payment of payments) {
    const id = payment.campaign.partnerResellerId;
    if (!id) continue;
    const bucket = byPartner.get(id) ?? {
      name: payment.campaign.partnerReseller?.businessName ?? id,
      cash: 0n,
      campaigns: new Set<string>(),
    };
    bucket.cash += payment.amountTzs;
    bucket.campaigns.add(payment.campaign.id);
    byPartner.set(id, bucket);
  }
  const partnerRows: AdRevenuePartnerRow[] = [...byPartner.entries()]
    .map(([partnerResellerId, row]) => ({
      partnerResellerId,
      name: row.name,
      cashReceivedTzs: row.cash.toString(),
      commissionTzs: (
        commissionByPartner.get(partnerResellerId) ?? 0n
      ).toString(),
      campaigns: row.campaigns.size,
    }))
    .sort((a, b) => Number(b.commissionTzs) - Number(a.commissionTzs));

  return {
    days,
    from: from.toISOString(),
    to: loaded.to.toISOString(),
    channel: channel ?? null,
    totals: {
      cashReceivedTzs: cashReceivedTzs.toString(),
      recognizedTzs: recognizedTzs.toString(),
      deferredTzs: deferredTzs.toString(),
      refundedTzs: refundedTzs.toString(),
      partnerCommissionTzs: partnerCommissionTzs.toString(),
      netRevenueTzs: (recognizedTzs - partnerCommissionTzs).toString(),
      campaigns: new Set(payments.map((row) => row.campaign.id)).size,
      payments: payments.length,
    },
    byChannel: channelRows,
    byAdvertiser: advertiserRows,
    byPartner: partnerRows,
    byDay: fillDays(payments, days, from),
    generatedAt: now.toISOString(),
  };
}

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** A flat, one-row-per-payment export; filters match the dashboard exactly. */
export async function adRevenueCsv(
  days = 30,
  channel?: AdChannel,
  now: Date = new Date(),
): Promise<{ filename: string; csv: string }> {
  const { payments, channelOf } = await loadRevenue(days, channel, now);
  const header = [
    "received_at",
    "campaign",
    "advertiser",
    "channel",
    "partner",
    "method",
    "reference",
    "amount_tzs",
    "state",
    "recognized_at",
    "refunded_at",
  ];
  const rows = payments.map((row) => {
    const channelName = row.campaign.productKey
      ? (channelOf.get(row.campaign.productKey) ?? "")
      : "";
    return [
      row.receivedAt.toISOString(),
      row.campaign.name,
      row.campaign.advertiser?.name ?? "Advo house",
      channelName,
      row.campaign.partnerReseller?.businessName ?? "",
      row.method,
      row.reference ?? "",
      row.amountTzs.toString(),
      row.state,
      row.recognizedAt?.toISOString() ?? "",
      row.refundedAt?.toISOString() ?? "",
    ]
      .map(csvCell)
      .join(",");
  });
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  return {
    filename: `advo-advertising-revenue-${days}d-${stamp}.csv`,
    csv: [header.join(","), ...rows].join("\n"),
  };
}
