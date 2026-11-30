import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashHeader } from "@/components/dashboard/shell";
import { adminClient, emailMap } from "@/lib/admin-data";
import { TICKET_LABEL, type TicketMessage } from "@/lib/dashboard";
import { cn, formatDateTime } from "@/lib/utils";
import { setTicketStatus, staffReply } from "../../actions";

export default async function AdminTicketPage(props: PageProps<"/admin/tickets/[id]">) {
  const { id } = await props.params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const supabase = await adminClient();
  const { data: ticket } = await supabase.from("support_tickets").select("*").eq("id", id).maybeSingle();
  if (!ticket) notFound();
  const { data: msgs } = await supabase.from("ticket_messages").select("*").eq("ticket_id", id).order("created_at");
  const messages = (msgs ?? []) as TicketMessage[];
  const who = (await emailMap([ticket.user_id as string])).get(ticket.user_id as string);

  return (
    <div className="space-y-8">
      <Link href="/admin/tickets" className="inline-flex items-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg">
        <ArrowLeft className="size-4" /> All tickets
      </Link>
      <DashHeader
        title={ticket.subject as string}
        description={`${who?.name ?? "Client"} · ${who?.email ?? ""} · ${ticket.category}`}
        actions={
          <form action={setTicketStatus} className="flex items-center gap-2">
            <input type="hidden" name="id" value={id} />
            <select
              name="status"
              defaultValue={ticket.status as string}
              aria-label="Ticket status"
              className="rounded-[8px] border border-line-strong bg-surface-2 px-3 py-2 text-[13px] text-fg"
            >
              {Object.entries(TICKET_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <button type="submit" className="rounded-[8px] border border-line-strong px-3 py-2 text-[13px] text-fg hover:bg-white/5">
              Update
            </button>
          </form>
        }
      />
      <ol className="space-y-4">
        {messages.map((m) => (
          <li key={m.id} className={cn("flex", m.is_staff ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[85%] rounded-[12px] border px-5 py-4", m.is_staff ? "border-brand-300/30 bg-brand-950/50" : "border-line bg-surface-1")}>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-faint">
                {m.is_staff ? "Staff" : "Client"} · {formatDateTime(m.created_at)}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-fg-muted">{m.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="rounded-[12px] border border-line bg-surface-1 p-5">
        <ActionForm action={staffReply} submitLabel="Send reply" pendingLabel="Sending…" resetOnSuccess>
          <input type="hidden" name="ticketId" value={id} />
          <label htmlFor="staff-reply" className="sr-only">
            Staff reply
          </label>
          <Textarea id="staff-reply" name="body" rows={5} required placeholder="Reply to the client…" />
        </ActionForm>
      </div>
    </div>
  );
}
