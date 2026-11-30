import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/primitives";
import { formatDate } from "@/lib/utils";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export function LegalDocument({
  title,
  path,
  intro,
  updated,
  sections,
}: {
  title: string;
  path: string;
  intro: React.ReactNode;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <article className="relative pb-24 pt-28 sm:pt-32 lg:pt-36">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[26rem] bg-grid opacity-40 mask-radial" />
      <Container>
        <Breadcrumbs items={[{ label: title, href: path }]} />
        <header className="mt-10 max-w-3xl">
          <p className="eyebrow">Legal</p>
          <h1 className="display-lg mt-5 !text-[clamp(2.2rem,4.6vw,3.8rem)]">{title}</h1>
          <div className="lede mt-6">{intro}</div>
          <p className="mt-6 font-mono text-[11.5px] uppercase tracking-[0.12em] text-fg-faint">
            Last updated <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        </header>
        <div className="mt-14 grid gap-12 border-t border-line pt-12 lg:grid-cols-12">
          <nav aria-label="Contents" className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow text-fg-faint">Contents</p>
              <ol className="mt-4 space-y-2 text-[13.5px]">
                {sections.map((s, i) => (
                  <li key={s.id} className="flex gap-3">
                    <span className="font-mono text-[11px] text-fg-faint">{String(i + 1).padStart(2, "0")}</span>
                    <a href={`#${s.id}`} className="text-fg-subtle transition-colors hover:text-fg">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <div className="prose-pfx lg:col-span-9">
            {sections.map((s, i) => (
              <section key={s.id} aria-labelledby={s.id}>
                <h2 id={s.id} className={i === 0 ? "!mt-0" : undefined}>
                  {i + 1}. {s.title}
                </h2>
                {s.body}
              </section>
            ))}
          </div>
        </div>
      </Container>
    </article>
  );
}
