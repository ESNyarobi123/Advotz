"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDateTime, zonedInputToIso } from "@advo/api-client";
import {
  AD_BANNER_POSITIONS,
  type AdBannerSlotView,
  type AdCampaignView,
} from "@advo/contracts";
import { Button, Card, Modal, useOverlayState } from "@heroui/react";
import { Notice, StatusChip } from "@advo/ui";
import { CalendarPlus, Layers, Trash2 } from "lucide-react";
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

type SiteRow = {
  id: string;
  name: string;
  slug: string;
  reseller: { businessName: string };
};

function SlotFormModal({
  site,
  position,
  campaigns,
  open,
  onClose,
  onSaved,
  t,
}: {
  site: SiteRow | null;
  position: number;
  campaigns: AdCampaignView[];
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
  t: T;
}) {
  const overlay = useOverlayState({
    isOpen: open,
    onOpenChange: (next) => (!next ? onClose() : undefined),
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save(form: HTMLFormElement) {
    const values = formValues(form);
    const startsAt = zonedInputToIso(values.startsAt);
    const endsAt = zonedInputToIso(values.endsAt);
    if (!site || !values.campaignId || !startsAt || !endsAt) {
      setError(t("admin.bannerInventory.form.error.required"));
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api.post("/admin/banner-slots", {
        siteId: site.id,
        campaignId: values.campaignId,
        position,
        startsAt,
        endsAt,
      });
      await onSaved(
        t("admin.bannerInventory.form.success", {
          position,
          site: site.name,
        }),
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
                {t("admin.bannerInventory.form.title", {
                  position,
                  site: site?.name ?? "",
                })}
              </Modal.Heading>
              <p className="mt-1 text-xs text-advo-muted">
                {t("admin.bannerInventory.form.description")}
              </p>
            </Modal.Header>
            <Modal.Body>
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(e.currentTarget);
                }}
              >
                <SelectField
                  label={t("admin.bannerInventory.form.campaign")}
                  name="campaignId"
                  options={[
                    { value: "", label: "—" },
                    ...campaigns
                      .filter((campaign) => campaign.status !== "ENDED")
                      .map((campaign) => ({
                        value: campaign.id,
                        label: `${campaign.name} (${campaign.status})`,
                      })),
                  ]}
                  required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label={t("admin.bannerInventory.form.startsAt")}
                    name="startsAt"
                    required
                    type="datetime-local"
                  />
                  <Field
                    label={t("admin.bannerInventory.form.endsAt")}
                    name="endsAt"
                    required
                    type="datetime-local"
                  />
                </div>
                {error ? <Notice tone="danger">{error}</Notice> : null}
                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button type="button" variant="ghost" onPress={onClose}>
                    {t("admin.bannerInventory.form.cancel")}
                  </Button>
                  <Button isDisabled={pending} type="submit" variant="primary">
                    {t("admin.bannerInventory.form.submit")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger
              aria-label={t("admin.bannerInventory.form.cancel")}
            />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}

export function AdminBannerInventoryScreen() {
  const { t } = useI18n();
  const sites = useResource<SiteRow[]>("/admin/sites");
  const campaigns = useResource<AdCampaignView[]>("/admin/campaigns");
  const [siteId, setSiteId] = useState("");
  const [slots, setSlots] = useState<AdBannerSlotView[]>([]);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [reserve, setReserve] = useState<number | null>(null);
  const [releaseTarget, setReleaseTarget] = useState<AdBannerSlotView | null>(
    null,
  );

  const site = useMemo(
    () => (sites.data ?? []).find((row) => row.id === siteId) ?? null,
    [sites.data, siteId],
  );

  useEffect(() => {
    if (!siteId) {
      const first = (sites.data ?? [])[0];
      if (first) setSiteId(first.id);
    }
  }, [siteId, sites.data]);

  async function loadSlots(target: string) {
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      setSlots(
        await api.get<AdBannerSlotView[]>(
          `/admin/banner-slots?siteId=${encodeURIComponent(target)}`,
        ),
      );
    } catch (err) {
      setSlotsError(errorMessage(err));
    } finally {
      setSlotsLoading(false);
    }
  }

  useEffect(() => {
    if (siteId) void loadSlots(siteId);
  }, [siteId]);

  async function afterChange(message: string) {
    setFlash(message);
    if (siteId) await loadSlots(siteId);
  }

  return (
    <div className="space-y-5">
      <PageHero
        description={t("admin.bannerInventory.description")}
        eyebrow={t("admin.bannerInventory.eyebrow")}
        icon={<Layers className="size-5" />}
        title={t("admin.bannerInventory.title")}
      />

      {flash ? <Notice tone="success">{flash}</Notice> : null}

      <ResourceView resource={sites}>
        {() => (
          <Card className="p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label={t("admin.bannerInventory.site")}
                name="inventorySite"
                onChange={(e) => setSiteId(e.target.value)}
                options={(sites.data ?? []).map((row) => ({
                  value: row.id,
                  label: `${row.name} · ${row.reseller.businessName}`,
                }))}
                value={siteId}
              />
              <div className="flex items-end pb-1 text-xs text-advo-muted">
                {t("admin.bannerInventory.legend")}
              </div>
            </div>
          </Card>
        )}
      </ResourceView>

      {slotsError ? <Notice tone="danger">{slotsError}</Notice> : null}

      {siteId ? (
        <div
          aria-busy={slotsLoading}
          className={`grid gap-3 sm:grid-cols-2 xl:grid-cols-3 ${
            slotsLoading ? "opacity-70" : ""
          }`}
        >
          {AD_BANNER_POSITIONS.map((position) => {
            const rows = slots.filter((slot) => slot.position === position);
            const internal =
              position === AD_BANNER_POSITIONS[AD_BANNER_POSITIONS.length - 1];
            return (
              <Card className="flex flex-col gap-2.5 p-4" key={position}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-advo-text">
                      {internal
                        ? t("admin.bannerInventory.internalTitle", { position })
                        : t("admin.bannerInventory.position", { position })}
                    </p>
                    <p className="text-[11px] text-advo-muted">
                      {internal
                        ? t("admin.bannerInventory.internalHint")
                        : rows.length === 0
                          ? t("admin.bannerInventory.free")
                          : t("admin.bannerInventory.reservedCount", {
                              count: rows.length,
                            })}
                    </p>
                  </div>
                  {internal ? (
                    <StatusChip tone="accent">
                      {t("admin.bannerInventory.internal")}
                    </StatusChip>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onPress={() => setReserve(position)}
                    >
                      <CalendarPlus className="size-3.5" />
                      {t("admin.bannerInventory.reserve")}
                    </Button>
                  )}
                </div>

                {rows.map((slot) => (
                  <div
                    className="rounded-xl border border-[#DFE5EC] p-2.5 text-xs"
                    key={slot.id}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-advo-text">
                        {slot.campaignName ?? "—"}
                      </p>
                      <StatusChip
                        tone={
                          slot.state === "RELEASED"
                            ? "default"
                            : slot.state === "ACTIVE"
                              ? "success"
                              : "warning"
                        }
                      >
                        {t(
                          `admin.bannerInventory.state.${slot.state}` as MessageKey,
                        )}
                      </StatusChip>
                    </div>
                    <p className="mt-1 text-[11px] text-advo-muted">
                      {formatDateTime(slot.startsAt)} →{" "}
                      {formatDateTime(slot.endsAt)}
                    </p>
                    {slot.state !== "RELEASED" ? (
                      <Button
                        className="mt-1.5"
                        size="sm"
                        variant="ghost"
                        onPress={() => setReleaseTarget(slot)}
                      >
                        <Trash2 className="size-3.5" />
                        {t("admin.bannerInventory.release")}
                      </Button>
                    ) : null}
                  </div>
                ))}
              </Card>
            );
          })}
        </div>
      ) : null}

      <SlotFormModal
        campaigns={campaigns.data ?? []}
        onClose={() => setReserve(null)}
        onSaved={async (message) => {
          setFlash(message);
          if (siteId) await loadSlots(siteId);
        }}
        open={reserve !== null}
        position={reserve ?? 1}
        site={site}
        t={t}
      />

      <ReasonDialog
        labels={{
          title: t("admin.bannerInventory.releaseTitle"),
          note: t("admin.bannerInventory.releaseNote"),
          reasonLabel: t("admin.bannerInventory.releaseReason"),
          reasonPlaceholder: t(
            "admin.bannerInventory.releaseReasonPlaceholder",
          ),
          tooShort: t("admin.bannerInventory.tooShort"),
          cancel: t("admin.bannerInventory.form.cancel"),
          confirm: t("admin.bannerInventory.release"),
        }}
        onClose={() => setReleaseTarget(null)}
        onSubmit={async (reason) => {
          if (!releaseTarget) return;
          await api.request(`/admin/banner-slots/${releaseTarget.id}`, {
            method: "DELETE",
            body: JSON.stringify({ reason }),
          });
          await afterChange(t("admin.bannerInventory.released"));
        }}
        open={releaseTarget !== null}
        summary={
          releaseTarget ? (
            <div className="text-sm">
              <p className="font-bold text-advo-text">
                {releaseTarget.campaignName ?? "—"}
              </p>
              <p className="text-[11px] text-advo-muted">
                {t("admin.bannerInventory.position", {
                  position: releaseTarget.position,
                })}
              </p>
            </div>
          ) : null
        }
        tone="danger"
      />
    </div>
  );
}
