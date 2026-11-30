import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type Plan, describeDuration } from "@/lib/plans";
import { cn, formatCents } from "@/lib/utils";

export function PricingCards({ plans }: { plans: Plan[] }) {
  return (
    <div>
      <ul className="grid gap-5 lg:grid-cols-3 lg:items-stretch">
        {plans.map((p) => (
          <li
            key={p.id}
            className={cn(
              "relative flex flex-col rounded-[14px] p-px",
              p.highlighted
                ? "bg-gradient-to-b from-brand-300/70 via-brand-600/40 to-brand-900/30 shadow-[0_40px_120px_-40px_rgb(125_38_182/0.7)] lg:-my-4"
                : "bg-line-strong",
            )}
          >
            <div className={cn("flex h-full flex-col rounded-[13px] p-7 sm:p-8", p.highlighted ? "bg-[#0d0817]" : "bg-surface-1")}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em]">{p.name}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-snug text-fg-subtle">{p.tagline}</p>
                </div>
                {p.badge && (
                  <span className="shrink-0 rounded-full bg-brand-600 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-white shadow-[0_0_24px_rgb(162_75_220/0.6)]">
                    {p.badge}
                  </span>
                )}
              </div>

              <p className="mt-8 flex items-baseline gap-2">
                <span className="tabular font-display text-[3.4rem] font-semibold leading-none tracking-[-0.045em] text-fg">
                  {formatCents(p.priceCents, p.currency.toUpperCase())}
                </span>
                <span className="text-[14px] text-fg-subtle">{p.billingLabel}</span>
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-faint">
                {describeDuration(p)} licence · {p.maxAccounts} account{p.maxAccounts === 1 ? "" : "s"}
              </p>

              <Button asChild size="lg" variant={p.highlighted ? "primary" : "secondary"} className="mt-8 w-full">
                <Link href={`/checkout?plan=${encodeURIComponent(p.id)}`}>
                  Choose {p.name.replace(/\s*EA$/, "")}
                  <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
                </Link>
              </Button>

              <ul className="mt-8 space-y-3 border-t border-line pt-7">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[14px] text-fg-muted">
                    <Check className={cn("mt-0.5 size-4 shrink-0", p.highlighted ? "text-brand-300" : "text-fg-subtle")} strokeWidth={2.2} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] text-fg-faint">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="size-3.5" /> Secure card checkout by Stripe
        </span>
        <span>Prices in USD</span>
        <span>Installation assistance on every plan</span>
        <Link href="/refund-policy" className="underline decoration-line-strong underline-offset-4 hover:text-fg-subtle">
          Refund policy
        </Link>
      </p>
    </div>
  );
}
