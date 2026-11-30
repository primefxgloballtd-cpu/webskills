import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "./env";

let publicClient: SupabaseClient | null = null;

/**
 * Cookie-less, anonymous client for public content (plans, published reviews,
 * performance snapshots). Safe to call inside `"use cache"` functions because
 * it never touches request data. RLS limits it to publicly readable rows.
 */
export function createSupabasePublicClient() {
  const env = getSupabasePublicEnv();
  if (!env) return null;
  publicClient ??= createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return publicClient;
}
