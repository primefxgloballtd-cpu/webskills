/** Normalised performance data, independent of where it came from. */

export type EquityPoint = { time: string; balance: number; equity: number }; // time = YYYY-MM-DD
export type GainPoint = { time: string; gainPct: number }; // cumulative, time-weighted %
export type MonthlyReturn = { month: string; gainPct: number }; // month = YYYY-MM

export type ClosedTrade = {
  openTime: string;
  closeTime: string;
  symbol: string;
  side: "buy" | "sell";
  lots: number;
  openPrice: number;
  closePrice: number;
  sl: number | null;
  tp: number | null;
  pips: number | null;
  profit: number;
};

export type PerformanceHeadline = {
  gainPct: number | null;
  absGainPct: number | null;
  maxDrawdownPct: number | null;
  profitFactor: number | null;
  totalTrades: number | null;
  winRatePct: number | null;
  avgRR: number | null;
  balance: number | null;
  equity: number | null;
  profit: number | null;
  deposits: number | null;
  withdrawals: number | null;
  currency: string | null;
};

export type PerformanceSource = "myfxbook" | "snapshot" | "demo";

export type PerformanceReport = {
  source: PerformanceSource;
  accountLabel: string;
  verifyUrl: string;
  /** When the source last updated the data (ISO). */
  asOf: string;
  startedAt: string | null;
  headline: PerformanceHeadline;
  equity: EquityPoint[];
  gain: GainPoint[];
  monthly: MonthlyReturn[];
  /** Closed trades, newest first. */
  trades: ClosedTrade[];
  notes: string | null;
};

export type RangeKey = "1M" | "3M" | "6M" | "1Y" | "ALL";

export const RANGES: { key: RangeKey; label: string; days: number | null }[] = [
  { key: "1M", label: "1M", days: 30 },
  { key: "3M", label: "3M", days: 91 },
  { key: "6M", label: "6M", days: 182 },
  { key: "1Y", label: "1Y", days: 365 },
  { key: "ALL", label: "All", days: null },
];

export const emptyHeadline: PerformanceHeadline = {
  gainPct: null,
  absGainPct: null,
  maxDrawdownPct: null,
  profitFactor: null,
  totalTrades: null,
  winRatePct: null,
  avgRR: null,
  balance: null,
  equity: null,
  profit: null,
  deposits: null,
  withdrawals: null,
  currency: null,
};
