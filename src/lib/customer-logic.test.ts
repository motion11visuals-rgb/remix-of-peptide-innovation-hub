import { describe, expect, it } from "vitest";
import { profileInputSchema } from "./customer-logic";

describe("customer contact permissions", () => {
  it("keeps promotion and checkout permissions independent", () => {
    const value = profileInputSchema.parse({ fullName: "Alex Researcher", phone: "", promotionsEmail: true, promotionsSms: false, checkoutEmail: false, checkoutSms: true });
    expect(value).toMatchObject({ promotionsEmail: true, promotionsSms: false, checkoutEmail: false, checkoutSms: true });
  });

  it("rejects an invalid phone number before saving", () => {
    expect(profileInputSchema.safeParse({ fullName: "Alex Researcher", phone: "call-me", promotionsEmail: false, promotionsSms: true, checkoutEmail: false, checkoutSms: false }).success).toBe(false);
  });
});
