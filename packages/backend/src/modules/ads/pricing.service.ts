import {
  AdPricingError,
  quoteAdPrice,
  type AdDiscountInput,
  type AdDiscountUpdateInput,
  type AdPricingDiscount,
  type AdPricingProduct,
  type AdProductInput,
  type AdProductUpdateInput,
  type AdQuoteRequest,
} from "@advo/contracts";
import {
  prisma,
  type AdDiscount,
  type AdProduct,
  type AdProductRate,
} from "@advo/db";
import { badRequest, conflict, notFound } from "../../common/errors.js";
import { audit } from "../../common/events.js";
import { resolvePartnerReseller } from "./ad-partner-commissions.service.js";

type ProductRow = AdProduct & { rates: AdProductRate[] };

function productView(row: ProductRow) {
  return {
    id: row.id,
    key: row.key,
    name: row.name,
    channel: row.channel,
    premiumSurchargeBps: row.premiumSurchargeBps,
    partnerDiscountBps: row.partnerDiscountBps,
    commissionEligible: row.commissionEligible,
    maxInventory: row.maxInventory,
    active: row.active,
    sortOrder: row.sortOrder,
    rates: row.rates.map((rate) => ({
      durationDays: rate.durationDays,
      priceTzs: rate.priceTzs,
      active: rate.active,
    })),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function discountView(row: AdDiscount) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    kind: row.kind,
    valueBps: row.valueBps,
    amountTzs: row.amountTzs,
    eligibility: row.eligibility,
    channels: row.channels,
    startsAt: row.startsAt?.toISOString() ?? null,
    endsAt: row.endsAt?.toISOString() ?? null,
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    maxDiscountTzs: row.maxDiscountTzs,
    stackable: row.stackable,
    isCredit: row.isCredit,
    active: row.active,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function engineProduct(row: ProductRow): AdPricingProduct {
  return {
    key: row.key,
    name: row.name,
    channel: row.channel,
    premiumSurchargeBps: row.premiumSurchargeBps,
    partnerDiscountBps: row.partnerDiscountBps,
    rates: row.rates.map((rate) => ({
      durationDays: rate.durationDays,
      priceTzs: rate.priceTzs,
      active: rate.active,
    })),
  };
}

function engineDiscount(row: AdDiscount): AdPricingDiscount {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    kind: row.kind,
    valueBps: row.valueBps,
    amountTzs: row.amountTzs,
    eligibility: row.eligibility,
    channels: row.channels,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    maxUses: row.maxUses,
    usedCount: row.usedCount,
    maxDiscountTzs: row.maxDiscountTzs,
    stackable: row.stackable,
    isCredit: row.isCredit,
    active: row.active,
  };
}

export async function listAdProducts() {
  const rows = await prisma.adProduct.findMany({
    include: { rates: { orderBy: { durationDays: "asc" } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map(productView);
}

export async function createAdProduct(
  adminUserId: string,
  input: AdProductInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.adProduct.findUnique({
      where: { key: input.key },
    });
    if (existing) {
      conflict(`An advertising product with key "${input.key}" already exists`);
    }
    const product = await tx.adProduct.create({
      data: {
        key: input.key,
        name: input.name,
        channel: input.channel,
        premiumSurchargeBps: input.premiumSurchargeBps,
        partnerDiscountBps: input.partnerDiscountBps,
        commissionEligible: input.commissionEligible,
        maxInventory: input.maxInventory,
        active: input.active,
        sortOrder: input.sortOrder,
        rates: {
          create: input.rates.map((rate) => ({
            durationDays: rate.durationDays,
            priceTzs: rate.priceTzs,
            active: rate.active,
          })),
        },
      },
      include: { rates: { orderBy: { durationDays: "asc" } } },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_product.created",
      targetType: "AdProduct",
      targetId: product.id,
      metadata: {
        key: product.key,
        rates: product.rates.map((rate) => ({
          durationDays: rate.durationDays,
          priceTzs: rate.priceTzs.toString(),
        })),
      },
    });
    return productView(product);
  });
}

export async function updateAdProduct(
  adminUserId: string,
  productId: string,
  input: AdProductUpdateInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.adProduct.findUnique({
      where: { id: productId },
      include: { rates: true },
    });
    if (!existing) notFound("Advertising product not found");

    await tx.adProduct.update({
      where: { id: productId },
      data: {
        name: input.name,
        channel: input.channel,
        premiumSurchargeBps: input.premiumSurchargeBps,
        partnerDiscountBps: input.partnerDiscountBps,
        commissionEligible: input.commissionEligible,
        maxInventory: input.maxInventory,
        active: input.active,
        sortOrder: input.sortOrder,
      },
    });

    const keep = new Set(input.rates.map((rate) => rate.durationDays));
    const removed = existing.rates.filter(
      (rate) => !keep.has(rate.durationDays),
    );
    if (removed.length > 0) {
      await tx.adProductRate.deleteMany({
        where: { id: { in: removed.map((rate) => rate.id) } },
      });
    }
    for (const rate of input.rates) {
      await tx.adProductRate.upsert({
        where: {
          productId_durationDays: {
            productId,
            durationDays: rate.durationDays,
          },
        },
        create: {
          productId,
          durationDays: rate.durationDays,
          priceTzs: rate.priceTzs,
          active: rate.active,
        },
        update: { priceTzs: rate.priceTzs, active: rate.active },
      });
    }

    const updated = await tx.adProduct.findUniqueOrThrow({
      where: { id: productId },
      include: { rates: { orderBy: { durationDays: "asc" } } },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_product.updated",
      targetType: "AdProduct",
      targetId: productId,
      metadata: {
        key: updated.key,
        before: existing.rates.map((rate) => ({
          durationDays: rate.durationDays,
          priceTzs: rate.priceTzs.toString(),
          active: rate.active,
        })),
        after: updated.rates.map((rate) => ({
          durationDays: rate.durationDays,
          priceTzs: rate.priceTzs.toString(),
          active: rate.active,
        })),
      },
    });
    return productView(updated);
  });
}

export async function deleteAdProduct(
  adminUserId: string,
  productId: string,
  reason: string,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.adProduct.findUnique({
      where: { id: productId },
    });
    if (!existing) notFound("Advertising product not found");

    await tx.adProduct.delete({ where: { id: productId } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_product.deleted",
      targetType: "AdProduct",
      targetId: productId,
      reason,
      metadata: { key: existing.key, name: existing.name },
    });
    return { ok: true };
  });
}

export async function listAdDiscounts() {
  const rows = await prisma.adDiscount.findMany({
    orderBy: [{ active: "desc" }, { createdAt: "desc" }],
  });
  return rows.map(discountView);
}

function discountData(input: AdDiscountInput | AdDiscountUpdateInput) {
  return {
    code: input.code,
    name: input.name,
    kind: input.kind,
    valueBps: input.valueBps,
    amountTzs: input.amountTzs,
    eligibility: input.eligibility,
    channels: input.channels,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    maxUses: input.maxUses,
    maxDiscountTzs: input.maxDiscountTzs,
    stackable: input.stackable,
    isCredit: input.isCredit,
    active: input.active,
  };
}

export async function createAdDiscount(
  adminUserId: string,
  input: AdDiscountInput,
) {
  return prisma.$transaction(async (tx) => {
    if (input.code) {
      const clash = await tx.adDiscount.findUnique({
        where: { code: input.code },
      });
      if (clash) conflict(`Code "${input.code}" is already in use`);
    }
    const row = await tx.adDiscount.create({
      data: { ...discountData(input), createdByUserId: adminUserId },
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_discount.created",
      targetType: "AdDiscount",
      targetId: row.id,
      metadata: {
        name: row.name,
        code: row.code,
        kind: row.kind,
        valueBps: row.valueBps,
        amountTzs: row.amountTzs?.toString() ?? null,
      },
    });
    return discountView(row);
  });
}

export async function updateAdDiscount(
  adminUserId: string,
  discountId: string,
  input: AdDiscountUpdateInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.adDiscount.findUnique({
      where: { id: discountId },
    });
    if (!existing) notFound("Advertising discount not found");

    if (input.code && input.code !== existing.code) {
      const clash = await tx.adDiscount.findUnique({
        where: { code: input.code },
      });
      if (clash) conflict(`Code "${input.code}" is already in use`);
    }
    const row = await tx.adDiscount.update({
      where: { id: discountId },
      data: discountData(input),
    });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_discount.updated",
      targetType: "AdDiscount",
      targetId: row.id,
      metadata: {
        before: discountView(existing),
        after: discountView(row),
      },
    });
    return discountView(row);
  });
}

export async function deleteAdDiscount(
  adminUserId: string,
  discountId: string,
  reason: string,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.adDiscount.findUnique({
      where: { id: discountId },
    });
    if (!existing) notFound("Advertising discount not found");
    if (existing.usedCount > 0) {
      conflict(
        `"${existing.name}" has been used ${existing.usedCount} time(s); deactivate it instead`,
      );
    }
    await tx.adDiscount.delete({ where: { id: discountId } });
    await audit(tx, {
      actorUserId: adminUserId,
      action: "ad_discount.deleted",
      targetType: "AdDiscount",
      targetId: discountId,
      reason,
      metadata: { name: existing.name, code: existing.code },
    });
    return { ok: true };
  });
}

/**
 * The one server-side price calculation.
 *
 * The admin screen calls this to preview a quote; campaign checkout will call
 * the same function when it exists, so a client can never set its own price.
 */
export async function quoteAdPricing(input: AdQuoteRequest) {
  const product = await prisma.adProduct.findUnique({
    where: { key: input.productKey },
    include: { rates: { orderBy: { durationDays: "asc" } } },
  });
  if (!product) notFound(`Advertising product "${input.productKey}" not found`);
  if (!product.active) {
    badRequest(`"${product.name}" is not currently on sale`);
  }

  // A known advertiser's campaign history decides first-time/returning; the
  // client's flag is only a fallback for a walk-in quote.
  let priorCampaigns = input.buyer.priorCampaigns;
  let partner = input.buyer.partner;
  if (input.advertiserId) {
    const advertiser = await prisma.advertiser.findUnique({
      where: { id: input.advertiserId },
      select: { id: true },
    });
    if (!advertiser) notFound("Advertiser not found");
    priorCampaigns = await prisma.adCampaign.count({
      where: { advertiserId: input.advertiserId },
    });
  }
  const partnerResellerId = await resolvePartnerReseller(
    input.partnerResellerId,
    input.partnerCode,
  );
  if (partnerResellerId) {
    const partnerRow = await prisma.reseller.findUnique({
      where: { id: partnerResellerId },
      select: { id: true },
    });
    if (!partnerRow) badRequest("The referring Advo Partner was not found");
    partner = true;
  }

  const discounts = await prisma.adDiscount.findMany({
    where: { active: true },
  });

  try {
    return quoteAdPrice({
      product: engineProduct(product),
      discounts: discounts.map(engineDiscount),
      durationDays: input.durationDays,
      premium: input.premium,
      partner,
      priorCampaigns,
      quantity: input.buyer.quantity,
      voucherCode: input.voucherCode,
      at: input.at,
    });
  } catch (error) {
    if (error instanceof AdPricingError) badRequest(error.message);
    throw error;
  }
}
