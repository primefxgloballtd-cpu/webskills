import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const usdFormatters = new Map<string, Intl.NumberFormat>();

/** Format an amount in major units (e.g. dollars). */
export function formatMoney(
  amount: number,
  currency = "USD",
  opts: { minimumFractionDigits?: number; maximumFractionDigits?: number } = {},
) {
  const key = `${currency}-${opts.minimumFractionDigits ?? "a"}-${opts.maximumFractionDigits ?? "a"}`;
  let f = usdFormatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: opts.minimumFractionDigits ?? 2,
      maximumFractionDigits: opts.maximumFractionDigits ?? 2,
    });
    usdFormatters.set(key, f);
  }
  return f.format(amount);
}

/** Format an amount stored in minor units (cents). Drops ".00" for whole amounts. */
export function formatCents(cents: number, currency = "USD") {
  const whole = cents % 100 === 0;
  return formatMoney(cents / 100, currency, {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  });
}

export function formatNumber(value: number, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(value: number, digits = 2, signed = false) {
  const s = `${formatNumber(Math.abs(value), digits)}%`;
  if (!signed) return value < 0 ? `-${s}` : s;
  if (value > 0) return `+${s}`;
  if (value < 0) return `−${s}`;
  return s;
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatDate(input: string | number | Date) {
  const d = input instanceof Date ? input : new Date(input);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

export function formatDateTime(input: string | number | Date) {
  const d = input instanceof Date ? input : new Date(input);
  return Number.isNaN(d.getTime()) ? "—" : `${dateTimeFmt.format(d)} UTC`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Only allow same-site relative redirects (prevents open-redirects via ?next=). */
export function safeRedirectPath(input: string | null | undefined, fallback = "/dashboard") {
  if (!input || typeof input !== "string") return fallback;
  if (!input.startsWith("/") || input.startsWith("//") || input.startsWith("/\\")) return fallback;
  return input;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-");
}
