import Link from "next/link";
import { LifeBuoy, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashHeader, EmptyState } from "@/components/dashboard/shell";
import { TelegramIcon } from "@/components/layout/footer";
import { getTickets, TICKET_LABEL } from "@/lib/dashboard";
import { site } from "@/lib/site";
import { formatDateTime } from "@/lib/utils";

const TONE = { awaiting_support: "warn", awaiting_customer: "brand", resolved: "up", closed: "neutral" } as const;

export default async function SupportPage() {
  const tickets = await getTickets();
  return (
    <div className="space-y-8">
      <DashHeader
        title="Support"
        description="Open a ticket for installation, VPS, billing or performance questions. We reply within 24 hours."
        actions={
          <>
            <Button asChild variant="secondary" size="sm">
              <a href={site.contact.telegramSupport} target="_blank" rel="noopener noreferrer">
                <TelegramIcon className="size-4 text-brand-300" /> Telegram
              </a>
            </Button>
            <Button asChild size="sm">
              <Link href="/dashboard/support/new">
                <Plus className="size-4" /> New ticket
              </Link>
            </Button>
          </>
        }
      />
      {tickets.length === 0 ? (
        <EmptyState
          icon={<LifeBuoy className="size-8" />}
          title="No tickets yet"
          body="Need help? Open a ticket and our technical team will respond here."
          action={
            <Button asChild>
              <Link href="/dashboard/support/new">Open a ticket</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-line rounded-[12px] border border-line bg-surface-1">
          {tickets.map((t) => (
            <li key={t.id}>
              <Link href={`/dashboard/support/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 transition-colors hover:bg-white/[0.02]">
                <div>
                  <p className="text-[14.5px] font-medium text-fg">{t.subject}</p>
                  <p className="mt-1 text-[12.5px] capitalize text-fg-faint">
                    {t.category} · updated {formatDateTime(t.updated_at)}
                  </p>
                </div>
                <Badge tone={TONE[t.status]}>{TICKET_LABEL[t.status]}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
