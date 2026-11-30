import Link from "next/link";
import { ArrowUpRight, CircleAlert, SlidersHorizontal } from "lucide-react";
import { Container, CornerMarks, Eyebrow } from "@/components/layout/primitives";
import { Reveal } from "@/components/motion/reveal";
import { propFirmRules } from "@/content/product";
import { cn } from "@/lib/utils";

const highlights = [
  "Configurable risk parameters",
  "Fixed stop-loss management",
  "Controlled position sizing",
  "Automated trade execution",
  "No martingale or grid strategy",
];

export function PropFirmSection({ headingLevel = "h2", showLink = true }: { headingLevel?: "h1" | "h2"; showLink?: boolean }) {
  const Heading = headingLevel;
  return (
    <section id="prop-firms" aria-labelledby="prop-title" className="relative overflow-hidden border-y border-line bg-surface-1/30 py-24 lg:py-32">
      <div aria-hidden className="absolute -right-40 top-10 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-700/15 blur-[120px]" />
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Eyebrow index="07">Prop firm compatibility</Eyebrow>
            <Heading id="prop-title" className="display-lg mt-5">
              Designed for Disciplined Trading.
            </Heading>
            <p className="lede mt-5">
              Evaluation and funded accounts reward controlled risk. PrimeFX Robot&apos;s single-position, fixed-stop design
              is built around exactly that — within the rules your firm sets.
            </p>
            <ul className="mt-8 space-y-3">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 text-[15px] text-fg-muted">
                  <span className="h-px w-5 bg-brand-300" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex gap-3 rounded-[10px] border border-warn/25 bg-warn/[0.06] p-4">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-warn" />
              <p className="text-[13px] leading-relaxed text-fg-subtle">
                Compatibility depends on each prop firm&apos;s current rules and restrictions, which change over time. PrimeFX
                Robot does not guarantee that any challenge or evaluation will be passed, and PrimeFX has no official
                partnership with any prop firm.
              </p>
            </div>
            {showLink && (
              <Link
                href="/prop-firms"
                className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-brand-200 hover:text-brand-100"
              >
                Prop firm guide <ArrowUpRight className="size-4" />
              </Link>
            )}
          </div>

          <Reveal className="lg:col-span-7">
            <div className="relative rounded-[12px] border border-line-strong bg-surface-1">
              <CornerMarks />
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <SlidersHorizontal className="size-4 text-brand-200" />
                  <p className="text-[14px] font-medium text-fg">Rule-by-rule checklist</p>
                </div>
                <div className="flex gap-3 font-mono text-[9.5px] uppercase tracking-[0.14em]">
                  <span className="text-up">● Configurable</span>
                  <span className="text-warn">● Check firm rules</span>
                </div>
              </div>
              <ul className="divide-y divide-line">
                {propFirmRules.map((r) => (
                  <li key={r.rule} className="grid gap-2 px-5 py-4 sm:grid-cols-[12rem_1fr_auto] sm:items-start sm:gap-5">
                    <p className="text-[14px] font-medium text-fg">{r.rule}</p>
                    <p className="text-[13px] leading-relaxed text-fg-subtle">{r.how}</p>
                    <span
                      className={cn(
                        "w-fit rounded-[4px] border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em]",
                        r.status === "configurable" ? "border-up/30 bg-up/10 text-up" : "border-warn/30 bg-warn/10 text-warn",
                      )}
                    >
                      {r.status === "configurable" ? "Configurable" : "Check"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
