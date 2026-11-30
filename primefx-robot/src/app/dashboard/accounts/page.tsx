import Link from "next/link";
import { ShieldAlert, Trash2, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader, EmptyState } from "@/components/dashboard/shell";
import { getAccounts, getLicences, licenceState } from "@/lib/dashboard";
import { getPlans } from "@/lib/plans";
import { addTradingAccount, removeTradingAccount } from "../actions";

const STATUS_TONE = { pending: "warn", connected: "up", paused: "neutral", disconnected: "down" } as const;

export default async function AccountsPage() {
  const [accounts, licences, plans] = await Promise.all([getAccounts(), getLicences(), getPlans()]);
  const current = licences.filter((l) => licenceState(l).label === "Active");
  const planName = (id: string) => plans.find((p) => p.id === id)?.name ?? id;
  const withRoom = current.filter((l) => accounts.filter((a) => a.licence_id === l.id).length < l.max_accounts);

  return (
    <div className="space-y-8">
      <DashHeader title="Trading accounts" description="The MetaTrader 5 accounts PrimeFX Robot is installed on, or will be." />

      {accounts.length === 0 ? (
        <EmptyState icon={<Wallet className="size-8" />} title="No trading accounts linked yet" body="Add the MT5 account you want PrimeFX Robot installed on. Our team will confirm the connection." />
      ) : (
        <div className="overflow-x-auto rounded-[12px] border border-line">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="bg-surface-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-faint">
              <tr>
                <th className="px-5 py-3 font-normal">Account</th>
                <th className="px-5 py-3 font-normal">Broker · server</th>
                <th className="px-5 py-3 font-normal">Type</th>
                <th className="px-5 py-3 font-normal">Licence</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {accounts.map((a) => {
                const lic = licences.find((l) => l.id === a.licence_id);
                return (
                  <tr key={a.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-fg">{a.login}</p>
                      {a.label && <p className="text-[12px] text-fg-faint">{a.label}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-fg-muted">
                      {a.broker}
                      <span className="block text-[12px] text-fg-faint">{a.server}</span>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-fg-muted">{a.account_type}</td>
                    <td className="px-5 py-3.5 text-fg-muted">{lic ? planName(lic.plan_id) : "—"}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={STATUS_TONE[a.status]}>{a.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {a.status === "pending" && (
                        <form action={removeTradingAccount}>
                          <input type="hidden" name="id" value={a.id} />
                          <Button type="submit" variant="ghost" size="icon-sm" aria-label={`Remove account ${a.login}`}>
                            <Trash2 className="size-4" />
                          </Button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <DashCard title="Add a trading account" className="lg:col-span-7">
          {withRoom.length === 0 ? (
            <p className="text-[13.5px] text-fg-subtle">
              {current.length === 0 ? (
                <>
                  You need an active licence to add accounts.{" "}
                  <Link href="/pricing" className="text-brand-200">
                    View plans
                  </Link>
                </>
              ) : (
                <>
                  All your licences are at their account limit.{" "}
                  <Link href="/pricing" className="text-brand-200">
                    Upgrade for more accounts
                  </Link>
                </>
              )}
            </p>
          ) : (
            <ActionForm action={addTradingAccount} submitLabel="Add account" pendingLabel="Adding…" resetOnSuccess>
              <div>
                <Label htmlFor="licenceId">Licence</Label>
                <div className="mt-2">
                  <NativeSelect id="licenceId" name="licenceId" required>
                    {withRoom.map((l) => (
                      <option key={l.id} value={l.id}>
                        {planName(l.plan_id)} — {accounts.filter((a) => a.licence_id === l.id).length}/{l.max_accounts} used
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="broker">Broker</Label>
                  <Input id="broker" name="broker" required placeholder="e.g. IC Markets" className="mt-2" />
                </div>
                <div>
                  <Label htmlFor="server">MT5 server</Label>
                  <Input id="server" name="server" required placeholder="e.g. ICMarketsSC-MT5" className="mt-2" />
                </div>
                <div>
                  <Label htmlFor="login">MT5 login (account number)</Label>
                  <Input id="login" name="login" inputMode="numeric" required className="mt-2 font-mono" />
                </div>
                <div>
                  <Label htmlFor="accountType">Account type</Label>
                  <div className="mt-2">
                    <NativeSelect id="accountType" name="accountType" defaultValue="live">
                      <option value="live">Live</option>
                      <option value="demo">Demo</option>
                      <option value="prop">Prop firm</option>
                    </NativeSelect>
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="label">Label (optional)</Label>
                <Input id="label" name="label" placeholder="e.g. Main account" className="mt-2" />
              </div>
            </ActionForm>
          )}
        </DashCard>
        <div className="flex gap-4 rounded-[12px] border border-warn/25 bg-warn/[0.05] p-5 lg:col-span-5">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warn" />
          <div className="text-[13.5px] leading-relaxed text-fg-subtle">
            <p className="font-medium text-fg">Never enter a password here.</p>
            <p className="mt-2">
              We only store your account number, broker and server. Our technical team will arrange secure access with you
              directly during installation, and will never ask for withdrawal permissions or banking details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
