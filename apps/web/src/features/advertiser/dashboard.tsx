"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Modal, useOverlayState } from "@heroui/react";
import { AdvoKpi, Notice, SoftIcon, StatusChip } from "@advo/ui";
import { formatDateTime, formatTzs } from "@advo/api-client";
import {
  AD_THEMES,
  type AdPaymentAttemptView,
  type AdTheme,
  type AdvertiserBookingQuote,
  type AdvertiserCampaignView,
  type AdvertiserDashboard,
  type AdvertiserHotspotView,
  type AdvertiserProductView,
  type AdvertiserProfile,
  type AdvertiserRenewalQuote,
} from "@advo/contracts";
import {
  BadgeCheck,
  CheckCircle2,
  Eye,
  Megaphone,
  MousePointerClick,
  Pencil,
  Plus,
  RefreshCw,
  Wallet,
} from "lucide-react";
import {
  Field,
  PageHero,
  ResourceView,
  SelectField,
} from "@/features/common/components";
import { CreativeUploader } from "@/features/common/creative-uploader";
import { api, errorMessage } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

const WINDOWS = [7, 30, 90] as const;

const STATUS_TONE: Record<
  AdvertiserCampaignView["status"],
  "success" | "warning" | "default" | "danger"
> = {
  ACTIVE: "success",
  DRAFT: "warning",
  PAUSED: "default",
  ENDED: "danger",
};

const PAYMENT_TONE: Record<
  AdvertiserCampaignView["paymentState"],
  "success" | "warning" | "default" | "danger" | "accent"
> = {
  PAID: "success",
  UNPAID: "warning",
  REFUNDED: "danger",
  CREDIT_ONLY: "accent",
  NOT_BILLABLE: "default",
};

const STATUS_KEY = {
  ACTIVE: "admin.campaigns.status.active",
  DRAFT: "admin.campaigns.status.draft",
  PAUSED: "admin.campaigns.status.paused",
  ENDED: "admin.campaigns.status.ended",
} as const;

const PAYMENT_KEY = {
  PAID: "advertiser.paymentState.PAID",
  UNPAID: "advertiser.paymentState.UNPAID",
  REFUNDED: "advertiser.paymentState.REFUNDED",
  CREDIT_ONLY: "advertiser.paymentState.CREDIT_ONLY",
  NOT_BILLABLE: "advertiser.paymentState.NOT_BILLABLE",
} as const;

const REVIEW_TONE = {
  NOT_SUBMITTED: "default",
  PENDING_REVIEW: "warning",
  APPROVED: "success",
  REJECTED: "danger",
} as const;

const REVIEW_KEY = {
  NOT_SUBMITTED: "advertiser.review.NOT_SUBMITTED",
  PENDING_REVIEW: "advertiser.review.PENDING_REVIEW",
  APPROVED: "advertiser.review.APPROVED",
  REJECTED: "advertiser.review.REJECTED",
} as const;

function percent(value: number): string {
  if (value <= 0) return "0%";
  return `${(value * 100).toFixed(value >= 0.1 ? 1 : 2)}%`;
}

/**
 * The advertising business's own view of what it bought.
 *
 * Only its campaigns are returned by the API; the screen never asks for a list
 * and filters client-side. Renewal re-quotes on the server, so the price shown
 * is the price the new draft is created at.
 */
export function AdvertiserDashboardScreen() {
  const { t } = useI18n();
  const [days, setDays] = useState<number>(30);
  const dashboard = useResource<AdvertiserDashboard>(
    `/advertiser/dashboard?days=${days}`,
  );
  const [renewTarget, setRenewTarget] = useState<AdvertiserCampaignView | null>(
    null,
  );
  const [payTarget, setPayTarget] = useState<AdvertiserCampaignView | null>(
    null,
  );
  const [editTarget, setEditTarget] = useState<AdvertiserCampaignView | null>(
    null,
  );
  const [bookingOpen, setBookingOpen] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const data = dashboard.data;
  const impressionsSpark = useMemo(
    () =>
      data?.campaigns.map((campaign) => campaign.performance.impressions) ?? [],
    [data],
  );

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 pb-4">
      <PageHero
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onPress={() => setBookingOpen(true)}
              size="sm"
              type="button"
              variant="primary"
            >
              <Plus className="size-4" />
              {t("advertiser.booking.new")}
            </Button>
            <label className="flex items-center gap-2 text-xs font-bold text-advo-muted">
              {t("advertiser.dashboard.window")}
              <select
                aria-label={t("advertiser.dashboard.window")}
                className="rounded-xl border border-advo-border bg-white px-3 py-2 text-sm font-semibold text-advo-text"
                onChange={(e) => setDays(Number(e.target.value))}
                value={days}
              >
                {WINDOWS.map((option) => (
                  <option key={option} value={option}>
                    {t("advertiser.dashboard.days", { count: option })}
                  </option>
                ))}
              </select>
            </label>
          </div>
        }
        description={t("advertiser.dashboard.description")}
        eyebrow={t("advertiser.dashboard.eyebrow")}
        icon={<Megaphone />}
        iconTone="violet"
        title={t("advertiser.dashboard.title")}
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

      <ResourceView resource={dashboard}>
        {(report) => (
          <>
            <Card className="flex flex-wrap items-center justify-between gap-3 p-4 shadow-advo-card ring-1 ring-advo-border/70">
              <div>
                <p className="text-sm font-black text-advo-text">
                  {report.advertiser.name}
                </p>
                <p className="mt-0.5 text-xs text-advo-muted">
                  {[
                    report.advertiser.contactName,
                    report.advertiser.phone,
                    report.advertiser.email,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              {report.advertiser.verifiedAt ? (
                <StatusChip tone="success">
                  <span className="inline-flex items-center gap-1">
                    <BadgeCheck className="size-3" />
                    {t("advertiser.dashboard.verified")}
                  </span>
                </StatusChip>
              ) : (
                <StatusChip tone="warning">
                  {t("advertiser.dashboard.unverified")}
                </StatusChip>
              )}
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdvoKpi
                hint={t("advertiser.dashboard.activeHint")}
                icon={<RefreshCw />}
                iconTone="success"
                label={t("advertiser.dashboard.active")}
                value={report.totals.active}
              />
              <AdvoKpi
                hint={t("advertiser.dashboard.spendHint")}
                icon={<Wallet />}
                iconTone="gold"
                label={t("advertiser.dashboard.spend")}
                value={formatTzs(report.totals.spendTzs)}
              />
              <AdvoKpi
                hint={t("advertiser.dashboard.impressionsHint", {
                  days: report.days,
                })}
                icon={<Eye />}
                iconTone="violet"
                label={t("advertiser.dashboard.impressions")}
                spark={impressionsSpark}
                sparkColor="var(--advo-violet)"
                value={report.totals.impressions.toLocaleString()}
              />
              <AdvoKpi
                hint={t("advertiser.dashboard.clicksHint", {
                  ctr: percent(report.totals.ctr),
                })}
                icon={<MousePointerClick />}
                iconTone="accent"
                label={t("advertiser.dashboard.clicks")}
                value={report.totals.clicks.toLocaleString()}
              />
            </div>

            <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-advo-text">
                    {t("advertiser.dashboard.campaignsTitle")}
                  </h2>
                  <p className="mt-0.5 text-xs text-advo-muted">
                    {t("advertiser.dashboard.campaignsHint")}
                  </p>
                </div>
                {report.totals.pendingReview > 0 ? (
                  <StatusChip tone="warning">
                    {t("advertiser.dashboard.pendingReviewChip", {
                      count: report.totals.pendingReview,
                    })}
                  </StatusChip>
                ) : null}
              </div>

              {report.campaigns.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                  <SoftIcon size="lg" tone="violet">
                    <Megaphone />
                  </SoftIcon>
                  <p className="text-sm font-bold text-advo-text">
                    {t("advertiser.dashboard.noCampaigns")}
                  </p>
                  <p className="max-w-md text-xs text-advo-muted">
                    {t("advertiser.dashboard.noCampaignsHint")}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {report.campaigns.map((campaign) => (
                    <AdvertiserCampaignCard
                      campaign={campaign}
                      key={campaign.id}
                      onEdit={setEditTarget}
                      onPay={setPayTarget}
                      onRenew={setRenewTarget}
                      onSubmitted={async (message) => {
                        setFlash(message);
                        await dashboard.reload();
                      }}
                    />
                  ))}
                </div>
              )}
            </Card>

            <CreativeEditModal
              campaign={editTarget}
              onClose={() => setEditTarget(null)}
              onSaved={async (message) => {
                setEditTarget(null);
                setFlash(message);
                await dashboard.reload();
              }}
            />

            <RenewalModal
              campaign={renewTarget}
              onClose={() => setRenewTarget(null)}
              onChanged={async (message) => {
                setFlash(message);
                await dashboard.reload();
              }}
            />

            <PaymentModal
              campaign={payTarget}
              onClose={() => setPayTarget(null)}
              onPaid={async (message) => {
                setFlash(message);
                await dashboard.reload();
              }}
              profile={report.advertiser}
            />

            <BookingModal
              advertiser={report.advertiser}
              onChanged={async (message) => {
                setFlash(message);
                await dashboard.reload();
              }}
              onClose={() => setBookingOpen(false)}
              open={bookingOpen}
            />
          </>
        )}
      </ResourceView>
    </div>
  );
}

function AdvertiserCampaignCard({
  campaign,
  onEdit,
  onRenew,
  onPay,
  onSubmitted,
}: {
  campaign: AdvertiserCampaignView;
  onEdit: (campaign: AdvertiserCampaignView) => void;
  onRenew: (campaign: AdvertiserCampaignView) => void;
  onPay: (campaign: AdvertiserCampaignView) => void;
  onSubmitted: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await api.post(`/advertiser/campaigns/${campaign.id}/submit`);
      await onSubmitted(
        t("advertiser.dashboard.submitted", { name: campaign.name }),
      );
    } catch (err) {
      setSubmitError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-advo-border bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-black text-advo-text">
            {campaign.name}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-advo-muted">
            {campaign.creative.business} · {campaign.creative.title}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <StatusChip tone={STATUS_TONE[campaign.status]}>
            {t(STATUS_KEY[campaign.status])}
          </StatusChip>
          <StatusChip tone={PAYMENT_TONE[campaign.paymentState]}>
            {t(PAYMENT_KEY[campaign.paymentState])}
          </StatusChip>
          {campaign.reviewState !== "NOT_SUBMITTED" ? (
            <StatusChip tone={REVIEW_TONE[campaign.reviewState]}>
              {t(REVIEW_KEY[campaign.reviewState])}
            </StatusChip>
          ) : null}
        </div>
      </div>

      <p className="text-[11px] text-advo-muted">
        {campaign.startsAt || campaign.endsAt
          ? `${campaign.startsAt ? formatDateTime(campaign.startsAt) : "—"} → ${campaign.endsAt ? formatDateTime(campaign.endsAt) : "—"}`
          : t("admin.campaigns.schedule.always")}
      </p>

      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        {campaign.cashDueTzs !== null ? (
          <span className="rounded-full bg-[#EAF6EF] px-2.5 py-1 font-bold text-[#2f7d4f]">
            {formatTzs(campaign.cashDueTzs)}
          </span>
        ) : null}
        {campaign.durationDays ? (
          <span className="rounded-full border border-advo-border px-2.5 py-1 font-semibold text-advo-muted">
            {t("advertiser.dashboard.durationDays", {
              count: campaign.durationDays,
            })}
          </span>
        ) : null}
        <span className="rounded-full bg-advo-violet-soft px-2.5 py-1 font-bold text-advo-violet">
          {t("advertiser.dashboard.impressionsShort", {
            count: campaign.performance.impressions,
          })}
        </span>
        <span className="rounded-full bg-advo-surface-soft px-2.5 py-1 font-semibold text-advo-text">
          {t("advertiser.dashboard.clicksShort", {
            count: campaign.performance.clicks,
          })}
        </span>
        <span className="rounded-full bg-advo-surface-soft px-2.5 py-1 font-semibold text-advo-muted">
          CTR {percent(campaign.performance.ctr)}
        </span>
      </div>

      {campaign.reviewState === "REJECTED" && campaign.reviewNote ? (
        <Notice tone="danger">
          {t("advertiser.dashboard.rejectedNote", {
            note: campaign.reviewNote,
          })}
        </Notice>
      ) : null}

      {campaign.reviewState === "PENDING_REVIEW" ? (
        <p className="text-[11px] font-semibold text-[#b45309]">
          {t("advertiser.dashboard.reviewPending")}
        </p>
      ) : null}
      {campaign.reviewState === "APPROVED" &&
      campaign.paymentState === "PAID" ? (
        <p className="text-[11px] font-semibold text-[#2f7d4f]">
          {t("advertiser.dashboard.approvedPaid")}
        </p>
      ) : null}
      {submitError ? <Notice tone="danger">{submitError}</Notice> : null}

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        {campaign.status === "DRAFT" &&
        (campaign.reviewState === "NOT_SUBMITTED" ||
          campaign.reviewState === "REJECTED") ? (
          <Button
            isDisabled={submitting}
            onPress={() => onEdit(campaign)}
            size="sm"
            type="button"
            variant="secondary"
          >
            <Pencil className="size-3.5" />
            {t("advertiser.dashboard.editCreative")}
          </Button>
        ) : null}
        {campaign.status === "DRAFT" &&
        (campaign.reviewState === "NOT_SUBMITTED" ||
          campaign.reviewState === "REJECTED") ? (
          <Button
            isDisabled={submitting}
            onPress={() => void submit()}
            size="sm"
            type="button"
            variant="primary"
          >
            {submitting
              ? t("advertiser.dashboard.submittingReview")
              : t("advertiser.dashboard.submitReview")}
          </Button>
        ) : null}
        {campaign.reviewState === "APPROVED" &&
        campaign.paymentState === "UNPAID" ? (
          <Button
            onPress={() => onPay(campaign)}
            size="sm"
            type="button"
            variant="primary"
          >
            <Wallet className="size-3.5" />
            {t("advertiser.dashboard.payNow")}
          </Button>
        ) : null}
        {campaign.renewalEligible ? (
          <Button
            onPress={() => onRenew(campaign)}
            size="sm"
            type="button"
            variant="outline"
          >
            <RefreshCw className="size-3.5" />
            {t("advertiser.dashboard.renew")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Corrects a draft's creative in place, so a rejected booking can answer the
 * review note and resubmit without starting a second campaign.
 */
function CreativeEditModal({
  campaign,
  onClose,
  onSaved,
}: {
  campaign: AdvertiserCampaignView | null;
  onClose: () => void;
  onSaved: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: campaign !== null,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [business, setBusiness] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cta, setCta] = useState("");
  const [theme, setTheme] = useState<AdTheme>("cafe");
  const [phone, setPhone] = useState("");
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!campaign) return;
    const creative = campaign.creative;
    setBusiness(creative.business);
    setTitle(creative.title);
    setDescription(creative.description || "");
    setCta(creative.cta || "");
    setTheme(creative.theme || "cafe");
    setPhone(creative.phone ?? "");
    setUrl(creative.url ?? "");
    setImageUrl(creative.imageUrl ?? "");
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign?.id]);

  async function save() {
    if (!campaign) return;
    if (business.trim().length < 1 || title.trim().length < 1) {
      setError(t("advertiser.booking.errorFields"));
      return;
    }
    setPending(true);
    setError(null);
    try {
      const creative = {
        business: business.trim(),
        title: title.trim(),
        description: description.trim(),
        cta: cta.trim() || "Learn more",
        theme,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(url.trim() ? { url: url.trim() } : {}),
        ...(imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
      };
      await api.put(`/advertiser/campaigns/${campaign.id}/creative`, {
        creative,
      });
      await onSaved(
        t("advertiser.dashboard.creativeSaved", { name: campaign.name }),
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("advertiser.dashboard.editCreativeTitle")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("advertiser.dashboard.editCreativeHint")}
              </p>
            </Modal.Header>
            <Modal.Body>
              {campaign?.reviewState === "REJECTED" && campaign.reviewNote ? (
                <div className="mb-3">
                  <Notice tone="danger">
                    {t("advertiser.dashboard.rejectedNote", {
                      note: campaign.reviewNote,
                    })}
                  </Notice>
                </div>
              ) : null}
              {error ? <Notice tone="danger">{error}</Notice> : null}

              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label={t("advertiser.booking.business")}
                    name="editBusiness"
                    onChange={(e) => setBusiness(e.target.value)}
                    value={business}
                  />
                  <Field
                    label={t("advertiser.booking.headline")}
                    name="editHeadline"
                    onChange={(e) => setTitle(e.target.value)}
                    value={title}
                  />
                </div>

                <label className="block">
                  <span className="text-xs font-bold text-advo-text">
                    {t("advertiser.booking.copy")}
                  </span>
                  <textarea
                    className="mt-1.5 min-h-20 w-full rounded-xl border border-advo-border bg-white px-3 py-2 text-sm"
                    maxLength={240}
                    onChange={(e) => setDescription(e.target.value)}
                    value={description}
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectField
                    label={t("advertiser.booking.theme")}
                    name="editTheme"
                    onChange={(e) => setTheme(e.target.value as AdTheme)}
                    options={AD_THEMES.map((option) => ({
                      value: option,
                      label: t(THEME_KEY[option]),
                    }))}
                    value={theme}
                  />
                  <Field
                    label={t("advertiser.booking.cta")}
                    name="editCta"
                    onChange={(e) => setCta(e.target.value)}
                    placeholder="Learn more"
                    value={cta}
                  />
                  <Field
                    label={t("advertiser.booking.phone")}
                    name="editPhone"
                    onChange={(e) => setPhone(e.target.value)}
                    value={phone}
                  />
                  <Field
                    label={t("advertiser.booking.url")}
                    name="editUrl"
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://"
                    value={url}
                  />
                </div>

                <CreativeUploader
                  allowUrl={false}
                  copyKey="admin.campaigns.form.image"
                  endpoint="/advertiser/media/creative"
                  imageFit="cover"
                  label={t("advertiser.booking.image")}
                  onChangeUrl={setImageUrl}
                  onClear={() => setImageUrl("")}
                  onUploaded={(asset) => setImageUrl(asset.url)}
                  thumbClassName="h-16 w-28"
                  value={imageUrl}
                />

                <div className="flex items-center justify-end gap-2">
                  <Button isDisabled={pending} onPress={onClose} type="button" variant="ghost">
                    {t("advertiser.dashboard.close")}
                  </Button>
                  <Button
                    isDisabled={pending}
                    onPress={() => void save()}
                    type="button"
                    variant="primary"
                  >
                    {pending
                      ? t("advertiser.dashboard.savingCreative")
                      : t("advertiser.dashboard.saveCreative")}
                  </Button>
                </div>
              </div>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("advertiser.dashboard.close")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function RenewalModal({
  campaign,
  onClose,
  onChanged,
}: {
  campaign: AdvertiserCampaignView | null;
  onClose: () => void;
  onChanged: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: campaign !== null,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const quote = useResource<AdvertiserRenewalQuote>(
    campaign ? `/advertiser/campaigns/${campaign.id}/renewal` : null,
  );
  const [created, setCreated] = useState<AdvertiserCampaignView | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCreated(null);
    setError(null);
  }, [campaign?.id]);

  async function create() {
    if (!campaign) return;
    setPending(true);
    setError(null);
    try {
      const row = await api.post<AdvertiserCampaignView>(
        `/advertiser/campaigns/${campaign.id}/renew`,
      );
      setCreated(row);
      await onChanged(t("advertiser.dashboard.renewed", { name: row.name }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function submitCreated() {
    if (!created) return;
    setPending(true);
    setError(null);
    try {
      await api.post(`/advertiser/campaigns/${created.id}/submit`);
      await onChanged(
        t("advertiser.dashboard.submitted", { name: created.name }),
      );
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
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("advertiser.dashboard.renewTitle", {
                  name: campaign?.name ?? "",
                })}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {created
                  ? t("advertiser.dashboard.renewReviewHint")
                  : t("advertiser.dashboard.renewHint")}
              </p>
            </Modal.Header>
            <Modal.Body>
              {error ? <Notice tone="danger">{error}</Notice> : null}

              {created ? (
                <div className="space-y-4">
                  <Notice tone="success">
                    {t("advertiser.dashboard.renewed", {
                      name: created.name,
                    })}
                  </Notice>
                  <p className="text-xs text-advo-muted">
                    {t("advertiser.dashboard.renewReviewBody")}
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <Button type="button" variant="ghost" onPress={onClose}>
                      {t("advertiser.dashboard.close")}
                    </Button>
                    <Button
                      isDisabled={pending}
                      onPress={() => void submitCreated()}
                      type="button"
                      variant="primary"
                    >
                      {pending
                        ? t("advertiser.dashboard.submittingReview")
                        : t("advertiser.dashboard.submitReview")}
                    </Button>
                  </div>
                </div>
              ) : (
                <ResourceView resource={quote}>
                  {(terms) => (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-advo-border bg-[#F8FAFC] p-4">
                        <p className="text-xs font-bold tracking-wide text-advo-muted uppercase">
                          {t("advertiser.dashboard.renewTerm")}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-advo-text">
                          {formatDateTime(terms.startsAt)} →{" "}
                          {formatDateTime(terms.endsAt)}
                        </p>
                        <p className="mt-1 text-xs text-advo-muted">
                          {t("advertiser.dashboard.durationDays", {
                            count: terms.durationDays,
                          })}
                        </p>
                      </div>

                      <dl className="space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-advo-muted">
                            {t("advertiser.dashboard.basePrice")}
                          </dt>
                          <dd className="font-semibold text-advo-text">
                            {formatTzs(terms.basePriceTzs)}
                          </dd>
                        </div>
                        {terms.premiumSurchargeTzs !== "0" ? (
                          <div className="flex justify-between">
                            <dt className="text-advo-muted">
                              {t("advertiser.dashboard.premium")}
                            </dt>
                            <dd className="font-semibold text-advo-text">
                              {formatTzs(terms.premiumSurchargeTzs)}
                            </dd>
                          </div>
                        ) : null}
                        {terms.discounts.map((discount, index) => (
                          <div
                            className="flex justify-between"
                            key={`${discount.id ?? "partner"}-${index}`}
                          >
                            <dt className="text-advo-muted">{discount.name}</dt>
                            <dd className="font-semibold text-[#2f7d4f]">
                              −{formatTzs(discount.amountTzs)}
                            </dd>
                          </div>
                        ))}
                        <div className="flex justify-between border-t border-advo-border pt-2 text-sm">
                          <dt className="font-bold text-advo-text">
                            {t("advertiser.dashboard.total")}
                          </dt>
                          <dd className="font-black text-advo-text">
                            {formatTzs(terms.cashDueTzs)}
                          </dd>
                        </div>
                        {terms.creditAppliedTzs !== "0" ? (
                          <p className="text-right text-[11px] text-advo-muted">
                            {t("advertiser.dashboard.creditApplied", {
                              amount: formatTzs(terms.creditAppliedTzs),
                            })}
                          </p>
                        ) : null}
                      </dl>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Button type="button" variant="ghost" onPress={onClose}>
                          {t("advertiser.dashboard.cancel")}
                        </Button>
                        <Button
                          isDisabled={pending}
                          onPress={() => void create()}
                          type="button"
                          variant="primary"
                        >
                          {pending
                            ? t("advertiser.dashboard.renewing")
                            : t("advertiser.dashboard.confirmRenew")}
                        </Button>
                      </div>
                    </div>
                  )}
                </ResourceView>
              )}
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("advertiser.dashboard.close")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function PaymentModal({
  campaign,
  profile,
  onClose,
  onPaid,
}: {
  campaign: AdvertiserCampaignView | null;
  profile: AdvertiserProfile;
  onClose: () => void;
  onPaid: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: campaign !== null,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("advertiser.dashboard.payTitle", {
                  name: campaign?.name ?? "",
                })}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("advertiser.dashboard.payHint")}
              </p>
            </Modal.Header>
            <Modal.Body>
              {campaign ? (
                <CampaignPaymentBody
                  campaign={campaign}
                  profile={profile}
                  onPaid={async () => {
                    await onPaid(
                      t("advertiser.dashboard.paid", { name: campaign.name }),
                    );
                    onClose();
                  }}
                />
              ) : null}
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("advertiser.dashboard.close")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function CampaignPaymentBody({
  campaign,
  profile,
  onPaid,
}: {
  campaign: AdvertiserCampaignView;
  profile: AdvertiserProfile;
  onPaid: () => Promise<void> | void;
}) {
  const { t } = useI18n();
  const attempts = useResource<AdPaymentAttemptView[]>(
    `/advertiser/campaigns/${campaign.id}/payment-attempts`,
  );
  const [phoneNumber, setPhoneNumber] = useState(profile.phone ?? "+255");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(profile.email ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);

  const latest = attempts.data?.[0] ?? null;
  const cashDue = campaign.cashDueTzs;
  const nothingDue = cashDue === null || cashDue === "0";

  async function sendMobile(form: HTMLFormElement) {
    if (!/^\+?[0-9]{9,15}$/.test(phoneNumber.trim())) {
      setError(t("advertiser.dashboard.errorPhone"));
      return;
    }
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError(t("advertiser.dashboard.errorName"));
      return;
    }
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      await api.post(`/advertiser/campaigns/${campaign.id}/payments/mobile`, {
        phoneNumber: phoneNumber.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      });
      setNotice(t("advertiser.dashboard.requestSent"));
      form.reset();
      await attempts.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function check() {
    if (!latest) return;
    setPending(true);
    setError(null);
    try {
      const updated = await api.post<AdPaymentAttemptView>(
        `/advertiser/payment-attempts/${latest.id}/check`,
      );
      await attempts.reload();
      if (updated.state === "COMPLETED") {
        setPaid(true);
        await onPaid();
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (paid) {
    return (
      <Notice tone="success">
        <span className="inline-flex items-center gap-2">
          <CheckCircle2 className="size-4" />
          {t("advertiser.dashboard.paymentConfirmed")}
        </span>
      </Notice>
    );
  }

  if (nothingDue) {
    return (
      <Notice tone="success">{t("advertiser.dashboard.nothingDue")}</Notice>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#F5F7FA] p-3">
        <p className="text-xs text-advo-muted">
          {t("advertiser.dashboard.amountDue")}
        </p>
        <p className="text-2xl font-black text-advo-text">
          {formatTzs(cashDue)}
        </p>
        <p className="mt-0.5 text-xs text-advo-muted">{campaign.name}</p>
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void sendMobile(e.currentTarget);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label={t("advertiser.dashboard.phone")}
            name="renewalPhone"
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+255 712 345 678"
            value={phoneNumber}
          />
          <Field
            label={t("advertiser.dashboard.email")}
            name="renewalEmail"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />
          <Field
            label={t("advertiser.dashboard.firstName")}
            name="renewalFirstName"
            onChange={(e) => setFirstName(e.target.value)}
            value={firstName}
          />
          <Field
            label={t("advertiser.dashboard.lastName")}
            name="renewalLastName"
            onChange={(e) => setLastName(e.target.value)}
            value={lastName}
          />
        </div>
        <Button isDisabled={pending} type="submit" variant="primary">
          {t("advertiser.dashboard.sendRequest")}
        </Button>
      </form>

      {notice ? <Notice tone="success">{notice}</Notice> : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}

      {latest ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-advo-border px-3 py-2 text-xs">
          <span className="text-advo-muted">
            {t("advertiser.dashboard.latestAttempt", {
              state: latest.state,
              amount: formatTzs(latest.amountTzs),
            })}
          </span>
          {["CREATED", "DISPATCHING", "PENDING", "UNKNOWN"].includes(
            latest.state,
          ) ? (
            <Button
              isDisabled={pending}
              onPress={() => void check()}
              size="sm"
              type="button"
              variant="outline"
            >
              {t("advertiser.dashboard.checkStatus")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

const THEME_KEY = {
  cafe: "admin.campaigns.theme.cafe",
  tech: "admin.campaigns.theme.tech",
  style: "admin.campaigns.theme.style",
} as const satisfies Record<AdTheme, string>;

/**
 * A new self-service booking.
 *
 * The price comes from the server on every product/duration change; the
 * placement and Explore category are derived from the product channel, never
 * chosen in the browser. Creating the booking saves a draft, which the
 * advertiser then submits for review.
 */
function BookingModal({
  open,
  advertiser,
  onClose,
  onChanged,
}: {
  open: boolean;
  advertiser: AdvertiserProfile;
  onClose: () => void;
  onChanged: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const products = useResource<AdvertiserProductView[]>(
    open ? "/advertiser/products" : null,
  );
  const hotspots = useResource<AdvertiserHotspotView[]>(
    open ? "/advertiser/hotspots" : null,
  );

  const [productKey, setProductKey] = useState("");
  const [durationDays, setDurationDays] = useState<number | null>(null);
  const [premium, setPremium] = useState(false);
  const [name, setName] = useState("");
  const [business, setBusiness] = useState(advertiser.name);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cta, setCta] = useState("");
  const [theme, setTheme] = useState<AdTheme>("cafe");
  const [phone, setPhone] = useState(advertiser.phone ?? "");
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [hotspotIds, setHotspotIds] = useState<string[]>([]);
  const [quote, setQuote] = useState<AdvertiserBookingQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [created, setCreated] = useState<AdvertiserCampaignView | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const available = products.data ?? [];
  const selectedProduct = available.find((row) => row.key === productKey);

  useEffect(() => {
    setCreated(null);
    setError(null);
    setQuote(null);
    setHotspotIds([]);
    setName("");
    setTitle("");
    setDescription("");
    setCta("");
    setTheme("cafe");
    setUrl("");
    setImageUrl("");
  }, [open]);

  useEffect(() => {
    if (!open || productKey || available.length === 0) return;
    setProductKey(available[0]!.key);
    setDurationDays(available[0]!.rates[0]?.durationDays ?? null);
  }, [open, productKey, available]);

  useEffect(() => {
    if (!selectedProduct) return;
    if (
      !selectedProduct.rates.some(
        (rate) => rate.durationDays === durationDays,
      )
    ) {
      setDurationDays(selectedProduct.rates[0]?.durationDays ?? null);
    }
  }, [selectedProduct, durationDays]);

  useEffect(() => {
    if (!open || !productKey || !durationDays) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setQuoteError(null);
    void api
      .post<AdvertiserBookingQuote>("/advertiser/quote", {
        productKey,
        durationDays,
        premium,
        voucherCode: null,
      })
      .then((result) => {
        if (!cancelled) setQuote(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setQuote(null);
          setQuoteError(errorMessage(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, productKey, durationDays, premium]);

  async function create() {
    if (
      name.trim().length < 2 ||
      business.trim().length < 1 ||
      title.trim().length < 1
    ) {
      setError(t("advertiser.booking.errorFields"));
      return;
    }
    setPending(true);
    setError(null);
    try {
      const creative = {
        business: business.trim(),
        title: title.trim(),
        description: description.trim(),
        cta: cta.trim() || "Learn more",
        theme,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(url.trim() ? { url: url.trim() } : {}),
        ...(imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
      };
      const row = await api.post<AdvertiserCampaignView>(
        "/advertiser/campaigns",
        {
          name: name.trim(),
          productKey,
          durationDays,
          premium,
          creative,
          hotspotIds,
          voucherCode: null,
        },
      );
      setCreated(row);
      await onChanged(t("advertiser.booking.created", { name: row.name }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function submitCreated() {
    if (!created) return;
    setPending(true);
    setError(null);
    try {
      await api.post(`/advertiser/campaigns/${created.id}/submit`);
      await onChanged(
        t("advertiser.dashboard.submitted", { name: created.name }),
      );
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
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {t("advertiser.booking.title")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {created
                  ? t("advertiser.dashboard.renewReviewHint")
                  : t("advertiser.booking.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              {error ? <Notice tone="danger">{error}</Notice> : null}

              {created ? (
                <div className="space-y-4">
                  <Notice tone="success">
                    {t("advertiser.booking.created", {
                      name: created.name,
                    })}
                  </Notice>
                  <p className="text-xs text-advo-muted">
                    {t("advertiser.dashboard.renewReviewBody")}
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <Button type="button" variant="ghost" onPress={onClose}>
                      {t("advertiser.dashboard.close")}
                    </Button>
                    <Button
                      isDisabled={pending}
                      onPress={() => void submitCreated()}
                      type="button"
                      variant="primary"
                    >
                      {pending
                        ? t("advertiser.dashboard.submittingReview")
                        : t("advertiser.dashboard.submitReview")}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SelectField
                      label={t("advertiser.booking.product")}
                      name="bookingProduct"
                      onChange={(e) => setProductKey(e.target.value)}
                      options={available.map((row) => ({
                        value: row.key,
                        label: row.name,
                      }))}
                      value={productKey}
                    />
                    <SelectField
                      label={t("advertiser.booking.duration")}
                      name="bookingDuration"
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      options={(selectedProduct?.rates ?? []).map((rate) => ({
                        value: String(rate.durationDays),
                        label: t("advertiser.booking.days", {
                          count: rate.durationDays,
                          price: formatTzs(rate.priceTzs),
                        }),
                      }))}
                      value={durationDays ? String(durationDays) : ""}
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-advo-text">
                    <input
                      checked={premium}
                      className="size-4 rounded border-advo-border"
                      onChange={(e) => setPremium(e.target.checked)}
                      type="checkbox"
                    />
                    {t("advertiser.booking.premium")}
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      label={t("advertiser.booking.name")}
                      name="bookingName"
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t("advertiser.booking.namePlaceholder")}
                      value={name}
                    />
                    <Field
                      label={t("advertiser.booking.business")}
                      name="bookingBusiness"
                      onChange={(e) => setBusiness(e.target.value)}
                      value={business}
                    />
                    <Field
                      label={t("advertiser.booking.headline")}
                      name="bookingHeadline"
                      onChange={(e) => setTitle(e.target.value)}
                      value={title}
                    />
                    <SelectField
                      label={t("advertiser.booking.theme")}
                      name="bookingTheme"
                      onChange={(e) => setTheme(e.target.value as AdTheme)}
                      options={AD_THEMES.map((option) => ({
                        value: option,
                        label: t(THEME_KEY[option]),
                      }))}
                      value={theme}
                    />
                  </div>

                  <label className="block">
                    <span className="text-xs font-bold text-advo-text">
                      {t("advertiser.booking.copy")}
                    </span>
                    <textarea
                      className="mt-1.5 min-h-20 w-full rounded-xl border border-advo-border bg-white px-3 py-2 text-sm"
                      maxLength={240}
                      onChange={(e) => setDescription(e.target.value)}
                      value={description}
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field
                      label={t("advertiser.booking.cta")}
                      name="bookingCta"
                      onChange={(e) => setCta(e.target.value)}
                      placeholder="Learn more"
                      value={cta}
                    />
                    <Field
                      label={t("advertiser.booking.phone")}
                      name="bookingPhone"
                      onChange={(e) => setPhone(e.target.value)}
                      value={phone}
                    />
                    <Field
                      label={t("advertiser.booking.url")}
                      name="bookingUrl"
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://"
                      value={url}
                    />
                  </div>

                  <CreativeUploader
                    allowUrl={false}
                    copyKey="admin.campaigns.form.image"
                    endpoint="/advertiser/media/creative"
                    imageFit="cover"
                    label={t("advertiser.booking.image")}
                    onChangeUrl={setImageUrl}
                    onClear={() => setImageUrl("")}
                    onUploaded={(asset) => setImageUrl(asset.url)}
                    thumbClassName="h-16 w-28"
                    value={imageUrl}
                  />

                  <div>
                    <p className="text-xs font-bold text-advo-text">
                      {t("advertiser.booking.hotspotsTitle")}
                    </p>
                    <p className="mt-0.5 text-[11px] text-advo-muted">
                      {t("advertiser.booking.hotspotsHint")}
                    </p>
                    {hotspotIds.length === 0 ? (
                      <p className="mt-2 rounded-xl bg-advo-surface-soft px-3 py-2 text-[11px] font-semibold text-advo-text">
                        {t("advertiser.booking.wholeNetwork")}
                      </p>
                    ) : null}
                    <ul className="mt-2 max-h-44 space-y-1 overflow-y-auto pr-1">
                      {(hotspots.data ?? []).map((hotspot) => {
                        const checked = hotspotIds.includes(hotspot.id);
                        return (
                          <li key={hotspot.id}>
                            <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1 text-xs hover:bg-advo-surface-soft">
                              <input
                                checked={checked}
                                className="mt-0.5 size-4 rounded border-advo-border"
                                onChange={(e) =>
                                  setHotspotIds((prev) =>
                                    e.target.checked
                                      ? [...prev, hotspot.id]
                                      : prev.filter(
                                          (id) => id !== hotspot.id,
                                        ),
                                  )
                                }
                                type="checkbox"
                              />
                              <span>
                                <span className="font-bold text-advo-text">
                                  {hotspot.name}
                                </span>
                                <span className="text-advo-muted">
                                  {" "}
                                  · {[hotspot.city, hotspot.region]
                                    .filter(Boolean)
                                    .join(", ")}
                                </span>
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4">
                    {quoteError ? (
                      <Notice tone="danger">{quoteError}</Notice>
                    ) : quote ? (
                      <dl className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-advo-muted">
                            {t("advertiser.booking.base")}
                          </dt>
                          <dd className="font-semibold text-advo-text">
                            {formatTzs(quote.basePriceTzs)}
                          </dd>
                        </div>
                        {quote.premiumSurchargeTzs !== "0" ? (
                          <div className="flex justify-between">
                            <dt className="text-advo-muted">
                              {t("advertiser.dashboard.premium")}
                            </dt>
                            <dd className="font-semibold text-advo-text">
                              {formatTzs(quote.premiumSurchargeTzs)}
                            </dd>
                          </div>
                        ) : null}
                        {quote.discounts.map((discount, index) => (
                          <div
                            className="flex justify-between"
                            key={`${discount.id ?? "partner"}-${index}`}
                          >
                            <dt className="text-advo-muted">
                              {discount.name}
                            </dt>
                            <dd className="font-semibold text-[#2f7d4f]">
                              −{formatTzs(discount.amountTzs)}
                            </dd>
                          </div>
                        ))}
                        <div className="flex justify-between border-t border-advo-border pt-2 text-sm">
                          <dt className="font-bold text-advo-text">
                            {t("advertiser.dashboard.total")}
                          </dt>
                          <dd className="font-black text-advo-text">
                            {formatTzs(quote.cashDueTzs)}
                          </dd>
                        </div>
                      </dl>
                    ) : (
                      <p className="text-xs text-advo-muted">
                        {t("advertiser.booking.quotePending")}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Button type="button" variant="ghost" onPress={onClose}>
                      {t("advertiser.dashboard.cancel")}
                    </Button>
                    <Button
                      isDisabled={pending || !quote}
                      onPress={() => void create()}
                      type="button"
                      variant="primary"
                    >
                      {pending
                        ? t("advertiser.booking.creating")
                        : t("advertiser.booking.create")}
                    </Button>
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("advertiser.dashboard.close")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
