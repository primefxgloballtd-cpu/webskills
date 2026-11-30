import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { StrategySection } from "@/components/sections/strategy-section";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Trading Strategy — 1:2 Risk-to-Reward XAUUSD EA",
  description:
    "PrimeFX Robot's XAUUSD strategy: one position at a time, one stop-loss and one take-profit, a 1:2 target risk-to-reward and no martingale or grid.",
  path: "/strategy",
  keywords: ["1:2 risk reward strategy", "no martingale EA", "no grid EA", "gold EA strategy"],
});

const ratios = [1, 1.5, 2, 3].map((r) => ({ r, be: (1 / (1 + r)) * 100 }));

const anatomy = [
  { k: "Entry", v: "A single market order when every rule passes. Size comes from your fixed-lot or risk-percentage setting." },
  { k: "Stop-loss", v: "Placed with the order, beyond the setup's invalidation point. It defines 1R — the planned loss." },
  { k: "Take-profit", v: "Placed with the order at twice the stop distance, targeting 2R." },
  { k: "While open", v: "No additional orders, no averaging and no widened stops. The trade runs to one of its two exits." },
];

export default function StrategyPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Strategy", href: "/strategy" }]}
        eyebrow="Trading strategy"
        title={
          <>
            Know the worst case <span className="text-gradient-brand">before entry.</span>
          </>
        }
        lede="PrimeFX Robot trades gold with a deliberately simple structure: one position, one stop-loss, one take-profit and a 1:2 target. Here's how each piece fits together."
      />

      <StrategySection />

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Anatomy of a trade" title="Four parts. No surprises." align="split" description="Each PrimeFX Robot trade follows the same lifecycle — whatever the market is doing." />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[12px] border border-line bg-line md:grid-cols-2 xl:grid-cols-4">
            {anatomy.map((a, i) => (
              <li key={a.k} className="bg-surface-1 p-6 sm:p-7">
                <span className="font-mono text-[11px] text-brand-300">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-[1.2rem] font-semibold tracking-[-0.02em]">{a.k}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-fg-subtle">{a.v}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="Why 1:2" title="Asymmetry does the heavy lifting." />
              <div className="prose-pfx mt-8">
                <p>
                  When each winning trade targets twice what each losing trade risks, the strategy does not need to win most
                  of its trades to break even. At 1:2, the break-even win rate — before spreads and commission — is one in
                  three.
                </p>
                <p>
                  That does not make the strategy profitable by default. Real win rates vary, losing streaks happen, and
                  costs move the break-even point up. It does mean a single loss never wipes out a single win.
                </p>
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-[12px] border border-line-strong">
                <table className="w-full text-left text-[14px]">
                  <caption className="sr-only">Break-even win rate by risk-to-reward ratio, before costs</caption>
                  <thead className="bg-surface-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-faint">
                    <tr>
                      <th scope="col" className="px-6 py-4 font-normal">Risk : reward</th>
                      <th scope="col" className="px-6 py-4 font-normal">Break-even win rate</th>
                      <th scope="col" className="hidden px-6 py-4 font-normal sm:table-cell">Visual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {ratios.map(({ r, be }) => (
                      <tr key={r} className={cn(r === 2 && "bg-brand-950/40")}>
                        <td className="px-6 py-4 font-mono text-fg">
                          1 : {r}
                          {r === 2 && <span className="ml-2 text-[10px] uppercase tracking-[0.12em] text-brand-200">PrimeFX target</span>}
                        </td>
                        <td className="tabular px-6 py-4 font-mono text-fg-muted">{be.toFixed(1)}%</td>
                        <td className="hidden px-6 py-4 sm:table-cell">
                          <div className="h-1.5 w-full max-w-[12rem] overflow-hidden rounded-full bg-white/10">
                            <div className={cn("h-full rounded-full", r === 2 ? "bg-brand-300" : "bg-fg-faint")} style={{ width: `${be}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[12.5px] text-fg-faint">Break-even win rate = 1 ÷ (1 + reward/risk). Excludes spread, commission and slippage.</p>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
