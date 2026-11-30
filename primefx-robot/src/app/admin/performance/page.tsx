import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Label, Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { adminClient } from "@/lib/admin-data";
import { getMyfxbookConfig } from "@/lib/performance/myfxbook";
import { site } from "@/lib/site";
import { formatDateTime } from "@/lib/utils";
import { createSnapshot, toggleSnapshot } from "../actions";

const examples = {
  equity: '[{"time":"2026-01-02","balance":10000,"equity":10000}]',
  gain: '[{"time":"2026-01-02","gainPct":0.0}]',
  monthly: '[{"month":"2026-01","gainPct":0.0}]',
  trades:
    '[{"openTime":"2026-01-05T09:30:00Z","closeTime":"2026-01-05T14:10:00Z","symbol":"XAUUSD","side":"buy","lots":0.2,"openPrice":0,"closePrice":0,"sl":null,"tp":null,"pips":null,"profit":0}]',
};

export default async function AdminPerformancePage() {
  const supabase = await adminClient();
  const { data } = await supabase.from("performance_snapshots").select("id, account_label, as_of, published, created_at, headline").order("as_of", { ascending: false });
  const live = getMyfxbookConfig() !== null;

  return (
    <div className="space-y-8">
      <DashHeader
        title="Verified performance"
        description="Publish dated snapshots copied exactly from the Myfxbook record. Never enter figures that Myfxbook does not show."
      />
      <div className="rounded-[12px] border border-line bg-surface-1 p-5 text-[13.5px] leading-relaxed text-fg-subtle">
        <p>
          <span className="font-medium text-fg">Data source priority:</span> live Myfxbook API {live ? <Badge tone="up">configured</Badge> : <Badge tone="warn">not configured</Badge>} →
          latest published snapshot → verification links only.
        </p>
        <p className="mt-2">
          To enable live data, set <code className="font-mono text-brand-100">MYFXBOOK_EMAIL</code>, <code className="font-mono text-brand-100">MYFXBOOK_PASSWORD</code> and{" "}
          <code className="font-mono text-brand-100">MYFXBOOK_ACCOUNT_ID</code> for the account owner. Data is cached for an hour.
        </p>
      </div>

      <DashCard title="Published snapshots">
        <ul className="divide-y divide-line">
          {(data ?? []).map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="text-[14px] text-fg">{s.account_label}</p>
                <p className="text-[12.5px] text-fg-faint">Reported {formatDateTime(s.as_of)}</p>
              </div>
              <form action={toggleSnapshot} className="flex items-center gap-3">
                <input type="hidden" name="id" value={s.id} />
                <input type="hidden" name="published" value={s.published ? "false" : "true"} />
                <Badge tone={s.published ? "up" : "neutral"}>{s.published ? "Published" : "Draft"}</Badge>
                <button type="submit" className="rounded-[6px] border border-line-strong px-2.5 py-1 text-[12px] text-fg-subtle hover:text-fg">
                  {s.published ? "Unpublish" : "Publish"}
                </button>
              </form>
            </li>
          ))}
          {(data ?? []).length === 0 && <li className="text-[13.5px] text-fg-faint">No snapshots yet.</li>}
        </ul>
      </DashCard>

      <DashCard title="New snapshot">
        <ActionForm action={createSnapshot} submitLabel="Save snapshot">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="account_label">Account label</Label>
              <Input id="account_label" name="account_label" defaultValue={site.verification.account.label} required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="verify_url">Myfxbook URL</Label>
              <Input id="verify_url" name="verify_url" type="url" defaultValue={site.verification.account.url} required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="as_of">Reporting date &amp; time, UTC (as shown on Myfxbook)</Label>
              <Input id="as_of" name="as_of" type="datetime-local" required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="started_at">Tracking since</Label>
              <Input id="started_at" name="started_at" type="date" className="mt-2" />
            </div>
            {[
              ["gainPct", "Gain %"],
              ["absGainPct", "Abs. gain %"],
              ["maxDrawdownPct", "Max drawdown %"],
              ["profitFactor", "Profit factor"],
              ["totalTrades", "Total trades"],
              ["winRatePct", "Win rate % (won)"],
              ["avgRR", "Avg. win ÷ avg. loss"],
              ["currency", "Currency"],
            ].map(([n, l]) => (
              <div key={n}>
                <Label htmlFor={n}>{l}</Label>
                <Input id={n} name={n} className="mt-2 font-mono" inputMode={n === "currency" ? "text" : "decimal"} defaultValue={n === "currency" ? "USD" : ""} />
              </div>
            ))}
          </div>
          {(Object.keys(examples) as (keyof typeof examples)[]).map((k) => (
            <div key={k}>
              <Label htmlFor={`json-${k}`}>{k} (JSON array, optional)</Label>
              <Textarea id={`json-${k}`} name={k} rows={3} className="mt-2 font-mono text-[12px]" placeholder={examples[k]} />
            </div>
          ))}
          <div>
            <Label htmlFor="notes">Notes (shown under the dashboard)</Label>
            <Input id="notes" name="notes" className="mt-2" />
          </div>
          <label className="flex items-center gap-2.5 text-[13.5px] text-fg-muted">
            <Checkbox name="published" /> Publish immediately
          </label>
        </ActionForm>
      </DashCard>
    </div>
  );
}
