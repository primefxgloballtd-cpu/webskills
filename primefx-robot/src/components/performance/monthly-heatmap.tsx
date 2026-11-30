import type { MonthlyReturn } from "@/lib/performance/types";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function cellStyle(v: number) {
  const a = Math.min(0.55, 0.1 + Math.abs(v) / 20);
  return v >= 0
    ? { backgroundColor: `rgb(61 214 163 / ${a})`, color: "#d9fbee" }
    : { backgroundColor: `rgb(255 94 126 / ${a})`, color: "#ffe1e8" };
}

/** Year × month grid of returns, as reported/derived from the verification source. */
export function MonthlyHeatmap({ monthly }: { monthly: MonthlyReturn[] }) {
  if (!monthly.length) return <p className="text-[13px] text-fg-faint">No monthly data for this record.</p>;
  const byYear = new Map<string, Map<number, number>>();
  for (const m of monthly) {
    const [y, mo] = m.month.split("-");
    if (!byYear.has(y)) byYear.set(y, new Map());
    byYear.get(y)!.set(Number(mo) - 1, m.gainPct);
  }
  const years = [...byYear.keys()].sort().reverse();

  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full min-w-[640px] border-separate border-spacing-1 text-center font-mono text-[11px]">
        <caption className="sr-only">Monthly returns by year (percent)</caption>
        <thead>
          <tr>
            <th scope="col" className="w-14 py-1 text-left font-normal uppercase tracking-[0.12em] text-fg-faint">
              Year
            </th>
            {MONTHS.map((m) => (
              <th key={m} scope="col" className="py-1 font-normal uppercase tracking-[0.1em] text-fg-faint">
                {m}
              </th>
            ))}
            <th scope="col" className="py-1 font-normal uppercase tracking-[0.1em] text-fg-faint">
              YTD
            </th>
          </tr>
        </thead>
        <tbody>
          {years.map((y) => {
            const row = byYear.get(y)!;
            const ytd = ([...row.values()].reduce((acc, v) => acc * (1 + v / 100), 1) - 1) * 100;
            return (
              <tr key={y}>
                <th scope="row" className="py-1 text-left font-normal text-fg-subtle">
                  {y}
                </th>
                {MONTHS.map((_, i) => {
                  const v = row.get(i);
                  return (
                    <td
                      key={i}
                      className={cn("tabular rounded-[4px] px-1 py-2", v === undefined && "bg-white/[0.02] text-fg-faint/60")}
                      style={v === undefined ? undefined : cellStyle(v)}
                    >
                      {v === undefined ? "·" : `${v > 0 ? "+" : ""}${v.toFixed(1)}`}
                    </td>
                  );
                })}
                <td
                  className="tabular rounded-[4px] px-1 py-2 font-semibold"
                  style={cellStyle(ytd)}
                >{`${ytd > 0 ? "+" : ""}${ytd.toFixed(1)}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
