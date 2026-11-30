"use client";

import { useMemo, useState } from "react";
import { Button, Card, Modal, useOverlayState } from "@heroui/react";
import { AdvoKpi, Notice, StatusChip } from "@advo/ui";
import type {
  AdAnalyticsOverview,
  AdCampaignAnalytics,
  AdClickTarget,
} from "@advo/contracts";
import {
  BarChart3,
  Eye,
  MousePointerClick,
  Percent,
  Users,
} from "lucide-react";
import { PageHero, ResourceView } from "@/features/common/components";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

const WINDOWS = [7, 30, 90] as const;

const TARGET_KEY = {
  detail: "admin.adsPerformance.target.detail",
  website: "admin.adsPerformance.target.website",
  whatsapp: "admin.adsPerformance.target.whatsapp",
  phone: "admin.adsPerformance.target.phone",
} as const satisfies Record<AdClickTarget, string>;

function percent(value: number): string {
  if (value <= 0) return "0%";
  return `${(value * 100).toFixed(value >= 0.1 ? 1 : 2)}%`;
}

/** Two small bar rows so impressions and clicks are read separately. */
function DailyDelivery({
  byDay,
  impressionsLabel,
  clicksLabel,
}: {
  byDay: { date: string; impressions: number; clicks: number }[];
  impressionsLabel: string;
  clicksLabel: string;
}) {
  const maxImpressions = Math.max(1, ...byDay.map((day) => day.impressions));
  const maxClicks = Math.max(1, ...byDay.map((day) => day.clicks));

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-advo-muted">
          <span>{impressionsLabel}</span>
          <span>
            {byDay[0]?.date} → {byDay[byDay.length - 1]?.date}
          </span>
        </div>
        <div className="flex h-24 items-end gap-[2px]">
          {byDay.map((day) => (
            <div
              className="group relative flex h-full flex-1 items-end"
              key={`i-${day.date}`}
              title={`${day.date}: ${day.impressions.toLocaleString()} ${impressionsLabel.toLowerCase()}`}
            >
              <div
                className="w-full rounded-t bg-advo-violet/70 transition group-hover:bg-advo-violet"
                style={{
                  height: `${Math.max(2, (day.impressions / maxImpressions) * 100)}%`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-advo-muted">
          <span>{clicksLabel}</span>
        </div>
        <div className="flex h-12 items-end gap-[2px]">
          {byDay.map((day) => (
            <div
              className="group relative flex h-full flex-1 items-end"
              key={`c-${day.date}`}
              title={`${day.date}: ${day.clicks.toLocaleString()} ${clicksLabel.toLowerCase()}`}
            >
              <div
                className="w-full rounded-t bg-advo-gold/80 transition group-hover:bg-advo-gold"
                style={{
                  height: `${Math.max(2, (day.clicks / maxClicks) * 100)}%`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CampaignPerformanceBody({ data }: { data: AdCampaignAnalytics }) {
  const { t } = useI18n();
  const spark = useMemo(() => data.byDay.map((day) => day.impressions), [data]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <AdvoKpi
          hint={t("admin.adsPerformance.hintPeriod", { days: data.days })}
          icon={<Eye />}
          iconTone="violet"
          label={t("admin.adsPerformance.impressions")}
          spark={spark}
          sparkColor="var(--advo-violet)"
          value={data.impressions.toLocaleString()}
        />
        <AdvoKpi
          hint={t("admin.adsPerformance.uniqueHint")}
          icon={<Users />}
          iconTone="accent"
          label={t("admin.adsPerformance.uniqueViewers")}
          value={data.uniqueViewers.toLocaleString()}
        />
        <AdvoKpi
          icon={<MousePointerClick />}
          iconTone="gold"
          label={t("admin.adsPerformance.clicks")}
          value={data.clicks.toLocaleString()}
        />
        <AdvoKpi
          icon={<Percent />}
          iconTone="success"
          label={t("admin.adsPerformance.ctr")}
          value={percent(data.ctr)}
        />
      </div>

      <DailyDelivery
        byDay={data.byDay}
        clicksLabel={t("admin.adsPerformance.clicks")}
        impressionsLabel={t("admin.adsPerformance.impressions")}
      />

      <div>
        <p className="mb-1.5 text-[11px] font-bold tracking-wide text-advo-muted uppercase">
          {t("admin.adsPerformance.byTarget")}
        </p>
        {data.byTarget.length === 0 ? (
          <p className="text-xs text-advo-muted">
            {t("admin.adsPerformance.noClicks")}
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {data.byTarget.map((entry) => (
              <span
                className="rounded-full bg-advo-surface-soft px-2.5 py-1 text-[11px] font-bold text-advo-text"
                key={entry.target}
              >
                {t(TARGET_KEY[entry.target])} · {entry.clicks.toLocaleString()}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Per-campaign delivery, opened from a campaign card. */
export function CampaignPerformanceModal({
  campaign,
  days = 30,
  onClose,
}: {
  campaign: { id: string; name: string } | null;
  days?: number;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: campaign !== null,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const performance = useResource<AdCampaignAnalytics>(
    campaign ? `/admin/campaigns/${campaign.id}/analytics?days=${days}` : null,
  );

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("admin.adsPerformance.modalTitle", {
                  name: campaign?.name ?? "",
                })}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.adsPerformance.modalDescription", { days })}
              </p>
            </Modal.Header>
            <Modal.Body>
              <ResourceView resource={performance}>
                {(data) => <CampaignPerformanceBody data={data} />}
              </ResourceView>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("admin.adsPerformance.close")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function statusTone(status: string) {
  if (status === "ACTIVE") return "success" as const;
  if (status === "DRAFT") return "warning" as const;
  if (status === "ENDED") return "danger" as const;
  return "default" as const;
}

export function AdminAdsPerformanceScreen() {
  const { t } = useI18n();
  const [days, setDays] = useState<number>(30);
  const overview = useResource<AdAnalyticsOverview>(
    `/admin/ads/analytics?days=${days}`,
  );
  const data = overview.data;
  const spark = data?.byDay.map((day) => day.impressions) ?? [];

  return (
    <div className="mx-auto max-w-[1500px] space-y-5 pb-4">
      <PageHero
        actions={
          <label className="flex items-center gap-2 text-xs font-bold text-advo-muted">
            {t("admin.adsPerformance.window")}
            <select
              aria-label={t("admin.adsPerformance.window")}
              className="rounded-xl border border-advo-border bg-white px-3 py-2 text-sm font-semibold text-advo-text"
              onChange={(e) => setDays(Number(e.target.value))}
              value={days}
            >
              {WINDOWS.map((option) => (
                <option key={option} value={option}>
                  {t("admin.adsPerformance.days", { count: option })}
                </option>
              ))}
            </select>
          </label>
        }
        description={t("admin.adsPerformance.description")}
        eyebrow={t("admin.adsPerformance.eyebrow")}
        icon={<BarChart3 />}
        iconTone="violet"
        title={t("admin.adsPerformance.title")}
      />

      <ResourceView resource={overview}>
        {(report) => (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdvoKpi
                hint={t("admin.adsPerformance.hintPeriod", {
                  days: report.days,
                })}
                icon={<Eye />}
                iconTone="violet"
                label={t("admin.adsPerformance.impressions")}
                spark={spark}
                sparkColor="var(--advo-violet)"
                value={report.impressions.toLocaleString()}
              />
              <AdvoKpi
                hint={t("admin.adsPerformance.uniqueHint")}
                icon={<Users />}
                iconTone="accent"
                label={t("admin.adsPerformance.uniqueViewers")}
                value={report.uniqueViewers.toLocaleString()}
              />
              <AdvoKpi
                icon={<MousePointerClick />}
                iconTone="gold"
                label={t("admin.adsPerformance.clicks")}
                value={report.clicks.toLocaleString()}
              />
              <AdvoKpi
                icon={<Percent />}
                iconTone="success"
                label={t("admin.adsPerformance.ctr")}
                value={percent(report.ctr)}
              />
            </div>

            <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <div>
                <h2 className="text-sm font-bold text-advo-text">
                  {t("admin.adsPerformance.trendTitle")}
                </h2>
                <p className="mt-0.5 text-xs text-advo-muted">
                  {t("admin.adsPerformance.trendHint")}
                </p>
              </div>
              <DailyDelivery
                byDay={report.byDay}
                clicksLabel={t("admin.adsPerformance.clicks")}
                impressionsLabel={t("admin.adsPerformance.impressions")}
              />
            </Card>

            <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <div>
                <h2 className="text-sm font-bold text-advo-text">
                  {t("admin.adsPerformance.campaignsTitle")}
                </h2>
                <p className="mt-0.5 text-xs text-advo-muted">
                  {t("admin.adsPerformance.campaignsHint")}
                </p>
              </div>
              {report.campaigns.length === 0 ? (
                <Notice tone="warning">
                  {t("admin.adsPerformance.noCampaigns")}
                </Notice>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-advo-border text-[10px] font-bold tracking-wide text-advo-muted uppercase">
                        <th className="py-2 pr-3">
                          {t("admin.adsPerformance.columnCampaign")}
                        </th>
                        <th className="px-3 py-2 text-right">
                          {t("admin.adsPerformance.impressions")}
                        </th>
                        <th className="px-3 py-2 text-right">
                          {t("admin.adsPerformance.uniqueViewers")}
                        </th>
                        <th className="px-3 py-2 text-right">
                          {t("admin.adsPerformance.clicks")}
                        </th>
                        <th className="pl-3 py-2 text-right">
                          {t("admin.adsPerformance.ctr")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.campaigns.map((row) => (
                        <tr
                          className="border-b border-advo-border/60 last:border-0"
                          key={row.campaignId}
                        >
                          <td className="py-2.5 pr-3">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-advo-text">
                                {row.name}
                              </span>
                              <StatusChip tone={statusTone(row.status)}>
                                {row.status}
                              </StatusChip>
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold text-advo-text">
                            {row.impressions.toLocaleString()}
                          </td>
                          <td className="px-3 py-2.5 text-right text-advo-muted">
                            {row.uniqueViewers.toLocaleString()}
                          </td>
                          <td className="px-3 py-2.5 text-right text-advo-muted">
                            {row.clicks.toLocaleString()}
                          </td>
                          <td className="pl-3 py-2.5 text-right font-semibold text-advo-text">
                            {percent(row.ctr)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </ResourceView>
    </div>
  );
}
