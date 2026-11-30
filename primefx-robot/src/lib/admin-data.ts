import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Admin reads go through RLS (is_admin()) after an explicit role check. */
export async function adminClient() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

export async function emailMap(ids: string[]) {
  if (!ids.length) return new Map<string, { email: string; name: string | null }>();
  const supabase = await adminClient();
  const { data } = await supabase.from("profiles").select("id, email, full_name").in("id", [...new Set(ids)]);
  return new Map((data ?? []).map((p) => [p.id as string, { email: p.email as string, name: p.full_name as string | null }]));
}
