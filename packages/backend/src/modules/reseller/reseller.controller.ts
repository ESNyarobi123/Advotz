import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  deviceClaimInputSchema,
  deviceRenameSchema,
  deviceRetrySchema,
  deviceWifiSchema,
  FEATURE_LOCKED_BY_PLAN,
  payoutDestinationInputSchema,
  packageStatusInputSchema,
  partnerStatementQuerySchema,
  promotionRequestStateInputSchema,
  renameSchema,
  siteInputSchema,
  sitePortalPreferenceInputSchema,
  startTrialSchema,
  subscriptionCheckoutSchema,
  supportMessageInputSchema,
  supportTicketInputSchema,
  UserRole,
  uuidSchema,
  voucherGroupInputSchema,
  wifiPackageInputSchema,
  withdrawalQuoteSchema,
  withdrawalRequestSchema,
} from "@advo/contracts";
import { GrantState, PromotionRequestState } from "@advo/db";
import { z } from "zod";
import {
  CurrentUser,
  Roles,
  RolesGuard,
  SessionAuthGuard,
  requireResellerId,
  type RequestActor,
} from "../../common/guards/session.guard.js";
import { enumQuery, parse, type HttpReply } from "../../common/http.js";
import { enforceRateLimit } from "../../common/rate-limit.js";
import { bindWifiClient, listBindingClients } from "../access/binding.service.js";
import {
  getGrantForReseller,
  listGrants,
  retryGrantDevice,
  revokeGrant,
  unblockGrantDevice,
} from "../access/grants.service.js";
import {
  archivePackage,
  createPackage,
  listPackages,
  packageRevisions,
  packageSiteOptions,
  setPackageStatus,
  updatePackage,
} from "../catalog/packages.service.js";
import {
  archiveVoucherGroup,
  createVoucherGroup,
  deleteUnusedVouchers,
  exportVoucherGroupCsv,
  listVoucherGroups,
  listVouchers,
  recordVoucherSale,
  renameVoucherGroup,
  voidVoucher,
} from "../catalog/vouchers.service.js";
import { accountHistory, walletSummary } from "../ledger/ledger.service.js";
import {
  partnerCommissionDashboard,
  partnerStatement,
  partnerStatementCsv,
} from "../ads/ad-partner-commissions.service.js";
import {
  archiveSite,
  createDeviceWifi,
  deleteDeviceWifi,
  createSite,
  getSite,
  listDeviceClaims,
  listDevices,
  listSites,
  removeDevice as forgetResellerDevice,
  renameDevice as renameResellerDevice,
  requestReprovision,
  requireOwnedSite,
  resellerSiteOptions,
  retryDeviceAdopt,
  submitDeviceClaim,
  updateSite,
  updateDeviceWifi,
} from "../network/sites.service.js";
import { kickOutbox } from "../outbox/outbox.dispatcher.js";
import {
  listPromotionRequests,
  updatePromotionRequestState,
} from "../platform/listings.service.js";
import {
  resellerCustomers,
  resellerOrders,
  resellerOverview,
  resellerSalesChannels,
} from "../reports/reports.service.js";
import { USAGE_RANGES, resellerUsage } from "../usage/usage.service.js";
import {
  checkoutSubscription,
  getSubscriptionInvoice,
  getSubscriptionView,
  listActivePlans,
  listSubscriptionInvoices,
  startTrial,
} from "../subscriptions/subscriptions.service.js";
import { listActiveCapacityTiers } from "../subscriptions/capacity-tiers.service.js";
import {
  PreferenceRejected,
  resolveResellerEntitlements,
  sitePortalState,
  updateSitePortalPreferences,
} from "../subscriptions/entitlements.service.js";
import {
  createTicket,
  listOwnTickets,
  replyToTicket,
} from "../support/support.service.js";
import {
  archiveDestination,
  createDestination,
  listDestinations,
  listWithdrawals,
  quoteWithdrawal,
  requestWithdrawal,
  verifyDestination,
  type Beneficiary,
} from "../withdrawals/withdrawals.service.js";

const id = (v: string) => parse(uuidSchema, v);
const invoiceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  status: z.enum(["PAID", "OPEN", "VOID"]).optional(),
  q: z.string().trim().max(100).optional(),
});
const reasonSchema = z.object({ reason: z.string().trim().min(3).max(300) });
const codeSchema = z.object({ code: z.string().regex(/^\d{6}$/) });
const ssidIdSchema = z.string().min(1).max(128).regex(/^[\w-]+$/);
const cashAmount = z.string().regex(/^(0|[1-9]\d{0,14})$/).transform((value) => BigInt(value));
const voucherSaleSchema = z.object({
  amountTzs: cashAmount.refine((value) => value > 0n, "Enter the cash received."),
  siteId: uuidSchema.optional(),
});
const bindingSchema = z.object({
  siteId: uuidSchema,
  packageId: uuidSchema,
  requestId: uuidSchema,
  clientMac: z.string().min(1).max(32),
  amountTzs: cashAmount,
});

function beneficiary(actor: RequestActor): Beneficiary {
  return { type: "RESELLER", id: requireResellerId(actor), userId: actor.id };
}

/** Validates an optional `?siteId=` so scoped list/report queries stay tenant-safe. */
async function optionalSiteId(resellerId: string, siteId?: string) {
  if (!siteId) return undefined;
  const owned = await requireOwnedSite(resellerId, id(siteId));
  return owned.id;
}

/** Turns a policy rejection into the documented 403 with every violated key. */
function preferenceViolation(error: unknown): never {
  if (error instanceof PreferenceRejected) {
    throw new ForbiddenException({
      code: FEATURE_LOCKED_BY_PLAN,
      message: error.violations
        .map((violation) => violation.message)
        .join("; "),
      // `details` is what the API client surfaces on ApiError.details.
      details: error.violations,
    });
  }
  throw error;
}

@Controller("reseller")
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(UserRole.RESELLER)
export class ResellerController {
  @Get("overview")
  async overview(
    @CurrentUser() a: RequestActor,
    @Query("siteId") siteId?: string,
  ) {
    const resellerId = requireResellerId(a);
    return resellerOverview(
      resellerId,
      await optionalSiteId(resellerId, siteId),
    );
  }

  /** The partner's own advertising referrals and commission. */
  @Get("advertising")
  advertising(@CurrentUser() a: RequestActor) {
    return partnerCommissionDashboard(requireResellerId(a));
  }

  /** Monthly advertising commission and wallet withdrawals, newest first. */
  @Get("advertising/statement")
  advertisingStatement(
    @CurrentUser() a: RequestActor,
    @Query() query: Record<string, string | undefined>,
  ) {
    return partnerStatement(
      requireResellerId(a),
      parse(partnerStatementQuerySchema, query).months,
    );
  }

  @Get("advertising/statement/export.csv")
  async advertisingStatementCsv(
    @CurrentUser() a: RequestActor,
    @Query() query: Record<string, string | undefined>,
    @Res() res: HttpReply,
  ) {
    const { filename, csv } = await partnerStatementCsv(
      requireResellerId(a),
      parse(partnerStatementQuerySchema, query).months,
    );
    res
      .header("Content-Type", "text/csv; charset=utf-8")
      .header("Content-Disposition", `attachment; filename="${filename}"`)
      .header("Cache-Control", "no-store")
      .send(csv);
  }

  // ── Subscription ──
  @Get("plans")
  plans() {
    return listActivePlans();
  }

  /** The admin-managed tier labels and order for the plan chooser. */
  @Get("plan-tiers")
  planTiers() {
    return listActiveCapacityTiers();
  }

  @Get("subscription")
  subscription(@CurrentUser() a: RequestActor, @Query("view") view?: string) {
    return getSubscriptionView(requireResellerId(a), view !== "summary");
  }

  @Get("subscription/invoices")
  subscriptionInvoices(
    @CurrentUser() a: RequestActor,
    @Query() query: unknown,
  ) {
    return listSubscriptionInvoices(
      requireResellerId(a),
      parse(invoiceQuerySchema, query),
    );
  }

  @Get("subscription/invoices/:id")
  async subscriptionInvoice(
    @CurrentUser() a: RequestActor,
    @Param("id") invoiceId: string,
  ) {
    const invoice = await getSubscriptionInvoice(
      requireResellerId(a),
      id(invoiceId),
    );
    if (
      invoice.status === "OPEN" &&
      (invoice.paymentState === "PAID" || invoice.paymentState === "OVERPAID")
    )
      kickOutbox();
    return invoice;
  }

  @Post("subscription/trial")
  trial(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return startTrial(
      requireResellerId(a),
      parse(startTrialSchema, body).planId,
      a.id,
    );
  }

  // ── Plan entitlements & portal appearance ──
  /** Everything the dashboard needs to render controls, locks and their reasons. */
  @Get("entitlements")
  entitlements(@CurrentUser() a: RequestActor) {
    return resolveResellerEntitlements(requireResellerId(a));
  }

  /** The Captive Portal designer's read model for one site. */
  @Get("sites/:id/portal-preferences")
  portalPreferences(
    @CurrentUser() a: RequestActor,
    @Param("id") siteId: string,
  ) {
    return sitePortalState(requireResellerId(a), id(siteId));
  }

  @Patch("sites/:id/portal-preferences")
  async updatePortalPreferences(
    @CurrentUser() a: RequestActor,
    @Param("id") siteId: string,
    @Body() body: unknown,
  ) {
    const input = parse(sitePortalPreferenceInputSchema, body);
    try {
      return await updateSitePortalPreferences(
        requireResellerId(a),
        a.id,
        id(siteId),
        input,
      );
    } catch (error) {
      preferenceViolation(error);
    }
  }

  @Post("subscription/checkout")
  async checkout(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const resellerId = requireResellerId(a);
    await enforceRateLimit("sub-checkout", resellerId, 10, 600);
    const input = parse(subscriptionCheckoutSchema, body);
    const result = await checkoutSubscription(resellerId, input);
    kickOutbox();
    return result;
  }

  // ── Sites & devices ──
  @Get("site-options")
  siteOptions(@CurrentUser() a: RequestActor) {
    return resellerSiteOptions(requireResellerId(a));
  }

  @Get("sites")
  sites(@CurrentUser() a: RequestActor) {
    return listSites(requireResellerId(a));
  }

  @Post("sites")
  async createSite(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const result = await createSite(
      requireResellerId(a),
      a.id,
      parse(siteInputSchema, body),
    );
    kickOutbox();
    return result;
  }

  @Get("sites/:id")
  site(@CurrentUser() a: RequestActor, @Param("id") siteId: string) {
    return getSite(requireResellerId(a), id(siteId));
  }

  @Put("sites/:id")
  updateSite(
    @CurrentUser() a: RequestActor,
    @Param("id") siteId: string,
    @Body() body: unknown,
  ) {
    return updateSite(
      requireResellerId(a),
      id(siteId),
      parse(siteInputSchema.partial(), body),
    );
  }

  @Delete("sites/:id")
  deleteSite(@CurrentUser() a: RequestActor, @Param("id") siteId: string) {
    return archiveSite(requireResellerId(a), a.id, id(siteId));
  }

  @Post("sites/:id/reprovision")
  async reprovision(
    @CurrentUser() a: RequestActor,
    @Param("id") siteId: string,
  ) {
    const op = await requestReprovision(requireResellerId(a), id(siteId));
    kickOutbox();
    return op;
  }

  @Get("devices")
  async devices(
    @CurrentUser() a: RequestActor,
    @Query("siteId") siteId?: string,
  ) {
    const resellerId = requireResellerId(a);
    return listDevices(resellerId, await optionalSiteId(resellerId, siteId));
  }

  @Post("devices/:id/rename")
  renameDevice(
    @CurrentUser() a: RequestActor,
    @Param("id") deviceId: string,
    @Body() body: unknown,
  ) {
    return renameResellerDevice(
      requireResellerId(a),
      a.id,
      id(deviceId),
      parse(deviceRenameSchema, body),
    );
  }

  @Post("devices/:id/retry")
  retryAdopt(
    @CurrentUser() a: RequestActor,
    @Param("id") deviceId: string,
    @Body() body: unknown,
  ) {
    return retryDeviceAdopt(
      requireResellerId(a),
      id(deviceId),
      parse(deviceRetrySchema, body),
    );
  }

  @Delete("devices/:id")
  removeDevice(@CurrentUser() a: RequestActor, @Param("id") deviceId: string) {
    return forgetResellerDevice(requireResellerId(a), a.id, id(deviceId));
  }

  @Post("devices/:id/wifi")
  addWifi(
    @CurrentUser() a: RequestActor,
    @Param("id") deviceId: string,
    @Body() body: unknown,
  ) {
    return createDeviceWifi(
      requireResellerId(a),
      id(deviceId),
      parse(deviceWifiSchema, body),
    );
  }

  @Patch("devices/:id/wifi/:ssidId")
  editWifi(
    @CurrentUser() a: RequestActor,
    @Param("id") deviceId: string,
    @Param("ssidId") ssidId: string,
    @Body() body: unknown,
  ) {
    return updateDeviceWifi(requireResellerId(a), id(deviceId), parse(ssidIdSchema, ssidId), parse(deviceWifiSchema, body));
  }

  @Delete("devices/:id/wifi/:ssidId")
  removeWifi(@CurrentUser() a: RequestActor, @Param("id") deviceId: string, @Param("ssidId") ssidId: string) {
    return deleteDeviceWifi(requireResellerId(a), id(deviceId), parse(ssidIdSchema, ssidId));
  }

  @Get("device-claims")
  claims(@CurrentUser() a: RequestActor) {
    return listDeviceClaims({ resellerId: requireResellerId(a) });
  }

  // ── Banner promotion requests (from the guest portal) ──
  @Get("promotions")
  promotions(@CurrentUser() a: RequestActor, @Query("state") state?: string) {
    return listPromotionRequests(
      requireResellerId(a),
      enumQuery(state, PromotionRequestState),
    );
  }

  @Post("promotions/:id/state")
  promotionState(
    @CurrentUser() a: RequestActor,
    @Param("id") promotionId: string,
    @Body() body: unknown,
  ) {
    const input = parse(promotionRequestStateInputSchema, body);
    return updatePromotionRequestState(requireResellerId(a), id(promotionId), {
      state: input.state,
      reason: input.reason,
      actorUserId: a.id,
    });
  }

  @Post("device-claims")
  claim(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return submitDeviceClaim(
      requireResellerId(a),
      a.id,
      parse(deviceClaimInputSchema, body),
    );
  }

  // ── Packages ──
  @Get("packages")
  async packages(
    @CurrentUser() a: RequestActor,
    @Query("siteId") siteId?: string,
    @Query("includePaused") includePaused?: string,
  ) {
    const resellerId = requireResellerId(a);
    // Paused rows are opt-in: the voucher and portal pickers share this route and
    // must never offer a tariff that is hidden from guests.
    return listPackages(
      resellerId,
      await optionalSiteId(resellerId, siteId),
      includePaused === "true",
    );
  }

  @Post("packages")
  createPackage(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createPackage(
      requireResellerId(a),
      a.id,
      parse(wifiPackageInputSchema, body),
    );
  }

  /** Which caps each site can enforce, so the form never offers an unsellable package. */
  @Get("package-options")
  packageOptions(@CurrentUser() a: RequestActor) {
    return packageSiteOptions(requireResellerId(a));
  }

  @Put("packages/:id")
  updatePackage(
    @CurrentUser() a: RequestActor,
    @Param("id") packageId: string,
    @Body() body: unknown,
  ) {
    return updatePackage(
      requireResellerId(a),
      a.id,
      id(packageId),
      parse(wifiPackageInputSchema, body),
    );
  }

  /**
   * Pause or resume a package without touching its revisions.
   *
   * Separate from `DELETE` on purpose: a pause is reversible and keeps the
   * tariff's price history, while archiving is the end of the road.
   */
  @Patch("packages/:id/status")
  packageStatus(
    @CurrentUser() a: RequestActor,
    @Param("id") packageId: string,
    @Body() body: unknown,
  ) {
    const { status } = parse(packageStatusInputSchema, body);
    return setPackageStatus(requireResellerId(a), a.id, id(packageId), status);
  }

  @Delete("packages/:id")
  archivePackage(
    @CurrentUser() a: RequestActor,
    @Param("id") packageId: string,
  ) {
    return archivePackage(requireResellerId(a), a.id, id(packageId));
  }

  @Get("packages/:id/revisions")
  revisions(@CurrentUser() a: RequestActor, @Param("id") packageId: string) {
    return packageRevisions(requireResellerId(a), id(packageId));
  }

  // ── Vouchers ──
  @Get("voucher-groups")
  async voucherGroups(
    @CurrentUser() a: RequestActor,
    @Query("siteId") siteId?: string,
  ) {
    const resellerId = requireResellerId(a);
    return listVoucherGroups(
      resellerId,
      await optionalSiteId(resellerId, siteId),
    );
  }

  @Post("voucher-groups")
  async createVoucherGroup(
    @CurrentUser() a: RequestActor,
    @Body() body: unknown,
  ) {
    const resellerId = requireResellerId(a);
    await enforceRateLimit("voucher-generate", resellerId, 20, 3600);
    return createVoucherGroup(
      resellerId,
      a.id,
      parse(voucherGroupInputSchema, body),
    );
  }

  @Put("voucher-groups/:id")
  renameGroup(
    @CurrentUser() a: RequestActor,
    @Param("id") groupId: string,
    @Body() body: unknown,
  ) {
    return renameVoucherGroup(
      requireResellerId(a),
      id(groupId),
      parse(renameSchema, body).name,
    );
  }

  @Get("voucher-groups/:id/vouchers")
  vouchers(@CurrentUser() a: RequestActor, @Param("id") groupId: string) {
    return listVouchers(requireResellerId(a), id(groupId));
  }

  @Post("voucher-groups/:id/vouchers/:voucherId/sale")
  voucherSale(@CurrentUser() a: RequestActor, @Param("id") groupId: string, @Param("voucherId") voucherId: string, @Body() body: unknown) {
    return recordVoucherSale(requireResellerId(a), a.id, id(groupId), id(voucherId), parse(voucherSaleSchema, body));
  }

  @Post("voucher-groups/:id/vouchers/:voucherId/void")
  voucherVoid(@CurrentUser() a: RequestActor, @Param("id") groupId: string, @Param("voucherId") voucherId: string) {
    return voidVoucher(requireResellerId(a), a.id, id(groupId), id(voucherId));
  }

  @Get("voucher-groups/:id/export.csv")
  async exportCsv(
    @CurrentUser() a: RequestActor,
    @Param("id") groupId: string,
    @Res() res: HttpReply,
  ) {
    const { filename, csv } = await exportVoucherGroupCsv(
      requireResellerId(a),
      a.id,
      id(groupId),
    );
    res
      .header("Content-Type", "text/csv; charset=utf-8")
      .header("Content-Disposition", `attachment; filename="${filename}"`)
      .header("Cache-Control", "no-store")
      .send(csv);
  }

  @Post("voucher-groups/:id/delete-unused")
  deleteUnused(@CurrentUser() a: RequestActor, @Param("id") groupId: string) {
    return deleteUnusedVouchers(requireResellerId(a), a.id, id(groupId));
  }

  @Post("voucher-groups/:id/archive")
  archiveGroup(@CurrentUser() a: RequestActor, @Param("id") groupId: string) {
    return archiveVoucherGroup(requireResellerId(a), a.id, id(groupId));
  }

  // ── Access grants / sessions ──
  @Get("binding/clients")
  bindingClients(@CurrentUser() a: RequestActor, @Query("siteId") siteId: string, @Query("page") page?: string, @Query("q") query?: string) {
    const input = parse(z.object({
      siteId: uuidSchema,
      page: z.coerce.number().int().min(1).max(2_147_483_647).default(1),
      q: z.string().trim().max(80).optional(),
    }), { siteId, page, q: query });
    return listBindingClients(requireResellerId(a), input.siteId, input.page, input.q);
  }

  @Post("binding")
  async bindClient(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const resellerId = requireResellerId(a);
    await enforceRateLimit("reseller-binding", resellerId, 60, 60);
    const grant = await bindWifiClient(resellerId, a.id, parse(bindingSchema, body));
    kickOutbox();
    return grant;
  }

  @Get("grants")
  async grants(
    @CurrentUser() a: RequestActor,
    @Query("state") state?: string,
    @Query("siteId") siteId?: string,
  ) {
    const resellerId = requireResellerId(a);
    return listGrants(resellerId, {
      state: enumQuery(state, GrantState),
      siteId: await optionalSiteId(resellerId, siteId),
    });
  }

  @Get("grants/:id")
  grant(@CurrentUser() a: RequestActor, @Param("id") grantId: string) {
    return getGrantForReseller(requireResellerId(a), id(grantId));
  }

  @Post("grants/:id/revoke")
  async revoke(
    @CurrentUser() a: RequestActor,
    @Param("id") grantId: string,
    @Body() body: unknown,
  ) {
    const result = await revokeGrant(
      requireResellerId(a),
      a.id,
      id(grantId),
      parse(reasonSchema, body).reason,
    );
    kickOutbox();
    return result;
  }

  @Post("grant-devices/:id/retry")
  async retryDevice(
    @CurrentUser() a: RequestActor,
    @Param("id") deviceId: string,
  ) {
    const result = await retryGrantDevice(
      requireResellerId(a),
      a.id,
      id(deviceId),
    );
    kickOutbox();
    return result;
  }

  @Post("grant-devices/:id/unblock")
  async unblockDevice(
    @CurrentUser() a: RequestActor,
    @Param("id") deviceId: string,
  ) {
    const result = await unblockGrantDevice(
      requireResellerId(a),
      a.id,
      id(deviceId),
    );
    return result;
  }

  // ── Sales ──
  @Get("sales-channels")
  async salesChannels(@CurrentUser() a: RequestActor, @Query("siteId") siteId?: string) {
    const resellerId = requireResellerId(a);
    return resellerSalesChannels(resellerId, await optionalSiteId(resellerId, siteId));
  }

  @Get("orders")
  async orders(
    @CurrentUser() a: RequestActor,
    @Query("siteId") siteId?: string,
    @Query("take") take?: string,
    @Query("status") status?: string,
  ) {
    const resellerId = requireResellerId(a);
    const options = parse(
      z.object({
        take: z.coerce.number().int().min(1).max(100).default(100),
        status: z.enum(["paid", "attention"]).optional(),
      }),
      { take, status },
    );
    return resellerOrders(
      resellerId,
      options.take,
      await optionalSiteId(resellerId, siteId),
      options.status,
    );
  }

  @Get("customers")
  async customers(
    @CurrentUser() a: RequestActor,
    @Query("siteId") siteId?: string,
  ) {
    const resellerId = requireResellerId(a);
    return resellerCustomers(
      resellerId,
      await optionalSiteId(resellerId, siteId),
    );
  }

  // ── Guest data usage (GB) ──
  /**
   * Per-device traffic for the dashboard card.
   *
   * `range` is today / yesterday / week / month, `customerId` narrows it to one
   * client, and the existing site scope still applies. The service only ever
   * counts bytes already recorded for this reseller; it does not contact the
   * Controller on a read, so opening the dashboard cannot disturb a guest.
   */
  @Get("usage")
  async usage(
    @CurrentUser() a: RequestActor,
    @Query("range") range?: string,
    @Query("customerId") customerId?: string,
    @Query("siteId") siteId?: string,
  ) {
    const resellerId = requireResellerId(a);
    return resellerUsage(resellerId, {
      range: enumQuery(range, USAGE_RANGES, "range") ?? "today",
      siteId: await optionalSiteId(resellerId, siteId),
      customerId: customerId ? id(customerId) : undefined,
    });
  }

  // ── Wallet & withdrawals ──
  @Get("wallet")
  async wallet(@CurrentUser() a: RequestActor) {
    const resellerId = requireResellerId(a);
    const [summary, history] = await Promise.all([
      walletSummary("RESELLER", resellerId),
      accountHistory("RESELLER", resellerId, 50),
    ]);
    return { ...summary, history };
  }

  @Get("payout-destinations")
  destinations(@CurrentUser() a: RequestActor) {
    return listDestinations(beneficiary(a));
  }

  @Post("payout-destinations")
  async addDestination(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    await enforceRateLimit("payout-dest", a.id, 5, 3600);
    return createDestination(
      beneficiary(a),
      parse(payoutDestinationInputSchema, body),
    );
  }

  @Post("payout-destinations/:id/verify")
  async verifyDestination(
    @CurrentUser() a: RequestActor,
    @Param("id") destId: string,
    @Body() body: unknown,
  ) {
    await enforceRateLimit("payout-dest-verify", a.id, 10, 900);
    return verifyDestination(
      beneficiary(a),
      id(destId),
      parse(codeSchema, body).code,
    );
  }

  @Delete("payout-destinations/:id")
  archiveDestination(
    @CurrentUser() a: RequestActor,
    @Param("id") destId: string,
  ) {
    return archiveDestination(beneficiary(a), id(destId));
  }

  @Post("withdrawals/quote")
  quote(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    const input = parse(withdrawalQuoteSchema, body);
    return quoteWithdrawal(
      beneficiary(a),
      input.destinationId,
      input.amountTzs,
    );
  }

  @Post("withdrawals")
  async withdraw(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    await enforceRateLimit("withdraw", a.id, 10, 3600);
    return requestWithdrawal(
      beneficiary(a),
      parse(withdrawalRequestSchema, body),
    );
  }

  @Get("withdrawals")
  withdrawals(@CurrentUser() a: RequestActor) {
    return listWithdrawals({
      ownerType: "RESELLER",
      ownerId: requireResellerId(a),
    });
  }

  // ── Support ──
  @Get("support")
  tickets(@CurrentUser() a: RequestActor) {
    return listOwnTickets(a.id);
  }

  @Post("support")
  createTicket(@CurrentUser() a: RequestActor, @Body() body: unknown) {
    return createTicket(a.id, parse(supportTicketInputSchema, body));
  }

  @Post("support/:id/messages")
  reply(
    @CurrentUser() a: RequestActor,
    @Param("id") ticketId: string,
    @Body() body: unknown,
  ) {
    return replyToTicket(
      a,
      id(ticketId),
      parse(supportMessageInputSchema, body).body,
    );
  }
}
