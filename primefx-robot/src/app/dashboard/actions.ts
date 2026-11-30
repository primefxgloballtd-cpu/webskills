"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FormState = { status: "idle" | "success" | "error"; message?: string };

async function client() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

const accountSchema = z.object({
  licenceId: z.string().uuid("Choose a licence."),
  broker: z.string().trim().min(2, "Enter your broker's name.").max(80),
  server: z.string().trim().min(2, "Enter the MT5 server name.").max(80),
  login: z
    .string()
    .trim()
    .regex(/^\d{4,14}$/, "The MT5 login is the account number (digits only)."),
  accountType: z.enum(["live", "demo", "prop"]),
  label: z.string().trim().max(60).optional(),
});

export async function addTradingAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireUser("/dashboard/accounts");
  const parsed = accountSchema.safeParse({
    licenceId: formData.get("licenceId"),
    broker: formData.get("broker"),
    server: formData.get("server"),
    login: formData.get("login"),
    accountType: formData.get("accountType"),
    label: formData.get("label") || undefined,
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  const d = parsed.data;
  const { error } = await (await client()).from("trading_accounts").insert({
    user_id: user.id,
    licence_id: d.licenceId,
    broker: d.broker,
    server: d.server,
    login: d.login,
    account_type: d.accountType,
    label: d.label ?? null,
  });
  if (error) {
    if (error.code === "23505") return { status: "error", message: "That account is already linked to this licence." };
    if (error.message.includes("allows")) return { status: "error", message: error.message };
    return { status: "error", message: "We couldn't add that account. Check the licence is active and try again." };
  }
  revalidatePath("/dashboard/accounts");
  return { status: "success", message: "Account added. Our team will confirm the connection during installation." };
}

export async function removeTradingAccount(formData: FormData) {
  await requireUser("/dashboard/accounts");
  const id = z.string().uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await (await client()).from("trading_accounts").delete().eq("id", id.data).eq("status", "pending");
  revalidatePath("/dashboard/accounts");
}

const ticketSchema = z.object({
  subject: z.string().trim().min(3, "Add a short subject.").max(160),
  category: z.enum(["installation", "vps", "billing", "performance", "general"]),
  body: z.string().trim().min(10, "Describe the issue in a little more detail.").max(8000),
});

export async function createTicket(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireUser("/dashboard/support");
  if (!rateLimit(`ticket:${user.id}`, 5, 60 * 60_000)) return { status: "error", message: "You've opened several tickets recently — please reply on an existing one." };
  const parsed = ticketSchema.safeParse({
    subject: formData.get("subject"),
    category: formData.get("category"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  const supabase = await client();
  const { data: ticket, error } = await supabase
    .from("support_tickets")
    .insert({ user_id: user.id, subject: parsed.data.subject, category: parsed.data.category })
    .select("id")
    .single();
  if (error || !ticket) return { status: "error", message: "We couldn't open the ticket. Please try again." };
  const { error: msgError } = await supabase.from("ticket_messages").insert({ ticket_id: ticket.id, author_id: user.id, body: parsed.data.body });
  if (msgError) return { status: "error", message: "The ticket was created but your message failed to save. Please add it as a reply." };
  revalidatePath("/dashboard/support");
  redirect(`/dashboard/support/${ticket.id}`);
}

export async function replyToTicket(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireUser("/dashboard/support");
  const ticketId = z.string().uuid().safeParse(formData.get("ticketId"));
  const body = z.string().trim().min(1, "Write a reply first.").max(8000).safeParse(formData.get("body"));
  if (!ticketId.success) return { status: "error", message: "Unknown ticket." };
  if (!body.success) return { status: "error", message: body.error.issues[0].message };
  const { error } = await (await client()).from("ticket_messages").insert({ ticket_id: ticketId.data, author_id: user.id, body: body.data });
  if (error) return { status: "error", message: "Your reply couldn't be sent. Closed tickets can't receive replies." };
  revalidatePath(`/dashboard/support/${ticketId.data}`);
  return { status: "success", message: "Reply sent." };
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireUser("/dashboard/settings");
  const name = z.string().trim().min(2, "Enter your name.").max(120).safeParse(formData.get("fullName"));
  if (!name.success) return { status: "error", message: name.error.issues[0].message };
  const { error } = await (await client()).from("profiles").update({ full_name: name.data }).eq("id", user.id);
  if (error) return { status: "error", message: "Couldn't save your name." };
  revalidatePath("/dashboard", "layout");
  return { status: "success", message: "Profile updated." };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/dashboard/settings");
  const parsed = z
    .object({
      password: z.string().min(10, "Use at least 10 characters.").max(128).regex(/[A-Za-z]/, "Include a letter.").regex(/[0-9]/, "Include a number."),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, { message: "The passwords don't match.", path: ["confirm"] })
    .safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  const { error } = await (await client()).auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: error.message };
  return { status: "success", message: "Password updated." };
}
