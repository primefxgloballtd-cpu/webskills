import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { PerformanceSection } from "@/components/sections/performance-section";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Verified Performance — PrimeFX Robot on Myfxbook",
  description:
    "PrimeFX Robot's XAUUSD trading is tracked independently on Myfxbook. Review growth, drawdown, win rate and trade history, and how each figure is sourced.",
  path: "/performance",
  keywords: ["Myfxbook verified EA", "gold EA performance", "XAUUSD robot results"],
});

const glossary = [
  ["Growth (gain)", "Time-weighted return that neutralises the effect of deposits and withdrawals, as calculated by Myfxbook."],
  ["Maximum drawdown", "The largest fall from a peak in account value to a subsequent low. It shows how deep losing periods have been."],
  ["Win rate", "Closed winning trades as a share of all closed trades. With a 1:2 target, a strategy can be profitable below 50%."],
  ["Profit factor", "Gross profit divided by gross loss. Above 1.0 means winners outweighed losers over the period."],
  ["Average realised R:R", "Average winning trade divided by average losing trade, measured from actual closed results."],
];

export default function PerformancePage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Performance", href: "/performance" }]}
        eyebrow="Verified performance"
        title={
          <>
            Numbers you can <span className="text-gradient-brand">check yourself.</span>
          </>
        }
        lede="We don't ask you to trust screenshots. PrimeFX Robot's trading record is tracked by Myfxbook, an independent third party, and every figure here traces back to it."
        aside={
          <div className="grid gap-3">
            {[site.verification.account, site.verification.portfolio].map((r) => (
              <a
                key={r.id}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 rounded-[10px] border border-line bg-surface-1/80 px-5 py-4 transition-colors hover:border-brand-300/40"
              >
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-fg-faint">Myfxbook · {r.id}</span>
                  <span className="mt-1 block text-[15px] font-medium text-fg">{r.label}</span>
                </span>
                <ArrowUpRight className="size-5 text-brand-200 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        }
      />

      <PerformanceSection showLink={false} />

      <section id="methodology" className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="Methodology" title="How figures on this site are produced." />
              <div className="prose-pfx mt-8">
                <p>
                  <strong>Source.</strong> Data comes from the Myfxbook record linked above — either directly through
                  Myfxbook&apos;s API or as a dated snapshot copied from it. We never type in, estimate or round up figures
                  that Myfxbook does not show.
                </p>
                <p>
                  <strong>Reported vs calculated.</strong> Full-history growth and drawdown are shown exactly as Myfxbook
                  reports them (marked R). Period figures for the timeframe filters are calculated from the same daily data and
                  trade history (marked C) and can differ slightly from Myfxbook&apos;s own intraday calculations.
                </p>
                <p>
                  <strong>Freshness.</strong> Every view shows the date the data was last updated. If anything here
                  disagrees with Myfxbook, Myfxbook is the reference.
                </p>
                <p>
                  <strong>Context.</strong> Results depend on broker conditions, spreads, execution and the risk settings
                  used. Your own results will differ, and past performance is not a reliable indicator of future results.
                </p>
              </div>
            </div>
            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Glossary" title="Reading the statistics." />
              <dl className="mt-8 divide-y divide-line border-y border-line">
                {glossary.map(([t, d]) => (
                  <div key={t} className="grid gap-2 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <dt className="text-[15px] font-medium text-fg">{t}</dt>
                    <dd className="text-[14.5px] leading-relaxed text-fg-subtle">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Reviewed the record? Size your risk next."
        body="Use the risk calculator to see what a single PrimeFX Robot trade would mean for your own balance and broker settings."
        primary={{ label: "Open the calculator", href: "/risk-management#calculator" }}
        secondary={{ label: "View plans", href: "/pricing" }}
      />
    </>
  );
}
