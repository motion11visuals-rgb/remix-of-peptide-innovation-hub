import { describe, expect, it } from "vitest";
import { generateOrderRef, isValidOrderRef, priceOrder, validateProof, normalizeProof, MAX_PROOF_BYTES, orderFieldsSchema } from "./order-logic";
import { POLICY_VERSION } from "./store-policy";

import { beforeAll as __ba, afterAll as __aa, vi as __vi } from "vitest";
__ba(() => { __vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T00:00:00Z") }); });
__aa(() => { __vi.useRealTimers(); });


describe("checkout order rules", () => {
  it("prices a Tesamorelin 5 mg USA vial at $35", () => {
    const priced = priceOrder([{ slug: "tesamorelin", size: "5 mg", qty: 1 }]);
    expect(priced?.subtotal).toBe(35);
    expect(priced?.shipping).toBe(9);
    expect(priced?.processingFee).toBe(2.99);
    expect(priced?.total).toBe(46.99);
  });
  it("prices a Glutathione 600 mg USA vial at $34.99", () => {
    const priced = priceOrder([{ slug: "glutathione", size: "600 mg", qty: 1 }]);
    expect(priced?.subtotal).toBe(34.99);
    expect(priced?.shipping).toBe(9);
    expect(priced?.total).toBe(46.98);
  });
  it("charges a flat $2.99 processing fee with no lab-tools item", () => {
    const items = [{ slug: "retatrutide", size: "5 mg", qty: 1 }];
    const priced = priceOrder(items);
    expect(priced?.subtotal).toBe(35);
    expect(priced?.shipping).toBe(9);
    expect(priced?.processingFee).toBe(2.99);
    expect(priced?.total).toBe(46.99);
    expect(priced?.lines.map((line) => line.slug)).toEqual(["retatrutide"]);
  });

  it("does not let the $2.99 processing fee qualify merchandise for free shipping", () => {
    const priced = priceOrder([{ slug: "retatrutide", size: "10 mg", qty: 3 }]);
    expect(priced?.subtotal).toBe(150);
    expect(priced?.shipping).toBe(9);
    expect(priced?.processingFee).toBe(2.99);
    expect(priced?.total).toBe(161.99);
  });

  it("rejects the canceled lab-tools set even when submitted directly", () => {
    expect(priceOrder([{ slug: "research-lab-tools", size: "Set", qty: 1 }])).toBeNull();
    expect(priceOrder([{ slug: "retatrutide", size: "5 mg", qty: 1 }, { slug: "research-lab-tools", size: "Set", qty: 1 }])).toBeNull();
  });

  it("prices orders from the catalog, not from the browser", () => {
    const priced = priceOrder([
      { slug: "retatrutide", size: "10 mg", qty: 2 }, // 50 each
      { slug: "hgh", size: "10 IU", qty: 1 }, // 40
    ]);
    expect(priced?.subtotal).toBe(140);
    expect(priced?.shipping).toBe(9);
    expect(priced?.total).toBe(151.99);
  });

  it("recomputes free shipping from catalog prices on orders over $150", () => {
    const priced = priceOrder([{ slug: "retatrutide", size: "20 mg", qty: 2 }]);
    expect(priced?.subtotal).toBe(190);
    expect(priced?.shipping).toBe(0);
    expect(priced?.processingFee).toBe(2.99);
    expect(priced?.total).toBe(192.99);
  });

  it("requires affirmative acceptance of current store policies", () => {
    const fields = { orderRef: "AU-ABCDEF", customerName: "Test Researcher", email: "test@example.com", organization: "Test Lab", address: "123 Test Street", city: "Miami", state: "FL", zip: "33182", paymentMethod: "zelle", researchOnly: "true", termsAccepted: "true", policyVersion: POLICY_VERSION };
    expect(orderFieldsSchema.safeParse(fields).success).toBe(true);
    expect(orderFieldsSchema.safeParse({ ...fields, termsAccepted: "false" }).success).toBe(false);
    expect(orderFieldsSchema.safeParse({ ...fields, policyVersion: "old" }).success).toBe(false);
  });

  it("rejects orders containing a sold-out peptide or size", () => {
    expect(priceOrder([{ slug: "cjc-1295-ipamorelin", size: "5 mg / 5 mg", qty: 1 }])).toBeNull();
    expect(priceOrder([{ slug: "hgh", size: "100 IU kit", qty: 1 }])).toBeNull();
    expect(priceOrder([{ slug: "retatrutide", size: "20 mg", qty: 1 }, { slug: "kpv", size: "10 mg", qty: 1 }])).toBeNull();
  });

  it("rejects unknown products, unknown sizes and empty carts", () => {
    expect(priceOrder([{ slug: "not-real", size: "5 mg", qty: 1 }])).toBeNull();
    expect(priceOrder([{ slug: "hgh", size: "999 IU", qty: 1 }])).toBeNull();
    expect(priceOrder([])).toBeNull();
  });

  it("requires a payment screenshot image of 10 MB or less", () => {
    expect(validateProof(null)).not.toBeNull();
    expect(validateProof({ type: "application/pdf", size: 1000 })).not.toBeNull();
    expect(validateProof({ type: "image/png", size: MAX_PROOF_BYTES + 1 })).not.toBeNull();
    expect(validateProof({ type: "image/jpeg", size: 200_000 })).toBeNull();
  });

  it("generates order references customers can put in the payment memo", () => {
    const ref = generateOrderRef();
    expect(isValidOrderRef(ref)).toBe(true);
    expect(isValidOrderRef("AU-12")).toBe(false);
  });

  it.each([["Screenshot.PNG", "image/png"], ["payment.jpeg", "image/jpeg"], ["IMG_1001.HEIC", "image/heic"], ["payment.heif", "image/heif"], ["payment.webp", "image/webp"]])("accepts phone image %s when the picker omits its MIME type", (name, type) => {
    const normalized = normalizeProof(new File(["image bytes"], name));
    expect(normalized.type).toBe(type);
    expect(normalized.size).toBe(11);
    expect(validateProof(normalized)).toBeNull();
  });

  it("does not infer an image type for unknown files or override an explicit unsupported type", () => {
    expect(validateProof(normalizeProof(new File(["not an image"], "proof.pdf")))).not.toBeNull();
    expect(validateProof(normalizeProof(new File(["not an image"], "proof.png", { type: "application/pdf" })))).not.toBeNull();
  });
});
