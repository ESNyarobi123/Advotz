import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@advo/db";
import { resetTestDatabase } from "../../test/db.js";
import { AuthService } from "../auth/auth.service.js";
import {
  createAdDiscount,
  createAdProduct,
  deleteAdDiscount,
  deleteAdProduct,
  listAdProducts,
  quoteAdPricing,
  updateAdProduct,
} from "./pricing.service.js";

const auth = new AuthService();
let adminId: string;

beforeAll(async () => {
  await resetTestDatabase();
  const admin = await auth.bootstrapAdmin({
    email: "admin@advo.test",
    password: "AdminSecurePass1",
    name: "Admin",
  });
  adminId = admin.userId;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("advertising pricing", () => {
  it("creates a product with its rate card", async () => {
    const product = await createAdProduct(adminId, {
      key: "test-banner",
      name: "Test banner",
      channel: "CAPTIVE_PORTAL",
      premiumSurchargeBps: 5_000,
      partnerDiscountBps: 2_500,
      commissionEligible: true,
      maxInventory: null,
      active: true,
      sortOrder: 0,
      rates: [
        { durationDays: 7, priceTzs: 10_000n, active: true },
        { durationDays: 30, priceTzs: 30_000n, active: true },
      ],
    });

    expect(product.key).toBe("test-banner");
    expect(product.rates).toHaveLength(2);

    await expect(
      createAdProduct(adminId, {
        key: "test-banner",
        name: "Duplicate",
        channel: "CAPTIVE_PORTAL",
        premiumSurchargeBps: 0,
        partnerDiscountBps: 0,
        commissionEligible: true,
        maxInventory: null,
        active: true,
        sortOrder: 0,
        rates: [{ durationDays: 7, priceTzs: 1_000n, active: true }],
      }),
    ).rejects.toThrow(/already exists/);

    expect(
      (await listAdProducts()).some((row) => row.key === "test-banner"),
    ).toBe(true);
  });

  it("quotes the partner price on the server", async () => {
    const quote = await quoteAdPricing({
      productKey: "test-banner",
      durationDays: 30,
      premium: false,
      buyer: { partner: true, priorCampaigns: 0, quantity: 1 },
      voucherCode: null,
    });
    expect(quote.subtotalTzs).toBe(30_000n);
    expect(quote.cashDueTzs).toBe(22_500n);
    expect(quote.partnerDiscountApplied).toBe(true);
  });

  it("prices a voucher only when its code is supplied", async () => {
    await createAdDiscount(adminId, {
      name: "Launch voucher",
      code: "TEST20",
      kind: "PERCENTAGE",
      valueBps: 2_000,
      amountTzs: null,
      eligibility: "VOUCHER",
      channels: [],
      startsAt: null,
      endsAt: null,
      maxUses: null,
      maxDiscountTzs: null,
      stackable: false,
      isCredit: false,
      active: true,
    });

    const withoutCode = await quoteAdPricing({
      productKey: "test-banner",
      durationDays: 30,
      premium: false,
      buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
      voucherCode: null,
    });
    expect(withoutCode.cashDueTzs).toBe(30_000n);

    const withCode = await quoteAdPricing({
      productKey: "test-banner",
      durationDays: 30,
      premium: false,
      buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
      voucherCode: "test20",
    });
    expect(withCode.discountTotalTzs).toBe(6_000n);
    expect(withCode.cashDueTzs).toBe(24_000n);

    // Non-stacking: the partner's 25% beats the 20% voucher.
    const both = await quoteAdPricing({
      productKey: "test-banner",
      durationDays: 30,
      premium: false,
      buyer: { partner: true, priorCampaigns: 0, quantity: 1 },
      voucherCode: "TEST20",
    });
    expect(both.cashDueTzs).toBe(22_500n);
    expect(both.discounts).toHaveLength(1);
  });

  it("updates the rate card without breaking the product's key", async () => {
    const [product] = await listAdProducts();
    await updateAdProduct(adminId, product!.id, {
      name: "Test banner v2",
      channel: "CAPTIVE_PORTAL",
      premiumSurchargeBps: 5_000,
      partnerDiscountBps: 2_500,
      commissionEligible: true,
      maxInventory: null,
      active: true,
      sortOrder: 0,
      rates: [
        { durationDays: 14, priceTzs: 20_000n, active: true },
        { durationDays: 30, priceTzs: 40_000n, active: true },
      ],
    });

    const updated = (await listAdProducts())[0]!;
    expect(updated.name).toBe("Test banner v2");
    expect(updated.rates.map((rate) => rate.durationDays)).toEqual([14, 30]);

    const quote = await quoteAdPricing({
      productKey: "test-banner",
      durationDays: 30,
      premium: false,
      buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
      voucherCode: null,
    });
    expect(quote.subtotalTzs).toBe(40_000n);
    expect(quote.cashDueTzs).toBe(40_000n);

    await expect(
      quoteAdPricing({
        productKey: "test-banner",
        durationDays: 7,
        premium: false,
        buyer: { partner: false, priorCampaigns: 0, quantity: 1 },
        voucherCode: null,
      }),
    ).rejects.toThrow(/not sold for 7 days/);
  });

  it("deletes an unused discount and an unreferenced product", async () => {
    const [discount] = await prisma.adDiscount.findMany();
    await expect(
      deleteAdDiscount(adminId, discount!.id, "test cleanup"),
    ).resolves.toEqual({ ok: true });

    const [product] = await prisma.adProduct.findMany();
    await expect(
      deleteAdProduct(adminId, product!.id, "test cleanup"),
    ).resolves.toEqual({ ok: true });
    expect(await listAdProducts()).toHaveLength(0);
  });
});
