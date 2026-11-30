import Link from "next/link";
import { ArrowUpRight, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashHeader, EmptyState } from "@/components/dashboard/shell";
import { getOrders } from "@/lib/dashboard";
import { getPlans } from "@/lib/plans";
import { formatCents, formatDateTime } from "@/lib/utils";

const TONE = { pending: "warn", paid: "up", failed: "down", expired: "neutral", refunded: "neutral" } as const;

export default async function BillingPage() {
  const [orders, plans] = await Promise.all([getOrders(), getPlans()]);
  const planName = (id: string) => plans.find((p) => p.id === id)?.name ?? id;
  return (
    <div className="space-y-8">
      <DashHeader
        title="Billing"
        description="Payment history for your PrimeFX Robot licences. Card payments are processed by Stripe."
        actions={
          <Button asChild size="sm">
            <Link href="/pricing">Renew or upgrade</Link>
          </Button>
        }
      />
      {orders.length === 0 ? (
        <EmptyState icon={<CreditCard className="size-8" />} title="No payments yet" body="Completed purchases and their receipts appear here." />
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-line">
          <table className="w-full min-w-[640px] text-left text-[13.5px]">
            <thead className="bg-surface-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-faint">
              <tr>
                <th className="px-5 py-3 font-normal">Date</th>
                <th className="px-5 py-3 font-normal">Plan</th>
                <th className="px-5 py-3 font-normal">Amount</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 font-normal">Reference</th>
                <th className="px-5 py-3 font-normal">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3.5 text-fg-muted">{formatDateTime(o.paid_at ?? o.created_at)}</td>
                  <td className="px-5 py-3.5 text-fg">
                    {planName(o.plan_id)}
                    {o.renew_licence_id && <span className="ml-2 text-[11.5px] text-fg-faint">renewal</span>}
                  </td>
                  <td className="tabular px-5 py-3.5 font-mono text-fg">{formatCents(o.amount_cents, o.currency.toUpperCase())}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={TONE[o.status]}>{o.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[12px] text-fg-faint">{o.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-5 py-3.5">
                    {o.receipt_url ? (
                      <a href={o.receipt_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-200 hover:text-brand-100">
                        View <ArrowUpRight className="size-3.5" />
                      </a>
                    ) : (
                      <span className="text-fg-faint">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[12.5px] leading-relaxed text-fg-faint">
        Questions about a charge? Open a billing ticket with the reference shown above. See our{" "}
        <Link href="/refund-policy" className="underline underline-offset-4">
          refund policy
        </Link>
        .
      </p>
    </div>
  );
}
