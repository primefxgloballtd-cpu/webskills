import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/layout/primitives";
import { Reveal } from "@/components/motion/reveal";
import { onboardingSteps } from "@/content/product";

function PlanIllustration() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden>
      <rect x="18" y="30" width="58" height="76" rx="6" fill="#0b0812" stroke="rgba(210,208,217,0.12)" />
      <rect x="144" y="30" width="58" height="76" rx="6" fill="#0b0812" stroke="rgba(210,208,217,0.12)" />
      <rect x="76" y="16" width="68" height="98" rx="7" fill="#140524" stroke="#c879fd" strokeOpacity="0.7" />
      {[28, 42, 54].map((y, i) => (
        <rect key={y} x="86" y={y + 14} width={i === 0 ? 30 : 46} height="4" rx="2" fill={i === 0 ? "#dbb6ff" : "rgba(210,208,217,0.25)"} />
      ))}
      <rect x="86" y="88" width="48" height="14" rx="4" fill="#7d26b6" />
      {[44, 58].map((y) => (
        <rect key={y} x="28" y={y} width="34" height="4" rx="2" fill="rgba(210,208,217,0.15)" />
      ))}
      {[44, 58].map((y) => (
        <rect key={y} x="154" y={y} width="34" height="4" rx="2" fill="rgba(210,208,217,0.15)" />
      ))}
      <circle cx="140" cy="20" r="7" fill="#3dd6a3" fillOpacity="0.2" stroke="#3dd6a3" />
      <path d="m136.5 20 2.4 2.4 4.6-4.8" stroke="#3dd6a3" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

function ConnectIllustration() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden>
      <rect x="14" y="34" width="72" height="56" rx="6" fill="#0b0812" stroke="rgba(210,208,217,0.14)" />
      <rect x="14" y="34" width="72" height="12" rx="6" fill="rgba(210,208,217,0.06)" />
      <text x="50" y="43" textAnchor="middle" fontSize="7" fontFamily="var(--font-geist-mono), monospace" fill="#a39dad">MT5</text>
      <polyline points="22,78 32,70 40,74 50,60 60,64 70,52 78,56" fill="none" stroke="#c879fd" strokeWidth="1.5" />
      <rect x="134" y="28" width="72" height="68" rx="6" fill="#0b0812" stroke="rgba(210,208,217,0.14)" />
      {[40, 56, 72].map((y) => (
        <g key={y}>
          <rect x="144" y={y} width="52" height="10" rx="3" fill="rgba(210,208,217,0.05)" stroke="rgba(210,208,217,0.1)" />
          <circle cx="188" cy={y + 5} r="2" fill="#3dd6a3" />
        </g>
      ))}
      <text x="170" y="24" textAnchor="middle" fontSize="7" fontFamily="var(--font-geist-mono), monospace" fill="#a39dad">VPS</text>
      <path d="M86 62 H134" stroke="#c879fd" strokeWidth="1.5" strokeDasharray="4 4" className="[animation:dash_1.4s_linear_infinite]" />
      <circle cx="110" cy="62" r="9" fill="#140524" stroke="#c879fd" strokeOpacity="0.6" />
      <path d="M106 62h8m-3-3 3 3-3 3" stroke="#dbb6ff" strokeWidth="1.3" fill="none" />
    </svg>
  );
}

function ActivateIllustration() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden>
      <rect x="40" y="22" width="140" height="86" rx="8" fill="#0b0812" stroke="rgba(210,208,217,0.14)" />
      <text x="56" y="44" fontSize="8" fontFamily="var(--font-geist-mono), monospace" fill="#a39dad" letterSpacing="1">ALGO TRADING</text>
      <rect x="138" y="34" width="28" height="14" rx="7" fill="#7d26b6" />
      <circle cx="159" cy="41" r="5" fill="#fff" />
      <line x1="52" y1="58" x2="168" y2="58" stroke="rgba(210,208,217,0.08)" />
      <circle cx="58" cy="74" r="3" fill="#3dd6a3" className="animate-pulse-dot" />
      <text x="66" y="77" fontSize="8" fontFamily="var(--font-geist-mono), monospace" fill="#3dd6a3">EA ACTIVE · XAUUSD</text>
      <rect x="56" y="88" width="64" height="4" rx="2" fill="rgba(210,208,217,0.15)" />
      <rect x="56" y="88" width="40" height="4" rx="2" fill="#c879fd" />
    </svg>
  );
}

const illustrations = [<PlanIllustration key="p" />, <ConnectIllustration key="c" />, <ActivateIllustration key="a" />];

export function Onboarding({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  return (
    <section id="onboarding" aria-labelledby="onboarding-title" className="py-24 lg:py-32">
      <Container>
        <SectionHeading
          index="09"
          eyebrow="Setup & onboarding"
          as={headingLevel}
          title={<span id="onboarding-title">Get Started in Three Simple Steps.</span>}
          description="Installation is handled with you by our technical team — no coding, and no guesswork about VPS or risk settings."
          align="center"
        />
        <ol className="relative mt-16 grid gap-6 lg:grid-cols-3">
          <span aria-hidden className="absolute left-[16%] right-[16%] top-[5.5rem] hidden h-px bg-gradient-to-r from-brand-300/0 via-brand-300/50 to-brand-300/0 lg:block" />
          {onboardingSteps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.1} className="relative">
              <div className="relative mx-auto h-44 max-w-[260px] rounded-[12px] border border-line bg-surface-1 p-3">
                {illustrations[i]}
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-brand-300/40 bg-bg px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.14em] text-brand-200">
                  STEP {s.n}
                </span>
              </div>
              <div className="mt-7 text-center">
                <h3 className="text-[1.3rem] font-semibold tracking-[-0.025em]">{s.title}</h3>
                <p className="mx-auto mt-2.5 max-w-sm text-[14.5px] leading-relaxed text-fg-subtle">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <div className="mt-14 flex justify-center">
          <Button asChild size="lg">
            <Link href="/pricing">
              Choose your plan <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
