"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Button,
  Card,
  Input,
  Modal,
  Switch,
  useOverlayState,
} from "@heroui/react";
import {
  formatDateTime,
  formatTzs,
  zonedInputToIso,
  zonedInputValue,
} from "@advo/api-client";
import { AdvoKpi, Notice, SoftIcon, StatusChip } from "@advo/ui";
import {
  AD_EXPLORE_CATEGORIES,
  AD_PAYMENT_METHODS,
  AD_THEMES,
  type AdCampaignStatus,
  type AdCampaignView,
  type AdPaymentAttemptView,
  type AdTheme,
} from "@advo/contracts";
import {
  BarChart3,
  Check,
  Clock,
  Megaphone,
  Pause,
  Pencil,
  Play,
  Plus,
  Receipt,
  Search,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import {
  Field,
  PageHero,
  ResourceView,
  SectionHeader,
  SelectField,
} from "@/features/common/components";
import { CreativeUploader } from "@/features/common/creative-uploader";
import { ReasonDialog } from "@/features/common/reason-dialog";
import type { AdvertiserRow } from "@/features/admin/advertisers";
import type { AdProductRow, AdQuoteRow } from "@/features/admin/ads-pricing";
import { CampaignPerformanceModal } from "@/features/admin/ads-performance";
import { api, errorMessage } from "@/lib/api";
import { formValues, useAction, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

/**
 * Ad campaign authoring.
 *
 * A campaign is the only thing that can appear in a sponsored placement: the
 * reseller chooses whether the placement is on, the plan decides whether it is
 * allowed, and this screen decides what — if anything — fills it. A placement
 * with no active campaign collapses on the guest page rather than showing an
 * empty card, which is why publishing here matters.
 */

const PLACEMENTS: Array<{
  id: "ads.banner" | "ads.explore";
  labelKey:
    "admin.campaigns.placement.banner" | "admin.campaigns.placement.explore";
}> = [
  { id: "ads.banner", labelKey: "admin.campaigns.placement.banner" },
  { id: "ads.explore", labelKey: "admin.campaigns.placement.explore" },
];

const STATUS_TONE: Record<
  AdCampaignStatus,
  "success" | "warning" | "default" | "danger"
> = {
  ACTIVE: "success",
  DRAFT: "warning",
  PAUSED: "default",
  ENDED: "danger",
};

const STATUS_KEY = {
  ACTIVE: "admin.campaigns.status.active",
  DRAFT: "admin.campaigns.status.draft",
  PAUSED: "admin.campaigns.status.paused",
  ENDED: "admin.campaigns.status.ended",
} as const;

const PAYMENT_TONE: Record<
  AdCampaignView["paymentState"],
  "success" | "warning" | "default" | "danger" | "accent"
> = {
  PAID: "success",
  UNPAID: "warning",
  REFUNDED: "danger",
  CREDIT_ONLY: "accent",
  NOT_BILLABLE: "default",
};

const PAYMENT_KEY = {
  PAID: "admin.campaigns.payment.paid",
  UNPAID: "admin.campaigns.payment.unpaid",
  REFUNDED: "admin.campaigns.payment.refunded",
  CREDIT_ONLY: "admin.campaigns.payment.creditOnly",
  NOT_BILLABLE: "admin.campaigns.payment.notBillable",
} as const;

const REVIEW_TONE: Record<
  AdCampaignView["reviewState"],
  "success" | "warning" | "default" | "danger"
> = {
  NOT_SUBMITTED: "default",
  PENDING_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "danger",
};

const REVIEW_KEY = {
  NOT_SUBMITTED: "admin.campaigns.review.NOT_SUBMITTED",
  PENDING_REVIEW: "admin.campaigns.review.PENDING_REVIEW",
  APPROVED: "admin.campaigns.review.APPROVED",
  REJECTED: "admin.campaigns.review.REJECTED",
} as const;

const THEME_PREVIEW: Record<AdTheme, string> = {
  cafe: "linear-gradient(135deg, #dce4d3, #82976f)",
  tech: "linear-gradient(135deg, #ddd6ed, #76628e)",
  style: "linear-gradient(135deg, #edcfc1, #a57551)",
};

export function AdminCampaignsScreen() {
  const { t } = useI18n();
  const campaigns = useResource<AdCampaignView[]>("/admin/campaigns");
  const [query, setQuery] = useState("");
  const [formTarget, setFormTarget] = useState<
    AdCampaignView | null | undefined
  >(undefined);
  const [reasonTarget, setReasonTarget] = useState<{
    kind: "end" | "activate" | "pause" | "refund";
    campaign: AdCampaignView;
  } | null>(null);
  const [paymentTarget, setPaymentTarget] = useState<AdCampaignView | null>(
    null,
  );
  const [performanceTarget, setPerformanceTarget] = useState<
    AdCampaignView | null
  >(null);
  const [reviewTarget, setReviewTarget] = useState<AdCampaignView | null>(null);
  const [reviewOnly, setReviewOnly] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const rows = campaigns.data ?? [];

  const stats = useMemo(() => {
    return {
      total: rows.length,
      active: rows.filter((r) => r.status === "ACTIVE").length,
      draft: rows.filter((r) => r.status === "DRAFT").length,
      banner: rows.filter((r) => r.placements.includes("ads.banner")).length,
      pendingReview: rows.filter((r) => r.reviewState === "PENDING_REVIEW")
        .length,
    };
  }, [rows]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (reviewOnly && row.reviewState !== "PENDING_REVIEW") return false;
      if (!needle) return true;
      return [row.name, row.creative.business, row.creative.title]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, query, reviewOnly]);

  async function afterChange(message: string) {
    setFlash(message);
    await campaigns.reload();
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-4">
      <PageHero
        actions={
          <Button
            onPress={() => setFormTarget(null)}
            size="sm"
            type="button"
            variant="primary"
          >
            <Plus className="size-4" />
            {t("admin.campaigns.action.create")}
          </Button>
        }
        description={t("admin.campaigns.description")}
        eyebrow={t("admin.campaigns.eyebrow")}
        icon={<Megaphone />}
        iconTone="violet"
        title={t("admin.campaigns.title")}
      />

      {flash ? (
        <Notice tone="success">
          <span className="flex flex-wrap items-center gap-2">
            {flash}
            <button
              className="font-bold underline"
              onClick={() => setFlash(null)}
              type="button"
            >
              ✕
            </button>
          </span>
        </Notice>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdvoKpi
          hint={t("admin.campaigns.kpi.totalHint")}
          icon={<Megaphone />}
          iconTone="violet"
          label={t("admin.campaigns.kpi.total")}
          value={stats.total}
        />
        <AdvoKpi
          hint={t("admin.campaigns.kpi.activeHint")}
          icon={<Play />}
          iconTone="success"
          label={t("admin.campaigns.kpi.active")}
          value={stats.active}
        />
        <AdvoKpi
          hint={t("admin.campaigns.kpi.draftHint")}
          icon={<Pencil />}
          iconTone="gold"
          label={t("admin.campaigns.kpi.draft")}
          value={stats.draft}
        />
        <AdvoKpi
          hint={t("admin.campaigns.kpi.bannerHint")}
          icon={<Sparkles />}
          iconTone="accent"
          label={t("admin.campaigns.kpi.banner")}
          value={stats.banner}
        />
      </div>

      <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionHeader
            icon={<Search />}
            iconTone="violet"
            title={t("admin.campaigns.search.title")}
          />
          <Button
            onPress={() => setReviewOnly((prev) => !prev)}
            size="sm"
            type="button"
            variant={reviewOnly ? "primary" : "outline"}
          >
            {t("admin.campaigns.review.queue", {
              count: stats.pendingReview,
            })}
          </Button>
        </div>
        <Input
          aria-label={t("admin.campaigns.search.label")}
          placeholder={t("admin.campaigns.search.placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Card>

      <ResourceView resource={campaigns}>
        {() =>
          visible.length === 0 ? (
            <Card className="shadow-advo-card ring-1 ring-advo-border/70">
              <span className="flex flex-col items-center gap-2 py-6">
                <SoftIcon size="lg" tone="violet">
                  <Megaphone />
                </SoftIcon>
                <span className="text-sm font-bold text-advo-text">
                  {rows.length === 0
                    ? t("admin.campaigns.emptyNone")
                    : t("admin.campaigns.empty")}
                </span>
                <span className="max-w-md text-center text-xs text-advo-muted">
                  {t("admin.campaigns.emptyHint")}
                </span>
                {rows.length === 0 ? (
                  <Button
                    onPress={() => setFormTarget(null)}
                    size="sm"
                    type="button"
                    variant="primary"
                  >
                    <Plus className="size-4" />
                    {t("admin.campaigns.action.create")}
                  </Button>
                ) : null}
              </span>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {visible.map((campaign) => (
                <CampaignCard
                  campaign={campaign}
                  key={campaign.id}
                  onEdit={setFormTarget}
                  onPayment={setPaymentTarget}
                  onPerformance={setPerformanceTarget}
                  onReview={setReviewTarget}
                  onReason={(kind, target) =>
                    setReasonTarget({ kind, campaign: target })
                  }
                />
              ))}
            </div>
          )
        }
      </ResourceView>

      <CampaignFormModal
        open={formTarget !== undefined}
        campaign={formTarget ?? null}
        onClose={() => setFormTarget(undefined)}
        onSaved={afterChange}
      />

      <PaymentModal
        campaign={paymentTarget}
        open={paymentTarget !== null}
        onClose={() => setPaymentTarget(null)}
        onSaved={afterChange}
      />

      <CampaignPerformanceModal
        campaign={
          performanceTarget
            ? { id: performanceTarget.id, name: performanceTarget.name }
            : null
        }
        onClose={() => setPerformanceTarget(null)}
      />

      <CampaignReviewModal
        campaign={reviewTarget}
        onClose={() => setReviewTarget(null)}
        onReviewed={afterChange}
      />

      <ReasonDialog
        labels={{
          title:
            reasonTarget?.kind === "end"
              ? t("admin.campaigns.dialog.endTitle", {
                  name: reasonTarget.campaign.name,
                })
              : reasonTarget?.kind === "activate"
                ? t("admin.campaigns.dialog.activateTitle", {
                    name: reasonTarget.campaign.name,
                  })
                : reasonTarget?.kind === "refund"
                  ? t("admin.campaigns.dialog.refundTitle", {
                      name: reasonTarget.campaign.name,
                    })
                  : t("admin.campaigns.dialog.pauseTitle", {
                      name: reasonTarget?.campaign.name ?? "",
                    }),
          note:
            reasonTarget?.kind === "end"
              ? t("admin.campaigns.dialog.endNote")
              : reasonTarget?.kind === "activate"
                ? t("admin.campaigns.dialog.activateNote")
                : reasonTarget?.kind === "refund"
                  ? t("admin.campaigns.dialog.refundNote")
                  : t("admin.campaigns.dialog.pauseNote"),
          reasonLabel: t("admin.campaigns.dialog.reason"),
          reasonPlaceholder: t("admin.campaigns.dialog.reasonPlaceholder"),
          reasonHint: t("admin.campaigns.dialog.reasonHint"),
          tooShort: t("admin.plans.dialog.reasonTooShort"),
          cancel: t("admin.plans.dialog.cancel"),
          confirm: t("admin.plans.dialog.confirm"),
        }}
        open={reasonTarget !== null}
        tone={
          reasonTarget?.kind === "end" || reasonTarget?.kind === "refund"
            ? "danger"
            : "primary"
        }
        onClose={() => setReasonTarget(null)}
        onSubmit={async (reason) => {
          if (!reasonTarget) return;
          const { kind, campaign } = reasonTarget;
          if (kind === "end") {
            await api.request(`/admin/campaigns/${campaign.id}`, {
              method: "DELETE",
              body: JSON.stringify({ reason }),
            });
          } else if (kind === "refund") {
            await api.post(`/admin/campaigns/${campaign.id}/refund`, {
              reason,
            });
          } else {
            await api.post(`/admin/campaigns/${campaign.id}/status`, {
              status: kind === "activate" ? "ACTIVE" : "PAUSED",
              reason,
            });
          }
          const verb =
            kind === "end"
              ? t("admin.campaigns.action.end")
              : kind === "activate"
                ? t("admin.campaigns.action.activate")
                : kind === "refund"
                  ? t("admin.campaigns.action.refund")
                  : t("admin.campaigns.action.pause");
          await afterChange(`${verb} — ${campaign.name}`);
        }}
      />
    </div>
  );
}

function CampaignCard({
  campaign,
  onEdit,
  onPayment,
  onPerformance,
  onReview,
  onReason,
}: {
  campaign: AdCampaignView;
  onEdit: (campaign: AdCampaignView) => void;
  onPayment: (campaign: AdCampaignView) => void;
  onPerformance: (campaign: AdCampaignView) => void;
  onReview: (campaign: AdCampaignView) => void;
  onReason: (
    kind: "end" | "activate" | "pause" | "refund",
    campaign: AdCampaignView,
  ) => void;
}) {
  const { t } = useI18n();
  const ended = campaign.status === "ENDED";
  const active = campaign.status === "ACTIVE";

  return (
    <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {campaign.creative.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt=""
              className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-advo-border"
              src={campaign.creative.imageUrl}
            />
          ) : (
            <span
              className="h-12 w-12 shrink-0 overflow-hidden rounded-xl ring-1 ring-advo-border"
              style={{ background: THEME_PREVIEW[campaign.creative.theme] }}
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-black tracking-tight text-advo-text">
                {campaign.name}
              </h3>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-advo-muted">
              <span className="font-bold">{campaign.creative.business}</span> ·{" "}
              {campaign.creative.title}
            </p>
            {campaign.creative.phone || campaign.creative.url ? (
              <p className="mt-0.5 flex flex-wrap gap-2 text-[10px] text-advo-muted">
                {campaign.creative.phone ? (
                  <span>📞 {campaign.creative.phone}</span>
                ) : null}
                {campaign.creative.url ? (
                  <span className="max-w-[200px] truncate">
                    🔗 {campaign.creative.url}
                  </span>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>
        <StatusChip size="md" tone={STATUS_TONE[campaign.status]}>
          {t(STATUS_KEY[campaign.status])}
        </StatusChip>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {campaign.placements.map((placement) => (
          <span
            className="rounded-full border border-[var(--advo-border)] bg-advo-surface-soft/60 px-2.5 py-1 text-[11px] font-semibold text-advo-muted"
            key={placement}
          >
            {placement === "ads.banner"
              ? t("admin.campaigns.placement.banner")
              : t("admin.campaigns.placement.explore")}
          </span>
        ))}
        {campaign.exploreCategory ? (
          <span className="rounded-full bg-advo-violet-soft px-2.5 py-1 text-[11px] font-bold text-advo-violet">
            {t(
              `admin.campaigns.exploreCategory.${campaign.exploreCategory}`,
            )}
          </span>
        ) : null}
        {campaign.targeting.resellerIds.length === 0 &&
        campaign.targeting.siteIds.length === 0 ? (
          <span className="rounded-full bg-advo-blue-soft px-2.5 py-1 text-[11px] font-bold text-advo-blue">
            {t("admin.campaigns.audience.everyone")}
          </span>
        ) : (
          <span className="rounded-full bg-advo-gold-soft px-2.5 py-1 text-[11px] font-bold text-[#b45309]">
            {t("admin.campaigns.audience.targeted", {
              resellers: campaign.targeting.resellerIds.length,
              sites: campaign.targeting.siteIds.length,
            })}
          </span>
        )}
      </div>

      {campaign.advertiser ? (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-full bg-advo-blue-soft px-2.5 py-1 font-bold text-advo-blue">
            {campaign.advertiser.name}
          </span>
          {campaign.cashDueTzs !== null ? (
            <span className="rounded-full bg-[#EAF6EF] px-2.5 py-1 font-bold text-[#2f7d4f]">
              {formatTzs(campaign.cashDueTzs)}
            </span>
          ) : null}
          {campaign.durationDays ? (
            <span className="rounded-full border border-[var(--advo-border)] px-2.5 py-1 font-semibold text-advo-muted">
              {t("admin.campaigns.form.commercial.days", {
                count: campaign.durationDays,
              })}
            </span>
          ) : null}
          <StatusChip tone={PAYMENT_TONE[campaign.paymentState]}>
            {t(PAYMENT_KEY[campaign.paymentState])}
          </StatusChip>
          {campaign.reviewState !== "NOT_SUBMITTED" ? (
            <StatusChip tone={REVIEW_TONE[campaign.reviewState]}>
              {t(REVIEW_KEY[campaign.reviewState])}
            </StatusChip>
          ) : null}
        </div>
      ) : null}

      {campaign.reviewState === "REJECTED" && campaign.reviewNote ? (
        <p className="text-[11px] font-semibold text-[#b3261e]">
          {t("admin.campaigns.review.rejectedNote", {
            note: campaign.reviewNote,
          })}
        </p>
      ) : null}

      <p className="text-[11px] text-advo-muted">
        {campaign.startsAt || campaign.endsAt
          ? `${campaign.startsAt ? formatDateTime(campaign.startsAt) : "—"} → ${campaign.endsAt ? formatDateTime(campaign.endsAt) : "—"}`
          : t("admin.campaigns.schedule.always")}
      </p>
      {/* An ACTIVE campaign that has not reached its start time is served nowhere,
          and that reads as a bug unless the card says so. */}
      {campaign.status === "ACTIVE" &&
      campaign.startsAt &&
      new Date(campaign.startsAt).getTime() > Date.now() ? (
        <p className="flex items-start gap-1.5 text-[11px] font-semibold text-[#b45309]">
          <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {t("admin.campaigns.schedule.notStarted", {
            when: formatDateTime(campaign.startsAt),
          })}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--advo-border)] pt-3.5">
        <Button
          isDisabled={ended}
          onPress={() => onEdit(campaign)}
          size="sm"
          type="button"
          variant="primary"
        >
          <Pencil className="size-3.5" />
          {t("admin.plans.action.edit")}
        </Button>
        {active ? (
          <Button
            onPress={() => onReason("pause", campaign)}
            size="sm"
            type="button"
            variant="outline"
          >
            <Pause className="size-3.5" />
            {t("admin.campaigns.action.pause")}
          </Button>
        ) : (
          <Button
            isDisabled={ended}
            onPress={() => onReason("activate", campaign)}
            size="sm"
            type="button"
            variant="outline"
          >
            <Play className="size-3.5" />
            {t("admin.campaigns.action.activate")}
          </Button>
        )}
        {campaign.paymentState === "UNPAID" ? (
          <Button
            onPress={() => onPayment(campaign)}
            size="sm"
            type="button"
            variant="outline"
          >
            <Receipt className="size-3.5" />
            {t("admin.campaigns.action.recordPayment")}
          </Button>
        ) : null}
        {campaign.paymentState === "PAID" ? (
          <Button
            onPress={() => onReason("refund", campaign)}
            size="sm"
            type="button"
            variant="ghost"
          >
            {t("admin.campaigns.action.refund")}
          </Button>
        ) : null}
        <Button
          onPress={() => onPerformance(campaign)}
          size="sm"
          type="button"
          variant="ghost"
        >
          <BarChart3 className="size-3.5" />
          {t("admin.campaigns.action.performance")}
        </Button>
        {campaign.reviewState === "PENDING_REVIEW" ? (
          <>
            <Button
              onPress={() => onReview(campaign)}
              size="sm"
              type="button"
              variant="outline"
            >
              <Check className="size-3.5" />
              {t("admin.campaigns.review.action")}
            </Button>
            <Button
              onPress={() => onReview(campaign)}
              size="sm"
              type="button"
              variant="ghost"
            >
              <X className="size-3.5" />
              {t("admin.campaigns.review.rejectAction")}
            </Button>
          </>
        ) : null}
        <Button
          className="ml-auto"
          isDisabled={ended}
          onPress={() => onReason("end", campaign)}
          size="sm"
          type="button"
          variant="danger-soft"
        >
          <Square className="size-3.5" />
          {t("admin.campaigns.action.end")}
        </Button>
      </div>
    </Card>
  );
}

function MobilePaymentPanel({
  campaign,
  onPaid,
}: {
  campaign: AdCampaignView | null;
  onPaid: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const attempts = useResource<AdPaymentAttemptView[]>(
    campaign ? `/admin/campaigns/${campaign.id}/payment-attempts` : null,
  );
  const [phoneNumber, setPhoneNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const latest = attempts.data?.[0] ?? null;
  const openState =
    latest &&
    ["CREATED", "DISPATCHING", "PENDING", "UNKNOWN"].includes(latest.state);

  async function send(form: HTMLFormElement) {
    if (!campaign) return;
    if (!/^\+?[0-9]{9,15}$/.test(phoneNumber.trim())) {
      setError(t("admin.campaigns.payment.mobile.errorPhone"));
      return;
    }
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError(t("admin.campaigns.payment.mobile.errorName"));
      return;
    }
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      await api.post(`/admin/campaigns/${campaign.id}/payments/mobile`, {
        phoneNumber: phoneNumber.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      });
      setNotice(t("admin.campaigns.payment.mobile.sent"));
      form.reset();
      setPhoneNumber("");
      setFirstName("");
      setLastName("");
      setEmail("");
      await attempts.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function check() {
    if (!latest || !campaign) return;
    setPending(true);
    setError(null);
    try {
      const updated = await api.post<AdPaymentAttemptView>(
        `/admin/ad-payment-attempts/${latest.id}/check`,
      );
      await attempts.reload();
      if (updated.state === "COMPLETED") {
        await onPaid(
          t("admin.campaigns.payment.mobile.confirmed", {
            name: campaign.name,
          }),
        );
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--advo-border)] p-3.5">
      <div>
        <p className="text-sm font-black text-advo-text">
          {t("admin.campaigns.payment.mobile.title")}
        </p>
        <p className="mt-1 text-[11px] text-advo-muted">
          {t("admin.campaigns.payment.mobile.description")}
        </p>
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(e.currentTarget);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label={t("admin.campaigns.payment.mobile.phone")}
            name="mobilePhone"
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+255 712 345 678"
            value={phoneNumber}
          />
          <Field
            label={t("admin.campaigns.payment.mobile.email")}
            name="mobileEmail"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="advertiser@example.com"
            value={email}
          />
          <Field
            label={t("admin.campaigns.payment.mobile.firstName")}
            name="mobileFirstName"
            onChange={(e) => setFirstName(e.target.value)}
            value={firstName}
          />
          <Field
            label={t("admin.campaigns.payment.mobile.lastName")}
            name="mobileLastName"
            onChange={(e) => setLastName(e.target.value)}
            value={lastName}
          />
        </div>
        <Button isDisabled={pending} type="submit" variant="primary">
          {t("admin.campaigns.payment.mobile.send")}
        </Button>
      </form>

      {notice ? <Notice tone="success">{notice}</Notice> : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}

      {latest ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F5F7FA] p-2.5 text-xs">
          <span className="text-advo-muted">
            {t("admin.campaigns.payment.mobile.attempt")}
          </span>
          <StatusChip
            tone={
              latest.state === "COMPLETED"
                ? "success"
                : latest.state === "FAILED" ||
                    latest.state === "EXPIRED" ||
                    latest.state === "VOIDED"
                  ? "danger"
                  : "warning"
            }
          >
            {latest.state}
          </StatusChip>
          {latest.providerReference ? (
            <span className="font-mono text-[10px] text-advo-muted">
              {latest.providerReference}
            </span>
          ) : null}
          {openState ? (
            <Button
              isDisabled={pending}
              size="sm"
              type="button"
              variant="outline"
              onPress={() => void check()}
            >
              {t("admin.campaigns.payment.mobile.check")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function PaymentModal({
  campaign,
  open,
  onClose,
  onSaved,
}: {
  campaign: AdCampaignView | null;
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [method, setMethod] = useState("MOBILE_MONEY");
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(form: HTMLFormElement) {
    if (!campaign) return;
    setPending(true);
    setError(null);
    try {
      await api.post(`/admin/campaigns/${campaign.id}/payments`, {
        method,
        reference: reference.trim() || null,
      });
      await onSaved(
        t("admin.campaigns.payment.success", { name: campaign.name }),
      );
      form.reset();
      setReference("");
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="md">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("admin.campaigns.payment.title", {
                  name: campaign?.name ?? "",
                })}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.campaigns.payment.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              <MobilePaymentPanel
                campaign={campaign}
                onPaid={async (message) => {
                  await onSaved(message);
                  onClose();
                }}
              />
              <p className="mt-4 text-[10px] font-bold tracking-wider text-advo-muted uppercase">
                {t("admin.campaigns.payment.offlineTitle")}
              </p>
              <form
                className="mt-2 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit(e.currentTarget);
                }}
              >
                <div className="rounded-xl bg-[#F5F7FA] p-3">
                  <p className="text-xs text-advo-muted">
                    {t("admin.campaigns.payment.amount")}
                  </p>
                  <p className="text-2xl font-black text-advo-text">
                    {formatTzs(campaign?.cashDueTzs ?? null)}
                  </p>
                  {campaign?.advertiser ? (
                    <p className="mt-0.5 text-xs text-advo-muted">
                      {campaign.advertiser.name}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-bold text-advo-text">
                      {t("admin.campaigns.payment.method")}
                    </span>
                    <select
                      className="mt-1.5 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                      onChange={(e) => setMethod(e.target.value)}
                      value={method}
                    >
                      {AD_PAYMENT_METHODS.map((option) => (
                        <option key={option} value={option}>
                          {t(
                            `admin.campaigns.payment.methodName.${option}`,
                          )}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Field
                    label={t("admin.campaigns.payment.reference")}
                    name="paymentReference"
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="MPESA-…"
                    value={reference}
                  />
                </div>

                {error ? <Notice tone="danger">{error}</Notice> : null}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onPress={onClose}>
                    {t("admin.plans.dialog.cancel")}
                  </Button>
                  <Button isDisabled={pending} type="submit" variant="primary">
                    {t("admin.campaigns.payment.confirm")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("admin.plans.dialog.cancel")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function CampaignReviewModal({
  campaign,
  onClose,
  onReviewed,
}: {
  campaign: AdCampaignView | null;
  onClose: () => void;
  onReviewed: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: campaign !== null,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [note, setNote] = useState("");
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNote("");
    setError(null);
    setPending(null);
  }, [campaign?.id]);

  async function decide(decision: "approve" | "reject") {
    if (!campaign) return;
    if (decision === "reject" && note.trim().length < 3) {
      setError(t("admin.campaigns.review.rejectNeedsNote"));
      return;
    }
    setPending(decision);
    setError(null);
    try {
      await api.post(`/admin/campaigns/${campaign.id}/review`, {
        decision,
        note: note.trim() || null,
      });
      await onReviewed(
        decision === "approve"
          ? t("admin.campaigns.review.approved", { name: campaign.name })
          : t("admin.campaigns.review.rejected", { name: campaign.name }),
      );
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(null);
    }
  }

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="md">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("admin.campaigns.review.title", {
                  name: campaign?.name ?? "",
                })}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.campaigns.review.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              {campaign ? (
                <div className="mb-3 rounded-xl bg-[#F5F7FA] p-3 text-xs">
                  <p className="font-bold text-advo-text">
                    {campaign.creative.business} · {campaign.creative.title}
                  </p>
                  <p className="mt-0.5 text-advo-muted">
                    {campaign.creative.description}
                  </p>
                </div>
              ) : null}
              <label className="block">
                <span className="text-xs font-bold text-advo-text">
                  {t("admin.campaigns.review.note")}
                </span>
                <textarea
                  className="mt-1.5 min-h-24 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t("admin.campaigns.review.notePlaceholder")}
                  value={note}
                />
              </label>
              {error ? (
                <div className="mt-2">
                  <Notice tone="danger">{error}</Notice>
                </div>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <Button type="button" variant="ghost" onPress={onClose}>
                  {t("admin.plans.dialog.cancel")}
                </Button>
                <Button
                  isDisabled={pending !== null}
                  onPress={() => void decide("reject")}
                  type="button"
                  variant="danger-soft"
                >
                  <X className="size-3.5" />
                  {t("admin.campaigns.review.reject")}
                </Button>
                <Button
                  isDisabled={pending !== null}
                  onPress={() => void decide("approve")}
                  type="button"
                  variant="primary"
                >
                  <Check className="size-3.5" />
                  {t("admin.campaigns.review.approve")}
                </Button>
              </div>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("admin.plans.dialog.cancel")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function CampaignFormModal({
  open,
  campaign,
  onClose,
  onSaved,
}: {
  open: boolean;
  campaign: AdCampaignView | null;
  onClose: () => void;
  onSaved: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [done, setDone] = useState(false);
  const [placements, setPlacements] = useState<string[]>(
    campaign?.placements ?? ["ads.banner"],
  );
  const [theme, setTheme] = useState<AdTheme>(
    campaign?.creative.theme ?? "cafe",
  );
  /**
   * The creative image, whether it was uploaded here or pasted as a link.
   *
   * Held in state rather than read from the form because the uploader writes to it
   * asynchronously — the optimised URL only exists once the server has answered.
   */
  const [imageUrl, setImageUrl] = useState(campaign?.creative.imageUrl ?? "");
  const [exploreCategory, setExploreCategory] = useState(
    campaign?.exploreCategory ?? "",
  );

  // Commercial terms: who is paying, for what, and the price the server quotes.
  const advertisers = useResource<AdvertiserRow[]>("/admin/advertisers");
  const products = useResource<AdProductRow[]>("/admin/ad-products");
  const resellers = useResource<Array<{ id: string; businessName: string }>>(
    "/admin/resellers",
  );
  const [paid, setPaid] = useState(Boolean(campaign?.advertiser));
  const [advertiserId, setAdvertiserId] = useState(
    campaign?.advertiser?.id ?? "",
  );
  const [productKey, setProductKey] = useState(campaign?.productKey ?? "");
  const [durationDays, setDurationDays] = useState(
    String(campaign?.durationDays ?? 30),
  );
  const [premium, setPremium] = useState(campaign?.premiumPlacement ?? false);
  const [partnerResellerId, setPartnerResellerId] = useState(
    campaign?.partnerResellerId ?? "",
  );
  const [voucherCode, setVoucherCode] = useState("");
  const [reAgree, setReAgree] = useState(false);
  const [quote, setQuote] = useState<AdQuoteRow | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quotePending, setQuotePending] = useState(false);
  const [commercialError, setCommercialError] = useState<string | null>(null);

  const product = (products.data ?? []).find((row) => row.key === productKey);
  /** Editing a sold campaign keeps its agreed terms unless the admin re-agrees. */
  const termsLocked = Boolean(campaign?.agreedAt) && !reAgree;

  const save = useAction(async (form: HTMLFormElement) => {
    const v = formValues(form);
    // Defence in depth: a `blob:` address is a local preview that no other device can
    // resolve, so it must never reach the database. The uploader no longer emits one,
    // but a draft that somehow held one would otherwise publish a broken image.
    const creativeImage =
      imageUrl.trim() && !imageUrl.startsWith("blob:") ? imageUrl.trim() : "";
    const payload = {
      name: v.name,
      status: campaign ? campaign.status : (v.status ?? "DRAFT"),
      placements,
      creative: {
        business: v.business,
        title: v.title,
        description: v.description ?? "",
        cta: v.cta ?? "Learn more",
        theme,
        ...(creativeImage ? { imageUrl: creativeImage } : {}),
        ...(v.phone?.trim() ? { phone: v.phone.trim() } : {}),
        ...(v.url?.trim() ? { url: v.url.trim() } : {}),
      },
      targeting: {
        resellerIds: splitIds(v.resellerIds),
        siteIds: splitIds(v.siteIds),
      },
      startsAt: zonedInputToIso(v.startsAt),
      endsAt: zonedInputToIso(v.endsAt),
      commercial:
        paid && !termsLocked
          ? {
              advertiserId,
              productKey,
              durationDays: Number(durationDays),
              premium,
              partnerResellerId: partnerResellerId || null,
              voucherCode: voucherCode.trim() || null,
            }
          : null,
      exploreCategory: exploreCategory || null,
    };
    if (campaign) {
      await api.put(`/admin/campaigns/${campaign.id}`, payload);
      await onSaved(t("admin.campaigns.form.successEdit"));
    } else {
      await api.post("/admin/campaigns", payload);
      await onSaved(t("admin.campaigns.form.successCreate"));
    }
    form.reset();
    setDone(true);
  });

  /**
   * Re-seed the local draft whenever the modal opens on a different campaign.
   *
   * The modal stays mounted for the life of the page, so `useState` initialisers
   * only run once. Without this, editing campaign B after campaign A would carry
   * A's placements, look and image into B's form — and saving would copy them.
   */
  useEffect(() => {
    if (!open) return;
    setDone(false);
    setPlacements(campaign?.placements ?? ["ads.banner"]);
    setTheme(campaign?.creative.theme ?? "cafe");
    setImageUrl(campaign?.creative.imageUrl ?? "");
    setExploreCategory(campaign?.exploreCategory ?? "");
    setPaid(Boolean(campaign?.advertiser));
    setAdvertiserId(campaign?.advertiser?.id ?? "");
    setProductKey(campaign?.productKey ?? "");
    setDurationDays(String(campaign?.durationDays ?? 30));
    setPremium(campaign?.premiumPlacement ?? false);
    setPartnerResellerId(campaign?.partnerResellerId ?? "");
    setVoucherCode("");
    setReAgree(false);
    setQuote(null);
    setQuoteError(null);
    setCommercialError(null);
  }, [
    open,
    campaign?.id,
    campaign?.placements,
    campaign?.creative.theme,
    campaign?.creative.imageUrl,
    campaign?.advertiser,
    campaign?.productKey,
    campaign?.durationDays,
    campaign?.premiumPlacement,
    campaign?.partnerResellerId,
    campaign?.exploreCategory,
  ]);

  // Pick the first product once the catalogue arrives, so a paid campaign has
  // a duration card to choose from without the admin touching two controls.
  useEffect(() => {
    if (!open || !paid || productKey) return;
    const first = (products.data ?? [])[0];
    if (first) {
      setProductKey(first.key);
      setDurationDays(String(first.rates[0]?.durationDays ?? 30));
    }
  }, [open, paid, productKey, products.data]);

  function changeProduct(key: string) {
    setProductKey(key);
    const next = (products.data ?? []).find((row) => row.key === key);
    setDurationDays(String(next?.rates[0]?.durationDays ?? 30));
    setQuote(null);
  }

  async function calculateQuote() {
    setQuotePending(true);
    setQuoteError(null);
    setQuote(null);
    try {
      const result = await api.post<AdQuoteRow>("/admin/ad-quote", {
        productKey,
        durationDays: Number(durationDays),
        premium,
        advertiserId: advertiserId || null,
        partnerResellerId: partnerResellerId || null,
        voucherCode: voucherCode.trim() || null,
      });
      setQuote(result);
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : String(err));
    } finally {
      setQuotePending(false);
    }
  }

  function close() {
    setDone(false);
    save.setError(null);
    onClose();
  }

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {campaign
                  ? t("admin.campaigns.form.titleEdit", { name: campaign.name })
                  : t("admin.campaigns.form.titleCreate")}
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              {done ? (
                <div className="space-y-4">
                  <Notice tone="success">
                    {campaign
                      ? t("admin.campaigns.form.successEdit")
                      : t("admin.campaigns.form.successCreate")}
                  </Notice>
                  <div className="flex justify-end border-t border-[var(--advo-border)] pt-4">
                    <Button onPress={close} type="button" variant="primary">
                      {t("admin.plans.form.done")}
                    </Button>
                  </div>
                </div>
              ) : (
                <form
                  className="space-y-5"
                  key={campaign?.id ?? "create"}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (paid && !termsLocked) {
                      if (!advertiserId || !productKey) {
                        setCommercialError(
                          t("admin.campaigns.form.commercial.required"),
                        );
                        return;
                      }
                      if (!(Number(durationDays) >= 1)) {
                        setCommercialError(
                          t("admin.campaigns.form.commercial.errorDuration"),
                        );
                        return;
                      }
                    }
                    setCommercialError(null);
                    void save.run(e.currentTarget);
                  }}
                >
                  <p className="text-xs text-advo-muted">
                    {t("admin.campaigns.form.description")}
                  </p>

                  <FormSection
                    icon={<Megaphone />}
                    title={t("admin.campaigns.form.section.campaign")}
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        defaultValue={campaign?.name}
                        label={t("admin.campaigns.form.name")}
                        name="name"
                        required
                      />
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-advo-text">
                          {t("admin.campaigns.form.status")}
                        </span>
                        {campaign ? (
                          <p className="rounded-field border border-[var(--advo-border)] bg-advo-surface-soft/60 px-3.5 py-2.5 text-xs font-bold text-advo-text">
                            {t(STATUS_KEY[campaign.status])}
                          </p>
                        ) : (
                          <select
                            className="w-full rounded-field border border-advo-border bg-advo-page px-3.5 py-2.5 text-xs font-bold text-advo-text"
                            defaultValue="DRAFT"
                            name="status"
                          >
                            <option value="DRAFT">
                              {t("admin.campaigns.status.draft")}
                            </option>
                            <option value="ACTIVE">
                              {t("admin.campaigns.status.active")}
                            </option>
                          </select>
                        )}
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-xs font-bold text-advo-text">
                        {t("admin.campaigns.form.placements")}
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {PLACEMENTS.map((placement) => {
                          const checked = placements.includes(placement.id);
                          return (
                            <label
                              className={`flex cursor-pointer items-center gap-2 rounded-field border px-3 py-2 text-xs font-bold transition ${
                                checked
                                  ? "border-advo-violet bg-advo-violet-soft text-advo-violet"
                                  : "border-advo-border text-advo-muted"
                              }`}
                              key={placement.id}
                            >
                              <input
                                checked={checked}
                                className="h-4 w-4 accent-[var(--advo-violet)]"
                                onChange={(e) =>
                                  setPlacements((prev) =>
                                    e.target.checked
                                      ? [...prev, placement.id]
                                      : prev.filter((p) => p !== placement.id),
                                  )
                                }
                                type="checkbox"
                              />
                              {t(placement.labelKey)}
                            </label>
                          );
                        })}
                      </div>
                      <p className="mt-1.5 text-[11px] text-advo-muted">
                        {t("admin.campaigns.form.placementsHint")}
                      </p>
                    </div>
                    {placements.includes("ads.explore") ? (
                      <div className="mt-3">
                        <SelectField
                          label={t("admin.campaigns.form.exploreCategory")}
                          name="exploreCategory"
                          onChange={(e) =>
                            setExploreCategory(e.target.value)
                          }
                          options={[
                            {
                              value: "",
                              label: t(
                                "admin.campaigns.form.exploreCategoryNone",
                              ),
                            },
                            ...AD_EXPLORE_CATEGORIES.map((category) => ({
                              value: category,
                              label: t(
                                `admin.campaigns.exploreCategory.${category}`,
                              ),
                            })),
                          ]}
                          value={exploreCategory}
                        />
                        <p className="mt-1.5 text-[11px] text-advo-muted">
                          {t("admin.campaigns.form.exploreCategoryHint")}
                        </p>
                      </div>
                    ) : null}
                  </FormSection>

                  <FormSection
                    icon={<Sparkles />}
                    title={t("admin.campaigns.form.section.creative")}
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        defaultValue={campaign?.creative.business}
                        label={t("admin.campaigns.form.business")}
                        name="business"
                        required
                      />
                      <Field
                        defaultValue={campaign?.creative.title}
                        label={t("admin.campaigns.form.headline")}
                        name="title"
                        required
                      />
                    </div>
                    <div className="mt-4">
                      <Field
                        defaultValue={campaign?.creative.description}
                        label={t("admin.campaigns.form.body")}
                        name="description"
                      />
                    </div>
                    <div className="mt-4">
                      <CreativeUploader
                        copyKey="admin.campaigns.form.image"
                        disabled={save.pending}
                        endpoint="/admin/media/campaign"
                        imageFit="cover"
                        label={t("admin.campaigns.form.imageUrl")}
                        onChangeUrl={setImageUrl}
                        onClear={() => setImageUrl("")}
                        onUploaded={(asset) => setImageUrl(asset.url)}
                        thumbClassName="h-16 w-28"
                        value={imageUrl}
                      />
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <Field
                        defaultValue={campaign?.creative.phone}
                        label={t("admin.campaigns.form.phone")}
                        name="phone"
                        placeholder="+255 712 345 678"
                      />
                      <Field
                        defaultValue={campaign?.creative.url}
                        label={t("admin.campaigns.form.url")}
                        name="url"
                        placeholder="https://example.com/offer"
                      />
                    </div>
                    <div className="mt-4">
                      <Field
                        defaultValue={campaign?.creative.cta ?? "Learn more"}
                        label={t("admin.campaigns.form.cta")}
                        name="cta"
                      />
                    </div>
                    <div className="mt-4 space-y-1">
                      <span className="text-xs font-bold text-advo-text">
                        {t("admin.campaigns.form.theme")}
                      </span>
                      <div className="flex gap-2">
                        {AD_THEMES.map((option) => (
                          <button
                            className={`h-10 flex-1 rounded-field border-2 transition ${theme === option ? "border-advo-violet" : "border-transparent"}`}
                            key={option}
                            onClick={() => setTheme(option)}
                            style={{ background: THEME_PREVIEW[option] }}
                            type="button"
                          >
                            <span className="text-[10px] font-bold text-white drop-shadow">
                              {t(`admin.campaigns.theme.${option}`)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </FormSection>

                  <FormSection
                    icon={<Search />}
                    title={t("admin.campaigns.form.section.audience")}
                  >
                    <p className="mb-3 text-[11px] text-advo-muted">
                      {t("admin.campaigns.form.audienceHint")}
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        defaultValue={campaign?.targeting.resellerIds.join(
                          ", ",
                        )}
                        label={t("admin.campaigns.form.resellerIds")}
                        name="resellerIds"
                        placeholder="uuid, uuid"
                      />
                      <Field
                        defaultValue={campaign?.targeting.siteIds.join(", ")}
                        label={t("admin.campaigns.form.siteIds")}
                        name="siteIds"
                        placeholder="uuid, uuid"
                      />
                    </div>
                  </FormSection>

                  <FormSection
                    icon={<Receipt />}
                    title={t("admin.campaigns.form.section.commercial")}
                  >
                    <p className="mb-3 text-[11px] text-advo-muted">
                      {t("admin.campaigns.form.commercial.hint")}
                    </p>
                    <Switch
                      aria-label={t("admin.campaigns.form.commercial.paid")}
                      isSelected={paid}
                      onChange={setPaid}
                      size="sm"
                    >
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                        <span className="text-sm text-advo-text">
                          {t("admin.campaigns.form.commercial.paid")}
                        </span>
                      </Switch.Content>
                    </Switch>

                    {paid && termsLocked && campaign ? (
                      <div className="mt-3 space-y-2 rounded-xl bg-[#F5F7FA] p-3 text-sm">
                        <p className="font-bold text-advo-text">
                          {t("admin.campaigns.form.commercial.agreed", {
                            amount: formatTzs(campaign.cashDueTzs),
                          })}
                        </p>
                        <p className="text-xs text-advo-muted">
                          {campaign.advertiser?.name ?? "—"}
                          {campaign.durationDays
                            ? ` · ${t("admin.campaigns.form.commercial.days", {
                                count: campaign.durationDays,
                              })}`
                            : ""}
                          {campaign.premiumPlacement
                            ? ` · ${t("admin.campaigns.form.commercial.premiumLabel")}`
                            : ""}
                        </p>
                        {campaign.discounts.length > 0 ? (
                          <ul className="text-xs text-[#2f7d4f]">
                            {campaign.discounts.map((discount) => (
                              <li key={`${discount.source}-${discount.id ?? "partner"}`}>
                                {discount.name} −{formatTzs(discount.amountTzs)}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}

                    {paid ? (
                      <div
                        className={`mt-3 space-y-3 ${
                          termsLocked ? "pointer-events-none opacity-50" : ""
                        }`}
                      >
                        <div className="grid gap-4 sm:grid-cols-2">
                          <SelectField
                            label={t("admin.campaigns.form.commercial.advertiser")}
                            name="commercialAdvertiser"
                            onChange={(e) => setAdvertiserId(e.target.value)}
                            options={[
                              { value: "", label: "—" },
                              ...(advertisers.data ?? [])
                                .filter(
                                  (row) =>
                                    row.active || row.id === advertiserId,
                                )
                                .map((row) => ({
                                  value: row.id,
                                  label: row.name,
                                })),
                            ]}
                            value={advertiserId}
                          />
                          <SelectField
                            label={t("admin.campaigns.form.commercial.partner")}
                            name="commercialPartner"
                            onChange={(e) =>
                              setPartnerResellerId(e.target.value)
                            }
                            options={[
                              {
                                value: "",
                                label: t(
                                  "admin.campaigns.form.commercial.noPartner",
                                ),
                              },
                              ...(resellers.data ?? []).map((row) => ({
                                value: row.id,
                                label: row.businessName,
                              })),
                            ]}
                            value={partnerResellerId}
                          />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <SelectField
                            label={t("admin.campaigns.form.commercial.product")}
                            name="commercialProduct"
                            onChange={(e) => changeProduct(e.target.value)}
                            options={[
                              { value: "", label: "—" },
                              ...(products.data ?? [])
                                .filter((row) => row.active)
                                .map((row) => ({
                                  value: row.key,
                                  label: row.name,
                                })),
                            ]}
                            value={productKey}
                          />
                          <SelectField
                            label={t("admin.campaigns.form.commercial.duration")}
                            name="commercialDuration"
                            onChange={(e) => setDurationDays(e.target.value)}
                            options={(product?.rates ?? []).map((rate) => ({
                              value: String(rate.durationDays),
                              label: t(
                                "admin.campaigns.form.commercial.days",
                                { count: rate.durationDays },
                              ),
                            }))}
                            value={durationDays}
                          />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field
                            label={t("admin.campaigns.form.commercial.voucher")}
                            name="commercialVoucher"
                            onChange={(e) => setVoucherCode(e.target.value)}
                            placeholder="ADVO2026"
                            value={voucherCode}
                          />
                          <div className="flex items-end gap-4 pb-1">
                            <Switch
                              aria-label={t(
                                "admin.campaigns.form.commercial.premium",
                              )}
                              isSelected={premium}
                              onChange={setPremium}
                              size="sm"
                            >
                              <Switch.Content>
                                <Switch.Control>
                                  <Switch.Thumb />
                                </Switch.Control>
                                <span className="text-sm text-advo-text">
                                  {t(
                                    "admin.campaigns.form.commercial.premium",
                                  )}
                                </span>
                              </Switch.Content>
                            </Switch>
                            <Button
                              isDisabled={quotePending || !productKey}
                              size="sm"
                              type="button"
                              variant="ghost"
                              onPress={() => void calculateQuote()}
                            >
                              {t("admin.campaigns.form.commercial.calculate")}
                            </Button>
                          </div>
                        </div>

                        {quoteError ? (
                          <Notice tone="danger">{quoteError}</Notice>
                        ) : null}

                        {quote ? (
                          <div className="space-y-1 rounded-xl bg-[#F5F7FA] p-3 text-sm">
                            <div className="flex justify-between">
                              <span className="text-advo-muted">
                                {t(
                                  "admin.campaigns.form.commercial.subtotal",
                                )}
                              </span>
                              <span className="font-bold">
                                {formatTzs(quote.subtotalTzs)}
                              </span>
                            </div>
                            {quote.discounts.map((discount) => (
                              <div
                                className="flex justify-between text-[#2f7d4f]"
                                key={`${discount.source}-${discount.id ?? "partner"}`}
                              >
                                <span>{discount.name}</span>
                                <span>−{formatTzs(discount.amountTzs)}</span>
                              </div>
                            ))}
                            <div className="flex justify-between border-t border-[#DFE5EC] pt-1 font-black">
                              <span>
                                {t("admin.campaigns.form.commercial.cashDue")}
                              </span>
                              <span>{formatTzs(quote.cashDueTzs)}</span>
                            </div>
                            {quote.creditAppliedTzs !== "0" ? (
                              <p className="text-[11px] text-advo-muted">
                                {t(
                                  "admin.campaigns.form.commercial.credit",
                                  {
                                    amount: formatTzs(quote.creditAppliedTzs),
                                  },
                                )}
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {campaign?.agreedAt ? (
                      <div className="mt-3 border-t border-[var(--advo-border)] pt-3">
                        <Switch
                          aria-label={t(
                            "admin.campaigns.form.commercial.reAgree",
                          )}
                          isSelected={reAgree}
                          onChange={setReAgree}
                          size="sm"
                        >
                          <Switch.Content>
                            <Switch.Control>
                              <Switch.Thumb />
                            </Switch.Control>
                            <span className="text-sm text-advo-text">
                              {t("admin.campaigns.form.commercial.reAgree")}
                            </span>
                          </Switch.Content>
                        </Switch>
                        <p className="mt-1 text-[11px] text-advo-muted">
                          {t("admin.campaigns.form.commercial.reAgreeHint")}
                        </p>
                      </div>
                    ) : null}

                    {commercialError ? (
                      <div className="mt-3">
                        <Notice tone="danger">{commercialError}</Notice>
                      </div>
                    ) : null}
                  </FormSection>

                  <FormSection
                    icon={<Megaphone />}
                    title={t("admin.campaigns.form.section.schedule")}
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        defaultValue={toLocalInput(campaign?.startsAt)}
                        label={t("admin.campaigns.form.startsAt")}
                        name="startsAt"
                        type="datetime-local"
                      />
                      <Field
                        defaultValue={toLocalInput(campaign?.endsAt)}
                        label={t("admin.campaigns.form.endsAt")}
                        name="endsAt"
                        type="datetime-local"
                      />
                    </div>
                  </FormSection>

                  {save.error ? (
                    <Notice tone="danger">{save.error}</Notice>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--advo-border)] pt-4">
                    <Button onPress={close} type="button" variant="ghost">
                      {t("admin.plans.form.cancel")}
                    </Button>
                    <Button
                      isDisabled={save.pending || placements.length === 0}
                      type="submit"
                      variant="primary"
                    >
                      {campaign ? (
                        <Pencil className="size-4" />
                      ) : (
                        <Plus className="size-4" />
                      )}
                      {save.pending
                        ? "…"
                        : campaign
                          ? t("admin.campaigns.form.submitEdit")
                          : t("admin.campaigns.form.submitCreate")}
                    </Button>
                  </div>
                </form>
              )}
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("admin.plans.form.cancel")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

/** A titled group of fields inside the campaign modal. */
function FormSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <fieldset className="rounded-2xl border border-[var(--advo-border)] p-4">
      <legend className="flex items-center gap-1.5 px-1.5 text-[10px] font-bold tracking-wider text-advo-muted uppercase">
        <span className="[&_svg]:size-3.5">{icon}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

/** Splits a comma/space separated id list, dropping blanks and duplicates. */
function splitIds(value: string | undefined): string[] {
  if (!value) return [];
  return [
    ...new Set(
      value
        .split(/[\s,]+/)
        .map((part) => part.trim())
        .filter(Boolean),
    ),
  ];
}

/** `datetime-local` wants `YYYY-MM-DDTHH:mm` as the business wall clock, not an ISO Z string. */
function toLocalInput(iso: string | null | undefined): string | undefined {
  return zonedInputValue(iso) || undefined;
}
