import { describe, expect, it } from "vitest";
import { orderTotals, saleDiscount, PROCESSING_FEE, salePrice as salePriceFn, freeGhkVialsLeft, SALE_ENDS_AT, saleActive } from "./store-policy";
import { priceOrder } from "./order-logic";
import { getKit } from "./china-warehouse";
import { getProduct } from "./products";

const during = new Date("2026-12-12T02:01:00Z");
const after = new Date("2026-12-22T02:01:00Z");

describe("Black Friday sale", () => {
  it("extends the countdown for ten days to December 22", () => {
    expect(SALE_ENDS_AT.toISOString()).toBe("2026-12-22T02:01:00.000Z");
    expect(SALE_ENDS_AT.getTime() - during.getTime()).toBe(10 * 24 * 60 * 60 * 1000);
    expect(saleActive(new Date("2026-12-22T02:00:59Z"))).toBe(true);
    expect(saleActive(after)).toBe(false);
  });
  it("discounts mixed warehouse orders and retains both shipping charges", () => {
    const priced = priceOrder([
      { slug: "synthesia-h2o", size: "10 mL", qty: 10 },
      { slug: "cw-synthesia-h2o", size: getKit("cw-synthesia-h2o")!.sizes[0]!.label, qty: 10 },
    ], during);
    expect(priced).toMatchObject({ subtotal: 440, discount: 167.5, shipping: 44, processingFee: 2.99, total: 319.49 });
  });
  it("takes 50% off US catalog items", () => expect(saleDiscount(100, 0, during)).toBe(50));
  it("takes 35% off China warehouse kits", () => expect(saleDiscount(0, 200, during)).toBe(70));
  it("ends after 10 days", () => expect(saleDiscount(100, 200, after)).toBe(0));
  it("charges $9 US shipping even over $150 during the sale", () => expect(orderTotals(200, { now: during }).shipping).toBe(9));
  it("charges $35 China shipping even over $280 during the sale", () => expect(orderTotals(400, { warehouseSubtotal: 400, now: during }).shipping).toBe(35));
  it("processing fee is $2.99", () => expect(PROCESSING_FEE).toBe(2.99));
  it("prices a sale order: $100 US item → 50 + 9 + 2.99", () => {
    const p = priceOrder([{ slug: "synthesia-h2o", size: "10 mL", qty: 10 }], during);
    expect(p?.total).toBe(Math.round((90 - 45 + 9 + 2.99) * 100) / 100);
  });
});

describe("Synthesia H2O", () => {
  it("3 mL is $3 and 10 mL is $9", () => {
    const p = getProduct("synthesia-h2o");
    expect(p?.sizes.map((s) => s.price)).toEqual([3, 9]);
  });
  it("China kit of 10 mL vials is $35", () => expect(getKit("cw-synthesia-h2o")?.sizes[0]?.price).toBe(35));
});

describe("sale prices on product pages", () => {
  it("US $9 item shows $4.50", () => expect(salePriceFn(9, false, during)).toBe(4.5));
  it("China $35 kit shows $22.75", () => expect(salePriceFn(35, true, during)).toBe(22.75));
});

import { freeGhkEligible as _freeGhk } from "./store-policy";
import { priceOrder as _priceOrder } from "./order-logic";
describe("FREEGHK coupon", () => {
  it("requires sign-in but no minimum purchase", () => {
    expect(_freeGhk("freeghk", true)).toBe(true);
    expect(_freeGhk("FREEGHK", false)).toBe(false);
    expect(_freeGhk("WRONG", true)).toBe(false);
  });
  it("adds one free GHK-Cu line without changing the total", () => {
    const later = new Date("2027-01-01");
    const items = [{ slug: "ghk-cu", size: "50 mg", qty: 3 }];
    const a = _priceOrder(items, later)!;
    const b = _priceOrder(items, later, "FREEGHK", true)!;
    expect(b.lines).toHaveLength(2);
    expect(b.lines[1]).toMatchObject({ slug: "ghk-cu", qty: 1, total: 0 });
    expect(b.total).toBe(a.total);
  });
  it("makes a signed-in customer's gift-only order completely free", () => {
    const gift = _priceOrder([], after, "FREEGHK", true);
    expect(gift?.lines).toEqual([{ slug: "ghk-cu", name: "GHK-Cu (FREE · coupon)", size: "50 mg", qty: 1, unitPrice: 0, total: 0 }]);
    expect(gift).toMatchObject({ subtotal: 0, shipping: 0, processingFee: 0, total: 0 });
    expect(_priceOrder([], after, "FREEGHK", false)).toBeNull();
  });
  it("keeps normal China charges when merchandise accompanies the gift", () => {
    const priced = _priceOrder([{ slug: "cw-synthesia-h2o", size: getKit("cw-synthesia-h2o")!.sizes[0]!.label, qty: 1 }], after, "FREEGHK", true);
    expect(priced).toMatchObject({ shipping: 35, processingFee: 2.99 });
  });
  it("starts at 10 gift vials and follows live stock without going below zero", () => {
    expect(freeGhkVialsLeft(null)).toBe(10);
    expect(freeGhkVialsLeft(9)).toBe(9);
    expect(freeGhkVialsLeft(0)).toBe(0);
    expect(freeGhkVialsLeft(12)).toBe(10);
  });
});
