import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  adAnalyticsQuerySchema,
  adMobilePaymentInputSchema,
  UserRole,
  uuidSchema,
} from "@advo/contracts";
import {
  CurrentUser,
  Roles,
  RolesGuard,
  SessionAuthGuard,
  type RequestActor,
} from "../../common/guards/session.guard.js";
import { parse } from "../../common/http.js";
import {
  advertiserCampaignAnalytics,
  advertiserDashboard,
  advertiserPaymentAttempts,
  advertiserRenewalQuote,
  checkAdvertiserPaymentAttempt,
  renewAdvertiserCampaign,
  startAdvertiserMobilePayment,
  submitAdvertiserCampaign,
} from "./advertiser.service.js";

const id = (value: string) => parse(uuidSchema, value);

/**
 * The advertising business's own dashboard.
 *
 * Every route resolves the `Advertiser` row from the session user, so an id
 * from another business is answered as "not found" rather than leaking it.
 */
@Controller("advertiser")
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(UserRole.ADVERTISER)
export class AdvertiserController {
  @Get("dashboard")
  dashboard(
    @CurrentUser() actor: RequestActor,
    @Query() query: Record<string, string | undefined>,
  ) {
    return advertiserDashboard(
      actor.id,
      parse(adAnalyticsQuerySchema, query).days,
    );
  }

  @Get("campaigns/:id/analytics")
  analytics(
    @CurrentUser() actor: RequestActor,
    @Param("id") campaignId: string,
    @Query() query: Record<string, string | undefined>,
  ) {
    return advertiserCampaignAnalytics(
      actor.id,
      id(campaignId),
      parse(adAnalyticsQuerySchema, query).days,
    );
  }

  /** What a renewal would cost today, without creating anything. */
  @Get("campaigns/:id/renewal")
  renewalQuote(
    @CurrentUser() actor: RequestActor,
    @Param("id") campaignId: string,
  ) {
    return advertiserRenewalQuote(actor.id, id(campaignId));
  }

  @Post("campaigns/:id/renew")
  renew(@CurrentUser() actor: RequestActor, @Param("id") campaignId: string) {
    return renewAdvertiserCampaign(actor.id, id(campaignId));
  }

  @Post("campaigns/:id/submit")
  submit(
    @CurrentUser() actor: RequestActor,
    @Param("id") campaignId: string,
  ) {
    return submitAdvertiserCampaign(actor.id, id(campaignId));
  }

  @Get("campaigns/:id/payment-attempts")
  paymentAttempts(
    @CurrentUser() actor: RequestActor,
    @Param("id") campaignId: string,
  ) {
    return advertiserPaymentAttempts(actor.id, id(campaignId));
  }

  @Post("campaigns/:id/payments/mobile")
  startMobilePayment(
    @CurrentUser() actor: RequestActor,
    @Param("id") campaignId: string,
    @Body() body: unknown,
  ) {
    return startAdvertiserMobilePayment(
      actor.id,
      id(campaignId),
      parse(adMobilePaymentInputSchema, body),
    );
  }

  @Post("payment-attempts/:id/check")
  checkPaymentAttempt(
    @CurrentUser() actor: RequestActor,
    @Param("id") attemptId: string,
  ) {
    return checkAdvertiserPaymentAttempt(actor.id, id(attemptId));
  }
}
