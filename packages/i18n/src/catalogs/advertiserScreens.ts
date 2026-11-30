/**
 * Catalog for the advertising business's self-service account and dashboard.
 *
 * English is the source of truth: `sw` is typed against `advertiserScreensEn`,
 * so a key added here without a Swahili entry fails the build.
 */
export const advertiserScreensEn = {
  "nav.group.advertising": "Advertising",

  "advertiser.signup.badge": "Advertise with Advo",
  "advertiser.signup.title": "Create your advertiser account",
  "advertiser.signup.subtitle":
    "See your campaigns, renewals and delivery in one place. If Advo already recorded your business, this account claims that record.",
  "advertiser.signup.business": "Business name",
  "advertiser.signup.businessPlaceholder": "e.g. Kimara Coffee",
  "advertiser.signup.contact": "Your name",
  "advertiser.signup.contactPlaceholder": "e.g. Amina Juma",
  "advertiser.signup.email": "Email",
  "advertiser.signup.phone": "Phone",
  "advertiser.signup.password": "Password",
  "advertiser.signup.passwordHint":
    "At least 10 characters. Use a password you do not use elsewhere.",
  "advertiser.signup.termsPrefix": "I agree to the",
  "advertiser.signup.terms": "Terms of service",
  "advertiser.signup.termsSuffix": "and the privacy policy.",
  "advertiser.signup.otpBody":
    "Verify your email before the account is created. The code proves this mailbox belongs to the business.",
  "advertiser.signup.submit": "Create account",
  "advertiser.signup.submitting": "Creating account…",
  "advertiser.signup.haveAccount": "Already have an account?",
  "advertiser.signup.signIn": "Sign in",
  "advertiser.signup.error.business": "Enter your business name.",
  "advertiser.signup.error.contact": "Enter your name.",
  "advertiser.signup.error.terms": "Accept the terms to continue.",
  "advertiser.signup.error.verify": "Verify your email address first.",
  "advertiser.signup.error.failed": "Could not create the account. Try again.",

  "advertiser.dashboard.eyebrow": "Advertising · Self-service",
  "advertiser.dashboard.title": "Your advertising",
  "advertiser.dashboard.description":
    "Campaigns Advo is running for you, what they cost, and the real delivery measured on the guest portal.",
  "advertiser.dashboard.window": "Window",
  "advertiser.dashboard.days": "{count} days",
  "advertiser.dashboard.verified": "Verified owner",
  "advertiser.dashboard.unverified": "Not verified",
  "advertiser.dashboard.active": "Active campaigns",
  "advertiser.dashboard.activeHint": "Running right now.",
  "advertiser.dashboard.spend": "Paid to Advo",
  "advertiser.dashboard.spendHint": "Confirmed payments across all campaigns.",
  "advertiser.dashboard.impressions": "Impressions",
  "advertiser.dashboard.impressionsHint": "Views in the last {days} days.",
  "advertiser.dashboard.clicks": "Clicks",
  "advertiser.dashboard.clicksHint": "Click-through {ctr}.",
  "advertiser.dashboard.campaignsTitle": "Your campaigns",
  "advertiser.dashboard.campaignsHint":
    "Every campaign Advo has recorded for your business.",
  "advertiser.dashboard.noCampaigns": "No campaigns yet",
  "advertiser.dashboard.noCampaignsHint":
    "Once Advo sets up a campaign for your business it appears here with its performance.",
  "advertiser.dashboard.durationDays": "{count} days",
  "advertiser.dashboard.impressionsShort": "{count} views",
  "advertiser.dashboard.clicksShort": "{count} clicks",
  "advertiser.dashboard.renew": "Renew",
  "advertiser.dashboard.renewTitle": "Renew {name}",
  "advertiser.dashboard.renewHint":
    "The renewal is a new sale at today's price. It starts when the current campaign ends and is created as a draft.",
  "advertiser.dashboard.renewPayHint":
    "The draft is created. Pay below and Advo will review and activate it.",
  "advertiser.dashboard.renewTerm": "New period",
  "advertiser.dashboard.basePrice": "Base price",
  "advertiser.dashboard.premium": "Premium placement",
  "advertiser.dashboard.total": "Total",
  "advertiser.dashboard.creditApplied": "Free credit applied: {amount}",
  "advertiser.dashboard.cancel": "Cancel",
  "advertiser.dashboard.renewing": "Creating renewal…",
  "advertiser.dashboard.confirmRenew": "Create renewal",
  "advertiser.dashboard.close": "Close",
  "advertiser.dashboard.renewed": "Renewal draft created: {name}.",
  "advertiser.dashboard.renewReviewHint":
    "The draft is created first. Submit it for review; payment opens after Advo approves it.",
  "advertiser.dashboard.renewReviewBody":
    "Advo checks the creative and targeting before the campaign can be paid or activated.",
  "advertiser.dashboard.submitted": "{name} submitted for review.",
  "advertiser.dashboard.submittingReview": "Submitting…",
  "advertiser.dashboard.submitReview": "Submit for review",
  "advertiser.dashboard.reviewPending": "Waiting for Advo review.",
  "advertiser.dashboard.rejectedNote": "Advo rejected this draft: {note}",
  "advertiser.dashboard.approvedPaid":
    "Approved and paid. Advo will activate it.",
  "advertiser.dashboard.payNow": "Pay now",
  "advertiser.dashboard.payTitle": "Pay {name}",
  "advertiser.dashboard.payHint":
    "Payment is open after approval; Advo activates the campaign once it is confirmed.",
  "advertiser.dashboard.pendingReviewChip": "{count} awaiting review",
  "advertiser.dashboard.paid": "Payment confirmed for {name}.",
  "advertiser.dashboard.paymentConfirmed":
    "Payment confirmed. Advo will review the campaign and activate it.",
  "advertiser.dashboard.nothingDue":
    "Nothing is due for this renewal. Advo will review and activate it.",
  "advertiser.dashboard.amountDue": "Amount due",
  "advertiser.dashboard.phone": "Mobile-money number",
  "advertiser.dashboard.email": "Email",
  "advertiser.dashboard.firstName": "First name",
  "advertiser.dashboard.lastName": "Last name",
  "advertiser.dashboard.sendRequest": "Send payment request",
  "advertiser.dashboard.errorPhone": "Enter a valid mobile-money number.",
  "advertiser.dashboard.errorName":
    "Enter the name and email that should receive the receipt.",
  "advertiser.dashboard.requestSent":
    "Payment request sent. Approve the prompt on your phone.",
  "advertiser.dashboard.latestAttempt": "Latest request: {state} · {amount}",
  "advertiser.dashboard.checkStatus": "Check status",

  "advertiser.review.NOT_SUBMITTED": "Draft",
  "advertiser.review.PENDING_REVIEW": "In review",
  "advertiser.review.APPROVED": "Approved",
  "advertiser.review.REJECTED": "Rejected",

  "advertiser.paymentState.PAID": "Paid",
  "advertiser.paymentState.UNPAID": "Payment due",
  "advertiser.paymentState.REFUNDED": "Refunded",
  "advertiser.paymentState.CREDIT_ONLY": "Free credit",
  "advertiser.paymentState.NOT_BILLABLE": "No charge",
};

export type AdvertiserScreensEn = keyof typeof advertiserScreensEn;

export const advertiserScreensSw: Record<AdvertiserScreensEn, string> = {
  "nav.group.advertising": "Utangazaji",

  "advertiser.signup.badge": "Tangaza kupitia Advo",
  "advertiser.signup.title": "Fungua akaunti yako ya mtangazaji",
  "advertiser.signup.subtitle":
    "Angalia kampeni zako, uhuishaji na uwasilishaji mahali pamoja. Kama Advo tayari ilirekodi biashara yako, akaunti hii itachukua rekodi hiyo.",
  "advertiser.signup.business": "Jina la biashara",
  "advertiser.signup.businessPlaceholder": "mf. Kimara Coffee",
  "advertiser.signup.contact": "Jina lako",
  "advertiser.signup.contactPlaceholder": "mf. Amina Juma",
  "advertiser.signup.email": "Barua pepe",
  "advertiser.signup.phone": "Simu",
  "advertiser.signup.password": "Nenosiri",
  "advertiser.signup.passwordHint":
    "Angalau herufi 10. Tumia nenosiri usilotumia mahali pengine.",
  "advertiser.signup.termsPrefix": "Nakubali",
  "advertiser.signup.terms": "Masharti ya huduma",
  "advertiser.signup.termsSuffix": "na sera ya faragha.",
  "advertiser.signup.otpBody":
    "Thibitisha barua pepe kabla akaunti haijaundwa. Msimbo unathibitisha barua pepe hii ni ya biashara hii.",
  "advertiser.signup.submit": "Fungua akaunti",
  "advertiser.signup.submitting": "Inafungua akaunti…",
  "advertiser.signup.haveAccount": "Tayari una akaunti?",
  "advertiser.signup.signIn": "Ingia",
  "advertiser.signup.error.business": "Weka jina la biashara.",
  "advertiser.signup.error.contact": "Weka jina lako.",
  "advertiser.signup.error.terms": "Kubali masharti ili kuendelea.",
  "advertiser.signup.error.verify": "Thibitisha barua pepe kwanza.",
  "advertiser.signup.error.failed": "Imeshindwa kufungua akaunti. Jaribu tena.",

  "advertiser.dashboard.eyebrow": "Utangazaji · Kujihudumia",
  "advertiser.dashboard.title": "Matangazo yako",
  "advertiser.dashboard.description":
    "Kampeni ambazo Advo inaendesha kwa ajili yako, gharama zake, na uwasilishaji halisi unaopimwa kwenye portal ya mgeni.",
  "advertiser.dashboard.window": "Kipindi",
  "advertiser.dashboard.days": "{count} siku",
  "advertiser.dashboard.verified": "Mmiliki aliyethibitishwa",
  "advertiser.dashboard.unverified": "Haijathibitishwa",
  "advertiser.dashboard.active": "Kampeni hai",
  "advertiser.dashboard.activeHint": "Zinaendelea sasa.",
  "advertiser.dashboard.spend": "Iliyolipwa Advo",
  "advertiser.dashboard.spendHint":
    "Malipo yaliyothibitishwa kwa kampeni zote.",
  "advertiser.dashboard.impressions": "Maonyesho",
  "advertiser.dashboard.impressionsHint":
    "Mitazamo katika siku {days} zilizopita.",
  "advertiser.dashboard.clicks": "Mibofyo",
  "advertiser.dashboard.clicksHint": "Kiwango cha mibofyo {ctr}.",
  "advertiser.dashboard.campaignsTitle": "Kampeni zako",
  "advertiser.dashboard.campaignsHint":
    "Kila kampeni ambayo Advo imerekodi kwa biashara yako.",
  "advertiser.dashboard.noCampaigns": "Hakuna kampeni bado",
  "advertiser.dashboard.noCampaignsHint":
    "Advo itakapoweka kampeni kwa biashara yako itaonekana hapa pamoja na utendaji wake.",
  "advertiser.dashboard.durationDays": "Siku {count}",
  "advertiser.dashboard.impressionsShort": "Mitazamo {count}",
  "advertiser.dashboard.clicksShort": "Mibofyo {count}",
  "advertiser.dashboard.renew": "Huisha upya",
  "advertiser.dashboard.renewTitle": "Huisha upya {name}",
  "advertiser.dashboard.renewHint":
    "Uhuishaji ni mauzo mapya kwa bei ya leo. Unaendelea kampeni ya sasa inapoisha na huundwa kama rasimu.",
  "advertiser.dashboard.renewPayHint":
    "Rasimu imeundwa. Lipa hapa chini na Advo itakagua na kuiwezesha.",
  "advertiser.dashboard.renewTerm": "Kipindi kipya",
  "advertiser.dashboard.basePrice": "Bei ya msingi",
  "advertiser.dashboard.premium": "Nafasi maalum",
  "advertiser.dashboard.total": "Jumla",
  "advertiser.dashboard.creditApplied": "Mkopo wa bure uliotumika: {amount}",
  "advertiser.dashboard.cancel": "Ghairi",
  "advertiser.dashboard.renewing": "Inaunda uhuishaji…",
  "advertiser.dashboard.confirmRenew": "Unda uhuishaji",
  "advertiser.dashboard.close": "Funga",
  "advertiser.dashboard.renewed": "Rasimu ya uhuishaji imeundwa: {name}.",
  "advertiser.dashboard.renewReviewHint":
    "Rasimu huundwa kwanza. Iwasilishe kwa ukaguzi; malipo hufunguka baada ya Advo kuidhinisha.",
  "advertiser.dashboard.renewReviewBody":
    "Advo hukagua ubunifu na walengwa kabla kampeni kulipwa au kuwezeshwa.",
  "advertiser.dashboard.submitted": "{name} imewasilishwa kwa ukaguzi.",
  "advertiser.dashboard.submittingReview": "Inawasilisha…",
  "advertiser.dashboard.submitReview": "Wasilisha kwa ukaguzi",
  "advertiser.dashboard.reviewPending": "Inasubiri ukaguzi wa Advo.",
  "advertiser.dashboard.rejectedNote": "Advo ilikataa rasimu hii: {note}",
  "advertiser.dashboard.approvedPaid":
    "Imeidhinishwa na kulipwa. Advo itaiwezesha.",
  "advertiser.dashboard.payNow": "Lipa sasa",
  "advertiser.dashboard.payTitle": "Lipa {name}",
  "advertiser.dashboard.payHint":
    "Malipo hufunguka baada ya idhini; Advo huwezesha kampeni malipo yalipothibitishwa.",
  "advertiser.dashboard.pendingReviewChip":
    "{count} inasubiri ukaguzi",
  "advertiser.dashboard.paid": "Malipo yamethibitishwa kwa {name}.",
  "advertiser.dashboard.paymentConfirmed":
    "Malipo yamethibitishwa. Advo itakagua kampeni na kuiwezesha.",
  "advertiser.dashboard.nothingDue":
    "Hakuna malipo kwa uhuishaji huu. Advo itakagua na kuiwezesha.",
  "advertiser.dashboard.amountDue": "Kiasi kinachodaiwa",
  "advertiser.dashboard.phone": "Namba ya pesa za simu",
  "advertiser.dashboard.email": "Barua pepe",
  "advertiser.dashboard.firstName": "Jina la kwanza",
  "advertiser.dashboard.lastName": "Jina la mwisho",
  "advertiser.dashboard.sendRequest": "Tuma ombi la malipo",
  "advertiser.dashboard.errorPhone": "Weka namba sahihi ya pesa za simu.",
  "advertiser.dashboard.errorName":
    "Weka jina na barua pepe itakayopokea risiti.",
  "advertiser.dashboard.requestSent":
    "Ombi la malipo limetumwa. Kubali kwenye simu yako.",
  "advertiser.dashboard.latestAttempt": "Ombi la mwisho: {state} · {amount}",
  "advertiser.dashboard.checkStatus": "Angalia hali",

  "advertiser.review.NOT_SUBMITTED": "Rasimu",
  "advertiser.review.PENDING_REVIEW": "Inakaguliwa",
  "advertiser.review.APPROVED": "Imeidhinishwa",
  "advertiser.review.REJECTED": "Imekataliwa",

  "advertiser.paymentState.PAID": "Imelipwa",
  "advertiser.paymentState.UNPAID": "Malipo yanadaiwa",
  "advertiser.paymentState.REFUNDED": "Imerejeshwa",
  "advertiser.paymentState.CREDIT_ONLY": "Mkopo wa bure",
  "advertiser.paymentState.NOT_BILLABLE": "Hakuna malipo",
};

export const advertiserScreensCatalog = {
  en: advertiserScreensEn,
  sw: advertiserScreensSw,
};
