import { Badge } from "@/components/ui/badge";
import { DashHeader } from "@/components/dashboard/shell";
import { adminClient } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/utils";
import { markMessageHandled } from "../actions";

export default async function AdminMessagesPage() {
  const supabase = await adminClient();
  const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200);
  const items = data ?? [];
  return (
    <div className="space-y-8">
      <DashHeader title="Contact messages" description="Messages from the website contact form. Reply by email, then mark them as handled." />
      <ul className="space-y-4">
        {items.map((m) => (
          <li key={m.id} className="rounded-[12px] border border-line bg-surface-1 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[14.5px] font-medium text-fg">
                  {m.name} ·{" "}
                  <a href={`mailto:${m.email}`} className="text-brand-200 hover:text-brand-100">
                    {m.email}
                  </a>
                </p>
                <p className="mt-1 text-[12.5px] text-fg-faint">
                  {m.topic} · {formatDateTime(m.created_at)}
                </p>
              </div>
              {m.handled ? (
                <Badge tone="up">Handled</Badge>
              ) : (
                <form action={markMessageHandled}>
                  <input type="hidden" name="id" value={m.id} />
                  <button type="submit" className="rounded-[6px] border border-line-strong px-2.5 py-1 text-[12px] text-fg-subtle hover:text-fg">
                    Mark handled
                  </button>
                </form>
              )}
            </div>
            <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-fg-muted">{m.message}</p>
          </li>
        ))}
        {items.length === 0 && <li className="text-[13.5px] text-fg-faint">No messages yet.</li>}
      </ul>
    </div>
  );
}
