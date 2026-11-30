/**
 * Central site configuration. Business facts here were taken from the existing
 * PrimeFX website (primefxsignal.com) — update them in one place if they change.
 */

function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const site = {
  name: "PrimeFX Robot",
  brand: "PrimeFX",
  tagline: "Trading. Reengineered.",
  description:
    "PrimeFX Robot is an automated XAUUSD (gold) Expert Advisor for MetaTrader 5 with one stop-loss and one take-profit per trade, a 1:2 target risk-to-reward ratio, configurable risk controls and no martingale or grid.",
  url: resolveSiteUrl(),
  locale: "en_GB",
  company: {
    legalName: "Primefx Global Ltd",
    jurisdiction: "England and Wales",
    country: "United Kingdom",
    parentSite: "https://www.primefxsignal.com",
  },
  contact: {
    email: "contact@primefxsignal.com",
    responseTime: "Within 24 hours",
    telegramSupport: "https://t.me/PrimeFxSSF_bot",
    telegramCommunity: "https://t.me/primefx90",
  },
  verification: {
    account: {
      label: "PrimeFX Robot — live account",
      url: "https://www.myfxbook.com/members/DrewP/prime-robot/12263889",
      id: "12263889",
    },
    portfolio: {
      label: "PrimeFX Robot — portfolio",
      url: "https://www.myfxbook.com/portfolio/primefx-robot-1/12265516",
      id: "12265516",
    },
  },
  editorial: {
    author: "PrimeFX Research Desk",
    reviewer: "PrimeFX Technical Team",
  },
} as const;

export type NavItem = { label: string; href: string; description?: string };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Technology", href: "/technology" },
  { label: "Performance", href: "/performance" },
  { label: "Risk Management", href: "/risk-management" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Product",
    items: [
      { label: "Technology", href: "/technology" },
      { label: "Strategy", href: "/strategy" },
      { label: "Verified performance", href: "/performance" },
      { label: "Risk management", href: "/risk-management" },
      { label: "Prop firms", href: "/prop-firms" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Risk calculator", href: "/risk-management#calculator" },
      { label: "Blog", href: "/blog" },
      { label: "Reviews", href: "/reviews" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Risk disclosure", href: "/risk-disclosure" },
      { label: "Terms & conditions", href: "/terms-and-conditions" },
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "Refund policy", href: "/refund-policy" },
    ],
  },
  {
    title: "Clients",
    items: [
      { label: "Client login", href: "/login" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Support tickets", href: "/dashboard/support" },
    ],
  },
];

export const riskWarning =
  "Trading foreign exchange and CFDs on margin, including gold (XAUUSD), carries a high level of risk and may not be suitable for all investors. You can lose some or all of your capital. Automated trading does not remove market risk, and past performance — including verified results — is not a reliable indicator of future results. PrimeFX Robot is trading software; it is not investment advice, and Primefx Global Ltd does not hold client funds or act as a broker.";

export function absoluteUrl(path = "/") {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
