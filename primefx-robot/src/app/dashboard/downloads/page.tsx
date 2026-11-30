import Link from "next/link";
import { Download, FileDown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashHeader, EmptyState } from "@/components/dashboard/shell";
import { getEaFiles, getLicences, licenceState } from "@/lib/dashboard";
import { formatDate } from "@/lib/utils";

export default async function DownloadsPage() {
  const [licences, files] = await Promise.all([getLicences(), getEaFiles()]);
  const entitled = licences.some((l) => l.includes_ea_files && licenceState(l).label === "Active");

  return (
    <div className="space-y-8">
      <DashHeader title="Downloads" description="Authorised EA files for licences that include them." />
      {!entitled ? (
        <EmptyState
          icon={<Lock className="size-8" />}
          title="EA files aren't included with your current licence"
          body="On Starter and Pro, our team installs PrimeFX Robot for you. The Elite licence includes the EA files for your own installations."
          action={
            <Button asChild>
              <Link href="/pricing">Compare plans</Link>
            </Button>
          }
        />
      ) : files.length === 0 ? (
        <EmptyState icon={<FileDown className="size-8" />} title="No files published yet" body="Your files will appear here as soon as our team publishes the current release." />
      ) : (
        <ul className="divide-y divide-line rounded-[12px] border border-line bg-surface-1">
          {files.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="text-[15px] font-medium text-fg">
                  {f.name} <span className="font-mono text-[12px] text-fg-subtle">v{f.version}</span>
                </p>
                <p className="mt-1 text-[12.5px] text-fg-faint">
                  {f.platform} · released {formatDate(f.released_at)}
                </p>
                {f.release_notes && <p className="mt-2 max-w-xl text-[13px] text-fg-subtle">{f.release_notes}</p>}
              </div>
              <Button asChild variant="secondary">
                <a href={`/api/downloads/${f.id}`} rel="nofollow">
                  <Download className="size-4" /> Download
                </a>
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[12.5px] leading-relaxed text-fg-faint">
        Download links are generated for your account and expire after 60 seconds. EA files are licensed to you personally — do
        not share or redistribute them.
      </p>
    </div>
  );
}
