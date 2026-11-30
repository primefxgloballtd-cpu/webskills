import Link from "next/link";
import { DashHeader } from "@/components/dashboard/shell";
import { adminClient } from "@/lib/admin-data";
import { licenceState } from "@/lib/dashboard";
import { formatCents } from "@/lib/utils";

export default async function AdminOverview() {
  const supabase = await adminClient();
  const [customers, licences, paid, tickets, messages, pendingAccounts] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    supabase.from("licences").select("id, expires_at, status"),
    supabase.from("orders").select("amount_cents, currency").eq("status", "paid"),
    supabase.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "awaiting_support"),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("handled", false),
    supabase.from("trading_accounts").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const activeLicences = (licences.data ?? []).filter((l) => licenceState(l).label === "Active").length;
  const revenue = (paid.data ?? []).reduce((s, o) => s + (o.amount_cents as number), 0);

  const stats = [
    { label: "Customers", value: String(customers.count ?? 0), href: "/admin/customers" },
    { label: "Active licences", value: String(activeLicences), href: "/admin/customers" },
    { label: "Revenue (paid orders)", value: formatCents(revenue), href: "/admin/customers" },
    { label: "Tickets awaiting support", value: String(tickets.count ?? 0), href: "/admin/tickets" },
    { label: "Unhandled contact messages", value: String(messages.count ?? 0), href: "/admin/messages" },
    { label: "Accounts awaiting connection", value: String(pendingAccounts.count ?? 0), href: "/admin/customers" },
  ];

  return (
    <div className="space-y-8">
      <DashHeader title="Admin overview" description="Operational snapshot of PrimeFX Robot customers, licences and support." />
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-[12px] border border-line bg-surface-1 p-5 transition-colors hover:border-line-strong">
            <dt className="text-[12.5px] text-fg-subtle">{s.label}</dt>
            <dd className="tabular mt-3 font-display text-[1.8rem] font-semibold tracking-[-0.03em] text-fg">{s.value}</dd>
          </Link>
        ))}
      </dl>
      <p className="text-[12.5px] text-fg-faint">
        Revenue is the sum of paid orders recorded from Stripe webhooks, before Stripe fees and refunds processed outside the
        webhook.
      </p>
    </div>
  );
}
