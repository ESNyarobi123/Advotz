"use client";

import { useMemo, useState } from "react";
import { formatTzs } from "@advo/api-client";
import type {
  AdChannel,
  AdDiscountEligibility,
  AdDiscountKind,
} from "@advo/contracts";
import {
  AD_CHANNELS,
  AD_DISCOUNT_ELIGIBILITIES,
  AD_DISCOUNT_KINDS,
} from "@advo/contracts";
import {
  Button,
  Card,
  Input,
  Label,
  Modal,
  Switch,
  useOverlayState,
} from "@heroui/react";
import { AdvoKpi, Notice, StatusChip } from "@advo/ui";
import {
  BadgeDollarSign,
  Calculator,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  Field,
  PageHero,
  ResourceView,
  SelectField,
} from "@/features/common/components";
import { ReasonDialog } from "@/features/common/reason-dialog";
import { api, errorMessage } from "@/lib/api";
import { formValues, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { MessageKey, TranslateVars } from "@advo/i18n";

type T = (key: MessageKey, vars?: TranslateVars) => string;

export type AdProductRow = {
  id: string;
  key: string;
  name: string;
  channel: AdChannel;
  premiumSurchargeBps: number;
  partnerDiscountBps: number;
  commissionEligible: boolean;
  maxInventory: number | null;
  active: boolean;
  sortOrder: number;
  rates: Array<{ durationDays: number; priceTzs: string; active: boolean }>;
  updatedAt: string;
};

export type AdDiscountRow = {
  id: string;
  code: string | null;
  name: string;
  kind: AdDiscountKind;
  valueBps: number | null;
  amountTzs: string | null;
  eligibility: AdDiscountEligibility;
  channels: AdChannel[];
  startsAt: string | null;
  endsAt: string | null;
  maxUses: number | null;
  usedCount: number;
  maxDiscountTzs: string | null;
  stackable: boolean;
  isCredit: boolean;
  active: boolean;
  updatedAt: string;
};

export type AdQuoteRow = {
  productKey: string;
  productName: string;
  channel: AdChannel;
  durationDays: number;
  premium: boolean;
  basePriceTzs: string;
  premiumSurchargeTzs: string;
  subtotalTzs: string;
  discounts: Array<{
    id: string | null;
    name: string;
    kind: AdDiscountKind;
    amountTzs: string;
    stackable: boolean;
    isCredit: boolean;
    source: "PARTNER" | "RULE";
  }>;
  discountTotalTzs: string;
  cashDueTzs: string;
  creditAppliedTzs: string;
  partnerDiscountApplied: boolean;
};

function percent(bps: number): string {
  return `${(bps / 100).toFixed(bps % 100 === 0 ? 0 : 1)}%`;
}

type RateDraft = {
  durationDays: string;
  priceTzs: string;
  active: boolean;
};

function ProductFormModal({
  target,
  open,
  onClose,
  onSaved,
  t,
}: {
  target: AdProductRow | null;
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
  const [rates, setRates] = useState<RateDraft[]>(
    target
      ? target.rates.map((rate) => ({
          durationDays: String(rate.durationDays),
          priceTzs: rate.priceTzs,
          active: rate.active,
        }))
      : [{ durationDays: "30", priceTzs: "", active: true }],
  );
  const [commissionEligible, setCommissionEligible] = useState(
    target?.commissionEligible ?? true,
  );
  const [active, setActive] = useState(target?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function patchRate(index: number, patch: Partial<RateDraft>) {
    setRates((prev) =>
      prev.map((rate, i) => (i === index ? { ...rate, ...patch } : rate)),
    );
  }

  async function save(form: HTMLFormElement) {
    const values = formValues(form);
    const name = (values.name ?? "").trim();
    const key = (values.key ?? "").trim();
    if (!editing && !/^[a-z0-9-]{2,64}$/.test(key)) {
      setError(t("admin.adsPricing.product.form.error.key"));
      return;
    }
    if (name.length < 1) {
      setError(t("admin.adsPricing.product.form.error.name"));
      return;
    }
    const parsedRates: Array<{
      durationDays: number;
      priceTzs: string;
      active: boolean;
    }> = [];
    for (const rate of rates) {
      const days = Number(rate.durationDays);
      const price = rate.priceTzs.trim();
      if (!Number.isInteger(days) || days < 1 || days > 366) {
        setError(t("admin.adsPricing.product.form.error.duration"));
        return;
      }
      if (!/^\d{1,15}$/.test(price) || Number(price) < 1) {
        setError(t("admin.adsPricing.product.form.error.price"));
        return;
      }
      parsedRates.push({
        durationDays: days,
        priceTzs: price,
        active: rate.active,
      });
    }
    if (parsedRates.length === 0) {
      setError(t("admin.adsPricing.product.form.error.rates"));
      return;
    }

    setPending(true);
    setError(null);
    try {
      const payload = {
        name,
        channel: values.channel,
        premiumSurchargeBps: Number(values.premiumSurchargeBps || 0) * 100,
        partnerDiscountBps: Number(values.partnerDiscountBps || 0) * 100,
        commissionEligible,
        maxInventory: values.maxInventory ? Number(values.maxInventory) : null,
        active,
        sortOrder: Number(values.sortOrder || 0),
        rates: parsedRates,
      };
      if (editing && target) {
        await api.put(`/admin/ad-products/${target.id}`, payload);
      } else {
        await api.post("/admin/ad-products", { key, ...payload });
      }
      await onSaved(
        t(
          editing
            ? "admin.adsPricing.product.form.successEdit"
            : "admin.adsPricing.product.form.successCreate",
          { name },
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
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {editing && target
                  ? t("admin.adsPricing.product.form.titleEdit", {
                      name: target.name,
                    })
                  : t("admin.adsPricing.product.form.titleCreate")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.adsPricing.product.form.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              <form
                className="space-y-4"
                key={target?.id ?? "new"}
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(e.currentTarget);
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  {editing && target ? (
                    <div>
                      <Label>{t("admin.adsPricing.product.form.key")}</Label>
                      <p className="mt-1.5 rounded-xl bg-[#F5F7FA] px-3 py-2 font-mono text-sm font-bold text-advo-text">
                        {target.key}
                      </p>
                      <p className="mt-1 text-xs text-[var(--advo-muted)]">
                        {t("admin.adsPricing.product.form.keyHint")}
                      </p>
                    </div>
                  ) : (
                    <Field
                      hint={t("admin.adsPricing.product.form.keyHint")}
                      label={t("admin.adsPricing.product.form.key")}
                      name="key"
                      placeholder="captive-banner"
                      required
                    />
                  )}
                  <Field
                    defaultValue={target?.name ?? ""}
                    label={t("admin.adsPricing.product.form.name")}
                    name="name"
                    placeholder="Captive Portal banner"
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <SelectField
                    defaultValue={target?.channel ?? "CAPTIVE_PORTAL"}
                    label={t("admin.adsPricing.product.form.channel")}
                    name="channel"
                    options={AD_CHANNELS.map((channel) => ({
                      value: channel,
                      label: t(
                        `admin.adsPricing.channel.${channel}` as MessageKey,
                      ),
                    }))}
                    required
                  />
                  <Field
                    defaultValue={
                      target ? String(target.partnerDiscountBps / 100) : "0"
                    }
                    hint={t("admin.adsPricing.product.form.percentHint")}
                    label={t("admin.adsPricing.product.form.partnerDiscount")}
                    min={0}
                    name="partnerDiscountBps"
                    type="number"
                  />
                  <Field
                    defaultValue={
                      target ? String(target.premiumSurchargeBps / 100) : "0"
                    }
                    hint={t("admin.adsPricing.product.form.percentHint")}
                    label={t("admin.adsPricing.product.form.premiumSurcharge")}
                    min={0}
                    name="premiumSurchargeBps"
                    type="number"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    defaultValue={
                      target?.maxInventory === null ||
                      target?.maxInventory === undefined
                        ? ""
                        : String(target.maxInventory)
                    }
                    hint={t("admin.adsPricing.product.form.inventoryHint")}
                    label={t("admin.adsPricing.product.form.maxInventory")}
                    min={1}
                    name="maxInventory"
                    type="number"
                  />
                  <Field
                    defaultValue={String(target?.sortOrder ?? 0)}
                    label={t("admin.adsPricing.product.form.sortOrder")}
                    min={0}
                    name="sortOrder"
                    type="number"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <Switch
                    aria-label={t("admin.adsPricing.product.form.commission")}
                    isSelected={commissionEligible}
                    onChange={setCommissionEligible}
                    size="sm"
                  >
                    <Switch.Content>
                      <Switch.Control>
                        <Switch.Thumb />
                      </Switch.Control>
                      <span className="text-sm text-advo-text">
                        {t("admin.adsPricing.product.form.commission")}
                      </span>
                    </Switch.Content>
                  </Switch>
                  <Switch
                    aria-label={t("admin.adsPricing.product.form.active")}
                    isSelected={active}
                    onChange={setActive}
                    size="sm"
                  >
                    <Switch.Content>
                      <Switch.Control>
                        <Switch.Thumb />
                      </Switch.Control>
                      <span className="text-sm text-advo-text">
                        {t("admin.adsPricing.product.form.active")}
                      </span>
                    </Switch.Content>
                  </Switch>
                </div>

                <div className="rounded-2xl border border-[#DFE5EC] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wide text-advo-muted">
                      {t("admin.adsPricing.product.form.rates")}
                    </p>
                    <Button
                      size="sm"
                      type="button"
                      variant="ghost"
                      onPress={() =>
                        setRates((prev) => [
                          ...prev,
                          { durationDays: "", priceTzs: "", active: true },
                        ])
                      }
                    >
                      <Plus className="size-3.5" />
                      {t("admin.adsPricing.product.form.addRate")}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {rates.map((rate, index) => (
                      <div
                        className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-2"
                        key={index}
                      >
                        <Input
                          aria-label={t(
                            "admin.adsPricing.product.form.duration",
                          )}
                          min={1}
                          onChange={(e) =>
                            patchRate(index, { durationDays: e.target.value })
                          }
                          placeholder={t(
                            "admin.adsPricing.product.form.durationPlaceholder",
                          )}
                          type="number"
                          value={rate.durationDays}
                        />
                        <Input
                          aria-label={t("admin.adsPricing.product.form.price")}
                          min={1}
                          onChange={(e) =>
                            patchRate(index, { priceTzs: e.target.value })
                          }
                          placeholder={t(
                            "admin.adsPricing.product.form.pricePlaceholder",
                          )}
                          type="number"
                          value={rate.priceTzs}
                        />
                        <Switch
                          aria-label={t(
                            "admin.adsPricing.product.form.rateActive",
                          )}
                          isSelected={rate.active}
                          onChange={(checked) =>
                            patchRate(index, { active: checked })
                          }
                          size="sm"
                        >
                          <Switch.Content>
                            <Switch.Control>
                              <Switch.Thumb />
                            </Switch.Control>
                          </Switch.Content>
                        </Switch>
                        <Button
                          aria-label={t(
                            "admin.adsPricing.product.form.removeRate",
                          )}
                          isDisabled={rates.length <= 1}
                          isIconOnly
                          size="sm"
                          type="button"
                          variant="ghost"
                          onPress={() =>
                            setRates((prev) =>
                              prev.filter((_, i) => i !== index),
                            )
                          }
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-advo-muted">
                    {t("admin.adsPricing.product.form.ratesHint")}
                  </p>
                </div>

                {error ? <Notice tone="danger">{error}</Notice> : null}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onPress={onClose}>
                    {t("admin.adsPricing.product.form.cancel")}
                  </Button>
                  <Button isDisabled={pending} type="submit" variant="primary">
                    {editing
                      ? t("admin.adsPricing.product.form.submitEdit")
                      : t("admin.adsPricing.product.form.submitCreate")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger
              aria-label={t("admin.adsPricing.product.form.cancel")}
            />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function DiscountFormModal({
  target,
  open,
  onClose,
  onSaved,
  t,
}: {
  target: AdDiscountRow | null;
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
  const [kind, setKind] = useState<AdDiscountKind>(
    target?.kind ?? "PERCENTAGE",
  );
  const [eligibility, setEligibility] = useState<AdDiscountEligibility>(
    target?.eligibility ?? "ALL",
  );
  const [channels, setChannels] = useState<AdChannel[]>(target?.channels ?? []);
  const [stackable, setStackable] = useState(target?.stackable ?? false);
  const [isCredit, setIsCredit] = useState(target?.isCredit ?? false);
  const [active, setActive] = useState(target?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function toggleChannel(channel: AdChannel) {
    setChannels((prev) =>
      prev.includes(channel)
        ? prev.filter((entry) => entry !== channel)
        : [...prev, channel],
    );
  }

  async function save(form: HTMLFormElement) {
    const values = formValues(form);
    const name = (values.name ?? "").trim();
    if (!name) {
      setError(t("admin.adsPricing.discount.form.error.name"));
      return;
    }
    const code = (values.code ?? "").trim() || null;
    if ((eligibility === "VOUCHER" || eligibility === "NEGOTIATED") && !code) {
      setError(t("admin.adsPricing.discount.form.error.code"));
      return;
    }
    const percentValue = Number(values.valueBps || 0);
    const amountValue = (values.amountTzs ?? "").trim();
    if (kind === "PERCENTAGE" && (percentValue < 1 || percentValue > 100)) {
      setError(t("admin.adsPricing.discount.form.error.value"));
      return;
    }
    if (
      kind === "FIXED" &&
      (!/^\d{1,15}$/.test(amountValue) || Number(amountValue) < 1)
    ) {
      setError(t("admin.adsPricing.discount.form.error.amount"));
      return;
    }

    setPending(true);
    setError(null);
    try {
      const payload = {
        name,
        code,
        kind,
        valueBps: isCredit
          ? 10_000
          : kind === "PERCENTAGE"
            ? Math.round(percentValue * 100)
            : null,
        amountTzs: kind === "FIXED" && !isCredit ? amountValue || null : null,
        eligibility,
        channels,
        startsAt: values.startsAt || null,
        endsAt: values.endsAt || null,
        maxUses: values.maxUses ? Number(values.maxUses) : null,
        maxDiscountTzs: values.maxDiscountTzs || null,
        stackable,
        isCredit,
        active,
      };
      if (editing && target) {
        await api.put(`/admin/ad-discounts/${target.id}`, payload);
      } else {
        await api.post("/admin/ad-discounts", payload);
      }
      await onSaved(
        t(
          editing
            ? "admin.adsPricing.discount.form.successEdit"
            : "admin.adsPricing.discount.form.successCreate",
          { name },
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
        <Modal.Container size="lg">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {editing && target
                  ? t("admin.adsPricing.discount.form.titleEdit", {
                      name: target.name,
                    })
                  : t("admin.adsPricing.discount.form.titleCreate")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.adsPricing.discount.form.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              <form
                className="space-y-4"
                key={target?.id ?? "new"}
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(e.currentTarget);
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    defaultValue={target?.name ?? ""}
                    label={t("admin.adsPricing.discount.form.name")}
                    name="name"
                    required
                  />
                  <Field
                    defaultValue={target?.code ?? ""}
                    hint={t("admin.adsPricing.discount.form.codeHint")}
                    label={t("admin.adsPricing.discount.form.code")}
                    name="code"
                    placeholder="ADVO2026"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <Label>{t("admin.adsPricing.discount.form.kind")}</Label>
                    <select
                      className="mt-1.5 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                      onChange={(e) =>
                        setKind(e.target.value as AdDiscountKind)
                      }
                      value={kind}
                    >
                      {AD_DISCOUNT_KINDS.map((option) => (
                        <option key={option} value={option}>
                          {t(
                            `admin.adsPricing.discount.kind.${option}` as MessageKey,
                          )}
                        </option>
                      ))}
                    </select>
                  </label>
                  {kind === "PERCENTAGE" ? (
                    <Field
                      defaultValue={
                        target?.valueBps != null
                          ? String(target.valueBps / 100)
                          : "0"
                      }
                      hint={t("admin.adsPricing.discount.form.percentHint")}
                      label={t("admin.adsPricing.discount.form.percent")}
                      max={100}
                      min={0}
                      name="valueBps"
                      type="number"
                    />
                  ) : (
                    <Field
                      defaultValue={target?.amountTzs ?? ""}
                      hint={t("admin.adsPricing.discount.form.amountHint")}
                      label={t("admin.adsPricing.discount.form.amount")}
                      min={1}
                      name="amountTzs"
                      type="number"
                    />
                  )}
                  <label className="block">
                    <Label>
                      {t("admin.adsPricing.discount.form.eligibility")}
                    </Label>
                    <select
                      className="mt-1.5 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                      onChange={(e) =>
                        setEligibility(e.target.value as AdDiscountEligibility)
                      }
                      value={eligibility}
                    >
                      {AD_DISCOUNT_ELIGIBILITIES.map((option) => (
                        <option key={option} value={option}>
                          {t(
                            `admin.adsPricing.discount.eligibility.${option}` as MessageKey,
                          )}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div>
                  <Label>{t("admin.adsPricing.discount.form.channels")}</Label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {AD_CHANNELS.map((channel) => (
                      <label
                        className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFE5EC] px-2 py-1 text-xs"
                        key={channel}
                      >
                        <input
                          checked={channels.includes(channel)}
                          onChange={() => toggleChannel(channel)}
                          type="checkbox"
                        />
                        {t(`admin.adsPricing.channel.${channel}` as MessageKey)}
                      </label>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-advo-muted">
                    {t("admin.adsPricing.discount.form.channelsHint")}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    defaultValue={target?.startsAt?.slice(0, 16) ?? ""}
                    label={t("admin.adsPricing.discount.form.startsAt")}
                    name="startsAt"
                    type="datetime-local"
                  />
                  <Field
                    defaultValue={target?.endsAt?.slice(0, 16) ?? ""}
                    label={t("admin.adsPricing.discount.form.endsAt")}
                    name="endsAt"
                    type="datetime-local"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    defaultValue={
                      target?.maxUses != null ? String(target.maxUses) : ""
                    }
                    hint={t("admin.adsPricing.discount.form.maxUsesHint")}
                    label={t("admin.adsPricing.discount.form.maxUses")}
                    min={1}
                    name="maxUses"
                    type="number"
                  />
                  <Field
                    defaultValue={target?.maxDiscountTzs ?? ""}
                    hint={t("admin.adsPricing.discount.form.maxDiscountHint")}
                    label={t("admin.adsPricing.discount.form.maxDiscount")}
                    min={1}
                    name="maxDiscountTzs"
                    type="number"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <Switch
                    aria-label={t("admin.adsPricing.discount.form.stackable")}
                    isSelected={stackable}
                    onChange={setStackable}
                    size="sm"
                  >
                    <Switch.Content>
                      <Switch.Control>
                        <Switch.Thumb />
                      </Switch.Control>
                      <span className="text-sm text-advo-text">
                        {t("admin.adsPricing.discount.form.stackable")}
                      </span>
                    </Switch.Content>
                  </Switch>
                  <Switch
                    aria-label={t("admin.adsPricing.discount.form.isCredit")}
                    isSelected={isCredit}
                    onChange={setIsCredit}
                    size="sm"
                  >
                    <Switch.Content>
                      <Switch.Control>
                        <Switch.Thumb />
                      </Switch.Control>
                      <span className="text-sm text-advo-text">
                        {t("admin.adsPricing.discount.form.isCredit")}
                      </span>
                    </Switch.Content>
                  </Switch>
                  <Switch
                    aria-label={t("admin.adsPricing.discount.form.active")}
                    isSelected={active}
                    onChange={setActive}
                    size="sm"
                  >
                    <Switch.Content>
                      <Switch.Control>
                        <Switch.Thumb />
                      </Switch.Control>
                      <span className="text-sm text-advo-text">
                        {t("admin.adsPricing.discount.form.active")}
                      </span>
                    </Switch.Content>
                  </Switch>
                </div>
                {isCredit ? (
                  <Notice tone="default">
                    {t("admin.adsPricing.discount.form.creditNote")}
                  </Notice>
                ) : null}

                {error ? <Notice tone="danger">{error}</Notice> : null}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onPress={onClose}>
                    {t("admin.adsPricing.discount.form.cancel")}
                  </Button>
                  <Button isDisabled={pending} type="submit" variant="primary">
                    {editing
                      ? t("admin.adsPricing.discount.form.submitEdit")
                      : t("admin.adsPricing.discount.form.submitCreate")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger
              aria-label={t("admin.adsPricing.discount.form.cancel")}
            />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

function QuoteCalculator({ products, t }: { products: AdProductRow[]; t: T }) {
  const [productKey, setProductKey] = useState(products[0]?.key ?? "");
  const product = products.find((row) => row.key === productKey);
  const [durationDays, setDurationDays] = useState(
    String(product?.rates[0]?.durationDays ?? 30),
  );
  const [premium, setPremium] = useState(false);
  const [partner, setPartner] = useState(false);
  const [priorCampaigns, setPriorCampaigns] = useState("0");
  const [quantity, setQuantity] = useState("1");
  const [voucherCode, setVoucherCode] = useState("");
  const [quote, setQuote] = useState<AdQuoteRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function calculate() {
    setPending(true);
    setError(null);
    setQuote(null);
    try {
      const result = await api.post<AdQuoteRow>("/admin/ad-quote", {
        productKey,
        durationDays: Number(durationDays),
        premium,
        buyer: {
          partner,
          priorCampaigns: Number(priorCampaigns),
          quantity: Number(quantity),
        },
        voucherCode: voucherCode.trim() || null,
      });
      setQuote(result);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="space-y-4 p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-black text-advo-text">
            <Calculator className="size-4" />
            {t("admin.adsPricing.calculator.title")}
          </h3>
          <p className="mt-1 text-xs text-advo-muted">
            {t("admin.adsPricing.calculator.description")}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t("admin.adsPricing.calculator.product")}
            name="calcProduct"
            onChange={(e) => {
              setProductKey(e.target.value);
              const next = products.find((row) => row.key === e.target.value);
              setDurationDays(String(next?.rates[0]?.durationDays ?? 30));
            }}
            options={products.map((row) => ({
              value: row.key,
              label: row.name,
            }))}
            value={productKey}
          />
          <SelectField
            label={t("admin.adsPricing.calculator.duration")}
            name="calcDuration"
            onChange={(e) => setDurationDays(e.target.value)}
            options={(product?.rates ?? []).map((rate) => ({
              value: String(rate.durationDays),
              label: t("admin.adsPricing.calculator.days", {
                count: rate.durationDays,
              }),
            }))}
            value={durationDays}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t("admin.adsPricing.calculator.buyerType")}
            name="calcBuyerType"
            onChange={(e) => setPriorCampaigns(e.target.value)}
            options={[
              {
                value: "0",
                label: t("admin.adsPricing.calculator.firstTime"),
              },
              {
                value: "1",
                label: t("admin.adsPricing.calculator.returning"),
              },
            ]}
            value={priorCampaigns}
          />
          <Field
            label={t("admin.adsPricing.calculator.quantity")}
            min={1}
            name="calcQuantity"
            onChange={(e) => setQuantity(e.target.value)}
            type="number"
            value={quantity}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t("admin.adsPricing.calculator.voucher")}
            name="calcVoucher"
            onChange={(e) => setVoucherCode(e.target.value)}
            placeholder="ADVO2026"
            value={voucherCode}
          />
          <div className="flex flex-wrap items-end gap-4 pb-1">
            <Switch
              aria-label={t("admin.adsPricing.calculator.partner")}
              isSelected={partner}
              onChange={setPartner}
              size="sm"
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <span className="text-sm text-advo-text">
                  {t("admin.adsPricing.calculator.partner")}
                </span>
              </Switch.Content>
            </Switch>
            <Switch
              aria-label={t("admin.adsPricing.calculator.premium")}
              isSelected={premium}
              onChange={setPremium}
              size="sm"
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <span className="text-sm text-advo-text">
                  {t("admin.adsPricing.calculator.premium")}
                </span>
              </Switch.Content>
            </Switch>
          </div>
        </div>

        {error ? <Notice tone="danger">{error}</Notice> : null}

        <Button
          isDisabled={pending || !productKey || !durationDays}
          variant="primary"
          onPress={() => void calculate()}
        >
          {t("admin.adsPricing.calculator.calculate")}
        </Button>
      </Card>

      <Card className="p-4">
        {quote ? (
          <div className="space-y-3">
            <div>
              <p className="text-sm font-black text-advo-text">
                {quote.productName}
              </p>
              <p className="text-xs text-advo-muted">
                {t("admin.adsPricing.calculator.days", {
                  count: quote.durationDays,
                })}
                {quote.premium
                  ? ` · ${t("admin.adsPricing.calculator.premiumLabel")}`
                  : ""}
              </p>
            </div>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-advo-muted">
                  {t("admin.adsPricing.calculator.base")}
                </dt>
                <dd className="font-bold">{formatTzs(quote.basePriceTzs)}</dd>
              </div>
              {quote.premiumSurchargeTzs !== "0" ? (
                <div className="flex justify-between">
                  <dt className="text-advo-muted">
                    {t("admin.adsPricing.calculator.premiumLine")}
                  </dt>
                  <dd className="font-bold">
                    {formatTzs(quote.premiumSurchargeTzs)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-[#DFE5EC] pt-1.5">
                <dt className="text-advo-muted">
                  {t("admin.adsPricing.calculator.subtotal")}
                </dt>
                <dd className="font-bold">{formatTzs(quote.subtotalTzs)}</dd>
              </div>
              {quote.discounts.map((discount) => (
                <div
                  className="flex justify-between text-[#2f7d4f]"
                  key={`${discount.source}-${discount.id ?? "partner"}`}
                >
                  <dt>{discount.name}</dt>
                  <dd>−{formatTzs(discount.amountTzs)}</dd>
                </div>
              ))}
              {quote.discountTotalTzs !== "0" ? (
                <div className="flex justify-between font-bold text-[#2f7d4f]">
                  <dt>{t("admin.adsPricing.calculator.totalDiscount")}</dt>
                  <dd>−{formatTzs(quote.discountTotalTzs)}</dd>
                </div>
              ) : null}
            </dl>
            <div className="flex items-center justify-between rounded-xl bg-[#F5F7FA] px-3 py-2.5">
              <span className="text-sm font-black text-advo-text">
                {t("admin.adsPricing.calculator.cashDue")}
              </span>
              <span className="text-lg font-black text-advo-text">
                {formatTzs(quote.cashDueTzs)}
              </span>
            </div>
            {quote.creditAppliedTzs !== "0" ? (
              <p className="text-xs text-advo-muted">
                {t("admin.adsPricing.calculator.credit", {
                  amount: formatTzs(quote.creditAppliedTzs),
                })}
              </p>
            ) : null}
            <p className="text-[11px] text-advo-muted">
              {t("admin.adsPricing.calculator.serverNote")}
            </p>
          </div>
        ) : (
          <p className="text-sm text-advo-muted">
            {t("admin.adsPricing.calculator.empty")}
          </p>
        )}
      </Card>
    </div>
  );
}

export function AdminAdsPricingScreen() {
  const { t } = useI18n();
  const products = useResource<AdProductRow[]>("/admin/ad-products");
  const discounts = useResource<AdDiscountRow[]>("/admin/ad-discounts");
  const [tab, setTab] = useState<"products" | "discounts" | "calculator">(
    "products",
  );
  const [flash, setFlash] = useState<string | null>(null);
  const [productTarget, setProductTarget] = useState<
    AdProductRow | null | undefined
  >(undefined);
  const [discountTarget, setDiscountTarget] = useState<
    AdDiscountRow | null | undefined
  >(undefined);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "product" | "discount";
    id: string;
    name: string;
  } | null>(null);

  const productRows = useMemo(() => products.data ?? [], [products.data]);
  const discountRows = useMemo(() => discounts.data ?? [], [discounts.data]);

  async function afterChange(message: string) {
    setFlash(message);
    await Promise.all([products.reload(), discounts.reload()]);
  }

  const tabs: Array<{ key: typeof tab; label: string }> = [
    { key: "products", label: t("admin.adsPricing.tab.products") },
    { key: "discounts", label: t("admin.adsPricing.tab.discounts") },
    { key: "calculator", label: t("admin.adsPricing.tab.calculator") },
  ];

  return (
    <div className="space-y-5">
      <PageHero
        actions={
          <Button
            variant="primary"
            onPress={() =>
              tab === "discounts"
                ? setDiscountTarget(null)
                : setProductTarget(null)
            }
          >
            <Plus className="size-4" />
            {tab === "discounts"
              ? t("admin.adsPricing.discounts.new")
              : t("admin.adsPricing.products.new")}
          </Button>
        }
        description={t("admin.adsPricing.description")}
        eyebrow={t("admin.adsPricing.eyebrow")}
        icon={<BadgeDollarSign className="size-5" />}
        title={t("admin.adsPricing.title")}
      />

      {flash ? <Notice tone="success">{flash}</Notice> : null}

      <div className="flex flex-wrap gap-4">
        <AdvoKpi
          hint={t("admin.adsPricing.kpi.productsHint")}
          label={t("admin.adsPricing.kpi.products")}
          value={productRows.length}
        />
        <AdvoKpi
          hint={t("admin.adsPricing.kpi.discountsHint")}
          label={t("admin.adsPricing.kpi.discounts")}
          value={discountRows.filter((row) => row.active).length}
        />
        <AdvoKpi
          hint={t("admin.adsPricing.kpi.channelsHint")}
          label={t("admin.adsPricing.kpi.channels")}
          value={new Set(productRows.map((row) => row.channel)).size}
        />
      </div>

      <div className="flex gap-1 rounded-xl bg-advo-surface-sunken p-1">
        {tabs.map((entry) => (
          <button
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition ${
              tab === entry.key
                ? "bg-advo-surface-soft text-advo-text shadow-sm"
                : "text-advo-muted hover:text-advo-text"
            }`}
            key={entry.key}
            onClick={() => setTab(entry.key)}
            type="button"
          >
            {entry.label}
          </button>
        ))}
      </div>

      {tab === "products" ? (
        <ResourceView resource={products}>
          {(data) => (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.length === 0 ? (
                <Card className="p-4 text-sm text-advo-muted">
                  {t("admin.adsPricing.products.empty")}
                </Card>
              ) : null}
              {productRows.map((row) => (
                <Card className="flex flex-col gap-3 p-4" key={row.id}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-advo-text">
                        {row.name}
                      </p>
                      <p className="font-mono text-[11px] text-advo-muted">
                        {row.key}
                      </p>
                    </div>
                    <StatusChip tone={row.active ? "success" : "default"}>
                      {row.active
                        ? t("admin.adsPricing.state.active")
                        : t("admin.adsPricing.state.inactive")}
                    </StatusChip>
                  </div>
                  <p className="text-xs text-advo-muted">
                    {t(`admin.adsPricing.channel.${row.channel}` as MessageKey)}
                  </p>
                  <ul className="space-y-1 text-xs">
                    {row.rates.map((rate) => (
                      <li
                        className="flex justify-between rounded-lg bg-[#F5F7FA] px-2.5 py-1.5"
                        key={rate.durationDays}
                      >
                        <span className="text-advo-muted">
                          {t("admin.adsPricing.calculator.days", {
                            count: rate.durationDays,
                          })}
                        </span>
                        <span
                          className={
                            rate.active
                              ? "font-bold text-advo-text"
                              : "font-bold text-advo-muted line-through"
                          }
                        >
                          {formatTzs(rate.priceTzs)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="flex flex-wrap gap-1.5 text-[11px] text-advo-muted">
                    {row.partnerDiscountBps > 0 ? (
                      <span className="rounded-full bg-[#EAF6EF] px-2 py-0.5 font-semibold text-[#2f7d4f]">
                        {t("admin.adsPricing.products.partner", {
                          percent: percent(row.partnerDiscountBps),
                        })}
                      </span>
                    ) : null}
                    {row.premiumSurchargeBps > 0 ? (
                      <span className="rounded-full bg-[#FFF4E3] px-2 py-0.5 font-semibold text-[#8a5a12]">
                        {t("admin.adsPricing.products.premium", {
                          percent: percent(row.premiumSurchargeBps),
                        })}
                      </span>
                    ) : null}
                    {row.commissionEligible ? (
                      <span className="rounded-full bg-[#EEF2F7] px-2 py-0.5 font-semibold">
                        {t("admin.adsPricing.products.commission")}
                      </span>
                    ) : null}
                  </p>
                  <div className="mt-auto flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() => setProductTarget(row)}
                    >
                      <Pencil className="size-3.5" />
                      {t("admin.adsPricing.action.edit")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() =>
                        setDeleteTarget({
                          kind: "product",
                          id: row.id,
                          name: row.name,
                        })
                      }
                    >
                      <Trash2 className="size-3.5" />
                      {t("admin.adsPricing.action.delete")}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ResourceView>
      ) : null}

      {tab === "discounts" ? (
        <ResourceView resource={discounts}>
          {(data) => (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.length === 0 ? (
                <Card className="p-4 text-sm text-advo-muted">
                  {t("admin.adsPricing.discounts.empty")}
                </Card>
              ) : null}
              {discountRows.map((row) => (
                <Card className="flex flex-col gap-2.5 p-4" key={row.id}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-black text-advo-text">
                        {row.name}
                      </p>
                      {row.code ? (
                        <p className="font-mono text-[11px] text-advo-muted">
                          {row.code}
                        </p>
                      ) : null}
                    </div>
                    <StatusChip tone={row.active ? "success" : "default"}>
                      {row.active
                        ? t("admin.adsPricing.state.active")
                        : t("admin.adsPricing.state.inactive")}
                    </StatusChip>
                  </div>
                  <p className="text-lg font-black text-advo-text">
                    {row.kind === "PERCENTAGE"
                      ? percent(row.valueBps ?? 0)
                      : formatTzs(row.amountTzs)}
                  </p>
                  <p className="text-xs text-advo-muted">
                    {t(
                      `admin.adsPricing.discount.eligibility.${row.eligibility}` as MessageKey,
                    )}
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {row.channels.length === 0 ? (
                      <span className="rounded-full bg-[#EEF2F7] px-2 py-0.5 font-semibold">
                        {t("admin.adsPricing.discounts.allChannels")}
                      </span>
                    ) : (
                      row.channels.map((channel) => (
                        <span
                          className="rounded-full bg-[#EEF2F7] px-2 py-0.5 font-semibold"
                          key={channel}
                        >
                          {t(
                            `admin.adsPricing.channel.${channel}` as MessageKey,
                          )}
                        </span>
                      ))
                    )}
                    {row.stackable ? (
                      <span className="rounded-full bg-[#FFF4E3] px-2 py-0.5 font-semibold text-[#8a5a12]">
                        {t("admin.adsPricing.discounts.stackable")}
                      </span>
                    ) : null}
                    {row.isCredit ? (
                      <span className="rounded-full bg-[#EAF6EF] px-2 py-0.5 font-semibold text-[#2f7d4f]">
                        {t("admin.adsPricing.discounts.credit")}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-advo-muted">
                    {t("admin.adsPricing.discounts.usage", {
                      used: row.usedCount,
                      max: row.maxUses ?? "∞",
                    })}
                    {row.endsAt
                      ? ` · ${t("admin.adsPricing.discounts.ends", {
                          date: row.endsAt.slice(0, 10),
                        })}`
                      : ""}
                  </p>
                  <div className="mt-auto flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() => setDiscountTarget(row)}
                    >
                      <Pencil className="size-3.5" />
                      {t("admin.adsPricing.action.edit")}
                    </Button>
                    <Button
                      isDisabled={row.usedCount > 0}
                      size="sm"
                      variant="ghost"
                      onPress={() =>
                        setDeleteTarget({
                          kind: "discount",
                          id: row.id,
                          name: row.name,
                        })
                      }
                    >
                      <Trash2 className="size-3.5" />
                      {t("admin.adsPricing.action.delete")}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ResourceView>
      ) : null}

      {tab === "calculator" ? (
        <QuoteCalculator products={productRows} t={t} />
      ) : null}

      <p className="text-xs text-advo-muted">
        {t("admin.adsPricing.footerNote")}
      </p>

      <ProductFormModal
        onClose={() => setProductTarget(undefined)}
        onSaved={afterChange}
        open={productTarget !== undefined}
        t={t}
        target={productTarget ?? null}
      />

      <DiscountFormModal
        onClose={() => setDiscountTarget(undefined)}
        onSaved={afterChange}
        open={discountTarget !== undefined}
        t={t}
        target={discountTarget ?? null}
      />

      <ReasonDialog
        labels={{
          title: t("admin.adsPricing.delete.title"),
          note: t("admin.adsPricing.delete.note"),
          reasonLabel: t("admin.adsPricing.delete.reasonLabel"),
          reasonPlaceholder: t("admin.adsPricing.delete.reasonPlaceholder"),
          tooShort: t("admin.adsPricing.delete.tooShort"),
          cancel: t("admin.adsPricing.product.form.cancel"),
          confirm: t("admin.adsPricing.action.delete"),
        }}
        onClose={() => setDeleteTarget(null)}
        onSubmit={async (reason) => {
          if (!deleteTarget) return;
          const path =
            deleteTarget.kind === "product" ? "ad-products" : "ad-discounts";
          await api.request(`/admin/${path}/${deleteTarget.id}`, {
            method: "DELETE",
            body: JSON.stringify({ reason }),
          });
          await afterChange(
            t("admin.adsPricing.delete.success", { name: deleteTarget.name }),
          );
        }}
        open={deleteTarget !== null}
        summary={
          deleteTarget ? (
            <p className="text-sm font-bold text-advo-text">
              {deleteTarget.name}
            </p>
          ) : null
        }
        tone="danger"
      />
    </div>
  );
}
