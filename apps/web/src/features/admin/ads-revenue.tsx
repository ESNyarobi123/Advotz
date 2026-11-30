"use client";

import { useMemo, useState } from "react";
import { Button, Card } from "@heroui/react";
import { AdvoKpi, Notice } from "@advo/ui";
import { formatTzs } from "@advo/api-client";
import {
  AD_CHANNELS,
  type AdChannel,
  type AdRevenueReport,
} from "@advo/contracts";
import {
  Banknote,
  Coins,
  Download,
  HandCoins,
  Hourglass,
  Wallet,
} from "lucide-react";
import { PageHero, ResourceView } from "@/features/common/components";
import { ChartCard, CHART_COLORS, TrendChart } from "@/features/common/charts";
import { api, errorMessage } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

const WINDOWS = [7, 30, 90, 365] as const;

const CHANNEL_KEY = {
  CAPTIVE_PORTAL: "admin.adsPricing.channel.CAPTIVE_PORTAL",
  PROMOTIONS: "admin.adsPricing.channel.PROMOTIONS",
  EVENTS: "admin.adsPricing.channel.EVENTS",
  HOLIDAYS: "admin.adsPricing.channel.HOLIDAYS",
  JOBS: "admin.adsPricing.channel.JOBS",
} as const satisfies Record<AdChannel, string>;

/**
 * Paid advertising against recognised revenue.
 *
 * The window is when the cash arrived. A campaign's position is read from its
 * payment row, not re-derived: deferred means paid but not live, recognised
 * means the campaign went live, refunded means the money went back.
 */
export function AdminAdsRevenueScreen() {
  const { t } = useI18n();
  const [days, setDays] = useState<number>(30);
  const [channel, setChannel] = useState<"" | AdChannel>("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const report = useResource<AdRevenueReport>(
    `/admin/ads/revenue?days=${days}${channel ? `&channel=${channel}` : ""}`,
  );

  const trend = useMemo(
    () =>
      (report.data?.byDay ?? []).map((row) => ({
        day: row.date,
        amount: Number(row.cashReceivedTzs),
        count: 0,
      })),
    [report.data],
  );

  async function exportCsv() {
    setExporting(true);
    setExportError(null);
    try {
      const res = await api.raw(
        `/admin/ads/revenue/export.csv?days=${days}${channel ? `&channel=${channel}` : ""}`,
      );
      const disposition = res.headers.get("content-disposition") ?? "";
      const match = /filename="?([^";]+)"?/.exec(disposition);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = match?.[1] ?? `advertising-revenue-${days}d.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(errorMessage(err));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 pb-4">
      <PageHero
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-advo-muted">
              {t("admin.adsRevenue.channel")}
              <select
                aria-label={t("admin.adsRevenue.channel")}
                className="rounded-xl border border-advo-border bg-white px-3 py-2 text-sm font-semibold text-advo-text"
                onChange={(e) => setChannel(e.target.value as "" | AdChannel)}
                value={channel}
              >
                <option value="">{t("admin.adsRevenue.allChannels")}</option>
                {AD_CHANNELS.map((option) => (
                  <option key={option} value={option}>
                    {t(CHANNEL_KEY[option])}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-advo-muted">
              {t("admin.adsRevenue.window")}
              <select
                aria-label={t("admin.adsRevenue.window")}
                className="rounded-xl border border-advo-border bg-white px-3 py-2 text-sm font-semibold text-advo-text"
                onChange={(e) => setDays(Number(e.target.value))}
                value={days}
              >
                {WINDOWS.map((option) => (
                  <option key={option} value={option}>
                    {t("admin.adsRevenue.days", { count: option })}
                  </option>
                ))}
              </select>
            </label>
            <Button
              isDisabled={exporting}
              onPress={() => void exportCsv()}
              type="button"
              variant="primary"
            >
              <Download className="size-4" />
              {exporting
                ? t("admin.adsRevenue.exporting")
                : t("admin.adsRevenue.export")}
            </Button>
          </div>
        }
        description={t("admin.adsRevenue.description")}
        eyebrow={t("admin.adsRevenue.eyebrow")}
        icon={<Coins />}
        iconTone="gold"
        title={t("admin.adsRevenue.title")}
      />

      {exportError ? <Notice tone="danger">{exportError}</Notice> : null}

      <ResourceView resource={report}>
        {(data) => (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdvoKpi
                hint={t("admin.adsRevenue.cashHint", {
                  count: data.totals.payments,
                })}
                icon={<Banknote />}
                iconTone="success"
                label={t("admin.adsRevenue.cash")}
                value={formatTzs(data.totals.cashReceivedTzs)}
              />
              <AdvoKpi
                hint={t("admin.adsRevenue.recognizedHint")}
                icon={<Coins />}
                iconTone="violet"
                label={t("admin.adsRevenue.recognized")}
                value={formatTzs(data.totals.recognizedTzs)}
              />
              <AdvoKpi
                hint={t("admin.adsRevenue.deferredHint")}
                icon={<Hourglass />}
                iconTone="gold"
                label={t("admin.adsRevenue.deferred")}
                value={formatTzs(data.totals.deferredTzs)}
              />
              <AdvoKpi
                hint={t("admin.adsRevenue.netHint", {
                  commission: formatTzs(data.totals.partnerCommissionTzs),
                })}
                icon={<Wallet />}
                iconTone="accent"
                label={t("admin.adsRevenue.net")}
                value={formatTzs(data.totals.netRevenueTzs)}
              />
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full bg-advo-gold-soft px-3 py-1 font-bold text-[#b15f00]">
                <HandCoins className="mr-1 inline size-3" />
                {t("admin.adsRevenue.partnerChip", {
                  amount: formatTzs(data.totals.partnerCommissionTzs),
                })}
              </span>
              <span className="rounded-full bg-[#FDECEC] px-3 py-1 font-bold text-[#b3261e]">
                {t("admin.adsRevenue.refundChip", {
                  amount: formatTzs(data.totals.refundedTzs),
                })}
              </span>
              <span className="rounded-full bg-advo-surface-soft px-3 py-1 font-semibold text-advo-muted">
                {t("admin.adsRevenue.campaignChip", {
                  count: data.totals.campaigns,
                })}
              </span>
            </div>

            <ChartCard
              description={t("admin.adsRevenue.trendHint")}
              title={t("admin.adsRevenue.trendTitle")}
            >
              <TrendChart
                amountLabel={t("admin.adsRevenue.cash")}
                color={CHART_COLORS.gold}
                data={trend}
              />
            </ChartCard>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
                <h2 className="text-sm font-bold text-advo-text">
                  {t("admin.adsRevenue.byChannel")}
                </h2>
                {data.byChannel.length === 0 ? (
                  <Notice tone="warning">{t("admin.adsRevenue.empty")}</Notice>
                ) : (
                  <RevenueTable
                    rows={data.byChannel.map((row) => ({
                      key: row.channel ?? "none",
                      name: row.channel
                        ? t(CHANNEL_KEY[row.channel])
                        : t("admin.adsRevenue.noProduct"),
                      cash: row.cashReceivedTzs,
                      recognized: row.recognizedTzs,
                      count: row.campaigns,
                    }))}
                  />
                )}
              </Card>

              <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
                <h2 className="text-sm font-bold text-advo-text">
                  {t("admin.adsRevenue.byPartner")}
                </h2>
                {data.byPartner.length === 0 ? (
                  <Notice tone="warning">
                    {t("admin.adsRevenue.noPartners")}
                  </Notice>
                ) : (
                  <RevenueTable
                    commissionColumn
                    rows={data.byPartner.map((row) => ({
                      key: row.partnerResellerId,
                      name: row.name,
                      cash: row.cashReceivedTzs,
                      commission: row.commissionTzs,
                      count: row.campaigns,
                    }))}
                  />
                )}
              </Card>
            </div>

            <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <h2 className="text-sm font-bold text-advo-text">
                {t("admin.adsRevenue.byAdvertiser")}
              </h2>
              {data.byAdvertiser.length === 0 ? (
                <Notice tone="warning">{t("admin.adsRevenue.empty")}</Notice>
              ) : (
                <RevenueTable
                  rows={data.byAdvertiser.map((row) => ({
                    key: row.advertiserId ?? "house",
                    name: row.name,
                    cash: row.cashReceivedTzs,
                    recognized: row.recognizedTzs,
                    count: row.campaigns,
                  }))}
                />
              )}
            </Card>
          </>
        )}
      </ResourceView>
    </div>
  );
}

type RevenueRow = {
  key: string;
  name: string;
  cash: string;
  recognized?: string;
  commission?: string;
  count: number;
};

function RevenueTable({
  rows,
  commissionColumn = false,
}: {
  rows: RevenueRow[];
  commissionColumn?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-xs">
        <thead>
          <tr className="border-b border-advo-border text-[10px] font-bold tracking-wide text-advo-muted uppercase">
            <th className="py-2 pr-3">{t("admin.adsRevenue.col.name")}</th>
            <th className="px-3 py-2 text-right">
              {t("admin.adsRevenue.col.cash")}
            </th>
            {commissionColumn ? (
              <th className="px-3 py-2 text-right">
                {t("admin.adsRevenue.col.commission")}
              </th>
            ) : (
              <th className="px-3 py-2 text-right">
                {t("admin.adsRevenue.col.recognized")}
              </th>
            )}
            <th className="pl-3 py-2 text-right">
              {t("admin.adsRevenue.col.campaigns")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              className="border-b border-advo-border/60 last:border-0"
              key={row.key}
            >
              <td className="py-2.5 pr-3 font-bold text-advo-text">
                {row.name}
              </td>
              <td className="px-3 py-2.5 text-right font-semibold text-advo-text">
                {formatTzs(row.cash)}
              </td>
              <td className="px-3 py-2.5 text-right text-advo-muted">
                {commissionColumn
                  ? formatTzs(row.commission ?? "0")
                  : formatTzs(row.recognized ?? "0")}
              </td>
              <td className="pl-3 py-2.5 text-right text-advo-muted">
                {row.count}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
