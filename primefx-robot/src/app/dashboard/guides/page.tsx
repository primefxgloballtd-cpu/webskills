import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DashHeader } from "@/components/dashboard/shell";
import { guides } from "@/content/guides";

export default function GuidesPage() {
  return (
    <div className="space-y-8">
      <DashHeader title="Installation guides" description="Step-by-step instructions for MetaTrader 5, VPS setup and risk settings." />
      <ol className="grid gap-4 md:grid-cols-2">
        {guides.map((g, i) => (
          <li key={g.slug}>
            <Link
              href={`/dashboard/guides/${g.slug}`}
              className="group flex h-full flex-col rounded-[12px] border border-line bg-surface-1 p-6 transition-colors hover:border-brand-300/40"
            >
              <span className="font-mono text-[11px] text-brand-300">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-3 text-[16px] font-semibold text-fg group-hover:text-brand-100">{g.title}</span>
              <span className="mt-2 flex-1 text-[13.5px] text-fg-subtle">{g.summary}</span>
              <span className="mt-5 inline-flex items-center gap-1 text-[12.5px] text-fg-faint">
                {g.minutes} min read <ArrowUpRight className="size-3.5 text-brand-200" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
