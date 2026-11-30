"use client";

import { useEffect, useState } from "react";
import { Button, Card } from "@heroui/react";
import { Notice, StatusChip } from "@advo/ui";
import {
  ADMIN_PERMISSIONS,
  type AdminPermission,
  type AdminStaffView,
} from "@advo/contracts";
import { KeyRound, ShieldCheck } from "lucide-react";
import { PageHero, ResourceView } from "@/features/common/components";
import { useSessionUser } from "@/features/shell/DashboardShell";
import { api, errorMessage } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

const PERMISSION_KEY = {
  ADS_MANAGE_PRICING: "admin.permissions.perm.pricing",
  ADS_MANAGE_CAMPAIGNS: "admin.permissions.perm.campaigns",
  ADS_REVIEW_CAMPAIGNS: "admin.permissions.perm.review",
  ADS_MANAGE_PARTNERS: "admin.permissions.perm.partners",
  ADS_VIEW_REVENUE: "admin.permissions.perm.revenue",
  STAFF_MANAGE: "admin.permissions.perm.staff",
} as const satisfies Record<AdminPermission, string>;

const ROLES = [
  {
    role: "admin.permissions.role.admin",
    home: "/admin",
    body: "admin.permissions.role.adminBody",
  },
  {
    role: "admin.permissions.role.reseller",
    home: "/reseller",
    body: "admin.permissions.role.resellerBody",
  },
  {
    role: "admin.permissions.role.agent",
    home: "/agent",
    body: "admin.permissions.role.agentBody",
  },
  {
    role: "admin.permissions.role.advertiser",
    home: "/advertiser",
    body: "admin.permissions.role.advertiserBody",
  },
] as const;

/**
 * Staff scopes for the Ads manager.
 *
 * An Admin with no permissions is a full Admin. Narrowing is explicit, one
 * account at a time, and an Admin can never edit their own row — so a restricted
 * Admin cannot silently widen their access.
 */
export function AdminPermissionsScreen() {
  const { t } = useI18n();
  const session = useSessionUser();
  const staff = useResource<AdminStaffView[]>("/admin/staff-permissions");
  const [flash, setFlash] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 pb-4">
      <PageHero
        description={t("admin.permissions.description")}
        eyebrow={t("admin.permissions.eyebrow")}
        icon={<ShieldCheck />}
        iconTone="violet"
        title={t("admin.permissions.title")}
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

      <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
        <div>
          <h2 className="text-sm font-bold text-advo-text">
            {t("admin.permissions.rolesTitle")}
          </h2>
          <p className="mt-0.5 text-xs text-advo-muted">
            {t("admin.permissions.rolesHint")}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ROLES.map((row) => (
            <div
              className="rounded-xl border border-advo-border p-3"
              key={row.home}
            >
              <p className="text-xs font-black text-advo-text">{t(row.role)}</p>
              <code className="mt-0.5 block text-[10px] text-advo-violet">
                {row.home}
              </code>
              <p className="mt-1.5 text-[11px] leading-relaxed text-advo-muted">
                {t(row.body)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="gap-3 p-5 shadow-advo-card ring-1 ring-advo-border/70">
        <div>
          <h2 className="text-sm font-bold text-advo-text">
            {t("admin.permissions.staffTitle")}
          </h2>
          <p className="mt-0.5 text-xs text-advo-muted">
            {t("admin.permissions.staffHint")}
          </p>
        </div>
        <ResourceView resource={staff}>
          {(rows) => (
            <ul className="space-y-2.5">
              {rows.map((row) => (
                <StaffRow
                  key={row.userId}
                  onSaved={(message) => {
                    setFlash(message);
                    void staff.reload();
                  }}
                  row={row}
                  self={row.userId === session.id}
                />
              ))}
            </ul>
          )}
        </ResourceView>
      </Card>
    </div>
  );
}

function StaffRow({
  row,
  self,
  onSaved,
}: {
  row: AdminStaffView;
  self: boolean;
  onSaved: (message: string) => void;
}) {
  const { t } = useI18n();
  const [permissions, setPermissions] = useState<AdminPermission[]>(
    row.permissions,
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPermissions(row.permissions);
    setError(null);
  }, [row.permissions]);

  const changed =
    [...permissions].sort().join(",") !== [...row.permissions].sort().join(",");

  function toggle(permission: AdminPermission) {
    setPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((value) => value !== permission)
        : [...prev, permission],
    );
  }

  async function save() {
    setPending(true);
    setError(null);
    try {
      await api.put(`/admin/staff-permissions/${row.userId}`, {
        permissions,
      });
      onSaved(t("admin.permissions.saved", { name: row.name }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-2xl border border-advo-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-black text-advo-text">{row.name}</p>
          <p className="text-xs text-advo-muted">{row.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {row.permissions.length === 0 ? (
            <StatusChip tone="accent">
              {t("admin.permissions.fullAccess")}
            </StatusChip>
          ) : (
            <StatusChip tone="warning">
              {t("admin.permissions.restricted")}
            </StatusChip>
          )}
          <StatusChip tone={row.status === "ACTIVE" ? "success" : "default"}>
            {row.status}
          </StatusChip>
        </div>
      </div>

      {self ? (
        <p className="mt-2 text-[11px] font-semibold text-[#b45309]">
          {t("admin.permissions.selfNote")}
        </p>
      ) : null}

      <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
        {ADMIN_PERMISSIONS.map((permission) => (
          <label
            className="flex items-start gap-2 rounded-lg px-2 py-1 text-xs hover:bg-advo-surface-soft"
            key={permission}
          >
            <input
              checked={permissions.includes(permission)}
              className="mt-0.5 size-4 rounded border-advo-border"
              disabled={self}
              onChange={() => toggle(permission)}
              type="checkbox"
            />
            <span className="font-semibold text-advo-text">
              {t(PERMISSION_KEY[permission])}
            </span>
          </label>
        ))}
      </div>
      <p className="mt-1.5 text-[10px] text-advo-muted">
        {t("admin.permissions.noneHint")}
      </p>

      {error ? (
        <div className="mt-2">
          <Notice tone="danger">{error}</Notice>
        </div>
      ) : null}

      {!self ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Button
            isDisabled={pending || !changed}
            onPress={() => void save()}
            size="sm"
            type="button"
            variant="primary"
          >
            <KeyRound className="size-3.5" />
            {pending
              ? t("admin.permissions.saving")
              : t("admin.permissions.save")}
          </Button>
          {row.permissions.length > 0 ? (
            <Button
              isDisabled={pending}
              onPress={() => {
                setPermissions([]);
              }}
              size="sm"
              type="button"
              variant="ghost"
            >
              {t("admin.permissions.makeFull")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
