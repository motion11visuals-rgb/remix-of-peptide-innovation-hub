import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: {}, rpc: vi.fn(), from: vi.fn() }));
vi.mock("./order-auth", () => ({ requireOrderAuth: mocks.auth }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: unknown) => handler,
    };
    return builder;
  },
}));

import { listCustomers, recordCheckoutStart, saveMyProfile } from "./customers.functions";

describe("customer account access", () => {
  beforeEach(() => { mocks.rpc.mockReset(); mocks.from.mockReset(); });

  it("does not read customer profiles for a signed-in non-owner", async () => {
    mocks.rpc.mockResolvedValue({ data: false });
    const context = { supabase: { rpc: mocks.rpc, from: mocks.from }, userId: "ordinary-customer" };
    const handler = listCustomers as unknown as (args: { context: typeof context }) => Promise<unknown>;
    await expect(handler({ context })).resolves.toEqual({ ok: false, customers: [] });
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("updates only the verified customer's allowed contact fields", async () => {
    const single = vi.fn().mockResolvedValue({ data: { user_id: "verified-customer" }, error: null });
    const select = vi.fn().mockReturnValue({ single });
    const eq = vi.fn().mockReturnValue({ select });
    const update = vi.fn().mockReturnValue({ eq });
    mocks.from.mockReturnValue({ update });
    const context = { supabase: { from: mocks.from }, userId: "verified-customer" };
    const data = { fullName: "Alex Researcher", phone: "+1 555 0100", promotionsEmail: true, promotionsSms: false, checkoutEmail: true, checkoutSms: false };
    const handler = saveMyProfile as unknown as (args: { context: typeof context; data: typeof data }) => Promise<unknown>;
    await handler({ context, data });
    expect(eq).toHaveBeenCalledWith("user_id", "verified-customer");
    expect(update.mock.calls[0]?.[0]).not.toHaveProperty("email");
    expect(update.mock.calls[0]?.[0]).toMatchObject({ promotions_email_opt_in: true, checkout_email_reminders_opt_in: true });
  });

  it("rejects unavailable cart items before saving checkout activity", async () => {
    const context = { supabase: { from: mocks.from }, userId: "verified-customer" };
    const handler = recordCheckoutStart as unknown as (args_checked: { context: typeof context; data: { items: { slug: string; size: string; qty: number }[] } }) => Promise<unknown>;
    await expect(handler({ context, data: { items: [{ slug: "not-a-product", size: "5 mg", qty: 1 }] } })).rejects.toThrow("unavailable item");
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
