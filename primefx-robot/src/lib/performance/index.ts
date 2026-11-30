import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { site } from "@/lib/site";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { fetchMyfxbookReport, getMyfxbookConfig } from "./myfxbook";
import { snapshotToReport } from "./snapshot";
import type { PerformanceReport } from "./types";

/**
 * Resolves the performance record shown on the website, in priority order:
 *   1. Live data from the Myfxbook API (when owner credentials are configured)
 *   2. The latest verified snapshot published by an administrator
 *   3. Nothing — pages then show verification links only. Figures are never invented.
 * In local development only, PERFORMANCE_DEMO=1 renders clearly-labelled demo data
 * so the dashboard layout can be reviewed; production builds never do this.
 */
export async function getPerformanceReport(): Promise<PerformanceReport | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("performance");

  if (getMyfxbookConfig()) {
    try {
      const live = await fetchMyfxbookReport(site.verification.account.url, site.verification.account.label);
      if (live) return live;
    } catch (err) {
      console.error("[performance] Myfxbook fetch failed, falling back to snapshot:", err);
    }
  }

  const supabase = createSupabasePublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("performance_snapshots")
      .select("*")
      .eq("published", true)
      .order("as_of", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!error && data) {
      const report = snapshotToReport(data);
      if (report) return report;
    }
  }

  if (process.env.NODE_ENV === "development" && process.env.PERFORMANCE_DEMO === "1") {
    const { buildDemoReport } = await import("./demo");
    return buildDemoReport();
  }

  return null;
}
