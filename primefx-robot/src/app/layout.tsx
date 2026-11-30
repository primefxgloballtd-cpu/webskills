import type { Metadata, Viewport } from "next";
import "./globals.css";
import { geistMono, inter, interTight } from "./fonts";
import { MotionProvider } from "@/components/motion/motion-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { coreKeywords } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "PrimeFX Robot — Automated XAUUSD Trading EA for MetaTrader 5",
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: coreKeywords,
  authors: [{ name: site.company.legalName, url: site.url }],
  creator: site.company.legalName,
  publisher: site.company.legalName,
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: absoluteUrl("/"),
    title: "PrimeFX Robot — Trading. Reengineered.",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "PrimeFX Robot — Trading. Reengineered.",
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  category: "finance",
};

export const viewport: Viewport = {
  themeColor: "#060409",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: site.company.legalName,
      alternateName: ["PrimeFX", "PrimeFX Robot"],
      url: site.url,
      logo: absoluteUrl("/brand/primefx-mark.svg"),
      email: site.contact.email,
      sameAs: [site.company.parentSite, site.contact.telegramCommunity],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: site.contact.email,
          availableLanguage: ["English"],
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: site.url,
      name: site.name,
      description: site.description,
      publisher: { "@id": absoluteUrl("/#organization") },
      inLanguage: "en-GB",
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={cn(inter.variable, interTight.variable, geistMono.variable)}>
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>{children}</MotionProvider>
        <JsonLd data={organizationLd} />
      </body>
    </html>
  );
}
