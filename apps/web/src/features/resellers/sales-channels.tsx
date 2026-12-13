"use client";

import Link from "next/link";
import { useEffect } from "react";
import { formatTzs } from "@advo/api-client";
import { Card } from "@heroui/react";
import { CreditCard, Link2, Ticket } from "lucide-react";
import { ResourceView } from "@/features/common/components";
import { useResource } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";

export type SalesChannels = {
  reseller: { id: string; businessName: string };
  mobile: { count: number; amountTzs: string };
  voucher: { count: number; amountTzs: string };
  binding: { count: number; amountTzs: string };
  totalAmountTzs: string;
  voucherStock: { generated: number; unused: number; redeemed: number; void: number; expired: number };
};

export function SalesChannelsResource({ path, vouchersOnly = false, refresh = 0 }: { path: string | null; vouchersOnly?: boolean; refresh?: number }) {
  const sales = useResource<SalesChannels>(path);
  const { reload } = sales;
  useEffect(() => {
    if (refresh > 0) void reload();
  }, [refresh, reload]);
  return <ResourceView resource={sales}>{(data) => <SalesChannelsPanel sales={data} vouchersOnly={vouchersOnly} links />}</ResourceView>;
}

export function SalesChannelsPanel({ sales, vouchersOnly = false, links = false }: {
  sales: SalesChannels;
  vouchersOnly?: boolean;
  links?: boolean;
}) {
  const { t, locale } = useI18n();
  const channelCards = [
    { id: "mobile", href: "/reseller/orders", icon: CreditCard, label: t("reseller.salesChannels.mobile") },
    { id: "voucher", href: "/reseller/vouchers", icon: Ticket, label: t("reseller.salesChannels.voucher") },
    { id: "binding", href: "/reseller/binding", icon: Link2, label: t("reseller.salesChannels.binding") },
  ] as const;
  const stock = [
    [t("reseller.salesChannels.generated"), sales.voucherStock.generated],
    [t("reseller.salesChannels.sold"), sales.voucher.count],
    [t("reseller.salesChannels.redeemed"), sales.voucherStock.redeemed],
    [t("reseller.salesChannels.unused"), sales.voucherStock.unused],
    [t("reseller.salesChannels.void"), sales.voucherStock.void],
    [t("reseller.salesChannels.expired"), sales.voucherStock.expired],
  ] as const;

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-advo-text">{t(vouchersOnly ? "reseller.salesChannels.stock" : "reseller.salesChannels.title")}</h2>
          <p className="text-xs text-advo-muted">{sales.reseller.businessName} · {t("reseller.overview.allTime")}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-advo-muted">{t(vouchersOnly ? "reseller.salesChannels.voucherRevenue" : "reseller.salesChannels.total")}</p>
          <p className="text-lg font-bold tabular-nums text-advo-text">{formatTzs(vouchersOnly ? sales.voucher.amountTzs : sales.totalAmountTzs)}</p>
        </div>
      </header>
      {!vouchersOnly ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {channelCards.map(({ id, icon: Icon, label, href }) => (
            <div key={id} className="rounded-xl border border-advo-border bg-advo-page p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-advo-text">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-advo-blue" />
                {links ? <Link href={href} className="hover:underline">{label}</Link> : label}
              </div>
              <p className="mt-2 font-bold tabular-nums text-advo-text">{formatTzs(sales[id].amountTzs)}</p>
              <p className="text-xs text-advo-muted">{t("reseller.salesChannels.salesCount", { count: sales[id].count })}</p>
            </div>
          ))}
        </div>
      ) : null}
      <dl className="grid grid-cols-2 gap-3 border-t border-advo-border pt-3 sm:grid-cols-3 lg:grid-cols-6">
        {stock.map(([label, count]) => (
          <div key={label}>
            <dt className="text-xs text-advo-muted">{label}</dt>
            <dd className="font-bold tabular-nums text-advo-text">{count.toLocaleString(locale === "sw" ? "sw-TZ" : "en-GB")}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-advo-muted">{t(vouchersOnly ? "reseller.salesChannels.voucherHint" : "reseller.salesChannels.hint")}</p>
    </Card>
  );
}
