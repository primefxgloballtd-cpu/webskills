import { ogSize, renderOg } from "@/lib/og";

export const alt = "PrimeFX Robot — Trading. Reengineered. Automated XAUUSD trading for MetaTrader 5.";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return renderOg({
    eyebrow: "Next-generation algorithmic trading",
    title: "Trading. Reengineered.",
    subtitle: "Automated gold trading with one stop-loss, one take-profit and configurable risk.",
  });
}
