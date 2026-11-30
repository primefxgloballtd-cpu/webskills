import { Badge } from "@/components/ui/badge";
import { Checkbox, Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { adminClient } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";
import { createTestimonial, toggleTestimonial } from "../actions";

export default async function AdminTestimonialsPage() {
  const supabase = await adminClient();
  const { data } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
  const items = data ?? [];
  return (
    <div className="space-y-8">
      <DashHeader
        title="Reviews"
        description="Only add genuine feedback from verified clients. A review is shown publicly only when it is approved AND the client's consent to publish is recorded."
      />
      <DashCard title={`All reviews (${items.length})`}>
        <ul className="divide-y divide-line">
          {items.map((t) => (
            <li key={t.id} className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div className="max-w-2xl">
                <p className="text-[14px] text-fg">
                  {t.author_name} {t.author_location && <span className="text-fg-faint">· {t.author_location}</span>}
                </p>
                <p className="mt-1 text-[13px] text-fg-subtle">&ldquo;{t.body}&rdquo;</p>
                <p className="mt-2 flex flex-wrap gap-2">
                  <Badge>{t.source}</Badge>
                  {t.verified_customer && <Badge tone="up">Verified client</Badge>}
                  <Badge tone={t.consent_obtained ? "up" : "warn"}>{t.consent_obtained ? "Consent recorded" : "No consent"}</Badge>
                  <span className="text-[12px] text-fg-faint">added {formatDate(t.created_at)}</span>
                </p>
              </div>
              <form action={toggleTestimonial} className="flex items-center gap-3">
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="approved" value={t.approved ? "false" : "true"} />
                <Badge tone={t.approved ? "up" : "neutral"}>{t.approved ? "Published" : "Hidden"}</Badge>
                <button
                  type="submit"
                  disabled={!t.approved && !t.consent_obtained}
                  className="rounded-[6px] border border-line-strong px-2.5 py-1 text-[12px] text-fg-subtle hover:text-fg disabled:opacity-40"
                >
                  {t.approved ? "Unpublish" : "Approve"}
                </button>
              </form>
            </li>
          ))}
          {items.length === 0 && <li className="text-[13.5px] text-fg-faint">No reviews yet.</li>}
        </ul>
      </DashCard>
      <DashCard title="Add a review">
        <ActionForm action={createTestimonial} submitLabel="Save review" resetOnSuccess>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="author_name">Client name (as they agreed to be shown)</Label>
              <Input id="author_name" name="author_name" required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="author_location">Location (optional)</Label>
              <Input id="author_location" name="author_location" className="mt-2" />
            </div>
            <div>
              <Label htmlFor="rating">Rating given by the client (optional)</Label>
              <div className="mt-2">
                <NativeSelect id="rating" name="rating" defaultValue="">
                  <option value="">No rating</option>
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} / 5
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>
            <div>
              <Label htmlFor="source">Source</Label>
              <div className="mt-2">
                <NativeSelect id="source" name="source" defaultValue="direct">
                  <option value="direct">Direct (email / ticket)</option>
                  <option value="trustpilot">Trustpilot</option>
                  <option value="google">Google</option>
                  <option value="myfxbook">Myfxbook</option>
                  <option value="other">Other</option>
                </NativeSelect>
              </div>
            </div>
            <div>
              <Label htmlFor="source_url">Source URL (optional)</Label>
              <Input id="source_url" name="source_url" type="url" className="mt-2" />
            </div>
            <div>
              <Label htmlFor="screenshot_url">Approved screenshot URL (optional)</Label>
              <Input id="screenshot_url" name="screenshot_url" type="url" className="mt-2" />
            </div>
          </div>
          <div>
            <Label htmlFor="body">Review text (verbatim)</Label>
            <Textarea id="body" name="body" rows={4} required className="mt-2" />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] text-fg-muted">
            <label className="flex items-center gap-2.5">
              <Checkbox name="verified_customer" /> Verified PrimeFX Robot client
            </label>
            <label className="flex items-center gap-2.5">
              <Checkbox name="consent_obtained" /> Written consent to publish recorded
            </label>
            <label className="flex items-center gap-2.5">
              <Checkbox name="approved" /> Publish now
            </label>
          </div>
        </ActionForm>
      </DashCard>
    </div>
  );
}
