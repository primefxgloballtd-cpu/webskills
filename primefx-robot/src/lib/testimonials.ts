import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { createSupabasePublicClient } from "@/lib/supabase/public";

export type Testimonial = {
  id: string;
  authorName: string;
  authorLocation: string | null;
  body: string;
  rating: number | null;
  source: "direct" | "trustpilot" | "google" | "myfxbook" | "other";
  sourceUrl: string | null;
  screenshotUrl: string | null;
  verifiedCustomer: boolean;
  publishedAt: string;
};

const row = z.object({
  id: z.string(),
  author_name: z.string(),
  author_location: z.string().nullable(),
  body: z.string(),
  rating: z.coerce.number().int().min(1).max(5).nullable(),
  source: z.enum(["direct", "trustpilot", "google", "myfxbook", "other"]),
  source_url: z.string().url().nullable(),
  screenshot_url: z.string().url().nullable(),
  verified_customer: z.boolean(),
  published_at: z.string().nullable(),
  created_at: z.string(),
});

/**
 * Only reviews that an administrator has approved AND for which the customer's
 * consent to publish is recorded are ever returned. Nothing is generated.
 */
export async function getPublishedTestimonials(limit = 24): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");

  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("approved", true)
    .eq("consent_obtained", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.flatMap((r) => {
    const p = row.safeParse(r);
    if (!p.success) return [];
    const t = p.data;
    return [
      {
        id: t.id,
        authorName: t.author_name,
        authorLocation: t.author_location,
        body: t.body,
        rating: t.rating,
        source: t.source,
        sourceUrl: t.source_url,
        screenshotUrl: t.screenshot_url,
        verifiedCustomer: t.verified_customer,
        publishedAt: t.published_at ?? t.created_at,
      },
    ];
  });
}

export type ReviewLink = { label: string; url: string };

/** Third-party review profiles, managed in admin settings. Empty until configured. */
export async function getReviewLinks(): Promise<ReviewLink[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");

  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  const { data } = await supabase.from("site_settings").select("value").eq("key", "review_links").maybeSingle();
  const parsed = z.array(z.object({ label: z.string().min(1), url: z.string().url() })).safeParse(data?.value);
  return parsed.success ? parsed.data : [];
}
