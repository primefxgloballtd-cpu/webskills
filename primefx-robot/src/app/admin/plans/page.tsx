import { Checkbox, Input, Label, Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { adminClient } from "@/lib/admin-data";
import { mapPlanRow, type Plan } from "@/lib/plans";
import { savePlan } from "../actions";

export default async function AdminPlansPage() {
  const supabase = await adminClient();
  const { data } = await supabase.from("plans").select("*").order("sort_order");
  const plans = (data ?? []).map(mapPlanRow).filter((p): p is Plan => p !== null);

  return (
    <div className="space-y-8">
      <DashHeader
        title="Plans & pricing"
        description="Edit prices, durations and package benefits. Changes apply immediately to the pricing pages, comparison table and Stripe checkout."
      />
      {plans.map((p) => (
        <DashCard key={p.id} title={`${p.name} · id: ${p.id}`}>
          <ActionForm action={savePlan} submitLabel={`Save ${p.name}`}>
            <input type="hidden" name="id" value={p.id} />
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor={`${p.id}-name`}>Name</Label>
                <Input id={`${p.id}-name`} name="name" defaultValue={p.name} required className="mt-2" />
              </div>
              <div>
                <Label htmlFor={`${p.id}-price`}>Price (USD)</Label>
                <Input id={`${p.id}-price`} name="price" type="number" step="0.01" min="0" defaultValue={(p.priceCents / 100).toFixed(2)} required className="mt-2 font-mono" />
              </div>
              <div>
                <Label htmlFor={`${p.id}-billing`}>Billing label</Label>
                <Input id={`${p.id}-billing`} name="billing_label" defaultValue={p.billingLabel} required className="mt-2" placeholder="/month, /3 months, lifetime" />
              </div>
              <div>
                <Label htmlFor={`${p.id}-duration`}>Licence length (days, blank = lifetime)</Label>
                <Input id={`${p.id}-duration`} name="duration_days" type="number" min="1" defaultValue={p.durationDays ?? ""} className="mt-2 font-mono" />
              </div>
              <div>
                <Label htmlFor={`${p.id}-accounts`}>Max trading accounts</Label>
                <Input id={`${p.id}-accounts`} name="max_accounts" type="number" min="1" defaultValue={p.maxAccounts} className="mt-2 font-mono" />
              </div>
              <div>
                <Label htmlFor={`${p.id}-vps`}>VPS months included</Label>
                <Input id={`${p.id}-vps`} name="vps_months" type="number" min="0" defaultValue={p.vpsMonths} className="mt-2 font-mono" />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor={`${p.id}-tagline`}>Tagline</Label>
                <Input id={`${p.id}-tagline`} name="tagline" defaultValue={p.tagline} className="mt-2" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor={`${p.id}-badge`}>Badge</Label>
                  <Input id={`${p.id}-badge`} name="badge" defaultValue={p.badge ?? ""} className="mt-2" />
                </div>
                <div>
                  <Label htmlFor={`${p.id}-sort`}>Order</Label>
                  <Input id={`${p.id}-sort`} name="sort_order" type="number" defaultValue={p.sortOrder} className="mt-2 font-mono" />
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor={`${p.id}-features`}>Package benefits (one per line)</Label>
              <Textarea id={`${p.id}-features`} name="features" defaultValue={p.features.join("\n")} rows={6} className="mt-2" />
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] text-fg-muted">
              {(
                [
                  ["includes_ea_files", "EA files included", p.includesEaFiles],
                  ["priority_support", "Priority support", p.prioritySupport],
                  ["highlighted", "Highlight as best value", p.highlighted],
                  ["active", "Available for sale", p.active],
                ] as const
              ).map(([name, label, checked]) => (
                <label key={name} className="flex items-center gap-2.5">
                  <Checkbox name={name} defaultChecked={checked} /> {label}
                </label>
              ))}
            </div>
          </ActionForm>
        </DashCard>
      ))}
      {plans.length === 0 && <p className="text-[14px] text-fg-subtle">No plans found. Run the database migration to seed the default plans.</p>}
    </div>
  );
}
