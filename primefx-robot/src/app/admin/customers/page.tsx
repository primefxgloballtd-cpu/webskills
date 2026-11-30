import { Badge } from "@/components/ui/badge";
import { Input, Label, NativeSelect } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { adminClient, emailMap } from "@/lib/admin-data";
import type { Licence, TradingAccount, VpsInstance } from "@/lib/dashboard";
import { licenceState } from "@/lib/dashboard";
import { formatDate } from "@/lib/utils";
import { saveVps, updateAccountStatus, updateLicence } from "../actions";

type LicenceRow = Licence & { user_id: string };
type AccountRow = TradingAccount & { user_id: string };
type VpsRow = VpsInstance & { user_id: string };

export default async function AdminCustomersPage() {
  const supabase = await adminClient();
  const [{ data: lic }, { data: acc }, { data: vps }] = await Promise.all([
    supabase.from("licences").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("trading_accounts").select("*").order("created_at", { ascending: false }),
    supabase.from("vps_instances").select("*").order("created_at", { ascending: false }),
  ]);
  const licences = (lic ?? []) as LicenceRow[];
  const accounts = (acc ?? []) as AccountRow[];
  const servers = (vps ?? []) as VpsRow[];
  const people = await emailMap([...licences.map((l) => l.user_id), ...servers.map((v) => v.user_id)]);

  return (
    <div className="space-y-8">
      <DashHeader title="Customers & licences" description="Manage installation progress, licence status, trading-account connections and VPS details." />
      {licences.length === 0 && <p className="text-[14px] text-fg-subtle">No licences yet. They are created automatically from paid Stripe orders.</p>}
      {licences.map((l) => {
        const who = people.get(l.user_id);
        const st = licenceState(l);
        const accs = accounts.filter((a) => a.licence_id === l.id);
        const lvps = servers.filter((v) => v.licence_id === l.id);
        return (
          <DashCard
            key={l.id}
            title={`${who?.name ?? "Client"} · ${who?.email ?? l.user_id}`}
            action={
              <span className="flex items-center gap-2">
                <Badge>{l.plan_id}</Badge>
                <Badge tone={st.tone}>{st.label}</Badge>
              </span>
            }
          >
            <div className="grid gap-6 xl:grid-cols-2">
              <ActionForm action={updateLicence} submitLabel="Update licence" variant="secondary">
                <input type="hidden" name="id" value={l.id} />
                <p className="font-mono text-[11.5px] text-fg-faint">
                  {l.licence_key} · created {formatDate(l.created_at)}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <Label htmlFor={`st-${l.id}`}>Status</Label>
                    <div className="mt-2">
                      <NativeSelect id={`st-${l.id}`} name="status" defaultValue={l.status}>
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                        <option value="cancelled">Cancelled</option>
                      </NativeSelect>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor={`setup-${l.id}`}>Installation</Label>
                    <div className="mt-2">
                      <NativeSelect id={`setup-${l.id}`} name="setup_status" defaultValue={l.setup_status}>
                        <option value="awaiting_setup">Awaiting</option>
                        <option value="in_progress">In progress</option>
                        <option value="completed">Completed</option>
                      </NativeSelect>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor={`exp-${l.id}`}>Expires (blank = lifetime)</Label>
                    <Input id={`exp-${l.id}`} name="expires_at" type="date" defaultValue={l.expires_at?.slice(0, 10) ?? ""} className="mt-2" />
                  </div>
                </div>
              </ActionForm>

              <div className="space-y-4">
                <div>
                  <p className="text-[13px] font-medium text-fg">
                    Trading accounts ({accs.length}/{l.max_accounts})
                  </p>
                  {accs.length === 0 ? (
                    <p className="mt-2 text-[13px] text-fg-faint">None added yet.</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-line rounded-[8px] border border-line">
                      {accs.map((a) => (
                        <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 text-[13px]">
                          <span>
                            <span className="font-mono text-fg">{a.login}</span>{" "}
                            <span className="text-fg-faint">
                              {a.broker} · {a.server} · {a.account_type}
                            </span>
                          </span>
                          <form action={updateAccountStatus} className="flex items-center gap-2">
                            <input type="hidden" name="id" value={a.id} />
                            <select
                              name="status"
                              defaultValue={a.status}
                              aria-label={`Status for account ${a.login}`}
                              className="rounded-[6px] border border-line-strong bg-surface-2 px-2 py-1 text-[12.5px] text-fg"
                            >
                              <option value="pending">Pending</option>
                              <option value="connected">Connected</option>
                              <option value="paused">Paused</option>
                              <option value="disconnected">Disconnected</option>
                            </select>
                            <button type="submit" className="rounded-[6px] border border-line-strong px-2 py-1 text-[12px] text-fg-subtle hover:text-fg">
                              Set
                            </button>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {lvps.map((v) => (
                  <ActionForm key={v.id} action={saveVps} submitLabel="Save VPS" variant="secondary">
                    <input type="hidden" name="id" value={v.id} />
                    <p className="text-[13px] font-medium text-fg">VPS</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Input name="provider" placeholder="Provider" defaultValue={v.provider ?? ""} aria-label="Provider" />
                      <Input name="region" placeholder="Region" defaultValue={v.region ?? ""} aria-label="Region" />
                      <Input name="spec" placeholder="Spec" defaultValue={v.spec ?? ""} aria-label="Specification" />
                      <Input name="hostname" placeholder="Display name" defaultValue={v.hostname ?? ""} aria-label="Display name" />
                      <NativeSelect name="status" defaultValue={v.status} aria-label="VPS status">
                        <option value="provisioning">Provisioning</option>
                        <option value="running">Running</option>
                        <option value="stopped">Stopped</option>
                        <option value="expired">Expired</option>
                      </NativeSelect>
                      <Input name="expires_at" type="date" defaultValue={v.expires_at?.slice(0, 10) ?? ""} aria-label="Hosting until" />
                    </div>
                  </ActionForm>
                ))}
              </div>
            </div>
          </DashCard>
        );
      })}
    </div>
  );
}
