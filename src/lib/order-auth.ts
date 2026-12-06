import { createMiddleware, createServerOnlyFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Keep each URL/key pair together; never verify a browser token against another project. */
export function orderAuthConfig(publicUrl: string | undefined, publicKey: string | undefined, serverUrl: string | undefined, serverKey: string | undefined) {
  if (publicUrl && publicKey) {
    return { url: serverUrl && serverKey === publicKey ? serverUrl : publicUrl, key: publicKey };
  }
  if (serverUrl && serverKey) return { url: serverUrl, key: serverKey };
  throw new Error("Account sign-in is not configured. Please check your website's connection settings.");
}

/** True when sign-in (browser settings) and saved orders (server settings) point at different databases. */
export function ordersDatabaseMismatch(publicUrl: string | undefined, publicKey: string | undefined, serverUrl: string | undefined, serverKey: string | undefined) {
  if (!publicUrl || !serverUrl || (serverKey && serverKey === publicKey)) return false;
  try { return new URL(publicUrl).hostname !== new URL(serverUrl).hostname; } catch { return false; }
}

export const ORDERS_DATABASE_MISMATCH = "This page is signed in to a different database than the one saving your orders. In Vercel, set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to the same Supabase project as SUPABASE_URL, redeploy, then sign up again on /auth.";

const bearerToken = createServerOnlyFn((): string | null => {
  const authorization = getRequest().headers.get("authorization");
  return authorization?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? null;
});

const verifiedAuth = createServerOnlyFn(async (token: string) => {
  const config = orderAuthConfig(
    import.meta.env['VITE_SUPABASE_URL'],
    import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'],
    process.env['SUPABASE_URL'],
    process.env['SUPABASE_PUBLISHABLE_KEY'],
  );
  const supabase = createClient<Database>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
      fetch: (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
        if (config.key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${config.key}`) headers.delete("Authorization");
        headers.set("apikey", config.key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) throw new Error("Your sign-in could not be verified. Please sign out and sign in again.");
  return { supabase, userId: data.user.id };
});

export const requireOrderAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const token = bearerToken();
  if (!token) throw new Error("Your sign-in has expired. Please sign out and sign in again.");
  return next({ context: await verifiedAuth(token) });
});

/** Guest checkout remains available; only a verified customer session returns an account ID. */
export const optionalCustomerId = createServerOnlyFn(async (): Promise<string | null> => {
  const token = bearerToken();
  if (!token) return null;
  try {
    return (await verifiedAuth(token)).userId;
  } catch {
    return null;
  }
});
