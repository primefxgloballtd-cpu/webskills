/**
 * Lightweight, CSS-animated feature illustrations (server components, zero JS).
 * All values shown are illustrative examples, not live data.
 */
import { cn } from "@/lib/utils";

function Frame({ children, className, label }: { children: React.ReactNode; className?: string; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative overflow-hidden rounded-[8px] border border-line bg-bg/70", className)}
    >
      <div aria-hidden className="absolute inset-0 bg-grid-fine opacity-60" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

export function AnalysisViz() {
  const rows = [
    { k: "Structure", v: "Higher lows", w: [38, 62, 55, 71, 66, 78], tone: "text-brand-200" },
    { k: "Momentum", v: "Building", w: [22, 30, 41, 47, 58, 64], tone: "text-brand-200" },
    { k: "Volatility", v: "Normal", w: [52, 48, 57, 50, 54, 49], tone: "text-fg-subtle" },
    { k: "Session", v: "London", w: [12, 26, 48, 72, 81, 76], tone: "text-fg-subtle" },
  ];
  return (
    <Frame className="h-48" label="Illustration of market conditions being evaluated: structure, momentum, volatility and session">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Condition monitor · XAUUSD</span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-brand-200">
          <span className="size-1.5 animate-pulse-dot rounded-full bg-brand-300" /> Evaluating
        </span>
      </div>
      <ul className="space-y-2.5 px-4 py-3.5">
        {rows.map((r, i) => (
          <li key={r.k} className="grid grid-cols-[5.5rem_1fr_5.5rem] items-center gap-3">
            <span className="text-[11.5px] text-fg-subtle">{r.k}</span>
            <span className="flex h-3 items-end gap-[3px]">
              {r.w.map((h, j) => (
                <span
                  key={j}
                  className="w-full origin-bottom rounded-[1px] bg-gradient-to-t from-brand-700 to-brand-300 [animation:bar-breathe_3.2s_ease-in-out_infinite]"
                  style={{ height: `${Math.max(18, h)}%`, animationDelay: `${(i * 6 + j) * 90}ms`, opacity: 0.35 + j * 0.11 }}
                />
              ))}
            </span>
            <span className={cn("text-right font-mono text-[10.5px]", r.tone)}>{r.v}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden className="pointer-events-none absolute inset-y-10 left-[6.5rem] right-[7rem] overflow-hidden">
        <div className="animate-sweep absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-brand-300/15 to-transparent" />
      </div>
    </Frame>
  );
}

export function ExecutionViz() {
  return (
    <Frame className="h-48" label="Illustration of an example order ticket sent with stop-loss and take-profit attached">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Order ticket · example</span>
        <span className="rounded-[4px] bg-up/10 px-1.5 py-px font-mono text-[9.5px] uppercase tracking-[0.14em] text-up">
          Filled
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 pt-3 text-[11.5px]">
        {[
          ["Side", "BUY"],
          ["Volume", "0.20"],
          ["Stop-loss", "Attached"],
          ["Take-profit", "Attached"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2">
            <dt className="text-fg-faint">{k}</dt>
            <dd className={cn("font-mono text-[10.5px]", v === "BUY" ? "text-up" : "text-fg")}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="px-4 pt-4">
        <div className="relative flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-fg-faint">
          {["Signal", "Validate", "Send", "Filled"].map((s) => (
            <span key={s} className="relative z-10 flex flex-col items-center gap-1.5">
              <span className="size-2 rounded-full border border-brand-300 bg-bg" />
              {s}
            </span>
          ))}
          <span aria-hidden className="absolute left-1 right-1 top-[3px] h-px bg-line-strong" />
          <span
            aria-hidden
            className="absolute left-1 top-[3px] h-px w-[calc(100%-0.5rem)] origin-left bg-brand-300 [animation:progress-fill_3.6s_cubic-bezier(0.76,0,0.24,1)_infinite]"
          />
        </div>
      </div>
    </Frame>
  );
}

export function RiskViz() {
  return (
    <Frame className="h-44" label="Illustration of a one-to-two risk-to-reward bracket and the position sizing formula">
      <div className="px-4 pt-4">
        <div className="flex h-9 overflow-hidden rounded-[5px] border border-line">
          <div className="flex w-1/3 items-center justify-center bg-down/15 font-mono text-[10px] uppercase tracking-[0.12em] text-down">
            Risk 1R
          </div>
          <div className="flex w-2/3 items-center justify-center bg-up/12 font-mono text-[10px] uppercase tracking-[0.12em] text-up">
            Target 2R
          </div>
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[9px] text-fg-faint">
          <span>SL</span>
          <span className="-translate-x-[3.5rem]">Entry</span>
          <span>TP</span>
        </div>
      </div>
      <div className="mx-4 mt-3 rounded-[6px] border border-line bg-surface-2 px-3 py-2.5 font-mono text-[10.5px] leading-relaxed">
        <span className="text-fg-faint">lots</span> <span className="text-brand-300">=</span>{" "}
        <span className="text-fg">balance × risk%</span> <span className="text-brand-300">÷</span>{" "}
        <span className="text-fg">(SL distance × value/lot)</span>
      </div>
    </Frame>
  );
}

export function GoldSessionViz() {
  // Arcs on a 24h dial (0h at top, clockwise). Times in UTC, approximate.
  const arc = (start: number, end: number, r: number) => {
    const a0 = (start / 24) * 2 * Math.PI - Math.PI / 2;
    const a1 = (end / 24) * 2 * Math.PI - Math.PI / 2;
    const large = end - start > 12 ? 1 : 0;
    return `M ${60 + r * Math.cos(a0)} ${60 + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${60 + r * Math.cos(a1)} ${60 + r * Math.sin(a1)}`;
  };
  return (
    <Frame className="h-44" label="Illustration of the Asian, London and New York trading sessions on a 24-hour dial">
      <div className="flex h-full items-center gap-5 px-5">
        <svg viewBox="0 0 120 120" className="size-32 shrink-0" aria-hidden>
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(210,208,217,0.08)" />
          <path d={arc(0, 9, 52)} fill="none" stroke="#4b166e" strokeWidth="6" strokeLinecap="round" />
          <path d={arc(7, 16, 44)} fill="none" stroke="#a24bdc" strokeWidth="6" strokeLinecap="round" />
          <path d={arc(12, 21, 36)} fill="none" stroke="#c879fd" strokeWidth="6" strokeLinecap="round" />
          <g className="origin-center [animation:dial_24s_linear_infinite] [transform-box:view-box]">
            <line x1="60" y1="60" x2="60" y2="14" stroke="#f5f3f8" strokeWidth="1.2" />
            <circle cx="60" cy="14" r="2.2" fill="#f5f3f8" />
          </g>
          <circle cx="60" cy="60" r="16" fill="#060409" stroke="rgba(210,208,217,0.15)" />
          <text x="60" y="63.5" textAnchor="middle" fontSize="9" fontFamily="var(--font-geist-mono), monospace" fill="#dbb6ff">
            XAU
          </text>
        </svg>
        <ul className="space-y-2.5 text-[11.5px]">
          {[
            ["bg-brand-800", "Asia", "Lower liquidity"],
            ["bg-brand-500", "London", "Volume builds"],
            ["bg-brand-300", "New York", "Peak activity"],
          ].map(([c, k, v]) => (
            <li key={k} className="flex items-start gap-2.5">
              <span className={cn("mt-1 size-2 rounded-[2px]", c)} />
              <span>
                <span className="block text-fg-muted">{k}</span>
                <span className="block font-mono text-[10px] text-fg-faint">{v}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

export function DisciplineViz() {
  const lines: [string, string][] = [
    ["entry", "all(conditions) == true"],
    ["exit", "stop_loss | take_profit"],
    ["after_loss", "size unchanged"],
    ["after_win", "size unchanged"],
    ["emotion", "not_applicable"],
  ];
  return (
    <Frame className="h-44" label="Illustration of fixed, rule-based behaviour that does not change after wins or losses">
      <div className="px-4 py-3.5 font-mono text-[11px] leading-[1.75]">
        {lines.map(([k, v], i) => (
          <p key={k} className="flex gap-2">
            <span className="w-4 text-right text-fg-faint/60">{i + 1}</span>
            <span className="text-brand-300">rule</span>
            <span className="text-fg-muted">{k}</span>
            <span className="text-fg-faint">→</span>
            <span className="text-fg">{v}</span>
            {i === lines.length - 1 && <span aria-hidden className="ml-0.5 inline-block w-[7px] animate-caret bg-brand-300" />}
          </p>
        ))}
      </div>
    </Frame>
  );
}

export function UptimeViz() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <Frame className="h-full min-h-44" label="Illustration of a trading week: active Monday to Friday, closed at the weekend">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">Trading week · example schedule</span>
        <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-up">
          <span className="size-1.5 animate-pulse-dot rounded-full bg-up" /> Terminal online
        </span>
      </div>
      <div className="grid grid-cols-7 gap-2 px-4 py-4">
        {days.map((d, i) => {
          const open = i < 5;
          return (
            <div key={d} className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "relative h-20 w-full overflow-hidden rounded-[4px] border",
                  open ? "border-brand-300/30 bg-brand-600/15" : "border-line bg-[repeating-linear-gradient(135deg,transparent_0_5px,rgb(210_208_217/0.05)_5px_6px)]",
                )}
              >
                {open && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-500/60 to-brand-300/20 [animation:bar-breathe_4s_ease-in-out_infinite]"
                    style={{ height: `${68 + ((i * 7) % 22)}%`, animationDelay: `${i * 220}ms` }}
                  />
                )}
              </div>
              <span className={cn("font-mono text-[10px] uppercase tracking-[0.1em]", open ? "text-fg-muted" : "text-fg-faint")}>
                {d}
              </span>
            </div>
          );
        })}
      </div>
    </Frame>
  );
}
