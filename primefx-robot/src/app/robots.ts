import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site";

const privatePaths = ["/api/", "/admin", "/dashboard", "/checkout", "/login", "/auth/"];

/**
 * Search engines and AI answer engines are explicitly allowed on public
 * content (GEO/AEO visibility); private and transactional paths are excluded.
 */
export default function robots(): MetadataRoute.Robots {
  const aiCrawlers = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "Applebot-Extended",
  ];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      ...aiCrawlers.map((ua) => ({ userAgent: ua, allow: "/", disallow: privatePaths })),
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}
