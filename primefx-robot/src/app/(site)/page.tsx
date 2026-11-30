import type { Metadata } from "next";
import { Suspense } from "react";
import { ComparisonTable } from "@/components/sections/comparison-table";
import { FaqSection } from "@/components/sections/faq-section";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Onboarding } from "@/components/sections/onboarding";
import { PerformanceSection } from "@/components/sections/performance-section";
import { PricingSection } from "@/components/sections/pricing-section";
import { PropFirmSection } from "@/components/sections/prop-firm-section";
import { RiskSection } from "@/components/sections/risk-section";
import { SpecsStrip } from "@/components/sections/specs-strip";
import { StrategySection } from "@/components/sections/strategy-section";
import { TechnologyBento } from "@/components/sections/technology-bento";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "PrimeFX Robot — Automated XAUUSD Gold Trading EA for MetaTrader 5",
  description:
    "Automated gold trading for MetaTrader 5: PrimeFX Robot trades XAUUSD with one stop-loss and take-profit per trade, a 1:2 target R:R and no martingale or grid.",
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <SpecsStrip />
      <Suspense>
        <TechnologyBento />
      </Suspense>
      <Suspense>
        <PerformanceSection compact />
      </Suspense>
      <Suspense>
        <RiskSection lazy />
      </Suspense>
      <Suspense>
        <HowItWorks />
      </Suspense>
      <Suspense>
        <StrategySection />
      </Suspense>
      <Suspense>
        <PropFirmSection />
      </Suspense>
      <ComparisonTable />
      <Onboarding />
      <Suspense>
        <PricingSection />
      </Suspense>
      <Suspense>
        <TestimonialsSection />
      </Suspense>
      <Suspense>
        <FaqSection />
      </Suspense>
      <FinalCta />
    </>
  );
}
