import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Data access for the client portal. Every query runs as the signed-in user
 * through Row Level Security, so a client can only ever read their own rows.
 */

export type Licence = {
  id: string;
  plan_id: string;
  licence_key: string;
  status: "active" | "suspended" | "cancelled";
  setup_status: "awaiting_setup" | "in_progress" | "completed";
  starts_at: string;
  expires_at: string | null;
  max_accounts: number;
  includes_ea_files: boolean;
  created_at: string;
};
export type Order = {
  id: string;
  plan_id: string;
  amount_cents: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "expired" | "refunded";
  created_at: string;
  paid_at: string | null;
  receipt_url: string | null;
  renew_licence_id: string | null;
};
export type TradingAccount = {
  id: string;
  licence_id: string;
  platform: string;
  broker: string;
  server: string;
  login: string;
  account_type: "live" | "demo" | "prop";
  label: string | null;
  status: "pending" | "connected" | "paused" | "disconnected";
  created_at: string;
};
export type VpsInstance = {
  id: string;
  licence_id: string | null;
  provider: string | null;
  region: string | null;
  spec: string | null;
  hostname: string | null;
  status: "provisioning" | "running" | "stopped" | "expired";
  expires_at: string | null;
  notes: string | null;
};
export type Ticket = {
  id: string;
  subject: string;
  category: string;
  status: "awaiting_support" | "awaiting_customer" | "resolved" | "closed";
  created_at: string;
  updated_at: string;
};
export type TicketMessage = { id: string; body: string; is_staff: boolean; created_at: string; author_id: string };
export type EaFile = { id: string; name: string; version: string; platform: string; release_notes: string | null; released_at: string };

async function db() {
  const supabase = await createSupabaseServerClient();
  // Without auth configured there is no client portal; the login page explains this.
  if (!supabase) redirect("/login");
  return supabase;
}

export async function getLicences() {
  const { data } = await (await db()).from("licences").select("*").order("created_at", { ascending: false });
  return (data ?? []) as Licence[];
}
export async function getOrders() {
  const { data } = await (await db()).from("orders").select("*").order("created_at", { ascending: false });
  return (data ?? []) as Order[];
}
export async function getAccounts() {
  const { data } = await (await db()).from("trading_accounts").select("*").order("created_at", { ascending: true });
  return (data ?? []) as TradingAccount[];
}
export async function getVps() {
  const { data } = await (await db()).from("vps_instances").select("*").order("created_at", { ascending: false });
  return (data ?? []) as VpsInstance[];
}
export async function getTickets() {
  const { data } = await (await db()).from("support_tickets").select("*").order("updated_at", { ascending: false });
  return (data ?? []) as Ticket[];
}
export async function getTicket(id: string) {
  const supabase = await db();
  const { data: ticket } = await supabase.from("support_tickets").select("*").eq("id", id).maybeSingle();
  if (!ticket) return null;
  const { data: messages } = await supabase.from("ticket_messages").select("*").eq("ticket_id", id).order("created_at");
  return { ticket: ticket as Ticket & { user_id: string }, messages: (messages ?? []) as TicketMessage[] };
}
export async function getEaFiles() {
  const { data } = await (await db()).from("ea_files").select("id, name, version, platform, release_notes, released_at").eq("active", true).order("released_at", { ascending: false });
  return (data ?? []) as EaFile[];
}

export function licenceState(l: Pick<Licence, "status" | "expires_at">, now = Date.now()) {
  if (l.status === "suspended") return { label: "Suspended", tone: "down" as const };
  if (l.status === "cancelled") return { label: "Cancelled", tone: "neutral" as const };
  if (l.expires_at && new Date(l.expires_at).getTime() <= now) return { label: "Expired", tone: "warn" as const };
  return { label: "Active", tone: "up" as const };
}

export function maskKey(key: string) {
  return key.length > 10 ? `${key.slice(0, 8)}••••••••${key.slice(-4)}` : key;
}

export const SETUP_LABEL = {
  awaiting_setup: "Awaiting installation",
  in_progress: "Installation in progress",
  completed: "Installed",
} as const;

export const TICKET_LABEL = {
  awaiting_support: "Awaiting support",
  awaiting_customer: "Awaiting your reply",
  resolved: "Resolved",
  closed: "Closed",
} as const;
