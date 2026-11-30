import "server-only";
import { mulberry32, gaussian } from "@/components/viz/candles";
import { site } from "@/lib/site";
import { monthlyFromGain, maxDrawdownPct, tradeStats } from "./metrics";
import type { ClosedTrade, EquityPoint, GainPoint, PerformanceReport } from "./types";
import { emptyHeadline } from "./types";

/**
 * DEVELOPMENT-ONLY demo data for reviewing the dashboard layout.
 * Loaded only when NODE_ENV === "development" and PERFORMANCE_DEMO=1.
 * Every surface that renders it shows a "Demo data" warning. Never real.
 */
export function buildDemoReport(): PerformanceReport {
  const rand = mulberry32(42);
  const start = Date.UTC(2025, 9, 1);
  const days = 420;
  let balance = 10_000;
  const equity: EquityPoint[] = [];
  const gain: GainPoint[] = [];
  const trades: ClosedTrade[] = [];
  let price = 3850;
  let growth = 1;

  for (let d = 0; d < days; d++) {
    const t = new Date(start + d * 86_400_000);
    const dow = t.getUTCDay();
    price += gaussian(rand) * 14;
    if (dow === 0 || dow === 6) continue;
    const startBal = balance;
    if (rand() < 0.55) {
      const win = rand() < 0.42;
      const risk = balance * 0.01;
      const profit = win ? risk * 2 - 4 : -risk - 4;
      const side = rand() < 0.5 ? "buy" : "sell";
      const dist = 6 + rand() * 4;
      const openPrice = price;
      const sign = side === "buy" ? 1 : -1;
      const closePrice = win ? openPrice + sign * dist * 2 : openPrice - sign * dist;
      const lots = Number((risk / (dist * 100)).toFixed(2));
      const iso = t.toISOString().slice(0, 10);
      trades.push({
        openTime: `${iso}T09:${String(10 + Math.floor(rand() * 40)).padStart(2, "0")}:00Z`,
        closeTime: `${iso}T15:${String(10 + Math.floor(rand() * 40)).padStart(2, "0")}:00Z`,
        symbol: "XAUUSD",
        side,
        lots,
        openPrice: Number(openPrice.toFixed(2)),
        closePrice: Number(closePrice.toFixed(2)),
        sl: Number((openPrice - sign * dist).toFixed(2)),
        tp: Number((openPrice + sign * dist * 2).toFixed(2)),
        pips: Number(((win ? dist * 2 : -dist) * 10).toFixed(1)),
        profit: Number(profit.toFixed(2)),
      });
      balance += profit;
    }
    growth *= balance / startBal;
    const iso = t.toISOString().slice(0, 10);
    equity.push({ time: iso, balance: Number(balance.toFixed(2)), equity: Number((balance + gaussian(rand) * 25).toFixed(2)) });
    gain.push({ time: iso, gainPct: Number(((growth - 1) * 100).toFixed(2)) });
  }

  trades.reverse();
  const stats = tradeStats(trades);
  return {
    source: "demo",
    accountLabel: "DEMO DATA — development preview",
    verifyUrl: site.verification.account.url,
    asOf: `${equity[equity.length - 1].time}T21:00:00Z`,
    startedAt: equity[0].time,
    headline: {
      ...emptyHeadline,
      gainPct: gain[gain.length - 1].gainPct,
      maxDrawdownPct: maxDrawdownPct(equity),
      profitFactor: stats.profitFactor,
      totalTrades: stats.total,
      winRatePct: stats.winRatePct,
      avgRR: stats.avgRR,
      balance,
      currency: "USD",
    },
    equity,
    gain,
    monthly: monthlyFromGain(gain),
    trades,
    notes: "Randomly generated demo data for layout review. Not real trading results.",
  };
}
