import { Ban, Layers } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { Container } from "@/components/layout/primitives";
import { specs } from "@/content/product";
import { cn } from "@/lib/utils";

export function SpecsStrip() {
  return (
    <section aria-labelledby="specs-title" className="relative border-b border-line bg-surface-1/50">
      <h2 id="specs-title" className="sr-only">
        Key trading specifications
      </h2>
      <Container className="px-0 sm:px-0">
        <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {specs.map((s, i) => {
            const textual = !s.countTo;
            const negative = s.id === "martingale" || s.id === "grid";
            return (
              <li
                key={s.id}
                className={cn(
                  "group relative border-line px-5 py-8 sm:px-7 xl:py-10",
                  "border-b xl:border-b-0",
                  "[&:not(:nth-child(2n))]:border-r md:[&:not(:nth-child(2n))]:border-r-0 md:[&:not(:nth-child(3n))]:border-r xl:[&:not(:last-child)]:border-r",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-fg-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {negative && (
                    <span className="text-fg-faint transition-colors group-hover:text-brand-200">
                      {s.id === "martingale" ? <Ban className="size-3.5" /> : <Layers className="size-3.5" />}
                    </span>
                  )}
                </div>
                <p
                  className={cn(
                    "tabular mt-5 font-display font-semibold leading-none tracking-[-0.04em] text-fg",
                    textual && s.value.length > 6 ? "text-[1.65rem] sm:text-[1.9rem]" : "text-[2.3rem] sm:text-[2.6rem]",
                  )}
                >
                  {s.countTo ? <CountUp to={s.countTo} prefix={s.prefix} suffix={s.suffix} /> : s.value}
                </p>
                <p className="mt-3 text-[13.5px] font-medium text-fg-muted">{s.label}</p>
                <p className="mt-1.5 text-[12.5px] leading-snug text-fg-faint">{s.detail}</p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
