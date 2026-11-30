import { Container, SectionHeading } from "@/components/layout/primitives";
import { LogoMark } from "@/components/brand/logo";
import { comparisonRows } from "@/content/product";

export function ComparisonTable() {
  return (
    <section id="comparison" aria-labelledby="compare-title" className="py-24 lg:py-32">
      <Container>
        <SectionHeading
          index="08"
          eyebrow="Manual vs automated"
          title={<span id="compare-title">Manual Trading vs PrimeFX Robot</span>}
          description="Automation changes how trades are found, placed and managed. It does not remove market risk — losing trades and drawdowns still happen."
          align="split"
        />

        <div className="mt-14 overflow-x-auto rounded-[12px] border border-line-strong">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <caption className="sr-only">Comparison of manual trading and PrimeFX Robot across eight operational aspects</caption>
            <thead>
              <tr className="border-b border-line-strong">
                <th scope="col" className="w-[22%] bg-surface-1 px-6 py-5 font-mono text-[10.5px] font-normal uppercase tracking-[0.16em] text-fg-faint">
                  Aspect
                </th>
                <th scope="col" className="w-[39%] bg-surface-1 px-6 py-5 text-[15px] font-medium text-fg-subtle">
                  Manual trading
                </th>
                <th scope="col" className="w-[39%] bg-brand-950/70 px-6 py-5">
                  <span className="flex items-center gap-2.5 text-[15px] font-semibold text-fg">
                    <LogoMark className="size-5" /> PrimeFX Robot
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((r, i) => (
                <tr key={r.aspect} className={i < comparisonRows.length - 1 ? "border-b border-line" : undefined}>
                  <th scope="row" className="bg-surface-1/60 px-6 py-5 align-top text-[14px] font-medium text-fg">
                    {r.aspect}
                  </th>
                  <td className="px-6 py-5 align-top text-[14px] leading-relaxed text-fg-faint">{r.manual}</td>
                  <td className="bg-brand-950/30 px-6 py-5 align-top text-[14px] leading-relaxed text-fg-muted">
                    <span className="flex gap-3">
                      <span aria-hidden className="mt-[0.55rem] h-px w-3 shrink-0 bg-brand-300" />
                      {r.robot}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}
