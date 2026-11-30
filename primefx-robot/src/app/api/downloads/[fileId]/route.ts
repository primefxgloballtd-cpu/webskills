import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Issues a 60-second signed URL for an EA file after verifying, as the
 * signed-in user, that RLS lets them see the file (i.e. they hold an
 * active licence that includes EA files). The bucket itself stays private.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/downloads/[fileId]">) {
  const { fileId } = await ctx.params;
  if (!z.string().uuid().safeParse(fileId).success) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL(`/login?next=/dashboard/downloads`, request.url));

  // RLS policy "ea_files: entitled clients read" performs the entitlement check.
  const { data: file } = await supabase.from("ea_files").select("id, storage_path, name, version").eq("id", fileId).maybeSingle();
  if (!file) return NextResponse.json({ error: "Not found or not included in your licence" }, { status: 404 });

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  const { data: signed, error } = await admin.storage.from("ea-files").createSignedUrl(file.storage_path, 60, { download: true });
  if (error || !signed) return NextResponse.json({ error: "File unavailable" }, { status: 404 });

  const res = NextResponse.redirect(signed.signedUrl, { status: 303 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}
