import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DashHeader } from "@/components/dashboard/shell";
import { getGuide, guides } from "@/content/guides";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export default async function GuidePage(props: PageProps<"/dashboard/guides/[slug]">) {
  const { slug } = await props.params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const { Body } = guide;
  return (
    <div className="space-y-8">
      <Link href="/dashboard/guides" className="inline-flex items-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg">
        <ArrowLeft className="size-4" /> All guides
      </Link>
      <DashHeader title={guide.title} description={guide.summary} />
      <article className="prose-pfx">
        <Body />
      </article>
    </div>
  );
}
