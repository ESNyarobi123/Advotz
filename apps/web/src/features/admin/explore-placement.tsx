"use client";

import { useEffect, useState } from "react";
import type { ExplorePlacementSettings } from "@advo/contracts";
import { Button, Card, Switch } from "@heroui/react";
import { Notice } from "@advo/ui";
import { ListOrdered } from "lucide-react";
import { Field, PageHero, ResourceView } from "@/features/common/components";
import { api, errorMessage } from "@/lib/api";
import { formValues, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

export function AdminExplorePlacementScreen() {
  const { t } = useI18n();
  const settings = useResource<ExplorePlacementSettings>(
    "/admin/explore-placement",
  );
  const [enabled, setEnabled] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (settings.data) setEnabled(settings.data.enabled);
  }, [settings.data]);

  async function save(form: HTMLFormElement) {
    const values = formValues(form);
    setPending(true);
    setError(null);
    try {
      await api.put("/admin/explore-placement", {
        enabled,
        featuredSlots: Number(values.featuredSlots ?? 0),
        sponsoredEvery: Number(values.sponsoredEvery ?? 4),
      });
      setFlash(t("admin.explorePlacement.saved"));
      await settings.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHero
        description={t("admin.explorePlacement.description")}
        eyebrow={t("admin.explorePlacement.eyebrow")}
        icon={<ListOrdered className="size-5" />}
        title={t("admin.explorePlacement.title")}
      />

      {flash ? <Notice tone="success">{flash}</Notice> : null}

      <ResourceView resource={settings}>
        {(data) => (
          <Card className="max-w-2xl p-5">
            <form
              className="space-y-4"
              key={`${data.enabled}-${data.featuredSlots}-${data.sponsoredEvery}`}
              onSubmit={(e) => {
                e.preventDefault();
                void save(e.currentTarget);
              }}
            >
              <Switch
                aria-label={t("admin.explorePlacement.enabled")}
                isSelected={enabled}
                onChange={setEnabled}
                size="sm"
              >
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <span className="text-sm text-advo-text">
                    {t("admin.explorePlacement.enabled")}
                  </span>
                </Switch.Content>
              </Switch>
              <p className="text-[11px] text-advo-muted">
                {t("admin.explorePlacement.enabledHint")}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  defaultValue={String(data.featuredSlots)}
                  hint={t("admin.explorePlacement.featuredHint")}
                  label={t("admin.explorePlacement.featuredSlots")}
                  max={5}
                  min={0}
                  name="featuredSlots"
                  type="number"
                />
                <Field
                  defaultValue={String(data.sponsoredEvery)}
                  hint={t("admin.explorePlacement.everyHint")}
                  label={t("admin.explorePlacement.sponsoredEvery")}
                  max={10}
                  min={1}
                  name="sponsoredEvery"
                  type="number"
                />
              </div>

              <div className="rounded-xl bg-[#F5F7FA] p-3 text-xs text-advo-muted">
                {t("admin.explorePlacement.preview", {
                  slots: data.featuredSlots,
                  every: data.sponsoredEvery,
                })}
              </div>

              {error ? <Notice tone="danger">{error}</Notice> : null}

              <div className="flex justify-end">
                <Button isDisabled={pending} type="submit" variant="primary">
                  {t("admin.explorePlacement.save")}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </ResourceView>

      <p className="text-xs text-advo-muted">
        {t("admin.explorePlacement.note")}
      </p>
    </div>
  );
}
