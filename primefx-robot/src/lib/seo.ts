import type { Metadata } from "next";
import { absoluteUrl, site } from "@/lib/site";

type BuildMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  /** Use the title exactly as given (skip the "· PrimeFX Robot" template). */
  absoluteTitle?: boolean;
};

export const coreKeywords = [
  "PrimeFX Robot",
  "automated gold trading robot",
  "XAUUSD trading robot",
  "gold trading EA",
  "MT5 automated trading robot",
  "algorithmic gold trading",
  "forex Expert Advisor",
  "prop firm trading EA",
];

/** Consistent per-page metadata: unique title/description, canonical URL, Open Graph and Twitter cards. */
export function buildMetadata({
  title,
  description,
  path,
  keywords = [],
  type = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
  absoluteTitle = false,
}: BuildMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = absoluteTitle ? title : `${title} · ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: [...new Set([...keywords, ...coreKeywords])],
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description,
      siteName: site.name,
      locale: site.locale,
      // Page-level openGraph replaces the parent's, so reference the generated card explicitly.
      // Routes with their own opengraph-image file (blog posts) override this automatically.
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name} — ${title}` }],
      ...(type === "article" ? { publishedTime, modifiedTime, authors: [site.editorial.author] } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/twitter-image"] },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}
