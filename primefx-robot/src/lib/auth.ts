import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Profile = { id: string; email: string; full_name: string | null; role: "customer" | "admin" };
export type Session = { user: User; profile: Profile };

/**
 * Verified current user (validated with Supabase Auth, not just the cookie)
 * plus their profile. Deduplicated per request with React.cache.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("id, email, full_name, role").eq("id", user.id).maybeSingle();
  return {
    user,
    profile: (profile as Profile | null) ?? { id: user.id, email: user.email ?? "", full_name: null, role: "customer" },
  };
});

export async function requireUser(next = "/dashboard") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  return session;
}

export async function requireAdmin() {
  const session = await requireUser("/admin");
  if (session.profile.role !== "admin") redirect("/dashboard?error=forbidden");
  return session;
}
