import type { Candle } from "./candles";
import { formatPrice } from "./candles";

export const CANDLE_COLORS = {
  bull: "#ECE3FA",
  bear: "#8E3FD1",
  grid: "rgba(210,208,217,0.06)",
  axis: "#8c8597",
  tp: "#3dd6a3",
  sl: "#ff5e7e",
  brand: "#c879fd",
};

export type PlotScale = {
  x: (i: number) => number;
  y: (p: number) => number;
  invertY: (py: number) => number;
  band: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

export function makeScale({
  width,
  height,
  count,
  min,
  max,
  padding = { top: 16, right: 64, bottom: 20, left: 10 },
}: {
  width: number;
  height: number;
  count: number;
  min: number;
  max: number;
  padding?: { top: number; right: number; bottom: number; left: number };
}): PlotScale {
  const left = padding.left;
  const right = width - padding.right;
  const top = padding.top;
  const bottom = height - padding.bottom;
  const band = (right - left) / Math.max(1, count);
  const span = max - min || 1;
  return {
    x: (i) => left + band * i + band / 2,
    y: (p) => top + ((max - p) / span) * (bottom - top),
    invertY: (py) => max - ((py - top) / (bottom - top)) * span,
    band,
    left,
    right,
    top,
    bottom,
    width,
    height,
  };
}

export function GridLines({ scale, ticks }: { scale: PlotScale; ticks: number[] }) {
  return (
    <g aria-hidden>
      {ticks.map((t) => (
        <line key={t} x1={scale.left} x2={scale.right} y1={scale.y(t)} y2={scale.y(t)} stroke={CANDLE_COLORS.grid} />
      ))}
    </g>
  );
}

export function PriceAxis({ scale, ticks, avoid = [] }: { scale: PlotScale; ticks: number[]; avoid?: number[] }) {
  // Skip tick labels that would collide with level tags drawn on the axis.
  const visible = ticks.filter((t) => avoid.every((p) => Math.abs(scale.y(t) - scale.y(p)) > 13));
  return (
    <g aria-hidden fontFamily="var(--font-geist-mono), ui-monospace, monospace" fontSize="10" fill={CANDLE_COLORS.axis}>
      {visible.map((t) => (
        <text key={t} x={scale.right + 8} y={scale.y(t) + 3.5}>
          {formatPrice(t)}
        </text>
      ))}
    </g>
  );
}

export function Candles({
  candles,
  scale,
  offset = 0,
  dimUntil,
  emphasise,
}: {
  candles: Candle[];
  scale: PlotScale;
  /** index offset applied to x positions */
  offset?: number;
  /** render candles before this index at reduced opacity */
  dimUntil?: number;
  /** [from, to] inclusive index range to emphasise */
  emphasise?: [number, number] | null;
}) {
  const w = Math.max(2, scale.band * 0.58);
  return (
    <g>
      {candles.map((k, i) => {
        const idx = i + offset;
        const bull = k.c >= k.o;
        const color = bull ? CANDLE_COLORS.bull : CANDLE_COLORS.bear;
        const x = scale.x(idx);
        const yO = scale.y(k.o);
        const yC = scale.y(k.c);
        const bodyTop = Math.min(yO, yC);
        const bodyH = Math.max(1, Math.abs(yC - yO));
        const inEmph = emphasise ? idx >= emphasise[0] && idx <= emphasise[1] : false;
        const dim = (dimUntil !== undefined && idx < dimUntil) || (emphasise && !inEmph);
        return (
          <g key={idx} opacity={dim ? 0.38 : 1}>
            <line x1={x} x2={x} y1={scale.y(k.h)} y2={scale.y(k.l)} stroke={color} strokeOpacity={0.75} strokeWidth={1} />
            <rect
              x={x - w / 2}
              y={bodyTop}
              width={w}
              height={bodyH}
              rx={0.8}
              fill={bull ? color : color}
              fillOpacity={bull ? 0.92 : 0.95}
            />
          </g>
        );
      })}
    </g>
  );
}

export function LevelLine({
  scale,
  price,
  fromX,
  color,
  label,
  dashed = false,
  side = "left",
}: {
  scale: PlotScale;
  price: number;
  fromX?: number;
  color: string;
  label?: string;
  dashed?: boolean;
  side?: "left" | "right";
}) {
  const y = scale.y(price);
  const x1 = fromX ?? scale.left;
  return (
    <g>
      <line
        x1={x1}
        x2={scale.right}
        y1={y}
        y2={y}
        stroke={color}
        strokeWidth={1}
        strokeDasharray={dashed ? "4 4" : undefined}
        strokeOpacity={0.9}
      />
      <g transform={`translate(${scale.right + 2}, ${y - 8})`}>
        <rect width={60} height={16} rx={3} fill={color} fillOpacity={0.16} stroke={color} strokeOpacity={0.6} />
        <text
          x={30}
          y={11.5}
          textAnchor="middle"
          fontSize="9.5"
          fontFamily="var(--font-geist-mono), ui-monospace, monospace"
          fill={color}
        >
          {formatPrice(price)}
        </text>
      </g>
      {label && (
        <text
          x={side === "left" ? x1 + 6 : scale.right - 6}
          y={y - 5}
          textAnchor={side === "left" ? "start" : "end"}
          fontSize="9"
          letterSpacing="0.12em"
          fontFamily="var(--font-geist-mono), ui-monospace, monospace"
          fill={color}
        >
          {label}
        </text>
      )}
    </g>
  );
}
