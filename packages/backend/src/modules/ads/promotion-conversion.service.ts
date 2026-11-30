import {
  PROMOTION_PACKAGE_DAYS,
  PROMOTION_PACKAGES,
  type AdExploreCategory,
  type PromotionConversion,
  type PromotionConversionInput,
} from "@advo/contracts";
import { prisma } from "@advo/db";
import { badRequest, conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { createCampaign } from "../subscriptions/campaigns.service.js";
import { createAdvertiser } from "./advertisers.service.js";

const DEFAULT_CONVERSION: PromotionConversionInput = {
  channel: "CAPTIVE_PORTAL",
  productKey: null,
  acknowledgePriceChange: false,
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
  input: PromotionConversionInput = DEFAULT_CONVERSION,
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
  const durationDays = PROMOTION_PACKAGE_DAYS[request.packageCode];
  if (!pkg || !durationDays) {
    badRequest(`Unknown promotion package "${request.packageCode}"`);
  }

  const product = input.productKey
    ? await prisma.adProduct.findUnique({
        where: { key: input.productKey },
        include: { rates: { where: { durationDays, active: true } } },
      })
    : await prisma.adProduct.findFirst({
        where: {
          channel: input.channel,
          active: true,
          rates: { some: { durationDays, active: true } },
        },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { rates: { where: { durationDays, active: true } } },
      });
  if (!product || !product.active) {
    badRequest(
      `No active ${input.channel} advertising product is available for this lead`,
    );
  }
  if (product.channel !== input.channel) {
    badRequest(
      `"${product.name}" belongs to ${product.channel}, not ${input.channel}`,
    );
  }
  const rate = product.rates[0];
  if (!rate) {
    badRequest(
      `"${product.name}" does not sell a ${durationDays}-day placement; add that duration in Ads pricing`,
    );
  }
  if (rate.priceTzs !== request.priceTzs && !input.acknowledgePriceChange) {
    badRequest(
      `The lead was quoted ${request.priceTzs} TZS but "${product.name}" sells ${durationDays} days for ${rate.priceTzs} TZS. Confirm the new price with the guest, then acknowledge the price change.`,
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
  const explore = input.channel !== "CAPTIVE_PORTAL";
  const campaign = await createCampaign(adminUserId, {
    name: `${request.business} — ${request.durationLabel}`,
    status: "DRAFT",
    placements: explore ? ["ads.explore"] : ["ads.banner"],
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
    exploreCategory: explore ? (input.channel as AdExploreCategory) : null,
    commercial: {
      advertiserId: advertiser.id,
      productKey: product.key,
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
        channel: input.channel,
        productKey: product.key,
        quotedTzs: request.priceTzs.toString(),
        catalogueTzs: rate.priceTzs.toString(),
        priceAcknowledged: input.acknowledgePriceChange,
      },
    });
  });

  return {
    requestId: request.id,
    advertiser: { id: advertiser.id, name: advertiser.name },
    campaign: { ...campaign, promotionRequestId: request.id },
  };
}
