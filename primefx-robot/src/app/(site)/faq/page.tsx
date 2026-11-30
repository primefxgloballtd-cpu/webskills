import type { Metadata } from "next";
import { Container } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { FaqList } from "@/components/sections/faq-section";
import { JsonLd } from "@/components/seo/json-ld";
import { faqs, type Faq } from "@/content/faq";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "FAQ — PrimeFX Robot Questions Answered",
  description:
    "Answers on PrimeFX Robot: MT5 support, XAUUSD, starting balance, risk per trade, martingale and grid, VPS, prop firms, verified results and refunds.",
  path: "/faq",
  keywords: ["gold EA FAQ", "MT5 robot questions", "is a VPS required for an EA"],
});

const groups: { key: Faq["category"]; title: string; blurb: string }[] = [
  { key: "product", title: "The product", blurb: "What PrimeFX Robot is, what it trades and how to verify it." },
  { key: "setup", title: "Setup & platforms", blurb: "MetaTrader 5, VPS hosting and installation." },
  { key: "risk", title: "Risk & trading", blurb: "Balances, risk settings, losses and prop firms." },
  { key: "billing", title: "Licences & billing", blurb: "Accounts per licence and refunds." },
];

export default function FaqPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "FAQ", href: "/faq" }]}
        eyebrow="Frequently asked questions"
        title={
          <>
            Straight answers about <span className="text-gradient-brand">automated gold trading.</span>
          </>
        }
        lede="If your question isn't here, our team replies within 24 hours by email or Telegram."
      >
        <nav aria-label="FAQ sections" className="mt-8 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a
              key={g.key}
              href={`#${g.key}`}
              className="rounded-full border border-line-strong px-3.5 py-1.5 text-[13px] text-fg-subtle transition-colors hover:border-brand-300/40 hover:text-fg"
            >
              {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="py-16 lg:py-24">
        <Container className="space-y-20">
          {groups.map((g) => (
            <section key={g.key} id={g.key} aria-labelledby={`${g.key}-title`} className="grid scroll-mt-24 gap-8 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-4">
                <h2 id={`${g.key}-title`} className="display-md">
                  {g.title}
                </h2>
                <p className="mt-3 text-[14.5px] text-fg-subtle">{g.blurb}</p>
              </div>
              <div className="lg:col-span-8">
                <FaqList items={faqs.filter((f) => f.category === g.key)} />
              </div>
            </section>
          ))}
        </Container>
      </div>

      <CtaBand
        title="Still have a question?"
        body="Speak to the PrimeFX team before you buy — we'll answer honestly, including when PrimeFX Robot isn't the right fit."
        primary={{ label: "Contact us", href: "/contact" }}
        secondary={{ label: "View plans", href: "/pricing" }}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
    </>
  );
}
