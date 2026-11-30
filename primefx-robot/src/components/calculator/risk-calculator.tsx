"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, RotateCcw, TriangleAlert } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Segmented } from "@/components/ui/segmented";
import { FieldHint, Input, Label, NativeSelect } from "@/components/ui/form-controls";
import { BROKER_PRESETS, type BrokerPresetKey, type BrokerSpec, calculateRisk } from "@/lib/risk";
import { cn, formatMoney, formatNumber } from "@/lib/utils";

const DEFAULTS = { balance: "10000", riskPct: "1", sl: "5", tp: "10", lots: "0.10" };

function toNum(v: string) {
  const n = Number.parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(n) ? n : Number.NaN;
}

function NumberField({
  label,
  value,
  onChange,
  suffix,
  prefix,
  hint,
  step = "any",
  min = "0",
  invalid,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  prefix?: string;
  hint?: string;
  step?: string;
  min?: string;
  invalid?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative mt-2">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[13px] text-fg-faint">
            {prefix}
          </span>
        )}
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          value={value}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn("tabular font-mono", prefix && "pl-8", suffix && "pr-14")}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-faint">
            {suffix}
          </span>
        )}
      </div>
      {hint && <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

export function RiskCalculator() {
  const [balance, setBalance] = useState(DEFAULTS.balance);
  const [riskPct, setRiskPct] = useState(DEFAULTS.riskPct);
  const [sl, setSl] = useState(DEFAULTS.sl);
  const [tp, setTp] = useState(DEFAULTS.tp);
  const [rr, setRr] = useState("2");
  const [sizing, setSizing] = useState<"risk" | "fixed">("risk");
  const [lots, setLots] = useState(DEFAULTS.lots);
  const [preset, setPreset] = useState<BrokerPresetKey>("standard2");
  const [spec, setSpec] = useState<BrokerSpec>(BROKER_PRESETS.standard2.spec);
  const [showBroker, setShowBroker] = useState(false);

  const result = useMemo(
    () =>
      calculateRisk({
        balance: toNum(balance),
        riskPct: toNum(riskPct),
        slDistance: toNum(sl),
        tpDistance: toNum(tp),
        sizing,
        fixedLots: toNum(lots),
        spec,
      }),
    [balance, riskPct, sl, tp, sizing, lots, spec],
  );

  // Keep take-profit and R:R linked in both directions.
  const updateSl = (v: string) => {
    setSl(v);
    const s = toNum(v);
    const r = toNum(rr);
    if (s > 0 && r > 0) setTp(String(Number((s * r).toFixed(2))));
  };
  const updateTp = (v: string) => {
    setTp(v);
    const s = toNum(sl);
    const t = toNum(v);
    if (s > 0 && t > 0) setRr(String(Number((t / s).toFixed(2))));
  };
  const updateRr = (v: string) => {
    setRr(v);
    const s = toNum(sl);
    const r = toNum(v);
    if (s > 0 && r > 0) setTp(String(Number((s * r).toFixed(2))));
  };
  const choosePreset = (key: BrokerPresetKey) => {
    setPreset(key);
    if (key !== "custom") setSpec({ ...BROKER_PRESETS[key].spec, spread: spec.spread, commissionPerLot: spec.commissionPerLot });
  };
  const updateSpec = (field: keyof BrokerSpec, v: string) => {
    setPreset("custom");
    setSpec((s) => ({ ...s, [field]: toNum(v) }));
  };
  const reset = () => {
    setBalance(DEFAULTS.balance);
    setRiskPct(DEFAULTS.riskPct);
    setSl(DEFAULTS.sl);
    setTp(DEFAULTS.tp);
    setRr("2");
    setSizing("risk");
    setLots(DEFAULTS.lots);
    setPreset("standard2");
    setSpec(BROKER_PRESETS.standard2.spec);
  };

  const r = result;
  const riskShare = r.lossAtStop + Math.max(0, r.profitAtTarget);
  const slWidth = riskShare > 0 ? Math.max(12, (r.lossAtStop / riskShare) * 100) : 33;
  const highRisk = r.valid && r.effectiveRiskPct > 3;

  return (
    <div className="grid overflow-hidden rounded-[12px] border border-line-strong bg-surface-1 lg:grid-cols-12">
      {/* Inputs */}
      <form className="space-y-6 p-5 sm:p-7 lg:col-span-7" onSubmit={(e) => e.preventDefault()} aria-label="Risk calculator inputs">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-fg-faint">Inputs · XAUUSD</p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-[12px] text-fg-subtle transition-colors hover:text-fg"
          >
            <RotateCcw className="size-3.5" /> Reset
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField label="Account balance" prefix="$" value={balance} onChange={setBalance} step="100" invalid={!(toNum(balance) > 0)} />
          <div>
            <NumberField label="Risk per trade" suffix="%" value={riskPct} onChange={setRiskPct} step="0.1" invalid={!(toNum(riskPct) > 0)} />
            <Slider
              className="mt-3"
              aria-label="Risk per trade slider"
              min={0.1}
              max={5}
              step={0.1}
              value={[Math.min(5, Math.max(0.1, toNum(riskPct) || 0.1))]}
              onValueChange={([v]) => setRiskPct(String(Number(v.toFixed(1))))}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <NumberField
            label="Stop-loss distance"
            prefix="$"
            value={sl}
            onChange={updateSl}
            step="0.5"
            hint={`${formatNumber(r.slPips, 0)} pips · ${formatNumber(toNum(sl) / spec.tickSize || 0, 0)} points`}
            invalid={!(toNum(sl) > 0)}
          />
          <NumberField
            label="Take-profit distance"
            prefix="$"
            value={tp}
            onChange={updateTp}
            step="0.5"
            hint={`${formatNumber(r.tpPips, 0)} pips`}
            invalid={!(toNum(tp) > 0)}
          />
          <NumberField label="Risk-to-reward" prefix="1:" value={rr} onChange={updateRr} step="0.1" hint="Linked to TP distance" />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Label>Position sizing</Label>
            <Segmented
              size="sm"
              label="Position sizing mode"
              value={sizing}
              onValueChange={setSizing}
              options={[
                { value: "risk", label: "From risk %" },
                { value: "fixed", label: "Fixed lot" },
              ]}
            />
          </div>
          {sizing === "fixed" ? (
            <div className="mt-3 max-w-xs">
              <NumberField label="Lot size" suffix="lots" value={lots} onChange={setLots} step={String(spec.lotStep)} />
            </div>
          ) : (
            <p className="mt-2 text-[12.5px] text-fg-faint">Lot size is calculated from your balance and risk per trade.</p>
          )}
        </div>

        {/* Broker contract settings */}
        <div className="rounded-[10px] border border-line">
          <button
            type="button"
            onClick={() => setShowBroker((s) => !s)}
            aria-expanded={showBroker}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <span>
              <span className="block text-[13.5px] font-medium text-fg">Broker contract settings</span>
              <span className="block text-[12px] text-fg-faint">
                {preset === "custom" ? "Custom" : BROKER_PRESETS[preset].label} · ${formatNumber(r.valuePerPoint, 2)} per $1 move per lot
              </span>
            </span>
            <ChevronDown className={cn("size-4 text-fg-subtle transition-transform", showBroker && "rotate-180")} />
          </button>
          {showBroker && (
            <div className="space-y-4 border-t border-line px-4 py-4">
              <div>
                <Label htmlFor="broker-preset">Contract preset</Label>
                <div className="mt-2">
                  <NativeSelect id="broker-preset" value={preset} onChange={(e) => choosePreset(e.target.value as BrokerPresetKey)}>
                    {Object.entries(BROKER_PRESETS).map(([k, p]) => (
                      <option key={k} value={k}>
                        {p.label}
                      </option>
                    ))}
                    <option value="custom">Custom (from my broker&apos;s specification)</option>
                  </NativeSelect>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <NumberField label="Contract size (oz)" value={String(spec.contractSize)} onChange={(v) => updateSpec("contractSize", v)} />
                <NumberField label="Tick size" value={String(spec.tickSize)} onChange={(v) => updateSpec("tickSize", v)} step="0.001" />
                <NumberField label="Tick value / lot" prefix="$" value={String(spec.tickValue)} onChange={(v) => updateSpec("tickValue", v)} step="0.01" />
                <NumberField label="Minimum lot" value={String(spec.minLot)} onChange={(v) => updateSpec("minLot", v)} step="0.01" />
                <NumberField label="Lot step" value={String(spec.lotStep)} onChange={(v) => updateSpec("lotStep", v)} step="0.01" />
                <NumberField label="Pip size" value={String(spec.pipSize)} onChange={(v) => updateSpec("pipSize", v)} step="0.01" />
                <NumberField label="Spread" prefix="$" value={String(spec.spread)} onChange={(v) => updateSpec("spread", v)} step="0.01" />
                <NumberField label="Commission / lot" prefix="$" value={String(spec.commissionPerLot)} onChange={(v) => updateSpec("commissionPerLot", v)} step="0.5" />
              </div>
              <FieldHint>
                Find these values in MetaTrader 5: right-click XAUUSD in Market Watch → Specification. Tick value assumes a USD
                account; for other account currencies enter the value your broker shows.
              </FieldHint>
            </div>
          )}
        </div>
      </form>

      {/* Results */}
      <div className="relative border-t border-line bg-bg/50 p-5 sm:p-7 lg:col-span-5 lg:border-l lg:border-t-0" aria-live="polite">
        <p className="eyebrow text-fg-faint">Results</p>

        {!r.valid ? (
          <ul className="mt-6 space-y-2 text-[13.5px] text-down">
            {r.errors.map((e) => (
              <li key={e} className="flex gap-2">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {e}
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="mt-6">
              <p className="text-[13px] text-fg-subtle">{sizing === "risk" ? "Suggested position size" : "Your position size"}</p>
              <p className="tabular mt-1 font-display text-[3.25rem] font-semibold leading-none tracking-[-0.04em] text-fg">
                {formatNumber(r.lots, 2)}
                <span className="ml-2 text-[1.1rem] font-medium tracking-normal text-fg-subtle">lots</span>
              </p>
              {sizing === "fixed" && (
                <p className="mt-2 text-[12.5px] text-fg-faint">
                  Risk-based suggestion: {formatNumber(r.suggestedLots, 2)} lots at {riskPct}%
                </p>
              )}
            </div>

            {r.belowMinimumLot && sizing === "risk" && (
              <p className="mt-4 flex gap-2 rounded-[8px] border border-warn/30 bg-warn/10 p-3 text-[12.5px] leading-relaxed text-warn">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                The minimum lot ({spec.minLot}) would risk {formatNumber(r.minLotRiskPct, 2)}% of this balance — above your{" "}
                {riskPct}% setting. Increase the balance, reduce the stop distance or accept a higher risk.
              </p>
            )}

            <div className="mt-6" aria-hidden>
              <div className="flex h-2 overflow-hidden rounded-full">
                <div className="bg-down/70" style={{ width: `${slWidth}%` }} />
                <div className="flex-1 bg-up/70" />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
                <span className="text-down">Risk</span>
                <span className="text-up">Reward</span>
              </div>
            </div>

            <dl className="mt-6 divide-y divide-line">
              {[
                ["Estimated risk per trade", `${formatMoney(r.lossAtStop)} · ${formatNumber(r.effectiveRiskPct, 2)}%`, highRisk ? "warn" : ""],
                ["Potential loss at stop-loss", `−${formatMoney(r.lossAtStop)}`, "down"],
                ["Potential profit at take-profit", `+${formatMoney(Math.max(0, r.profitAtTarget))}`, "up"],
                ["Risk-to-reward ratio", `1 : ${formatNumber(r.rewardRisk, 2)}`, ""],
                ["Break-even win rate", `${formatNumber(r.breakevenWinRatePct, 1)}%`, ""],
                ["Value per $1 move", formatMoney(r.lots * r.valuePerPoint), ""],
              ].map(([k, v, tone]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[13px] text-fg-subtle">{k}</dt>
                  <dd
                    className={cn(
                      "tabular text-right font-mono text-[13px] text-fg",
                      tone === "up" && "text-up",
                      tone === "down" && "text-down",
                      tone === "warn" && "text-warn",
                    )}
                  >
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            {highRisk && (
              <p className="mt-3 text-[12px] leading-relaxed text-warn">
                Above 3% per trade, a normal run of losing trades can cause a deep drawdown.
              </p>
            )}
          </>
        )}

        <p className="mt-6 border-t border-line pt-4 text-[11.5px] leading-relaxed text-fg-faint">
          Estimates for a single trade, including the spread and commission you enter. Actual results vary with slippage,
          gaps and broker execution. This tool does not forecast returns and is not financial advice.
        </p>
      </div>
    </div>
  );
}
