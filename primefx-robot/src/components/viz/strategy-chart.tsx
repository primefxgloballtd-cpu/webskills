"use client";

import { useMemo, useRef, useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";
import { formatPrice, priceExtent, priceTicks } from "./candles";
import { CANDLE_COLORS, Candles, GridLines, LevelLine, PriceAxis, makeScale } from "./candle-svg";
import { buildIllustrativeTrade, mirrorTrade } from "./illustrative-trade";

const LONG = buildIllustrativeTrade(23, 4160);
const SHORT = mirrorTrade(buildIllustrativeTrade(31, 4160));
const W = 760;
const H = 400;

/** Interactive, clearly-labelled ILLUSTRATIVE trade showing entry, stop-loss, take-profit and R zones. */
export function StrategyChart() {
  const [side, setSide] = useState<"long" | "short">("long");
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const t = side === "long" ? LONG : SHORT;

  const { scale, ticks } = useMemo(() => {
    const { min, max } = priceExtent(t.candles, [t.sl, t.tp], 0.08);
    return {
      scale: makeScale({ width: W, height: H, count: t.candles.length, min, max, padding: { top: 24, right: 70, bottom: 24, left: 12 } }),
      ticks: priceTicks(min, max, 6),
    };
  }, [t]);

  const entryX = scale.x(t.entryIndex);
  const exitX = scale.x(t.exitIndex);
  const k = hover !== null ? t.candles[hover] : t.candles[t.entryIndex];
  const idx = hover ?? t.entryIndex;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round((x - scale.left - scale.band / 2) / scale.band);
    setHover(i >= 0 && i < t.candles.length ? i : null);
  };

  const riskAbs = Math.abs(t.entry - t.sl);
  const zoneLabels = [
    { text: `REWARD 2R · $${formatPrice(riskAbs * 2)}`, y: (scale.y(t.tp) + scale.y(t.entry)) / 2, color: CANDLE_COLORS.tp },
    { text: `RISK 1R · $${formatPrice(riskAbs)}`, y: (scale.y(t.sl) + scale.y(t.entry)) / 2, color: CANDLE_COLORS.sl },
  ];
  const tag = (i: number) =>
    i === t.entryIndex ? "Entry candle" : i === t.exitIndex ? "Exit · target reached" : i > t.entryIndex && i < t.exitIndex ? "Position open" : null;

  return (
    <figure className="panel-raised overflow-hidden" aria-label={`Illustrative ${side} trade with entry, stop-loss and take-profit. Not a historical trade.`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded-[4px] border border-warn/30 bg-warn/10 px-1.5 py-px font-mono text-[9.5px] uppercase tracking-[0.14em] text-warn">
            Illustrative example
          </span>
          <span className="hidden text-[12px] text-fg-faint sm:inline">Constructed to explain the mechanics — not a historical trade</span>
        </div>
        <Segmented
          size="sm"
          label="Example direction"
          value={side}
          onValueChange={(v) => {
            setSide(v);
            setHover(null);
          }}
          options={[
            { value: "long", label: "Long" },
            { value: "short", label: "Short" },
          ]}
        />
      </div>

      {/* OHLC readout */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line px-4 py-2 font-mono text-[11px]" aria-live="polite">
        <span className="text-fg-subtle">XAUUSD · bar {idx + 1}</span>
        {(["o", "h", "l", "c"] as const).map((f) => (
          <span key={f} className="text-fg-faint">
            {f.toUpperCase()} <span className={cn("tabular", k.c >= k.o ? "text-fg" : "text-brand-200")}>{formatPrice(k[f])}</span>
          </span>
        ))}
        {tag(idx) && <span className="text-brand-200">{tag(idx)}</span>}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full touch-pan-y select-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`Illustrative ${side} trade. Entry ${formatPrice(t.entry)}, stop-loss ${formatPrice(t.sl)}, take-profit ${formatPrice(t.tp)}, risk-to-reward 1 to 2.`}
      >
        <defs>
          <linearGradient id="st-tp" x1="0" y1={side === "long" ? 0 : 1} x2="0" y2={side === "long" ? 1 : 0}>
            <stop offset="0" stopColor={CANDLE_COLORS.tp} stopOpacity="0.24" />
            <stop offset="1" stopColor={CANDLE_COLORS.tp} stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="st-sl" x1="0" y1={side === "long" ? 0 : 1} x2="0" y2={side === "long" ? 1 : 0}>
            <stop offset="0" stopColor={CANDLE_COLORS.sl} stopOpacity="0.05" />
            <stop offset="1" stopColor={CANDLE_COLORS.sl} stopOpacity="0.24" />
          </linearGradient>
        </defs>
        <GridLines scale={scale} ticks={ticks} />
        <PriceAxis scale={scale} ticks={ticks} avoid={[t.tp, t.entry, t.sl]} />

        {/* Reward & risk zones */}
        <rect
          x={entryX}
          y={Math.min(scale.y(t.tp), scale.y(t.entry))}
          width={exitX - entryX}
          height={Math.abs(scale.y(t.entry) - scale.y(t.tp))}
          fill="url(#st-tp)"
          stroke={CANDLE_COLORS.tp}
          strokeOpacity={0.25}
        />
        <rect
          x={entryX}
          y={Math.min(scale.y(t.sl), scale.y(t.entry))}
          width={exitX - entryX}
          height={Math.abs(scale.y(t.entry) - scale.y(t.sl))}
          fill="url(#st-sl)"
          stroke={CANDLE_COLORS.sl}
          strokeOpacity={0.25}
        />
        <Candles candles={t.candles} scale={scale} />

        {/* Zone labels are drawn above the candles on a backing pill so they stay legible. */}
        {zoneLabels.map((l) => (
          <g key={l.text} fontFamily="var(--font-geist-mono), monospace" fontSize="10" letterSpacing="0.1em">
            <rect
              x={entryX + 6}
              y={l.y - 9}
              width={l.text.length * 7.1 + 12}
              height={17}
              rx={4}
              fill="#0b0812"
              fillOpacity={0.92}
              stroke={l.color}
              strokeOpacity={0.35}
            />
            <text x={entryX + 12} y={l.y + 3.5} fill={l.color}>
              {l.text}
            </text>
          </g>
        ))}

        <LevelLine scale={scale} price={t.tp} fromX={entryX} color={CANDLE_COLORS.tp} />
        <LevelLine scale={scale} price={t.entry} fromX={entryX} color="#d2d0d9" dashed />
        <LevelLine scale={scale} price={t.sl} fromX={entryX} color={CANDLE_COLORS.sl} />

        <circle cx={entryX} cy={scale.y(t.entry)} r={4.5} fill="#060409" stroke="#fff" strokeWidth={1.6} />
        <circle cx={exitX} cy={scale.y(t.tp)} r={4.5} fill={CANDLE_COLORS.tp} fillOpacity={0.3} stroke={CANDLE_COLORS.tp} strokeWidth={1.4} />

        {hover !== null && (
          <g pointerEvents="none">
            <line x1={scale.x(hover)} x2={scale.x(hover)} y1={scale.top} y2={scale.bottom} stroke="rgba(200,121,253,0.55)" strokeDasharray="3 3" />
            <rect x={scale.x(hover) - scale.band / 2} y={scale.top} width={scale.band} height={scale.bottom - scale.top} fill="rgba(200,121,253,0.05)" />
          </g>
        )}
      </svg>

      <div className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
        {[
          ["Direction", side === "long" ? "Long (buy)" : "Short (sell)"],
          ["Stop distance", `$${formatPrice(riskAbs)}`],
          ["Target distance", `$${formatPrice(riskAbs * 2)}`],
          ["Risk : reward", "1 : 2"],
        ].map(([a, b]) => (
          <div key={a} className="border-line px-4 py-3 [&:not(:last-child)]:border-r max-sm:[&:nth-child(2)]:border-r-0 max-sm:[&:nth-child(-n+2)]:border-b">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-faint">{a}</p>
            <p className="mt-1 font-mono text-[13px] text-fg">{b}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}
