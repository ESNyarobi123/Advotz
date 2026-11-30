"use client";

import { useMemo, useState } from "react";
import { Button, Card, Input, Modal, useOverlayState } from "@heroui/react";
import { AdvoKpi, Notice, StatusChip } from "@advo/ui";
import { formatDateTime, formatTzs } from "@advo/api-client";
import type {
  AdPartnerCodeRow,
  AdPartnerCommissionState,
  AdPartnerCommissionView,
  AdPartnerPolicyView,
  AdPartnerSummary,
} from "@advo/contracts";
import { HandCoins, Plus, Search, Trash2, Wallet } from "lucide-react";
import {
  Field,
  PageHero,
  ResourceView,
  SectionHeader,
  SelectField,
} from "@/features/common/components";
import { ReasonDialog } from "@/features/common/reason-dialog";
import type { AdProductRow } from "@/features/admin/ads-pricing";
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

/**
 * Referral commissions for Advo Partners.
 *
 * A partner is a reseller with an advertising referral code. The policy decides
 * the share per product; the commission is held until the campaign has run and
 * reversed automatically if the advertiser is refunded.
 */
export function AdminPartnerCommissionsScreen() {
  const { t } = useI18n();
  const [days, setDays] = useState(90);
  const [stateFilter, setStateFilter] = useState<"" | AdPartnerCommissionState>(
    "",
  );
  const summary = useResource<AdPartnerSummary>("/admin/ad-partner-summary");
  const policies = useResource<AdPartnerPolicyView[]>(
    "/admin/ad-partner-policies",
  );
  const codes = useResource<AdPartnerCodeRow[]>("/admin/ad-partners");
  const products = useResource<AdProductRow[]>("/admin/ad-products");
  const commissions = useResource<AdPartnerCommissionView[]>(
    `/admin/ad-partner-commissions?days=${days}${stateFilter ? `&state=${stateFilter}` : ""}`,
  );

  const [policyTarget, setPolicyTarget] = useState<
    AdPartnerPolicyView | null | undefined
  >(undefined);
  const [deleteTarget, setDeleteTarget] = useState<AdPartnerPolicyView | null>(
    null,
  );
  const [flash, setFlash] = useState<string | null>(null);

  async function refresh() {
    await Promise.all([
      policies.reload(),
      summary.reload(),
      codes.reload(),
      commissions.reload(),
    ]);
  }

  const partnerOptions = useMemo(
    () =>
      (codes.data ?? []).map((row) => ({
        value: row.resellerId,
        label: row.businessName,
      })),
    [codes.data],
  );

  return (
    <div className="mx-auto max-w-[1500px] space-y-5 pb-4">
      <PageHero
        actions={
          <Button
            onPress={() => setPolicyTarget(null)}
            size="sm"
            type="button"
            variant="primary"
          >
            <Plus className="size-4" />
            {t("admin.partnerCommissions.policy.create")}
          </Button>
        }
        description={t("admin.partnerCommissions.description")}
        eyebrow={t("admin.partnerCommissions.eyebrow")}
        icon={<HandCoins />}
        iconTone="gold"
        title={t("admin.partnerCommissions.title")}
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
          hint={t("admin.partnerCommissions.pendingHint")}
          icon={<HandCoins />}
          iconTone="gold"
          label={t("admin.partnerCommissions.pending")}
          value={formatTzs(summary.data?.pendingTzs ?? "0")}
        />
        <AdvoKpi
          hint={t("admin.partnerCommissions.availableHint")}
          icon={<Wallet />}
          iconTone="success"
          label={t("admin.partnerCommissions.available")}
          value={formatTzs(summary.data?.availableTzs ?? "0")}
        />
        <AdvoKpi
          hint={t("admin.partnerCommissions.reversedHint")}
          icon={<Trash2 />}
          iconTone="danger"
          label={t("admin.partnerCommissions.reversed")}
          value={formatTzs(summary.data?.reversedTzs ?? "0")}
        />
        <AdvoKpi
          hint={t("admin.partnerCommissions.partnersHint")}
          icon={<HandCoins />}
          iconTone="violet"
          label={t("admin.partnerCommissions.partners")}
          value={summary.data?.partners ?? 0}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
          <SectionHeader
            icon={<HandCoins />}
            iconTone="gold"
            title={t("admin.partnerCommissions.policiesTitle")}
          />
          <ResourceView resource={policies}>
            {(rows) =>
              rows.length === 0 ? (
                <Notice tone="warning">
                  {t("admin.partnerCommissions.noPolicies")}
                </Notice>
              ) : (
                <ul className="space-y-2">
                  {rows.map((policy) => (
                    <li
                      className="rounded-xl border border-advo-border p-3"
                      key={policy.id}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-advo-text">
                            {policy.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-advo-muted">
                            {t("admin.partnerCommissions.policy.scope", {
                              partner:
                                policy.partnerName ??
                                t("admin.partnerCommissions.allPartners"),
                              product:
                                policy.productName ??
                                t("admin.partnerCommissions.allProducts"),
                            })}
                          </p>
                        </div>
                        <StatusChip
                          tone={policy.active ? "success" : "default"}
                        >
                          {policy.active
                            ? t("admin.partnerCommissions.policy.active")
                            : t("admin.partnerCommissions.policy.inactive")}
                        </StatusChip>
                      </div>
                      <p className="mt-1.5 flex flex-wrap gap-2 text-[11px] text-advo-muted">
                        <span className="rounded-full bg-advo-gold-soft px-2 py-0.5 font-bold text-[#b15f00]">
                          {policy.mode === "PERCENTAGE"
                            ? t("admin.partnerCommissions.policy.percent", {
                                value: (
                                  (policy.basisPoints ?? 0) / 100
                                ).toFixed(1),
                              })
                            : formatTzs(policy.fixedTzs)}
                        </span>
                        <span className="rounded-full border border-advo-border px-2 py-0.5 font-semibold">
                          {t("admin.partnerCommissions.policy.hold", {
                            count: policy.holdDays,
                          })}
                        </span>
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Button
                          onPress={() => setPolicyTarget(policy)}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          {t("admin.partnerCommissions.policy.edit")}
                        </Button>
                        <Button
                          onPress={() => setDeleteTarget(policy)}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          <Trash2 className="size-3.5" />
                          {t("admin.partnerCommissions.policy.delete")}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )
            }
          </ResourceView>
        </Card>

        <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
          <SectionHeader
            icon={<HandCoins />}
            iconTone="violet"
            title={t("admin.partnerCommissions.codesTitle")}
          />
          <p className="text-xs text-advo-muted">
            {t("admin.partnerCommissions.codesHint")}
          </p>
          <ResourceView resource={codes}>
            {(rows) => <PartnerCodeList rows={rows} onSaved={refresh} />}
          </ResourceView>
        </Card>
      </div>

      <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <SectionHeader
            icon={<HandCoins />}
            iconTone="gold"
            title={t("admin.partnerCommissions.commissionsTitle")}
          />
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-[11px] font-bold text-advo-muted">
              {t("admin.partnerCommissions.stateLabel")}
              <select
                className="mt-1 block rounded-xl border border-advo-border bg-white px-3 py-1.5 text-xs font-semibold text-advo-text"
                onChange={(e) =>
                  setStateFilter(
                    e.target.value as "" | AdPartnerCommissionState,
                  )
                }
                value={stateFilter}
              >
                <option value="">
                  {t("admin.partnerCommissions.state.all")}
                </option>
                {(Object.keys(STATE_KEY) as AdPartnerCommissionState[]).map(
                  (state) => (
                    <option key={state} value={state}>
                      {t(STATE_KEY[state])}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="text-[11px] font-bold text-advo-muted">
              {t("admin.partnerCommissions.window")}
              <select
                className="mt-1 block rounded-xl border border-advo-border bg-white px-3 py-1.5 text-xs font-semibold text-advo-text"
                onChange={(e) => setDays(Number(e.target.value))}
                value={days}
              >
                {[30, 90, 365].map((option) => (
                  <option key={option} value={option}>
                    {t("admin.partnerCommissions.days", { count: option })}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <ResourceView resource={commissions}>
          {(rows) =>
            rows.length === 0 ? (
              <Notice tone="warning">
                {t("admin.partnerCommissions.noCommissions")}
              </Notice>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-advo-border text-[10px] font-bold tracking-wide text-advo-muted uppercase">
                      <th className="py-2 pr-3">
                        {t("admin.partnerCommissions.col.partner")}
                      </th>
                      <th className="px-3 py-2">
                        {t("admin.partnerCommissions.col.campaign")}
                      </th>
                      <th className="px-3 py-2 text-right">
                        {t("admin.partnerCommissions.col.base")}
                      </th>
                      <th className="px-3 py-2 text-right">
                        {t("admin.partnerCommissions.col.amount")}
                      </th>
                      <th className="px-3 py-2">
                        {t("admin.partnerCommissions.col.state")}
                      </th>
                      <th className="pl-3 py-2">
                        {t("admin.partnerCommissions.col.release")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        className="border-b border-advo-border/60 last:border-0"
                        key={row.id}
                      >
                        <td className="py-2.5 pr-3 font-bold text-advo-text">
                          {row.partnerName}
                        </td>
                        <td className="px-3 py-2.5 text-advo-text">
                          {row.campaignName}
                        </td>
                        <td className="px-3 py-2.5 text-right text-advo-muted">
                          {formatTzs(row.baseTzs)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-advo-text">
                          {formatTzs(row.amountTzs)}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusChip tone={STATE_TONE[row.state]}>
                            {t(STATE_KEY[row.state])}
                          </StatusChip>
                        </td>
                        <td className="pl-3 py-2.5 text-advo-muted">
                          {formatDateTime(
                            row.reversedAt ?? row.releasedAt ?? row.availableAt,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </ResourceView>
      </Card>

      <PolicyModal
        open={policyTarget !== undefined}
        policy={policyTarget ?? null}
        partners={partnerOptions}
        products={products.data ?? []}
        onClose={() => setPolicyTarget(undefined)}
        onSaved={async () => {
          setFlash(t("admin.partnerCommissions.saved"));
          await refresh();
        }}
      />

      <ReasonDialog
        labels={{
          title: t("admin.partnerCommissions.delete.title"),
          note: t("admin.partnerCommissions.delete.note"),
          reasonLabel: t("admin.partnerCommissions.delete.reason"),
          tooShort: t("admin.partnerCommissions.delete.tooShort"),
          cancel: t("admin.plans.dialog.cancel"),
          confirm: t("admin.partnerCommissions.delete.confirm"),
        }}
        onClose={() => setDeleteTarget(null)}
        onSubmit={async (reason) => {
          if (!deleteTarget) return;
          await api.request(`/admin/ad-partner-policies/${deleteTarget.id}`, {
            method: "DELETE",
            body: JSON.stringify({ reason }),
          });
          setFlash(t("admin.partnerCommissions.deleted"));
          await refresh();
        }}
        open={deleteTarget !== null}
        tone="danger"
      />
    </div>
  );
}

function PartnerCodeList({
  rows,
  onSaved,
}: {
  rows: AdPartnerCodeRow[];
  onSaved: () => Promise<void>;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows
      .filter(
        (row) =>
          !needle ||
          [row.businessName, row.code ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(needle),
      )
      .slice(0, 50);
  }, [rows, query]);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-2.5 size-3.5 text-advo-muted" />
        <Input
          aria-label={t("admin.partnerCommissions.codesSearch")}
          className="pl-9"
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("admin.partnerCommissions.codesSearch")}
          value={query}
        />
      </div>
      <ul className="max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
        {visible.map((row) => (
          <PartnerCodeRow key={row.resellerId} onSaved={onSaved} row={row} />
        ))}
      </ul>
    </div>
  );
}

function PartnerCodeRow({
  row,
  onSaved,
}: {
  row: AdPartnerCodeRow;
  onSaved: () => Promise<void>;
}) {
  const { t } = useI18n();
  const [code, setCode] = useState(row.code ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(next: string | null) {
    setPending(true);
    setError(null);
    try {
      await api.put(`/admin/ad-partners/${row.resellerId}/code`, {
        code: next,
      });
      await onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-xl border border-advo-border px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-advo-text">
            {row.businessName}
          </p>
          <p className="text-[10px] text-advo-muted">{row.status}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <input
            aria-label={t("admin.partnerCommissions.codesLabel", {
              name: row.businessName,
            })}
            className="w-32 rounded-lg border border-advo-border px-2 py-1 text-xs font-bold tracking-wide text-advo-text uppercase"
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ADVO-CODE"
            value={code}
          />
          <Button
            isDisabled={pending || code.trim().length < 4}
            onPress={() => void save(code.trim())}
            size="sm"
            type="button"
            variant="outline"
          >
            {t("admin.partnerCommissions.codesSave")}
          </Button>
          {row.code ? (
            <Button
              isDisabled={pending}
              onPress={() => {
                setCode("");
                void save(null);
              }}
              size="sm"
              type="button"
              variant="ghost"
            >
              {t("admin.partnerCommissions.codesClear")}
            </Button>
          ) : null}
        </div>
      </div>
      {error ? (
        <p className="mt-1 text-[10px] font-semibold text-[#b3261e]">{error}</p>
      ) : null}
    </li>
  );
}

function PolicyModal({
  open,
  policy,
  partners,
  products,
  onClose,
  onSaved,
}: {
  open: boolean;
  policy: AdPartnerPolicyView | null;
  partners: Array<{ value: string; label: string }>;
  products: AdProductRow[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { t } = useI18n();
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [name, setName] = useState("");
  const [partnerResellerId, setPartnerResellerId] = useState("");
  const [productKey, setProductKey] = useState("");
  const [mode, setMode] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [value, setValue] = useState("20");
  const [holdDays, setHoldDays] = useState("30");
  const [active, setActive] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reopening with another policy must not keep the previous form's values.
  const formKey = `${policy?.id ?? "new"}-${open}`;
  const [initialised, setInitialised] = useState("");
  if (open && initialised !== formKey) {
    setInitialised(formKey);
    setName(policy?.name ?? "");
    setPartnerResellerId(policy?.partnerResellerId ?? "");
    setProductKey(policy?.productKey ?? "");
    setMode(policy?.mode ?? "PERCENTAGE");
    setValue(
      policy
        ? policy.mode === "PERCENTAGE"
          ? String((policy.basisPoints ?? 0) / 100)
          : String(policy.fixedTzs ?? "")
        : "20",
    );
    setHoldDays(String(policy?.holdDays ?? 30));
    setActive(policy?.active ?? true);
    setError(null);
  }

  async function submit() {
    const amount = Number(value);
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError(t("admin.partnerCommissions.policy.invalid"));
      return;
    }
    const body = {
      name: name.trim(),
      partnerResellerId: partnerResellerId || null,
      productKey: productKey || null,
      mode,
      basisPoints: mode === "PERCENTAGE" ? Math.round(amount * 100) : null,
      fixedTzs: mode === "FIXED" ? Math.round(amount) : null,
      holdDays: Math.max(0, Math.round(Number(holdDays) || 0)),
      active,
      effectiveFrom: policy?.effectiveFrom ?? new Date().toISOString(),
      effectiveTo: policy?.effectiveTo ?? null,
    };
    setPending(true);
    setError(null);
    try {
      if (policy) {
        await api.put(`/admin/ad-partner-policies/${policy.id}`, body);
      } else {
        await api.post("/admin/ad-partner-policies", body);
      }
      await onSaved();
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
                {policy
                  ? t("admin.partnerCommissions.policy.editTitle")
                  : t("admin.partnerCommissions.policy.createTitle")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.partnerCommissions.policy.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              <div className="space-y-3">
                <Field
                  label={t("admin.partnerCommissions.policy.name")}
                  name="policyName"
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectField
                    label={t("admin.partnerCommissions.policy.partner")}
                    name="policyPartner"
                    onChange={(e) => setPartnerResellerId(e.target.value)}
                    options={[
                      {
                        value: "",
                        label: t("admin.partnerCommissions.allPartners"),
                      },
                      ...partners,
                    ]}
                    value={partnerResellerId}
                  />
                  <SelectField
                    label={t("admin.partnerCommissions.policy.product")}
                    name="policyProduct"
                    onChange={(e) => setProductKey(e.target.value)}
                    options={[
                      {
                        value: "",
                        label: t("admin.partnerCommissions.allProducts"),
                      },
                      ...products.map((product) => ({
                        value: product.key,
                        label: product.name,
                      })),
                    ]}
                    value={productKey}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <SelectField
                    label={t("admin.partnerCommissions.policy.mode")}
                    name="policyMode"
                    onChange={(e) =>
                      setMode(e.target.value as "PERCENTAGE" | "FIXED")
                    }
                    options={[
                      {
                        value: "PERCENTAGE",
                        label: t("admin.partnerCommissions.policy.percentage"),
                      },
                      {
                        value: "FIXED",
                        label: t("admin.partnerCommissions.policy.fixed"),
                      },
                    ]}
                    value={mode}
                  />
                  <Field
                    label={
                      mode === "PERCENTAGE"
                        ? t("admin.partnerCommissions.policy.percentLabel")
                        : t("admin.partnerCommissions.policy.fixedLabel")
                    }
                    name="policyValue"
                    onChange={(e) => setValue(e.target.value)}
                    type="number"
                    value={value}
                  />
                  <Field
                    label={t("admin.partnerCommissions.policy.holdDays")}
                    name="policyHoldDays"
                    onChange={(e) => setHoldDays(e.target.value)}
                    type="number"
                    value={holdDays}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-advo-text">
                  <input
                    checked={active}
                    className="size-4 rounded border-advo-border"
                    onChange={(e) => setActive(e.target.checked)}
                    type="checkbox"
                  />
                  {t("admin.partnerCommissions.policy.activeLabel")}
                </label>
                {error ? <Notice tone="danger">{error}</Notice> : null}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button onPress={onClose} type="button" variant="ghost">
                    {t("admin.plans.dialog.cancel")}
                  </Button>
                  <Button
                    isDisabled={pending}
                    onPress={() => void submit()}
                    type="button"
                    variant="primary"
                  >
                    {t("admin.partnerCommissions.policy.save")}
                  </Button>
                </div>
              </div>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("admin.plans.dialog.cancel")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
