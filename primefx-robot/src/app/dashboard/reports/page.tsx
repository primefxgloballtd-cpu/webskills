import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DashHeader } from "@/components/dashboard/shell";
import { PerformanceDashboard } from "@/components/performance/performance-dashboard";
import { VerifyPanel } from "@/components/performance/verify-panel";
import { getPerformanceReport } from "@/lib/performance";

export default async function ReportsPage() {
  const report = await getPerformanceReport();
  return (
    <div className="space-y-8">
      <DashHeader
        title="Performance reports"
        description="The verified PrimeFX Robot record, sourced from Myfxbook. Your own account's results depend on your broker and settings."
        actions={
          <Link href="/performance#methodology" className="inline-flex items-center gap-1 text-[13px] text-brand-200 hover:text-brand-100">
            Methodology <ArrowUpRight className="size-3.5" />
          </Link>
        }
      />
      {report ? <PerformanceDashboard report={report} /> : <VerifyPanel />}
    </div>
  );
}
