"use client";

import { useEffect, useState, type ReactNode } from "react";
import { formatTzs } from "@advo/api-client";
import type { PlanLimits, PlanTier } from "@advo/contracts";
import {
  applyPlanType,
  commercialPromiseForPlanType,
  planTier,
} from "@advo/contracts";
import { Button, Modal, useOverlayState } from "@heroui/react";
import { Notice, StatusChip } from "@advo/ui";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Coins,
  FileText,
  Hash,
  Infinity as InfinityIcon,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  PlanFeatureEditor,
  planDraftFrom,
  planIssues,
  type PlanDraft,
} from "@/features/admin/plan-features";
import { api } from "@/lib/api";
import { toInt, useAction } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { PlanRow } from "./plans";

const PLAN_FORM_STEPS = ["identity", "pricing", "features", "launch"] as const;
type PlanFormStep = (typeof PLAN_FORM_STEPS)[number];

const PLAN_STEP_LABEL: Record<
  PlanFormStep,
  | "admin.plans.form.step.identity"
  | "admin.plans.form.step.pricing"
  | "admin.plans.form.step.features"
  | "admin.plans.form.step.launch"
> = {
  identity: "admin.plans.form.step.identity",
  pricing: "admin.plans.form.step.pricing",
  features: "admin.plans.form.step.features",
  launch: "admin.plans.form.step.launch",
};

const PLAN_STEP_LEAD: Record<
  PlanFormStep,
  | "admin.plans.form.step.identityLead"
  | "admin.plans.form.step.pricingLead"
  | "admin.plans.form.step.featuresLead"
  | "admin.plans.form.step.launchLead"
> = {
  identity: "admin.plans.form.step.identityLead",
  pricing: "admin.plans.form.step.pricingLead",
  features: "admin.plans.form.step.featuresLead",
  launch: "admin.plans.form.step.launchLead",
};

type PlanFormValues = {
  code: string;
  name: string;
  description: string;
  priceTzs: string;
  periodDays: string;
  trialDays: string;
  trialEligible: boolean;
  isDemo: boolean;
  priceFrom: boolean;
  tierKey: string;
  /** `""` = the plan is not part of the capacity × type grid. */
  planType: "" | "PARTNER" | "INDEPENDENT";
};

function planFormValuesFrom(plan: PlanRow | null): PlanFormValues {
  return {
    code: plan?.code ?? "",
    name: plan?.name ?? "",
    description: plan?.description ?? "",
    priceTzs: plan?.priceTzs ?? "",
    periodDays: String(plan?.periodDays ?? 30),
    trialDays: plan?.trialDays != null ? String(plan.trialDays) : "",
    trialEligible: plan?.trialEligible ?? false,
    isDemo: plan?.isDemo ?? false,
    priceFrom: plan?.priceFrom ?? false,
    tierKey: plan?.tierKey ?? "",
    planType:
      plan?.planType === "PARTNER" || plan?.planType === "INDEPENDENT"
        ? plan.planType
        : "",
  };
}

function limitText(value: number | null): string {
  return value === null ? "∞" : String(value);
}

/**
 * The plan wizard: four short steps on the left, the catalog card being built
 * on the right. The preview is the point of the layout — an admin edits terms
 * until the card a reseller will see reads right.
 */
export function PlanFormModal({
  open,
  plan,
  tiers,
  onClose,
  onSaved,
}: {
  open: boolean;
  plan: PlanRow | null;
  tiers: readonly PlanTier[];
  onClose: () => void;
  onSaved: (message: string) => Promise<void> | void;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [done, setDone] = useState(false);
  const [step, setStep] = useState<PlanFormStep>("identity");
  const [stepError, setStepError] = useState<string | null>(null);
  const [values, setValues] = useState<PlanFormValues>(() =>
    planFormValuesFrom(plan),
  );
  /**
   * The plan version's feature configuration, held as one draft.
   *
   * It is state rather than form fields because it is nested JSON: the feature
   * editor writes whole objects (`setPlacement`), which `FormData` cannot express.
   */
  const [draft, setDraft] = useState<PlanDraft>(() => planDraftFrom(plan));

  const save = useAction(async () => {
    const payload = {
      code: values.code.trim().toLowerCase(),
      name: values.name.trim(),
      description: values.description.trim(),
      priceTzs: values.priceTzs,
      periodDays: toInt(values.periodDays),
      trialEligible: values.trialEligible,
      trialDays: toInt(values.trialDays),
      isDemo: values.isDemo,
      priceFrom: values.priceFrom,
      tierKey: values.tierKey || null,
      planType: values.planType || null,
      // The feature payload owns the limits, so the legacy columns are left out
      // and cannot drift away from what the portal actually enforces.
      features: draft.features,
      commercialPromise: draft.commercialPromise,
      lifecycle: draft.lifecycle,
    };
    if (plan) {
      await api.put(`/admin/plans/${plan.id}`, payload);
      await onSaved(t("admin.plans.form.successEdit"));
    } else {
      await api.post("/admin/plans", payload);
      await onSaved(t("admin.plans.form.successCreate"));
    }
    setDone(true);
  });

  const resetError = save.setError;
  const planId = plan?.id;
  // Reopening (or switching plan) must not show the previous run's result, error
  // or feature draft. Keyed on the id so a background reload cannot clobber an edit.
  useEffect(() => {
    if (open) {
      setDone(false);
      setStep("identity");
      setStepError(null);
      resetError(null);
      setValues(planFormValuesFrom(plan));
      setDraft(planDraftFrom(plan));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, planId, resetError]);

  function close() {
    setDone(false);
    setStep("identity");
    setStepError(null);
    save.setError(null);
    onClose();
  }

  function patch<K extends keyof PlanFormValues>(
    key: K,
    value: PlanFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setStepError(null);
  }

  /**
   * Picking a tier uses its capacity as the draft's starting point.
   *
   * The plan owns its limits, so a tier only seeds a new draft (or one the admin
   * has not tuned yet); it never overwrites capacity already chosen here.
   */
  function patchTier(tierKey: string) {
    const previous = planTier(values.tierKey, tiers) ?? null;
    const next = planTier(tierKey, tiers);
    const untouched =
      previous === null ||
      (draft.features.limits.sites === previous.limits.sites &&
        draft.features.limits.devices === previous.limits.devices &&
        draft.features.limits.wifi_packages_per_site ===
          previous.limits.wifi_packages_per_site);
    patch("tierKey", tierKey);
    if (next && (plan === null || untouched)) {
      setDraft((prev) => ({
        ...prev,
        features: { ...prev.features, limits: { ...next.limits } },
      }));
    }
  }

  /**
   * Switching the commercial option rewrites only the advertising axis.
   *
   * Branding, card styles, payments and limits are untouched on purpose: the two
   * options of a tier must sell exactly the same management tools.
   */
  function patchPlanType(next: string) {
    const planType =
      next === "PARTNER" || next === "INDEPENDENT"
        ? (next as "PARTNER" | "INDEPENDENT")
        : "";
    patch("planType", planType);
    if (!planType) return;
    setDraft((prev) => ({
      ...prev,
      features: applyPlanType(prev.features, planType),
      commercialPromise: commercialPromiseForPlanType(planType),
    }));
  }

  function validateStep(current: PlanFormStep): string | null {
    if (current === "identity") {
      const code = values.code.trim();
      if (!code) return t("admin.plans.form.code");
      if (!/^[a-zA-Z0-9-]+$/.test(code)) return t("admin.plans.form.codeHint");
      if (!values.name.trim()) return t("admin.plans.form.name");
      return null;
    }
    if (current === "pricing") {
      const price = Number(values.priceTzs);
      const days = Number(values.periodDays);
      if (!Number.isFinite(price) || price < 1)
        return t("admin.plans.form.priceHint");
      if (!Number.isFinite(days) || days < 1 || days > 366)
        return t("admin.plans.form.periodDaysHint");
      return null;
    }
    if (current === "features") {
      const issues = planIssues(draft.features, draft.commercialPromise, {
        planType: values.planType || null,
        tierKey: values.tierKey || null,
        tiers,
      });
      return issues[0]?.message ?? null;
    }
    if (values.trialEligible) {
      const days = Number(values.trialDays);
      if (!Number.isFinite(days) || days < 1 || days > 90)
        return t("admin.plans.form.trialDaysHint");
    }
    return null;
  }

  function goNext() {
    const error = validateStep(step);
    if (error) {
      setStepError(error);
      return;
    }
    const index = PLAN_FORM_STEPS.indexOf(step);
    if (index < PLAN_FORM_STEPS.length - 1) {
      setStepError(null);
      setStep(PLAN_FORM_STEPS[index + 1]!);
    }
  }

  function goBack() {
    const index = PLAN_FORM_STEPS.indexOf(step);
    if (index > 0) {
      setStepError(null);
      setStep(PLAN_FORM_STEPS[index - 1]!);
    }
  }

  async function submit() {
    const error = validateStep("launch");
    if (error) {
      setStepError(error);
      return;
    }
    await save.run();
  }

  // A live plan with subscribers cannot be rewritten in place, so say so before saving.
  const references = plan
    ? plan._count.subscriptions + plan._count.invoices
    : 0;
  const willVersion = plan !== null && references > 0;
  const title = plan
    ? t("admin.plans.form.titleEdit", { name: plan.name })
    : t("admin.plans.form.titleCreate");
  const stepIndex = PLAN_FORM_STEPS.indexOf(step);
  const pricePreview = Number(values.priceTzs);
  const periodPreview = Number(values.periodDays);
  const priceValid =
    Number.isFinite(pricePreview) &&
    pricePreview > 0 &&
    Number.isFinite(periodPreview) &&
    periodPreview > 0;
  const previewPrice = priceValid
    ? t("admin.plans.form.preview", {
        price: formatTzs(String(Math.round(pricePreview))),
        days: Math.round(periodPreview),
      })
    : "—";
  const previewName =
    values.name.trim() || t("admin.plans.form.previewEmpty");
  const previewCode = values.code.trim().toLowerCase() || "plan-code";
  const tier = planTier(values.tierKey, tiers);
  const planTypeLabel =
    values.planType === "PARTNER"
      ? t("reseller.subscription.catalog.partner.title")
      : values.planType === "INDEPENDENT"
        ? t("reseller.subscription.catalog.independent.title")
        : null;
  const headerChip = plan
    ? plan.lifecycle === "DRAFT"
      ? { tone: "warning" as const, label: t("admin.plans.badge.draft") }
      : plan.active
        ? { tone: "success" as const, label: t("admin.plans.badge.published") }
        : { tone: "default" as const, label: t("admin.plans.badge.archived") }
    : null;

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog className="flex max-h-[92vh] w-[min(96vw,64rem)] max-w-5xl flex-col overflow-hidden !bg-advo-card !text-advo-text [color-scheme:dark]">
            <Modal.Header className="relative shrink-0 border-b border-[#E6EBF2] bg-advo-card px-6 pt-5 pb-4">
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-1"
                style={{
                  background:
                    "linear-gradient(90deg, #1B5EA4 0%, #1B5EA4 55%, #FBA102 78%, #F16304 100%)",
                }}
              />
              <div className="flex items-start justify-between gap-3 pr-8">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#526174]">
                    {t("admin.plans.title")}
                  </p>
                  <Modal.Heading className="mt-0.5 truncate !text-xl font-black tracking-tight text-advo-text">
                    {title}
                  </Modal.Heading>
                  <p className="mt-1 text-xs leading-relaxed text-[#526174]">
                    {plan
                      ? t("admin.plans.form.descriptionEdit")
                      : t("admin.plans.form.descriptionCreate")}
                  </p>
                </div>
                {headerChip ? (
                  <StatusChip tone={headerChip.tone}>
                    {headerChip.label}
                  </StatusChip>
                ) : null}
              </div>

              <ol className="mt-4 flex items-center gap-1.5">
                {PLAN_FORM_STEPS.map((key, index) => {
                  const active = index === stepIndex;
                  const complete = index < stepIndex;
                  return (
                    <li
                      className="flex min-w-0 flex-1 items-center gap-1.5"
                      key={key}
                    >
                      <button
                        aria-current={active ? "step" : undefined}
                        className={`flex min-w-0 items-center gap-1.5 rounded-full px-1.5 py-1 text-[11px] font-semibold transition ${
                          complete
                            ? "text-[#1B5EA4] hover:bg-[#1B5EA4]/8"
                            : active
                              ? "text-[#18212F]"
                              : "text-[#8A97A8]"
                        }`}
                        disabled={!complete}
                        onClick={() => {
                          setStepError(null);
                          setStep(key);
                        }}
                        type="button"
                      >
                        <span
                          className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                            complete
                              ? "bg-advo-blue text-white"
                              : active
                                ? "bg-advo-gold text-[#241C12]"
                                : "bg-advo-surface-soft text-advo-muted"
                          }`}
                        >
                          {complete ? (
                            <Check className="size-3" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <span className="hidden truncate sm:inline">
                          {t(PLAN_STEP_LABEL[key])}
                        </span>
                      </button>
                      {index < PLAN_FORM_STEPS.length - 1 ? (
                        <span
                          aria-hidden
                          className={`h-px flex-1 rounded ${
                            complete ? "bg-[#1B5EA4]/40" : "bg-[#E6EBF2]"
                          }`}
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </Modal.Header>

            <Modal.Body className="min-h-0 flex-1 overflow-y-auto bg-advo-card px-0 py-0">
              {done ? (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-[#EAF6EF] text-[#2F7D4F]">
                    <CheckCircle2 className="size-6" />
                  </span>
                  <p className="text-base font-black text-[#18212F]">
                    {plan
                      ? t("admin.plans.form.successEdit")
                      : t("admin.plans.form.successCreate")}
                  </p>
                  <p className="max-w-sm text-xs leading-relaxed text-[#526174]">
                    {t("admin.plans.form.previewHint")}
                  </p>
                </div>
              ) : (
                <div className="grid lg:grid-cols-[minmax(0,1fr)_19rem]">
                  <div className="min-w-0 px-6 py-5">
                    <div className="space-y-1">
                      <h3 className="text-sm font-black tracking-tight text-[#18212F]">
                        {t(PLAN_STEP_LABEL[step])}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#526174]">
                        {t(PLAN_STEP_LEAD[step])}
                      </p>
                    </div>

                    <div
                      className="mt-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-2 duration-200"
                      key={step}
                    >
                      {step === "identity" ? (
                        <div className="space-y-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <SmartField
                              hint={t("admin.plans.form.codeHint")}
                              icon={<Hash />}
                              label={t("admin.plans.form.code")}
                              mono
                              name="planCode"
                              onChange={(v) => patch("code", v)}
                              placeholder={t(
                                "admin.plans.form.codePlaceholder",
                              )}
                              required
                              value={values.code}
                            />
                            <SmartField
                              icon={<Tag />}
                              label={t("admin.plans.form.name")}
                              name="planName"
                              onChange={(v) => patch("name", v)}
                              placeholder={t(
                                "admin.plans.form.namePlaceholder",
                              )}
                              required
                              value={values.name}
                            />
                          </div>
                          <SmartField
                            hint={t("admin.plans.form.descriptionHint")}
                            icon={<FileText />}
                            label={t("admin.plans.form.descriptionLabel")}
                            maxLength={200}
                            multiline
                            name="planDescription"
                            onChange={(v) => patch("description", v)}
                            placeholder={t(
                              "admin.plans.form.descriptionPlaceholder",
                            )}
                            value={values.description}
                          />

                          <div className="rounded-2xl border border-[#E6EBF2] bg-[#FAFBFD] p-4">
                            <p className="text-xs font-bold text-[#18212F]">
                              {t("admin.plans.form.catalogPlacement")}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#526174]">
                              {t("admin.plans.form.tierHint")}
                            </p>
                            <div className="mt-3 grid gap-4 sm:grid-cols-2">
                              <SmartSelect
                                icon={<Layers />}
                                label={t("admin.plans.form.tier")}
                                name="planTier"
                                onChange={patchTier}
                                options={[
                                  {
                                    value: "",
                                    label: t("admin.plans.form.tierNone"),
                                  },
                                  // New plans may only pick an active tier; an
                                  // existing plan keeps its own tier visible after
                                  // deactivation.
                                  ...tiers
                                    .filter(
                                      (option) =>
                                        option.active ||
                                        option.key === values.tierKey,
                                    )
                                    .map((option) => ({
                                      value: option.key,
                                      label: option.label,
                                    })),
                                ]}
                                value={values.tierKey}
                              />
                              <SmartSelect
                                hint={t("admin.plans.form.planTypeHint")}
                                icon={<Tag />}
                                label={t("admin.plans.form.planType")}
                                name="planType"
                                onChange={patchPlanType}
                                options={[
                                  {
                                    value: "",
                                    label: t("admin.plans.form.planTypeNone"),
                                  },
                                  {
                                    value: "PARTNER",
                                    label: t(
                                      "reseller.subscription.catalog.partner.title",
                                    ),
                                  },
                                  {
                                    value: "INDEPENDENT",
                                    label: t(
                                      "reseller.subscription.catalog.independent.title",
                                    ),
                                  },
                                ]}
                                value={values.planType}
                              />
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {step === "pricing" ? (
                        <div className="space-y-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <SmartField
                              hint={t("admin.plans.form.priceHint")}
                              icon={<Coins />}
                              label={t("admin.plans.form.price")}
                              min={1}
                              name="planPrice"
                              onChange={(v) => patch("priceTzs", v)}
                              type="number"
                              value={values.priceTzs}
                            />
                            <SmartField
                              hint={t("admin.plans.form.periodDaysHint")}
                              icon={<CalendarClock />}
                              label={t("admin.plans.form.periodDays")}
                              max={366}
                              min={1}
                              name="planPeriodDays"
                              onChange={(v) => patch("periodDays", v)}
                              type="number"
                              value={values.periodDays}
                            />
                          </div>
                          <div className="overflow-hidden rounded-2xl border border-[#E6EBF2] bg-gradient-to-br from-[#F7F9FC] via-white to-[#FFF8EE] p-4">
                            <p className="text-xs font-bold text-[#18212F]">
                              {t("admin.plans.form.previewTitle")}
                            </p>
                            <p className="mt-1 text-lg font-black tracking-tight text-[#1B5EA4] tabular-nums">
                              {previewPrice}
                            </p>
                          </div>
                          <SmartToggle
                            checked={values.priceFrom}
                            description={t("admin.plans.form.priceFromHint")}
                            label={t("admin.plans.form.priceFrom")}
                            onChange={(checked) => patch("priceFrom", checked)}
                          />
                        </div>
                      ) : null}

                      {step === "features" ? (
                        <PlanFeatureEditor draft={draft} onChange={setDraft} />
                      ) : null}

                      {step === "launch" ? (
                        <div className="space-y-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <SmartField
                              disabled={!values.trialEligible}
                              hint={t("admin.plans.form.trialDaysHint")}
                              icon={<Sparkles />}
                              label={t("admin.plans.form.trialDays")}
                              max={90}
                              min={1}
                              name="planTrialDays"
                              onChange={(v) => patch("trialDays", v)}
                              type="number"
                              value={values.trialDays}
                            />
                            <div className="flex flex-col gap-2">
                              <SmartToggle
                                checked={values.trialEligible}
                                label={t("admin.plans.form.trialEligible")}
                                onChange={(checked) =>
                                  patch("trialEligible", checked)
                                }
                              />
                              <SmartToggle
                                checked={values.isDemo}
                                description={t("admin.plans.form.isDemoHint")}
                                label={t("admin.plans.form.isDemo")}
                                onChange={(checked) =>
                                  patch("isDemo", checked)
                                }
                              />
                            </div>
                          </div>

                          <div className="rounded-2xl border border-[#E6EBF2] bg-[#FAFBFD] px-4 py-2">
                            <p className="pt-2 text-xs font-bold text-[#18212F]">
                              {t("admin.plans.form.reviewTitle")}
                            </p>
                            <p className="text-[11px] leading-snug text-[#526174]">
                              {t("admin.plans.form.reviewHint")}
                            </p>
                            <dl className="mt-2 divide-y divide-[#E6EBF2]">
                              <SummaryRow
                                label={t("admin.plans.form.name")}
                                value={previewName}
                              />
                              <SummaryRow
                                label={t("admin.plans.form.code")}
                                mono
                                value={previewCode}
                              />
                              <SummaryRow
                                label={t("admin.plans.form.price")}
                                value={previewPrice}
                              />
                              <SummaryRow
                                label={t("admin.plans.form.tier")}
                                value={
                                  tier?.label ?? t("admin.plans.form.tierNone")
                                }
                              />
                              <SummaryRow
                                label={t("admin.plans.form.planType")}
                                value={
                                  planTypeLabel ??
                                  t("admin.plans.form.planTypeNone")
                                }
                              />
                              <SummaryRow
                                label={t("admin.plans.form.trialEligible")}
                                value={
                                  values.trialEligible
                                    ? t("admin.plans.trial.days", {
                                        days: Number(values.trialDays) || 0,
                                      })
                                    : t("admin.plans.trial.none")
                                }
                              />
                            </dl>
                          </div>

                          <Notice tone={willVersion ? "warning" : "accent"}>
                            {willVersion && plan
                              ? t("admin.plans.form.willVersion", {
                                  count: references,
                                })
                              : t("admin.plans.form.willReplace")}
                          </Notice>
                        </div>
                      ) : null}
                    </div>

                    {stepError ? (
                      <div className="mt-4" role="alert">
                        <Notice tone="danger">{stepError}</Notice>
                      </div>
                    ) : null}
                    {save.error ? (
                      <div className="mt-4" role="alert">
                        <Notice tone="danger">{save.error}</Notice>
                      </div>
                    ) : null}
                  </div>

                  <aside className="hidden border-l border-[#E6EBF2] bg-[#FAFBFD] px-5 py-5 lg:block">
                    <div className="sticky top-0">
                      <PlanPreviewCard
                        adFree={draft.commercialPromise === "ad_free"}
                        code={previewCode}
                        limits={draft.features.limits}
                        name={previewName}
                        planTypeLabel={planTypeLabel}
                        price={previewPrice}
                        priceFrom={values.priceFrom}
                        tierLabel={tier?.label ?? null}
                      />
                    </div>
                  </aside>
                </div>
              )}
            </Modal.Body>

            <Modal.Footer className="shrink-0 border-t border-[#E6EBF2] bg-advo-card px-6 py-3">
              {done ? (
                <div className="flex w-full justify-end">
                  <Button onPress={close} type="button" variant="primary">
                    {t("admin.plans.form.done")}
                  </Button>
                </div>
              ) : (
                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {stepIndex > 0 ? (
                      <Button onPress={goBack} type="button" variant="ghost">
                        <ChevronLeft className="size-4" />
                        {t("admin.plans.form.step.back")}
                      </Button>
                    ) : (
                      <Button onPress={close} type="button" variant="ghost">
                        {t("admin.plans.form.cancel")}
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="hidden text-[11px] font-semibold text-[#526174] sm:block">
                      {t("admin.plans.form.step.of", {
                        current: stepIndex + 1,
                        total: PLAN_FORM_STEPS.length,
                      })}
                    </span>
                    {step === "launch" ? (
                      <Button
                        isDisabled={save.pending}
                        onPress={() => void submit()}
                        type="button"
                        variant="primary"
                      >
                        {plan ? (
                          <Pencil className="size-4" />
                        ) : (
                          <Plus className="size-4" />
                        )}
                        {save.pending
                          ? "…"
                          : plan
                            ? t("admin.plans.form.submitEdit")
                            : t("admin.plans.form.submitCreate")}
                      </Button>
                    ) : (
                      <Button onPress={goNext} type="button" variant="primary">
                        {t("admin.plans.form.step.next")}
                        <ArrowRight className="size-4" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </Modal.Footer>
            <Modal.CloseTrigger aria-label={t("admin.plans.form.cancel")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

/** The card a reseller sees in the catalog, built as the admin types. */
function PlanPreviewCard({
  name,
  code,
  price,
  priceFrom,
  tierLabel,
  planTypeLabel,
  adFree,
  limits,
}: {
  name: string;
  code: string;
  price: string;
  priceFrom: boolean;
  tierLabel: string | null;
  planTypeLabel: string | null;
  adFree: boolean;
  limits: PlanLimits;
}) {
  const { t } = useI18n();
  return (
    <div>
      <p className="text-[11px] font-semibold text-[#526174]">
        {t("admin.plans.form.previewTitle")}
      </p>
      <div className="mt-2 rounded-2xl border border-[#DFE5EC] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex items-start gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#1B5EA4]/10 text-[#1B5EA4]">
            <Layers className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-black tracking-tight text-[#18212F]">
              {name}
            </p>
            <p className="truncate font-mono text-[10px] text-[#526174]">
              {code}
            </p>
          </div>
        </div>

        <p className="mt-3 text-base font-black tracking-tight text-[#1B5EA4] tabular-nums">
          {price}
        </p>
        {priceFrom ? (
          <p className="mt-0.5 text-[10px] font-semibold text-[#8A6A1F]">
            {t("admin.plans.form.priceFrom")}
          </p>
        ) : null}

        <div className="mt-2.5 flex flex-wrap gap-1">
          {tierLabel ? (
            <StatusChip tone="default">{tierLabel}</StatusChip>
          ) : null}
          {planTypeLabel ? (
            <StatusChip tone="accent">{planTypeLabel}</StatusChip>
          ) : null}
          {adFree ? (
            <StatusChip tone="success">
              {t("admin.plans.promise.ad_free")}
            </StatusChip>
          ) : null}
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-[#F5F7FA] px-2 py-2 text-center">
          <PreviewFact
            label={t("admin.plans.metric.sites")}
            value={limitText(limits.sites)}
          />
          <PreviewFact
            label={t("admin.plans.metric.devices")}
            value={
              limits.devices === null ? (
                <InfinityIcon className="mx-auto size-3.5" />
              ) : (
                limits.devices
              )
            }
          />
          <PreviewFact
            label={t("admin.plans.form.maxPackages")}
            value={limitText(limits.wifi_packages_per_site)}
          />
        </dl>
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-[#526174]">
        {t("admin.plans.form.previewHint")}
      </p>
    </div>
  );
}

function PreviewFact({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[9px] font-semibold text-[#526174]">
        {label}
      </dt>
      <dd className="text-xs font-black text-[#18212F] tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt className="text-[11px] font-medium text-[#526174]">{label}</dt>
      <dd
        className={`max-w-[60%] text-right text-xs font-semibold text-[#18212F] ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

/** Labelled input with a leading icon; `multiline` renders a textarea. */
function SmartField({
  label,
  hint,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  mono,
  min,
  max,
  maxLength,
  name,
  required,
  disabled,
  multiline,
}: {
  label: string;
  hint?: string;
  icon: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "number";
  mono?: boolean;
  min?: number;
  max?: number;
  maxLength?: number;
  name: string;
  required?: boolean;
  disabled?: boolean;
  multiline?: boolean;
}) {
  const inputClass = `w-full rounded-xl border border-[#DFE5EC] bg-white py-2.5 pr-3 pl-10 text-sm text-[#18212F] outline-none transition placeholder:text-[#A3ADBB] focus:border-[#1B5EA4] focus:ring-2 focus:ring-[#1B5EA4]/15 disabled:cursor-not-allowed disabled:bg-[#F7F9FC] disabled:text-[#526174] ${
    mono ? "font-mono" : ""
  }`;
  return (
    <div className="space-y-1.5">
      <label
        className="block text-xs font-semibold text-[#18212F]"
        htmlFor={name}
      >
        {label}
        {required ? <span className="ml-0.5 text-[#B42318]">*</span> : null}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#526174] [&_svg]:size-4">
          {icon}
        </span>
        {multiline ? (
          <textarea
            aria-required={required || undefined}
            className={`${inputClass} min-h-[5.5rem] resize-y pt-2.5`}
            disabled={disabled}
            id={name}
            maxLength={maxLength}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            value={value}
          />
        ) : (
          <input
            aria-required={required || undefined}
            className={inputClass}
            disabled={disabled}
            id={name}
            max={max}
            maxLength={maxLength}
            min={min}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            type={type}
            value={value}
          />
        )}
      </div>
      {hint ? (
        <p className="text-[11px] leading-snug text-[#526174]">{hint}</p>
      ) : null}
    </div>
  );
}

/** Labelled dropdown matching {@link SmartField}'s visual language. */
function SmartSelect({
  label,
  hint,
  icon,
  value,
  onChange,
  options,
  name,
}: {
  label: string;
  hint?: string;
  icon: ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  name: string;
}) {
  return (
    <div className="space-y-1.5">
      <label
        className="block text-xs font-semibold text-[#18212F]"
        htmlFor={name}
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#526174] [&_svg]:size-4">
          {icon}
        </span>
        <select
          className="w-full appearance-none rounded-xl border border-[#DFE5EC] bg-white py-2.5 pr-9 pl-10 text-sm font-semibold text-[#18212F] outline-none transition focus:border-[#1B5EA4] focus:ring-2 focus:ring-[#1B5EA4]/15"
          id={name}
          onChange={(e) => onChange(e.target.value)}
          value={value}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-[#526174]" />
      </div>
      {hint ? (
        <p className="text-[11px] leading-snug text-[#526174]">{hint}</p>
      ) : null}
    </div>
  );
}

/** Toggle row: whole surface is the target, with an optional explanation. */
function SmartToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      aria-pressed={checked}
      className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
        checked
          ? "border-[#1B5EA4]/40 bg-[#F3F8FF]"
          : "border-[#DFE5EC] bg-white hover:border-[#1B5EA4]/25"
      }`}
      onClick={() => onChange(!checked)}
      type="button"
    >
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-[#18212F]">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-[11px] leading-snug text-[#526174]">
            {description}
          </span>
        ) : null}
      </span>
      <span
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition ${
          checked ? "bg-[#1B5EA4]" : "bg-[#CBD5E1]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </span>
    </button>
  );
}
