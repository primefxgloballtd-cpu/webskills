import { site, company, ops } from './config.js';
import { icon, pageHero, ctaBand, crumbSchema, mailLink, mailto, addressLine, esc } from './layout.js';
import { orgSchema } from './components.js';

const facts = () => `<dl class="facts">
  <div><dt>Legal entity</dt><dd>${company.legalName}</dd></div>
  <div><dt>Brand</dt><dd>${site.brand}</dd></div>
  <div><dt>Company number</dt><dd class="num">${company.number}</dd></div>
  <div><dt>Company type</dt><dd>${company.type}</dd></div>
  <div><dt>Registered in</dt><dd>${company.jurisdiction}</dd></div>
  <div><dt>Incorporated</dt><dd>${company.incorporated}</dd></div>
  <div><dt>Registered office</dt><dd>${addressLine()}</dd></div>
  <div><dt>Nature of business (SIC)</dt><dd>${company.sic}</dd></div>
  <div><dt>Email</dt><dd>${mailLink()}</dd></div>
  ${company.phone ? `<div><dt>Telephone</dt><dd><a class="inline" href="tel:${company.phone.replace(/\s/g, '')}">${esc(company.phone)}</a></dd></div>` : ''}
</dl>`;

// ── About ──────────────────────────────────────────────────────────────────
const aboutCrumbs = [['/', 'Home'], ['/about/', 'About Us']];
const about = {
  path: '/about/',
  title: 'About Us — MONEX ALGO by MONEX GLOBAL LIMITED',
  description: `${site.brand} is a fintech software brand of ${company.legalName}, a UK company (no. ${company.number}) building trading indicators and market visualisation tools.`,
  schema: [orgSchema(), crumbSchema(aboutCrumbs)],
  body: () => `
${pageHero({ crumbs: aboutCrumbs, eyebrow: 'About us', title: 'Software that makes markets easier to read', lead: `${site.brand} is a financial technology software brand focused on developing advanced technical analysis tools, trading indicators and market visualisation solutions.` })}
<section class="section"><div class="wrap split">
  <div class="stack" data-reveal><p class="eyebrow">Our mission</p><h2 class="h2">Complex market information, made accessible</h2></div>
  <div class="stack prose" data-reveal>
    <p>Our mission is to make complex market information more accessible through intuitive software, structured analytics and modern technology.</p>
    <p>Operated by ${company.legalName}, our products are designed to support independent market analysis and the educational development of traders worldwide.</p>
    <p>We focus on software innovation, transparency, usability and continuous product development.</p>
  </div>
</div></section>
<section class="section alt" aria-labelledby="val-h"><div class="wrap">
  <div class="section-head" data-reveal><p class="eyebrow">How we work</p><h2 class="h2" id="val-h">Four commitments</h2></div>
  <div class="grid-4">
    ${[['spark', 'Software innovation', 'We build our own analysis tools and keep improving them through regular, documented updates.'],
      ['shield', 'Transparency', 'Clear prices, clear terms and clearly labelled demonstrations. No profit claims, accuracy figures or invented reviews.'],
      ['sliders', 'Usability', 'Clean charts, sensible defaults and settings that let every trader decide what to see.'],
      ['refresh', 'Continuous development', 'Customer feedback shapes what we build next. Every release is listed in the documentation.']].map(([ic, t, d]) => `<article class="card"><span class="ic">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}
  </div>
</div></section>
<section class="section" aria-labelledby="do-h"><div class="wrap grid-2">
  <div class="card"><h2 class="h3" id="do-h">What we do</h2><ul class="checks mt-16">
    <li>${icon('check')}<span>Develop and license technical analysis indicators for TradingView.</span></li>
    <li>${icon('check')}<span>Publish documentation and educational guides on technical analysis.</span></li>
    <li>${icon('check')}<span>Provide email support to licence holders.</span></li></ul></div>
  <div class="card"><h2 class="h3">What we do not do</h2><ul class="checks mt-16">
    <li>${icon('info')}<span>We do not accept trading deposits or hold customer investment funds.</span></li>
    <li>${icon('info')}<span>We do not execute trades or manage accounts on anyone's behalf.</span></li>
    <li>${icon('info')}<span>We do not provide personalised financial, investment, legal or tax advice.</span></li></ul></div>
</div></section>
<section class="section alt" aria-labelledby="co-h"><div class="wrap">
  <div class="section-head" data-reveal><p class="eyebrow">Company information</p><h2 class="h2" id="co-h">${company.legalName}</h2><p class="lead">${site.brand} is a brand owned and operated by ${company.legalName}. You can check our registration on the Companies House register.</p></div>
  ${facts()}
  <p class="small muted mt-16">TradingView is a trademark of TradingView, Inc. ${site.brand} is an independent software provider and is not affiliated with or endorsed by TradingView.</p>
</div></section>
${ctaBand('Questions about us or our software?', `Email ${company.email}. We reply ${ops.replyTime}.`)}`,
};

// ── Contact ────────────────────────────────────────────────────────────────
const topics = [
  ['Product information', 'Questions about features, markets or requirements.', 'mail'],
  ['Purchase requests', 'Request access or an order for a plan.', 'key'],
  ['Software activation', 'Activation status or a TradingView username change.', 'spark'],
  ['Technical support', 'Help with installation, settings or alerts.', 'sliders'],
  ['Billing inquiries', 'Invoices, receipts and payment questions.', 'scale'],
  ['Subscription cancellation', 'Cancel a Monthly or Quarterly plan.', 'refresh'],
  ['Refund requests', 'Request a refund under our refund policy.', 'shield'],
  ['General inquiries', 'Anything else, including press and partnerships.', 'help'],
];
const topicBody = t => ({
  'Purchase requests': 'Hello MONEX ALGO team,\n\nI would like to purchase MONEX ALGO PRO.\n\nPlan (Monthly / Quarterly / Lifetime): \nFull name: \nTradingView username: \nCountry of residence: \n\n(I understand I should not send card or bank details by email.)',
  'Subscription cancellation': 'Hello MONEX ALGO team,\n\nPlease cancel my subscription at the end of the current paid period.\n\nFull name: \nEmail used to purchase: \nTradingView username: \nPlan: ',
  'Refund requests': 'Hello MONEX ALGO team,\n\nI would like to request a refund.\n\nFull name: \nEmail used to purchase: \nOrder or invoice reference: \nReason for the request: ',
  'Software activation': 'Hello MONEX ALGO team,\n\nFull name: \nEmail used to purchase: \nTradingView username: \nDate of payment: \nDescription of the issue: ',
}[t] || 'Hello MONEX ALGO team,\n\n');
const contactCrumbs = [['/', 'Home'], ['/contact/', 'Contact Us']];
const contact = {
  path: '/contact/',
  title: 'Contact Us — Sales, Activation, Billing and Support',
  description: `Contact MONEX ALGO at ${company.email} for purchases, activation, technical support, billing, cancellation and refunds. Replies ${ops.replyTime}.`,
  schema: [crumbSchema(contactCrumbs), { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact MONEX ALGO', url: site.url + '/contact/', about: { '@id': site.url + '/#org' } }, orgSchema()],
  body: () => `
${pageHero({ crumbs: contactCrumbs, eyebrow: 'Contact us', title: 'Talk to the MONEX ALGO team', lead: `Every enquiry goes to one inbox, read by our team. We reply ${ops.replyTime}, ${ops.supportHours}.` })}
<section class="section tight" id="support"><div class="wrap split" style="align-items:start">
  <div class="stack">
    <p class="eyebrow">Email</p>
    <div class="row"><a class="mail-big link" href="mailto:${company.email}">${company.email}</a><button class="copy-btn" type="button" data-copy="${company.email}">${icon('copy')}Copy</button></div>
    <p class="muted">Include your TradingView username for anything about access. Never send card or bank details by email: payments are only taken through the secure payment link we send you.</p>
    ${company.phone ? `<p>Telephone: <a class="inline" href="tel:${company.phone.replace(/\s/g, '')}">${esc(company.phone)}</a></p>` : ''}
    <div class="table-wrap mt-16"><table><tbody>
      <tr><th scope="row">Reply time</th><td>${ops.replyTime}</td></tr>
      <tr><th scope="row">Support hours</th><td>${ops.supportHours}</td></tr>
      <tr><th scope="row">Activation</th><td>${ops.activationTime}</td></tr>
      <tr><th scope="row">Complaints</th><td><a class="inline" href="/legal/complaints/">Customer support and complaints policy</a></td></tr>
    </tbody></table></div>
  </div>
  <div class="card">
    <h2 class="h3">Write to us</h2>
    <p class="mt-8 small">This form prepares an email in your own mail app, addressed to ${company.email}. Nothing is sent or stored by this website.</p>
    <form class="form mt-24" id="contact-form" data-to="${company.email}" novalidate>
      <div class="field"><label for="c-topic">Topic</label><select class="select" id="c-topic" name="topic" required>${topics.map(([t]) => `<option>${t}</option>`).join('')}</select></div>
      <div class="field"><label for="c-name">Full name</label><input class="input" id="c-name" name="name" autocomplete="name" required><p class="err" aria-live="polite"></p></div>
      <div class="field"><label for="c-email">Your email</label><input class="input" id="c-email" name="email" type="email" autocomplete="email" required><p class="err" aria-live="polite"></p></div>
      <div class="field"><label for="c-tv">TradingView username <span class="muted">(optional)</span></label><input class="input" id="c-tv" name="tv" autocomplete="off" spellcheck="false"><p class="hint">Your username only. Never share your TradingView password.</p></div>
      <div class="field"><label for="c-subject">Subject</label><input class="input" id="c-subject" name="subject" required><p class="err" aria-live="polite"></p></div>
      <div class="field"><label for="c-msg">Message</label><textarea class="textarea" id="c-msg" name="message" required></textarea><p class="err" aria-live="polite"></p></div>
      <button class="btn btn-primary btn-lg" type="submit">Open in my email app ${icon('mail')}</button>
      <p class="small muted" id="contact-status" role="status" aria-live="polite"></p>
    </form>
  </div>
</div></section>
<section class="section alt" aria-labelledby="topics-h"><div class="wrap">
  <div class="section-head" data-reveal><p class="eyebrow">Enquiry types</p><h2 class="h2" id="topics-h">Choose a topic to start an email</h2><p class="lead">Each opens a prefilled email to ${company.email} with the right subject line.</p></div>
  <div class="grid-4">${topics.map(([t, d, ic]) => `<a class="card" href="${mailto(`[${t}] MONEX ALGO`, topicBody(t))}"><span class="ic">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
</div></section>
<section class="section" aria-labelledby="co2-h"><div class="wrap">
  <div class="section-head" data-reveal><p class="eyebrow">Company details</p><h2 class="h2" id="co2-h">Who you are dealing with</h2></div>
  ${facts()}
</div></section>`,
};

// ── 404 ────────────────────────────────────────────────────────────────────
const notFound = {
  path: '/404.html', file: '404.html', noindex: true, sitemap: false,
  title: 'Page not found', description: 'The page you were looking for could not be found.',
  body: () => `
<section class="hero" style="min-height:70vh;display:grid;align-items:center"><div class="spot" aria-hidden="true"></div><div class="grid-bg" aria-hidden="true"></div>
<div class="wrap"><div class="hero-copy" data-enter><p class="eyebrow">Error 404</p><h1 class="h1">This page has moved off the chart</h1><p class="lead">The address may be mistyped, or the page may have moved.</p><div class="hero-actions"><a class="btn btn-primary btn-lg" href="/">Go to the homepage</a><a class="btn btn-ghost btn-lg" href="/help/">Visit the Help Center</a></div></div></div></section>`,
};

export default [about, contact, notFound];
