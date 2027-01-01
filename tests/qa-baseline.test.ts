import { describe, expect, it } from 'vitest';
import { PRESET_PROFILES } from '@/data/marketData';
import type { UserProfile } from '@/types';
import { sanitizeProfile } from '@/lib/stateUrl';
import { evaluateCarDecision } from '@/lib/engine/carTcoEngine';
import { calculateLifePlan } from '@/lib/engine/wealthEngine';

/**
 * Golden Fixture baseline — the owner's REAL active portfolio
 * ("Saim Portfolio", exported verbatim from production 22 Nov 2026).
 *
 * CORRECTED at owner review (NOTES #37): the original version of this
 * test ran against the `solar-commuter` PRESET (Rs 1.5M lump sum,
 * Rs 150k/mo SIP, 22 kW solar) and asserted almost nothing, so the
 * "baseline" published in QA-REPORT.md was a preset's numbers, not
 * the owner's. This version loads the actual fixture and asserts the
 * exact outputs the audited engines produce for it.
 */
const FIXTURE_RAW = {
  "age": 29,
  "role": "freelancer",
  "gender": "male",
  "solarKw": 11,
  "expenses": {
    "rentOrHousing": 0,
    "familyAndOther": 5000,
    "fuelAndCommute": 8162,
    "groceriesAndFood": 25000,
    "utilitiesAndInternet": 5000
  },
  "usdToPkr": 276.5,
  "vehicles": [
    {
      "id": "alsvin-petrol",
      "name": "Changan Alsvin 1.3L Petrol",
      "fuelType": "petrol",
      "pricePkr": 3800000,
      "kmPerLitre": 14,
      "annualMaintenancePkr": 60000,
      "fiveYearDepreciationPct": 35
    },
    {
      "id": "honri-ve-2",
      "name": "Honri Ve 2.0 (200km EV)",
      "fuelType": "ev",
      "pricePkr": 3999000,
      "kwhPer100Km": 13,
      "annualMaintenancePkr": 25000,
      "fiveYearDepreciationPct": 30
    },
    {
      "id": "nissan-leaf",
      "name": "Nissan Leaf 40kWh EV",
      "fuelType": "ev",
      "pricePkr": 4800000,
      "kwhPer100Km": 15,
      "isCurrentVehicle": true,
      "annualMaintenancePkr": 35000,
      "fiveYearDepreciationPct": 40
    },
    {
      "id": "yadea-m3",
      "name": "Yadea M3 E-Scooty",
      "fuelType": "e-scooty",
      "pricePkr": 250000,
      "kwhPer100Km": 3.5,
      "annualMaintenancePkr": 12000,
      "fiveYearDepreciationPct": 25
    },
    {
      "id": "veh-1795357128954-709371",
      "name": "Nora Neo",
      "fuelType": "ev",
      "pricePkr": 2600000,
      "kwhPer100Km": 2,
      "annualMaintenancePkr": 7000,
      "fiveYearDepreciationPct": 70
    }
  ],
  "lifeGoals": [
    {
      "id": "goal-house-custom",
      "name": "Home Construction / Downpayment",
      "targetAge": 33,
      "costInTodaysPkr": 15000000
    },
    {
      "id": "goal-debt-2027",
      "name": "Debt Clearance (installments, due 2027)",
      "targetAge": 30,
      "costInTodaysPkr": 750000
    }
  ],
  "taxStatus": "filer",
  "lumpSumPkr": 0,
  "shariahOnly": true,
  "assetBuckets": [
    {
      "id": "psx-dividends",
      "label": "PSX Dividend Equities",
      "currentValuePkr": 0,
      "monthlySplitPct": 50,
      "expectedAnnualReturnPct": 14
    },
    {
      "id": "gold",
      "label": "24K Physical Gold",
      "currentValuePkr": 0,
      "monthlySplitPct": 20,
      "expectedAnnualReturnPct": 12
    },
    {
      "id": "real-estate",
      "label": "Real Estate / Land",
      "currentValuePkr": 0,
      "monthlySplitPct": 15,
      "expectedAnnualReturnPct": 13
    },
    {
      "id": "money-market",
      "label": "Shariah Money Market",
      "currentValuePkr": 0,
      "monthlySplitPct": 10,
      "expectedAnnualReturnPct": 11
    },
    {
      "id": "cash",
      "label": "Emergency Cash",
      "currentValuePkr": 200000,
      "monthlySplitPct": 5,
      "expectedAnnualReturnPct": 8
    }
  ],
  "includeZakat": false,
  "familyMembers": 2,
  "isBreadwinner": true,
  "maritalStatus": "unmarried",
  "retirementAge": 40,
  "dailyCommuteKm": 25,
  "goldPerTolaPkr": 379836,
  "gridRatePerKwh": 55,
  "solarTariffMode": "net-metering-legacy",
  "monthlyIncomePkr": 300000,
  "monthlyInvestPkr": 100000,
  "dividendGrowthPct": 10,
  "inflationAdjusted": false,
  "reinvestDividends": true,
  "annualInflationPct": 8,
  "currentVehicleType": "petrol-bike",
  "petrolPricePerLitre": 322,
  "annualSalaryRaisePct": 12,
  "currentCashReservePkr": -750000,
  "currentVehicleResalePkr": 1000000,
  "opportunityCostReturnPct": 10
};

const fallback = (PRESET_PROFILES[0] as any).profile as UserProfile;
const fixture: UserProfile = sanitizeProfile(FIXTURE_RAW as any, fallback);

describe('Golden Fixture Baseline Verification (owner portfolio, 22 Nov 2026)', () => {
  it('cars: exact true-cost figures for the real fleet', () => {
    const decision = evaluateCarDecision(fixture);
    expect(decision.results).toHaveLength(5);
    const by = (id: string) => decision.results.find((v) => v.vehicleId === id)!;
    expect(by('yadea-m3').realCostPerMonthPkr).toBe(5277);
    expect(by('veh-1795357128954-709371').realCostPerMonthPkr).toBe(57768); // Nora Neo
    expect(by('honri-ve-2').realCostPerMonthPkr).toBe(65339);
    expect(by('alsvin-petrol').realCostPerMonthPkr).toBe(83322);
    expect(by('nissan-leaf').realCostPerMonthPkr).toBe(86723);
    // Winner + swap math against the owned Leaf
    expect(decision.results[0].vehicleId).toBe('yadea-m3');
    const leaf = by('nissan-leaf');
    const winner = by('yadea-m3');
    expect(leaf.realCostPerMonthPkr - winner.realCostPerMonthPkr).toBe(81446);
    const owned = fixture.vehicles.find((v) => v.isCurrentVehicle)!;
    expect(owned.id).toBe('nissan-leaf');
    expect(owned.pricePkr - fixture.vehicles.find((v) => v.id === 'yadea-m3')!.pricePkr).toBe(4550000);
  });

  // Re-baselined 24 Nov 2026 (NOTES #53): the three wealth figures moved
  // with the Shariah basket blend (8.675% -> 8.625%) after the 24 Nov yield
  // refresh — a data-driven move, no engine code changed.
  // Re-baselined 27 Nov 2026 (NOTES #60): finalReal +Rs 5, finalNominal
  // +Rs 12, home shortfall −Rs 122 with the Shariah basket blend
  // (8.625% -> 8.64%) after the 27 Nov yield refresh (MEBL 5.5 -> 5.6) —
  // again a data-driven move, no engine code changed.
  // Re-baselined 30 Nov 2026 (NOTES #63): finalReal −Rs 10, finalNominal
  // −Rs 25, home shortfall +Rs 243 with the Shariah basket blend
  // (8.64% -> 8.61%) after the 30 Nov yield refresh (BIPL 11.2 -> 11.0,
  // HUBC 9.4 -> 9.5, MTL 7.1 -> 7.0) — again a data-driven move,
  // no engine code changed.
  // Re-baselined 1 Dec 2026 (NOTES #67): finalReal +Rs 5, finalNominal
  // +Rs 13, home shortfall −Rs 121 with the Shariah basket blend
  // (8.61% -> 8.63%) after the 1 Dec yield refresh (EFERT 6.0 -> 6.1) —
  // again a data-driven move, no engine code changed.
  // Re-baselined 2 Dec 2026 (NOTES #69): finalReal −Rs 11, finalNominal
  // −Rs 26, home shortfall +Rs 242 with the Shariah basket blend
  // (8.63% -> 8.60%) after the 2 Dec yield refresh (FFC 8.7 -> 8.6,
  // EFERT 6.1 -> 6.0, POL 15.1 -> 15.0, MTL 7.0 -> 7.1) — again a
  // data-driven move, no engine code changed.
  // Re-baselined 4 Dec 2026 (NOTES #74): finalReal −Rs 32, finalNominal
  // −Rs 76, home shortfall +Rs 729 with the Shariah basket blend
  // (8.66% -> 8.59%) after the 4 Dec yield refresh (FFC 8.7 -> 8.6,
  // HUBC 9.5 -> 9.4, EFERT 6.1 -> 6.0, MEBL 5.8 -> 5.6, PPL 5.6 -> 5.5,
  // BIPL 11.1 -> 11.0, MCB 9.2 -> 9.1, UBL 8.4 -> 9.3, BAHL 9.4 -> 9.1,
  // BAFL 10.4 -> 10.2, INDU 11.1 -> 10.9, NBP 20.4 -> 20.2, KAPCO
  // 11.0 -> 11.1; conventional top-8 blend 10.55% -> 10.50% with UBL
  // entering and FFC dropping out) — again a data-driven move, no
  // engine code changed.
  // Re-baselined 7 Dec 2026 (NOTES #78): finalReal +Rs 32, finalNominal
  // +Rs 76, home shortfall −Rs 729 with the Shariah basket blend
  // (8.59% -> 8.66%) after the 7 Dec yield refresh (FFC 8.6 -> 8.7,
  // HUBC 9.4 -> 9.5, EFERT 6.0 -> 6.1, OGDC 6.0 -> 6.2, PPL 5.5 -> 5.7,
  // BIPL 11.0 -> 11.1, MTL 7.1 -> 7.0, MCB 9.1 -> 9.3, UBL 9.3 -> 9.8,
  // HBL 8.1 -> 8.3, BAHL 9.1 -> 9.2, BAFL 10.2 -> 10.5, NBP 20.2 ->
  // 19.9; Shariah top-8 membership CHANGED — PPL (5.7) enters, MEBL
  // (5.6) drops out; conventional top-8 blend 10.50% -> 10.66%,
  // membership unchanged) — again a data-driven move, no engine code
  // changed.
  // Re-baselined 9 Dec 2026 (NOTES #82): finalReal +Rs 5, finalNominal
  // +Rs 13, home shortfall −Rs 121 with the Shariah basket blend
  // (8.68% -> 8.69%) after the 9 Dec yield refresh (FFC 8.7 -> 8.6,
  // HUBC 9.4 -> 9.5, POL 15.0 -> 15.1, MCB 9.4 -> 9.2, UBL 9.9 -> 10.0,
  // HBL 8.3 -> 8.2, BAHL 9.2 -> 9.1, BAFL 10.6 -> 10.5; Shariah top-8
  // membership unchanged; conventional top-8 blend 10.69% -> 10.68%,
  // membership unchanged) — again a data-driven move, no engine code
  // changed.
  // Re-baselined 10 Dec 2026 (NOTES #84): finalReal +Rs 16, finalNominal
  // +Rs 37, home shortfall −Rs 364 with the Shariah basket blend
  // (8.69% -> 8.73%) after the 10 Dec yield refresh (FFC 8.6 -> 8.7,
  // MEBL 5.6 -> 5.7, BIPL 11.1 -> 11.2, MTL 7.0 -> 7.1, MCB 9.2 -> 9.4,
  // UBL 10.0 -> 10.5, HBL 8.2 -> 8.3, BAFL 10.5 -> 10.6, NBP 19.8 ->
  // 19.9; Shariah top-8 membership unchanged; conventional top-8 blend
  // 10.68% -> 10.66%, membership unchanged) — again a data-driven move,
  // no engine code changed.
  // Re-baselined 15 Dec 2026 (NOTES #91): finalReal −Rs 5, finalNominal
  // −Rs 12, home shortfall +Rs 121 with the Shariah basket blend
  // (8.73% -> 8.71%) after the 15 Dec yield refresh (FFC 8.7 -> 8.6,
  // EFERT 6.0 -> 5.9, POL 15.0 -> 14.9, PPL 5.8 -> 5.9, BIPL 11.2 ->
  // 11.3, MCB 9.2 -> 9.3, NBP 19.9 -> 19.7, KAPCO 11.2 -> 11.1;
  // Shariah top-8 membership unchanged; conventional top-8 blend
  // 10.79% -> 10.80%, membership unchanged) — again a data-driven move,
  // no engine code changed.
  // Re-baselined 16 Dec 2026 (NOTES #92): finalReal +Rs 10, finalNominal
  // +Rs 25, home shortfall −Rs 243 with the Shariah basket blend
  // (8.71% -> 8.74%) after the 16 Dec yield refresh (HUBC 9.5 -> 9.6,
  // MEBL 5.6 -> 5.7, POL 14.9 -> 15.0, UBL 11.0 -> 10.5, HBL 8.4 ->
  // 8.3, MCB 9.3 -> 9.2, NBP 19.7 -> 19.5; Shariah top-8 membership
  // unchanged; conventional top-8 blend 10.80% -> 10.75%, membership
  // unchanged) — again a data-driven move, no engine code changed.
  // Re-baselined 17 Dec 2026 (NOTES #94): finalReal +Rs 21, finalNominal
  // +Rs 49, home shortfall −Rs 485 with the Shariah basket blend
  // (8.74% -> 8.79%) after the 17 Dec yield refresh (FFC 8.6 -> 8.7,
  // MEBL 5.7 -> 5.6, POL 15.0 -> 14.9, OGDC 6.5 -> 6.6, PPL 5.9 ->
  // 6.0, BIPL 11.3 -> 11.4, MTL 7.1 -> 7.2, MCB 9.2 -> 9.3, UBL 10.5
  // -> 10.6, HBL 8.3 -> 8.4, INDU 11.0 -> 11.1, NBP 19.5 -> 19.8,
  // KAPCO 11.1 -> 11.2; Shariah top-8 membership unchanged;
  // conventional top-8 blend 10.75% -> 10.79%, membership unchanged)
  // — again a data-driven move, no engine code changed.
  // Re-baselined 18 Dec 2026 (NOTES #96): finalReal −Rs 21, finalNominal
  // −Rs 49, home shortfall +Rs 485 with the Shariah basket blend
  // (8.79% -> 8.74%) after the 18 Dec yield refresh (MEBL 5.6 -> 5.7,
  // OGDC 6.6 -> 6.5, PPL 6.0 -> 5.9, BIPL 11.4 -> 11.2, MCB 9.3 ->
  // 9.4, HBL 8.4 -> 8.3, BAHL 9.1 -> 9.2, BAFL 10.3 -> 10.2, NBP 19.8
  // -> 19.7, KAPCO 11.2 -> 11.3; Shariah top-8 membership unchanged;
  // conventional top-8 blend 10.79% -> 10.78%, membership unchanged)
  // — again a data-driven move, no engine code changed.
  // Re-baselined 21 Dec 2026 (NOTES #98): finalReal +Rs 37, finalNominal
  // +Rs 85, home shortfall −Rs 849 with the Shariah basket blend
  // (8.74% -> 8.83%) after the 21 Dec yield refresh (HUBC 9.6 -> 9.7,
  // EFERT 5.9 -> 6.0, MEBL 5.7 -> 5.8, OGDC 6.5 -> 6.7, PPL 5.9 ->
  // 6.1, BIPL 11.2 -> 11.3, UBL 10.6 -> 10.7, HBL 8.3 -> 8.4, BAFL
  // 10.2 -> 10.3, INDU 11.1 -> 11.2, NBP 19.7 -> 19.9, KAPCO 11.3 ->
  // 11.4; Shariah top-8 membership unchanged; conventional top-8 blend
  // 10.78% -> 10.84%, membership unchanged) — again a data-driven move,
  // no engine code changed.
  // Re-baselined 22 Dec 2026 (NOTES #99): finalReal +Rs 5, finalNominal
  // +Rs 13, home shortfall −Rs 121 with the Shariah basket blend
  // (8.83% -> 8.84%) after the 22 Dec yield refresh (HUBC 9.7 -> 9.6,
  // MEBL 5.8 -> 5.7, BIPL 11.3 -> 11.5, BAHL 9.2 -> 9.3, INDU 11.2 ->
  // 11.1, KAPCO 11.4 -> 11.6; Shariah top-8 membership unchanged;
  // conventional top-8 blend 10.84% -> 10.85%, membership unchanged)
  // — again a data-driven move, no engine code changed.
  // Re-baselined 23 Dec 2026 (NOTES #101): finalReal −Rs 26, finalNominal
  // −Rs 61, home shortfall +Rs 606 with the Shariah basket blend
  // (8.84% -> 8.78%) after the 23 Dec yield refresh (POL 14.9 -> 14.5,
  // PPL 6.1 -> 6.0, BAHL 9.3 -> 9.1, NBP 19.9 -> 20.0, KAPCO 11.6 ->
  // 11.5; Shariah top-8 membership unchanged; conventional top-8 blend
  // 10.85% -> 10.78%, membership unchanged) — again a data-driven move,
  // no engine code changed.
  // Re-baselined 24 Dec 2026 (NOTES #103): finalReal −Rs 32, finalNominal
  // −Rs 75, home shortfall +Rs 728 with the Shariah basket blend
  // (8.78% -> 8.66%) after the 24 Dec yield refresh (EFERT 6.0 -> 5.9,
  // POL 14.5 -> 14.2, OGDC 6.7 -> 6.6, MTL 7.2 -> 7.1, UBL 10.7 -> 10.9,
  // BAHL 9.1 -> 9.2, NBP 20.0 -> 20.1, KAPCO 11.5 -> 11.6; Shariah top-8
  // membership unchanged; conventional top-8 blend 10.78% -> 10.78%,
  // membership unchanged) — again a data-driven move, no engine code
  // changed.
  // Re-baselined 28 Dec 2026 (NOTES #106): finalReal +Rs 32, finalNominal
  // +Rs 75, home shortfall −Rs 728 with the Shariah basket blend
  // (8.66% -> 8.78%) after the 28 Dec yield refresh (POL 14.2 -> 14.3,
  // OGDC 6.6 -> 6.7, PPL 6.0 -> 6.1, BIPL 11.5 -> 11.7, MTL 7.1 -> 7.2,
  // MCB 9.4 -> 9.3, UBL 10.9 -> 10.8, NBP 20.1 -> 20.4; Shariah top-8
  // membership unchanged; conventional top-8 blend 10.78% -> 10.79%,
  // membership unchanged) — again a data-driven move, no engine code
  // changed.
  // Re-baselined 30 Dec 2026 (NOTES #109): finalReal +Rs 11, finalNominal
  // +Rs 24, home shortfall −Rs 242 with the Shariah basket blend
  // (8.78% -> 8.80%) after the 30 Dec yield refresh (HUBC 9.5 -> 9.6,
  // MEBL 5.7 -> 5.6, POL 14.5 -> 14.4, OGDC 6.7 -> 6.8, PPL 6.0 -> 6.1,
  // INDU 11.1 -> 11.0, NBP 20.5 -> 20.7, KAPCO 11.7 -> 11.6; Shariah top-8
  // membership unchanged; conventional top-8 blend 10.79% -> 10.78%,
  // membership unchanged) — again a data-driven move, no engine code
  // changed.
  // Re-baselined 31 Dec 2026 (NOTES #110): finalReal −Rs 27, finalNominal
  // −Rs 61, home shortfall +Rs 606 with the Shariah basket blend
  // (8.80% -> 8.74%) after the 31 Dec yield refresh (HUBC 9.6 -> 9.5,
  // POL 14.4 -> 14.3, BIPL 11.7 -> 11.5, MTL 7.2 -> 7.1, MCB 9.3 -> 9.2,
  // UBL 10.7 -> 10.6, BAHL 9.2 -> 9.1, NBP 20.7 -> 20.3; Shariah top-8
  // membership unchanged; conventional top-8 blend 10.78% -> 10.69%,
  // membership unchanged) — again a data-driven move, no engine code
  // changed.
  // Re-baselined 1 Jan 2027 (NOTES #112): finalReal −Rs 10, finalNominal
  // −Rs 25, home shortfall +Rs 243 with the Shariah basket blend
  // (8.74% -> 8.71%) after the 1 Jan yield refresh (FFC 8.7 -> 8.6,
  // POL 14.3 -> 14.2, BAHL 9.1 -> 9.2, NBP 20.3 -> 20.0, KAPCO 11.6 -> 11.5;
  // Shariah top-8 membership unchanged; conventional top-8 blend
  // 10.69% -> 10.69%, membership unchanged) — again a data-driven move,
  // no engine code changed.
  it('planner: exact audited headline outputs for the real fixture', () => {
    const plan = calculateLifePlan(fixture);
    expect(plan.finalRealTodaysPkr).toBe(11464772);
    expect(plan.finalNominalWealthPkr).toBe(26731709);
    expect(plan.safeMonthlyIncome4PctTodaysPkr).toBe(38216);
    expect(plan.emergencyFundTargetPkr).toBe(172648);
    expect(plan.initialMonthlyNetDividendPkr).toBe(0);
    const debt = plan.goalOutcomes.find((g) => g.targetAge === 30)!;
    const home = plan.goalOutcomes.find((g) => g.targetAge === 33)!;
    expect(debt.funded).toBe(true);
    expect(debt.shortfallPkr).toBe(0);
    expect(home.funded).toBe(false);
    expect(home.inflatedCostPkr).toBe(20407334);
    expect(home.shortfallPkr).toBe(14663824);
  });
});
