"use client";

import { useEffect, useRef, useState } from "react";
import type { EquityPoint, GainPoint } from "@/lib/performance/types";

type Mode = "growth" | "balance";

/**
 * TradingView Lightweight Charts, loaded lazily the first time the chart
 * scrolls into view so it never weighs on initial page load.
 */
export function EquityChart({ mode, gain, equity }: { mode: Mode; gain: GainPoint[]; equity: EquityPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !visible) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    import("lightweight-charts")
      .then(({ createChart, AreaSeries, LineSeries, ColorType, CrosshairMode, LineStyle }) => {
        if (disposed) return;
        const chart = createChart(el, {
          autoSize: true,
          layout: {
            background: { type: ColorType.Solid, color: "transparent" },
            textColor: "#8c8597",
            fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
            fontSize: 11,
          },
          grid: {
            vertLines: { color: "rgba(210,208,217,0.04)" },
            horzLines: { color: "rgba(210,208,217,0.06)" },
          },
          rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.08 } },
          timeScale: { borderVisible: false, fixLeftEdge: true, fixRightEdge: true },
          crosshair: {
            mode: CrosshairMode.Magnet,
            vertLine: { color: "rgba(200,121,253,0.5)", style: LineStyle.Dashed, labelBackgroundColor: "#4b166e" },
            horzLine: { color: "rgba(200,121,253,0.35)", style: LineStyle.Dashed, labelBackgroundColor: "#4b166e" },
          },
          handleScroll: false,
          handleScale: false,
        });

        if (mode === "growth") {
          const s = chart.addSeries(AreaSeries, {
            lineColor: "#c879fd",
            lineWidth: 2,
            topColor: "rgba(162,75,220,0.35)",
            bottomColor: "rgba(162,75,220,0.0)",
            priceFormat: { type: "custom", formatter: (v: number) => `${v.toFixed(1)}%` },
            priceLineVisible: false,
          });
          s.setData(gain.map((p) => ({ time: p.time, value: p.gainPct })));
        } else {
          const bal = chart.addSeries(LineSeries, {
            color: "#ece3fa",
            lineWidth: 2,
            priceLineVisible: false,
            title: "Balance",
          });
          const eq = chart.addSeries(LineSeries, {
            color: "#a24bdc",
            lineWidth: 1,
            lineStyle: LineStyle.Solid,
            priceLineVisible: false,
            title: "Equity",
          });
          bal.setData(equity.map((p) => ({ time: p.time, value: p.balance })));
          eq.setData(equity.map((p) => ({ time: p.time, value: p.equity })));
        }
        chart.timeScale().fitContent();
        cleanup = () => chart.remove();
      })
      .catch(() => setFailed(true));

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [visible, mode, gain, equity]);

  return (
    <div className="relative h-72 w-full sm:h-80">
      <div ref={ref} className="absolute inset-0" />
      {(!visible || failed) && (
        <div className="absolute inset-0 grid place-items-center text-[12px] text-fg-faint">
          {failed ? "Chart could not be loaded." : "Loading chart…"}
        </div>
      )}
    </div>
  );
}
