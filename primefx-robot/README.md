# PrimeFX Robot — website, client portal and admin

Standalone site for **PrimeFX Robot**, the automated XAUUSD Expert Advisor for MetaTrader 5.

- **Stack:** Next.js 16 (App Router, Cache Components, Turbopack) · TypeScript · Tailwind CSS v4 · shadcn-style UI on Radix · Motion · Lucide · TradingView Lightweight Charts · Supabase (auth, Postgres, storage) · Stripe Checkout
- **Routes:** 18 public pages + blog articles, `/login`, `/checkout`, a client dashboard (`/dashboard/*`) and an admin area (`/admin/*`)

---

## 1. Quick start

```bash
npm install
cp .env.example .env.local   # fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Without any environment variables the public site works fully. Login, checkout and the contact form show an honest
"unavailable" state until Supabase and Stripe are configured — nothing is simulated.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build && npm start` | Production build and server |
| `npm run lint` · `npm run typecheck` · `npm test` | ESLint, TypeScript, unit tests (risk maths) |
| `node --experimental-strip-types scripts/generate-candle-field.ts` | Regenerate the decorative CTA background |

To review the performance dashboard layout locally before real data exists, run `PERFORMANCE_DEMO=1 npm run dev`.
Demo data is clearly labelled and **never** shown in production builds.

---

## 2. Supabase

1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/migrations/0001_init.sql`. It creates all tables, Row Level Security policies, the
   private `ea-files` storage bucket, the idempotent `fulfil_order` function and seeds the three plans.
3. **Project Settings → API:** copy the URL, the publishable (anon) key and the secret (service-role) key into `.env.local`.
4. **Authentication → URL configuration:** set *Site URL* to your domain and add `https://YOUR-DOMAIN/auth/callback`
   (and `http://localhost:3000/auth/callback` for development) to the redirect allow-list.
5. Sign up on the site, then make yourself an administrator:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

Security model: every client query runs as the signed-in user through RLS (clients can only read their own rows; they
cannot change roles, licences or staff replies). The service-role key is used only server-side, for the Stripe webhook,
the contact form, signed EA downloads and admin uploads. The migration was tested against PostgreSQL 16 for order
fulfilment idempotency, renewals, cross-account isolation, account limits and privilege escalation.

---

## 3. Stripe

1. Add `STRIPE_SECRET_KEY` (use a test key first).
2. Create a webhook endpoint for `https://YOUR-DOMAIN/api/stripe/webhook` with these events:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`,
   `checkout.session.expired`, `charge.refunded`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

Flow: the customer signs in → `/checkout` (price is read from the database, never from the browser; legal consent to
immediate digital supply is recorded) → Stripe-hosted payment → the signed webhook marks the order paid and issues or
extends the licence → `/checkout/success` shows the **real** payment status read back from Stripe.

Licences are one-time purchases for their stated period (renewals extend the current expiry). Prices and package
benefits are edited at **/admin/plans** and apply immediately to the pricing pages, comparison table and checkout.

---

## 4. Verified performance (Myfxbook)

The performance dashboard never shows invented numbers. Data sources, in order:

1. **Myfxbook API** — set `MYFXBOOK_EMAIL`, `MYFXBOOK_PASSWORD` (the account owner's login) and `MYFXBOOK_ACCOUNT_ID`.
   Data is cached for an hour.
2. **Verified snapshots** — copy figures from the Myfxbook record into **/admin/performance** with their reporting date.
3. **Neither** — the site shows verification links to both Myfxbook records and no figures.

Figures marked **R** are reported by Myfxbook; **C** are calculated from the same record for the selected timeframe.

---

## 5. Deployment

Vercel is the simplest host (set the environment variables, deploy). Any Node 20.9+ host works with
`npm run build && npm start`. Set `NEXT_PUBLIC_SITE_URL` to the final domain — canonical URLs, the sitemap, Open Graph
images and Stripe redirects depend on it.

After launch: submit `https://YOUR-DOMAIN/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

---

## 6. Content to confirm before launch

These were taken from the current PrimeFX website or the project brief and should be confirmed:

- Legal entity name (`Primefx Global Ltd` — the existing terms also say "PrimeFx Ltd") and jurisdiction — `src/lib/site.ts`
- Legal pages (privacy, terms, risk disclosure, refund) are drafts consistent with the existing terms; **have them reviewed by a lawyer**
- MT4 availability (the site says MT5, with MT4 to be confirmed with support) — `src/content/faq.ts`
- Starter and Pro limited to one trading account; Elite up to three — `/admin/plans`
- Product specifications (24/5, 1:2 target R:R, XAUUSD only, no martingale/grid, one trade at a time) — `src/content/product.ts`
- Blog author/reviewer are attributed to the "PrimeFX Research Desk" / "PrimeFX Technical Team" — add named, verifiable
  experts in `src/lib/site.ts` if available
- Reviews: only add genuine, consented client feedback in **/admin/testimonials**; add real third-party review profile
  links in **/admin/settings**

---

## 7. Project structure

```
src/app/(site)/        public pages, checkout, blog (shared navbar/footer, page transitions)
src/app/(auth)/login   sign in / sign up / password reset
src/app/dashboard/     client portal (licences, accounts, VPS, guides, downloads, billing, support, reports, settings)
src/app/admin/         plans & pricing, customers & licences, tickets, performance snapshots, reviews, messages, files
src/app/api/           Stripe webhook, signed EA downloads
src/components/        design system (ui/), layout, sections, viz (charts), performance, dashboard
src/content/           product facts, FAQ, blog articles, installation guides
src/lib/               site config, SEO, plans, risk maths, performance data, Supabase & Stripe clients
supabase/migrations/   database schema, RLS and functions
```
