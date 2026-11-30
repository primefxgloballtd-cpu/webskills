/**
 * Position-size and risk maths for XAUUSD. Pure functions, unit-tested.
 * Distances are in price units (e.g. 5.00 = a $5 move in gold).
 */

export type BrokerSpec = {
  /** Ounces per 1.00 lot. */
  contractSize: number;
  /** Smallest price increment (0.01 for 2-digit quotes, 0.001 for 3-digit). */
  tickSize: number;
  /** Account-currency value of one tick for 1.00 lot. */
  tickValue: number;
  minLot: number;
  lotStep: number;
  maxLot: number;
  /** Price distance treated as one "pip" for display (commonly 0.10 for gold). */
  pipSize: number;
  /** Typical spread in price units, charged on entry. */
  spread: number;
  /** Round-turn commission per 1.00 lot in account currency. */
  commissionPerLot: number;
};

export type BrokerPresetKey = "standard2" | "standard3" | "mini" | "custom";

export const BROKER_PRESETS: Record<Exclude<BrokerPresetKey, "custom">, { label: string; spec: BrokerSpec }> = {
  standard2: {
    label: "Standard · 100 oz · 2-digit quotes",
    spec: { contractSize: 100, tickSize: 0.01, tickValue: 1, minLot: 0.01, lotStep: 0.01, maxLot: 100, pipSize: 0.1, spread: 0, commissionPerLot: 0 },
  },
  standard3: {
    label: "Standard · 100 oz · 3-digit quotes",
    spec: { contractSize: 100, tickSize: 0.001, tickValue: 0.1, minLot: 0.01, lotStep: 0.01, maxLot: 100, pipSize: 0.1, spread: 0, commissionPerLot: 0 },
  },
  mini: {
    label: "Reduced contract · 10 oz",
    spec: { contractSize: 10, tickSize: 0.01, tickValue: 0.1, minLot: 0.01, lotStep: 0.01, maxLot: 100, pipSize: 0.1, spread: 0, commissionPerLot: 0 },
  },
};

export type RiskInput = {
  balance: number;
  riskPct: number;
  slDistance: number;
  tpDistance: number;
  sizing: "risk" | "fixed";
  fixedLots: number;
  spec: BrokerSpec;
};

export type RiskResult = {
  valid: boolean;
  errors: string[];
  /** Account currency per 1.00 price move per 1.00 lot. */
  valuePerPoint: number;
  riskAmount: number;
  suggestedLots: number;
  belowMinimumLot: boolean;
  minLotRiskPct: number;
  lots: number;
  lossAtStop: number;
  profitAtTarget: number;
  effectiveRiskPct: number;
  rewardRisk: number;
  breakevenWinRatePct: number;
  slPips: number;
  tpPips: number;
  costsPerLot: number;
};

export function roundDownToStep(value: number, step: number) {
  if (step <= 0) return value;
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  return Number((Math.floor(value / step + 1e-9) * step).toFixed(decimals));
}

export function roundToStep(value: number, step: number) {
  if (step <= 0) return value;
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  return Number((Math.round(value / step) * step).toFixed(decimals));
}

export function calculateRisk(input: RiskInput): RiskResult {
  const { balance, riskPct, slDistance, tpDistance, sizing, fixedLots, spec } = input;
  const errors: string[] = [];
  if (!(balance > 0)) errors.push("Enter an account balance above zero.");
  if (!(riskPct > 0) || riskPct > 100) errors.push("Risk per trade must be between 0% and 100%.");
  if (!(slDistance > 0)) errors.push("Stop-loss distance must be above zero.");
  if (!(tpDistance > 0)) errors.push("Take-profit distance must be above zero.");
  if (!(spec.tickSize > 0) || !(spec.tickValue > 0)) errors.push("Tick size and tick value must be above zero.");
  if (!(spec.lotStep > 0) || !(spec.minLot > 0)) errors.push("Minimum lot and lot step must be above zero.");
  if (sizing === "fixed" && !(fixedLots > 0)) errors.push("Enter a lot size above zero.");

  const valuePerPoint = spec.tickSize > 0 ? spec.tickValue / spec.tickSize : 0;
  const costsPerLot = Math.max(0, spec.spread) * valuePerPoint + Math.max(0, spec.commissionPerLot);
  const lossPerLot = slDistance * valuePerPoint + costsPerLot;
  const riskAmount = balance > 0 && riskPct > 0 ? (balance * riskPct) / 100 : 0;

  const rawLots = lossPerLot > 0 ? riskAmount / lossPerLot : 0;
  let suggestedLots = Math.min(roundDownToStep(rawLots, spec.lotStep), spec.maxLot);
  const belowMinimumLot = suggestedLots < spec.minLot;
  if (belowMinimumLot) suggestedLots = 0;
  const minLotRiskPct = balance > 0 ? ((spec.minLot * lossPerLot) / balance) * 100 : 0;

  const lots =
    sizing === "risk"
      ? suggestedLots
      : Math.min(Math.max(roundToStep(fixedLots, spec.lotStep), 0), spec.maxLot);

  const lossAtStop = lots * lossPerLot;
  const profitAtTarget = lots * (tpDistance * valuePerPoint) - lots * costsPerLot;
  const effectiveRiskPct = balance > 0 ? (lossAtStop / balance) * 100 : 0;
  const rewardRisk = slDistance > 0 ? tpDistance / slDistance : 0;
  const breakevenWinRatePct =
    lossAtStop + profitAtTarget > 0 && profitAtTarget > 0 ? (lossAtStop / (lossAtStop + profitAtTarget)) * 100 : 100;

  return {
    valid: errors.length === 0,
    errors,
    valuePerPoint,
    riskAmount,
    suggestedLots,
    belowMinimumLot,
    minLotRiskPct,
    lots,
    lossAtStop,
    profitAtTarget,
    effectiveRiskPct,
    rewardRisk,
    breakevenWinRatePct,
    slPips: spec.pipSize > 0 ? slDistance / spec.pipSize : 0,
    tpPips: spec.pipSize > 0 ? tpDistance / spec.pipSize : 0,
    costsPerLot,
  };
}
