/* MONEX ALGO — illustrative chart engine.
   Draws a candlestick chart from a SIMULATED, seeded price series and computes the overlays
   (structure, liquidity, zones, trend, signals, risk levels) from that series. Nothing here is
   live market data or a record of real performance. No external libraries. */
(function () {
  'use strict';

  const C = {
    bull: '#22C997', bear: '#F05265', accent: '#4263FF', accent2: '#795CFF',
    text: '#F5F7FF', muted: '#929BAD', grid: 'rgba(255,255,255,0.045)', axis: 'rgba(255,255,255,0.08)',
    amber: '#F7C97A',
  };
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OVERLAYS = ['signals', 'structure', 'liquidity', 'trend', 'risk', 'sr'];

  // ── Seeded random + series ──────────────────────────────────
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function series(seed, n, tf) {
    const r = rng(seed * 7919 + tf);
    const out = [];
    let price = 2650 + (r() - 0.5) * 40;
    const vol = price * 0.0015 * Math.sqrt(tf / 60);
    let drift = 0, left = 0, phase = 0;
    const plan = [0.42, -0.32, 0.05, 0.38, -0.36, 0.4, -0.1, 0.45];
    const t0 = Date.UTC(2026, 10, 3, 0, 0) / 60000;
    for (let i = 0; i < n; i++) {
      if (left <= 0) { drift = vol * plan[phase % plan.length] * (0.7 + r() * 0.6); left = 14 + Math.floor(r() * 22); phase++; }
      left--;
      const o = price;
      const c = o + drift + gauss(r) * vol * 0.85;
      const h = Math.max(o, c) + Math.abs(gauss(r)) * vol * 0.5;
      const l = Math.min(o, c) - Math.abs(gauss(r)) * vol * 0.5;
      out.push({ t: (t0 + i * tf) * 60000, o, h, l, c });
      price = c;
    }
    return out;
  }

  // ── Indicator maths ─────────────────────────────────────────
  function ema(vals, len) { const k = 2 / (len + 1); const out = []; let p = vals[0]; for (let i = 0; i < vals.length; i++) { p = i ? vals[i] * k + p * (1 - k) : vals[0]; out.push(p); } return out; }
  function atr(b, len) {
    const tr = b.map((x, i) => i ? Math.max(x.h - x.l, Math.abs(x.h - b[i - 1].c), Math.abs(x.l - b[i - 1].c)) : x.h - x.l);
    const out = []; let p = tr[0];
    for (let i = 0; i < tr.length; i++) { p = i ? (p * (len - 1) + tr[i]) / len : tr[0]; out.push(p); }
    return out;
  }

  function analyse(b) {
    const n = b.length, L = 4, R = 4;
    const closes = b.map(x => x.c);
    const fast = ema(closes, 21), slow = ema(closes, 55), a = atr(b, 14);
    const piv = [];
    for (let i = L; i < n - R; i++) {
      let isH = true, isL = true;
      for (let k = i - L; k <= i + R; k++) {
        if (k === i) continue;
        if (k < i ? b[k].h >= b[i].h : b[k].h > b[i].h) isH = false;
        if (k < i ? b[k].l <= b[i].l : b[k].l < b[i].l) isL = false;
      }
      if (isH) piv.push({ type: 'H', i, conf: i + R, price: b[i].h });
      if (isL) piv.push({ type: 'L', i, conf: i + R, price: b[i].l });
    }
    // Structure labels
    let lastH = null, lastL = null;
    piv.forEach(p => {
      if (p.type === 'H') { p.label = lastH ? (p.price > lastH.price ? 'HH' : 'LH') : 'H'; lastH = p; }
      else { p.label = lastL ? (p.price > lastL.price ? 'HL' : 'LL') : 'L'; lastL = p; }
    });
    // Breaks of structure + signals
    const breaks = [], signals = [];
    let activeH = null, activeL = null, dir = 0, lastSig = 0, pending = null;
    let pi = 0;
    for (let j = 0; j < n; j++) {
      while (pi < piv.length && piv[pi].conf <= j) { const p = piv[pi++]; if (p.type === 'H') activeH = p; else activeL = p; }
      let brk = null;
      if (activeH && b[j].c > activeH.price) { brk = { dir: 1, from: activeH.i, to: j, price: activeH.price, kind: dir === -1 ? 'CHoCH' : 'BOS' }; activeH = null; dir = 1; }
      else if (activeL && b[j].c < activeL.price) { brk = { dir: -1, from: activeL.i, to: j, price: activeL.price, kind: dir === 1 ? 'CHoCH' : 'BOS' }; activeL = null; dir = -1; }
      if (brk) { breaks.push(brk); pending = { dir: brk.dir, at: j }; }
      if (pending && j - pending.at <= 8 && pending.dir !== lastSig) {
        const aligned = pending.dir === 1 ? fast[j] > slow[j] : fast[j] < slow[j];
        if (aligned && j > 30) {
          const d = pending.dir, entry = b[j].c;
          const swing = [...piv].reverse().find(p => p.conf <= j && p.type === (d === 1 ? 'L' : 'H'));
          let sl = swing ? swing.price - d * a[j] * 0.2 : entry - d * a[j] * 1.5;
          let risk = Math.abs(entry - sl);
          if (risk > a[j] * 3) risk = a[j] * 3; if (risk < a[j] * 0.8) risk = a[j] * 0.8;
          sl = entry - d * risk;
          signals.push({ i: j, dir: d, entry, sl, tp: [1, 2, 3].map(m => entry + d * risk * m) });
          lastSig = d; pending = null;
        }
      }
    }
    // Liquidity: untested swing points and sweeps
    const liq = [];
    piv.forEach(p => {
      let hit = -1;
      for (let j = p.conf + 1; j < n; j++) { if (p.type === 'H' ? b[j].h > p.price : b[j].l < p.price) { hit = j; break; } }
      if (hit === -1) liq.push({ ...p, state: 'rest' });
      else if (p.type === 'H' ? b[hit].c < p.price : b[hit].c > p.price) liq.push({ ...p, state: 'swept', at: hit });
    });
    // Equal highs / lows
    const eq = [];
    for (let x = 0; x < piv.length; x++) for (let y = x + 1; y < piv.length; y++) {
      const p = piv[x], q = piv[y];
      if (p.type === q.type && q.i - p.i > 6 && q.i - p.i < 60 && Math.abs(p.price - q.price) < a[q.i] * 0.18) eq.push({ type: p.type, i1: p.i, i2: q.i, price: (p.price + q.price) / 2 });
    }
    // Support / resistance zones from pivot clusters
    const pts = piv.map(p => ({ price: p.price, i: p.i })).sort((m, k) => m.price - k.price);
    const avgAtr = a.reduce((s, v) => s + v, 0) / n;
    const clusters = [];
    pts.forEach(p => { const c = clusters[clusters.length - 1]; if (c && p.price - c.hi < avgAtr * 0.55) { c.hi = p.price; c.n++; c.start = Math.min(c.start, p.i); } else clusters.push({ lo: p.price, hi: p.price, n: 1, start: p.i }); });
    const last = b[n - 1].c;
    const zones = clusters.filter(c => c.n >= 2).map(c => ({ lo: c.lo - avgAtr * 0.12, hi: c.hi + avgAtr * 0.12, start: c.start, n: c.n }));
    const above = zones.filter(z => z.lo > last).sort((m, k) => m.lo - k.lo).slice(0, 2).map(z => ({ ...z, kind: 'R' }));
    const below = zones.filter(z => z.hi < last).sort((m, k) => k.hi - m.hi).slice(0, 2).map(z => ({ ...z, kind: 'S' }));
    return { fast, slow, atr: a, piv, breaks, signals, liq, eq, zones: above.concat(below) };
  }

  // ── Formatting ──────────────────────────────────────────────
  const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtTime(t, tf) { const d = new Date(t); const hh = String(d.getUTCHours()).padStart(2, '0'), mm = String(d.getUTCMinutes()).padStart(2, '0'); return tf >= 240 ? d.getUTCDate() + ' ' + MON[d.getUTCMonth()] : (d.getUTCHours() === 0 && d.getUTCMinutes() === 0 ? d.getUTCDate() + ' ' + MON[d.getUTCMonth()] : hh + ':' + mm); }
  function niceStep(range, ticks) { const raw = range / ticks; const p = Math.pow(10, Math.floor(Math.log10(raw))); const m = raw / p; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function tagLabel(ctx, text, x, y, bg, fg, align) {
    ctx.font = '600 10px ' + MONO; const w = ctx.measureText(text).width + 10, h = 16;
    const lx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    ctx.fillStyle = bg; rrect(ctx, lx, y - h / 2, w, h, 4); ctx.fill();
    ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, lx + 5, y + 0.5);
  }

  // ── Chart ───────────────────────────────────────────────────
  class Chart {
    constructor(canvas, opts) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.o = Object.assign({ seed: 7, tf: 60, n: 220, mini: false, overlays: OVERLAYS.slice(), live: true }, opts);
      this.on = {}; this.alpha = {};
      OVERLAYS.forEach(k => { this.on[k] = this.o.overlays.includes(k); this.alpha[k] = this.on[k] ? 1 : 0; });
      this.progress = reduce ? 1 : 0; this.hover = -1; this.visible = false; this.listeners = [];
      this.load(this.o.seed, this.o.tf);
      this.resize();
      new ResizeObserver(() => { this.resize(); this.draw(); }).observe(canvas);
      if (!this.o.mini) this.bindPointer();
      const io = new IntersectionObserver(es => es.forEach(e => { this.visible = e.isIntersecting; if (e.isIntersecting) { this.start(); } }), { threshold: 0.15 });
      io.observe(canvas);
    }
    load(seed, tf) { this.o.seed = seed; this.o.tf = tf; this.b = series(seed, this.o.n, tf); this.a = analyse(this.b); this.emit(); }
    setTf(tf) { this.load(this.o.seed, tf); this.progress = reduce ? 1 : 0; this.animStart = null; this.loop(); }
    toggle(k, v) { this.on[k] = v === undefined ? !this.on[k] : v; this.loop(); return this.on[k]; }
    onUpdate(fn) { this.listeners.push(fn); fn(this); }
    emit() { this.listeners && this.listeners.forEach(fn => fn(this)); }
    resize() {
      const r = this.cv.getBoundingClientRect(); const d = Math.min(window.devicePixelRatio || 1, 2);
      if (!r.width) return;
      this.w = r.width; this.h = r.height; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
      this.ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    start() {
      if (this.started) { this.loop(); return; }
      this.started = true; this.animStart = null; this.loop();
      if (this.o.live && !this.o.mini && !reduce) this.tick = setInterval(() => { if (this.visible && document.visibilityState === 'visible') this.liveTick(); }, 1400);
    }
    liveTick() {
      const b = this.b, last = b[b.length - 1], r = Math.random;
      const v = this.a.atr[b.length - 1] * 0.18 * (r() - 0.48);
      last.c += v; last.h = Math.max(last.h, last.c); last.l = Math.min(last.l, last.c);
      this.draw(); this.emit();
    }
    loop() { if (this.raf) return; const step = ts => { this.raf = null; let busy = false;
        if (this.progress < 1) { if (this.animStart == null) this.animStart = ts; this.progress = Math.min(1, (ts - this.animStart) / 1300); busy = true; }
        OVERLAYS.forEach(k => { const t = this.on[k] ? 1 : 0; if (this.alpha[k] !== t) { this.alpha[k] = reduce ? t : Math.abs(t - this.alpha[k]) < 0.06 ? t : this.alpha[k] + (t - this.alpha[k]) * 0.22; busy = true; } });
        this.draw(); if (busy) this.raf = requestAnimationFrame(step); };
      this.raf = requestAnimationFrame(step); }

    bindPointer() {
      const cv = this.cv;
      const move = e => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left; const i = Math.floor((x - this.plotL) / this.sp) + this.start0; this.hover = i >= this.start0 && i < this.b.length ? i : -1; this.hy = e.clientY - r.top; this.draw(); this.emit(); };
      cv.addEventListener('pointermove', move);
      cv.addEventListener('pointerdown', move);
      cv.addEventListener('pointerleave', () => { this.hover = -1; this.draw(); this.emit(); });
    }

    draw() {
      const ctx = this.ctx, W = this.w, H = this.h; if (!W) return;
      const mini = this.o.mini, b = this.b, a = this.a, n = b.length;
      ctx.clearRect(0, 0, W, H);
      const axisW = mini ? 0 : 74, axisH = mini ? 0 : 26, top = mini ? 10 : 40;
      const plotL = mini ? 0 : 0, plotR = W - axisW, plotB = H - axisH - (mini ? 10 : 8);
      let want = mini ? Math.max(40, Math.floor(W / 7)) : Math.max(48, Math.min(150, Math.floor((plotR - plotL) / 8.5)));
      // keep the latest marker (and its risk levels) in view on narrow screens
      const lastSig = a.signals[a.signals.length - 1];
      if (!mini && lastSig) want = Math.max(want, Math.min(120, n - lastSig.i + 10));
      const padR = mini ? 3 : Math.max(8, Math.round(want * 0.12));
      const start = Math.max(0, n - want), end = n;
      const sp = (plotR - plotL) / (end - start + padR);
      this.plotL = plotL; this.sp = sp; this.start0 = start;
      const shown = this.progress >= 1 ? end : start + Math.max(1, Math.floor((end - start) * easeOut(this.progress)));
      const ov = k => this.alpha[k] * clamp((this.progress - 0.55) / 0.45);

      // y range
      let lo = Infinity, hi = -Infinity;
      for (let i = start; i < end; i++) { lo = Math.min(lo, b[i].l); hi = Math.max(hi, b[i].h); }
      const sig = a.signals.filter(s => s.i >= start).slice(-1)[0];
      if (sig && this.on.risk) { lo = Math.min(lo, sig.sl, ...sig.tp); hi = Math.max(hi, sig.sl, ...sig.tp); }
      const padY = (hi - lo) * 0.08; lo -= padY; hi += padY;
      const y = v => top + (hi - v) / (hi - lo) * (plotB - top);
      const x = i => plotL + (i - start + 0.5) * sp;
      this.yInv = py => hi - (py - top) / (plotB - top) * (hi - lo);

      // grid + axes
      if (!mini) {
        ctx.font = '500 10.5px ' + MONO; ctx.textBaseline = 'middle';
        const step = niceStep(hi - lo, 6);
        for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
          const yy = Math.round(y(v)) + 0.5; ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(plotL, yy); ctx.lineTo(plotR, yy); ctx.stroke();
          ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.fillText(fmt(v), plotR + 10, yy);
        }
        const every = Math.max(1, Math.round(110 / sp));
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        for (let i = start; i < end; i++) {
          if ((i % every) !== 0) continue;
          const xx = Math.round(x(i)) + 0.5; ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(xx, top - 10); ctx.lineTo(xx, plotB); ctx.stroke();
          ctx.fillStyle = C.muted; ctx.fillText(fmtTime(b[i].t, this.o.tf), xx, plotB + 9);
        }
        ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(plotR + 0.5, top - 10); ctx.lineTo(plotR + 0.5, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, plotB + 0.5); ctx.lineTo(plotR, plotB + 0.5); ctx.stroke();
      }

      ctx.save(); ctx.beginPath(); ctx.rect(plotL, 0, plotR - plotL, plotB); ctx.clip();

      // S/R zones
      if (ov('sr') > 0) {
        ctx.globalAlpha = ov('sr');
        a.zones.forEach(z => {
          const col = z.kind === 'R' ? '240,82,101' : '34,201,151';
          const x0 = Math.max(plotL, x(Math.max(z.start, start)) - sp / 2), y0 = y(z.hi), y1 = y(z.lo);
          ctx.fillStyle = 'rgba(' + col + ',0.07)'; ctx.fillRect(x0, y0, plotR - x0, y1 - y0);
          ctx.strokeStyle = 'rgba(' + col + ',0.35)'; ctx.lineWidth = 1; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(x0, Math.round(y0) + .5); ctx.lineTo(plotR, Math.round(y0) + .5); ctx.moveTo(x0, Math.round(y1) + .5); ctx.lineTo(plotR, Math.round(y1) + .5); ctx.stroke();
          if (!mini) tagLabel(ctx, z.kind === 'R' ? 'Resistance' : 'Support', plotR - 6, (y0 + y1) / 2, 'rgba(' + col + ',0.18)', 'rgb(' + col + ')', 'right');
        });
        ctx.globalAlpha = 1;
      }

      // Risk levels for latest marker
      if (sig && ov('risk') > 0 && shown > sig.i) {
        ctx.globalAlpha = ov('risk');
        const x0 = x(sig.i), x1 = plotR - (mini ? 0 : 2);
        const yE = y(sig.entry), yS = y(sig.sl), yT = y(sig.tp[2]);
        ctx.fillStyle = 'rgba(240,82,101,0.10)'; ctx.fillRect(x0, Math.min(yE, yS), x1 - x0, Math.abs(yS - yE));
        ctx.fillStyle = 'rgba(34,201,151,0.08)'; ctx.fillRect(x0, Math.min(yE, yT), x1 - x0, Math.abs(yT - yE));
        const lines = [['Entry', sig.entry, C.text], ['SL', sig.sl, C.bear], ['TP1', sig.tp[0], C.bull], ['TP2', sig.tp[1], C.bull], ['TP3', sig.tp[2], C.bull]];
        lines.forEach(([lab, v, col]) => {
          const yy = Math.round(y(v)) + .5; ctx.strokeStyle = col; ctx.globalAlpha = ov('risk') * (lab === 'Entry' ? .8 : .6); ctx.setLineDash(lab === 'Entry' ? [] : [4, 3]); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = ov('risk');
          if (!mini) tagLabel(ctx, lab + ' ' + fmt(v), x0 + 6, yy - 9, 'rgba(7,9,15,0.75)', col, 'left');
        });
        ctx.globalAlpha = 1;
      }

      // Trend ribbon
      if (ov('trend') > 0) {
        ctx.globalAlpha = ov('trend');
        for (let i = Math.max(start, 1); i < shown; i++) {
          const up = a.fast[i] >= a.slow[i];
          ctx.fillStyle = up ? 'rgba(34,201,151,0.13)' : 'rgba(240,82,101,0.13)';
          ctx.beginPath(); ctx.moveTo(x(i - 1), y(a.fast[i - 1])); ctx.lineTo(x(i), y(a.fast[i])); ctx.lineTo(x(i), y(a.slow[i])); ctx.lineTo(x(i - 1), y(a.slow[i - 1])); ctx.closePath(); ctx.fill();
        }
        [[a.fast, 'rgba(121,92,255,0.9)'], [a.slow, 'rgba(66,99,255,0.7)']].forEach(([arr, col]) => {
          ctx.strokeStyle = col; ctx.lineWidth = mini ? 1.2 : 1.5; ctx.beginPath();
          for (let i = start; i < shown; i++) { const xx = x(i), yy = y(arr[i]); i === start ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }

      // Candles
      const bw = Math.max(1, Math.min(12, sp * 0.62));
      for (let i = start; i < shown; i++) {
        const k = b[i], up = k.c >= k.o, xx = Math.round(x(i));
        ctx.strokeStyle = ctx.fillStyle = up ? C.bull : C.bear;
        ctx.globalAlpha = this.hover >= 0 && this.hover !== i ? 0.85 : 1;
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xx + .5, y(k.h)); ctx.lineTo(xx + .5, y(k.l)); ctx.stroke();
        const yo = y(k.o), yc = y(k.c); const bh = Math.max(1, Math.abs(yc - yo));
        ctx.fillRect(Math.round(xx - bw / 2) + .5, Math.min(yo, yc), Math.max(1, Math.round(bw)), bh);
      }
      ctx.globalAlpha = 1;

      // Structure
      if (ov('structure') > 0) {
        ctx.globalAlpha = ov('structure');
        a.breaks.filter(k => k.to >= start && k.to < shown).forEach(k => {
          const col = k.dir === 1 ? C.bull : C.bear; const yy = Math.round(y(k.price)) + .5;
          ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.setLineDash([5, 3]); ctx.beginPath(); ctx.moveTo(x(Math.max(k.from, start)), yy); ctx.lineTo(x(k.to), yy); ctx.stroke(); ctx.setLineDash([]);
          if (!mini) { ctx.font = '600 9.5px ' + MONO; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = k.dir === 1 ? 'bottom' : 'top'; ctx.fillText(k.kind, (x(Math.max(k.from, start)) + x(k.to)) / 2, yy + (k.dir === 1 ? -3 : 3)); }
        });
        if (!mini && sp >= 4.5) {
          ctx.font = '500 9.5px ' + MONO; ctx.textAlign = 'center';
          a.piv.filter(p => p.i >= start && p.conf < shown && p.label.length === 2).forEach(p => {
            const isH = p.type === 'H'; ctx.fillStyle = isH ? 'rgba(245,247,255,0.7)' : 'rgba(245,247,255,0.7)';
            ctx.textBaseline = isH ? 'bottom' : 'top'; ctx.fillText(p.label, x(p.i), y(p.price) + (isH ? -5 : 5));
          });
        }
        ctx.globalAlpha = 1;
      }

      // Liquidity
      if (ov('liquidity') > 0) {
        ctx.globalAlpha = ov('liquidity');
        const rest = a.liq.filter(l => l.state === 'rest' && l.i >= start);
        rest.slice(-4).forEach(l => {
          const yy = Math.round(y(l.price)) + .5; ctx.strokeStyle = C.amber; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
          ctx.beginPath(); ctx.moveTo(x(l.i), yy); ctx.lineTo(plotR, yy); ctx.stroke(); ctx.setLineDash([]);
          if (!mini) tagLabel(ctx, l.type === 'H' ? 'BSL' : 'SSL', plotR - 6, yy, 'rgba(247,201,122,0.16)', C.amber, 'right');
        });
        a.liq.filter(l => l.state === 'swept' && l.at >= start && l.at < shown).slice(-5).forEach(l => {
          const yy = Math.round(y(l.price)) + .5; ctx.strokeStyle = 'rgba(247,201,122,0.55)'; ctx.setLineDash([2, 3]);
          ctx.beginPath(); ctx.moveTo(x(Math.max(l.i, start)), yy); ctx.lineTo(x(l.at), yy); ctx.stroke(); ctx.setLineDash([]);
          const cx = x(l.at), cy = y(l.type === 'H' ? b[l.at].h : b[l.at].l) + (l.type === 'H' ? -7 : 7);
          ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, mini ? 2 : 2.6, 0, Math.PI * 2); ctx.fill();
        });
        a.eq.filter(e => e.i1 >= start && e.i2 < shown).slice(-3).forEach(e => {
          const yy = Math.round(y(e.price)) + .5; ctx.strokeStyle = C.amber; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x(e.i1), yy); ctx.lineTo(x(e.i2), yy); ctx.stroke();
          if (!mini) { ctx.font = '600 9.5px ' + MONO; ctx.fillStyle = C.amber; ctx.textAlign = 'center'; ctx.textBaseline = e.type === 'H' ? 'bottom' : 'top'; ctx.fillText(e.type === 'H' ? 'EQH' : 'EQL', (x(e.i1) + x(e.i2)) / 2, yy + (e.type === 'H' ? -3 : 3)); }
        });
        ctx.globalAlpha = 1;
      }

      // Signals
      if (ov('signals') > 0) {
        ctx.globalAlpha = ov('signals');
        a.signals.filter(s => s.i >= start && s.i < shown).forEach(s => {
          const up = s.dir === 1, col = up ? C.bull : C.bear, xx = x(s.i);
          const yy = up ? y(b[s.i].l) + 10 : y(b[s.i].h) - 10;
          ctx.fillStyle = col; ctx.beginPath();
          if (up) { ctx.moveTo(xx, yy); ctx.lineTo(xx - 6, yy + 9); ctx.lineTo(xx + 6, yy + 9); } else { ctx.moveTo(xx, yy); ctx.lineTo(xx - 6, yy - 9); ctx.lineTo(xx + 6, yy - 9); }
          ctx.closePath(); ctx.fill();
          if (!mini) tagLabel(ctx, up ? 'BUY' : 'SELL', xx, up ? yy + 20 : yy - 20, col, '#07090F', 'center');
        });
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      // Last price line
      if (!mini && this.progress >= 1) {
        const k = b[n - 1], up = k.c >= k.o, yy = Math.round(y(k.c)) + .5, col = up ? C.bull : C.bear;
        ctx.strokeStyle = col; ctx.globalAlpha = .55; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(plotL, yy); ctx.lineTo(plotR, yy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = col; rrect(ctx, plotR + 2, yy - 10, axisW - 6, 20, 4); ctx.fill();
        ctx.fillStyle = '#07090F'; ctx.font = '600 10.5px ' + MONO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(fmt(k.c), plotR + 8, yy + .5);
      }

      // Crosshair
      if (!mini && this.hover >= 0) {
        const xx = Math.round(x(this.hover)) + .5, yy = Math.round(Math.min(Math.max(this.hy, top), plotB)) + .5;
        ctx.strokeStyle = 'rgba(245,247,255,0.35)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(xx, top - 10); ctx.lineTo(xx, plotB); ctx.moveTo(plotL, yy); ctx.lineTo(plotR, yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#2A3350'; rrect(ctx, plotR + 2, yy - 10, axisW - 6, 20, 4); ctx.fill();
        ctx.fillStyle = C.text; ctx.font = '500 10.5px ' + MONO; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(fmt(this.yInv(yy)), plotR + 8, yy + .5);
        const tl = fmtTime(b[this.hover].t, Math.min(this.o.tf, 60)); ctx.font = '500 10.5px ' + MONO; const tw = ctx.measureText(tl).width + 14;
        ctx.fillStyle = '#2A3350'; rrect(ctx, xx - tw / 2, plotB + 4, tw, 18, 4); ctx.fill(); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(tl, xx, plotB + 13.5);
      }
    }

    // Derived readings for the dashboard (all from the simulated series)
    readings() {
      const b = this.b, a = this.a, n = b.length, i = n - 1;
      const sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;
      const tf = [
        sgn(b[i].c - a.fast[i]),
        sgn(a.fast[i] - a.slow[i]),
        sgn(a.slow[i] - a.slow[i - 30]),
        sgn(a.slow[i] - a.slow[Math.max(0, i - 120)]),
      ];
      const recent = a.atr.slice(-100).slice().sort((m, k) => m - k);
      const pct = recent.findIndex(v => v >= a.atr[i]) / recent.length;
      const lastBreak = a.breaks[a.breaks.length - 1];
      const sig = a.signals[a.signals.length - 1];
      const aligned = tf.filter(v => v === tf[1]).length;
      return { tf, pct, vol: pct < 0.33 ? 'Low' : pct > 0.75 ? 'Expanded' : 'Normal', lastBreak, sig, aligned, bar: this.hover >= 0 ? b[this.hover] : b[i], last: b[i], first: b[Math.max(0, n - 25)] };
    }
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  // ── Wiring for full chart frames ────────────────────────────
  function mountFrame(root) {
    const cv = root.querySelector('canvas'); if (!cv) return;
    const overlays = (root.dataset.overlays || OVERLAYS.join(',')).split(',').filter(Boolean);
    const chart = new Chart(cv, { seed: +root.dataset.seed || 7, tf: +(root.dataset.tf || 60), overlays });
    root._chart = chart;
    const $ = s => root.querySelector(s);
    const set = (k, html) => root.querySelectorAll('[data-dash="' + k + '"]').forEach(el => { el.innerHTML = html; });
    const tagHtml = d => d > 0 ? '<span class="tag up">▲ Bullish</span>' : d < 0 ? '<span class="tag down">▼ Bearish</span>' : '<span class="tag flat">Neutral</span>';
    chart.onUpdate(c => {
      const r = c.readings(), k = r.bar;
      const leg = $('.chart-legend');
      if (leg) leg.innerHTML = '<span>O <b>' + fmt(k.o) + '</b></span><span>H <b>' + fmt(k.h) + '</b></span><span>L <b>' + fmt(k.l) + '</b></span><span>C <b class="' + (k.c >= k.o ? 'up' : 'down') + '">' + fmt(k.c) + '</b></span>';
      const chg = (r.last.c - r.first.c) / r.first.c * 100;
      root.querySelectorAll('[data-px]').forEach(el => { el.textContent = fmt(r.last.c); });
      root.querySelectorAll('[data-chg]').forEach(el => { el.textContent = (chg >= 0 ? '+' : '') + chg.toFixed(2) + '%'; el.className = 'chg ' + (chg >= 0 ? 'up' : 'down'); });
      ['15m', '1h', '4h', '1d'].forEach((t, j) => set('trend-' + t, tagHtml(r.tf[j])));
      set('align', r.aligned + ' / 4');
      root.querySelectorAll('[data-meter="align"]').forEach(el => { el.style.width = (r.aligned / 4 * 100) + '%'; });
      root.querySelectorAll('[data-meter="vol"]').forEach(el => { el.style.width = Math.round(15 + r.pct * 85) + '%'; });
      set('vol', r.vol);
      if (r.lastBreak) set('structure', '<span class="tag ' + (r.lastBreak.dir > 0 ? 'up' : 'down') + '">' + (r.lastBreak.dir > 0 ? 'Bullish ' : 'Bearish ') + r.lastBreak.kind + '</span>');
      if (r.sig) {
        set('signal', '<span class="tag ' + (r.sig.dir > 0 ? 'up' : 'down') + '">' + (r.sig.dir > 0 ? 'Buy' : 'Sell') + '</span>');
        set('entry', fmt(r.sig.entry)); set('sl', fmt(r.sig.sl)); set('tp1', fmt(r.sig.tp[0])); set('tp2', fmt(r.sig.tp[1])); set('tp3', fmt(r.sig.tp[2]));
      }
    });
    root.querySelectorAll('[data-tf]').forEach(btn => btn.addEventListener('click', () => {
      root.querySelectorAll('[data-tf]').forEach(o => o.setAttribute('aria-pressed', String(o === btn)));
      const lab = root.querySelector('[data-tf-label]'); if (lab) lab.textContent = btn.textContent;
      chart.setTf(+btn.dataset.tf);
    }));
    root.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(chart.on[btn.dataset.toggle]));
      btn.addEventListener('click', () => btn.setAttribute('aria-pressed', String(chart.toggle(btn.dataset.toggle))));
    });
    root.querySelectorAll('[data-show]').forEach(btn => btn.addEventListener('click', () => {
      const want = btn.dataset.show.split(',');
      OVERLAYS.forEach(k => chart.toggle(k, want.includes(k)));
      root.querySelectorAll('[data-toggle]').forEach(t => t.setAttribute('aria-pressed', String(chart.on[t.dataset.toggle])));
    }));
  }

  function init() {
    document.querySelectorAll('[data-chart-root]').forEach(mountFrame);
    // Buttons outside a chart frame that control it (e.g. product view tabs)
    document.querySelectorAll('[data-target-chart][data-show]').forEach(btn => btn.addEventListener('click', () => {
      const root = document.getElementById(btn.dataset.targetChart); if (!root || !root._chart) return;
      const want = btn.dataset.show.split(',');
      OVERLAYS.forEach(k => root._chart.toggle(k, want.includes(k)));
    }));
    document.querySelectorAll('canvas[data-mini]').forEach(cv => {
      const ov = cv.dataset.mini.split(',');
      new Chart(cv, { seed: +cv.dataset.seed || 3, tf: 60, n: 160, mini: true, overlays: ov, live: false });
    });
  }
  window.MonexChart = { Chart, mountFrame, OVERLAYS, series, analyse };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
