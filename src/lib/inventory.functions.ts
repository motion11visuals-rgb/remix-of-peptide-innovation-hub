import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { StockCounts } from "./inventory-logic";

export const readInventory = createServerFn({ method: "GET" }).handler(async (): Promise<StockCounts> => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  try {
    const { data, error } = await client.from("usa_inventory").select("slug, vials_left").order("slug").limit(100);
    if (error || !data) return null;
    return Object.fromEntries(data.map((row) => [row.slug, row.vials_left]));
  } catch {
    return null;
  }
});