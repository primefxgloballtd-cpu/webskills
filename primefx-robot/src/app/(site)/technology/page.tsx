import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { TechnologyBento } from "@/components/sections/technology-bento";
import { ArchitectureDiagram } from "@/components/viz/architecture-diagram";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Technology — How the PrimeFX Robot Gold EA Works",
  description:
    "Inside PrimeFX Robot: market analysis, rule validation, an automated execution engine and integrated risk management, running in MetaTrader 5 for XAUUSD.",
  path: "/technology",
  keywords: ["MT5 Expert Advisor architecture", "algorithmic gold trading software", "automated execution engine"],
});

const principles = [
  {
    title: "Deterministic",
    body: "Given the same market data and settings, the EA makes the same decision. There is no discretion and no improvisation.",
  },
  {
    title: "Contained",
    body: "Each trade's maximum planned loss is defined by its stop-loss before entry. One position at a time keeps exposure bounded.",
  },
  {
    title: "Transparent",
    body: "Every order, modification and close is recorded in your MetaTrader 5 journal and on the independent Myfxbook record.",
  },
  {
    title: "Simple by design",
    body: "No martingale, no grid, no recovery logic. Fewer moving parts means fewer ways for risk to compound unexpectedly.",
  },
];

const notDoing = [
  ["Martingale", "Doubling position size after a loss to recover it."],
  ["Grid", "Opening layered orders at intervals as price moves against a position."],
  ["Averaging down", "Adding to a losing trade to improve the average entry."],
  ["Removing stops", "Every order keeps its predefined stop-loss for its entire life."],
];

export default function TechnologyPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Technology", href: "/technology" }]}
        eyebrow="Technology"
        title={
          <>
            The engine behind <span className="text-gradient-brand">every trade.</span>
          </>
        }
        lede="PrimeFX Robot is an Expert Advisor that runs inside MetaTrader 5. It reads XAUUSD price data, validates setups against a fixed rule set and manages each position from entry to its predefined exit."
      />

      <section className="py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="System overview"
            title="Where PrimeFX Robot sits."
            description="The EA lives in your terminal, between your broker's prices and your account. Results flow out — read-only — to independent verification and your client dashboard."
            align="split"
          />
          <div className="mt-12">
            <ArchitectureDiagram />
          </div>
        </Container>
      </section>

      <TechnologyBento showLink={false} />

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading eyebrow="Engineering principles" title="Built to behave predictably." />
              <dl className="mt-10 grid gap-px overflow-hidden rounded-[12px] border border-line bg-line sm:grid-cols-2">
                {principles.map((p) => (
                  <div key={p.title} className="bg-surface-1 p-6">
                    <dt className="text-[16px] font-semibold text-fg">{p.title}</dt>
                    <dd className="mt-2 text-[14px] leading-relaxed text-fg-subtle">{p.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-6">
              <SectionHeading eyebrow="Deliberately excluded" title="What the robot never does." />
              <ul className="mt-10 divide-y divide-line border-y border-line">
                {notDoing.map(([t, d]) => (
                  <li key={t} className="flex items-start gap-5 py-5">
                    <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full border border-down/40 text-down">
                      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                        <path d="m4 4 8 8M12 4l-8 8" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[15.5px] font-medium text-fg">{t}</p>
                      <p className="mt-1 text-[14px] text-fg-subtle">{d}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[13px] leading-relaxed text-fg-faint">
                Excluding these techniques limits how losses can compound, but it does not prevent losses. Losing trades and
                drawdowns are a normal part of any strategy.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
