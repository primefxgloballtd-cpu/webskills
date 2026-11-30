import type { MetadataRoute } from "next";
import { posts } from "@/content/blog/posts";
import { absoluteUrl } from "@/lib/site";

/** Bump when page content changes materially (kept static so the sitemap prerenders). */
const CONTENT_UPDATED = "2026-11-29";

const pages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "weekly" },
  { path: "/performance", priority: 0.9, changeFrequency: "daily" },
  { path: "/technology", priority: 0.8, changeFrequency: "monthly" },
  { path: "/strategy", priority: 0.8, changeFrequency: "monthly" },
  { path: "/risk-management", priority: 0.8, changeFrequency: "monthly" },
  { path: "/prop-firms", priority: 0.7, changeFrequency: "monthly" },
  { path: "/how-it-works", priority: 0.7, changeFrequency: "monthly" },
  { path: "/reviews", priority: 0.6, changeFrequency: "weekly" },
  { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/risk-disclosure", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/refund-policy", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((p) => ({
      url: absoluteUrl(p.path),
      lastModified: CONTENT_UPDATED,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updated,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
