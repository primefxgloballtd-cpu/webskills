import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PrimeFX Robot",
    short_name: "PrimeFX",
    description: "Automated XAUUSD trading software for MetaTrader 5.",
    start_url: "/",
    display: "standalone",
    background_color: "#060409",
    theme_color: "#060409",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
