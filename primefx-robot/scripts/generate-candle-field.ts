/**
 * Generates public/brand/candle-field.svg — the decorative candlestick band used
 * behind the final call-to-action. Run: node --experimental-strip-types scripts/generate-candle-field.ts
 */
import { writeFileSync } from "node:fs";
import { generateSeries } from "../src/components/viz/candles.ts";

const field = generateSeries(77, 96, 100, { vol: 2.2, wick: 1.4, driftFn: (i) => Math.sin((i / 96) * Math.PI * 4) * 1.1 });
const W = 1200;
const H = 360;
const lo = Math.min(...field.map((k) => k.l));
const hi = Math.max(...field.map((k) => k.h));
const band = W / field.length;
const y = (v: number) => (H - ((v - lo) / (hi - lo)) * (H - 40) - 20).toFixed(1);
const parts = field.map((k, i) => {
  const x = i * band + band / 2;
  const bull = k.c >= k.o;
  const color = bull ? "#dbb6ff" : "#7d26b6";
  const top = Math.min(Number(y(k.o)), Number(y(k.c)));
  const h = Math.max(1, Math.abs(Number(y(k.o)) - Number(y(k.c))));
  return `<path d="M${x.toFixed(1)} ${y(k.h)}V${y(k.l)}" stroke="${color}"/><rect x="${(x - band * 0.3).toFixed(1)}" y="${top.toFixed(1)}" width="${(band * 0.6).toFixed(1)}" height="${h.toFixed(1)}" fill="${color}"/>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${parts.join("")}</svg>\n`;
writeFileSync(new URL("../public/brand/candle-field.svg", import.meta.url), svg);
console.log(`candle-field.svg: ${svg.length} bytes`);
