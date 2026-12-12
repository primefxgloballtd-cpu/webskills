// ─────────────────────────────────────────────────────────────────────────────
// MONEX ALGO — site configuration
// Edit this file, then run `node build.js` to regenerate the website in /dist.
// Every price, plan, feature, market and company detail on the site comes from here.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  // The address the site will live at (no trailing slash). Used for canonical URLs,
  // the sitemap and social sharing images. CHANGE THIS if your domain is different.
  url: 'https://www.monexglobalimited.com',
  brand: 'MONEX ALGO',
  product: 'MONEX ALGO PRO',
  locale: 'en_GB',
  themeColor: '#07090F',

  // Optional: Google Analytics 4 measurement ID (e.g. 'G-XXXXXXX'). Leave empty for no analytics.
  // When set, analytics only loads after the visitor accepts analytics cookies.
  ga4Id: '',
  // Optional: Google Search Console verification token (the content="" value). Leave empty if unused.
  googleSiteVerification: '',
};

export const company = {
  legalName: 'MONEX GLOBAL LIMITED',
  number: '17630908',
  type: 'Private Limited Company',
  jurisdiction: 'England and Wales, United Kingdom',
  incorporated: '11 December 2026',
  incorporatedISO: '2026-12-11',
  address: {
    line1: 'Suite A, 82 James Carter Road',
    locality: 'Mildenhall',
    town: 'Bury St. Edmunds',
    postcode: 'IP28 7DE',
    country: 'United Kingdom',
    countryCode: 'GB',
  },
  sic: '62090 — Other information technology service activities',
  email: 'contact@monexglobalimited.com',
  // Add a verified support phone number here when you have one, e.g. '+44 20 0000 0000'.
  // Leave empty and no phone number is shown anywhere.
  phone: '',
};

export const ops = {
  // Delivery promise shown before purchase. Set these to what you can actually achieve.
  replyTime: 'within 1 business day',
  activationTime: 'within 24 hours of payment confirmation',
  supportHours: 'Monday to Friday, 09:00–17:00 UK time',
  // What happens if access is late
  lateActivationAfter: '48 hours',
  refundProcessing: '5–10 business days',
};

// Currency for all plans.
export const currency = { code: 'USD', symbol: '$' };

// Plans. `recurring: true` means the plan renews automatically until cancelled.
export const plans = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 49,
    period: 'per month',
    duration: '30 days of indicator access',
    durationShort: '30 days',
    recurring: true,
    renewal: 'Renews every 30 days at $49 until you cancel. Cancel any time before the renewal date by email; access continues to the end of the paid period.',
    support: 'Standard support (email, reply within 1 business day)',
    features: ['30 days of indicator access', 'All included MONEX ALGO PRO features', 'Software updates during your plan', 'Installation guide', 'Standard email support'],
    recommended: false,
  },
  {
    id: 'quarterly',
    name: 'Quarterly',
    price: 119,
    period: 'every 3 months',
    duration: '3 months of indicator access',
    durationShort: '3 months',
    recurring: true,
    renewal: 'Renews every 3 months at $119 until you cancel. Cancel any time before the renewal date by email; access continues to the end of the paid period.',
    support: 'Priority support (email, handled ahead of standard requests)',
    features: ['3 months of indicator access', 'All included MONEX ALGO PRO features', 'Software updates during your plan', 'Installation guide', 'Priority email support'],
    recommended: true,
    note: 'Costs $39.67 a month, against $49 on Monthly.',
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: 299,
    period: 'one-time payment',
    duration: 'Access for the commercial lifetime of MONEX ALGO PRO',
    durationShort: 'Product lifetime',
    recurring: false,
    renewal: 'One payment, no renewals. "Lifetime" means for as long as MONEX GLOBAL LIMITED offers MONEX ALGO PRO, not the lifetime of the buyer. If the product is ever withdrawn we will give at least 90 days’ notice by email.',
    support: 'Priority support (email, handled ahead of standard requests)',
    features: ['One-time payment, no renewals', 'Access for the commercial lifetime of the product', 'All included MONEX ALGO PRO features', 'Supported software updates', 'Priority email support'],
    recommended: false,
  },
];

// Product features. Set `enabled: false` for anything not yet built and tested in the
// real indicator — it is then removed from every page on the next build.
export const features = [
  { id: 'signals', enabled: true, name: 'Buy and Sell Markers', short: 'Markers print on the chart when the indicator’s trend, structure and momentum conditions line up.', icon: 'signal' },
  { id: 'sl', enabled: true, name: 'Automatic Stop-Loss Levels', short: 'Each marker comes with a suggested stop level drawn from recent structure, so the risk is visible before you act.', icon: 'shield' },
  { id: 'tp', enabled: true, name: 'Automatic Take-Profit Levels', short: 'Up to three target lines per marker, spaced by risk multiple. You choose the multiples in the settings.', icon: 'target' },
  { id: 'structure', enabled: true, name: 'Market Structure Analysis', short: 'Swing highs and lows labelled HH, HL, LH and LL, with breaks of structure marked as they confirm.', icon: 'structure' },
  { id: 'liquidity', enabled: true, name: 'Liquidity Detection', short: 'Equal highs and lows and untested swing points are drawn as liquidity lines, and marked when price sweeps them.', icon: 'drop' },
  { id: 'trend', enabled: true, name: 'Trend Confirmation', short: 'A trend ribbon changes colour with the prevailing direction, so you can tell with-trend from counter-trend setups.', icon: 'trend' },
  { id: 'mtf', enabled: true, name: 'Multi-Timeframe Analysis', short: 'A compact table shows trend direction on up to five timeframes at once, without switching charts.', icon: 'layers' },
  { id: 'sr', enabled: true, name: 'Support and Resistance Zones', short: 'Zones are built from clusters of reaction points and fade as they age or get broken.', icon: 'zones' },
  { id: 'sessions', enabled: true, name: 'Trading Session Dashboard', short: 'Asia, London and New York sessions are shaded on the chart, with the session high and low for each.', icon: 'clock' },
  { id: 'alerts', enabled: true, name: 'Customisable Alerts', short: 'Create TradingView alerts on markers, structure breaks and zone touches, delivered wherever TradingView sends your alerts.', icon: 'bell' },
  { id: 'volatility', enabled: true, name: 'Volatility Analysis', short: 'An ATR-based reading shows whether the market is quiet, normal or expanded relative to its recent range.', icon: 'wave' },
  { id: 'risk', enabled: true, name: 'Risk Management Tools', short: 'Position-size helper shows the units for a chosen account risk and stop distance. It calculates; it never places orders.', icon: 'scale' },
  { id: 'settings', enabled: true, name: 'Custom Indicator Settings', short: 'Sensitivity, colours, labels and every overlay can be adjusted or switched off from the indicator’s settings panel.', icon: 'sliders' },
];

// Markets the indicator works on. Only list what the real indicator supports.
export const markets = [
  { id: 'forex', enabled: true, name: 'Forex', examples: 'EURUSD, GBPUSD, USDJPY' },
  { id: 'gold', enabled: true, name: 'Gold and commodities', examples: 'XAUUSD, XAGUSD, WTI' },
  { id: 'crypto', enabled: true, name: 'Cryptocurrency', examples: 'BTCUSD, ETHUSD' },
  { id: 'indices', enabled: true, name: 'Indices', examples: 'US500, NAS100, GER40' },
  { id: 'stocks', enabled: true, name: 'Stocks', examples: 'AAPL, TSLA, NVDA' },
];

// Verified customer reviews only. Each needs written permission from the customer.
// The testimonials section stays hidden while this list is empty.
// Example shape: { quote: '...', name: 'First name + initial', role: 'Forex trader, UK', date: '2027-01-10' }
export const testimonials = [];

// Site-wide announcement bar. Leave text empty to hide it.
export const announcement = { text: '', href: '' };

// Legal documents. These are drafts: have a UK solicitor review them, then set
// showDraftNotice to false to remove the "requires legal review" banner from each page.
export const legal = { lastUpdated: '12 December 2026', showDraftNotice: true };

// Software version shown on the updates/docs pages. Change when you ship a new version.
export const release = { version: '1.0', date: '11 December 2026' };
