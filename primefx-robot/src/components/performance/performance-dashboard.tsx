"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, BadgeCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/segmented";
import { computeWindow } from "@/lib/performance/metrics";
import { RANGES, type PerformanceReport, type RangeKey } from "@/lib/performance/types";
import { cn, formatDate, formatDateTime, formatMoney, formatNumber } from "@/lib/utils";
import { EquityChart } from "./equity-chart";
import { MonthlyHeatmap } from "./monthly-heatmap";

const SOURCE_LABEL: Record<PerformanceReport["source"], string> = {
  myfxbook: "Live · Myfxbook API",
  snapshot: "Verified snapshot",
  demo: "Demo data",
};

function pct(v: number | null, signed = true) {
  if (v === null || !Number.isFinite(v)) return "—";
  const s = `${formatNumber(Math.abs(v), 2)}%`;
  if (!signed) return s;
  return v > 0 ? `+${s}` : v < 0 ? `−${s}` : s;
}

export function PerformanceDashboard({ report, compact = false }: { report: PerformanceReport; compact?: boolean }) {
  const [range, setRange] = useState<RangeKey>("ALL");
  const [chart, setChart] = useState<"growth" | "balance">("growth");
  const w = useMemo(() => computeWindow(report, range), [report, range]);
  const currency = report.headline.currency ?? "USD";
  const isDemo = report.source === "demo";

  const kpis: { label: string; value: string; note: "R" | "C" | null; tone?: "up" | "down" }[] = [
    {
      label: range === "ALL" ? "Total growth" : `Growth · ${range}`,
      value: pct(w.gainPct),
      note: w.gainSource === "reported" ? "R" : w.gainSource === "calculated" ? "C" : null,
      tone: w.gainPct === null ? undefined : w.gainPct >= 0 ? "up" : "down",
    },
    {
      label: "Max drawdown",
      value: w.maxDrawdownPct === null ? "—" : `${formatNumber(w.maxDrawdownPct, 2)}%`,
      note: w.drawdownSource === "reported" ? "R" : w.drawdownSource === "calculated" ? "C" : null,
    },
    { label: "Total trades", value: String(w.totalTrades), note: "C" },
    { label: "Win rate", value: pct(w.winRatePct, false), note: "C" },
    { label: "Profit factor", value: w.profitFactor === null ? "—" : formatNumber(w.profitFactor, 2), note: "C" },
    { label: "Avg. realised R:R", value: w.avgRR === null ? "—" : `1 : ${formatNumber(w.avgRR, 2)}`, note: "C" },
  ];

  const availableRanges = RANGES.map((r) => ({
    value: r.key,
    label: r.label,
    disabled: r.days !== null && report.gain.length === 0 && report.equity.length === 0,
  }));

  return (
    <div className="overflow-hidden rounded-[12px] border border-line-strong bg-surface-1">
      {isDemo && (
        <div className="flex items-center gap-2 border-b border-warn/30 bg-warn/10 px-5 py-2.5 text-[12.5px] text-warn">
          <TriangleAlert className="size-4 shrink-0" />
          Demo data for layout review in local development only — not real trading results.
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-line p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={isDemo ? "warn" : "up"}>{SOURCE_LABEL[report.source]}</Badge>
            <Badge>XAUUSD · MT5</Badge>
          </div>
          <p className="mt-3 text-[15px] font-medium text-fg">{report.accountLabel}</p>
          <p className="mt-1 font-mono text-[11px] text-fg-faint">
            {report.source === "snapshot" ? "Reported" : "Last updated"} {formatDateTime(report.asOf)}
            {report.startedAt ? ` · tracking since ${formatDate(report.startedAt)}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Timeframe" value={range} onValueChange={setRange} options={availableRanges} />
          <Button asChild>
            <a href={report.verifyUrl} target="_blank" rel="noopener noreferrer">
              <BadgeCheck className="size-4" /> Verify on Myfxbook <ArrowUpRight className="size-3.5" />
            </a>
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <dl className="grid grid-cols-2 border-b border-line md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k, i) => (
          <div
            key={k.label}
            className={cn(
              "border-line p-5",
              "[&:not(:nth-child(2n))]:border-r md:[&:not(:nth-child(2n))]:border-r-0 md:[&:not(:nth-child(3n))]:border-r xl:[&:not(:last-child)]:border-r",
              i < 4 && "border-b md:border-b-0",
              i < 3 && "md:border-b xl:border-b-0",
            )}
          >
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-faint">
              {k.label}
              {k.note && (
                <span
                  title={k.note === "R" ? "Reported by the verification source" : "Calculated from the source data for this period"}
                  className="rounded-[3px] border border-line-strong px-1 text-[9px] text-fg-subtle"
                >
                  {k.note}
                </span>
              )}
            </dt>
            <dd
              className={cn(
                "tabular mt-2 font-display text-[1.6rem] font-semibold tracking-[-0.03em] text-fg",
                k.tone === "up" && "text-up",
                k.tone === "down" && "text-down",
              )}
            >
              {k.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Charts */}
      <div className="grid gap-px bg-line xl:grid-cols-12">
        <div className="bg-surface-1 p-5 sm:p-6 xl:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[14px] font-medium text-fg">{chart === "growth" ? "Account growth" : "Balance & equity"}</p>
            <Segmented
              size="sm"
              label="Chart type"
              value={chart}
              onValueChange={setChart}
              options={[
                { value: "growth", label: "Growth %", disabled: w.gain.length < 2 },
                { value: "balance", label: "Balance", disabled: w.equity.length < 2 },
              ]}
            />
          </div>
          <div className="mt-4">
            {(chart === "growth" ? w.gain.length : w.equity.length) > 1 ? (
              <EquityChart mode={chart} gain={w.gain} equity={w.equity} />
            ) : (
              <p className="grid h-72 place-items-center text-[13px] text-fg-faint">Not enough data points for this period.</p>
            )}
          </div>
        </div>
        <div className="bg-surface-1 p-5 sm:p-6 xl:col-span-4">
          <p className="text-[14px] font-medium text-fg">Period breakdown</p>
          <dl className="mt-4 divide-y divide-line text-[13.5px]">
            {[
              ["Winning trades", String(w.wins)],
              ["Losing trades", String(w.losses)],
              ["Average win", w.avgWin === null ? "—" : formatMoney(w.avgWin, currency)],
              ["Average loss", w.avgLoss === null ? "—" : `−${formatMoney(w.avgLoss, currency)}`],
              ["Net result (closed)", formatMoney(w.netProfit, currency)],
              ["Period start", w.from ? formatDate(w.from) : "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-2.5">
                <dt className="text-fg-subtle">{k}</dt>
                <dd className="tabular font-mono text-[12.5px] text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {!compact && (
        <div className="grid gap-px border-t border-line bg-line xl:grid-cols-12">
          <div className="bg-surface-1 p-5 sm:p-6 xl:col-span-7">
            <p className="text-[14px] font-medium text-fg">Monthly performance</p>
            <div className="mt-4">
              <MonthlyHeatmap monthly={report.monthly} />
            </div>
          </div>
          <div className="bg-surface-1 p-5 sm:p-6 xl:col-span-5">
            <p className="text-[14px] font-medium text-fg">Recent trade history</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-[12.5px]">
                <caption className="sr-only">Most recent closed trades in the selected period</caption>
                <thead>
                  <tr className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-faint">
                    <th scope="col" className="pb-2 font-normal">Closed</th>
                    <th scope="col" className="pb-2 font-normal">Side</th>
                    <th scope="col" className="pb-2 text-right font-normal">Lots</th>
                    <th scope="col" className="pb-2 text-right font-normal">Pips</th>
                    <th scope="col" className="pb-2 text-right font-normal">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {w.trades.slice(0, 8).map((t, i) => (
                    <tr key={`${t.closeTime}-${i}`}>
                      <td className="py-2 font-mono text-[11.5px] text-fg-subtle">{formatDate(t.closeTime)}</td>
                      <td className={cn("py-2 font-mono text-[11.5px] uppercase", t.side === "buy" ? "text-up" : "text-down")}>
                        {t.side}
                      </td>
                      <td className="tabular py-2 text-right font-mono text-[11.5px] text-fg-muted">{t.lots.toFixed(2)}</td>
                      <td className="tabular py-2 text-right font-mono text-[11.5px] text-fg-muted">
                        {t.pips === null ? "—" : formatNumber(t.pips, 1)}
                      </td>
                      <td
                        className={cn(
                          "tabular py-2 text-right font-mono text-[11.5px]",
                          t.profit >= 0 ? "text-up" : "text-down",
                        )}
                      >
                        {t.profit >= 0 ? "+" : "−"}
                        {formatMoney(Math.abs(t.profit), currency)}
                      </td>
                    </tr>
                  ))}
                  {w.trades.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-fg-faint">
                        No closed trades in this period.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-line px-5 py-4 text-[12px] leading-relaxed text-fg-faint sm:px-6">
        <span className="font-mono text-fg-subtle">R</span> = reported by {report.source === "myfxbook" ? "Myfxbook" : "the verification source"} for the
        full history. <span className="font-mono text-fg-subtle">C</span> = calculated on this site from the same record for the selected
        period (drawdown from daily equity, which can differ from intraday figures). {report.notes ? `${report.notes} ` : ""}Past
        performance is not a reliable indicator of future results.
      </div>
    </div>
  );
}
