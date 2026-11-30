"use client";

import { portalApi } from "./portal";

/**
 * Paid Explore rows are delivered with a `sponsored:<campaignId>` id. This
 * recovers the campaign so a view or a tap can be measured; organic rows return
 * null and are never reported as advertising.
 */
export function sponsoredCampaignId(listingId: string): string | null {
  const prefix = "sponsored:";
  if (!listingId.startsWith(prefix)) return null;
  const id = listingId.slice(prefix.length);
  return id.length > 0 ? id : null;
}

/** Fire-and-forget delivery event; a guest's tap never waits on analytics. */
export function trackExploreEvent(
  slug: string | undefined,
  listingId: string,
  type: "IMPRESSION" | "CLICK",
  target?: "detail" | "website" | "phone",
): void {
  if (!slug) return;
  const campaignId = sponsoredCampaignId(listingId);
  if (!campaignId) return;
  void portalApi
    .post(`/portal/sites/${encodeURIComponent(slug)}/ads/events`, {
      campaignId,
      placement: "ads.explore",
      position: null,
      type,
      target: target ?? null,
    })
    .catch(() => {});
}
