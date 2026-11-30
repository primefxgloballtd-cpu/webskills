import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { getPlans } from "@/lib/plans";

export async function PricingSection({ headingLevel = "h2", showCompareLink = true }: { headingLevel?: "h1" | "h2"; showCompareLink?: boolean }) {
  const plans = await getPlans();
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative overflow-hidden py-24 lg:py-32">
      <div
        aria-hidden
        className="absolute left-1/2 top-40 -z-10 h-[36rem] w-[60rem] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgb(125_38_182/0.2),transparent_65%)]"
      />
      <Container>
        <SectionHeading
          index="10"
          eyebrow="Pricing"
          as={headingLevel}
          title={<span id="pricing-title">Choose Your PrimeFX Robot Licence.</span>}
          description="Every plan includes installation assistance and configuration for your MetaTrader 5 account. Elite adds lifetime access, VPS hosting and multi-account use."
          align="center"
        />
        <div className="mt-16">
          <PricingCards plans={plans} />
        </div>
        {showCompareLink && (
          <p className="mt-6 text-center">
            <Link href="/pricing#compare" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-brand-200 hover:text-brand-100">
              Compare plans in detail <ArrowUpRight className="size-4" />
            </Link>
          </p>
        )}
      </Container>
    </section>
  );
}
