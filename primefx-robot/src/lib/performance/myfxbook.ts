import "server-only";
import type { ClosedTrade, EquityPoint, GainPoint, PerformanceReport } from "./types";
import { emptyHeadline } from "./types";
import { monthlyFromGain, tradeStats } from "./metrics";

/**
 * Myfxbook API client (https://www.myfxbook.com/api).
 * Requires the account owner's Myfxbook login, supplied via environment
 * variables. Results are cached by the caller; avoid calling this per request.
 */
const BASE = "https://www.myfxbook.com/api";

export function getMyfxbookConfig() {
  const email = process.env.MYFXBOOK_EMAIL;
  const password = process.env.MYFXBOOK_PASSWORD;
  const accountId = process.env.MYFXBOOK_ACCOUNT_ID ?? "12263889";
  if (!email || !password) return null;
  return { email, password, accountId };
}

async function call<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Myfxbook ${path} responded ${res.status}`);
  const json = (await res.json()) as { error?: boolean; message?: string } & T;
  if (json.error) throw new Error(`Myfxbook ${path}: ${json.message ?? "unknown error"}`);
  return json;
}

/** Myfxbook dates are MM/dd/yyyy (optionally followed by HH:mm). */
function mdyToIso(s: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/.exec(s.trim());
  if (!m) return null;
  const [, mm, dd, yyyy, hh, mi] = m;
  return hh ? `${yyyy}-${mm}-${dd}T${hh}:${mi}:00Z` : `${yyyy}-${mm}-${dd}`;
}

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number.parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : null;
};

type MfxAccount = {
  id: number;
  name: string;
  gain: number;
  absGain: number;
  drawdown: number;
  balance: number;
  equity: number;
  profit: number;
  deposits: number;
  withdrawals: number;
  profitFactor: number;
  currency: string;
  lastUpdateDate: string;
  firstTradeDate: string;
  creationDate: string;
};

type MfxDaily = { date: string; balance: number; profit: number; floatingPL?: number };
type MfxGain = { date: string; value: number };
type MfxTrade = {
  openTime: string;
  closeTime: string;
  symbol: string;
  action: string;
  sizing?: { type: string; value: string };
  openPrice: number;
  closePrice: number;
  tp: number;
  sl: number;
  pips: number;
  profit: number;
  commission?: number;
  interest?: number;
};

export async function fetchMyfxbookReport(verifyUrl: string, label: string): Promise<PerformanceReport | null> {
  const cfg = getMyfxbookConfig();
  if (!cfg) return null;

  const { session } = await call<{ session: string }>("login.json", { email: cfg.email, password: cfg.password });
  try {
    const { accounts } = await call<{ accounts: MfxAccount[] }>("get-my-accounts.json", { session });
    const account = accounts.find((a) => String(a.id) === cfg.accountId);
    if (!account) throw new Error(`Myfxbook account ${cfg.accountId} not found for this login`);

    const start = mdyToIso(account.firstTradeDate)?.slice(0, 10) ?? mdyToIso(account.creationDate)?.slice(0, 10) ?? "2020-01-01";
    const end = new Date().toISOString().slice(0, 10);

    const [daily, gain, history] = await Promise.all([
      call<{ dataDaily: MfxDaily[][] }>("get-data-daily.json", { session, id: cfg.accountId, start, end }),
      call<{ dailyGain: MfxGain[][] }>("get-daily-gain.json", { session, id: cfg.accountId, start, end }),
      call<{ history: MfxTrade[] }>("get-history.json", { session, id: cfg.accountId }),
    ]);

    const equity: EquityPoint[] = daily.dataDaily
      .flat()
      .map((d) => {
        const time = mdyToIso(d.date);
        const balance = num(d.balance);
        if (!time || balance === null) return null;
        return { time: time.slice(0, 10), balance, equity: balance + (num(d.floatingPL) ?? 0) };
      })
      .filter((p): p is EquityPoint => p !== null)
      .sort((a, b) => a.time.localeCompare(b.time));

    const gainSeries: GainPoint[] = gain.dailyGain
      .flat()
      .map((g) => {
        const time = mdyToIso(g.date);
        const v = num(g.value);
        return time && v !== null ? { time: time.slice(0, 10), gainPct: v } : null;
      })
      .filter((p): p is GainPoint => p !== null)
      .sort((a, b) => a.time.localeCompare(b.time));

    const trades: ClosedTrade[] = history.history
      .filter((t) => /buy|sell/i.test(t.action))
      .map((t) => ({
        openTime: mdyToIso(t.openTime) ?? t.openTime,
        closeTime: mdyToIso(t.closeTime) ?? t.closeTime,
        symbol: t.symbol,
        side: /sell/i.test(t.action) ? ("sell" as const) : ("buy" as const),
        lots: num(t.sizing?.value) ?? 0,
        openPrice: num(t.openPrice) ?? 0,
        closePrice: num(t.closePrice) ?? 0,
        sl: num(t.sl) || null,
        tp: num(t.tp) || null,
        pips: num(t.pips),
        profit: (num(t.profit) ?? 0) + (num(t.commission) ?? 0) + (num(t.interest) ?? 0),
      }))
      .sort((a, b) => b.closeTime.localeCompare(a.closeTime));

    const stats = tradeStats(trades);
    const asOf = mdyToIso(account.lastUpdateDate) ?? new Date().toISOString();

    return {
      source: "myfxbook",
      accountLabel: label || account.name,
      verifyUrl,
      asOf,
      startedAt: start,
      headline: {
        ...emptyHeadline,
        gainPct: num(account.gain),
        absGainPct: num(account.absGain),
        maxDrawdownPct: num(account.drawdown),
        profitFactor: num(account.profitFactor),
        totalTrades: stats.total,
        winRatePct: stats.winRatePct,
        avgRR: stats.avgRR,
        balance: num(account.balance),
        equity: num(account.equity),
        profit: num(account.profit),
        deposits: num(account.deposits),
        withdrawals: num(account.withdrawals),
        currency: account.currency ?? null,
      },
      equity,
      gain: gainSeries,
      monthly: monthlyFromGain(gainSeries),
      trades,
      notes: null,
    };
  } finally {
    // Release the API session; ignore failures.
    await call("logout.json", { session }).catch(() => undefined);
  }
}
