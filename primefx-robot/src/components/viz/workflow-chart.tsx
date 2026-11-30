"use client";

import * as m from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { priceExtent, priceTicks, formatPrice } from "./candles";
import { CANDLE_COLORS, Candles, GridLines, LevelLine, PriceAxis, makeScale } from "./candle-svg";
import { buildIllustrativeTrade } from "./illustrative-trade";

const trade = buildIllustrativeTrade(11, 4150);
const W = 620;
const H = 380;
const STAGES = ["Scanning", "Setup identified", "Validating rules", "Order executed", "Trade managed"];
const CHECKS = ["Trend context", "Volatility filter", "Spread check", "Risk parameters"];

/** A chart that evolves through the five workflow stages (stage = 0..4). Illustrative only. */
export function WorkflowChart({ stage }: { stage: number }) {
  const total = trade.candles.length;
  const shown = stage >= 4 ? trade.exitIndex + 1 : trade.entryIndex + 1;
  const { min, max } = priceExtent(trade.candles.slice(0, trade.exitIndex + 2), [trade.sl, trade.tp], 0.08);
  const scale = makeScale({ width: W, height: H, count: total, min, max, padding: { top: 24, right: 66, bottom: 22, left: 10 } });
  const ticks = priceTicks(min, max, 5);
  const zoneFrom = 38;
  const zoneHi = Math.max(...trade.candles.slice(zoneFrom, trade.entryIndex + 1).map((k) => k.h));
  const zoneLo = Math.min(...trade.candles.slice(zoneFrom, trade.entryIndex + 1).map((k) => k.l));
  const entryX = scale.x(trade.entryIndex);
  const exitX = scale.x(trade.exitIndex);

  return (
    <figure className="panel-raised relative overflow-hidden" aria-label={`Illustrative chart — stage ${stage + 1} of 5: ${STAGES[stage]}`}>
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-[14px] font-semibold text-fg">XAUUSD</span>
          <span className="rounded-[4px] border border-warn/30 bg-warn/10 px-1.5 py-px font-mono text-[9.5px] uppercase tracking-[0.14em] text-warn">
            Illustrative
          </span>
        </div>
        <div className="flex items-center gap-1" aria-hidden>
          {STAGES.map((s, i) => (
            <span
              key={s}
              className={cn(
                "h-1 w-6 rounded-full transition-colors duration-500",
                i < stage ? "bg-brand-500" : i === stage ? "bg-brand-300" : "bg-white/10",
              )}
            />
          ))}
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
          <defs>
            <linearGradient id="wf-tp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={CANDLE_COLORS.tp} stopOpacity="0.22" />
              <stop offset="1" stopColor={CANDLE_COLORS.tp} stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="wf-sl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={CANDLE_COLORS.sl} stopOpacity="0.05" />
              <stop offset="1" stopColor={CANDLE_COLORS.sl} stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <GridLines scale={scale} ticks={ticks} />
          <PriceAxis scale={scale} ticks={ticks} avoid={stage >= 3 ? [trade.tp, trade.entry, trade.sl] : []} />

          {stage >= 3 && (
            <m.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
              <rect x={entryX} y={scale.y(trade.tp)} width={(stage >= 4 ? exitX : scale.right) - entryX} height={scale.y(trade.entry) - scale.y(trade.tp)} fill="url(#wf-tp)" />
              <rect x={entryX} y={scale.y(trade.entry)} width={(stage >= 4 ? exitX : scale.right) - entryX} height={scale.y(trade.sl) - scale.y(trade.entry)} fill="url(#wf-sl)" />
            </m.g>
          )}

          <Candles
            candles={trade.candles.slice(0, shown)}
            scale={scale}
            emphasise={stage === 1 || stage === 2 ? [zoneFrom, trade.entryIndex] : null}
          />

          {(stage === 1 || stage === 2) && (
            <m.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              <rect
                x={scale.x(zoneFrom) - scale.band}
                y={scale.y(zoneHi) - 8}
                width={scale.x(trade.entryIndex) - scale.x(zoneFrom) + scale.band * 2}
                height={scale.y(zoneLo) - scale.y(zoneHi) + 16}
                rx={4}
                fill={stage === 2 ? "rgb(61 214 163 / 0.06)" : "rgb(200 121 253 / 0.07)"}
                stroke={stage === 2 ? CANDLE_COLORS.tp : CANDLE_COLORS.brand}
                strokeDasharray="4 3"
              />
              <text
                x={scale.x(zoneFrom) - scale.band}
                y={scale.y(zoneHi) - 14}
                fontSize="10"
                letterSpacing="0.14em"
                fontFamily="var(--font-geist-mono), monospace"
                fill={stage === 2 ? CANDLE_COLORS.tp : CANDLE_COLORS.brand}
              >
                {stage === 2 ? "RULES PASSED" : "SETUP CANDIDATE"}
              </text>
            </m.g>
          )}

          {stage >= 3 && (
            <m.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <LevelLine scale={scale} price={trade.tp} fromX={entryX} color={CANDLE_COLORS.tp} label="TAKE PROFIT · 2R" />
              <LevelLine scale={scale} price={trade.entry} fromX={entryX} color="#d2d0d9" label="ENTRY" side="right" dashed />
              <LevelLine scale={scale} price={trade.sl} fromX={entryX} color={CANDLE_COLORS.sl} label="STOP LOSS · 1R" />
              <circle cx={entryX} cy={scale.y(trade.entry)} r={4} fill="#060409" stroke="#fff" strokeWidth={1.6} />
            </m.g>
          )}

          {stage >= 4 && (
            <m.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.4 }}>
              <circle cx={exitX} cy={scale.y(trade.tp)} r={5} fill={CANDLE_COLORS.tp} fillOpacity={0.25} stroke={CANDLE_COLORS.tp} />
            </m.g>
          )}
        </svg>

        {/* Scanning beam */}
        {stage === 0 && (
          <div aria-hidden className="pointer-events-none absolute inset-y-6 left-[2%] right-[11%] overflow-hidden">
            <div className="animate-sweep absolute inset-y-0 w-28 bg-gradient-to-r from-transparent via-brand-300/20 to-transparent">
              <div className="absolute inset-y-0 right-1/2 w-px bg-brand-300/70" />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {stage === 2 && (
            <m.div
              key="checks"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute left-4 top-4 w-48 rounded-[8px] border border-line-strong bg-surface-1/90 p-3 backdrop-blur-md"
            >
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Rule validation</p>
              <ul className="mt-2 space-y-1.5">
                {CHECKS.map((c, i) => (
                  <m.li
                    key={c}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.18 }}
                    className="flex items-center gap-2 text-[11.5px] text-fg-muted"
                  >
                    <span className="grid size-3.5 place-items-center rounded-[3px] border border-up/50 bg-up/15 text-up">
                      <Check className="size-2.5" strokeWidth={3} />
                    </span>
                    {c}
                  </m.li>
                ))}
              </ul>
            </m.div>
          )}
          {stage === 3 && (
            <m.div
              key="ticket"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute left-4 top-4 w-52 rounded-[8px] border border-line-strong bg-surface-1/90 p-3 backdrop-blur-md"
            >
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Order sent</p>
              <dl className="mt-2 space-y-1 font-mono text-[11px]">
                {[
                  ["Side", "BUY", "text-up"],
                  ["Entry", formatPrice(trade.entry), "text-fg"],
                  ["Stop-loss", formatPrice(trade.sl), "text-down"],
                  ["Take-profit", formatPrice(trade.tp), "text-up"],
                ].map(([k, v, c]) => (
                  <div key={k} className="flex justify-between">
                    <dt className="text-fg-faint">{k}</dt>
                    <dd className={c}>{v}</dd>
                  </div>
                ))}
              </dl>
            </m.div>
          )}
          {stage === 4 && (
            <m.div
              key="result"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute left-4 top-4 rounded-[8px] border border-up/30 bg-up/10 px-3.5 py-2.5 backdrop-blur-md"
            >
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-up">Exit at take-profit</p>
              <p className="mt-1 text-[12px] text-fg-muted">No orders added while open.</p>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <figcaption className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em]">
        <span className="text-fg-subtle">
          Stage {stage + 1}/5 · {STAGES[stage]}
        </span>
        <span className="text-fg-faint">Constructed example</span>
      </figcaption>
    </figure>
  );
}
