"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Input, Modal, useOverlayState } from "@heroui/react";
import { formatDateTime, formatTzs } from "@advo/api-client";
import { AdvoKpi, Notice, SoftIcon, StatusChip } from "@advo/ui";
import {
  AD_CHANNELS,
  PROMOTION_PACKAGE_DAYS,
  type AdChannel,
} from "@advo/contracts";
import type { AdProductRow } from "@/features/admin/ads-pricing";
import {
  Ban,
  CheckCircle2,
  Inbox,
  MapPin,
  Megaphone,
  Phone,
  Rocket,
  Search,
  UserCheck,
  XCircle,
} from "lucide-react";
import {
  PageHero,
  ResourceView,
  SectionHeader,
} from "@/features/common/components";
import { ReasonDialog } from "@/features/common/reason-dialog";
import { api, errorMessage } from "@/lib/api";
import { useAction, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

/**
 * Customer promotion requests, across every reseller.
 *
 * A local business asks the reseller to run a banner on their portal (the
 * "Promote your business" flow). The reseller owns the lead; this screen gives
 * Advo (Admin) the overview: how many leads arrived, which converted into a paid
 * banner, and which failed — with the reason recorded on the way out.
 */

type PromotionState = "NEW" | "CONTACTED" | "COMPLETED" | "REJECTED" | "VOID";

type PromotionRow = {
  id: string;
  siteId: string;
  resellerId: string;
  packageCode: string;
  durationLabel: string;
  priceTzs: string;
  fullName: string;
  mobile: string;
  email: string | null;
  business: string;
  location: string;
  description: string;
  offer: string;
  state: PromotionState;
  reason: string | null;
  resolvedAt: string | null;
  createdAt: string;
  reseller: { businessName: string };
  site: { name: string } | null;
};

type PromotionResponse = {
  items: PromotionRow[];
  total: number;
  counts: { all: number; states: Partial<Record<PromotionState, number>> };
};

const STATES: PromotionState[] = [
  "NEW",
  "CONTACTED",
  "COMPLETED",
  "REJECTED",
  "VOID",
];

const STATE_TONE: Record<
  PromotionState,
  "success" | "warning" | "default" | "danger" | "accent"
> = {
  NEW: "accent",
  CONTACTED: "warning",
  COMPLETED: "success",
  REJECTED: "danger",
  VOID: "default",
};

const KPI_TONE: Record<
  PromotionState,
  "accent" | "gold" | "success" | "violet" | "teal"
> = {
  NEW: "accent",
  CONTACTED: "gold",
  COMPLETED: "success",
  REJECTED: "violet",
  VOID: "teal",
};

const CHANNEL_KEY = {
  CAPTIVE_PORTAL: "admin.adsPricing.channel.CAPTIVE_PORTAL",
  PROMOTIONS: "admin.adsPricing.channel.PROMOTIONS",
  EVENTS: "admin.adsPricing.channel.EVENTS",
  HOLIDAYS: "admin.adsPricing.channel.HOLIDAYS",
  JOBS: "admin.adsPricing.channel.JOBS",
} as const satisfies Record<AdChannel, string>;

const STATE_ICON: Record<PromotionState, typeof Inbox> = {
  NEW: Inbox,
  CONTACTED: Phone,
  COMPLETED: CheckCircle2,
  REJECTED: XCircle,
  VOID: Ban,
};

export function AdminPromotionsScreen() {
  const { t } = useI18n();
  const promotions = useResource<PromotionResponse>("/admin/promotions");
  const products = useResource<AdProductRow[]>("/admin/ad-products");
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState<"ALL" | PromotionState>("ALL");
  const [reasonTarget, setReasonTarget] = useState<{
    kind: "REJECTED" | "VOID";
    row: PromotionRow;
  } | null>(null);
  const [convertTarget, setConvertTarget] = useState<PromotionRow | null>(null);
  const [convertPending, setConvertPending] = useState(false);
  const [convertError, setConvertError] = useState<string | null>(null);
  const [convertChannel, setConvertChannel] =
    useState<AdChannel>("CAPTIVE_PORTAL");
  const [convertProductKey, setConvertProductKey] = useState("");
  const [acknowledgePrice, setAcknowledgePrice] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const update = useAction(
    async (promotionId: string, state: PromotionState, reason?: string) => {
      await api.post(`/admin/promotions/${promotionId}/state`, {
        state,
        ...(reason ? { reason } : {}),
      });
    },
    async () => {
      await promotions.reload();
    },
  );

  const items = promotions.data?.items ?? [];
  const counts = promotions.data?.counts;

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((row) => {
      if (stateFilter !== "ALL" && row.state !== stateFilter) return false;
      if (!needle) return true;
      return [
        row.business,
        row.fullName,
        row.mobile,
        row.location,
        row.offer,
        row.reseller.businessName,
        row.site?.name ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, query, stateFilter]);

  async function afterChange(message: string) {
    setFlash(message);
    await promotions.reload();
  }

  const convertDays = convertTarget
    ? (PROMOTION_PACKAGE_DAYS[convertTarget.packageCode] ?? null)
    : null;
  const channelProducts = (products.data ?? []).filter(
    (row) =>
      row.active &&
      row.channel === convertChannel &&
      (convertDays === null ||
        row.rates.some(
          (rate) => rate.active && rate.durationDays === convertDays,
        )),
  );
  const convertProduct =
    channelProducts.find((row) => row.key === convertProductKey) ?? null;
  const convertRate =
    convertProduct?.rates.find(
      (rate) => rate.active && rate.durationDays === convertDays,
    ) ?? null;
  const priceChanged = Boolean(
    convertTarget &&
    convertRate &&
    Number(convertRate.priceTzs) !== Number(convertTarget.priceTzs),
  );

  useEffect(() => {
    if (!convertTarget) return;
    const days = PROMOTION_PACKAGE_DAYS[convertTarget.packageCode];
    const first = (products.data ?? []).find(
      (row) =>
        row.active &&
        row.channel === "CAPTIVE_PORTAL" &&
        row.rates.some((rate) => rate.active && rate.durationDays === days),
    );
    setConvertChannel("CAPTIVE_PORTAL");
    setConvertProductKey(first?.key ?? "");
    setAcknowledgePrice(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convertTarget?.id, products.data]);

  function chooseChannel(next: AdChannel) {
    setConvertChannel(next);
    const days = convertTarget
      ? PROMOTION_PACKAGE_DAYS[convertTarget.packageCode]
      : undefined;
    const first = (products.data ?? []).find(
      (row) =>
        row.active &&
        row.channel === next &&
        row.rates.some((rate) => rate.active && rate.durationDays === days),
    );
    setConvertProductKey(first?.key ?? "");
    setAcknowledgePrice(false);
  }

  async function convert() {
    if (!convertTarget) return;
    setConvertPending(true);
    setConvertError(null);
    try {
      await api.post(`/admin/promotions/${convertTarget.id}/convert`, {
        channel: convertChannel,
        productKey: convertProductKey || null,
        acknowledgePriceChange: acknowledgePrice,
      });
      await afterChange(
        t("admin.promotions.convert.success", {
          business: convertTarget.business,
        }),
      );
      setConvertTarget(null);
    } catch (err) {
      setConvertError(errorMessage(err));
    } finally {
      setConvertPending(false);
    }
  }

  const convertOverlay = useOverlayState({
    isOpen: convertTarget !== null,
    onOpenChange: (next) => {
      if (!next) {
        setConvertTarget(null);
        setConvertError(null);
      }
    },
  });

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-4">
      <PageHero
        description={t("admin.promotions.description")}
        eyebrow={t("admin.promotions.eyebrow")}
        icon={<Megaphone />}
        iconTone="violet"
        title={t("admin.promotions.title")}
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
      {update.error ? <Notice tone="danger">{update.error}</Notice> : null}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {STATES.map((state) => {
          const Icon = STATE_ICON[state];
          return (
            <AdvoKpi
              hint={t(
                `admin.promotions.kpi.hint.${state}` as "admin.promotions.kpi.hint.NEW",
              )}
              icon={<Icon />}
              iconTone={KPI_TONE[state]}
              key={state}
              label={t(
                `admin.promotions.state.${state}` as "admin.promotions.state.NEW",
              )}
              value={counts?.states[state] ?? 0}
            />
          );
        })}
      </div>

      <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
        <SectionHeader
          icon={<Search />}
          iconTone="violet"
          title={t("admin.promotions.search.title")}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Input
            aria-label={t("admin.promotions.search.label")}
            className="min-w-56 flex-1"
            placeholder={t("admin.promotions.search.placeholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <label className="relative">
            <span className="sr-only">
              {t("admin.promotions.filter.label")}
            </span>
            <select
              aria-label={t("admin.promotions.filter.label")}
              className="appearance-none rounded-xl border border-[var(--advo-border)] bg-white py-2.5 pe-8 ps-3 text-xs font-bold text-advo-text outline-none focus:border-advo-blue"
              onChange={(event) =>
                setStateFilter(event.target.value as "ALL" | PromotionState)
              }
              value={stateFilter}
            >
              <option value="ALL">{t("admin.promotions.filter.all")}</option>
              {STATES.map((state) => (
                <option key={state} value={state}>
                  {t(
                    `admin.promotions.state.${state}` as "admin.promotions.state.NEW",
                  )}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-[9px] text-advo-muted">
              ▾
            </span>
          </label>
        </div>
      </Card>

      <ResourceView resource={promotions}>
        {() =>
          rows.length === 0 ? (
            <Card className="shadow-advo-card ring-1 ring-advo-border/70">
              <span className="flex flex-col items-center gap-2 py-6">
                <SoftIcon size="lg" tone="violet">
                  <Inbox />
                </SoftIcon>
                <span className="text-sm font-bold text-advo-text">
                  {items.length === 0
                    ? t("admin.promotions.emptyNone")
                    : t("admin.promotions.empty")}
                </span>
                <span className="max-w-md text-center text-xs text-advo-muted">
                  {t("admin.promotions.emptyHint")}
                </span>
              </span>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {rows.map((row) => (
                <PromotionCard
                  key={row.id}
                  onComplete={() => void update.run(row.id, "COMPLETED")}
                  onContacted={() => void update.run(row.id, "CONTACTED")}
                  onConvert={() => setConvertTarget(row)}
                  onReason={(kind) => setReasonTarget({ kind, row })}
                  row={row}
                  pending={update.pending}
                />
              ))}
            </div>
          )
        }
      </ResourceView>

      <ReasonDialog
        labels={{
          title: t(
            reasonTarget?.kind === "REJECTED"
              ? "admin.promotions.dialog.rejectTitle"
              : "admin.promotions.dialog.voidTitle",
            { name: reasonTarget?.row.business ?? "" },
          ),
          reasonLabel: t("admin.promotions.dialog.reason"),
          reasonPlaceholder: t("admin.promotions.dialog.reasonPlaceholder"),
          reasonHint: t("admin.promotions.dialog.reasonHint"),
          tooShort: t("admin.plans.dialog.reasonTooShort"),
          cancel: t("admin.plans.dialog.cancel"),
          confirm: t("admin.plans.dialog.confirm"),
        }}
        open={reasonTarget !== null}
        tone="danger"
        onClose={() => setReasonTarget(null)}
        onSubmit={async (reason) => {
          if (!reasonTarget) return;
          const { kind, row } = reasonTarget;
          // Direct call so a failure keeps the dialog open with the error inline.
          await api.post(`/admin/promotions/${row.id}/state`, {
            state: kind,
            reason,
          });
          await afterChange(
            `${t(`admin.promotions.state.${kind}` as "admin.promotions.state.NEW")} — ${row.business}`,
          );
        }}
      />

      <Modal.Root state={convertOverlay}>
        <Modal.Backdrop>
          <Modal.Container size="md">
            <Modal.Dialog className="bg-white">
              <Modal.Header>
                <Modal.Heading className="text-base font-black text-advo-text">
                  {t("admin.promotions.convert.title", {
                    business: convertTarget?.business ?? "",
                  })}
                </Modal.Heading>
                <p className="mt-1 text-xs text-advo-muted">
                  {t("admin.promotions.convert.description")}
                </p>
              </Modal.Header>
              <Modal.Body>
                {convertTarget ? (
                  <div className="space-y-1 rounded-xl bg-[#F5F7FA] p-3 text-sm">
                    <p className="font-bold text-advo-text">
                      {convertTarget.business}
                    </p>
                    <p className="text-xs text-advo-muted">
                      {convertTarget.packageCode} ·{" "}
                      {convertTarget.durationLabel} ·{" "}
                      {formatTzs(convertTarget.priceTzs)}
                    </p>
                    <p className="text-xs text-advo-muted">
                      {convertTarget.reseller.businessName}
                      {convertTarget.site
                        ? ` · ${convertTarget.site.name}`
                        : ""}
                    </p>
                  </div>
                ) : null}
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-bold text-advo-text">
                    {t("admin.promotions.convert.channel")}
                    <select
                      className="mt-1 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                      onChange={(e) =>
                        chooseChannel(e.target.value as AdChannel)
                      }
                      value={convertChannel}
                    >
                      {AD_CHANNELS.map((option) => (
                        <option key={option} value={option}>
                          {t(CHANNEL_KEY[option])}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-bold text-advo-text">
                    {t("admin.promotions.convert.product")}
                    <select
                      className="mt-1 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                      onChange={(e) => {
                        setConvertProductKey(e.target.value);
                        setAcknowledgePrice(false);
                      }}
                      value={convertProductKey}
                    >
                      <option value="">
                        {t("admin.promotions.convert.noProduct")}
                      </option>
                      {channelProducts.map((product) => (
                        <option key={product.key} value={product.key}>
                          {product.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {convertTarget && convertRate ? (
                  <p className="mt-2 rounded-xl bg-advo-surface-soft px-3 py-2 text-[11px] font-semibold text-advo-text">
                    {priceChanged
                      ? t("admin.promotions.convert.priceChanged", {
                          quoted: formatTzs(convertTarget.priceTzs),
                          price: formatTzs(convertRate.priceTzs),
                        })
                      : t("admin.promotions.convert.priceMatch", {
                          price: formatTzs(convertRate.priceTzs),
                        })}
                  </p>
                ) : (
                  <div className="mt-2">
                    <Notice tone="warning">
                      {t("admin.promotions.convert.noRate")}
                    </Notice>
                  </div>
                )}

                {priceChanged ? (
                  <label className="mt-2 flex items-start gap-2 text-[11px] font-semibold text-advo-text">
                    <input
                      checked={acknowledgePrice}
                      className="mt-0.5 size-4 rounded border-advo-border"
                      onChange={(e) => setAcknowledgePrice(e.target.checked)}
                      type="checkbox"
                    />
                    {t("admin.promotions.convert.acknowledge")}
                  </label>
                ) : null}

                <p className="mt-3 text-xs text-advo-muted">
                  {t("admin.promotions.convert.note")}
                </p>
                {convertError ? (
                  <div className="mt-3">
                    <Notice tone="danger">{convertError}</Notice>
                  </div>
                ) : null}
                <div className="mt-4 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onPress={() => setConvertTarget(null)}
                  >
                    {t("admin.plans.dialog.cancel")}
                  </Button>
                  <Button
                    isDisabled={
                      convertPending ||
                      !convertRate ||
                      (priceChanged && !acknowledgePrice)
                    }
                    type="button"
                    variant="primary"
                    onPress={() => void convert()}
                  >
                    <Rocket className="size-4" />
                    {t("admin.promotions.convert.confirm")}
                  </Button>
                </div>
              </Modal.Body>
              <Modal.CloseTrigger aria-label={t("admin.plans.dialog.cancel")} />
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal.Root>
    </div>
  );
}

function PromotionCard({
  row,
  pending,
  onContacted,
  onComplete,
  onConvert,
  onReason,
}: {
  row: PromotionRow;
  pending: boolean;
  onContacted: () => void;
  onComplete: () => void;
  onConvert: () => void;
  onReason: (kind: "REJECTED" | "VOID") => void;
}) {
  const { t } = useI18n();
  const open = row.state === "NEW" || row.state === "CONTACTED";

  return (
    <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-black tracking-tight text-advo-text">
            {row.business}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-advo-muted">
            <span className="font-bold">{row.reseller.businessName}</span>
            {row.site ? <> · {row.site.name}</> : null}
          </p>
        </div>
        <StatusChip size="md" tone={STATE_TONE[row.state]}>
          {t(
            `admin.promotions.state.${row.state}` as "admin.promotions.state.NEW",
          )}
        </StatusChip>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-advo-muted">
        <span className="inline-flex items-center gap-1">
          <UserCheck className="size-3" />
          {row.fullName} · {row.mobile}
          {row.email ? ` · ${row.email}` : ""}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3" />
          {row.location}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-advo-blue/10 px-2.5 py-1 text-[11px] font-bold text-advo-blue">
          {row.packageCode} · {row.durationLabel} · {formatTzs(row.priceTzs)}
        </span>
        <span className="text-[10px] text-advo-muted">
          {t("admin.promotions.received")}: {formatDateTime(row.createdAt)}
        </span>
      </div>

      {row.description ? (
        <p className="text-[11px] text-advo-text">{row.description}</p>
      ) : null}
      {row.offer ? (
        <p className="text-[11px] font-semibold text-advo-muted">{row.offer}</p>
      ) : null}

      {row.reason ? (
        <p className="rounded-xl border border-[var(--advo-border)] bg-advo-surface-soft/60 px-3 py-2 text-[11px] text-advo-muted">
          <span className="font-bold text-advo-text">
            {t("admin.promotions.reason")}:{" "}
          </span>
          {row.reason}
          {row.resolvedAt ? ` · ${formatDateTime(row.resolvedAt)}` : ""}
        </p>
      ) : null}

      {open ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--advo-border)] pt-3.5">
          <Button
            isDisabled={pending}
            onPress={onConvert}
            size="sm"
            type="button"
            variant="primary"
          >
            <Rocket className="size-3.5" />
            {t("admin.promotions.action.convert")}
          </Button>
          <Button
            isDisabled={pending || row.state === "CONTACTED"}
            onPress={onContacted}
            size="sm"
            type="button"
            variant="outline"
          >
            <Phone className="size-3.5" />
            {t("admin.promotions.action.contacted")}
          </Button>
          <Button
            isDisabled={pending}
            onPress={onComplete}
            size="sm"
            type="button"
            variant="outline"
          >
            <CheckCircle2 className="size-3.5" />
            {t("admin.promotions.action.completed")}
          </Button>
          <div className="ms-auto flex gap-2">
            <Button
              isDisabled={pending}
              onPress={() => onReason("VOID")}
              size="sm"
              type="button"
              variant="ghost"
            >
              <Ban className="size-3.5" />
              {t("admin.promotions.action.void")}
            </Button>
            <Button
              isDisabled={pending}
              onPress={() => onReason("REJECTED")}
              size="sm"
              type="button"
              variant="danger-soft"
            >
              <XCircle className="size-3.5" />
              {t("admin.promotions.action.rejected")}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
