import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { CtaBand, PageHero } from "@/components/layout/page-hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Onboarding } from "@/components/sections/onboarding";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "How It Works — Installing the EA on MT5",
  description:
    "From market scanning to automated execution, and from purchase to activation: how PrimeFX Robot works and how our team installs it on your MT5 account and VPS.",
  path: "/how-it-works",
  keywords: ["install EA on MT5", "MT5 VPS setup", "how a forex robot works"],
});

const requirements = [
  "A MetaTrader 5 account with a broker that offers XAUUSD (live, demo or prop)",
  "A Windows VPS or computer that can stay online during market hours (Elite includes VPS hosting)",
  "Your MT5 login number and server name, shared securely with our team during setup",
  "Your chosen lot size or risk per trade",
];

const neverAsk = [
  "Your broker's withdrawal or banking details",
  "Your card details outside Stripe's secure checkout",
  "Remote control of your personal computer",
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "How it works", href: "/how-it-works" }]}
        eyebrow="How it works"
        title={
          <>
            From purchase to <span className="text-gradient-brand">first automated trade.</span>
          </>
        }
        lede="Two journeys, explained: how PrimeFX Robot processes the market, and how you go from choosing a plan to a configured, running EA."
      />

      <HowItWorks />
      <Onboarding />

      <section className="border-t border-line py-20 lg:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Requirements" title="What you need before installation." />
              <ul className="mt-10 space-y-3">
                {requirements.map((r) => (
                  <li key={r} className="flex gap-4 rounded-[10px] border border-line bg-surface-1 px-5 py-4 text-[15px] text-fg-muted">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-300" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="Security" title="What we will never ask for." />
              <ul className="mt-10 space-y-3">
                {neverAsk.map((r) => (
                  <li key={r} className="flex gap-4 rounded-[10px] border border-down/20 bg-down/[0.04] px-5 py-4 text-[15px] text-fg-muted">
                    <X className="mt-0.5 size-4 shrink-0 text-down" />
                    {r}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[13px] leading-relaxed text-fg-faint">
                If anyone claiming to represent PrimeFX asks for these, do not share them — contact us through the channels on
                our contact page instead.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
