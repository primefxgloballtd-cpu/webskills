import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

// Read once at module scope (predictable, request-independent values).
const fontsPromise = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/Geist-SemiBold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/GeistMono-Medium.ttf")),
]);

const candles = [
  [40, 70, 52, 64], [64, 84, 58, 80], [80, 92, 74, 76], [76, 82, 62, 66], [66, 74, 54, 70], [70, 96, 68, 92],
  [92, 108, 88, 104], [104, 110, 92, 96], [96, 100, 84, 88], [88, 104, 86, 102], [102, 124, 100, 120],
  [120, 130, 110, 114], [114, 118, 102, 108], [108, 132, 106, 128], [128, 146, 124, 142], [142, 150, 132, 136],
  [136, 158, 134, 154], [154, 166, 148, 162],
];

/** Shared branded Open Graph card (1200×630). */
export async function renderOg({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const [geist, mono] = await fontsPromise;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#060409",
          backgroundImage:
            "radial-gradient(ellipse 70% 80% at 85% 10%, rgba(125,38,182,0.55), rgba(6,4,9,0) 70%), radial-gradient(ellipse 50% 60% at 0% 100%, rgba(75,22,110,0.45), rgba(6,4,9,0) 70%)",
          color: "#f5f3f8",
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="52" height="52" viewBox="0 0 28.05 28.18">
              <defs>
                <linearGradient id="g" x1="1.67" y1="1.68" x2="21.59" y2="21.51" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#C879FD" />
                  <stop offset="1" stopColor="#7C1DBC" />
                </linearGradient>
              </defs>
              <rect x="0" y="0" width="28.05" height="28.18" rx="7" fill="url(#g)" />
              <rect x="9.3" y="8.3" width="5.4" height="13" rx="1.1" fill="#C879FD" transform="rotate(6.5 12 14.8)" />
              <rect x="13" y="6.1" width="5.4" height="9.9" rx="1.1" fill="#ffffff" transform="rotate(6.5 15.7 11)" />
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 34, letterSpacing: -1 }}>PrimeFX</span>
              <span
                style={{
                  fontFamily: "Geist Mono",
                  fontSize: 15,
                  letterSpacing: 4,
                  color: "#dbb6ff",
                  border: "1px solid rgba(200,121,253,0.45)",
                  borderRadius: 6,
                  padding: "4px 10px",
                }}
              >
                ROBOT
              </span>
            </div>
          </div>
          <span style={{ fontFamily: "Geist Mono", fontSize: 18, letterSpacing: 3, color: "#a39dad" }}>MT5 · XAUUSD</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <span style={{ fontFamily: "Geist Mono", fontSize: 20, letterSpacing: 5, color: "#dbb6ff", textTransform: "uppercase" }}>
            {eyebrow}
          </span>
          <span style={{ marginTop: 22, fontSize: title.length > 48 ? 60 : 76, lineHeight: 1.02, letterSpacing: -3 }}>{title}</span>
          {subtitle && <span style={{ marginTop: 24, fontSize: 28, color: "#a39dad", lineHeight: 1.35 }}>{subtitle}</span>}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 10 }}>
            {["1 SL · 1 TP", "1:2 target R:R", "No martingale", "No grid"].map((t) => (
              <span
                key={t}
                style={{
                  fontFamily: "Geist Mono",
                  fontSize: 17,
                  color: "#d2d0d9",
                  border: "1px solid rgba(210,208,217,0.18)",
                  borderRadius: 8,
                  padding: "8px 14px",
                }}
              >
                {t}
              </span>
            ))}
          </div>
          <svg width="250" height="130" viewBox="0 0 250 170">
            {candles.map(([o, h, l, c], i) => {
              const y = (v: number) => 170 - v;
              const x = 6 + i * 13.5;
              const up = c >= o;
              return (
                <g key={i}>
                  <rect x={x + 3.5} y={y(h)} width={1.4} height={h - l} fill={up ? "#ECE3FA" : "#8E3FD1"} />
                  <rect x={x} y={y(Math.max(o, c))} width={8.4} height={Math.max(2, Math.abs(c - o))} rx={1} fill={up ? "#ECE3FA" : "#8E3FD1"} />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: geist, style: "normal", weight: 600 },
        { name: "Geist Mono", data: mono, style: "normal", weight: 500 },
      ],
    },
  );
}
