import { Container, SectionHeading } from "@/components/layout/primitives";
import { RiskCalculator } from "@/components/calculator/risk-calculator";
import { LazyRiskCalculator } from "@/components/viz/lazy-widgets";

export function RiskSection({ headingLevel = "h2", lazy = false }: { headingLevel?: "h1" | "h2"; lazy?: boolean }) {
  return (
    <section id="calculator" aria-labelledby="risk-title" className="relative py-24 lg:py-32">
      <Container>
        <SectionHeading
          index="04"
          eyebrow="Risk calculator"
          as={headingLevel}
          title={<span id="risk-title">Understand Your Risk Before You Trade.</span>}
          description="Size an XAUUSD position from your balance, risk per trade and stop distance — using your broker's own contract and tick-value settings."
          align="split"
        />
        <div className="mt-14">
          {lazy ? <LazyRiskCalculator /> : <RiskCalculator />}
        </div>
      </Container>
    </section>
  );
}
