import { createServerFn } from "@tanstack/react-start";
import { checkoutStartSchema, profileInputSchema } from "./customer-logic";
import { priceOrder } from "./order-logic";
import { requireOrderAuth } from "./order-auth";

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireOrderAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("profiles").select("*").eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  });

export const getMyGiftStatus = createServerFn({ method: "GET" })
  .middleware([requireOrderAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("orders").select("order_ref, created_at")
      .eq("user_id", context.userId).eq("gift_code", "FREEGHK")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return { claimed: Boolean(data), orderRef: data?.order_ref ?? null };
  });

export const saveMyProfile = createServerFn({ method: "POST" })
  .middleware([requireOrderAuth])
  .inputValidator(profileInputSchema)
  .handler(async ({ context, data }) => {
    const now = new Date().toISOString();
    const { data: profile, error } = await context.supabase.from("profiles").update({
      full_name: data.fullName,
      phone: data.phone || null,
      promotions_email_opt_in: data.promotionsEmail,
      promotions_sms_opt_in: data.promotionsSms,
      checkout_email_reminders_opt_in: data.checkoutEmail,
      checkout_sms_reminders_opt_in: data.checkoutSms,
      preferences_updated_at: now,
      updated_at: now,
    }).eq("user_id", context.userId).select("*").single();
    if (error) throw new Error(error.message);
    return profile;
  });

export const recordCheckoutStart = createServerFn({ method: "POST" })
  .middleware([requireOrderAuth])
  .inputValidator(checkoutStartSchema)
  .handler(async ({ context, data }) => {
    const priced = priceOrder(data.items, new Date());
    if (!priced) throw new Error("Your cart contains an unavailable item.");
    const now = new Date().toISOString();
    const existing = await context.supabase.from("checkout_reminders").select("id")
      .eq("user_id", context.userId).eq("status", "started")
      .order("updated_at", { ascending: false }).limit(1).maybeSingle();
    if (existing.error) throw new Error(existing.error.message);
    if (existing.data) {
      const { error } = await context.supabase.from("checkout_reminders").update({ items: priced.lines, subtotal: priced.subtotal, updated_at: now }).eq("id", existing.data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await context.supabase.from("checkout_reminders").insert({ user_id: context.userId, items: priced.lines, subtotal: priced.subtotal, updated_at: now });
      if (error) throw new Error(error.message);
    }
    return { ok: true as const };
  });

export const listCustomers = createServerFn({ method: "GET" })
  .middleware([requireOrderAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { ok: false as const, customers: [] };
    const { data: profiles, error } = await context.supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error(error.message);
    const ids = (profiles ?? []).map((profile) => profile.user_id);
    const reminders = ids.length > 0
      ? await context.supabase.from("checkout_reminders").select("*").in("user_id", ids).eq("status", "started").order("updated_at", { ascending: false }).limit(200)
      : { data: [], error: null };
    if (reminders.error) throw new Error(reminders.error.message);
    const latest = new Map<string, (typeof reminders.data)[number]>();
    for (const reminder of reminders.data ?? []) {
      if (!latest.has(reminder.user_id)) latest.set(reminder.user_id, reminder);
    }
    return {
      ok: true as const,
      customers: (profiles ?? []).map((profile) => ({ ...profile, checkout: latest.get(profile.user_id) ?? null })),
    };
  });
