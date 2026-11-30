import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/primitives";
import { CtaBand } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { getPost, posts } from "@/content/blog/posts";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";
import { formatDate } from "@/lib/utils";

/** Every article is prerendered from generateStaticParams; unknown slugs 404, so the route may block. */
export const instant = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.seoTitle ?? post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.published,
    modifiedTime: post.updated,
  });
}

export default async function PostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const { Body } = post;

  return (
    <>
      <article className="relative pb-10 pt-28 sm:pt-32 lg:pt-36">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[30rem] bg-grid opacity-40 mask-radial" />
        <Container>
          <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title, href: `/blog/${post.slug}` }]} />
          <header className="mt-10 max-w-3xl">
            <p className="eyebrow">{post.category}</p>
            <h1 className="display-lg mt-5 !text-[clamp(2.1rem,4.4vw,3.6rem)]">{post.title}</h1>
            <p className="lede mt-6">{post.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-4 text-[13px] text-fg-subtle">
              <span className="flex items-center gap-2.5">
                <LogoMark className="size-6" />
                <span>
                  By <span className="text-fg">{site.editorial.author}</span>
                </span>
              </span>
              <span>
                Reviewed by <span className="text-fg">{site.editorial.reviewer}</span>
              </span>
              <span className="font-mono text-[11.5px] text-fg-faint">
                Published <time dateTime={post.published}>{formatDate(post.published)}</time> · Updated{" "}
                <time dateTime={post.updated}>{formatDate(post.updated)}</time> · {post.readMins} min read
              </span>
            </div>
          </header>

          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <div className="prose-pfx lg:col-span-8">
              <Body />
              <hr />
              <p className="text-[13.5px] text-fg-faint">
                This article is for educational purposes and is not financial advice. Trading leveraged products involves a high
                risk of loss.
              </p>
            </div>
            <aside className="lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-28">
                <nav aria-label="On this page" className="rounded-[12px] border border-line bg-surface-1 p-5">
                  <p className="eyebrow text-fg-faint">On this page</p>
                  <ol className="mt-4 space-y-2.5 text-[14px]">
                    {post.toc.map((t, i) => (
                      <li key={t.id} className="flex gap-3">
                        <span className="font-mono text-[11px] text-fg-faint">{String(i + 1).padStart(2, "0")}</span>
                        <a href={`#${t.id}`} className="text-fg-subtle transition-colors hover:text-fg">
                          {t.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <div className="rounded-[12px] border border-line bg-surface-1 p-5">
                  <p className="eyebrow text-fg-faint">Related reading</p>
                  <ul className="mt-4 space-y-3">
                    {related.map((r) => (
                      <li key={r.slug}>
                        <Link href={`/blog/${r.slug}`} className="group flex items-start justify-between gap-3 text-[14px] text-fg-subtle hover:text-fg">
                          {r.title}
                          <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-fg-faint group-hover:text-brand-200" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
          <Link href="/blog" className="mt-14 inline-flex items-center gap-2 text-[14px] text-fg-subtle hover:text-fg">
            <ArrowLeft className="size-4" /> All articles
          </Link>
        </Container>
      </article>

      <CtaBand />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.description,
          datePublished: post.published,
          dateModified: post.updated,
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          author: { "@type": "Organization", name: site.editorial.author, url: site.url },
          publisher: { "@id": absoluteUrl("/#organization") },
          keywords: post.keywords.join(", "),
          articleSection: post.category,
        }}
      />
    </>
  );
}
