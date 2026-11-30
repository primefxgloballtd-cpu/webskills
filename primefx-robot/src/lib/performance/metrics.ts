import type { ClosedTrade, EquityPoint, GainPoint, MonthlyReturn, PerformanceReport, RangeKey } from "./types";
import { RANGES } from "./types";

const DAY = 86_400_000;

function toTime(d: string) {
  return new Date(d.length === 10 ? `${d}T00:00:00Z` : d).getTime();
}

export type WindowStats = {
  range: RangeKey;
  from: string | null;
  to: string;
  gainPct: number | null;
  gainSource: "reported" | "calculated" | null;
  maxDrawdownPct: number | null;
  drawdownSource: "reported" | "calculated" | null;
  totalTrades: number;
  wins: number;
  losses: number;
  winRatePct: number | null;
  profitFactor: number | null;
  avgWin: number | null;
  avgLoss: number | null;
  /** Average realised win ÷ average realised loss. */
  avgRR: number | null;
  netProfit: number;
  equity: EquityPoint[];
  gain: GainPoint[];
  trades: ClosedTrade[];
};

export function maxDrawdownPct(points: EquityPoint[]) {
  let peak = -Infinity;
  let maxDd = 0;
  for (const p of points) {
    const v = p.equity || p.balance;
    if (v > peak) peak = v;
    if (peak > 0) maxDd = Math.max(maxDd, (peak - v) / peak);
  }
  return points.length > 1 ? maxDd * 100 : null;
}

export function tradeStats(trades: ClosedTrade[]) {
  let wins = 0;
  let losses = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  for (const t of trades) {
    if (t.profit > 0) {
      wins++;
      grossProfit += t.profit;
    } else if (t.profit < 0) {
      losses++;
      grossLoss += Math.abs(t.profit);
    }
  }
  const total = trades.length;
  const avgWin = wins ? grossProfit / wins : null;
  const avgLoss = losses ? grossLoss / losses : null;
  return {
    total,
    wins,
    losses,
    winRatePct: total ? (wins / total) * 100 : null,
    profitFactor: grossLoss > 0 ? grossProfit / grossLoss : null,
    avgWin,
    avgLoss,
    avgRR: avgWin !== null && avgLoss ? avgWin / avgLoss : null,
    netProfit: grossProfit - grossLoss,
  };
}

/** Compound cumulative gain between the first and last point of a series. */
function periodGain(points: GainPoint[]) {
  if (points.length < 2) return null;
  const a = 1 + points[0].gainPct / 100;
  const b = 1 + points[points.length - 1].gainPct / 100;
  return a > 0 ? (b / a - 1) * 100 : null;
}

export function computeWindow(report: PerformanceReport, range: RangeKey): WindowStats {
  const spec = RANGES.find((r) => r.key === range) ?? RANGES[RANGES.length - 1];
  const end = toTime(report.asOf);
  const start = spec.days ? end - spec.days * DAY : -Infinity;
  const inRange = (d: string) => toTime(d) >= start && toTime(d) <= end + DAY;

  const equity = report.equity.filter((p) => inRange(p.time));
  const gain = report.gain.filter((p) => inRange(p.time));
  const trades = report.trades.filter((t) => inRange(t.closeTime));
  const stats = tradeStats(trades);

  const isAll = spec.days === null;
  // Prefer the figures reported by the verification source for the full history.
  const reportedGain = isAll ? report.headline.gainPct : null;
  const reportedDd = isAll ? report.headline.maxDrawdownPct : null;
  // When the window starts at a point inside the series, include the prior point so growth is measured from it.
  const priorGain = spec.days ? [...report.gain].reverse().find((p) => toTime(p.time) < start) : undefined;
  const gainSeries = priorGain ? [priorGain, ...gain] : gain;
  const calcGain = periodGain(gainSeries);
  const calcDd = maxDrawdownPct(equity);

  return {
    range,
    from: spec.days ? new Date(start).toISOString().slice(0, 10) : (report.startedAt ?? equity[0]?.time ?? null),
    to: report.asOf,
    gainPct: reportedGain ?? calcGain,
    gainSource: reportedGain !== null ? "reported" : calcGain !== null ? "calculated" : null,
    maxDrawdownPct: reportedDd ?? calcDd,
    drawdownSource: reportedDd !== null ? "reported" : calcDd !== null ? "calculated" : null,
    totalTrades: isAll && report.headline.totalTrades !== null && trades.length === 0 ? report.headline.totalTrades : stats.total,
    wins: stats.wins,
    losses: stats.losses,
    winRatePct: stats.winRatePct ?? (isAll ? report.headline.winRatePct : null),
    profitFactor: stats.profitFactor ?? (isAll ? report.headline.profitFactor : null),
    avgWin: stats.avgWin,
    avgLoss: stats.avgLoss,
    avgRR: stats.avgRR ?? (isAll ? report.headline.avgRR : null),
    netProfit: stats.netProfit,
    equity,
    gain,
    trades,
  };
}

/** Month-by-month returns from a cumulative gain series. */
export function monthlyFromGain(points: GainPoint[]): MonthlyReturn[] {
  if (points.length < 2) return [];
  const lastByMonth = new Map<string, number>();
  for (const p of points) lastByMonth.set(p.time.slice(0, 7), p.gainPct);
  const months = [...lastByMonth.keys()].sort();
  const out: MonthlyReturn[] = [];
  let prev = 1 + points[0].gainPct / 100;
  for (const m of months) {
    const cur = 1 + (lastByMonth.get(m) ?? 0) / 100;
    out.push({ month: m, gainPct: prev > 0 ? (cur / prev - 1) * 100 : 0 });
    prev = cur;
  }
  return out;
}
