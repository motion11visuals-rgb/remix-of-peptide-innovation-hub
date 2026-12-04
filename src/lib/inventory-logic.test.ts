import { describe, expect, it } from "vitest";
import { getProduct } from "./products";
import { stockProblem, withLiveStock } from "./inventory-logic";

describe("live USA stock", () => {
  it("shows 8 remaining after a 2-vial order against Reta's 10", () => {
    const product = getProduct("retatrutide");
    if (!product) throw new Error("Missing Retatrutide");
    expect(withLiveStock(product, { retatrutide: 8 }).vialsLeft).toBe(8);
  });
  it("combines quantities across sizes before accepting an order", () => {
    expect(stockProblem([{ slug: "retatrutide", qty: 6 }, { slug: "retatrutide", qty: 5 }], { retatrutide: 10 })).not.toBeNull();
    expect(stockProblem([{ slug: "retatrutide", qty: 6 }, { slug: "retatrutide", qty: 4 }], { retatrutide: 10 })).toBeNull();
  });
  it("marks a depleted product sold out", () => {
    const product = getProduct("mots-c");
    if (!product) throw new Error("Missing MOTS-c");
    expect(withLiveStock(product, { "mots-c": 0 })).toMatchObject({ vialsLeft: 0, soldOut: true });
  });
  it("does not use the old number when stock cannot be read", () => {
    const product = getProduct("retatrutide");
    if (!product) throw new Error("Missing Retatrutide");
    expect(withLiveStock(product, null).vialsLeft).toBeUndefined();
    expect(stockProblem([{ slug: "retatrutide", qty: 1 }], null)).not.toBeNull();
  });
  it("does not restrict China kits or untracked USA products", () => {
    expect(stockProblem([{ slug: "cw-retatrutide", qty: 20 }, { slug: "hgh", qty: 2 }], null)).toBeNull();
  });
});