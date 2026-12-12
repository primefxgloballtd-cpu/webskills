import { site, company, ops, plans, release } from './config.js';
import { icon, pageHero, ctaBand, riskNote, crumbSchema, mailLink, accessHref } from './layout.js';
import { enabledFeatures, enabledMarkets, faqList, faqSchema, requirements } from './components.js';

const docLayout = (toc, body) => `<section class="section tight"><div class="wrap doc-layout">
  <nav class="toc" aria-label="On this page"><strong>On this page</strong>${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  <div class="prose">${body}</div>
</div></section>`;

// ── Documentation ──────────────────────────────────────────────────────────
const docCrumbs = [['/', 'Home'], ['/docs/', 'Documentation']];
const docToc = [['overview', 'Overview'], ['requirements', 'System requirements'], ['access', 'Getting access'], ['adding', 'Adding to a chart'], ['settings', 'Settings reference'], ['alerts', 'Setting up alerts'], ['updates', 'Updates and versions'], ['troubleshooting', 'Troubleshooting'], ['support', 'Getting help']];
const docs = {
  path: '/docs/',
  title: 'Documentation — MONEX ALGO PRO TradingView Indicator',
  description: 'MONEX ALGO PRO documentation: requirements, access, adding the indicator to a TradingView chart, settings for every overlay, alerts, updates and troubleshooting.',
  schema: [crumbSchema(docCrumbs), { '@context': 'https://schema.org', '@type': 'TechArticle', headline: `${site.product} documentation`, about: site.product, publisher: { '@id': site.url + '/#org' }, dateModified: '2026-12-12' }],
  body: () => `
${pageHero({ crumbs: docCrumbs, eyebrow: 'Documentation', title: `${site.product} documentation`, lead: 'How to get access, add the indicator, configure each overlay and set up alerts in TradingView.' })}
${docLayout(docToc, `
<h2 id="overview">Overview</h2>
<p>${site.product} is an invite-only indicator for TradingView. It analyses the price data of the chart it is added to and draws market structure, liquidity, support and resistance zones, a trend ribbon, buy and sell markers with stop-loss and take-profit levels, a multi-timeframe table, session shading and a volatility reading.</p>
<p>It is analysis software. It does not connect to a broker, place orders or manage positions. Everything it shows is the output of fixed rules applied to price and can be wrong, late or conflicting.</p>

<h2 id="requirements">System requirements</h2>
${requirements()}
<p>Supported markets: ${enabledMarkets().map(m => m.name).join(', ')}. The indicator works on any chart timeframe.</p>

<h2 id="access">Getting access</h2>
<ol>
<li>Choose a plan on the <a href="/pricing/">pricing page</a> and email us using the plan button, or write to ${mailLink()}.</li>
<li>We reply ${ops.replyTime} with your order details, the terms and a secure payment link.</li>
<li>After payment is confirmed, we add your TradingView username to the indicator's access list ${ops.activationTime}.</li>
<li>You receive an activation email with a link to this documentation and the <a href="/docs/installation/">installation guide</a>.</li>
</ol>

<h2 id="adding">Adding to a chart</h2>
<p>Open any chart in TradingView, select <strong>Indicators</strong>, open the <strong>Invite-only</strong> tab and select <strong>${site.product}</strong>. The step-by-step version, with mobile instructions, is in the <a href="/docs/installation/">installation guide</a>.</p>
<p>Tip: once your chart looks the way you like, save it as a TradingView indicator template so you can apply the same settings to other charts in one click.</p>

<h2 id="settings">Settings reference</h2>
<p>Open the settings with the gear icon next to the indicator name on your chart. Settings are grouped by feature. Each group can be switched off entirely.</p>
<div class="table-wrap"><table>
<thead><tr><th scope="col">Group</th><th scope="col">What it controls</th></tr></thead>
<tbody>${enabledFeatures().map(f => `<tr><th scope="row">${f.name}</th><td>${f.short}</td></tr>`).join('')}</tbody>
</table></div>
<p><strong>Sensitivity.</strong> Lower sensitivity uses longer swing lengths: fewer structure points, fewer markers and wider zones. Higher sensitivity reacts sooner but produces more readings, including more that do not follow through.</p>
<p><strong>Confirmation.</strong> Structure breaks and markers confirm on the candle close. Until then, a forming candle can show a reading that disappears if the close does not hold. Use alerts set to "once per bar close" to avoid acting on unconfirmed readings.</p>

<h2 id="alerts">Setting up alerts</h2>
<ol>
<li>Add ${site.product} to the chart and symbol you want to monitor.</li>
<li>Open TradingView's <strong>Alert</strong> dialog (the clock icon, or <span class="kbd">Alt</span> + <span class="kbd">A</span> on Windows, <span class="kbd">⌥</span> + <span class="kbd">A</span> on macOS).</li>
<li>Under <strong>Condition</strong>, choose ${site.product}, then the event: a new buy or sell marker, a break of structure, or a zone touch.</li>
<li>Choose <strong>Once per bar close</strong> so the alert fires only on confirmed readings.</li>
<li>Pick how TradingView should notify you (app, pop-up, email or webhook) and create the alert.</li>
</ol>
<p>Alerts are created and delivered by TradingView. The number of active alerts you can have depends on your TradingView plan.</p>

<h2 id="updates">Updates and versions</h2>
<p>Updates are published to the same indicator, so your chart picks them up automatically; you may need to remove and re-add the indicator, or refresh the page, to load a new version. Saved alerts may need recreating after a major update; we will say so in the release notes when that applies.</p>
<div class="table-wrap"><table>
<thead><tr><th scope="col">Version</th><th scope="col">Date</th><th scope="col">Notes</th></tr></thead>
<tbody><tr><th scope="row" class="num">v${release.version}</th><td>${release.date}</td><td>First public release of ${site.product}.</td></tr></tbody>
</table></div>

<h2 id="troubleshooting">Troubleshooting</h2>
<h3>I cannot see the indicator in the Invite-only tab</h3>
<ul><li>Check you are signed in to TradingView with the exact username you gave us.</li><li>Refresh the page or restart the TradingView app.</li><li>Check your activation email has arrived (and your spam folder). If you paid more than ${ops.lateActivationAfter} ago and nothing has arrived, email ${mailLink()}.</li></ul>
<h3>The indicator says I cannot add more indicators</h3>
<p>Free TradingView plans limit the number of indicators per chart. Remove another indicator, or use a TradingView plan with a higher limit.</p>
<h3>The chart looks cluttered</h3>
<p>Switch off the groups you do not use, lower the zone count, and reduce label size. Many traders keep only structure and zones on higher timeframes, and markers and risk levels on their execution timeframe.</p>
<h3>Readings changed after the candle closed</h3>
<p>Readings on a forming candle are provisional. Only readings on closed candles are confirmed.</p>

<h2 id="support">Getting help</h2>
<p>Email ${mailLink()} with your TradingView username, the symbol and timeframe, and a screenshot if you can. We reply ${ops.replyTime}, ${ops.supportHours}. See also the <a href="/help/">Help Center</a>.</p>
`)}`,
};

// ── Installation guide ─────────────────────────────────────────────────────
const insCrumbs = [['/', 'Home'], ['/docs/', 'Documentation'], ['/docs/installation/', 'Installation Guide']];
const insToc = [['before', 'Before you start'], ['desktop', 'Web and desktop'], ['mobile', 'Mobile app'], ['template', 'Save a template'], ['remove', 'Removing access'], ['problems', 'If something is wrong']];
const installation = {
  path: '/docs/installation/',
  title: 'Installation Guide for TradingView',
  description: 'Step-by-step guide to adding MONEX ALGO PRO, an invite-only TradingView indicator, on the web, desktop and mobile apps, and what to do if it does not appear.',
  schema: [crumbSchema(insCrumbs), { '@context': 'https://schema.org', '@type': 'HowTo', name: `Install ${site.product} on TradingView`, totalTime: 'PT2M', step: ['Sign in to TradingView with the username you gave us', 'Open any chart', 'Select Indicators in the top toolbar', 'Open the Invite-only tab', `Select ${site.product} to add it to the chart`, 'Open the settings to adjust overlays'].map((t, i) => ({ '@type': 'HowToStep', position: i + 1, text: t })) }],
  body: () => `
${pageHero({ crumbs: insCrumbs, eyebrow: 'Installation guide', title: `Install ${site.product} on TradingView`, lead: 'About two minutes, no downloads. You need your activation email and the TradingView account whose username you gave us.' })}
${docLayout(insToc, `
<h2 id="before">Before you start</h2>
<ul><li>Wait for your activation email. Access is granted ${ops.activationTime}.</li><li>Sign in to TradingView with the <strong>same username</strong> you sent us. Access is tied to that username.</li><li>You never need to give anyone your TradingView password.</li></ul>

<h2 id="desktop">Web and desktop</h2>
<ol>
<li>Open <strong>tradingview.com</strong> or the TradingView desktop app and sign in.</li>
<li>Open a chart of any symbol, for example XAUUSD or EURUSD.</li>
<li>Select <strong>Indicators</strong> in the toolbar at the top of the chart (or press <span class="kbd">/</span>).</li>
<li>In the window that opens, select the <strong>Invite-only</strong> tab (it may sit under "Invite-only scripts").</li>
<li>Select <strong>${site.product}</strong>. It is added to your chart straight away.</li>
<li>Hover over the indicator name at the top left of the chart and select the gear icon to open its settings.</li>
</ol>

<h2 id="mobile">Mobile app</h2>
<ol>
<li>Open the TradingView app and sign in with the same username.</li>
<li>Open a chart and tap the <strong>ƒx</strong> (Indicators) button.</li>
<li>Go to <strong>Invite-only</strong> and tap <strong>${site.product}</strong>.</li>
<li>Tap the indicator name on the chart, then <strong>Settings</strong>, to adjust it.</li>
</ol>
<p>Indicators added on one device appear on your saved chart layouts on others, as long as you are signed in to the same account.</p>

<h2 id="template">Save a template</h2>
<p>Once you have the settings you like, open the indicator templates menu in TradingView and choose <strong>Save indicator template</strong>. Apply it to any chart in one click.</p>

<h2 id="remove">When a plan ends</h2>
<p>When a plan ends or is cancelled, access is removed at the end of the paid period and the indicator stops loading on your charts. Renew at any time by emailing ${mailLink()}.</p>

<h2 id="problems">If something is wrong</h2>
<ul><li><strong>Not in the Invite-only tab:</strong> check the username, refresh the page or restart the app, and check your spam folder for the activation email.</li><li><strong>"Too many indicators":</strong> free TradingView plans limit indicators per chart; remove one or upgrade your TradingView plan.</li><li><strong>Still stuck after ${ops.lateActivationAfter}:</strong> email ${mailLink()} with your TradingView username. If we cannot activate access, you are entitled to a full refund (see the <a href="/legal/delivery-policy/">delivery policy</a>).</li></ul>
`)}`,
};

// ── Help center ────────────────────────────────────────────────────────────
const helpGroups = [
  ['access', 'Access and activation', [
    ['How long does activation take?', `Access is activated ${ops.activationTime}. You get an email when it is live.`],
    ['What do you need from me?', 'Your full name, country, an email address and your TradingView username. We never ask for your TradingView password.'],
    ['Can I use it on more than one TradingView account?', 'Each licence covers one TradingView username. If you change username, email us and we will move your access.'],
    ['My access is not working.', `See the <a href="/docs/installation/#problems">installation troubleshooting</a>. If it is still not working, email ${company.email} with your TradingView username.`],
  ]],
  ['billing', 'Billing and payments', [
    ['How do I pay?', 'We email you a secure payment link from our payment provider. You pay on the provider’s page. We never ask for card details by email and never store card details.'],
    ['Which currency are prices in?', 'US dollars (USD). Your bank may apply currency conversion fees.'],
    ['Will I get an invoice?', 'Yes. You receive an invoice or receipt by email for every payment.'],
    ['Is tax included?', 'Any VAT or sales tax that applies to you is shown on your order details before you pay.'],
  ]],
  ['subscriptions', 'Subscriptions and cancellation', [
    ['Do plans renew automatically?', 'Monthly and Quarterly plans renew at the same price until you cancel. Lifetime is a single payment with no renewals.'],
    ['How do I cancel?', `Email ${company.email} from the address you used to buy, with the subject “Cancel subscription”. We confirm in writing ${ops.replyTime}. No fee; access continues to the end of the paid period.`],
    ['What does lifetime mean?', `Access for as long as ${company.legalName} offers ${site.product}, not the lifetime of the buyer. If we withdraw the product we give at least 90 days’ notice.`],
  ]],
  ['refunds', 'Refunds', [
    ['When can I get a refund?', 'Duplicate or incorrect payments, access we fail to activate, and technical problems we cannot fix are refunded. As a consumer you also have statutory rights; see the <a href="/legal/refund-policy/">refund policy</a>.'],
    ['How long do refunds take?', `Once approved, refunds go back to your original payment method, usually within ${ops.refundProcessing}.`],
    ['Can I get a refund if I lose money trading?', 'No. Fees are for software access. Trading decisions and their outcomes are your own responsibility.'],
  ]],
  ['product', 'Using the indicator', [
    ['Does it trade for me?', 'No. It draws analysis on your chart. It never places, changes or closes orders.'],
    ['Which markets does it support?', `${enabledMarkets().map(m => m.name).join(', ')} on TradingView.`],
    ['Does it repaint?', 'Structure breaks and markers are confirmed on the candle close and do not change after that. Readings on a candle that is still forming are provisional.'],
    ['Can I set alerts?', 'Yes, through TradingView’s alert system. See <a href="/docs/#alerts">setting up alerts</a>.'],
  ]],
  ['data', 'Privacy and data', [
    ['What data do you keep?', 'Your contact details, TradingView username, country and order records. See the <a href="/legal/privacy/">privacy policy</a>.'],
    ['Can I get my data deleted?', `Yes. Email ${company.email}. We delete what we are not legally required to keep, and tell you what we must retain (for example invoices) and for how long.`],
  ]],
];
const allHelp = helpGroups.flatMap(g => g[2]);
const helpCrumbs = [['/', 'Home'], ['/help/', 'Help Center']];
const help = {
  path: '/help/',
  title: 'Help Center — Access, Billing, Cancellation and Refunds',
  description: 'Answers about MONEX ALGO PRO access and activation, payments, subscriptions, cancellation, refunds, using the indicator and your data.',
  schema: [crumbSchema(helpCrumbs), faqSchema(allHelp)],
  body: () => `
${pageHero({ crumbs: helpCrumbs, eyebrow: 'Help Center', title: 'How can we help?', lead: `Answers to common questions. Cannot find yours? Email ${company.email} and we reply ${ops.replyTime}.` })}
<section class="section tight" aria-labelledby="tp-h"><div class="wrap"><h2 class="sr-only" id="tp-h">Help topics</h2>
  <div class="grid-3">${helpGroups.map(([id, t, items]) => `<a class="card" href="#${id}"><h3>${t}</h3><p>${items.length} answers</p></a>`).join('')}</div>
</div></section>
${helpGroups.map(([id, t, items], i) => `<section class="section tight${i % 2 ? '' : ' alt'}" id="${id}" aria-labelledby="${id}-h"><div class="wrap wrap-narrow"><h2 class="h3" id="${id}-h" style="margin-bottom:20px">${t}</h2>${faqList(items)}</div></section>`).join('')}
<section class="section tight"><div class="wrap wrap-narrow"><div class="card center"><h2 class="h3">Still need help?</h2><p class="mt-8">Email ${mailLink()}. Include your TradingView username for anything about access.</p><div class="row mt-24" style="justify-content:center"><a class="btn btn-primary" href="/contact/">Contact support ${icon('arrow', 'arrow')}</a></div></div></div></section>`,
};

// ── Blog ───────────────────────────────────────────────────────────────────
const thumb = kind => {
  const g = { structure: '<path d="M20 120 L70 70 L110 95 L170 40 L220 70 L280 25" stroke="#795CFF" stroke-width="2.5" fill="none"/><path d="M110 95 H230" stroke="#22C997" stroke-dasharray="5 4"/><text x="150" y="88" fill="#22C997" font-family="monospace" font-size="11">BOS</text>',
    install: '<rect x="40" y="30" width="220" height="110" rx="10" stroke="#4263FF" fill="none" stroke-width="2"/><rect x="58" y="52" width="80" height="14" rx="4" fill="#4263FF" opacity=".5"/><rect x="58" y="78" width="184" height="18" rx="5" fill="#795CFF" opacity=".35"/><rect x="58" y="104" width="184" height="18" rx="5" fill="#ffffff" opacity=".06"/>',
    risk: '<rect x="60" y="40" width="200" height="40" fill="#22C997" opacity=".14"/><rect x="60" y="80" width="200" height="26" fill="#F05265" opacity=".16"/><path d="M60 80 H260" stroke="#F5F7FF"/><path d="M60 40 H260" stroke="#22C997" stroke-dasharray="4 3"/><path d="M60 106 H260" stroke="#F05265" stroke-dasharray="4 3"/>' }[kind];
  return `<div class="post-thumb" aria-hidden="true"><svg viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice"><rect width="300" height="160" fill="#0B101B"/>${g}</svg></div>`;
};
const posts = [
  {
    slug: 'what-is-market-structure', kind: 'structure', date: '2026-12-11', dateText: '11 December 2026', read: '6 min',
    title: 'What is market structure? HH, HL, BOS and CHoCH explained',
    description: 'A plain guide to market structure: swing highs and lows, HH, HL, LH and LL, breaks of structure (BOS), changes of character (CHoCH) and how an indicator draws them.',
    body: `
<p>Market structure is the sequence of swing highs and swing lows that price leaves behind. Reading it answers a simple question: is the market currently making higher prices, lower prices, or neither?</p>
<h2>Swing highs and swing lows</h2>
<p>A swing high is a candle whose high is above the highs of the candles on either side of it. A swing low is the reverse. How many candles you compare on each side (the lookback) decides how sensitive the reading is: a short lookback finds many small swings; a long one finds fewer, more significant ones.</p>
<h2>HH, HL, LH and LL</h2>
<p>Each new swing is compared with the previous swing of the same type:</p>
<ul><li><strong>HH (higher high)</strong> and <strong>HL (higher low)</strong> together describe an uptrend.</li><li><strong>LH (lower high)</strong> and <strong>LL (lower low)</strong> together describe a downtrend.</li><li>A mix, such as higher highs with lower lows, usually describes a range or expansion with no clear direction.</li></ul>
<h2>Break of structure (BOS)</h2>
<p>A break of structure happens when a candle <em>closes</em> beyond the most recent confirmed swing point in the direction of the trend: above the last swing high in an uptrend, or below the last swing low in a downtrend. Waiting for the close, rather than a wick, filters out many brief spikes.</p>
<h2>Change of character (CHoCH)</h2>
<p>A change of character is the first break in the <em>opposite</em> direction: for example, the first close below a swing low after a run of higher highs. It does not prove the trend has reversed, but it tells you the previous pattern has been interrupted.</p>
<h2>How ${site.product} draws it</h2>
<p>${site.product} labels each confirmed swing as HH, HL, LH or LL, draws a dashed line from the broken swing to the candle that broke it, and labels it BOS or CHoCH. You can change the swing length in the settings to match the timeframe you trade. You can see it on a simulated chart in the <a href="/demo/">interactive demo</a>.</p>
<h2>Limits</h2>
<p>Structure is always confirmed after the fact: a swing high can only be identified once later candles have formed. Structure readings are a way of organising the chart, not a prediction, and they work best combined with your own view of context and risk.</p>`,
  },
  {
    slug: 'how-to-add-invite-only-indicator-tradingview', kind: 'install', date: '2026-12-11', dateText: '11 December 2026', read: '4 min',
    title: 'How to add an invite-only indicator in TradingView',
    description: 'What invite-only scripts are on TradingView, how access is granted to your username, and how to add an invite-only indicator on the web, desktop and mobile apps.',
    body: `
<p>Many paid TradingView indicators, including ${site.product}, are published as <strong>invite-only scripts</strong>. Here is what that means and how to add one to your chart.</p>
<h2>What invite-only means</h2>
<p>An invite-only script is published on TradingView, but only usernames the publisher has added to its access list can use it. The publisher grants or removes access through TradingView itself. That is why the only thing a publisher needs from you is your <strong>TradingView username</strong>. You should never give anyone your TradingView password.</p>
<h2>Adding it on the web or desktop</h2>
<ol><li>Sign in with the username that was given access.</li><li>Open a chart and select <strong>Indicators</strong> in the top toolbar.</li><li>Open the <strong>Invite-only</strong> tab and select the indicator.</li></ol>
<h2>Adding it on mobile</h2>
<ol><li>Open a chart in the TradingView app.</li><li>Tap <strong>ƒx</strong>, then <strong>Invite-only</strong>, then the indicator.</li></ol>
<h2>If it is not there</h2>
<ul><li>Check you are signed in with the exact username you gave the publisher.</li><li>Refresh the page or restart the app; new access can take a moment to appear.</li><li>Free TradingView plans limit how many indicators you can add to one chart.</li></ul>
<p>For ${site.product}, the full steps are in our <a href="/docs/installation/">installation guide</a>.</p>`,
  },
  {
    slug: 'stop-loss-and-take-profit-levels', kind: 'risk', seoTitle: 'Stop-Loss and Take-Profit Levels Explained', date: '2026-12-11', dateText: '11 December 2026', read: '5 min',
    title: 'Stop-loss and take-profit levels: a practical introduction',
    description: 'How stop-loss and take-profit levels work, why reward-to-risk matters, how position size follows from your stop, and how automatic indicator levels are calculated.',
    body: `
<p>A stop-loss is the price at which you accept a trade idea was wrong. A take-profit is a price at which you plan to take some or all of a gain. Deciding both before entering is one of the most basic habits of risk management.</p>
<h2>Placing the stop where the idea fails</h2>
<p>A common approach is to place the stop beyond the swing point that the trade idea depends on. If you are buying because the market has made a higher low, a close below that low suggests the idea is no longer valid. A small buffer, often based on average true range (ATR), keeps the stop clear of normal noise.</p>
<h2>Reward-to-risk</h2>
<p>The distance from entry to stop is your risk on the trade, often written as <strong>1R</strong>. Targets can then be expressed as multiples: 1R, 2R, 3R. A 2R target means the planned gain is twice the planned loss. Reward-to-risk on its own says nothing about how often a target is reached.</p>
<h2>Position size follows from the stop</h2>
<p>If you decide in advance to risk a fixed percentage of your account on any trade, your position size is that amount divided by the stop distance. A wider stop means a smaller position, so the money at risk stays the same.</p>
<h2>How ${site.product} calculates its levels</h2>
<p>For each marker, ${site.product} draws a suggested stop beyond the most recent opposing swing, plus an ATR-based buffer, and limits extreme widths. It then draws up to three targets at risk multiples you choose. Its position-size helper shows the units implied by your account size and risk percentage. It calculates only; it never places orders.</p>
<h2>Important</h2>
<p>Suggested levels are rule outputs, not advice. Markets can gap through stops, and no level is guaranteed to be reached. Trading carries a substantial risk of loss; see our <a href="/legal/risk-disclosure/">risk disclosure</a>.</p>`,
  },
];
const blogCrumbs = [['/', 'Home'], ['/blog/', 'Blog']];
const blog = {
  path: '/blog/',
  title: 'Blog: Market Structure and Risk Management Guides',
  description: 'Guides from MONEX ALGO on market structure, liquidity, TradingView indicators, stop-loss and take-profit levels and risk management.',
  schema: [crumbSchema(blogCrumbs), { '@context': 'https://schema.org', '@type': 'Blog', name: `${site.brand} Blog`, url: site.url + '/blog/', blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${site.url}/blog/${p.slug}/`, datePublished: p.date })) }],
  body: () => `
${pageHero({ crumbs: blogCrumbs, eyebrow: 'Blog', title: 'Guides and articles', lead: 'Practical explanations of the ideas behind our tools: structure, liquidity, levels and risk. Educational only, never trading advice.' })}
<section class="section tight" aria-labelledby="ar-h"><div class="wrap"><h2 class="sr-only" id="ar-h">Articles</h2><div class="grid-3">
  ${posts.map(p => `<a class="card post-card" href="/blog/${p.slug}/">${thumb(p.kind)}<div class="meta"><time datetime="${p.date}">${p.dateText}</time><span>${p.read} read</span></div><h3>${p.title}</h3><p>${p.description}</p><span class="more">Read article ${icon('arrow')}</span></a>`).join('')}
</div></div></section>
${ctaBand()}`,
};
const postPages = posts.map(p => {
  const cr = [['/', 'Home'], ['/blog/', 'Blog'], [`/blog/${p.slug}/`, p.title]];
  return {
    path: `/blog/${p.slug}/`, title: p.seoTitle || p.title, description: p.description, ogType: 'article',
    schema: [crumbSchema(cr), { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.date, author: { '@type': 'Organization', name: site.brand, url: site.url }, publisher: { '@id': site.url + '/#org' }, mainEntityOfPage: `${site.url}/blog/${p.slug}/`, image: site.url + '/assets/img/og-image.png' }],
    body: () => `
${pageHero({ crumbs: [['/', 'Home'], ['/blog/', 'Blog'], [`/blog/${p.slug}/`, 'Article']], eyebrow: `<time datetime="${p.date}">${p.dateText}</time> · ${p.read} read`, title: p.title })}
<section class="section tight"><div class="wrap wrap-narrow"><article class="prose">${p.body}</article>
<div class="mt-48">${riskNote('This article is educational and is not financial advice. ')}</div>
<p class="mt-32"><a class="link" href="/blog/">← All articles</a></p></div></section>
${ctaBand()}`,
  };
});

export default [docs, installation, help, blog, ...postPages];
