/**
 * CarbonForge — Deterministic Carbon Calculation Engine
 * =======================================================
 * This module implements the GHG Protocol-aligned carbon accounting pipeline:
 *
 *   RAW DATA → VALIDATION → EMISSION FACTOR → CALCULATION → CO₂e
 *
 * AI/ML is NOT used in this module. All calculations are deterministic.
 * Every result includes a full audit trail: activity, factor, unit, source, result.
 */

import {
  FUEL_FACTORS,
  ELECTRICITY_FACTORS,
  METHANE_FACTORS,
  GWP,
  CH4_DENSITY_T_PER_M3,
} from "../data/emissionFactors.js";

// ─── Helper ──────────────────────────────────────────────────────────────────

/** Round to 2 decimal places */
const r2 = (v) => Math.round(v * 100) / 100;

/** Convert kg to tonnes */
const kgToT = (kg) => kg / 1000;

// ─── Individual Source Calculations ──────────────────────────────────────────

/**
 * Calculate emissions from diesel combustion
 * @param {number} litres - diesel consumed in litres
 * @returns {{ tco2e: number, breakdown: object }}
 */
export function calcDieselEmissions(litres) {
  if (!litres || litres <= 0) return { tco2e: 0, breakdown: null };
  const factor = FUEL_FACTORS.diesel;
  const tco2e = r2(kgToT(litres * factor.factor));
  return {
    tco2e,
    breakdown: {
      source: "Diesel Combustion",
      activity_value: litres,
      activity_unit: "litres",
      emission_factor: factor.factor,
      factor_unit: factor.unit,
      factor_source: factor.source,
      calculation: `${litres.toLocaleString()} L × ${factor.factor} ${factor.unit} ÷ 1000`,
      result_tco2e: tco2e,
      scope: 1,
    },
  };
}

/**
 * Calculate emissions from petrol combustion
 */
export function calcPetrolEmissions(litres) {
  if (!litres || litres <= 0) return { tco2e: 0, breakdown: null };
  const factor = FUEL_FACTORS.petrol;
  const tco2e = r2(kgToT(litres * factor.factor));
  return {
    tco2e,
    breakdown: {
      source: "Petrol Combustion",
      activity_value: litres,
      activity_unit: "litres",
      emission_factor: factor.factor,
      factor_unit: factor.unit,
      factor_source: factor.source,
      calculation: `${litres.toLocaleString()} L × ${factor.factor} ${factor.unit} ÷ 1000`,
      result_tco2e: tco2e,
      scope: 1,
    },
  };
}

/**
 * Calculate emissions from natural gas combustion
 */
export function calcNaturalGasEmissions(m3) {
  if (!m3 || m3 <= 0) return { tco2e: 0, breakdown: null };
  const factor = FUEL_FACTORS.naturalGas;
  const tco2e = r2(kgToT(m3 * factor.factor));
  return {
    tco2e,
    breakdown: {
      source: "Natural Gas Combustion",
      activity_value: m3,
      activity_unit: "m³",
      emission_factor: factor.factor,
      factor_unit: factor.unit,
      factor_source: factor.source,
      calculation: `${m3.toLocaleString()} m³ × ${factor.factor} ${factor.unit} ÷ 1000`,
      result_tco2e: tco2e,
      scope: 1,
    },
  };
}

/**
 * Calculate emissions from LPG combustion
 */
export function calcLPGEmissions(litres) {
  if (!litres || litres <= 0) return { tco2e: 0, breakdown: null };
  const factor = FUEL_FACTORS.lpg;
  const tco2e = r2(kgToT(litres * factor.factor));
  return {
    tco2e,
    breakdown: {
      source: "LPG Combustion",
      activity_value: litres,
      activity_unit: "litres",
      emission_factor: factor.factor,
      factor_unit: factor.unit,
      factor_source: factor.source,
      calculation: `${litres.toLocaleString()} L × ${factor.factor} ${factor.unit} ÷ 1000`,
      result_tco2e: tco2e,
      scope: 1,
    },
  };
}

/**
 * Calculate Scope 2 emissions from grid electricity
 * @param {number} kwh - total electricity consumed in kWh
 * @param {number} renewable_kwh - renewable portion in kWh
 */
export function calcElectricityEmissions(kwh, renewable_kwh = 0) {
  if (!kwh || kwh <= 0) return { tco2e: 0, breakdown: null };
  const factor = ELECTRICITY_FACTORS.indiaGrid;
  const grid_kwh = Math.max(0, kwh - (renewable_kwh || 0));
  const tco2e = r2(kgToT(grid_kwh * factor.factor));
  const renewable_pct = kwh > 0 ? r2((renewable_kwh / kwh) * 100) : 0;
  return {
    tco2e,
    breakdown: {
      source: "Grid Electricity (Scope 2)",
      activity_value: kwh,
      activity_unit: "kWh total",
      renewable_kwh: renewable_kwh || 0,
      grid_kwh,
      renewable_pct,
      emission_factor: factor.factor,
      factor_unit: factor.unit,
      factor_source: factor.source,
      calculation: `${grid_kwh.toLocaleString()} kWh (grid only) × ${factor.factor} ${factor.unit} ÷ 1000`,
      result_tco2e: tco2e,
      scope: 2,
    },
  };
}

/**
 * Calculate methane fugitive emissions
 * @param {object} params
 * @param {boolean} params.measured - if true, use measured m3 value
 * @param {number} params.methane_m3 - measured methane in m³
 * @param {string} params.mine_type - "underground" | "surface"
 * @param {number} params.coal_production_tonnes - for estimation if not measured
 */
export function calcMethaneEmissions({ measured, methane_m3, mine_type, coal_production_tonnes }) {
  const gwp = GWP.CH4.value;
  const factorDef = mine_type === "underground"
    ? METHANE_FACTORS.underground
    : METHANE_FACTORS.surface;

  let m3Used, methodNote;
  if (measured && methane_m3 > 0) {
    m3Used = methane_m3;
    methodNote = "Measured directly by mine monitoring system";
  } else {
    m3Used = (coal_production_tonnes || 0) * factorDef.factor;
    methodNote = `Estimated: ${coal_production_tonnes?.toLocaleString()} tonnes × ${factorDef.factor} m³/tonne (IPCC default)`;
  }

  // CH4 mass in tonnes = volume_m3 × density_t/m3
  const ch4_tonnes = m3Used * CH4_DENSITY_T_PER_M3;
  // CO2e = CH4_tonnes × GWP
  const tco2e = r2(ch4_tonnes * gwp);

  return {
    tco2e,
    breakdown: {
      source: "Fugitive Methane (CH₄)",
      measured,
      methane_m3: m3Used,
      ch4_tonnes: r2(ch4_tonnes),
      gwp,
      activity_value: m3Used,
      activity_unit: "m³ CH₄",
      emission_factor: gwp,
      factor_unit: `kgCO₂e/kg CH₄ (GWP-100, IPCC AR6)`,
      factor_source: "IPCC AR6 (2021)",
      method_note: methodNote,
      estimation_factor: factorDef,
      calculation: `${r2(ch4_tonnes)} t CH₄ × ${gwp} GWP = ${tco2e} tCO₂e`,
      result_tco2e: tco2e,
      scope: 1,
    },
  };
}

// ─── Main Calculation Engine ──────────────────────────────────────────────────

/**
 * Calculate total CO₂e emissions for a mine
 * @param {object} mineData - validated mine input data
 * @returns {object} Full calculation result with audit trail
 */
export function calculateEmissions(mineData) {
  const {
    mine_type = "surface",
    coal_production_tonnes = 0,
    diesel_litres = 0,
    petrol_litres = 0,
    natural_gas_m3 = 0,
    lpg_litres = 0,
    electricity_kwh = 0,
    renewable_electricity_kwh = 0,
    methane_measured = false,
    methane_m3 = 0,
  } = mineData;

  // Individual calculations
  const diesel    = calcDieselEmissions(diesel_litres);
  const petrol    = calcPetrolEmissions(petrol_litres);
  const natGas    = calcNaturalGasEmissions(natural_gas_m3);
  const lpg       = calcLPGEmissions(lpg_litres);
  const elec      = calcElectricityEmissions(electricity_kwh, renewable_electricity_kwh);
  const methane   = calcMethaneEmissions({
    measured: methane_measured,
    methane_m3,
    mine_type,
    coal_production_tonnes,
  });

  // Aggregate
  const scope1_fuel = r2(diesel.tco2e + petrol.tco2e + natGas.tco2e + lpg.tco2e);
  const scope1_methane = methane.tco2e;
  const scope1_total = r2(scope1_fuel + scope1_methane);
  const scope2_total = elec.tco2e;
  const total_tco2e = r2(scope1_total + scope2_total);

  // Emission intensity
  const intensity_total = coal_production_tonnes > 0
    ? r2(total_tco2e / coal_production_tonnes)
    : null;
  const intensity_diesel = coal_production_tonnes > 0
    ? r2(diesel.tco2e / coal_production_tonnes)
    : null;
  const intensity_electricity = coal_production_tonnes > 0
    ? r2(elec.tco2e / coal_production_tonnes)
    : null;
  const intensity_methane = coal_production_tonnes > 0
    ? r2(methane.tco2e / coal_production_tonnes)
    : null;

  // Renewable percentage
  const renewable_pct = electricity_kwh > 0
    ? r2((renewable_electricity_kwh / electricity_kwh) * 100)
    : 0;

  // Hotspot analysis
  const sources = [
    { name: "Diesel",       tco2e: diesel.tco2e,  scope: 1 },
    { name: "Methane",      tco2e: methane.tco2e, scope: 1 },
    { name: "Electricity",  tco2e: elec.tco2e,    scope: 2 },
    { name: "Petrol",       tco2e: petrol.tco2e,  scope: 1 },
    { name: "Natural Gas",  tco2e: natGas.tco2e,  scope: 1 },
    { name: "LPG",          tco2e: lpg.tco2e,     scope: 1 },
  ].filter(s => s.tco2e > 0);

  const hotspots = sources
    .map(s => ({
      ...s,
      pct: total_tco2e > 0 ? r2((s.tco2e / total_tco2e) * 100) : 0,
    }))
    .sort((a, b) => b.tco2e - a.tco2e);

  return {
    // Summary
    total_tco2e,
    scope1_total,
    scope1_fuel,
    scope1_methane,
    scope2_total,

    // Intensities
    intensity: {
      total: intensity_total,
      diesel: intensity_diesel,
      electricity: intensity_electricity,
      methane: intensity_methane,
      unit: "tCO₂e / tonne coal",
    },

    // Renewable
    renewable_pct,

    // Detailed breakdowns (audit trail)
    breakdowns: {
      diesel: diesel.breakdown,
      petrol: petrol.breakdown,
      natural_gas: natGas.breakdown,
      lpg: lpg.breakdown,
      electricity: elec.breakdown,
      methane: methane.breakdown,
    },

    // Hotspot ranking
    hotspots,

    // Input echo (for report)
    inputs: mineData,

    // Calculation metadata
    calculated_at: new Date().toISOString(),
    methodology: "GHG Protocol Corporate Standard + IPCC AR6 GWP-100",
    grid_factor_source: ELECTRICITY_FACTORS.indiaGrid.source,
  };
}

// ─── Scenario Engine ─────────────────────────────────────────────────────────

/**
 * Calculate emissions for a given scenario modification
 * @param {object} baseResult - result from calculateEmissions()
 * @param {object} scenario - scenario parameters
 */
export function calculateScenario(baseResult, scenario) {
  const base = baseResult.inputs;
  const modified = { ...base };
  const changes = [];

  if (scenario.diesel_reduction_pct) {
    const oldDiesel = base.diesel_litres || 0;
    modified.diesel_litres = oldDiesel * (1 - scenario.diesel_reduction_pct);
    changes.push(`Diesel reduced by ${(scenario.diesel_reduction_pct * 100).toFixed(0)}%`);
  }

  if (scenario.ev_pct) {
    // EV conversion: reduce diesel by ev_pct, increase electricity
    const dieselReductionFraction = scenario.ev_pct * 0.9; // 90% of fleet electricity replaces diesel
    const oldDiesel = modified.diesel_litres || base.diesel_litres || 0;
    modified.diesel_litres = oldDiesel * (1 - dieselReductionFraction);
    // Electricity increase: each diesel litre ≈ 8.5 kWh equivalent, EV is ~80% efficient
    const litresSaved = oldDiesel * dieselReductionFraction;
    modified.electricity_kwh = (base.electricity_kwh || 0) + litresSaved * 8.5 * 0.8;
    changes.push(`${(scenario.ev_pct * 100).toFixed(0)}% fleet converted to EV`);
  }

  if (scenario.renewable_pct) {
    const totalKwh = modified.electricity_kwh || base.electricity_kwh || 0;
    modified.renewable_electricity_kwh = totalKwh * scenario.renewable_pct;
    changes.push(`${(scenario.renewable_pct * 100).toFixed(0)}% renewable electricity`);
  }

  if (scenario.equipment_efficiency_pct) {
    const oldDiesel = modified.diesel_litres || base.diesel_litres || 0;
    modified.diesel_litres = oldDiesel * (1 - scenario.equipment_efficiency_pct);
    changes.push(`${(scenario.equipment_efficiency_pct * 100).toFixed(0)}% equipment efficiency gain`);
  }

  if (scenario.methane_capture_pct) {
    const oldMethane = base.methane_m3 || 0;
    modified.methane_m3 = oldMethane * (1 - scenario.methane_capture_pct);
    modified.methane_measured = true;
    changes.push(`${(scenario.methane_capture_pct * 100).toFixed(0)}% methane captured`);
  }

  const newResult = calculateEmissions(modified);

  return {
    scenario_name: scenario.name || "Custom Scenario",
    changes,
    base_tco2e: baseResult.total_tco2e,
    new_tco2e: newResult.total_tco2e,
    reduction_tco2e: r2(baseResult.total_tco2e - newResult.total_tco2e),
    reduction_pct: r2(((baseResult.total_tco2e - newResult.total_tco2e) / baseResult.total_tco2e) * 100),
    scope1_change: r2(baseResult.scope1_total - newResult.scope1_total),
    scope2_change: r2(baseResult.scope2_total - newResult.scope2_total),
    new_result: newResult,
    estimated_cost_lakhs: scenario.cost_lakhs || 0,
  };
}

// ─── Optimization Engine ─────────────────────────────────────────────────────

/**
 * Greedy knapsack optimization — find best combination of actions within budget
 * @param {object} baseResult - calculated emissions
 * @param {number} budget_lakhs - available budget
 * @param {Array} actions - available optimization actions
 * @returns {object} Optimal action combination
 */
export function optimizeActions(baseResult, budget_lakhs, actions) {
  // Compute emission reduction for each action
  const actionResults = actions.map(action => {
    const scenarioParams = {};
    if (action.emission_reduction_pct_diesel) scenarioParams.diesel_reduction_pct = action.emission_reduction_pct_diesel;
    if (action.renewable_increase_kwh_pct) scenarioParams.renewable_pct = action.renewable_increase_kwh_pct;
    if (action.methane_capture_pct) scenarioParams.methane_capture_pct = action.methane_capture_pct;
    if (action.ev_pct) scenarioParams.ev_pct = action.ev_pct;

    const scenario = calculateScenario(baseResult, { ...scenarioParams, cost_lakhs: action.cost_lakhs });
    const reduction_per_lakh = action.cost_lakhs > 0
      ? r2(scenario.reduction_tco2e / action.cost_lakhs)
      : 0;

    return {
      ...action,
      reduction_tco2e: scenario.reduction_tco2e,
      reduction_pct: scenario.reduction_pct,
      reduction_per_lakh,
      feasible: action.cost_lakhs <= budget_lakhs,
    };
  });

  // Greedy: sort by reduction per lakh rupee (efficiency), pick within budget
  const sorted = [...actionResults].sort((a, b) => b.reduction_per_lakh - a.reduction_per_lakh);
  let remainingBudget = budget_lakhs;
  const selected = [];
  let totalReduction = 0;
  let totalCost = 0;

  for (const action of sorted) {
    if (action.cost_lakhs <= remainingBudget) {
      selected.push(action);
      remainingBudget -= action.cost_lakhs;
      totalReduction += action.reduction_tco2e;
      totalCost += action.cost_lakhs;
    }
  }

  return {
    budget_lakhs,
    total_cost_lakhs: r2(totalCost),
    remaining_budget_lakhs: r2(remainingBudget),
    total_reduction_tco2e: r2(totalReduction),
    new_total_tco2e: r2(baseResult.total_tco2e - totalReduction),
    reduction_pct: r2((totalReduction / baseResult.total_tco2e) * 100),
    selected_actions: selected,
    all_actions: actionResults,
  };
}

// ─── Forecasting ─────────────────────────────────────────────────────────────

/**
 * Simple linear trend forecast from historical data
 * Uses ordinary least squares regression
 * @param {Array} history - [{year, total_tco2e}]
 * @param {number} periods - how many years ahead
 */
export function forecastEmissions(history, periods = 5) {
  const validHistory = history.filter(h => h.total_tco2e != null);

  if (validHistory.length < 2) {
    // Not enough data — use flat projection with note
    const lastValue = validHistory[0]?.total_tco2e || 0;
    const lastYear = validHistory[0]?.year || new Date().getFullYear();
    return {
      method: "flat_projection",
      method_label: "Flat Projection (insufficient historical data)",
      note: "At least 2 years of data required for trend analysis. Using flat projection.",
      forecast: Array.from({ length: periods }, (_, i) => ({
        year: lastYear + i + 1,
        predicted: lastValue,
        lower: r2(lastValue * 0.95),
        upper: r2(lastValue * 1.05),
        is_forecast: true,
      })),
    };
  }

  // OLS linear regression: y = mx + b
  const n = validHistory.length;
  const xs = validHistory.map(h => h.year);
  const ys = validHistory.map(h => h.total_tco2e);
  const xMean = xs.reduce((a, b) => a + b, 0) / n;
  const yMean = ys.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, x, i) => s + (x - xMean) * (ys[i] - yMean), 0);
  const den = xs.reduce((s, x) => s + (x - xMean) ** 2, 0);
  const slope = den !== 0 ? num / den : 0;
  const intercept = yMean - slope * xMean;

  // Residuals for uncertainty band
  const residuals = ys.map((y, i) => y - (slope * xs[i] + intercept));
  const rmse = Math.sqrt(residuals.reduce((s, r) => s + r * r, 0) / n);

  const lastYear = Math.max(...xs);
  const forecast = Array.from({ length: periods }, (_, i) => {
    const yr = lastYear + i + 1;
    const pred = r2(slope * yr + intercept);
    return {
      year: yr,
      predicted: Math.max(0, pred),
      lower: Math.max(0, r2(pred - 1.645 * rmse)),
      upper: r2(pred + 1.645 * rmse),
      is_forecast: true,
    };
  });

  return {
    method: "linear_regression",
    method_label: "Linear Trend (OLS Regression)",
    slope: r2(slope),
    intercept: r2(intercept),
    rmse: r2(rmse),
    r2_score: null, // could add if needed
    note: `Trend analysis based on ${n} years of data. Uncertainty band = ±1.645σ (90% CI).`,
    forecast,
  };
}

// ─── Validation ──────────────────────────────────────────────────────────────

/**
 * Validate mine input data
 * @param {object} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateMineData(data) {
  const errors = [];

  if (!data.name || data.name.trim() === "") errors.push("Mine name is required");
  if (!data.mine_type) errors.push("Mine type is required");
  if (!data.year || data.year < 2000 || data.year > 2100) errors.push("Valid reporting year is required");
  if (!data.coal_production_tonnes || data.coal_production_tonnes <= 0) errors.push("Coal production must be positive");

  const numFields = [
    "diesel_litres", "petrol_litres", "natural_gas_m3", "lpg_litres",
    "electricity_kwh", "renewable_electricity_kwh", "methane_m3",
  ];
  for (const field of numFields) {
    if (data[field] !== undefined && data[field] !== null && data[field] !== "") {
      const v = Number(data[field]);
      if (isNaN(v) || v < 0) errors.push(`${field.replace(/_/g, " ")} must be a non-negative number`);
    }
  }

  if (data.electricity_kwh && data.renewable_electricity_kwh) {
    if (Number(data.renewable_electricity_kwh) > Number(data.electricity_kwh)) {
      errors.push("Renewable electricity cannot exceed total electricity consumed");
    }
  }

  return { valid: errors.length === 0, errors };
}
