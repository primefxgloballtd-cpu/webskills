import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashHeader } from "@/components/dashboard/shell";
import { getTicket, TICKET_LABEL } from "@/lib/dashboard";
import { cn, formatDateTime } from "@/lib/utils";
import { replyToTicket } from "../../actions";

export default async function TicketPage(props: PageProps<"/dashboard/support/[id]">) {
  const { id } = await props.params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const data = await getTicket(id);
  if (!data) notFound();
  const { ticket, messages } = data;

  return (
    <div className="space-y-8">
      <Link href="/dashboard/support" className="inline-flex items-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg">
        <ArrowLeft className="size-4" /> All tickets
      </Link>
      <DashHeader
        title={ticket.subject}
        description={<span className="capitalize">{ticket.category} · opened {formatDateTime(ticket.created_at)}</span>}
        actions={<Badge tone={ticket.status === "awaiting_customer" ? "brand" : ticket.status === "resolved" ? "up" : "neutral"}>{TICKET_LABEL[ticket.status]}</Badge>}
      />
      <ol className="space-y-4">
        {messages.map((m) => (
          <li key={m.id} className={cn("flex", m.is_staff ? "justify-start" : "justify-end")}>
            <div
              className={cn(
                "max-w-[85%] rounded-[12px] border px-5 py-4",
                m.is_staff ? "border-brand-300/30 bg-brand-950/50" : "border-line bg-surface-1",
              )}
            >
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-faint">
                {m.is_staff ? "PrimeFX support" : "You"} · {formatDateTime(m.created_at)}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-fg-muted">{m.body}</p>
            </div>
          </li>
        ))}
      </ol>
      {ticket.status !== "closed" ? (
        <div className="rounded-[12px] border border-line bg-surface-1 p-5">
          <ActionForm action={replyToTicket} submitLabel="Send reply" pendingLabel="Sending…" resetOnSuccess>
            <input type="hidden" name="ticketId" value={ticket.id} />
            <label htmlFor="reply" className="sr-only">
              Reply
            </label>
            <Textarea id="reply" name="body" rows={4} placeholder="Write a reply…" required />
          </ActionForm>
        </div>
      ) : (
        <p className="text-[13px] text-fg-faint">This ticket is closed. Open a new ticket if you need more help.</p>
      )}
    </div>
  );
}
