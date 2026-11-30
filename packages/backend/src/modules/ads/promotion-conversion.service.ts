import { PROMOTION_PACKAGES, type PromotionConversion } from "@advo/contracts";
import { prisma } from "@advo/db";
import { badRequest, conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { createCampaign } from "../subscriptions/campaigns.service.js";
import { createAdvertiser } from "./advertisers.service.js";

/** The durations the guest lead form sells, in days. */
const PACKAGE_DAYS: Record<string, number> = {
  "1W": 7,
  "2W": 14,
  "3W": 21,
  "4W": 30,
  "1Q": 90,
  "2Q": 180,
  "3Q": 270,
  "4Q": 365,
};

/**
 * Turns an accepted guest promotion lead into a draft campaign.
 *
 * The lead keeps its own record; the campaign points back at it, so the same
 * business is never duplicated as a new listing. The price the guest was quoted
 * must still match the catalogue — a silent reprice is refused.
 */
export async function convertPromotionRequest(
  adminUserId: string,
  requestId: string,
): Promise<PromotionConversion> {
  const request = await prisma.promotionRequest.findUnique({
    where: { id: requestId },
    include: { campaign: { select: { id: true } } },
  });
  if (!request) notFound("Promotion request not found");
  if (request.state === "REJECTED" || request.state === "VOID") {
    badRequest("A rejected or void request cannot be converted");
  }
  if (request.state === "COMPLETED" || request.campaign) {
    conflict("This request has already been converted to a campaign");
  }

  const pkg = PROMOTION_PACKAGES.find(
    (entry) => entry.code === request.packageCode,
  );
  const durationDays = PACKAGE_DAYS[request.packageCode];
  if (!pkg || !durationDays) {
    badRequest(`Unknown promotion package "${request.packageCode}"`);
  }

  const product = await prisma.adProduct.findUnique({
    where: { key: "captive-banner" },
    include: { rates: { where: { durationDays, active: true } } },
  });
  if (!product) {
    badRequest(
      "The Captive Portal banner product is missing from the price catalogue",
    );
  }
  const rate = product.rates[0];
  if (!rate) {
    badRequest(
      `The catalogue does not sell a ${durationDays}-day banner; add that duration in Ads pricing`,
    );
  }
  if (rate.priceTzs !== request.priceTzs) {
    badRequest(
      `The lead was quoted ${request.priceTzs} TZS but the catalogue sells ${durationDays} days for ${rate.priceTzs} TZS — update the lead or the catalogue before converting`,
    );
  }

  const advertiser =
    (await prisma.advertiser.findFirst({
      where: {
        OR: [
          { phone: request.mobile },
          ...(request.email ? [{ email: request.email }] : []),
          { name: { equals: request.business, mode: "insensitive" } },
        ],
      },
      orderBy: { createdAt: "asc" },
    })) ??
    (await createAdvertiser(adminUserId, {
      name: request.business,
      contactName: request.fullName,
      phone: request.mobile,
      email: request.email,
      notes: `Guest promotion request ${request.id}`,
      active: true,
    }));

  const now = new Date();
  const endsAt = new Date(now.getTime() + durationDays * 86_400_000);
  const campaign = await createCampaign(adminUserId, {
    name: `${request.business} — ${request.durationLabel}`,
    status: "DRAFT",
    placements: ["ads.banner"],
    creative: {
      business: request.business,
      title: request.offer.trim() || request.description.trim().slice(0, 120),
      description: request.description,
      cta: "Learn more",
      theme: "cafe",
      phone: request.mobile,
    },
    targeting: { resellerIds: [], siteIds: [request.siteId] },
    startsAt: now,
    endsAt,
    exploreCategory: null,
    commercial: {
      advertiserId: advertiser.id,
      productKey: "captive-banner",
      durationDays,
      premium: false,
      partnerResellerId: null,
      voucherCode: null,
    },
  } as never);

  await prisma.$transaction(async (tx) => {
    await tx.adCampaign.update({
      where: { id: campaign.id },
      data: { promotionRequestId: request.id },
    });
    await tx.promotionRequest.update({
      where: { id: request.id },
      data: {
        state: "COMPLETED",
        resolvedAt: new Date(),
        resolvedByUserId: adminUserId,
      },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "promotion_request.converted",
      targetType: "PromotionRequest",
      targetId: request.id,
      metadata: {
        campaignId: campaign.id,
        advertiserId: advertiser.id,
        packageCode: request.packageCode,
        amountTzs: request.priceTzs.toString(),
      },
    });
  });

  return {
    requestId: request.id,
    advertiser: { id: advertiser.id, name: advertiser.name },
    campaign: { ...campaign, promotionRequestId: request.id },
  };
}
