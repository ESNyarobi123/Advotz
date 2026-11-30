# Advo Ads Manager

One advertising engine, five channels: Captive Portal banners, Promotions &
Offers, Local Events, Local Holidays, and Jobs & Opportunities. Content may come
from Advo staff, advertisers, or the AI discovery feed, but pricing, placement,
publication and revenue all pass through this engine.

This page records what is built and the order the rest is being built in. The
external blueprint (17 stages, 5 phases) is the source of the requirements; this
file is the implementation map against the existing platform.

## Already in the platform (reused)

| Concern | Where it lives |
|---|---|
| Campaign records, placement targeting, scheduling | `AdCampaign` + `modules/subscriptions/campaigns.service.ts` |
| Placement policy and plan gating | `ads.banner` / `ads.explore` in `contracts/features.ts`; `entitlements.service.ts` |
| Guest delivery and caching | `portal.service.ts`, `portal-cache.ts`, portal `HomeBanner` |
| Orders, payment attempts, webhook inbox, idempotency | `modules/payments/*` |
| Double-entry ledger | `modules/ledger/ledger.service.ts` |
| Commission accrual → release → reverse | `modules/commissions/commissions.service.ts` |
| Explore listings and AI discovery | `PlatformListing`, `listing-ai.service.ts` |

## Implemented: pricing foundation (Phase One, slice 1)

### Data model

- `AdProduct` — one sellable product per channel: permanent `key`, label,
  premium-placement surcharge, automatic partner discount, commission flag,
  maximum inventory, order and active state.
- `AdProductRate` — the product's duration/price card (`30 days → TZS 30,000`).
  A duration with no row is simply not sold.
- `AdDiscount` — a rule or voucher: percentage or fixed amount, eligibility
  (`ALL`, `PARTNER`, `FIRST_TIME`, `RETURNING`, `BULK`, `VOUCHER`,
  `NEGOTIATED`), channel scope, date window, usage limit, maximum discount,
  stackable flag, and `isCredit` for free advertising.

The migration seeds the six products and their prices from the Advertising &
Commercial Pricing Master Plan. Everything is editable in Admin → Ads pricing;
the seed only sets the starting point.

### The pricing engine

`quoteAdPrice` in `packages/contracts/src/ad-pricing.ts` is the only calculation:

```
base price (product + duration)
+ premium placement surcharge (% of base)
= subtotal
− eligible discount(s)
= cash due        (and credit applied, reported separately)
```

Rules:

- The server calculates. The admin calculator calls `POST /admin/ad-quote`, which
  runs the same function checkout will use.
- Discounts do not stack by default: the highest eligible one applies alone.
- An Admin can mark a rule `stackable`; the engine then compares "best single"
  against "all stackable rules + best non-stackable rule" and keeps the larger.
- A voucher or negotiated price only applies when its code is supplied and still
  valid (date window, usage limit, channel).
- The partner discount is a product setting, applied automatically when the
  buyer is an Advo Partner.
- Free advertising (`isCredit`) is reported as credit, never as cash revenue.
- A missing or inactive rate raises `RATE_UNAVAILABLE`; an unknown code raises
  `VOUCHER_INVALID`/`VOUCHER_EXHAUSTED`.

An agreed campaign will store its own price snapshot when the campaign slice
lands, so later price changes never reprice a sold campaign.

### Admin surface

`/admin/ads-pricing` (Admin → Ads manager → Pricing & discounts):

- **Products & prices** — create, edit, delete products; edit the duration/price
  card; partner and premium percentages; commission flag; inventory cap.
- **Discounts** — create, edit, deactivate, delete (used rules must be
  deactivated), with channel scope, date window, usage caps and stacking.
- **Price calculator** — product, duration, partner/first-time/bulk context,
  voucher code and premium placement, with the server's breakdown.

Every mutation is written to the audit log.

### API

| Method | Route | Purpose |
|---|---|---|
| GET | `/admin/ad-products` | Products with rate cards |
| POST | `/admin/ad-products` | Create product + rates |
| PUT | `/admin/ad-products/:id` | Update product, replace rates |
| DELETE | `/admin/ad-products/:id` | Delete (reason required) |
| GET | `/admin/ad-discounts` | Discount rules |
| POST | `/admin/ad-discounts` | Create rule |
| PUT | `/admin/ad-discounts/:id` | Update rule |
| DELETE | `/admin/ad-discounts/:id` | Delete (reason required; blocked when used) |
| POST | `/admin/ad-quote` | Server-side price quote |

## Implemented: campaign commercial records (Phase One, slice 2)

- `Advertiser` — the buying business, recorded by Advo staff. No login yet; the
  row survives when self-service attaches a `userId` later.
- `AdCampaign` commercial columns — `advertiserId`, `productKey`,
  `durationDays`, `premiumPlacement`, `partnerResellerId`, and the agreed price
  snapshot (`basePriceTzs`, `premiumSurchargeTzs`, `subtotalTzs`,
  `discountTotalTzs`, `cashDueTzs`, `creditAppliedTzs`, `discountSnapshot`,
  `agreedAt`).
- `POST /admin/ad-quote` accepts `advertiserId` and `partnerResellerId`; when an
  advertiser is known the server counts their campaigns for first-time/returning
  eligibility instead of trusting the client.
- Campaign create/update re-quotes on the server whenever commercial terms are
  sent. Sending `commercial: null` on an edit keeps the agreed snapshot, so
  changing the creative or the dates never reprices a sold campaign.
- Admin surfaces: `/admin/advertisers` (business records with campaign counts)
  and a "Commercial terms" section inside the campaign editor, with a
  server-quoted price preview and an explicit "Re-agree the price" switch.

## Implemented: campaign payments and activation (Phase One, slice 3)

- `AdCampaignPayment` records money Advo actually received (cash, mobile money,
  bank transfer, other) with a reference. The amount is fixed by the agreed
  snapshot; the admin cannot type a different price.
- New ledger accounts: `PLATFORM_CASH_RECEIVED` (asset),
  `PLATFORM_ADVERTISING_DEFERRED` (liability) and `PLATFORM_ADVERTISING_REVENUE`.
  Recording a payment debits cash and credits deferred revenue; going live moves
  the amount to advertising revenue. Free credit never posts — it is not cash.
- **A priced campaign cannot go live until a payment is confirmed.** A fully
  credited campaign (`cashDue = 0`) may go live without cash.
- Refunding reverses exactly the entries the payment produced (revenue if it had
  been recognised, deferred otherwise) and pauses a live campaign.
- Admin UI: payment state on every campaign card, a "Record payment" dialog
  (method + reference), and a reasoned refund action.

Revenue recognition is activation-based in this slice: the whole fee is
recognised when the campaign goes live. Pro-rata recognition over the campaign
period is a later refinement.

## Implemented: captive-portal banner inventory (Phase One, slice 4)

- `AdBannerSlot` reserves one of six commercial positions at one hotspot for a
  date range. Position 7 is Advo's own rotation and is never sold.
- A Postgres exclusion constraint (`AdBannerSlot_no_overlap`, backed by
  `btree_gist`) rejects two overlapping reservations for the same hotspot and
  position even when two admins race; back-to-back periods remain sellable.
- A reservation must sit inside the campaign's own dates, and the campaign must
  run on `ads.banner`.
- Releasing a reservation frees the period immediately; the worker sweeper
  releases every reservation whose period has passed.
- The guest bootstrap now carries `bannerSlots` when the hotspot has inventory:
  the portal shows sold positions in order and fills the rest with the
  reseller's own (internal) cards. Hotspots with no inventory keep the previous
  site-wide campaign carousel.
- Admin → Ads manager → Banner inventory: pick a hotspot, see the seven
  positions, reserve a campaign for a period, and release with a reason.

## Implemented: Explore placement engine (Phase One, slice 5)

- A campaign placed on `ads.explore` now names its category (`PROMOTIONS`,
  `EVENTS`, `HOLIDAYS` or `JOBS`); only campaigns in a category enter that feed.
- A pure engine (`placeExploreFeed`) reserves the top N positions for paid
  campaigns and inserts one more paid row after every N organic listings. Paid
  rows that never reach an insert are appended, so nothing sold is lost.
- Organic content alone fills the page when nothing is sold; placement can be
  switched off entirely.
- Competing campaigns rotate hourly by a deterministic hash, so premium
  positions are shared fairly without a counter.
- Settings live in `SystemSetting` (`portal.explorePlacement`) and are edited in
  Admin → Ads manager → Explore placement. The guest Explore feed mixes paid and
  organic rows in one list and marks paid rows as Sponsored.

## Implemented: online advertising payment (Phase One, slice 6)

- `AdPaymentAttempt` carries one Snippe mobile-money request per campaign. Advo
  staff enter the advertiser's phone and name; Snippe pushes the prompt to that
  phone. A partial unique index allows only one request in flight per campaign,
  so two admins clicking at once cannot send two prompts.
- The verified Snippe webhook now resolves a reference to an advertising
  attempt when no customer attempt owns it, and applies the same truth path as a
  manual "check status" lookup. A confirmed payment creates the
  `AdCampaignPayment`, posts the deferred-revenue journal and marks the attempt
  completed; duplicate webhooks are ignored.
- Amount or currency mismatches are parked as `NEEDS_REVIEW` instead of being
  accepted.
- The worker sweeper reconciles pending/unknown advertising requests by
  provider lookup, so a lost webhook cannot leave a paid campaign unpaid.
- Admin UI: the campaign payment dialog now sends a mobile-money request, shows
  the latest attempt and its provider reference, and offers "Check status".
  Recording an offline payment remains available below it.

## Implemented: promotion lead conversion (Phase Two, slice 7)

- An Admin can convert an accepted guest promotion lead from the Promotions
  screen into a **draft** banner campaign.
- The lead's business becomes (or reuses) an `Advertiser` row — matched by
  phone, email or business name — so the same business is never duplicated.
- The campaign carries the lead's package duration and targets that lead's
  hotspot. It is created at the price the guest was quoted, and **conversion is
  refused** if the catalogue no longer matches that price, so nothing is
  silently repriced.
- The lead is marked `COMPLETED` and the campaign points back at it
  (`promotionRequestId`); converting the same lead twice is refused.
- The banner catalogue now sells the lead form's 21/90/180/270/365-day
  durations alongside 7/14/30, seeded from the promotion package prices.
- Nothing is charged by conversion: the admin records the payment and activates
  the draft through the campaign screen.

## Implemented: delivery analytics (Phase Two, slice 8)

- `AdEvent` records one impression or click with the placement, sold position,
  click destination and a salted visitor key. The address itself is never
  stored; impressions are deduplicated by (campaign, visitor, UTC day) with a
  partial unique index, so a rotating carousel counts a real viewer once a day
  instead of once per rotation.
- `POST /portal/sites/:slug/ads/events` is public and rate-limited. The server
  re-checks that the campaign is running on that hotspot and placement now, and
  that a sold banner position is actually reserved for it, so a stale page or a
  forged call cannot create reach that was never delivered.
- The guest portal reports:
  - a banner slide when it becomes visible, plus clicks on the slide (detail),
    the website link, WhatsApp and phone;
  - an Explore sponsored row when its list opens, plus website, phone and
    detail clicks.
- `GET /admin/campaigns/:id/analytics?days=30` returns impressions, unique
  viewers, clicks, CTR, clicks by action and a zero-filled daily series.
- `GET /admin/ads/analytics?days=30` returns the same totals across every
  campaign plus the best twenty campaigns by impressions.
- Admin → Ads manager → Performance shows the measured totals, daily delivery
  and the campaign table; each campaign card also opens its own performance
  dialog.
- Events are kept as delivery evidence: ending a campaign keeps its history.

## Implemented: advertiser accounts and self-service (Phase Two, slice 9)

- `UserRole.ADVERTISER` gives a buying business its own login without touching
  the reseller or agent dashboards.
- `POST /auth/register-advertiser` creates the account after the same email OTP
  the other sign-up forms use. If Advo staff already entered an `Advertiser`
  row with that email, the registration **claims it** — linking
  `Advertiser.userId`, marking `verifiedAt` and keeping the campaign history —
  instead of creating a duplicate. `registrationSource` distinguishes a
  self-registered row from a staff-entered one.
- The advertiser dashboard (`/advertiser`) reads only through the owner's
  `Advertiser` row: profile and verification, confirmed spend, active
  campaigns, impressions, clicks and CTR over 7/30/90 days, and every campaign
  with its status, agreed price, payment state and performance.
- A priced campaign can be renewed from its card. The server quotes the
  renewal from **today's** catalogue (never the old snapshot), starts it when
  the current period ends (or now if it already ended) and creates it as a
  DRAFT owned by the same advertiser. The advertiser can then send the
  mobile-money prompt from the renewal dialog; Advo still reviews and activates
  the campaign. Converting a renewal reuses the same catalogue limits, so a
  withdrawn rate is a clear error rather than a silent approximation.
- Analytics for the advertiser's own campaigns is exposed at
  `/advertiser/campaigns/:id/analytics`; another business's campaign id answers
  "not found", never its data.

## Implemented: partner referral commissions (Phase Two, slice 10)

- An Advo Partner is a reseller with an `adPartnerCode`. A campaign sold with
  that partner (by id or by code) attributes the sale to them.
- `AdPartnerCommissionPolicy` defines the share: percentage or fixed amount,
  optionally narrowed to one partner and/or one product, with a hold period and
  an effective window. The most specific active rule wins — partner over all,
  product over all — and a campaign coupon discount does not change the
  commission base: it is the cash Advo actually received.
- Commission accrues in the same transaction as the confirmed payment. It is
  credited to `RESELLER_COMMISSION_PENDING` (not withdrawable) and, when the
  hold elapses, moved to the partner's normal `RESELLER_PAYABLE` balance — so
  the existing wallet and withdrawal flow pays it without a second system.
- A refund reverses the commission in the same transaction: the hold or payable
  is debited and commission expense credited. A released commission already
  withdrawn leaves a negative payable until later earnings cover it, which is
  visible rather than silently absorbed.
- The worker sweep releases holds whose `availableAt` has passed, so a partner
  does not depend on an admin remembering.
- `GET /admin/ad-partner-summary` and `/admin/ad-partner-commissions` report
  held, available and reversed totals; `/admin/ad-partner-policies` manages the
  rules; `/admin/ad-partners` assigns referral codes.
- Admin → Ads manager → Partner commissions also shows the referral code on the
  partner list and the commission earned on every recent campaign.
- A partner-specific policy beats the global fallback; a zero-day hold is
  released immediately at accrual.

## Implemented: advertising revenue dashboard (Phase Two, slice 11)

- `GET /admin/ads/revenue?days=&channel=` reports the window in which cash
  arrived, with each payment in its current position:
  - **cash received** — every payment in the window, refunded ones included;
  - **recognised** — confirmed and moved to advertising revenue when the
    campaign went live;
  - **deferred** — confirmed, campaign not live yet;
  - **refunded** — money returned in that window;
  - **partner commission** — accrued and not reversed on those payments;
  - **net revenue** — recognised minus partner commission.
- The same report breaks down by channel, advertiser (top 50) and partner, and
  carries a zero-filled daily series of cash received. A channel filter applies
  to every part of the report, including the CSV.
- `GET /admin/ads/revenue/export.csv` returns the exact payments behind the
  dashboard — one row per payment with campaign, advertiser, channel, partner,
  method, reference, amount, state, recognised and refunded timestamps.
- Admin → Ads manager → Ads revenue shows the totals, trend and three tables,
  and offers the CSV download. It reads payment rows directly, so the numbers
  cannot drift from the ledger entries those payments posted.
- House campaigns are not billable and do not appear; a campaign whose catalogue
  product was removed is reported under "No catalogue product" rather than
  silently dropped.

## Implemented: self-service campaign review (Phase Two, slice 12)

- A renewal an advertiser creates is a **draft awaiting submission**: it has
  `reviewState = NOT_SUBMITTED`. The advertiser submits it from its card or the
  renewal dialog; it then becomes `PENDING_REVIEW` and appears in the admin
  review queue.
- Advo approves or rejects with an optional note (a rejection requires one).
  A rejected draft can be resubmitted after the advertiser adjusts it; approval
  clears the old note.
- **Approval unlocks payment.** An advertiser cannot send a mobile-money prompt
  for a campaign that is not `APPROVED`, so Advo never collects for creative it
  has not seen.
- **Approval never activates by itself.** Activation still requires the payment
  and an explicit admin action. A self-service campaign (`submittedAt` set) that
  is not `APPROVED` is refused by `setCampaignStatus`/`updateCampaign` with a
  clear error; staff-authored campaigns are not gated because they were never
  submitted.
- Admin → Ad campaigns shows a review chip on every card, a "Review queue (n)"
  filter, and a review dialog with approve/reject and the note. The advertiser
  dashboard shows the state, the rejection note, a submit button, and a "Pay
  now" button only once approved.
- The advertiser dashboard totals include pending reviews, so the queue is
  visible without opening every campaign.

## Implemented: advertiser self-service new bookings (Phase Two, slice 13)

- `GET /advertiser/products` lists active products with the durations actually
  on sale; `GET /advertiser/hotspots` lists only public hotspots that operate a
  site, so a marketing-only pin is never offered and then refused.
- `POST /advertiser/quote` runs the same pricing engine the checkout uses, with
  the advertiser already known (so first-time/returning rules are counted by the
  server).
- `POST /advertiser/campaigns` creates a **draft booking**: product, duration,
  premium choice and reviewed creative come from the advertiser; placement and
  Explore category are derived from the product channel on the server. Chosen
  hotspots are resolved from public hotspot ids to their operating sites, and no
  selection means the whole network.
- The sold period starts when Advo activates the booking, not when it was
  drafted: dates stay open through review, then activation sets `startsAt` and
  `endsAt` from `durationDays`, so review time costs none of the advertiser's
  paid days. Renewals keep their explicit dates.
- The booking follows the same review → payment → activation path as a renewal.
  The advertiser dashboard now has a **New campaign** dialog with live server
  pricing, creative fields, and a hotspot picker; creating it offers immediate
  submission for review.

## Implemented: Promotions & Offers surface (Phase Two, slice 14)

- The Promotions channel had no portal surface: paid `PROMOTIONS` campaigns were
  categorized but never shown to a guest. The Explore feed now carries a
  `promotions` list built from active, eligible `ads.explore` campaigns in that
  category.
- Promotions are their own paid surface rather than a mix into organic listings,
  so they do not depend on the "Mix paid campaigns into Explore" toggle. The
  list is empty — and its tile hidden — when nothing is sold.
- The connected page shows a **Promotions & Offers** tile with the live count
  when the plan allows Explore. Its modal renders the creative, business,
  sponsored mark and the website/phone actions, and reports impressions and
  clicks through the same delivery-event endpoint as banner and Explore rows.
- Campaign rotation is the existing deterministic hourly order from
  `sponsoredExploreItems`, so competing promotions share the top of the list
  fairly without a counter.

## Implemented: staff roles and advertising permissions (Phase Two, slice 15)

- `User.adminPermissions` narrows what an Admin may change in the Ads manager.
  An **empty list means full access**, so every existing Admin keeps exactly the
  access they had; a non-empty list grants precisely those scopes.
- Scopes: pricing and discounts, campaigns and billing, campaign review, partner
  commissions, analytics and revenue, and staff management. The matching API
  groups are enforced by `AdminPermissionGuard`; nav items are hidden for scopes
  an Admin does not hold, and the API refuses them even if called directly.
- Admin → Roles & permissions shows the fixed product roles (Admin, Reseller,
  Agent, Advertiser) and their landing pages, plus one row per Admin with the
  scope checkboxes. Unticking every box restores full access.
- Safety rules: an Admin cannot edit their own row (a restricted Admin cannot
  widen their own access), and the last unrestricted Admin cannot be narrowed
  away. Every change is audited with before/after scopes.
- Campaign review is a separate scope from campaign authoring/billing, so a
  reviewer can approve work without being able to record payments or change
  prices.

## Implemented: advertiser creative uploads (Phase Two, slice 16)

- `POST /advertiser/media/creative` accepts a raw `image/*` body and stores it
  as `CAMPAIGN_CREATIVE` owned by the advertiser, using the same optimiser,
  WebP output and orphan pruning as an admin creative (1600 px / quality 90).
- The booking dialog now has a creative image field that only accepts an upload:
  the "paste a hosted URL" fallback is hidden, because a pasted URL could change
  after approval and would render content nobody reviewed.
- `POST /advertiser/campaigns` verifies that any `creative.imageUrl` names a
  `CAMPAIGN_CREATIVE` asset owned by that advertiser. An external URL or another
  business's asset is refused, even if it is a valid media address.
- Admin-authored campaigns and renewals are unaffected: they may keep using a
  platform-owned creative already approved, and renewals clone it.
- Uploads are rate-limited per advertiser account and audited like every other
  media asset; only images no campaign references are ever pruned, so a live
  creative's picture cannot be swept out from under it.

## Implemented: partner self-service dashboard (Phase Two, slice 17)

- A partner is a reseller with an advertising referral code; their normal
  reseller dashboard now has **Advertising referrals**, scoped by the reseller
  id from the session, never by a query parameter.
- The page shows the partner's own code (with copy), held / available / reversed
  commission totals, every referred campaign with its advertiser, status,
  payment position and commission state, and the commission history.
- Released commission is already part of the partner's normal withdrawable
  wallet balance, so the page links to the wallet instead of offering a second
  payout path.
- A partner without a code sees the empty state asking Advo to assign one; no
  referral or commission data exists behind another business's account.
- Admin → Partner commissions remains the desk that assigns codes and rules and
  sees every partner; this page is the partner's own read-only view.

## Implemented: multi-channel promotion conversion (Phase Two, slice 18)

- Converting a guest promotion lead now asks which channel it belongs to:
  Captive Portal, Promotions, Events, Holidays or Jobs. The default stays the
  Captive Portal banner, so the old one-click path is unchanged.
- Every channel except Captive Portal becomes an `ads.explore` campaign, with
  `exploreCategory` set to that channel, so the lead lands on the surface the
  guest actually asked about instead of a banner slide.
- The product is chosen from the channel's catalogue: the admin may pick one
  explicitly, otherwise the first active product that sells the lead's package
  duration is used. A product from another channel, or one without that
  duration, is refused rather than silently substituted.
- The quoted price still governs. When the catalogue price differs, conversion
  is refused until the admin ticks "I confirmed the new price with the guest";
  the audit entry records the quoted amount, catalogue amount and whether the
  change was acknowledged.
- `PROMOTION_PACKAGE_DAYS` is the single package-to-duration mapping, so the
  lead form, the conversion and the seeded catalogue rates cannot drift apart.

## Implemented: creative edits after rejection (Phase Two, slice 19)

- A draft the advertiser has not sent yet, or one Advo rejected, can have its
  creative corrected from the campaign card (**Edit creative**): business,
  headline, copy, theme, call to action, phone, link and image.
- `PUT /advertiser/campaigns/:id/creative` refuses a campaign that is with
  review or already approved, and one that has left draft, so a reviewer's
  decision never applies to content they did not see.
- The rejection note stays on screen while the advertiser edits, and stays on
  the campaign until resubmission; submitting again is the existing path and
  clears the note. No second campaign is created.
- The image rule is unchanged: an edit may only use a `CAMPAIGN_CREATIVE` asset
  uploaded by that advertiser, and every edit is audited.

## Implemented: partner payout statement (Phase Two, slice 20)

- The partner's Advertising referrals page now carries a **Payout statement**:
  one row per month with commission released, commission reversed, withdrawals
  completed from the wallet, and the net of the three. The period is selectable
  at 3, 6 or 12 months and defaults to 6.
- Entries below the table list each event with its date, campaign (or the
  withdrawal state), amount and state chip, newest first.
- Only commission whose hold actually finished is a release; a refunded
  commission is a reversal in the month it was reversed. Withdrawals come from
  the reseller wallet, which also holds ordinary sales commission — the hint
  says so, and only `COMPLETED` payouts count in the withdrawn column, while
  failed or rejected requests remain visible as entries.
- `GET /reseller/advertising/statement?months=N` is scoped by the session's
  reseller id, and `GET .../statement/export.csv` downloads the same entries
  for the partner's records.

## Status

All Phase Two slices planned for the Ads manager are implemented. Nothing in
this blueprint is left open.
