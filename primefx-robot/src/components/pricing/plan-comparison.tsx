import { Check, Minus } from "lucide-react";
import { type Plan, describeDuration, equivalentMonthlyCents } from "@/lib/plans";
import { cn, formatCents } from "@/lib/utils";

type Cell = string | boolean;

export function PlanComparison({ plans }: { plans: Plan[] }) {
  const rows: { label: string; value: (p: Plan) => Cell }[] = [
    { label: "Price", value: (p) => `${formatCents(p.priceCents, p.currency.toUpperCase())} ${p.billingLabel}` },
    { label: "Licence duration", value: (p) => describeDuration(p) },
    {
      label: "Equivalent monthly cost",
      value: (p) => {
        const c = equivalentMonthlyCents(p);
        return c === null ? "One-time payment" : `${formatCents(c, p.currency.toUpperCase())} / month`;
      },
    },
    { label: "Trading accounts", value: (p) => `Up to ${p.maxAccounts}` },
    { label: "Installation assistance", value: () => true },
    { label: "Configuration & optimisation", value: () => true },
    { label: "VPS hosting included", value: (p) => (p.vpsMonths > 0 ? `${p.vpsMonths} months` : false) },
    { label: "EA files included", value: (p) => p.includesEaFiles },
    { label: "Support", value: (p) => (p.prioritySupport ? "Priority" : "Standard") },
  ];

  return (
    <div className="overflow-x-auto rounded-[12px] border border-line-strong">
      <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
        <caption className="sr-only">Detailed comparison of PrimeFX Robot licence plans</caption>
        <thead>
          <tr className="border-b border-line-strong bg-surface-1">
            <th scope="col" className="px-6 py-5 font-mono text-[10.5px] font-normal uppercase tracking-[0.16em] text-fg-faint">
              Plan details
            </th>
            {plans.map((p) => (
              <th key={p.id} scope="col" className={cn("px-6 py-5 text-[15px] font-semibold text-fg", p.highlighted && "bg-brand-950/60")}>
                {p.name}
                {p.badge && <span className="ml-2 font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-brand-200">{p.badge}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.label} className={i < rows.length - 1 ? "border-b border-line" : undefined}>
              <th scope="row" className="bg-surface-1/50 px-6 py-4 font-normal text-fg-subtle">
                {r.label}
              </th>
              {plans.map((p) => {
                const v = r.value(p);
                return (
                  <td key={p.id} className={cn("px-6 py-4 text-fg-muted", p.highlighted && "bg-brand-950/25")}>
                    {v === true ? (
                      <Check className="size-4 text-brand-300" aria-label="Included" />
                    ) : v === false ? (
                      <Minus className="size-4 text-fg-faint" aria-label="Not included" />
                    ) : (
                      v
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
