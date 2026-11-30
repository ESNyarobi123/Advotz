"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card } from "@heroui/react";
import { AdvoKpi, Notice, StatusChip } from "@advo/ui";
import { formatDateTime, formatTzs } from "@advo/api-client";
import type {
  AdPartnerCommissionState,
  PartnerDashboard,
  PartnerStatement,
} from "@advo/contracts";
import {
  Check,
  Copy,
  Download,
  HandCoins,
  Hourglass,
  Wallet,
} from "lucide-react";
import { PageHero, ResourceView } from "@/features/common/components";
import { api, errorMessage } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

const STATE_TONE: Record<
  AdPartnerCommissionState,
  "warning" | "success" | "danger"
> = {
  PENDING_HOLD: "warning",
  AVAILABLE: "success",
  REVERSED: "danger",
};

const STATE_KEY = {
  PENDING_HOLD: "admin.partnerCommissions.state.pending",
  AVAILABLE: "admin.partnerCommissions.state.available",
  REVERSED: "admin.partnerCommissions.state.reversed",
} as const;

const STATUS_KEY = {
  ACTIVE: "admin.campaigns.status.active",
  DRAFT: "admin.campaigns.status.draft",
  PAUSED: "admin.campaigns.status.paused",
  ENDED: "admin.campaigns.status.ended",
} as const;

const KIND_KEY = {
  COMMISSION_RELEASE: "reseller.advertising.statementKind.release",
  COMMISSION_REVERSAL: "reseller.advertising.statementKind.reversal",
  WITHDRAWAL: "reseller.advertising.statementKind.withdrawal",
} as const;

const WITHDRAWAL_STATE_KEY = {
  REQUESTED: "admin.withdrawals.state.REQUESTED",
  APPROVED: "admin.withdrawals.state.APPROVED",
  PROCESSING: "admin.withdrawals.state.PROCESSING",
  UNKNOWN: "admin.withdrawals.state.UNKNOWN",
  COMPLETED: "admin.withdrawals.state.COMPLETED",
  FAILED: "admin.withdrawals.state.FAILED",
  REVERSED: "admin.withdrawals.state.REVERSED",
  REJECTED: "admin.withdrawals.state.REJECTED",
  NEEDS_REVIEW: "admin.withdrawals.state.NEEDS_REVIEW",
} as const;

function withdrawalTone(
  state: string,
): "success" | "warning" | "danger" | "default" {
  if (state === "COMPLETED") return "success";
  if (state === "FAILED" || state === "REJECTED" || state === "REVERSED") {
    return "danger";
  }
  if (state === "UNKNOWN" || state === "NEEDS_REVIEW") return "warning";
  return "default";
}

const STATEMENT_MONTHS = [3, 6, 12] as const;

/**
 * The Advo Partner's own advertising referrals.
 *
 * Reads only through the signed-in reseller's id, so the code, referrals and
 * commission shown are theirs alone. The released amount lands in the normal
 * reseller wallet; this page links there rather than offering a second payout.
 */
export function ResellerAdvertisingScreen() {
  const { t } = useI18n();
  const dashboard = useResource<PartnerDashboard>("/reseller/advertising");
  const [copied, setCopied] = useState(false);
  const [statementMonths, setStatementMonths] = useState<number>(6);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const statement = useResource<PartnerStatement>(
    `/reseller/advertising/statement?months=${statementMonths}`,
  );

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is optional; the code is visible either way.
    }
  }

  async function exportCsv() {
    setExporting(true);
    setExportError(null);
    try {
      const res = await api.raw(
        `/reseller/advertising/statement/export.csv?months=${statementMonths}`,
      );
      const disposition = res.headers.get("content-disposition") ?? "";
      const match = /filename="?([^";]+)"?/.exec(disposition);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = match?.[1] ?? "advo-partner-statement.csv";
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
        description={t("reseller.advertising.description")}
        eyebrow={t("reseller.advertising.eyebrow")}
        icon={<HandCoins />}
        iconTone="gold"
        title={t("reseller.advertising.title")}
      />

      <ResourceView resource={dashboard}>
        {(data) => (
          <>
            <Card className="flex flex-wrap items-center justify-between gap-3 p-4 shadow-advo-card ring-1 ring-advo-border/70">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wide text-advo-muted uppercase">
                  {t("reseller.advertising.codeTitle")}
                </p>
                {data.partner.code ? (
                  <p className="mt-1 font-mono text-xl font-black tracking-wider text-advo-gold">
                    {data.partner.code}
                  </p>
                ) : (
                  <p className="mt-1 text-sm font-semibold text-advo-text">
                    {t("reseller.advertising.noCode")}
                  </p>
                )}
                <p className="mt-1 max-w-xl text-[11px] text-advo-muted">
                  {t("reseller.advertising.codeHint")}
                </p>
              </div>
              {data.partner.code ? (
                <Button
                  onPress={() => void copyCode(data.partner.code!)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {copied ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  {copied
                    ? t("reseller.advertising.copied")
                    : t("reseller.advertising.copy")}
                </Button>
              ) : null}
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdvoKpi
                hint={t("reseller.advertising.pendingHint")}
                icon={<Hourglass />}
                iconTone="gold"
                label={t("reseller.advertising.pending")}
                value={formatTzs(data.totals.pendingTzs)}
              />
              <AdvoKpi
                hint={t("reseller.advertising.availableHint")}
                icon={<Wallet />}
                iconTone="success"
                label={t("reseller.advertising.available")}
                value={formatTzs(data.totals.availableTzs)}
              />
              <AdvoKpi
                hint={t("reseller.advertising.reversedHint")}
                icon={<HandCoins />}
                iconTone="danger"
                label={t("reseller.advertising.reversed")}
                value={formatTzs(data.totals.reversedTzs)}
              />
              <AdvoKpi
                hint={t("reseller.advertising.countHint")}
                icon={<HandCoins />}
                iconTone="violet"
                label={t("reseller.advertising.count")}
                value={data.totals.commissionCount}
              />
            </div>

            {data.partner.code ? (
              <p className="text-xs text-advo-muted">
                {t("reseller.advertising.walletHint")}{" "}
                <Link
                  className="font-bold text-advo-blue underline"
                  href="/reseller/wallet"
                >
                  {t("reseller.advertising.walletLink")}
                </Link>
              </p>
            ) : null}

            <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-advo-text">
                    {t("reseller.advertising.statementTitle")}
                  </h2>
                  <p className="mt-0.5 max-w-2xl text-[11px] text-advo-muted">
                    {t("reseller.advertising.statementHint")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={t("reseller.advertising.statementCol.month")}
                    className="rounded-xl border border-advo-border bg-white px-3 py-2 text-xs font-semibold text-advo-text"
                    onChange={(e) => setStatementMonths(Number(e.target.value))}
                    value={statementMonths}
                  >
                    {STATEMENT_MONTHS.map((option) => (
                      <option key={option} value={option}>
                        {t("reseller.advertising.statementMonths", {
                          count: option,
                        })}
                      </option>
                    ))}
                  </select>
                  <Button
                    isDisabled={exporting}
                    onPress={() => void exportCsv()}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Download className="size-3.5" />
                    {exporting
                      ? t("reseller.advertising.statementExporting")
                      : t("reseller.advertising.statementExport")}
                  </Button>
                </div>
              </div>
              {exportError ? <Notice tone="danger">{exportError}</Notice> : null}

              <ResourceView resource={statement}>
                {(rows) => (
                  <div className="space-y-3">
                    {rows.entries.length === 0 ? (
                      <Notice tone="warning">
                        {t("reseller.advertising.statementEmpty")}
                      </Notice>
                    ) : null}
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-advo-border text-[10px] font-bold tracking-wide text-advo-muted uppercase">
                            <th className="py-2 pr-3">
                              {t("reseller.advertising.statementCol.month")}
                            </th>
                            <th className="px-3 py-2 text-right">
                              {t("reseller.advertising.statementCol.released")}
                            </th>
                            <th className="px-3 py-2 text-right">
                              {t("reseller.advertising.statementCol.reversed")}
                            </th>
                            <th className="px-3 py-2 text-right">
                              {t("reseller.advertising.statementCol.withdrawn")}
                            </th>
                            <th className="pl-3 py-2 text-right">
                              {t("reseller.advertising.statementCol.net")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.months.map((month) => (
                            <tr
                              className="border-b border-advo-border/60 last:border-0"
                              key={month.month}
                            >
                              <td className="py-2.5 pr-3 font-mono font-bold text-advo-text">
                                {month.month}
                              </td>
                              <td className="px-3 py-2.5 text-right text-advo-text">
                                {formatTzs(month.releasedTzs)}
                              </td>
                              <td className="px-3 py-2.5 text-right text-advo-muted">
                                {formatTzs(month.reversedTzs)}
                              </td>
                              <td className="px-3 py-2.5 text-right text-advo-muted">
                                {formatTzs(month.withdrawnTzs)}
                              </td>
                              <td className="pl-3 py-2.5 text-right font-black text-advo-text">
                                {formatTzs(month.netTzs)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {rows.entries.length > 0 ? (
                      <div>
                        <h3 className="text-[10px] font-bold tracking-wide text-advo-muted uppercase">
                          {t("reseller.advertising.statementEntries")}
                        </h3>
                        <ul className="mt-1 max-h-72 space-y-1 overflow-y-auto pr-1">
                          {rows.entries.map((entry) => (
                            <li
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-advo-border px-3 py-2 text-xs"
                              key={entry.id}
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-advo-text">
                                  {t(KIND_KEY[entry.kind])}
                                </p>
                                <p className="text-[10px] text-advo-muted">
                                  {formatDateTime(entry.at)}
                                  {entry.kind !== "WITHDRAWAL"
                                    ? ` · ${entry.label}`
                                    : ""}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-advo-text">
                                  {formatTzs(entry.amountTzs)}
                                </span>
                                {entry.state ? (
                                  <StatusChip
                                    tone={withdrawalTone(entry.state)}
                                  >
                                    {t(
                                      WITHDRAWAL_STATE_KEY[
                                        entry.state as keyof typeof WITHDRAWAL_STATE_KEY
                                      ] ?? "admin.withdrawals.state.REQUESTED",
                                    )}
                                  </StatusChip>
                                ) : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                )}
              </ResourceView>
            </Card>

            <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <h2 className="text-sm font-bold text-advo-text">
                {t("reseller.advertising.referralsTitle")}
              </h2>
              {data.referrals.length === 0 ? (
                <Notice tone="warning">
                  {t("reseller.advertising.noReferrals")}
                </Notice>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-advo-border text-[10px] font-bold tracking-wide text-advo-muted uppercase">
                        <th className="py-2 pr-3">
                          {t("reseller.advertising.col.campaign")}
                        </th>
                        <th className="px-3 py-2">
                          {t("reseller.advertising.col.advertiser")}
                        </th>
                        <th className="px-3 py-2">
                          {t("reseller.advertising.col.status")}
                        </th>
                        <th className="px-3 py-2">
                          {t("reseller.advertising.col.paid")}
                        </th>
                        <th className="px-3 py-2 text-right">
                          {t("reseller.advertising.col.commission")}
                        </th>
                        <th className="pl-3 py-2">
                          {t("reseller.advertising.col.state")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.referrals.map((row) => (
                        <tr
                          className="border-b border-advo-border/60 last:border-0"
                          key={row.campaignId}
                        >
                          <td className="py-2.5 pr-3">
                            <p className="font-bold text-advo-text">
                              {row.name}
                            </p>
                            <p className="text-[10px] text-advo-muted">
                              {row.startsAt
                                ? `${formatDateTime(row.startsAt)}${row.endsAt ? ` → ${formatDateTime(row.endsAt)}` : ""}`
                                : t("admin.campaigns.schedule.always")}
                            </p>
                          </td>
                          <td className="px-3 py-2.5 text-advo-text">
                            {row.advertiserName}
                          </td>
                          <td className="px-3 py-2.5">
                            <StatusChip
                              tone={
                                row.status === "ACTIVE"
                                  ? "success"
                                  : row.status === "ENDED"
                                    ? "danger"
                                    : "default"
                              }
                            >
                              {t(
                                STATUS_KEY[
                                  row.status as keyof typeof STATUS_KEY
                                ] ?? "admin.campaigns.status.draft",
                              )}
                            </StatusChip>
                          </td>
                          <td className="px-3 py-2.5 text-advo-muted">
                            {row.paid
                              ? t("reseller.advertising.yes")
                              : t("reseller.advertising.no")}
                          </td>
                          <td className="px-3 py-2.5 text-right font-bold text-advo-text">
                            {formatTzs(row.commissionTzs)}
                          </td>
                          <td className="pl-3 py-2.5">
                            {row.commissionState ? (
                              <StatusChip
                                tone={STATE_TONE[row.commissionState]}
                              >
                                {t(STATE_KEY[row.commissionState])}
                              </StatusChip>
                            ) : (
                              <span className="text-advo-muted">
                                {t("reseller.advertising.none")}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <h2 className="text-sm font-bold text-advo-text">
                {t("reseller.advertising.commissionsTitle")}
              </h2>
              {data.commissions.length === 0 ? (
                <Notice tone="warning">
                  {t("reseller.advertising.noCommissions")}
                </Notice>
              ) : (
                <ul className="space-y-2">
                  {data.commissions.map((row) => (
                    <li
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-advo-border px-3 py-2 text-xs"
                      key={row.id}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-advo-text">
                          {row.campaignName}
                        </p>
                        <p className="text-[10px] text-advo-muted">
                          {formatDateTime(row.createdAt)} · {row.policyName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-advo-text">
                          {formatTzs(row.amountTzs)}
                        </span>
                        <StatusChip tone={STATE_TONE[row.state]}>
                          {t(STATE_KEY[row.state])}
                        </StatusChip>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </>
        )}
      </ResourceView>
    </div>
  );
}
