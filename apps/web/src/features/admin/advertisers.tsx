"use client";

import { useMemo, useState } from "react";
import {
  Button,
  Card,
  Label,
  Modal,
  Switch,
  useOverlayState,
} from "@heroui/react";
import { Notice, StatusChip } from "@advo/ui";
import { Building2, Pencil, Plus, Trash2 } from "lucide-react";
import { Field, PageHero, ResourceView } from "@/features/common/components";
import { ReasonDialog } from "@/features/common/reason-dialog";
import { api, errorMessage } from "@/lib/api";
import { formValues, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { MessageKey, TranslateVars } from "@advo/i18n";

type T = (key: MessageKey, vars?: TranslateVars) => string;

export type AdvertiserRow = {
  id: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  notes: string;
  active: boolean;
  campaignCount: number;
  hasAccount: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

function AdvertiserFormModal({
  target,
  open,
  onClose,
  onSaved,
  t,
}: {
  target: AdvertiserRow | null;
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

  async function save(form: HTMLFormElement) {
    const values = formValues(form);
    const name = (values.name ?? "").trim();
    if (!name) {
      setError(t("admin.advertisers.form.error.name"));
      return;
    }
    const email = (values.email ?? "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("admin.advertisers.form.error.email"));
      return;
    }

    setPending(true);
    setError(null);
    try {
      const payload = {
        name,
        contactName: (values.contactName ?? "").trim() || null,
        phone: (values.phone ?? "").trim() || null,
        email: email || null,
        notes: (values.notes ?? "").trim(),
        active,
      };
      if (editing && target) {
        await api.put(`/admin/advertisers/${target.id}`, payload);
      } else {
        await api.post("/admin/advertisers", payload);
      }
      await onSaved(
        t(
          editing
            ? "admin.advertisers.form.successEdit"
            : "admin.advertisers.form.successCreate",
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
        <Modal.Container size="md">
          <Modal.Dialog className="bg-white">
            <Modal.Header>
              <Modal.Heading className="text-base font-black text-advo-text">
                {editing && target
                  ? t("admin.advertisers.form.titleEdit", { name: target.name })
                  : t("admin.advertisers.form.titleCreate")}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.advertisers.form.description")}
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
                    label={t("admin.advertisers.form.name")}
                    name="name"
                    required
                  />
                  <Field
                    defaultValue={target?.contactName ?? ""}
                    label={t("admin.advertisers.form.contactName")}
                    name="contactName"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    defaultValue={target?.phone ?? ""}
                    label={t("admin.advertisers.form.phone")}
                    name="phone"
                    placeholder="+255..."
                  />
                  <Field
                    defaultValue={target?.email ?? ""}
                    label={t("admin.advertisers.form.email")}
                    name="email"
                    type="email"
                  />
                </div>
                <div>
                  <Label htmlFor="f-notes">
                    {t("admin.advertisers.form.notes")}
                  </Label>
                  <textarea
                    className="mt-1.5 w-full rounded-xl border border-[#DFE5EC] bg-white px-3 py-2 text-sm"
                    defaultValue={target?.notes ?? ""}
                    id="f-notes"
                    name="notes"
                    rows={3}
                  />
                </div>
                <Switch
                  aria-label={t("admin.advertisers.form.active")}
                  isSelected={active}
                  onChange={setActive}
                  size="sm"
                >
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <span className="text-sm text-advo-text">
                      {t("admin.advertisers.form.active")}
                    </span>
                  </Switch.Content>
                </Switch>

                {error ? <Notice tone="danger">{error}</Notice> : null}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onPress={onClose}>
                    {t("admin.advertisers.form.cancel")}
                  </Button>
                  <Button isDisabled={pending} type="submit" variant="primary">
                    {editing
                      ? t("admin.advertisers.form.submitEdit")
                      : t("admin.advertisers.form.submitCreate")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger
              aria-label={t("admin.advertisers.form.cancel")}
            />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

export function AdminAdvertisersScreen() {
  const { t } = useI18n();
  const advertisers = useResource<AdvertiserRow[]>("/admin/advertisers");
  const [flash, setFlash] = useState<string | null>(null);
  const [formTarget, setFormTarget] = useState<
    AdvertiserRow | null | undefined
  >(undefined);
  const [deleteTarget, setDeleteTarget] = useState<AdvertiserRow | null>(null);

  const rows = useMemo(() => advertisers.data ?? [], [advertisers.data]);

  async function afterChange(message: string) {
    setFlash(message);
    await advertisers.reload();
  }

  return (
    <div className="space-y-5">
      <PageHero
        actions={
          <Button variant="primary" onPress={() => setFormTarget(null)}>
            <Plus className="size-4" />
            {t("admin.advertisers.new")}
          </Button>
        }
        description={t("admin.advertisers.description")}
        eyebrow={t("admin.advertisers.eyebrow")}
        icon={<Building2 className="size-5" />}
        title={t("admin.advertisers.title")}
      />

      {flash ? <Notice tone="success">{flash}</Notice> : null}

      <ResourceView resource={advertisers}>
        {(data) => (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.length === 0 ? (
              <Card className="p-4 text-sm text-advo-muted">
                {t("admin.advertisers.empty")}
              </Card>
            ) : null}
            {rows.map((row) => (
              <Card className="flex flex-col gap-2.5 p-4" key={row.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-advo-text">
                      {row.name}
                    </p>
                    {row.contactName ? (
                      <p className="text-xs text-advo-muted">
                        {row.contactName}
                      </p>
                    ) : null}
                  </div>
                  <StatusChip tone={row.active ? "success" : "default"}>
                    {row.active
                      ? t("admin.advertisers.state.active")
                      : t("admin.advertisers.state.inactive")}
                  </StatusChip>
                </div>
                <p className="text-xs text-advo-muted">
                  {[row.phone, row.email].filter(Boolean).join(" · ") ||
                    t("admin.advertisers.noContact")}
                </p>
                <p className="text-[11px] text-advo-muted">
                  {t("admin.advertisers.campaigns", {
                    count: row.campaignCount,
                  })}
                </p>
                {row.hasAccount ? (
                  <StatusChip tone={row.verifiedAt ? "success" : "warning"}>
                    {row.verifiedAt
                      ? t("admin.advertisers.account.verified")
                      : t("admin.advertisers.account.unverified")}
                  </StatusChip>
                ) : null}
                <div className="mt-auto flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onPress={() => setFormTarget(row)}
                  >
                    <Pencil className="size-3.5" />
                    {t("admin.advertisers.action.edit")}
                  </Button>
                  <Button
                    isDisabled={row.campaignCount > 0}
                    size="sm"
                    variant="ghost"
                    onPress={() => setDeleteTarget(row)}
                  >
                    <Trash2 className="size-3.5" />
                    {t("admin.advertisers.action.delete")}
                  </Button>
                </div>
                {row.campaignCount > 0 ? (
                  <p className="text-[11px] text-advo-muted">
                    {t("admin.advertisers.delete.inUse")}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </ResourceView>

      <AdvertiserFormModal
        onClose={() => setFormTarget(undefined)}
        onSaved={afterChange}
        open={formTarget !== undefined}
        t={t}
        target={formTarget ?? null}
      />

      <ReasonDialog
        labels={{
          title: t("admin.advertisers.delete.title"),
          note: t("admin.advertisers.delete.note"),
          reasonLabel: t("admin.advertisers.delete.reasonLabel"),
          reasonPlaceholder: t("admin.advertisers.delete.reasonPlaceholder"),
          tooShort: t("admin.advertisers.delete.tooShort"),
          cancel: t("admin.advertisers.form.cancel"),
          confirm: t("admin.advertisers.action.delete"),
        }}
        onClose={() => setDeleteTarget(null)}
        onSubmit={async (reason) => {
          if (!deleteTarget) return;
          await api.request(`/admin/advertisers/${deleteTarget.id}`, {
            method: "DELETE",
            body: JSON.stringify({ reason }),
          });
          await afterChange(
            t("admin.advertisers.delete.success", {
              name: deleteTarget.name,
            }),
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
