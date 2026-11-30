import Link from "next/link";
import { ArrowRight, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/primitives";
import { HeroTerminal } from "@/components/viz/hero-terminal";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden pb-24 pt-28 sm:pt-32 lg:pb-32 lg:pt-40">
      {/* Background: engineering grid + violet key light */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-radial opacity-70" />
      <div
        aria-hidden
        className="absolute left-1/2 top-[-18rem] -z-10 h-[42rem] w-[72rem] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgb(125_38_182/0.28),transparent_62%)]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-line-strong to-transparent" />

      <Container className="grid items-center gap-y-20 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-6 xl:col-span-6">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-brand-300/25 bg-brand-600/10 py-1.5 pl-2 pr-3.5">
            <span className="rounded-full bg-brand-600 px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-white">
              MT5
            </span>
            <span className="eyebrow text-brand-100">Next-generation algorithmic trading</span>
          </p>

          <h1 id="hero-title" className="display-hero mt-8">
            Trading.
            <br />
            <span className="text-gradient-brand">Reengineered.</span>
          </h1>

          <p className="mt-8 font-display text-[1.3rem] font-medium leading-snug tracking-[-0.02em] text-fg sm:text-[1.5rem]">
            Precision in Every Trade. Automation at Every Step.
          </p>
          <p className="lede mt-4 max-w-[34rem]">
            Experience automated gold trading with PrimeFX Robot. Built to identify market opportunities, execute
            predefined strategies and manage trades automatically with configurable risk controls.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/pricing">
                Get PrimeFX Robot
                <ArrowRight className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/performance">
                <LineChart className="size-4 text-brand-200" />
                Explore Live Performance
              </Link>
            </Button>
          </div>

          <dl className="mt-14 grid max-w-[34rem] grid-cols-3 divide-x divide-line border-y border-line">
            {[
              ["Platform", "MetaTrader 5"],
              ["Instrument", "XAUUSD"],
              ["Per trade", "1 SL · 1 TP"],
            ].map(([k, v]) => (
              <div key={k} className="px-4 py-4 first:pl-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-faint">{k}</dt>
                <dd className="mt-1.5 text-[14px] font-medium text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6 xl:col-span-6">
          <HeroTerminal className="mx-auto max-w-[640px] lg:ml-auto" />
          <p className="mx-auto mt-6 max-w-[640px] text-center text-[11.5px] leading-relaxed text-fg-faint md:mt-16 lg:ml-auto lg:text-right">
            Illustrative simulation of the execution workflow. Not live market data, and not trading results.
          </p>
        </div>
      </Container>
    </section>
  );
}
