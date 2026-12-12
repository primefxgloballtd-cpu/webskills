# MONEX ALGO — website

![Homepage preview](docs/preview-home.png)

Static, multi-page website for **MONEX ALGO**, a brand of **MONEX GLOBAL LIMITED** (company no. 17630908, England and Wales).
Plain HTML, CSS and JavaScript: no server, database or framework is needed, so it runs on any Hostinger plan.

Purchases work by email, as the brief requires for merchant verification: every plan button opens a prefilled email to
`contact@monexglobalimited.com`. The company replies with order details and a secure payment link from its approved provider.
There is no checkout, cart, card form or payment API on the site.

---

## 1. Publish on Hostinger (about 5 minutes)

1. Download `monex-algo-hostinger.zip` (or zip the **contents** of the `dist/` folder yourself).
2. In Hostinger **hPanel → Websites → your domain → File Manager**, open `public_html`.
3. Delete the default `index.php` / `default.php` if present.
4. **Upload** the zip into `public_html`, right-click it and choose **Extract**. Make sure `index.html` sits directly in
   `public_html` (not in a sub-folder). The hidden `.htaccess` file must be there too (enable "Show hidden files").
5. In hPanel, open **Security → SSL** and make sure the free SSL certificate is active. `.htaccess` forces HTTPS.
6. Visit your domain and check a few pages, the plan buttons and the footer links.

> The site expects to live at the **root** of the domain (links start with `/`). Do not put it in a sub-folder.

## 2. Change prices, plans, features or company details

Everything that appears on more than one page lives in **`src/config.js`**: company details, email, delivery times, plans and
prices, the feature list (each has `enabled: true/false`), supported markets, testimonials, announcement bar, analytics ID
and the legal "draft" banner.

After editing, rebuild and re-upload:

```bash
node build.js          # writes the website into dist/
npm run serve          # optional: preview at http://localhost:8080
npm test               # optional: checks every page (needs Playwright)
```

Requires Node.js 18 or newer. There are no npm dependencies to install for building.

Page text lives in `src/pages-*.js` (main pages, resources, company, legal). Styles are in `static/assets/css/styles.css`,
behaviour in `static/assets/js/`.

| Path | What it is |
|---|---|
| `src/config.js` | All business data: company, plans, prices, features, markets, delivery times |
| `src/layout.js` | `<head>` and SEO tags, header, footer, icons, logo, purchase-email links |
| `src/components.js` | Chart frame, plan cards, comparison table, steps, FAQ, structured data |
| `src/pages-main.js` | Home, MONEX ALGO PRO, All Indicators, Features, Demo, Pricing, How It Works |
| `src/pages-resources.js` | Documentation, Installation Guide, Help Center, Blog and articles |
| `src/pages-company.js` | About, Contact, 404 |
| `src/pages-legal.js` | The nine legal policies |
| `static/` | CSS, JS, self-hosted fonts, logo, favicons, social image (copied as-is into `dist/`) |
| `build.js` | Generates `dist/`, `sitemap.xml`, `robots.txt`, `site.webmanifest`, `.htaccess` |
| `tools/` | Preview server, test suite, image generator |
| `docs/EMAIL-TEMPLATES.md` | Ready-to-send emails for orders, activation, renewals, cancellation, refunds |

## 3. Pages

Home · All Indicators · MONEX ALGO PRO · Features · Interactive Demo · Pricing · How It Works · Documentation ·
Installation Guide · Help Center · Blog (+3 articles) · About Us · Contact Us · 404 · Terms and Conditions · Privacy Policy ·
Refund Policy · Subscription and Cancellation Policy · Digital Software Delivery Policy · Risk Disclosure · Cookie Policy ·
Software License Agreement · Customer Support and Complaints Policy.

## 4. What is built in

- **Design:** dark premium palette from the brief (#07090F, #4263FF, #795CFF, #22C997, #F05265), Space Grotesk / Inter /
  JetBrains Mono (self-hosted, no Google requests), glass navigation with dropdowns and full-screen mobile menu, bento
  feature grid, floating dashboard cards, mouse-follow lighting, scroll reveals, reduced-motion support.
- **Interactive chart engine** (`static/assets/js/chart.js`, no libraries): candlesticks with buy/sell markers, market
  structure (HH/HL/LH/LL, BOS, CHoCH), liquidity (BSL/SSL, EQH/EQL, sweeps), support/resistance zones, trend ribbon, risk
  levels (entry, SL, TP1–3), trend dashboard, timeframe switch, crosshair, overlay toggles. All data is a **simulated** series
  generated in the browser and is labelled as such everywhere.
- **Email purchase flow:** each plan button opens an email with the product, plan and price in the subject and a short form
  (name, TradingView username, country) in the body, plus a reminder never to send card details.
- **Contact page:** eight enquiry types (each a prefilled email) and a form that composes an email in the visitor's own
  mail app, with validation that blocks card numbers.
- **SEO:** unique titles and descriptions, canonical URLs, Open Graph/Twitter image, `sitemap.xml`, `robots.txt`,
  breadcrumbs, structured data (Organization, WebSite, SoftwareApplication, Product with offers, FAQPage, HowTo,
  BreadcrumbList, BlogPosting, TechArticle). Search Console verification and GA4 are one setting each in `config.js`;
  GA4 only loads after cookie consent.
- **Security headers** via `.htaccess`: HTTPS redirect, HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy,
  Permissions-Policy, plus caching and compression. No secrets or keys exist anywhere in the code.
- **Accessibility:** skip link, landmarks, one h1 per page, ordered headings, labelled controls, ARIA tabs and toggles,
  visible focus, 44px tap targets on mobile, reduced motion.

## 5. Not included, and why

The original brief also asked for logins, customer and admin dashboards, Supabase, Resend, checkout and webhooks. These
were left out on purpose:

1. **Hostinger static hosting cannot run them.** Accounts, dashboards and webhooks need a server and a database.
2. **The brief's later merchant-compliance section overrides them:** "Do not build online checkout systems, shopping
   carts, payment APIs, payment webhooks, card collection forms." Purchases happen by email.
3. **A login page with nothing behind it would be a fake feature.** Showing one to a payment provider's reviewer would
   hurt, not help.

If you later want customer accounts (seeing your plan, renewal date and TradingView status), the usual next step is a
Next.js app on Vercel with Supabase Auth, added as a separate `app.` subdomain. The marketing site can stay on Hostinger.

## 6. Before launch — checklist

Things only you can confirm. Each one is a setting in `src/config.js` unless noted.

- [ ] **Email address.** The brief spells it `contact@monexglobalimited.com` (one "l" in *globalimited*). If the domain
      is actually `monexgloballimited.com`, change `company.email`.
- [ ] **Domain.** `site.url` is set to `https://www.monexglobalimited.com`. Change it to the real website address, rebuild,
      and re-upload (canonical URLs, sitemap and social previews depend on it).
- [ ] **Features.** Set `enabled: false` on any feature not yet built and tested in the real indicator. The same applies
      to `markets`.
- [ ] **Product claims to verify against the real indicator:** works on any timeframe; markers and structure confirm on
      candle close and do not repaint (Help Center → "Does it repaint?"); alert conditions available; settings described
      in Features and Documentation; position-size helper.
- [ ] **Delivery promises.** `ops.activationTime` (24 hours), `ops.replyTime` (1 business day), `ops.supportHours`,
      `ops.lateActivationAfter` (48 hours), `ops.refundProcessing`. Set what you can always meet, including weekends.
- [ ] **Operational promises in the policies:** a reminder email before each renewal, written cancellation confirmation
      within 1 business day, 30 days' notice of price changes, 90 days' notice before withdrawing Lifetime. The templates
      in `docs/EMAIL-TEMPLATES.md` cover these.
- [ ] **Renewal model.** The site says Monthly and Quarterly renew automatically. Your payment links must actually be
      recurring subscriptions. If you will send a new link each period instead, change the `renewal` text on each plan and
      the Subscription policy.
- [ ] **Express consent for digital content.** The Terms say you ask for it in the order email. The order template
      includes the wording; keep it.
- [ ] **Legal review.** All nine policies are drafts. After a UK solicitor reviews them, set `legal.showDraftNotice` to
      `false` to remove the "Draft" banner, and update `legal.lastUpdated`.
- [ ] **Real product screenshots.** Payment providers ask for screenshots of the actual product. The site shows simulated
      renderings. Add screenshots of the real indicator on TradingView once available.
- [ ] **Phone number** (optional): add a verified number in `company.phone` and it appears on Contact, About, the complaints
      policy and structured data. None is shown until then.
- [ ] **VAT.** The site says applicable tax is shown on order details. Confirm your VAT position with your accountant.
- [ ] **Testimonials** stay hidden until you add verified ones, with written permission, to `testimonials`.
- [ ] **Analytics** (optional): set `site.ga4Id`; the cookie banner then appears automatically.
- [ ] **Search Console:** set `site.googleSiteVerification`, then submit `https://your-domain/sitemap.xml`.
- [ ] **Check after upload:** HTTPS works, `/pricing` redirects to `/pricing/`, a made-up URL shows the 404 page, and
      every plan button opens an email to the right address.

## 7. Testing

`npm test` builds nothing; run `node build.js` first. It starts a local server and, with headless Chromium, visits all
pages at 1440px and 390px, and checks for:

- HTTP status and console errors
- broken internal links and anchors
- mailto targets
- horizontal overflow
- one h1 per page and heading order
- titles and descriptions
- link and button names
- small tap targets
- charts that render blank

It also clicks through the overlay toggles, the timeframe buttons, the dropdown, the mobile menu and the contact form
validation.

---

© MONEX GLOBAL LIMITED. TradingView is a trademark of TradingView, Inc.; MONEX ALGO is not affiliated with TradingView.
Fonts: Inter, Space Grotesk and JetBrains Mono under the SIL Open Font License 1.1.
