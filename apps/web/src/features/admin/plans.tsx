"use client";

import { useMemo, useState, type ReactNode } from "react";
import { formatDateTime, formatTzs } from "@advo/api-client";
import type {
  PlanFeatures,
  PlanLifecycle,
  PlanTier,
  CommercialPromise,
  PlanType,
} from "@advo/contracts";
import { planTier, planTypeOf } from "@advo/contracts";
import { Button, Card, Input } from "@heroui/react";
import { AdvoKpi, Notice, SoftIcon, StatusChip } from "@advo/ui";
import {
  ArchiveRestore,
  CalendarClock,
  ChevronDown,
  Coins,
  Filter,
  Gauge,
  History,
  Layers,
  Pencil,
  Plus,
  Receipt,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  TriangleAlert,
  Users,
  Wifi,
} from "lucide-react";
import {
  PageHero,
  ResourceView,
  SectionHeader,
} from "@/features/common/components";
import { CapacityTiersPanel } from "@/features/admin/capacity-tiers-panel";
import { ReasonDialog } from "@/features/common/reason-dialog";
import { planIssues } from "@/features/admin/plan-features";
import { PlanFormModal } from "@/features/admin/plan-form-modal";
import {
  PlanMigrationList,
  PlanMigrationModal,
} from "@/features/admin/plan-migrations";
import { api } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

/**
 * Row shape returned by `GET /admin/plans`.
 *
 * Plans are versioned: one row per (code, version). The API adds `subscriptions`,
 * `paidInvoiceCount` and `paidRevenueTzs` so a card can show real usage and decide
 * whether the row is still deletable.
 */
export type PlanRow = {
  id: string;
  code: string;
  version: number;
  name: string;
  description: string;
  priceTzs: string;
  periodDays: number;
  trialEligible: boolean;
  trialDays: number | null;
  maxSites: number;
  maxDevices: number;
  maxPackages: number;
  active: boolean;
  isDemo: boolean;
  createdAt: string;
  /** The feature catalog values this version grants. */
  features: PlanFeatures;
  /** Draft versions exist but are never served to a guest. */
  lifecycle: PlanLifecycle;
  commercialPromise: CommercialPromise;
  /** Capacity tier of the two-axis catalog; `null` for plans outside the matrix. */
  tierKey: string | null;
  /** `PARTNER` or `INDEPENDENT`; `null` when the plan is not part of the matrix. */
  planType: string | null;
  /** Enterprise is sold "from" this price, not at a fixed one. */
  priceFrom: boolean;
  subscriptions: number;
  paidInvoiceCount: number;
  paidRevenueTzs: string;
  _count: { subscriptions: number; invoices: number };
};

/**
 * One plan code and every version published under it, newest first.
 *
 * `current` is the version on sale when there is one — otherwise the newest — so a
 * rollback never leaves the headline showing an archived price.
 */
type PlanFamily = {
  code: string;
  versions: PlanRow[];
  current: PlanRow;
  older: PlanRow[];
};

/** Filters the pill row cycles through. */
const FILTERS = ["all", "active", "archived", "demo"] as const;
type FilterKey = (typeof FILTERS)[number];

/** Static labels keep the translator call fully typed instead of built from a template. */
const FILTER_LABEL: Record<
  FilterKey,
  | "admin.plans.filter.all"
  | "admin.plans.filter.active"
  | "admin.plans.filter.archived"
  | "admin.plans.filter.demo"
> = {
  all: "admin.plans.filter.all",
  active: "admin.plans.filter.active",
  archived: "admin.plans.filter.archived",
  demo: "admin.plans.filter.demo",
};

/** Reference counts that make a row unsafe to delete. */
function references(plan: PlanRow): number {
  return plan._count.subscriptions + plan._count.invoices;
}

export function AdminPlansScreen() {
  const { t } = useI18n();
  const plans = useResource<PlanRow[]>("/admin/plans");
  // Capacity is owned by the tier the admin manages, so the editor reads the
  // live list instead of a constant that would drift from the database.
  const tiers = useResource<PlanTier[]>("/admin/plan-tiers");
  const tierList = tiers.data ?? [];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  /** `undefined` = closed, `null` = creating, a row = editing that row. */
  const [formTarget, setFormTarget] = useState<PlanRow | null | undefined>(
    undefined,
  );
  const [reasonTarget, setReasonTarget] = useState<{
    kind: "archive" | "reactivate" | "delete" | "publish";
    plan: PlanRow;
  } | null>(null);
  /** The published version a migration would move subscribers onto. */
  const [migrationTarget, setMigrationTarget] = useState<PlanRow | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const rows = plans.data ?? [];

  const stats = useMemo(() => {
    const active = rows.filter((r) => r.active).length;
    const archived = rows.filter((r) => !r.active).length;
    const demo = rows.filter((r) => r.isDemo).length;
    const families = new Set(rows.map((r) => r.code)).size;
    const subscribers = rows.reduce((sum, r) => sum + r.subscriptions, 0);
    const withSubscribers = rows.filter((r) => r.subscriptions > 0).length;
    // Paid revenue is counted once per code: an invoice is billed against one version.
    const revenue = rows.reduce((sum, r) => sum + BigInt(r.paidRevenueTzs), 0n);
    const invoices = rows.reduce((sum, r) => sum + r.paidInvoiceCount, 0);
    return {
      total: rows.length,
      active,
      archived,
      demo,
      families,
      subscribers,
      withSubscribers,
      revenue,
      invoices,
    };
  }, [rows]);

  /** Newest version of each code, so a code is one card rather than a row per version. */
  const families = useMemo<PlanFamily[]>(() => {
    const byCode = new Map<string, PlanRow[]>();
    for (const row of rows) {
      const list = byCode.get(row.code) ?? [];
      list.push(row);
      byCode.set(row.code, list);
    }
    return [...byCode.entries()]
      .map(([code, versions]) => {
        const sorted = [...versions].sort((a, b) => b.version - a.version);
        const current = sorted.find((v) => v.active) ?? sorted[0];
        return {
          code,
          versions: sorted,
          current,
          older: sorted.filter((v) => v.id !== current.id),
        };
      })
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [rows]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return families.filter((family) => {
      // A filter matches a family when any of its versions qualifies, so an archived
      // code with a live version still shows under "On sale".
      const matchesFilter = family.versions.some((v) =>
        filter === "all"
          ? true
          : filter === "active"
            ? v.active
            : filter === "archived"
              ? !v.active
              : v.isDemo,
      );
      if (!matchesFilter) return false;
      if (!needle) return true;
      return family.versions.some((v) =>
        [v.code, v.name, v.priceTzs, String(v.version)]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      );
    });
  }, [families, query, filter]);

  async function afterChange(message: string) {
    setFlash(message);
    await plans.reload();
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 pb-4">
      <PageHero
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onPress={() =>
                document
                  .getElementById("capacity-tiers")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              size="sm"
              type="button"
              variant="outline"
            >
              <Gauge className="size-4" />
              {t("admin.tiers.title")}
            </Button>
            <Button
              onPress={() => setFormTarget(null)}
              size="sm"
              type="button"
              variant="primary"
            >
              <Plus className="size-4" />
              {t("admin.plans.action.create")}
            </Button>
          </div>
        }
        description={t("admin.plans.description")}
        eyebrow={t("admin.plans.eyebrow")}
        icon={<Layers />}
        iconTone="teal"
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--advo-border)] bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-advo-muted tabular-nums">
              <Tag className="size-3" />
              {t("admin.plans.count", { count: stats.total })}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-advo-success-soft px-2.5 py-1 text-[11px] font-bold text-emerald-700 tabular-nums">
              <Sparkles className="size-3" />
              {t("admin.plans.codeCount", { count: stats.families })}
            </span>
          </>
        }
        title={t("admin.plans.title")}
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

      {/* ── Summary ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdvoKpi
          hint={t("admin.plans.kpi.totalHint", { codes: stats.families })}
          icon={<Layers />}
          iconTone="teal"
          label={t("admin.plans.kpi.total")}
          value={stats.total}
        />
        <AdvoKpi
          hint={t("admin.plans.kpi.activeHint")}
          icon={<Sparkles />}
          iconTone="success"
          label={t("admin.plans.kpi.active")}
          value={stats.active}
        />
        <AdvoKpi
          hint={t("admin.plans.kpi.subscribersHint", {
            plans: stats.withSubscribers,
          })}
          icon={<Users />}
          iconTone="accent"
          label={t("admin.plans.kpi.subscribers")}
          value={stats.subscribers}
        />
        <AdvoKpi
          hint={t("admin.plans.kpi.revenueHint", { count: stats.invoices })}
          icon={<Coins />}
          iconTone="gold"
          label={t("admin.plans.kpi.revenue")}
          value={formatTzs(stats.revenue)}
        />
      </div>

      {/* ── Search & filter ── */}
      <Card className="gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70">
        <SectionHeader
          action={
            <span className="rounded-full bg-advo-surface-soft px-2.5 py-1 text-[11px] font-bold text-advo-muted tabular-nums">
              {visible.length} / {families.length}
            </span>
          }
          icon={<Filter />}
          iconTone="teal"
          title={t("admin.plans.search.title")}
        />
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-advo-muted" />
            <Input
              aria-label={t("admin.plans.search.label")}
              className="pl-9"
              placeholder={t("admin.plans.search.placeholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group">
            {FILTERS.map((key) => (
              <button
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  filter === key
                    ? "bg-advo-blue text-white"
                    : "bg-advo-surface-soft text-advo-muted hover:bg-advo-blue-soft hover:text-advo-blue"
                }`}
                key={key}
                onClick={() => setFilter(key)}
                type="button"
              >
                {t(FILTER_LABEL[key])}
                <span className="ml-1.5 tabular-nums opacity-70">
                  {key === "all"
                    ? stats.total
                    : key === "active"
                      ? stats.active
                      : key === "archived"
                        ? stats.archived
                        : stats.demo}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* ── Cards ── */}
      <ResourceView resource={plans}>
        {() =>
          visible.length === 0 ? (
            <Card className="shadow-advo-card ring-1 ring-advo-border/70">
              <span className="flex flex-col items-center gap-2 py-6">
                <SoftIcon
                  size="lg"
                  tone={families.length === 0 ? "teal" : "accent"}
                >
                  <Layers />
                </SoftIcon>
                <span className="text-sm font-bold text-advo-text">
                  {families.length === 0
                    ? t("admin.plans.emptyNone")
                    : t("admin.plans.empty")}
                </span>
                <span className="max-w-md text-center text-xs text-advo-muted">
                  {families.length === 0
                    ? t("admin.plans.emptyNoneHint")
                    : t("admin.plans.emptyHint")}
                </span>
                {families.length === 0 ? (
                  <Button
                    onPress={() => setFormTarget(null)}
                    size="sm"
                    type="button"
                    variant="primary"
                  >
                    <Plus className="size-4" />
                    {t("admin.plans.action.create")}
                  </Button>
                ) : null}
              </span>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {visible.map((family) => (
                <PlanFamilyCard
                  family={family}
                  key={family.code}
                  onEdit={setFormTarget}
                  onMigrate={setMigrationTarget}
                  onReason={(kind, plan) => setReasonTarget({ kind, plan })}
                  tiers={tierList}
                />
              ))}
            </div>
          )
        }
      </ResourceView>

      {/* The tiers that set capacity live on the same page as the plans that
          sell them, so a re-cap and the plan cards it changes stay in view. */}
      <Card
        className="scroll-mt-24 p-5 shadow-advo-card ring-1 ring-advo-border/70"
        id="capacity-tiers"
      >
        <CapacityTiersPanel
          onChanged={async () => {
            await tiers.reload();
            await plans.reload();
          }}
        />
      </Card>

      <PlanFormModal
        onClose={() => setFormTarget(undefined)}
        onSaved={afterChange}
        plan={formTarget ?? null}
        open={formTarget !== undefined}
        tiers={tierList}
      />

      <PlanReasonDialog
        onClose={() => setReasonTarget(null)}
        onDone={afterChange}
        target={reasonTarget}
      />

      <PlanMigrationModal
        onClose={() => setMigrationTarget(null)}
        onScheduled={(message) => void afterChange(message)}
        open={migrationTarget !== null}
        planId={migrationTarget?.id ?? null}
        planLabel={
          migrationTarget
            ? `${migrationTarget.name} v${migrationTarget.version}`
            : ""
        }
      />
    </div>
  );
}

/* ─────────────────────────────── Cards ─────────────────────────────── */

/** One plan code: the live version up front, older versions folded away underneath. */
function PlanFamilyCard({
  family,
  onEdit,
  onMigrate,
  onReason,
  tiers,
}: {
  family: PlanFamily;
  onEdit: (plan: PlanRow) => void;
  onMigrate: (plan: PlanRow) => void;
  onReason: (
    kind: "archive" | "reactivate" | "delete" | "publish",
    plan: PlanRow,
  ) => void;
  tiers: readonly PlanTier[];
}) {
  const { t } = useI18n();
  const [historyOpen, setHistoryOpen] = useState(false);
  const plan = family.current;
  const older = family.older;
  const blocked = references(plan) > 0;
  // A draft is not on sale yet, so publishing is the only action that matters and
  // the same feature validator the backend runs decides whether it may go live.
  const isDraft = plan.lifecycle === "DRAFT";
  const issues = planIssues(plan.features, plan.commercialPromise, {
    planType: plan.planType,
    tierKey: plan.tierKey,
    tiers,
  });
  // A tag is a promise to the reseller; say so when the placements disagree with it.
  const taggedType =
    plan.planType === "PARTNER" || plan.planType === "INDEPENDENT"
      ? plan.planType
      : null;
  const typeMismatch =
    taggedType !== null && planTypeOf(plan.features) !== taggedType;

  return (
    <Card className="group gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-advo-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <SoftIcon size="lg" tone={plan.active ? "teal" : "warning"}>
            <Layers />
          </SoftIcon>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-black tracking-tight text-advo-text">
                {plan.name}
              </h3>
              {plan.isDemo ? (
                <StatusChip tone="warning">
                  {t("admin.plans.badge.demo")}
                </StatusChip>
              ) : null}
              {plan.commercialPromise === "ad_free" ? (
                <StatusChip tone="accent">
                  {t("admin.plans.promise.ad_free")}
                </StatusChip>
              ) : null}
              {plan.tierKey ? (
                <StatusChip tone="default">
                  {planTier(plan.tierKey, tiers)?.label ?? plan.tierKey}
                </StatusChip>
              ) : null}
              {plan.planType ? (
                <StatusChip
                  tone={plan.planType === "INDEPENDENT" ? "accent" : "success"}
                >
                  {plan.planType === "INDEPENDENT"
                    ? t("reseller.subscription.catalog.independent.title")
                    : t("reseller.subscription.catalog.partner.title")}
                </StatusChip>
              ) : null}
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-advo-muted">
              <span className="font-mono font-bold">{plan.code}</span>
              <span>·</span>
              <span>{t("admin.plans.version", { version: plan.version })}</span>
              {family.versions.length > 1 ? (
                <>
                  <span>·</span>
                  <span>
                    {t("admin.plans.versionsCount", {
                      count: family.versions.length,
                    })}
                  </span>
                </>
              ) : null}
            </p>
          </div>
        </div>
        <StatusChip
          tone={isDraft ? "warning" : plan.active ? "success" : "default"}
          size="md"
        >
          {isDraft
            ? t("admin.plans.badge.draft")
            : plan.active
              ? t("admin.plans.badge.published")
              : t("admin.plans.badge.archived")}
        </StatusChip>
      </div>

      {/* ── Price ── */}
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[var(--advo-border)] bg-gradient-to-br from-white to-[var(--advo-blue-soft)] px-4 py-3">
        <div>
          <p className="text-[10px] font-bold tracking-wider text-advo-muted uppercase">
            {t("admin.plans.form.section.pricing")}
          </p>
          <p className="mt-0.5 text-xl font-black tracking-tight text-advo-text tabular-nums">
            {t("admin.plans.perPeriod", {
              price: formatTzs(plan.priceTzs),
              days: plan.periodDays,
            })}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-bold text-advo-muted">
          <CalendarClock className="size-3" />
          {plan.trialEligible
            ? t("admin.plans.trial.days", { days: plan.trialDays ?? 0 })
            : t("admin.plans.trial.none")}
        </span>
      </div>

      {/* ── Usage & limits ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Mini
          icon={<Users />}
          label={t("admin.plans.metric.subscribers")}
          value={plan.subscriptions}
        />
        <Mini
          icon={<Coins />}
          label={t("admin.plans.metric.revenue")}
          value={formatTzs(plan.paidRevenueTzs)}
        />
        <Mini
          icon={<Wifi />}
          label={t("admin.plans.metric.sites")}
          value={plan.maxSites}
        />
        <Mini
          icon={<Gauge />}
          label={t("admin.plans.metric.devices")}
          value={plan.maxDevices}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Chip icon={<Receipt />}>
          {t("admin.plans.limit.packages", { count: plan.maxPackages })}
        </Chip>
        <Chip icon={<Coins />}>
          {t("admin.plans.metric.invoices")}:{" "}
          <span className="font-bold tabular-nums">
            {plan.paidInvoiceCount}
          </span>
        </Chip>
      </div>

      {/* ── Actions ── */}
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--advo-border)] pt-3.5">
        {isDraft ? (
          <Button
            isDisabled={issues.length > 0}
            onPress={() => onReason("publish", plan)}
            size="sm"
            type="button"
            variant="primary"
          >
            <Rocket className="size-3.5" />
            {t("admin.plans.action.publish")}
          </Button>
        ) : null}
        <Button
          onPress={() => onEdit(plan)}
          size="sm"
          type="button"
          variant={isDraft ? "outline" : "primary"}
        >
          <Pencil className="size-3.5" />
          {t("admin.plans.action.edit")}
        </Button>
        {/* Publishing is not enough on its own: existing subscribers only move
            through a scoped, dated migration. Only a published version can be
            a migration target, so a draft gets no such button. */}
        {!isDraft ? (
          <Button
            onPress={() => onMigrate(plan)}
            size="sm"
            type="button"
            variant="outline"
          >
            <CalendarClock className="size-3.5" />
            {t("admin.plans.migration.action")}
          </Button>
        ) : null}
        <Button
          onPress={() => onReason(plan.active ? "archive" : "reactivate", plan)}
          size="sm"
          type="button"
          variant="outline"
        >
          {plan.active ? (
            <ArchiveRestore className="size-3.5" />
          ) : (
            <Sparkles className="size-3.5" />
          )}
          {plan.active
            ? t("admin.plans.action.archive")
            : t("admin.plans.action.reactivate")}
        </Button>
        <Button
          className="ml-auto"
          isDisabled={blocked}
          onPress={() => onReason("delete", plan)}
          size="sm"
          type="button"
          variant="danger-soft"
        >
          <Trash2 className="size-3.5" />
          {t("admin.plans.action.delete")}
        </Button>
      </div>

      {blocked ? (
        <p className="flex items-start gap-1.5 rounded-lg bg-advo-warning-soft px-3 py-2 text-[11px] font-semibold text-[#b45309]">
          <TriangleAlert className="mt-0.5 size-3 shrink-0" />
          {t("admin.plans.deleteBlocked", { count: references(plan) })}
        </p>
      ) : null}

      {/* A draft that cannot be published says why, before the admin tries. */}
      {isDraft && issues.length > 0 ? (
        <p className="flex items-start gap-1.5 rounded-lg bg-advo-danger-soft px-3 py-2 text-[11px] font-semibold text-[#b91c1c]">
          <TriangleAlert className="mt-0.5 size-3 shrink-0" />
          <span>
            {t("admin.plans.issues.title", { count: issues.length })}:{" "}
            {issues.map((issue) => issue.key).join(", ")}
          </span>
        </p>
      ) : null}

      {/* The promise is a contract, so the card states whether it currently holds. */}
      {plan.commercialPromise === "ad_free" && issues.length === 0 ? (
        <p className="flex items-start gap-1.5 rounded-lg bg-advo-success-soft px-3 py-2 text-[11px] font-semibold text-emerald-700">
          <ShieldCheck className="mt-0.5 size-3 shrink-0" />
          {t("admin.plans.adFreeOk")}
        </p>
      ) : null}

      {/* The catalog tag is a contract, so a version whose placements contradict it is called out. */}
      {typeMismatch ? (
        <p className="flex items-start gap-1.5 rounded-lg bg-advo-warning-soft px-3 py-2 text-[11px] font-semibold text-[#b45309]">
          <TriangleAlert className="mt-0.5 size-3 shrink-0" />
          {t("admin.plans.typeMismatch")}
        </p>
      ) : null}

      {/* ── Version history ── */}
      {older.length > 0 ? (
        <div className="border-t border-[var(--advo-border)] pt-3">
          <button
            className="flex w-full items-center justify-between gap-2 text-left"
            onClick={() => setHistoryOpen((open) => !open)}
            type="button"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-advo-muted">
              <History className="size-3.5" />
              {t("admin.plans.history.title")}
              <span className="rounded-full bg-advo-surface-soft px-1.5 py-0.5 tabular-nums">
                {older.length}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-advo-blue">
              {historyOpen
                ? t("admin.plans.history.hide")
                : t("admin.plans.history.toggle")}
              <ChevronDown
                className={`size-3.5 transition-transform ${historyOpen ? "rotate-180" : ""}`}
              />
            </span>
          </button>

          {historyOpen ? (
            <ul className="mt-2.5 space-y-2">
              {older.map((version) => (
                <VersionRow
                  key={version.id}
                  onReason={onReason}
                  version={version}
                />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {/* ── Migrations recorded for this code ── */}
      {!isDraft ? <PlanMigrationList planId={plan.id} /> : null}
    </Card>
  );
}

/** A retired version: read-only terms plus the two actions that still make sense. */
function VersionRow({
  version,
  onReason,
}: {
  version: PlanRow;
  onReason: (
    kind: "archive" | "reactivate" | "delete" | "publish",
    plan: PlanRow,
  ) => void;
}) {
  const { t } = useI18n();
  const blocked = references(version) > 0;

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[var(--advo-border)] bg-advo-surface-soft/50 px-3 py-2.5">
      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white font-mono text-[10px] font-bold text-advo-muted ring-1 ring-advo-border">
        {version.version}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-advo-text tabular-nums">
          {t("admin.plans.perPeriod", {
            price: formatTzs(version.priceTzs),
            days: version.periodDays,
          })}
        </p>
        <p className="flex flex-wrap items-center gap-x-1.5 text-[10px] text-advo-muted">
          <span>{formatDateTime(version.createdAt)}</span>
          <span>·</span>
          <span>
            {t("admin.plans.limit.sites", { count: version.maxSites })}
          </span>
          <span>·</span>
          <span>
            {t("admin.plans.limit.devices", { count: version.maxDevices })}
          </span>
          {version.isDemo ? (
            <>
              <span>·</span>
              <span className="font-bold">{t("admin.plans.badge.demo")}</span>
            </>
          ) : null}
        </p>
      </div>
      <StatusChip
        tone={
          version.lifecycle === "DRAFT"
            ? "warning"
            : version.active
              ? "success"
              : "default"
        }
      >
        {version.lifecycle === "DRAFT"
          ? t("admin.plans.badge.draft")
          : version.active
            ? t("admin.plans.badge.published")
            : t("admin.plans.badge.archived")}
      </StatusChip>
      <div className="flex items-center gap-1.5">
        {version.lifecycle === "DRAFT" ? (
          <Button
            onPress={() => onReason("publish", version)}
            size="sm"
            type="button"
            variant="ghost"
          >
            <Rocket className="size-3.5" />
            {t("admin.plans.action.publish")}
          </Button>
        ) : !version.active ? (
          <Button
            onPress={() => onReason("reactivate", version)}
            size="sm"
            type="button"
            variant="ghost"
          >
            <Sparkles className="size-3.5" />
            {t("admin.plans.action.reactivate")}
          </Button>
        ) : (
          <Button
            onPress={() => onReason("archive", version)}
            size="sm"
            type="button"
            variant="ghost"
          >
            <ArchiveRestore className="size-3.5" />
            {t("admin.plans.action.archive")}
          </Button>
        )}
        <Button
          aria-label={`${t("admin.plans.action.delete")} ${t("admin.plans.version", { version: version.version })}`}
          isDisabled={blocked}
          onPress={() => onReason("delete", version)}
          size="sm"
          type="button"
          variant="ghost"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </li>
  );
}

/** Small static chip used for the plan's secondary facts. */
function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--advo-border)] bg-advo-surface-soft/60 px-2.5 py-1 text-[11px] font-semibold text-advo-muted">
      <span className="[&_svg]:size-3">{icon}</span>
      {children}
    </span>
  );
}

/** Compact metric tile used inside a plan card. */
function Mini({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-[var(--advo-border)] bg-advo-surface-soft/60 px-3 py-2">
      <p className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-advo-muted uppercase">
        <span className="[&_svg]:size-3">{icon}</span>
        <span className="truncate">{label}</span>
      </p>
      <p className="mt-0.5 truncate text-sm font-black text-advo-text tabular-nums">
        {value}
      </p>
    </div>
  );
}

/* ───────────────── Archive / reactivate / delete dialog ───────────────── */

/**
 * Plan actions mapped onto the shared audited-reason dialog.
 *
 * Archive and reactivate are reversible, delete is not — so delete gets the danger
 * treatment while the other two stay neutral. The reason is never sent as less than
 * three characters: the API rejects shorter ones anyway.
 */
function PlanReasonDialog({
  target,
  onClose,
  onDone,
}: {
  target: {
    kind: "archive" | "reactivate" | "delete" | "publish";
    plan: PlanRow;
  } | null;
  onClose: () => void;
  onDone: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const plan = target?.plan;
  const name = plan?.name ?? "";

  // The verb doubles as the flash message, so the four actions cannot drift apart.
  const verb =
    target?.kind === "delete"
      ? t("admin.plans.action.delete")
      : target?.kind === "reactivate"
        ? t("admin.plans.action.reactivate")
        : target?.kind === "publish"
          ? t("admin.plans.action.publish")
          : t("admin.plans.action.archive");

  return (
    <ReasonDialog
      labels={{
        title:
          target?.kind === "delete"
            ? t("admin.plans.dialog.deleteTitle", { name })
            : target?.kind === "reactivate"
              ? t("admin.plans.dialog.reactivateTitle", { name })
              : target?.kind === "publish"
                ? t("admin.plans.dialog.publishTitle", { name })
                : t("admin.plans.dialog.archiveTitle", { name }),
        note:
          target?.kind === "delete"
            ? t("admin.plans.dialog.deleteNote")
            : target?.kind === "reactivate"
              ? t("admin.plans.dialog.reactivateNote")
              : target?.kind === "publish"
                ? t("admin.plans.dialog.publishNote")
                : t("admin.plans.dialog.archiveNote"),
        reasonLabel: t("admin.plans.dialog.reason"),
        reasonPlaceholder: t("admin.plans.dialog.reasonPlaceholder"),
        reasonHint: t("admin.plans.dialog.reasonHint"),
        tooShort: t("admin.plans.dialog.reasonTooShort"),
        cancel: t("admin.plans.dialog.cancel"),
        confirm: t("admin.plans.dialog.confirm"),
      }}
      onClose={onClose}
      onSubmit={async (reason) => {
        if (!target || !plan) return;
        if (target.kind === "delete") {
          // The API client's `del` cannot carry a body, and the reason must be audited.
          await api.request(`/admin/plans/${plan.id}`, {
            method: "DELETE",
            body: JSON.stringify({ reason }),
          });
        } else if (target.kind === "publish") {
          // Publishing runs the same feature validator server-side; a refused publish
          // throws before anything becomes sellable.
          await api.post(`/admin/plans/${plan.id}/publish`, { reason });
          await onDone(
            t("admin.plans.publishSuccess", {
              name: plan.name,
              version: plan.version,
            }),
          );
          return;
        } else {
          await api.post(`/admin/plans/${plan.id}/active`, {
            active: target.kind === "reactivate",
            reason,
          });
        }
        await onDone(`${verb} — ${plan.name}`);
      }}
      open={target !== null}
      summary={
        plan ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--advo-border)] bg-advo-surface-soft/60 px-3.5 py-2.5">
            <div>
              <p className="text-sm font-black text-advo-text">{plan.name}</p>
              <p className="font-mono text-[10px] text-advo-muted">
                {plan.code} ·{" "}
                {t("admin.plans.version", { version: plan.version })}
              </p>
            </div>
            <p className="text-sm font-bold text-advo-text tabular-nums">
              {t("admin.plans.perPeriod", {
                price: formatTzs(plan.priceTzs),
                days: plan.periodDays,
              })}
            </p>
          </div>
        ) : null
      }
      tone={target?.kind === "delete" ? "danger" : "primary"}
    />
  );
}
