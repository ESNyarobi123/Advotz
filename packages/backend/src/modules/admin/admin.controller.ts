import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import {
  adAnalyticsQuerySchema,
  adBannerSlotInputSchema,
  adCampaignPaymentInputSchema,
  adCampaignReviewSchema,
  adPartnerCodeInputSchema,
  adPartnerCommissionStateSchema,
  adPartnerPolicyInputSchema,
  adPartnerPolicyUpdateSchema,
  adRevenueQuerySchema,
  adminPermissionUpdateSchema,
  adDiscountInputSchema,
  adMobilePaymentInputSchema,
  explorePlacementSettingsSchema,
  adDiscountUpdateSchema,
  adProductInputSchema,
  adProductUpdateSchema,
  adQuoteInputSchema,
  advertiserInputSchema,
  adminResellerUpdateSchema,
  adminSiteCreateSchema,
  adminSubscriptionUpdateSchema,
  capabilityEvidenceSchema,
  capacityTierDeleteSchema,
  capacityTierInputSchema,
  capacityTierUpdateSchema,
  commissionPolicyDeleteSchema,
  commissionPolicyEndSchema,
  commissionPolicyInputSchema,
  controllerDeleteSchema,
  controllerFlagsSchema,
  controllerInputSchema,
  createResellerSchema,
  impersonateInputSchema,
  LISTING_KINDS,
  LISTING_SOURCES,
  listingAiRunInputSchema,
  listingAiSettingsSchema,
  planActiveSchema,
  planDeleteSchema,
  planMigrationInputSchema,
  platformListingInputSchema,
  promotionConversionInputSchema,
  publicHotspotInputSchema,
  platformPlanInputSchema,
  platformPlanUpdateSchema,
  reviewDecisionSchema,
  saleFeeSettingSchema,
  supportMessageInputSchema,
  tzsAmountSchema,
  UserRole,
  uuidSchema,
  withdrawalFeeSettingSchema,
} from "@advo/contracts";
import {
  BeneficiaryType,
  CommissionState,
  DeviceClaimState,
  FulfillmentState,
  InboxState,
  LedgerAccountType,
  LedgerOwnerType,
  NormalBalance,
  OperationState,
  OrderPaymentState,
  PaymentAttemptState,
  prisma,
  WithdrawalState,
} from "@advo/db";
import { z } from "zod";
import { adCampaignInputSchema, adCampaignStatusSchema, promotionRequestStateInputSchema } from "@advo/contracts";
import { badRequest, notFound } from "../../common/errors.js";
import { RequireAdminPermission, AdminPermissionGuard, CurrentUser, Roles, RolesGuard, SessionAuthGuard, type RequestActor } from "../../common/guards/session.guard.js";
import { IMPERSONATION_COOKIE } from "../../common/guards/session.guard.js";
import { enumQuery, headerString, parse, type HttpReply, type HttpRequest } from "../../common/http.js";
import { revalidatePublicPlans } from "../../common/revalidate.js";
import {
  commissionSummary,
  createPolicy,
  deletePolicy,
  endPolicy,
  listPolicies,
  reverseAccrual,
} from "../commissions/commissions.service.js";
import {
  ACCOUNT_FAMILY_VALUES,
  journalDetail,
  ledgerSummary,
  listJournals,
  listLedgerAccounts,
  trialBalance,
} from "../ledger/ledger.service.js";
import { deleteController, inspectController, listControllers, recordCapabilityEvidence, saveController, updateControllerFlags } from "../network/controllers.service.js";
import { createSite, listDeviceClaims, networkSummary, retrySiteProvision, reviewDeviceClaim } from "../network/sites.service.js";
import { drainOutbox, kickOutbox } from "../outbox/outbox.dispatcher.js";
import { runSweepers } from "../outbox/sweepers.js";
import { paymentsSummary, reconcilePaymentAttempt, settlePendingSale } from "../payments/payments.service.js";
import {
  createPlatformListing,
  deletePlatformListing,
  bulkPlatformListings,
  listAdminListings,
  listAdminPromotionRequests,
  setPlatformListingActive,
  updateAdminPromotionRequestState,
  updatePlatformListing,
} from "../platform/listings.service.js";
import {
  listingAiOverview,
  runListingAiNow,
  saveListingAiSettings,
} from "../platform/listing-ai.service.js";
import {
  createPublicHotspot,
  deletePublicHotspot,
  hotspotPerformance,
  hotspotPerformanceCsv,
  listAdminHotspots,
  updatePublicHotspot,
} from "../platform/hotspots.service.js";
import { adminAgents, adminAgentDetail, adminOverview, adminResellerDetail, adminResellers, auditLog } from "../reports/reports.service.js";
import { getSetting, setSetting, settingsOverview, SettingKey } from "../settings/settings.service.js";
import { archivePlan, deletePlan, listPlans, previewPlan, publishPlan, setPlanActive, updatePlan, upsertPlan } from "../subscriptions/subscriptions.service.js";
import { createCapacityTier, deleteCapacityTier, listCapacityTiers, updateCapacityTier } from "../subscriptions/capacity-tiers.service.js";
import {
  createAdDiscount,
  createAdProduct,
  deleteAdDiscount,
  deleteAdProduct,
  listAdDiscounts,
  listAdProducts,
  quoteAdPricing,
  updateAdDiscount,
  updateAdProduct,
} from "../ads/pricing.service.js";
import {
  createAdvertiser,
  deleteAdvertiser,
  listAdvertisers,
  updateAdvertiser,
} from "../ads/advertisers.service.js";
import {
  checkAdPaymentAttempt,
  listCampaignPaymentAttempts,
  recordCampaignPayment,
  refundCampaignPayment,
  startCampaignMobilePayment,
} from "../ads/campaign-payments.service.js";
import {
  advertisingOverview,
  campaignAdAnalytics,
} from "../ads/ad-analytics.service.js";
import {
  adRevenueCsv,
  adRevenueReport,
} from "../ads/ad-revenue.service.js";
import {
  adPartnerCommissionSummary,
  createAdPartnerPolicy,
  deleteAdPartnerPolicy,
  listAdPartnerCodes,
  listAdPartnerCommissions,
  listAdPartnerPolicies,
  resolveAdPartnerCode,
  setAdPartnerCode,
  updateAdPartnerPolicy,
} from "../ads/ad-partner-commissions.service.js";
import {
  createBannerSlot,
  listSiteBannerSlots,
  releaseBannerSlot,
} from "../ads/banner-inventory.service.js";
import {
  getExplorePlacementSettings,
  saveExplorePlacementSettings,
} from "../ads/explore-placement.service.js";
import { convertPromotionRequest } from "../ads/promotion-conversion.service.js";
import {
  applyPlanMigration as applyPlanMigrationNow,
  cancelPlanMigration as cancelPlanMigrationRow,
  listPlanMigrations,
  migrationView as planMigrationView,
  previewPlanMigration as previewPlanMigrationRows,
  schedulePlanMigration as schedulePlanMigrationRow,
} from "../subscriptions/plan-migrations.service.js";
import {
  createCampaign,
  deleteCampaign,
  listCampaigns,
  listCampaignsForReview,
  reviewCampaign,
  setCampaignStatus,
  updateCampaign,
} from "../subscriptions/campaigns.service.js";
import { listAllTickets, replyToTicket, setTicketState } from "../support/support.service.js";
import { listWithdrawalsForAdmin, reviewWithdrawal as reviewWithdrawalRequest, withdrawalDetail, withdrawalsSummary as summaryWithdrawals } from "../withdrawals/withdrawals.service.js";
import { reconcileWithdrawal as reconcilePayout } from "../withdrawals/payouts.service.js";
import { createReseller, deleteReseller, setAgentStatus, setResellerStatus, startAgentImpersonation, startImpersonation, updateResellerProfile, updateResellerSubscription } from "./admin.service.js";
import { listAdminStaff, updateAdminPermissions } from "./staff.service.js";
import { correctAttribution } from "./admin.service.js";

const id = (v: string) => parse(uuidSchema, v);
const statusSchema = z.object({ status: z.enum(["ACTIVE", "SUSPENDED", "CLOSED"]), reason: z.string().trim().min(3).max(300) });
const reasonSchema = z.object({ reason: z.string().trim().min(3).max(300) });
const partnerCommissionQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(90),
  state: adPartnerCommissionStateSchema.optional(),
});
const attributionSchema = z.object({ agentId: uuidSchema.nullable(), reason: z.string().trim().min(3).max(300) });
const settleSchema = z.object({
  feeTzs: z.union([z.literal(0), tzsAmountSchema]).transform((v) => BigInt(v)),
  reason: z.string().trim().min(3).max(300),
});
const ticketStateSchema = z.object({ state: z.enum(["open", "pending", "resolved", "closed"]) });
const listingFiltersSchema = z.object({
  q: z.string().trim().max(120).optional(),
  kind: z.enum(LISTING_KINDS).optional(),
  source: z.enum(LISTING_SOURCES).optional(),
  status: z.enum(["LIVE", "DRAFT", "SCHEDULED", "EXPIRED"]).optional(),
  sort: z.enum(["newest", "oldest", "order", "soonest"]).optional(),
});
const listingBulkSchema = z.object({
  ids: z.array(uuidSchema).min(1).max(200),
  action: z.enum(["activate", "deactivate", "delete"]),
});
const listingActiveSchema = z.object({ active: z.boolean() });
const promotionFiltersSchema = z.object({
  q: z.string().trim().max(120).optional(),
  state: z.enum(["NEW", "CONTACTED", "COMPLETED", "REJECTED", "VOID"]).optional(),
  take: z.coerce.number().int().min(1).max(500).optional(),
});
/** A page size from the query string, clamped so a hand-written URL cannot ask for everything. */
const pageSize = (value: string | undefined) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(Math.floor(parsed), 200) : undefined;
};

@Controller("admin")
@UseGuards(SessionAuthGuard, RolesGuard, AdminPermissionGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  @Get("overview")
  overview() {
    return adminOverview();
  }

  // ── Staff permissions ──
  @Get("staff-permissions")
  @RequireAdminPermission("STAFF_MANAGE")
  staffPermissions() {
    return listAdminStaff();
  }

  @Put("staff-permissions/:userId")
  @RequireAdminPermission("STAFF_MANAGE")
  updateStaffPermissions(
    @CurrentUser() a: RequestActor,
    @Param("userId") userId: string,
    @Body() body: unknown,
  ) {
    return updateAdminPermissions(
      a.id,
      id(userId),
      parse(adminPermissionUpdateSchema, body).permissions,
    );
  }

  // ── Accounts ──
  @Get("resellers")
  resellers() {
    return adminResellers();
  }

  @Post("resellers")
  createReseller(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createReseller(a.id, parse(createResellerSchema, body));
  }

  @Get("resellers/:id")
  async resellerDetail(@Param("id") resellerId: string) {
    const detail = await adminResellerDetail(id(resellerId));
    if (!detail) notFound("Reseller not found");
    return detail;
  }

  /**
   * Opens a short-lived session as the reseller's owner.
   *
   * The token lands on `IMPERSONATION_COOKIE`, not the primary session cookie, so the
   * Admin's own session remains valid and "leave" is a single cookie clear.
   */
  @Post("resellers/:id/impersonate")
  async impersonate(
    @CurrentUser() a: RequestActor,
    @Param("id") resellerId: string,
    @Body() body: unknown,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpReply,
  ) {
    const input = parse(impersonateInputSchema, body);
    const result = await startImpersonation(a.id, id(resellerId), input.reason, {
      userAgent: headerString(req.headers["user-agent"]),
      ipAddress: req.ip,
    });
    res.setCookie(IMPERSONATION_COOKIE, result.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.AUTH_COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
      expires: result.expiresAt,
    });
    return { reseller: result.reseller, expiresAt: result.expiresAt };
  }

  @Post("resellers/:id/status")
  resellerStatus(@CurrentUser() a: RequestActor, @Param("id") resellerId: string, @Body() body: unknown) {
    const input = parse(statusSchema, body);
    return setResellerStatus(a.id, id(resellerId), input.status, input.reason);
  }

  /**
   * Deletes a reseller. An account with no trading history is erased; one that
   * has invoices is closed instead so the ledger stays intact.
   */
  @Delete("resellers/:id")
  resellerDelete(@CurrentUser() a: RequestActor, @Param("id") resellerId: string) {
    return deleteReseller(a.id, id(resellerId));
  }

  /** Edits the business identity and the owner's contact details. Audited with a reason. */
  @Put("resellers/:id")
  resellerUpdate(@CurrentUser() a: RequestActor, @Param("id") resellerId: string, @Body() body: unknown) {
    const input = parse(adminResellerUpdateSchema, body);
    return updateResellerProfile(a.id, id(resellerId), input);
  }

  /** Sets the platform plan, its state and period, and the per-reseller limit overrides. */
  @Put("resellers/:id/subscription")
  resellerSubscription(@CurrentUser() a: RequestActor, @Param("id") resellerId: string, @Body() body: unknown) {
    const input = parse(adminSubscriptionUpdateSchema, body);
    return updateResellerSubscription(a.id, id(resellerId), input);
  }

  @Post("resellers/:id/attribution")
  attribution(@CurrentUser() a: RequestActor, @Param("id") resellerId: string, @Body() body: unknown) {
    const input = parse(attributionSchema, body);
    return correctAttribution(a.id, id(resellerId), input.agentId, input.reason);
  }

  @Get("agents")
  agents() {
    return adminAgents();
  }

  @Get("agents/:id")
  async agentDetail(@Param("id") agentId: string) {
    const detail = await adminAgentDetail(id(agentId));
    if (!detail) notFound("Agent not found");
    return detail;
  }

  /**
   * Opens a short-lived session as the agent, on the same dedicated cookie the
   * reseller flow uses, so the Admin's own session survives and leave is one click.
   */
  @Post("agents/:id/impersonate")
  async impersonateAgent(
    @CurrentUser() a: RequestActor,
    @Param("id") agentId: string,
    @Body() body: unknown,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpReply,
  ) {
    const input = parse(impersonateInputSchema, body);
    const result = await startAgentImpersonation(a.id, id(agentId), input.reason, {
      userAgent: headerString(req.headers["user-agent"]),
      ipAddress: req.ip,
    });
    res.setCookie(IMPERSONATION_COOKIE, result.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.AUTH_COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
      expires: result.expiresAt,
    });
    return { agent: result.agent, expiresAt: result.expiresAt };
  }

  @Post("agents/:id/status")
  agentStatus(@CurrentUser() a: RequestActor, @Param("id") agentId: string, @Body() body: unknown) {
    const input = parse(statusSchema, body);
    return setAgentStatus(a.id, id(agentId), input.status, input.reason);
  }

  // ── Plans ──
  @Get("plans")
  plans() {
    return listPlans();
  }

  /** Creating a code that already exists publishes the next version, exactly like before. */
  @Post("plans")
  async savePlan(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const plan = await upsertPlan(a.id, parse(platformPlanInputSchema, body));
    void revalidatePublicPlans(`plan created: ${plan.code}`);
    return plan;
  }

  /** Full replacement of one row; the service decides in-place edit vs. new version. */
  @Put("plans/:id")
  async updatePlan(@CurrentUser() a: RequestActor, @Param("id") planId: string, @Body() body: unknown) {
    const plan = await updatePlan(a.id, id(planId), parse(platformPlanUpdateSchema, body));
    void revalidatePublicPlans(`plan updated: ${plan.code}`);
    return plan;
  }

  @Delete("plans/:id")
  async deletePlan(@CurrentUser() a: RequestActor, @Param("id") planId: string, @Body() body: unknown) {
    const result = await deletePlan(a.id, id(planId), parse(planDeleteSchema, body).reason);
    void revalidatePublicPlans(`plan deleted: ${planId}`);
    return result;
  }

  @Post("plans/:id/active")
  async setPlanActive(@CurrentUser() a: RequestActor, @Param("id") planId: string, @Body() body: unknown) {
    const input = parse(planActiveSchema, body);
    const plan = await setPlanActive(a.id, id(planId), input.active, input.reason);
    void revalidatePublicPlans(`plan ${input.active ? "activated" : "archived"}: ${plan.code}`);
    return plan;
  }

  /** Publishes the plan's current draft as an immutable version. */
  @Post("plans/:id/publish")
  async publish(@CurrentUser() a: RequestActor, @Param("id") planId: string) {
    const plan = await publishPlan(a.id, id(planId));
    void revalidatePublicPlans(`plan published: ${plan.code}`);
    return plan;
  }

  /** Read-only preview of a plan (including its draft) for the editor. */
  @Get("plans/:id/preview")
  preview(@Param("id") planId: string) {
    return previewPlan(id(planId));
  }

  /** Kept for the old client and smoke tests; equivalent to deactivating. */
  @Post("plans/:id/archive")
  async archivePlan(@CurrentUser() a: RequestActor, @Param("id") planId: string) {
    const plan = await archivePlan(a.id, id(planId));
    void revalidatePublicPlans(`plan archived: ${plan.code}`);
    return plan;
  }

  // ── Capacity tiers ──
  @Get("plan-tiers")
  planTiers() {
    return listCapacityTiers();
  }

  @Post("plan-tiers")
  async createTier(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createCapacityTier(a.id, parse(capacityTierInputSchema, body));
  }

  /** The key never changes: plans store it, so a rename would re-tag them all. */
  @Put("plan-tiers/:key")
  async updateTier(@CurrentUser() a: RequestActor, @Param("key") key: string, @Body() body: unknown) {
    return updateCapacityTier(a.id, key, parse(capacityTierUpdateSchema, body));
  }

  @Delete("plan-tiers/:key")
  async deleteTier(@CurrentUser() a: RequestActor, @Param("key") key: string, @Body() body: unknown) {
    return deleteCapacityTier(a.id, key, parse(capacityTierDeleteSchema, body).reason);
  }

  // ── Ads pricing ──
  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Get("ad-products")
  adProducts() {
    return listAdProducts();
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Post("ad-products")
  async createAdProduct(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createAdProduct(a.id, parse(adProductInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Put("ad-products/:id")
  async updateAdProduct(@CurrentUser() a: RequestActor, @Param("id") productId: string, @Body() body: unknown) {
    return updateAdProduct(a.id, id(productId), parse(adProductUpdateSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Delete("ad-products/:id")
  async deleteAdProduct(@CurrentUser() a: RequestActor, @Param("id") productId: string, @Body() body: unknown) {
    return deleteAdProduct(a.id, id(productId), parse(reasonSchema, body).reason);
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Get("ad-discounts")
  adDiscounts() {
    return listAdDiscounts();
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Post("ad-discounts")
  async createAdDiscount(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createAdDiscount(a.id, parse(adDiscountInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Put("ad-discounts/:id")
  async updateAdDiscount(@CurrentUser() a: RequestActor, @Param("id") discountId: string, @Body() body: unknown) {
    return updateAdDiscount(a.id, id(discountId), parse(adDiscountUpdateSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Delete("ad-discounts/:id")
  async deleteAdDiscount(@CurrentUser() a: RequestActor, @Param("id") discountId: string, @Body() body: unknown) {
    return deleteAdDiscount(a.id, id(discountId), parse(reasonSchema, body).reason);
  }

  /** The server-side price calculation every screen and checkout must use. */
  @RequireAdminPermission("ADS_MANAGE_PRICING")
  @Post("ad-quote")
  adQuote(@Body() body: unknown) {
    return quoteAdPricing(parse(adQuoteInputSchema, body));
  }

  // ── Advertisers ──
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("advertisers")
  advertisers() {
    return listAdvertisers();
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("advertisers")
  async createAdvertiser(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createAdvertiser(a.id, parse(advertiserInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Put("advertisers/:id")
  async updateAdvertiser(@CurrentUser() a: RequestActor, @Param("id") advertiserId: string, @Body() body: unknown) {
    return updateAdvertiser(a.id, id(advertiserId), parse(advertiserInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Delete("advertisers/:id")
  async deleteAdvertiser(@CurrentUser() a: RequestActor, @Param("id") advertiserId: string, @Body() body: unknown) {
    return deleteAdvertiser(a.id, id(advertiserId), parse(reasonSchema, body).reason);
  }

  // ── Explore placement ──
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("explore-placement")
  explorePlacement() {
    return getExplorePlacementSettings();
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Put("explore-placement")
  async saveExplorePlacement(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return saveExplorePlacementSettings(a.id, parse(explorePlacementSettingsSchema, body));
  }

  // ── Captive-portal banner inventory ──
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("banner-slots")
  bannerSlots(@Query("siteId") siteId?: string) {
    return listSiteBannerSlots(parse(uuidSchema, siteId));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("banner-slots")
  async reserveBannerSlot(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createBannerSlot(a.id, parse(adBannerSlotInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Delete("banner-slots/:id")
  async releaseBannerSlot(@CurrentUser() a: RequestActor, @Param("id") slotId: string, @Body() body: unknown) {
    return releaseBannerSlot(a.id, id(slotId), parse(reasonSchema, body).reason);
  }

  // ── Plan version migrations (publish never moves a live subscriber on its own) ──
  @Get("plans/migrations")
  planMigrations(@Query("planId") planId?: string) {
    return listPlanMigrations(planId ? id(planId) : undefined);
  }

  /** Old → new preview for a scope and date, before anything is recorded. */
  @Post("plans/migrations/preview")
  previewPlanMigration(@Body() body: unknown) {
    return previewPlanMigrationRows(parse(planMigrationInputSchema, body));
  }

  @Post("plans/migrations")
  schedulePlanMigration(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return schedulePlanMigrationRow(a.id, parse(planMigrationInputSchema, body));
  }

  /** Applies a due migration now, without waiting for the sweeper. */
  @Post("plans/migrations/:id/apply")
  applyPlanMigration(@CurrentUser() a: RequestActor, @Param("id") migrationId: string) {
    return applyPlanMigrationNow(id(migrationId), new Date(), a.id).then(() => planMigrationView(id(migrationId)));
  }

  @Post("plans/migrations/:id/cancel")
  cancelPlanMigration(@CurrentUser() a: RequestActor, @Param("id") migrationId: string, @Body() body: unknown) {
    const input = parse(z.object({ reason: z.string().trim().min(3).max(300) }), body);
    return cancelPlanMigrationRow(a.id, id(migrationId), input.reason);
  }

  // ── Ad campaigns (policy-aware portal ads) ──
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("campaigns")
  campaigns() {
    return listCampaigns();
  }

  /** Self-service campaigns waiting for approval, oldest first. */
  @RequireAdminPermission("ADS_REVIEW_CAMPAIGNS")
  @Get("campaigns/review-queue")
  campaignsForReview() {
    return listCampaignsForReview();
  }

  @RequireAdminPermission("ADS_REVIEW_CAMPAIGNS")
  @Post("campaigns/:id/review")
  reviewCampaignRoute(
    @CurrentUser() a: RequestActor,
    @Param("id") campaignId: string,
    @Body() body: unknown,
  ) {
    return reviewCampaign(
      a.id,
      id(campaignId),
      parse(adCampaignReviewSchema, body),
    );
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("campaigns")
  createCampaign(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createCampaign(a.id, parse(adCampaignInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Put("campaigns/:id")
  updateCampaign(@CurrentUser() a: RequestActor, @Param("id") campaignId: string, @Body() body: unknown) {
    return updateCampaign(a.id, id(campaignId), parse(adCampaignInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("campaigns/:id/status")
  campaignStatus(@CurrentUser() a: RequestActor, @Param("id") campaignId: string, @Body() body: unknown) {
    const input = parse(z.object({ status: adCampaignStatusSchema, reason: z.string().trim().min(3).max(300) }), body);
    return setCampaignStatus(a.id, id(campaignId), input.status, input.reason);
  }

  /** Ending a campaign keeps its delivery history; the row is never hard-deleted. */
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Delete("campaigns/:id")
  endCampaign(@CurrentUser() a: RequestActor, @Param("id") campaignId: string, @Body() body: unknown) {
    return deleteCampaign(a.id, id(campaignId), parse(reasonSchema, body).reason);
  }

  /** Records money actually received; a paid campaign cannot go live without it. */
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("campaigns/:id/payments")
  recordPayment(@CurrentUser() a: RequestActor, @Param("id") campaignId: string, @Body() body: unknown) {
    return recordCampaignPayment(a.id, id(campaignId), parse(adCampaignPaymentInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("campaigns/:id/refund")
  refundPayment(@CurrentUser() a: RequestActor, @Param("id") campaignId: string, @Body() body: unknown) {
    return refundCampaignPayment(a.id, id(campaignId), parse(reasonSchema, body).reason);
  }

  /** Sends a mobile-money prompt to the advertiser's phone; the webhook confirms it. */
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("campaigns/:id/payments/mobile")
  startMobilePayment(@CurrentUser() a: RequestActor, @Param("id") campaignId: string, @Body() body: unknown) {
    return startCampaignMobilePayment(a.id, id(campaignId), parse(adMobilePaymentInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("campaigns/:id/payment-attempts")
  paymentAttempts(@Param("id") campaignId: string) {
    return listCampaignPaymentAttempts(id(campaignId));
  }

  /** Real delivery for one campaign: unique reach, clicks and daily trend. */
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("campaigns/:id/analytics")
  campaignAnalytics(@Param("id") campaignId: string, @Query() query: Record<string, string | undefined>) {
    return campaignAdAnalytics(id(campaignId), parse(adAnalyticsQuerySchema, query).days);
  }

  /** Delivery across every campaign, for the Ads manager overview. */
  @RequireAdminPermission("ADS_VIEW_REVENUE")
  @Get("ads/analytics")
  adsAnalytics(@Query() query: Record<string, string | undefined>) {
    return advertisingOverview(parse(adAnalyticsQuerySchema, query).days);
  }

  /** Cash received, recognised revenue and partner commission in one report. */
  @RequireAdminPermission("ADS_VIEW_REVENUE")
  @Get("ads/revenue")
  adsRevenue(@Query() query: Record<string, string | undefined>) {
    const input = parse(adRevenueQuerySchema, query);
    return adRevenueReport(input.days, input.channel);
  }

  @RequireAdminPermission("ADS_VIEW_REVENUE")
  @Get("ads/revenue/export.csv")
  async adsRevenueCsv(
    @Query() query: Record<string, string | undefined>,
    @Res() res: HttpReply,
  ) {
    const input = parse(adRevenueQuerySchema, query);
    const { filename, csv } = await adRevenueCsv(input.days, input.channel);
    res
      .header("Content-Type", "text/csv; charset=utf-8")
      .header("Content-Disposition", `attachment; filename="${filename}"`)
      .header("Cache-Control", "no-store")
      .send(csv);
  }

  // ── Advo Partner referral commissions ──
  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Get("ad-partner-policies")
  adPartnerPolicies() {
    return listAdPartnerPolicies();
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Post("ad-partner-policies")
  createAdPartnerPolicyRoute(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createAdPartnerPolicy(a.id, parse(adPartnerPolicyInputSchema, body));
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Put("ad-partner-policies/:id")
  updateAdPartnerPolicyRoute(
    @CurrentUser() a: RequestActor,
    @Param("id") policyId: string,
    @Body() body: unknown,
  ) {
    return updateAdPartnerPolicy(
      a.id,
      id(policyId),
      parse(adPartnerPolicyUpdateSchema, body),
    );
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Delete("ad-partner-policies/:id")
  deleteAdPartnerPolicyRoute(
    @CurrentUser() a: RequestActor,
    @Param("id") policyId: string,
    @Body() body: unknown,
  ) {
    return deleteAdPartnerPolicy(
      a.id,
      id(policyId),
      parse(reasonSchema, body).reason,
    );
  }

  /** Partner codes assigned to Advo Partners, for the referral desk. */
  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Get("ad-partners")
  adPartners() {
    return listAdPartnerCodes();
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Put("ad-partners/:resellerId/code")
  assignAdPartnerCode(
    @CurrentUser() a: RequestActor,
    @Param("resellerId") resellerId: string,
    @Body() body: unknown,
  ) {
    return setAdPartnerCode(
      a.id,
      id(resellerId),
      parse(adPartnerCodeInputSchema, body).code,
    );
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Get("ad-partners/resolve")
  resolveAdPartner(@Query() query: Record<string, string | undefined>) {
    return resolveAdPartnerCode(
      parse(z.object({ code: z.string().trim().min(1).max(24) }), query).code,
    );
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Get("ad-partner-commissions")
  adPartnerCommissions(@Query() query: Record<string, string | undefined>) {
    return listAdPartnerCommissions(parse(partnerCommissionQuerySchema, query));
  }

  @RequireAdminPermission("ADS_MANAGE_PARTNERS")
  @Get("ad-partner-summary")
  adPartnerSummary() {
    return adPartnerCommissionSummary();
  }

  @Post("ad-payment-attempts/:id/check")
  checkPaymentAttempt(@CurrentUser() a: RequestActor, @Param("id") attemptId: string) {
    return checkAdPaymentAttempt(a.id, id(attemptId));
  }

  // ── Customer promotion requests (guest-portal leads, across all resellers) ──
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Get("promotions")
  promotions(@Query() query: Record<string, string | undefined>) {
    return listAdminPromotionRequests(parse(promotionFiltersSchema, query));
  }

  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("promotions/:id/state")
  promotionState(@CurrentUser() a: RequestActor, @Param("id") promotionId: string, @Body() body: unknown) {
    const input = parse(promotionRequestStateInputSchema, body);
    return updateAdminPromotionRequestState(a.id, id(promotionId), {
      state: input.state,
      reason: input.reason,
    });
  }

  /** Turns an accepted guest lead into a draft campaign in the chosen channel. */
  @RequireAdminPermission("ADS_MANAGE_CAMPAIGNS")
  @Post("promotions/:id/convert")
  convertPromotion(@CurrentUser() a: RequestActor, @Param("id") promotionId: string, @Body() body: unknown) {
    return convertPromotionRequest(a.id, id(promotionId), parse(promotionConversionInputSchema, body));
  }

  // ── Controllers & network ──
  @Get("controllers")
  controllers() {
    return listControllers();
  }

  @Post("controllers")
  createController(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return saveController(a.id, parse(controllerInputSchema, body));
  }

  @Put("controllers/:id")
  updateController(@CurrentUser() a: RequestActor, @Param("id") controllerId: string, @Body() body: unknown) {
    return saveController(a.id, parse(controllerInputSchema, body), id(controllerId));
  }

  @Post("controllers/:id/inspect")
  inspect(@Param("id") controllerId: string) {
    return inspectController(id(controllerId));
  }

  @Post("controllers/:id/capabilities")
  capability(@CurrentUser() a: RequestActor, @Param("id") controllerId: string, @Body() body: unknown) {
    return recordCapabilityEvidence(a.id, id(controllerId), parse(capabilityEvidenceSchema, body));
  }

  /** Promote to default, retire, or restore — each flip is audited against a reason. */
  @Post("controllers/:id/flags")
  controllerFlags(@CurrentUser() a: RequestActor, @Param("id") controllerId: string, @Body() body: unknown) {
    return updateControllerFlags(a.id, id(controllerId), parse(controllerFlagsSchema, body));
  }

  /** Only for a Controller with no site mapping and no adopted device. */
  @Delete("controllers/:id")
  removeController(@CurrentUser() a: RequestActor, @Param("id") controllerId: string, @Body() body: unknown) {
    return deleteController(a.id, id(controllerId), parse(controllerDeleteSchema, body).reason);
  }

  @Get("sites")
  sites() {
    return prisma.site.findMany({
      include: { reseller: { select: { businessName: true } }, mapping: true, _count: { select: { devices: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
  }

  /** Staff retry for a site stuck on a Controller refusal, without touching the reseller. */
  @Post("sites/:id/reprovision")
  reprovisionSite(@CurrentUser() a: RequestActor, @Param("id") siteId: string) {
    return retrySiteProvision(a.id, id(siteId));
  }

  /**
   * Add a site to an owner account on their behalf.
   *
   * The Hotspots screen links a location to a real site, and AdvoWiFi's own
   * locations need sites that no signed-in reseller is going to create. This
   * reuses `createSite`, so plan limits, the controller mapping and the
   * provisioning outbox event all behave exactly as they do for a reseller.
   */
  @Post("sites")
  createSiteForOwner(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const input = parse(adminSiteCreateSchema, body);
    const { resellerId, ...siteInput } = input;
    return createSite(resellerId, a.id, siteInput);
  }

  /** Counts for the network overview: sites, mappings, claims, devices and operations. */
  @Get("network-summary")
  networkOverview() {
    return networkSummary();
  }

  @Get("network-operations")
  operations(@Query("state") state?: string) {
    return prisma.networkOperation.findMany({
      where: { state: enumQuery(state, OperationState) },
      orderBy: { updatedAt: "desc" },
      take: 200,
    });
  }

  @Get("device-claims")
  claims(@Query("state") state?: string) {
    return listDeviceClaims({ state: enumQuery(state, DeviceClaimState) });
  }

  @Post("device-claims/:id/review")
  reviewClaim(@CurrentUser() a: RequestActor, @Param("id") claimId: string, @Body() body: unknown) {
    const input = parse(reviewDecisionSchema, body);
    return reviewDeviceClaim(a.id, id(claimId), input.decision, input.reason);
  }

  // ── Payments & webhooks ──
  /**
   * The payment board's counts and money, kept on one route so the tiles, the
   * distribution cards and the tables can never disagree about the same instant.
   */
  @Get("payments-summary")
  paymentsSummary() {
    return paymentsSummary();
  }

  @Get("payments")
  payments(@Query("state") state?: string, @Query("provider") provider?: string) {
    return prisma.paymentAttempt.findMany({
      where: { state: enumQuery(state, PaymentAttemptState), ...(provider ? { provider } : {}) },
      include: {
        order: {
          select: {
            id: true,
            purpose: true,
            resellerId: true,
            amountTzs: true,
            paymentState: true,
            fulfillmentState: true,
            paidAt: true,
            reseller: { select: { businessName: true } },
            site: { select: { name: true } },
            customer: { select: { phone: true, firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  @Post("payments/:id/reconcile")
  async reconcile(@Param("id") attemptId: string) {
    const result = await reconcilePaymentAttempt(id(attemptId));
    kickOutbox();
    return { result };
  }

  @Post("payments/:id/settle")
  async settle(@CurrentUser() a: RequestActor, @Param("id") attemptId: string, @Body() body: unknown) {
    try {
      const input = parse(settleSchema, body);
      return await settlePendingSale(id(attemptId), input.feeTzs, a.id, input.reason);
    } catch (err) {
      badRequest(err instanceof Error ? err.message : String(err));
    }
  }

  @Get("webhooks")
  webhooks(@Query("state") state?: string, @Query("provider") provider?: string) {
    return prisma.webhookInboxEvent.findMany({
      where: { state: enumQuery(state, InboxState), ...(provider ? { provider } : {}) },
      select: { id: true, provider: true, providerAccountId: true, eventId: true, eventType: true, state: true, reason: true, attempts: true, receivedAt: true, processedAt: true },
      orderBy: { receivedAt: "desc" },
      take: 200,
    });
  }

  @Get("orders")
  orders(@Query("state") state?: string) {
    const filter = enumQuery(state, { ...OrderPaymentState, ...FulfillmentState });
    return prisma.order.findMany({
      where: filter
        ? { OR: [{ paymentState: filter as OrderPaymentState }, { fulfillmentState: filter as FulfillmentState }] }
        : undefined,
      include: { reseller: { select: { businessName: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  // ── Commission ──
  @Get("commission-policies")
  policies() {
    return listPolicies();
  }

  @Post("commission-policies")
  createPolicy(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createPolicy(a.id, parse(commissionPolicyInputSchema, body));
  }

  /** Stops a running policy from now on; past accruals keep their rate snapshot. */
  @Post("commission-policies/:id/end")
  endPolicy(@CurrentUser() a: RequestActor, @Param("id") policyId: string, @Body() body: unknown) {
    return endPolicy(a.id, id(policyId), parse(commissionPolicyEndSchema, body).reason);
  }

  /** Only for policies that never produced an accrual. */
  @Delete("commission-policies/:id")
  deletePolicy(@CurrentUser() a: RequestActor, @Param("id") policyId: string, @Body() body: unknown) {
    return deletePolicy(a.id, id(policyId), parse(commissionPolicyDeleteSchema, body).reason);
  }

  @Get("commissions/summary")
  commissionSummary() {
    return commissionSummary();
  }

  @Get("commissions")
  accruals(@Query("state") state?: string) {
    return prisma.commissionAccrual.findMany({
      where: { state: enumQuery(state, CommissionState) },
      // Ids are selected so a row can link straight to the agent or reseller it belongs to.
      include: {
        agent: { select: { id: true, referralCode: true } },
        reseller: { select: { id: true, businessName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  @Post("commissions/:id/reverse")
  reverse(@CurrentUser() a: RequestActor, @Param("id") accrualId: string, @Body() body: unknown) {
    return reverseAccrual(id(accrualId), a.id, parse(reasonSchema, body).reason);
  }

  // ── Withdrawals ──
  @Get("withdrawals")
  withdrawals(@Query("state") state?: string, @Query("ownerType") ownerType?: string, @Query("ownerId") ownerId?: string) {
    return listWithdrawalsForAdmin({
      state: enumQuery(state, WithdrawalState),
      ownerType: enumQuery(ownerType, BeneficiaryType),
      ownerId: ownerId ? id(ownerId) : undefined,
    });
  }

  @Get("withdrawals-summary")
  withdrawalsSummary() {
    return summaryWithdrawals();
  }

  @Get("withdrawals/:id")
  withdrawal(@Param("id") withdrawalId: string) {
    return withdrawalDetail(id(withdrawalId));
  }

  @Post("withdrawals/:id/reconcile")
  async reconcileWithdrawal(@Param("id") withdrawalId: string) {
    const result = await reconcilePayout(id(withdrawalId));
    kickOutbox();
    return { result };
  }

  @Post("withdrawals/:id/review")
  async reviewWithdrawal(@CurrentUser() a: RequestActor, @Param("id") withdrawalId: string, @Body() body: unknown) {
    const input = parse(reviewDecisionSchema, body);
    const result = await reviewWithdrawalRequest(a.id, id(withdrawalId), input.decision, input.reason);
    kickOutbox();
    return result;
  }

  // ── Settings & ledger ──
  @Get("settings")
  async settings() {
    const [saleFee, withdrawalFee] = await Promise.all([getSetting(SettingKey.SALE_FEE_BPS), getSetting(SettingKey.WITHDRAWAL_FEE_TZS)]);
    return { saleFee, withdrawalFee };
  }

  @Get("settings/overview")
  settingsOverview() {
    return settingsOverview();
  }

  @Put("settings/sale-fee")
  saleFee(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const input = parse(saleFeeSettingSchema.extend({ reason: z.string().trim().min(3).max(300) }), body);
    return setSetting(SettingKey.SALE_FEE_BPS, { basisPoints: input.basisPoints }, a.id, input.reason);
  }

  @Put("settings/withdrawal-fee")
  withdrawalFee(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const input = parse(withdrawalFeeSettingSchema.extend({ reason: z.string().trim().min(3).max(300) }), body);
    return setSetting(SettingKey.WITHDRAWAL_FEE_TZS, { fixedTzs: input.fixedTzs }, a.id, input.reason);
  }

  @Get("ledger/trial-balance")
  trialBalance() {
    return trialBalance();
  }

  @Get("ledger/summary")
  ledgerSummary() {
    return ledgerSummary();
  }

  @Get("ledger/accounts")
  ledgerAccounts(
    @Query("ownerType") ownerType?: string,
    @Query("type") type?: string,
    @Query("family") family?: string,
    @Query("normalBalance") normalBalance?: string,
    @Query("q") q?: string,
  ) {
    return listLedgerAccounts({
      ownerType: enumQuery(ownerType, LedgerOwnerType, "ownerType"),
      type: enumQuery(type, LedgerAccountType, "type"),
      family: enumQuery(family, ACCOUNT_FAMILY_VALUES, "family"),
      normalBalance: enumQuery(normalBalance, NormalBalance, "normalBalance"),
      q,
    });
  }

  @Get("ledger/journals")
  ledgerJournals(
    @Query("event") event?: string,
    @Query("q") q?: string,
    @Query("take") take?: string,
    @Query("skip") skip?: string,
  ) {
    return listJournals({ event, q, take: pageSize(take), skip: pageSize(skip) });
  }

  @Get("ledger/journals/:id")
  async ledgerJournal(@Param("id") journalId: string) {
    const row = await journalDetail(id(journalId));
    if (!row) notFound();
    return row;
  }

  @Get("audit")
  audit(@Query("resellerId") resellerId?: string, @Query("action") action?: string) {
    return auditLog({ resellerId: resellerId ? id(resellerId) : undefined, action });
  }

  // ── Support ──
  @Get("support")
  tickets(@Query("state") state?: string) {
    return listAllTickets(state);
  }

  @Post("support/:id/messages")
  reply(@CurrentUser() a: RequestActor, @Param("id") ticketId: string, @Body() body: unknown) {
    return replyToTicket(a, id(ticketId), parse(supportMessageInputSchema, body).body);
  }

  @Post("support/:id/state")
  ticketState(@CurrentUser() a: RequestActor, @Param("id") ticketId: string, @Body() body: unknown) {
    return setTicketState(a.id, id(ticketId), parse(ticketStateSchema, body).state);
  }

  // ── Guest Explore feed (jobs, opportunities, events, holidays) ──
  @Get("listings")
  listings(@Query() query: Record<string, string | undefined>) {
    return listAdminListings(parse(listingFiltersSchema, query));
  }

  @Post("listings")
  createListing(@Body() body: unknown) {
    return createPlatformListing(parse(platformListingInputSchema, body));
  }

  @Post("listings/bulk")
  bulkListings(@Body() body: unknown) {
    const input = parse(listingBulkSchema, body);
    return bulkPlatformListings(input.ids, input.action);
  }

  @Post("listings/:id/active")
  setListingActive(@Param("id") listingId: string, @Body() body: unknown) {
    return setPlatformListingActive(id(listingId), parse(listingActiveSchema, body).active);
  }

  @Put("listings/:id")
  updateListing(@Param("id") listingId: string, @Body() body: unknown) {
    return updatePlatformListing(id(listingId), parse(platformListingInputSchema, body));
  }

  @Delete("listings/:id")
  deleteListing(@Param("id") listingId: string) {
    return deletePlatformListing(id(listingId));
  }

  // ── Listing AI ("Advowifi AI") schedule and runs ──
  @Get("listing-ai")
  listingAi() {
    return listingAiOverview();
  }

  @Put("listing-ai")
  saveListingAi(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return saveListingAiSettings(parse(listingAiSettingsSchema, body), a.id);
  }

  @Post("listing-ai/run")
  runListingAi(@Body() body: unknown) {
    return runListingAiNow(parse(listingAiRunInputSchema, body));
  }

  // ── Public marketing hotspots ──
  @Get("hotspots")
  hotspots() {
    return listAdminHotspots();
  }

  @Post("hotspots")
  createHotspot(@Body() body: unknown) {
    return createPublicHotspot(parse(publicHotspotInputSchema, body));
  }

  @Put("hotspots/:id")
  updateHotspot(@Param("id") hotspotId: string, @Body() body: unknown) {
    return updatePublicHotspot(id(hotspotId), parse(publicHotspotInputSchema, body));
  }

  @Delete("hotspots/:id")
  deleteHotspot(@Param("id") hotspotId: string) {
    return deletePublicHotspot(id(hotspotId));
  }

  /**
   * Revenue and traffic for the site a hotspot operates.
   *
   * `days` is clamped server-side to 7/30/90 so the trend length is bounded and
   * the aggregation cost cannot be driven by the query string.
   */
  @Get("hotspots/:id/performance")
  performance(@Param("id") hotspotId: string, @Query("days") days?: string) {
    return hotspotPerformance(id(hotspotId), days ? Number(days) : undefined);
  }

  @Get("hotspots/:id/performance/export.csv")
  async performanceCsv(@Param("id") hotspotId: string, @Query("days") days: string | undefined, @Res() res: HttpReply) {
    const { filename, csv } = await hotspotPerformanceCsv(id(hotspotId), days ? Number(days) : undefined);
    res
      .header("Content-Type", "text/csv; charset=utf-8")
      .header("Content-Disposition", `attachment; filename="${filename}"`)
      .header("Cache-Control", "no-store")
      .send(csv);
  }

  // ── Operations ──
  @Get("outbox")
  outbox() {
    return prisma.outboxEvent.findMany({ where: { dispatchedAt: null }, orderBy: { nextAttemptAt: "asc" }, take: 200 });
  }

  @Post("operations/drain-outbox")
  drain() {
    return drainOutbox();
  }

  @Post("operations/run-sweepers")
  sweep() {
    return runSweepers();
  }
}
