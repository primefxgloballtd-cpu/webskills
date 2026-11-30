import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { Reveal } from "@/components/motion/reveal";
import {
  AnalysisViz,
  DisciplineViz,
  ExecutionViz,
  GoldSessionViz,
  RiskViz,
  UptimeViz,
} from "@/components/viz/feature-visuals";
import { technologyFeatures, type Feature } from "@/content/product";
import { cn } from "@/lib/utils";

const visuals: Record<Feature["id"], React.ReactNode> = {
  analysis: <AnalysisViz />,
  execution: <ExecutionViz />,
  risk: <RiskViz />,
  gold: <GoldSessionViz />,
  discipline: <DisciplineViz />,
  uptime: <UptimeViz />,
};

const layout: Record<Feature["id"], string> = {
  analysis: "lg:col-span-7",
  execution: "lg:col-span-5",
  risk: "lg:col-span-4",
  gold: "lg:col-span-4",
  discipline: "lg:col-span-4",
  uptime: "lg:col-span-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10",
};

export function TechnologyBento({ headingLevel = "h2", showLink = true }: { headingLevel?: "h1" | "h2"; showLink?: boolean }) {
  const get = (id: Feature["id"]) => technologyFeatures.find((f) => f.id === id)!;
  const order: Feature["id"][] = ["analysis", "execution", "risk", "gold", "discipline", "uptime"];

  return (
    <section id="technology" aria-labelledby="technology-title" className="relative py-24 lg:py-32">
      <Container>
        <SectionHeading
          index="02"
          eyebrow="Technology"
          as={headingLevel}
          title={<span id="technology-title">Engineered for Precision. Built for Automation.</span>}
          description="Six systems work together inside your MetaTrader 5 terminal — from reading market conditions to closing a position at its predefined exit."
          align="split"
        >
          {showLink && (
            <Link
              href="/technology"
              className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-brand-200 transition-colors hover:text-brand-100"
            >
              Explore the technology <ArrowUpRight className="size-4" />
            </Link>
          )}
        </SectionHeading>

        <div className="mt-14 grid gap-4 lg:grid-cols-12">
          {order.map((id, i) => {
            const f = get(id);
            const wide = id === "uptime";
            return (
              <Reveal
                key={id}
                as="article"
                delay={(i % 3) * 0.06}
                className={cn(
                  "group relative rounded-[12px] border border-line bg-surface-1 p-5 transition-colors duration-300 hover:border-line-strong sm:p-6",
                  layout[id],
                )}
              >
                <div className={cn(wide && "lg:col-span-7 lg:order-2")}>{visuals[id]}</div>
                <div className={cn("mt-6", wide && "lg:order-1 lg:col-span-5 lg:mt-0")}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-faint">
                    {String(i + 1).padStart(2, "0")} / {String(order.length).padStart(2, "0")}
                  </p>
                  <h3 className="mt-3 text-[1.25rem] font-semibold tracking-[-0.025em]">{f.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-fg-subtle">{f.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {f.points.map((p) => (
                      <li
                        key={p}
                        className="rounded-[5px] border border-line bg-white/[0.02] px-2 py-1 text-[11.5px] text-fg-subtle"
                      >
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
