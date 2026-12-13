import { formatBytes, formatDuration, formatSpeed, formatTzs } from "@advo/api-client";

export const DEFAULT_VOUCHER_LOGO = "/brand/advo-logo-on-light.png";

export type VoucherGroup = {
  id: string;
  name: string;
  state: string;
  createdAt: string;
  packageRevision: {
    name: string;
    priceTzs: string;
    durationSeconds: number;
    maxDevices?: number;
    quotaType?: string;
    quotaBytes?: string | null;
    downloadKbps?: number | null;
    uploadKbps?: number | null;
  };
  resellerName?: string;
  createdByName?: string | null;
  branding?: { name: string; logoUrl: string | null };
  /** Includes UNUSED / IN_USE / USED plus raw VoucherState keys. */
  counts: Record<string, number>;
};

export type VoucherRow = {
  id: string;
  code: string;
  state: string;
  redeemedAt: string | null;
  soldAt?: string | null;
  saleAmountTzs?: string | null;
  grant: { state: string; expiresAt: string | null } | null;
};

/** Guest-facing lifecycle for filters and chips. */
export type VoucherLifecycle = "unused" | "in_use" | "used" | "void";

export const VOUCHER_GROUP_STATE_LABELS: Record<string, string> = {
  ACTIVE: "Active",
  ARCHIVED: "Archived",
};

export const VOUCHER_LIFECYCLE_LABELS: Record<VoucherLifecycle, string> = {
  unused: "Unused",
  in_use: "In use",
  used: "Used",
  void: "Void",
};

export function friendlyVoucherLabel(labels: Record<string, string>, value: string): string {
  return labels[value] ?? value.replace(/_/g, " ");
}

/**
 * Unused = never redeemed.
 * In use = redeemed and the grant is still live.
 * Used = redeemed after the session ended, or expired.
 */
export function voucherLifecycle(v: VoucherRow): VoucherLifecycle {
  if (v.state === "REVOKED" || v.state === "DELETED") return "void";
  if (v.state === "UNUSED") return "unused";
  if (v.state === "REDEEMED") {
    const grantState = v.grant?.state;
    if (grantState === "ACTIVE" || grantState === "PENDING_ACTIVATION") return "in_use";
  }
  return "used";
}

export function lifecycleTone(life: VoucherLifecycle): "success" | "warning" | "neutral" {
  if (life === "unused") return "success";
  if (life === "in_use") return "warning";
  return "neutral";
}

export function lifecycleChipClass(life: VoucherLifecycle): string {
  if (life === "unused") return "bg-emerald-50 text-emerald-700";
  if (life === "in_use") return "bg-amber-50 text-amber-800";
  if (life === "void") return "bg-rose-100 text-rose-800";
  return "bg-slate-200 text-slate-600";
}

/** Six-digit codes print as `482 917`; legacy codes stay as stored. */
export function formatVoucherDisplay(code: string): string {
  if (/^\d{6}$/.test(code)) return `${code.slice(0, 3)} ${code.slice(3)}`;
  return code;
}

export function groupLifecycleCounts(group: VoucherGroup): {
  unused: number;
  inUse: number;
  used: number;
  void: number;
} {
  return {
    unused: group.counts.UNUSED ?? 0,
    inUse: group.counts.IN_USE ?? 0,
    used: group.counts.USED ?? 0,
    void: group.counts.REVOKED ?? 0,
  };
}

export function voucherPresentation(group: VoucherGroup) {
  const revision = group.packageRevision;
  const devices = revision.maxDevices ?? 1;
  const dataPeriod = revision.quotaType === "DAILY" ? " / day" : revision.quotaType === "MONTHLY" ? " / month" : "";
  const speed = [
    revision.downloadKbps ? `${formatSpeed(revision.downloadKbps)} down` : null,
    revision.uploadKbps ? `${formatSpeed(revision.uploadKbps)} up` : null,
  ].filter(Boolean).join(" · ");

  return {
    brand: group.branding?.name || "Advo WiFi",
    logoUrl: group.branding?.logoUrl || DEFAULT_VOUCHER_LOGO,
    packageName: revision.name,
    duration: formatDuration(revision.durationSeconds),
    price: formatTzs(revision.priceTzs),
    devices: `${devices} ${devices === 1 ? "device" : "devices"}`,
    data: revision.quotaType === "UNLIMITED"
      ? "Unlimited data"
      : revision.quotaBytes
        ? `${formatBytes(revision.quotaBytes)} data${dataPeriod}`
        : null,
    speed,
  };
}
