import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { PropFirmSection } from "@/components/sections/prop-firm-section";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Prop Firm EA — PrimeFX Robot on Funded Accounts",
  description:
    "How PrimeFX Robot's fixed stop-loss, single position and configurable risk fit common prop firm rules, and what to check with your firm before using any EA.",
  path: "/prop-firms",
  keywords: ["prop firm EA", "EA for prop firm challenge", "funded account gold EA"],
});

const steps = [
  {
    title: "Read the firm's EA policy",
    body: "Confirm that Expert Advisors and third-party software are permitted on your account type, and whether approval is needed.",
  },
  {
    title: "Note the hard limits",
    body: "Write down the daily loss limit, maximum drawdown, profit target, minimum trading days and any consistency rule.",
  },
  {
    title: "Size risk well inside the limits",
    body: "Choose a risk per trade that leaves room for a losing streak without approaching the daily or overall loss limit.",
  },
  {
    title: "Check news and identical-trade rules",
    body: "Some firms restrict trading around high-impact news or the same trades being placed across many accounts.",
  },
  {
    title: "Confirm the setup with our team",
    body: "Share the firm's rules with us during installation so the EA configuration reflects them.",
  },
];

export default function PropFirmsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Prop firms", href: "/prop-firms" }]}
        eyebrow="Prop firm compatibility"
        title={
          <>
            Built for discipline. <span className="text-gradient-brand">Bound by your firm&apos;s rules.</span>
          </>
        }
        lede="Proprietary trading accounts reward controlled, repeatable risk. Here's how PrimeFX Robot's design maps to common prop firm rules — and the checks only you can make."
      />

      <PropFirmSection showLink={false} />

      <section className="py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Before you start" title="A five-step pre-flight check." align="split" description="Run through this list for every firm and account type — rules differ between firms and change over time." />
          <ol className="mt-12 divide-y divide-line border-y border-line">
            {steps.map((s, i) => (
              <li key={s.title} className="grid gap-3 py-7 sm:grid-cols-[5rem_18rem_1fr] sm:items-baseline sm:gap-8">
                <span className="font-mono text-[12px] text-brand-300">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em]">{s.title}</h3>
                <p className="text-[14.5px] leading-relaxed text-fg-subtle">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl text-[13px] leading-relaxed text-fg-faint">
            PrimeFX Robot is not affiliated with, endorsed by or partnered with any proprietary trading firm. Using an EA does
            not guarantee passing an evaluation or keeping a funded account, and a breach of a firm&apos;s rules can lead to
            the account being closed.
          </p>
        </Container>
      </section>

      <CtaBand
        title="Planning to run it on a funded account?"
        body="Tell us which firm and account type you use — we'll review the setup with you during installation."
        primary={{ label: "Talk to our team", href: "/contact" }}
        secondary={{ label: "View plans", href: "/pricing" }}
      />
    </>
  );
}
