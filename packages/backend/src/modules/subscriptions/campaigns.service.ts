import type {
  AdCampaignCommercial,
  AdCampaignInput,
  AdCampaignReviewInput,
} from "@advo/contracts";
import { prisma, type Prisma } from "@advo/db";
import { audit } from "../../common/events.js";
import { badRequest, notFound } from "../../common/errors.js";
import { quoteAdPricing } from "../ads/pricing.service.js";
import { resolvePartnerReseller } from "../ads/ad-partner-commissions.service.js";
import { recognizeCampaignRevenue } from "../ads/campaign-payments.service.js";
import { assertCampaignPlacements, campaignView } from "./entitlements.service.js";
import { bumpCampaignGeneration } from "./portal-cache.js";

const campaignIncludes = {
  advertiser: { select: { id: true, name: true } },
  payments: { orderBy: { createdAt: "desc" } },
} as const;

/**
 * A campaign that went through self-service review cannot go live unapproved.
 * Staff-authored campaigns never set `submittedAt` and are unaffected.
 */
function assertReviewApproved(campaign: {
  reviewState: string;
  submittedAt: Date | null;
}) {
  if (campaign.submittedAt && campaign.reviewState !== "APPROVED") {
    badRequest("Approve the campaign review before activating it");
  }
}

/** A campaign with a cash price cannot go live until the money is recorded. */
async function assertPaidBeforeActivation(
  tx: Prisma.TransactionClient,
  campaign: { id: string; cashDueTzs: bigint | null },
) {
  if (campaign.cashDueTzs === null || campaign.cashDueTzs <= 0n) return;
  const paid = await tx.adCampaignPayment.count({
    where: { campaignId: campaign.id, state: "CONFIRMED" },
  });
  if (paid === 0) {
    badRequest("Record the campaign payment before activating it");
  }
}

/**
 * Turns the chosen product into the price that will be stored on the campaign.
 *
 * The quote runs on the server; the snapshot is what the advertiser agreed to,
 * so a later catalogue change reprices new campaigns only.
 */
export async function quoteCommercialSnapshot(commercial: AdCampaignCommercial) {
  const advertiser = await prisma.advertiser.findUnique({
    where: { id: commercial.advertiserId },
    select: { id: true, active: true, name: true },
  });
  if (!advertiser) notFound("Advertiser not found");
  if (!advertiser.active) {
    badRequest(
      `"${advertiser.name}" is inactive; reactivate it before creating a campaign`,
    );
  }

  // The referral can arrive as an id or the partner's code; store the id.
  const partnerResellerId = await resolvePartnerReseller(
    commercial.partnerResellerId,
    commercial.partnerCode,
  );
  const quote = await quoteAdPricing({
    productKey: commercial.productKey,
    durationDays: commercial.durationDays,
    premium: commercial.premium,
    buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
    advertiserId: commercial.advertiserId,
    partnerResellerId,
    voucherCode: commercial.voucherCode,
  });

  return {
    advertiserId: commercial.advertiserId,
    productKey: quote.productKey,
    durationDays: quote.durationDays,
    premiumPlacement: quote.premium,
    partnerResellerId,
    basePriceTzs: quote.basePriceTzs,
    premiumSurchargeTzs: quote.premiumSurchargeTzs,
    subtotalTzs: quote.subtotalTzs,
    discountTotalTzs: quote.discountTotalTzs,
    cashDueTzs: quote.cashDueTzs,
    creditAppliedTzs: quote.creditAppliedTzs,
    discountSnapshot: quote.discounts.map((discount) => ({
      ...discount,
      amountTzs: discount.amountTzs.toString(),
    })) as unknown as Prisma.InputJsonValue,
    agreedAt: new Date(),
  };
}

/**
 * Ad campaign authoring (Admin only).
 *
 * A campaign is a platform-owned creative plus the placements it may appear in
 * and the audience it may reach. Publishing a campaign does not touch any
 * reseller's configuration: the portal asks for *eligible* campaigns at request
 * time, so a campaign that targets another reseller can never leak.
 */

async function findCampaign(campaignId: string) {
  const row = await prisma.adCampaign.findUnique({ where: { id: campaignId } });
  if (!row) notFound("Campaign not found");
  return row;
}

export async function listCampaigns() {
  const rows = await prisma.adCampaign.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: campaignIncludes,
  });
  return rows.map(campaignView);
}

export async function createCampaign(adminUserId: string, input: AdCampaignInput) {
  assertCampaignPlacements(input.placements);
  const commercial = input.commercial
    ? await quoteCommercialSnapshot(input.commercial)
    : null;
  if (input.status === "ACTIVE" && commercial && commercial.cashDueTzs > 0n) {
    badRequest(
      "Save the campaign as a draft, record the payment, then activate it",
    );
  }
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.adCampaign.create({
      data: {
        name: input.name,
        status: input.status,
        placements: input.placements,
        creative: input.creative,
        targeting: input.targeting,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        exploreCategory: input.exploreCategory,
        createdByUserId: adminUserId,
        ...(commercial ?? {}),
      },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_campaign.created",
      targetType: "AdCampaign",
      targetId: created.id,
      metadata: {
        name: created.name,
        placements: created.placements,
        status: created.status,
        cashDueTzs: commercial?.cashDueTzs.toString() ?? null,
      },
    });
    return created;
  });
  // A campaign write changes what every portal may be served next.
  bumpCampaignGeneration();
  return campaignView(row);
}

export async function updateCampaign(adminUserId: string, campaignId: string, input: AdCampaignInput) {
  assertCampaignPlacements(input.placements);
  const existing = await findCampaign(campaignId);
  // A null commercial means "keep the terms that were agreed"; changing the
  // creative or the dates must never silently reprice a sold campaign.
  const commercial = input.commercial
    ? await quoteCommercialSnapshot(input.commercial)
    : null;
  const row = await prisma.$transaction(async (tx) => {
    if (input.status === "ACTIVE") {
      assertReviewApproved(existing);
      await assertPaidBeforeActivation(tx, {
        id: campaignId,
        cashDueTzs: commercial?.cashDueTzs ?? existing.cashDueTzs,
      });
    }
    const updated = await tx.adCampaign.update({
      where: { id: campaignId },
      data: {
        name: input.name,
        status: input.status,
        placements: input.placements,
        creative: input.creative,
        targeting: input.targeting,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        exploreCategory: input.exploreCategory,
        ...(commercial ?? {}),
      },
      include: campaignIncludes,
    });
    if (input.status === "ACTIVE" && existing.status !== "ACTIVE") {
      await recognizeCampaignRevenue(tx, campaignId);
    }
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_campaign.updated",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: {
        from: existing.status,
        to: updated.status,
        placements: updated.placements,
        cashDueTzs: commercial?.cashDueTzs.toString() ?? existing.cashDueTzs?.toString() ?? null,
      },
    });
    // Recognition updates the payment rows after the campaign write, so the
    // response reads them again rather than returning the pre-recognition view.
    return tx.adCampaign.findUniqueOrThrow({
      where: { id: campaignId },
      include: campaignIncludes,
    });
  });
  // A campaign write changes what every portal may be served next.
  bumpCampaignGeneration();
  return campaignView(row);
}

/**
 * Deleting is allowed only for a campaign that was never served; anything that
 * ran is paused instead so delivery history keeps its referent.
 */
export async function deleteCampaign(adminUserId: string, campaignId: string, reason: string) {
  await findCampaign(campaignId);
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.adCampaign.update({
      where: { id: campaignId },
      data: { status: "ENDED" },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_campaign.ended",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: { reason },
    });
    return updated;
  });
  // A campaign write changes what every portal may be served next.
  bumpCampaignGeneration();
  return campaignView(row);
}

export async function setCampaignStatus(adminUserId: string, campaignId: string, status: AdCampaignInput["status"], reason: string) {
  const existing = await findCampaign(campaignId);
  if (status === "ACTIVE") {
    // A draft that is switched on must still name at least one placement.
    assertCampaignPlacements(existing.placements);
  }
  // A self-service booking is sold as a duration, not fixed dates: its paid
  // period starts when Advo activates it, so review time costs no sold days.
  const activatedPeriod =
    status === "ACTIVE" &&
    existing.startsAt === null &&
    existing.endsAt === null &&
    existing.durationDays
      ? (() => {
          const startsAt = new Date();
          return {
            startsAt,
            endsAt: new Date(
              startsAt.getTime() + existing.durationDays! * 86_400_000,
            ),
          };
        })()
      : null;

  const row = await prisma.$transaction(async (tx) => {
    if (status === "ACTIVE") {
      assertReviewApproved(existing);
      await assertPaidBeforeActivation(tx, existing);
    }
    await tx.adCampaign.update({
      where: { id: campaignId },
      data: { status, ...(activatedPeriod ?? {}) },
    });
    if (status === "ACTIVE" && existing.status !== "ACTIVE") {
      await recognizeCampaignRevenue(tx, campaignId);
    }
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_campaign.status",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: { status, reason },
    });
    return tx.adCampaign.findUniqueOrThrow({
      where: { id: campaignId },
      include: campaignIncludes,
    });
  });
  // A campaign write changes what every portal may be served next.
  bumpCampaignGeneration();
  return campaignView(row);
}

/**
 * Self-service campaigns waiting for Advo review, oldest submission first.
 *
 * Staff-authored campaigns never appear here: they were never submitted.
 */
export async function listCampaignsForReview() {
  const rows = await prisma.adCampaign.findMany({
    where: { reviewState: "PENDING_REVIEW" },
    orderBy: [{ submittedAt: "asc" }, { createdAt: "asc" }],
    take: 200,
    include: campaignIncludes,
  });
  return rows.map(campaignView);
}

/**
 * Approves or rejects a submitted campaign.
 *
 * Approval does not activate it: a priced campaign still needs its payment and
 * an explicit activation, so review can never take money or go live by itself.
 */
export async function reviewCampaign(
  adminUserId: string,
  campaignId: string,
  input: AdCampaignReviewInput,
) {
  const existing = await findCampaign(campaignId);
  if (existing.reviewState !== "PENDING_REVIEW") {
    badRequest("This campaign is not waiting for review");
  }
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.adCampaign.update({
      where: { id: campaignId },
      data: {
        reviewState: input.decision === "approve" ? "APPROVED" : "REJECTED",
        reviewedAt: new Date(),
        reviewedByUserId: adminUserId,
        reviewNote: input.note,
      },
      include: campaignIncludes,
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action:
        input.decision === "approve"
          ? "ad_campaign.review_approved"
          : "ad_campaign.review_rejected",
      targetType: "AdCampaign",
      targetId: campaignId,
      metadata: { note: input.note },
    });
    return updated;
  });
  return campaignView(row);
}
