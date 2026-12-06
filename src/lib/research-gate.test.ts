import { describe, expect, it } from "vitest";
import { isGateValid, shouldShowSignInOffer, validateGate } from "./research-gate";

describe("research visitor gate", () => {
  it("offers sign-in only after research verification and session loading", () => {
    expect(shouldShowSignInOffer(false, true, false, false, false)).toBe(false);
    expect(shouldShowSignInOffer(true, false, false, false, false)).toBe(false);
    expect(shouldShowSignInOffer(true, true, false, false, false)).toBe(true);
  });

  it("hides the offer when dismissed, signed in, or on an excluded page", () => {
    expect(shouldShowSignInOffer(true, true, false, true, false)).toBe(false);
    expect(shouldShowSignInOffer(true, true, true, false, false)).toBe(false);
    expect(shouldShowSignInOffer(true, true, false, false, true)).toBe(false);
  });

  it("accepts when both boxes are checked", () => {
    expect(validateGate({ isAdult: true, researchOnly: true })).toEqual({});
  });

  it("requires both 21+ and research-use-only confirmations", () => {
    expect(validateGate({ isAdult: false, researchOnly: true }).isAdult).toBeDefined();
    expect(validateGate({ isAdult: true, researchOnly: false }).researchOnly).toBeDefined();
  });

  it("asks again after 30 days", () => {
    const day = 24 * 60 * 60 * 1000;
    expect(isGateValid({ acceptedAt: 0 }, 29 * day)).toBe(true);
    expect(isGateValid({ acceptedAt: 0 }, 31 * day)).toBe(false);
  });
});
