"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import { StatusDot } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type Candle, formatPrice, generateSeries, mulberry32, nextCandle, priceExtent, priceTicks } from "./candles";
import { CANDLE_COLORS, Candles, GridLines, LevelLine, PriceAxis, makeScale } from "./candle-svg";

/* ───────────────────────── Simulation model (illustrative only) ───────────────────────── */

type Phase = "scanning" | "setup" | "validating" | "executed" | "managing" | "closed";
type Trade = { entryAbs: number; entry: number; sl: number; tp: number };
type Log = { id: number; time: string; msg: string; tone?: "brand" | "up" | "down" };

type State = {
  candles: Candle[];
  phase: Phase;
  cycle: number;
  checks: number;
  trade: Trade | null;
  result: "tp" | "sl" | null;
  logs: Log[];
  bar: number;
  logSeq: number;
  /** candles appended since the current phase started */
  phaseTicks: number;
};

type Action =
  | { type: "tick"; candle: Candle }
  | { type: "phase"; phase: Phase; log?: Omit<Log, "id" | "time"> }
  | { type: "check" }
  | { type: "open"; trade: Trade }
  | { type: "close"; result: "tp" | "sl" }
  | { type: "reset" };

const VISIBLE = 40;
/** Empty bars kept to the right of the last candle (like a chart's right offset). */
const RIGHT_SPACE = 9;
const SEED = 20260;
const START_PRICE = 4182.4;
const SL_DISTANCE = 6;
const RR = 2;
const CHECKS = ["Trend context", "Volatility filter", "Spread check", "Risk parameters"];
const PIPELINE: { key: Phase[]; label: string }[] = [
  { key: ["scanning"], label: "Scan" },
  { key: ["setup"], label: "Setup" },
  { key: ["validating"], label: "Validate" },
  { key: ["executed"], label: "Execute" },
  { key: ["managing", "closed"], label: "Manage" },
];

function clock(bar: number) {
  const mins = (8 * 60 + bar * 15) % (24 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

function initialState(): State {
  return {
    candles: generateSeries(SEED, 60, START_PRICE - 18, { driftFn: (i) => (i < 30 ? 0.35 : -0.05) }),
    phase: "scanning",
    cycle: 0,
    checks: 0,
    trade: null,
    result: null,
    logs: [
      { id: 1, time: clock(0), msg: "Engine initialised · XAUUSD · M15" },
      { id: 2, time: clock(0), msg: "Risk profile loaded · 1.0% per trade" },
    ],
    bar: 0,
    logSeq: 2,
    phaseTicks: 0,
  };
}

function pushLog(state: State, entry: Omit<Log, "id" | "time">): Pick<State, "logs" | "logSeq"> {
  const id = state.logSeq + 1;
  return { logs: [...state.logs, { id, time: clock(state.bar), ...entry }].slice(-4), logSeq: id };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tick": {
      const candles = [...state.candles, action.candle].slice(-140);
      const shift = state.candles.length + 1 - candles.length;
      const trade = state.trade ? { ...state.trade, entryAbs: state.trade.entryAbs - shift } : null;
      return { ...state, candles, trade, bar: state.bar + 1, phaseTicks: state.phaseTicks + 1 };
    }
    case "phase":
      return { ...state, phase: action.phase, phaseTicks: 0, ...(action.log ? pushLog(state, action.log) : {}) };
    case "check":
      return { ...state, checks: Math.min(CHECKS.length, state.checks + 1) };
    case "open":
      return {
        ...state,
        phase: "executed",
        phaseTicks: 0,
        trade: action.trade,
        ...pushLog(state, {
          msg: `BUY 0.20 @ ${formatPrice(action.trade.entry)} · SL/TP attached`,
          tone: "brand",
        }),
      };
    case "close":
      return {
        ...state,
        phase: "closed",
        phaseTicks: 0,
        result: action.result,
        ...pushLog(state, {
          msg: action.result === "tp" ? "Take-profit reached · +2.0R" : "Stop-loss reached · −1.0R · risk contained",
          tone: action.result === "tp" ? "up" : "down",
        }),
      };
    case "reset":
      return {
        ...state,
        phase: "scanning",
        phaseTicks: 0,
        cycle: state.cycle + 1,
        checks: 0,
        trade: null,
        result: null,
        ...pushLog(state, { msg: "Position closed · scanning resumed" }),
      };
  }
}

/** A static, fully-formed frame used when the visitor prefers reduced motion. */
function staticFrame(): State {
  const s = initialState();
  const candles = [...s.candles];
  const entry = candles[candles.length - 1].c;
  const rand = mulberry32(99);
  for (let i = 0; i < 7; i++) candles.push(nextCandle(candles[candles.length - 1].c, rand, { drift: 0.6, vol: 1.6 }));
  return {
    ...s,
    candles,
    phase: "managing",
    checks: CHECKS.length,
    trade: { entryAbs: s.candles.length - 1, entry, sl: entry - SL_DISTANCE, tp: entry + SL_DISTANCE * RR },
    logs: [
      { id: 1, time: "09:30", msg: "Setup validated · 4/4 rules" },
      { id: 2, time: "09:30", msg: `BUY 0.20 @ ${formatPrice(entry)} · SL/TP attached`, tone: "brand" },
    ],
  };
}

/* ───────────────────────────────────── Component ───────────────────────────────────── */

export function HeroTerminal({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const rootRef = useRef<HTMLDivElement>(null);
  const randRef = useRef<(() => number) | null>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  // Start the simulation only after the page has loaded and the main thread is idle,
  // so it never competes with first paint or hydration.
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const begin = () => {
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(() => setReady(true), { timeout: 2500 });
      } else {
        timer = window.setTimeout(() => setReady(true), 1200);
      }
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      window.removeEventListener("load", begin);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, []);

  // Only animate while the terminal is on screen and the tab is visible.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let inView = false;
    const sync = () => setActive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const running = active && ready && !reduced;

  useEffect(() => {
    if (!running) return;
    randRef.current ??= mulberry32(SEED + 7);
    const rand = randRef.current;
    const timers: number[] = [];
    const after = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const last = () => state.candles[state.candles.length - 1];

    switch (state.phase) {
      case "scanning":
        if (state.phaseTicks < 5) {
          after(620, () =>
            dispatch({
              type: "tick",
              candle: nextCandle(last().c, rand, { drift: state.phaseTicks > 2 ? 0.55 : 0.1, vol: 1.9 }),
            }),
          );
        } else {
          after(300, () =>
            dispatch({ type: "phase", phase: "setup", log: { msg: "Potential setup identified", tone: "brand" } }),
          );
        }
        break;
      case "setup":
        after(1500, () => dispatch({ type: "phase", phase: "validating", log: { msg: "Validating against rule set" } }));
        break;
      case "validating":
        if (state.checks < CHECKS.length) {
          after(430, () => dispatch({ type: "check" }));
        } else {
          after(500, () => {
            const entry = last().c;
            dispatch({
              type: "open",
              trade: { entryAbs: state.candles.length - 1, entry, sl: entry - SL_DISTANCE, tp: entry + SL_DISTANCE * RR },
            });
          });
        }
        break;
      case "executed":
        after(1100, () => dispatch({ type: "phase", phase: "managing" }));
        break;
      case "managing": {
        const trade = state.trade;
        if (!trade) break;
        const wantTp = state.cycle % 2 === 0;
        after(600, () => {
          const urgency = state.phaseTicks > 14 ? 1.2 : 0.6;
          const k = nextCandle(last().c, rand, { drift: wantTp ? urgency : -urgency * 0.9, vol: 1.7 });
          if (wantTp && k.h >= trade.tp) {
            dispatch({ type: "tick", candle: { ...k, h: Math.max(k.h, trade.tp), c: Math.min(k.c, trade.tp) } });
            dispatch({ type: "close", result: "tp" });
          } else if (!wantTp && k.l <= trade.sl) {
            dispatch({ type: "tick", candle: { ...k, l: Math.min(k.l, trade.sl), c: Math.max(k.c, trade.sl) } });
            dispatch({ type: "close", result: "sl" });
          } else {
            // Keep the illustrative path inside the bracket until the intended exit.
            const clamped: Candle = {
              o: k.o,
              c: Math.min(Math.max(k.c, trade.sl + 0.6), trade.tp - 0.4),
              h: Math.min(k.h, wantTp ? k.h : trade.tp - 0.2),
              l: Math.max(k.l, wantTp ? trade.sl + 0.3 : k.l),
            };
            clamped.h = Math.max(clamped.h, clamped.o, clamped.c);
            clamped.l = Math.min(clamped.l, clamped.o, clamped.c);
            dispatch({ type: "tick", candle: clamped });
          }
        });
        break;
      }
      case "closed":
        after(2600, () => dispatch({ type: "reset" }));
        break;
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [running, state.phase, state.phaseTicks, state.checks, state.candles, state.cycle, state.trade]);

  const view = reduced ? staticFrame() : state;
  const visible = view.candles.slice(-VISIBLE);
  const offset = view.candles.length - visible.length;
  const trade = view.trade;
  const entryIdx = trade ? trade.entryAbs - offset : null;

  const W = 640;
  const H = 340;
  const { min, max } = priceExtent(visible, trade ? [trade.sl, trade.tp] : [], 0.1);
  const scale = makeScale({ width: W, height: H, count: VISIBLE + RIGHT_SPACE, min, max });
  const ticks = priceTicks(min, max, 5);
  const lastClose = visible[visible.length - 1].c;
  const setupRange: [number, number] | null =
    view.phase === "setup" || view.phase === "validating" ? [VISIBLE - 7, VISIBLE - 1] : null;

  let setupBox: { x: number; y: number; w: number; h: number } | null = null;
  if (setupRange) {
    const slice = visible.slice(setupRange[0]);
    const hi = Math.max(...slice.map((k) => k.h));
    const lo = Math.min(...slice.map((k) => k.l));
    setupBox = {
      x: scale.x(setupRange[0]) - scale.band / 2 - 2,
      y: scale.y(hi) - 6,
      w: scale.band * 7 + 4,
      h: scale.y(lo) - scale.y(hi) + 12,
    };
  }

  const rMultiple = trade ? (lastClose - trade.entry) / (trade.entry - trade.sl) : 0;
  const activeStep = PIPELINE.findIndex((p) => p.key.includes(view.phase));

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {/* Ambient light */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-10 -inset-y-16 -z-10 bg-[radial-gradient(ellipse_60%_55%_at_55%_45%,rgb(125_38_182/0.32),transparent_70%)]"
      />
      <figure
        className="panel-raised relative overflow-hidden"
        aria-label="Illustrative simulation of PrimeFX Robot's execution workflow on an XAUUSD chart"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-fg">XAUUSD</span>
            <span className="rounded-[4px] border border-line-strong px-1.5 py-px font-mono text-[10px] text-fg-subtle">
              M15
            </span>
            <span className="rounded-[4px] border border-warn/30 bg-warn/10 px-1.5 py-px font-mono text-[9.5px] uppercase tracking-[0.14em] text-warn">
              Simulation
            </span>
            <span className="ml-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-up">
              <StatusDot tone="up" pulse={running} />
              Engine running
            </span>
          </div>
        </div>

        {/* Chart */}
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            role="img"
            aria-label="Simulated candlestick chart showing scanning, a validated long entry and its stop-loss and take-profit levels"
          >
            <defs>
              <linearGradient id="hero-tp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={CANDLE_COLORS.tp} stopOpacity="0.2" />
                <stop offset="1" stopColor={CANDLE_COLORS.tp} stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="hero-sl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={CANDLE_COLORS.sl} stopOpacity="0.05" />
                <stop offset="1" stopColor={CANDLE_COLORS.sl} stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <GridLines scale={scale} ticks={ticks} />
            <PriceAxis scale={scale} ticks={ticks} avoid={trade ? [trade.tp, trade.entry, trade.sl] : [lastClose]} />

            {trade && entryIdx !== null && (
              <g>
                <rect
                  x={scale.x(Math.max(0, entryIdx)) - scale.band / 2}
                  y={scale.y(trade.tp)}
                  width={scale.right - (scale.x(Math.max(0, entryIdx)) - scale.band / 2)}
                  height={scale.y(trade.entry) - scale.y(trade.tp)}
                  fill="url(#hero-tp)"
                />
                <rect
                  x={scale.x(Math.max(0, entryIdx)) - scale.band / 2}
                  y={scale.y(trade.entry)}
                  width={scale.right - (scale.x(Math.max(0, entryIdx)) - scale.band / 2)}
                  height={scale.y(trade.sl) - scale.y(trade.entry)}
                  fill="url(#hero-sl)"
                />
              </g>
            )}

            <Candles candles={visible} scale={scale} emphasise={setupRange} />

            {setupBox && (
              <g>
                <rect
                  x={setupBox.x}
                  y={setupBox.y}
                  width={setupBox.w}
                  height={setupBox.h}
                  rx={3}
                  fill="rgb(200 121 253 / 0.06)"
                  stroke={CANDLE_COLORS.brand}
                  strokeDasharray="3 3"
                  strokeOpacity={0.8}
                />
                <text
                  x={setupBox.x}
                  y={setupBox.y - 6}
                  fontSize="9"
                  letterSpacing="0.14em"
                  fontFamily="var(--font-geist-mono), ui-monospace, monospace"
                  fill={CANDLE_COLORS.brand}
                >
                  {view.phase === "setup" ? "SETUP CANDIDATE" : "VALIDATING"}
                </text>
              </g>
            )}

            {trade && entryIdx !== null && (
              <g>
                <LevelLine
                  scale={scale}
                  price={trade.tp}
                  fromX={scale.x(Math.max(0, entryIdx)) - scale.band / 2}
                  color={CANDLE_COLORS.tp}
                  label="TAKE PROFIT · 2R"
                />
                <LevelLine
                  scale={scale}
                  price={trade.entry}
                  fromX={scale.x(Math.max(0, entryIdx)) - scale.band / 2}
                  color="#d2d0d9"
                  label="ENTRY"
                  side="right"
                  dashed
                />
                <LevelLine
                  scale={scale}
                  price={trade.sl}
                  fromX={scale.x(Math.max(0, entryIdx)) - scale.band / 2}
                  color={CANDLE_COLORS.sl}
                  label="STOP LOSS · 1R"
                />
                {entryIdx >= 0 && (
                  <circle cx={scale.x(entryIdx)} cy={scale.y(trade.entry)} r={3.5} fill="#060409" stroke="#fff" strokeWidth={1.5} />
                )}
              </g>
            )}

            {!trade && (
              <LevelLine scale={scale} price={lastClose} color={CANDLE_COLORS.brand} dashed />
            )}
          </svg>

          {/* Scanning beam */}
          {view.phase === "scanning" && running && (
            <div aria-hidden className="pointer-events-none absolute inset-y-4 left-[2%] right-[11%] overflow-hidden">
              <div className="animate-sweep absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-brand-300/20 to-transparent">
                <div className="absolute inset-y-0 right-1/2 w-px bg-brand-300/70" />
              </div>
            </div>
          )}

          {/* Validation checklist */}
          <AnimatePresence>
            {(view.phase === "validating" || view.phase === "setup") && (
              <m.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute left-1/2 top-3 w-48 -translate-x-1/2 rounded-[8px] border border-line-strong bg-surface-1/90 p-3 backdrop-blur-md"
              >
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Rule validation</p>
                <ul className="mt-2 space-y-1.5">
                  {CHECKS.map((c, i) => {
                    const done = i < view.checks;
                    return (
                      <li key={c} className="flex items-center gap-2 text-[11.5px]">
                        <span
                          className={cn(
                            "grid size-3.5 place-items-center rounded-[3px] border transition-colors",
                            done ? "border-up/50 bg-up/15 text-up" : "border-line-strong text-transparent",
                          )}
                        >
                          <Check className="size-2.5" strokeWidth={3} />
                        </span>
                        <span className={done ? "text-fg-muted" : "text-fg-faint"}>{c}</span>
                      </li>
                    );
                  })}
                </ul>
              </m.div>
            )}
          </AnimatePresence>

          {/* Outcome flash */}
          <AnimatePresence>
            {view.phase === "closed" && view.result && (
              <m.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[8px] border px-4 py-2.5 text-center backdrop-blur-md",
                  view.result === "tp" ? "border-up/40 bg-up/10" : "border-down/40 bg-down/10",
                )}
              >
                <p
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.16em]",
                    view.result === "tp" ? "text-up" : "text-down",
                  )}
                >
                  {view.result === "tp" ? "Take-profit reached" : "Stop-loss reached"}
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-fg">
                  {view.result === "tp" ? "+2.0R" : "−1.0R"}
                  <span className="ml-2 text-[11px] font-normal text-fg-subtle">simulated</span>
                </p>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Data strip */}
        <div className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
          <Stat label="Risk / trade" value="1.0%" />
          <Stat label="Target R:R" value="1 : 2" />
          <Stat label="Open positions" value={trade && view.phase !== "closed" ? "1 / 1" : "0 / 1"} />
          <Stat
            label="Position"
            value={
              trade && view.phase !== "closed"
                ? `${rMultiple >= 0 ? "+" : "−"}${Math.abs(rMultiple).toFixed(2)}R`
                : view.phase === "closed"
                  ? "Closed"
                  : "Flat"
            }
            tone={trade && view.phase !== "closed" ? (rMultiple >= 0 ? "up" : "down") : undefined}
          />
        </div>

        {/* Console */}
        <div className="border-t border-line bg-bg/40 px-4 py-2.5">
          <ul className="space-y-1" aria-live="off">
            {view.logs.slice(-2).map((l) => (
              <li key={l.id} className="flex gap-3 truncate font-mono text-[10.5px] leading-snug">
                <span className="shrink-0 text-fg-faint">{l.time}</span>
                <span
                  className={cn(
                    "truncate",
                    l.tone === "brand" && "text-brand-200",
                    l.tone === "up" && "text-up",
                    l.tone === "down" && "text-down",
                    !l.tone && "text-fg-subtle",
                  )}
                >
                  {l.msg}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pipeline */}
        <div className="flex items-center gap-1 border-t border-line px-3 py-2.5">
          {PIPELINE.map((p, i) => (
            <div key={p.label} className="flex flex-1 items-center gap-1">
              <span
                className={cn(
                  "flex-1 rounded-[4px] px-1.5 py-1 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors duration-300",
                  i === activeStep
                    ? "bg-brand-600/25 text-brand-100 shadow-[inset_0_0_0_1px_rgb(200_121_253/0.45)]"
                    : i < activeStep
                      ? "text-fg-subtle"
                      : "text-fg-faint",
                )}
              >
                {p.label}
              </span>
              {i < PIPELINE.length - 1 && <span aria-hidden className="h-px w-2 bg-line-strong" />}
            </div>
          ))}
        </div>
      </figure>

      {/* Floating risk panel */}
      <div className="absolute -left-8 top-[4.75rem] hidden w-52 rounded-[10px] border border-line-strong bg-surface-2 p-3.5 shadow-2xl xl:block xl:animate-float">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Risk engine</p>
        <dl className="mt-2.5 space-y-1.5 text-[11.5px]">
          {[
            ["Stop-loss", "Fixed"],
            ["Take-profit", "2R target"],
            ["Martingale", "Disabled"],
            ["Grid", "Disabled"],
            ["Max positions", "1"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <dt className="text-fg-subtle">{k}</dt>
              <dd className="font-mono text-[10.5px] text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  return (
    <div className="border-line px-4 py-3 [&:not(:last-child)]:border-r max-sm:[&:nth-child(2)]:border-r-0 max-sm:[&:nth-child(-n+2)]:border-b">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-faint">{label}</p>
      <p
        className={cn(
          "tabular mt-1 font-mono text-[13px] text-fg transition-colors",
          tone === "up" && "text-up",
          tone === "down" && "text-down",
        )}
      >
        {value}
      </p>
    </div>
  );
}
