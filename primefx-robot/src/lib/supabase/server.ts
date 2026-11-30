import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicEnv } from "./env";

/**
 * Request-scoped Supabase client that reads/writes the auth session cookies.
 * Row Level Security applies — queries run as the signed-in user.
 * Must be called inside a <Suspense> boundary, Server Action or Route Handler.
 */
export async function createSupabaseServerClient() {
  // Read cookies first, even when unconfigured, so callers are always treated
  // as request-time (never prerendered with someone else's data or a stale state).
  const cookieStore = await cookies();
  const env = getSupabasePublicEnv();
  if (!env) return null;
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are read-only there.
          // The proxy refreshes the session cookie on every request instead.
        }
      },
    },
  });
}
