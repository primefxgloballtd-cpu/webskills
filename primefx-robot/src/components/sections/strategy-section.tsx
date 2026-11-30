import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Container, Eyebrow } from "@/components/layout/primitives";
import { LazyStrategyChart } from "@/components/viz/lazy-widgets";
import { strategyRules } from "@/content/product";

export function StrategySection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  return (
    <section id="strategy" aria-labelledby="strategy-title" className="relative py-24 lg:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <Eyebrow index="06">Trading strategy</Eyebrow>
            <Heading id="strategy-title" className="display-lg mt-5">
              Systematic Trading. Without Unnecessary Complexity.
            </Heading>
            <p className="lede mt-5">
              One position, one stop-loss, one take-profit. The rules are deliberately simple so every trade&apos;s worst case
              is known before it opens.
            </p>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {strategyRules.map((r) => (
                <li key={r.title} className="flex gap-3.5 py-3.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5px] border border-brand-300/40 bg-brand-600/15 text-brand-200">
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="text-[14.5px] font-medium text-fg">{r.title}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-fg-subtle">{r.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-8 lg:pt-2">
            <LazyStrategyChart />
            <div className="mt-5 flex flex-col gap-3 rounded-[10px] border border-line bg-surface-1/60 p-4 text-[13px] leading-relaxed text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-medium text-fg">Illustrative vs. historical.</span> The chart above is a constructed example.
                Actual historical trades are listed on the verified Myfxbook record.
              </p>
              <Link href="/performance" className="inline-flex shrink-0 items-center gap-1.5 font-medium text-brand-200 hover:text-brand-100">
                View real trades <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
