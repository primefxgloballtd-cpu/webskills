import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DashHeader } from "@/components/dashboard/shell";
import { adminClient, emailMap } from "@/lib/admin-data";
import { TICKET_LABEL, type Ticket } from "@/lib/dashboard";
import { formatDateTime } from "@/lib/utils";

export default async function AdminTicketsPage() {
  const supabase = await adminClient();
  const { data } = await supabase.from("support_tickets").select("*").order("updated_at", { ascending: false }).limit(200);
  const tickets = (data ?? []) as (Ticket & { user_id: string })[];
  const people = await emailMap(tickets.map((t) => t.user_id));
  return (
    <div className="space-y-8">
      <DashHeader title="Support tickets" description="Tickets awaiting support are listed first." />
      <ul className="divide-y divide-line rounded-[12px] border border-line bg-surface-1">
        {[...tickets]
          .sort((a, b) => Number(b.status === "awaiting_support") - Number(a.status === "awaiting_support"))
          .map((t) => (
            <li key={t.id}>
              <Link href={`/admin/tickets/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-white/[0.02]">
                <div>
                  <p className="text-[14.5px] font-medium text-fg">{t.subject}</p>
                  <p className="mt-1 text-[12.5px] text-fg-faint">
                    {people.get(t.user_id)?.email ?? t.user_id} · {t.category} · {formatDateTime(t.updated_at)}
                  </p>
                </div>
                <Badge tone={t.status === "awaiting_support" ? "warn" : t.status === "resolved" ? "up" : "neutral"}>{TICKET_LABEL[t.status]}</Badge>
              </Link>
            </li>
          ))}
        {tickets.length === 0 && <li className="p-5 text-[13.5px] text-fg-faint">No tickets yet.</li>}
      </ul>
    </div>
  );
}
