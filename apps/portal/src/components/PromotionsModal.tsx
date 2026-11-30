"use client";

import { useEffect, useRef } from "react";
import { PortalModal } from "@/components/PortalModal";
import { sponsoredCampaignId, trackExploreEvent } from "@/lib/ad-events";
import type { PortalListing, PortalTheme } from "@/lib/portal-types";
import { useLocale } from "@/lib/portal";

/**
 * Promotions & Offers feed shown to a connected guest.
 *
 * There is no organic source for this category: every row is a paid campaign
 * placed by Advo for a local business, so the list is honest when it is empty
 * and every row carries the Sponsored mark.
 */
export function PromotionsModal({
  open,
  onClose,
  promotions,
  refreshing = false,
  theme,
  siteSlug,
}: {
  open: boolean;
  onClose: () => void;
  promotions: PortalListing[];
  refreshing?: boolean;
  theme?: PortalTheme;
  siteSlug?: string;
}) {
  const { t } = useLocale();
  const tracked = useRef(new Set<string>());

  // The impression is counted once per campaign while this dialog is open; the
  // server keeps one counted view per guest per campaign per day.
  useEffect(() => {
    if (!open) return;
    for (const promotion of promotions) {
      if (!promotion.sponsored) continue;
      const campaignId = sponsoredCampaignId(promotion.id);
      if (!campaignId || tracked.current.has(campaignId)) continue;
      tracked.current.add(campaignId);
      trackExploreEvent(siteSlug, promotion.id, "IMPRESSION");
    }
  }, [open, siteSlug, promotions]);

  return (
    <PortalModal
      onClose={onClose}
      open={open}
      size="wide"
      theme={theme}
      title={t("portal.promotionsOffers")}
    >
      {refreshing ? (
        <p className="mb-2 text-center text-[11px] font-semibold text-[var(--advo-muted)]">
          {t("portal.sessionUpdating")}
        </p>
      ) : null}
      <p className="mb-3 text-center text-sm text-[var(--advo-muted)]">
        {t("portal.promotionsLead")}
      </p>

      {promotions.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--advo-muted)]">
          {t("portal.promotionsEmpty")}
        </p>
      ) : (
        <ul className="max-h-[60vh] space-y-2.5 overflow-y-auto pr-1">
          {promotions.map((promotion) => (
            <li
              className="overflow-hidden rounded-xl border border-black/10 p-3.5"
              key={promotion.id}
            >
              {promotion.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt=""
                  className="mb-3 aspect-[16/9] w-full rounded-lg object-cover"
                  loading="lazy"
                  src={promotion.imageUrl}
                />
              ) : null}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold leading-tight">{promotion.title}</p>
                  {promotion.sponsored ? (
                    <span className="mt-0.5 inline-block rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--advo-muted)]">
                      {t("portal.sponsored")}
                    </span>
                  ) : null}
                  {promotion.organization ? (
                    <p className="text-xs text-[var(--advo-muted)]">
                      {promotion.organization}
                    </p>
                  ) : null}
                </div>
              </div>

              {promotion.summary ? (
                <p className="mt-2 text-xs leading-relaxed text-[var(--advo-muted)]">
                  {promotion.summary}
                </p>
              ) : null}

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {promotion.link ? (
                  <a
                    className="rounded-lg px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110"
                    href={promotion.link}
                    onClick={() =>
                      trackExploreEvent(
                        siteSlug,
                        promotion.id,
                        "CLICK",
                        "website",
                      )
                    }
                    rel="noopener noreferrer"
                    style={{ background: "var(--advo-blue)" }}
                    target="_blank"
                  >
                    {t("portal.promotionOpen")}
                  </a>
                ) : null}
                {promotion.contactPhone ? (
                  <a
                    className="rounded-lg border px-3 py-1.5 text-xs font-bold"
                    href={`tel:${promotion.contactPhone.replace(/[^\d+]/g, "")}`}
                    onClick={() =>
                      trackExploreEvent(
                        siteSlug,
                        promotion.id,
                        "CLICK",
                        "phone",
                      )
                    }
                    style={{
                      borderColor: "var(--advo-blue)",
                      color: "var(--advo-blue)",
                    }}
                  >
                    {t("portal.listingCall")}
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </PortalModal>
  );
}
