import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, MessageSquareQuote, Star } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { TelegramIcon } from "@/components/layout/footer";
import { getPublishedTestimonials, getReviewLinks, type Testimonial } from "@/lib/testimonials";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/utils";

function ReviewCard({ t }: { t: Testimonial }) {
  return (
    <figure className="break-inside-avoid rounded-[12px] border border-line bg-surface-1 p-6">
      {t.rating !== null && (
        <div className="flex gap-0.5" aria-label={`${t.rating} out of 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} className={i < t.rating! ? "size-3.5 fill-brand-300 text-brand-300" : "size-3.5 text-fg-faint"} />
          ))}
        </div>
      )}
      <blockquote className="mt-4 text-[15px] leading-relaxed text-fg-muted">&ldquo;{t.body}&rdquo;</blockquote>
      {t.screenshotUrl && (
        <Image
          src={t.screenshotUrl}
          alt={`Screenshot shared by ${t.authorName}`}
          width={640}
          height={400}
          className="mt-5 h-auto w-full rounded-[8px] border border-line"
        />
      )}
      <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="text-[14px] font-medium text-fg">{t.authorName}</p>
          <p className="text-[12px] text-fg-faint">
            {[t.authorLocation, formatDate(t.publishedAt)].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {t.verifiedCustomer && (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-up">
              <BadgeCheck className="size-3.5" /> Verified client
            </span>
          )}
          {t.sourceUrl && (
            <a
              href={t.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-[12px] text-brand-200 hover:text-brand-100"
            >
              View on {t.source === "direct" ? "source" : t.source} <ArrowUpRight className="size-3" />
            </a>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

export async function TestimonialsSection({ headingLevel = "h2", limit = 6 }: { headingLevel?: "h1" | "h2"; limit?: number }) {
  const [items, links] = await Promise.all([getPublishedTestimonials(limit), getReviewLinks()]);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="py-24 lg:py-32">
      <Container>
        <SectionHeading
          index="11"
          eyebrow="Client feedback"
          as={headingLevel}
          title={<span id="reviews-title">Real Traders. Real Experiences.</span>}
          description="Every review shown here comes from a verified PrimeFX Robot client who agreed to its publication. We never write, edit for sentiment or pay for reviews."
          align="split"
        />

        {items.length > 0 ? (
          <div className="mt-14 columns-1 gap-5 space-y-5 md:columns-2 xl:columns-3">
            {items.map((t) => (
              <ReviewCard key={t.id} t={t} />
            ))}
          </div>
        ) : (
          <div className="mt-14 grid gap-4 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 rounded-[12px] border border-line bg-surface-1 p-7 sm:p-9 lg:col-span-8">
              <MessageSquareQuote className="size-8 text-brand-300" />
              <div>
                <p className="display-md max-w-xl">Verified client reviews are being collected.</p>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-fg-subtle">
                  We only publish feedback from confirmed PrimeFX Robot clients, with their written consent and — where they
                  choose to share it — an approved account screenshot. Reviews appear here as soon as they are verified.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4">
              <a
                href={site.contact.telegramCommunity}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-1 flex-col justify-between gap-6 rounded-[12px] border border-line bg-surface-1 p-6 transition-colors hover:border-brand-300/40"
              >
                <TelegramIcon className="size-6 text-brand-300" />
                <div>
                  <p className="text-[15px] font-medium text-fg">Talk to the community</p>
                  <p className="mt-1 text-[13.5px] text-fg-subtle">Ask existing traders about their experience directly.</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-200">
                  Join on Telegram <ArrowUpRight className="size-3.5" />
                </span>
              </a>
              <Link
                href="/performance"
                className="group flex flex-1 flex-col justify-between gap-6 rounded-[12px] border border-line bg-surface-1 p-6 transition-colors hover:border-brand-300/40"
              >
                <BadgeCheck className="size-6 text-brand-300" />
                <div>
                  <p className="text-[15px] font-medium text-fg">Check the numbers yourself</p>
                  <p className="mt-1 text-[13.5px] text-fg-subtle">The full trading record is public on Myfxbook.</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-200">
                  Verified performance <ArrowUpRight className="size-3.5" />
                </span>
              </Link>
            </div>
          </div>
        )}

        {links.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-3">
            {links.map((l) => (
              <li key={l.url}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-line px-3.5 py-2 text-[13px] text-fg-muted transition-colors hover:border-brand-300/40 hover:text-fg"
                >
                  {l.label} <ArrowUpRight className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
