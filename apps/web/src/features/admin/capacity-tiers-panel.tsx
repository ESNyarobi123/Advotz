"use client";

import { useEffect, useMemo, useState } from "react";
import type { PlanLimits, PlanTier } from "@advo/contracts";
import {
  Button,
  Card,
  Label,
  Modal,
  Switch,
  useOverlayState,
} from "@heroui/react";
import { Notice, StatusChip } from "@advo/ui";
import {
  ArrowDownUp,
  Infinity as InfinityIcon,
  Layers,
  Pencil,
  Plus,
  Power,
  Trash2,
  Wifi,
} from "lucide-react";
import { Field, ResourceView } from "@/features/common/components";
import { ReasonDialog } from "@/features/common/reason-dialog";
import { api, errorMessage } from "@/lib/api";
import { formValues, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { MessageKey, TranslateVars } from "@advo/i18n";

type T = (key: MessageKey, vars?: TranslateVars) => string;

/** `GET /admin/plan-tiers` — the tier plus how many plan rows already carry its key. */
type CapacityTierRow = PlanTier & {
  planCount: number;
  createdAt: string;
  updatedAt: string;
};

const UNLIMITED_TEXT = "∞";

function limitText(value: number | null): string {
  return value === null ? UNLIMITED_TEXT : String(value);
}

function TierFormModal({
  target,
  open,
  onClose,
  onSaved,
  t,
}: {
  target: PlanTier | null;
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
  t: T;
}) {
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const editing = target !== null;
  const [active, setActive] = useState(target?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // The modal stays mounted, so reopening must start from the row it was opened for.
  useEffect(() => {
    if (!open) return;
    setActive(target?.active ?? true);
    setError(null);
  }, [open, target]);

  /** Blank means unlimited; anything else must be a whole number of 1 or more. */
  function parseLimit(raw: string | undefined): number | null | undefined {
    const text = (raw ?? "").trim();
    if (!text) return null;
    const value = Number(text);
    return Number.isInteger(value) && value >= 1 ? value : undefined;
  }

  async function save(form: HTMLFormElement) {
    const values = formValues(form);
    const label = (values.label ?? "").trim();
    if (label.length < 1) {
      setError(t("admin.tiers.form.error.label"));
      return;
    }
    const limits: Array<[keyof PlanLimits, number | null | undefined]> = [
      ["sites", parseLimit(values.sites)],
      ["devices", parseLimit(values.devices)],
      ["wifi_packages_per_site", parseLimit(values.packages)],
    ];
    if (limits.some(([, value]) => value === undefined)) {
      setError(t("admin.tiers.form.error.limit"));
      return;
    }
    const key = (values.key ?? "").trim();
    if (!editing && !/^[a-z0-9-]{2,32}$/.test(key)) {
      setError(t("admin.tiers.form.error.key"));
      return;
    }
    const sortOrder = Number(values.sortOrder || 0);

    setPending(true);
    setError(null);
    try {
      const payload = {
        label,
        limits: {
          sites: limits[0]![1] ?? null,
          devices: limits[1]![1] ?? null,
          wifi_packages_per_site: limits[2]![1] ?? null,
        },
        sortOrder: Number.isFinite(sortOrder)
          ? Math.max(0, Math.trunc(sortOrder))
          : 0,
        active,
      };
      if (editing && target) {
        await api.put(
          `/admin/plan-tiers/${encodeURIComponent(target.key)}`,
          payload,
        );
      } else {
        await api.post("/admin/plan-tiers", { key, ...payload });
      }
      await onSaved(
        t(
          editing
            ? "admin.tiers.form.successEdit"
            : "admin.tiers.form.successCreate",
          { label },
        ),
      );
      form.reset();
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
                {editing && target
                  ? t("admin.tiers.form.titleEdit", { label: target.label })
                  : t("admin.tiers.form.titleCreate")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.tiers.form.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              {/* Remount on the target so every uncontrolled field resets to the row. */}
              <form
                className="space-y-4"
                key={target?.key ?? "new"}
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(e.currentTarget);
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  {editing && target ? (
                    <div>
                      <Label>{t("admin.tiers.form.key")}</Label>
                      <p className="mt-1.5 rounded-xl bg-[#F5F7FA] px-3 py-2 font-mono text-sm font-bold text-advo-text">
                        {target.key}
                      </p>
                      <p className="mt-1 text-xs text-[var(--advo-muted)]">
                        {t("admin.tiers.form.keyHint")}
                      </p>
                    </div>
                  ) : (
                    <Field
                      defaultValue=""
                      hint={t("admin.tiers.form.keyHint")}
                      label={t("admin.tiers.form.key")}
                      name="key"
                      placeholder="growth"
                      required
                    />
                  )}
                  <Field
                    defaultValue={target?.label ?? ""}
                    label={t("admin.tiers.form.label")}
                    name="label"
                    placeholder="Growth"
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    defaultValue={target?.limits.sites ?? ""}
                    hint={t("admin.tiers.form.limitHint")}
                    label={t("admin.tiers.form.sites")}
                    min={1}
                    name="sites"
                    placeholder={UNLIMITED_TEXT}
                    type="number"
                  />
                  <Field
                    defaultValue={target?.limits.devices ?? ""}
                    hint={t("admin.tiers.form.limitHint")}
                    label={t("admin.tiers.form.devices")}
                    min={1}
                    name="devices"
                    placeholder={UNLIMITED_TEXT}
                    type="number"
                  />
                  <Field
                    defaultValue={
                      target?.limits.wifi_packages_per_site ?? ""
                    }
                    hint={t("admin.tiers.form.limitHint")}
                    label={t("admin.tiers.form.packages")}
                    min={1}
                    name="packages"
                    placeholder={UNLIMITED_TEXT}
                    type="number"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    defaultValue={String(target?.sortOrder ?? 0)}
                    hint={t("admin.tiers.form.sortHint")}
                    label={t("admin.tiers.form.sortOrder")}
                    min={0}
                    name="sortOrder"
                    type="number"
                  />
                  <div className="flex items-end pb-1">
                    <Switch
                      aria-label={t("admin.tiers.form.active")}
                      isSelected={active}
                      onChange={setActive}
                      size="sm"
                    >
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                        <span className="text-sm text-advo-text">
                          {t("admin.tiers.form.active")}
                        </span>
                      </Switch.Content>
                    </Switch>
                  </div>
                </div>

                {error ? <Notice tone="danger">{error}</Notice> : null}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onPress={onClose}>
                    {t("admin.tiers.form.cancel")}
                  </Button>
                  <Button isDisabled={pending} type="submit" variant="primary">
                    {editing
                      ? t("admin.tiers.form.submitEdit")
                      : t("admin.tiers.form.submitCreate")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("admin.tiers.form.cancel")} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

/**
 * Capacity tiers, shown inside the plans page so one screen owns both halves of
 * the catalog: the tiers that set limits, and the plans that sell them.
 *
 * A re-cap reaches every tagged plan server-side, so `onChanged` reloads the
 * plan cards as well as this list.
 */
export function CapacityTiersPanel({
  onChanged,
}: {
  onChanged?: () => Promise<void> | void;
}) {
  const { t } = useI18n();
  const tiers = useResource<CapacityTierRow[]>("/admin/plan-tiers");

  const [flash, setFlash] = useState<string | null>(null);
  const [formTarget, setFormTarget] = useState<PlanTier | null | undefined>(
    undefined,
  );
  const [deleteTarget, setDeleteTarget] = useState<CapacityTierRow | null>(
    null,
  );

  const rows = useMemo(
    () => [...(tiers.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [tiers.data],
  );

  async function afterChange(message: string) {
    setFlash(message);
    await tiers.reload();
    await onChanged?.();
  }

  async function toggleActive(row: CapacityTierRow) {
    try {
      await api.put(`/admin/plan-tiers/${encodeURIComponent(row.key)}`, {
        label: row.label,
        limits: row.limits,
        sortOrder: row.sortOrder,
        active: !row.active,
      });
      await afterChange(
        t(row.active ? "admin.tiers.deactivated" : "admin.tiers.activated", {
          label: row.label,
        }),
      );
    } catch (err) {
      setFlash(errorMessage(err));
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-advo-text">
            <Layers className="size-4 text-advo-muted" />
            {t("admin.tiers.title")}
          </h3>
          <p className="mt-0.5 max-w-2xl text-[11px] text-advo-muted">
            {t("admin.tiers.description")}
          </p>
        </div>
        <Button
          onPress={() => setFormTarget(null)}
          size="sm"
          type="button"
          variant="primary"
        >
          <Plus className="size-4" />
          {t("admin.tiers.new")}
        </Button>
      </div>

      {flash ? <Notice tone="success">{flash}</Notice> : null}

      <ResourceView resource={tiers}>
        {(data) => (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.length === 0 ? (
              <Card className="p-4 text-sm text-advo-muted">
                {t("admin.tiers.empty")}
              </Card>
            ) : null}
            {rows.map((row) => (
              <Card key={row.key} className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-advo-text">
                      {row.label}
                    </p>
                    <p className="font-mono text-[11px] text-advo-muted">
                      {row.key}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusChip tone={row.active ? "success" : "default"}>
                      {row.active
                        ? t("admin.tiers.state.active")
                        : t("admin.tiers.state.inactive")}
                    </StatusChip>
                    <span className="text-[11px] text-advo-muted">
                      {t("admin.tiers.card.order", { order: row.sortOrder })}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F7FA] p-2.5 text-center">
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-advo-muted">
                      {t("admin.tiers.form.sites")}
                    </dt>
                    <dd className="text-sm font-black text-advo-text">
                      {limitText(row.limits.sites)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-advo-muted">
                      {t("admin.tiers.form.devices")}
                    </dt>
                    <dd className="flex items-center justify-center gap-1 text-sm font-black text-advo-text">
                      {row.limits.devices === null ? (
                        <InfinityIcon className="size-3.5" />
                      ) : (
                        row.limits.devices
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-advo-muted">
                      {t("admin.tiers.form.packages")}
                    </dt>
                    <dd className="text-sm font-black text-advo-text">
                      {limitText(row.limits.wifi_packages_per_site)}
                    </dd>
                  </div>
                </dl>

                <p className="flex items-center gap-1.5 text-[11px] text-advo-muted">
                  <Wifi className="size-3.5" />
                  {t("admin.tiers.card.plans", { count: row.planCount })}
                </p>

                <div className="mt-auto flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onPress={() => setFormTarget(row)}
                  >
                    <Pencil className="size-3.5" />
                    {t("admin.tiers.action.edit")}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onPress={() => void toggleActive(row)}
                  >
                    <ArrowDownUp className="size-3.5" />
                    {row.active
                      ? t("admin.tiers.action.deactivate")
                      : t("admin.tiers.action.activate")}
                  </Button>
                  <Button
                    isDisabled={row.planCount > 0}
                    size="sm"
                    variant="ghost"
                    onPress={() => setDeleteTarget(row)}
                  >
                    <Trash2 className="size-3.5" />
                    {t("admin.tiers.action.delete")}
                  </Button>
                </div>
                {row.planCount > 0 ? (
                  <p className="text-[11px] text-advo-muted">
                    {t("admin.tiers.delete.inUse", { count: row.planCount })}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </ResourceView>

      <p className="flex items-start gap-1.5 text-xs text-advo-muted">
        <Power className="mt-0.5 size-3.5 shrink-0" />
        {t("admin.tiers.capacityNote")}
      </p>

      <TierFormModal
        onClose={() => setFormTarget(undefined)}
        onSaved={afterChange}
        open={formTarget !== undefined}
        t={t}
        target={formTarget ?? null}
      />

      <ReasonDialog
        labels={{
          title: t("admin.tiers.delete.title"),
          note: t("admin.tiers.delete.note"),
          reasonLabel: t("admin.tiers.delete.reasonLabel"),
          reasonPlaceholder: t("admin.tiers.delete.reasonPlaceholder"),
          tooShort: t("admin.tiers.delete.tooShort"),
          cancel: t("admin.tiers.form.cancel"),
          confirm: t("admin.tiers.action.delete"),
        }}
        onClose={() => setDeleteTarget(null)}
        onSubmit={async (reason) => {
          if (!deleteTarget) return;
          await api.request(
            `/admin/plan-tiers/${encodeURIComponent(deleteTarget.key)}`,
            {
              method: "DELETE",
              body: JSON.stringify({ reason }),
            },
          );
          await afterChange(
            t("admin.tiers.delete.success", { label: deleteTarget.label }),
          );
        }}
        open={deleteTarget !== null}
        summary={
          deleteTarget ? (
            <div className="text-sm">
              <p className="font-bold text-advo-text">{deleteTarget.label}</p>
              <p className="font-mono text-[11px] text-advo-muted">
                {deleteTarget.key}
              </p>
            </div>
          ) : null
        }
        tone="danger"
      />
    </div>
  );
}
