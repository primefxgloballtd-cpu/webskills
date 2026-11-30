"use client";

import dynamic from "next/dynamic";
import { ChartSkeleton, WhenVisible } from "@/components/motion/when-visible";

/* Code-split, visibility-gated versions of the heavier interactive widgets. */

const StrategyChartImpl = dynamic(() => import("./strategy-chart").then((m) => m.StrategyChart), {
  ssr: false,
  loading: () => <ChartSkeleton className="aspect-[760/560]" />,
});

const RiskCalculatorImpl = dynamic(() => import("@/components/calculator/risk-calculator").then((m) => m.RiskCalculator), {
  ssr: false,
  loading: () => <ChartSkeleton className="min-h-[760px] lg:min-h-[640px]" label="Loading risk calculator" />,
});

export function LazyStrategyChart() {
  return (
    <WhenVisible fallback={<ChartSkeleton className="aspect-[760/560]" />}>
      <StrategyChartImpl />
    </WhenVisible>
  );
}

export function LazyRiskCalculator() {
  return (
    <WhenVisible fallback={<ChartSkeleton className="min-h-[760px] lg:min-h-[640px]" label="Loading risk calculator" />}>
      <RiskCalculatorImpl />
    </WhenVisible>
  );
}
