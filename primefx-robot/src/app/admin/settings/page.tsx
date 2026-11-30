import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { adminClient } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";
import { saveReviewLinks, toggleEaFile, uploadEaFile } from "../actions";

export default async function AdminSettingsPage() {
  const supabase = await adminClient();
  const [{ data: setting }, { data: files }] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", "review_links").maybeSingle(),
    supabase.from("ea_files").select("*").order("released_at", { ascending: false }),
  ]);
  const links = Array.isArray(setting?.value) ? (setting.value as { label: string; url: string }[]) : [];

  return (
    <div className="space-y-8">
      <DashHeader title="Settings & EA files" description="Third-party review links and the EA files available to entitled clients." />

      <DashCard title="Third-party review profiles">
        <ActionForm action={saveReviewLinks} submitLabel="Save links">
          <div>
            <Label htmlFor="links">One per line: Label | https://url</Label>
            <Textarea
              id="links"
              name="links"
              rows={4}
              className="mt-2 font-mono text-[12.5px]"
              defaultValue={links.map((l) => `${l.label} | ${l.url}`).join("\n")}
              placeholder="Trustpilot | https://www.trustpilot.com/review/your-domain"
            />
            <p className="mt-1.5 text-[12px] text-fg-faint">Shown on the reviews section. Only add profiles that genuinely exist.</p>
          </div>
        </ActionForm>
      </DashCard>

      <DashCard title="EA files">
        <ul className="mb-6 divide-y divide-line">
          {(files ?? []).map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0">
              <div>
                <p className="text-[14px] text-fg">
                  {f.name} <span className="font-mono text-[12px] text-fg-subtle">v{f.version}</span>
                </p>
                <p className="text-[12px] text-fg-faint">
                  {f.storage_path} · {formatDate(f.released_at)}
                </p>
              </div>
              <form action={toggleEaFile} className="flex items-center gap-3">
                <input type="hidden" name="id" value={f.id} />
                <input type="hidden" name="active" value={f.active ? "false" : "true"} />
                <Badge tone={f.active ? "up" : "neutral"}>{f.active ? "Available" : "Hidden"}</Badge>
                <button type="submit" className="rounded-[6px] border border-line-strong px-2.5 py-1 text-[12px] text-fg-subtle hover:text-fg">
                  {f.active ? "Hide" : "Make available"}
                </button>
              </form>
            </li>
          ))}
          {(files ?? []).length === 0 && <li className="text-[13.5px] text-fg-faint">No files uploaded.</li>}
        </ul>
        <ActionForm action={uploadEaFile} submitLabel="Upload file" pendingLabel="Uploading…" resetOnSuccess>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="ea-name">Name</Label>
              <Input id="ea-name" name="name" defaultValue="PrimeFX Robot" required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="ea-version">Version</Label>
              <Input id="ea-version" name="version" required placeholder="1.0.0" className="mt-2 font-mono" />
            </div>
            <div>
              <Label htmlFor="ea-file">File (.ex5, .zip, .set, .pdf — max 20 MB)</Label>
              <Input id="ea-file" name="file" type="file" required className="mt-2 py-2 file:mr-3 file:rounded-[6px] file:border-0 file:bg-surface-4 file:px-2 file:py-1 file:text-fg" />
            </div>
          </div>
          <div>
            <Label htmlFor="release_notes">Release notes</Label>
            <Textarea id="release_notes" name="release_notes" rows={3} className="mt-2" />
          </div>
        </ActionForm>
      </DashCard>
    </div>
  );
}
