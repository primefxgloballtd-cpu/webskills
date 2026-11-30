import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/primitives";

/** Decorative candlestick band: a static SVG (scripts/generate-candle-field.ts) tiled as a background. */
function CandleField() {
  return (
    <div aria-hidden className="absolute inset-x-0 bottom-0 h-[70%] overflow-hidden opacity-[0.2] mask-fade-x">
      <div className="h-full w-[200%] bg-[url(/brand/candle-field.svg)] bg-[length:50%_100%] bg-repeat-x [animation:drift-x_90s_linear_infinite]" />
    </div>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden border-t border-line bg-bg py-28 lg:py-40">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_70%_at_50%_100%,rgb(125_38_182/0.45),transparent_70%)]" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-brand-300/40 to-transparent" />
      <CandleField />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid opacity-40 mask-radial" />
      <Container className="relative text-center">
        <p className="eyebrow justify-center">PrimeFX Robot · MT5 · XAUUSD</p>
        <h2 id="cta-title" className="display-hero mx-auto mt-7 max-w-4xl !text-[clamp(2.6rem,6vw,5.4rem)]">
          The Next Evolution of <span className="text-gradient-brand">Automated Trading.</span>
        </h2>
        <p className="lede mx-auto mt-7 max-w-2xl">
          Discover a systematic approach to gold trading, combining automated execution, configurable risk management and
          transparent performance reporting.
        </p>
        <div className="mt-11 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/pricing">
              Get PrimeFX Robot <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/contact">
              <MessageCircle className="size-4 text-brand-200" /> Speak With an Expert
            </Link>
          </Button>
        </div>
        <p className="mx-auto mt-10 max-w-xl text-[12px] leading-relaxed text-fg-faint">
          Trading involves substantial risk of loss. Automated trading does not guarantee profits.
        </p>
      </Container>
    </section>
  );
}
