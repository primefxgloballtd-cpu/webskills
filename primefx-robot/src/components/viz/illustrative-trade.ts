import { type Candle, generateSeries, mulberry32, nextCandle } from "./candles";

/**
 * Builds a constructed (illustrative) long trade: trend, pullback/base,
 * entry, then a move that reaches the 2R target. Deterministic per seed.
 * NOT a historical trade.
 */
export function buildIllustrativeTrade(seed = 7, start = 4140) {
  const pre = generateSeries(seed, 46, start, {
    vol: 1.7,
    wick: 1.1,
    driftFn: (i) => (i < 26 ? 0.42 : i < 38 ? -0.38 : 0.06),
  });
  const entryIndex = pre.length - 1;
  const entry = pre[entryIndex].c;
  const base = pre.slice(38);
  // Stop sits below the pullback base, with a sensible minimum distance.
  const risk = Math.max(entry - (Math.min(...base.map((k) => k.l)) - 0.8), 5.5);
  const sl = entry - risk;
  const tp = entry + risk * 2;

  const rand = mulberry32(seed * 31 + 5);
  const post: Candle[] = [];
  let prev = entry;
  let exitIndex = -1;
  for (let i = 0; i < 18; i++) {
    const remaining = tp - prev;
    const drift = Math.max(0.35, remaining / Math.max(2, 12 - i));
    let k = nextCandle(prev, rand, { drift, vol: 1.3, wick: 0.9 });
    // the position needs time to develop: no exit during the first bars
    if (i < 7 && k.h >= tp - 0.8) k = { ...k, h: tp - 0.8 - rand(), c: Math.min(k.c, tp - 1.2) };
    // keep the illustrative path above the stop
    if (k.l <= sl + 0.6) k = { ...k, l: sl + 0.6 + rand(), o: Math.max(k.o, sl + 1), c: Math.max(k.c, sl + 1.2) };
    k.h = Math.max(k.h, k.o, k.c);
    k.l = Math.min(k.l, k.o, k.c);
    if (k.h >= tp) {
      k = { ...k, h: Math.max(k.h, tp + 0.4), c: Math.min(Math.max(k.c, tp - 0.2), tp + 0.3) };
      k.l = Math.min(k.l, k.o, k.c);
      post.push(k);
      exitIndex = entryIndex + post.length;
      break;
    }
    post.push(k);
    prev = k.c;
  }
  if (exitIndex === -1) exitIndex = entryIndex + post.length;
  // a few candles after the exit for context
  for (let i = 0; i < 5; i++) post.push(nextCandle(post[post.length - 1].c, rand, { drift: -0.1, vol: 1.4 }));

  return { candles: [...pre, ...post], entryIndex, exitIndex, entry, sl, tp, risk };
}

/** Mirror a long illustration into a short one (price reflected around the entry). */
export function mirrorTrade(t: ReturnType<typeof buildIllustrativeTrade>) {
  const pivot = t.entry;
  const flip = (v: number) => 2 * pivot - v;
  return {
    ...t,
    candles: t.candles.map((k) => ({ o: flip(k.o), c: flip(k.c), h: flip(k.l), l: flip(k.h) })),
    sl: flip(t.sl),
    tp: flip(t.tp),
  };
}
