import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

function Node({ title, sub, className, children }: { title: string; sub: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("rounded-[10px] border border-line-strong bg-surface-2 p-4", className)}>
      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-fg-faint">{sub}</p>
      <p className="mt-1.5 text-[14px] font-medium text-fg">{title}</p>
      {children}
    </div>
  );
}

function Connector({ label, vertical = false }: { label: string; vertical?: boolean }) {
  return (
    <div className={cn("relative flex items-center justify-center", vertical ? "h-14" : "h-14 lg:h-auto lg:w-full")}>
      <svg aria-hidden className={cn("absolute", vertical ? "h-full w-4" : "h-full w-4 lg:h-4 lg:w-full")} preserveAspectRatio="none">
        <line
          x1="50%"
          y1="0"
          x2="50%"
          y2="100%"
          stroke="#c879fd"
          strokeOpacity="0.6"
          strokeDasharray="4 4"
          className={cn("[animation:dash_1.2s_linear_infinite]", !vertical && "lg:hidden")}
        />
        {!vertical && (
          <line
            x1="0"
            y1="50%"
            x2="100%"
            y2="50%"
            stroke="#c879fd"
            strokeOpacity="0.6"
            strokeDasharray="4 4"
            className="hidden [animation:dash_1.2s_linear_infinite] lg:block"
          />
        )}
      </svg>
      <span className="relative rounded-full border border-line bg-bg px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-fg-subtle">
        {label}
      </span>
    </div>
  );
}

/** How PrimeFX Robot sits between your broker and your terminal. Conceptual, not a code map. */
export function ArchitectureDiagram() {
  const modules = [
    ["01", "Market analysis", "Evaluates XAUUSD conditions"],
    ["02", "Rule validation", "Every condition must pass"],
    ["03", "Execution engine", "Order with SL & TP attached"],
    ["04", "Trade & risk management", "Single position to its exit"],
  ];
  return (
    <figure aria-label="System overview: your broker's trade server, the MetaTrader 5 terminal running PrimeFX Robot on a VPS, and read-only reporting" className="rounded-[14px] border border-line bg-surface-1 p-5 sm:p-8">
      <div className="grid items-center gap-0 lg:grid-cols-[1fr_7rem_1.6fr_7rem_1fr]">
        <Node sub="Your broker" title="Trade server">
          <p className="mt-2 text-[12.5px] leading-relaxed text-fg-subtle">Holds your funds and fills orders. PrimeFX never holds client money.</p>
        </Node>
        <Connector label="Prices ⇄ orders" />
        <div className="relative rounded-[12px] border border-brand-300/35 bg-brand-950/50 p-4 shadow-[0_30px_80px_-40px_rgb(125_38_182/0.9)]">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-brand-200">MetaTrader 5 · VPS</p>
            <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-up">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-up" /> Online
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <LogoMark className="size-6" />
            <p className="text-[15px] font-semibold text-fg">PrimeFX Robot EA</p>
          </div>
          <ol className="mt-4 space-y-2">
            {modules.map(([n, t, d]) => (
              <li key={n} className="flex items-center gap-3 rounded-[8px] border border-line bg-bg/60 px-3 py-2.5">
                <span className="font-mono text-[10px] text-brand-300">{n}</span>
                <span className="flex-1">
                  <span className="block text-[13px] font-medium text-fg">{t}</span>
                  <span className="block text-[11.5px] text-fg-faint">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <Connector label="Read-only" />
        <div className="grid gap-3">
          <Node sub="Verification" title="Myfxbook record">
            <p className="mt-2 text-[12.5px] leading-relaxed text-fg-subtle">Independent analytics read from the account.</p>
          </Node>
          <Node sub="Clients" title="Client dashboard">
            <p className="mt-2 text-[12.5px] leading-relaxed text-fg-subtle">Licences, accounts, VPS and support in one place.</p>
          </Node>
        </div>
      </div>
      <figcaption className="mt-6 border-t border-line pt-4 text-[12px] text-fg-faint">
        Conceptual overview. The EA runs inside your own MetaTrader 5 terminal and trades only the account it is attached to.
      </figcaption>
    </figure>
  );
}
