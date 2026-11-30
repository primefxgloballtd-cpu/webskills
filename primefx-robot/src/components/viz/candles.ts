/**
 * Deterministic candlestick generation for ILLUSTRATIVE visualisations only.
 * Nothing produced here represents real market data or trading results.
 */

export type Candle = { o: number; h: number; l: number; c: number };

/** Small, fast seeded PRNG so server and client render identical charts. */
export function mulberry32(seed: number) {
  let s = seed >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function nextCandle(
  prevClose: number,
  rand: () => number,
  { drift = 0, vol = 2.1, wick = 1.25 }: { drift?: number; vol?: number; wick?: number } = {},
): Candle {
  const o = prevClose;
  const c = o + drift + gaussian(rand) * vol;
  const h = Math.max(o, c) + Math.abs(gaussian(rand)) * wick;
  const l = Math.min(o, c) - Math.abs(gaussian(rand)) * wick;
  return { o, h, l, c };
}

export function generateSeries(
  seed: number,
  count: number,
  start: number,
  opts?: { drift?: number; vol?: number; wick?: number; driftFn?: (i: number) => number },
): Candle[] {
  const rand = mulberry32(seed);
  const out: Candle[] = [];
  let prev = start;
  for (let i = 0; i < count; i++) {
    const drift = opts?.driftFn ? opts.driftFn(i) : (opts?.drift ?? 0);
    const c = nextCandle(prev, rand, { drift, vol: opts?.vol, wick: opts?.wick });
    out.push(c);
    prev = c.c;
  }
  return out;
}

export function priceExtent(candles: Candle[], extra: number[] = [], padRatio = 0.08) {
  let min = Infinity;
  let max = -Infinity;
  for (const k of candles) {
    if (k.l < min) min = k.l;
    if (k.h > max) max = k.h;
  }
  for (const v of extra) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const pad = (max - min) * padRatio || 1;
  return { min: min - pad, max: max + pad };
}

export function formatPrice(v: number) {
  return v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Evenly spaced "nice" tick values for a price axis. */
export function priceTicks(min: number, max: number, count = 5) {
  const span = max - min;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm >= 5 ? 5 : norm >= 2 ? 2 : 1) * mag;
  const first = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = first; v <= max; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks;
}
