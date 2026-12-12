"use client";

import { useI18n } from "@/lib/i18n";

export function DashboardLoading() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-[1400px] space-y-4" role="status" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      <div className="space-y-3 rounded-card border border-advo-border bg-advo-card p-5 motion-safe:animate-pulse" aria-hidden="true">
        <div className="h-6 w-44 max-w-full rounded-md bg-advo-surface-soft" />
        <div className="h-3 w-72 max-w-full rounded bg-advo-surface-soft" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-hidden="true">
        {[0, 1, 2, 3].map((card) => (
          <div key={card} className="h-20 rounded-card border border-advo-border bg-advo-card motion-safe:animate-pulse" />
        ))}
      </div>
      <div className="h-40 rounded-card border border-advo-border bg-advo-card motion-safe:animate-pulse" aria-hidden="true" />
    </div>
  );
}
