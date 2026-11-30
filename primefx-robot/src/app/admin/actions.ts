"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { snapshotSchema } from "@/lib/performance/snapshot";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminState = { status: "idle" | "success" | "error"; message?: string };

/** Every admin action re-verifies the role; writes then go through RLS admin policies. */
async function adminDb() {
  const session = await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured");
  return { supabase, session };
}

const fail = (message: string): AdminState => ({ status: "error", message });
const ok = (message: string): AdminState => ({ status: "success", message });
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true";

// ─── Plans ──────────────────────────────────────────────────────────────────
const planSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(60),
  tagline: z.string().trim().max(200),
  price: z.coerce.number().min(0).max(100000),
  billing_label: z.string().trim().min(1).max(30),
  duration_days: z.union([z.literal(""), z.coerce.number().int().positive().max(3650)]),
  max_accounts: z.coerce.number().int().min(1).max(100),
  vps_months: z.coerce.number().int().min(0).max(60),
  features: z.string().max(4000),
  badge: z.string().trim().max(30),
  sort_order: z.coerce.number().int(),
});

export async function savePlan(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase } = await adminDb();
  const parsed = planSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(`${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const p = parsed.data;
  const features = p.features
    .split("\n")
    .map((f) => f.trim())
    .filter(Boolean);
  const { error } = await supabase
    .from("plans")
    .update({
      name: p.name,
      tagline: p.tagline,
      price_cents: Math.round(p.price * 100),
      billing_label: p.billing_label,
      duration_days: p.duration_days === "" ? null : p.duration_days,
      max_accounts: p.max_accounts,
      vps_months: p.vps_months,
      includes_ea_files: bool(formData.get("includes_ea_files")),
      priority_support: bool(formData.get("priority_support")),
      highlighted: bool(formData.get("highlighted")),
      active: bool(formData.get("active")),
      features,
      badge: p.badge || null,
      sort_order: p.sort_order,
    })
    .eq("id", p.id);
  if (error) return fail(error.message);
  updateTag("plans");
  revalidatePath("/admin/plans");
  return ok(`${p.name} saved. Public pricing and checkout now use the new values.`);
}

// ─── Licences, accounts & VPS ───────────────────────────────────────────────
export async function updateLicence(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase } = await adminDb();
  const parsed = z
    .object({
      id: z.string().uuid(),
      status: z.enum(["active", "suspended", "cancelled"]),
      setup_status: z.enum(["awaiting_setup", "in_progress", "completed"]),
      expires_at: z.string().optional(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Invalid licence update.");
  const { id, status, setup_status, expires_at } = parsed.data;
  const update: Record<string, unknown> = { status, setup_status };
  if (expires_at !== undefined) update.expires_at = expires_at === "" ? null : new Date(`${expires_at}T23:59:59Z`).toISOString();
  const { error } = await supabase.from("licences").update(update).eq("id", id);
  if (error) return fail(error.message);
  revalidatePath("/admin/customers");
  return ok("Licence updated.");
}

export async function updateAccountStatus(formData: FormData) {
  const { supabase } = await adminDb();
  const id = z.string().uuid().parse(formData.get("id"));
  const status = z.enum(["pending", "connected", "paused", "disconnected"]).parse(formData.get("status"));
  await supabase.from("trading_accounts").update({ status }).eq("id", id);
  revalidatePath("/admin/customers");
}

export async function saveVps(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase } = await adminDb();
  const parsed = z
    .object({
      id: z.string().uuid(),
      provider: z.string().trim().max(60),
      region: z.string().trim().max(60),
      spec: z.string().trim().max(120),
      hostname: z.string().trim().max(120),
      status: z.enum(["provisioning", "running", "stopped", "expired"]),
      expires_at: z.string(),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Invalid VPS details.");
  const v = parsed.data;
  const { error } = await supabase
    .from("vps_instances")
    .update({
      provider: v.provider || null,
      region: v.region || null,
      spec: v.spec || null,
      hostname: v.hostname || null,
      status: v.status,
      expires_at: v.expires_at ? new Date(`${v.expires_at}T23:59:59Z`).toISOString() : null,
    })
    .eq("id", v.id);
  if (error) return fail(error.message);
  revalidatePath("/admin/customers");
  return ok("VPS saved.");
}

// ─── Support ────────────────────────────────────────────────────────────────
export async function staffReply(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase, session } = await adminDb();
  const ticketId = z.string().uuid().safeParse(formData.get("ticketId"));
  const body = z.string().trim().min(1).max(8000).safeParse(formData.get("body"));
  if (!ticketId.success || !body.success) return fail("Write a reply first.");
  const { error } = await supabase
    .from("ticket_messages")
    .insert({ ticket_id: ticketId.data, author_id: session.user.id, body: body.data, is_staff: true });
  if (error) return fail(error.message);
  revalidatePath(`/admin/tickets/${ticketId.data}`);
  return ok("Reply sent to the client.");
}

export async function setTicketStatus(formData: FormData) {
  const { supabase } = await adminDb();
  const id = z.string().uuid().parse(formData.get("id"));
  const status = z.enum(["awaiting_support", "awaiting_customer", "resolved", "closed"]).parse(formData.get("status"));
  await supabase.from("support_tickets").update({ status }).eq("id", id);
  revalidatePath(`/admin/tickets/${id}`);
  revalidatePath("/admin/tickets");
}

export async function markMessageHandled(formData: FormData) {
  const { supabase } = await adminDb();
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("contact_messages").update({ handled: true }).eq("id", id);
  revalidatePath("/admin/messages");
}

// ─── Performance snapshots ──────────────────────────────────────────────────
export async function createSnapshot(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase, session } = await adminDb();
  const parseJson = (key: string) => {
    const raw = String(formData.get(key) ?? "").trim();
    if (!raw) return [];
    return JSON.parse(raw) as unknown;
  };
  let candidate: unknown;
  try {
    const num = (k: string) => {
      const v = String(formData.get(k) ?? "").trim();
      return v === "" ? null : Number(v);
    };
    candidate = {
      account_label: formData.get("account_label"),
      verify_url: formData.get("verify_url"),
      as_of: formData.get("as_of"),
      started_at: formData.get("started_at") || null,
      headline: {
        gainPct: num("gainPct"),
        absGainPct: num("absGainPct"),
        maxDrawdownPct: num("maxDrawdownPct"),
        profitFactor: num("profitFactor"),
        totalTrades: num("totalTrades"),
        winRatePct: num("winRatePct"),
        avgRR: num("avgRR"),
        currency: String(formData.get("currency") || "USD"),
      },
      equity: parseJson("equity"),
      gain: parseJson("gain"),
      monthly: parseJson("monthly"),
      trades: parseJson("trades"),
      notes: formData.get("notes") || null,
    };
  } catch {
    return fail("One of the JSON fields is not valid JSON.");
  }
  const parsed = snapshotSchema.safeParse(candidate);
  if (!parsed.success) return fail(`${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const { error } = await supabase.from("performance_snapshots").insert({
    ...parsed.data,
    // datetime-local values carry no zone: treat them as UTC, as labelled in the form.
    as_of: new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(parsed.data.as_of) ? parsed.data.as_of : `${parsed.data.as_of}Z`).toISOString(),
    published: bool(formData.get("published")),
    created_by: session.user.id,
  });
  if (error) return fail(error.message);
  updateTag("performance");
  revalidatePath("/admin/performance");
  return ok("Snapshot saved.");
}

export async function toggleSnapshot(formData: FormData) {
  const { supabase } = await adminDb();
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("performance_snapshots").update({ published: formData.get("published") === "true" }).eq("id", id);
  updateTag("performance");
  revalidatePath("/admin/performance");
}

// ─── Testimonials ───────────────────────────────────────────────────────────
export async function createTestimonial(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase } = await adminDb();
  const parsed = z
    .object({
      author_name: z.string().trim().min(2).max(80),
      author_location: z.string().trim().max(80),
      body: z.string().trim().min(10).max(2000),
      rating: z.union([z.literal(""), z.coerce.number().int().min(1).max(5)]),
      source: z.enum(["direct", "trustpilot", "google", "myfxbook", "other"]),
      source_url: z.union([z.literal(""), z.string().url()]),
      screenshot_url: z.union([z.literal(""), z.string().url()]),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(`${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const t = parsed.data;
  const consent = bool(formData.get("consent_obtained"));
  const approved = bool(formData.get("approved"));
  if (approved && !consent) return fail("A review can only be approved once the client's consent to publish is recorded.");
  const { error } = await supabase.from("testimonials").insert({
    author_name: t.author_name,
    author_location: t.author_location || null,
    body: t.body,
    rating: t.rating === "" ? null : t.rating,
    source: t.source,
    source_url: t.source_url || null,
    screenshot_url: t.screenshot_url || null,
    verified_customer: bool(formData.get("verified_customer")),
    consent_obtained: consent,
    approved,
    published_at: approved ? new Date().toISOString() : null,
  });
  if (error) return fail(error.message);
  updateTag("testimonials");
  revalidatePath("/admin/testimonials");
  return ok("Review saved.");
}

export async function toggleTestimonial(formData: FormData) {
  const { supabase } = await adminDb();
  const id = z.string().uuid().parse(formData.get("id"));
  const approved = formData.get("approved") === "true";
  const { data } = await supabase.from("testimonials").select("consent_obtained").eq("id", id).maybeSingle();
  if (approved && !data?.consent_obtained) return;
  await supabase
    .from("testimonials")
    .update({ approved, published_at: approved ? new Date().toISOString() : null })
    .eq("id", id);
  updateTag("testimonials");
  revalidatePath("/admin/testimonials");
}

// ─── Settings & EA files ────────────────────────────────────────────────────
export async function saveReviewLinks(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase } = await adminDb();
  const lines = String(formData.get("links") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const links: { label: string; url: string }[] = [];
  for (const line of lines) {
    const [label, url] = line.split("|").map((s) => s.trim());
    if (!label || !z.string().url().safeParse(url).success) return fail(`Use "Label | https://url" on each line — problem with: ${line}`);
    links.push({ label, url });
  }
  const { error } = await supabase.from("site_settings").upsert({ key: "review_links", value: links, updated_at: new Date().toISOString() });
  if (error) return fail(error.message);
  updateTag("settings");
  return ok("Review links saved.");
}

export async function uploadEaFile(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { supabase } = await adminDb();
  const admin = createSupabaseAdminClient();
  if (!admin) return fail("SUPABASE_SECRET_KEY is required to upload files.");
  const file = formData.get("file");
  const meta = z
    .object({ name: z.string().trim().min(2).max(80), version: z.string().trim().regex(/^[\w.\-]+$/, "Use letters, numbers, dots or dashes"), release_notes: z.string().max(2000) })
    .safeParse({ name: formData.get("name"), version: formData.get("version"), release_notes: formData.get("release_notes") ?? "" });
  if (!meta.success) return fail(meta.error.issues[0].message);
  if (!(file instanceof File) || file.size === 0) return fail("Choose a file to upload.");
  if (file.size > 20 * 1024 * 1024) return fail("Files must be 20 MB or smaller.");
  if (!/\.(ex5|zip|set|pdf)$/i.test(file.name)) return fail("Allowed file types: .ex5, .zip, .set, .pdf");
  const path = `${meta.data.version}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
  const { error: upErr } = await admin.storage.from("ea-files").upload(path, file, { contentType: "application/octet-stream", upsert: false });
  if (upErr) return fail(upErr.message);
  const { error } = await supabase.from("ea_files").insert({
    name: meta.data.name,
    version: meta.data.version,
    storage_path: path,
    release_notes: meta.data.release_notes || null,
  });
  if (error) return fail(error.message);
  revalidatePath("/admin/settings");
  return ok("File uploaded. Entitled clients can now download it.");
}

export async function toggleEaFile(formData: FormData) {
  const { supabase } = await adminDb();
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("ea_files").update({ active: formData.get("active") === "true" }).eq("id", id);
  revalidatePath("/admin/settings");
}
