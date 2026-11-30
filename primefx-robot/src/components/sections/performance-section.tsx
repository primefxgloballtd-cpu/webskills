import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { PerformanceDashboard } from "@/components/performance/performance-dashboard";
import { VerifyPanel } from "@/components/performance/verify-panel";
import { getPerformanceReport } from "@/lib/performance";

export async function PerformanceSection({
  headingLevel = "h2",
  showLink = true,
  compact = false,
}: {
  headingLevel?: "h1" | "h2";
  showLink?: boolean;
  compact?: boolean;
}) {
  const report = await getPerformanceReport();
  return (
    <section id="performance" aria-labelledby="performance-title" className="relative py-24 lg:py-32">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgb(75_22_110/0.35),transparent_70%)]"
      />
      <Container>
        <SectionHeading
          index="03"
          eyebrow="Verified performance"
          as={headingLevel}
          title={<span id="performance-title">Performance You Can Verify.</span>}
          description="Every figure on this site traces back to an independent Myfxbook record. Use the timeframe filters, then check the source yourself."
          align="split"
        >
          {showLink && (
            <Link
              href="/performance"
              className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-brand-200 transition-colors hover:text-brand-100"
            >
              Read the performance methodology <ArrowUpRight className="size-4" />
            </Link>
          )}
        </SectionHeading>
        <div className="mt-14">{report ? <PerformanceDashboard report={report} compact={compact} /> : <VerifyPanel />}</div>
      </Container>
    </section>
  );
}
