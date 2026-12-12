/* MONEX ALGO — site behaviour. No dependencies. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // Copyright year
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  // Header border on scroll
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // Dropdowns: click/tap to open, hover on fine pointers, Escape to close
  const dds = $$('[data-dd]');
  function closeAll(except) { dds.forEach(btn => { if (btn !== except) { btn.setAttribute('aria-expanded', 'false'); document.getElementById(btn.getAttribute('aria-controls')).classList.remove('open'); } }); }
  dds.forEach(btn => {
    const menu = document.getElementById(btn.getAttribute('aria-controls'));
    const li = btn.parentElement; let t;
    let openedAt = 0;
    const open = v => { if (v && btn.getAttribute('aria-expanded') !== 'true') openedAt = Date.now(); btn.setAttribute('aria-expanded', String(v)); menu.classList.toggle('open', v); };
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      // a click right after hover-open keeps the menu open instead of closing it
      const v = !isOpen || Date.now() - openedAt < 600;
      closeAll(btn); open(v);
    });
    if (fine) {
      li.addEventListener('mouseenter', () => { clearTimeout(t); closeAll(btn); open(true); });
      li.addEventListener('mouseleave', () => { t = setTimeout(() => open(false), 140); });
    }
    li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) open(false); });
  });
  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = dds.find(b => b.getAttribute('aria-expanded') === 'true'); closeAll(); if (o) o.focus(); toggleMenu(false); } });

  // Mobile menu
  const mBtn = document.querySelector('.menu-btn'), mMenu = document.getElementById('mobile-menu');
  function toggleMenu(v) {
    if (!mBtn || !mMenu) return;
    const open = v === undefined ? mBtn.getAttribute('aria-expanded') !== 'true' : v;
    mBtn.setAttribute('aria-expanded', String(open)); mBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mMenu.classList.toggle('open', open); document.body.classList.toggle('menu-open', open);
    if (open) { mMenu.removeAttribute('inert'); } else { mMenu.setAttribute('inert', ''); }
  }
  if (mBtn) { mBtn.addEventListener('click', () => toggleMenu()); window.addEventListener('resize', () => { if (window.innerWidth > 1080) toggleMenu(false); }); }

  // Reveal on scroll (headings and groups, once)
  const rev = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) rev.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach(el => io.observe(el));
  }

  // Mouse-follow lighting on hero and cards
  if (fine && !reduce) {
    const spot = (el, host) => host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    $$('.hero').forEach(h => { const s = h.querySelector('.spot'); if (s) spot(s, h); });
    $$('.card, .market').forEach(c => spot(c, c));
  }

  // Toast
  let toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // Copy email
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const v = btn.getAttribute('data-copy');
    try { await navigator.clipboard.writeText(v); toast('Email address copied'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = v; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Email address copied'); } catch (_) { toast(v); } ta.remove(); }
  }));

  // Tabs (ARIA tabs pattern)
  $$('[role="tablist"]').forEach(list => {
    const tabs = $$('[role="tab"]', list);
    const select = t => { tabs.forEach(o => { const on = o === t; o.setAttribute('aria-selected', String(on)); o.tabIndex = on ? 0 : -1; const p = document.getElementById(o.getAttribute('aria-controls')); if (p) p.hidden = !on; }); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => { let j = null; if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length; if (j !== null) { e.preventDefault(); tabs[j].focus(); select(tabs[j]); tabs[j].click(); } });
    });
  });

  // Table of contents: highlight current section
  const toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    const links = $$('a[href^="#"]', toc); const map = new Map();
    links.forEach(a => { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s) map.set(s, a); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('active')); map.get(e.target).classList.add('active'); } }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((_, s) => io.observe(s));
  }

  // Contact composer: builds an email in the visitor's mail app (nothing is sent from this site)
  const form = document.getElementById('contact-form');
  if (form) {
    const to = form.getAttribute('data-to');
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('.field', form).forEach(f => {
        const inp = f.querySelector('input, select, textarea'); const err = f.querySelector('.err'); if (!inp) return;
        let msg = '';
        if (inp.required && !inp.value.trim()) msg = 'Please fill in this field.';
        else if (inp.type === 'email' && inp.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value)) msg = 'Please enter a valid email address.';
        else if (inp.name === 'message' && /\b(?:\d[ -]*?){13,19}\b/.test(inp.value)) msg = 'Please remove any card numbers. Never send payment details by email.';
        f.classList.toggle('invalid', !!msg); if (err) err.textContent = msg; inp.setAttribute('aria-invalid', String(!!msg));
        if (msg && ok) { inp.focus(); ok = false; }
      });
      if (!ok) return;
      const d = Object.fromEntries(new FormData(form));
      const subject = '[' + d.topic + '] ' + (d.subject || 'Enquiry') + ' — ' + d.name;
      const body = [d.message, '', '—', 'Name: ' + d.name, 'Reply-to email: ' + d.email, d.tv ? 'TradingView username: ' + d.tv : '', 'Topic: ' + d.topic].filter(Boolean).join('\n');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      const st = document.getElementById('contact-status');
      if (st) st.textContent = 'Your email app should now open with this message. Press Send there to deliver it. If nothing opened, email us directly at ' + to + '.';
    });
  }

  // Cookie consent — only shown if an analytics ID is configured (data-ga on <html>)
  const ga = document.documentElement.getAttribute('data-ga');
  const banner = document.getElementById('cookie-banner');
  const KEY = 'monex-consent-v1';
  function loadGA() {
    if (!ga || window.__gaLoaded) return; window.__gaLoaded = true;
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga); document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', ga, { anonymize_ip: true });
  }
  function setConsent(v) { try { localStorage.setItem(KEY, JSON.stringify({ analytics: v, at: new Date().toISOString() })); } catch (e) { } if (banner) banner.hidden = true; if (v) loadGA(); toast(v ? 'Analytics cookies allowed' : 'Only essential storage will be used'); }
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (ga && banner) {
    if (!saved) banner.hidden = false; else if (saved.analytics) loadGA();
    $$('[data-consent]').forEach(b => b.addEventListener('click', () => setConsent(b.getAttribute('data-consent') === 'yes')));
  }
  $$('[data-cookie-settings]').forEach(b => b.addEventListener('click', () => {
    if (ga && banner) { banner.hidden = false; const f = banner.querySelector('button'); if (f) f.focus(); }
    else toast('This site sets no analytics or advertising cookies.');
  }));
})();
