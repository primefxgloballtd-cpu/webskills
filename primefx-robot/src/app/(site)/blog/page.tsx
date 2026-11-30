import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/primitives";
import { PageHero } from "@/components/layout/page-hero";
import { posts } from "@/content/blog/posts";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Blog — Gold Trading Automation & Risk Guides",
  description:
    "Practical guides on XAUUSD position sizing, risk-to-reward, martingale and grid EAs, VPS setup, reading Myfxbook reports and using an EA on prop firm accounts.",
  path: "/blog",
  keywords: ["gold trading education", "EA guides", "XAUUSD risk management"],
});

export default function BlogPage() {
  const [featured, ...rest] = [...posts].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <>
      <PageHero
        crumbs={[{ label: "Blog", href: "/blog" }]}
        eyebrow="Resources"
        title={
          <>
            Learn the mechanics <span className="text-gradient-brand">behind the machine.</span>
          </>
        }
        lede="Plain-English guides to risk, strategy and automation for gold traders — written and reviewed by the PrimeFX team."
      />

      <section className="py-16 lg:py-24">
        <Container>
          <Link
            href={`/blog/${featured.slug}`}
            className="group grid overflow-hidden rounded-[14px] border border-line-strong bg-surface-1 transition-colors hover:border-brand-300/40 lg:grid-cols-12"
          >
            <div className="relative flex min-h-56 items-end bg-brand-950/60 p-8 lg:col-span-5">
              <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
              <div aria-hidden className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-brand-500/25 blur-[70px]" />
              <p className="relative font-mono text-[10.5px] uppercase tracking-[0.16em] text-brand-200">Latest · {featured.category}</p>
            </div>
            <div className="p-8 sm:p-10 lg:col-span-7">
              <h2 className="display-md transition-colors group-hover:text-brand-100">{featured.title}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-fg-subtle">{featured.description}</p>
              <p className="mt-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-faint">
                <time dateTime={featured.published}>{formatDate(featured.published)}</time> · {featured.readMins} min read
                <ArrowUpRight className="size-4 text-brand-200 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </p>
            </div>
          </Link>

          <ul className="mt-6 grid gap-px overflow-hidden rounded-[14px] border border-line bg-line md:grid-cols-2 xl:grid-cols-3">
            {rest.map((p) => (
              <li key={p.slug} className="bg-surface-1">
                <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col p-7 transition-colors hover:bg-surface-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-brand-200">{p.category}</p>
                  <h2 className="mt-4 text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] text-fg group-hover:text-brand-100">{p.title}</h2>
                  <p className="mt-3 flex-1 text-[14px] leading-relaxed text-fg-subtle">{p.description}</p>
                  <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-faint">
                    <time dateTime={p.published}>{formatDate(p.published)}</time> · {p.readMins} min
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
