// Reusable page sections.
import { site, company, ops, plans, currency, features, markets, testimonials } from './config.js';
import { icon, esc, money, buyHref, mailto } from './layout.js';

export const enabledFeatures = () => features.filter(f => f.enabled);
export const enabledMarkets = () => markets.filter(m => m.enabled);

// ── Interactive chart frame ────────────────────────────────────────────────
const TOGGLES = [
  ['signals', 'Buy and sell markers', '#22C997'],
  ['structure', 'Market structure', '#F5F7FF'],
  ['liquidity', 'Liquidity zones', '#F7C97A'],
  ['trend', 'Trend analysis', '#795CFF'],
  ['risk', 'Risk levels', '#F05265'],
  ['sr', 'Support and resistance', '#4263FF'],
];
export function chartFrame({ seed = 7, tf = 60, overlays = 'signals,structure,liquidity,trend,risk,sr', toggles = false, panel = true, label = 'Simulated XAUUSD candlestick chart with MONEX ALGO PRO overlays', tabs = '', id = '' } = {}) {
  const tfBtn = (v, t) => `<button type="button" data-tf="${v}" aria-pressed="${v === tf}">${t}</button>`;
  return `<div class="chart-root" data-chart-root data-seed="${seed}" data-tf="${tf}" data-overlays="${overlays}"${id ? ` id="${id}"` : ''}>
  ${tabs}
  <div class="app-frame">
    <div class="app-bar">
      <div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="sym"><strong>XAUUSD</strong><span class="px num" data-px>—</span><span class="chg" data-chg></span></div>
      <div class="tf-group" role="group" aria-label="Chart timeframe">${tfBtn(15, '15m')}${tfBtn(60, '1H')}${tfBtn(240, '4H')}</div>
      <span class="sim-badge" title="Generated in your browser for illustration"><i aria-hidden="true"></i>Simulated data · illustrative only</span>
    </div>
    ${toggles ? `<div class="toggles" role="group" aria-label="Chart overlays">${TOGGLES.map(([k, t, c]) => `<button class="chip" type="button" data-toggle="${k}" aria-pressed="true" style="color:${c}"><i aria-hidden="true"></i><span style="color:var(--text)">${t}</span></button>`).join('')}</div>` : ''}
    <div class="app-body" ${panel ? '' : 'style="grid-template-columns:1fr"'}>
      <div class="chart-wrap"><canvas role="img" aria-label="${esc(label)}. The prices are simulated, not live market data."></canvas><div class="chart-legend" aria-hidden="true"></div></div>
      ${panel ? `<aside class="panel" aria-label="Indicator dashboard, simulated readings">
        <p class="panel-h">Trend dashboard</p>
        <div class="panel-table">
          <div><span>15m</span><span data-dash="trend-15m"></span></div>
          <div><span>1H</span><span data-dash="trend-1h"></span></div>
          <div><span>4H</span><span data-dash="trend-4h"></span></div>
          <div><span>1D</span><span data-dash="trend-1d"></span></div>
        </div>
        <div class="stack" style="gap:8px"><p class="panel-h">Alignment <span class="num" data-dash="align" style="color:var(--text)"></span></p><div class="meter"><i data-meter="align"></i></div>
        <p class="panel-h" style="margin-top:6px">Volatility <span class="num" data-dash="vol" style="color:var(--text)"></span></p><div class="meter"><i data-meter="vol"></i></div></div>
        <div class="panel-table">
          <div><span>Structure</span><span data-dash="structure"></span></div>
          <div><span>Last marker</span><span data-dash="signal"></span></div>
        </div>
        <div class="panel-table">
          <div><span>Entry</span><span data-dash="entry"></span></div>
          <div><span>Stop</span><span class="down" data-dash="sl"></span></div>
          <div><span>TP1</span><span class="up" data-dash="tp1"></span></div>
          <div><span>TP2</span><span class="up" data-dash="tp2"></span></div>
          <div><span>TP3</span><span class="up" data-dash="tp3"></span></div>
        </div>
      </aside>` : ''}
    </div>
    <div class="app-foot"><span>MONEX ALGO PRO · demonstration view</span><span>Hover or tap the chart to inspect a candle</span></div>
  </div>
</div>`;
}

// ── Markets ────────────────────────────────────────────────────────────────
export function marketsGrid() {
  return `<div class="markets">${enabledMarkets().map((m, i) => `<div class="market" data-reveal style="--d:${i * 60}ms"><span class="mi">${icon(m.id)}</span><div><strong>${m.name}</strong><br><small>${m.examples}</small></div></div>`).join('')}</div>`;
}
export const tvNote = () => `<p class="tv-note">${icon('tv', '')}<span>Runs inside TradingView as an invite-only indicator, on the web, desktop and mobile apps. ${site.brand} is independent and not affiliated with TradingView.</span></p>`;

// ── Features bento ─────────────────────────────────────────────────────────
const VIS = { signals: ['signals,risk,trend', 11], structure: ['structure', 5], liquidity: ['liquidity', 9], sr: ['sr', 13], trend: ['trend', 21] };
export function featureBento() {
  const fs = enabledFeatures();
  const pattern = fs.length === 13 ? ['w3', 'w3', '', '', '', '', '', '', '', '', '', 'w3', 'w3'] : fs.map(() => '');
  // put visual-bearing features in the wide slots
  const ordered = fs.length === 13 ? ['signals', 'structure', 'sl', 'tp', 'trend', 'mtf', 'sessions', 'alerts', 'volatility', 'risk', 'settings', 'liquidity', 'sr'].map(id => fs.find(f => f.id === id)).filter(Boolean) : fs;
  return `<div class="bento">${ordered.map((f, i) => {
    const w = pattern[i] || ''; const v = w && VIS[f.id];
    return `<article class="card ${w}" data-reveal style="--d:${(i % 3) * 60}ms">
      ${v ? `<div class="vis"><canvas data-mini="${v[0]}" data-seed="${v[1]}" role="img" aria-label="Illustration of ${esc(f.name.toLowerCase())} on a simulated chart"></canvas></div>` : `<span class="ic">${icon(f.icon)}</span>`}
      <h3>${f.name}</h3><p>${f.short}</p>
    </article>`;
  }).join('')}</div>`;
}

// ── Purchase journey ───────────────────────────────────────────────────────
export function purchaseSteps() {
  const s = [
    ['Choose your plan', 'Compare the plans and pick the subscription or licence that suits you. Every price and term is on the pricing page.', 'Takes a minute', 'grid'],
    ['Contact our team', `Press a plan button or email <a class="inline" href="mailto:${company.email}">${company.email}</a> with your name, country and TradingView username.`, `We reply ${ops.replyTime}`, 'mail'],
    ['Complete your purchase', 'We email your order details, the terms that apply and a secure payment link from our payment provider. We never ask for card details by email.', 'Pay through the secure link', 'lock'],
    ['Activate your software', 'Once payment is confirmed we grant indicator access to your TradingView username and email your installation instructions.', `Access ${ops.activationTime}`, 'key'],
  ];
  return `<ol class="steps" role="list">${s.map(([t, d, time, ic], i) => `<li class="step" data-reveal style="--d:${i * 70}ms"><div class="n">STEP 0${i + 1}</div><h3>${t}</h3><p>${d}</p><p class="t">${icon('clock')}${time}</p></li>`).join('')}</ol>`;
}

// ── Plans ──────────────────────────────────────────────────────────────────
export function planCards({ compact = false } = {}) {
  return `<div class="plans">${plans.map((p, i) => `<article class="plan${p.recommended ? ' rec' : ''}" data-reveal style="--d:${i * 70}ms" aria-labelledby="plan-${p.id}">
    ${p.recommended ? '<span class="badge">Recommended</span>' : ''}
    <h3 id="plan-${p.id}">${p.name}<span class="tag flat">${site.product}</span></h3>
    <div class="price"><span class="amt">${money(p.price)}</span><span class="cur">${currency.code}</span><span class="per">${p.period} · ${p.durationShort}</span></div>
    ${p.note ? `<p class="note">${p.note}</p>` : ''}
    <ul class="checks">${p.features.map(f => `<li>${icon('check')}<span>${f}</span></li>`).join('')}</ul>
    ${compact ? '' : `<p class="terms"><strong>${p.recurring ? 'Renewal' : 'Lifetime access'}:</strong> ${p.renewal}<br><strong>Platform:</strong> TradingView (web, desktop and mobile).<br><strong>Taxes:</strong> any tax that applies is shown on your order details before you pay.</p>`}
    <a class="btn ${p.recommended ? 'btn-primary' : 'btn-ghost'} btn-lg btn-block" href="${buyHref(p.id)}">Request Access ${icon('mail')}</a>
    <p class="plan-mail">Opens an email to ${company.email}</p>
  </article>`).join('')}</div>`;
}

export function comparisonTable() {
  const fs = enabledFeatures();
  const row = (label, vals) => `<tr><th scope="row">${label}</th>${vals.map(v => `<td>${v}</td>`).join('')}</tr>`;
  const yes = '<span class="yes">✓</span><span class="sr-only">Included</span>';
  return `<div class="table-wrap min"><table>
    <caption>Prices in ${currency.code}. Any applicable tax is shown on your order details before payment. All plans give access to the same indicator features.</caption>
    <thead><tr><th scope="col">Plan details</th>${plans.map(p => `<th scope="col">${p.name}${p.recommended ? ' · Recommended' : ''}</th>`).join('')}</tr></thead>
    <tbody>
      ${row('Total price', plans.map(p => `<span class="num" style="color:var(--text)">${money(p.price)} ${currency.code}</span>`))}
      ${row('Billing', plans.map(p => p.recurring ? `Recurring, ${p.period}` : 'One-time payment'))}
      ${row('Licence duration', plans.map(p => p.duration))}
      ${row('Renews automatically', plans.map(p => p.recurring ? 'Yes, until you cancel' : 'No'))}
      ${row('Cancel any time', plans.map(p => p.recurring ? 'Yes, by email, no fee' : 'Not applicable'))}
      ${row('Platform', plans.map(() => 'TradingView'))}
      ${row('Software updates', plans.map(p => p.recurring ? 'During your plan' : 'Supported updates'))}
      ${row('Installation guide', plans.map(() => yes))}
      ${row('Support', plans.map(p => p.support.split(' (')[0]))}
      ${row('Activation time', plans.map(() => ops.activationTime))}
      ${fs.map(f => row(f.name, plans.map(() => yes))).join('')}
    </tbody></table></div>`;
}

export function beforeYouBuy() {
  return `<div class="grid-2">
    <div class="card"><span class="ic">${icon('refresh')}</span><h3>Renewals and cancellation</h3><p>Monthly and Quarterly plans renew automatically at the same price until you cancel. Cancel at any time by emailing <a class="inline" href="mailto:${company.email}">${company.email}</a>; there is no fee, and access continues until the end of the period you have paid for. <a class="inline" href="/legal/subscription-cancellation/">Subscription and cancellation policy</a>.</p></div>
    <div class="card"><span class="ic">${icon('spark')}</span><h3>What "lifetime" means</h3><p>Lifetime is one payment with no renewals. It gives access for as long as ${company.legalName} offers ${site.product}, not for the lifetime of the buyer. If we ever withdraw the product we will give at least 90 days' notice by email.</p></div>
    <div class="card"><span class="ic">${icon('scale')}</span><h3>Taxes and fees</h3><p>Prices are in ${currency.code}. Any VAT or sales tax that applies to you is shown on your order details before you pay. There are no setup fees or other hidden charges. Your bank may charge currency conversion fees.</p></div>
    <div class="card"><span class="ic">${icon('shield')}</span><h3>Refunds and your rights</h3><p>Duplicate payments, failed activation and access problems we cannot fix are refunded. Your statutory rights as a consumer are not affected. <a class="inline" href="/legal/refund-policy/">Read the refund policy</a>.</p></div>
  </div>`;
}

export function requirements() {
  return `<ul class="checks">
    <li>${icon('check')}<span>A TradingView account, free or paid. Free TradingView plans limit how many indicators you can add to one chart.</span></li>
    <li>${icon('check')}<span>Your TradingView username, so we can grant access. We never ask for your TradingView password.</span></li>
    <li>${icon('check')}<span>TradingView in a current web browser, or the TradingView desktop or mobile app.</span></li>
    <li>${icon('check')}<span>An email address you check, for your order details, activation and support.</span></li>
  </ul>`;
}

// ── FAQ ────────────────────────────────────────────────────────────────────
export function faqList(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><div class="ans">${a}</div></details>`).join('')}</div>`;
}
export function faqSchema(items) {
  const strip = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) };
}

// ── Testimonials (only verified ones; hidden when empty) ───────────────────
export function testimonialSection() {
  if (!testimonials.length) return '';
  return `<section class="section"><div class="wrap"><div class="section-head center"><p class="eyebrow">Customer reviews</p><h2 class="h2">What customers say</h2><p class="muted small">Published with each customer's permission. Individual experiences are not a guarantee of results.</p></div>
  <div class="grid-3">${testimonials.map(t => `<figure class="card"><blockquote><p style="color:var(--text);font-size:16px">“${esc(t.quote)}”</p></blockquote><figcaption class="mt-16 small muted">${esc(t.name)} · ${esc(t.role)}</figcaption></figure>`).join('')}</div></div></section>`;
}

// ── Structured data ────────────────────────────────────────────────────────
export function orgSchema() {
  return {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': site.url + '/#org',
    name: company.legalName, alternateName: site.brand, url: site.url, logo: site.url + '/assets/img/logo-512.png', email: company.email,
    ...(company.phone ? { telephone: company.phone } : {}),
    foundingDate: company.incorporatedISO, identifier: { '@type': 'PropertyValue', propertyID: 'Companies House number', value: company.number },
    address: { '@type': 'PostalAddress', streetAddress: company.address.line1 + ', ' + company.address.locality, addressLocality: company.address.town, postalCode: company.address.postcode, addressCountry: company.address.countryCode },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: company.email, availableLanguage: ['English'] },
  };
}
export function softwareSchema() {
  return {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: site.product, applicationCategory: 'FinanceApplication', applicationSubCategory: 'Technical analysis indicator',
    operatingSystem: 'Web browser, Windows, macOS, iOS, Android (via TradingView)', url: site.url + '/monex-algo-pro/',
    description: 'Invite-only TradingView indicator that draws market structure, liquidity, support and resistance zones, trend confirmation, buy and sell markers with stop-loss and take-profit levels, and alerts.',
    publisher: { '@id': site.url + '/#org' },
    offers: plans.map(p => ({ '@type': 'Offer', name: p.name, price: String(p.price), priceCurrency: currency.code, availability: 'https://schema.org/InStock', url: site.url + '/pricing/' })),
  };
}
export function productSchema() {
  return {
    '@context': 'https://schema.org', '@type': 'Product', name: site.product, brand: { '@type': 'Brand', name: site.brand },
    description: 'Licence for the MONEX ALGO PRO invite-only TradingView indicator, delivered digitally.', image: site.url + '/assets/img/og-image.png', url: site.url + '/pricing/',
    offers: { '@type': 'AggregateOffer', priceCurrency: currency.code, lowPrice: String(Math.min(...plans.map(p => p.price))), highPrice: String(Math.max(...plans.map(p => p.price))), offerCount: String(plans.length), offers: plans.map(p => ({ '@type': 'Offer', name: `${site.product} – ${p.name}`, price: String(p.price), priceCurrency: currency.code, availability: 'https://schema.org/InStock', seller: { '@id': site.url + '/#org' } })) },
  };
}
