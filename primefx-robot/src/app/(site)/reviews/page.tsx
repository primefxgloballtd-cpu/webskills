import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Client Reviews — Verified PrimeFX Robot Feedback",
  description:
    "Feedback from verified PrimeFX Robot clients, published with their consent. Read our review policy: no invented, incentivised or edited-for-sentiment reviews.",
  path: "/reviews",
  keywords: ["PrimeFX Robot reviews", "gold EA reviews"],
});

const policy = [
  ["Verified clients only", "Reviews are accepted from people with a PrimeFX Robot licence on record."],
  ["Written consent", "We publish a review, name and any screenshot only with the client's explicit permission."],
  ["No incentives", "We do not pay for reviews or offer discounts in exchange for them."],
  ["No sentiment editing", "Reviews may be shortened for length or to remove personal data — never to change their meaning."],
  ["Results context", "A client's experience reflects their own account, broker and settings and does not predict anyone else's."],
];

export default function ReviewsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Reviews", href: "/reviews" }]}
        eyebrow="Client reviews"
        title={
          <>
            Feedback, <span className="text-gradient-brand">not fiction.</span>
          </>
        }
        lede="Everything on this page comes from verified PrimeFX Robot clients who agreed to share it. Nothing is written by us."
      />

      <TestimonialsSection limit={48} />

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="Review policy" title="How we handle reviews." />
              <p className="lede mt-6">
                Are you a PrimeFX Robot client? Share your experience — positive or negative — by emailing{" "}
                <a className="text-brand-200 underline underline-offset-4" href={`mailto:${site.contact.email}?subject=PrimeFX%20Robot%20review`}>
                  {site.contact.email}
                </a>{" "}
                or from the support area of your client dashboard.
              </p>
            </div>
            <dl className="divide-y divide-line border-y border-line lg:col-span-7">
              {policy.map(([t, d]) => (
                <div key={t} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                  <dt className="text-[15px] font-medium text-fg">{t}</dt>
                  <dd className="text-[14.5px] leading-relaxed text-fg-subtle">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
