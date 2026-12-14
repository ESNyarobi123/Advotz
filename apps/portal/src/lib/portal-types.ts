import type {
  DeliveredAdCampaign,
  DeliveredBannerSlot,
  EffectivePortalConfig,
  PortalAdvert,
  PortalBusiness,
  PortalContent,
  PortalTheme,
  PromotionPackage,
} from "@advo/contracts";
import type { PortalCardLayout, PortalCardStyle } from "@advo/ui";

/**
 * Shared guest-portal shapes.
 *
 * These live outside `PortalHome` so the staged components can import them
 * without a circular dependency back through the page shell.
 */

export type PortalPackage = {
  packageId: string;
  name: string;
  priceTzs: string;
  isTrial?: boolean;
  durationSeconds: number;
  downloadKbps: number | null;
  uploadKbps: number | null;
  quotaType: string;
  quotaBytes: string | null;
  maxDevices: number;
  /**
   * The plan-resolved card look, stamped server-side. The guest never picks it
   * and it never changes billing, only the visual treatment of the card.
   */
  cardStyle: PortalCardStyle;
};

export type PortalListingKind =
  | "JOB"
  | "OPPORTUNITY"
  | "LOCAL_EVENT"
  | "HOLIDAY"
  | "PROMOTION";

export type PortalListing = {
  id: string;
  kind: PortalListingKind;
  title: string;
  organization: string;
  location: string;
  employmentType: string;
  summary: string;
  description: string;
  venue?: string;
  region?: string;
  link?: string;
  contactPhone?: string;
  priceLabel?: string;
  /** Admin-uploaded cover image; absent when the listing has none. */
  imageUrl?: string | null;
  /** ISO timestamps; null when the source did not give a date. */
  startsAt?: string | null;
  endsAt?: string | null;
  /** True when a paid featured campaign is mixed into the organic feed. */
  sponsored?: boolean;
};

export type PortalSite = {
  slug: string;
  name: string;
  title: string;
  message: string | null;
  business: string;
  /** Resolved brand logo, or `null` when the plan has no logo upload or none is set. */
  logoUrl: string | null;
  /** Resolved background photo, or `null` when the plan has no upload or none is set. */
  backgroundUrl?: string | null;
  theme?: PortalTheme;
  content?: PortalContent;
  defaultLocale?: "en" | "sw";
};

export type PortalBootstrap = {
  site: PortalSite;
  available: boolean;
  packages: PortalPackage[];
  /**
   * Effective, policy-resolved configuration. `null` means the reseller has no
   * usable plan, so every gated surface falls back to its catalog default.
   */
  config: EffectivePortalConfig | null;
  /** Plan default card style, used when a package arrives without one. */
  packageCardStyle: PortalCardStyle;
  /** Plan-resolved arrangement for the package cards. */
  packageCardLayout?: PortalCardLayout;
  listings: PortalListing[];
  /**
   * Campaigns already filtered for this site and the banner placement. Empty
   * means the placement collapses — it is never rendered as an empty card.
   */
  campaigns: DeliveredAdCampaign[];
  /**
   * The seven reserved positions when this hotspot sells banner inventory;
   * null keeps the site-wide campaign carousel.
   */
  bannerSlots: DeliveredBannerSlot[] | null;
  /** Whether the `discovery.promote_business` placement is visible here. */
  promotionsAvailable: boolean;
  promotionPackages: PromotionPackage[];
};

/** Starved bootstrap used by pages that only need the theme/site chrome. */
export type PortalExtras = {
  business: string;
  title: string;
  theme?: PortalTheme;
  backgroundUrl?: string | null;
  content?: PortalContent;
  listings: PortalListing[];
  promotionPackages: PromotionPackage[];
};

/**
 * The connected page's Explore feed.
 *
 * Fetched on its own request when a menu is opened, so a guest sees the list as
 * it is now rather than as it was when the portal first loaded.
 */
export type PortalExplore = {
  businesses: PortalBusiness[];
  jobs: PortalListing[];
  opportunities: PortalListing[];
  events: PortalListing[];
  holidays: PortalListing[];
  /** Paid Promotions & Offers campaigns; empty when none are sold. */
  promotions: PortalListing[];
  promotionPackages: PromotionPackage[];
  /** Which surfaces the site's plan shows; a hidden surface returns empty. */
  visibility: { explore: boolean; jobs: boolean; promote: boolean };
};

/** The live session shown on the connected page. */
export type PortalSession = {
  packageName: string | null;
  expiresAt: string | null;
  devices: number;
  maxDevices: number;
  /**
   * What the guest bought, in seconds. Used only to draw the remaining-time bar;
   * absent when the caller has no package row (the designer's preview).
   */
  durationSeconds?: number | null;
};

export type { DeliveredAdCampaign, EffectivePortalConfig, PortalAdvert, PortalBusiness, PortalCardLayout, PortalCardStyle, PortalContent, PortalTheme, PromotionPackage };
