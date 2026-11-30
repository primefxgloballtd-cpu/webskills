import Link from "next/link";
import { Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DashCard, DashHeader, EmptyState } from "@/components/dashboard/shell";
import { getVps } from "@/lib/dashboard";
import { formatDate } from "@/lib/utils";

const TONE = { provisioning: "warn", running: "up", stopped: "neutral", expired: "down" } as const;

export default async function VpsPage() {
  const vps = await getVps();
  return (
    <div className="space-y-8">
      <DashHeader title="VPS" description="Virtual servers that keep MetaTrader 5 — and PrimeFX Robot — online during market hours." />
      {vps.length === 0 ? (
        <EmptyState
          icon={<Server className="size-8" />}
          title="No PrimeFX-hosted VPS on your account"
          body={
            <>
              VPS hosting is included with the Elite plan. If you use your own VPS, see the{" "}
              <Link href="/dashboard/guides/prepare-your-vps" className="text-brand-200">
                VPS preparation guide
              </Link>
              .
            </>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {vps.map((v) => (
            <DashCard key={v.id} title={v.hostname ?? "PrimeFX VPS"} action={<Badge tone={TONE[v.status]}>{v.status}</Badge>}>
              <dl className="grid grid-cols-2 gap-4 text-[13.5px]">
                {[
                  ["Provider", v.provider ?? "Assigned on provisioning"],
                  ["Region", v.region ?? "—"],
                  ["Specification", v.spec ?? "—"],
                  ["Hosting until", v.expires_at ? formatDate(v.expires_at) : "—"],
                ].map(([k, val]) => (
                  <div key={k}>
                    <dt className="text-fg-faint">{k}</dt>
                    <dd className="mt-1 text-fg">{val}</dd>
                  </div>
                ))}
              </dl>
              {v.notes && <p className="mt-4 border-t border-line pt-4 text-[13px] text-fg-subtle">{v.notes}</p>}
            </DashCard>
          ))}
        </div>
      )}
      <p className="text-[12.5px] leading-relaxed text-fg-faint">
        Server access details are shared with you directly by our technical team and are never displayed in the browser.
      </p>
    </div>
  );
}
