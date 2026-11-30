import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv, getSupabaseSecretKey } from "./env";

let adminClient: SupabaseClient | null = null;

/**
 * Privileged client (bypasses RLS). Only use it on the server, after the
 * caller has been authorised — e.g. Stripe webhooks, admin actions, signed
 * download URLs. Never import this into a Client Component.
 */
export function createSupabaseAdminClient() {
  const env = getSupabasePublicEnv();
  const secret = getSupabaseSecretKey();
  if (!env || !secret) return null;
  adminClient ??= createClient(env.url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return adminClient;
}
