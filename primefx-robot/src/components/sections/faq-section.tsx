import Link from "next/link";
import { ArrowUpRight, Mail, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Eyebrow } from "@/components/layout/primitives";
import { TelegramIcon } from "@/components/layout/footer";
import { faqs, type Faq } from "@/content/faq";
import { site } from "@/lib/site";

/**
 * Native <details> disclosure: zero JavaScript, keyboard accessible, and every
 * answer stays in the HTML (it matches the FAQPage structured data and is citable).
 */
export function FaqList({ items = faqs }: { items?: Faq[] }) {
  return (
    <div className="border-t border-line">
      {items.map((f) => (
        <details key={f.id} id={f.id} className="faq-item group scroll-mt-28 border-b border-line">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left text-[1.05rem] font-medium tracking-[-0.01em] text-fg transition-colors hover:text-brand-100 [&::-webkit-details-marker]:hidden">
            <h3 className="text-[1.05rem] font-medium tracking-[-0.01em] text-inherit [font-family:inherit]">{f.question}</h3>
            <span
              aria-hidden
              className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[6px] border border-line-strong text-fg-subtle transition-[transform,color,border-color] duration-300 ease-out group-open:rotate-45 group-open:border-brand-300/60 group-open:text-brand-200"
            >
              <Plus className="size-3.5" />
            </span>
          </summary>
          <div className="faq-answer pb-6 pr-10 text-[0.98rem] leading-relaxed text-fg-subtle">
            <p>{f.answer}</p>
            {f.id === "refund-policy" && (
              <Link href="/refund-policy" className="mt-3 inline-flex items-center gap-1 text-brand-200 hover:text-brand-100">
                Read the refund policy <ArrowUpRight className="size-3.5" />
              </Link>
            )}
            {f.id === "verify-performance" && (
              <Link href="/performance" className="mt-3 inline-flex items-center gap-1 text-brand-200 hover:text-brand-100">
                Go to verified performance <ArrowUpRight className="size-3.5" />
              </Link>
            )}
            {f.id === "starting-balance" && (
              <Link href="/risk-management#calculator" className="mt-3 inline-flex items-center gap-1 text-brand-200 hover:text-brand-100">
                Open the risk calculator <ArrowUpRight className="size-3.5" />
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line py-24 lg:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Eyebrow index="12">FAQ</Eyebrow>
              <h2 id="faq-title" className="display-lg mt-5">
                Questions, answered plainly.
              </h2>
              <p className="lede mt-5">Can&apos;t find what you need? Our team replies within 24 hours.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Button asChild variant="secondary">
                  <a href={site.contact.telegramSupport} target="_blank" rel="noopener noreferrer">
                    <TelegramIcon className="size-4 text-brand-300" /> Chat on Telegram
                  </a>
                </Button>
                <Button asChild variant="ghost">
                  <a href={`mailto:${site.contact.email}`}>
                    <Mail className="size-4" /> {site.contact.email}
                  </a>
                </Button>
              </div>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqList />
          </div>
        </div>
      </Container>
    </section>
  );
}
