# Database

PostgreSQL 16 with Prisma 6.19. The schema is `packages/db/prisma/schema.prisma`. The migrations in `packages/db/prisma/migrations` are applied in order and never edited after they are merged:

| Migration | Adds |
|---|---|
| `20260930040345_phase1_identity` | Users, sessions, tokens, Resellers, Agents, leads, invitations, referral attribution, audit, outbox |
| `20260930041207_phase2_6_domain` | Plans, subscriptions, controllers, sites, devices, packages, orders, payments, webhook inbox, vouchers, grants, commissions, ledger, withdrawals, payouts, network operations, notifications, support, settings, plus the raw-SQL invariants below |
| `20260930041313_ledger_account_types` | Account types `PLATFORM_WITHDRAWAL_FEE_REVENUE` and `RESELLER_PENDING_SETTLEMENT` |
| `20260930041619_payout_destination_verification` | Payout destination verification fields |
| `20260930120000_totp_replay_guard` | `User.mfaLastStep`, the last accepted TOTP time step |
| `20261005082648_plan_feature_control` | `PlatformPlan.features`, draft and publish columns, `SitePortalPreference` |
| `20261005090128_plan_version_migrations` | Plan version migrations for subscriptions already running |
| `20261005212225_add_media_asset` | `MediaAsset`: uploaded portal images held as `bytea`, with checksum, dimensions and byte counts |
| `20261129120000_capacity_tiers` | `CapacityTier`: the admin-managed capacity tiers (key, label, site/device/package caps, order, active), seeded with Starter, Growth, Business Pro and Enterprise |
| `20261129130000_ad_pricing` | `AdProduct`, `AdProductRate`, `AdDiscount`: the advertising price catalogue, duration rates and discount/voucher rules, seeded with the six products from the pricing master plan |
| `20261129140000_ad_campaign_commercial` | `Advertiser` and the campaign commercial columns (product, duration, partner, agreed price snapshot) |
| `20261129150000_ad_campaign_payments` | `AdCampaignPayment` and the advertising ledger accounts (`PLATFORM_CASH_RECEIVED`, `PLATFORM_ADVERTISING_DEFERRED`, `PLATFORM_ADVERTISING_REVENUE`) |
| `20261129160000_ad_banner_slots` | `AdBannerSlot` (per-hotspot banner positions) with the `AdBannerSlot_no_overlap` exclusion constraint; enables `btree_gist` |
| `20261129170000_ad_explore_placement` | `AdCampaign.exploreCategory` (`AdExploreCategory`) so a featured campaign belongs to one Explore feed |
| `20261129180000_ad_payment_attempts` | `AdPaymentAttempt`: one Snippe mobile-money prompt per campaign, with a partial unique index for one in-flight request |
| `20261130090000_promotion_conversion` | `AdCampaign.promotionRequestId` (a lead converts once) and the 21/90/180/270/365-day banner rates the lead form sells |
| `20261130100000_ad_events` | `AdEvent`: impressions and clicks with a salted per-day visitor key and a partial unique index for one counted view per campaign, visitor and UTC day |
| `20261130110000_advertiser_accounts` | `ADVERTISER` user role and OTP purpose; `Advertiser.userId` (one owner), `verifiedAt` and `registrationSource` so a self-registering business claims the row staff already entered |
| `20261130120000_ad_partner_commissions` | `Reseller.adPartnerCode`, `AdPartnerCommissionPolicy` and `AdPartnerCommission`, plus the `RESELLER_COMMISSION_PENDING` ledger account |
| `20261130130000_campaign_review` | `AdCampaign.reviewState`, submission and review timestamps, reviewer and note, so a self-service campaign cannot go live unapproved |
| `20261130140000_admin_permissions` | `User.adminPermissions` (TEXT[]): advertising scopes for Admin accounts, where an empty list means full access |

Apply them with `pnpm db:migrate:deploy`. In Docker, the one-shot `migrate` service runs this before the API starts. `GET /health/ready` reports `database: "unmigrated"` (HTTP 503) when no finished migration is recorded.

## Units

- **Money:** whole TZS in `BIGINT` columns named `*Tzs`. Floats are never used.
- **Percentages:** basis points (`10000` = 100%) in integer columns named `*BasisPoints` / `basisPoints`.
- **Time:** `timestamptz` in UTC. Display is in `Africa/Dar_es_Salaam` or the site's IANA time zone.
- **Bandwidth:** integer Kbps. **Data quota:** bytes as `BIGINT`.

## Models

Identity: `User`, `AuthSession`, `VerificationToken`, `Reseller`, `Agent`, `Lead`, `ResellerInvitation`, `ReferralAttribution`, `AuditEvent`.
Platform: `CapacityTier` (admin-managed capacity per plan tier; plans store its `key`), `PlatformPlan`, `Subscription`, `SubscriptionInvoice`, `SystemSetting`.
Advertising: `Advertiser` (buying businesses, optionally linked to the owner's `User` once they register), `AdPartnerCommissionPolicy` / `AdPartnerCommission` (referral rules and what a partner earned per paid campaign), `AdCampaign` (campaigns, targeting and the agreed price snapshot), `AdCampaignPayment` (recorded payments and revenue recognition), `AdPaymentAttempt` (mobile-money prompts and their provider references), `AdBannerSlot` (reserved captive-portal positions per hotspot), `AdEvent` (impressions and clicks, with a salted per-day visitor key and no stored address), `AdProduct` (price catalogue), `AdProductRate` (duration/price card), `AdDiscount` (rules and vouchers), `PromotionRequest` (guest leads).
Network: `Controller`, `ControllerCapability`, `Site`, `ControllerSiteMapping`, `DeviceClaim`, `Device`, `NetworkOperation`, `NetworkSession`.
Catalog and sales: `WifiPackage`, `PackageRevision` (immutable price and limit snapshot), `PackageSiteAssignment`, `Customer`, `PortalContext`, `Order`, `PaymentAttempt`, `WebhookInboxEvent`, `VoucherGroup`, `Voucher`.
Access: `AccessGrant` (the entitlement), `AccessGrantDevice` (the authorization of one MAC under it).
Money: `CommissionPolicy`, `CommissionAccrual`, `LedgerAccount`, `Journal`, `JournalLine`, `PayoutDestination`, `Withdrawal`, `WithdrawalAllocation`, `PayoutAttempt`.
Other: `OutboxEvent`, `Notification`, `SupportTicket`, `SupportMessage`, `MediaAsset` (uploaded portal images: optimised `bytea` bytes, sha256 checksum, dimensions, original and stored byte counts).

## Ledger

Double-entry bookkeeping. Every movement of money is a `Journal` with at least two `JournalLine`s whose debits equal their credits. `Journal.sourceKey` is unique, so posting the same business event twice is a no-op.

Account types (`LedgerAccountType`):

- **Platform:** `PROVIDER_CLEARING`, `PLATFORM_SUBSCRIPTION_REVENUE`, `PLATFORM_SALE_FEE_REVENUE`, `PLATFORM_WITHDRAWAL_FEE_REVENUE`, `PROVIDER_FEE_EXPENSE`, `COMMISSION_EXPENSE`, `OVERPAYMENT_LIABILITY`, `PAYOUT_CLEARING`.
- **Reseller:** `RESELLER_PAYABLE` (withdrawable), `RESELLER_PENDING_SETTLEMENT` (sale booked, provider fee not yet known), `RESELLER_COMMISSION_PENDING` (advertising referral commission still on hold).
- **Agent:** `AGENT_PENDING_PAYABLE` (on hold), `AGENT_AVAILABLE_PAYABLE`.
- **Both beneficiaries:** `WITHDRAWAL_RESERVE`.

Journal sources (`sourceKey` pattern → `sourceType`):

| Key | Type | When |
|---|---|---|
| `payment:<attemptId>` | `subscription_receipt` / `wifi_sale_receipt` | Payment confirmed |
| `settlement:<attemptId>` | `wifi_sale_settlement` | Admin records the provider fee for a sale booked without one |
| `fee-absorption:<attemptId>` | `provider_fee_absorbed` | One-off repair (`payments:absorb-fees`) for sales booked before the provider fee moved onto the platform's cost line |
| `overpayment:<attemptId>` | `overpayment` | Paid more than the order amount |
| `commission:<accrualId>` | `commission_accrual` | Commission accrued (pending) |
| `commission-release:<accrualId>` | `commission_release` | Hold ended: pending → available |
| `ad-commission:<accrualId>` / `ad-commission-release:<accrualId>` / `ad-commission-reversal:<accrualId>` | `ad_commission_*` | Advertising partner commission accrued, released or clawed back |
| `commission-reversal:<accrualId>:<total>` | `commission_reversal` | Admin reversal |
| `withdrawal-reserve:<id>` / `withdrawal-release:<id>` | `withdrawal_reserve` / `withdrawal_release` | Withdrawal requested / rejected |
| `payout-complete:<attemptId>` / `payout-failed:<attemptId>` / `payout-reversed:<attemptId>` | `payout_completed` / `payout_failed` / `payout_reversed` | Payout result |

## Invariants enforced in SQL

These are in raw SQL in the `phase2_6_domain` migration, because Prisma cannot express them:

- `JournalLine_amounts_check`: both amounts ≥ 0, and exactly one of debit and credit is non-zero.
- `JournalLine_balanced`: a deferred constraint trigger. At commit, each journal must have at least 2 lines and debits equal to credits.
- `Journal_append_only`, `JournalLine_append_only`: `UPDATE` and `DELETE` raise an exception. Corrections are new journals.
- `Order_amount_check` (amount > 0), `PackageRevision_values_check` (price > 0, duration > 0, max devices ≥ 1).
- `CommissionPolicy_mode_check`: FIXED needs `fixedTzs > 0`; PERCENTAGE needs `basisPoints` between 1 and 10000.
- `CommissionAccrual_amounts_check`: reserved + paid + reversed ≤ amount.
- `Withdrawal_amounts_check`: `totalDebitTzs = amountTzs + providerFeeTzs + platformFeeTzs`.
- `Withdrawal_active_reserve_key`: a partial unique index allowing one open withdrawal per beneficiary.
- `DeviceClaim_open_mac_key`: a partial unique index allowing one open claim per MAC.

## Tenancy

- Tenant-owned rows carry `resellerId` (or `agentId`/`ownerId` for Agent money). Services always take the tenant ID from the session and filter by it.
- `ReferralAttribution.resellerId` is unique, so a Reseller is attributed to at most one Agent. Changes go through an audited Admin correction.
- Guest data (`Customer` phone, sessions) is visible to the owning Reseller and to Admin support only.

## Test databases

- `advo_test` is used by `pnpm test:integration`. It is migrated automatically and truncated per suite, and the run refuses any database not named `*_test`.
- `advo_smoke` is used by `pnpm smoke` / `pnpm test:e2e`. It is truncated per run, and the run refuses any database not named `*_smoke`.
