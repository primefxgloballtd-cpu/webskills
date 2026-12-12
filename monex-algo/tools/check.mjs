// Site test: visits every built page at desktop and mobile widths and checks
// console errors, internal links, mailto targets, overflow, headings, meta tags and charts.
// Usage: npm run build && npm test     (needs Playwright + Chromium)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { company } from '../src/config.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const port = 8765, base = `http://localhost:${port}`;
const srv = spawn(process.execPath, [path.join(root, 'tools/serve.js')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 600));

const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f === 'index.html') pages.push('/' + path.relative(dist, path.dirname(p)).replace(/\\/g, '/') + (path.dirname(p) === dist ? '' : '/')); } })(dist);
pages.sort();

const fails = [], warns = [];
const linkSet = new Set();
const browser = await chromium.launch();
for (const [w, h, label] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  for (const url of pages) {
    const errors = [];
    page.removeAllListeners('console'); page.removeAllListeners('pageerror');
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    const res = await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    if (res.status() !== 200) fails.push(`${label} ${url}: HTTP ${res.status()}`);
    errors.forEach(e => fails.push(`${label} ${url}: console error: ${e}`));
    const r = await page.evaluate((email) => {
      const out = { issues: [], links: [] };
      const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
      if (sw > cw + 1) {
        const wide = [...document.querySelectorAll('body *')].filter(el => { const b = el.getBoundingClientRect(); return b.right > cw + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.table-wrap'); }).slice(0, 3).map(el => el.tagName + '.' + el.className);
        out.issues.push(`horizontal overflow ${sw}>${cw}: ${wide.join(', ')}`);
      }
      const h1 = document.querySelectorAll('h1').length; if (h1 !== 1) out.issues.push(`${h1} h1 elements`);
      if (!document.title) out.issues.push('no title');
      const d = document.querySelector('meta[name="description"]'); if (!d || d.content.length < 50) out.issues.push('description missing/short');
      if (d && d.content.length > 170) out.issues.push(`description long (${d.content.length})`);
      if (document.title.length > 70) out.issues.push(`title long (${document.title.length}): ${document.title}`);
      document.querySelectorAll('a[href]').forEach(a => {
        const href = a.getAttribute('href');
        if (href.startsWith('mailto:')) { if (!href.startsWith('mailto:' + email)) out.issues.push('mailto to wrong address: ' + href.slice(0, 60)); }
        else if (href.startsWith('/') || href.startsWith('#')) out.links.push(href.startsWith('#') ? location.pathname + href : href);
        if (!a.textContent.trim() && !a.getAttribute('aria-label')) out.issues.push('link without name: ' + href);
      });
      document.querySelectorAll('button').forEach(b => { if (!b.textContent.trim() && !b.getAttribute('aria-label')) out.issues.push('button without name'); });
      document.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) out.issues.push('img without alt'); });
      // heading order
      let last = 0; document.querySelectorAll('main h1, main h2, main h3, main h4').forEach(hh => { const n = +hh.tagName[1]; if (last && n > last + 1) out.issues.push(`heading jumps h${last}→h${n}: ${hh.textContent.trim().slice(0, 40)}`); last = n; });
      // charts drew something
      document.querySelectorAll('canvas').forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.width < 10 || r.height < 10) out.issues.push(`canvas ${i} has no size`); });
      // tap targets on mobile
      if (innerWidth < 500) document.querySelectorAll('.btn, .nav-link, .menu-btn, .chip, .tab, .copy-btn').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.height < 36) out.issues.push(`small tap target (${Math.round(r.height)}px): ${el.textContent.trim().slice(0, 30)}`); });
      // ids for in-page anchors
      out.ids = [...document.querySelectorAll('[id]')].map(e => e.id);
      return out;
    }, company.email);
    r.issues.forEach(i => (i.startsWith('description long') || i.startsWith('title long') ? warns : fails).push(`${label} ${url}: ${i}`));
    r.links.forEach(l => linkSet.add(l));
    // check that canvases actually have drawn pixels (scroll each into view first)
    if (label === 'desktop') {
      const blank = await page.evaluate(async () => {
        const res = [];
        for (const c of document.querySelectorAll('canvas')) {
          c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 1600));
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 400) if (d[i]) n++;
          if (n < 20) res.push(c.getAttribute('aria-label') || 'canvas');
        }
        return res;
      });
      blank.forEach(b => fails.push(`${label} ${url}: blank chart: ${b.slice(0, 60)}`));
    }
  }
  await ctx.close();
}

// internal links resolve (and anchors exist)
for (const l of linkSet) {
  const [p, hash] = l.split('#');
  const res = await fetch(base + p, { redirect: 'manual' });
  if (res.status !== 200) { fails.push(`broken link: ${l} (${res.status})`); continue; }
  if (hash) { const html = await res.text(); if (!html.includes(`id="${hash}"`)) fails.push(`missing anchor: ${l}`); }
}

// interactive checks on the demo page
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + '/demo/');
  const chip = page.locator('[data-toggle="signals"]').first();
  await chip.click(); if (await chip.getAttribute('aria-pressed') !== 'false') fails.push('demo: overlay toggle did not switch off');
  await chip.click(); if (await chip.getAttribute('aria-pressed') !== 'true') fails.push('demo: overlay toggle did not switch on');
  await page.locator('[data-tf="240"]').first().click(); if (await page.locator('[data-tf="240"]').first().getAttribute('aria-pressed') !== 'true') fails.push('demo: timeframe button failed');
  const px = await page.locator('[data-px]').first().textContent(); if (!/\d/.test(px)) fails.push('demo: price readout empty');
  // dropdown + mobile menu
  await page.goto(base + '/');
  await page.locator('[aria-controls="dd-products"]').click();
  if (!(await page.locator('#dd-products').evaluate(e => e.classList.contains('open')))) fails.push('nav: products dropdown did not open');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.menu-btn').click();
  if (!(await page.locator('#mobile-menu').evaluate(e => e.classList.contains('open')))) fails.push('nav: mobile menu did not open');
  // contact composer validation
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base + '/contact/');
  await page.locator('#contact-form button[type="submit"]').click();
  if (!(await page.locator('#contact-form .field.invalid').count())) fails.push('contact: empty form was not flagged');
  await ctx.close();
}
await browser.close();
srv.kill();

console.log(`Checked ${pages.length} pages × 2 viewports, ${linkSet.size} internal links.`);
warns.forEach(w => console.log('WARN ' + w));
fails.forEach(f => console.log('FAIL ' + f));
console.log(fails.length ? `\n${fails.length} failure(s)` : '\nAll checks passed');
process.exit(fails.length ? 1 : 0);
