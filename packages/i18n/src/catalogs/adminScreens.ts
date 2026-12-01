/**
 * Catalog for the Admin dashboard surfaces.
 *
 * English is the source of truth: `sw` is typed against `adminScreensEn`, so a
 * key added here without a Swahili entry fails the build rather than silently
 * falling back to English for a Swahili reader.
 *
 * Prefix: `admin.overview.*`.
 */
export const adminScreensEn = {
  // ── Overview · header ────────────────────────────────────────────────────
  "admin.overview.greeting.morning": "Good morning",
  "admin.overview.greeting.afternoon": "Good afternoon",
  "admin.overview.greeting.evening": "Good evening",
  "admin.overview.subtitle":
    "Platform health, revenue and the queues waiting for an operator.",
  "admin.overview.system.healthy": "All systems operational",
  "admin.overview.system.attention": "{count} items need attention",
  "admin.overview.system.attentionOne": "1 item needs attention",
  "admin.overview.live": "Live",
  "admin.overview.action.reviewPayments": "Review payments",
  "admin.overview.action.controllers": "Controllers",
  "admin.overview.action.operations": "Operations",

  // ── Overview · KPI row ───────────────────────────────────────────────────
  "admin.overview.kpi.collections": "Guest collections today",
  "admin.overview.kpi.collectionsHint": "{count} paid guest orders · gross",
  "admin.overview.kpi.subRevenue": "Subscription revenue",
  "admin.overview.kpi.subRevenueHint": "{count} invoices paid today",
  "admin.overview.kpi.resellers": "Active resellers",
  "admin.overview.kpi.resellersHint":
    "{suspended} suspended · {pending} pending",
  "admin.overview.kpi.agents": "Active agents",
  "admin.overview.kpi.agentsHint": "Earning commission on referrals",

  // ── Overview · attention queues ──────────────────────────────────────────
  "admin.overview.attention.title": "Needs your attention",
  "admin.overview.attention.description":
    "Queues waiting for an operator decision.",
  "admin.overview.attention.clear": "Nothing waiting — the platform is clean.",
  "admin.overview.attention.claims": "Device claims",
  "admin.overview.attention.claimsHint": "Awaiting approval",
  "admin.overview.attention.withdrawals": "Withdrawals",
  "admin.overview.attention.withdrawalsHint": "Awaiting review",
  "admin.overview.attention.payments": "Payments",
  "admin.overview.attention.paymentsHint": "Needs review",
  "admin.overview.attention.webhooks": "Webhooks",
  "admin.overview.attention.webhooksHint": "Quarantined",
  "admin.overview.attention.dead": "Failed events",
  "admin.overview.attention.deadHint": "Exceeded retries",
  "admin.overview.attention.promotions": "Promotion requests",
  "admin.overview.attention.promotionsHint": "New customer ad leads",

  // ── Overview · revenue trend ─────────────────────────────────────────────
  "admin.overview.revenue.title": "Revenue trend",
  "admin.overview.revenue.description": "Paid orders over the last {days} days",
  "admin.overview.revenue.guest": "Guest sales",
  "admin.overview.revenue.subscription": "Subscriptions",
  "admin.overview.revenue.total": "Total",
  "admin.overview.revenue.today": "Today",

  // ── Overview · payment mix ───────────────────────────────────────────────
  "admin.overview.mix.title": "Payment status",
  "admin.overview.mix.description": "Recent orders by payment state",
  "admin.overview.mix.center": "orders",

  // ── Overview · controllers ───────────────────────────────────────────────
  "admin.overview.controllers.title": "Controllers",
  "admin.overview.controllers.description":
    "Omada controllers and their last observed health",
  "admin.overview.controllers.empty":
    "No controller registered. Sites cannot be provisioned until an Admin adds one.",
  "admin.overview.controllers.add": "Add a controller",
  "admin.overview.controllers.live": "Live",
  "admin.overview.controllers.simulated": "Simulated",
  "admin.overview.controllers.never": "Never checked",

  // ── Overview · activity feed ─────────────────────────────────────────────
  "admin.overview.activity.title": "Recent activity",
  "admin.overview.activity.description": "Latest audited operator actions",
  "admin.overview.activity.empty": "No audit events yet.",

  // ── Overview · recent orders ─────────────────────────────────────────────
  "admin.overview.orders.title": "Recent guest orders",
  "admin.overview.orders.description": "Newest checkouts across every reseller",
  "admin.overview.orders.empty": "No orders yet.",
  "admin.overview.orders.viewAll": "View all orders",
  "admin.overview.col.order": "Order",
  "admin.overview.col.reseller": "Reseller",
  "admin.overview.col.amount": "Amount (TZS)",
  "admin.overview.col.status": "Payment",
  "admin.overview.col.time": "When",

  // ── Overview · event processing ──────────────────────────────────────────
  "admin.overview.events.title": "Event processing",
  "admin.overview.events.pending": "Pending events",
  "admin.overview.events.pendingHint": "Waiting for the worker",
  "admin.overview.events.dead": "Failed events",
  "admin.overview.events.deadHint": "Exceeded retries — needs an operator",
  "admin.overview.events.review": "Review",

  // ── Overview · order purposes ────────────────────────────────────────────
  "admin.overview.purpose.wifi": "Guest WiFi",
  "admin.overview.purpose.subscription": "Subscription",

  // ── Operations · header ──────────────────────────────────────────────────
  "admin.operations.eyebrow": "System · Operations",
  "admin.operations.title": "Operations",
  "admin.operations.description":
    "Domain events the worker has not delivered yet. Run a recovery pass after an outage — every handler is idempotent, so repeating is safe.",
  "admin.operations.meta.healthy": "Outbox drained",
  "admin.operations.meta.attentionOne": "1 event needs recovery",
  "admin.operations.meta.attention": "{count} events need recovery",
  "admin.operations.meta.paused": "Retries paused — queue empty",
  "admin.operations.meta.idempotent": "Idempotent · safe to repeat",
  "admin.operations.meta.cadence": "Worker sweeps every 60s",
  "admin.operations.action.refresh": "Refresh",
  "admin.operations.action.drain": "Drain events now",
  "admin.operations.action.sweep": "Run sweepers",
  "admin.operations.action.draining": "Draining…",
  "admin.operations.action.sweeping": "Sweeping…",

  // ── Operations · KPI row ─────────────────────────────────────────────────
  "admin.operations.kpi.pending": "Pending events",
  "admin.operations.kpi.pendingHint": "Waiting for the worker to pick them up",
  "admin.operations.kpi.pendingHintNone": "Nothing queued right now",
  "admin.operations.kpi.dead": "Failed events",
  "admin.operations.kpi.deadHint":
    "Exceeded {max} retries — reset the row, then drain",
  "admin.operations.kpi.deadHintNone": "No event has run out of retries",
  "admin.operations.kpi.oldest": "Oldest waiting",
  "admin.operations.kpi.oldestHint": "Queued {when}",
  "admin.operations.kpi.oldestHintNone": "Nothing is waiting",
  "admin.operations.kpi.oldestValueNone": "—",
  "admin.operations.kpi.pressure": "Retry pressure",
  "admin.operations.kpi.pressureHint":
    "Highest attempt count in the queue (of {max})",
  "admin.operations.kpi.pressureHintNone": "No retries recorded",

  // ── Operations · last recovery run ───────────────────────────────────────
  "admin.operations.outcome.title": "Last recovery run",
  "admin.operations.outcome.description":
    "What the manual pass changed, newest first",
  "admin.operations.outcome.empty":
    "No recovery action has run in this session.",
  "admin.operations.outcome.emptyHint":
    "Drain delivers queued events; sweepers retry stale inbox events, reconcile payments and payouts, release commissions and expire subscriptions.",
  "admin.operations.outcome.action.drain": "Drain events",
  "admin.operations.outcome.action.sweep": "Run sweepers",
  "admin.operations.outcome.ranAt": "Ran {when}",
  "admin.operations.outcome.processed": "Events delivered",
  "admin.operations.outcome.failed": "Events failed",
  "admin.operations.outcome.inboxRetried": "Webhooks retried",
  "admin.operations.outcome.paymentsReconciled": "Payments reconciled",
  "admin.operations.outcome.payoutsReconciled": "Payouts reconciled",
  "admin.operations.outcome.commissionsReleased": "Commissions released",
  "admin.operations.outcome.subscriptionsExpired": "Subscriptions expired",
  "admin.operations.outcome.grantsExpired": "Grants expired",
  "admin.operations.outcome.grantsActivationFailed": "Activations failed",
  "admin.operations.outcome.note":
    "Every handler is idempotent — a second run never double-posts money.",

  // ── Operations · outbox table ────────────────────────────────────────────
  "admin.operations.table.title": "Undelivered events",
  "admin.operations.table.description": "Oldest attempt first, up to 200 rows",
  "admin.operations.table.empty": "All events delivered",
  "admin.operations.table.emptyHint":
    "The outbox is empty — paid orders have been fully processed.",
  "admin.operations.col.event": "Event",
  "admin.operations.col.aggregate": "Aggregate",
  "admin.operations.col.retries": "Retries",
  "admin.operations.col.error": "Last error",
  "admin.operations.col.next": "Next attempt",
  "admin.operations.retries.attempts": "{attempts} of {max}",
  "admin.operations.retries.dead": "Dead",
  "admin.operations.next.overdue": "Due now",
  "admin.operations.next.in": "in {duration}",

  // ── Audit log ────────────────────────────────────────────────────────────
  "admin.audit.eyebrow": "System · Audit",
  "admin.audit.title": "Audit log",
  "admin.audit.description":
    "Every security- and money-relevant action with the operator, the target and the stated reason.",
  "admin.audit.filter.title": "Filter events",
  "admin.audit.filter.description": "Narrow the feed by an action prefix",
  "admin.audit.filter.label": "Action prefix",
  "admin.audit.filter.placeholder": "withdrawal.",
  "admin.audit.filter.apply": "Apply filter",
  "admin.audit.filter.clear": "Clear",
  "admin.audit.filter.active": "Filtering by “{value}”",
  "admin.audit.empty": "No audit events match this filter.",
  "admin.audit.emptyHint": "Clear the filter to see the full feed.",
  "admin.audit.emptyNone": "No audit events yet.",
  "admin.audit.emptyNoneHint":
    "Operator actions will appear here as they happen.",
  "admin.audit.kpi.events": "Events shown",
  "admin.audit.kpi.eventsHint": "Newest first, read-only history",
  "admin.audit.kpi.operators": "Operators",
  "admin.audit.kpi.operatorsHint": "{system} recorded by the system",
  "admin.audit.kpi.areas": "Action areas",
  "admin.audit.kpi.areasHint": "Distinct prefixes in this view",
  "admin.audit.kpi.latest": "Latest action",
  "admin.audit.kpi.latestHint": "No events recorded yet",
  "admin.audit.kpi.latestHintAt": "at {when}",
  "admin.audit.quick.title": "Quick filter",
  "admin.audit.quick.all": "All areas",
  "admin.audit.quick.description":
    "Jump straight to one area instead of typing a prefix.",
  "admin.audit.table.description": "Immutable history, newest first.",
  "admin.audit.role.admin": "Admin",
  "admin.audit.role.reseller": "Reseller",
  "admin.audit.role.agent": "Agent",
  "admin.audit.role.system": "System",
  "admin.audit.when.justNow": "just now",
  "admin.audit.when.minutesAgo": "{count} min ago",
  "admin.audit.when.hoursAgo": "{count} h ago",
  "admin.audit.when.daysAgo": "{count} d ago",
  "admin.audit.col.when": "When",
  "admin.audit.col.action": "Action",
  "admin.audit.col.actor": "Actor",
  "admin.audit.col.target": "Target",
  "admin.audit.col.reason": "Reason",
  "admin.audit.actor.system": "system",

  // ── Resellers · list ─────────────────────────────────────────────────────
  "admin.resellers.eyebrow": "Partners · Resellers",
  "admin.resellers.title": "Resellers",
  "admin.resellers.description":
    "Every business selling WiFi on Advo. Open one to see its plan, devices, money and full history — or sign in as the owner to help them directly.",
  "admin.resellers.action.create": "New reseller",
  "admin.resellers.action.open": "Open",
  "admin.resellers.action.edit": "Edit details",
  "admin.resellers.count": "{count} resellers",
  "admin.resellers.search.placeholder": "Search business, owner, email or slug",
  "admin.resellers.search.label": "Search resellers",
  "admin.resellers.filter.all": "All",
  "admin.resellers.filter.active": "Active",
  "admin.resellers.filter.suspended": "Suspended",
  "admin.resellers.filter.pending": "Pending",
  "admin.resellers.kpi.total": "Total resellers",
  "admin.resellers.kpi.totalHint": "{pending} still pending verification",
  "admin.resellers.kpi.active": "Active",
  "admin.resellers.kpi.activeHint": "Allowed to trade right now",
  "admin.resellers.kpi.suspended": "Suspended",
  "admin.resellers.kpi.suspendedHint": "Sessions revoked, sales blocked",
  "admin.resellers.kpi.devices": "Devices online",
  "admin.resellers.kpi.devicesHint": "Across {sites} sites",
  "admin.resellers.empty": "No resellers match this view.",
  "admin.resellers.emptyHint":
    "Adjust the search or filter, or create a reseller to get started.",
  "admin.resellers.emptyNone": "No resellers yet.",
  "admin.resellers.emptyNoneHint":
    "Create the first reseller to start onboarding partners.",
  "admin.resellers.col.business": "Business",
  "admin.resellers.col.status": "Status",
  "admin.resellers.col.plan": "Plan",
  "admin.resellers.col.referred": "Referred by",
  "admin.resellers.col.network": "Sites / devices",
  "admin.resellers.col.actions": "Actions",
  "admin.resellers.col.created": "Joined",
  "admin.resellers.sub.none": "No subscription",
  "admin.resellers.sub.until": "until {when}",
  "admin.resellers.network": "{sites} sites · {devices} devices",
  "admin.resellers.referred.none": "Direct signup",
  "admin.resellers.action.suspend": "Suspend",
  "admin.resellers.action.reactivate": "Reactivate",
  "admin.resellers.action.attribution": "Fix attribution",
  "admin.resellers.action.impersonate": "Sign in as",
  "admin.resellers.action.delete": "Delete reseller",
  "admin.resellers.delete.title": "Delete {name}?",
  "admin.resellers.delete.body":
    "The owner loses access immediately and the account disappears from this list. This cannot be undone from the dashboard.",
  "admin.resellers.delete.note":
    "{name}'s details are removed from the database: sites, devices, customers, orders and contact details. The email, phone number and device MACs become free to register again.",
  "admin.resellers.delete.irreversible":
    "This is permanent. Only invoices and ledger entries survive, because accounting rows are append-only; those are anonymised so they no longer identify anyone.",
  "admin.resellers.delete.confirm": "Delete reseller",
  "admin.resellers.delete.cancel": "Keep account",
  "admin.resellers.delete.done": "Done",
  "admin.resellers.delete.erased":
    "{name} was deleted. The email can be used to register again.",
  "admin.resellers.delete.anonymized":
    "{name} was deleted and anonymised. Its invoices and ledger entries stay for accounting; the email, phone and devices are free again.",
  "admin.resellers.delete.devicesFreed":
    "{count} device(s) released. The same hardware can be registered again by a new account.",
  "admin.resellers.reason.suspend": "Reason for suspending {name}",
  "admin.resellers.reason.reactivate": "Reason for reactivating {name}",
  "admin.resellers.reason.attribution":
    "Reason for correcting the agent attribution",
  "admin.resellers.reason.impersonate": "Why are you signing in as {name}?",
  "admin.resellers.reason.impersonateHint":
    "Recorded in the audit log next to the session.",

  // ── Resellers · operator dialog (suspend / attribution / impersonation) ──
  "admin.resellers.dialog.reason": "Reason",
  "admin.resellers.dialog.reasonPlaceholder":
    "e.g. owner asked for help with a stuck payment",
  "admin.resellers.dialog.reasonHint":
    "At least 3 characters. This is stored in the audit log.",
  "admin.resellers.dialog.reasonTooShort":
    "A reason of at least 3 characters is required.",
  "admin.resellers.dialog.agent": "Credit this agent",
  "admin.resellers.dialog.agentNone": "— Remove attribution (direct signup)",
  "admin.resellers.dialog.statusTitleSuspend": "Suspend {name}",
  "admin.resellers.dialog.statusTitleReactivate": "Reactivate {name}",
  "admin.resellers.dialog.statusNoteSuspend":
    "Active sessions are revoked and the reseller can no longer sell until reactivated.",
  "admin.resellers.dialog.statusNoteReactivate":
    "The reseller will be able to sign in and sell again immediately.",
  "admin.resellers.dialog.attributionTitle": "Fix attribution for {name}",
  "admin.resellers.dialog.attributionNote":
    "Only the operator who resolves this can change it again — the change is audited.",
  "admin.resellers.dialog.impersonateTitle": "Sign in as {name}",
  "admin.resellers.dialog.impersonateNote":
    "You will browse Advo as this reseller for 15 minutes. Your admin session stays intact — use the gold banner at the top to come straight back.",
  "admin.resellers.dialog.confirm": "Continue",
  "admin.resellers.dialog.cancel": "Cancel",
  "admin.resellers.dialog.agentsError": "Could not load the agent list.",

  // ── Resellers · create ───────────────────────────────────────────────────
  "admin.resellers.create.title": "Create a reseller",
  "admin.resellers.create.description":
    "The account is created active — share the temporary password securely and ask the owner to change it.",
  "admin.resellers.create.businessName": "Business name",
  "admin.resellers.create.businessNamePlaceholder": "e.g. Sinza HighSpeed WiFi",
  "admin.resellers.create.ownerName": "Owner full name",
  "admin.resellers.create.email": "Owner email",
  "admin.resellers.create.phone": "Owner phone",
  "admin.resellers.create.phoneHint": "Tanzanian mobile, e.g. 0712 345 678",
  "admin.resellers.create.password": "Temporary password",
  "admin.resellers.create.passwordHint":
    "At least 10 characters. Share it securely.",
  "admin.resellers.create.referralCode": "Agent referral code",
  "admin.resellers.create.referralCodeHint":
    "Optional — credit an agent for bringing this reseller.",
  "admin.resellers.create.submit": "Create reseller",
  "admin.resellers.create.cancel": "Cancel",
  "admin.resellers.create.success":
    "Reseller created. Share the temporary password securely.",
  "admin.resellers.create.openNew": "Open the new reseller",

  // ── Resellers · detail ───────────────────────────────────────────────────
  "admin.resellers.detail.back": "All resellers",
  "admin.resellers.detail.notFound": "This reseller could not be found.",
  "admin.resellers.detail.owner": "Owner",
  "admin.resellers.detail.slug": "Slug",
  "admin.resellers.detail.source": "Registered via",
  "admin.resellers.detail.joined": "Joined",
  "admin.resellers.detail.onboarding": "Onboarding step",
  "admin.resellers.detail.onboardingHint":
    "Setup progress, not the account role",
  "admin.resellers.detail.role": "Account role",
  "admin.resellers.profile.role.admin": "Administrator",
  "admin.resellers.profile.role.reseller": "Reseller (Service seller)",
  "admin.resellers.profile.role.agent": "Agent (Sales agent)",
  "admin.resellers.profile.roleUnknown": "Unknown role",
  "admin.resellers.onboarding.profile": "Profile details",
  "admin.resellers.onboarding.plan": "Plan selection",
  "admin.resellers.onboarding.site": "Site setup",
  "admin.resellers.onboarding.device": "Waiting for a device",
  "admin.resellers.onboarding.complete": "Setup complete",
  "admin.resellers.onboarding.unknown": "Unknown step",
  "admin.resellers.detail.kpi.guestRevenue": "Guest revenue",
  "admin.resellers.detail.kpi.guestRevenueHint": "{count} paid guest orders",
  "admin.resellers.detail.kpi.today": "Collected today",
  "admin.resellers.detail.kpi.todayHint": "{count} orders since midnight",
  "admin.resellers.detail.kpi.subscription": "Subscription paid",
  "admin.resellers.detail.kpi.subscriptionHint": "{count} invoices paid",
  "admin.resellers.detail.kpi.wallet": "Wallet balance",
  "admin.resellers.detail.kpi.walletHint":
    "{pending} pending · {reserved} reserved",
  "admin.resellers.tab.profile": "Profile",
  "admin.resellers.tab.plan": "Platform plan",
  "admin.resellers.tab.devices": "Devices",
  "admin.resellers.tab.payments": "Payments",
  "admin.resellers.tab.activity": "Activity",

  // ── Resellers · subscription states ──────────────────────────────────────
  "admin.resellers.state.NONE": "No subscription",
  "admin.resellers.state.TRIALING": "Trialing",
  "admin.resellers.state.ACTIVE": "Active",
  "admin.resellers.state.PAST_DUE": "Past due",
  "admin.resellers.state.EXPIRED": "Expired",
  "admin.resellers.state.SUSPENDED": "Suspended",
  "admin.resellers.state.CANCELLED": "Cancelled",

  // ── Resellers · edit account details ─────────────────────────────────────
  "admin.resellers.edit.title": "Edit reseller details",
  "admin.resellers.edit.description":
    "Correct the business identity and the owner's contact details. Every change is recorded with your reason.",
  "admin.resellers.edit.businessName": "Business name",
  "admin.resellers.edit.ownerName": "Owner name",
  "admin.resellers.edit.email": "Owner email",
  "admin.resellers.edit.phone": "Owner phone",
  "admin.resellers.edit.phoneHint": "Tanzanian mobile, e.g. 0712 345 678.",
  "admin.resellers.edit.emailVerified": "Email is verified",
  "admin.resellers.edit.emailVerifiedHint":
    "Only tick this after confirming the address by phone or a message from it.",
  "admin.resellers.edit.reasonPlaceholder":
    "e.g. Owner corrected the shop name and phone number",
  "admin.resellers.edit.save": "Save changes",
  "admin.resellers.edit.saving": "Saving…",
  "admin.resellers.edit.close": "Close",
  "admin.resellers.edit.success": "Details updated.",

  // ── Resellers · edit platform plan ───────────────────────────────────────
  "admin.resellers.planEdit.action": "Update plan",
  "admin.resellers.planEdit.title": "Update platform plan",
  "admin.resellers.planEdit.description":
    "Move this reseller onto another plan, correct its state or period, or grant a custom limit. Sales stop immediately if the new state cannot sell.",
  "admin.resellers.planEdit.plan": "Platform plan",
  "admin.resellers.planEdit.planNone": "No plan attached",
  "admin.resellers.planEdit.planHint":
    "Only published plans can be sold; a plan already attached stays listed.",
  "admin.resellers.planEdit.state": "Subscription state",
  "admin.resellers.planEdit.stateHint":
    "Only Active or Trialing can sell. Past due and expired are re-derived from the period.",
  "admin.resellers.planEdit.suspendedReason": "Suspended because",
  "admin.resellers.planEdit.suspendedReasonPlaceholder":
    "Shown to the reseller",
  "admin.resellers.planEdit.periodStart": "Period starts",
  "admin.resellers.planEdit.periodEnd": "Period ends",
  "admin.resellers.planEdit.periodHint":
    "Dates are read in Dar es Salaam time. Saving snaps the period to those day boundaries, and the end date keeps the plan active through the whole of that day.",
  "admin.resellers.planEdit.trialUsed": "Trial already used",
  "admin.resellers.planEdit.trialUsedHint":
    "Untick to let this reseller start a trial again.",
  "admin.resellers.planEdit.overrides": "Custom limits",
  "admin.resellers.planEdit.overridesHint":
    "Leave a field empty to follow the plan. A value replaces the plan's cap for this reseller only.",
  "admin.resellers.planEdit.overridePlaceholder": "From plan",
  "admin.resellers.planEdit.reasonPlaceholder":
    "e.g. Paid for 3 months by bank transfer, ref 88213",
  "admin.resellers.planEdit.save": "Save plan",
  "admin.resellers.planEdit.saving": "Saving…",
  "admin.resellers.planEdit.close": "Close",
  "admin.resellers.planEdit.success": "Platform plan updated.",

  // ── Resellers · profile tab ──────────────────────────────────────────────
  "admin.resellers.profile.title": "Reseller profile",
  "admin.resellers.profile.description": "Identity, contacts and attribution",
  "admin.resellers.profile.contact": "Contact",
  "admin.resellers.profile.verified": "Email verified",
  "admin.resellers.profile.unverified": "Email not verified",
  "admin.resellers.profile.mfa": "Two-factor",
  "admin.resellers.profile.mfaOn": "Enabled",
  "admin.resellers.profile.mfaOff": "Not enabled",
  "admin.resellers.profile.attribution": "Referred by",
  "admin.resellers.profile.attributionNone": "Direct signup — no agent credit",
  "admin.resellers.profile.limits": "Plan limits",
  "admin.resellers.profile.entitlements": "Entitlements",
  "admin.resellers.profile.customers": "Customers",
  "admin.resellers.profile.orders": "Orders",
  "admin.resellers.profile.packages": "Packages",

  // ── Resellers · plan tab ─────────────────────────────────────────────────
  "admin.resellers.plan.title": "Subscription & plan",
  "admin.resellers.plan.description": "What this reseller is paying for",
  "admin.resellers.plan.none": "No plan is attached to this reseller yet.",
  "admin.resellers.plan.state": "State",
  "admin.resellers.plan.period": "Current period",
  "admin.resellers.plan.periodValue": "{start} → {end}",
  "admin.resellers.plan.trial": "Trial used",
  "admin.resellers.plan.price": "Price",
  "admin.resellers.plan.billingCycle": "Billing cycle",
  "admin.resellers.plan.period_days": "{days} days",
  "admin.resellers.plan.maxSites": "Max sites",
  "admin.resellers.plan.maxDevices": "Max devices",
  "admin.resellers.plan.maxPackages": "Max packages per site",
  "admin.resellers.plan.unlimited": "Unlimited",
  "admin.resellers.plan.yes": "Yes",
  "admin.resellers.plan.no": "No",
  "admin.resellers.plan.sourcePlan": "Following the plan's own limits",
  "admin.resellers.plan.sourceCustom": "Custom limits set for this reseller",
  "admin.resellers.plan.invoices": "Subscription invoices",
  "admin.resellers.plan.invoicesDescription":
    "Plan charges and their payment state",
  "admin.resellers.plan.invoicesEmpty": "No invoices yet.",
  "admin.resellers.plan.suspendedReason": "Suspended because",
  "admin.resellers.col.invoice": "Invoice",
  "admin.resellers.col.amount": "Amount",
  "admin.resellers.col.period": "Period",
  "admin.resellers.col.paidAt": "Paid",

  // ── Resellers · devices tab ──────────────────────────────────────────────
  "admin.resellers.devices.title": "Sites & devices",
  "admin.resellers.devices.description": "{sites} sites · {devices} devices",
  "admin.resellers.devices.sites": "Sites",
  "admin.resellers.devices.sitesEmpty":
    "No sites yet. The reseller has not provisioned one.",
  "admin.resellers.devices.list": "Devices",
  "admin.resellers.devices.empty": "No devices registered for this reseller.",
  "admin.resellers.col.site": "Site",
  "admin.resellers.col.location": "Location",
  "admin.resellers.col.devices": "Devices",
  "admin.resellers.col.controller": "Controller",
  "admin.resellers.col.mac": "MAC",
  "admin.resellers.col.model": "Model",
  "admin.resellers.col.firmware": "Firmware",
  "admin.resellers.col.lastSeen": "Last seen",
  "admin.resellers.devices.never": "Never",
  "admin.resellers.devices.unmapped": "Not mapped",
  "admin.resellers.devices.online": "Online",

  // ── Resellers · payments tab ─────────────────────────────────────────────
  "admin.resellers.payments.title": "Payment history",
  "admin.resellers.payments.description":
    "Guest checkouts, subscription invoices and payouts",
  "admin.resellers.payments.orders": "Guest orders",
  "admin.resellers.payments.ordersEmpty": "No guest orders yet.",
  "admin.resellers.payments.withdrawals": "Payouts",
  "admin.resellers.payments.withdrawalsEmpty": "No payouts requested.",
  "admin.resellers.col.order": "Order",
  "admin.resellers.col.purpose": "Purpose",
  "admin.resellers.col.customer": "Customer",
  "admin.resellers.col.payment": "Payment",
  "admin.resellers.col.fulfillment": "Fulfilment",
  "admin.resellers.col.withdrawal": "Payout",
  "admin.resellers.col.destination": "Destination",
  "admin.resellers.payments.walkIn": "Walk-in",

  // ── Resellers · activity tab ─────────────────────────────────────────────
  "admin.resellers.activity.title": "Activity & audit",
  "admin.resellers.activity.description":
    "Every operator action recorded against this reseller",
  "admin.resellers.activity.empty":
    "No activity recorded for this reseller yet.",
  "admin.resellers.activity.col.action": "Action",
  "admin.resellers.activity.col.actor": "Actor",
  "admin.resellers.activity.col.reason": "Reason",
  "admin.resellers.activity.col.when": "When",
  "admin.resellers.activity.system": "system",

  // ── Impersonation ────────────────────────────────────────────────────────
  "admin.impersonation.banner": "You are signed in as {name}",
  "admin.impersonation.bannerHint":
    "Admin {admin} · started {when}. Actions are recorded in the audit log.",
  "admin.impersonation.exit": "Exit and return to Admin",
  "admin.impersonation.exiting": "Returning…",
  "admin.impersonation.started": "You are now acting as {name}.",

  // ── Agents · list ────────────────────────────────────────────────────────
  "admin.agents.eyebrow": "Partners · Agents",
  "admin.agents.title": "Agents",
  "admin.agents.description":
    "Every agent introducing resellers to Advo. Open one to see who they brought in, what they have earned and what is still pending — or sign in as the agent to help them directly.",
  "admin.agents.action.create": "New agent",
  "admin.agents.action.open": "Open",
  "admin.agents.count": "{count} agents",
  "admin.agents.search.placeholder": "Search name, email or referral code",
  "admin.agents.search.label": "Search agents",
  "admin.agents.filter.all": "All",
  "admin.agents.filter.active": "Active",
  "admin.agents.filter.suspended": "Suspended",
  "admin.agents.kpi.total": "Total agents",
  "admin.agents.kpi.totalHint": "{suspended} suspended",
  "admin.agents.kpi.active": "Active",
  "admin.agents.kpi.activeHint": "Allowed to invite and earn",
  "admin.agents.kpi.referrals": "Referred resellers",
  "admin.agents.kpi.referralsHint": "{active} still trading",
  "admin.agents.kpi.earned": "Commission credited",
  "admin.agents.kpi.earnedHint": "{count} accruals recorded",
  "admin.agents.empty": "No agents match this view.",
  "admin.agents.emptyHint":
    "Adjust the search or filter, or create an agent to get started.",
  "admin.agents.emptyNone": "No agents yet.",
  "admin.agents.emptyNoneHint":
    "Create the first agent to start building a partner network.",
  "admin.agents.col.agent": "Agent",
  "admin.agents.col.code": "Referral code",
  "admin.agents.col.status": "Status",
  "admin.agents.col.referrals": "Referred resellers",
  "admin.agents.col.leads": "Leads",
  "admin.agents.col.earned": "Commission",
  "admin.agents.col.joined": "Joined",
  "admin.agents.network": "{referrals} referred · {leads} leads",
  "admin.agents.earned.none": "Nothing earned yet",
  "admin.agents.action.suspend": "Suspend",
  "admin.agents.action.reactivate": "Reactivate",
  "admin.agents.action.impersonate": "Sign in as",
  "admin.agents.create.title": "Create an agent",
  "admin.agents.create.description":
    "The account is created active — share the temporary password securely. Agents earn nothing until you attach a commission policy.",
  "admin.agents.create.name": "Full name",
  "admin.agents.create.email": "Email",
  "admin.agents.create.phone": "Phone",
  "admin.agents.create.phoneHint": "Tanzanian mobile, e.g. 0712 345 678",
  "admin.agents.create.referralCode": "Referral code",
  "admin.agents.create.referralCodePlaceholder": "e.g. NEEMA01",
  "admin.agents.create.referralCodeHint":
    "Uppercase letters, digits, dash or underscore. Resellers type this to credit the agent.",
  "admin.agents.create.password": "Temporary password",
  "admin.agents.create.passwordHint":
    "At least 10 characters. Share it securely.",
  "admin.agents.create.submit": "Create agent",
  "admin.agents.create.cancel": "Cancel",
  "admin.agents.create.success":
    "Agent created. Share the temporary password securely.",
  "admin.agents.create.openNew": "Open the new agent",

  // ── Agents · detail ──────────────────────────────────────────────────────
  "admin.agents.detail.back": "All agents",
  "admin.agents.detail.notFound": "This agent could not be found.",
  "admin.agents.detail.kpi.credited": "Commission credited",
  "admin.agents.detail.kpi.creditedHint": "{count} accruals recorded",
  "admin.agents.detail.kpi.paid": "Commission paid out",
  "admin.agents.detail.kpi.paidHint": "{count} settled accruals",
  "admin.agents.detail.kpi.wallet": "Wallet balance",
  "admin.agents.detail.kpi.walletHint":
    "{pending} pending · {reserved} reserved",
  "admin.agents.detail.kpi.referrals": "Referred resellers",
  "admin.agents.detail.kpi.referralsHint": "{active} still trading",
  "admin.agents.tab.profile": "Profile",
  "admin.agents.tab.referrals": "Referrals",
  "admin.agents.tab.commissions": "Commissions",
  "admin.agents.tab.leads": "Leads",
  "admin.agents.tab.activity": "Activity",
  "admin.agents.profile.title": "Agent profile",
  "admin.agents.profile.description": "Identity, contacts and account state",
  "admin.agents.profile.referralCode": "Referral code",
  "admin.agents.profile.contact": "Contact",
  "admin.agents.profile.verified": "Email verified",
  "admin.agents.profile.unverified": "Email not verified",
  "admin.agents.profile.mfa": "Two-factor",
  "admin.agents.profile.mfaOn": "Enabled",
  "admin.agents.profile.mfaOff": "Not enabled",
  "admin.agents.profile.joined": "Joined",
  "admin.agents.profile.counts": "Network",
  "admin.agents.profile.invitations": "Invitations sent",
  "admin.agents.profile.policies": "Commission policies",
  "admin.agents.profile.wallet": "Wallet",
  "admin.agents.profile.walletAvailable": "Available",
  "admin.agents.profile.walletPending": "Pending hold",
  "admin.agents.profile.walletReserved": "Reserved for payout",
  "admin.agents.referrals.title": "Referred resellers",
  "admin.agents.referrals.description":
    "Every reseller this agent is credited for",
  "admin.agents.referrals.empty":
    "This agent has not been credited for any reseller yet.",
  "admin.agents.referrals.source": "Source",
  "admin.agents.col.business": "Business",
  "admin.agents.col.subscription": "Subscription",
  "admin.agents.col.since": "Credited since",
  "admin.agents.col.orders": "Orders",
  "admin.agents.commissions.title": "Commission ledger",
  "admin.agents.commissions.description":
    "Accruals earned from referred resellers",
  "admin.agents.commissions.empty":
    "No commission has accrued for this agent yet.",
  "admin.agents.commissions.policies": "Applicable policies",
  "admin.agents.commissions.policiesEmpty":
    "No commission policy applies to this agent.",
  "admin.agents.commissions.policyGlobal": "All agents",
  "admin.agents.col.reseller": "Reseller",
  "admin.agents.col.trigger": "Trigger",
  "admin.agents.col.base": "Eligible base",
  "admin.agents.col.commission": "Commission",
  "admin.agents.col.state": "State",
  "admin.agents.col.availableAt": "Available",
  "admin.agents.col.policy": "Policy",
  "admin.agents.col.mode": "Mode",
  "admin.agents.col.rate": "Rate",
  "admin.agents.col.effective": "Effective",
  "admin.agents.mode.FIXED": "Fixed",
  "admin.agents.mode.PERCENTAGE": "Percentage",
  "admin.agents.leads.title": "Leads",
  "admin.agents.leads.description": "Prospects the agent invited to Advo",
  "admin.agents.leads.empty": "This agent has not invited anyone yet.",
  "admin.agents.col.contact": "Contact",
  "admin.agents.col.invitedAt": "Invited",
  "admin.agents.col.expires": "Invitation expires",
  "admin.agents.leads.expired": "Expired",
  "admin.agents.leads.accepted": "Accepted {when}",
  "admin.agents.activity.title": "Activity & audit",
  "admin.agents.activity.description":
    "Every operator action recorded against this agent",
  "admin.agents.activity.empty": "No activity recorded for this agent yet.",
  "admin.agents.col.action": "Action",
  "admin.agents.col.actor": "Actor",
  "admin.agents.col.reason": "Reason",
  "admin.agents.col.when": "When",

  // ── Agents · operator dialog ─────────────────────────────────────────────
  "admin.agents.dialog.statusTitleSuspend": "Suspend {name}",
  "admin.agents.dialog.statusTitleReactivate": "Reactivate {name}",
  "admin.agents.dialog.statusNoteSuspend":
    "Active sessions are revoked and the agent can no longer invite resellers until reactivated.",
  "admin.agents.dialog.statusNoteReactivate":
    "The agent will be able to sign in and invite resellers again immediately.",
  "admin.agents.dialog.impersonateTitle": "Sign in as {name}",
  "admin.agents.dialog.impersonateNote":
    "You will browse Advo as this agent for 15 minutes. Your admin session stays intact — use the gold banner at the top to come straight back.",

  // ── Ad campaigns ─────────────────────────────────────────────────────────
  "admin.campaigns.eyebrow": "Guest portal · Advertising",
  "admin.campaigns.title": "Ad campaigns",
  "admin.campaigns.description":
    "A sponsored placement only renders when an active campaign is eligible for it. Create one here; the plan decides whether a placement may show at all, and the reseller decides whether it is on for their site.",
  "admin.campaigns.action.create": "New campaign",
  "admin.campaigns.action.activate": "Activate",
  "admin.campaigns.action.pause": "Pause",
  "admin.campaigns.action.end": "End campaign",
  "admin.campaigns.kpi.total": "Campaigns",
  "admin.campaigns.kpi.totalHint": "Every campaign on the platform",
  "admin.campaigns.kpi.active": "Active",
  "admin.campaigns.kpi.activeHint": "Eligible to be served now",
  "admin.campaigns.kpi.draft": "Drafts",
  "admin.campaigns.kpi.draftHint": "Created but not yet live",
  "admin.campaigns.kpi.banner": "Home banner",
  "admin.campaigns.kpi.bannerHint": "Campaigns that include the home banner",
  "admin.campaigns.search.title": "Find a campaign",
  "admin.campaigns.search.label": "Search campaigns",
  "admin.campaigns.search.placeholder": "Search name, business or headline",
  "admin.campaigns.emptyNone": "No campaigns yet.",
  "admin.campaigns.empty": "No campaigns match this search.",
  "admin.campaigns.emptyHint":
    "A placement with no eligible campaign stays hidden rather than showing an empty card.",
  "admin.campaigns.status.active": "Active",
  "admin.campaigns.status.draft": "Draft",
  "admin.campaigns.status.paused": "Paused",
  "admin.campaigns.status.ended": "Ended",
  "admin.campaigns.placement.banner": "Home banner",
  "admin.campaigns.placement.explore": "Connected · Explore",
  "admin.campaigns.audience.everyone": "Everyone",
  "admin.campaigns.audience.targeted": "{resellers} resellers · {sites} sites",
  "admin.campaigns.schedule.always": "Always on",
  "admin.campaigns.schedule.notStarted":
    "Not live yet — starts {when}. Nothing is served until then.",
  "admin.campaigns.theme.cafe": "Cafe",
  "admin.campaigns.theme.tech": "Tech",
  "admin.campaigns.theme.style": "Style",
  "admin.campaigns.dialog.endTitle": "End “{name}”",
  "admin.campaigns.dialog.activateTitle": "Activate “{name}”",
  "admin.campaigns.dialog.pauseTitle": "Pause “{name}”",
  "admin.campaigns.dialog.endNote":
    "Ending stops the campaign everywhere and keeps its delivery record. It cannot be resumed.",
  "admin.campaigns.dialog.activateNote":
    "The campaign becomes eligible wherever the placement is visible.",
  "admin.campaigns.dialog.pauseNote":
    "Guests stop seeing this campaign immediately; its creative is kept.",
  "admin.campaigns.dialog.reason": "Reason",
  "admin.campaigns.dialog.reasonPlaceholder": "Why are you making this change?",
  "admin.campaigns.dialog.reasonHint":
    "Stored on the audit log with your account.",
  "admin.campaigns.form.titleCreate": "Create a campaign",
  "admin.campaigns.form.titleEdit": "Edit “{name}”",
  "admin.campaigns.form.description":
    "Only reviewed fields are stored; the portal composes the layout, so a campaign can never inject markup.",
  "admin.campaigns.form.successCreate": "Campaign created.",
  "admin.campaigns.form.successEdit": "Campaign updated.",
  "admin.campaigns.form.submitCreate": "Create campaign",
  "admin.campaigns.form.submitEdit": "Save changes",
  "admin.campaigns.form.section.campaign": "Campaign",
  "admin.campaigns.form.section.creative": "Creative",
  "admin.campaigns.form.section.audience": "Audience",
  "admin.campaigns.form.section.schedule": "Schedule",
  "admin.campaigns.form.name": "Campaign name",
  "admin.campaigns.form.status": "Status",
  "admin.campaigns.form.placements": "Placements",
  "admin.campaigns.form.placementsHint":
    "Pick at least one. The plan still has the final say on each placement.",
  "admin.campaigns.form.business": "Business",
  "admin.campaigns.form.headline": "Headline",
  "admin.campaigns.form.body": "Supporting line",
  "admin.campaigns.form.imageUrl": "Creative image (optional)",
  "admin.campaigns.form.image.drop": "Drop a banner or pick one",
  "admin.campaigns.form.image.uploading": "Uploading and optimising…",
  "admin.campaigns.form.image.replace": "Replace",
  "admin.campaigns.form.image.remove": "Remove",
  "admin.campaigns.form.image.uploadFailed":
    "That image could not be uploaded. Try again.",
  "admin.campaigns.form.image.previewAlt": "Campaign creative preview",
  "admin.campaigns.form.image.saved":
    "This image will appear in the placement on the guest portal.",
  "admin.campaigns.form.image.compressNote":
    "Any size up to 6 MB. The server re-encodes the image to WebP and caps it at 1600 px, so the file gets much smaller without visible quality loss — a wider image than tall works best in both placements.",
  "admin.campaigns.form.image.urlFallback":
    "Use an image already hosted somewhere else",
  "admin.campaigns.form.phone": "Contact phone or WhatsApp (optional)",
  "admin.campaigns.form.url": "Target website or offer link (optional)",
  "admin.campaigns.form.cta": "Call to action",
  "admin.campaigns.form.theme": "Look",
  "admin.campaigns.form.audienceHint":
    "Leave blank to reach everyone. Ids are pasted as a comma-separated list.",
  "admin.campaigns.form.resellerIds": "Reseller ids (optional)",
  "admin.campaigns.form.siteIds": "Site ids (optional)",
  "admin.campaigns.form.startsAt": "Starts",
  "admin.campaigns.form.endsAt": "Ends",

  // ── Promotion requests · admin overview ──────────────────────────────────
  "admin.promotions.eyebrow": "Guest portal · Advertising leads",
  "admin.promotions.title": "Promotion requests",
  "admin.promotions.description":
    "Advertising requests from customers, routed to their reseller. See which converted into a paid banner, which failed, and why.",
  "admin.promotions.state.NEW": "New",
  "admin.promotions.state.CONTACTED": "Contacted",
  "admin.promotions.state.COMPLETED": "Completed",
  "admin.promotions.state.REJECTED": "Rejected",
  "admin.promotions.state.VOID": "Void",
  "admin.promotions.kpi.hint.NEW": "Awaiting the reseller",
  "admin.promotions.kpi.hint.CONTACTED": "Reseller reached out",
  "admin.promotions.kpi.hint.COMPLETED": "Customer paid",
  "admin.promotions.kpi.hint.REJECTED": "Did not convert",
  "admin.promotions.kpi.hint.VOID": "Invalid or cancelled",
  "admin.promotions.search.title": "Find a request",
  "admin.promotions.search.label": "Search requests",
  "admin.promotions.search.placeholder":
    "Search business, contact, location or offer",
  "admin.promotions.filter.label": "Filter by status",
  "admin.promotions.filter.all": "All statuses",
  "admin.promotions.emptyNone": "No promotion requests yet.",
  "admin.promotions.empty": "No requests match this filter.",
  "admin.promotions.emptyHint":
    "When a customer asks to advertise on a reseller's portal, the lead appears here.",
  "admin.promotions.received": "Received",
  "admin.promotions.reason": "Reason",
  "admin.promotions.action.contacted": "Mark contacted",
  "admin.promotions.action.completed": "Mark completed",
  "admin.promotions.action.convert": "Convert to campaign",
  "admin.promotions.action.rejected": "Reject",
  "admin.promotions.action.void": "Void",
  "admin.promotions.convert.title": "Convert “{business}” to a campaign",
  "admin.promotions.convert.description":
    "This creates the advertiser (or reuses the one with the same phone) and a draft campaign for the channel you choose.",
  "admin.promotions.convert.channel": "Channel",
  "admin.promotions.convert.product": "Product",
  "admin.promotions.convert.noProduct": "No product sells this duration",
  "admin.promotions.convert.priceMatch":
    "Catalogue price {price} matches what the guest was quoted.",
  "admin.promotions.convert.priceChanged":
    "The guest was quoted {quoted}; this product sells for {price}.",
  "admin.promotions.convert.acknowledge":
    "I confirmed the new price with the guest.",
  "admin.promotions.convert.noRate":
    "No active product in this channel sells the lead’s duration. Add the rate in Ads pricing or choose another channel.",
  "admin.promotions.convert.note":
    "The campaign starts as a draft. Record its payment, then activate it; nothing is charged here.",
  "admin.promotions.convert.confirm": "Create draft campaign",
  "admin.promotions.convert.success":
    "“{business}” converted. Record the payment, then activate the draft campaign.",
  "admin.promotions.dialog.rejectTitle": "Reject “{name}”",
  "admin.promotions.dialog.voidTitle": "Void “{name}”",
  "admin.promotions.dialog.reason": "Reason",
  "admin.promotions.dialog.reasonPlaceholder":
    "Why is this request being closed?",
  "admin.promotions.dialog.reasonHint":
    "The reason is recorded so the overview shows why this lead did not convert.",

  // ── Plans · list ─────────────────────────────────────────────────────────
  "admin.plans.eyebrow": "Platform · Plans",
  "admin.plans.title": "Platform plans",
  "admin.plans.description":
    "Prices are a business decision — no plan exists until you create one. Editing a plan that already has subscribers publishes a new version, so nobody is re-priced behind their back.",
  "admin.plans.action.create": "New plan",
  "admin.plans.count": "{count} plans",
  "admin.plans.codeCount": "{count} codes",
  "admin.plans.search.title": "Find a plan",
  "admin.plans.search.placeholder": "Search name, code or price",
  "admin.plans.search.label": "Search plans",
  "admin.plans.filter.all": "All",
  "admin.plans.filter.active": "On sale",
  "admin.plans.filter.archived": "Archived",
  "admin.plans.filter.demo": "Demo",
  "admin.plans.kpi.total": "Total plans",
  "admin.plans.kpi.totalHint": "Across {codes} plan codes",
  "admin.plans.kpi.active": "On sale",
  "admin.plans.kpi.activeHint": "Resellers can subscribe to these now",
  "admin.plans.kpi.subscribers": "Subscribers",
  "admin.plans.kpi.subscribersHint": "Across {plans} plans with subscribers",
  "admin.plans.kpi.revenue": "Subscription revenue",
  "admin.plans.kpi.revenueHint": "{count} paid invoices",
  "admin.plans.empty": "No plans match this view.",
  "admin.plans.emptyHint":
    "Adjust the search or filter, or create a plan to get started.",
  "admin.plans.emptyNone": "No plans yet.",
  "admin.plans.emptyNoneHint":
    "Resellers cannot subscribe until at least one plan exists.",
  "admin.plans.version": "v{version}",
  "admin.plans.versionsCount": "{count} versions",
  "admin.plans.current": "Current",
  "admin.plans.perPeriod": "{price} / {days} days",
  "admin.plans.trial.days": "{days}-day trial",
  "admin.plans.trial.none": "No trial",
  "admin.plans.limit.sites": "{count} sites",
  "admin.plans.limit.devices": "{count} devices",
  "admin.plans.limit.packages": "{count} packages",
  "admin.plans.metric.subscribers": "Subscribers",
  "admin.plans.metric.revenue": "Paid revenue",
  "admin.plans.metric.invoices": "Paid invoices",
  "admin.plans.metric.sites": "Sites",
  "admin.plans.metric.devices": "Devices",
  "admin.plans.history.title": "Version history",
  "admin.plans.history.toggle": "Show older versions",
  "admin.plans.history.hide": "Hide older versions",
  "admin.plans.history.empty": "No older versions.",
  "admin.plans.action.edit": "Edit",
  "admin.plans.action.archive": "Archive",
  "admin.plans.action.reactivate": "Put back on sale",
  "admin.plans.action.delete": "Delete",
  "admin.plans.badge.demo": "DEMO",
  "admin.plans.badge.archived": "ARCHIVED",
  "admin.plans.badge.active": "ON SALE",

  // ── Plans · create & edit form ───────────────────────────────────────────
  "admin.plans.form.titleCreate": "Create a plan",
  "admin.plans.form.titleEdit": "Edit {name}",
  "admin.plans.form.descriptionCreate":
    "Four short steps. The plan goes on sale when you finish — resellers on a trial keep the limits they started with until it ends.",
  "admin.plans.form.descriptionEdit":
    "Changes here replace this version's terms. Existing subscribers keep what they signed up for.",
  "admin.plans.form.step.identity": "Identity",
  "admin.plans.form.step.pricing": "Pricing",
  "admin.plans.form.step.features": "Features",
  "admin.plans.form.step.launch": "Review",
  "admin.plans.form.step.of": "Step {current} of {total}",
  "admin.plans.form.step.next": "Continue",
  "admin.plans.form.step.back": "Back",
  "admin.plans.form.step.identityLead":
    "Name the plan and place it in the catalog.",
  "admin.plans.form.step.pricingLead":
    "What a reseller pays, and how long each payment covers.",
  "admin.plans.form.step.featuresLead": "What the portal allows on this plan.",
  "admin.plans.form.step.launchLead":
    "Trial, catalog flags, and a last look before saving.",
  "admin.plans.form.previewTitle": "What resellers will see",
  "admin.plans.form.previewEmpty": "Untitled plan",
  "admin.plans.form.previewHint":
    "This card updates as you type — it is how the plan reads in the reseller catalog.",
  "admin.plans.form.reviewTitle": "Check the terms",
  "admin.plans.form.reviewHint": "These are the terms this version will carry.",
  "admin.plans.form.catalogPlacement": "Catalog placement",
  "admin.plans.form.descriptionPlaceholder":
    "One line resellers read at a glance.",
  "admin.plans.form.section.identity": "Identity",
  "admin.plans.form.section.pricing": "Pricing",
  "admin.plans.form.section.limits": "What resellers get",
  "admin.plans.form.section.trial": "Trial & classification",
  "admin.plans.form.code": "Plan code",
  "admin.plans.form.codeHint":
    "Lowercase letters, digits and dashes. Reusing a code publishes the next version.",
  "admin.plans.form.codePlaceholder": "e.g. basic",
  "admin.plans.form.name": "Display name",
  "admin.plans.form.namePlaceholder": "e.g. Basic",
  "admin.plans.form.price": "Price per period",
  "admin.plans.form.priceHint": "Whole shillings, no decimals.",
  "admin.plans.form.periodDays": "Billing period",
  "admin.plans.form.periodDaysHint": "Days each payment covers.",
  "admin.plans.form.descriptionLabel": "Description",
  "admin.plans.form.descriptionHint":
    "Shown to resellers wherever the plan is offered.",
  "admin.plans.form.maxSites": "Max sites",
  "admin.plans.form.maxDevices": "Max devices",
  "admin.plans.form.maxPackages": "Max packages",
  "admin.plans.form.trialEligible": "Offer a free trial",
  "admin.plans.form.trialDays": "Trial length",
  "admin.plans.form.trialDaysHint": "Only used when a trial is offered.",
  "admin.plans.form.isDemo": "Demo plan (not a real price)",
  "admin.plans.form.isDemoHint":
    "Demo plans are excluded from production reporting.",
  "admin.plans.form.preview": "Resellers pay {price} every {days} days",
  "admin.plans.form.willReplace":
    "Nothing uses this plan yet, so saving replaces it in place — no new version.",
  "admin.plans.form.willVersion":
    "{count} subscription(s) already use this plan. Saving publishes a new version and archives this one; existing subscribers keep their terms.",
  "admin.plans.form.submitCreate": "Create plan",
  "admin.plans.form.submitEdit": "Save changes",
  "admin.plans.form.cancel": "Cancel",
  "admin.plans.form.successCreate": "Plan created and on sale.",
  "admin.plans.form.successEdit": "Plan saved.",
  "admin.plans.form.done": "Done",
  "admin.plans.form.tier": "Capacity tier",
  "admin.plans.form.tierHint":
    "The tier places the plan in the catalog and copies its capacity as a starting point. This plan keeps its own limits, so Partner and Independent options can differ.",
  "admin.plans.form.tierNone": "Not in the package grid",
  "admin.plans.form.planType": "Commercial option",
  "admin.plans.form.planTypeHint":
    "Advo Partner shows Advo advertising and Explore pages at the lower price; Independent removes them for a higher price. Everything else stays the same.",
  "admin.plans.form.planTypeNone": "Untagged",
  "admin.plans.form.priceFrom": "Sold “from” this price",
  "admin.plans.form.priceFromHint":
    "Enterprise is a sales conversation, so the card says “from” instead of a fixed price.",
  "admin.plans.typeMismatch":
    "This plan's advertising placements do not match its commercial option — resellers would be sold something the portal does not deliver.",

  // ── Plans · feature & policy editor ──────────────────────────────────────
  "admin.plans.form.section.features": "Features & policy",
  "admin.plans.form.featuresHint":
    "Behaviour follows these keys, never the plan name — so renaming a plan changes nothing in the guest portal.",
  "admin.plans.preset.label": "Start from a preset",
  "admin.plans.preset.hint":
    "A preset fills every value below; you can still change any of them.",
  "admin.plans.preset.sponsored": "Sponsored",
  "admin.plans.preset.brand-control": "Brand Control",
  "admin.plans.preset.ad-free": "Ad Free",
  "admin.plans.preset.custom": "Custom",
  "admin.plans.promise.label": "Commercial promise",
  "admin.plans.promise.standard": "Standard",
  "admin.plans.promise.ad_free": "Ad Free",
  "admin.plans.promise.adFreeNote":
    "Ad Free is a contract, not a label: it can only be published when all five placements are Disabled.",
  "admin.plans.lifecycle.label": "Lifecycle",
  "admin.plans.lifecycle.DRAFT": "Draft",
  "admin.plans.lifecycle.PUBLISHED": "Published",
  "admin.plans.lifecycle.ARCHIVED": "Archived",
  "admin.plans.lifecycleHint":
    "A draft is never served to a guest. Publishing validates the configuration and puts this version on sale.",
  "admin.plans.visibility.title": "Placement policy",
  "admin.plans.visibility.hint":
    "Required is part of the agreement and cannot be switched off by the reseller; Optional is the reseller's call per site; Disabled is removed everywhere.",
  "admin.plans.visibility.default": "On by default",
  "admin.plans.mode.REQUIRED": "Required",
  "admin.plans.mode.OPTIONAL": "Optional",
  "admin.plans.mode.DISABLED": "Disabled",
  "admin.plans.mode.REQUIRED.hint":
    "Always visible — the reseller cannot turn it off",
  "admin.plans.mode.OPTIONAL.hint": "The reseller decides, per site",
  "admin.plans.mode.DISABLED.hint":
    "Hidden, and its creatives are not returned at all",
  "admin.plans.placement.ads.banner": "Home banner",
  "admin.plans.placement.ads.explore": "Connected · Explore",
  "admin.plans.placement.discovery.promote_business": "Promote your business",
  "admin.plans.placement.discovery.platform_link": "Platform link",
  "admin.plans.placement.discovery.jobs": "Jobs board",
  "admin.plans.placement.group.sponsored": "Sponsored",
  "admin.plans.placement.group.discovery": "Discovery shortcuts",
  "admin.plans.branding.title": "Branding",
  "admin.plans.branding.logoUpload": "Allow logo upload",
  "admin.plans.branding.colorsEdit": "Allow colour editing",
  "admin.plans.branding.badgeRemovable": "Platform badge may be removed",
  "admin.plans.branding.badgeNote":
    "Advertising and attribution are separate permissions: an Ad Free plan may still keep the badge.",
  "admin.plans.branding.primary": "Default primary colour",
  "admin.plans.branding.accent": "Default accent colour",
  "admin.plans.branding.contrast": "Contrast {ratio}:1 against white text",
  "admin.plans.branding.contrastFail":
    "Below the {min}:1 minimum — white button text would be unreadable.",
  "admin.plans.cards.title": "Package cards",
  "admin.plans.cards.allowed": "Allowed styles",
  "admin.plans.cards.default": "Default style",
  "admin.plans.cards.orderEdit": "Allow reordering packages",
  "admin.plans.style.classic": "Classic",
  "admin.plans.style.compact": "Compact",
  "admin.plans.style.soft": "Soft",
  "admin.plans.style.outlined": "Outlined",
  "admin.plans.style.bold": "Bold",
  "admin.plans.layout.title": "Card arrangement",
  "admin.plans.layout.list": "One column",
  "admin.plans.layout.grid-2": "Two per row",
  "admin.plans.layout.grid-3": "Three per row",
  "admin.plans.layout.featured": "Hero spotlight",
  "admin.plans.layout.compact": "Compact list",
  "admin.plans.layout.carousel": "Swipe carousel",
  "admin.plans.layout.default": "Default arrangement",
  "admin.plans.payments.title": "Payments",
  "admin.plans.payments.voucher": "Allow voucher redemption",
  "admin.plans.limits.sites": "Sites",
  "admin.plans.limits.devices": "Devices",
  "admin.plans.limits.packagesPerSite": "Active packages per site",
  "admin.plans.limits.unlimited": "Unlimited",
  "admin.plans.limits.note":
    "These limits belong to this plan, not its tier. They are non-destructive: a downgrade leaves existing sites and packages in place and only blocks additions.",
  "admin.plans.issues.title": "{count} problem(s) would block publishing",
  "admin.plans.issues.ok": "Nothing blocks publishing.",
  "admin.plans.preview.title": "Preview as a new reseller",
  "admin.plans.preview.hint":
    "What a site resolves to before the reseller changes a single preference.",
  "admin.plans.preview.visible": "Visible",
  "admin.plans.preview.hidden": "Hidden",
  "admin.plans.preview.locked": "Locked",
  "admin.plans.preview.hideAll":
    "A reseller could hide all five placements at once",
  "admin.plans.preview.hideAllNo":
    "A reseller cannot hide everything — at least one placement is Required",
  "admin.plans.preview.voucherOn": "Voucher redemption on",
  "admin.plans.preview.voucherOff": "Voucher redemption off",
  "admin.plans.preview.styles": "{count} card style(s) allowed",
  "admin.plans.action.publish": "Publish",
  "admin.plans.badge.draft": "DRAFT",
  "admin.plans.badge.published": "PUBLISHED",
  "admin.plans.dialog.publishTitle": "Publish {name}?",
  "admin.plans.dialog.publishNote":
    "The draft is validated and becomes the sellable version of this code; the version that was live is archived.",
  "admin.plans.publishSuccess": "Published {name} v{version}",
  "admin.plans.adFreeOk":
    "Every sponsored and discovery placement is disabled — the Ad Free promise holds.",

  // ── Plans · capacity tiers ───────────────────────────────────────────────
  "admin.tiers.eyebrow": "Platform · Capacity",
  "admin.tiers.title": "Capacity tiers",
  "admin.tiers.description":
    "A tier groups plans in the catalog and provides the default sites, access points and packages for new plans. Every plan owns its own limits, so it can differ from the tier.",
  "admin.tiers.new": "New tier",
  "admin.tiers.empty": "No capacity tiers yet.",
  "admin.tiers.state.active": "Active",
  "admin.tiers.state.inactive": "Inactive",
  "admin.tiers.card.order": "Order {order}",
  "admin.tiers.card.plans": "{count} plan(s) use this tier",
  "admin.tiers.action.edit": "Edit",
  "admin.tiers.action.deactivate": "Deactivate",
  "admin.tiers.action.activate": "Activate",
  "admin.tiers.action.delete": "Delete",
  "admin.tiers.delete.inUse":
    "Used by {count} plan(s) — deactivate it instead, or move those plans first.",
  "admin.tiers.delete.title": "Delete capacity tier",
  "admin.tiers.delete.note":
    "The tier is removed from the list. No plan may still reference it.",
  "admin.tiers.delete.reasonLabel": "Reason",
  "admin.tiers.delete.reasonPlaceholder": "Why this tier is being removed",
  "admin.tiers.delete.tooShort": "Give a reason of at least 3 characters.",
  "admin.tiers.delete.success": "Tier “{label}” deleted.",
  "admin.tiers.deactivated":
    "Tier “{label}” is no longer offered for new plans.",
  "admin.tiers.activated": "Tier “{label}” is offered for new plans again.",
  "admin.tiers.capacityNote":
    "Changing a tier's capacity updates the default for new plans and nothing else; plans already using the tier keep their own limits.",
  "admin.tiers.form.titleCreate": "New capacity tier",
  "admin.tiers.form.titleEdit": "Edit {label}",
  "admin.tiers.form.description":
    "The key is permanent; the label, capacity, order and availability can change at any time.",
  "admin.tiers.form.key": "Key",
  "admin.tiers.form.keyHint":
    "Lowercase letters, digits and dashes. It is stored on every plan, so it never changes.",
  "admin.tiers.form.label": "Label",
  "admin.tiers.form.sites": "Sites",
  "admin.tiers.form.devices": "Access points",
  "admin.tiers.form.packages": "Active packages per site",
  "admin.tiers.form.limitHint": "Blank means unlimited.",
  "admin.tiers.form.sortOrder": "Order",
  "admin.tiers.form.sortHint": "Lower numbers sell first.",
  "admin.tiers.form.active": "Offered for new plans",
  "admin.tiers.form.error.label": "Give the tier a label.",
  "admin.tiers.form.error.limit":
    "Use a whole number of 1 or more, or leave the field blank.",
  "admin.tiers.form.error.key":
    "The key needs 2–32 lowercase letters, digits or dashes.",
  "admin.tiers.form.submitCreate": "Create tier",
  "admin.tiers.form.submitEdit": "Save changes",
  "admin.tiers.form.cancel": "Cancel",
  "admin.tiers.form.successCreate": "Tier “{label}” created.",
  "admin.tiers.form.successEdit": "Tier “{label}” saved.",

  // ── Ads manager · pricing & discounts ────────────────────────────────────
  "admin.adsPricing.eyebrow": "Advertising · Pricing",
  "admin.adsPricing.title": "Ads pricing & discounts",
  "admin.adsPricing.description":
    "One price catalogue and one discount engine behind every advertising channel. Changing a price here affects new campaigns only; an agreed campaign keeps the price it was sold at.",
  "admin.adsPricing.footerNote":
    "Every quote is calculated on the server. The calculator uses the same function checkout will use, so the number previewed here is the number charged.",
  "admin.adsPricing.tab.products": "Products & prices",
  "admin.adsPricing.tab.discounts": "Discounts",
  "admin.adsPricing.tab.calculator": "Price calculator",
  "admin.adsPricing.action.edit": "Edit",
  "admin.adsPricing.action.delete": "Delete",
  "admin.adsPricing.state.active": "Active",
  "admin.adsPricing.state.inactive": "Inactive",
  "admin.adsPricing.kpi.products": "Products",
  "admin.adsPricing.kpi.productsHint": "Across every channel",
  "admin.adsPricing.kpi.discounts": "Active discounts",
  "admin.adsPricing.kpi.discountsHint": "Rules and vouchers",
  "admin.adsPricing.kpi.channels": "Channels covered",
  "admin.adsPricing.kpi.channelsHint": "Of five advertising channels",
  "admin.adsPricing.channel.CAPTIVE_PORTAL": "Captive Portal",
  "admin.adsPricing.channel.PROMOTIONS": "Promotions & Offers",
  "admin.adsPricing.channel.EVENTS": "Local Events",
  "admin.adsPricing.channel.HOLIDAYS": "Local Holidays",
  "admin.adsPricing.channel.JOBS": "Jobs & Opportunities",
  "admin.adsPricing.products.new": "New product",
  "admin.adsPricing.products.empty": "No advertising products yet.",
  "admin.adsPricing.products.partner": "Partner {percent}",
  "admin.adsPricing.products.premium": "Premium +{percent}",
  "admin.adsPricing.products.commission": "Commissionable",
  "admin.adsPricing.product.form.titleCreate": "New advertising product",
  "admin.adsPricing.product.form.titleEdit": "Edit {name}",
  "admin.adsPricing.product.form.description":
    "The key is permanent; the label, prices and rules can change at any time.",
  "admin.adsPricing.product.form.key": "Key",
  "admin.adsPricing.product.form.keyHint":
    "Lowercase letters, digits and dashes. Campaigns store it, so it never changes.",
  "admin.adsPricing.product.form.name": "Name",
  "admin.adsPricing.product.form.channel": "Channel",
  "admin.adsPricing.product.form.partnerDiscount": "Partner discount %",
  "admin.adsPricing.product.form.premiumSurcharge": "Premium surcharge %",
  "admin.adsPricing.product.form.percentHint": "Percent of the standard price.",
  "admin.adsPricing.product.form.maxInventory": "Max inventory",
  "admin.adsPricing.product.form.inventoryHint":
    "Blank means unlimited. Slot inventory is enforced per hotspot.",
  "admin.adsPricing.product.form.sortOrder": "Order",
  "admin.adsPricing.product.form.commission": "Commissionable",
  "admin.adsPricing.product.form.active": "On sale",
  "admin.adsPricing.product.form.rates": "Durations & prices",
  "admin.adsPricing.product.form.ratesHint":
    "A duration with no price is simply not sold for that product.",
  "admin.adsPricing.product.form.addRate": "Add duration",
  "admin.adsPricing.product.form.duration": "Days",
  "admin.adsPricing.product.form.durationPlaceholder": "Days",
  "admin.adsPricing.product.form.price": "Price (TZS)",
  "admin.adsPricing.product.form.pricePlaceholder": "Price",
  "admin.adsPricing.product.form.rateActive": "Sold",
  "admin.adsPricing.product.form.removeRate": "Remove duration",
  "admin.adsPricing.product.form.error.key":
    "The key needs 2–64 lowercase letters, digits or dashes.",
  "admin.adsPricing.product.form.error.name": "Give the product a name.",
  "admin.adsPricing.product.form.error.duration":
    "Each duration must be a whole number of 1–366 days.",
  "admin.adsPricing.product.form.error.price":
    "Each price must be a whole number of TZS.",
  "admin.adsPricing.product.form.error.rates": "Add at least one duration.",
  "admin.adsPricing.product.form.submitCreate": "Create product",
  "admin.adsPricing.product.form.submitEdit": "Save changes",
  "admin.adsPricing.product.form.cancel": "Cancel",
  "admin.adsPricing.product.form.successCreate": "Product “{name}” created.",
  "admin.adsPricing.product.form.successEdit": "Product “{name}” saved.",
  "admin.adsPricing.discounts.new": "New discount",
  "admin.adsPricing.discounts.empty": "No discount rules yet.",
  "admin.adsPricing.discounts.allChannels": "All channels",
  "admin.adsPricing.discounts.stackable": "Stackable",
  "admin.adsPricing.discounts.credit": "Free credit",
  "admin.adsPricing.discounts.usage": "Used {used} of {max}",
  "admin.adsPricing.discounts.ends": "ends {date}",
  "admin.adsPricing.discount.kind.PERCENTAGE": "Percentage",
  "admin.adsPricing.discount.kind.FIXED": "Fixed amount",
  "admin.adsPricing.discount.eligibility.ALL": "Everyone",
  "admin.adsPricing.discount.eligibility.PARTNER": "Advo Partners",
  "admin.adsPricing.discount.eligibility.FIRST_TIME": "First campaign",
  "admin.adsPricing.discount.eligibility.RETURNING": "Returning advertiser",
  "admin.adsPricing.discount.eligibility.BULK": "Bulk booking",
  "admin.adsPricing.discount.eligibility.VOUCHER": "Voucher code",
  "admin.adsPricing.discount.eligibility.NEGOTIATED": "Negotiated price",
  "admin.adsPricing.discount.form.titleCreate": "New discount",
  "admin.adsPricing.discount.form.titleEdit": "Edit {name}",
  "admin.adsPricing.discount.form.description":
    "By default the highest eligible discount applies alone; mark a rule stackable to combine it.",
  "admin.adsPricing.discount.form.name": "Name",
  "admin.adsPricing.discount.form.code": "Code",
  "admin.adsPricing.discount.form.codeHint":
    "Required for a voucher or negotiated price; leave blank for an automatic rule.",
  "admin.adsPricing.discount.form.kind": "Type",
  "admin.adsPricing.discount.form.percent": "Percentage %",
  "admin.adsPricing.discount.form.percentHint": "1–100.",
  "admin.adsPricing.discount.form.amount": "Amount (TZS)",
  "admin.adsPricing.discount.form.amountHint": "Whole TZS off the subtotal.",
  "admin.adsPricing.discount.form.eligibility": "Who qualifies",
  "admin.adsPricing.discount.form.channels": "Channels",
  "admin.adsPricing.discount.form.channelsHint":
    "Leave every box unticked to apply to all channels.",
  "admin.adsPricing.discount.form.startsAt": "Starts",
  "admin.adsPricing.discount.form.endsAt": "Ends",
  "admin.adsPricing.discount.form.maxUses": "Maximum uses",
  "admin.adsPricing.discount.form.maxUsesHint": "Blank means unlimited.",
  "admin.adsPricing.discount.form.maxDiscount": "Maximum discount (TZS)",
  "admin.adsPricing.discount.form.maxDiscountHint":
    "Caps the discount even when the percentage is higher.",
  "admin.adsPricing.discount.form.stackable": "Stackable",
  "admin.adsPricing.discount.form.isCredit": "Free advertising credit",
  "admin.adsPricing.discount.form.creditNote":
    "A credit is recorded separately from cash revenue; the campaign is free to the advertiser.",
  "admin.adsPricing.discount.form.active": "Active",
  "admin.adsPricing.discount.form.error.name": "Give the discount a name.",
  "admin.adsPricing.discount.form.error.code":
    "A voucher or negotiated discount needs a code.",
  "admin.adsPricing.discount.form.error.value":
    "The percentage must be between 1 and 100.",
  "admin.adsPricing.discount.form.error.amount":
    "Enter a whole TZS amount of 1 or more.",
  "admin.adsPricing.discount.form.submitCreate": "Create discount",
  "admin.adsPricing.discount.form.submitEdit": "Save changes",
  "admin.adsPricing.discount.form.cancel": "Cancel",
  "admin.adsPricing.discount.form.successCreate": "Discount “{name}” created.",
  "admin.adsPricing.discount.form.successEdit": "Discount “{name}” saved.",
  "admin.adsPricing.calculator.title": "Price calculator",
  "admin.adsPricing.calculator.description":
    "Preview what an advertiser pays. The server calculates and returns the breakdown.",
  "admin.adsPricing.calculator.product": "Product",
  "admin.adsPricing.calculator.duration": "Duration",
  "admin.adsPricing.calculator.days": "{count} days",
  "admin.adsPricing.calculator.buyerType": "Advertiser",
  "admin.adsPricing.calculator.firstTime": "First campaign",
  "admin.adsPricing.calculator.returning": "Returning advertiser",
  "admin.adsPricing.calculator.quantity": "How many campaigns",
  "admin.adsPricing.calculator.voucher": "Voucher code",
  "admin.adsPricing.calculator.partner": "Advo Partner",
  "admin.adsPricing.calculator.premium": "Premium placement",
  "admin.adsPricing.calculator.premiumLabel": "Premium placement",
  "admin.adsPricing.calculator.calculate": "Calculate price",
  "admin.adsPricing.calculator.base": "Standard price",
  "admin.adsPricing.calculator.premiumLine": "Premium surcharge",
  "admin.adsPricing.calculator.subtotal": "Subtotal",
  "admin.adsPricing.calculator.totalDiscount": "Total discount",
  "admin.adsPricing.calculator.cashDue": "Cash due",
  "admin.adsPricing.calculator.credit":
    "{amount} granted as free advertising credit.",
  "admin.adsPricing.calculator.empty":
    "Choose a product and calculate to see the breakdown.",
  "admin.adsPricing.calculator.serverNote":
    "Calculated server-side; a client cannot change these numbers.",
  "admin.adsPricing.delete.title": "Delete advertising record",
  "admin.adsPricing.delete.note":
    "This is recorded in the audit log. A record already in use must be deactivated instead.",
  "admin.adsPricing.delete.reasonLabel": "Reason",
  "admin.adsPricing.delete.reasonPlaceholder": "Why this is being deleted",
  "admin.adsPricing.delete.tooShort": "Give a reason of at least 3 characters.",
  "admin.adsPricing.delete.success": "“{name}” deleted.",

  // ── Ads manager · advertisers ────────────────────────────────────────────
  "admin.advertisers.eyebrow": "Advertising · Advertisers",
  "admin.advertisers.title": "Advertisers",
  "admin.advertisers.description":
    "The businesses that buy advertising. Advo staff record them and create their campaigns; a self-service login arrives in a later phase.",
  "admin.advertisers.new": "New advertiser",
  "admin.advertisers.empty": "No advertisers yet.",
  "admin.advertisers.state.active": "Active",
  "admin.advertisers.state.inactive": "Inactive",
  "admin.advertisers.noContact": "No contact details",
  "admin.advertisers.campaigns": "{count} campaign(s)",
  "admin.advertisers.account.verified": "Self-service · verified",
  "admin.advertisers.account.unverified": "Self-service · unverified",
  "admin.advertisers.action.edit": "Edit",
  "admin.advertisers.action.delete": "Delete",
  "admin.advertisers.delete.inUse":
    "Has campaign history — deactivate it instead.",
  "admin.advertisers.delete.title": "Delete advertiser",
  "admin.advertisers.delete.note":
    "Only an advertiser with no campaigns can be deleted. The action is audited.",
  "admin.advertisers.delete.reasonLabel": "Reason",
  "admin.advertisers.delete.reasonPlaceholder":
    "Why this advertiser is being deleted",
  "admin.advertisers.delete.tooShort":
    "Give a reason of at least 3 characters.",
  "admin.advertisers.delete.success": "“{name}” deleted.",
  "admin.advertisers.form.titleCreate": "New advertiser",
  "admin.advertisers.form.titleEdit": "Edit {name}",
  "admin.advertisers.form.description":
    "Contact details are used by the sales team, never shown on the guest portal.",
  "admin.advertisers.form.name": "Business name",
  "admin.advertisers.form.contactName": "Contact person",
  "admin.advertisers.form.phone": "Phone",
  "admin.advertisers.form.email": "Email",
  "admin.advertisers.form.notes": "Notes",
  "admin.advertisers.form.active": "Active",
  "admin.advertisers.form.error.name": "Give the business a name.",
  "admin.advertisers.form.error.email": "Enter a valid email address.",
  "admin.advertisers.form.submitCreate": "Create advertiser",
  "admin.advertisers.form.submitEdit": "Save changes",
  "admin.advertisers.form.cancel": "Cancel",
  "admin.advertisers.form.successCreate": "“{name}” created.",
  "admin.advertisers.form.successEdit": "“{name}” saved.",
  "admin.campaigns.form.section.commercial": "Commercial terms",
  "admin.campaigns.form.commercial.hint":
    "Optional. A paid campaign stores the price agreed with the advertiser; a house campaign stays internal.",
  "admin.campaigns.form.commercial.paid": "Paid campaign",
  "admin.campaigns.form.commercial.agreed": "Agreed price {amount}",
  "admin.campaigns.form.commercial.days": "{count} days",
  "admin.campaigns.form.commercial.premiumLabel": "Premium placement",
  "admin.campaigns.form.commercial.advertiser": "Advertiser",
  "admin.campaigns.form.commercial.partner": "Referred by Advo Partner",
  "admin.campaigns.form.commercial.noPartner": "No partner",
  "admin.campaigns.form.commercial.product": "Advertising product",
  "admin.campaigns.form.commercial.duration": "Duration",
  "admin.campaigns.form.commercial.voucher": "Voucher code",
  "admin.campaigns.form.commercial.premium": "Premium placement",
  "admin.campaigns.form.commercial.calculate": "Calculate price",
  "admin.campaigns.form.commercial.subtotal": "Subtotal",
  "admin.campaigns.form.commercial.cashDue": "Cash due",
  "admin.campaigns.form.commercial.credit":
    "{amount} granted as free advertising credit.",
  "admin.campaigns.form.commercial.required":
    "Choose an advertiser and a product for a paid campaign.",
  "admin.campaigns.form.commercial.errorDuration":
    "Choose how many days the campaign runs for.",
  "admin.campaigns.form.commercial.reAgree": "Re-agree the price",
  "admin.campaigns.form.commercial.reAgreeHint":
    "Off by default: editing the creative or dates keeps the price the advertiser already agreed to.",
  "admin.campaigns.payment.paid": "Paid",
  "admin.campaigns.payment.unpaid": "Unpaid",
  "admin.campaigns.payment.refunded": "Refunded",
  "admin.campaigns.payment.creditOnly": "Free credit",
  "admin.campaigns.payment.notBillable": "Not billed",
  "admin.campaigns.action.recordPayment": "Record payment",
  "admin.campaigns.action.refund": "Refund",
  "admin.campaigns.dialog.refundTitle": "Refund {name}?",
  "admin.campaigns.dialog.refundNote":
    "The payment is reversed in the ledger and a live campaign is paused.",
  "admin.campaigns.payment.title": "Record payment — {name}",
  "admin.campaigns.payment.description":
    "Record money Advo has actually received. The amount is fixed by the agreed price.",
  "admin.campaigns.payment.amount": "Amount to collect",
  "admin.campaigns.payment.method": "Payment method",
  "admin.campaigns.payment.reference": "Reference",
  "admin.campaigns.payment.confirm": "Confirm payment",
  "admin.campaigns.payment.success": "Payment recorded for “{name}”.",
  "admin.campaigns.payment.methodName.CASH": "Cash",
  "admin.campaigns.payment.methodName.MOBILE_MONEY": "Mobile money",
  "admin.campaigns.payment.methodName.BANK_TRANSFER": "Bank transfer",
  "admin.campaigns.payment.methodName.OTHER": "Other",
  "admin.campaigns.payment.offlineTitle": "Record a payment received",
  "admin.campaigns.payment.mobile.title": "Send a mobile-money request",
  "admin.campaigns.payment.mobile.description":
    "Snippe sends the prompt to the advertiser's phone. The campaign remains unpaid until the payment is confirmed.",
  "admin.campaigns.payment.mobile.phone": "Phone number",
  "admin.campaigns.payment.mobile.email": "Email",
  "admin.campaigns.payment.mobile.firstName": "First name",
  "admin.campaigns.payment.mobile.lastName": "Last name",
  "admin.campaigns.payment.mobile.send": "Send payment request",
  "admin.campaigns.payment.mobile.sent":
    "Request sent. Ask the advertiser to approve the prompt on their phone.",
  "admin.campaigns.payment.mobile.attempt": "Latest request",
  "admin.campaigns.payment.mobile.check": "Check status",
  "admin.campaigns.payment.mobile.confirmed": "Payment confirmed for “{name}”.",
  "admin.campaigns.payment.mobile.errorPhone":
    "Enter a phone number like +255712345678.",
  "admin.campaigns.payment.mobile.errorName":
    "Enter the advertiser's name and email.",

  // ── Ads manager · banner inventory ───────────────────────────────────────
  "admin.bannerInventory.eyebrow": "Advertising · Inventory",
  "admin.bannerInventory.title": "Captive-portal banner inventory",
  "admin.bannerInventory.description":
    "Six positions per hotspot are sold; the seventh is Advo's own rotation. A position can only be reserved once for a given period.",
  "admin.bannerInventory.site": "Hotspot",
  "admin.bannerInventory.legend":
    "Reserved campaigns appear on the guest banner in position order.",
  "admin.bannerInventory.free": "Available",
  "admin.bannerInventory.reservedCount": "{count} reservation(s)",
  "admin.bannerInventory.position": "Banner {position}",
  "admin.bannerInventory.internalTitle": "Banner {position} — Advo",
  "admin.bannerInventory.internalHint": "Advo's own rotation; not sold.",
  "admin.bannerInventory.internal": "Internal",
  "admin.bannerInventory.reserve": "Reserve",
  "admin.bannerInventory.release": "Release",
  "admin.bannerInventory.released": "Reservation released.",
  "admin.bannerInventory.releaseTitle": "Release banner reservation",
  "admin.bannerInventory.releaseNote":
    "The position becomes available for that period again.",
  "admin.bannerInventory.releaseReason": "Reason",
  "admin.bannerInventory.releaseReasonPlaceholder":
    "Why the reservation is released",
  "admin.bannerInventory.tooShort": "Give a reason of at least 3 characters.",
  "admin.bannerInventory.form.title": "Reserve banner {position} — {site}",
  "admin.bannerInventory.form.description":
    "The campaign's own dates still apply; the reservation must sit inside them.",
  "admin.bannerInventory.form.campaign": "Campaign",
  "admin.bannerInventory.form.startsAt": "Starts",
  "admin.bannerInventory.form.endsAt": "Ends",
  "admin.bannerInventory.form.error.required":
    "Choose a campaign and both dates.",
  "admin.bannerInventory.form.cancel": "Cancel",
  "admin.bannerInventory.form.submit": "Reserve position",
  "admin.bannerInventory.form.success": "Banner {position} reserved at {site}.",
  "admin.bannerInventory.state.RESERVED": "Reserved",
  "admin.bannerInventory.state.ACTIVE": "Active",
  "admin.bannerInventory.state.RELEASED": "Released",
  "admin.explorePlacement.eyebrow": "Advertising · Explore",
  "admin.explorePlacement.title": "Explore placement",
  "admin.explorePlacement.description":
    "Decide where paid featured campaigns sit among organic Events, Holidays and Jobs listings.",
  "admin.explorePlacement.enabled": "Mix paid campaigns into Explore",
  "admin.explorePlacement.enabledHint":
    "Off shows organic listings only; paid campaigns still run on the banner.",
  "admin.explorePlacement.featuredSlots": "Featured slots at the top",
  "admin.explorePlacement.featuredHint":
    "0–5 positions reserved for paid campaigns.",
  "admin.explorePlacement.sponsoredEvery":
    "One paid insert after every N listings",
  "admin.explorePlacement.everyHint": "1–10 organic rows between paid inserts.",
  "admin.explorePlacement.preview":
    "With these settings the first {slots} paid campaigns sit at the top, and the next one appears after every {every} organic listings.",
  "admin.explorePlacement.save": "Save placement",
  "admin.explorePlacement.saved": "Placement settings saved.",
  "admin.explorePlacement.note":
    "Paid campaigns rotate hourly, so competing campaigns share premium positions fairly.",
  "admin.adsPerformance.eyebrow": "Advertising · Measurement",
  "admin.adsPerformance.title": "Ad performance",
  "admin.adsPerformance.description":
    "Real delivery from the guest portal: impressions, unique viewers, clicks and click-through for every sold campaign.",
  "admin.adsPerformance.window": "Window",
  "admin.adsPerformance.days": "{count} days",
  "admin.adsPerformance.impressions": "Impressions",
  "admin.adsPerformance.uniqueViewers": "Unique viewers",
  "admin.adsPerformance.clicks": "Clicks",
  "admin.adsPerformance.ctr": "Click-through",
  "admin.adsPerformance.hintPeriod": "Last {days} days of delivery.",
  "admin.adsPerformance.uniqueHint":
    "One view per person per campaign per day.",
  "admin.adsPerformance.trendTitle": "Daily delivery",
  "admin.adsPerformance.trendHint":
    "How many people saw a creative and how many acted, per day.",
  "admin.adsPerformance.byTarget": "Clicks by action",
  "admin.adsPerformance.noClicks": "No clicks in this period.",
  "admin.adsPerformance.target.detail": "Opened details",
  "admin.adsPerformance.target.website": "Website",
  "admin.adsPerformance.target.whatsapp": "WhatsApp",
  "admin.adsPerformance.target.phone": "Phone call",
  "admin.adsPerformance.campaignsTitle": "Campaign performance",
  "admin.adsPerformance.campaignsHint":
    "Every campaign that delivered something in this window.",
  "admin.adsPerformance.columnCampaign": "Campaign",
  "admin.adsPerformance.noCampaigns":
    "No campaign has recorded delivery in this window yet.",
  "admin.adsPerformance.modalTitle": "{name} · Performance",
  "admin.adsPerformance.modalDescription":
    "Delivery of this campaign in the last {days} days.",
  "admin.adsPerformance.close": "Close",
  "admin.partnerCommissions.eyebrow": "Advertising · Partners",
  "admin.partnerCommissions.title": "Partner commissions",
  "admin.partnerCommissions.description":
    "Referral codes, commission rules per partner and product, and every commission earned on a paid campaign.",
  "admin.partnerCommissions.pending": "On hold",
  "admin.partnerCommissions.pendingHint": "Earned but not yet withdrawable.",
  "admin.partnerCommissions.available": "Available",
  "admin.partnerCommissions.availableHint":
    "Released to the partner's withdrawable balance.",
  "admin.partnerCommissions.reversed": "Reversed",
  "admin.partnerCommissions.reversedHint":
    "Clawed back after advertiser refunds.",
  "admin.partnerCommissions.partners": "Partners",
  "admin.partnerCommissions.partnersHint": "Partners with earned commission.",
  "admin.partnerCommissions.policiesTitle": "Commission rules",
  "admin.partnerCommissions.noPolicies":
    "No rule yet. Without one, a partner referral earns nothing.",
  "admin.partnerCommissions.policy.create": "New rule",
  "admin.partnerCommissions.policy.scope": "{partner} · {product}",
  "admin.partnerCommissions.policy.active": "Active",
  "admin.partnerCommissions.policy.inactive": "Inactive",
  "admin.partnerCommissions.policy.percent": "{value}% of cash received",
  "admin.partnerCommissions.policy.hold": "Hold {count} day(s)",
  "admin.partnerCommissions.policy.edit": "Edit",
  "admin.partnerCommissions.policy.delete": "Delete",
  "admin.partnerCommissions.policy.createTitle": "New commission rule",
  "admin.partnerCommissions.policy.editTitle": "Edit commission rule",
  "admin.partnerCommissions.policy.description":
    "The most specific active rule wins: partner over all, product over all.",
  "admin.partnerCommissions.policy.name": "Rule name",
  "admin.partnerCommissions.policy.partner": "Partner",
  "admin.partnerCommissions.policy.product": "Product",
  "admin.partnerCommissions.policy.mode": "Mode",
  "admin.partnerCommissions.policy.percentage": "Percentage",
  "admin.partnerCommissions.policy.fixed": "Fixed amount",
  "admin.partnerCommissions.policy.percentLabel": "Percent (%)",
  "admin.partnerCommissions.policy.fixedLabel": "Amount (TZS)",
  "admin.partnerCommissions.policy.holdDays": "Hold (days)",
  "admin.partnerCommissions.policy.activeLabel": "Rule is active",
  "admin.partnerCommissions.policy.save": "Save rule",
  "admin.partnerCommissions.policy.invalid":
    "Enter a name and a positive rate or amount.",
  "admin.partnerCommissions.allPartners": "All partners",
  "admin.partnerCommissions.allProducts": "All products",
  "admin.partnerCommissions.codesTitle": "Partner referral codes",
  "admin.partnerCommissions.codesHint":
    "Give a code to an Advo Partner. The code identifies the referral when a campaign is sold.",
  "admin.partnerCommissions.codesSearch": "Search partners",
  "admin.partnerCommissions.codesLabel": "Referral code for {name}",
  "admin.partnerCommissions.codesSave": "Save",
  "admin.partnerCommissions.codesClear": "Clear",
  "admin.partnerCommissions.commissionsTitle": "Recent commissions",
  "admin.partnerCommissions.stateLabel": "State",
  "admin.partnerCommissions.state.all": "All states",
  "admin.partnerCommissions.state.pending": "On hold",
  "admin.partnerCommissions.state.available": "Available",
  "admin.partnerCommissions.state.reversed": "Reversed",
  "admin.partnerCommissions.window": "Window",
  "admin.partnerCommissions.days": "{count} days",
  "admin.partnerCommissions.col.partner": "Partner",
  "admin.partnerCommissions.col.campaign": "Campaign",
  "admin.partnerCommissions.col.base": "Cash received",
  "admin.partnerCommissions.col.amount": "Commission",
  "admin.partnerCommissions.col.state": "State",
  "admin.partnerCommissions.col.release": "Released / reversed",
  "admin.partnerCommissions.noCommissions":
    "No commission recorded in this window.",
  "admin.partnerCommissions.saved": "Commission rule saved.",
  "admin.partnerCommissions.deleted": "Commission rule deleted.",
  "admin.partnerCommissions.delete.title": "Delete commission rule",
  "admin.partnerCommissions.delete.note":
    "A rule that already paid commission cannot be deleted; deactivate it instead.",
  "admin.partnerCommissions.delete.reason": "Reason",
  "admin.partnerCommissions.delete.tooShort":
    "Enter a reason of at least 3 characters.",
  "admin.partnerCommissions.delete.confirm": "Delete rule",
  "admin.adsRevenue.eyebrow": "Advertising · Revenue",
  "admin.adsRevenue.title": "Ads revenue",
  "admin.adsRevenue.description":
    "Cash received for advertising, how much has been recognised, what is still deferred, and what partners earned.",
  "admin.adsRevenue.channel": "Channel",
  "admin.adsRevenue.allChannels": "All channels",
  "admin.adsRevenue.window": "Window",
  "admin.adsRevenue.days": "{count} days",
  "admin.adsRevenue.export": "Download CSV",
  "admin.adsRevenue.exporting": "Preparing…",
  "admin.adsRevenue.cash": "Cash received",
  "admin.adsRevenue.cashHint": "{count} payment(s) in this window.",
  "admin.adsRevenue.recognized": "Recognised revenue",
  "admin.adsRevenue.recognizedHint": "Campaigns that have gone live.",
  "admin.adsRevenue.deferred": "Deferred",
  "admin.adsRevenue.deferredHint": "Paid, waiting for activation.",
  "admin.adsRevenue.net": "Net revenue",
  "admin.adsRevenue.netHint": "After {commission} partner commission.",
  "admin.adsRevenue.partnerChip": "Partner commission {amount}",
  "admin.adsRevenue.refundChip": "Refunded {amount}",
  "admin.adsRevenue.campaignChip": "{count} campaign(s)",
  "admin.adsRevenue.trendTitle": "Daily cash received",
  "admin.adsRevenue.trendHint":
    "Money that arrived each day; the position of those payments is above.",
  "admin.adsRevenue.byChannel": "By channel",
  "admin.adsRevenue.byPartner": "By partner",
  "admin.adsRevenue.byAdvertiser": "By advertiser",
  "admin.adsRevenue.noProduct": "No catalogue product",
  "admin.adsRevenue.empty": "No advertising payment in this window.",
  "admin.adsRevenue.noPartners":
    "No referred campaign earned a partner commission in this window.",
  "admin.adsRevenue.col.name": "Name",
  "admin.adsRevenue.col.cash": "Cash received",
  "admin.adsRevenue.col.recognized": "Recognised",
  "admin.adsRevenue.col.commission": "Commission",
  "admin.adsRevenue.col.campaigns": "Campaigns",
  "admin.permissions.eyebrow": "Staff · Access",
  "admin.permissions.title": "Roles & permissions",
  "admin.permissions.description":
    "What each role can reach, and which advertising scopes each Admin holds. An Admin with no scopes is a full Admin.",
  "admin.permissions.rolesTitle": "Built-in roles",
  "admin.permissions.rolesHint":
    "Fixed product roles; the advertising scopes below narrow Admin access only.",
  "admin.permissions.role.admin": "Admin",
  "admin.permissions.role.adminBody":
    "Platform operations, finance and support. Advertising access can be narrowed per Admin.",
  "admin.permissions.role.reseller": "Reseller",
  "admin.permissions.role.resellerBody":
    "Own sites, packages, customers, orders and wallet.",
  "admin.permissions.role.agent": "Agent",
  "admin.permissions.role.agentBody":
    "Leads, invitations, commissions and wallet.",
  "admin.permissions.role.advertiser": "Advertiser",
  "admin.permissions.role.advertiserBody":
    "Own campaigns, delivery, renewals and new bookings.",
  "admin.permissions.staffTitle": "Admin advertising scopes",
  "admin.permissions.staffHint":
    "Tick the scopes an Admin needs. Leave all unticked for full access. You cannot edit your own row.",
  "admin.permissions.fullAccess": "Full access",
  "admin.permissions.restricted": "Restricted",
  "admin.permissions.selfNote":
    "This is your own account; ask another full Admin to change it.",
  "admin.permissions.perm.pricing": "Pricing & discounts",
  "admin.permissions.perm.campaigns": "Campaigns & billing",
  "admin.permissions.perm.review": "Campaign review",
  "admin.permissions.perm.partners": "Partner commissions",
  "admin.permissions.perm.revenue": "Analytics & revenue",
  "admin.permissions.perm.staff": "Staff permissions",
  "admin.permissions.noneHint":
    "No scope ticked means this Admin keeps full access.",
  "admin.permissions.save": "Save scopes",
  "admin.permissions.saving": "Saving…",
  "admin.permissions.saved": "Scopes updated for {name}.",
  "admin.permissions.makeFull": "Make full Admin",
  "admin.campaigns.action.performance": "Performance",
  "admin.campaigns.review.NOT_SUBMITTED": "Draft",
  "admin.campaigns.review.PENDING_REVIEW": "In review",
  "admin.campaigns.review.APPROVED": "Approved",
  "admin.campaigns.review.REJECTED": "Rejected",
  "admin.campaigns.review.queue": "Review queue ({count})",
  "admin.campaigns.review.action": "Review",
  "admin.campaigns.review.rejectAction": "Reject",
  "admin.campaigns.review.rejectedNote": "Reviewer note: {note}",
  "admin.campaigns.review.title": "Review {name}",
  "admin.campaigns.review.description":
    "Check the creative and targeting. Approval unlocks payment; nothing goes live from this dialog.",
  "admin.campaigns.review.note": "Note to the advertiser",
  "admin.campaigns.review.notePlaceholder":
    "Required when rejecting; optional when approving.",
  "admin.campaigns.review.rejectNeedsNote":
    "Give a reason of at least 3 characters before rejecting.",
  "admin.campaigns.review.approved": "{name} approved.",
  "admin.campaigns.review.rejected": "{name} rejected.",
  "admin.campaigns.review.approve": "Approve",
  "admin.campaigns.review.reject": "Reject",
  "admin.campaigns.form.exploreCategory": "Explore category",
  "admin.campaigns.form.exploreCategoryHint":
    "Where this creative appears in Explore; the banner ignores it.",
  "admin.campaigns.form.exploreCategoryNone": "Not featured in Explore",
  "admin.campaigns.exploreCategory.PROMOTIONS": "Promotions & Offers",
  "admin.campaigns.exploreCategory.EVENTS": "Local Events",
  "admin.campaigns.exploreCategory.HOLIDAYS": "Local Holidays",
  "admin.campaigns.exploreCategory.JOBS": "Jobs & Opportunities",

  // ── Plans · version migrations ───────────────────────────────────────────
  "admin.plans.migration.action": "Migrate subscribers",
  "admin.plans.migration.title": "Move subscribers onto {plan}",
  "admin.plans.migration.lead":
    "Publishing only changes what is sold. Moving the people already paying is a separate decision: pick who moves, when, and the change is recorded with the old and new version.",
  "admin.plans.migration.scopeLabel": "Who moves",
  "admin.plans.migration.scope.NEW_ONLY": "New subscribers only",
  "admin.plans.migration.scope.NEW_ONLY.hint":
    "Nobody moves. The version is already the one new subscribers get.",
  "admin.plans.migration.scope.ON_RENEWAL": "On renewal",
  "admin.plans.migration.scope.ON_RENEWAL.hint":
    "Each subscription moves when its paid period ends — never mid-period.",
  "admin.plans.migration.scope.SELECTED": "Selected resellers",
  "admin.plans.migration.scope.SELECTED.hint":
    "Only the resellers you pick below.",
  "admin.plans.migration.scope.ALL": "All subscribers",
  "admin.plans.migration.scope.ALL.hint":
    "Everyone still on an earlier version of this plan code, on the effective date.",
  "admin.plans.migration.selectResellers": "Resellers to move",
  "admin.plans.migration.noResellers": "No resellers to choose from.",
  "admin.plans.migration.effectiveAt": "Effective date",
  "admin.plans.migration.effectiveAtHint": "Nothing moves before this instant.",
  "admin.plans.migration.note": "Note",
  "admin.plans.migration.noteHint": "Optional. Stored with the migration.",
  "admin.plans.migration.previewTitle": "Old → new",
  "admin.plans.migration.previewLoading": "Checking who this would move…",
  "admin.plans.migration.previewEmpty":
    "No subscription matches this scope right now.",
  "admin.plans.migration.previewNewOnly":
    "Nothing moves: new subscribers already get this version.",
  "admin.plans.migration.noPlan": "no plan",
  "admin.plans.migration.schedule": "Schedule migration",
  "admin.plans.migration.scheduling": "Scheduling…",
  "admin.plans.migration.cancel": "Cancel",
  "admin.plans.migration.scheduled":
    "Migration scheduled for {count} subscriber(s)",
  "admin.plans.migration.historyTitle": "Migrations",
  "admin.plans.migration.status.SCHEDULED": "Scheduled",
  "admin.plans.migration.status.PARTIAL": "In progress",
  "admin.plans.migration.status.APPLIED": "Applied",
  "admin.plans.migration.status.CANCELLED": "Stopped",
  "admin.plans.migration.progress": "{applied}/{total} moved",
  "admin.plans.migration.applyNow": "Apply now",
  "admin.plans.migration.stop": "Stop",

  // ── Plans · archive / delete dialogs ─────────────────────────────────────
  "admin.plans.dialog.deleteTitle": "Delete {name}?",
  "admin.plans.deleteBlocked":
    "{count} subscription(s) or invoice(s) already use this plan — archive it instead.",
  "admin.plans.dialog.deleteNote":
    "This permanently removes the version. It is only allowed while no subscription or invoice points at it.",
  "admin.plans.dialog.archiveTitle": "Archive {name}?",
  "admin.plans.dialog.archiveNote":
    "Resellers will no longer be offered this plan. Subscribers keep it until their period ends.",
  "admin.plans.dialog.reactivateTitle": "Put {name} back on sale?",
  "admin.plans.dialog.reactivateNote":
    "Resellers can subscribe again. Whichever version of this code is currently on sale is archived, so a code always has exactly one live price.",
  "admin.plans.dialog.reason": "Reason",
  "admin.plans.dialog.reasonPlaceholder": "e.g. price review for Q4",
  "admin.plans.dialog.reasonHint":
    "At least 3 characters. This is stored in the audit log.",
  "admin.plans.dialog.reasonTooShort":
    "A reason of at least 3 characters is required.",
  "admin.plans.dialog.confirm": "Continue",
  "admin.plans.dialog.cancel": "Cancel",

  // ── Commissions · list ───────────────────────────────────────────────────
  "admin.commissions.eyebrow": "Partners · Commissions",
  "admin.commissions.title": "Commissions",
  "admin.commissions.description":
    "Rates only exist once you write a policy. Every accrual stores the rate it was calculated from, so changing a rate never rewrites what an agent already earned.",
  "admin.commissions.action.newPolicy": "New policy",
  "admin.commissions.hero.live": "{count} live",
  "admin.commissions.tab.accruals": "Earnings",
  "admin.commissions.tab.policies": "Policies",

  "admin.commissions.kpi.accrued": "Total credited",
  "admin.commissions.kpi.accruedHint": "{count} accrual(s) on record",
  "admin.commissions.kpi.onHold": "On hold",
  "admin.commissions.kpi.onHoldHint":
    "Released after each policy's hold window",
  "admin.commissions.kpi.available": "Available to withdraw",
  "admin.commissions.kpi.availableHint": "Released to agents, not yet paid out",
  "admin.commissions.kpi.paid": "Paid out",
  "admin.commissions.kpi.paidHint": "{reversed} reversed in total",

  "admin.commissions.alert.needsReview":
    "{count} accrual(s) need a manual adjustment",
  "admin.commissions.alert.needsReviewHint":
    "These were already paid when they were reversed. An external payout cannot be undone here — settle the difference with an explicit adjustment.",

  "admin.commissions.search.accruals": "Search agent, reseller or invoice",
  "admin.commissions.search.accrualsTitle": "Find an accrual",
  "admin.commissions.search.policies": "Search policy name, agent or rate",
  "admin.commissions.search.policiesTitle": "Find a policy",
  "admin.commissions.filter.all": "All",
  "admin.commissions.state.PENDING_HOLD": "Pending hold",
  "admin.commissions.state.AVAILABLE": "Available",
  "admin.commissions.state.RESERVED_FOR_WITHDRAWAL": "Reserved",
  "admin.commissions.state.PAID": "Paid",
  "admin.commissions.state.REVERSED": "Reversed",
  "admin.commissions.state.NEEDS_REVIEW": "Needs review",

  // ── Commissions · accruals table ─────────────────────────────────────────
  "admin.commissions.accruals.title": "Earnings ledger",
  "admin.commissions.accruals.description":
    "Every row is one verified subscription payment, priced at the rate that was in force that day.",
  "admin.commissions.accruals.tableLabel": "Commission accruals",
  "admin.commissions.accruals.empty": "No commission has accrued yet.",
  "admin.commissions.accruals.emptyHint":
    "Commission accrues when a reseller who was referred by an active agent pays a subscription invoice, and a policy covers that payment.",
  "admin.commissions.accruals.noMatch": "No accrual matches this view.",
  "admin.commissions.accruals.noMatchHint":
    "Clear the search or pick another state.",
  "admin.commissions.accruals.showing": "{shown} of {total}",
  "admin.commissions.accruals.capped":
    "Showing the {count} most recent accruals.",
  "admin.commissions.accruals.rateOf": "{rate} of {base}",
  "admin.commissions.accruals.availableFrom": "Available from",
  "admin.commissions.accruals.created": "Accrued",
  "admin.commissions.accruals.outstanding": "Still owed {amount}",
  "admin.commissions.accruals.reserved":
    "Reserved for a withdrawal in progress",
  "admin.commissions.accruals.action.reverse": "Reverse",
  "admin.commissions.accruals.action.reverseTitle": "Reverse this commission",
  "admin.commissions.col.agent": "Agent",
  "admin.commissions.col.reseller": "Reseller",
  "admin.commissions.col.trigger": "Trigger",
  "admin.commissions.col.base": "Invoice",
  "admin.commissions.col.amount": "Commission",
  "admin.commissions.col.state": "State",
  "admin.commissions.col.availableFrom": "Available from",
  "admin.commissions.col.actions": "Actions",
  "admin.commissions.trigger.FIRST_SUBSCRIPTION_PAYMENT": "First payment",
  "admin.commissions.trigger.SUBSCRIPTION_RENEWAL": "Renewal",

  // ── Commissions · policy cards ───────────────────────────────────────────
  "admin.commissions.policies.title": "Commission policies",
  "admin.commissions.policies.description":
    "Rates are effective-dated: one policy per agent and trigger is live at a time, and older ones stay on record.",
  "admin.commissions.policies.empty":
    "No policies yet — agents currently earn nothing.",
  "admin.commissions.policies.emptyHint":
    "Create a policy to decide what a referral is worth.",
  "admin.commissions.policies.noMatch": "No policy matches this view.",
  "admin.commissions.policies.noMatchHint":
    "Clear the search or pick another status.",
  "admin.commissions.policies.count": "Policies: {count}",
  "admin.commissions.policies.status.OPEN": "LIVE",
  "admin.commissions.policies.status.SCHEDULED": "SCHEDULED",
  "admin.commissions.policies.status.ENDED": "ENDED",
  "admin.commissions.policies.scope.allAgents": "All agents",
  "admin.commissions.policies.scope.agent": "Agent {code}",
  "admin.commissions.policies.rate": "Rate",
  "admin.commissions.policies.cap": "Capped at {amount} per invoice",
  "admin.commissions.policies.noCap": "No cap per invoice",
  "admin.commissions.policies.hold": "Hold period",
  "admin.commissions.policies.holdDays": "{days} day(s)",
  "admin.commissions.policies.holdDaysZero": "Released immediately",
  "admin.commissions.policies.referralWindow": "Referral window",
  "admin.commissions.policies.referralWindowNone": "Any time",
  "admin.commissions.policies.referralWindowDays":
    "{days} day(s) after referral",
  "admin.commissions.policies.plans": "Plans covered",
  "admin.commissions.policies.plansAll": "All plans",
  "admin.commissions.policies.effectiveFrom": "From {date}",
  "admin.commissions.policies.effectiveTo": "Until {date}",
  "admin.commissions.policies.effectiveOpen": "No end date",
  "admin.commissions.policies.accruals": "Accruals",
  "admin.commissions.policies.credit": "Credited",
  "admin.commissions.policies.paidOut": "Paid out",
  "admin.commissions.policies.badge.demo": "DEMO",
  "admin.commissions.policies.action.replace": "Replace",
  "admin.commissions.policies.action.end": "End",
  "admin.commissions.policies.action.delete": "Delete",
  "admin.commissions.policies.deleteBlocked":
    "This policy already produced {count} accrual(s) — end it instead.",
  "admin.commissions.policies.endBlocked":
    "A policy that has not started yet cannot be ended — delete it instead.",
  "admin.commissions.policies.endsNow":
    "Ending it stops it from today. Past accruals keep the rate they were paid at.",

  // ── Commissions · policy form ────────────────────────────────────────────
  "admin.commissions.form.titleCreate": "New commission policy",
  "admin.commissions.form.titleReplace": "Replace {name}",
  "admin.commissions.form.descriptionCreate":
    "Four short steps. The policy applies from the moment you set, to every eligible Snippe-paid subscription after it.",
  "admin.commissions.form.descriptionReplace":
    "Four short steps. Starting from now, the old policy stops applying — accruals it already produced keep their rate.",
  "admin.commissions.form.step.identity": "Identity",
  "admin.commissions.form.step.rate": "Rate",
  "admin.commissions.form.step.eligibility": "Eligibility",
  "admin.commissions.form.step.launch": "Launch",
  "admin.commissions.form.step.of": "Step {current} of {total}",
  "admin.commissions.form.step.next": "Continue",
  "admin.commissions.form.step.back": "Back",
  "admin.commissions.form.step.identityLead":
    "Name the policy and who it covers.",
  "admin.commissions.form.step.rateLead":
    "Set how much agents earn on each paid invoice.",
  "admin.commissions.form.step.eligibilityLead":
    "Limit which plans and referral windows qualify.",
  "admin.commissions.form.step.launchLead":
    "Hold window, start time, then publish.",
  "admin.commissions.form.section.identity": "Who and when",
  "admin.commissions.form.section.rate": "What it pays",
  "admin.commissions.form.section.eligibility": "What qualifies",
  "admin.commissions.form.section.timing": "Timing & classification",
  "admin.commissions.form.name": "Policy name",
  "admin.commissions.form.namePlaceholder": "e.g. Standard 10%",
  "admin.commissions.form.agent": "Agent",
  "admin.commissions.form.agentAll": "All agents",
  "admin.commissions.form.agentHint":
    "A specific agent's policy always wins over the all-agents one.",
  "admin.commissions.form.trigger": "Pays on",
  "admin.commissions.form.triggerFirst": "First subscription payment",
  "admin.commissions.form.triggerRenewal": "Every subscription renewal",
  "admin.commissions.form.mode": "How it is calculated",
  "admin.commissions.form.mode.PERCENTAGE": "Percentage of the invoice",
  "admin.commissions.form.mode.FIXED": "Fixed amount",
  "admin.commissions.form.percent": "Percentage",
  "admin.commissions.form.percentHint":
    "Whole number or up to two decimals, e.g. 7.5.",
  "admin.commissions.form.fixedTzs": "Fixed amount (TZS)",
  "admin.commissions.form.fixedTzsHint": "Paid on every qualifying invoice.",
  "admin.commissions.form.cap": "Cap per invoice (TZS)",
  "admin.commissions.form.capHint":
    "Optional ceiling. The commission is never more than the invoice itself.",
  "admin.commissions.form.holdDays": "Hold days",
  "admin.commissions.form.holdDaysHint":
    "Days before the money becomes withdrawable. Use 0 to release immediately.",
  "admin.commissions.form.referralDays": "Referral window (days)",
  "admin.commissions.form.referralDaysHint":
    "Only pay for payments made within this many days of the referral.",
  "admin.commissions.form.planCodes": "Plans covered",
  "admin.commissions.form.planCodesHint":
    "Comma-separated plan codes. Leave blank for all plans.",
  "admin.commissions.form.effectiveFrom": "Starts from",
  "admin.commissions.form.effectiveFromHint": "Leave blank to start now.",
  "admin.commissions.form.isDemo": "Demo policy (not a real rate)",
  "admin.commissions.form.isDemoHint":
    "Demo policies are excluded from production reporting.",
  "admin.commissions.form.previewTitle": "Preview",
  "admin.commissions.form.preview":
    "Agent earns {amount} on a sample {base} invoice.",
  "admin.commissions.form.previewCap": "Capped at {amount} per invoice.",
  "admin.commissions.form.previewCloses":
    "Saving closes the policy that is live now for this scope.",
  "admin.commissions.form.submitCreate": "Create policy",
  "admin.commissions.form.submitReplace": "Replace policy",
  "admin.commissions.form.cancel": "Cancel",
  "admin.commissions.form.done": "Done",
  "admin.commissions.form.successCreate": "Policy created and live.",
  "admin.commissions.form.successReplace": "Policy replaced.",

  // ── Commissions · dialogs ────────────────────────────────────────────────
  "admin.commissions.dialog.endTitle": "End {name}?",
  "admin.commissions.dialog.endNote":
    "It stops applying from today. Accruals it already produced keep the rate they were paid at, and you can still see it in the policy list.",
  "admin.commissions.dialog.deleteTitle": "Delete {name}?",
  "admin.commissions.dialog.deleteNote":
    "This permanently removes a policy that never produced an accrual.",
  "admin.commissions.dialog.reverseTitle": "Reverse this commission?",
  "admin.commissions.dialog.reverseNote":
    "The unpaid part is reversed and the agent's balance drops. Money already paid out is left alone and flagged for a manual adjustment.",
  "admin.commissions.dialog.reason": "Reason",
  "admin.commissions.dialog.reasonPlaceholder": "e.g. refunded subscription",
  "admin.commissions.dialog.reasonHint":
    "At least 3 characters. This is stored in the audit log.",
  "admin.commissions.dialog.reasonTooShort":
    "A reason of at least 3 characters is required.",
  "admin.commissions.dialog.confirm": "Continue",
  "admin.commissions.dialog.cancel": "Cancel",
  "admin.commissions.dialog.endSuccess": "Policy ended — {name}",
  "admin.commissions.dialog.deleteSuccess": "Policy deleted — {name}",
  "admin.commissions.dialog.reverseSuccess": "Commission reversed — {name}",

  // ── Controllers · header ─────────────────────────────────────────────────
  "admin.controllers.eyebrow": "Network · Controllers",
  "admin.controllers.title": "Omada Controllers",
  "admin.controllers.description":
    "Every site is provisioned through a Controller. A capability only counts once it is recorded as supported and verified with lab evidence — an unverified live capability is never enforced.",
  "admin.controllers.action.register": "Register a Controller",
  "admin.controllers.hero.count": "{count} registered",
  "admin.controllers.hero.live": "{count} live",
  "admin.controllers.hero.simulated": "{count} simulated",
  "admin.controllers.hero.default": "Default: {name}",
  "admin.controllers.hero.noDefault": "No default set",
  "admin.controllers.hero.attention": "{count} need attention",

  // ── Controllers · KPI row ────────────────────────────────────────────────
  "admin.controllers.kpi.registered": "Controllers",
  "admin.controllers.kpi.registeredHint": "{live} live · {simulated} simulated",
  "admin.controllers.kpi.reachable": "Reachable now",
  "admin.controllers.kpi.reachableHint": "Last inspected {when}",
  "admin.controllers.kpi.reachableNever": "Never inspected",
  "admin.controllers.kpi.sites": "Sites mapped",
  "admin.controllers.kpi.sitesHint": "{devices} devices adopted",
  "admin.controllers.kpi.sitesFailing": "{count} mapping(s) need attention",
  "admin.controllers.kpi.coverage": "Verified capabilities",
  "admin.controllers.kpi.coverageHint":
    "{verified} of {total} recorded operations",
  "admin.controllers.kpi.coverageNone": "No evidence recorded yet",

  // ── Controllers · toolbar & empty states ─────────────────────────────────
  "admin.controllers.search": "Search name, URL or omadacId",
  "admin.controllers.toolbar.showing": "Showing {shown} of {total}",
  "admin.controllers.toolbar.clearSearch": "Clear search",
  "admin.controllers.filter.all": "All",
  "admin.controllers.filter.live": "Live",
  "admin.controllers.filter.simulated": "Simulated",
  "admin.controllers.filter.retired": "Retired",
  "admin.controllers.filter.attention": "Needs attention",
  "admin.controllers.empty.title": "No Controller registered",
  "admin.controllers.empty.body":
    "Register the Omada Controller that will provision sites, then record what it can actually do before trusting it in production.",
  "admin.controllers.empty.filtered": "No Controller matches these filters.",

  // ── Controllers · card ───────────────────────────────────────────────────
  "admin.controllers.card.default": "DEFAULT",
  "admin.controllers.card.live": "LIVE",
  "admin.controllers.card.simulated": "SIMULATED",
  "admin.controllers.card.retired": "RETIRED",
  "admin.controllers.card.health.reachable": "Reachable",
  "admin.controllers.card.health.unreachable": "Unreachable",
  "admin.controllers.card.health.unknown": "Never inspected",
  "admin.controllers.card.health.checked": "checked {when}",
  "admin.controllers.card.credentials.stored": "Credentials stored",
  "admin.controllers.card.credentials.none": "No credentials",
  "admin.controllers.card.retiredNote":
    "Retired — new sites are no longer provisioned here.",
  "admin.controllers.card.failing": "{count} mapping(s) need attention",
  "admin.controllers.card.baseUrl": "Base URL",
  "admin.controllers.card.version": "Version",
  "admin.controllers.card.omadacId": "omadacId",
  "admin.controllers.card.portalTime": "Portal time",
  "admin.controllers.card.portalAbsolute": "Absolute expiry",
  "admin.controllers.card.portalDuration": "Duration from now",
  "admin.controllers.card.sites": "Sites",
  "admin.controllers.card.devices": "Devices",
  "admin.controllers.card.coverage": "Capability coverage",
  "admin.controllers.card.coverageValue": "{verified}/{total} verified",
  "admin.controllers.card.registeredLabel": "Registered",
  "admin.controllers.card.notSet": "—",

  // ── Controllers · actions ────────────────────────────────────────────────
  "admin.controllers.action.inspect": "Inspect now",
  "admin.controllers.action.evidence": "Record evidence",
  "admin.controllers.action.edit": "Edit",
  "admin.controllers.action.setDefault": "Set as default",
  "admin.controllers.action.deactivate": "Deactivate",
  "admin.controllers.action.reactivate": "Reactivate",
  "admin.controllers.action.delete": "Delete",
  "admin.controllers.action.showEvidence": "Capability evidence",
  "admin.controllers.action.hideEvidence": "Hide evidence",

  // ── Controllers · capability matrix tab ──────────────────────────────────
  "admin.controllers.tab.controllers": "Controllers",
  "admin.controllers.tab.matrix": "Capability matrix",
  "admin.controllers.matrix.title": "Every recorded capability",
  "admin.controllers.matrix.description":
    "Unverified operations are not enforced in production, so this doubles as the to-do list before a Controller goes live.",
  "admin.controllers.matrix.controller": "Controller",
  "admin.controllers.matrix.operation": "Operation",
  "admin.controllers.matrix.supported": "Supported",
  "admin.controllers.matrix.verified": "Lab verified",
  "admin.controllers.matrix.notes": "Notes",
  "admin.controllers.matrix.updated": "Updated",
  "admin.controllers.matrix.empty": "No capability evidence recorded yet.",
  "admin.controllers.matrix.yes": "YES",
  "admin.controllers.matrix.no": "NO",
  "admin.controllers.matrix.verifiedTag": "VERIFIED",
  "admin.controllers.matrix.unverifiedTag": "UNVERIFIED",

  // ── Controllers · register / edit form ───────────────────────────────────
  "admin.controllers.form.titleCreate": "Register a Controller",
  "admin.controllers.form.titleEdit": "Update {name}",
  "admin.controllers.form.description":
    "LIVE mode needs the Controller URL, omadacId, version and Open API credentials. Secrets are encrypted at rest and are never shown again.",
  "admin.controllers.form.mode": "Mode",
  "admin.controllers.form.modeLive": "LIVE",
  "admin.controllers.form.modeLiveHint": "A real Omada Controller",
  "admin.controllers.form.modeSimulated": "FAKE",
  "admin.controllers.form.modeSimulatedHint": "Simulator — lab only",
  "admin.controllers.form.simulatedWarning":
    "Simulated controllers are refused in production. Use them for lab work and demos only.",
  "admin.controllers.form.name": "Name",
  "admin.controllers.form.namePlaceholder": "Mwanza DC Controller",
  "admin.controllers.form.nameHint":
    "How operators will recognise this Controller.",
  "admin.controllers.form.baseUrl": "Base URL",
  "admin.controllers.form.baseUrlHint":
    "Must start with https:// outside production.",
  "admin.controllers.form.omadacId": "omadacId",
  "admin.controllers.form.omadacIdHint":
    "Found on the Controller's Open API page.",
  "admin.controllers.form.version": "Controller version",
  "admin.controllers.form.versionHint": "From Settings → Controller → About.",
  "admin.controllers.form.portalTime": "Portal time field meaning",
  "admin.controllers.form.portalTimeHint":
    "How the Controller reports hotspot voucher expiry.",
  "admin.controllers.form.portalTimeAbsolute": "Absolute expiry timestamp",
  "admin.controllers.form.portalTimeDuration": "Duration from now",
  "admin.controllers.form.credentials": "Open API credentials",
  "admin.controllers.form.credentialsHint":
    "Encrypted at rest. Leave a field blank to keep what is already stored.",
  "admin.controllers.form.clientId": "Open API client ID",
  "admin.controllers.form.clientSecret": "Open API client secret",
  "admin.controllers.form.clientSecretHint":
    "Leave blank to keep the stored secret.",
  "admin.controllers.form.operatorUsername": "Hotspot operator username",
  "admin.controllers.form.operatorPassword": "Hotspot operator password",
  "admin.controllers.form.operatorPasswordHint":
    "Leave blank to keep the stored password.",
  "admin.controllers.form.contract": "Open API contract (JSON)",
  "admin.controllers.form.contractHint":
    "Optional. Paste the contract exported from your Controller documentation.",
  "admin.controllers.form.makeDefault": "Default controller for new sites",
  "admin.controllers.form.makeDefaultHint":
    "Only one Controller can be the default; promoting this one demotes the rest.",
  "admin.controllers.form.submitCreate": "Save controller",
  "admin.controllers.form.submitEdit": "Save changes",
  "admin.controllers.form.cancel": "Cancel",
  "admin.controllers.form.error.name":
    "Give the Controller a name of at least 2 characters.",
  "admin.controllers.form.error.baseUrl":
    "LIVE controllers need a Base URL starting with http:// or https://.",
  "admin.controllers.form.error.omadacId":
    "LIVE controllers need the omadacId from the Controller's Open API page.",
  "admin.controllers.form.error.version":
    "LIVE controllers need the Controller version.",
  "admin.controllers.form.error.contract":
    "The Open API contract must be valid JSON.",
  "admin.controllers.form.successCreate": "Controller registered — {name}",
  "admin.controllers.form.successEdit": "Controller updated — {name}",

  // ── Controllers · capability evidence dialog ─────────────────────────────
  "admin.controllers.evidence.title": "Record capability evidence",
  "admin.controllers.evidence.description":
    "An operation only counts once it is supported and verified with lab evidence. Failing that, the adapter default applies and the capability is not enforced.",
  "admin.controllers.evidence.operation": "Operation",
  "admin.controllers.evidence.operationPlaceholder": "e.g. authorizeClient",
  "admin.controllers.evidence.supported": "Supported by this Controller",
  "admin.controllers.evidence.supportedHint":
    "Recorded even when unverified, so nobody assumes it works.",
  "admin.controllers.evidence.verified": "Verified in lab",
  "admin.controllers.evidence.verifiedHint": "Requires an evidence note below.",
  "admin.controllers.evidence.reason": "Reason / scope",
  "admin.controllers.evidence.reasonPlaceholder":
    "e.g. only for hotspot vouchers",
  "admin.controllers.evidence.notes": "Evidence",
  "admin.controllers.evidence.notesPlaceholder":
    "Test id, firmware build and the date it was run",
  "admin.controllers.evidence.notesHint": "Required when marking verified.",
  "admin.controllers.evidence.existing": "Already recorded",
  "admin.controllers.evidence.submit": "Save evidence",
  "admin.controllers.evidence.error.operation":
    "Name the operation with at least 2 characters.",
  "admin.controllers.evidence.error.notes":
    "Verified capabilities need a lab evidence note.",
  "admin.controllers.evidence.success": "Evidence recorded for {operation}",

  // ── Controllers · inspection dialog ──────────────────────────────────────
  "admin.controllers.inspect.title": "Inspection · {name}",
  "admin.controllers.inspect.description":
    "A reachable Controller is not proof that a feature works — capabilities are read back live.",
  "admin.controllers.inspect.reachable": "Reachable",
  "admin.controllers.inspect.unreachable": "Unreachable",
  "admin.controllers.inspect.simulated":
    "Simulated adapter — nothing here touched real hardware.",
  "admin.controllers.inspect.detail": "Detail from the Controller",
  "admin.controllers.inspect.capabilities": "Reported capabilities",
  "admin.controllers.inspect.raw": "Raw response",
  "admin.controllers.inspect.empty": "The Controller reported no capabilities.",
  "admin.controllers.inspect.close": "Close",

  // ── Controllers · audited dialogs ────────────────────────────────────────
  "admin.controllers.dialog.defaultTitle": "Make {name} the default?",
  "admin.controllers.dialog.defaultNote":
    "New sites are provisioned through the default Controller, so promoting this one demotes the current default.",
  "admin.controllers.dialog.defaultReason": "Why this should be the default",
  "admin.controllers.dialog.defaultConfirm": "Make default",
  "admin.controllers.dialog.deactivateTitle": "Deactivate {name}?",
  "admin.controllers.dialog.deactivateNote":
    "New sites stop being provisioned here. Devices already adopted keep working through their existing mapping.",
  "admin.controllers.dialog.deactivateReason":
    "Why this Controller is being retired",
  "admin.controllers.dialog.deactivateDefaultWarning":
    "This is the current default. {name} takes over as the default Controller the moment this one is retired.",
  "admin.controllers.dialog.deactivateDefaultWarningLast":
    "This is the current default and the only active Controller, so it cannot be retired yet. Register or reactivate another Controller first.",
  "admin.controllers.dialog.deactivateConfirm": "Deactivate",
  "admin.controllers.dialog.reactivateTitle": "Reactivate {name}?",
  "admin.controllers.dialog.reactivateNote":
    "It becomes eligible to provision sites again. It does not become the default unless you promote it.",
  "admin.controllers.dialog.reactivateReason":
    "Why this Controller is coming back",
  "admin.controllers.dialog.reactivateConfirm": "Reactivate",
  "admin.controllers.dialog.deleteTitle": "Delete {name}?",
  "admin.controllers.dialog.deleteNote":
    "Only a Controller with no site mapping and no adopted device can be deleted. This cannot be undone.",
  "admin.controllers.dialog.deleteReason":
    "Why this Controller is being deleted",
  "admin.controllers.dialog.deleteConfirm": "Delete Controller",
  "admin.controllers.dialog.reasonPlaceholder":
    "e.g. hardware replaced at the site",
  "admin.controllers.dialog.reasonHint":
    "At least 3 characters. Stored in the audit log.",
  "admin.controllers.dialog.reasonTooShort":
    "A reason of at least 3 characters is required.",
  "admin.controllers.dialog.cancel": "Cancel",
  "admin.controllers.dialog.defaultSuccess":
    "{name} is now the default Controller.",
  "admin.controllers.dialog.deactivateSuccess":
    "Controller deactivated — {name}",
  "admin.controllers.dialog.reactivateSuccess":
    "Controller reactivated — {name}",
  "admin.controllers.dialog.deleteSuccess": "Controller deleted — {name}",

  // ── Network · header ─────────────────────────────────────────────────────
  "admin.network.eyebrow": "Network · Sites & devices",
  "admin.network.title": "Sites, devices & operations",
  "admin.network.description":
    "A reseller adopts a device by entering its MAC, username and password. The controller adopts it immediately, and the reseller sees it as Active or Offline. Older claims still waiting for review can be decided here.",
  "admin.network.hero.sites": "{count} sites",
  "admin.network.hero.claims": "{count} awaiting review",
  "admin.network.hero.devices": "{count} devices",
  "admin.network.hero.attention": "{count} need attention",
  "admin.network.hero.clear": "Nothing needs attention",
  "admin.network.action.refresh": "Refresh counts",

  // ── Network · KPI row ────────────────────────────────────────────────────
  "admin.network.kpi.sites": "Sites",
  "admin.network.kpi.sitesHint":
    "{ready} ready · {provisioning} still provisioning",
  "admin.network.kpi.sitesHintEmpty": "No sites registered yet",
  "admin.network.kpi.claims": "Claims awaiting review",
  "admin.network.kpi.claimsHint": "{adopted} adopted · {rejected} rejected",
  "admin.network.kpi.claimsHintEmpty": "No device claims have been submitted",
  "admin.network.kpi.mappings": "Sites on a Controller",
  "admin.network.kpi.mappingsHint": "{provisioned} of {total} provisioned",
  "admin.network.kpi.mappingsHintEmpty":
    "No site is mapped to a Controller yet",
  "admin.network.kpi.mappingsFailing": "{count} need an operator decision",
  "admin.network.kpi.mappingsUnmapped": "{count} sites have no Controller yet",
  "admin.network.kpi.devices": "Devices carried",
  "admin.network.kpi.devicesHint": "{adopted} adopted on a Controller",
  "admin.network.kpi.devicesUnassigned": "{count} have no Controller",
  "admin.network.kpi.devicesHintEmpty": "No devices registered yet",
  "admin.network.kpi.operations": "Network operations",
  "admin.network.kpi.operationsHint":
    "{succeeded} succeeded · {running} running",
  "admin.network.kpi.operationsStuck": "{count} stuck after exhausting retries",
  "admin.network.kpi.operationsHintEmpty":
    "Nothing has been sent to a Controller yet",

  // ── Network · distribution cards ─────────────────────────────────────────
  "admin.network.distribution.title": "Where everything stands",
  "admin.network.distribution.description":
    "Every state currently held by the network, counted.",
  "admin.network.distribution.sites": "Site states",
  "admin.network.distribution.sitesHint":
    "Reseller sites and how far provisioning got",
  "admin.network.distribution.mappings": "Controller mappings",
  "admin.network.distribution.mappingsHint":
    "How each site was accepted by its Controller",
  "admin.network.distribution.claims": "Device claims",
  "admin.network.distribution.claimsHint":
    "Ownership review and what adoption reported",
  "admin.network.distribution.operations": "Network operations",
  "admin.network.distribution.operationsHint":
    "Work queued for, or answered by, a Controller",
  "admin.network.distribution.empty": "Nothing recorded yet",
  "admin.network.distribution.total": "{count} total",

  // ── Network · states ─────────────────────────────────────────────────────
  "admin.network.state.REQUESTED": "Requested",
  "admin.network.state.PROVISIONING": "Provisioning",
  "admin.network.state.AWAITING_DEVICE": "Awaiting device",
  "admin.network.state.READY": "Ready",
  "admin.network.state.FAILED": "Failed",
  "admin.network.state.NEEDS_REVIEW": "Needs review",
  "admin.network.state.PENDING": "Pending",
  "admin.network.state.PROVISIONED": "Provisioned",
  "admin.network.state.MANUAL_REQUIRED": "Manual steps required",
  "admin.network.state.SUBMITTED": "Submitted",
  "admin.network.state.APPROVED": "Approved",
  "admin.network.state.REJECTED": "Rejected",
  "admin.network.state.ADOPTION_PENDING": "Adoption pending",
  "admin.network.state.ADOPTED": "Adopted",
  "admin.network.state.UNMAPPED": "No Controller yet",
  "admin.network.state.RUNNING": "Running",
  "admin.network.state.SUCCEEDED": "Succeeded",
  "admin.network.state.UNKNOWN": "Unknown",
  "admin.network.state.UNSUPPORTED": "Unsupported",

  // ── Network · device claims table ────────────────────────────────────────
  "admin.network.claims.title": "Device claims awaiting review",
  "admin.network.claims.description":
    "Approval is the ownership proof — typing a MAC is not. Adoption is then attempted on the Controller.",
  "admin.network.claims.empty": "No device claims waiting.",
  "admin.network.claims.approve": "Approve",
  "admin.network.claims.reject": "Reject",
  "admin.network.claims.approvePrompt":
    "Approval note (e.g. label photo checked)",
  "admin.network.claims.rejectPrompt": "Reason for rejecting",
  "admin.network.claims.col.reseller": "Reseller / site",
  "admin.network.claims.col.device": "Device",
  "admin.network.claims.col.submitted": "Submitted",
  "admin.network.claims.col.decision": "Decision",
  "admin.network.claims.serial": "SN {serial}",
  "admin.network.claims.approvedFlash":
    "Claim approved — {mac}. Adoption is attempted on the Controller and reported separately.",
  "admin.network.claims.rejectedFlash": "Claim rejected — {mac}",

  // ── Network · tabs ───────────────────────────────────────────────────────
  "admin.network.tab.sites": "Sites",
  "admin.network.tab.claims": "Claims",
  "admin.network.tab.ops": "Operations",

  // ── Network · sites table ────────────────────────────────────────────────
  "admin.network.sites.title": "Sites",
  "admin.network.sites.description":
    "Every reseller site and the Controller that carries it.",
  "admin.network.sites.empty": "No sites yet.",
  "admin.network.sites.searchTitle": "Find a site",
  "admin.network.sites.search": "Search site, reseller or slug",
  "admin.network.sites.showing": "{shown} of {total}",
  "admin.network.sites.noMatch": "No sites match these filters.",
  "admin.network.sites.noMatchHint":
    "Clear the search or pick another state / mapping filter.",
  "admin.network.sites.filter.all": "All",
  "admin.network.sites.filter.mappingAll": "Any mapping",
  "admin.network.sites.filter.mapped": "On a Controller",
  "admin.network.sites.filter.unmapped": "No Controller",
  "admin.network.sites.col.site": "Site",
  "admin.network.sites.col.state": "State",
  "admin.network.sites.col.mapping": "Controller mapping",
  "admin.network.sites.col.devices": "Devices",
  "admin.network.sites.col.created": "Created",
  "admin.network.sites.noMapping": "none",
  "admin.network.sites.reprovision": "Retry provisioning",
  "admin.network.sites.reprovisionHint":
    "Re-queues the Controller site; safe to run repeatedly.",

  // ── Network · operations table ───────────────────────────────────────────
  "admin.network.ops.title": "Network operations",
  "admin.network.ops.description":
    "Work sent to a Controller, with its retry trail kept intact.",
  "admin.network.ops.empty": "No network operations recorded.",
  "admin.network.ops.filterTitle": "Filter operations",
  "admin.network.ops.col.operation": "Operation",
  "admin.network.ops.col.state": "Observed state",
  "admin.network.ops.col.attempts": "Attempts",
  "admin.network.ops.col.error": "Last error",
  "admin.network.ops.col.retry": "Next retry",
  "admin.network.ops.col.updated": "Updated",
  "admin.network.ops.filter": "Filter operations by state",
  "admin.network.ops.filterAll": "All states",

  // ── Network · shared ─────────────────────────────────────────────────────
  "admin.network.none": "—",

  // ── Payments · header ────────────────────────────────────────────────────
  "admin.payments.eyebrow": "Finance · Payments",
  "admin.payments.title": "Payments & settlement",
  "admin.payments.description":
    "Only a signed provider webhook or an authenticated provider lookup can mark money as received. Reconcile asks the provider for the truth; it never marks a payment paid on its own.",
  "admin.payments.hero.attempts": "{count} attempts",
  "admin.payments.hero.collected": "{amount} collected",
  "admin.payments.hero.review": "{count} need review",
  "admin.payments.hero.clear": "Nothing needs review",
  "admin.payments.action.refresh": "Refresh counts",

  // ── Payments · trends & mix ──────────────────────────────────────────────
  "admin.payments.trend.title": "Collection trend",
  "admin.payments.trend.description":
    "Completed Snippe collections over the last {days} days",
  "admin.payments.trend.guest": "Guest WiFi",
  "admin.payments.trend.subscription": "Subscriptions",
  "admin.payments.mix.title": "Snippe attempt status",
  "admin.payments.mix.description":
    "Where every payment attempt sits in the provider lifecycle",
  "admin.payments.mix.center": "Attempts",
  "admin.payments.tab.attempts": "Transactions",
  "admin.payments.tab.webhooks": "Webhooks",
  "admin.payments.attempts.filterTitle": "Find a transaction",
  "admin.payments.webhooks.filterTitle": "Filter webhooks",

  // ── Payments · KPI row ───────────────────────────────────────────────────
  "admin.payments.kpi.collected": "Collected (gross)",
  "admin.payments.kpi.collectedHint": "{count} completed attempts",
  "admin.payments.kpi.collectedEmpty": "No payment has completed yet",
  "admin.payments.kpi.successful": "Successful payments",
  "admin.payments.kpi.successfulHint":
    "{rate}% of {total} attempts reached money received",
  "admin.payments.kpi.successfulHintEmpty": "No payment attempt recorded yet",
  "admin.payments.kpi.settlement": "Awaiting settlement",
  "admin.payments.kpi.settlementHint":
    "{amount} of completed sales still waiting for a provider fee",
  "admin.payments.kpi.settlementClear":
    "Every completed sale has a recorded provider fee",
  "admin.payments.kpi.review": "Waiting on an operator",
  "admin.payments.kpi.reviewHint":
    "{review} attempts need a decision · {webhooks} webhooks failed or quarantined · {unsettled} awaiting settlement",
  "admin.payments.kpi.reviewClear": "Nothing is waiting on an operator",
  "admin.payments.kpi.fees": "Provider fees",
  "admin.payments.kpi.feesHint": "Net after fees {net}",
  "admin.payments.kpi.feesEmpty": "No provider fee recorded yet",

  // ── Payments · distribution cards ────────────────────────────────────────
  "admin.payments.distribution.title": "Where the money stands",
  "admin.payments.distribution.description":
    "Every state currently held by a payment or a webhook, counted.",
  "admin.payments.distribution.attempts": "Payment states",
  "admin.payments.distribution.attemptsHint":
    "How far each attempt got with the provider",
  "admin.payments.distribution.orders": "Order payment states",
  "admin.payments.distribution.ordersHint":
    "What the order itself believes about payment",
  "admin.payments.distribution.providers": "Provider mix",
  "admin.payments.distribution.providersHint":
    "Attempts per provider, with money received",
  "admin.payments.distribution.webhooks": "Webhook inbox",
  "admin.payments.distribution.webhooksHint":
    "Every signed event the provider delivered",
  "admin.payments.distribution.empty": "Nothing recorded yet",
  "admin.payments.distribution.total": "{count} total",

  // ── Payments · states ────────────────────────────────────────────────────
  "admin.payments.state.CREATED": "Created",
  "admin.payments.state.DISPATCHING": "Dispatching",
  "admin.payments.state.PENDING": "Pending",
  "admin.payments.state.UNKNOWN": "Unknown",
  "admin.payments.state.COMPLETED": "Completed",
  "admin.payments.state.FAILED": "Failed",
  "admin.payments.state.VOIDED": "Voided",
  "admin.payments.state.EXPIRED": "Expired",
  "admin.payments.state.NEEDS_REVIEW": "Needs review",
  "admin.payments.state.UNPAID": "Unpaid",
  "admin.payments.state.PAID": "Paid",
  "admin.payments.state.OVERPAID": "Overpaid",
  "admin.payments.state.CANCELLED": "Cancelled",
  "admin.payments.state.REFUND_PENDING": "Refund pending",
  "admin.payments.state.REFUNDED": "Refunded",
  "admin.payments.state.RECEIVED": "Received",
  "admin.payments.state.PROCESSED": "Processed",
  "admin.payments.state.QUARANTINED": "Quarantined",
  "admin.payments.state.IGNORED": "Ignored",

  // ── Payments · fulfilment ────────────────────────────────────────────────
  "admin.payments.fulfillment.NOT_STARTED": "Not started",
  "admin.payments.fulfillment.PENDING": "Pending",
  "admin.payments.fulfillment.FULFILLED": "Fulfilled",
  "admin.payments.fulfillment.FAILED": "Failed",
  "admin.payments.fulfillment.NEEDS_REVIEW": "Needs review",

  // ── Payments · attempts table ────────────────────────────────────────────
  "admin.payments.attempts.title": "Payment attempts",
  "admin.payments.attempts.description":
    "One row per attempt to collect money, with the order it belongs to.",
  "admin.payments.attempts.empty": "No payment attempts match.",
  "admin.payments.attempts.search": "Search reference, reseller, site or payer",
  "admin.payments.attempts.filterState": "Filter by state",
  "admin.payments.attempts.filterProvider": "Filter by provider",
  "admin.payments.attempts.allStates": "All states",
  "admin.payments.attempts.allProviders": "All providers",
  "admin.payments.attempts.count": "{shown} of {total} attempts",
  "admin.payments.attempts.col.purpose": "Purpose",
  "admin.payments.attempts.col.amount": "Expected / received",
  "admin.payments.attempts.col.state": "Attempt",
  "admin.payments.attempts.col.order": "Order",
  "admin.payments.attempts.col.reference": "Reference",
  "admin.payments.attempts.col.created": "Created",
  "admin.payments.attempts.col.actions": "Actions",
  "admin.payments.attempts.purpose.guest": "Guest WiFi",
  "admin.payments.attempts.purpose.subscription": "Subscription",
  "admin.payments.attempts.expected": "Expected {amount}",
  "admin.payments.attempts.received": "Received {amount}",
  "admin.payments.attempts.fee": "Fee {amount}",
  "admin.payments.attempts.feeUnknown": "Fee not known yet",
  "admin.payments.attempts.checked": "Checked {when}",
  "admin.payments.attempts.neverChecked": "Never checked",
  "admin.payments.attempts.reseller": "Reseller",
  "admin.payments.attempts.site": "Site",
  "admin.payments.attempts.payer": "Payer",
  "admin.payments.attempts.action.reconcile": "Reconcile",
  "admin.payments.attempts.action.settle": "Settle fee",
  "admin.payments.attempts.action.detail": "Detail",
  "admin.payments.attempts.action.showMore": "Show more",
  "admin.payments.attempts.reconcileSuccess": "Provider answered — {result}",
  "admin.payments.attempts.reconcileFailed": "Provider lookup failed: {error}",

  // ── Payments · reconcile outcomes ────────────────────────────────────────
  "admin.payments.reconcile.result.applied":
    "The payment was confirmed and applied.",
  "admin.payments.reconcile.result.duplicate":
    "The provider confirmed a payment that was already recorded.",
  "admin.payments.reconcile.result.overpaid":
    "A second payment was confirmed and recorded as an overpayment.",
  "admin.payments.reconcile.result.ignored":
    "The provider answered, but this attempt had already finished.",
  "admin.payments.reconcile.result.pending":
    "The provider still reports this payment as pending.",
  "admin.payments.reconcile.result.unmatched":
    "The provider has no payment for this reference.",
  "admin.payments.reconcile.result.mismatch":
    "The amount or currency does not match the order.",
  "admin.payments.reconcile.result.lookup_failed":
    "The provider lookup failed; check the attempt's last error.",

  // ── Payments · reconcile dialog ──────────────────────────────────────────
  "admin.payments.reconcile.title": "Reconcile with the provider",
  "admin.payments.reconcile.note":
    "This asks the provider for the real status of the payment. It never marks a payment paid on its own — only a completed answer does.",
  "admin.payments.reconcile.confirm": "Ask provider",

  // ── Payments · settle dialog ─────────────────────────────────────────────
  "admin.payments.settle.title": "Record the provider fee",
  "admin.payments.settle.note":
    "The sale completed before the provider fee was known, so the reseller's money is held pending settlement. Recording the real fee releases the whole held share — the fee is booked as a platform cost, it is never taken out of the reseller's money.",
  "admin.payments.settle.feeLabel": "Provider fee (TZS)",
  "admin.payments.settle.feeHint":
    "Read it from the provider statement. It cannot exceed the held balance.",
  "admin.payments.settle.pendingLabel": "Held pending settlement",
  "admin.payments.settle.reasonLabel": "Reason (audited)",
  "admin.payments.settle.reasonPlaceholder":
    "e.g. M-Pesa statement 2026-10-02, line 14",
  "admin.payments.settle.tooShort":
    "A reason of at least 3 characters is required.",
  "admin.payments.settle.feeRequired":
    "Enter the provider fee from the statement.",
  "admin.payments.settle.confirm": "Record fee",
  "admin.payments.settle.success": "Provider fee recorded — {amount}",

  // ── Payments · detail dialog ─────────────────────────────────────────────
  "admin.payments.detail.title": "Payment attempt",
  "admin.payments.detail.section.identity": "What this attempt is",
  "admin.payments.detail.section.money": "Money",
  "admin.payments.detail.section.timeline": "Timeline",
  "admin.payments.detail.order": "Order",
  "admin.payments.detail.purpose": "Purpose",
  "admin.payments.detail.reseller": "Reseller",
  "admin.payments.detail.site": "Site",
  "admin.payments.detail.payer": "Payer",
  "admin.payments.detail.provider": "Provider",
  "admin.payments.detail.reference": "Provider reference",
  "admin.payments.detail.idempotency": "Idempotency key",
  "admin.payments.detail.expected": "Expected",
  "admin.payments.detail.received": "Received",
  "admin.payments.detail.fee": "Provider fee",
  "admin.payments.detail.state": "Attempt state",
  "admin.payments.detail.orderState": "Order payment state",
  "admin.payments.detail.fulfillment": "Fulfilment",
  "admin.payments.detail.created": "Created",
  "admin.payments.detail.completed": "Completed",
  "admin.payments.detail.lastChecked": "Last checked",
  "admin.payments.detail.expires": "Expires",
  "admin.payments.detail.paidAt": "Order paid",
  "admin.payments.detail.error": "Last provider error",
  "admin.payments.detail.close": "Close",

  // ── Payments · webhook inbox ─────────────────────────────────────────────
  "admin.payments.webhooks.title": "Webhook inbox",
  "admin.payments.webhooks.description":
    "Every signed event the provider delivered, and what we did with it.",
  "admin.payments.webhooks.empty": "No webhooks match.",
  "admin.payments.webhooks.filterState": "Filter webhooks by state",
  "admin.payments.webhooks.allStates": "All states",
  "admin.payments.webhooks.count": "{shown} of {total} events",
  "admin.payments.webhooks.col.event": "Event",
  "admin.payments.webhooks.col.provider": "Provider",
  "admin.payments.webhooks.col.state": "State",
  "admin.payments.webhooks.col.attempts": "Attempts",
  "admin.payments.webhooks.col.received": "Received",
  "admin.payments.webhooks.col.processed": "Processed",
  "admin.payments.webhooks.notProcessed": "Not processed",
  "admin.payments.webhooks.account": "Account {id}",

  // ── Payments · shared ────────────────────────────────────────────────────
  "admin.payments.none": "—",
  "admin.payments.dialog.cancel": "Cancel",

  // ── Withdrawals ─────────────────────────────────────────────────────────
  "admin.withdrawals.eyebrow": "Money · Payouts",
  "admin.withdrawals.title": "Withdrawals & payouts",
  "admin.withdrawals.description":
    "Beneficiary funds are reserved in the ledger the moment a payout is requested. Approval dispatches a provider payout; rejection or failure releases the reserve. Every decision is audited and needs a reason.",
  "admin.withdrawals.action.refresh": "Refresh counts",
  "admin.withdrawals.trend.title": "Payout trend",
  "admin.withdrawals.trend.description":
    "Completed payouts over the last {days} days",
  "admin.withdrawals.trend.reseller": "Resellers",
  "admin.withdrawals.trend.agent": "Agents",
  "admin.withdrawals.mix.title": "Request status",
  "admin.withdrawals.mix.description":
    "Where every payout request sits in the lifecycle",
  "admin.withdrawals.mix.center": "Requests",
  "admin.withdrawals.requests.filterTitle": "Find a payout",
  "admin.withdrawals.hero.reserveHeld": "Held in reserve",
  "admin.withdrawals.hero.attention": "{count} need a human",
  "admin.withdrawals.hero.requests": "{count} requests",
  "admin.withdrawals.loading": "Loading…",
  "admin.withdrawals.filter.state": "State",
  "admin.withdrawals.filter.allStates": "All states",
  "admin.withdrawals.filter.beneficiary": "Beneficiary",
  "admin.withdrawals.filter.allBeneficiaries": "All beneficiaries",
  "admin.withdrawals.filter.search": "Search beneficiary, phone or reference",
  "admin.withdrawals.filter.clear": "Clear filters",
  "admin.withdrawals.filter.none": "No filters match this view.",
  "admin.withdrawals.kpi.awaiting.title": "Awaiting decision",
  "admin.withdrawals.kpi.awaiting.hint":
    "{count} request(s) hold {amount} of reserve",
  "admin.withdrawals.kpi.awaiting.empty": "Nothing is waiting on you",
  "admin.withdrawals.kpi.awaiting.oldest": "Oldest has waited {hours}h",
  "admin.withdrawals.kpi.inFlight.title": "In flight",
  "admin.withdrawals.kpi.inFlight.hint":
    "Approved or dispatched, not settled yet",
  "admin.withdrawals.kpi.inFlight.empty": "No payout is in flight",
  "admin.withdrawals.kpi.inFlight.stale": "{count} stuck past the retry window",
  "admin.withdrawals.kpi.paid.title": "Paid out",
  "admin.withdrawals.kpi.paid.hint":
    "{count} settled · average {amount} per payout",
  "admin.withdrawals.kpi.paid.empty": "No payout has settled yet",
  "admin.withdrawals.kpi.paid.fees": "Provider fees {amount}",
  "admin.withdrawals.kpi.reserve.title": "Reserve held",
  "admin.withdrawals.kpi.reserve.hint":
    "Committed to {count} unsettled payout(s)",
  "admin.withdrawals.kpi.reserve.empty": "Nothing is reserved",
  "admin.withdrawals.kpi.reserve.released": "{amount} released back",
  "admin.withdrawals.kpi.attention.title": "Needs admin",
  "admin.withdrawals.kpi.attention.hint":
    "{review} need review · {unknown} outcome unknown · {stale} stuck",
  "admin.withdrawals.kpi.attention.clear": "Everything is accounted for",
  "admin.withdrawals.kpi.failed": "{count} failed",
  "admin.withdrawals.board.title": "Where the money stands",
  "admin.withdrawals.board.hint":
    "Four views of the same reserve: request states, provider attempts, who is being paid, and what the reserve became.",
  "admin.withdrawals.states.title": "Request states",
  "admin.withdrawals.states.hint":
    "Where every payout request ended up. Click a row to filter the table.",
  "admin.withdrawals.states.total": "{count} total",
  "admin.withdrawals.states.empty": "No payout request recorded yet.",
  "admin.withdrawals.attempts.title": "Payout attempts",
  "admin.withdrawals.attempts.hint":
    "What the provider actually received, including the ones we are unsure about.",
  "admin.withdrawals.attempts.empty": "No attempt has been sent to a provider.",
  "admin.withdrawals.attempts.open": "{count} open",
  "admin.withdrawals.attempts.stale": "{count} cannot be retried safely",
  "admin.withdrawals.beneficiaries.title": "Beneficiary mix",
  "admin.withdrawals.beneficiaries.hint":
    "Whose money is leaving, and how much of it.",
  "admin.withdrawals.beneficiaries.total": "{count} beneficiaries",
  "admin.withdrawals.beneficiaries.empty":
    "No beneficiary has requested a payout.",
  "admin.withdrawals.money.title": "Where the reserve went",
  "admin.withdrawals.money.hint":
    "Reserved money either settled with the provider or came back to the beneficiary.",
  "admin.withdrawals.money.held": "Still held",
  "admin.withdrawals.money.heldHint": "{count} request(s) not settled",
  "admin.withdrawals.money.paidOut": "Paid to beneficiaries",
  "admin.withdrawals.money.paidOutHint": "{count} settled payout(s)",
  "admin.withdrawals.money.released": "Released back",
  "admin.withdrawals.money.releasedHint": "{count} failed or rejected",
  "admin.withdrawals.money.providerFees": "Provider fees paid",
  "admin.withdrawals.money.platformFees": "Platform fee earned",
  "admin.withdrawals.money.platformFeesUnset":
    "No platform withdrawal fee is configured, so this is zero.",
  "admin.withdrawals.money.absorbed":
    "The provider charged {amount} more than quoted on settled payouts; the platform absorbed it.",
  "admin.withdrawals.money.absorbedShort": "{amount} absorbed",
  "admin.withdrawals.money.principal": "Beneficiary principal",
  "admin.withdrawals.state.REQUESTED": "Awaiting decision",
  "admin.withdrawals.state.APPROVED": "Approved",
  "admin.withdrawals.state.PROCESSING": "Processing",
  "admin.withdrawals.state.UNKNOWN": "Outcome unknown",
  "admin.withdrawals.state.COMPLETED": "Paid out",
  "admin.withdrawals.state.FAILED": "Failed",
  "admin.withdrawals.state.REVERSED": "Reversed by provider",
  "admin.withdrawals.state.REJECTED": "Rejected",
  "admin.withdrawals.state.NEEDS_REVIEW": "Needs review",
  "admin.withdrawals.attempt.CREATED": "Created",
  "admin.withdrawals.attempt.DISPATCHING": "Dispatching",
  "admin.withdrawals.attempt.PENDING": "With provider",
  "admin.withdrawals.attempt.UNKNOWN": "Unknown",
  "admin.withdrawals.attempt.COMPLETED": "Settled",
  "admin.withdrawals.attempt.FAILED": "Failed",
  "admin.withdrawals.attempt.REVERSED": "Reversed",
  "admin.withdrawals.beneficiary.RESELLER": "Reseller",
  "admin.withdrawals.beneficiary.AGENT": "Agent",
  "admin.withdrawals.reserve.held": "Held",
  "admin.withdrawals.reserve.released": "Released",
  "admin.withdrawals.reserve.paid": "Paid",
  "admin.withdrawals.allocation.reserved": "Reserved",
  "admin.withdrawals.allocation.released": "Released",
  "admin.withdrawals.allocation.paid": "Paid",
  "admin.withdrawals.fees.provider": "Provider",
  "admin.withdrawals.fees.platform": "Platform",
  "admin.withdrawals.accountMasked": "Account {phone}",
  "admin.withdrawals.noContact": "No phone on file",
  "admin.withdrawals.requests.title": "Payout requests",
  "admin.withdrawals.requests.description":
    "Newest first. Approve or reject a request, or ask the provider for the truth about a stuck payout.",
  "admin.withdrawals.requests.empty": "No payout request has been made yet.",
  "admin.withdrawals.requests.noMatch": "No request matches these filters.",
  "admin.withdrawals.requests.count": "{shown} of {total} requests",
  "admin.withdrawals.requests.showMore": "Show {count} more",
  "admin.withdrawals.requests.truncated":
    "Only the newest {total} requests are loaded.",
  "admin.withdrawals.col.beneficiary": "Beneficiary",
  "admin.withdrawals.col.payout": "Payout",
  "admin.withdrawals.col.fees": "Fees",
  "admin.withdrawals.col.totalDebit": "Total debit",
  "admin.withdrawals.col.reserve": "Reserve",
  "admin.withdrawals.col.state": "State",
  "admin.withdrawals.col.requested": "Requested",
  "admin.withdrawals.col.actions": "Actions",
  "admin.withdrawals.age.hours": "{count}h ago",
  "admin.withdrawals.age.days": "{count}d ago",
  "admin.withdrawals.age.now": "just now",
  "admin.withdrawals.oldest": "Waiting on a decision for {hours}h",
  "admin.withdrawals.action.approve": "Approve",
  "admin.withdrawals.action.reject": "Reject",
  "admin.withdrawals.action.reconcile": "Reconcile",
  "admin.withdrawals.action.detail": "Detail",
  "admin.withdrawals.decision.approveTitle": "Approve this payout?",
  "admin.withdrawals.decision.approveNote":
    "The reserve is already in the ledger. Approving dispatches the payout to the provider and cannot be undone from here.",
  "admin.withdrawals.decision.rejectTitle": "Reject this payout?",
  "admin.withdrawals.decision.rejectNote":
    "The full reserve — principal, provider fee and platform fee — returns to the beneficiary's balance straight away.",
  "admin.withdrawals.decision.rejectWarning":
    "The beneficiary sees this note. Say what to fix, not just that it failed.",
  "admin.withdrawals.decision.approveReasonLabel": "Approval note (audited)",
  "admin.withdrawals.decision.rejectReasonLabel":
    "Reason for rejection (shown to the beneficiary)",
  "admin.withdrawals.decision.reasonPlaceholder":
    "e.g. destination verified by phone call on 02 Oct",
  "admin.withdrawals.decision.tooShort":
    "Give a reason of at least 3 characters.",
  "admin.withdrawals.decision.summary.beneficiary": "Beneficiary",
  "admin.withdrawals.decision.summary.destination": "Destination",
  "admin.withdrawals.decision.summary.amount": "Beneficiary receives",
  "admin.withdrawals.decision.summary.totalDebit":
    "Total leaving their balance",
  "admin.withdrawals.decision.summary.waiting": "Waiting",
  "admin.withdrawals.reconcile.title": "Ask the provider",
  "admin.withdrawals.reconcile.note":
    "Looks the payout up at the provider and applies whatever they report. Nothing is changed when the provider cannot answer.",
  "admin.withdrawals.reconcile.attempt": "Latest attempt",
  "admin.withdrawals.reconcile.reference": "Provider reference",
  "admin.withdrawals.reconcile.noReference":
    "No reference yet — this attempt never reached the provider",
  "admin.withdrawals.reconcile.none":
    "No attempt has been sent for this request.",
  "admin.withdrawals.reconcile.run": "Reconcile now",
  "admin.withdrawals.reconcile.running": "Asking the provider…",
  "admin.withdrawals.reconcile.close": "Close",
  "admin.withdrawals.reconcile.result": "Provider said",
  "admin.withdrawals.reconcile.result.no_attempt":
    "Nothing was ever sent for this request.",
  "admin.withdrawals.reconcile.result.pending":
    "Still processing at the provider. The reserve stays held.",
  "admin.withdrawals.reconcile.result.completed":
    "Confirmed settled. The reserve is now released as paid.",
  "admin.withdrawals.reconcile.result.failed":
    "The provider reports a failure. The reserve is back with the beneficiary.",
  "admin.withdrawals.reconcile.result.reversed":
    "The provider reversed the payout. Only the principal was returned.",
  "admin.withdrawals.reconcile.result.needs_review":
    "The provider could not tell us, and it is too late to retry safely. Escalated for review.",
  "admin.withdrawals.reconcile.result.duplicate":
    "Already applied — the provider reported this outcome before.",
  "admin.withdrawals.reconcile.result.unmatched":
    "The provider returned a reference we do not recognise.",
  "admin.withdrawals.reconcile.result.ignored":
    "The provider reported a status we do not act on.",
  "admin.withdrawals.reconcile.result.lookup_failed":
    "The provider did not answer. Nothing changed.",
  "admin.withdrawals.reconcile.result.error":
    "The lookup failed. Nothing changed.",
  "admin.withdrawals.detail.title": "Payout request",
  "admin.withdrawals.detail.section.identity": "Who is withdrawing",
  "admin.withdrawals.detail.section.money": "Money",
  "admin.withdrawals.detail.section.timeline": "Timeline",
  "admin.withdrawals.detail.section.attempts": "Provider attempts",
  "admin.withdrawals.detail.section.allocations": "Commission allocated",
  "admin.withdrawals.detail.beneficiary": "Beneficiary",
  "admin.withdrawals.detail.kind": "Type",
  "admin.withdrawals.detail.handle": "Reference code",
  "admin.withdrawals.detail.contact": "Contact",
  "admin.withdrawals.detail.accountStatus": "Account status",
  "admin.withdrawals.detail.destination": "Payout destination",
  "admin.withdrawals.detail.destinationVerified": "Verified",
  "admin.withdrawals.detail.destinationUnverified": "Not verified",
  "admin.withdrawals.detail.destinationArchived": "Archived — no longer usable",
  "admin.withdrawals.detail.request": "Request",
  "admin.withdrawals.detail.idempotency": "Idempotency key",
  "admin.withdrawals.detail.amount": "Beneficiary amount",
  "admin.withdrawals.detail.providerFee": "Provider fee (quoted)",
  "admin.withdrawals.detail.platformFee": "Platform fee",
  "admin.withdrawals.detail.totalDebit": "Total debit",
  "admin.withdrawals.detail.provider": "Provider",
  "admin.withdrawals.detail.quotedAt": "Quoted",
  "admin.withdrawals.detail.state": "State",
  "admin.withdrawals.detail.created": "Requested",
  "admin.withdrawals.detail.updated": "Last updated",
  "admin.withdrawals.detail.reviewedAt": "Decided",
  "admin.withdrawals.detail.reviewReason": "Decision note",
  "admin.withdrawals.detail.failureReason": "Failure reason",
  "admin.withdrawals.detail.attemptState": "Attempt state",
  "admin.withdrawals.detail.attemptRef": "Reference",
  "admin.withdrawals.detail.attemptFee": "Actual fee",
  "admin.withdrawals.detail.attemptError": "Provider error",
  "admin.withdrawals.detail.attemptChecked": "Last checked",
  "admin.withdrawals.detail.attemptCreated": "Sent",
  "admin.withdrawals.detail.noAttempts":
    "Nothing has been sent to the provider yet.",
  "admin.withdrawals.detail.noAllocations":
    "No Agent commission accrual is attached to this request.",
  "admin.withdrawals.detail.allocationTotal":
    "{count} allocation(s) · {amount}",
  "admin.withdrawals.detail.close": "Close",
  "admin.withdrawals.none": "—",
  "admin.withdrawals.dialog.cancel": "Cancel",
  "admin.withdrawals.unknownBeneficiary": "Unknown beneficiary",

  // ── Ledger ────────────────────────────────────────────────────────────────
  "admin.ledger.eyebrow": "Money · Double-entry ledger",
  "admin.ledger.title": "Ledger",
  "admin.ledger.description":
    "Every shilling that moved, as it was posted. Entries are append-only: nothing is edited, a mistake is corrected by posting its reverse.",
  "admin.ledger.action.refresh": "Refresh",
  "admin.ledger.trend.title": "Posting trend",
  "admin.ledger.trend.description": "Journal volume over the last {days} days",
  "admin.ledger.trend.inflow": "Money in",
  "admin.ledger.trend.other": "Moves & corrections",
  "admin.ledger.mix.title": "Journal events",
  "admin.ledger.mix.description": "What kinds of postings the book holds",
  "admin.ledger.mix.center": "Journals",
  "admin.ledger.tab.journals": "Journals",
  "admin.ledger.tab.accounts": "Accounts",
  "admin.ledger.journals.filterTitle": "Find a journal",
  "admin.ledger.accounts.filterTitle": "Find an account",
  "admin.ledger.hero.journals": "{count} journals",
  "admin.ledger.hero.accounts": "{count} accounts",
  "admin.ledger.hero.legs": "{count} postings",
  "admin.ledger.hero.balanced": "Debits equal credits",
  "admin.ledger.hero.unbalanced": "Out of balance by {amount}",
  "admin.ledger.kpi.debits.title": "Debits posted",
  "admin.ledger.kpi.debits.hint": "{count} debit-normal account(s) contribute",
  "admin.ledger.kpi.debits.empty":
    "Nothing has been posted to a debit account.",
  "admin.ledger.kpi.credits.title": "Credits posted",
  "admin.ledger.kpi.credits.hint":
    "{count} credit-normal account(s) contribute",
  "admin.ledger.kpi.credits.empty":
    "Nothing has been posted to a credit account.",
  "admin.ledger.kpi.journals.title": "Journals",
  "admin.ledger.kpi.journals.hint": "{events} event type(s) · oldest {date}",
  "admin.ledger.kpi.journals.empty": "Nothing has been posted yet.",
  "admin.ledger.kpi.journals.today": "{count} in the last 24h",
  "admin.ledger.kpi.accounts.title": "Accounts",
  "admin.ledger.kpi.accounts.hint": "{count} of {total} hold a balance",
  "admin.ledger.kpi.accounts.empty": "No account holds a balance yet.",
  "admin.ledger.kpi.accounts.sides":
    "{debit} debit-normal · {credit} credit-normal",
  "admin.ledger.kpi.integrity.title": "Trial balance",
  "admin.ledger.kpi.integrity.balanced": "In balance",
  "admin.ledger.kpi.integrity.unbalanced": "Out of balance",
  "admin.ledger.kpi.integrity.hint.balanced":
    "Every posting has a matching leg. The book is sound.",
  "admin.ledger.kpi.integrity.hint.unbalanced":
    "Debits and credits differ by {amount}. Freeze payouts and investigate.",
  "admin.ledger.kpi.integrity.reversals": "{count} reversal entry(ies)",
  "admin.ledger.kpi.integrity.noReversals": "No corrections have been posted",
  "admin.ledger.notice.unbalanced":
    "Debits and credits differ by {amount}. Do not approve payouts until this is explained.",

  "admin.ledger.board.title": "How the book is shaped",
  "admin.ledger.board.hint":
    "Four cuts of the same ledger. Pick any row to filter the tables below.",
  "admin.ledger.events.title": "Posted by event",
  "admin.ledger.events.hint":
    "Money in and out, grouped by the business event that caused it.",
  "admin.ledger.events.total": "{count} journals",
  "admin.ledger.events.empty": "No journal has been posted yet.",
  "admin.ledger.obligations.title": "Owed to each party",
  "admin.ledger.obligations.hint":
    "Obligation accounts only — what the platform still holds for someone else.",
  "admin.ledger.obligations.total": "{amount} owed",
  "admin.ledger.obligations.empty": "Nothing is owed to anyone right now.",
  "admin.ledger.families.title": "Where the money sits",
  "admin.ledger.families.hint": "Accounts grouped by what they are for.",
  "admin.ledger.families.total": "{count} accounts",
  "admin.ledger.families.empty": "No accounts have been opened yet.",
  "admin.ledger.sides.title": "The two sides of the book",
  "admin.ledger.sides.hint":
    "Assets and costs against liabilities and revenue. Both sides must match.",
  "admin.ledger.sides.total": "{count} postings",
  "admin.ledger.sides.empty": "Nothing has been posted yet.",
  "admin.ledger.sides.debit": "Debit side (assets, costs)",
  "admin.ledger.sides.credit": "Credit side (liabilities, revenue)",
  "admin.ledger.sides.difference": "Difference",

  "admin.ledger.family.CLEARING": "Provider & clearing",
  "admin.ledger.family.OBLIGATION": "Owed to beneficiaries",
  "admin.ledger.family.REVENUE": "Platform revenue",
  "admin.ledger.family.COST": "Platform costs",
  "admin.ledger.owner.PLATFORM": "Platform",
  "admin.ledger.owner.RESELLER": "Resellers",
  "admin.ledger.owner.AGENT": "Agents",
  "admin.ledger.side.DEBIT": "Debit-normal",
  "admin.ledger.side.CREDIT": "Credit-normal",

  "admin.ledger.account.PROVIDER_CLEARING": "Provider clearing",
  "admin.ledger.account.PAYOUT_CLEARING": "Payout clearing",
  "admin.ledger.account.PROVIDER_FEE_EXPENSE": "Provider fees",
  "admin.ledger.account.COMMISSION_EXPENSE": "Commission expense",
  "admin.ledger.account.OVERPAYMENT_LIABILITY": "Overpayments owed",
  "admin.ledger.account.RESELLER_PAYABLE": "Reseller payable",
  "admin.ledger.account.RESELLER_PENDING_SETTLEMENT":
    "Reseller pending settlement",
  "admin.ledger.account.AGENT_PENDING_PAYABLE": "Agent pending",
  "admin.ledger.account.AGENT_AVAILABLE_PAYABLE": "Agent available",
  "admin.ledger.account.WITHDRAWAL_RESERVE": "Withdrawal reserve",
  "admin.ledger.account.PLATFORM_SALE_FEE_REVENUE": "Sale fee revenue",
  "admin.ledger.account.PLATFORM_WITHDRAWAL_FEE_REVENUE":
    "Withdrawal fee revenue",
  "admin.ledger.account.PLATFORM_SUBSCRIPTION_REVENUE": "Subscription revenue",

  "admin.ledger.event.wifi_sale_receipt": "Wi-Fi sale received",
  "admin.ledger.event.wifi_sale_settlement": "Wi-Fi sale settled",
  "admin.ledger.event.subscription_receipt": "Subscription received",
  "admin.ledger.event.overpayment": "Overpayment held",
  "admin.ledger.event.withdrawal_reserve": "Withdrawal reserved",
  "admin.ledger.event.withdrawal_release": "Withdrawal released",
  "admin.ledger.event.payout_completed": "Payout settled",
  "admin.ledger.event.payout_failed": "Payout failed",
  "admin.ledger.event.payout_reversed": "Payout reversed",
  "admin.ledger.event.commission_accrual": "Commission accrued",
  "admin.ledger.event.commission_release": "Commission released",
  "admin.ledger.event.commission_reversal": "Commission reversed",

  "admin.ledger.journals.title": "Journal",
  "admin.ledger.journals.description":
    "Append-only, newest first. Open an entry to see both legs of every posting.",
  "admin.ledger.journals.filter.search": "Search description or source key",
  "admin.ledger.journals.filter.event": "Event",
  "admin.ledger.journals.filter.allEvents": "All events",
  "admin.ledger.journals.filter.clear": "Clear filters",
  "admin.ledger.journals.count": "{shown} of {total} journals",
  "admin.ledger.journals.empty": "No journal has been posted.",
  "admin.ledger.journals.noMatch": "No journal matches these filters.",
  "admin.ledger.journals.showMore": "Show {count} more",
  "admin.ledger.journals.truncated":
    "Only the newest {total} journals are loaded.",
  "admin.ledger.journals.col.entry": "Entry",
  "admin.ledger.journals.col.event": "Event",
  "admin.ledger.journals.col.legs": "Legs",
  "admin.ledger.journals.col.amount": "Amount",
  "admin.ledger.journals.col.posted": "Posted",
  "admin.ledger.journals.col.actions": "Actions",
  "admin.ledger.journals.legs": "{count} legs",
  "admin.ledger.journals.balanced": "Balanced",
  "admin.ledger.journals.reversal": "Reversal",
  "admin.ledger.journals.action.detail": "Detail",

  "admin.ledger.accounts.title": "Chart of accounts",
  "admin.ledger.accounts.description":
    "Every account with its postings and its balance. Money first.",
  "admin.ledger.accounts.filter.search": "Search owner, handle or account",
  "admin.ledger.accounts.filter.owner": "Owner",
  "admin.ledger.accounts.filter.allOwners": "All owners",
  "admin.ledger.accounts.filter.family": "Purpose",
  "admin.ledger.accounts.filter.allFamilies": "All purposes",
  "admin.ledger.accounts.filter.side": "Side",
  "admin.ledger.accounts.filter.allSides": "Both sides",
  "admin.ledger.accounts.count": "{shown} of {total} accounts",
  "admin.ledger.accounts.empty": "No account has been opened.",
  "admin.ledger.accounts.noMatch": "No account matches these filters.",
  "admin.ledger.accounts.col.account": "Account",
  "admin.ledger.accounts.col.side": "Side",
  "admin.ledger.accounts.col.debits": "Debits",
  "admin.ledger.accounts.col.credits": "Credits",
  "admin.ledger.accounts.col.balance": "Balance",
  "admin.ledger.accounts.col.postings": "Postings",
  "admin.ledger.accounts.col.lastMovement": "Last movement",
  "admin.ledger.accounts.zero": "No balance",
  "admin.ledger.accounts.unresolved": "Owner not found",

  "admin.ledger.detail.title": "Journal entry",
  "admin.ledger.detail.section.identity": "Identity",
  "admin.ledger.detail.section.postings": "Postings",
  "admin.ledger.detail.section.trail": "Corrections",
  "admin.ledger.detail.sourceKey": "Source key",
  "admin.ledger.detail.event": "Event",
  "admin.ledger.detail.rawEvent": "As stored",
  "admin.ledger.detail.actor": "Posted by",
  "admin.ledger.detail.system": "System (no user)",
  "admin.ledger.detail.created": "Posted at",
  "admin.ledger.detail.legs": "Legs {count}",
  "admin.ledger.detail.status": "Status",
  "admin.ledger.detail.status.posted": "Posted",
  "admin.ledger.detail.status.reversal": "Reversal entry",
  "admin.ledger.detail.reverses": "Reverses",
  "admin.ledger.detail.reversedBy": "Reversed by",
  "admin.ledger.detail.noTrail":
    "No correction has been posted against this entry.",
  "admin.ledger.detail.balanced": "Debits equal credits",
  "admin.ledger.detail.unbalanced": "This entry does not balance",
  "admin.ledger.detail.col.account": "Account",
  "admin.ledger.detail.col.debit": "Debit",
  "admin.ledger.detail.col.credit": "Credit",
  "admin.ledger.detail.col.balanceAfter": "Balance after",
  "admin.ledger.detail.total": "Total",
  "admin.ledger.detail.loading": "Loading the entry…",
  "admin.ledger.detail.failed": "Could not load this entry.",
  "admin.ledger.detail.close": "Close",
  "admin.ledger.none": "—",

  // ── Settings ──────────────────────────────────────────────────────────────
  "admin.settings.eyebrow": "Money · Platform configuration",
  "admin.settings.title": "Settings",
  "admin.settings.description":
    "The two numbers the platform charges. Both are snapshotted onto each sale and each payout, so a change here never rewrites a record that already exists.",
  "admin.settings.action.refresh": "Refresh",
  "admin.settings.hero.saleFee": "Sale fee {percent}",
  "admin.settings.hero.saleFee.unset": "Sale fee not set",
  "admin.settings.hero.withdrawalFee": "Withdrawal fee {amount}",
  "admin.settings.hero.withdrawalFee.unset": "Withdrawal fee not set",
  "admin.settings.hero.configured": "Both fees configured",
  "admin.settings.hero.unconfigured": "{count} fee(s) not configured",
  "admin.settings.notice.unconfigured.sale":
    "The sale fee is not set. Until an Admin sets it, new guest sales are refused — this is deliberate, so customer money is never split by an accidental default.",
  "admin.settings.notice.unconfigured.withdrawal":
    "The withdrawal fee is not set. Until an Admin sets it, payout requests are refused.",
  "admin.settings.notice.unconfigured.both":
    "Neither fee is set. New guest sales and payout requests are both refused until an Admin decides on them.",
  "admin.settings.notice.snapshot":
    "Fees are snapshotted per record. Changing them affects new sales and payouts only; anything already created keeps the fee it was quoted at.",

  "admin.settings.kpi.saleFee.title": "Sale fee",
  "admin.settings.kpi.saleFee.hint": "Charged on each new guest sale",
  "admin.settings.kpi.saleFee.unset": "Not set",
  "admin.settings.kpi.saleFee.bps": "{bps} basis points",
  "admin.settings.kpi.withdrawalFee.title": "Withdrawal fee",
  "admin.settings.kpi.withdrawalFee.hint":
    "Fixed charge on each payout request",
  "admin.settings.kpi.withdrawalFee.unset": "Not set",
  "admin.settings.kpi.withdrawalFee.perPayout": "On top of the amount paid out",
  "admin.settings.kpi.revenue.title": "Fee revenue (30d)",
  "admin.settings.kpi.revenue.hint": "Sale fees {sale} · payout fees {payout}",
  "admin.settings.kpi.revenue.empty": "No fee revenue has been posted yet.",
  "admin.settings.kpi.revenue.allTime": "{amount} all time",
  "admin.settings.kpi.sales.title": "Guest sales (30d)",
  "admin.settings.kpi.sales.hint": "{count} sale(s) totalling {amount}",
  "admin.settings.kpi.sales.empty":
    "No guest sale has settled in the last 30 days.",
  "admin.settings.kpi.sales.average": "Average ticket {amount}",
  "admin.settings.kpi.lastChange.title": "Last change",
  "admin.settings.kpi.lastChange.never": "Neither fee has ever been changed",
  "admin.settings.kpi.lastChange.by": "{setting} by {actor}",
  "admin.settings.kpi.lastChange.version": "Revision {version}",

  "admin.settings.board.title": "What these numbers are doing",
  "admin.settings.board.hint":
    "A fee means nothing without the volume it applies to. These four cuts show both.",
  "admin.settings.revenue.title": "Fee revenue",
  "admin.settings.revenue.hint":
    "What each fee earned, as the ledger recorded it.",
  "admin.settings.revenue.total": "{amount} in 30 days",
  "admin.settings.revenue.empty": "No fee revenue has been recorded yet.",
  "admin.settings.revenue.sale": "Sale fees",
  "admin.settings.revenue.withdrawal": "Payout fees",
  "admin.settings.volume.title": "Amount the fees apply to",
  "admin.settings.volume.hint":
    "The base each fee is charged against, last 30 days.",
  "admin.settings.volume.total": "{count} in 30 days",
  "admin.settings.volume.empty": "Nothing has moved in the last 30 days.",
  "admin.settings.volume.sales": "Guest sales",
  "admin.settings.volume.withdrawals": "Payout requests",
  "admin.settings.impact.title": "What the fee takes",
  "admin.settings.impact.hint":
    "The current sale fee applied to three real ticket sizes.",
  "admin.settings.impact.total": "at {percent}",
  "admin.settings.impact.empty": "Set a sale fee to see its impact.",
  "admin.settings.impact.small": "Small sale (TZS 1,000)",
  "admin.settings.impact.typical": "Typical sale ({amount})",
  "admin.settings.impact.large": "Large sale (TZS 10,000)",
  "admin.settings.impact.keep": "{amount} to reseller",
  "admin.settings.impact.unset": "Sale fee not set",
  "admin.settings.history.title": "Fee changes",
  "admin.settings.history.hint": "How often each fee has been changed.",
  "admin.settings.history.total": "{count} change(s)",
  "admin.settings.history.empty": "Neither fee has been changed yet.",
  "admin.settings.history.sale": "Sale fee changes",
  "admin.settings.history.withdrawal": "Withdrawal fee changes",
  "admin.settings.history.none": "never",

  "admin.settings.editor.sale.title": "Guest sale platform fee",
  "admin.settings.editor.sale.description":
    "Taken from the gross amount of each guest sale before the reseller's share is credited. Snapshotted into the order when it is created.",
  "admin.settings.editor.withdrawal.title": "Withdrawal platform fee",
  "admin.settings.editor.withdrawal.description":
    "A fixed TZS charge added to every payout request, reserved from the beneficiary alongside the principal.",
  "admin.settings.editor.current": "Currently",
  "admin.settings.editor.notSet": "Not set",
  "admin.settings.editor.sale.label": "Percent of each guest sale",
  "admin.settings.editor.sale.unit": "%",
  "admin.settings.editor.sale.hint":
    "Between 0% and 50%, in hundredths of a percent.",
  "admin.settings.editor.withdrawal.label": "Fixed TZS per payout",
  "admin.settings.editor.withdrawal.unit": "TZS",
  "admin.settings.editor.withdrawal.hint": "Between TZS 0 and TZS 1,000,000.",
  "admin.settings.editor.preview.sale":
    "At the 30-day average ticket of {amount}, one sale earns {fee}.",
  "admin.settings.editor.preview.sale.noVolume":
    "No sales in the last 30 days, so there is no average ticket to price against.",
  "admin.settings.editor.preview.withdrawal":
    "One payout of {amount} would debit {total} from the beneficiary.",
  "admin.settings.editor.preview.withdrawal.noBase":
    "No payout in the last 30 days, so there is no typical amount to price against.",
  "admin.settings.editor.unchanged": "No change yet",
  "admin.settings.editor.modified": "Unsaved change",
  "admin.settings.editor.reset": "Discard",
  "admin.settings.editor.save": "Save",
  "admin.settings.editor.saved": "Saved. New records use {value}.",
  "admin.settings.editor.invalid": "Enter a number between {min} and {max}.",
  "admin.settings.editor.lastChange": "Last changed {date}",
  "admin.settings.editor.lastChange.none":
    "Never changed — this is the initial value.",
  "admin.settings.editor.lastChange.by": "by {actor}",
  "admin.settings.editor.reason.title.sale": "Change the guest sale fee?",
  "admin.settings.editor.reason.title.withdrawal": "Change the withdrawal fee?",
  "admin.settings.editor.reason.note":
    "The reason is stored on the audit trail next to the old and new value, so anyone can see why the number moved.",
  "admin.settings.editor.reason.summary.current": "Now",
  "admin.settings.editor.reason.summary.next": "After saving",
  "admin.settings.editor.reason.summary.impact": "Applies from now on",
  "admin.settings.editor.reason.warning":
    "Sales and payouts already created keep their own snapshotted fee. Only new records use this value.",
  "admin.settings.editor.reason.label": "Reason for this change (audited)",
  "admin.settings.editor.reason.placeholder":
    "e.g. Q4 pricing review approved by the board",
  "admin.settings.editor.reason.tooShort":
    "Give a reason of at least 3 characters.",
  "admin.settings.editor.reason.confirm": "Save",
  "admin.settings.editor.reason.cancel": "Cancel",

  "admin.settings.historyTable.title": "Change history",
  "admin.settings.historyTable.description":
    "Every fee change, with the old value, the new value and the reason given.",
  "admin.settings.historyTable.empty": "Neither fee has been changed yet.",
  "admin.settings.historyTable.col.when": "When",
  "admin.settings.historyTable.col.setting": "Setting",
  "admin.settings.historyTable.col.change": "Change",
  "admin.settings.historyTable.col.actor": "Changed by",
  "admin.settings.historyTable.col.reason": "Reason",
  "admin.settings.historyTable.count": "{shown} of {total} change(s)",
  "admin.settings.historyTable.showMore": "Show {count} more",
  "admin.settings.historyTable.initial": "Set for the first time",
  "admin.settings.setting.saleFee": "Guest sale fee",
  "admin.settings.setting.withdrawalFee": "Withdrawal fee",
  "admin.settings.setting.unknown": "Unknown setting",
  "admin.settings.none": "—",

  // ── Guest Explore feed (jobs, opportunities, events, holidays) ───────────
  "admin.listings.badge": "Guest portal content",
  "admin.listings.title": "Our Explore",
  "admin.listings.subtitle":
    "Jobs, opportunities, local events and holiday offers shown to guests in the WiFi portal — created by hand or found by Advowifi AI.",
  "admin.listings.new": "Add listing",
  "admin.listings.edit": "Edit listing",
  "admin.listings.formHint":
    "Only active listings reach guests. Lower sort order shows first.",
  "admin.listings.kind": "Type",
  "admin.listings.kind.JOB": "Job",
  "admin.listings.kind.OPPORTUNITY": "Opportunity",
  "admin.listings.kind.LOCAL_EVENT": "Local event",
  "admin.listings.kind.HOLIDAY": "Holiday",
  "admin.listings.hint.JOB":
    "A live vacancy with an application link or contact.",
  "admin.listings.hint.OPPORTUNITY":
    "Training, funding, internships or another open opportunity.",
  "admin.listings.hint.LOCAL_EVENT":
    "Something happening soon — add the venue and start time.",
  "admin.listings.hint.HOLIDAY":
    "A trip or getaway offer with a place and a price hint.",
  "admin.listings.searchPlaceholder": "Search title, organizer, venue or tag…",
  "admin.listings.filter.type": "Type",
  "admin.listings.filter.source": "Source",
  "admin.listings.filter.status": "Status",
  "admin.listings.filter.sort": "Sort",
  "admin.listings.filter.allTypes": "All types",
  "admin.listings.filter.allSources": "All sources",
  "admin.listings.filter.allStatuses": "All statuses",
  "admin.listings.source.AI": "Advowifi AI",
  "admin.listings.source.MANUAL": "Manual",
  "admin.listings.status.LIVE": "Live",
  "admin.listings.status.DRAFT": "Draft",
  "admin.listings.status.SCHEDULED": "Scheduled",
  "admin.listings.status.EXPIRED": "Expired",
  "admin.listings.sort.newest": "Newest first",
  "admin.listings.sort.oldest": "Oldest first",
  "admin.listings.sort.soonest": "Starting soonest",
  "admin.listings.sort.order": "Sort order",
  "admin.listings.counts.live": "Live",
  "admin.listings.counts.ai": "AI finds",
  "admin.listings.counts.scheduled": "Scheduled",
  "admin.listings.counts.drafts": "AI drafts",
  "admin.listings.resultCount": "{count} listings",
  "admin.listings.filtersActive": "{count} filters",
  "admin.listings.selected": "{count} selected",
  "admin.listings.selectOne": "Select listing",
  "admin.listings.bulk.activate": "Publish",
  "admin.listings.bulk.deactivate": "Unpublish",
  "admin.listings.bulk.delete": "Delete",
  "admin.listings.bulk.confirmDelete":
    "Delete {count} listings? Guests will no longer see them.",
  "admin.listings.goesLive": "Goes live {date}",
  "admin.listings.sourceLink": "Source",
  "admin.listings.hide": "Hide",
  "admin.listings.show": "Publish",
  "admin.listings.titleField": "Title",
  "admin.listings.organization": "Organization",
  "admin.listings.organizationEvent": "Organizer",
  "admin.listings.organizationHoliday": "Provider",
  "admin.listings.location": "Location",
  "admin.listings.destination": "Destination",
  "admin.listings.venue": "Venue",
  "admin.listings.region": "Region",
  "admin.listings.employmentType": "Employment type",
  "admin.listings.employmentTypePlaceholder":
    "Full-time, shift work, training…",
  "admin.listings.startsAtJob": "Starts",
  "admin.listings.endsAtJob": "Application deadline",
  "admin.listings.endsAtJobHint": "Guests stop seeing it after this date.",
  "admin.listings.startsAtEvent": "Starts",
  "admin.listings.endsAtEvent": "Ends",
  "admin.listings.startsAtHoliday": "Travel date",
  "admin.listings.endsAtHoliday": "Return date",
  "admin.listings.priceLabel": "Price hint",
  "admin.listings.pricePlaceholder": "Free, From TZS 250,000…",
  "admin.listings.contactPhone": "Contact phone",
  "admin.listings.linkJob": "Application link",
  "admin.listings.linkEvent": "Event link",
  "admin.listings.linkHoliday": "Offer link",
  "admin.listings.linkHint":
    "Guests open this to apply, register or read more.",
  "admin.listings.summary": "Summary",
  "admin.listings.description": "Description",
  "admin.listings.tags": "Tags",
  "admin.listings.tagsHint": "Comma separated; used by search and filters.",
  "admin.listings.imageUrl": "Card image",
  "admin.listings.image.drop": "Drop a card image or pick one",
  "admin.listings.image.uploading": "Uploading and optimising…",
  "admin.listings.image.replace": "Replace",
  "admin.listings.image.remove": "Remove",
  "admin.listings.image.uploadFailed":
    "That image could not be uploaded. Try again.",
  "admin.listings.image.previewAlt": "Listing card preview",
  "admin.listings.image.saved":
    "This image is the cover of the card guests see in Explore.",
  "admin.listings.image.compressNote":
    "Upload straight from your phone or designer — we shrink it to a fast WebP and keep it sharp on a phone screen.",
  "admin.listings.image.urlFallback":
    "Use an image already hosted somewhere else",
  "admin.listings.sourceUrl": "Source URL",
  "admin.listings.sortOrder": "Sort order",
  "admin.listings.active": "Visible to guests",
  "admin.listings.save": "Save listing",
  "admin.listings.saving": "Saving…",
  "admin.listings.saved": "Listing saved.",
  "admin.listings.cancel": "Cancel",
  "admin.listings.delete": "Delete",
  "admin.listings.deleted": "Listing deleted.",
  "admin.listings.confirmDelete":
    "Delete this listing? Guests will no longer see it.",
  "admin.listings.empty":
    "Nothing here yet. Add the first listing or switch on Advowifi AI.",
  "admin.listings.emptyFilter": "No listings match these filters.",
  "admin.listings.filter.all": "All types",
  "admin.listings.tableLabel": "Explore listings",
  "admin.listings.col.title": "Title",
  "admin.listings.col.kind": "Type",
  "admin.listings.col.organization": "Organization",
  "admin.listings.col.location": "Location",
  "admin.listings.col.active": "Visible",
  "admin.listings.visible.yes": "Visible",
  "admin.listings.visible.no": "Hidden",

  // ── Advowifi AI · listing assistant ─────────────────────────────────────
  "admin.listings.ai.button": "AI Studio",
  "admin.listings.ai.title": "Advowifi AI",
  "admin.listings.ai.statToday": "AI finds today",
  "admin.listings.ai.statDrafts": "Drafts to review",
  "admin.listings.ai.statTotal": "AI finds all time",
  "admin.listings.ai.nextRun": "Next automatic run",
  "admin.listings.ai.noNextRun": "No more runs scheduled today",
  "admin.listings.ai.disabledHint": "The assistant is switched off.",
  "admin.listings.ai.runNow": "Run now",
  "admin.listings.ai.running": "Searching…",
  "admin.listings.ai.apiKeyMissing":
    "GEMINI_API_KEY is not configured on the server, so the assistant cannot run yet.",
  "admin.listings.ai.enabled": "Run the assistant automatically",
  "admin.listings.ai.enabledHint":
    "It searches at the times below and saves what it finds.",
  "admin.listings.ai.assistantName": "Assistant name",
  "admin.listings.ai.model": "Gemini model",
  "admin.listings.ai.modelHint":
    "gemini-3.8-flash is a good balance of quality and cost. If it is busy or out of quota, the assistant falls back to another flash model automatically.",
  "admin.listings.ai.analysesPerDay": "Searches per day",
  "admin.listings.ai.postsPerDay": "Maximum posts per day",
  "admin.listings.ai.times": "Run times",
  "admin.listings.ai.timesHint":
    "24-hour HH:MM, comma separated. Extra times are ignored past the daily limit.",
  "admin.listings.ai.timezone": "Timezone",
  "admin.listings.ai.kinds": "What it looks for",
  "admin.listings.ai.regions": "Regions",
  "admin.listings.ai.regionsHint":
    "Comma separated. Leave empty to search all of Tanzania.",
  "admin.listings.ai.publishDelay": "Publish delay (minutes)",
  "admin.listings.ai.delayHint": "Wait this long before guests see an AI find.",
  "admin.listings.ai.minScore": "Minimum confidence",
  "admin.listings.ai.minScoreHint":
    "0–100. Higher means fewer, safer listings.",
  "admin.listings.ai.autoPublish": "Publish AI finds automatically",
  "admin.listings.ai.autoPublishHint":
    "Off keeps new finds as drafts so you can review them before guests see them.",
  "admin.listings.ai.save": "Save AI settings",
  "admin.listings.ai.saved": "AI settings saved.",
  "admin.listings.ai.runDone": "Run finished — {count} new listings added.",
  "admin.listings.ai.runSkipped": "Run skipped: {message}",
  "admin.listings.ai.lastRuns": "Recent runs",
  "admin.listings.ai.noRuns": "The assistant has not run yet.",
  "admin.listings.ai.runCounts":
    "{posted} posted · {analysed} analysed · {skipped} skipped",
  "admin.listings.ai.status.RUNNING": "Running",
  "admin.listings.ai.status.SUCCEEDED": "Succeeded",
  "admin.listings.ai.status.FAILED": "Failed",
  "admin.listings.ai.status.SKIPPED": "Skipped",
  "admin.listings.ai.trigger.SCHEDULE": "Scheduled",
  "admin.listings.ai.trigger.MANUAL": "Manual",

  // ── Our Hotspots (marketing map) ─────────────────────────────────────────
  "admin.hotspots.badge": "Marketing site",
  "admin.hotspots.title": "Our Hotspots",
  "admin.hotspots.subtitle":
    "Curated WiFi locations shown on the public Our Hotspots page. Only active rows appear on the map.",
  "admin.hotspots.new": "Add hotspot",
  "admin.hotspots.edit": "Edit hotspot",
  "admin.hotspots.formHint":
    "Set accurate coordinates so the pin lands on the map. Lower sort order shows first in the list.",
  "admin.hotspots.name": "Name",
  "admin.hotspots.category": "Category",
  "admin.hotspots.categoryPlaceholder": "Cafe, hotel, hostel, WISP…",
  "admin.hotspots.address": "Address",
  "admin.hotspots.city": "City",
  "admin.hotspots.region": "Region",
  "admin.hotspots.latitude": "Latitude",
  "admin.hotspots.longitude": "Longitude",
  "admin.hotspots.description": "Description",
  "admin.hotspots.imageUrl": "Card image",
  "admin.hotspots.image.drop": "Drop a card image or pick one",
  "admin.hotspots.image.uploading": "Uploading and optimising…",
  "admin.hotspots.image.replace": "Replace",
  "admin.hotspots.image.remove": "Remove",
  "admin.hotspots.image.uploadFailed":
    "That image could not be uploaded. Try again.",
  "admin.hotspots.image.previewAlt": "Hotspot card preview",
  "admin.hotspots.image.saved":
    "This image is the cover of the hotspot card on the marketing site.",
  "admin.hotspots.image.compressNote":
    "Upload straight from your phone or designer — we shrink it to a fast WebP and keep it sharp on a phone screen.",
  "admin.hotspots.image.urlFallback":
    "Use an image already hosted somewhere else",
  "admin.hotspots.portalSlug": "Portal slug",
  "admin.hotspots.portalSlugPlaceholder": "Optional site brand slug",
  "admin.hotspots.sortOrder": "Sort order",
  "admin.hotspots.active": "Visible on marketing site",
  "admin.hotspots.save": "Save hotspot",
  "admin.hotspots.saving": "Saving…",
  "admin.hotspots.saved": "Hotspot saved.",
  "admin.hotspots.cancel": "Cancel",
  "admin.hotspots.delete": "Delete",
  "admin.hotspots.confirmDelete":
    "Delete this hotspot? It will disappear from the public map.",
  "admin.hotspots.empty":
    "No hotspots yet. Add the first location for the marketing map.",
  "admin.hotspots.filter.all": "All",
  "admin.hotspots.filter.active": "Visible",
  "admin.hotspots.filter.hidden": "Hidden",
  "admin.hotspots.visible.yes": "Visible",
  "admin.hotspots.visible.no": "Hidden",

  // ── Hotspot owner link and performance ───────────────────────────────────
  "admin.hotspots.owner.site": "Linked site",
  "admin.hotspots.owner.siteHint":
    "Pick the site this location operates. Revenue is reported from its paid Wi-Fi orders; leave empty for a curated pin with no performance data.",
  "admin.hotspots.owner.none": "Not linked to a site",
  "admin.hotspots.owner.create": "Add a site for an owner",
  "admin.hotspots.owner.createTitle": "Add a site for an owner account",
  "admin.hotspots.owner.createHint":
    "The site is created under the account you choose, exactly as that account would create it, including its plan limits and controller setup.",
  "admin.hotspots.owner.account": "Owner account",
  "admin.hotspots.owner.accountPlaceholder":
    "Choose the account that owns this site",
  "admin.hotspots.owner.siteName": "Site name",
  "admin.hotspots.owner.siteLocation": "Location",
  "admin.hotspots.owner.createSubmit": "Create site",
  "admin.hotspots.owner.creating": "Creating…",
  "admin.hotspots.owner.created": "Site created and linked.",
  "admin.hotspots.owner.card": "Owner: {owner}",
  "admin.hotspots.owner.cardSite": "Site: {site}",
  "admin.hotspots.owner.linkedCount": "{linked} of {total} linked to a site",
  "admin.hotspots.performance": "Performance",
  "admin.hotspots.performanceUnavailable": "Link a site to see performance",

  "admin.hotspotPerformance.back": "Back to hotspots",
  "admin.hotspotPerformance.badge": "Performance",
  "admin.hotspotPerformance.subtitle":
    "Paid sales, packages and payment health for the site behind this location.",
  "admin.hotspotPerformance.window": "Window",
  "admin.hotspotPerformance.window.7": "7 days",
  "admin.hotspotPerformance.window.30": "30 days",
  "admin.hotspotPerformance.window.90": "90 days",
  "admin.hotspotPerformance.export": "Export CSV",
  "admin.hotspotPerformance.exporting": "Exporting…",
  "admin.hotspotPerformance.kpi.today": "Today",
  "admin.hotspotPerformance.kpi.todayHint": "{count} orders",
  "admin.hotspotPerformance.kpi.week": "Last 7 days",
  "admin.hotspotPerformance.kpi.weekHint": "{count} orders",
  "admin.hotspotPerformance.kpi.month": "Last 30 days",
  "admin.hotspotPerformance.kpi.monthHint": "{count} orders",
  "admin.hotspotPerformance.kpi.lifetime": "Lifetime",
  "admin.hotspotPerformance.kpi.lifetimeHint": "{count} orders since {since}",
  "admin.hotspotPerformance.kpi.average": "Average order {amount}",
  "admin.hotspotPerformance.kpi.averageLabel": "Average order",
  "admin.hotspotPerformance.kpi.averageHint": "Across {count} paid orders",
  "admin.hotspotPerformance.kpi.clients": "Unique clients",
  "admin.hotspotPerformance.kpi.clientsHint":
    "Buyers with at least one paid order",
  "admin.hotspotPerformance.kpi.activeGrants": "Active grants",
  "admin.hotspotPerformance.kpi.activeGrantsHint": "Guests connected right now",
  "admin.hotspotPerformance.trend.title": "Revenue trend",
  "admin.hotspotPerformance.trend.description":
    "Paid Wi-Fi sales per day over the last {days} days.",
  "admin.hotspotPerformance.packages.title": "Package mix",
  "admin.hotspotPerformance.packages.description":
    "Which packages guests buy, ranked by revenue in the window.",
  "admin.hotspotPerformance.packages.empty": "No package sales in this window.",
  "admin.hotspotPerformance.packages.center": "Window revenue",
  "admin.hotspotPerformance.payments.title": "Payment health",
  "admin.hotspotPerformance.payments.description":
    "Every order state in the window, so failed payments stay visible.",
  "admin.hotspotPerformance.payments.empty": "No orders in this window.",
  "admin.hotspotPerformance.payments.center": "Orders",
  "admin.hotspotPerformance.payments.paid": "Paid",
  "admin.hotspotPerformance.payments.orders": "{count} orders",
  "admin.hotspotPerformance.owner.title": "Owner account",
  "admin.hotspotPerformance.owner.business": "Account",
  "admin.hotspotPerformance.owner.email": "Email",
  "admin.hotspotPerformance.owner.site": "Site",
  "admin.hotspotPerformance.owner.state": "Site state",
  "admin.hotspotPerformance.owner.portal": "Open guest portal",
  "admin.hotspotPerformance.unlinked.title": "This hotspot has no site",
  "admin.hotspotPerformance.unlinked.body":
    "Performance is reported from a site's paid orders. Edit the hotspot and link the site it operates to see revenue here.",
  "admin.hotspotPerformance.error.export":
    "The export could not be downloaded. Try again.",

  // ── Mail ─────────────────────────────────────────────────────────────────
  "admin.mail.eyebrow": "Email & notifications",
  "admin.mail.title": "Mail",
  "admin.mail.description":
    "Choose the transport that sends Advo TZ email, compose security or information notices, and inspect every delivery attempt.",
  "admin.mail.kpi.total": "Messages",
  "admin.mail.kpi.totalHint": "Every recorded delivery attempt",
  "admin.mail.kpi.sent": "Delivered",
  "admin.mail.kpi.sentHint": "Accepted by the provider",
  "admin.mail.kpi.failed": "Failed",
  "admin.mail.kpi.failedHint": "Transport errors worth reviewing",
  "admin.mail.kpi.last24h": "Last 24 hours",
  "admin.mail.kpi.last24hHint": "OTP, security and admin mail",
  "admin.mail.tabs.settings": "Transport",
  "admin.mail.tabs.compose": "Compose",
  "admin.mail.tabs.activity": "Activity",
  "admin.mail.settings.title": "Email transport",
  "admin.mail.settings.description":
    "This transport sends registration OTPs, password reset codes and every message composed on this screen.",
  "admin.mail.settings.provider.label": "Provider",
  "admin.mail.settings.provider.hint":
    "Fake records messages without sending them. Use a real provider before going live.",
  "admin.mail.settings.provider.fake": "Fake (development)",
  "admin.mail.settings.provider.resend": "Resend (HTTPS API)",
  "admin.mail.settings.provider.smtp": "SMTP (Nodemailer)",
  "admin.mail.settings.provider.fakeHint":
    "Messages are logged as simulated and never leave the server.",
  "admin.mail.settings.provider.resendHint":
    "Recommended for production: no outbound port 25/587 needed.",
  "admin.mail.settings.provider.smtpHint":
    "Works with Gmail, Zoho, Mailgun and any standard SMTP relay.",
  "admin.mail.settings.fromName": "Sender name",
  "admin.mail.settings.fromEmail": "Sender email",
  "admin.mail.settings.fromEmailHint":
    "Domain must be verified with your provider.",
  "admin.mail.settings.replyTo": "Reply-to address",
  "admin.mail.settings.replyToHint": "Optional. Where replies should land.",
  "admin.mail.settings.resendKey": "Resend API key",
  "admin.mail.settings.resendKeyHint":
    "Leave blank to keep the stored key. Keys are encrypted before they are saved.",
  "admin.mail.settings.resendKeyConfigured": "A key is already stored",
  "admin.mail.settings.smtpHost": "SMTP host",
  "admin.mail.settings.smtpPort": "SMTP port",
  "admin.mail.settings.smtpSecure": "Use TLS (port 465)",
  "admin.mail.settings.smtpSecureHint":
    "Enable for implicit TLS on 465. Leave off for STARTTLS on 587.",
  "admin.mail.settings.smtpUser": "SMTP username",
  "admin.mail.settings.smtpPassword": "SMTP password",
  "admin.mail.settings.passwordConfigured": "A password is already stored",
  "admin.mail.settings.smtpPasswordHint":
    "Leave blank to keep the stored password. It is encrypted at rest.",
  "admin.mail.settings.senders.title": "Sender address by purpose",
  "admin.mail.settings.senders.description":
    "Optional dedicated mailboxes. OTP codes and security notices then leave from their own address instead of the main one.",
  "admin.mail.settings.senders.otp": "Verification & reset codes",
  "admin.mail.settings.senders.security": "Security notices",
  "admin.mail.settings.senders.passwordPlaceholder":
    "Mailbox password (blank = main password)",
  "admin.mail.settings.senders.hint":
    "Many hosts require the login to match the From address, so each mailbox is signed in with its own email.",
  "admin.mail.settings.save": "Save transport",
  "admin.mail.settings.saving": "Saving…",
  "admin.mail.settings.saved": "Transport settings saved.",
  "admin.mail.settings.readiness.ready": "Transport ready",
  "admin.mail.settings.readiness.notReady": "Transport incomplete",
  "admin.mail.settings.readiness.simulated": "Simulated",
  "admin.mail.settings.readiness.missing": "Missing: {items}",
  "admin.mail.settings.updatedBy": "Last changed by {name} · {when}",
  "admin.mail.settings.neverSaved": "Defaults, never saved from this screen",
  "admin.mail.settings.recommended": "Recommended",
  "admin.mail.settings.optional": "Optional",
  "admin.mail.settings.group.provider": "Delivery provider",
  "admin.mail.settings.group.providerHint":
    "Where every email leaves from. You can switch providers at any time.",
  "admin.mail.settings.group.identity": "Sender identity",
  "admin.mail.settings.group.identityHint":
    "The name and address a recipient sees in their inbox.",
  "admin.mail.settings.group.credentials": "Provider credentials",
  "admin.mail.settings.group.credentialsHint":
    "Secrets are encrypted before they are stored and are never shown again.",
  "admin.mail.settings.group.mailboxes": "Dedicated mailboxes",
  "admin.mail.health.readyTitle": "Email is ready to send",
  "admin.mail.health.readyBody":
    "Registration codes, password resets and every message composed on this screen leave from this transport the moment they are sent.",
  "admin.mail.health.simulatedTitle": "Simulated mode — nothing is emailed",
  "admin.mail.health.simulatedBody":
    "Messages are recorded so you can inspect the delivery log, but no code reaches a phone or inbox. Switch to Resend or SMTP before members start signing up.",
  "admin.mail.health.blockedTitle": "Email cannot send yet",
  "admin.mail.health.blockedBody":
    "Registration and password reset stay blocked until the transport is complete. Finish the items below, save, then send yourself a test.",
  "admin.mail.health.fix": "Fix the next item",
  "admin.mail.health.test": "Send a test",
  "admin.mail.requirement.provider.real":
    "A real provider instead of the simulator",
  "admin.mail.requirement.provider.resendKey": "Resend API key",
  "admin.mail.requirement.smtp.host": "SMTP host",
  "admin.mail.requirement.smtp.port": "SMTP port",
  "admin.mail.requirement.smtp.username": "SMTP username",
  "admin.mail.requirement.smtp.password": "SMTP password",
  "admin.mail.requirement.senders.otpPassword": "Password for the OTP mailbox",
  "admin.mail.requirement.senders.securityPassword":
    "Password for the security mailbox",
  "admin.mail.checklist.title": "Setup checklist",
  "admin.mail.checklist.description":
    "What a working transport needs, at a glance.",
  "admin.mail.checklist.provider": "Delivery provider",
  "admin.mail.checklist.fromAddress": "Sender address",
  "admin.mail.checklist.credentials": "Provider credentials",
  "admin.mail.checklist.mailboxes": "Dedicated mailboxes",
  "admin.mail.checklist.done": "Done",
  "admin.mail.checklist.todo": "To do",
  "admin.mail.checklist.optional": "Optional",
  "admin.mail.checklist.notNeeded": "Not needed in simulated mode",
  "admin.mail.checklist.stored": "Stored",
  "admin.mail.checklist.notStored": "Not stored yet",
  "admin.mail.settings.fakeWarning":
    "Simulated transport: OTP codes are not emailed. Open the Activity tab to read the delivery log while testing.",
  "admin.mail.settings.notReadyWarning":
    "This transport cannot send yet. Registration and password reset will fail until it is complete.",
  "admin.mail.test.title": "Send a test message",
  "admin.mail.test.description":
    "Save the transport first, then send yourself a message to confirm delivery.",
  "admin.mail.test.to": "Test recipient",
  "admin.mail.test.hint": "Use an inbox you can open right now.",
  "admin.mail.test.send": "Send test",
  "admin.mail.test.sending": "Sending…",
  "admin.mail.test.success": "Test message delivered to {to}.",
  "admin.mail.test.simulated":
    "Test recorded as simulated for {to} (fake transport).",
  "admin.mail.compose.title": "Compose a notice",
  "admin.mail.compose.description":
    "Send a security warning, information notice or announcement to resellers and agents.",
  "admin.mail.compose.kind": "Message type",
  "admin.mail.compose.kind.security": "Security notice",
  "admin.mail.compose.kind.info": "Information",
  "admin.mail.compose.kind.announcement": "Announcement",
  "admin.mail.compose.recipients": "Recipients",
  "admin.mail.compose.recipientsHint":
    "Pick individual accounts or add every active reseller or agent. At most 50 per send.",
  "admin.mail.compose.selectResellers": "All resellers",
  "admin.mail.compose.selectAgents": "All agents",
  "admin.mail.compose.clearSelection": "Clear",
  "admin.mail.compose.selected": "{count} selected",
  "admin.mail.compose.limit":
    "You can send to at most 50 recipients at a time.",
  "admin.mail.compose.searchRecipients": "Search name or email",
  "admin.mail.compose.noRecipients":
    "No active resellers or agents match that search.",
  "admin.mail.compose.subject": "Subject",
  "admin.mail.compose.subjectPlaceholder":
    "e.g. New security requirement for your account",
  "admin.mail.compose.body": "Message",
  "admin.mail.compose.bodyPlaceholder":
    "Write the message exactly as recipients should read it. Plain text only.",
  "admin.mail.compose.bodyHint": "At least 2 characters, up to 4,000.",
  "admin.mail.compose.send": "Send message",
  "admin.mail.compose.sending": "Sending…",
  "admin.mail.compose.success": "Delivered to {sent} recipient(s).",
  "admin.mail.compose.simulated":
    "{count} message(s) recorded as simulated (fake transport).",
  "admin.mail.compose.partial":
    "{failed} delivery failure(s). Review the Activity tab.",
  "admin.mail.compose.error": "Pick at least one recipient before sending.",
  "admin.mail.activity.title": "Delivery activity",
  "admin.mail.activity.description":
    "Every OTP, security notice and test message, with the transport result.",
  "admin.mail.activity.searchPlaceholder":
    "Search recipient, subject or template",
  "admin.mail.activity.refresh": "Refresh",
  "admin.mail.activity.empty": "No messages yet",
  "admin.mail.activity.emptyHint":
    "Codes and notices appear here the moment they are sent.",
  "admin.mail.activity.col.recipient": "Recipient",
  "admin.mail.activity.col.subject": "Subject",
  "admin.mail.activity.col.status": "Status",
  "admin.mail.activity.filter.all": "All statuses",
  "admin.mail.activity.col.provider": "Transport",
  "admin.mail.activity.col.time": "Time",
  "admin.mail.activity.status.sent": "Delivered",
  "admin.mail.activity.status.failed": "Failed",
  "admin.mail.activity.status.simulated": "Simulated",
  "admin.mail.activity.status.queued": "Queued",
  "admin.mail.activity.noSubject": "(no subject)",
  "admin.mail.activity.showError": "Show error",
  "admin.mail.error.load": "Mail settings could not be loaded.",
  "admin.mail.error.save": "Transport settings could not be saved.",
  "admin.mail.error.test": "The test message could not be sent.",
  "admin.mail.error.send": "The message could not be sent.",
};

export const adminScreensSw: Record<keyof typeof adminScreensEn, string> = {
  "admin.overview.greeting.morning": "Habari za asubuhi",
  "admin.overview.greeting.afternoon": "Habari za mchana",
  "admin.overview.greeting.evening": "Habari za jioni",
  "admin.overview.subtitle":
    "Afya ya jukwaa, mapato na foleni zinazosubiri msimamizi.",
  "admin.overview.system.healthy": "Mifumo yote inafanya kazi",
  "admin.overview.system.attention": "Vitu {count} vinahitaji uangalizi",
  "admin.overview.system.attentionOne": "Kitu 1 kinahitaji uangalizi",
  "admin.overview.live": "Moja kwa moja",
  "admin.overview.action.reviewPayments": "Kagua malipo",
  "admin.overview.action.controllers": "Vidhibiti",
  "admin.overview.action.operations": "Uendeshaji",

  "admin.overview.kpi.collections": "Makusanyo ya wageni leo",
  "admin.overview.kpi.collectionsHint":
    "Oda {count} za wageni zilizolipwa · ghafi",
  "admin.overview.kpi.subRevenue": "Mapato ya usajili",
  "admin.overview.kpi.subRevenueHint": "Ankara {count} zilizolipwa leo",
  "admin.overview.kpi.resellers": "Wauzaji hai",
  "admin.overview.kpi.resellersHint":
    "{suspended} wamesimamishwa · {pending} wanasubiri",
  "admin.overview.kpi.agents": "Mawakala hai",
  "admin.overview.kpi.agentsHint": "Wanapata kamisheni kwa rufaa",

  "admin.overview.attention.title": "Vinahitaji uangalizi wako",
  "admin.overview.attention.description":
    "Foleni zinazosubiri uamuzi wa msimamizi.",
  "admin.overview.attention.clear": "Hakuna kinachosubiri — jukwaa ni safi.",
  "admin.overview.attention.claims": "Madai ya vifaa",
  "admin.overview.attention.claimsHint": "Yanasubiri idhini",
  "admin.overview.attention.withdrawals": "Utoaji fedha",
  "admin.overview.attention.withdrawalsHint": "Yanasubiri ukaguzi",
  "admin.overview.attention.payments": "Malipo",
  "admin.overview.attention.paymentsHint": "Yanahitaji ukaguzi",
  "admin.overview.attention.webhooks": "Webhooks",
  "admin.overview.attention.webhooksHint": "Zimetengwa",
  "admin.overview.attention.dead": "Matukio yaliyoshindikana",
  "admin.overview.attention.deadHint": "Yamezidi majaribio",
  "admin.overview.attention.promotions": "Maombi ya matangazo",
  "admin.overview.attention.promotionsHint":
    "Maombi mapya ya matangazo ya wateja",

  "admin.overview.revenue.title": "Mwenendo wa Mapato",
  "admin.overview.revenue.description":
    "Oda zilizolipwa katika siku {days} zilizopita",
  "admin.overview.revenue.guest": "Mauzo ya wageni",
  "admin.overview.revenue.subscription": "Usajili",
  "admin.overview.revenue.total": "Jumla",
  "admin.overview.revenue.today": "Leo",

  "admin.overview.mix.title": "Hali ya Malipo",
  "admin.overview.mix.description": "Oda za hivi karibuni kwa hali ya malipo",
  "admin.overview.mix.center": "oda",

  "admin.overview.controllers.title": "Vidhibiti",
  "admin.overview.controllers.description":
    "Vidhibiti vya Omada na afya yao ya mwisho",
  "admin.overview.controllers.empty":
    "Hakuna kidhibiti kilichosajiliwa. Maeneo hayawezi kusanidiwa hadi msimamizi aongeze kimoja.",
  "admin.overview.controllers.add": "Ongeza kidhibiti",
  "admin.overview.controllers.live": "Hai",
  "admin.overview.controllers.simulated": "Imeandikwa",
  "admin.overview.controllers.never": "Haijawahi kukaguliwa",

  "admin.overview.activity.title": "Shughuli za Hivi Karibuni",
  "admin.overview.activity.description":
    "Vitendo vya mwisho vya msimamizi vilivyokaguliwa",
  "admin.overview.activity.empty": "Hakuna matukio ya ukaguzi bado.",

  "admin.overview.orders.title": "Oda za Wageni za Hivi Karibuni",
  "admin.overview.orders.description": "Malipo mapya zaidi kwa kila muuzaji",
  "admin.overview.orders.empty": "Hakuna oda bado.",
  "admin.overview.orders.viewAll": "Tazama oda zote",
  "admin.overview.col.order": "Oda",
  "admin.overview.col.reseller": "Muuzaji",
  "admin.overview.col.amount": "Kiasi (TZS)",
  "admin.overview.col.status": "Malipo",
  "admin.overview.col.time": "Muda",

  "admin.overview.events.title": "Usindikaji wa Matukio",
  "admin.overview.events.pending": "Matukio yanayosubiri",
  "admin.overview.events.pendingHint": "Yanasubiri mfanyakazi",
  "admin.overview.events.dead": "Matukio yaliyoshindikana",
  "admin.overview.events.deadHint": "Yamezidi majaribio — yanahitaji msimamizi",
  "admin.overview.events.review": "Kagua",

  "admin.overview.purpose.wifi": "WiFi ya wageni",
  "admin.overview.purpose.subscription": "Usajili",

  // ── Uendeshaji · kichwa ──────────────────────────────────────────────────
  "admin.operations.eyebrow": "Mfumo · Uendeshaji",
  "admin.operations.title": "Uendeshaji",
  "admin.operations.description":
    "Matukio ya mfumo ambayo mfanyakazi hajayawasilisha bado. Endesha uokoaji baada ya hitilafu — kila kishughulikiaji ni salama kurudiwa, hivyo kurudia hakuathiri kitu.",
  "admin.operations.meta.healthy": "Outbox imemalizika",
  "admin.operations.meta.attentionOne": "Tukio 1 linahitaji uokoaji",
  "admin.operations.meta.attention": "Matukio {count} yanahitaji uokoaji",
  "admin.operations.meta.paused": "Majaribio yamesimama — foleni ni tupu",
  "admin.operations.meta.idempotent": "Salama kurudiwa",
  "admin.operations.meta.cadence": "Mfanyakazi husafisha kila sekunde 60",
  "admin.operations.action.refresh": "Onyesha upya",
  "admin.operations.action.drain": "Sambaza matukio sasa",
  "admin.operations.action.sweep": "Endesha visafishaji",
  "admin.operations.action.draining": "Inasambaza…",
  "admin.operations.action.sweeping": "Inasafisha…",

  // ── Uendeshaji · safu ya viashiria ───────────────────────────────────────
  "admin.operations.kpi.pending": "Matukio yanayosubiri",
  "admin.operations.kpi.pendingHint": "Yanasubiri mfanyakazi kuyachukua",
  "admin.operations.kpi.pendingHintNone": "Hakuna kwenye foleni kwa sasa",
  "admin.operations.kpi.dead": "Matukio yaliyoshindikana",
  "admin.operations.kpi.deadHint":
    "Yamezidi majaribio {max} — rudisha safu, kisha sambaza",
  "admin.operations.kpi.deadHintNone": "Hakuna tukio lililoishiwa majaribio",
  "admin.operations.kpi.oldest": "La zamani zaidi",
  "admin.operations.kpi.oldestHint": "Liliingia {when}",
  "admin.operations.kpi.oldestHintNone": "Hakuna linalosubiri",
  "admin.operations.kpi.oldestValueNone": "—",
  "admin.operations.kpi.pressure": "Shinikizo la majaribio",
  "admin.operations.kpi.pressureHint":
    "Idadi kubwa ya majaribio kwenye foleni (kati ya {max})",
  "admin.operations.kpi.pressureHintNone": "Hakuna majaribio yaliyorekodiwa",

  // ── Uendeshaji · uokoaji wa mwisho ───────────────────────────────────────
  "admin.operations.outcome.title": "Uokoaji wa mwisho",
  "admin.operations.outcome.description":
    "Kile uendeshaji wa mkono ulibadilisha, mapya kwanza",
  "admin.operations.outcome.empty":
    "Hakuna uokoaji ulioendeshwa kwenye kipindi hiki.",
  "admin.operations.outcome.emptyHint":
    "Kusambaza huwasilisha matukio yaliyosubiri; visafishaji hurudia webhooks zilizochelewa, hulinganisha malipo na uondoaji, hutoa kamisheni na kumaliza usajili ulioisha.",
  "admin.operations.outcome.action.drain": "Sambaza matukio",
  "admin.operations.outcome.action.sweep": "Endesha visafishaji",
  "admin.operations.outcome.ranAt": "Ilifanyika {when}",
  "admin.operations.outcome.processed": "Matukio yaliyowasilishwa",
  "admin.operations.outcome.failed": "Matukio yaliyoshindikana",
  "admin.operations.outcome.inboxRetried": "Webhooks zilizorudiwa",
  "admin.operations.outcome.paymentsReconciled": "Malipo yaliyolinganishwa",
  "admin.operations.outcome.payoutsReconciled": "Uondoaji uliolinganishwa",
  "admin.operations.outcome.commissionsReleased": "Kamisheni zilizotolewa",
  "admin.operations.outcome.subscriptionsExpired": "Usajili ulioisha",
  "admin.operations.outcome.grantsExpired": "Ruhusa zilizoisha",
  "admin.operations.outcome.grantsActivationFailed":
    "Uanzishaji ulioshindikana",
  "admin.operations.outcome.note":
    "Kila kishughulikiaji ni salama kurudiwa — mzunguko wa pili hauweki fedha mara mbili.",

  // ── Uendeshaji · jedwali la outbox ───────────────────────────────────────
  "admin.operations.table.title": "Matukio yasiyowasilishwa",
  "admin.operations.table.description":
    "Jaribio la zamani kwanza, hadi safu 200",
  "admin.operations.table.empty": "Matukio yote yamewasilishwa",
  "admin.operations.table.emptyHint":
    "Outbox ni tupu — oda zilizolipwa zimesindikwa kikamilifu.",
  "admin.operations.col.event": "Tukio",
  "admin.operations.col.aggregate": "Kipengele",
  "admin.operations.col.retries": "Majaribio",
  "admin.operations.col.error": "Hitilafu ya mwisho",
  "admin.operations.col.next": "Jaribio lijalo",
  "admin.operations.retries.attempts": "{attempts} kati ya {max}",
  "admin.operations.retries.dead": "Imekufa",
  "admin.operations.next.overdue": "Inatakiwa sasa",
  "admin.operations.next.in": "baada ya {duration}",

  // ── Kumbukumbu za ukaguzi ────────────────────────────────────────────────
  "admin.audit.eyebrow": "Mfumo · Ukaguzi",
  "admin.audit.title": "Kumbukumbu za ukaguzi",
  "admin.audit.description":
    "Kila tendo linalohusu usalama na fedha, pamoja na msimamizi, lengo na sababu iliyotolewa.",
  "admin.audit.filter.title": "Chuja matukio",
  "admin.audit.filter.description":
    "Punguza kumbukumbu kwa kiambishi cha tendo",
  "admin.audit.filter.label": "Kiambishi cha tendo",
  "admin.audit.filter.placeholder": "withdrawal.",
  "admin.audit.filter.apply": "Weka kichujio",
  "admin.audit.filter.clear": "Ondoa",
  "admin.audit.filter.active": "Unachuja kwa “{value}”",
  "admin.audit.empty":
    "Hakuna matukio ya ukaguzi yanayolingana na kichujio hiki.",
  "admin.audit.emptyHint": "Ondoa kichujio kuona kumbukumbu zote.",
  "admin.audit.emptyNone": "Hakuna matukio ya ukaguzi bado.",
  "admin.audit.emptyNoneHint":
    "Vitendo vya msimamizi vitaonekana hapa vinapotokea.",
  "admin.audit.kpi.events": "Matukio yanayoonyeshwa",
  "admin.audit.kpi.eventsHint": "Mapya kwanza, kumbukumbu ya kusoma tu",
  "admin.audit.kpi.operators": "Wasimamizi",
  "admin.audit.kpi.operatorsHint": "{system} yameandikwa na mfumo",
  "admin.audit.kpi.areas": "Maeneo ya vitendo",
  "admin.audit.kpi.areasHint": "Viambishi tofauti kwenye mwonekano huu",
  "admin.audit.kpi.latest": "Tendo la mwisho",
  "admin.audit.kpi.latestHint": "Hakuna matukio yaliyorekodiwa bado",
  "admin.audit.kpi.latestHintAt": "saa {when}",
  "admin.audit.quick.title": "Kichujio cha haraka",
  "admin.audit.quick.all": "Maeneo yote",
  "admin.audit.quick.description":
    "Nenda moja kwa moja kwenye eneo moja badala ya kuandika kiambishi.",
  "admin.audit.table.description": "Kumbukumbu isiyobadilika, mpya kwanza.",
  "admin.audit.role.admin": "Msimamizi",
  "admin.audit.role.reseller": "Muuzaji",
  "admin.audit.role.agent": "Wakala",
  "admin.audit.role.system": "Mfumo",
  "admin.audit.when.justNow": "sasa hivi",
  "admin.audit.when.minutesAgo": "dakika {count} zilizopita",
  "admin.audit.when.hoursAgo": "saa {count} zilizopita",
  "admin.audit.when.daysAgo": "siku {count} zilizopita",
  "admin.audit.col.when": "Muda",
  "admin.audit.col.action": "Tendo",
  "admin.audit.col.actor": "Msimamizi",
  "admin.audit.col.target": "Lengo",
  "admin.audit.col.reason": "Sababu",
  "admin.audit.actor.system": "mfumo",

  // ── Resellers · list ─────────────────────────────────────────────────────
  "admin.resellers.eyebrow": "Washirika · Wauzaji",
  "admin.resellers.title": "Wauzaji",
  "admin.resellers.description":
    "Kila biashara inayouza WiFi kwenye Advo. Fungua moja kuona mpango wake, vifaa, fedha na historia kamili — au ingia kama mmiliki kumsaidia moja kwa moja.",
  "admin.resellers.action.create": "Muuzaji mpya",
  "admin.resellers.action.open": "Fungua",
  "admin.resellers.action.edit": "Hariri taarifa",
  "admin.resellers.count": "Wauzaji {count}",
  "admin.resellers.search.placeholder":
    "Tafuta biashara, mmiliki, barua pepe au slug",
  "admin.resellers.search.label": "Tafuta wauzaji",
  "admin.resellers.filter.all": "Wote",
  "admin.resellers.filter.active": "Hai",
  "admin.resellers.filter.suspended": "Imesimamishwa",
  "admin.resellers.filter.pending": "Inasubiri",
  "admin.resellers.kpi.total": "Jumla ya wauzaji",
  "admin.resellers.kpi.totalHint": "{pending} bado wanasubiri uthibitisho",
  "admin.resellers.kpi.active": "Hai",
  "admin.resellers.kpi.activeHint": "Wanaruhusiwa kufanya biashara sasa",
  "admin.resellers.kpi.suspended": "Imesimamishwa",
  "admin.resellers.kpi.suspendedHint": "Vikao vimefutwa, mauzo yamezuiwa",
  "admin.resellers.kpi.devices": "Vifaa vilivyopo",
  "admin.resellers.kpi.devicesHint": "Kwenye maeneo {sites}",
  "admin.resellers.empty": "Hakuna muuzaji anayelingana na mwonekano huu.",
  "admin.resellers.emptyHint":
    "Badilisha utafutaji au kichujio, au unda muuzaji kuanza.",
  "admin.resellers.emptyNone": "Hakuna wauzaji bado.",
  "admin.resellers.emptyNoneHint":
    "Unda muuzaji wa kwanza kuanza kuandikisha washirika.",
  "admin.resellers.col.business": "Biashara",
  "admin.resellers.col.status": "Hali",
  "admin.resellers.col.plan": "Mpango",
  "admin.resellers.col.referred": "Aliyeleta",
  "admin.resellers.col.network": "Maeneo / vifaa",
  "admin.resellers.col.actions": "Vitendo",
  "admin.resellers.col.created": "Alijiunga",
  "admin.resellers.sub.none": "Hakuna usajili",
  "admin.resellers.sub.until": "hadi {when}",
  "admin.resellers.network": "maeneo {sites} · vifaa {devices}",
  "admin.resellers.referred.none": "Alijiunga moja kwa moja",
  "admin.resellers.action.suspend": "Simamisha",
  "admin.resellers.action.reactivate": "Rejesha",
  "admin.resellers.action.attribution": "Rekebisha aliyemleta",
  "admin.resellers.action.impersonate": "Ingia kama",
  "admin.resellers.action.delete": "Futa muuzaji",
  "admin.resellers.delete.title": "Umfute {name}?",
  "admin.resellers.delete.body":
    "Mmiliki atakataliwa kuingia mara moja na akaunti itatoweka kwenye orodha hii. Hatua hii haiwezi kurudishwa kwenye dashibodi.",
  "admin.resellers.delete.note":
    "Taarifa za {name} zinaondolewa kabisa kwenye hifadhidata: maeneo, vifaa, wateja, oda na mawasiliano. Barua pepe, namba ya simu na MAC za vifaa vinakuwa huru kusajiliwa tena.",
  "admin.resellers.delete.irreversible":
    "Hii ni ya kudumu. Ni ankara na kumbukumbu za hesabu tu zinazobaki, kwa sababu safu za hesabu hazifutiki; hizo hufichwa majina ili zisimtambulishe mtu.",
  "admin.resellers.delete.confirm": "Futa muuzaji",
  "admin.resellers.delete.cancel": "Acha akaunti",
  "admin.resellers.delete.done": "Sawa",
  "admin.resellers.delete.erased":
    "{name} amefutwa. Barua pepe inaweza kutumika kusajili akaunti mpya.",
  "admin.resellers.delete.anonymized":
    "{name} amefutwa na kufichwa jina. Ankara na kumbukumbu za hesabu zinabaki; barua pepe, simu na vifaa viko huru tena.",
  "admin.resellers.delete.devicesFreed":
    "Kifaa/kifaa {count} kimeachiliwa. Kifaa hicho hicho kinaweza kusajiliwa tena na akaunti mpya.",
  "admin.resellers.reason.suspend": "Sababu ya kumsimamisha {name}",
  "admin.resellers.reason.reactivate": "Sababu ya kumrejesha {name}",
  "admin.resellers.reason.attribution":
    "Sababu ya kurekebisha aliyemleta wakala",
  "admin.resellers.reason.impersonate": "Kwa nini unaingia kama {name}?",
  "admin.resellers.reason.impersonateHint":
    "Itaandikwa kwenye kumbukumbu ya ukaguzi pamoja na kikao.",

  // ── Resellers · operator dialog (suspend / attribution / impersonation) ──
  "admin.resellers.dialog.reason": "Sababu",
  "admin.resellers.dialog.reasonPlaceholder":
    "mf. mmiliki ameomba msaada kwa malipo yaliyokwama",
  "admin.resellers.dialog.reasonHint":
    "Angalau herufi 3. Hii huhifadhiwa kwenye kumbukumbu ya ukaguzi.",
  "admin.resellers.dialog.reasonTooShort":
    "Sababu ya angalau herufi 3 inahitajika.",
  "admin.resellers.dialog.agent": "Mpe wakala huyu sifa",
  "admin.resellers.dialog.agentNone": "— Ondoa sifa (usajili wa moja kwa moja)",
  "admin.resellers.dialog.statusTitleSuspend": "Simamisha {name}",
  "admin.resellers.dialog.statusTitleReactivate": "Rejesha {name}",
  "admin.resellers.dialog.statusNoteSuspend":
    "Vikao vinavyotumika vinakatwa na muuzaji hawezi kuuza tena hadi arejeshwe.",
  "admin.resellers.dialog.statusNoteReactivate":
    "Muuzaji ataweza kuingia na kuuza tena mara moja.",
  "admin.resellers.dialog.attributionTitle": "Rekebisha sifa ya {name}",
  "admin.resellers.dialog.attributionNote":
    "Ni mwendeshaji anayetatua hili tu anayeweza kulibadilisha tena — badiliko hukaguliwa.",
  "admin.resellers.dialog.impersonateTitle": "Ingia kama {name}",
  "admin.resellers.dialog.impersonateNote":
    "Utaangalia Advo kama muuzaji huyu kwa dakika 15. Kikao chako cha msimamizi kinabaki salama — tumia ukanda wa dhahabu juu kurudi moja kwa moja.",
  "admin.resellers.dialog.confirm": "Endelea",
  "admin.resellers.dialog.cancel": "Ghairi",
  "admin.resellers.dialog.agentsError": "Imeshindwa kupata orodha ya mawakala.",

  // ── Resellers · create ───────────────────────────────────────────────────
  "admin.resellers.create.title": "Unda muuzaji",
  "admin.resellers.create.description":
    "Akaunti inaundwa ikiwa hai — mpe neno la siri la muda kwa njia salama na mwambie mmiliki alibadilishe.",
  "admin.resellers.create.businessName": "Jina la biashara",
  "admin.resellers.create.businessNamePlaceholder": "mf. Sinza HighSpeed WiFi",
  "admin.resellers.create.ownerName": "Jina kamili la mmiliki",
  "admin.resellers.create.email": "Barua pepe ya mmiliki",
  "admin.resellers.create.phone": "Simu ya mmiliki",
  "admin.resellers.create.phoneHint": "Simu ya Tanzania, mf. 0712 345 678",
  "admin.resellers.create.password": "Neno la siri la muda",
  "admin.resellers.create.passwordHint":
    "Angalau herufi 10. Mpe kwa njia salama.",
  "admin.resellers.create.referralCode": "Msimbo wa wakala",
  "admin.resellers.create.referralCodeHint":
    "Si lazima — mpe wakala sifa kwa kuleta muuzaji huyu.",
  "admin.resellers.create.submit": "Unda muuzaji",
  "admin.resellers.create.cancel": "Ghairi",
  "admin.resellers.create.success":
    "Muuzaji ameundwa. Mpe neno la siri la muda kwa njia salama.",
  "admin.resellers.create.openNew": "Fungua muuzaji mpya",

  // ── Resellers · detail ───────────────────────────────────────────────────
  "admin.resellers.detail.back": "Wauzaji wote",
  "admin.resellers.detail.notFound": "Muuzaji huyu hakupatikana.",
  "admin.resellers.detail.owner": "Mmiliki",
  "admin.resellers.detail.slug": "Slug",
  "admin.resellers.detail.source": "Alijiunga kupitia",
  "admin.resellers.detail.joined": "Alijiunga",
  "admin.resellers.detail.onboarding": "Hatua ya usajili",
  "admin.resellers.detail.onboardingHint":
    "Maendeleo ya usanidi, si aina ya akaunti",
  "admin.resellers.detail.role": "Aina ya akaunti",
  "admin.resellers.profile.role.admin": "Msimamizi",
  "admin.resellers.profile.role.reseller": "Muuzaji wa huduma (Reseller)",
  "admin.resellers.profile.role.agent": "Wakala wa mauzo (Agent)",
  "admin.resellers.profile.roleUnknown": "Aina isiyojulikana",
  "admin.resellers.onboarding.profile": "Taarifa za wasifu",
  "admin.resellers.onboarding.plan": "Kuchagua mpango",
  "admin.resellers.onboarding.site": "Kusanidi eneo",
  "admin.resellers.onboarding.device": "Inasubiri kifaa",
  "admin.resellers.onboarding.complete": "Usanidi umekamilika",
  "admin.resellers.onboarding.unknown": "Hatua isiyojulikana",
  "admin.resellers.detail.kpi.guestRevenue": "Mapato ya wageni",
  "admin.resellers.detail.kpi.guestRevenueHint": "Oda {count} zilizolipwa",
  "admin.resellers.detail.kpi.today": "Zilizokusanywa leo",
  "admin.resellers.detail.kpi.todayHint": "Oda {count} tangu usiku wa manane",
  "admin.resellers.detail.kpi.subscription": "Usajili uliolipwa",
  "admin.resellers.detail.kpi.subscriptionHint": "Ankara {count} zilizolipwa",
  "admin.resellers.detail.kpi.wallet": "Salio la pochi",
  "admin.resellers.detail.kpi.walletHint":
    "{pending} inasubiri · {reserved} imewekwa akiba",
  "admin.resellers.tab.profile": "Wasifu",
  "admin.resellers.tab.plan": "Mpango wa jukwaa",
  "admin.resellers.tab.devices": "Vifaa",
  "admin.resellers.tab.payments": "Malipo",
  "admin.resellers.tab.activity": "Shughuli",

  // ── Wauzaji · hali za usajili ────────────────────────────────────────────
  "admin.resellers.state.NONE": "Hakuna usajili",
  "admin.resellers.state.TRIALING": "Jaribio",
  "admin.resellers.state.ACTIVE": "Hai",
  "admin.resellers.state.PAST_DUE": "Imepitwa na muda wa malipo",
  "admin.resellers.state.EXPIRED": "Imeisha muda",
  "admin.resellers.state.SUSPENDED": "Imesimamishwa",
  "admin.resellers.state.CANCELLED": "Imeghairiwa",

  // ── Wauzaji · kuhariri taarifa za akaunti ────────────────────────────────
  "admin.resellers.edit.title": "Hariri taarifa za muuzaji",
  "admin.resellers.edit.description":
    "Rekebisha utambulisho wa biashara na mawasiliano ya mmiliki. Kila mabadiliko yanarekodiwa pamoja na sababu yako.",
  "admin.resellers.edit.businessName": "Jina la biashara",
  "admin.resellers.edit.ownerName": "Jina la mmiliki",
  "admin.resellers.edit.email": "Barua pepe ya mmiliki",
  "admin.resellers.edit.phone": "Simu ya mmiliki",
  "admin.resellers.edit.phoneHint":
    "Namba ya simu ya Tanzania, mfano 0712 345 678.",
  "admin.resellers.edit.emailVerified": "Barua pepe imethibitishwa",
  "admin.resellers.edit.emailVerifiedHint":
    "Weka alama hii tu baada ya kuthibitisha anwani kwa simu au kwa ujumbe kutoka kwayo.",
  "admin.resellers.edit.reasonPlaceholder":
    "mfano Mmiliki amerekebisha jina la duka na namba ya simu",
  "admin.resellers.edit.save": "Hifadhi mabadiliko",
  "admin.resellers.edit.saving": "Inahifadhi…",
  "admin.resellers.edit.close": "Funga",
  "admin.resellers.edit.success": "Taarifa zimebadilishwa.",

  // ── Wauzaji · kuhariri mpango wa jukwaa ──────────────────────────────────
  "admin.resellers.planEdit.action": "Badilisha mpango",
  "admin.resellers.planEdit.title": "Badilisha mpango wa jukwaa",
  "admin.resellers.planEdit.description":
    "Hamishia muuzaji huyu kwenye mpango mwingine, rekebisha hali au kipindi chake, au toa kikomo maalum. Uuzaji unakoma mara moja ikiwa hali mpya haiwezi kuuza.",
  "admin.resellers.planEdit.plan": "Mpango wa jukwaa",
  "admin.resellers.planEdit.planNone": "Hakuna mpango uliounganishwa",
  "admin.resellers.planEdit.planHint":
    "Mipango iliyochapishwa pekee inaweza kuuzwa; mpango uliokwisha unganishwa unaendelea kuonekana.",
  "admin.resellers.planEdit.state": "Hali ya usajili",
  "admin.resellers.planEdit.stateHint":
    "Hai au Jaribio pekee zinaweza kuuza. Hali ya kuchelewa na kuisha muda hukokotolewa kutoka kipindi.",
  "admin.resellers.planEdit.suspendedReason": "Imesimamishwa kwa sababu",
  "admin.resellers.planEdit.suspendedReasonPlaceholder":
    "Inaonyeshwa kwa muuzaji",
  "admin.resellers.planEdit.periodStart": "Kipindi kinaanza",
  "admin.resellers.planEdit.periodEnd": "Kipindi kinaisha",
  "admin.resellers.planEdit.periodHint":
    "Tarehe zinasomwa kwa saa za Dar es Salaam. Kuhifadhi huweka kipindi kwenye mipaka ya siku hizo, na tarehe ya mwisho huweka mpango hai siku nzima.",
  "admin.resellers.planEdit.trialUsed": "Jaribio limeshatumika",
  "admin.resellers.planEdit.trialUsedHint":
    "Ondoa alama ili muuzaji huyu aanze jaribio tena.",
  "admin.resellers.planEdit.overrides": "Vikomo maalum",
  "admin.resellers.planEdit.overridesHint":
    "Acha sehemu wazi kufuata mpango. Thamani inabadilisha kikomo cha mpango kwa muuzaji huyu pekee.",
  "admin.resellers.planEdit.overridePlaceholder": "Kutoka mpango",
  "admin.resellers.planEdit.reasonPlaceholder":
    "mfano Amelipa miezi 3 kwa benki, kumbukumbu 88213",
  "admin.resellers.planEdit.save": "Hifadhi mpango",
  "admin.resellers.planEdit.saving": "Inahifadhi…",
  "admin.resellers.planEdit.close": "Funga",
  "admin.resellers.planEdit.success": "Mpango wa jukwaa umebadilishwa.",

  // ── Resellers · profile tab ──────────────────────────────────────────────
  "admin.resellers.profile.title": "Wasifu wa muuzaji",
  "admin.resellers.profile.description":
    "Utambulisho, mawasiliano na aliyemleta",
  "admin.resellers.profile.contact": "Mawasiliano",
  "admin.resellers.profile.verified": "Barua pepe imethibitishwa",
  "admin.resellers.profile.unverified": "Barua pepe haijathibitishwa",
  "admin.resellers.profile.mfa": "Uthibitisho wa hatua mbili",
  "admin.resellers.profile.mfaOn": "Umewashwa",
  "admin.resellers.profile.mfaOff": "Haujawashwa",
  "admin.resellers.profile.attribution": "Aliyeleta",
  "admin.resellers.profile.attributionNone":
    "Alijiunga moja kwa moja — hakuna wakala",
  "admin.resellers.profile.limits": "Mipaka ya mpango",
  "admin.resellers.profile.entitlements": "Haki zilizoruhusiwa",
  "admin.resellers.profile.customers": "Wateja",
  "admin.resellers.profile.orders": "Oda",
  "admin.resellers.profile.packages": "Vifurushi",

  // ── Resellers · plan tab ─────────────────────────────────────────────────
  "admin.resellers.plan.title": "Usajili na mpango",
  "admin.resellers.plan.description": "Kile muuzaji huyu analipia",
  "admin.resellers.plan.none":
    "Hakuna mpango uliounganishwa na muuzaji huyu bado.",
  "admin.resellers.plan.state": "Hali",
  "admin.resellers.plan.period": "Kipindi cha sasa",
  "admin.resellers.plan.periodValue": "{start} → {end}",
  "admin.resellers.plan.trial": "Jaribio lilitumika",
  "admin.resellers.plan.price": "Bei",
  "admin.resellers.plan.billingCycle": "Mzunguko wa malipo",
  "admin.resellers.plan.period_days": "siku {days}",
  "admin.resellers.plan.maxSites": "Maeneo ya juu",
  "admin.resellers.plan.maxDevices": "Vifaa vya juu",
  "admin.resellers.plan.maxPackages": "Vifurushi vya juu kwa eneo",
  "admin.resellers.plan.unlimited": "Bila kikomo",
  "admin.resellers.plan.yes": "Ndiyo",
  "admin.resellers.plan.no": "Hapana",
  "admin.resellers.plan.sourcePlan": "Inafuata vikomo vya mpango wenyewe",
  "admin.resellers.plan.sourceCustom":
    "Vikomo maalum vimewekwa kwa muuzaji huyu",
  "admin.resellers.plan.invoices": "Ankara za usajili",
  "admin.resellers.plan.invoicesDescription": "Malipo ya mpango na hali yao",
  "admin.resellers.plan.invoicesEmpty": "Hakuna ankara bado.",
  "admin.resellers.plan.suspendedReason": "Imesimamishwa kwa sababu",
  "admin.resellers.col.invoice": "Ankara",
  "admin.resellers.col.amount": "Kiasi",
  "admin.resellers.col.period": "Kipindi",
  "admin.resellers.col.paidAt": "Ilipwa",

  // ── Resellers · devices tab ──────────────────────────────────────────────
  "admin.resellers.devices.title": "Maeneo na vifaa",
  "admin.resellers.devices.description": "maeneo {sites} · vifaa {devices}",
  "admin.resellers.devices.sites": "Maeneo",
  "admin.resellers.devices.sitesEmpty":
    "Hakuna eneo bado. Muuzaji hajaandaa eneo lolote.",
  "admin.resellers.devices.list": "Vifaa",
  "admin.resellers.devices.empty":
    "Hakuna kifaa kilichosajiliwa kwa muuzaji huyu.",
  "admin.resellers.col.site": "Eneo",
  "admin.resellers.col.location": "Mahali",
  "admin.resellers.col.devices": "Vifaa",
  "admin.resellers.col.controller": "Kidhibiti",
  "admin.resellers.col.mac": "MAC",
  "admin.resellers.col.model": "Modeli",
  "admin.resellers.col.firmware": "Firmware",
  "admin.resellers.col.lastSeen": "Ilionekana mwisho",
  "admin.resellers.devices.never": "Kamwe",
  "admin.resellers.devices.unmapped": "Haijaunganishwa",
  "admin.resellers.devices.online": "Ipo mtandaoni",

  // ── Resellers · payments tab ─────────────────────────────────────────────
  "admin.resellers.payments.title": "Historia ya malipo",
  "admin.resellers.payments.description":
    "Malipo ya wageni, ankara za usajili na malipo ya kutolewa",
  "admin.resellers.payments.orders": "Oda za wageni",
  "admin.resellers.payments.ordersEmpty": "Hakuna oda za wageni bado.",
  "admin.resellers.payments.withdrawals": "Malipo yaliyotolewa",
  "admin.resellers.payments.withdrawalsEmpty": "Hakuna malipo yaliyoombwa.",
  "admin.resellers.col.order": "Oda",
  "admin.resellers.col.purpose": "Madhumuni",
  "admin.resellers.col.customer": "Mteja",
  "admin.resellers.col.payment": "Malipo",
  "admin.resellers.col.fulfillment": "Utekelezaji",
  "admin.resellers.col.withdrawal": "Malipo",
  "admin.resellers.col.destination": "Mnufaika",
  "admin.resellers.payments.walkIn": "Amejia papo hapo",

  // ── Resellers · activity tab ─────────────────────────────────────────────
  "admin.resellers.activity.title": "Shughuli na ukaguzi",
  "admin.resellers.activity.description":
    "Kila tendo la msimamizi lililorekodiwa kwa muuzaji huyu",
  "admin.resellers.activity.empty":
    "Hakuna shughuli iliyorekodiwa kwa muuzaji huyu bado.",
  "admin.resellers.activity.col.action": "Tendo",
  "admin.resellers.activity.col.actor": "Aliyetenda",
  "admin.resellers.activity.col.reason": "Sababu",
  "admin.resellers.activity.col.when": "Muda",
  "admin.resellers.activity.system": "mfumo",

  // ── Impersonation ────────────────────────────────────────────────────────
  "admin.impersonation.banner": "Umeingia kama {name}",
  "admin.impersonation.bannerHint":
    "Msimamizi {admin} · alianza {when}. Matendo yanarekodiwa kwenye kumbukumbu ya ukaguzi.",
  "admin.impersonation.exit": "Ondoka urudi kama Msimamizi",
  "admin.impersonation.exiting": "Inarudi…",
  "admin.impersonation.started": "Sasa unafanya kazi kama {name}.",

  // ── Agents · list ────────────────────────────────────────────────────────
  "admin.agents.eyebrow": "Washirika · Mawakala",
  "admin.agents.title": "Mawakala",
  "admin.agents.description":
    "Kila wakala anayewaleta wauzaji kwenye Advo. Fungua mmoja kuona wale aliowaleta, alichopata na kinachosubiri — au ingia kama wakala kumsaidia moja kwa moja.",
  "admin.agents.action.create": "Wakala mpya",
  "admin.agents.action.open": "Fungua",
  "admin.agents.count": "Mawakala {count}",
  "admin.agents.search.placeholder":
    "Tafuta jina, barua pepe au msimbo wa rufaa",
  "admin.agents.search.label": "Tafuta mawakala",
  "admin.agents.filter.all": "Wote",
  "admin.agents.filter.active": "Hai",
  "admin.agents.filter.suspended": "Imesimamishwa",
  "admin.agents.kpi.total": "Jumla ya mawakala",
  "admin.agents.kpi.totalHint": "{suspended} wamesimamishwa",
  "admin.agents.kpi.active": "Hai",
  "admin.agents.kpi.activeHint": "Wanaruhusiwa kualika na kupata kamisheni",
  "admin.agents.kpi.referrals": "Wauzaji walioletwa",
  "admin.agents.kpi.referralsHint": "{active} bado wanafanya biashara",
  "admin.agents.kpi.earned": "Kamisheni iliyowekwa",
  "admin.agents.kpi.earnedHint": "Malimbikizo {count} yamerekodiwa",
  "admin.agents.empty": "Hakuna wakala anayelingana na mwonekano huu.",
  "admin.agents.emptyHint":
    "Badilisha utafutaji au kichujio, au unda wakala kuanza.",
  "admin.agents.emptyNone": "Hakuna mawakala bado.",
  "admin.agents.emptyNoneHint":
    "Unda wakala wa kwanza kuanza kujenga mtandao wa washirika.",
  "admin.agents.col.agent": "Wakala",
  "admin.agents.col.code": "Msimbo wa rufaa",
  "admin.agents.col.status": "Hali",
  "admin.agents.col.referrals": "Wauzaji walioletwa",
  "admin.agents.col.leads": "Wateja",
  "admin.agents.col.earned": "Kamisheni",
  "admin.agents.col.joined": "Alijiunga",
  "admin.agents.network": "{referrals} walioletwa · wateja {leads}",
  "admin.agents.earned.none": "Hakuna kilichopatikana bado",
  "admin.agents.action.suspend": "Simamisha",
  "admin.agents.action.reactivate": "Rejesha",
  "admin.agents.action.impersonate": "Ingia kama",
  "admin.agents.create.title": "Unda wakala",
  "admin.agents.create.description":
    "Akaunti inaundwa ikiwa hai — mpe neno la siri la muda kwa njia salama. Wakala hapati kamisheni hadi uweke sera ya kamisheni.",
  "admin.agents.create.name": "Jina kamili",
  "admin.agents.create.email": "Barua pepe",
  "admin.agents.create.phone": "Simu",
  "admin.agents.create.phoneHint": "Simu ya Tanzania, mf. 0712 345 678",
  "admin.agents.create.referralCode": "Msimbo wa rufaa",
  "admin.agents.create.referralCodePlaceholder": "mf. NEEMA01",
  "admin.agents.create.referralCodeHint":
    "Herufi kubwa, tarakimu, kistari au mstari chini. Wauzaji wanaandika huu kumpa sifa wakala.",
  "admin.agents.create.password": "Neno la siri la muda",
  "admin.agents.create.passwordHint": "Angalau herufi 10. Mpe kwa njia salama.",
  "admin.agents.create.submit": "Unda wakala",
  "admin.agents.create.cancel": "Ghairi",
  "admin.agents.create.success":
    "Wakala ameundwa. Mpe neno la siri la muda kwa njia salama.",
  "admin.agents.create.openNew": "Fungua wakala mpya",

  // ── Agents · detail ──────────────────────────────────────────────────────
  "admin.agents.detail.back": "Mawakala wote",
  "admin.agents.detail.notFound": "Wakala huyu hakupatikana.",
  "admin.agents.detail.kpi.credited": "Kamisheni iliyowekwa",
  "admin.agents.detail.kpi.creditedHint": "Malimbikizo {count} yamerekodiwa",
  "admin.agents.detail.kpi.paid": "Kamisheni iliyolipwa",
  "admin.agents.detail.kpi.paidHint": "Malimbikizo {count} yamelipwa",
  "admin.agents.detail.kpi.wallet": "Salio la pochi",
  "admin.agents.detail.kpi.walletHint":
    "{pending} inasubiri · {reserved} imehifadhiwa",
  "admin.agents.detail.kpi.referrals": "Wauzaji walioletwa",
  "admin.agents.detail.kpi.referralsHint": "{active} bado wanafanya biashara",
  "admin.agents.tab.profile": "Wasifu",
  "admin.agents.tab.referrals": "Walioletwa",
  "admin.agents.tab.commissions": "Kamisheni",
  "admin.agents.tab.leads": "Wateja",
  "admin.agents.tab.activity": "Shughuli",
  "admin.agents.profile.title": "Wasifu wa wakala",
  "admin.agents.profile.description":
    "Utambulisho, mawasiliano na hali ya akaunti",
  "admin.agents.profile.referralCode": "Msimbo wa rufaa",
  "admin.agents.profile.contact": "Mawasiliano",
  "admin.agents.profile.verified": "Barua pepe imethibitishwa",
  "admin.agents.profile.unverified": "Barua pepe haijathibitishwa",
  "admin.agents.profile.mfa": "Uthibitisho wa hatua mbili",
  "admin.agents.profile.mfaOn": "Umewashwa",
  "admin.agents.profile.mfaOff": "Haujawashwa",
  "admin.agents.profile.joined": "Alijiunga",
  "admin.agents.profile.counts": "Mtandao",
  "admin.agents.profile.invitations": "Mialiko iliyotumwa",
  "admin.agents.profile.policies": "Sera za kamisheni",
  "admin.agents.profile.wallet": "Pochi",
  "admin.agents.profile.walletAvailable": "Inapatikana",
  "admin.agents.profile.walletPending": "Inasubiri",
  "admin.agents.profile.walletReserved": "Imehifadhiwa kwa malipo",
  "admin.agents.referrals.title": "Wauzaji walioletwa",
  "admin.agents.referrals.description":
    "Kila muuzaji ambaye wakala huyu anapewa sifa",
  "admin.agents.referrals.empty":
    "Wakala huyu hajapewa sifa ya muuzaji yeyote bado.",
  "admin.agents.referrals.source": "Chanzo",
  "admin.agents.col.business": "Biashara",
  "admin.agents.col.subscription": "Usajili",
  "admin.agents.col.since": "Sifa tangu",
  "admin.agents.col.orders": "Oda",
  "admin.agents.commissions.title": "Leja ya kamisheni",
  "admin.agents.commissions.description":
    "Malimbikizo yaliyopatikana kutoka kwa wauzaji walioletwa",
  "admin.agents.commissions.empty":
    "Hakuna kamisheni iliyolimbikizwa kwa wakala huyu bado.",
  "admin.agents.commissions.policies": "Sera zinazotumika",
  "admin.agents.commissions.policiesEmpty":
    "Hakuna sera ya kamisheni inayomhusu wakala huyu.",
  "admin.agents.commissions.policyGlobal": "Mawakala wote",
  "admin.agents.col.reseller": "Muuzaji",
  "admin.agents.col.trigger": "Kichocheo",
  "admin.agents.col.base": "Msingi unaostahili",
  "admin.agents.col.commission": "Kamisheni",
  "admin.agents.col.state": "Hali",
  "admin.agents.col.availableAt": "Inapatikana",
  "admin.agents.col.policy": "Sera",
  "admin.agents.col.mode": "Namna",
  "admin.agents.col.rate": "Kiwango",
  "admin.agents.col.effective": "Inaanza",
  "admin.agents.mode.FIXED": "Kiasi maalum",
  "admin.agents.mode.PERCENTAGE": "Asilimia",
  "admin.agents.leads.title": "Wateja",
  "admin.agents.leads.description":
    "Wateja waliokaribishwa na wakala kwenye Advo",
  "admin.agents.leads.empty": "Wakala huyu hajamkaribisha mtu yeyote bado.",
  "admin.agents.col.contact": "Mawasiliano",
  "admin.agents.col.invitedAt": "Alikaribishwa",
  "admin.agents.col.expires": "Mwaliko unaisha",
  "admin.agents.leads.expired": "Umeisha",
  "admin.agents.leads.accepted": "Umekubaliwa {when}",
  "admin.agents.activity.title": "Shughuli & ukaguzi",
  "admin.agents.activity.description":
    "Kila tendo la mwendeshaji lililorekodiwa kwa wakala huyu",
  "admin.agents.activity.empty":
    "Hakuna shughuli iliyorekodiwa kwa wakala huyu bado.",
  "admin.agents.col.action": "Tendo",
  "admin.agents.col.actor": "Mtekelezaji",
  "admin.agents.col.reason": "Sababu",
  "admin.agents.col.when": "Lini",

  // ── Agents · operator dialog ─────────────────────────────────────────────
  "admin.agents.dialog.statusTitleSuspend": "Simamisha {name}",
  "admin.agents.dialog.statusTitleReactivate": "Rejesha {name}",
  "admin.agents.dialog.statusNoteSuspend":
    "Vikao vinavyotumika vinakatwa na wakala hawezi kualika wauzaji tena hadi arejeshwe.",
  "admin.agents.dialog.statusNoteReactivate":
    "Wakala ataweza kuingia na kualika wauzaji tena mara moja.",
  "admin.agents.dialog.impersonateTitle": "Ingia kama {name}",
  "admin.agents.dialog.impersonateNote":
    "Utaangalia Advo kama wakala huyu kwa dakika 15. Kikao chako cha msimamizi kinabaki salama — tumia ukanda wa dhahabu juu kurudi moja kwa moja.",

  // ── Campaigns · list ─────────────────────────────────────────────────────
  "admin.campaigns.eyebrow": "Portal ya mgeni · Matangazo",
  "admin.campaigns.title": "Kampeni za matangazo",
  "admin.campaigns.description":
    "Nafasi ya udhamini huonekana tu kampeni inayoendelea inapostahili. Unda moja hapa; mpango huamua kama nafasi inaweza kuonekana kabisa, na muuzaji huamua kama imewashwa kwenye tovuti yake.",
  "admin.campaigns.action.create": "Kampeni mpya",
  "admin.campaigns.action.activate": "Anzisha",
  "admin.campaigns.action.pause": "Simamisha kwa muda",
  "admin.campaigns.action.end": "Maliza kampeni",
  "admin.campaigns.kpi.total": "Kampeni",
  "admin.campaigns.kpi.totalHint": "Kampeni zote kwenye jukwaa",
  "admin.campaigns.kpi.active": "Zinazoendelea",
  "admin.campaigns.kpi.activeHint": "Zinazostahili kuonyeshwa sasa",
  "admin.campaigns.kpi.draft": "Rasimu",
  "admin.campaigns.kpi.draftHint": "Zilizoundwa lakini bado hazijaanza",
  "admin.campaigns.kpi.banner": "Bango la mwanzo",
  "admin.campaigns.kpi.bannerHint": "Kampeni zinazojumuisha bango la mwanzo",
  "admin.campaigns.search.title": "Tafuta kampeni",
  "admin.campaigns.search.label": "Tafuta kampeni",
  "admin.campaigns.search.placeholder": "Tafuta jina, biashara au kichwa",
  "admin.campaigns.emptyNone": "Hakuna kampeni bado.",
  "admin.campaigns.empty": "Hakuna kampeni inayolingana na utafutaji huu.",
  "admin.campaigns.emptyHint":
    "Nafasi isiyo na kampeni inayostahili hubaki ikiwa imefichwa badala ya kuonyesha kadi tupu.",
  "admin.campaigns.status.active": "Inaendelea",
  "admin.campaigns.status.draft": "Rasimu",
  "admin.campaigns.status.paused": "Imesimamishwa",
  "admin.campaigns.status.ended": "Imemalizika",
  "admin.campaigns.placement.banner": "Bango la mwanzo",
  "admin.campaigns.placement.explore": "Umeunganishwa · Gundua",
  "admin.campaigns.audience.everyone": "Kila mtu",
  "admin.campaigns.audience.targeted": "Wauzaji {resellers} · tovuti {sites}",
  "admin.campaigns.schedule.always": "Inaendelea kila wakati",
  "admin.campaigns.schedule.notStarted":
    "Bado haijaanza — itaanza {when}. Hakuna kinachoonyeshwa hadi wakati huo.",
  "admin.campaigns.theme.cafe": "Mkahawa",
  "admin.campaigns.theme.tech": "Teknolojia",
  "admin.campaigns.theme.style": "Muonekano",
  "admin.campaigns.dialog.endTitle": "Maliza “{name}”",
  "admin.campaigns.dialog.activateTitle": "Anzisha “{name}”",
  "admin.campaigns.dialog.pauseTitle": "Simamisha “{name}”",
  "admin.campaigns.dialog.endNote":
    "Kumaliza huizuia kampeni kila mahali na huhifadhi kumbukumbu ya uwasilishaji. Haiwezi kurejeshwa.",
  "admin.campaigns.dialog.activateNote":
    "Kampeni itastahili kuonyeshwa popote nafasi inapoonekana.",
  "admin.campaigns.dialog.pauseNote":
    "Wageni wataacha kuona kampeni hii mara moja; ubunifu wake unahifadhiwa.",
  "admin.campaigns.dialog.reason": "Sababu",
  "admin.campaigns.dialog.reasonPlaceholder":
    "Kwa nini unafanya mabadiliko haya?",
  "admin.campaigns.dialog.reasonHint":
    "Huhifadhiwa kwenye kumbukumbu ya ukaguzi pamoja na akaunti yako.",
  "admin.campaigns.form.titleCreate": "Unda kampeni",
  "admin.campaigns.form.titleEdit": "Hariri “{name}”",
  "admin.campaigns.form.description":
    "Sehemu zilizohakikiwa pekee huhifadhiwa; portal huunda mpangilio, hivyo kampeni haiwezi kuingiza muundo.",
  "admin.campaigns.form.successCreate": "Kampeni imeundwa.",
  "admin.campaigns.form.successEdit": "Kampeni imesasishwa.",
  "admin.campaigns.form.submitCreate": "Unda kampeni",
  "admin.campaigns.form.submitEdit": "Hifadhi mabadiliko",
  "admin.campaigns.form.section.campaign": "Kampeni",
  "admin.campaigns.form.section.creative": "Ubunifu",
  "admin.campaigns.form.section.audience": "Hadhira",
  "admin.campaigns.form.section.schedule": "Ratiba",
  "admin.campaigns.form.name": "Jina la kampeni",
  "admin.campaigns.form.status": "Hali",
  "admin.campaigns.form.placements": "Nafasi",
  "admin.campaigns.form.placementsHint":
    "Chagua angalau moja. Mpango bado una neno la mwisho kwa kila nafasi.",
  "admin.campaigns.form.business": "Biashara",
  "admin.campaigns.form.headline": "Kichwa",
  "admin.campaigns.form.body": "Mstari wa maelezo",
  "admin.campaigns.form.imageUrl": "Picha ya tangazo (si lazima)",
  "admin.campaigns.form.image.drop": "Dondosha bango au chagua faili",
  "admin.campaigns.form.image.uploading": "Inapakia na kuboresha…",
  "admin.campaigns.form.image.replace": "Badilisha",
  "admin.campaigns.form.image.remove": "Ondoa",
  "admin.campaigns.form.image.uploadFailed":
    "Imeshindikana kupakia picha hiyo. Jaribu tena.",
  "admin.campaigns.form.image.previewAlt": "Muonekano wa picha ya kampeni",
  "admin.campaigns.form.image.saved":
    "Picha hii itaonekana kwenye nafasi ya tangazo kwenye portal ya mgeni.",
  "admin.campaigns.form.image.compressNote":
    "Ukubwa wowote hadi 6 MB. Seva hubadilisha picha kuwa WebP na kuiweka hadi pikseli 1600, hivyo faili inakuwa ndogo zaidi bila kupoteza ubora unaoonekana — picha iliyo pana kuliko urefu inafaa zaidi kwenye nafasi zote mbili.",
  "admin.campaigns.form.image.urlFallback":
    "Tumia picha iliyopo tayari mahali pengine",
  "admin.campaigns.form.phone": "Namba ya simu au WhatsApp (si lazima)",
  "admin.campaigns.form.url": "Kiungo cha wavuti au ofa (si lazima)",
  "admin.campaigns.form.cta": "Kitendo cha wito",
  "admin.campaigns.form.theme": "Muonekano",
  "admin.campaigns.form.audienceHint":
    "Acha wazi kuwafikia kila mtu. Vitambulisho huwekwa kama orodha iliyotenganishwa kwa koma.",
  "admin.campaigns.form.resellerIds": "Vitambulisho vya wauzaji (si lazima)",
  "admin.campaigns.form.siteIds": "Vitambulisho vya tovuti (si lazima)",
  "admin.campaigns.form.startsAt": "Huanza",
  "admin.campaigns.form.endsAt": "Huisha",

  // ── Promotion requests · admin overview ──────────────────────────────────
  "admin.promotions.eyebrow": "Portal ya mgeni · Maombi ya matangazo",
  "admin.promotions.title": "Maombi ya matangazo",
  "admin.promotions.description":
    "Maombi ya matangazo kutoka kwa wateja, yanayoelekezwa kwa wauzaji wao. Ona yaliyofanikiwa kuwa bango lililolipwa, yaliyoshindikana, na kwa nini.",
  "admin.promotions.state.NEW": "Mpya",
  "admin.promotions.state.CONTACTED": "Imewasiliana",
  "admin.promotions.state.COMPLETED": "Imekamilika",
  "admin.promotions.state.REJECTED": "Imekataliwa",
  "admin.promotions.state.VOID": "Batili",
  "admin.promotions.kpi.hint.NEW": "Inasubiri muuzaji",
  "admin.promotions.kpi.hint.CONTACTED": "Muuzaji amewasiliana",
  "admin.promotions.kpi.hint.COMPLETED": "Mteja amelipa",
  "admin.promotions.kpi.hint.REJECTED": "Haijafanikiwa",
  "admin.promotions.kpi.hint.VOID": "Batili au imeghairiwa",
  "admin.promotions.search.title": "Tafuta ombi",
  "admin.promotions.search.label": "Tafuta maombi",
  "admin.promotions.search.placeholder":
    "Tafuta biashara, mawasiliano, eneo au ofa",
  "admin.promotions.filter.label": "Chuja kwa hali",
  "admin.promotions.filter.all": "Hali zote",
  "admin.promotions.emptyNone": "Hakuna maombi ya matangazo bado.",
  "admin.promotions.empty": "Hakuna maombi yanayolingana na chujio hili.",
  "admin.promotions.emptyHint":
    "Mteja anapoomba kutangaza kwenye portal ya muuzaji, ombi linaonekana hapa.",
  "admin.promotions.received": "Imepokelewa",
  "admin.promotions.reason": "Sababu",
  "admin.promotions.action.contacted": "Weka imewasiliana",
  "admin.promotions.action.completed": "Weka imekamilika",
  "admin.promotions.action.convert": "Geuza kuwa kampeni",
  "admin.promotions.action.rejected": "Kataa",
  "admin.promotions.action.void": "Batilisha",
  "admin.promotions.convert.title": "Geuza “{business}” kuwa kampeni",
  "admin.promotions.convert.description":
    "Hii inaunda mtangazaji (au inatumia aliyepo kwa simu hiyo) na rasimu ya kampeni kwa kituo unachochagua.",
  "admin.promotions.convert.channel": "Kituo",
  "admin.promotions.convert.product": "Bidhaa",
  "admin.promotions.convert.noProduct": "Hakuna bidhaa inayouza muda huu",
  "admin.promotions.convert.priceMatch":
    "Bei ya katalogi {price} inalingana na aliyonukuliwa mgeni.",
  "admin.promotions.convert.priceChanged":
    "Mgeni alinukuliwa {quoted}; bidhaa hii inauzwa {price}.",
  "admin.promotions.convert.acknowledge": "Nimethibitisha bei mpya na mgeni.",
  "admin.promotions.convert.noRate":
    "Hakuna bidhaa hai kwenye kituo hiki inayouza muda wa lead. Ongeza bei kwenye Ads pricing au chagua kituo kingine.",
  "admin.promotions.convert.note":
    "Kampeni huanza kama rasimu. Rekodi malipo yake, kisha uianzishe; hakuna kinachotozwa hapa.",
  "admin.promotions.convert.confirm": "Unda rasimu ya kampeni",
  "admin.promotions.convert.success":
    "“{business}” imegeuzwa. Rekodi malipo, kisha uanzishe rasimu ya kampeni.",
  "admin.promotions.dialog.rejectTitle": "Kataa “{name}”",
  "admin.promotions.dialog.voidTitle": "Batilisha “{name}”",
  "admin.promotions.dialog.reason": "Sababu",
  "admin.promotions.dialog.reasonPlaceholder": "Kwa nini ombi hili linafungwa?",
  "admin.promotions.dialog.reasonHint":
    "Sababu inahifadhiwa ili muhtasari uonyeshe kwa nini ombi hili halikufanikiwa.",

  // ── Plans · list ─────────────────────────────────────────────────────────
  "admin.plans.eyebrow": "Jukwaa · Mipango",
  "admin.plans.title": "Mipango ya jukwaa",
  "admin.plans.description":
    "Bei ni uamuzi wa biashara — hakuna mpango hadi uunde mmoja. Kuhariri mpango wenye wateja huzaa toleo jipya, hivyo hakuna anayebadilishiwa bei bila kujua.",
  "admin.plans.action.create": "Mpango mpya",
  "admin.plans.count": "Mipango {count}",
  "admin.plans.codeCount": "Misimbo {count}",
  "admin.plans.search.title": "Tafuta mpango",
  "admin.plans.search.placeholder": "Tafuta jina, msimbo au bei",
  "admin.plans.search.label": "Tafuta mipango",
  "admin.plans.filter.all": "Yote",
  "admin.plans.filter.active": "Inauzwa",
  "admin.plans.filter.archived": "Iliyowekwa kando",
  "admin.plans.filter.demo": "Onyesho",
  "admin.plans.kpi.total": "Jumla ya mipango",
  "admin.plans.kpi.totalHint": "Kwenye misimbo {codes} ya mipango",
  "admin.plans.kpi.active": "Inauzwa",
  "admin.plans.kpi.activeHint": "Wauzaji wanaweza kujiunga na hii sasa",
  "admin.plans.kpi.subscribers": "Wateja",
  "admin.plans.kpi.subscribersHint": "Kwenye mipango {plans} yenye wateja",
  "admin.plans.kpi.revenue": "Mapato ya usajili",
  "admin.plans.kpi.revenueHint": "Ankara {count} zilizolipwa",
  "admin.plans.empty": "Hakuna mpango unayelingana na mwonekano huu.",
  "admin.plans.emptyHint":
    "Badilisha utafutaji au kichujio, au unda mpango kuanza.",
  "admin.plans.emptyNone": "Hakuna mipango bado.",
  "admin.plans.emptyNoneHint":
    "Wauzaji hawawezi kujiunga hadi mpango mmoja uwepo.",
  "admin.plans.version": "v{version}",
  "admin.plans.versionsCount": "Matoleo {count}",
  "admin.plans.current": "Ya sasa",
  "admin.plans.perPeriod": "{price} / siku {days}",
  "admin.plans.trial.days": "Majaribio ya siku {days}",
  "admin.plans.trial.none": "Hakuna majaribio",
  "admin.plans.limit.sites": "Maeneo {count}",
  "admin.plans.limit.devices": "Vifaa {count}",
  "admin.plans.limit.packages": "Vifurushi {count}",
  "admin.plans.metric.subscribers": "Wateja",
  "admin.plans.metric.revenue": "Mapato yaliyolipwa",
  "admin.plans.metric.invoices": "Ankara zilizolipwa",
  "admin.plans.metric.sites": "Maeneo",
  "admin.plans.metric.devices": "Vifaa",
  "admin.plans.history.title": "Historia ya matoleo",
  "admin.plans.history.toggle": "Onyesha matoleo ya zamani",
  "admin.plans.history.hide": "Ficha matoleo ya zamani",
  "admin.plans.history.empty": "Hakuna matoleo ya zamani.",
  "admin.plans.action.edit": "Hariri",
  "admin.plans.action.archive": "Weka kando",
  "admin.plans.action.reactivate": "Rudisha kuuzwa",
  "admin.plans.action.delete": "Futa",
  "admin.plans.badge.demo": "ONYESHO",
  "admin.plans.badge.archived": "KANDO",
  "admin.plans.badge.active": "INAUZWA",

  // ── Plans · create & edit form ───────────────────────────────────────────
  "admin.plans.form.titleCreate": "Unda mpango",
  "admin.plans.form.titleEdit": "Hariri {name}",
  "admin.plans.form.descriptionCreate":
    "Hatua nne fupi. Mpango unaanza kuuzwa ukimaliza — wateja walio kwenye majaribio wanabaki na mipaka waliyoanza nayo hadi uishe.",
  "admin.plans.form.descriptionEdit":
    "Mabadiliko hapa hubadilisha masharti ya toleo hili. Wateja waliopo wanabaki na waliyojisajili nayo.",
  "admin.plans.form.step.identity": "Utambulisho",
  "admin.plans.form.step.pricing": "Bei",
  "admin.plans.form.step.features": "Vipengele",
  "admin.plans.form.step.launch": "Kagua",
  "admin.plans.form.step.of": "Hatua {current} kati ya {total}",
  "admin.plans.form.step.next": "Endelea",
  "admin.plans.form.step.back": "Rudi",
  "admin.plans.form.step.identityLead":
    "Peana jina la mpango na uuweke kwenye katalogi.",
  "admin.plans.form.step.pricingLead":
    "Bei ambayo msambazaji analipa, na muda wa kila malipo.",
  "admin.plans.form.step.featuresLead":
    "Kile portal inaruhusu kwenye mpango huu.",
  "admin.plans.form.step.launchLead":
    "Majaribio, alama za katalogi, na mtazamo wa mwisho kabla ya kuhifadhi.",
  "admin.plans.form.previewTitle": "Wauzaji wataona nini",
  "admin.plans.form.previewEmpty": "Mpango usio na jina",
  "admin.plans.form.previewHint":
    "Kadi hii inabadilika unapoandika — hivi ndivyo mpango unaonekana kwenye katalogi ya wauzaji.",
  "admin.plans.form.reviewTitle": "Kagua masharti",
  "admin.plans.form.reviewHint":
    "Haya ni masharti ambayo toleo hili litabeba.",
  "admin.plans.form.catalogPlacement": "Mahali kwenye katalogi",
  "admin.plans.form.descriptionPlaceholder":
    "Mstari mmoja ambao wauzaji wanasoma kwa haraka.",
  "admin.plans.form.section.identity": "Utambulisho",
  "admin.plans.form.section.pricing": "Bei",
  "admin.plans.form.section.limits": "Wauzaji wanapata nini",
  "admin.plans.form.section.trial": "Majaribio na uainishaji",
  "admin.plans.form.code": "Msimbo wa mpango",
  "admin.plans.form.codeHint":
    "Herufi ndogo, tarakimu na kistari. Kutumia msimbo tena huzaa toleo linalofuata.",
  "admin.plans.form.codePlaceholder": "mf. basic",
  "admin.plans.form.name": "Jina la kuonyesha",
  "admin.plans.form.namePlaceholder": "mf. Basic",
  "admin.plans.form.price": "Bei kwa kipindi",
  "admin.plans.form.priceHint": "Shilingi nzima, bila desimali.",
  "admin.plans.form.periodDays": "Kipindi cha malipo",
  "admin.plans.form.periodDaysHint": "Siku ambazo kila malipo yanashughulikia.",
  "admin.plans.form.descriptionLabel": "Maelezo",
  "admin.plans.form.descriptionHint":
    "Huonyeshwa kwa wauzaji popote mpango unapotolewa.",
  "admin.plans.form.maxSites": "Maeneo ya juu",
  "admin.plans.form.maxDevices": "Vifaa vya juu",
  "admin.plans.form.maxPackages": "Vifurushi vya juu",
  "admin.plans.form.trialEligible": "Toa majaribio ya bure",
  "admin.plans.form.trialDays": "Urefu wa majaribio",
  "admin.plans.form.trialDaysHint": "Inatumika tu pale majaribio yanapotolewa.",
  "admin.plans.form.isDemo": "Mpango wa onyesho (si bei halisi)",
  "admin.plans.form.isDemoHint":
    "Mipango ya onyesho haijumuishwi kwenye ripoti za uzalishaji.",
  "admin.plans.form.preview": "Wauzaji wanalipa {price} kila siku {days}",
  "admin.plans.form.willReplace":
    "Hakuna kinachotumia mpango huu bado, hivyo kuhifadhi kunabadilisha moja kwa moja — hakuna toleo jipya.",
  "admin.plans.form.willVersion":
    "Usajili {count} unatumia mpango huu. Kuhifadhi kutatoa toleo jipya na kuweka hili kando; wateja wa sasa wanabaki na masharti yao.",
  "admin.plans.form.submitCreate": "Unda mpango",
  "admin.plans.form.submitEdit": "Hifadhi mabadiliko",
  "admin.plans.form.cancel": "Ghairi",
  "admin.plans.form.successCreate": "Mpango umeundwa na unauzwa.",
  "admin.plans.form.successEdit": "Mpango umehifadhiwa.",
  "admin.plans.form.done": "Imekamilika",
  "admin.plans.form.tier": "Kiwango cha uwezo",
  "admin.plans.form.tierHint":
    "Kiwango hukiweka mpango kwenye katalogi na kunakili uwezo wake kama mahali pa kuanzia. Mpango huu unabaki na vikomo vyake, kwa hiyo chaguo za Partner na Independent zinaweza kutofautiana.",
  "admin.plans.form.tierNone": "Nje ya gridi ya vifurushi",
  "admin.plans.form.planType": "Chaguo la kibiashara",
  "admin.plans.form.planTypeHint":
    "Advo Partner huonyesha matangazo ya Advo na kurasa za Explore kwa bei ya chini; Independent huziondoa kwa bei ya juu. Mengine yote hubaki sawa.",
  "admin.plans.form.planTypeNone": "Bila lebo",
  "admin.plans.form.priceFrom": "Inauzwa “kuanzia” bei hii",
  "admin.plans.form.priceFromHint":
    "Enterprise ni mazungumzo ya mauzo, kwa hiyo kadi inasema “kuanzia” badala ya bei maalum.",
  "admin.plans.typeMismatch":
    "Mipangilio ya matangazo ya kifurushi hiki haiendani na chaguo lake la kibiashara — wauzaji wangeuziwa kitu ambacho lango haliwasilishi.",

  // ── Plans · kihariri cha vipengele na sera ───────────────────────────────
  "admin.plans.form.section.features": "Vipengele na sera",
  "admin.plans.form.featuresHint":
    "Tabia hufuata funguo hizi, kamwe si jina la mpango — hivyo kubadilisha jina la mpango hakubadilishi chochote kwenye portal ya mgeni.",
  "admin.plans.preset.label": "Anza na kiolezo",
  "admin.plans.preset.hint":
    "Kiolezo hujaza kila thamani hapa chini; bado unaweza kubadilisha yoyote.",
  "admin.plans.preset.sponsored": "Iliyodhaminiwa",
  "admin.plans.preset.brand-control": "Udhibiti wa Chapa",
  "admin.plans.preset.ad-free": "Bila Matangazo",
  "admin.plans.preset.custom": "Maalum",
  "admin.plans.promise.label": "Ahadi ya kibiashara",
  "admin.plans.promise.standard": "Kawaida",
  "admin.plans.promise.ad_free": "Bila Matangazo",
  "admin.plans.promise.adFreeNote":
    "Bila Matangazo ni mkataba, si lebo: inaweza kuchapishwa tu nafasi zote tano zikiwa Zimezimwa.",
  "admin.plans.lifecycle.label": "Mzunguko wa maisha",
  "admin.plans.lifecycle.DRAFT": "Rasimu",
  "admin.plans.lifecycle.PUBLISHED": "Imechapishwa",
  "admin.plans.lifecycle.ARCHIVED": "Iliyowekwa kando",
  "admin.plans.lifecycleHint":
    "Rasimu haionyeshwi kwa mgeni kamwe. Kuchapisha huhakiki mpangilio na kuweka toleo hili kwenye mauzo.",
  "admin.plans.visibility.title": "Sera ya nafasi",
  "admin.plans.visibility.hint":
    "Inayohitajika ni sehemu ya mkataba na muuzaji hawezi kuizima; Si lazima ni uamuzi wa muuzaji kwa kila tovuti; Imezimwa huondolewa kila mahali.",
  "admin.plans.visibility.default": "Imewashwa kwa chaguo-msingi",
  "admin.plans.mode.REQUIRED": "Inahitajika",
  "admin.plans.mode.OPTIONAL": "Si lazima",
  "admin.plans.mode.DISABLED": "Imezimwa",
  "admin.plans.mode.REQUIRED.hint":
    "Huonekana kila wakati — muuzaji hawezi kuizima",
  "admin.plans.mode.OPTIONAL.hint": "Muuzaji huamua, kwa kila tovuti",
  "admin.plans.mode.DISABLED.hint":
    "Imefichwa, na ubunifu wake haurudishwi kabisa",
  "admin.plans.placement.ads.banner": "Bango la mwanzo",
  "admin.plans.placement.ads.explore": "Umeunganishwa · Gundua",
  "admin.plans.placement.discovery.promote_business": "Tangaza biashara yako",
  "admin.plans.placement.discovery.platform_link": "Kiungo cha jukwaa",
  "admin.plans.placement.discovery.jobs": "Ubao wa kazi",
  "admin.plans.placement.group.sponsored": "Zilizodhaminiwa",
  "admin.plans.placement.group.discovery": "Njia za mkato za ugunduzi",
  "admin.plans.branding.title": "Chapa",
  "admin.plans.branding.logoUpload": "Ruhusu kupakia nembo",
  "admin.plans.branding.colorsEdit": "Ruhusu kubadilisha rangi",
  "admin.plans.branding.badgeRemovable": "Beji ya jukwaa inaweza kuondolewa",
  "admin.plans.branding.badgeNote":
    "Matangazo na utambulisho ni ruhusa tofauti: mpango Bila Matangazo unaweza kubaki na beji.",
  "admin.plans.branding.primary": "Rangi kuu ya chaguo-msingi",
  "admin.plans.branding.accent": "Rangi ya msisitizo ya chaguo-msingi",
  "admin.plans.branding.contrast":
    "Utofautishaji {ratio}:1 dhidi ya maandishi meupe",
  "admin.plans.branding.contrastFail":
    "Chini ya kiwango cha {min}:1 — maandishi meupe ya kitufe hayatasomeka.",
  "admin.plans.cards.title": "Kadi za vifurushi",
  "admin.plans.cards.allowed": "Mitindo inayoruhusiwa",
  "admin.plans.cards.default": "Mtindo wa chaguo-msingi",
  "admin.plans.cards.orderEdit": "Ruhusu kupanga upya vifurushi",
  "admin.plans.style.classic": "Ya kawaida",
  "admin.plans.style.compact": "Fupi",
  "admin.plans.style.soft": "Laini",
  "admin.plans.style.outlined": "Yenye mstari",
  "admin.plans.style.bold": "Nguvu",
  "admin.plans.layout.title": "Mpangilio wa kadi",
  "admin.plans.layout.list": "Safu moja",
  "admin.plans.layout.grid-2": "Mbili kwa mstari",
  "admin.plans.layout.grid-3": "Tatu kwa mstari",
  "admin.plans.layout.featured": "Kadi kuu mwanzo",
  "admin.plans.layout.compact": "Orodha fupi",
  "admin.plans.layout.carousel": "Kadi za kusogeza",
  "admin.plans.layout.default": "Mpangilio chaguo-msingi",
  "admin.plans.payments.title": "Malipo",
  "admin.plans.payments.voucher": "Ruhusu kutumia vocha",
  "admin.plans.limits.sites": "Tovuti",
  "admin.plans.limits.devices": "Vifaa",
  "admin.plans.limits.packagesPerSite":
    "Vifurushi vinavyotumika kwa kila tovuti",
  "admin.plans.limits.unlimited": "Bila kikomo",
  "admin.plans.limits.note":
    "Vikomo hivi ni vya mpango huu, si vya kiwango chake. Haviharibu: kupunguza huacha tovuti na vifurushi vilivyopo na huzuia nyongeza pekee.",
  "admin.plans.issues.title": "Shida {count} zitazuia kuchapisha",
  "admin.plans.issues.ok": "Hakuna kizuizi cha kuchapisha.",
  "admin.plans.preview.title": "Onyesho kama muuzaji mpya",
  "admin.plans.preview.hint":
    "Kile tovuti huonyesha kabla muuzaji kubadilisha mapendeleo yoyote.",
  "admin.plans.preview.visible": "Inaonekana",
  "admin.plans.preview.hidden": "Imefichwa",
  "admin.plans.preview.locked": "Imefungwa",
  "admin.plans.preview.hideAll":
    "Muuzaji anaweza kuficha nafasi zote tano kwa mpigo",
  "admin.plans.preview.hideAllNo":
    "Muuzaji hawezi kuficha zote — angalau nafasi moja Inahitajika",
  "admin.plans.preview.voucherOn": "Kutumia vocha kumewashwa",
  "admin.plans.preview.voucherOff": "Kutumia vocha kumezimwa",
  "admin.plans.preview.styles": "Mitindo {count} ya kadi inaruhusiwa",
  "admin.plans.action.publish": "Chapisha",
  "admin.plans.badge.draft": "RASIMU",
  "admin.plans.badge.published": "IMECHAPISHWA",
  "admin.plans.dialog.publishTitle": "Chapisha {name}?",
  "admin.plans.dialog.publishNote":
    "Rasimu huhakikiwa na kuwa toleo linalouzwa la msimbo huu; toleo lililokuwa likiuzwa huwekwa kando.",
  "admin.plans.publishSuccess": "Imechapishwa {name} v{version}",
  "admin.plans.adFreeOk":
    "Nafasi zote zilizodhaminiwa na za ugunduzi zimezimwa — ahadi ya Bila Matangazo inasimama.",

  // ── Plans · capacity tiers ───────────────────────────────────────────────
  "admin.tiers.eyebrow": "Jukwaa · Uwezo",
  "admin.tiers.title": "Viwango vya uwezo",
  "admin.tiers.description":
    "Kiwango hukusanya mipango kwenye katalogi na kutoa tovuti, vituo vya mtandao na vifurushi vya msingi kwa mipango mipya. Kila mpango unamiliki vikomo vyake, kwa hiyo unaweza kutofautiana na kiwango.",
  "admin.tiers.new": "Kiwango kipya",
  "admin.tiers.empty": "Hakuna viwango vya uwezo bado.",
  "admin.tiers.state.active": "Kinatumika",
  "admin.tiers.state.inactive": "Hakitatumika",
  "admin.tiers.card.order": "Nafasi {order}",
  "admin.tiers.card.plans": "Mipango {count} inatumia kiwango hiki",
  "admin.tiers.action.edit": "Badilisha",
  "admin.tiers.action.deactivate": "Zima",
  "admin.tiers.action.activate": "Washa",
  "admin.tiers.action.delete": "Futa",
  "admin.tiers.delete.inUse":
    "Kinatumiwa na mipango {count} — kizime badala yake, au hamisha mipango hiyo kwanza.",
  "admin.tiers.delete.title": "Futa kiwango cha uwezo",
  "admin.tiers.delete.note":
    "Kiwango kitaondolewa kwenye orodha. Hakuna mpango unaoweza kuendelea kukitumia.",
  "admin.tiers.delete.reasonLabel": "Sababu",
  "admin.tiers.delete.reasonPlaceholder": "Kwa nini kiwango hiki kinaondolewa",
  "admin.tiers.delete.tooShort": "Toa sababu ya angalau herufi 3.",
  "admin.tiers.delete.success": "Kiwango “{label}” kimefutwa.",
  "admin.tiers.deactivated":
    "Kiwango “{label}” hakitolewi tena kwa mipango mipya.",
  "admin.tiers.activated":
    "Kiwango “{label}” kinatolewa tena kwa mipango mipya.",
  "admin.tiers.capacityNote":
    "Kubadilisha uwezo wa kiwango hubadilisha msingi wa mipango mipya pekee; mipango inayotumia kiwango hicho inabaki na vikomo vyake.",
  "admin.tiers.form.titleCreate": "Kiwango kipya cha uwezo",
  "admin.tiers.form.titleEdit": "Badilisha {label}",
  "admin.tiers.form.description":
    "Ufunguo haubadiliki; jina, uwezo, nafasi na upatikanaji vinaweza kubadilika wakati wowote.",
  "admin.tiers.form.key": "Ufunguo",
  "admin.tiers.form.keyHint":
    "Herufi ndogo, tarakimu na alama ya mkato. Huhifadhiwa kwenye kila mpango, kwa hiyo haubadiliki.",
  "admin.tiers.form.label": "Jina",
  "admin.tiers.form.sites": "Tovuti",
  "admin.tiers.form.devices": "Vituo vya mtandao",
  "admin.tiers.form.packages": "Vifurushi vinavyotumika kwa kila tovuti",
  "admin.tiers.form.limitHint": "Acha wazi kwa bila kikomo.",
  "admin.tiers.form.sortOrder": "Nafasi",
  "admin.tiers.form.sortHint": "Namba ndogo huuzwa kwanza.",
  "admin.tiers.form.active": "Inatolewa kwa mipango mipya",
  "admin.tiers.form.error.label": "Ipe kiwango jina.",
  "admin.tiers.form.error.limit":
    "Tumia namba kamili ya 1 au zaidi, au acha sehemu wazi.",
  "admin.tiers.form.error.key":
    "Ufunguo unahitaji herufi ndogo, tarakimu au alama ya mkato 2–32.",
  "admin.tiers.form.submitCreate": "Unda kiwango",
  "admin.tiers.form.submitEdit": "Hifadhi mabadiliko",
  "admin.tiers.form.cancel": "Ghairi",
  "admin.tiers.form.successCreate": "Kiwango “{label}” kimeundwa.",
  "admin.tiers.form.successEdit": "Kiwango “{label}” kimehifadhiwa.",

  // ── Ads manager · pricing & discounts ────────────────────────────────────
  "admin.adsPricing.eyebrow": "Matangazo · Bei",
  "admin.adsPricing.title": "Bei na punguzo za matangazo",
  "admin.adsPricing.description":
    "Orodha moja ya bei na kanuni moja ya punguzo kwa kila njia ya matangazo. Kubadilisha bei hapa huathiri kampeni mpya pekee; kampeni iliyokwishakubaliwa inabaki na bei iliyouzwa.",
  "admin.adsPricing.footerNote":
    "Kila bei hukokotolewa upande wa server. Kikokotoo hutumia kitendakazi kilekile ambacho malipo yatatumia, hivyo namba unayoona ndiyo itakayotozwa.",
  "admin.adsPricing.tab.products": "Bidhaa na bei",
  "admin.adsPricing.tab.discounts": "Punguzo",
  "admin.adsPricing.tab.calculator": "Kikokotoo cha bei",
  "admin.adsPricing.action.edit": "Badilisha",
  "admin.adsPricing.action.delete": "Futa",
  "admin.adsPricing.state.active": "Inatumika",
  "admin.adsPricing.state.inactive": "Haifanyi kazi",
  "admin.adsPricing.kpi.products": "Bidhaa",
  "admin.adsPricing.kpi.productsHint": "Katika kila njia",
  "admin.adsPricing.kpi.discounts": "Punguzo zinazotumika",
  "admin.adsPricing.kpi.discountsHint": "Kanuni na vocha",
  "admin.adsPricing.kpi.channels": "Njia zilizofunikwa",
  "admin.adsPricing.kpi.channelsHint": "Kati ya njia tano za matangazo",
  "admin.adsPricing.channel.CAPTIVE_PORTAL": "Lango la Wageni",
  "admin.adsPricing.channel.PROMOTIONS": "Matangazo na Ofa",
  "admin.adsPricing.channel.EVENTS": "Matukio ya Karibu",
  "admin.adsPricing.channel.HOLIDAYS": "Likizo za Karibu",
  "admin.adsPricing.channel.JOBS": "Kazi na Fursa",
  "admin.adsPricing.products.new": "Bidhaa mpya",
  "admin.adsPricing.products.empty": "Hakuna bidhaa za matangazo bado.",
  "admin.adsPricing.products.partner": "Mshirika {percent}",
  "admin.adsPricing.products.premium": "Nafasi maalum +{percent}",
  "admin.adsPricing.products.commission": "Inalipa kamisheni",
  "admin.adsPricing.product.form.titleCreate": "Bidhaa mpya ya matangazo",
  "admin.adsPricing.product.form.titleEdit": "Badilisha {name}",
  "admin.adsPricing.product.form.description":
    "Ufunguo haubadiliki; jina, bei na kanuni vinaweza kubadilika wakati wowote.",
  "admin.adsPricing.product.form.key": "Ufunguo",
  "admin.adsPricing.product.form.keyHint":
    "Herufi ndogo, tarakimu na alama ya mkato. Kampeni huhifadhi, kwa hiyo haubadiliki.",
  "admin.adsPricing.product.form.name": "Jina",
  "admin.adsPricing.product.form.channel": "Njia",
  "admin.adsPricing.product.form.partnerDiscount": "Punguzo la mshirika %",
  "admin.adsPricing.product.form.premiumSurcharge":
    "Ongezeko la nafasi maalum %",
  "admin.adsPricing.product.form.percentHint": "Asilimia ya bei ya kawaida.",
  "admin.adsPricing.product.form.maxInventory": "Kiwango cha juu cha nafasi",
  "admin.adsPricing.product.form.inventoryHint":
    "Acha wazi kwa bila kikomo. Nafasi hukaguliwa kwa kila hotspot.",
  "admin.adsPricing.product.form.sortOrder": "Nafasi",
  "admin.adsPricing.product.form.commission": "Inalipa kamisheni",
  "admin.adsPricing.product.form.active": "Inauzwa",
  "admin.adsPricing.product.form.rates": "Muda na bei",
  "admin.adsPricing.product.form.ratesHint":
    "Muda usio na bei hauzwi kwa bidhaa hiyo.",
  "admin.adsPricing.product.form.addRate": "Ongeza muda",
  "admin.adsPricing.product.form.duration": "Siku",
  "admin.adsPricing.product.form.durationPlaceholder": "Siku",
  "admin.adsPricing.product.form.price": "Bei (TZS)",
  "admin.adsPricing.product.form.pricePlaceholder": "Bei",
  "admin.adsPricing.product.form.rateActive": "Inauzwa",
  "admin.adsPricing.product.form.removeRate": "Ondoa muda",
  "admin.adsPricing.product.form.error.key":
    "Ufunguo unahitaji herufi ndogo, tarakimu au alama ya mkato 2–64.",
  "admin.adsPricing.product.form.error.name": "Ipe bidhaa jina.",
  "admin.adsPricing.product.form.error.duration":
    "Kila muda uwe namba kamili ya siku 1–366.",
  "admin.adsPricing.product.form.error.price":
    "Kila bei iwe namba kamili ya TZS.",
  "admin.adsPricing.product.form.error.rates": "Ongeza muda mmoja angalau.",
  "admin.adsPricing.product.form.submitCreate": "Unda bidhaa",
  "admin.adsPricing.product.form.submitEdit": "Hifadhi mabadiliko",
  "admin.adsPricing.product.form.cancel": "Ghairi",
  "admin.adsPricing.product.form.successCreate": "Bidhaa “{name}” imeundwa.",
  "admin.adsPricing.product.form.successEdit": "Bidhaa “{name}” imehifadhiwa.",
  "admin.adsPricing.discounts.new": "Punguzo jipya",
  "admin.adsPricing.discounts.empty": "Hakuna kanuni za punguzo bado.",
  "admin.adsPricing.discounts.allChannels": "Njia zote",
  "admin.adsPricing.discounts.stackable": "Inaweza kuunganishwa",
  "admin.adsPricing.discounts.credit": "Mkopo wa bure",
  "admin.adsPricing.discounts.usage": "Imetumika {used} kati ya {max}",
  "admin.adsPricing.discounts.ends": "inaisha {date}",
  "admin.adsPricing.discount.kind.PERCENTAGE": "Asilimia",
  "admin.adsPricing.discount.kind.FIXED": "Kiasi maalum",
  "admin.adsPricing.discount.eligibility.ALL": "Kila mtu",
  "admin.adsPricing.discount.eligibility.PARTNER": "Washirika wa Advo",
  "admin.adsPricing.discount.eligibility.FIRST_TIME": "Kampeni ya kwanza",
  "admin.adsPricing.discount.eligibility.RETURNING": "Mtangazaji anayerudi",
  "admin.adsPricing.discount.eligibility.BULK": "Booking ya wingi",
  "admin.adsPricing.discount.eligibility.VOUCHER": "Msimbo wa vocha",
  "admin.adsPricing.discount.eligibility.NEGOTIATED": "Bei iliyojadiliwa",
  "admin.adsPricing.discount.form.titleCreate": "Punguzo jipya",
  "admin.adsPricing.discount.form.titleEdit": "Badilisha {name}",
  "admin.adsPricing.discount.form.description":
    "Kwa kawaida punguzo moja lenye thamani kubwa hutumika peke yake; weka alama ya kuunganisha ili kuchanganya.",
  "admin.adsPricing.discount.form.name": "Jina",
  "admin.adsPricing.discount.form.code": "Msimbo",
  "admin.adsPricing.discount.form.codeHint":
    "Inahitajika kwa vocha au bei iliyojadiliwa; acha wazi kwa kanuni ya kiotomatiki.",
  "admin.adsPricing.discount.form.kind": "Aina",
  "admin.adsPricing.discount.form.percent": "Asilimia %",
  "admin.adsPricing.discount.form.percentHint": "1–100.",
  "admin.adsPricing.discount.form.amount": "Kiasi (TZS)",
  "admin.adsPricing.discount.form.amountHint": "TZS kamili kutoka jumla ndogo.",
  "admin.adsPricing.discount.form.eligibility": "Nani anastahili",
  "admin.adsPricing.discount.form.channels": "Njia",
  "admin.adsPricing.discount.form.channelsHint":
    "Acha visanduku vyote wazi ili itumike kwa njia zote.",
  "admin.adsPricing.discount.form.startsAt": "Inaanza",
  "admin.adsPricing.discount.form.endsAt": "Inaisha",
  "admin.adsPricing.discount.form.maxUses": "Matumizi ya juu",
  "admin.adsPricing.discount.form.maxUsesHint": "Acha wazi kwa bila kikomo.",
  "admin.adsPricing.discount.form.maxDiscount": "Punguzo la juu (TZS)",
  "admin.adsPricing.discount.form.maxDiscountHint":
    "Hupunguza punguzo hata asilimia ikiwa juu zaidi.",
  "admin.adsPricing.discount.form.stackable": "Inaweza kuunganishwa",
  "admin.adsPricing.discount.form.isCredit": "Mkopo wa matangazo ya bure",
  "admin.adsPricing.discount.form.creditNote":
    "Mkopo hurekodiwa kando na mapato ya fedha; kampeni ni bure kwa mtangazaji.",
  "admin.adsPricing.discount.form.active": "Inatumika",
  "admin.adsPricing.discount.form.error.name": "Ipe punguzo jina.",
  "admin.adsPricing.discount.form.error.code":
    "Punguzo la vocha au lililojadiliwa linahitaji msimbo.",
  "admin.adsPricing.discount.form.error.value":
    "Asilimia iwe kati ya 1 na 100.",
  "admin.adsPricing.discount.form.error.amount":
    "Weka kiasi kamili cha TZS cha 1 au zaidi.",
  "admin.adsPricing.discount.form.submitCreate": "Unda punguzo",
  "admin.adsPricing.discount.form.submitEdit": "Hifadhi mabadiliko",
  "admin.adsPricing.discount.form.cancel": "Ghairi",
  "admin.adsPricing.discount.form.successCreate": "Punguzo “{name}” limeundwa.",
  "admin.adsPricing.discount.form.successEdit":
    "Punguzo “{name}” limehifadhiwa.",
  "admin.adsPricing.calculator.title": "Kikokotoo cha bei",
  "admin.adsPricing.calculator.description":
    "Ona kile mtangazaji atakayolipa. Server hukokotoa na kurudisha mchanganuo.",
  "admin.adsPricing.calculator.product": "Bidhaa",
  "admin.adsPricing.calculator.duration": "Muda",
  "admin.adsPricing.calculator.days": "Siku {count}",
  "admin.adsPricing.calculator.buyerType": "Mtangazaji",
  "admin.adsPricing.calculator.firstTime": "Kampeni ya kwanza",
  "admin.adsPricing.calculator.returning": "Mtangazaji anayerudi",
  "admin.adsPricing.calculator.quantity": "Kampeni ngapi",
  "admin.adsPricing.calculator.voucher": "Msimbo wa vocha",
  "admin.adsPricing.calculator.partner": "Mshirika wa Advo",
  "admin.adsPricing.calculator.premium": "Nafasi maalum",
  "admin.adsPricing.calculator.premiumLabel": "Nafasi maalum",
  "admin.adsPricing.calculator.calculate": "Kokotoa bei",
  "admin.adsPricing.calculator.base": "Bei ya kawaida",
  "admin.adsPricing.calculator.premiumLine": "Ongezeko la nafasi maalum",
  "admin.adsPricing.calculator.subtotal": "Jumla ndogo",
  "admin.adsPricing.calculator.totalDiscount": "Punguzo jumla",
  "admin.adsPricing.calculator.cashDue": "Fedha inayotakiwa",
  "admin.adsPricing.calculator.credit":
    "{amount} imetolewa kama mkopo wa matangazo ya bure.",
  "admin.adsPricing.calculator.empty":
    "Chagua bidhaa na ukokotoe ili kuona mchanganuo.",
  "admin.adsPricing.calculator.serverNote":
    "Ime kokotolewa upande wa server; mteja hawezi kubadilisha namba hizi.",
  "admin.adsPricing.delete.title": "Futa rekodi ya matangazo",
  "admin.adsPricing.delete.note":
    "Hii itarekodiwa kwenye kumbukumbu za ukaguzi. Rekodi inayotumika lazima izimwe badala yake.",
  "admin.adsPricing.delete.reasonLabel": "Sababu",
  "admin.adsPricing.delete.reasonPlaceholder": "Kwa nini inafutwa",
  "admin.adsPricing.delete.tooShort": "Toa sababu ya angalau herufi 3.",
  "admin.adsPricing.delete.success": "“{name}” imefutwa.",

  // ── Ads manager · advertisers ────────────────────────────────────────────
  "admin.advertisers.eyebrow": "Matangazo · Watangazaji",
  "admin.advertisers.title": "Watangazaji",
  "admin.advertisers.description":
    "Biashara zinazonunua matangazo. Timu ya Advo huzirekodi na kuunda kampeni zao; kuingia kwa kujitegemea kutakuja awamu ijayo.",
  "admin.advertisers.new": "Mtangazaji mpya",
  "admin.advertisers.empty": "Hakuna watangazaji bado.",
  "admin.advertisers.state.active": "Anatumika",
  "admin.advertisers.state.inactive": "Hatumiki",
  "admin.advertisers.noContact": "Hakuna maelezo ya mawasiliano",
  "admin.advertisers.campaigns": "Kampeni {count}",
  "admin.advertisers.account.verified": "Kujihudumia · imethibitishwa",
  "admin.advertisers.account.unverified": "Kujihudumia · haijathibitishwa",
  "admin.advertisers.action.edit": "Badilisha",
  "admin.advertisers.action.delete": "Futa",
  "admin.advertisers.delete.inUse":
    "Ana historia ya kampeni — mzimu badala yake.",
  "admin.advertisers.delete.title": "Futa mtangazaji",
  "admin.advertisers.delete.note":
    "Mtangazaji asiye na kampeni pekee anaweza kufutwa. Kitendo hurekodiwa kwenye ukaguzi.",
  "admin.advertisers.delete.reasonLabel": "Sababu",
  "admin.advertisers.delete.reasonPlaceholder":
    "Kwa nini mtangazaji huyu anafutwa",
  "admin.advertisers.delete.tooShort": "Toa sababu ya angalau herufi 3.",
  "admin.advertisers.delete.success": "“{name}” imefutwa.",
  "admin.advertisers.form.titleCreate": "Mtangazaji mpya",
  "admin.advertisers.form.titleEdit": "Badilisha {name}",
  "admin.advertisers.form.description":
    "Maelezo ya mawasiliano hutumika na timu ya mauzo, hayaonyeshwi kwenye lango la mgeni.",
  "admin.advertisers.form.name": "Jina la biashara",
  "admin.advertisers.form.contactName": "Mtu wa mawasiliano",
  "admin.advertisers.form.phone": "Simu",
  "admin.advertisers.form.email": "Barua pepe",
  "admin.advertisers.form.notes": "Maelezo",
  "admin.advertisers.form.active": "Anatumika",
  "admin.advertisers.form.error.name": "Ipe biashara jina.",
  "admin.advertisers.form.error.email": "Weka barua pepe sahihi.",
  "admin.advertisers.form.submitCreate": "Unda mtangazaji",
  "admin.advertisers.form.submitEdit": "Hifadhi mabadiliko",
  "admin.advertisers.form.cancel": "Ghairi",
  "admin.advertisers.form.successCreate": "“{name}” imeundwa.",
  "admin.advertisers.form.successEdit": "“{name}” imehifadhiwa.",
  "admin.campaigns.form.section.commercial": "Masharti ya kibiashara",
  "admin.campaigns.form.commercial.hint":
    "Si lazima. Kampeni ya kulipia huhifadhi bei iliyokubaliwa na mtangazaji; kampeni ya ndani inabaki ya Advo.",
  "admin.campaigns.form.commercial.paid": "Kampeni ya kulipia",
  "admin.campaigns.form.commercial.agreed": "Bei iliyokubaliwa {amount}",
  "admin.campaigns.form.commercial.days": "Siku {count}",
  "admin.campaigns.form.commercial.premiumLabel": "Nafasi maalum",
  "admin.campaigns.form.commercial.advertiser": "Mtangazaji",
  "admin.campaigns.form.commercial.partner": "Alerejelewa na Mshirika wa Advo",
  "admin.campaigns.form.commercial.noPartner": "Hakuna mshirika",
  "admin.campaigns.form.commercial.product": "Bidhaa ya matangazo",
  "admin.campaigns.form.commercial.duration": "Muda",
  "admin.campaigns.form.commercial.voucher": "Msimbo wa vocha",
  "admin.campaigns.form.commercial.premium": "Nafasi maalum",
  "admin.campaigns.form.commercial.calculate": "Kokotoa bei",
  "admin.campaigns.form.commercial.subtotal": "Jumla ndogo",
  "admin.campaigns.form.commercial.cashDue": "Fedha inayotakiwa",
  "admin.campaigns.form.commercial.credit":
    "{amount} imetolewa kama mkopo wa matangazo ya bure.",
  "admin.campaigns.form.commercial.required":
    "Chagua mtangazaji na bidhaa kwa kampeni ya kulipia.",
  "admin.campaigns.form.commercial.errorDuration":
    "Chagua kampeni idumu siku ngapi.",
  "admin.campaigns.form.commercial.reAgree": "Kubali bei upya",
  "admin.campaigns.form.commercial.reAgreeHint":
    "Imezimwa kwa kawaida: kubadilisha ubunifu au tarehe huweka bei ambayo mtangazaji alikwishaikubali.",
  "admin.campaigns.payment.paid": "Imelipwa",
  "admin.campaigns.payment.unpaid": "Haijalipwa",
  "admin.campaigns.payment.refunded": "Imerudishwa",
  "admin.campaigns.payment.creditOnly": "Mkopo wa bure",
  "admin.campaigns.payment.notBillable": "Haitozwi",
  "admin.campaigns.action.recordPayment": "Rekodi malipo",
  "admin.campaigns.action.refund": "Rudisha fedha",
  "admin.campaigns.dialog.refundTitle": "Rudisha fedha za {name}?",
  "admin.campaigns.dialog.refundNote":
    "Malipo hurejeshwa kwenye leja na kampeni inayoendelea husimamishwa.",
  "admin.campaigns.payment.title": "Rekodi malipo — {name}",
  "admin.campaigns.payment.description":
    "Rekodi fedha ambazo Advo imepokea kweli. Kiasi kimewekwa na bei iliyokubaliwa.",
  "admin.campaigns.payment.amount": "Kiasi cha kukusanya",
  "admin.campaigns.payment.method": "Njia ya malipo",
  "admin.campaigns.payment.reference": "Kumbukumbu",
  "admin.campaigns.payment.confirm": "Thibitisha malipo",
  "admin.campaigns.payment.success": "Malipo yamerekodiwa kwa “{name}”.",
  "admin.campaigns.payment.methodName.CASH": "Fedha taslimu",
  "admin.campaigns.payment.methodName.MOBILE_MONEY": "Pesa za simu",
  "admin.campaigns.payment.methodName.BANK_TRANSFER": "Benki",
  "admin.campaigns.payment.methodName.OTHER": "Nyingine",
  "admin.campaigns.payment.offlineTitle": "Rekodi malipo yaliyopokelewa",
  "admin.campaigns.payment.mobile.title": "Tuma ombi la pesa za simu",
  "admin.campaigns.payment.mobile.description":
    "Snippe hutuma ombi kwenye simu ya mtangazaji. Kampeni haijalipwa hadi malipo yathibitishwe.",
  "admin.campaigns.payment.mobile.phone": "Namba ya simu",
  "admin.campaigns.payment.mobile.email": "Barua pepe",
  "admin.campaigns.payment.mobile.firstName": "Jina la kwanza",
  "admin.campaigns.payment.mobile.lastName": "Jina la mwisho",
  "admin.campaigns.payment.mobile.send": "Tuma ombi la malipo",
  "admin.campaigns.payment.mobile.sent":
    "Ombi limetumwa. Mwambie mtangazaji aidhinishe kwenye simu yake.",
  "admin.campaigns.payment.mobile.attempt": "Ombi la mwisho",
  "admin.campaigns.payment.mobile.check": "Angalia hali",
  "admin.campaigns.payment.mobile.confirmed":
    "Malipo yamethibitishwa kwa “{name}”.",
  "admin.campaigns.payment.mobile.errorPhone":
    "Weka namba ya simu kama +255712345678.",
  "admin.campaigns.payment.mobile.errorName":
    "Weka jina na barua pepe ya mtangazaji.",

  // ── Ads manager · banner inventory ───────────────────────────────────────
  "admin.bannerInventory.eyebrow": "Matangazo · Nafasi",
  "admin.bannerInventory.title": "Nafasi za mabango kwenye lango",
  "admin.bannerInventory.description":
    "Nafasi sita kwa kila hotspot zinauzwa; ya saba ni mzunguko wa Advo. Nafasi moja haiwezi kuhifadhiwa mara mbili kwa kipindi kimoja.",
  "admin.bannerInventory.site": "Hotspot",
  "admin.bannerInventory.legend":
    "Kampeni zilizohifadhiwa huonekana kwenye bango la mgeni kwa mpangilio wa nafasi.",
  "admin.bannerInventory.free": "Inapatikana",
  "admin.bannerInventory.reservedCount": "Uhifadhi {count}",
  "admin.bannerInventory.position": "Bango {position}",
  "admin.bannerInventory.internalTitle": "Bango {position} — Advo",
  "admin.bannerInventory.internalHint": "Mzunguko wa Advo; halizwi.",
  "admin.bannerInventory.internal": "Ya ndani",
  "admin.bannerInventory.reserve": "Hifadhi",
  "admin.bannerInventory.release": "Achilia",
  "admin.bannerInventory.released": "Uhifadhi umeachiliwa.",
  "admin.bannerInventory.releaseTitle": "Achilia uhifadhi wa bango",
  "admin.bannerInventory.releaseNote":
    "Nafasi inapatikana tena kwa kipindi hicho.",
  "admin.bannerInventory.releaseReason": "Sababu",
  "admin.bannerInventory.releaseReasonPlaceholder":
    "Kwa nini uhifadhi unaachiliwa",
  "admin.bannerInventory.tooShort": "Toa sababu ya angalau herufi 3.",
  "admin.bannerInventory.form.title": "Hifadhi bango {position} — {site}",
  "admin.bannerInventory.form.description":
    "Tarehe za kampeni bado zinatumika; uhifadhi lazima uwe ndani yake.",
  "admin.bannerInventory.form.campaign": "Kampeni",
  "admin.bannerInventory.form.startsAt": "Inaanza",
  "admin.bannerInventory.form.endsAt": "Inaisha",
  "admin.bannerInventory.form.error.required":
    "Chagua kampeni na tarehe zote mbili.",
  "admin.bannerInventory.form.cancel": "Ghairi",
  "admin.bannerInventory.form.submit": "Hifadhi nafasi",
  "admin.bannerInventory.form.success":
    "Bango {position} limehifadhiwa kwa {site}.",
  "admin.bannerInventory.state.RESERVED": "Imehifadhiwa",
  "admin.bannerInventory.state.ACTIVE": "Inatumika",
  "admin.bannerInventory.state.RELEASED": "Imeachiliwa",
  "admin.explorePlacement.eyebrow": "Matangazo · Explore",
  "admin.explorePlacement.title": "Mpangilio wa Explore",
  "admin.explorePlacement.description":
    "Amua wapi kampeni za kulipia zinakaa kati ya matukio, likizo na kazi za asili.",
  "admin.explorePlacement.enabled":
    "Changanya kampeni za kulipia kwenye Explore",
  "admin.explorePlacement.enabledHint":
    "Ikiwa imezimwa, listings za asili pekee huonekana; kampeni za kulipia zinaendelea kwenye bango.",
  "admin.explorePlacement.featuredSlots": "Nafasi maalum juu",
  "admin.explorePlacement.featuredHint":
    "Nafasi 0–5 zilizotengwa kwa kampeni za kulipia.",
  "admin.explorePlacement.sponsoredEvery":
    "Tangazo moja baada ya kila listings N",
  "admin.explorePlacement.everyHint":
    "Mistari 1–10 ya asili kati ya matangazo.",
  "admin.explorePlacement.preview":
    "Kwa mipangilio hii kampeni {slots} za kwanza za kulipia zinakaa juu, na inayofuata huonekana baada ya kila listings {every} za asili.",
  "admin.explorePlacement.save": "Hifadhi mpangilio",
  "admin.explorePlacement.saved": "Mipangilio ya mpangilio imehifadhiwa.",
  "admin.explorePlacement.note":
    "Kampeni za kulipia huzunguka kila saa, hivyo zinashiriki nafasi maalum kwa haki.",
  "admin.adsPerformance.eyebrow": "Utangazaji · Vipimo",
  "admin.adsPerformance.title": "Utendaji wa matangazo",
  "admin.adsPerformance.description":
    "Uwasilishaji halisi kutoka portal ya mgeni: maonyesho, watazamaji wa kipekee, mibofyo na kiwango cha mibofyo kwa kila kampeni iliyouzwa.",
  "admin.adsPerformance.window": "Kipindi",
  "admin.adsPerformance.days": "{count} siku",
  "admin.adsPerformance.impressions": "Maonyesho",
  "admin.adsPerformance.uniqueViewers": "Watazamaji wa kipekee",
  "admin.adsPerformance.clicks": "Mibofyo",
  "admin.adsPerformance.ctr": "Kiwango cha mibofyo",
  "admin.adsPerformance.hintPeriod": "Uwasilishaji wa siku {days} zilizopita.",
  "admin.adsPerformance.uniqueHint":
    "Mtazamo mmoja kwa mtu, kwa kampeni, kwa siku.",
  "admin.adsPerformance.trendTitle": "Uwasilishaji wa kila siku",
  "admin.adsPerformance.trendHint":
    "Watu wangapi waliona ubunifu na wangapi walichukua hatua, kwa siku.",
  "admin.adsPerformance.byTarget": "Mibofyo kwa hatua",
  "admin.adsPerformance.noClicks": "Hakuna mibofyo katika kipindi hiki.",
  "admin.adsPerformance.target.detail": "Kufungua maelezo",
  "admin.adsPerformance.target.website": "Tovuti",
  "admin.adsPerformance.target.whatsapp": "WhatsApp",
  "admin.adsPerformance.target.phone": "Simu",
  "admin.adsPerformance.campaignsTitle": "Utendaji wa kampeni",
  "admin.adsPerformance.campaignsHint":
    "Kila kampeni iliyowasilisha kitu katika kipindi hiki.",
  "admin.adsPerformance.columnCampaign": "Kampeni",
  "admin.adsPerformance.noCampaigns":
    "Hakuna kampeni iliyorekodi uwasilishaji katika kipindi hiki bado.",
  "admin.adsPerformance.modalTitle": "{name} · Utendaji",
  "admin.adsPerformance.modalDescription":
    "Uwasilishaji wa kampeni hii katika siku {days} zilizopita.",
  "admin.adsPerformance.close": "Funga",
  "admin.partnerCommissions.eyebrow": "Utangazaji · Washirika",
  "admin.partnerCommissions.title": "Kamisheni za washirika",
  "admin.partnerCommissions.description":
    "Misimbo ya rufaa, kanuni za kamisheni kwa mshirika na bidhaa, na kila kamisheni iliyopatikana kwenye kampeni iliyolipwa.",
  "admin.partnerCommissions.pending": "Imeshikiliwa",
  "admin.partnerCommissions.pendingHint":
    "Imepatikana lakini haiwezi kutolewa bado.",
  "admin.partnerCommissions.available": "Inapatikana",
  "admin.partnerCommissions.availableHint":
    "Imehamishiwa salio la mshirika linaloweza kutolewa.",
  "admin.partnerCommissions.reversed": "Imerejeshwa",
  "admin.partnerCommissions.reversedHint":
    "Imerudishwa baada ya mtangazaji kurejeshewa fedha.",
  "admin.partnerCommissions.partners": "Washirika",
  "admin.partnerCommissions.partnersHint": "Washirika waliopata kamisheni.",
  "admin.partnerCommissions.policiesTitle": "Kanuni za kamisheni",
  "admin.partnerCommissions.noPolicies":
    "Hakuna kanuni bado. Bila kanuni, rufaa ya mshirika haipati kamisheni.",
  "admin.partnerCommissions.policy.create": "Kanuni mpya",
  "admin.partnerCommissions.policy.scope": "{partner} · {product}",
  "admin.partnerCommissions.policy.active": "Inatumika",
  "admin.partnerCommissions.policy.inactive": "Haifanyi kazi",
  "admin.partnerCommissions.policy.percent": "{value}% ya fedha zilizopokelewa",
  "admin.partnerCommissions.policy.hold": "Shikilia siku {count}",
  "admin.partnerCommissions.policy.edit": "Hariri",
  "admin.partnerCommissions.policy.delete": "Futa",
  "admin.partnerCommissions.policy.createTitle": "Kanuni mpya ya kamisheni",
  "admin.partnerCommissions.policy.editTitle": "Hariri kanuni ya kamisheni",
  "admin.partnerCommissions.policy.description":
    "Kanuni mahususi zaidi inashinda: mshirika kuliko wote, bidhaa kuliko zote.",
  "admin.partnerCommissions.policy.name": "Jina la kanuni",
  "admin.partnerCommissions.policy.partner": "Mshirika",
  "admin.partnerCommissions.policy.product": "Bidhaa",
  "admin.partnerCommissions.policy.mode": "Aina",
  "admin.partnerCommissions.policy.percentage": "Asilimia",
  "admin.partnerCommissions.policy.fixed": "Kiasi maalum",
  "admin.partnerCommissions.policy.percentLabel": "Asilimia (%)",
  "admin.partnerCommissions.policy.fixedLabel": "Kiasi (TZS)",
  "admin.partnerCommissions.policy.holdDays": "Shikilia (siku)",
  "admin.partnerCommissions.policy.activeLabel": "Kanuni inatumika",
  "admin.partnerCommissions.policy.save": "Hifadhi kanuni",
  "admin.partnerCommissions.policy.invalid":
    "Weka jina na kiwango au kiasi chanya.",
  "admin.partnerCommissions.allPartners": "Washirika wote",
  "admin.partnerCommissions.allProducts": "Bidhaa zote",
  "admin.partnerCommissions.codesTitle": "Misimbo ya rufaa ya washirika",
  "admin.partnerCommissions.codesHint":
    "Mpe mshirika wa Advo msimbo. Msimbo hutambulisha rufaa kampeni inapouzwa.",
  "admin.partnerCommissions.codesSearch": "Tafuta washirika",
  "admin.partnerCommissions.codesLabel": "Msimbo wa rufaa kwa {name}",
  "admin.partnerCommissions.codesSave": "Hifadhi",
  "admin.partnerCommissions.codesClear": "Ondoa",
  "admin.partnerCommissions.commissionsTitle": "Kamisheni za hivi karibuni",
  "admin.partnerCommissions.stateLabel": "Hali",
  "admin.partnerCommissions.state.all": "Hali zote",
  "admin.partnerCommissions.state.pending": "Imeshikiliwa",
  "admin.partnerCommissions.state.available": "Inapatikana",
  "admin.partnerCommissions.state.reversed": "Imerejeshwa",
  "admin.partnerCommissions.window": "Kipindi",
  "admin.partnerCommissions.days": "Siku {count}",
  "admin.partnerCommissions.col.partner": "Mshirika",
  "admin.partnerCommissions.col.campaign": "Kampeni",
  "admin.partnerCommissions.col.base": "Fedha zilizopokelewa",
  "admin.partnerCommissions.col.amount": "Kamisheni",
  "admin.partnerCommissions.col.state": "Hali",
  "admin.partnerCommissions.col.release": "Ilitolewa / kurejeshwa",
  "admin.partnerCommissions.noCommissions":
    "Hakuna kamisheni iliyorekodiwa katika kipindi hiki.",
  "admin.partnerCommissions.saved": "Kanuni ya kamisheni imehifadhiwa.",
  "admin.partnerCommissions.deleted": "Kanuni ya kamisheni imefutwa.",
  "admin.partnerCommissions.delete.title": "Futa kanuni ya kamisheni",
  "admin.partnerCommissions.delete.note":
    "Kanuni iliyokwisha lipa kamisheni haiwezi kufutwa; izime badala yake.",
  "admin.partnerCommissions.delete.reason": "Sababu",
  "admin.partnerCommissions.delete.tooShort":
    "Weka sababu ya angalau herufi 3.",
  "admin.partnerCommissions.delete.confirm": "Futa kanuni",
  "admin.adsRevenue.eyebrow": "Utangazaji · Mapato",
  "admin.adsRevenue.title": "Mapato ya matangazo",
  "admin.adsRevenue.description":
    "Fedha zilizopokelewa kwa matangazo, kiasi kilichotambuliwa, kinachosubiri, na washirika walichopata.",
  "admin.adsRevenue.channel": "Kituo",
  "admin.adsRevenue.allChannels": "Vituo vyote",
  "admin.adsRevenue.window": "Kipindi",
  "admin.adsRevenue.days": "Siku {count}",
  "admin.adsRevenue.export": "Pakua CSV",
  "admin.adsRevenue.exporting": "Inatayarisha…",
  "admin.adsRevenue.cash": "Fedha zilizopokelewa",
  "admin.adsRevenue.cashHint": "Malipo {count} katika kipindi hiki.",
  "admin.adsRevenue.recognized": "Mapato yaliyotambuliwa",
  "admin.adsRevenue.recognizedHint": "Kampeni zilizoanza kuonekana.",
  "admin.adsRevenue.deferred": "Yanasubiri",
  "admin.adsRevenue.deferredHint": "Yamelipwa, yanasubiri kuwezeshwa.",
  "admin.adsRevenue.net": "Mapato halisi",
  "admin.adsRevenue.netHint": "Baada ya kamisheni ya washirika {commission}.",
  "admin.adsRevenue.partnerChip": "Kamisheni ya washirika {amount}",
  "admin.adsRevenue.refundChip": "Zilizorejeshwa {amount}",
  "admin.adsRevenue.campaignChip": "Kampeni {count}",
  "admin.adsRevenue.trendTitle": "Fedha zilizopokelewa kila siku",
  "admin.adsRevenue.trendHint":
    "Fedha zilizofika kila siku; hali ya malipo hayo iko juu.",
  "admin.adsRevenue.byChannel": "Kwa kituo",
  "admin.adsRevenue.byPartner": "Kwa mshirika",
  "admin.adsRevenue.byAdvertiser": "Kwa mtangazaji",
  "admin.adsRevenue.noProduct": "Hakuna bidhaa ya katalogi",
  "admin.adsRevenue.empty": "Hakuna malipo ya matangazo katika kipindi hiki.",
  "admin.adsRevenue.noPartners":
    "Hakuna kampeni ya rufaa iliyopata kamisheni ya mshirika katika kipindi hiki.",
  "admin.adsRevenue.col.name": "Jina",
  "admin.adsRevenue.col.cash": "Fedha zilizopokelewa",
  "admin.adsRevenue.col.recognized": "Iliyotambuliwa",
  "admin.adsRevenue.col.commission": "Kamisheni",
  "admin.adsRevenue.col.campaigns": "Kampeni",
  "admin.permissions.eyebrow": "Timu · Ufikiaji",
  "admin.permissions.title": "Majukumu na ruhusa",
  "admin.permissions.description":
    "Kila jukumu linaweza kufikia nini, na ni maeneo gani ya utangazaji kila Admin anayo. Admin asiye na kipengele ni Admin kamili.",
  "admin.permissions.rolesTitle": "Majukumu ya msingi",
  "admin.permissions.rolesHint":
    "Majukumu haya hayabadiliki; ruhusa za utangazaji hupunguza ufikiaji wa Admin pekee.",
  "admin.permissions.role.admin": "Admin",
  "admin.permissions.role.adminBody":
    "Uendeshaji wa jukwaa, fedha na msaada. Ufikiaji wa utangazaji unaweza kupunguzwa kwa kila Admin.",
  "admin.permissions.role.reseller": "Muuzaji",
  "admin.permissions.role.resellerBody":
    "Site zake, vifurushi, wateja, oda na pochi.",
  "admin.permissions.role.agent": "Wakala",
  "admin.permissions.role.agentBody":
    "Wateja tarajali, mialiko, kamisheni na pochi.",
  "admin.permissions.role.advertiser": "Mtangazaji",
  "admin.permissions.role.advertiserBody":
    "Kampeni zake, uwasilishaji, uhuishaji na booking mpya.",
  "admin.permissions.staffTitle": "Maeneo ya utangazaji ya Admin",
  "admin.permissions.staffHint":
    "Chagua maeneo ambayo Admin anahitaji. Acha yote bila kuchaguliwa kwa ufikiaji kamili. Hurekebishi safu yako mwenyewe.",
  "admin.permissions.fullAccess": "Ufikiaji kamili",
  "admin.permissions.restricted": "Umepunguzwa",
  "admin.permissions.selfNote":
    "Hii ni akaunti yako; omba Admin kamili mwingine kuibadilisha.",
  "admin.permissions.perm.pricing": "Bei na punguzo",
  "admin.permissions.perm.campaigns": "Kampeni na malipo",
  "admin.permissions.perm.review": "Ukaguzi wa kampeni",
  "admin.permissions.perm.partners": "Kamisheni za washirika",
  "admin.permissions.perm.revenue": "Uchanganuzi na mapato",
  "admin.permissions.perm.staff": "Ruhusa za timu",
  "admin.permissions.noneHint":
    "Hakuna kipengele kilichochaguliwa maana yake Admin huyu ana ufikiaji kamili.",
  "admin.permissions.save": "Hifadhi maeneo",
  "admin.permissions.saving": "Inahifadhi…",
  "admin.permissions.saved": "Maeneo yamebadilishwa kwa {name}.",
  "admin.permissions.makeFull": "Fanya Admin kamili",
  "admin.campaigns.action.performance": "Utendaji",
  "admin.campaigns.review.NOT_SUBMITTED": "Rasimu",
  "admin.campaigns.review.PENDING_REVIEW": "Inakaguliwa",
  "admin.campaigns.review.APPROVED": "Imeidhinishwa",
  "admin.campaigns.review.REJECTED": "Imekataliwa",
  "admin.campaigns.review.queue": "Foleni ya ukaguzi ({count})",
  "admin.campaigns.review.action": "Kagua",
  "admin.campaigns.review.rejectAction": "Kataa",
  "admin.campaigns.review.rejectedNote": "Maelezo ya mkaguzi: {note}",
  "admin.campaigns.review.title": "Kagua {name}",
  "admin.campaigns.review.description":
    "Kagua ubunifu na walengwa. Idhini hufungua malipo; hakuna kinachoanza kutoka dirisha hili.",
  "admin.campaigns.review.note": "Maelezo kwa mtangazaji",
  "admin.campaigns.review.notePlaceholder":
    "Inahitajika unapokataa; hiari unapoidhinisha.",
  "admin.campaigns.review.rejectNeedsNote":
    "Weka sababu ya angalau herufi 3 kabla ya kukataa.",
  "admin.campaigns.review.approved": "{name} imeidhinishwa.",
  "admin.campaigns.review.rejected": "{name} imekataliwa.",
  "admin.campaigns.review.approve": "Idhinisha",
  "admin.campaigns.review.reject": "Kataa",
  "admin.campaigns.form.exploreCategory": "Kundi la Explore",
  "admin.campaigns.form.exploreCategoryHint":
    "Mahali ubunifu huu unaonekana kwenye Explore; bango haliathiriki.",
  "admin.campaigns.form.exploreCategoryNone": "Hakuna kwenye Explore",
  "admin.campaigns.exploreCategory.PROMOTIONS": "Matangazo na Ofa",
  "admin.campaigns.exploreCategory.EVENTS": "Matukio ya Karibu",
  "admin.campaigns.exploreCategory.HOLIDAYS": "Likizo za Karibu",
  "admin.campaigns.exploreCategory.JOBS": "Kazi na Fursa",

  // ── Plans · version migrations ───────────────────────────────────────────
  "admin.plans.migration.action": "Hamisha wateja",
  "admin.plans.migration.title": "Hamisha wateja kwenda {plan}",
  "admin.plans.migration.lead":
    "Kuchapisha hubadilisha tu kile kinachouzwa. Kuhamisha wale wanaolipa tayari ni uamuzi tofauti: chagua nani ahamishwe, lini, na mabadiliko yanarekodiwa na toleo la zamani na jipya.",
  "admin.plans.migration.scopeLabel": "Nani anahamishwa",
  "admin.plans.migration.scope.NEW_ONLY": "Wateja wapya pekee",
  "admin.plans.migration.scope.NEW_ONLY.hint":
    "Hakuna anayehamishwa. Toleo hili tayari ndilo wateja wapya wanalipata.",
  "admin.plans.migration.scope.ON_RENEWAL": "Wakati wa kuongeza muda",
  "admin.plans.migration.scope.ON_RENEWAL.hint":
    "Kila usajili huhamishwa kipindi chake kilicholipiwa kikimalizika — kamwe katikati ya kipindi.",
  "admin.plans.migration.scope.SELECTED": "Wauzaji waliochaguliwa",
  "admin.plans.migration.scope.SELECTED.hint":
    "Wauzaji unaowachagua hapa chini pekee.",
  "admin.plans.migration.scope.ALL": "Wateja wote",
  "admin.plans.migration.scope.ALL.hint":
    "Kila aliye bado kwenye toleo la awali la msimbo huu, siku itakayowekwa.",
  "admin.plans.migration.selectResellers": "Wauzaji wa kuhamishwa",
  "admin.plans.migration.noResellers": "Hakuna wauzaji wa kuchagua.",
  "admin.plans.migration.effectiveAt": "Siku itakayotumika",
  "admin.plans.migration.effectiveAtHint":
    "Hakuna kinachohamishwa kabla ya muda huu.",
  "admin.plans.migration.note": "Dokezo",
  "admin.plans.migration.noteHint":
    "Si lazima. Huhifadhiwa pamoja na uhamishaji.",
  "admin.plans.migration.previewTitle": "Zamani → mpya",
  "admin.plans.migration.previewLoading": "Inaangalia nani atahamishwa…",
  "admin.plans.migration.previewEmpty":
    "Hakuna usajili unaolingana na wigo huu kwa sasa.",
  "admin.plans.migration.previewNewOnly":
    "Hakuna anayehamishwa: wateja wapya tayari wanapata toleo hili.",
  "admin.plans.migration.noPlan": "hakuna mpango",
  "admin.plans.migration.schedule": "Panga uhamishaji",
  "admin.plans.migration.scheduling": "Inapanga…",
  "admin.plans.migration.cancel": "Ghairi",
  "admin.plans.migration.scheduled": "Uhamishaji umepangwa kwa mteja {count}",
  "admin.plans.migration.historyTitle": "Uhamishaji",
  "admin.plans.migration.status.SCHEDULED": "Imepangwa",
  "admin.plans.migration.status.PARTIAL": "Inaendelea",
  "admin.plans.migration.status.APPLIED": "Imekamilika",
  "admin.plans.migration.status.CANCELLED": "Imesimamishwa",
  "admin.plans.migration.progress": "{applied}/{total} wamehamishwa",
  "admin.plans.migration.applyNow": "Tekeleza sasa",
  "admin.plans.migration.stop": "Simamisha",

  // ── Plans · archive / delete dialogs ─────────────────────────────────────
  "admin.plans.dialog.deleteTitle": "Futa {name}?",
  "admin.plans.deleteBlocked":
    "Usajili au ankara {count} tayari unatumia mpango huu — weka kando badala yake.",
  "admin.plans.dialog.deleteNote":
    "Hii inaondoa toleo hili kabisa. Inaruhusiwa tu wakati hakuna usajili au ankara inayolirejelea.",
  "admin.plans.dialog.archiveTitle": "Weka {name} kando?",
  "admin.plans.dialog.archiveNote":
    "Wauzaji hawatapewa mpango huu tena. Wateja wanabaki nao hadi kipindi chao kiishe.",
  "admin.plans.dialog.reactivateTitle": "Rudisha {name} kuuzwa?",
  "admin.plans.dialog.reactivateNote":
    "Wauzaji wanaweza kujiunga tena. Toleo lolote la msimbo huu linalouzwa sasa liwekwa kando, hivyo msimbo huwa na bei moja hai.",
  "admin.plans.dialog.reason": "Sababu",
  "admin.plans.dialog.reasonPlaceholder": "mf. mapitio ya bei kwa robo ya nne",
  "admin.plans.dialog.reasonHint":
    "Angalau herufi 3. Hii inahifadhiwa kwenye kumbukumbu ya ukaguzi.",
  "admin.plans.dialog.reasonTooShort":
    "Sababu ya angalau herufi 3 inahitajika.",
  "admin.plans.dialog.confirm": "Endelea",
  "admin.plans.dialog.cancel": "Ghairi",

  // ── Commissions · list ───────────────────────────────────────────────────
  "admin.commissions.eyebrow": "Washirika · Kamisheni",
  "admin.commissions.title": "Kamisheni",
  "admin.commissions.description":
    "Viwango vipo tu pale unapoandika sera. Kila malimbikizo huhifadhi kiwango kilichotumika, hivyo kubadilisha kiwango hakuandiki upya kile wakala alishakipata.",
  "admin.commissions.action.newPolicy": "Sera mpya",
  "admin.commissions.hero.live": "{count} hai",
  "admin.commissions.tab.accruals": "Mapato",
  "admin.commissions.tab.policies": "Sera",

  "admin.commissions.kpi.accrued": "Jumla iliyowekwa",
  "admin.commissions.kpi.accruedHint": "Limbikizo {count} kwenye kumbukumbu",
  "admin.commissions.kpi.onHold": "Yanasubiri",
  "admin.commissions.kpi.onHoldHint": "Hutolewa baada ya kipindi cha kila sera",
  "admin.commissions.kpi.available": "Inapatikana kuchukuliwa",
  "admin.commissions.kpi.availableHint":
    "Imetolewa kwa mawakala, bado haijalipwa",
  "admin.commissions.kpi.paid": "Iliyolipwa",
  "admin.commissions.kpi.paidHint": "{reversed} imerejeshwa kwa jumla",

  "admin.commissions.alert.needsReview":
    "Limbikizo {count} linahitaji marekebisho ya mkono",
  "admin.commissions.alert.needsReviewHint":
    "Haya yalikuwa yamelipwa yaliporejeshwa. Malipo ya nje hayawezi kufutwa hapa — rekebisha tofauti kwa marekebisho maalum.",

  "admin.commissions.search.accruals": "Tafuta wakala, muuzaji au ankara",
  "admin.commissions.search.accrualsTitle": "Tafuta limbikizo",
  "admin.commissions.search.policies": "Tafuta jina la sera, wakala au kiwango",
  "admin.commissions.search.policiesTitle": "Tafuta sera",
  "admin.commissions.filter.all": "Zote",
  "admin.commissions.state.PENDING_HOLD": "Inasubiri",
  "admin.commissions.state.AVAILABLE": "Inapatikana",
  "admin.commissions.state.RESERVED_FOR_WITHDRAWAL": "Imehifadhiwa",
  "admin.commissions.state.PAID": "Imelipwa",
  "admin.commissions.state.REVERSED": "Imerejeshwa",
  "admin.commissions.state.NEEDS_REVIEW": "Inahitaji mapitio",

  // ── Commissions · accruals table ─────────────────────────────────────────
  "admin.commissions.accruals.title": "Kumbukumbu ya mapato",
  "admin.commissions.accruals.description":
    "Kila mstari ni malipo moja ya usajili yaliyothibitishwa, kwa kiwango kilichokuwa kinaanza siku hiyo.",
  "admin.commissions.accruals.tableLabel": "Malimbikizo ya kamisheni",
  "admin.commissions.accruals.empty": "Hakuna kamisheni iliyolimbikizwa bado.",
  "admin.commissions.accruals.emptyHint":
    "Kamisheni hulimbikizwa pale muuzaji aliyefikishwa na wakala hai analipa ankara ya usajili, na sera inashughulikia malipo hayo.",
  "admin.commissions.accruals.noMatch":
    "Hakuna limbikizo linalolingana na mwonekano huu.",
  "admin.commissions.accruals.noMatchHint":
    "Futa utafutaji au chagua hali nyingine.",
  "admin.commissions.accruals.showing": "{shown} kati ya {total}",
  "admin.commissions.accruals.capped":
    "Inaonyesha malimbikizo {count} ya hivi karibuni.",
  "admin.commissions.accruals.rateOf": "{rate} ya {base}",
  "admin.commissions.accruals.availableFrom": "Inapatikana kuanzia",
  "admin.commissions.accruals.created": "Ililimbikizwa",
  "admin.commissions.accruals.outstanding": "Bado inadaiwa {amount}",
  "admin.commissions.accruals.reserved":
    "Imehifadhiwa kwa uchukuzi unaoendelea",
  "admin.commissions.accruals.action.reverse": "Rejesha",
  "admin.commissions.accruals.action.reverseTitle": "Rejesha kamisheni hii",
  "admin.commissions.col.agent": "Wakala",
  "admin.commissions.col.reseller": "Muuzaji",
  "admin.commissions.col.trigger": "Kichocheo",
  "admin.commissions.col.base": "Ankara",
  "admin.commissions.col.amount": "Kamisheni",
  "admin.commissions.col.state": "Hali",
  "admin.commissions.col.availableFrom": "Inapatikana kuanzia",
  "admin.commissions.col.actions": "Vitendo",
  "admin.commissions.trigger.FIRST_SUBSCRIPTION_PAYMENT": "Malipo ya kwanza",
  "admin.commissions.trigger.SUBSCRIPTION_RENEWAL": "Upyaishaji",

  // ── Commissions · policy cards ───────────────────────────────────────────
  "admin.commissions.policies.title": "Sera za kamisheni",
  "admin.commissions.policies.description":
    "Viwango vina tarehe ya kuanza: sera moja kwa wakala na kichocheo huwa hai kwa wakati mmoja, na za zamani zinabaki kwenye kumbukumbu.",
  "admin.commissions.policies.empty":
    "Hakuna sera bado — mawakala hawapati chochote kwa sasa.",
  "admin.commissions.policies.emptyHint":
    "Unda sera ili kuamua thamani ya mwanachama anayefikishwa.",
  "admin.commissions.policies.noMatch":
    "Hakuna sera inayolingana na mwonekano huu.",
  "admin.commissions.policies.noMatchHint":
    "Futa utafutaji au chagua hali nyingine.",
  "admin.commissions.policies.count": "Sera: {count}",
  "admin.commissions.policies.status.OPEN": "INAFANYA KAZI",
  "admin.commissions.policies.status.SCHEDULED": "IMEPANGWA",
  "admin.commissions.policies.status.ENDED": "IMEISHA",
  "admin.commissions.policies.scope.allAgents": "Mawakala wote",
  "admin.commissions.policies.scope.agent": "Wakala {code}",
  "admin.commissions.policies.rate": "Kiwango",
  "admin.commissions.policies.cap": "Kikomo cha {amount} kwa ankara",
  "admin.commissions.policies.noCap": "Hakuna kikomo kwa ankara",
  "admin.commissions.policies.hold": "Kipindi cha kusubiri",
  "admin.commissions.policies.holdDays": "Siku {days}",
  "admin.commissions.policies.holdDaysZero": "Hutolewa mara moja",
  "admin.commissions.policies.referralWindow": "Kipindi cha ufikiishaji",
  "admin.commissions.policies.referralWindowNone": "Wakati wowote",
  "admin.commissions.policies.referralWindowDays":
    "Siku {days} baada ya kufikishwa",
  "admin.commissions.policies.plans": "Mipango inayohusika",
  "admin.commissions.policies.plansAll": "Mipango yote",
  "admin.commissions.policies.effectiveFrom": "Kuanzia {date}",
  "admin.commissions.policies.effectiveTo": "Hadi {date}",
  "admin.commissions.policies.effectiveOpen": "Hakuna tarehe ya mwisho",
  "admin.commissions.policies.accruals": "Malimbikizo",
  "admin.commissions.policies.credit": "Iliyowekwa",
  "admin.commissions.policies.paidOut": "Iliyolipwa",
  "admin.commissions.policies.badge.demo": "ONYESHO",
  "admin.commissions.policies.action.replace": "Badilisha",
  "admin.commissions.policies.action.end": "Isa",
  "admin.commissions.policies.action.delete": "Futa",
  "admin.commissions.policies.deleteBlocked":
    "Sera hii ilishatoa malimbikizo {count} — iishe badala yake.",
  "admin.commissions.policies.endBlocked":
    "Sera ambayo haijaanza haiwezi kuiswa — ifute badala yake.",
  "admin.commissions.policies.endsNow":
    "Kuiisa kunaisimamisha kuanzia leo. Malimbikizo ya nyuma yanabaki na kiwango chake.",

  // ── Commissions · policy form ────────────────────────────────────────────
  "admin.commissions.form.titleCreate": "Sera mpya ya kamisheni",
  "admin.commissions.form.titleReplace": "Badilisha {name}",
  "admin.commissions.form.descriptionCreate":
    "Hatua nne fupi. Sera inaanza kutumika kuanzia muda unaoweka, kwa kila malipo ya usajili yanayolipwa kupitia Snippe baada yake.",
  "admin.commissions.form.descriptionReplace":
    "Hatua nne fupi. Kuanzia sasa, sera ya zamani inaacha kutumika — malimbikizo iliyokwisha toa yanabaki na kiwango chake.",
  "admin.commissions.form.step.identity": "Utambulisho",
  "admin.commissions.form.step.rate": "Kiwango",
  "admin.commissions.form.step.eligibility": "Ustahiki",
  "admin.commissions.form.step.launch": "Chapisha",
  "admin.commissions.form.step.of": "Hatua {current} kati ya {total}",
  "admin.commissions.form.step.next": "Endelea",
  "admin.commissions.form.step.back": "Rudi",
  "admin.commissions.form.step.identityLead":
    "Peana jina la sera na inahusu nani.",
  "admin.commissions.form.step.rateLead":
    "Weka kiasi mawakala wanapata kwa kila ankara iliyolipwa.",
  "admin.commissions.form.step.eligibilityLead":
    "Weka mipango na dirisha la rufaa zinazostahili.",
  "admin.commissions.form.step.launchLead":
    "Muda wa kushikilia, mwanzo, kisha chapisha.",
  "admin.commissions.form.section.identity": "Nani na lini",
  "admin.commissions.form.section.rate": "Inalipa nini",
  "admin.commissions.form.section.eligibility": "Kinachostahili",
  "admin.commissions.form.section.timing": "Muda na uainishaji",
  "admin.commissions.form.name": "Jina la sera",
  "admin.commissions.form.namePlaceholder": "mf. Kawaida 10%",
  "admin.commissions.form.agent": "Wakala",
  "admin.commissions.form.agentAll": "Mawakala wote",
  "admin.commissions.form.agentHint":
    "Sera ya wakala mahususi hushinda ile ya mawakala wote.",
  "admin.commissions.form.trigger": "Hulipa kwa",
  "admin.commissions.form.triggerFirst": "Malipo ya kwanza ya usajili",
  "admin.commissions.form.triggerRenewal": "Kila upyaishaji wa usajili",
  "admin.commissions.form.mode": "Namna ya kuhesabu",
  "admin.commissions.form.mode.PERCENTAGE": "Asilimia ya ankara",
  "admin.commissions.form.mode.FIXED": "Kiasi kisichobadilika",
  "admin.commissions.form.percent": "Asilimia",
  "admin.commissions.form.percentHint":
    "Namba nzima au hadi desimali mbili, mf. 7.5.",
  "admin.commissions.form.fixedTzs": "Kiasi kisichobadilika (TZS)",
  "admin.commissions.form.fixedTzsHint":
    "Hulipwa kwa kila ankara inayostahili.",
  "admin.commissions.form.cap": "Kikomo kwa ankara (TZS)",
  "admin.commissions.form.capHint":
    "Kikomo cha hiari. Kamisheni haizidi ankara yenyewe.",
  "admin.commissions.form.holdDays": "Siku za kusubiri",
  "admin.commissions.form.holdDaysHint":
    "Siku kabla fedha kuchukuliwa. Tumia 0 kutoa mara moja.",
  "admin.commissions.form.referralDays": "Kipindi cha ufikiishaji (siku)",
  "admin.commissions.form.referralDaysHint":
    "Lipa tu malipo yaliyofanyika ndani ya siku hizi baada ya kufikishwa.",
  "admin.commissions.form.planCodes": "Mipango inayohusika",
  "admin.commissions.form.planCodesHint":
    "Misimbo ya mipango ikitenganishwa kwa koma. Acha wazi kwa mipango yote.",
  "admin.commissions.form.effectiveFrom": "Inaanza kuanzia",
  "admin.commissions.form.effectiveFromHint": "Acha wazi kuanza sasa.",
  "admin.commissions.form.isDemo": "Sera ya onyesho (si kiwango halisi)",
  "admin.commissions.form.isDemoHint":
    "Sera za onyesho hazijumuishwi kwenye ripoti za uzalishaji.",
  "admin.commissions.form.previewTitle": "Onyesho",
  "admin.commissions.form.preview":
    "Wakala anapata {amount} kwenye ankara ya mfano ya {base}.",
  "admin.commissions.form.previewCap": "Kikomo cha {amount} kwa ankara.",
  "admin.commissions.form.previewCloses":
    "Kuhifadhi kunaisa sera inayofanya kazi sasa kwa upeo huu.",
  "admin.commissions.form.submitCreate": "Unda sera",
  "admin.commissions.form.submitReplace": "Badilisha sera",
  "admin.commissions.form.cancel": "Ghairi",
  "admin.commissions.form.done": "Imekamilika",
  "admin.commissions.form.successCreate": "Sera imeundwa na inafanya kazi.",
  "admin.commissions.form.successReplace": "Sera imebadilishwa.",

  // ── Commissions · dialogs ────────────────────────────────────────────────
  "admin.commissions.dialog.endTitle": "Isa {name}?",
  "admin.commissions.dialog.endNote":
    "Inaacha kutumika kuanzia leo. Malimbikizo iliyokwisha toa yanabaki na kiwango chake, na bado unaiona kwenye orodha ya sera.",
  "admin.commissions.dialog.deleteTitle": "Futa {name}?",
  "admin.commissions.dialog.deleteNote":
    "Hii inaondoa kabisa sera ambayo haikutoa limbikizo lolote.",
  "admin.commissions.dialog.reverseTitle": "Rejesha kamisheni hii?",
  "admin.commissions.dialog.reverseNote":
    "Sehemu ambayo haijalipwa inarejeshwa na salio la wakala linapungua. Fedha iliyokwisha lipwa haigusiwi na inaonyeshwa kwa marekebisho ya mkono.",
  "admin.commissions.dialog.reason": "Sababu",
  "admin.commissions.dialog.reasonPlaceholder": "mf. usajili ulirejeshwa",
  "admin.commissions.dialog.reasonHint":
    "Angalau herufi 3. Hii inahifadhiwa kwenye kumbukumbu ya ukaguzi.",
  "admin.commissions.dialog.reasonTooShort":
    "Sababu ya angalau herufi 3 inahitajika.",
  "admin.commissions.dialog.confirm": "Endelea",
  "admin.commissions.dialog.cancel": "Ghairi",
  "admin.commissions.dialog.endSuccess": "Sera imeiswa — {name}",
  "admin.commissions.dialog.deleteSuccess": "Sera imefutwa — {name}",
  "admin.commissions.dialog.reverseSuccess": "Kamisheni imerejeshwa — {name}",

  // ── Controllers · header ─────────────────────────────────────────────────
  "admin.controllers.eyebrow": "Mtandao · Vidhibiti",
  "admin.controllers.title": "Vidhibiti vya Omada",
  "admin.controllers.description":
    "Kila kituo kinasajiliwa kupitia Kidhibiti. Uwezo huhesabika tu baada ya kurekodiwa kama unaungwa mkono na kuthibitishwa kwa ushahidi wa maabara — uwezo wa moja kwa moja ambao haujathibitishwa hautekelezwi kamwe.",
  "admin.controllers.action.register": "Sajili Kidhibiti",
  "admin.controllers.hero.count": "{count} vimesajiliwa",
  "admin.controllers.hero.live": "{count} hai",
  "admin.controllers.hero.simulated": "{count} vya kuiga",
  "admin.controllers.hero.default": "Chaguo-msingi: {name}",
  "admin.controllers.hero.noDefault": "Hakuna chaguo-msingi",
  "admin.controllers.hero.attention": "{count} zinahitaji uangalizi",

  // ── Controllers · KPI row ────────────────────────────────────────────────
  "admin.controllers.kpi.registered": "Vidhibiti",
  "admin.controllers.kpi.registeredHint": "{live} hai · {simulated} vya kuiga",
  "admin.controllers.kpi.reachable": "Vinapatikana sasa",
  "admin.controllers.kpi.reachableHint": "Ukaguzi wa mwisho {when}",
  "admin.controllers.kpi.reachableNever": "Hakuna ukaguzi uliofanyika",
  "admin.controllers.kpi.sites": "Vituo vilivyounganishwa",
  "admin.controllers.kpi.sitesHint": "Vifaa {devices} vimesajiliwa",
  "admin.controllers.kpi.sitesFailing":
    "Uunganishaji {count} unahitaji uangalizi",
  "admin.controllers.kpi.coverage": "Uwezo uliothibitishwa",
  "admin.controllers.kpi.coverageHint":
    "{verified} kati ya shughuli {total} zilizorekodiwa",
  "admin.controllers.kpi.coverageNone": "Hakuna ushahidi uliorekodiwa bado",

  // ── Controllers · toolbar & empty states ─────────────────────────────────
  "admin.controllers.search": "Tafuta jina, URL au omadacId",
  "admin.controllers.toolbar.showing": "Inaonyesha {shown} kati ya {total}",
  "admin.controllers.toolbar.clearSearch": "Futa utafutaji",
  "admin.controllers.filter.all": "Vyote",
  "admin.controllers.filter.live": "Hai",
  "admin.controllers.filter.simulated": "Vya kuiga",
  "admin.controllers.filter.retired": "Vilivyostaafu",
  "admin.controllers.filter.attention": "Vinahitaji uangalizi",
  "admin.controllers.empty.title": "Hakuna Kidhibiti kilichosajiliwa",
  "admin.controllers.empty.body":
    "Sajili Kidhibiti cha Omada kitakachosajili vituo, kisha rekodi kinachoweza kufanya kweli kabla ya kukiamini katika mazingira ya uzalishaji.",
  "admin.controllers.empty.filtered":
    "Hakuna Kidhibiti kinacholingana na vichujio hivi.",

  // ── Controllers · card ───────────────────────────────────────────────────
  "admin.controllers.card.default": "CHAGUO-MSINGI",
  "admin.controllers.card.live": "HAI",
  "admin.controllers.card.simulated": "CHA KUIGA",
  "admin.controllers.card.retired": "KIMESTAAFU",
  "admin.controllers.card.health.reachable": "Kinapatikana",
  "admin.controllers.card.health.unreachable": "Hakipatikani",
  "admin.controllers.card.health.unknown": "Hakikaguliwa",
  "admin.controllers.card.health.checked": "kimekaguliwa {when}",
  "admin.controllers.card.credentials.stored": "Vitambulisho vimehifadhiwa",
  "admin.controllers.card.credentials.none": "Hakuna vitambulisho",
  "admin.controllers.card.retiredNote":
    "Kimestaafu — vituo vipya havisajiliwi hapa tena.",
  "admin.controllers.card.failing": "Uunganishaji {count} unahitaji uangalizi",
  "admin.controllers.card.baseUrl": "URL ya msingi",
  "admin.controllers.card.version": "Toleo",
  "admin.controllers.card.omadacId": "omadacId",
  "admin.controllers.card.portalTime": "Muda wa portal",
  "admin.controllers.card.portalAbsolute": "Muda kamili wa mwisho",
  "admin.controllers.card.portalDuration": "Muda kuanzia sasa",
  "admin.controllers.card.sites": "Vituo",
  "admin.controllers.card.devices": "Vifaa",
  "admin.controllers.card.coverage": "Ufunikaji wa uwezo",
  "admin.controllers.card.coverageValue": "{verified}/{total} zimethibitishwa",
  "admin.controllers.card.registeredLabel": "Kimesajiliwa",
  "admin.controllers.card.notSet": "—",

  // ── Controllers · actions ────────────────────────────────────────────────
  "admin.controllers.action.inspect": "Kagua sasa",
  "admin.controllers.action.evidence": "Rekodi ushahidi",
  "admin.controllers.action.edit": "Hariri",
  "admin.controllers.action.setDefault": "Weka kama chaguo-msingi",
  "admin.controllers.action.deactivate": "Zima",
  "admin.controllers.action.reactivate": "Washa tena",
  "admin.controllers.action.delete": "Futa",
  "admin.controllers.action.showEvidence": "Ushahidi wa uwezo",
  "admin.controllers.action.hideEvidence": "Ficha ushahidi",

  // ── Controllers · capability matrix tab ──────────────────────────────────
  "admin.controllers.tab.controllers": "Vidhibiti",
  "admin.controllers.tab.matrix": "Jedwali la uwezo",
  "admin.controllers.matrix.title": "Uwezo wote uliorekodiwa",
  "admin.controllers.matrix.description":
    "Shughuli ambazo hazijathibitishwa hazitekelezeki katika uzalishaji, hivyo hii pia ni orodha ya kazi kabla Kidhibiti kianze kutumika.",
  "admin.controllers.matrix.controller": "Kidhibiti",
  "admin.controllers.matrix.operation": "Shughuli",
  "admin.controllers.matrix.supported": "Inaungwa mkono",
  "admin.controllers.matrix.verified": "Imethibitishwa maabara",
  "admin.controllers.matrix.notes": "Maelezo",
  "admin.controllers.matrix.updated": "Ilisasishwa",
  "admin.controllers.matrix.empty":
    "Hakuna ushahidi wa uwezo uliorekodiwa bado.",
  "admin.controllers.matrix.yes": "NDIYO",
  "admin.controllers.matrix.no": "HAPANA",
  "admin.controllers.matrix.verifiedTag": "IMETHIBITISHWA",
  "admin.controllers.matrix.unverifiedTag": "HAIJATHIBITISHWA",

  // ── Controllers · register / edit form ───────────────────────────────────
  "admin.controllers.form.titleCreate": "Sajili Kidhibiti",
  "admin.controllers.form.titleEdit": "Sasisha {name}",
  "admin.controllers.form.description":
    "Hali ya LIVE inahitaji URL ya Kidhibiti, omadacId, toleo na vitambulisho vya Open API. Siri husimbwa na hazionyeshwi tena.",
  "admin.controllers.form.mode": "Hali",
  "admin.controllers.form.modeLive": "HAI",
  "admin.controllers.form.modeLiveHint": "Kidhibiti halisi cha Omada",
  "admin.controllers.form.modeSimulated": "FAKE",
  "admin.controllers.form.modeSimulatedHint": "Kigaaji — maabara pekee",
  "admin.controllers.form.simulatedWarning":
    "Vidhibiti vya kuiga vinakataliwa katika uzalishaji. Vitumie kwa maabara na maonyesho pekee.",
  "admin.controllers.form.name": "Jina",
  "admin.controllers.form.namePlaceholder": "Kidhibiti cha Mwanza DC",
  "admin.controllers.form.nameHint":
    "Jinsi waendeshaji watatambua Kidhibiti hiki.",
  "admin.controllers.form.baseUrl": "URL ya msingi",
  "admin.controllers.form.baseUrlHint":
    "Lazima ianze na https:// nje ya uzalishaji.",
  "admin.controllers.form.omadacId": "omadacId",
  "admin.controllers.form.omadacIdHint":
    "Inapatikana kwenye ukurasa wa Open API wa Kidhibiti.",
  "admin.controllers.form.version": "Toleo la Kidhibiti",
  "admin.controllers.form.versionHint": "Kutoka Settings → Controller → About.",
  "admin.controllers.form.portalTime": "Maana ya sehemu ya muda wa portal",
  "admin.controllers.form.portalTimeHint":
    "Jinsi Kidhibiti kinaripoti mwisho wa kuponi za hotspot.",
  "admin.controllers.form.portalTimeAbsolute": "Muda kamili wa mwisho",
  "admin.controllers.form.portalTimeDuration": "Muda kuanzia sasa",
  "admin.controllers.form.credentials": "Vitambulisho vya Open API",
  "admin.controllers.form.credentialsHint":
    "Vimesimbwa. Acha sehemu wazi ili kuhifadhi vilivyopo.",
  "admin.controllers.form.clientId": "Kitambulisho cha mteja wa Open API",
  "admin.controllers.form.clientSecret": "Siri ya mteja wa Open API",
  "admin.controllers.form.clientSecretHint":
    "Acha wazi ili kuhifadhi siri iliyopo.",
  "admin.controllers.form.operatorUsername": "Jina la mtumiaji wa hotspot",
  "admin.controllers.form.operatorPassword": "Nenosiri la hotspot",
  "admin.controllers.form.operatorPasswordHint":
    "Acha wazi ili kuhifadhi nenosiri lililopo.",
  "admin.controllers.form.contract": "Mkataba wa Open API (JSON)",
  "admin.controllers.form.contractHint":
    "Si lazima. Bandika mkataba uliotolewa kwenye nyaraka za Kidhibiti chako.",
  "admin.controllers.form.makeDefault":
    "Kidhibiti chaguo-msingi kwa vituo vipya",
  "admin.controllers.form.makeDefaultHint":
    "Kidhibiti kimoja pekee kinaweza kuwa chaguo-msingi; kukipandisha hiki kunashusha vingine.",
  "admin.controllers.form.submitCreate": "Hifadhi Kidhibiti",
  "admin.controllers.form.submitEdit": "Hifadhi mabadiliko",
  "admin.controllers.form.cancel": "Ghairi",
  "admin.controllers.form.error.name":
    "Ipe Kidhibiti jina la angalau herufi 2.",
  "admin.controllers.form.error.baseUrl":
    "Vidhibiti vya LIVE vinahitaji URL ya msingi inayoanza na http:// au https://.",
  "admin.controllers.form.error.omadacId":
    "Vidhibiti vya LIVE vinahitaji omadacId kutoka ukurasa wa Open API.",
  "admin.controllers.form.error.version":
    "Vidhibiti vya LIVE vinahitaji toleo la Kidhibiti.",
  "admin.controllers.form.error.contract":
    "Mkataba wa Open API lazima uwe JSON halali.",
  "admin.controllers.form.successCreate": "Kidhibiti kimesajiliwa — {name}",
  "admin.controllers.form.successEdit": "Kidhibiti kimesasishwa — {name}",

  // ── Controllers · capability evidence dialog ─────────────────────────────
  "admin.controllers.evidence.title": "Rekodi ushahidi wa uwezo",
  "admin.controllers.evidence.description":
    "Shughuli huhesabika tu baada ya kuungwa mkono na kuthibitishwa kwa ushahidi wa maabara. Bila hivyo, chaguo-msingi la adapta hutumika na uwezo hauntekelezeki.",
  "admin.controllers.evidence.operation": "Shughuli",
  "admin.controllers.evidence.operationPlaceholder": "mf. authorizeClient",
  "admin.controllers.evidence.supported": "Inaungwa mkono na Kidhibiti hiki",
  "admin.controllers.evidence.supportedHint":
    "Hurekodiwa hata bila kuthibitishwa, ili mtu asidhani inafanya kazi.",
  "admin.controllers.evidence.verified": "Imethibitishwa maabara",
  "admin.controllers.evidence.verifiedHint":
    "Inahitaji maelezo ya ushahidi hapa chini.",
  "admin.controllers.evidence.reason": "Sababu / upeo",
  "admin.controllers.evidence.reasonPlaceholder": "mf. kuponi za hotspot pekee",
  "admin.controllers.evidence.notes": "Ushahidi",
  "admin.controllers.evidence.notesPlaceholder":
    "Namba ya jaribio, toleo la firmware na tarehe ilipoendeshwa",
  "admin.controllers.evidence.notesHint":
    "Inahitajika wakati unaweka alama ya kuthibitishwa.",
  "admin.controllers.evidence.existing": "Zilizorekodiwa tayari",
  "admin.controllers.evidence.submit": "Hifadhi ushahidi",
  "admin.controllers.evidence.error.operation":
    "Taja shughuli kwa angalau herufi 2.",
  "admin.controllers.evidence.error.notes":
    "Uwezo uliothibitishwa unahitaji maelezo ya ushahidi wa maabara.",
  "admin.controllers.evidence.success": "Ushahidi umerekodiwa kwa {operation}",

  // ── Controllers · inspection dialog ──────────────────────────────────────
  "admin.controllers.inspect.title": "Ukaguzi · {name}",
  "admin.controllers.inspect.description":
    "Kidhibiti kinachopatikana si uthibitisho kwamba kipengele kinafanya kazi — uwezo husomwa moja kwa moja.",
  "admin.controllers.inspect.reachable": "Kinapatikana",
  "admin.controllers.inspect.unreachable": "Hakipatikani",
  "admin.controllers.inspect.simulated":
    "Adapta ya kuiga — hakuna kifaa halisi kilichoguswa.",
  "admin.controllers.inspect.detail": "Maelezo kutoka Kidhibiti",
  "admin.controllers.inspect.capabilities": "Uwezo ulioripotiwa",
  "admin.controllers.inspect.raw": "Jibu ghafi",
  "admin.controllers.inspect.empty": "Kidhibiti hakikiripoti uwezo wowote.",
  "admin.controllers.inspect.close": "Funga",

  // ── Controllers · audited dialogs ────────────────────────────────────────
  "admin.controllers.dialog.defaultTitle": "Kifanye {name} kuwa chaguo-msingi?",
  "admin.controllers.dialog.defaultNote":
    "Vituo vipya husajiliwa kupitia Kidhibiti chaguo-msingi, hivyo kukipandisha hiki kunashusha chaguo-msingi la sasa.",
  "admin.controllers.dialog.defaultReason": "Sababu ya kuwa chaguo-msingi",
  "admin.controllers.dialog.defaultConfirm": "Kifanye chaguo-msingi",
  "admin.controllers.dialog.deactivateTitle": "Zima {name}?",
  "admin.controllers.dialog.deactivateNote":
    "Vituo vipya havitasajiliwa hapa tena. Vifaa vilivyokwisha sajiliwa vinaendelea kufanya kazi kupitia uunganishaji wake.",
  "admin.controllers.dialog.deactivateReason":
    "Sababu ya kustaafisha Kidhibiti hiki",
  "admin.controllers.dialog.deactivateDefaultWarning":
    "Hiki ni chaguo-msingi la sasa. {name} linachukua nafasi ya Kidhibiti chaguo-msingi mara hiki kinapostaafishwa.",
  "admin.controllers.dialog.deactivateDefaultWarningLast":
    "Hiki ni chaguo-msingi la sasa na ni Kidhibiti pekee kinachofanya kazi, hivyo hakiwezi kustaafishwa bado. Sajili au rejesha Kidhibiti kingine kwanza.",
  "admin.controllers.dialog.deactivateConfirm": "Zima",
  "admin.controllers.dialog.reactivateTitle": "Washa tena {name}?",
  "admin.controllers.dialog.reactivateNote":
    "Kinarudi kuwa tayari kusajili vituo. Hakiwi chaguo-msingi bila wewe kukipandisha.",
  "admin.controllers.dialog.reactivateReason":
    "Sababu ya kurudisha Kidhibiti hiki",
  "admin.controllers.dialog.reactivateConfirm": "Washa tena",
  "admin.controllers.dialog.deleteTitle": "Futa {name}?",
  "admin.controllers.dialog.deleteNote":
    "Kidhibiti kisichokuwa na uunganishaji wa kituo wala kifaa kilichosajiliwa pekee kinaweza kufutwa. Hii haiwezi kurudishwa.",
  "admin.controllers.dialog.deleteReason": "Sababu ya kufuta Kidhibiti hiki",
  "admin.controllers.dialog.deleteConfirm": "Futa Kidhibiti",
  "admin.controllers.dialog.reasonPlaceholder":
    "mf. vifaa vilibadilishwa kituoni",
  "admin.controllers.dialog.reasonHint":
    "Angalau herufi 3. Huhifadhiwa kwenye kumbukumbu ya ukaguzi.",
  "admin.controllers.dialog.reasonTooShort":
    "Sababu ya angalau herufi 3 inahitajika.",
  "admin.controllers.dialog.cancel": "Ghairi",
  "admin.controllers.dialog.defaultSuccess":
    "{name} sasa ni Kidhibiti chaguo-msingi.",
  "admin.controllers.dialog.deactivateSuccess": "Kidhibiti kimezimwa — {name}",
  "admin.controllers.dialog.reactivateSuccess":
    "Kidhibiti kimewashwa tena — {name}",
  "admin.controllers.dialog.deleteSuccess": "Kidhibiti kimefutwa — {name}",

  // ── Mtandao · kichwa ─────────────────────────────────────────────────────
  "admin.network.eyebrow": "Mtandao · Eneo & vifaa",
  "admin.network.title": "Eneo, vifaa & shughuli",
  "admin.network.description":
    "Muuzaji anaadopt kifaa kwa kuweka MAC, jina la mtumiaji na nywila. Kidhibiti kinaadopt mara moja, na muuzaji anaona kifaa kama Inatumika au Nje ya mtandao. Madai ya zamani yanayosubiri ukaguzi bado yanaamuliwa hapa.",
  "admin.network.hero.sites": "Eneo {count}",
  "admin.network.hero.claims": "{count} zinasubiri ukaguzi",
  "admin.network.hero.devices": "Vifaa {count}",
  "admin.network.hero.attention": "{count} vinahitaji uangalizi",
  "admin.network.hero.clear": "Hakuna kinachohitaji uangalizi",
  "admin.network.action.refresh": "Sasisha hesabu",

  // ── Mtandao · safu ya viashiria ──────────────────────────────────────────
  "admin.network.kpi.sites": "Eneo",
  "admin.network.kpi.sitesHint":
    "{ready} tayari · {provisioning} zinaendelea kusajiliwa",
  "admin.network.kpi.sitesHintEmpty": "Hakuna eneo lililosajiliwa bado",
  "admin.network.kpi.claims": "Madai yanayosubiri ukaguzi",
  "admin.network.kpi.claimsHint":
    "{adopted} zimesajiliwa · {rejected} zimekataliwa",
  "admin.network.kpi.claimsHintEmpty": "Hakuna dai la kifaa lililowasilishwa",
  "admin.network.kpi.mappings": "Eneo kwenye Kidhibiti",
  "admin.network.kpi.mappingsHint":
    "{provisioned} kati ya {total} zimekamilika",
  "admin.network.kpi.mappingsHintEmpty":
    "Hakuna eneo lililounganishwa na Kidhibiti bado",
  "admin.network.kpi.mappingsFailing": "{count} zinahitaji uamuzi wa mtendaji",
  "admin.network.kpi.mappingsUnmapped": "Eneo {count} hazina Kidhibiti bado",
  "admin.network.kpi.devices": "Vifaa vinavyohudumiwa",
  "admin.network.kpi.devicesHint": "{adopted} vimesajiliwa kwenye Kidhibiti",
  "admin.network.kpi.devicesUnassigned": "{count} havina Kidhibiti",
  "admin.network.kpi.devicesHintEmpty": "Hakuna kifaa kilichosajiliwa bado",
  "admin.network.kpi.operations": "Shughuli za mtandao",
  "admin.network.kpi.operationsHint":
    "{succeeded} zimefanikiwa · {running} zinaendelea",
  "admin.network.kpi.operationsStuck":
    "{count} zimekwama baada ya kumaliza majaribio",
  "admin.network.kpi.operationsHintEmpty":
    "Hakuna kilichotumwa kwa Kidhibiti bado",

  // ── Mtandao · kadi za mgawanyo ───────────────────────────────────────────
  "admin.network.distribution.title": "Hali ya kila kitu",
  "admin.network.distribution.description":
    "Kila hali iliyopo kwenye mtandao, imehesabiwa.",
  "admin.network.distribution.sites": "Hali za eneo",
  "admin.network.distribution.sitesHint":
    "Eneo za wauzaji na kiwango ambacho usajili ulifikia",
  "admin.network.distribution.mappings": "Uunganishaji wa Kidhibiti",
  "admin.network.distribution.mappingsHint":
    "Jinsi kila eneo lilivyokubaliwa na Kidhibiti chake",
  "admin.network.distribution.claims": "Madai ya vifaa",
  "admin.network.distribution.claimsHint":
    "Ukaguzi wa umiliki na kile usajili ulioripoti",
  "admin.network.distribution.operations": "Shughuli za mtandao",
  "admin.network.distribution.operationsHint":
    "Kazi zilizopangwa kwa Kidhibiti, au zilizojibiwa nacho",
  "admin.network.distribution.empty": "Hakuna kilichorekodiwa bado",
  "admin.network.distribution.total": "{count} jumla",

  // ── Mtandao · hali ───────────────────────────────────────────────────────
  "admin.network.state.REQUESTED": "Imeombwa",
  "admin.network.state.PROVISIONING": "Inasajiliwa",
  "admin.network.state.AWAITING_DEVICE": "Inasubiri kifaa",
  "admin.network.state.READY": "Tayari",
  "admin.network.state.FAILED": "Imeshindikana",
  "admin.network.state.NEEDS_REVIEW": "Inahitaji ukaguzi",
  "admin.network.state.PENDING": "Inasubiri",
  "admin.network.state.PROVISIONED": "Imekamilika",
  "admin.network.state.MANUAL_REQUIRED": "Hatua za mikono zinahitajika",
  "admin.network.state.SUBMITTED": "Imewasilishwa",
  "admin.network.state.APPROVED": "Imeidhinishwa",
  "admin.network.state.REJECTED": "Imekataliwa",
  "admin.network.state.ADOPTION_PENDING": "Usajili unasubiri",
  "admin.network.state.ADOPTED": "Imesajiliwa",
  "admin.network.state.UNMAPPED": "Hakuna Kidhibiti bado",
  "admin.network.state.RUNNING": "Inaendelea",
  "admin.network.state.SUCCEEDED": "Imefanikiwa",
  "admin.network.state.UNKNOWN": "Haijulikani",
  "admin.network.state.UNSUPPORTED": "Haiungwi mkono",

  // ── Mtandao · jedwali la madai ya vifaa ──────────────────────────────────
  "admin.network.claims.title": "Madai ya vifaa yanayosubiri ukaguzi",
  "admin.network.claims.description":
    "Kuidhinisha ni uthibitisho wa umiliki — kuandika MAC pekee hakutoshi. Kisha usajili hujaribiwa kwenye Kidhibiti.",
  "admin.network.claims.empty": "Hakuna dai la kifaa linalosubiri.",
  "admin.network.claims.approve": "Idhinisha",
  "admin.network.claims.reject": "Kataa",
  "admin.network.claims.approvePrompt":
    "Maelezo ya kuidhinisha (mf. picha ya lebo ilikaguliwa)",
  "admin.network.claims.rejectPrompt": "Sababu ya kukataa",
  "admin.network.claims.col.reseller": "Muuza / eneo",
  "admin.network.claims.col.device": "Kifaa",
  "admin.network.claims.col.submitted": "Imewasilishwa",
  "admin.network.claims.col.decision": "Uamuzi",
  "admin.network.claims.serial": "SN {serial}",
  "admin.network.claims.approvedFlash":
    "Dai limeidhinishwa — {mac}. Usajili hujaribiwa kwenye Kidhibiti na kuripotiwa tofauti.",
  "admin.network.claims.rejectedFlash": "Dai limekataliwa — {mac}",

  // ── Mtandao · tabs ───────────────────────────────────────────────────────
  "admin.network.tab.sites": "Eneo",
  "admin.network.tab.claims": "Madai",
  "admin.network.tab.ops": "Shughuli",

  // ── Mtandao · jedwali la eneo ────────────────────────────────────────────
  "admin.network.sites.title": "Eneo",
  "admin.network.sites.description":
    "Kila eneo la muuza na Kidhibiti kinachokihudumia.",
  "admin.network.sites.empty": "Hakuna eneo bado.",
  "admin.network.sites.searchTitle": "Tafuta eneo",
  "admin.network.sites.search": "Tafuta eneo, muuza au slug",
  "admin.network.sites.showing": "{shown} kati ya {total}",
  "admin.network.sites.noMatch": "Hakuna eneo linalolingana na vichujio hivi.",
  "admin.network.sites.noMatchHint":
    "Futa utafutaji au chagua hali / uunganishaji mwingine.",
  "admin.network.sites.filter.all": "Zote",
  "admin.network.sites.filter.mappingAll": "Uunganishaji wowote",
  "admin.network.sites.filter.mapped": "Kwenye Kidhibiti",
  "admin.network.sites.filter.unmapped": "Bila Kidhibiti",
  "admin.network.sites.col.site": "Eneo",
  "admin.network.sites.col.state": "Hali",
  "admin.network.sites.col.mapping": "Uunganishaji wa Kidhibiti",
  "admin.network.sites.col.devices": "Vifaa",
  "admin.network.sites.col.created": "Kimeundwa",
  "admin.network.sites.noMapping": "hakuna",
  "admin.network.sites.reprovision": "Jaribu kusanidi tena",
  "admin.network.sites.reprovisionHint":
    "Huweka tena ombi la eneo kwa Kidhibiti; ni salama kurudia.",

  // ── Mtandao · jedwali la shughuli ────────────────────────────────────────
  "admin.network.ops.title": "Shughuli za mtandao",
  "admin.network.ops.description":
    "Kazi zilizotumwa kwa Kidhibiti, na rekodi yake ya majaribio ikihifadhiwa kikamilifu.",
  "admin.network.ops.empty": "Hakuna shughuli za mtandao zilizorekodiwa.",
  "admin.network.ops.filterTitle": "Chuja shughuli",
  "admin.network.ops.col.operation": "Shughuli",
  "admin.network.ops.col.state": "Hali inayoonekana",
  "admin.network.ops.col.attempts": "Majaribio",
  "admin.network.ops.col.error": "Hitilafu ya mwisho",
  "admin.network.ops.col.retry": "Majaribio yanayofuata",
  "admin.network.ops.col.updated": "Imesasishwa",
  "admin.network.ops.filter": "Chuja shughuli kwa hali",
  "admin.network.ops.filterAll": "Hali zote",

  // ── Mtandao · za pamoja ──────────────────────────────────────────────────
  "admin.network.none": "—",

  // ── Malipo · kichwa ──────────────────────────────────────────────────────
  "admin.payments.eyebrow": "Fedha · Malipo",
  "admin.payments.title": "Malipo & usuluhishaji",
  "admin.payments.description":
    "Ni webhook iliyosainiwa ya mtoa huduma au ukaguzi ulioidhinishwa pekee unaoweza kutangaza fedha kuwa zimepokelewa. Kusuluhisha humuuliza mtoa huduma ukweli; hakitangazi malipo kuwa yamelipwa chenyewe.",
  "admin.payments.hero.attempts": "Majaribio {count}",
  "admin.payments.hero.collected": "{amount} yamekusanywa",
  "admin.payments.hero.review": "{count} yanahitaji ukaguzi",
  "admin.payments.hero.clear": "Hakuna kinachohitaji ukaguzi",
  "admin.payments.action.refresh": "Sasisha idadi",

  // ── Malipo · mwenendo & mchanganyiko ─────────────────────────────────────
  "admin.payments.trend.title": "Mwenendo wa makusanyo",
  "admin.payments.trend.description":
    "Makusanyo ya Snippe yaliyokamilika katika siku {days} zilizopita",
  "admin.payments.trend.guest": "WiFi ya wageni",
  "admin.payments.trend.subscription": "Usajili",
  "admin.payments.mix.title": "Hali ya majaribio ya Snippe",
  "admin.payments.mix.description":
    "Mahali kila jaribio la malipo lilipo katika mzunguko wa mtoa huduma",
  "admin.payments.mix.center": "Majaribio",
  "admin.payments.tab.attempts": "Miamala",
  "admin.payments.tab.webhooks": "Webhook",
  "admin.payments.attempts.filterTitle": "Tafuta muamala",
  "admin.payments.webhooks.filterTitle": "Chuja webhook",

  // ── Malipo · safu ya KPI ─────────────────────────────────────────────────
  "admin.payments.kpi.collected": "Yaliyokusanywa (ghafi)",
  "admin.payments.kpi.collectedHint": "Majaribio {count} yaliyokamilika",
  "admin.payments.kpi.collectedEmpty": "Hakuna malipo yaliyokamilika bado",
  "admin.payments.kpi.successful": "Malipo yaliyofanikiwa",
  "admin.payments.kpi.successfulHint":
    "{rate}% ya majaribio {total} yalifikia fedha kupokelewa",
  "admin.payments.kpi.successfulHintEmpty":
    "Hakuna jaribio la malipo lililorekodiwa bado",
  "admin.payments.kpi.settlement": "Yanasubiri usuluhishaji",
  "admin.payments.kpi.settlementHint":
    "{amount} ya mauzo yaliyokamilika yanasubiri ada ya mtoa huduma",
  "admin.payments.kpi.settlementClear":
    "Kila mauzo yaliyokamilika yana ada ya mtoa huduma iliyorekodiwa",
  "admin.payments.kpi.review": "Zinasubiri msimamizi",
  "admin.payments.kpi.reviewHint":
    "Majaribio {review} yanahitaji uamuzi · webhooks {webhooks} zimeshindikana au zimetengwa · {unsettled} zinasubiri usuluhishaji",
  "admin.payments.kpi.reviewClear": "Hakuna kinachosubiri msimamizi",
  "admin.payments.kpi.fees": "Ada za mtoa huduma",
  "admin.payments.kpi.feesHint": "Salio baada ya ada {net}",
  "admin.payments.kpi.feesEmpty":
    "Hakuna ada ya mtoa huduma iliyorekodiwa bado",

  // ── Malipo · kadi za mgawanyo ────────────────────────────────────────────
  "admin.payments.distribution.title": "Fedha zilipo",
  "admin.payments.distribution.description":
    "Kila hali inayoshikiliwa na malipo au webhook kwa sasa, ikihesabiwa.",
  "admin.payments.distribution.attempts": "Hali za malipo",
  "admin.payments.distribution.attemptsHint":
    "Kila jaribio lilifikia wapi na mtoa huduma",
  "admin.payments.distribution.orders": "Hali za malipo ya oda",
  "admin.payments.distribution.ordersHint":
    "Oda yenyewe inaamini nini kuhusu malipo",
  "admin.payments.distribution.providers": "Mchanganyiko wa watoa huduma",
  "admin.payments.distribution.providersHint":
    "Majaribio kwa mtoa huduma, na fedha zilizopokelewa",
  "admin.payments.distribution.webhooks": "Kikasha cha webhooks",
  "admin.payments.distribution.webhooksHint":
    "Kila tukio lililosainiwa lililotumwa na mtoa huduma",
  "admin.payments.distribution.empty": "Hakuna kilichorekodiwa bado",
  "admin.payments.distribution.total": "Jumla {count}",

  // ── Malipo · hali ────────────────────────────────────────────────────────
  "admin.payments.state.CREATED": "Imeundwa",
  "admin.payments.state.DISPATCHING": "Inatumwa",
  "admin.payments.state.PENDING": "Inasubiri",
  "admin.payments.state.UNKNOWN": "Haijulikani",
  "admin.payments.state.COMPLETED": "Imekamilika",
  "admin.payments.state.FAILED": "Imeshindikana",
  "admin.payments.state.VOIDED": "Imehalifu",
  "admin.payments.state.EXPIRED": "Imeisha muda",
  "admin.payments.state.NEEDS_REVIEW": "Inahitaji ukaguzi",
  "admin.payments.state.UNPAID": "Haijalipwa",
  "admin.payments.state.PAID": "Imelipwa",
  "admin.payments.state.OVERPAID": "Imelipwa zaidi",
  "admin.payments.state.CANCELLED": "Imeghairiwa",
  "admin.payments.state.REFUND_PENDING": "Marejesho yanasubiri",
  "admin.payments.state.REFUNDED": "Yamerejeshwa",
  "admin.payments.state.RECEIVED": "Imepokelewa",
  "admin.payments.state.PROCESSED": "Imeshughulikiwa",
  "admin.payments.state.QUARANTINED": "Imetengwa",
  "admin.payments.state.IGNORED": "Imepuuzwa",

  // ── Malipo · utekelezaji ─────────────────────────────────────────────────
  "admin.payments.fulfillment.NOT_STARTED": "Haujaanza",
  "admin.payments.fulfillment.PENDING": "Unasubiri",
  "admin.payments.fulfillment.FULFILLED": "Umetekelezwa",
  "admin.payments.fulfillment.FAILED": "Umeshindikana",
  "admin.payments.fulfillment.NEEDS_REVIEW": "Unahitaji ukaguzi",

  // ── Malipo · jedwali la majaribio ────────────────────────────────────────
  "admin.payments.attempts.title": "Majaribio ya malipo",
  "admin.payments.attempts.description":
    "Safu moja kwa kila jaribio la kukusanya fedha, pamoja na oda inayohusika.",
  "admin.payments.attempts.empty": "Hakuna jaribio la malipo linalolingana.",
  "admin.payments.attempts.search": "Tafuta kumbukumbu, muuza, eneo au mlipaji",
  "admin.payments.attempts.filterState": "Chuja kwa hali",
  "admin.payments.attempts.filterProvider": "Chuja kwa mtoa huduma",
  "admin.payments.attempts.allStates": "Hali zote",
  "admin.payments.attempts.allProviders": "Watoa huduma wote",
  "admin.payments.attempts.count": "{shown} kati ya majaribio {total}",
  "admin.payments.attempts.col.purpose": "Madhumuni",
  "admin.payments.attempts.col.amount": "Inayotarajiwa / iliyopokelewa",
  "admin.payments.attempts.col.state": "Jaribio",
  "admin.payments.attempts.col.order": "Oda",
  "admin.payments.attempts.col.reference": "Kumbukumbu",
  "admin.payments.attempts.col.created": "Imeundwa",
  "admin.payments.attempts.col.actions": "Vitendo",
  "admin.payments.attempts.purpose.guest": "WiFi ya mgeni",
  "admin.payments.attempts.purpose.subscription": "Usajili",
  "admin.payments.attempts.expected": "Inatarajiwa {amount}",
  "admin.payments.attempts.received": "Imepokelewa {amount}",
  "admin.payments.attempts.fee": "Ada {amount}",
  "admin.payments.attempts.feeUnknown": "Ada haijulikani bado",
  "admin.payments.attempts.checked": "Ilifanywa ukaguzi {when}",
  "admin.payments.attempts.neverChecked": "Haijafanyiwa ukaguzi",
  "admin.payments.attempts.reseller": "Muuza",
  "admin.payments.attempts.site": "Eneo",
  "admin.payments.attempts.payer": "Mlipaji",
  "admin.payments.attempts.action.reconcile": "Suluhisha",
  "admin.payments.attempts.action.settle": "Rekodi ada",
  "admin.payments.attempts.action.detail": "Maelezo",
  "admin.payments.attempts.action.showMore": "Onyesha zaidi",
  "admin.payments.attempts.reconcileSuccess": "Mtoa huduma amejibu — {result}",
  "admin.payments.attempts.reconcileFailed":
    "Ukaguzi kwa mtoa huduma umeshindikana: {error}",

  // ── Malipo · matokeo ya kusuluhisha ──────────────────────────────────────
  "admin.payments.reconcile.result.applied":
    "Malipo yalithibitishwa na kutumika.",
  "admin.payments.reconcile.result.duplicate":
    "Mtoa huduma alithibitisha malipo ambayo yalikuwa yamerekodiwa tayari.",
  "admin.payments.reconcile.result.overpaid":
    "Malipo ya pili yalithibitishwa na kurekodiwa kama malipo ya ziada.",
  "admin.payments.reconcile.result.ignored":
    "Mtoa huduma alijibu, lakini jaribio hili lilikuwa limekwisha.",
  "admin.payments.reconcile.result.pending":
    "Mtoa huduma bado anaripoti malipo haya kama yanasubiri.",
  "admin.payments.reconcile.result.unmatched":
    "Mtoa huduma hana malipo ya kumbukumbu hii.",
  "admin.payments.reconcile.result.mismatch":
    "Kiasi au sarafu hailingani na oda.",
  "admin.payments.reconcile.result.lookup_failed":
    "Ukaguzi kwa mtoa huduma umeshindikana; angalia hitilafu ya mwisho ya jaribio.",

  // ── Malipo · kidirisha cha kusuluhisha ───────────────────────────────────
  "admin.payments.reconcile.title": "Suluhisha na mtoa huduma",
  "admin.payments.reconcile.note":
    "Hii inamuuliza mtoa huduma hali halisi ya malipo. Hakitangazi malipo kuwa yamelipwa chenyewe — ni jibu la kukamilika pekee linalofanya hivyo.",
  "admin.payments.reconcile.confirm": "Uliza mtoa huduma",

  // ── Malipo · kidirisha cha kurekodi ada ──────────────────────────────────
  "admin.payments.settle.title": "Rekodi ada ya mtoa huduma",
  "admin.payments.settle.note":
    "Mauzo yalikamilika kabla ada ya mtoa huduma kujulikana, hivyo fedha za muuza zimehifadhiwa hadi usuluhishaji. Kurekodi ada halisi huziachilia fedha zote zilizohifadhiwa — ada hiyo inaingia kama gharama ya jukwaa, haikatwi kwenye fedha za muuza.",
  "admin.payments.settle.feeLabel": "Ada ya mtoa huduma (TZS)",
  "admin.payments.settle.feeHint":
    "Isome kutoka taarifa ya mtoa huduma. Haiwezi kuzidi salio lililohifadhiwa.",
  "admin.payments.settle.pendingLabel": "Limehifadhiwa hadi usuluhishaji",
  "admin.payments.settle.reasonLabel": "Sababu (inakaguliwa)",
  "admin.payments.settle.reasonPlaceholder":
    "mf. taarifa ya M-Pesa 2026-10-02, mstari 14",
  "admin.payments.settle.tooShort": "Sababu ya angalau herufi 3 inahitajika.",
  "admin.payments.settle.feeRequired":
    "Weka ada ya mtoa huduma kutoka taarifa.",
  "admin.payments.settle.confirm": "Rekodi ada",
  "admin.payments.settle.success": "Ada ya mtoa huduma imerekodiwa — {amount}",

  // ── Malipo · kidirisha cha maelezo ───────────────────────────────────────
  "admin.payments.detail.title": "Jaribio la malipo",
  "admin.payments.detail.section.identity": "Jaribio hili ni nini",
  "admin.payments.detail.section.money": "Fedha",
  "admin.payments.detail.section.timeline": "Mfuatilio wa matukio",
  "admin.payments.detail.order": "Oda",
  "admin.payments.detail.purpose": "Madhumuni",
  "admin.payments.detail.reseller": "Muuza",
  "admin.payments.detail.site": "Eneo",
  "admin.payments.detail.payer": "Mlipaji",
  "admin.payments.detail.provider": "Mtoa huduma",
  "admin.payments.detail.reference": "Kumbukumbu ya mtoa huduma",
  "admin.payments.detail.idempotency": "Ufunguo wa idempotency",
  "admin.payments.detail.expected": "Inayotarajiwa",
  "admin.payments.detail.received": "Iliyopokelewa",
  "admin.payments.detail.fee": "Ada ya mtoa huduma",
  "admin.payments.detail.state": "Hali ya jaribio",
  "admin.payments.detail.orderState": "Hali ya malipo ya oda",
  "admin.payments.detail.fulfillment": "Utekelezaji",
  "admin.payments.detail.created": "Imeundwa",
  "admin.payments.detail.completed": "Imekamilika",
  "admin.payments.detail.lastChecked": "Ukaguzi wa mwisho",
  "admin.payments.detail.expires": "Inaisha",
  "admin.payments.detail.paidAt": "Oda ililipwa",
  "admin.payments.detail.error": "Hitilafu ya mwisho ya mtoa huduma",
  "admin.payments.detail.close": "Funga",

  // ── Malipo · kikasha cha webhooks ────────────────────────────────────────
  "admin.payments.webhooks.title": "Kikasha cha webhooks",
  "admin.payments.webhooks.description":
    "Kila tukio lililosainiwa lililotumwa na mtoa huduma, na tulichokifanya.",
  "admin.payments.webhooks.empty": "Hakuna webhook inayolingana.",
  "admin.payments.webhooks.filterState": "Chuja webhooks kwa hali",
  "admin.payments.webhooks.allStates": "Hali zote",
  "admin.payments.webhooks.count": "{shown} kati ya matukio {total}",
  "admin.payments.webhooks.col.event": "Tukio",
  "admin.payments.webhooks.col.provider": "Mtoa huduma",
  "admin.payments.webhooks.col.state": "Hali",
  "admin.payments.webhooks.col.attempts": "Majaribio",
  "admin.payments.webhooks.col.received": "Imepokelewa",
  "admin.payments.webhooks.col.processed": "Imeshughulikiwa",
  "admin.payments.webhooks.notProcessed": "Haijashughulikiwa",
  "admin.payments.webhooks.account": "Akaunti {id}",

  // ── Malipo · za pamoja ───────────────────────────────────────────────────
  "admin.payments.none": "—",
  "admin.payments.dialog.cancel": "Ghairi",

  // ── Withdrawals ─────────────────────────────────────────────────────────
  "admin.withdrawals.eyebrow": "Fedha · Malipo ya kutolewa",
  "admin.withdrawals.title": "Utoaji fedha & malipo ya kutolewa",
  "admin.withdrawals.description":
    "Fedha za mnufaika hufungwa kwenye leja mara ombi linapotumwa. Kuidhinisha hutuma malipo kwa mtoa huduma; kukataa au kushindwa hurejesha kile kilichofungwa. Kila uamuzi huandikwa kwenye kumbukumbu na unahitaji sababu.",
  "admin.withdrawals.action.refresh": "Onyesha upya hesabu",
  "admin.withdrawals.trend.title": "Mwenendo wa malipo ya kutolewa",
  "admin.withdrawals.trend.description":
    "Malipo yaliyokamilika katika siku {days} zilizopita",
  "admin.withdrawals.trend.reseller": "Wauzaji",
  "admin.withdrawals.trend.agent": "Mawakala",
  "admin.withdrawals.mix.title": "Hali ya maombi",
  "admin.withdrawals.mix.description":
    "Mahali kila ombi la malipo lilipo katika mzunguko",
  "admin.withdrawals.mix.center": "Maombi",
  "admin.withdrawals.requests.filterTitle": "Tafuta malipo",
  "admin.withdrawals.hero.reserveHeld": "Imefungwa",
  "admin.withdrawals.hero.attention": "{count} zinahitaji mtu",
  "admin.withdrawals.hero.requests": "Maombi {count}",
  "admin.withdrawals.loading": "Inapakia…",
  "admin.withdrawals.filter.state": "Hali",
  "admin.withdrawals.filter.allStates": "Hali zote",
  "admin.withdrawals.filter.beneficiary": "Mnufaika",
  "admin.withdrawals.filter.allBeneficiaries": "Wanufaika wote",
  "admin.withdrawals.filter.search": "Tafuta mnufaika, simu au kumbukumbu",
  "admin.withdrawals.filter.clear": "Ondoa vichujio",
  "admin.withdrawals.filter.none": "Hakuna kichujio kinacholingana.",
  "admin.withdrawals.kpi.awaiting.title": "Yanasubiri uamuzi",
  "admin.withdrawals.kpi.awaiting.hint": "Maombi {count} yanashikilia {amount}",
  "admin.withdrawals.kpi.awaiting.empty": "Hakuna kinachokusubiri",
  "admin.withdrawals.kpi.awaiting.oldest":
    "La zamani zaidi limesubiri saa {hours}",
  "admin.withdrawals.kpi.inFlight.title": "Njiani",
  "admin.withdrawals.kpi.inFlight.hint":
    "Yameidhinishwa au yametumwa, hayajakamilika",
  "admin.withdrawals.kpi.inFlight.empty": "Hakuna malipo yaliyo njiani",
  "admin.withdrawals.kpi.inFlight.stale":
    "{count} yamekwama nje ya muda wa kujaribu tena",
  "admin.withdrawals.kpi.paid.title": "Yamelipwa",
  "admin.withdrawals.kpi.paid.hint":
    "{count} zimekamilika · wastani {amount} kwa malipo",
  "admin.withdrawals.kpi.paid.empty": "Hakuna malipo yaliyokamilika",
  "admin.withdrawals.kpi.paid.fees": "Ada za mtoa huduma {amount}",
  "admin.withdrawals.kpi.reserve.title": "Akiba iliyofungwa",
  "admin.withdrawals.kpi.reserve.hint":
    "Imeahidiwa kwa malipo {count} yasiyokamilika",
  "admin.withdrawals.kpi.reserve.empty": "Hakuna kilichofungwa",
  "admin.withdrawals.kpi.reserve.released": "{amount} imerejeshwa",
  "admin.withdrawals.kpi.attention.title": "Zinahitaji msimamizi",
  "admin.withdrawals.kpi.attention.hint":
    "{review} zinahitaji ukaguzi · {unknown} hazijulikani · {stale} zimekwama",
  "admin.withdrawals.kpi.attention.clear": "Kila kitu kimehesabiwa",
  "admin.withdrawals.kpi.failed": "{count} zimeshindwa",
  "admin.withdrawals.board.title": "Fedha zilipo",
  "admin.withdrawals.board.hint":
    "Mitazamo minne ya akiba hiyo hiyo: hali za maombi, majaribio ya mtoa huduma, wanufaika wanaolipwa, na akiba ilipoishia.",
  "admin.withdrawals.states.title": "Hali za maombi",
  "admin.withdrawals.states.hint":
    "Kila ombi la malipo liliishia wapi. Bonyeza mstari kuchuja jedwali.",
  "admin.withdrawals.states.total": "Jumla {count}",
  "admin.withdrawals.states.empty": "Hakuna ombi la malipo lililorekodiwa.",
  "admin.withdrawals.attempts.title": "Majaribio ya malipo",
  "admin.withdrawals.attempts.hint":
    "Kile mtoa huduma alipokea kweli, ikiwemo tusiyo na uhakika nayo.",
  "admin.withdrawals.attempts.empty":
    "Hakuna jaribio lililotumwa kwa mtoa huduma.",
  "admin.withdrawals.attempts.open": "{count} wazi",
  "admin.withdrawals.attempts.stale": "{count} hayawezi kujaribiwa tena salama",
  "admin.withdrawals.beneficiaries.title": "Mchanganyiko wa wanufaika",
  "admin.withdrawals.beneficiaries.hint":
    "Fedha za nani zinatoka, na kiasi gani.",
  "admin.withdrawals.beneficiaries.total": "Wanufaika {count}",
  "admin.withdrawals.beneficiaries.empty": "Hakuna mnufaika aliyeomba malipo.",
  "admin.withdrawals.money.title": "Akiba ilienda wapi",
  "admin.withdrawals.money.hint":
    "Fedha zilizofungwa zilikamilika kwa mtoa huduma au zilirudi kwa mnufaika.",
  "admin.withdrawals.money.held": "Bado imefungwa",
  "admin.withdrawals.money.heldHint": "Maombi {count} hayajakamilika",
  "admin.withdrawals.money.paidOut": "Imelipwa kwa wanufaika",
  "admin.withdrawals.money.paidOutHint": "Malipo {count} yamekamilika",
  "admin.withdrawals.money.released": "Imerejeshwa",
  "admin.withdrawals.money.releasedHint": "{count} zimeshindwa au zimekataliwa",
  "admin.withdrawals.money.providerFees": "Ada za mtoa huduma zilizolipwa",
  "admin.withdrawals.money.platformFees": "Ada ya jukwaa iliyopatikana",
  "admin.withdrawals.money.platformFeesUnset":
    "Hakuna ada ya utoaji ya jukwaa iliyowekwa, kwa hiyo hii ni sifuri.",
  "admin.withdrawals.money.absorbed":
    "Mtoa huduma alitoza {amount} zaidi ya ilivyokadiriwa kwenye malipo yaliyokamilika; jukwaa lililipia tofauti hiyo.",
  "admin.withdrawals.money.absorbedShort": "{amount} imelipiwa na jukwaa",
  "admin.withdrawals.money.principal": "Kiasi cha mnufaika",
  "admin.withdrawals.state.REQUESTED": "Inasubiri uamuzi",
  "admin.withdrawals.state.APPROVED": "Imeidhinishwa",
  "admin.withdrawals.state.PROCESSING": "Inashughulikiwa",
  "admin.withdrawals.state.UNKNOWN": "Matokeo hayajulikani",
  "admin.withdrawals.state.COMPLETED": "Imelipwa",
  "admin.withdrawals.state.FAILED": "Imeshindwa",
  "admin.withdrawals.state.REVERSED": "Imerejeshwa na mtoa huduma",
  "admin.withdrawals.state.REJECTED": "Imekataliwa",
  "admin.withdrawals.state.NEEDS_REVIEW": "Inahitaji ukaguzi",
  "admin.withdrawals.attempt.CREATED": "Imeundwa",
  "admin.withdrawals.attempt.DISPATCHING": "Inatumwa",
  "admin.withdrawals.attempt.PENDING": "Iko kwa mtoa huduma",
  "admin.withdrawals.attempt.UNKNOWN": "Haijulikani",
  "admin.withdrawals.attempt.COMPLETED": "Imekamilika",
  "admin.withdrawals.attempt.FAILED": "Imeshindwa",
  "admin.withdrawals.attempt.REVERSED": "Imerejeshwa",
  "admin.withdrawals.beneficiary.RESELLER": "Muuza",
  "admin.withdrawals.beneficiary.AGENT": "Wakala",
  "admin.withdrawals.reserve.held": "Imefungwa",
  "admin.withdrawals.reserve.released": "Imerejeshwa",
  "admin.withdrawals.reserve.paid": "Imelipwa",
  "admin.withdrawals.allocation.reserved": "Imefungwa",
  "admin.withdrawals.allocation.released": "Imerejeshwa",
  "admin.withdrawals.allocation.paid": "Imelipwa",
  "admin.withdrawals.fees.provider": "Mtoa huduma",
  "admin.withdrawals.fees.platform": "Jukwaa",
  "admin.withdrawals.accountMasked": "Akaunti {phone}",
  "admin.withdrawals.noContact": "Hakuna simu iliyorekodiwa",
  "admin.withdrawals.requests.title": "Maombi ya malipo",
  "admin.withdrawals.requests.description":
    "Mapya kwanza. Idhinisha au kataa ombi, au uliza mtoa huduma ukweli kuhusu malipo yaliyokwama.",
  "admin.withdrawals.requests.empty": "Hakuna ombi la malipo lililofanywa.",
  "admin.withdrawals.requests.noMatch":
    "Hakuna ombi linalolingana na vichujio hivi.",
  "admin.withdrawals.requests.count": "{shown} kati ya maombi {total}",
  "admin.withdrawals.requests.showMore": "Onyesha {count} zaidi",
  "admin.withdrawals.requests.truncated":
    "Maombi {total} mapya pekee yamepakiwa.",
  "admin.withdrawals.col.beneficiary": "Mnufaika",
  "admin.withdrawals.col.payout": "Malipo",
  "admin.withdrawals.col.fees": "Ada",
  "admin.withdrawals.col.totalDebit": "Jumla iliyotoa",
  "admin.withdrawals.col.reserve": "Akiba",
  "admin.withdrawals.col.state": "Hali",
  "admin.withdrawals.col.requested": "Iliombwa",
  "admin.withdrawals.col.actions": "Vitendo",
  "admin.withdrawals.age.hours": "saa {count} zilizopita",
  "admin.withdrawals.age.days": "siku {count} zilizopita",
  "admin.withdrawals.age.now": "sasa hivi",
  "admin.withdrawals.oldest": "Inasubiri uamuzi kwa saa {hours}",
  "admin.withdrawals.action.approve": "Idhinisha",
  "admin.withdrawals.action.reject": "Kataa",
  "admin.withdrawals.action.reconcile": "Linganisha",
  "admin.withdrawals.action.detail": "Maelezo",
  "admin.withdrawals.decision.approveTitle": "Idhinisha malipo haya?",
  "admin.withdrawals.decision.approveNote":
    "Akiba ipo tayari kwenye leja. Kuidhinisha hutuma malipo kwa mtoa huduma na hayawezi kurudishwa kutoka hapa.",
  "admin.withdrawals.decision.rejectTitle": "Kataa malipo haya?",
  "admin.withdrawals.decision.rejectNote":
    "Akiba yote — kiasi, ada ya mtoa huduma na ada ya jukwaa — inarudi mara moja kwenye salio la mnufaika.",
  "admin.withdrawals.decision.rejectWarning":
    "Mnufaika anaona note hii. Sema nini kirekebishwe, si kwamba imeshindwa tu.",
  "admin.withdrawals.decision.approveReasonLabel":
    "Note ya uidhinishaji (kwenye kumbukumbu)",
  "admin.withdrawals.decision.rejectReasonLabel":
    "Sababu ya kukataa (inaonekana kwa mnufaika)",
  "admin.withdrawals.decision.reasonPlaceholder":
    "mf. mnufaika alithibitishwa kwa simu tarehe 02 Okt",
  "admin.withdrawals.decision.tooShort": "Toa sababu ya angalau herufi 3.",
  "admin.withdrawals.decision.summary.beneficiary": "Mnufaika",
  "admin.withdrawals.decision.summary.destination": "Marudio",
  "admin.withdrawals.decision.summary.amount": "Mnufaika anapokea",
  "admin.withdrawals.decision.summary.totalDebit":
    "Jumla inayotoka kwenye salio",
  "admin.withdrawals.decision.summary.waiting": "Muda wa kusubiri",
  "admin.withdrawals.reconcile.title": "Uliza mtoa huduma",
  "admin.withdrawals.reconcile.note":
    "Inatafuta malipo kwa mtoa huduma na kutumia kile wanachoripoti. Hakuna kinachobadilishwa mtoa huduma asipojibu.",
  "admin.withdrawals.reconcile.attempt": "Jaribio la mwisho",
  "admin.withdrawals.reconcile.reference": "Kumbukumbu ya mtoa huduma",
  "admin.withdrawals.reconcile.noReference":
    "Hakuna kumbukumbu — jaribio hili halikufika kwa mtoa huduma",
  "admin.withdrawals.reconcile.none":
    "Hakuna jaribio lililotumwa kwa ombi hili.",
  "admin.withdrawals.reconcile.run": "Linganisha sasa",
  "admin.withdrawals.reconcile.running": "Inauliza mtoa huduma…",
  "admin.withdrawals.reconcile.close": "Funga",
  "admin.withdrawals.reconcile.result": "Mtoa huduma alisema",
  "admin.withdrawals.reconcile.result.no_attempt":
    "Hakuna kilichotumwa kwa ombi hili.",
  "admin.withdrawals.reconcile.result.pending":
    "Bado inashughulikiwa kwa mtoa huduma. Akiba inabaki imefungwa.",
  "admin.withdrawals.reconcile.result.completed":
    "Imethibitishwa kukamilika. Akiba sasa imetolewa kama iliyolipwa.",
  "admin.withdrawals.reconcile.result.failed":
    "Mtoa huduma anaripoti kushindwa. Akiba imerudi kwa mnufaika.",
  "admin.withdrawals.reconcile.result.reversed":
    "Mtoa huduma alirejesha malipo. Kiasi pekee kilirejeshwa.",
  "admin.withdrawals.reconcile.result.needs_review":
    "Mtoa huduma hakuweza kutujibu, na ni marehemu kujaribu tena salama. Imepandishwa kwa ukaguzi.",
  "admin.withdrawals.reconcile.result.duplicate":
    "Imekwisha tumika — mtoa huduma aliripoti matokeo haya awali.",
  "admin.withdrawals.reconcile.result.unmatched":
    "Mtoa huduma alirudisha kumbukumbu tusiyoitambua.",
  "admin.withdrawals.reconcile.result.ignored":
    "Mtoa huduma aliripoti hali tusiyoifanyia kazi.",
  "admin.withdrawals.reconcile.result.lookup_failed":
    "Mtoa huduma hakujibu. Hakuna kilichobadilika.",
  "admin.withdrawals.reconcile.result.error":
    "Utafutaji umeshindwa. Hakuna kilichobadilika.",
  "admin.withdrawals.detail.title": "Ombi la malipo",
  "admin.withdrawals.detail.section.identity": "Nani anatoa fedha",
  "admin.withdrawals.detail.section.money": "Fedha",
  "admin.withdrawals.detail.section.timeline": "Mfuatilio wa matukio",
  "admin.withdrawals.detail.section.attempts": "Majaribio kwa mtoa huduma",
  "admin.withdrawals.detail.section.allocations": "Kamisheni iliyotengwa",
  "admin.withdrawals.detail.beneficiary": "Mnufaika",
  "admin.withdrawals.detail.kind": "Aina",
  "admin.withdrawals.detail.handle": "Msimbo wa kumbukumbu",
  "admin.withdrawals.detail.contact": "Mawasiliano",
  "admin.withdrawals.detail.accountStatus": "Hali ya akaunti",
  "admin.withdrawals.detail.destination": "Marudio ya malipo",
  "admin.withdrawals.detail.destinationVerified": "Imethibitishwa",
  "admin.withdrawals.detail.destinationUnverified": "Haijathibitishwa",
  "admin.withdrawals.detail.destinationArchived": "Imefungwa — haitumiki tena",
  "admin.withdrawals.detail.request": "Ombi",
  "admin.withdrawals.detail.idempotency": "Ufunguo wa idempotency",
  "admin.withdrawals.detail.amount": "Kiasi cha mnufaika",
  "admin.withdrawals.detail.providerFee": "Ada ya mtoa huduma (iliyokadiriwa)",
  "admin.withdrawals.detail.platformFee": "Ada ya jukwaa",
  "admin.withdrawals.detail.totalDebit": "Jumla iliyotoa",
  "admin.withdrawals.detail.provider": "Mtoa huduma",
  "admin.withdrawals.detail.quotedAt": "Ilipokadiriwa",
  "admin.withdrawals.detail.state": "Hali",
  "admin.withdrawals.detail.created": "Iliombwa",
  "admin.withdrawals.detail.updated": "Ilisasishwa mara ya mwisho",
  "admin.withdrawals.detail.reviewedAt": "Iliamuliwa",
  "admin.withdrawals.detail.reviewReason": "Note ya uamuzi",
  "admin.withdrawals.detail.failureReason": "Sababu ya kushindwa",
  "admin.withdrawals.detail.attemptState": "Hali ya jaribio",
  "admin.withdrawals.detail.attemptRef": "Kumbukumbu",
  "admin.withdrawals.detail.attemptFee": "Ada halisi",
  "admin.withdrawals.detail.attemptError": "Hitilafu ya mtoa huduma",
  "admin.withdrawals.detail.attemptChecked": "Ukaguzi wa mwisho",
  "admin.withdrawals.detail.attemptCreated": "Ilitumwa",
  "admin.withdrawals.detail.noAttempts":
    "Hakuna kilichotumwa kwa mtoa huduma bado.",
  "admin.withdrawals.detail.noAllocations":
    "Hakuna kamisheni ya wakala iliyounganishwa na ombi hili.",
  "admin.withdrawals.detail.allocationTotal": "Mgawanyo {count} · {amount}",
  "admin.withdrawals.detail.close": "Funga",
  "admin.withdrawals.none": "—",
  "admin.withdrawals.dialog.cancel": "Ghairi",
  "admin.withdrawals.unknownBeneficiary": "Mnufaika haijulikani",

  // ── Ledger ────────────────────────────────────────────────────────────────
  "admin.ledger.eyebrow": "Fedha · Leja ya pande mbili",
  "admin.ledger.title": "Leja",
  "admin.ledger.description":
    "Kila shilingi iliyohamishwa, jinsi ilivyoandikwa. Maingizo haya yanaongezwa tu: hakuna linabadilishwa, kosa hurekebishwa kwa kuandika kinyume chake.",
  "admin.ledger.action.refresh": "Sasisha",
  "admin.ledger.trend.title": "Mwenendo wa uandikaji",
  "admin.ledger.trend.description":
    "Kiasi cha majarida katika siku {days} zilizopita",
  "admin.ledger.trend.inflow": "Fedha zinazoingia",
  "admin.ledger.trend.other": "Mienendo & marekebisho",
  "admin.ledger.mix.title": "Matukio ya jarida",
  "admin.ledger.mix.description": "Aina za uandikaji zilizopo kwenye kitabu",
  "admin.ledger.mix.center": "Majarida",
  "admin.ledger.tab.journals": "Majarida",
  "admin.ledger.tab.accounts": "Akaunti",
  "admin.ledger.journals.filterTitle": "Tafuta jarida",
  "admin.ledger.accounts.filterTitle": "Tafuta akaunti",
  "admin.ledger.hero.journals": "{count} majarida",
  "admin.ledger.hero.accounts": "{count} akaunti",
  "admin.ledger.hero.legs": "{count} maingizo",
  "admin.ledger.hero.balanced": "Debiti na krediti zinalingana",
  "admin.ledger.hero.unbalanced": "Hazilingani kwa {amount}",
  "admin.ledger.kpi.debits.title": "Debiti zilizoandikwa",
  "admin.ledger.kpi.debits.hint": "Akaunti {count} za debiti zinachangia",
  "admin.ledger.kpi.debits.empty":
    "Hakuna kilichoandikwa kwenye akaunti ya debiti.",
  "admin.ledger.kpi.credits.title": "Krediti zilizoandikwa",
  "admin.ledger.kpi.credits.hint": "Akaunti {count} za krediti zinachangia",
  "admin.ledger.kpi.credits.empty":
    "Hakuna kilichoandikwa kwenye akaunti ya krediti.",
  "admin.ledger.kpi.journals.title": "Majarida",
  "admin.ledger.kpi.journals.hint": "Aina {events} za tukio · ya kwanza {date}",
  "admin.ledger.kpi.journals.empty": "Hakuna kilichoandikwa bado.",
  "admin.ledger.kpi.journals.today": "{count} katika saa 24 zilizopita",
  "admin.ledger.kpi.accounts.title": "Akaunti",
  "admin.ledger.kpi.accounts.hint": "{count} kati ya {total} zina salio",
  "admin.ledger.kpi.accounts.empty": "Hakuna akaunti yenye salio bado.",
  "admin.ledger.kpi.accounts.sides": "{debit} za debiti · {credit} za krediti",
  "admin.ledger.kpi.integrity.title": "Mizani ya jaribio",
  "admin.ledger.kpi.integrity.balanced": "Inalingana",
  "admin.ledger.kpi.integrity.unbalanced": "Haizalingani",
  "admin.ledger.kpi.integrity.hint.balanced":
    "Kila ingizo lina upande wake wa pili. Leja iko sawa.",
  "admin.ledger.kpi.integrity.hint.unbalanced":
    "Debiti na krediti zinatofautiana kwa {amount}. Simamisha malipo na uchunguze.",
  "admin.ledger.kpi.integrity.reversals": "{count} maingizo ya kinyume",
  "admin.ledger.kpi.integrity.noReversals": "Hakuna marekebisho yaliyoandikwa",
  "admin.ledger.notice.unbalanced":
    "Debiti na krediti zinatofautiana kwa {amount}. Usaidie malipo yoyote hadi hili lielezwe.",

  "admin.ledger.board.title": "Umbo la leja",
  "admin.ledger.board.hint":
    "Mikato minne ya leja moja. Chagua safu yoyote kuchuja majedwali hapa chini.",
  "admin.ledger.events.title": "Iliyoandikwa kwa tukio",
  "admin.ledger.events.hint":
    "Fedha zinazoingia na kutoka, zimepangwa kwa tukio la biashara lililosababisha.",
  "admin.ledger.events.total": "{count} majarida",
  "admin.ledger.events.empty": "Hakuna jarida lililoandikwa bado.",
  "admin.ledger.obligations.title": "Inayodaiwa kwa kila upande",
  "admin.ledger.obligations.hint":
    "Akaunti za madeni pekee — kile jukwaa bado linashikilia kwa mtu mwingine.",
  "admin.ledger.obligations.total": "{amount} inayodaiwa",
  "admin.ledger.obligations.empty":
    "Hakuna inayodaiwa kwa mtu yeyote kwa sasa.",
  "admin.ledger.families.title": "Fedha ziko wapi",
  "admin.ledger.families.hint": "Akaunti zimepangwa kwa kazi yao.",
  "admin.ledger.families.total": "{count} akaunti",
  "admin.ledger.families.empty": "Hakuna akaunti iliyofunguliwa bado.",
  "admin.ledger.sides.title": "Pande mbili za leja",
  "admin.ledger.sides.hint":
    "Mali na gharama dhidi ya madeni na mapato. Pande zote mbili lazima zilingane.",
  "admin.ledger.sides.total": "{count} maingizo",
  "admin.ledger.sides.empty": "Hakuna kilichoandikwa bado.",
  "admin.ledger.sides.debit": "Upande wa debiti (mali, gharama)",
  "admin.ledger.sides.credit": "Upande wa krediti (madeni, mapato)",
  "admin.ledger.sides.difference": "Tofauti",

  "admin.ledger.family.CLEARING": "Mtoa huduma na usuluhishaji",
  "admin.ledger.family.OBLIGATION": "Inayodaiwa kwa wanufaika",
  "admin.ledger.family.REVENUE": "Mapato ya jukwaa",
  "admin.ledger.family.COST": "Gharama za jukwaa",
  "admin.ledger.owner.PLATFORM": "Jukwaa",
  "admin.ledger.owner.RESELLER": "Wauzaji upya",
  "admin.ledger.owner.AGENT": "Mawakala",
  "admin.ledger.side.DEBIT": "Ya debiti",
  "admin.ledger.side.CREDIT": "Ya krediti",

  "admin.ledger.account.PROVIDER_CLEARING": "Usuluhishaji wa mtoa huduma",
  "admin.ledger.account.PAYOUT_CLEARING": "Usuluhishaji wa malipo",
  "admin.ledger.account.PROVIDER_FEE_EXPENSE": "Ada za mtoa huduma",
  "admin.ledger.account.COMMISSION_EXPENSE": "Gharama ya kamisheni",
  "admin.ledger.account.OVERPAYMENT_LIABILITY": "Malipo ya ziada yanayodaiwa",
  "admin.ledger.account.RESELLER_PAYABLE": "Inayodaiwa kwa muuzaji upya",
  "admin.ledger.account.RESELLER_PENDING_SETTLEMENT":
    "Inayosubiri kwa muuzaji upya",
  "admin.ledger.account.AGENT_PENDING_PAYABLE": "Inayosubiri kwa wakala",
  "admin.ledger.account.AGENT_AVAILABLE_PAYABLE": "Inapatikana kwa wakala",
  "admin.ledger.account.WITHDRAWAL_RESERVE": "Akiba ya uondoaji",
  "admin.ledger.account.PLATFORM_SALE_FEE_REVENUE": "Mapato ya ada ya mauzo",
  "admin.ledger.account.PLATFORM_WITHDRAWAL_FEE_REVENUE":
    "Mapato ya ada ya uondoaji",
  "admin.ledger.account.PLATFORM_SUBSCRIPTION_REVENUE": "Mapato ya usajili",

  "admin.ledger.event.wifi_sale_receipt": "Mauzo ya Wi-Fi yamepokelewa",
  "admin.ledger.event.wifi_sale_settlement": "Mauzo ya Wi-Fi yamekamilika",
  "admin.ledger.event.subscription_receipt": "Usajili umepokelewa",
  "admin.ledger.event.overpayment": "Malipo ya ziada yamehifadhiwa",
  "admin.ledger.event.withdrawal_reserve": "Uondoaji umehifadhiwa",
  "admin.ledger.event.withdrawal_release": "Uondoaji umerejeshwa",
  "admin.ledger.event.payout_completed": "Malipo yamekamilika",
  "admin.ledger.event.payout_failed": "Malipo yameshindikana",
  "admin.ledger.event.payout_reversed": "Malipo yamekinyimwa",
  "admin.ledger.event.commission_accrual": "Kamisheni imepatikana",
  "admin.ledger.event.commission_release": "Kamisheni imetolewa",
  "admin.ledger.event.commission_reversal": "Kamisheni imekinyimwa",

  "admin.ledger.journals.title": "Jarida",
  "admin.ledger.journals.description":
    "Linaongezwa tu, jipya kwanza. Fungua ingizo kuona pande zote mbili za kila uandishi.",
  "admin.ledger.journals.filter.search": "Tafuta maelezo au ufunguo wa chanzo",
  "admin.ledger.journals.filter.event": "Tukio",
  "admin.ledger.journals.filter.allEvents": "Matukio yote",
  "admin.ledger.journals.filter.clear": "Ondoa vichujio",
  "admin.ledger.journals.count": "{shown} kati ya {total} majarida",
  "admin.ledger.journals.empty": "Hakuna jarida lililoandikwa.",
  "admin.ledger.journals.noMatch":
    "Hakuna jarida linalolingana na vichujio hivi.",
  "admin.ledger.journals.showMore": "Onyesha {count} zaidi",
  "admin.ledger.journals.truncated": "Majarida {total} mapya pekee yamepakiwa.",
  "admin.ledger.journals.col.entry": "Ingizo",
  "admin.ledger.journals.col.event": "Tukio",
  "admin.ledger.journals.col.legs": "Pande",
  "admin.ledger.journals.col.amount": "Kiasi",
  "admin.ledger.journals.col.posted": "Limeandikwa",
  "admin.ledger.journals.col.actions": "Vitendo",
  "admin.ledger.journals.legs": "pande {count}",
  "admin.ledger.journals.balanced": "Inalingana",
  "admin.ledger.journals.reversal": "Kinyume",
  "admin.ledger.journals.action.detail": "Maelezo",

  "admin.ledger.accounts.title": "Orodha ya akaunti",
  "admin.ledger.accounts.description":
    "Kila akaunti na maingizo yake na salio lake. Fedha kwanza.",
  "admin.ledger.accounts.filter.search": "Tafuta mmiliki, kodi au akaunti",
  "admin.ledger.accounts.filter.owner": "Mmiliki",
  "admin.ledger.accounts.filter.allOwners": "Wamiliki wote",
  "admin.ledger.accounts.filter.family": "Kazi",
  "admin.ledger.accounts.filter.allFamilies": "Kazi zote",
  "admin.ledger.accounts.filter.side": "Upande",
  "admin.ledger.accounts.filter.allSides": "Pande zote",
  "admin.ledger.accounts.count": "{shown} kati ya {total} akaunti",
  "admin.ledger.accounts.empty": "Hakuna akaunti iliyofunguliwa.",
  "admin.ledger.accounts.noMatch":
    "Hakuna akaunti inayolingana na vichujio hivi.",
  "admin.ledger.accounts.col.account": "Akaunti",
  "admin.ledger.accounts.col.side": "Upande",
  "admin.ledger.accounts.col.debits": "Debiti",
  "admin.ledger.accounts.col.credits": "Krediti",
  "admin.ledger.accounts.col.balance": "Salio",
  "admin.ledger.accounts.col.postings": "Maingizo",
  "admin.ledger.accounts.col.lastMovement": "Mwendo wa mwisho",
  "admin.ledger.accounts.zero": "Hakuna salio",
  "admin.ledger.accounts.unresolved": "Mmiliki hakupatikana",

  "admin.ledger.detail.title": "Ingizo la jarida",
  "admin.ledger.detail.section.identity": "Utambulisho",
  "admin.ledger.detail.section.postings": "Maingizo",
  "admin.ledger.detail.section.trail": "Marekebisho",
  "admin.ledger.detail.sourceKey": "Ufunguo wa chanzo",
  "admin.ledger.detail.event": "Tukio",
  "admin.ledger.detail.rawEvent": "Kama lilivyohifadhiwa",
  "admin.ledger.detail.actor": "Limeandikwa na",
  "admin.ledger.detail.system": "Mfumo (hakuna mtumiaji)",
  "admin.ledger.detail.created": "Limeandikwa",
  "admin.ledger.detail.legs": "Pande {count}",
  "admin.ledger.detail.status": "Hali",
  "admin.ledger.detail.status.posted": "Limeandikwa",
  "admin.ledger.detail.status.reversal": "Ingizo la kinyume",
  "admin.ledger.detail.reverses": "Linakinyima",
  "admin.ledger.detail.reversedBy": "Limekinyimwa na",
  "admin.ledger.detail.noTrail":
    "Hakuna marekebisho yaliyoandikwa dhidi ya ingizo hili.",
  "admin.ledger.detail.balanced": "Debiti na krediti zinalingana",
  "admin.ledger.detail.unbalanced": "Ingizo hili hazilingani",
  "admin.ledger.detail.col.account": "Akaunti",
  "admin.ledger.detail.col.debit": "Debiti",
  "admin.ledger.detail.col.credit": "Krediti",
  "admin.ledger.detail.col.balanceAfter": "Salio baada",
  "admin.ledger.detail.total": "Jumla",
  "admin.ledger.detail.loading": "Inapakia ingizo…",
  "admin.ledger.detail.failed": "Imeshindwa kupakia ingizo hili.",
  "admin.ledger.detail.close": "Funga",
  "admin.ledger.none": "—",

  // ── Settings ──────────────────────────────────────────────────────────────
  "admin.settings.eyebrow": "Fedha · Mipangilio ya jukwaa",
  "admin.settings.title": "Mipangilio",
  "admin.settings.description":
    "Namba mbili ambazo jukwaa linatoza. Zote mbili hunakiliwa kwenye kila mauzo na kila malipo, kwa hivyo mabadiliko hapa hayabadilishi rekodi iliyopo.",
  "admin.settings.action.refresh": "Sasisha",
  "admin.settings.hero.saleFee": "Ada ya mauzo {percent}",
  "admin.settings.hero.saleFee.unset": "Ada ya mauzo haijawekwa",
  "admin.settings.hero.withdrawalFee": "Ada ya uondoaji {amount}",
  "admin.settings.hero.withdrawalFee.unset": "Ada ya uondoaji haijawekwa",
  "admin.settings.hero.configured": "Ada zote mbili zimewekwa",
  "admin.settings.hero.unconfigured": "Ada {count} haijawekwa",
  "admin.settings.notice.unconfigured.sale":
    "Ada ya mauzo haijawekwa. Hadi Admin aiweke, mauzo mapya ya wageni yanakataliwa — hii ni kwa makusudi, ili fedha za mteja zisigawanywe kwa thamani ya bahati nasibu.",
  "admin.settings.notice.unconfigured.withdrawal":
    "Ada ya uondoaji haijawekwa. Hadi Admin aiweke, maombi ya malipo yanakataliwa.",
  "admin.settings.notice.unconfigured.both":
    "Ada zote mbili hazijawekwa. Mauzo mapya ya wageni na maombi ya malipo yanakataliwa hadi Admin aamue.",
  "admin.settings.notice.snapshot":
    "Ada hunakiliwa kwa kila rekodi. Kuzibadilisha kunaathiri mauzo na malipo mapya pekee; kilichoundwa tayari kinabaki na ada iliyotajwa.",

  "admin.settings.kpi.saleFee.title": "Ada ya mauzo",
  "admin.settings.kpi.saleFee.hint": "Inatozwa kwa kila mauzo mapya ya mgeni",
  "admin.settings.kpi.saleFee.unset": "Haijawekwa",
  "admin.settings.kpi.saleFee.bps": "Pointi {bps} za msingi",
  "admin.settings.kpi.withdrawalFee.title": "Ada ya uondoaji",
  "admin.settings.kpi.withdrawalFee.hint":
    "Ada isiyobadilika kwa kila ombi la malipo",
  "admin.settings.kpi.withdrawalFee.unset": "Haijawekwa",
  "admin.settings.kpi.withdrawalFee.perPayout": "Juu ya kiasi kinacholipwa",
  "admin.settings.kpi.revenue.title": "Mapato ya ada (siku 30)",
  "admin.settings.kpi.revenue.hint":
    "Ada za mauzo {sale} · ada za malipo {payout}",
  "admin.settings.kpi.revenue.empty":
    "Hakuna mapato ya ada yaliyoandikwa bado.",
  "admin.settings.kpi.revenue.allTime": "{amount} kwa muda wote",
  "admin.settings.kpi.sales.title": "Mauzo ya wageni (siku 30)",
  "admin.settings.kpi.sales.hint": "Mauzo {count} yenye jumla ya {amount}",
  "admin.settings.kpi.sales.empty":
    "Hakuna mauzo ya mgeni yaliyokamilika katika siku 30 zilizopita.",
  "admin.settings.kpi.sales.average": "Wastani wa mauzo {amount}",
  "admin.settings.kpi.lastChange.title": "Mabadiliko ya mwisho",
  "admin.settings.kpi.lastChange.never": "Hakuna ada iliyobadilishwa",
  "admin.settings.kpi.lastChange.by": "{setting} na {actor}",
  "admin.settings.kpi.lastChange.version": "Toleo {version}",

  "admin.settings.board.title": "Namba hizi zinafanya nini",
  "admin.settings.board.hint":
    "Ada haina maana bila kiasi inachotozwa. Mikato hii minne inaonyesha vyote viwili.",
  "admin.settings.revenue.title": "Mapato ya ada",
  "admin.settings.revenue.hint":
    "Kilichopatikana kwa kila ada, kama leja ilivyorekodi.",
  "admin.settings.revenue.total": "{amount} katika siku 30",
  "admin.settings.revenue.empty": "Hakuna mapato ya ada yaliyorekodiwa bado.",
  "admin.settings.revenue.sale": "Ada za mauzo",
  "admin.settings.revenue.withdrawal": "Ada za malipo",
  "admin.settings.volume.title": "Kiasi ambacho ada inatumika",
  "admin.settings.volume.hint":
    "Msingi ambao kila ada inatozwa, siku 30 zilizopita.",
  "admin.settings.volume.total": "{count} katika siku 30",
  "admin.settings.volume.empty":
    "Hakuna kilichohamishwa katika siku 30 zilizopita.",
  "admin.settings.volume.sales": "Mauzo ya wageni",
  "admin.settings.volume.withdrawals": "Maombi ya malipo",
  "admin.settings.impact.title": "Ada inachukua kiasi gani",
  "admin.settings.impact.hint":
    "Ada ya mauzo ya sasa ikitumika kwa ukubwa tatu halisi wa mauzo.",
  "admin.settings.impact.total": "kwa {percent}",
  "admin.settings.impact.empty": "Weka ada ya mauzo kuona athari yake.",
  "admin.settings.impact.small": "Mauzo madogo (TZS 1,000)",
  "admin.settings.impact.typical": "Mauzo ya kawaida ({amount})",
  "admin.settings.impact.large": "Mauzo makubwa (TZS 10,000)",
  "admin.settings.impact.keep": "{amount} kwa muuzaji upya",
  "admin.settings.impact.unset": "Ada ya mauzo haijawekwa",
  "admin.settings.history.title": "Mabadiliko ya ada",
  "admin.settings.history.hint": "Mara ngapi kila ada imebadilishwa.",
  "admin.settings.history.total": "Mabadiliko {count}",
  "admin.settings.history.empty": "Hakuna ada iliyobadilishwa bado.",
  "admin.settings.history.sale": "Mabadiliko ya ada ya mauzo",
  "admin.settings.history.withdrawal": "Mabadiliko ya ada ya uondoaji",
  "admin.settings.history.none": "kamwe",

  "admin.settings.editor.sale.title": "Ada ya jukwaa kwa mauzo ya mgeni",
  "admin.settings.editor.sale.description":
    "Inatolewa kwenye jumla ya kila mauzo ya mgeni kabla ya sehemu ya muuzaji upya kuwekwa. Hunakiliwa kwenye oda inapoundwa.",
  "admin.settings.editor.withdrawal.title": "Ada ya jukwaa kwa uondoaji",
  "admin.settings.editor.withdrawal.description":
    "Ada isiyobadilika ya TZS inayoongezwa kwa kila ombi la malipo, ikihifadhiwa kutoka kwa mnufaika pamoja na kiasi kikuu.",
  "admin.settings.editor.current": "Kwa sasa",
  "admin.settings.editor.notSet": "Haijawekwa",
  "admin.settings.editor.sale.label": "Asilimia ya kila mauzo ya mgeni",
  "admin.settings.editor.sale.unit": "%",
  "admin.settings.editor.sale.hint":
    "Kati ya 0% na 50%, kwa mia moja ya asilimia.",
  "admin.settings.editor.withdrawal.label": "TZS isiyobadilika kwa kila malipo",
  "admin.settings.editor.withdrawal.unit": "TZS",
  "admin.settings.editor.withdrawal.hint": "Kati ya TZS 0 na TZS 1,000,000.",
  "admin.settings.editor.preview.sale":
    "Kwa wastani wa siku 30 wa {amount}, mauzo moja yanapatikana {fee}.",
  "admin.settings.editor.preview.sale.noVolume":
    "Hakuna mauzo katika siku 30 zilizopita, kwa hivyo hakuna wastani wa kupimia.",
  "admin.settings.editor.preview.withdrawal":
    "Malipo moja ya {amount} yatatoza {total} kutoka kwa mnufaika.",
  "admin.settings.editor.preview.withdrawal.noBase":
    "Hakuna malipo katika siku 30 zilizopita, kwa hivyo hakuna kiasi cha kawaida cha kupimia.",
  "admin.settings.editor.unchanged": "Hakuna mabadiliko bado",
  "admin.settings.editor.modified": "Mabadiliko hayajahifadhiwa",
  "admin.settings.editor.reset": "Ondoa",
  "admin.settings.editor.save": "Hifadhi",
  "admin.settings.editor.saved": "Imehifadhiwa. Rekodi mpya zitatumia {value}.",
  "admin.settings.editor.invalid": "Weka namba kati ya {min} na {max}.",
  "admin.settings.editor.lastChange": "Ilibadilishwa mwisho {date}",
  "admin.settings.editor.lastChange.none":
    "Haijabadilishwa kamwe — hii ni thamani ya kwanza.",
  "admin.settings.editor.lastChange.by": "na {actor}",
  "admin.settings.editor.reason.title.sale": "Badilisha ada ya mauzo ya mgeni?",
  "admin.settings.editor.reason.title.withdrawal": "Badilisha ada ya uondoaji?",
  "admin.settings.editor.reason.note":
    "Sababu huhifadhiwa kwenye kumbukumbu ya ukaguzi kando ya thamani ya zamani na mpya, ili yeyote aone kwa nini namba ilibadilika.",
  "admin.settings.editor.reason.summary.current": "Sasa",
  "admin.settings.editor.reason.summary.next": "Baada ya kuhifadhi",
  "admin.settings.editor.reason.summary.impact": "Inatumika kuanzia sasa",
  "admin.settings.editor.reason.warning":
    "Mauzo na malipo yaliyoundwa tayari yanabaki na ada yao. Rekodi mpya pekee zitatumia thamani hii.",
  "admin.settings.editor.reason.label":
    "Sababu ya mabadiliko haya (inakaguliwa)",
  "admin.settings.editor.reason.placeholder":
    "mf. mapitio ya bei ya robo ya mwaka yaliyoidhinishwa na bodi",
  "admin.settings.editor.reason.tooShort": "Toa sababu ya herufi 3 au zaidi.",
  "admin.settings.editor.reason.confirm": "Hifadhi",
  "admin.settings.editor.reason.cancel": "Ghairi",

  "admin.settings.historyTable.title": "Historia ya mabadiliko",
  "admin.settings.historyTable.description":
    "Kila mabadiliko ya ada, na thamani ya zamani, mpya na sababu iliyotolewa.",
  "admin.settings.historyTable.empty": "Hakuna ada iliyobadilishwa bado.",
  "admin.settings.historyTable.col.when": "Lini",
  "admin.settings.historyTable.col.setting": "Mpangilio",
  "admin.settings.historyTable.col.change": "Mabadiliko",
  "admin.settings.historyTable.col.actor": "Ilibadilishwa na",
  "admin.settings.historyTable.col.reason": "Sababu",
  "admin.settings.historyTable.count": "{shown} kati ya mabadiliko {total}",
  "admin.settings.historyTable.showMore": "Onyesha {count} zaidi",
  "admin.settings.historyTable.initial": "Iliwekwa kwa mara ya kwanza",
  "admin.settings.setting.saleFee": "Ada ya mauzo ya mgeni",
  "admin.settings.setting.withdrawalFee": "Ada ya uondoaji",
  "admin.settings.setting.unknown": "Mpangilio usiojulikana",
  "admin.settings.none": "—",

  // ── Guest Explore feed (jobs, opportunities, events, holidays) ───────────
  "admin.listings.badge": "Maudhui ya portal ya wageni",
  "admin.listings.title": "Explore Yetu",
  "admin.listings.subtitle":
    "Kazi, fursa, matukio ya karibu na ofa za likizo zinazoonyeshwa kwa wageni kwenye portal ya WiFi — zilizoongezwa kwa mkono au zilizopatikana na Advowifi AI.",
  "admin.listings.new": "Ongeza tangazo",
  "admin.listings.edit": "Hariri tangazo",
  "admin.listings.formHint":
    "Matangazo yanayoonekana pekee yanawafikia wageni. Namba ndogo ya mpangilio inaonekana kwanza.",
  "admin.listings.kind": "Aina",
  "admin.listings.kind.JOB": "Kazi",
  "admin.listings.kind.OPPORTUNITY": "Fursa",
  "admin.listings.kind.LOCAL_EVENT": "Tukio la karibu",
  "admin.listings.kind.HOLIDAY": "Likizo",
  "admin.listings.hint.JOB":
    "Nafasi ya kazi iliyo wazi yenye kiungo cha kuomba au mawasiliano.",
  "admin.listings.hint.OPPORTUNITY":
    "Mafunzo, ufadhili, mafunzo kazini au fursa nyingine iliyo wazi.",
  "admin.listings.hint.LOCAL_EVENT":
    "Kitu kinachokuja hivi karibuni — ongeza eneo na muda wa kuanza.",
  "admin.listings.hint.HOLIDAY":
    "Ofa ya safari au mapumziko yenye eneo na kidokezo cha bei.",
  "admin.listings.searchPlaceholder": "Tafuta kichwa, mratibu, eneo au lebo…",
  "admin.listings.filter.type": "Aina",
  "admin.listings.filter.source": "Chanzo",
  "admin.listings.filter.status": "Hali",
  "admin.listings.filter.sort": "Mpangilio",
  "admin.listings.filter.allTypes": "Aina zote",
  "admin.listings.filter.allSources": "Vyanzo vyote",
  "admin.listings.filter.allStatuses": "Hali zote",
  "admin.listings.source.AI": "Advowifi AI",
  "admin.listings.source.MANUAL": "Kwa mkono",
  "admin.listings.status.LIVE": "Inaonekana",
  "admin.listings.status.DRAFT": "Rasimu",
  "admin.listings.status.SCHEDULED": "Imepangwa",
  "admin.listings.status.EXPIRED": "Imeisha muda",
  "admin.listings.sort.newest": "Mpya kwanza",
  "admin.listings.sort.oldest": "Za zamani kwanza",
  "admin.listings.sort.soonest": "Zinazoanza karibuni",
  "admin.listings.sort.order": "Mpangilio",
  "admin.listings.counts.live": "Zinaonekana",
  "admin.listings.counts.ai": "Za AI",
  "admin.listings.counts.scheduled": "Zilizopangwa",
  "admin.listings.counts.drafts": "Rasimu za AI",
  "admin.listings.resultCount": "Matangazo {count}",
  "admin.listings.filtersActive": "Vichujio {count}",
  "admin.listings.selected": "{count} zimechaguliwa",
  "admin.listings.selectOne": "Chagua tangazo",
  "admin.listings.bulk.activate": "Chapisha",
  "admin.listings.bulk.deactivate": "Ficha",
  "admin.listings.bulk.delete": "Futa",
  "admin.listings.bulk.confirmDelete":
    "Futa matangazo {count}? Wageni hawataliona tena.",
  "admin.listings.goesLive": "Litaonekana {date}",
  "admin.listings.sourceLink": "Chanzo",
  "admin.listings.hide": "Ficha",
  "admin.listings.show": "Chapisha",
  "admin.listings.titleField": "Kichwa",
  "admin.listings.organization": "Taasisi",
  "admin.listings.organizationEvent": "Mratibu",
  "admin.listings.organizationHoliday": "Mtoa huduma",
  "admin.listings.location": "Eneo",
  "admin.listings.destination": "Marudio",
  "admin.listings.venue": "Ukumbi",
  "admin.listings.region": "Mkoa",
  "admin.listings.employmentType": "Aina ya ajira",
  "admin.listings.employmentTypePlaceholder": "Muda wote, zamu, mafunzo…",
  "admin.listings.startsAtJob": "Inaanza",
  "admin.listings.endsAtJob": "Mwisho wa kuomba",
  "admin.listings.endsAtJobHint": "Wageni hawataiona baada ya tarehe hii.",
  "admin.listings.startsAtEvent": "Inaanza",
  "admin.listings.endsAtEvent": "Inaisha",
  "admin.listings.startsAtHoliday": "Tarehe ya safari",
  "admin.listings.endsAtHoliday": "Tarehe ya kurudi",
  "admin.listings.priceLabel": "Kidokezo cha bei",
  "admin.listings.pricePlaceholder": "Bure, Kutoka TZS 250,000…",
  "admin.listings.contactPhone": "Simu ya mawasiliano",
  "admin.listings.linkJob": "Kiungo cha kuomba",
  "admin.listings.linkEvent": "Kiungo cha tukio",
  "admin.listings.linkHoliday": "Kiungo cha ofa",
  "admin.listings.linkHint":
    "Wageni hufungua hii kuomba, kujiandikisha au kusoma zaidi.",
  "admin.listings.summary": "Muhtasari",
  "admin.listings.description": "Maelezo",
  "admin.listings.tags": "Lebo",
  "admin.listings.tagsHint":
    "Tenganisha kwa koma; hutumika kwenye utafutaji na vichujio.",
  "admin.listings.imageUrl": "Picha ya kadi",
  "admin.listings.image.drop": "Dondosha picha ya kadi au chagua faili",
  "admin.listings.image.uploading": "Inapakia na kuboresha…",
  "admin.listings.image.replace": "Badilisha",
  "admin.listings.image.remove": "Ondoa",
  "admin.listings.image.uploadFailed":
    "Imeshindikana kupakia picha hiyo. Jaribu tena.",
  "admin.listings.image.previewAlt": "Muonekano wa picha ya kadi",
  "admin.listings.image.saved":
    "Picha hii ni kifuniko cha kadi ambayo mgeni anaona kwenye Explore.",
  "admin.listings.image.compressNote":
    "Pakia moja kwa moja kutoka simu au kwa mbunifu wako — tunaipunguza kuwa WebP nyepesi na kubaki ikionekana vizuri kwenye skrini ya simu.",
  "admin.listings.image.urlFallback":
    "Tumia picha iliyopo tayari mahali pengine",
  "admin.listings.sourceUrl": "URL ya chanzo",
  "admin.listings.sortOrder": "Mpangilio",
  "admin.listings.active": "Inaonekana kwa wageni",
  "admin.listings.save": "Hifadhi tangazo",
  "admin.listings.saving": "Inahifadhi…",
  "admin.listings.saved": "Tangazo limehifadhiwa.",
  "admin.listings.cancel": "Ghairi",
  "admin.listings.delete": "Futa",
  "admin.listings.deleted": "Tangazo limefutwa.",
  "admin.listings.confirmDelete": "Futa tangazo hili? Wageni hawataliona tena.",
  "admin.listings.empty":
    "Hakuna kitu bado. Ongeza tangazo la kwanza au washa Advowifi AI.",
  "admin.listings.emptyFilter":
    "Hakuna matangazo yanayolingana na vichujio hivi.",
  "admin.listings.filter.all": "Aina zote",
  "admin.listings.tableLabel": "Matangazo ya Explore",
  "admin.listings.col.title": "Kichwa",
  "admin.listings.col.kind": "Aina",
  "admin.listings.col.organization": "Taasisi",
  "admin.listings.col.location": "Eneo",
  "admin.listings.col.active": "Inaonekana",
  "admin.listings.visible.yes": "Inaonekana",
  "admin.listings.visible.no": "Imefichwa",

  // ── Advowifi AI · msaidizi wa matangazo ─────────────────────────────────
  "admin.listings.ai.button": "AI Studio",
  "admin.listings.ai.title": "Advowifi AI",
  "admin.listings.ai.statToday": "Za AI leo",
  "admin.listings.ai.statDrafts": "Rasimu za kukagua",
  "admin.listings.ai.statTotal": "Za AI zote",
  "admin.listings.ai.nextRun": "Utafutaji ujao wa kiotomatiki",
  "admin.listings.ai.noNextRun": "Hakuna utafutaji zaidi leo",
  "admin.listings.ai.disabledHint": "Msaidizi amezimwa.",
  "admin.listings.ai.runNow": "Endesha sasa",
  "admin.listings.ai.running": "Inatafuta…",
  "admin.listings.ai.apiKeyMissing":
    "GEMINI_API_KEY haijawekwa kwenye seva, kwa hiyo msaidizi hawezi kuanza bado.",
  "admin.listings.ai.enabled": "Endesha msaidizi kiotomatiki",
  "admin.listings.ai.enabledHint":
    "Hutafuta kwa nyakati zilizo hapa chini na kuhifadhi anachopata.",
  "admin.listings.ai.assistantName": "Jina la msaidizi",
  "admin.listings.ai.model": "Modeli ya Gemini",
  "admin.listings.ai.modelHint":
    "gemini-3.8-flash ina uwiano mzuri wa ubora na gharama. Ikishindwa kwa msongamano au kikomo, msaidizi hutumia modeli nyingine ya flash kiotomatiki.",
  "admin.listings.ai.analysesPerDay": "Utafutaji kwa siku",
  "admin.listings.ai.postsPerDay": "Matangazo mengi kwa siku",
  "admin.listings.ai.times": "Nyakati za kuanza",
  "admin.listings.ai.timesHint":
    "Saa 24 kwa muundo HH:MM, tenganisha kwa koma. Nyakati za ziada hupuuzwa baada ya kikomo cha siku.",
  "admin.listings.ai.timezone": "Saa za eneo",
  "admin.listings.ai.kinds": "Anachotafuta",
  "admin.listings.ai.regions": "Mikoa",
  "admin.listings.ai.regionsHint":
    "Tenganisha kwa koma. Acha wazi kutafuta Tanzania yote.",
  "admin.listings.ai.publishDelay": "Kuchelewesha kuchapisha (dakika)",
  "admin.listings.ai.delayHint":
    "Subiri muda huu kabla wageni kuona tangazo la AI.",
  "admin.listings.ai.minScore": "Kiwango cha chini cha uhakika",
  "admin.listings.ai.minScoreHint":
    "0–100. Juu zaidi maana yake matangazo machache lakini salama.",
  "admin.listings.ai.autoPublish": "Chapisha matangazo ya AI kiotomatiki",
  "admin.listings.ai.autoPublishHint":
    "Ikizimwa, matangazo mapya hubaki kama rasimu ili uyakague kabla wageni kuyaona.",
  "admin.listings.ai.save": "Hifadhi mipangilio ya AI",
  "admin.listings.ai.saved": "Mipangilio ya AI imehifadhiwa.",
  "admin.listings.ai.runDone":
    "Utafutaji umekamilika — matangazo {count} mapya yameongezwa.",
  "admin.listings.ai.runSkipped": "Utafutaji umeachwa: {message}",
  "admin.listings.ai.lastRuns": "Utafutaji wa hivi karibuni",
  "admin.listings.ai.noRuns": "Msaidizi hajaanza kufanya kazi bado.",
  "admin.listings.ai.runCounts":
    "{posted} yamechapishwa · {analysed} yamechanganuliwa · {skipped} yameachwa",
  "admin.listings.ai.status.RUNNING": "Inaendelea",
  "admin.listings.ai.status.SUCCEEDED": "Imefanikiwa",
  "admin.listings.ai.status.FAILED": "Imeshindikana",
  "admin.listings.ai.status.SKIPPED": "Imeachwa",
  "admin.listings.ai.trigger.SCHEDULE": "Kwa ratiba",
  "admin.listings.ai.trigger.MANUAL": "Kwa mkono",

  // ── Our Hotspots (marketing map) ─────────────────────────────────────────
  "admin.hotspots.badge": "Tovuti ya uuzaji",
  "admin.hotspots.title": "Hotspots Zetu",
  "admin.hotspots.subtitle":
    "Maeneo ya WiFi yanayoonyeshwa kwenye ukurasa wa Hotspots Zetu. Safu zinazoonekana pekee zinaonekana kwenye ramani.",
  "admin.hotspots.new": "Ongeza hotspot",
  "admin.hotspots.edit": "Hariri hotspot",
  "admin.hotspots.formHint":
    "Weka majira sahihi ili pini iwekwe vizuri kwenye ramani. Namba ndogo ya mpangilio inaonekana kwanza.",
  "admin.hotspots.name": "Jina",
  "admin.hotspots.category": "Aina",
  "admin.hotspots.categoryPlaceholder": "Cafe, hoteli, hostel, WISP…",
  "admin.hotspots.address": "Anwani",
  "admin.hotspots.city": "Jiji",
  "admin.hotspots.region": "Mkoa",
  "admin.hotspots.latitude": "Latitudo",
  "admin.hotspots.longitude": "Longitudo",
  "admin.hotspots.description": "Maelezo",
  "admin.hotspots.imageUrl": "Picha ya kadi",
  "admin.hotspots.image.drop": "Dondosha picha ya kadi au chagua faili",
  "admin.hotspots.image.uploading": "Inapakia na kuboresha…",
  "admin.hotspots.image.replace": "Badilisha",
  "admin.hotspots.image.remove": "Ondoa",
  "admin.hotspots.image.uploadFailed":
    "Imeshindikana kupakia picha hiyo. Jaribu tena.",
  "admin.hotspots.image.previewAlt": "Muonekano wa picha ya kadi ya eneo",
  "admin.hotspots.image.saved":
    "Picha hii ni kifuniko cha kadi ya eneo kwenye tovuti ya matangazo.",
  "admin.hotspots.image.compressNote":
    "Pakia moja kwa moja kutoka simu au kwa mbunifu wako — tunaipunguza kuwa WebP nyepesi na kubaki ikionekana vizuri kwenye skrini ya simu.",
  "admin.hotspots.image.urlFallback":
    "Tumia picha iliyopo tayari mahali pengine",
  "admin.hotspots.portalSlug": "Slug ya portal",
  "admin.hotspots.portalSlugPlaceholder": "Slug ya brand ya site (si lazima)",
  "admin.hotspots.sortOrder": "Mpangilio",
  "admin.hotspots.active": "Inaonekana kwenye tovuti ya uuzaji",
  "admin.hotspots.save": "Hifadhi hotspot",
  "admin.hotspots.saving": "Inahifadhi…",
  "admin.hotspots.saved": "Hotspot imehifadhiwa.",
  "admin.hotspots.cancel": "Ghairi",
  "admin.hotspots.delete": "Futa",
  "admin.hotspots.confirmDelete":
    "Futa hotspot hii? Itaondoka kwenye ramani ya umma.",
  "admin.hotspots.empty":
    "Hakuna hotspots bado. Ongeza eneo la kwanza kwa ramani ya uuzaji.",
  "admin.hotspots.filter.all": "Zote",
  "admin.hotspots.filter.active": "Zinazoonekana",
  "admin.hotspots.filter.hidden": "Zilizofichwa",
  "admin.hotspots.visible.yes": "Inaonekana",
  "admin.hotspots.visible.no": "Imefichwa",

  // ── Hotspot owner link and performance ───────────────────────────────────
  "admin.hotspots.owner.site": "Site inayohusiana",
  "admin.hotspots.owner.siteHint":
    "Chagua site ambayo eneo hili linahudumia. Mapato yanatolewa kutoka oda zake za WiFi zilizolipwa; acha wazi kwa pini ya uuzaji isiyo na data ya utendaji.",
  "admin.hotspots.owner.none": "Haijahusishwa na site",
  "admin.hotspots.owner.create": "Ongeza site kwa mmiliki",
  "admin.hotspots.owner.createTitle": "Ongeza site kwa akaunti ya mmiliki",
  "admin.hotspots.owner.createHint":
    "Site inaundwa chini ya akaunti unayochagua, kama akaunti hiyo ingeiumba yenyewe, ikiwemo mipaka ya kifurushi na usanidi wa controller.",
  "admin.hotspots.owner.account": "Akaunti ya mmiliki",
  "admin.hotspots.owner.accountPlaceholder":
    "Chagua akaunti inayomiliki site hii",
  "admin.hotspots.owner.siteName": "Jina la site",
  "admin.hotspots.owner.siteLocation": "Mahali",
  "admin.hotspots.owner.createSubmit": "Unda site",
  "admin.hotspots.owner.creating": "Inaunda…",
  "admin.hotspots.owner.created": "Site imeundwa na kuhusishwa.",
  "admin.hotspots.owner.card": "Mmiliki: {owner}",
  "admin.hotspots.owner.cardSite": "Site: {site}",
  "admin.hotspots.owner.linkedCount":
    "{linked} kati ya {total} zimehusishwa na site",
  "admin.hotspots.performance": "Utendaji",
  "admin.hotspots.performanceUnavailable": "Husisha site ili kuona utendaji",

  "admin.hotspotPerformance.back": "Rudi kwa hotspots",
  "admin.hotspotPerformance.badge": "Utendaji",
  "admin.hotspotPerformance.subtitle":
    "Mauzo yaliyolipwa, vifurushi na afya ya malipo kwa site ya eneo hili.",
  "admin.hotspotPerformance.window": "Kipindi",
  "admin.hotspotPerformance.window.7": "Siku 7",
  "admin.hotspotPerformance.window.30": "Siku 30",
  "admin.hotspotPerformance.window.90": "Siku 90",
  "admin.hotspotPerformance.export": "Pakua CSV",
  "admin.hotspotPerformance.exporting": "Inapakua…",
  "admin.hotspotPerformance.kpi.today": "Leo",
  "admin.hotspotPerformance.kpi.todayHint": "Oda {count}",
  "admin.hotspotPerformance.kpi.week": "Siku 7 zilizopita",
  "admin.hotspotPerformance.kpi.weekHint": "Oda {count}",
  "admin.hotspotPerformance.kpi.month": "Siku 30 zilizopita",
  "admin.hotspotPerformance.kpi.monthHint": "Oda {count}",
  "admin.hotspotPerformance.kpi.lifetime": "Jumla",
  "admin.hotspotPerformance.kpi.lifetimeHint": "Oda {count} tangu {since}",
  "admin.hotspotPerformance.kpi.average": "Wastani wa oda {amount}",
  "admin.hotspotPerformance.kpi.averageLabel": "Wastani wa oda",
  "admin.hotspotPerformance.kpi.averageHint": "Kati ya oda {count} zilizolipwa",
  "admin.hotspotPerformance.kpi.clients": "Wateja tofauti",
  "admin.hotspotPerformance.kpi.clientsHint":
    "Wanunuzi wenye oda moja iliyolipwa au zaidi",
  "admin.hotspotPerformance.kpi.activeGrants": "Ruhusa hai",
  "admin.hotspotPerformance.kpi.activeGrantsHint":
    "Wageni waliounganishwa sasa",
  "admin.hotspotPerformance.trend.title": "Mwenendo wa mapato",
  "admin.hotspotPerformance.trend.description":
    "Mauzo ya WiFi yaliyolipwa kwa siku katika siku {days} zilizopita.",
  "admin.hotspotPerformance.packages.title": "Mchanganyiko wa vifurushi",
  "admin.hotspotPerformance.packages.description":
    "Vifurushi anavyonunua mgeni, kwa mpangilio wa mapato katika kipindi.",
  "admin.hotspotPerformance.packages.empty":
    "Hakuna mauzo ya vifurushi katika kipindi hiki.",
  "admin.hotspotPerformance.packages.center": "Mapato ya kipindi",
  "admin.hotspotPerformance.payments.title": "Afya ya malipo",
  "admin.hotspotPerformance.payments.description":
    "Hali zote za oda katika kipindi, ili malipo yaliyoshindikana yasionekane.",
  "admin.hotspotPerformance.payments.empty": "Hakuna oda katika kipindi hiki.",
  "admin.hotspotPerformance.payments.center": "Oda",
  "admin.hotspotPerformance.payments.paid": "Imelipwa",
  "admin.hotspotPerformance.payments.orders": "Oda {count}",
  "admin.hotspotPerformance.owner.title": "Akaunti ya mmiliki",
  "admin.hotspotPerformance.owner.business": "Akaunti",
  "admin.hotspotPerformance.owner.email": "Barua pepe",
  "admin.hotspotPerformance.owner.site": "Site",
  "admin.hotspotPerformance.owner.state": "Hali ya site",
  "admin.hotspotPerformance.owner.portal": "Fungua portal ya mgeni",
  "admin.hotspotPerformance.unlinked.title": "Hotspot hii haina site",
  "admin.hotspotPerformance.unlinked.body":
    "Utendaji unatolewa kutoka oda zilizolipwa za site. Hariri hotspot na uhusishe site inayohudumiwa ili kuona mapato hapa.",
  "admin.hotspotPerformance.error.export":
    "Imeshindwa kupakua faili. Jaribu tena.",

  // ── Mail ─────────────────────────────────────────────────────────────────
  "admin.mail.eyebrow": "Barua pepe na arifa",
  "admin.mail.title": "Barua Pepe",
  "admin.mail.description":
    "Chagua njia inayotumwa barua pepe za Advo TZ, andika arifa za usalama au taarifa, na angalia kila jaribio la kutuma.",
  "admin.mail.kpi.total": "Jumbe",
  "admin.mail.kpi.totalHint": "Kila jaribio la kutuma lililorekodiwa",
  "admin.mail.kpi.sent": "Zilizofika",
  "admin.mail.kpi.sentHint": "Zilizokubaliwa na mtoa huduma",
  "admin.mail.kpi.failed": "Zilizoshindikana",
  "admin.mail.kpi.failedHint":
    "Hitilafu za usafirishaji zinazohitaji kuangaliwa",
  "admin.mail.kpi.last24h": "Saa 24 zilizopita",
  "admin.mail.kpi.last24hHint": "OTP, usalama na barua za msimamizi",
  "admin.mail.tabs.settings": "Usafirishaji",
  "admin.mail.tabs.compose": "Andika",
  "admin.mail.tabs.activity": "Shughuli",
  "admin.mail.settings.title": "Usafirishaji wa barua pepe",
  "admin.mail.settings.description":
    "Usafirishaji huu hutuma OTP za usajili, kodi za kurejesha nenosiri na kila ujumbe unaoandikwa hapa.",
  "admin.mail.settings.provider.label": "Mtoa huduma",
  "admin.mail.settings.provider.hint":
    "Fake hurekodi ujumbe bila kutuma. Tumia mtoa huduma halisi kabla ya kuanza uzalishaji.",
  "admin.mail.settings.provider.fake": "Fake (maendeleo)",
  "admin.mail.settings.provider.resend": "Resend (API ya HTTPS)",
  "admin.mail.settings.provider.smtp": "SMTP (Nodemailer)",
  "admin.mail.settings.provider.fakeHint":
    "Ujumbe hurekodiwa kama simulated na hautoki kwenye seva.",
  "admin.mail.settings.provider.resendHint":
    "Inashauriwa kwa uzalishaji: haihitaji bandari ya 25/587 kutoka nje.",
  "admin.mail.settings.provider.smtpHint":
    "Inafanya kazi na Gmail, Zoho, Mailgun na relay yoyote ya kawaida ya SMTP.",
  "admin.mail.settings.fromName": "Jina la mtumaji",
  "admin.mail.settings.fromEmail": "Barua pepe ya mtumaji",
  "admin.mail.settings.fromEmailHint":
    "Kikoa lazima kithibitishwe na mtoa huduma wako.",
  "admin.mail.settings.replyTo": "Barua pepe ya majibu",
  "admin.mail.settings.replyToHint": "Hiari. Majibu yatumwe wapi.",
  "admin.mail.settings.resendKey": "Ufunguo wa API wa Resend",
  "admin.mail.settings.resendKeyHint":
    "Acha tupu ili kuendelea na ufunguo uliohifadhiwa. Funguo husimbwa kwa fiche kabla ya kuhifadhiwa.",
  "admin.mail.settings.resendKeyConfigured": "Ufunguo tayari umehifadhiwa",
  "admin.mail.settings.smtpHost": "Seva ya SMTP",
  "admin.mail.settings.smtpPort": "Bandari ya SMTP",
  "admin.mail.settings.smtpSecure": "Tumia TLS (bandari 465)",
  "admin.mail.settings.smtpSecureHint":
    "Washa kwa TLS ya moja kwa moja kwenye 465. Acha imezimwa kwa STARTTLS kwenye 587.",
  "admin.mail.settings.smtpUser": "Jina la mtumiaji wa SMTP",
  "admin.mail.settings.smtpPassword": "Nenosiri la SMTP",
  "admin.mail.settings.passwordConfigured": "Nenosiri tayari limehifadhiwa",
  "admin.mail.settings.smtpPasswordHint":
    "Acha tupu ili kuendelea na nenosiri lililohifadhiwa. Limesimbwa kwa fiche.",
  "admin.mail.settings.senders.title": "Anwani ya mtumaji kwa kila kusudi",
  "admin.mail.settings.senders.description":
    "Sanduku za barua za hiari. OTP na taarifa za usalama zitatumwa kutoka anwani zao badala ya anwani kuu.",
  "admin.mail.settings.senders.otp": "Misimbo ya uthibitisho na kurejesha",
  "admin.mail.settings.senders.security": "Taarifa za usalama",
  "admin.mail.settings.senders.passwordPlaceholder":
    "Nenosiri la sanduku (tupu = nenosiri kuu)",
  "admin.mail.settings.senders.hint":
    "Seva nyingi zinahitaji jina la kuingia lifanane na anwani ya mtumaji, hivyo kila sanduku huingia kwa barua pepe yake.",
  "admin.mail.settings.save": "Hifadhi usafirishaji",
  "admin.mail.settings.saving": "Inahifadhi…",
  "admin.mail.settings.saved": "Mipangilio ya usafirishaji imehifadhiwa.",
  "admin.mail.settings.readiness.ready": "Usafirishaji uko tayari",
  "admin.mail.settings.readiness.notReady": "Usafirishaji haujakamilika",
  "admin.mail.settings.readiness.simulated": "Majaribio",
  "admin.mail.settings.readiness.missing": "Vinakosekana: {items}",
  "admin.mail.settings.updatedBy": "Ilibadilishwa mwisho na {name} · {when}",
  "admin.mail.settings.neverSaved":
    "Mipangilio ya kawaida, haijahifadhiwa kutoka ukurasa huu",
  "admin.mail.settings.recommended": "Inashauriwa",
  "admin.mail.settings.optional": "Hiari",
  "admin.mail.settings.group.provider": "Mtoa huduma wa kutuma",
  "admin.mail.settings.group.providerHint":
    "Barua pepe zote zinatoka hapa. Unaweza kubadilisha mtoa huduma wakati wowote.",
  "admin.mail.settings.group.identity": "Utambulisho wa mtumaji",
  "admin.mail.settings.group.identityHint":
    "Jina na anwani ambavyo mpokeaji huona kwenye sanduku lake la barua.",
  "admin.mail.settings.group.credentials": "Vitambulisho vya mtoa huduma",
  "admin.mail.settings.group.credentialsHint":
    "Siri husimbwa kabla ya kuhifadhiwa na hazionyeshwi tena.",
  "admin.mail.settings.group.mailboxes": "Sanduku maalum za barua",
  "admin.mail.health.readyTitle": "Barua pepe ziko tayari kutoka",
  "admin.mail.health.readyBody":
    "Misimbo ya usajili, kurejesha nenosiri na kila ujumbe unaoandikwa hapa hutoka kupitia usafirishaji huu mara moja unapotumwa.",
  "admin.mail.health.simulatedTitle":
    "Hali ya majaribio — hakuna barua pepe inayotumwa",
  "admin.mail.health.simulatedBody":
    "Ujumbe hurekodiwa ili uweze kuona kumbukumbu ya uwasilishaji, lakini hakuna msimbo unaofika kwenye simu au sanduku la barua. Badilisha kwenda Resend au SMTP kabla wanachama hawajaanza kujisajili.",
  "admin.mail.health.blockedTitle": "Barua pepe bado haziwezi kutoka",
  "admin.mail.health.blockedBody":
    "Usajili na kurejesha nenosiri vinabaki vimezuiwa hadi usafirishaji ukamilike. Kamilisha vitu vilivyo hapa chini, hifadhi, kisha jitumie ujumbe wa majaribio.",
  "admin.mail.health.fix": "Rekebisha kinachofuata",
  "admin.mail.health.test": "Tuma jaribio",
  "admin.mail.requirement.provider.real":
    "Mtoa huduma halisi badala ya simulator",
  "admin.mail.requirement.provider.resendKey": "Ufunguo wa API wa Resend",
  "admin.mail.requirement.smtp.host": "Seva ya SMTP",
  "admin.mail.requirement.smtp.port": "Bandari ya SMTP",
  "admin.mail.requirement.smtp.username": "Jina la mtumiaji wa SMTP",
  "admin.mail.requirement.smtp.password": "Nenosiri la SMTP",
  "admin.mail.requirement.senders.otpPassword": "Nenosiri la sanduku la OTP",
  "admin.mail.requirement.senders.securityPassword":
    "Nenosiri la sanduku la usalama",
  "admin.mail.checklist.title": "Orodha ya ukamilishaji",
  "admin.mail.checklist.description":
    "Kinachohitajika kwa usafirishaji unaofanya kazi, kwa muhtasari.",
  "admin.mail.checklist.provider": "Mtoa huduma wa kutuma",
  "admin.mail.checklist.fromAddress": "Anwani ya mtumaji",
  "admin.mail.checklist.credentials": "Vitambulisho vya mtoa huduma",
  "admin.mail.checklist.mailboxes": "Sanduku maalum za barua",
  "admin.mail.checklist.done": "Imekamilika",
  "admin.mail.checklist.todo": "Inahitajika",
  "admin.mail.checklist.optional": "Hiari",
  "admin.mail.checklist.notNeeded": "Haihitajiki katika hali ya majaribio",
  "admin.mail.checklist.stored": "Imehifadhiwa",
  "admin.mail.checklist.notStored": "Bado haijahifadhiwa",
  "admin.mail.settings.fakeWarning":
    "Usafirishaji wa majaribio: OTP hazitumwi kwa barua pepe. Fungua kichupo cha Shughuli kusoma kumbukumbu wakati wa majaribio.",
  "admin.mail.settings.notReadyWarning":
    "Usafirishaji huu bado hauwezi kutuma. Usajili na kurejesha nenosiri vitashindikana hadi ukamilike.",
  "admin.mail.test.title": "Tuma ujumbe wa majaribio",
  "admin.mail.test.description":
    "Hifadhi usafirishaji kwanza, kisha jitumie ujumbe kuthibitisha uwasilishaji.",
  "admin.mail.test.to": "Mpokeaji wa majaribio",
  "admin.mail.test.hint":
    "Tumia sanduku la barua unaloweza kufungua sasa hivi.",
  "admin.mail.test.send": "Tuma jaribio",
  "admin.mail.test.sending": "Inatuma…",
  "admin.mail.test.success": "Ujumbe wa majaribio umefika kwa {to}.",
  "admin.mail.test.simulated":
    "Jaribio limerekodiwa kama simulated kwa {to} (usafirishaji wa fake).",
  "admin.mail.compose.title": "Andika arifa",
  "admin.mail.compose.description":
    "Tuma onyo la usalama, taarifa au tangazo kwa wauzaji na mawakala.",
  "admin.mail.compose.kind": "Aina ya ujumbe",
  "admin.mail.compose.kind.security": "Arifa ya usalama",
  "admin.mail.compose.kind.info": "Taarifa",
  "admin.mail.compose.kind.announcement": "Tangazo",
  "admin.mail.compose.recipients": "Wapokeaji",
  "admin.mail.compose.recipientsHint":
    "Chagua akaunti binafsi au ongeza wauzaji au mawakala wote hai. Kiwango cha juu ni 50 kwa kutuma.",
  "admin.mail.compose.selectResellers": "Wauzaji wote",
  "admin.mail.compose.selectAgents": "Mawakala wote",
  "admin.mail.compose.clearSelection": "Ondoa",
  "admin.mail.compose.selected": "{count} wamechaguliwa",
  "admin.mail.compose.limit":
    "Unaweza kutuma kwa wapokeaji wasiozidi 50 kwa mara moja.",
  "admin.mail.compose.searchRecipients": "Tafuta jina au barua pepe",
  "admin.mail.compose.noRecipients":
    "Hakuna mtoa huduma au wakala hai anayelingana na utafutaji huo.",
  "admin.mail.compose.subject": "Kichwa",
  "admin.mail.compose.subjectPlaceholder":
    "mf. Mahitaji mapya ya usalama kwa akaunti yako",
  "admin.mail.compose.body": "Ujumbe",
  "admin.mail.compose.bodyPlaceholder":
    "Andika ujumbe kama wapokeaji watakavyousoma. Maandishi biasa pekee.",
  "admin.mail.compose.bodyHint": "Angalau herufi 2, hadi 4,000.",
  "admin.mail.compose.send": "Tuma ujumbe",
  "admin.mail.compose.sending": "Inatuma…",
  "admin.mail.compose.success": "Umefika kwa wapokeaji {sent}.",
  "admin.mail.compose.simulated":
    "Ujumbe {count} umerekodiwa kama simulated (usafirishaji wa fake).",
  "admin.mail.compose.partial":
    "Kushindwa kwa uwasilishaji {failed}. Angalia kichupo cha Shughuli.",
  "admin.mail.compose.error": "Chagua angalau mpokeaji mmoja kabla ya kutuma.",
  "admin.mail.activity.title": "Shughuli za uwasilishaji",
  "admin.mail.activity.description":
    "Kila OTP, arifa ya usalama na ujumbe wa majaribio, pamoja na matokeo ya usafirishaji.",
  "admin.mail.activity.searchPlaceholder":
    "Tafuta mpokeaji, kichwa au template",
  "admin.mail.activity.refresh": "Onyesha upya",
  "admin.mail.activity.empty": "Hakuna ujumbe bado",
  "admin.mail.activity.emptyHint":
    "Kodi na arifa zinaonekana hapa mara tu zinapotumwa.",
  "admin.mail.activity.col.recipient": "Mpokeaji",
  "admin.mail.activity.col.subject": "Kichwa",
  "admin.mail.activity.col.status": "Hali",
  "admin.mail.activity.filter.all": "Hali zote",
  "admin.mail.activity.col.provider": "Usafirishaji",
  "admin.mail.activity.col.time": "Muda",
  "admin.mail.activity.status.sent": "Imefika",
  "admin.mail.activity.status.failed": "Imeshindikana",
  "admin.mail.activity.status.simulated": "Simulated",
  "admin.mail.activity.status.queued": "Inasubiri",
  "admin.mail.activity.noSubject": "(hakuna kichwa)",
  "admin.mail.activity.showError": "Onyesha hitilafu",
  "admin.mail.error.load": "Mipangilio ya barua pepe haikuweza kupakiwa.",
  "admin.mail.error.save": "Mipangilio ya usafirishaji haikuweza kuhifadhiwa.",
  "admin.mail.error.test": "Ujumbe wa majaribio haukuweza kutumwa.",
  "admin.mail.error.send": "Ujumbe haukuweza kutumwa.",
};

export const adminScreensCatalog = { en: adminScreensEn, sw: adminScreensSw };
