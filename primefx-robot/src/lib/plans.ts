import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { createSupabasePublicClient } from "@/lib/supabase/public";

export type Plan = {
  id: string;
  name: string;
  tagline: string;
  priceCents: number;
  currency: string;
  billingLabel: string;
  /** Licence length in days; null = lifetime. */
  durationDays: number | null;
  maxAccounts: number;
  vpsMonths: number;
  includesEaFiles: boolean;
  prioritySupport: boolean;
  features: string[];
  highlighted: boolean;
  badge: string | null;
  sortOrder: number;
  active: boolean;
};

/**
 * Published prices and package contents (from the current PrimeFX Robot
 * offer). Used until plans are managed in the database, and as a fallback
 * if the database is unreachable. Admins edit live values at /admin/plans.
 */
export const DEFAULT_PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter EA",
    tagline: "One month of automated XAUUSD trading on a single account.",
    priceCents: 14900,
    currency: "usd",
    billingLabel: "/month",
    durationDays: 30,
    maxAccounts: 1,
    vpsMonths: 0,
    includesEaFiles: false,
    prioritySupport: false,
    features: ["One-month licence", "Installation assistance", "Configuration and optimisation", "Customer support"],
    highlighted: false,
    badge: null,
    sortOrder: 1,
    active: true,
  },
  {
    id: "pro",
    name: "Pro EA",
    tagline: "Three months of operation at a lower effective monthly cost.",
    priceCents: 24900,
    currency: "usd",
    billingLabel: "/3 months",
    durationDays: 90,
    maxAccounts: 1,
    vpsMonths: 0,
    includesEaFiles: false,
    prioritySupport: false,
    features: ["Three-month licence", "Installation assistance", "Configuration and optimisation", "Customer support"],
    highlighted: false,
    badge: null,
    sortOrder: 2,
    active: true,
  },
  {
    id: "elite",
    name: "Elite EA",
    tagline: "A lifetime licence with hosting, multi-account use and the EA files.",
    priceCents: 49900,
    currency: "usd",
    billingLabel: "lifetime",
    durationDays: null,
    maxAccounts: 3,
    vpsMonths: 6,
    includesEaFiles: true,
    prioritySupport: true,
    features: [
      "Lifetime licence",
      "Six months of VPS hosting",
      "Connect up to three accounts",
      "Priority support",
      "Installation and optimisation",
      "EA files included",
    ],
    highlighted: true,
    badge: "Best value",
    sortOrder: 3,
    active: true,
  },
];

const planRow = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string().nullable().default(""),
  price_cents: z.coerce.number().int().nonnegative(),
  currency: z.string().default("usd"),
  billing_label: z.string(),
  duration_days: z.coerce.number().int().positive().nullable(),
  max_accounts: z.coerce.number().int().positive(),
  vps_months: z.coerce.number().int().nonnegative(),
  includes_ea_files: z.boolean(),
  priority_support: z.boolean(),
  features: z.array(z.string()).default([]),
  highlighted: z.boolean(),
  badge: z.string().nullable(),
  sort_order: z.coerce.number().int(),
  active: z.boolean(),
});

export function mapPlanRow(row: unknown): Plan | null {
  const parsed = planRow.safeParse(row);
  if (!parsed.success) return null;
  const r = parsed.data;
  return {
    id: r.id,
    name: r.name,
    tagline: r.tagline ?? "",
    priceCents: r.price_cents,
    currency: r.currency,
    billingLabel: r.billing_label,
    durationDays: r.duration_days,
    maxAccounts: r.max_accounts,
    vpsMonths: r.vps_months,
    includesEaFiles: r.includes_ea_files,
    prioritySupport: r.priority_support,
    features: r.features,
    highlighted: r.highlighted,
    badge: r.badge,
    sortOrder: r.sort_order,
    active: r.active,
  };
}

/** Active plans for public pages. Cached; admin edits call updateTag("plans"). */
export async function getPlans(): Promise<Plan[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("plans");

  const supabase = createSupabasePublicClient();
  if (!supabase) return DEFAULT_PLANS;
  const { data, error } = await supabase.from("plans").select("*").eq("active", true).order("sort_order");
  if (error || !data?.length) return DEFAULT_PLANS;
  const plans = data.map(mapPlanRow).filter((p): p is Plan => p !== null);
  return plans.length ? plans : DEFAULT_PLANS;
}

export async function getPlan(id: string) {
  const plans = await getPlans();
  return plans.find((p) => p.id === id) ?? null;
}

export function describeDuration(plan: Pick<Plan, "durationDays">) {
  if (plan.durationDays === null) return "Lifetime";
  if (plan.durationDays % 30 === 0) {
    const months = plan.durationDays / 30;
    return `${months} month${months === 1 ? "" : "s"}`;
  }
  return `${plan.durationDays} days`;
}

/** Plain arithmetic for comparison tables (price ÷ months). */
export function equivalentMonthlyCents(plan: Pick<Plan, "durationDays" | "priceCents">) {
  if (plan.durationDays === null) return null;
  const months = Math.max(1, Math.round(plan.durationDays / 30));
  return Math.round(plan.priceCents / months);
}
