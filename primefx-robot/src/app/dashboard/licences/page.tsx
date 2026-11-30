import Link from "next/link";
import { KeyRound, RefreshCw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SecretValue } from "@/components/dashboard/copy-button";
import { DashHeader, EmptyState } from "@/components/dashboard/shell";
import { getAccounts, getLicences, licenceState, maskKey, SETUP_LABEL } from "@/lib/dashboard";
import { getPlans } from "@/lib/plans";
import { formatDate } from "@/lib/utils";

export default async function LicencesPage() {
  const [licences, accounts, plans] = await Promise.all([getLicences(), getAccounts(), getPlans()]);
  const plan = (id: string) => plans.find((p) => p.id === id);
  const elite = plans.find((p) => p.durationDays === null);

  return (
    <div className="space-y-8">
      <DashHeader title="Licences" description="Your PrimeFX Robot licences, keys, limits and renewal options." />
      {licences.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="size-8" />}
          title="No licences yet"
          body="Licences appear here automatically once Stripe confirms your payment."
          action={
            <Button asChild>
              <Link href="/pricing">View plans</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {licences.map((l) => {
            const p = plan(l.plan_id);
            const st = licenceState(l);
            const used = accounts.filter((a) => a.licence_id === l.id).length;
            return (
              <li key={l.id} className="rounded-[12px] border border-line bg-surface-1">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="flex items-center gap-3">
                    <p className="text-[15.5px] font-semibold text-fg">{p?.name ?? l.plan_id}</p>
                    <Badge tone={st.tone}>{st.label}</Badge>
                    <Badge>{SETUP_LABEL[l.setup_status]}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {l.expires_at && p && (
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/checkout?plan=${p.id}&renew=${l.id}`}>
                          <RefreshCw className="size-3.5" /> Renew
                        </Link>
                      </Button>
                    )}
                    {elite && p && p.id !== elite.id && (
                      <Button asChild size="sm">
                        <Link href={`/checkout?plan=${elite.id}`}>
                          <Sparkles className="size-3.5" /> Upgrade to {elite.name}
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
                <dl className="grid gap-x-6 gap-y-4 px-5 py-5 text-[13.5px] sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-fg-faint">Licence key</dt>
                    <dd className="mt-1.5">
                      <SecretValue value={l.licence_key} masked={maskKey(l.licence_key)} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-fg-faint">Valid from</dt>
                    <dd className="mt-1.5 text-fg">{formatDate(l.starts_at)}</dd>
                  </div>
                  <div>
                    <dt className="text-fg-faint">Expires</dt>
                    <dd className="mt-1.5 text-fg">{l.expires_at ? formatDate(l.expires_at) : "Never (lifetime)"}</dd>
                  </div>
                  <div>
                    <dt className="text-fg-faint">Trading accounts</dt>
                    <dd className="mt-1.5 text-fg">
                      {used} of {l.max_accounts} used{" "}
                      {used < l.max_accounts && st.label === "Active" && (
                        <Link href="/dashboard/accounts" className="ml-1 text-brand-200 hover:text-brand-100">
                          Add →
                        </Link>
                      )}
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-[12.5px] leading-relaxed text-fg-faint">
        Renewing extends a time-limited licence from its current expiry date (or from today if it has already expired). Keep
        your licence key private — it identifies your licence to our support team.
      </p>
    </div>
  );
}
