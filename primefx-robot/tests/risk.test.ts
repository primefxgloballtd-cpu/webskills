import { test } from "node:test";
import assert from "node:assert/strict";
import { BROKER_PRESETS, calculateRisk, roundDownToStep } from "../src/lib/risk.ts";

const std = BROKER_PRESETS.standard2.spec;
const base = { balance: 10_000, riskPct: 1, slDistance: 5, tpDistance: 10, sizing: "risk" as const, fixedLots: 0.1, spec: std };

test("value per $1 move per lot is $100 on a 100 oz contract", () => {
  assert.equal(calculateRisk(base).valuePerPoint, 100);
});

test("1% of $10,000 with a $5 stop sizes 0.20 lots and risks exactly $100", () => {
  const r = calculateRisk(base);
  assert.equal(r.riskAmount, 100);
  assert.equal(r.suggestedLots, 0.2);
  assert.equal(r.lossAtStop, 100);
  assert.equal(r.profitAtTarget, 200);
  assert.equal(r.rewardRisk, 2);
  assert.ok(Math.abs(r.breakevenWinRatePct - 33.333) < 0.01);
  assert.equal(r.slPips, 50);
});

test("lot size is rounded DOWN to the lot step so risk is never exceeded", () => {
  const r = calculateRisk({ ...base, balance: 10_000, riskPct: 1, slDistance: 7 }); // raw 0.142857
  assert.equal(r.suggestedLots, 0.14);
  assert.ok(r.lossAtStop <= 100);
});

test("flags balances too small for the minimum lot", () => {
  const r = calculateRisk({ ...base, balance: 200, riskPct: 1, slDistance: 6 }); // $2 risk, 0.01 lot loses $6
  assert.equal(r.belowMinimumLot, true);
  assert.equal(r.suggestedLots, 0);
  assert.equal(r.minLotRiskPct, 3);
});

test("spread and commission are included in sizing", () => {
  const spec = { ...std, spread: 0.2, commissionPerLot: 7 }; // per lot: 5*100 + 0.2*100 + 7 = 527
  const r = calculateRisk({ ...base, spec });
  assert.equal(r.suggestedLots, 0.18); // 100/527 = 0.1897 -> 0.18
  assert.ok(Math.abs(r.lossAtStop - 0.18 * 527) < 1e-9);
});

test("3-digit quotes give the same money value", () => {
  const r = calculateRisk({ ...base, spec: BROKER_PRESETS.standard3.spec });
  assert.equal(r.valuePerPoint, 100);
  assert.equal(r.suggestedLots, 0.2);
});

test("fixed lot mode reports the effective risk", () => {
  const r = calculateRisk({ ...base, sizing: "fixed", fixedLots: 0.5 });
  assert.equal(r.lots, 0.5);
  assert.equal(r.lossAtStop, 250);
  assert.equal(r.effectiveRiskPct, 2.5);
});

test("validation errors", () => {
  assert.equal(calculateRisk({ ...base, balance: 0 }).valid, false);
  assert.equal(calculateRisk({ ...base, slDistance: 0 }).valid, false);
  assert.equal(roundDownToStep(0.29999999, 0.01), 0.29);
});
