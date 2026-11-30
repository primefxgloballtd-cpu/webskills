import { z } from "zod";
import type { PerformanceReport } from "./types";
import { emptyHeadline } from "./types";
import { monthlyFromGain } from "./metrics";

const n = z.coerce.number().finite();
const nn = n.nullable().optional().transform((v) => (v === undefined ? null : v));

/**
 * Shape of a verified snapshot as entered by an administrator (copied from
 * the Myfxbook record, with its reporting date). Also used to validate the
 * JSON pasted into the admin snapshot editor.
 */
export const snapshotSchema = z.object({
  account_label: z.string().min(1),
  verify_url: z.string().url(),
  as_of: z.string().min(8),
  started_at: z.string().nullable().optional(),
  headline: z
    .object({
      gainPct: nn,
      absGainPct: nn,
      maxDrawdownPct: nn,
      profitFactor: nn,
      totalTrades: nn,
      winRatePct: nn,
      avgRR: nn,
      balance: nn,
      equity: nn,
      profit: nn,
      deposits: nn,
      withdrawals: nn,
      currency: z.string().nullable().optional(),
    })
    .partial()
    .default({}),
  equity: z.array(z.object({ time: z.string(), balance: n, equity: n })).default([]),
  gain: z.array(z.object({ time: z.string(), gainPct: n })).default([]),
  monthly: z.array(z.object({ month: z.string(), gainPct: n })).default([]),
  trades: z
    .array(
      z.object({
        openTime: z.string(),
        closeTime: z.string(),
        symbol: z.string(),
        side: z.enum(["buy", "sell"]),
        lots: n,
        openPrice: n,
        closePrice: n,
        sl: nn,
        tp: nn,
        pips: nn,
        profit: n,
      }),
    )
    .default([]),
  notes: z.string().nullable().optional(),
});

export function snapshotToReport(row: unknown): PerformanceReport | null {
  const parsed = snapshotSchema.safeParse(row);
  if (!parsed.success) return null;
  const s = parsed.data;
  const gain = [...s.gain].sort((a, b) => a.time.localeCompare(b.time));
  return {
    source: "snapshot",
    accountLabel: s.account_label,
    verifyUrl: s.verify_url,
    asOf: s.as_of,
    startedAt: s.started_at ?? null,
    headline: { ...emptyHeadline, ...s.headline, currency: s.headline.currency ?? null },
    equity: [...s.equity].sort((a, b) => a.time.localeCompare(b.time)),
    gain,
    monthly: s.monthly.length ? s.monthly : monthlyFromGain(gain),
    trades: [...s.trades].sort((a, b) => b.closeTime.localeCompare(a.closeTime)),
    notes: s.notes ?? null,
  };
}
