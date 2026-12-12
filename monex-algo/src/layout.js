// Shared layout: <head>, header, footer, icons, logo, links and email helpers.
import { site, company, ops, plans, currency, announcement } from './config.js';

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const money = n => currency.symbol + (Number.isInteger(n) ? n : n.toFixed(2));
export const addressLine = () => `${company.address.line1}, ${company.address.locality}, ${company.address.town}, ${company.address.country}, ${company.address.postcode}`;
export const mailLink = (cls = 'inline') => `<a class="${cls}" href="mailto:${company.email}">${company.email}</a>`;

// ── Icons (original, 24px stroke set) ──────────────────────────────────────
const P = {
  signal: '<path d="M7 18V6M7 6 4 9M7 6l3 3M17 6v12M17 18l-3-3M17 18l3-3"/>',
  shield: '<path d="M12 3 19 6v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  structure: '<path d="m3 17 4.5-5.5 4 3L16 7l5 4.5"/><circle cx="7.5" cy="11.5" r="1.3"/><circle cx="16" cy="7" r="1.3"/>',
  drop: '<path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  zones: '<rect x="3.5" y="5" width="17" height="4.5" rx="1.2"/><rect x="3.5" y="14.5" width="17" height="4.5" rx="1.2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  wave: '<path d="M2.5 12c2.2-5 4.3-5 6.5 0s4.3 5 6.5 0 4.3-5 6-1.5"/>',
  scale: '<path d="M12 4v16M6 20h12M5 8h14"/><path d="m7 8-3 6a3 3 0 0 0 6 0L7 8ZM17 8l-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  warn: '<path d="M12 3.5 21.5 20h-19L12 3.5Z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.3"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  building: '<path d="M4 21V5l8-2v18M12 8h8v13M8 8h.01M8 12h.01M8 16h.01M16 12h.01M16 16h.01M3 21h18"/>',
  chart: '<path d="M4 4v16h16"/><path d="M8 15v-4M12 15V8M16 15v-6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  forex: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  gold: '<path d="M3 19h8l-1.5-5h-5L3 19ZM13 19h8l-1.5-5h-5L13 19ZM8 12h8l-1.5-5h-5L8 12Z"/>',
  crypto: '<path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4l8-4.6Z"/><path d="M12 7.5v9M9.5 10l2.5-2.5 2.5 2.5M9.5 14l2.5 2.5 2.5-2.5"/>',
  indices: '<path d="M3 20h18M6 20v-8M11 20V5M16 20v-6M21 20v-10"/>',
  stocks: '<path d="M7 3v18M17 4v15"/><rect x="5" y="7" width="4" height="8" rx="1"/><rect x="15" y="7" width="4" height="7" rx="1"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
};
export const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ''}</svg>`;

export const logoMark = (id = 'lg') => `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4263FF"/><stop offset="1" stop-color="#795CFF"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="#0D111B" stroke="url(#${id})" stroke-opacity=".7"/><path d="M8.5 22.5V11l7.5 8 7.5-8v11.5" fill="none" stroke="url(#${id})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23.5" cy="7.8" r="1.9" fill="#22C997"/></svg>`;
export const logo = (id) => `<a class="logo" href="/" aria-label="${site.brand} home">${logoMark(id)}<span class="logo-word">MONEX <span>ALGO</span></span></a>`;

// ── Email purchase links ───────────────────────────────────────────────────
export function mailto(subject, body) {
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
export function buyHref(planId) {
  const p = plans.find(x => x.id === planId);
  const subject = `Purchase request: ${site.product} – ${p.name} (${money(p.price)} ${currency.code})`;
  const body = [
    'Hello MONEX ALGO team,',
    '',
    `I would like to purchase ${site.product} – ${p.name} plan (${money(p.price)} ${currency.code}, ${p.period}).`,
    '',
    'Full name: ',
    'TradingView username: ',
    'Country of residence: ',
    '',
    'Please send me the order details, the applicable terms and a secure payment link.',
    '',
    '(I understand I should not send card or bank details by email.)',
  ].join('\n');
  return mailto(subject, body);
}
export const accessHref = () => mailto(`Access request: ${site.product}`, ['Hello MONEX ALGO team,', '', `I would like to request access to ${site.product}.`, '', 'Preferred plan (Monthly / Quarterly / Lifetime): ', 'Full name: ', 'TradingView username: ', 'Country of residence: ', '', '(I understand I should not send card or bank details by email.)'].join('\n'));

// ── <head> ─────────────────────────────────────────────────────────────────
export function head(pg, v) {
  const url = site.url + pg.path;
  const title = pg.path === '/' ? pg.title : `${pg.title} | ${site.brand}`;
  const ogImg = site.url + '/assets/img/og-image.png';
  const schema = (pg.schema || []).map(s => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n');
  const scripts = [`<script src="/assets/js/main.js?v=${v.main}" defer></script>`].concat((pg.scripts || []).map(s => `<script src="/assets/js/${s}.js?v=${v[s]}" defer></script>`)).join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB"${site.ga4Id ? ` data-ga="${esc(site.ga4Id)}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(pg.description)}">
<meta name="robots" content="${pg.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
${pg.noindex ? '' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="${site.themeColor}">
<meta name="color-scheme" content="dark">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="${pg.ogType || 'website'}">
<meta property="og:site_name" content="${site.brand}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(pg.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${site.brand} — trading indicators and market analysis software for TradingView">
<meta property="og:locale" content="${site.locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(pg.description)}">
<meta name="twitter:image" content="${ogImg}">
${site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/space-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/styles.css?v=${v.css}">
<script src="/assets/js/boot.js?v=${v.boot}"></script>
${scripts}
${schema}
</head>`;
}

// ── Header ─────────────────────────────────────────────────────────────────
const dd = (href, ic, title, sub) => `<a href="${href}"><span class="di">${icon(ic)}</span><span><strong>${title}</strong><small>${sub}</small></span></a>`;
export function header(pg) {
  const cur = p => (pg.path === p || (p !== '/' && pg.path.startsWith(p))) ? ' aria-current="page"' : '';
  const ann = announcement.text ? `<div class="announce">${announcement.href ? `<a class="link" href="${announcement.href}">${esc(announcement.text)}</a>` : esc(announcement.text)}</div>` : '';
  return `<a class="skip-link" href="#main">Skip to content</a>
${ann}
<header class="site-header">
  <nav class="wrap nav" aria-label="Main">
    ${logo('lg-h')}
    <ul class="nav-links">
      <li>
        <button class="nav-link" type="button" data-dd aria-expanded="false" aria-controls="dd-products">Products ${icon('chev', 'chev')}</button>
        <div class="dropdown" id="dd-products">
          ${dd('/monex-algo-pro/', 'spark', 'MONEX ALGO PRO', 'Our flagship TradingView indicator')}
          ${dd('/indicators/', 'grid', 'All Indicators', 'Every MONEX ALGO product in one place')}
          ${dd('/demo/', 'chart', 'Interactive Demo', 'Toggle each overlay on a simulated chart')}
        </div>
      </li>
      <li><a class="nav-link" href="/features/"${cur('/features/')}>Features</a></li>
      <li><a class="nav-link" href="/how-it-works/"${cur('/how-it-works/')}>How It Works</a></li>
      <li><a class="nav-link" href="/pricing/"${cur('/pricing/')}>Pricing</a></li>
      <li>
        <button class="nav-link" type="button" data-dd aria-expanded="false" aria-controls="dd-resources">Resources ${icon('chev', 'chev')}</button>
        <div class="dropdown" id="dd-resources">
          ${dd('/docs/', 'book', 'Documentation', 'Settings, alerts and troubleshooting')}
          ${dd('/docs/installation/', 'download', 'Installation Guide', 'Add the indicator to TradingView')}
          ${dd('/help/', 'help', 'Help Center', 'Answers on access, billing and refunds')}
          ${dd('/blog/', 'pen', 'Blog', 'Guides on structure, liquidity and risk')}
        </div>
      </li>
      <li><a class="nav-link" href="/about/"${cur('/about/')}>About</a></li>
    </ul>
    <div class="nav-cta">
      <a class="btn btn-ghost btn-sm hide-m" href="/contact/">Contact</a>
      <a class="btn btn-primary btn-sm" href="/pricing/">Request Access</a>
    </div>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span><span></span><span></span></button>
  </nav>
</header>
<div class="mobile-menu" id="mobile-menu" inert>
  <h2>Products</h2>
  <a href="/monex-algo-pro/">MONEX ALGO PRO</a><a href="/indicators/">All Indicators</a><a href="/demo/">Interactive Demo</a>
  <h2>Explore</h2>
  <a href="/features/">Features</a><a href="/how-it-works/">How It Works</a><a href="/pricing/">Pricing</a>
  <h2>Resources</h2>
  <a href="/docs/">Documentation</a><a href="/docs/installation/">Installation Guide</a><a href="/help/">Help Center</a><a href="/blog/">Blog</a>
  <h2>Company</h2>
  <a href="/about/">About</a><a href="/contact/">Contact</a>
  <a class="btn btn-primary btn-lg btn-block" href="/pricing/">Request Access</a>
</div>`;
}

// ── Footer ─────────────────────────────────────────────────────────────────
export const legalPages = [
  ['/legal/terms/', 'Terms and Conditions'],
  ['/legal/privacy/', 'Privacy Policy'],
  ['/legal/refund-policy/', 'Refund Policy'],
  ['/legal/subscription-cancellation/', 'Subscription and Cancellation Policy'],
  ['/legal/delivery-policy/', 'Digital Software Delivery Policy'],
  ['/legal/risk-disclosure/', 'Risk Disclosure'],
  ['/legal/cookie-policy/', 'Cookie Policy'],
  ['/legal/software-licence/', 'Software License Agreement'],
  ['/legal/complaints/', 'Customer Support and Complaints Policy'],
];
const col = (title, links) => `<div class="foot-col"><h2>${title}</h2><ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></div>`;
export function footer() {
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <div class="foot-brand">
        ${logo('lg-f')}
        <p>Trading indicators, technical analysis software and market visualisation tools for TradingView.</p>
        <a class="mail link" href="mailto:${company.email}">${company.email}</a>
      </div>
      ${col('Products', [['/monex-algo-pro/', 'MONEX ALGO PRO'], ['/indicators/', 'Trading Indicators'], ['/features/', 'Features'], ['/pricing/', 'Pricing'], ['/demo/', 'Interactive Demo']])}
      ${col('Resources', [['/docs/', 'Documentation'], ['/docs/installation/', 'Installation Guide'], ['/blog/', 'Blog'], ['/help/', 'Help Center']])}
      ${col('Company', [['/about/', 'About Us'], ['/contact/', 'Contact Us'], ['/contact/#support', 'Customer Support'], ['/how-it-works/', 'How It Works']])}
      ${col('Legal', legalPages)}
    </div>
    <div class="foot-legal">
      <p>${site.brand} is owned and operated by ${company.legalName}, a private limited company registered in the United Kingdom (England and Wales) under company number ${company.number}. Registered office: ${addressLine().replace(', ' + company.address.postcode, '')}, ${company.address.postcode}. Contact: <a class="inline" href="mailto:${company.email}">${company.email}</a></p>
      <p class="risk"><strong>Risk warning:</strong> ${site.brand} provides trading indicator software, technical analysis tools and educational resources. Trading financial instruments involves substantial risk. Historical performance and software-generated market indications do not guarantee future results. Payments are made for digital software licences and associated services and are not investment deposits or trading capital. <a class="inline" href="/legal/risk-disclosure/">Read the full risk disclosure</a>.</p>
      <p>TradingView is a trademark of TradingView, Inc. ${site.brand} is an independent software provider and is not affiliated with, endorsed by or sponsored by TradingView.</p>
      <div class="foot-bottom">
        <span>© <span data-year>${new Date().getFullYear()}</span> ${company.legalName}. All rights reserved.</span>
        <button type="button" data-cookie-settings>Cookie settings</button>
      </div>
    </div>
  </div>
</footer>
${site.ga4Id ? `<div class="cookie" id="cookie-banner" role="dialog" aria-label="Cookie preferences" hidden>
  <p>We use essential storage to run this site. With your permission we would also use analytics cookies to understand how pages are used. See our <a class="inline" href="/legal/cookie-policy/">Cookie Policy</a>.</p>
  <div class="row"><button class="btn btn-primary btn-sm" type="button" data-consent="yes">Allow analytics</button><button class="btn btn-ghost btn-sm" type="button" data-consent="no">Essential only</button></div>
</div>` : ''}`;
}

// ── Page chrome helpers ────────────────────────────────────────────────────
export function crumbs(items) {
  return `<nav aria-label="Breadcrumb"><ol class="crumbs">${items.map((c, i) => i === items.length - 1 ? `<li aria-current="page">${esc(c[1])}</li>` : `<li><a href="${c[0]}">${esc(c[1])}</a></li>`).join('')}</ol></nav>`;
}
export function crumbSchema(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[1], item: site.url + c[0] })) };
}
export function pageHero({ crumbs: cr, eyebrow, title, lead, extra = '' }) {
  return `<section class="page-hero"><div class="glow" aria-hidden="true"></div><div class="grid-bg" aria-hidden="true"></div><div class="wrap" data-enter>
  ${cr ? crumbs(cr) : ''}
  ${eyebrow ? `<p class="eyebrow mt-24">${eyebrow}</p>` : ''}
  <h1>${title}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
  ${extra}
</div></section>`;
}
export function ctaBand(title = 'Ready to see your charts with more structure?', text = `Choose a plan, email us and we will send your order details and a secure payment link. Access is activated ${ops.activationTime}.`) {
  return `<section class="section tight"><div class="wrap"><div class="cta-band" data-reveal>
  <div class="stack"><h2 class="h2">${title}</h2><p class="lead">${text}</p></div>
  <div class="actions"><a class="btn btn-primary btn-lg" href="/pricing/">See plans and prices ${icon('arrow', 'arrow')}</a><a class="btn btn-ghost btn-lg" href="/demo/">Try the demo</a></div>
</div></div></section>`;
}
export const riskNote = (extra = '') => `<div class="notice" role="note">${icon('warn')}<p><strong>Risk warning.</strong> Trading involves substantial risk of loss. ${site.brand} is analysis software: its markers, levels and zones are generated by rules applied to price data and can be wrong, late or conflicting. They are not financial advice or a recommendation to trade. ${extra}<a class="inline" href="/legal/risk-disclosure/">Risk disclosure</a>.</p></div>`;
export const simNote = () => `<p class="tiny muted">Charts on this page use a simulated price series generated in your browser to illustrate how the overlays look. They are not live prices, not a backtest and not a record of real trading results.</p>`;
