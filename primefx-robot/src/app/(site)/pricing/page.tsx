import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { PlanComparison } from "@/components/pricing/plan-comparison";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { FaqList } from "@/components/sections/faq-section";
import { JsonLd } from "@/components/seo/json-ld";
import { faqs } from "@/content/faq";
import { getPlans } from "@/lib/plans";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Pricing — PrimeFX Robot Licences from $149",
  description:
    "PrimeFX Robot licences: Starter $149/month, Pro $249 for 3 months, Elite $499 lifetime with 6 months of VPS, 3 accounts and EA files. Installation included.",
  path: "/pricing",
  keywords: ["gold EA price", "MT5 robot licence", "buy XAUUSD EA"],
});

const afterPurchase = [
  ["Secure payment", "Pay by card on Stripe's hosted checkout. We never see or store your card details."],
  ["Licence issued", "Your licence appears in the client dashboard as soon as Stripe confirms payment."],
  ["Installation", "Our technical team contacts you to install the EA, set up the VPS and confirm your risk settings."],
  ["Activation", "Once you approve the configuration, automated trading is switched on and visible in your terminal."],
];

export default async function PricingPage() {
  const plans = await getPlans();
  const billingFaqs = faqs.filter((f) => ["multiple-accounts", "installation-included", "refund-policy", "own-vps"].includes(f.id));

  return (
    <>
      <PageHero
        crumbs={[{ label: "Pricing", href: "/pricing" }]}
        eyebrow="Pricing"
        title={
          <>
            Simple licensing. <span className="text-gradient-brand">Serious automation.</span>
          </>
        }
        lede="Three licences, one robot. Every plan includes installation assistance and configuration for your MetaTrader 5 account."
      />

      <section aria-labelledby="plans-title" className="relative py-20 lg:py-24">
        <Container>
          <h2 id="plans-title" className="sr-only">
            PrimeFX Robot licence plans
          </h2>
          <PricingCards plans={plans} />
        </Container>
      </section>

      <section id="compare" className="scroll-mt-24 border-t border-line py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Plan comparison" title="Everything side by side." align="split" description="Prices in US dollars. Licences are one-time purchases for the stated period — renew or upgrade any time from your dashboard." />
          <div className="mt-12">
            <PlanComparison plans={plans} />
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="After checkout" title="What happens next." />
              <ol className="mt-10 space-y-6">
                {afterPurchase.map(([t, d], i) => (
                  <li key={t} className="flex gap-5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-brand-300/40 font-mono text-[11px] text-brand-200">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-[15.5px] font-medium text-fg">{t}</p>
                      <p className="mt-1 text-[14px] leading-relaxed text-fg-subtle">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Billing questions" title="Before you buy." />
              <div className="mt-8">
                <FaqList items={billingFaqs} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Not sure which licence fits?"
        body="Tell us how many accounts you trade and how long you plan to run the robot — we'll recommend a plan."
        primary={{ label: "Ask our team", href: "/contact" }}
        secondary={{ label: "Read the FAQ", href: "/faq" }}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "PrimeFX Robot",
          description: site.description,
          brand: { "@type": "Brand", name: "PrimeFX" },
          category: "Trading software / MetaTrader 5 Expert Advisor",
          image: absoluteUrl("/opengraph-image"),
          url: absoluteUrl("/pricing"),
          offers: plans.map((p) => ({
            "@type": "Offer",
            name: p.name,
            price: (p.priceCents / 100).toFixed(2),
            priceCurrency: p.currency.toUpperCase(),
            availability: "https://schema.org/InStock",
            url: absoluteUrl(`/checkout?plan=${p.id}`),
            seller: { "@id": absoluteUrl("/#organization") },
          })),
        }}
      />
    </>
  );
}
