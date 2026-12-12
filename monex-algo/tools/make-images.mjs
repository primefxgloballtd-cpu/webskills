// Renders favicon PNGs, the 512px logo and the 1200x630 Open Graph image into static/.
// Needs Playwright with Chromium. Usage: npm run images
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { logoMark } from '../src/layout.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const stat = path.join(root, 'static');
const svg = logoMark('g').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
fs.writeFileSync(path.join(stat, 'favicon.svg'), svg);

const browser = await chromium.launch();
const page = await browser.newPage();

async function icon(size, file, pad = 0) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:${pad ? '#07090F' : 'transparent'};display:grid;place-items:center;width:${size}px;height:${size}px">${svg.replace('<svg ', `<svg width="${size - pad * 2}" height="${size - pad * 2}" `)}</body></html>`);
  await page.screenshot({ path: path.join(stat, file), omitBackground: !pad });
}
await icon(32, 'favicon-32.png');
await icon(180, 'apple-touch-icon.png', 18);
await icon(512, 'assets/img/logo-512.png', 40);

// Open Graph image
const css = pathToFileURL(path.join(stat, 'assets/css/styles.css')).href;
const chartJs = pathToFileURL(path.join(stat, 'assets/js/chart.js')).href;
await page.setViewportSize({ width: 1200, height: 630 });
const tmp = path.join(stat, '_og.html');
fs.writeFileSync(tmp, `<!DOCTYPE html><html class="js"><head><link rel="stylesheet" href="${css}"><style>
body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(ellipse 70% 80% at 85% 10%,rgba(121,92,255,.32),transparent 60%),radial-gradient(ellipse 60% 70% at 0% 100%,rgba(66,99,255,.3),transparent 60%),#07090F}
.og{display:grid;grid-template-columns:470px 1fr;gap:36px;padding:64px 0 0 64px;height:100%}
.og h1{font-size:62px;line-height:1.02;letter-spacing:-.04em;margin-top:30px}
.og p{color:#C9D0E2;font-size:22px;margin-top:22px;line-height:1.45}
.og .chip2{display:inline-flex;margin-top:30px;font:500 15px/1 var(--f-mono);color:#A9B4FF;padding:10px 14px;border:1px solid rgba(121,92,255,.4);border-radius:999px}
.frame{border-radius:22px 0 0 0;border:1px solid rgba(255,255,255,.12);border-right:0;border-bottom:0;background:#0D111B;height:640px;overflow:hidden;box-shadow:0 0 80px -20px rgba(66,99,255,.5)}
.frame canvas{width:100%;height:600px}
.logo svg{width:44px;height:44px}.logo-word{font-size:20px}
</style></head><body><div class="og">
<div><a class="logo">${logoMark('o')}<span class="logo-word">MONEX <span>ALGO</span></span></a>
<h1><span class="grad-text">See the Market.</span><br>Trade with Clarity.</h1>
<p>Trading indicators and market analysis software for TradingView.</p>
<span class="chip2">Forex · Gold · Crypto · Indices · Stocks</span></div>
<div class="frame"><canvas data-mini="signals,structure,trend,sr,liquidity" data-seed="7"></canvas></div>
</div><script src="${chartJs}"></script></body></html>`);
await page.goto(pathToFileURL(tmp).href);
await page.waitForTimeout(2200);
await page.screenshot({ path: path.join(stat, 'assets/img/og-image.png') });
fs.rmSync(tmp);
await browser.close();
console.log('Images written to static/');
