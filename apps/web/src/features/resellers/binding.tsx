"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDuration, formatTzs } from "@advo/api-client";
import { Button, Card, Modal, useOverlayState } from "@heroui/react";
import { Notice } from "@advo/ui";
import { Link2, RefreshCw, Search, Wifi } from "lucide-react";
import { Field, PageHero, ResourceView, SelectField } from "@/features/common/components";
import { useSiteScope } from "@/features/resellers/site-scope";
import { api } from "@/lib/api";
import { formValues, useAction, useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

type ConnectedClient = {
  mac: string;
  name?: string;
  ip?: string;
  apName?: string;
  apMac?: string;
  ssidName?: string;
  deviceType?: string;
  bindable: boolean;
  blockReason: "blocked" | "has_access" | "missing_connection" | null;
  access: { id: string; state: string; source: "mobile" | "voucher" | "binding" | null } | null;
};

type ConnectedPage = { clients: ConnectedClient[]; page: number; pageSize: number; total: number };
type WifiPackage = { id: string; currentRevision: { name: string; isTrial?: boolean; priceTzs: string; durationSeconds: number } | null };
type BindingGrant = { id: string; state: string; devices?: Array<{ authState: string; lastError: string | null }> };
const grantFailed = new Set(["ACTIVATION_FAILED", "REVOKED", "EXPIRED", "QUOTA_EXHAUSTED"]);

export function ResellerBindingScreen() {
  const { t } = useI18n();
  const { sites, siteId, setSiteId, loading } = useSiteScope();
  const selectedSiteId = siteId ?? (sites.length === 1 ? sites[0]?.id : undefined);
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PageHero title={t("nav.binding")} description={t("reseller.binding.subtitle")} icon={<Link2 />} iconTone="accent" />
      <Card className="max-w-md p-4">
        <SelectField
          label={t("reseller.binding.site")}
          name="binding-site"
          value={selectedSiteId ?? ""}
          onChange={(event) => setSiteId(event.target.value || null)}
          options={[{ value: "", label: t("reseller.binding.selectSite") }, ...sites.map(({ id, name }) => ({ value: id, label: name }))]}
        />
      </Card>
      {selectedSiteId ? <BindingSite key={selectedSiteId} siteId={selectedSiteId} /> : (
        <p className="text-sm text-advo-muted">{t(loading ? "common.loading" : "reseller.binding.selectSite")}</p>
      )}
    </div>
  );
}

function BindingSite({ siteId }: { siteId: string }) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ConnectedClient | null>(null);
  const [lastGrant, setLastGrant] = useState<BindingGrant | null>(null);
  const params = new URLSearchParams({ siteId, page: String(page), q: query });
  const resource = useResource<ConnectedPage>(`/reseller/binding/clients?${params.toString()}`);
  const { reload: reloadClients } = resource;
  const grant = useResource<BindingGrant>(lastGrant ? `/reseller/grants/${lastGrant.id}` : null);
  const { reload: reloadGrant } = grant;
  const state = grant.data?.state ?? lastGrant?.state;
  const device = grant.data?.devices?.[0];
  const failed = Boolean(state && grantFailed.has(state) || device?.authState === "FAILED");
  const active = state === "ACTIVE";

  useEffect(() => {
    if (!lastGrant || active || failed) return;
    let checks = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void reloadGrant();
      if (++checks >= 15) window.clearInterval(timer);
    }, 2_000);
    return () => window.clearInterval(timer);
  }, [lastGrant, active, failed, reloadGrant]);

  useEffect(() => {
    if (active || failed) void reloadClients();
  }, [active, failed, reloadClients]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-bold text-advo-text">{t("reseller.binding.clients")}</h2>
        <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim());
          setPage(1);
        }}>
          <Field label={t("reseller.binding.search")} name="search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Button type="submit" variant="outline"><Search aria-hidden="true" className="size-4" />{t("reseller.binding.search")}</Button>
          <Button type="button" variant="outline" aria-label={t("common.refresh")} onPress={() => void reloadClients()}>
            <RefreshCw aria-hidden="true" className="size-4" />
          </Button>
        </form>
      </div>
      {lastGrant ? (
        <Notice tone={failed ? "danger" : active ? "success" : "accent"}>
          <span>{failed ? device?.lastError || t("reseller.binding.failed") : t(active ? "reseller.binding.active" : "reseller.binding.pending")}</span>{" "}
          <Link href="/reseller/customers" className="font-bold underline">{t("nav.customersAndAccess")}</Link>
        </Notice>
      ) : null}
      <ResourceView resource={resource}>
        {(data) => (
          <>
            {data.clients.length === 0 ? <Card className="p-6 text-sm text-advo-muted">{t("reseller.binding.empty")}</Card> : (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {data.clients.map((client) => (
                  <Card key={client.mac} className="flex min-w-0 flex-col gap-3 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-advo-blue/10 text-advo-blue">
                        <Wifi aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-advo-text" title={client.name || client.mac}>{client.name || client.mac}</p>
                        <p className="text-xs text-advo-muted">{client.mac}{client.ip ? ` · ${client.ip}` : ""}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="min-w-0 break-words text-xs text-advo-muted">{[client.ssidName, client.apName].filter(Boolean).join(" · ")}</span>
                      {client.bindable ? <Button size="sm" variant="primary" onPress={() => setSelected(client)}>{t("reseller.binding.bind")}</Button> : (
                        <span className="rounded-full bg-advo-page px-2 py-1 text-xs font-semibold text-advo-muted">
                          {client.access?.source
                            ? t(client.access.source === "binding" ? "nav.binding" :
                              client.access.source === "mobile" ? "reseller.customers.source.mobilePayment" : "reseller.customers.source.voucher")
                            : t(`reseller.binding.reason.${client.blockReason ?? "missing_connection"}`)}
                        </span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
            {data.total > data.pageSize ? (
              <nav aria-label={t("reseller.binding.clients")} className="flex items-center justify-end gap-3 text-sm text-advo-muted">
                <Button variant="outline" size="sm" isDisabled={page <= 1} onPress={() => setPage((current) => current - 1)}>{t("reseller.binding.previous")}</Button>
                <span>{t("reseller.binding.page", { page, pages: Math.ceil(data.total / data.pageSize) })}</span>
                <Button variant="outline" size="sm" isDisabled={page * data.pageSize >= data.total} onPress={() => setPage((current) => current + 1)}>{t("reseller.binding.next")}</Button>
              </nav>
            ) : null}
          </>
        )}
      </ResourceView>
      {selected ? <BindDialog client={selected} siteId={siteId} onClose={() => setSelected(null)} onCreated={(created) => {
        setLastGrant(created);
        setSelected(null);
        void reloadClients();
      }} /> : null}
    </section>
  );
}

function BindDialog({ client, siteId, onClose, onCreated }: {
  client: ConnectedClient; siteId: string; onClose: () => void; onCreated: (grant: BindingGrant) => void;
}) {
  const { t } = useI18n();
  const packages = useResource<WifiPackage[]>(`/reseller/packages?siteId=${encodeURIComponent(siteId)}`);
  const [packageId, setPackageId] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const action = useAction(async (form: HTMLFormElement) => {
    const values = formValues(form);
    return api.post<BindingGrant>("/reseller/binding", {
      siteId, clientMac: client.mac, packageId, amountTzs: values.amountTzs || "0", requestId,
    });
  }, onCreated);
  const overlay = useOverlayState({ isOpen: true, onOpenChange: (open) => {
    if (!open && !action.pending) onClose();
  } });
  const packageOptions = (packages.data ?? []).flatMap(({ id, currentRevision }) => currentRevision && !currentRevision.isTrial ? [{
    value: id,
    label: `${currentRevision.name} · ${formatDuration(currentRevision.durationSeconds)} · ${formatTzs(currentRevision.priceTzs)}`,
  }] : []);

  return (
    <Modal.Root state={overlay}>
      <Modal.Backdrop isDismissable={!action.pending} isKeyboardDismissDisabled={action.pending}>
        <Modal.Container size="md">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>{t("reseller.binding.bindTitle")}</Modal.Heading>
              <p className="text-sm text-advo-muted">{client.name || client.mac}</p>
            </Modal.Header>
            <Modal.Body>
              <dl className="mb-4 grid grid-cols-2 gap-2 text-xs">
                {([
                  ["MAC", client.mac], ["IP", client.ip], ["Wi-Fi", client.ssidName],
                  [t("reseller.binding.accessPoint"), client.apName || client.apMac],
                  [t("reseller.binding.deviceType"), client.deviceType],
                ] as const).map(([label, value]) => (
                  <div key={label} className="min-w-0"><dt className="text-advo-muted">{label}</dt><dd className="break-all font-semibold text-advo-text">{value || "—"}</dd></div>
                ))}
              </dl>
              <form className="space-y-3" onSubmit={(event) => {
                event.preventDefault();
                if (packageId && !packages.loading) void action.run(event.currentTarget);
              }}>
                {packages.error ? <Notice tone="danger">{packages.error.message}</Notice> : null}
                {action.error ? <Notice tone="danger">{action.error}</Notice> : null}
                <SelectField
                  label={t("reseller.binding.package")} name="packageId" required value={packageId}
                  onChange={(event) => setPackageId(event.target.value)}
                  options={[{ value: "", label: t(packages.loading ? "common.loading" : "reseller.binding.selectPackage") }, ...packageOptions]}
                />
                {!packages.loading && !packages.error && !packageOptions.length ? <p className="text-xs text-advo-muted">{t("reseller.binding.noPackages")}</p> : null}
                <Field label={t("reseller.binding.cash")} name="amountTzs" inputMode="numeric" pattern="0|[1-9][0-9]{0,14}" defaultValue="0" />
                <p className="text-xs text-advo-muted">{t("reseller.binding.cashHint")}</p>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" type="button" onPress={onClose} isDisabled={action.pending}>{t("common.cancel")}</Button>
                  <Button variant="primary" type="submit" isDisabled={!packageId || action.pending || packages.loading}>
                    {t(action.pending ? "common.loading" : "reseller.binding.bind")}
                  </Button>
                </div>
              </form>
            </Modal.Body>
            <Modal.CloseTrigger aria-label={t("common.close")} isDisabled={action.pending} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
