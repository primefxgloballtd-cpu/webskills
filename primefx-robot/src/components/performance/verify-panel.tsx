import { ArrowUpRight, BadgeCheck, FileSearch, History, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CornerMarks } from "@/components/layout/primitives";
import { site } from "@/lib/site";

const checks = [
  {
    icon: BadgeCheck,
    title: "Verification badges",
    body: "Look for Myfxbook's track-record and trading-privileges verification on the account page.",
  },
  {
    icon: History,
    title: "Complete trade history",
    body: "Every closed position is listed with its open and close prices, size and result.",
  },
  {
    icon: ShieldCheck,
    title: "Maximum drawdown",
    body: "The largest peak-to-trough decline — the single most important risk figure to review.",
  },
  {
    icon: FileSearch,
    title: "Account age & deposits",
    body: "Growth means more over a longer record, and should be read alongside deposits and withdrawals.",
  },
];

/**
 * Shown when no verified data source is connected. It deliberately contains
 * no performance figures — visitors are sent to Myfxbook for the record itself.
 */
export function VerifyPanel() {
  const records = [site.verification.account, site.verification.portfolio];
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="relative rounded-[12px] border border-line-strong bg-surface-1 p-6 sm:p-8 lg:col-span-7">
        <CornerMarks />
        <p className="eyebrow">Independent verification</p>
        <h3 className="display-md mt-4 max-w-lg">Results are published where they can be checked.</h3>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-fg-subtle">
          PrimeFX Robot&apos;s trading is tracked on Myfxbook, an independent analytics platform that reads results
          directly from the trading account. Figures on this site come only from that record — view it in full on
          Myfxbook, including drawdown and every closed trade.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {records.map((r, i) => (
            <li key={r.id}>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between gap-6 rounded-[10px] border border-line bg-bg/60 p-5 transition-colors hover:border-brand-300/40 hover:bg-brand-950/40"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-faint">
                    {i === 0 ? "Account record" : "Portfolio record"} · ID {r.id}
                  </p>
                  <p className="mt-2 text-[15px] font-medium text-fg">{r.label}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-200">
                  Open on Myfxbook
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <a href={site.verification.account.url} target="_blank" rel="noopener noreferrer">
              <BadgeCheck className="size-4" />
              Verify on Myfxbook
              <ArrowUpRight className="size-4" />
            </a>
          </Button>
          <p className="text-[12.5px] text-fg-faint">Opens myfxbook.com in a new tab.</p>
        </div>
      </div>

      <div className="rounded-[12px] border border-line bg-surface-1/60 p-6 sm:p-8 lg:col-span-5">
        <p className="eyebrow text-fg-faint">What to check on the record</p>
        <ul className="mt-6 space-y-5">
          {checks.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-bg text-brand-200">
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-[14.5px] font-medium text-fg">{title}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-fg-subtle">{body}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 border-t border-line pt-5 text-[12.5px] leading-relaxed text-fg-faint">
          Past performance, verified or not, is not a reliable indicator of future results.
        </p>
      </div>
    </div>
  );
}
