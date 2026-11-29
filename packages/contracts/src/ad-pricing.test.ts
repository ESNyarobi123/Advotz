import { describe, expect, it } from "vitest";
import {
  AdPricingError,
  quoteAdPrice,
  type AdPricingDiscount,
  type AdPricingProduct,
} from "./ad-pricing.js";

const product: AdPricingProduct = {
  key: "captive-banner",
  name: "Captive Portal banner",
  channel: "CAPTIVE_PORTAL",
  premiumSurchargeBps: 5_000,
  partnerDiscountBps: 2_500,
  rates: [
    { durationDays: 7, priceTzs: 10_000n },
    { durationDays: 14, priceTzs: 18_000n },
    { durationDays: 30, priceTzs: 30_000n },
  ],
};

function rule(overrides: Partial<AdPricingDiscount> = {}): AdPricingDiscount {
  return {
    id: "rule-1",
    code: null,
    name: "Promotion",
    kind: "PERCENTAGE",
    valueBps: 3_000,
    amountTzs: null,
    eligibility: "ALL",
    channels: [],
    startsAt: null,
    endsAt: null,
    maxUses: null,
    usedCount: 0,
    maxDiscountTzs: null,
    stackable: false,
    isCredit: false,
    active: true,
    ...overrides,
  };
}

function price(
  overrides: Partial<Parameters<typeof quoteAdPrice>[0]> = {},
  discounts: AdPricingDiscount[] = [],
) {
  return quoteAdPrice({
    product,
    discounts,
    durationDays: 30,
    ...overrides,
  });
}

describe("quoteAdPrice", () => {
  it("prices a plain 30-day banner at its catalogue rate", () => {
    const quote = price();
    expect(quote.basePriceTzs).toBe(30_000n);
    expect(quote.premiumSurchargeTzs).toBe(0n);
    expect(quote.discountTotalTzs).toBe(0n);
    expect(quote.cashDueTzs).toBe(30_000n);
  });

  it("applies the partner discount to its own product", () => {
    const quote = price({ partner: true });
    expect(quote.partnerDiscountApplied).toBe(true);
    expect(quote.discountTotalTzs).toBe(7_500n);
    expect(quote.cashDueTzs).toBe(22_500n);
  });

  it("adds the premium placement surcharge before the discount", () => {
    const quote = price({ partner: true, premium: true });
    expect(quote.premiumSurchargeTzs).toBe(15_000n);
    expect(quote.subtotalTzs).toBe(45_000n);
    expect(quote.discountTotalTzs).toBe(11_250n);
    expect(quote.cashDueTzs).toBe(33_750n);
  });

  it("keeps the higher of two non-stacking discounts", () => {
    const quote = price({ partner: true }, [
      rule({ valueBps: 3_000, name: "Launch 30%" }),
    ]);
    expect(quote.discounts).toHaveLength(1);
    expect(quote.discounts[0]?.name).toBe("Launch 30%");
    expect(quote.discountTotalTzs).toBe(9_000n);
    expect(quote.cashDueTzs).toBe(21_000n);
  });

  it("prefers the partner discount when it is the higher one", () => {
    const quote = price({ partner: true }, [
      rule({ valueBps: 1_000, name: "Small promo" }),
    ]);
    expect(quote.discounts[0]?.source).toBe("PARTNER");
    expect(quote.cashDueTzs).toBe(22_500n);
  });

  it("stacks only rules an admin marked stackable", () => {
    const quote = price({ partner: true }, [
      rule({ valueBps: 1_000, stackable: true, name: "Stackable 10%" }),
    ]);
    expect(quote.discountTotalTzs).toBe(10_500n);
    expect(quote.cashDueTzs).toBe(19_500n);
  });

  it("caps a percentage discount at its maximum", () => {
    const quote = price({}, [
      rule({ valueBps: 5_000, maxDiscountTzs: 5_000n }),
    ]);
    expect(quote.discountTotalTzs).toBe(5_000n);
    expect(quote.cashDueTzs).toBe(25_000n);
  });

  it("applies a fixed discount in whole TZS", () => {
    const quote = price({}, [
      rule({ kind: "FIXED", valueBps: null, amountTzs: 4_000n }),
    ]);
    expect(quote.discountTotalTzs).toBe(4_000n);
    expect(quote.cashDueTzs).toBe(26_000n);
  });

  it("requires the voucher code for a voucher rule", () => {
    const voucher = rule({
      code: "ADVO2026",
      eligibility: "VOUCHER",
      valueBps: 2_000,
      name: "Voucher",
    });
    expect(price({}, [voucher]).discountTotalTzs).toBe(0n);
    expect(price({ voucherCode: "advo2026" }, [voucher]).discountTotalTzs).toBe(
      6_000n,
    );
  });

  it("rejects a code that matches no rule", () => {
    expect(() => price({ voucherCode: "NOPE" })).toThrowError(AdPricingError);
    try {
      price({ voucherCode: "NOPE" });
    } catch (error) {
      expect((error as AdPricingError).code).toBe("VOUCHER_INVALID");
    }
  });

  it("rejects a voucher that reached its usage limit", () => {
    const voucher = rule({
      code: "USED",
      eligibility: "VOUCHER",
      maxUses: 5,
      usedCount: 5,
    });
    try {
      price({ voucherCode: "USED" }, [voucher]);
    } catch (error) {
      expect((error as AdPricingError).code).toBe("VOUCHER_EXHAUSTED");
    }
  });

  it("honours first-time, returning and bulk eligibility", () => {
    const first = rule({ eligibility: "FIRST_TIME", name: "First" });
    expect(price({ priorCampaigns: 0 }, [first]).discountTotalTzs).toBe(9_000n);
    expect(price({ priorCampaigns: 3 }, [first]).discountTotalTzs).toBe(0n);

    const returning = rule({ eligibility: "RETURNING", name: "Returning" });
    expect(price({ priorCampaigns: 0 }, [returning]).discountTotalTzs).toBe(0n);
    expect(price({ priorCampaigns: 1 }, [returning]).discountTotalTzs).toBe(
      9_000n,
    );

    const bulk = rule({ eligibility: "BULK", name: "Bulk" });
    expect(price({ quantity: 1 }, [bulk]).discountTotalTzs).toBe(0n);
    expect(price({ quantity: 2 }, [bulk]).discountTotalTzs).toBe(9_000n);
  });

  it("ignores a rule scoped to another channel or outside its dates", () => {
    expect(price({}, [rule({ channels: ["EVENTS"] })]).discountTotalTzs).toBe(
      0n,
    );
    const expired = rule({
      startsAt: new Date("2026-01-01T00:00:00Z"),
      endsAt: new Date("2026-02-01T00:00:00Z"),
    });
    expect(
      price({ at: new Date("2026-03-01T00:00:00Z") }, [expired])
        .discountTotalTzs,
    ).toBe(0n);
  });

  it("grants free advertising as credit, not cash", () => {
    const quote = price({}, [
      rule({
        name: "Partner credit",
        valueBps: 10_000,
        isCredit: true,
      }),
    ]);
    expect(quote.cashDueTzs).toBe(0n);
    expect(quote.creditAppliedTzs).toBe(30_000n);
  });

  it("refuses a duration the catalogue does not sell", () => {
    expect(() => price({ durationDays: 21 })).toThrowError(AdPricingError);
    try {
      price({ durationDays: 21 });
    } catch (error) {
      expect((error as AdPricingError).code).toBe("RATE_UNAVAILABLE");
    }
  });

  it("refuses a rate the admin switched off", () => {
    const productWithInactiveRate: AdPricingProduct = {
      ...product,
      rates: [{ durationDays: 30, priceTzs: 30_000n, active: false }],
    };
    expect(() =>
      quoteAdPrice({
        product: productWithInactiveRate,
        discounts: [],
        durationDays: 30,
      }),
    ).toThrowError(AdPricingError);
  });
});
