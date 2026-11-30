"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Container, Eyebrow } from "@/components/layout/primitives";
import { ChartSkeleton, WhenVisible } from "@/components/motion/when-visible";
import { workflowSteps } from "@/content/product";
import { cn } from "@/lib/utils";

const WorkflowChart = dynamic(() => import("@/components/viz/workflow-chart").then((m) => m.WorkflowChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="aspect-[620/470]" />,
});

/** Scroll-driven five-step workflow: the sticky chart evolves as each step reaches the viewport centre. */
export function HowItWorks({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const Heading = headingLevel;

  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLLIElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="relative border-y border-line bg-surface-1/30 py-24 lg:py-32">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow index="05">How it works</Eyebrow>
          <Heading id="how-title" className="display-lg mt-5">
            From Market Analysis to Automated Execution.
          </Heading>
          <p className="lede mt-5 max-w-2xl">
            Five connected stages run inside your MetaTrader 5 terminal. Scroll through them — the chart follows each step
            of a constructed example trade.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="sticky top-20 z-10 -mx-1 bg-bg/80 px-1 pb-3 pt-2 backdrop-blur-md lg:top-28 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <WhenVisible fallback={<ChartSkeleton className="aspect-[620/470]" />}>
                <WorkflowChart stage={active} />
              </WhenVisible>
            </div>
          </div>

          <ol className="relative lg:col-span-5">
            <span aria-hidden className="absolute bottom-6 left-[1.05rem] top-6 w-px bg-line" />
            <span
              aria-hidden
              className="absolute left-[1.05rem] top-6 w-px bg-gradient-to-b from-brand-300 to-brand-600 transition-[height] duration-700 ease-out"
              style={{ height: `calc(${(active / (workflowSteps.length - 1)) * 100}% - ${active === workflowSteps.length - 1 ? "3rem" : "0rem"})` }}
            />
            {workflowSteps.map((s, i) => (
              <li
                key={s.n}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                aria-current={i === active ? "step" : undefined}
                className="relative flex gap-6 pb-16 last:pb-0 lg:min-h-[44vh]"
              >
                <span
                  className={cn(
                    "relative z-10 grid size-[2.15rem] shrink-0 place-items-center rounded-full border font-mono text-[11px] transition-colors duration-500",
                    i <= active ? "border-brand-300/60 bg-brand-950 text-brand-100" : "border-line-strong bg-bg text-fg-faint",
                  )}
                >
                  {s.n}
                </span>
                <div
                  className={cn(
                    "-mt-1 self-start rounded-[10px] border p-4 pt-3 transition-[border-color,background-color] duration-500",
                    i === active ? "border-brand-300/30 bg-brand-950/40" : "border-transparent",
                  )}
                >
                  <h3
                    className={cn(
                      "text-[1.35rem] font-semibold tracking-[-0.025em] transition-colors duration-500",
                      i === active ? "text-fg" : "text-fg-muted",
                    )}
                  >
                    {s.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-fg-subtle">{s.body}</p>
                  <p className="mt-4 border-l border-brand-300/40 pl-4 text-[13.5px] leading-relaxed text-fg-faint">{s.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
