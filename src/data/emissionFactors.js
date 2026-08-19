/**
 * CarbonForge — Centralized Emission Factor Database
 * =====================================================
 * All emission factors are sourced from recognized authorities.
 * DO NOT scatter these values throughout application code.
 * Always import from this file.
 *
 * Sources:
 *  - IPCC AR6 (2021) — Global Warming Potentials (GWP-100)
 *  - GHG Protocol (2023) — Emission factors for stationary combustion
 *  - CEA India (2023) — Grid emission factor for India
 *  - MoEFCC India (2023) — India-specific factors
 *  - IPCC 2006 Guidelines Vol 2 Ch 4 — Coal mine methane
 */

// ─── Global Warming Potentials (GWP-100) — IPCC AR6 ─────────────────────────
export const GWP = {
  CO2:  { value: 1,    gas: "CO₂",      source: "IPCC AR6 (2021)", unit: "kgCO₂e/kg" },
  CH4:  { value: 27.9, gas: "CH₄",      source: "IPCC AR6 (2021)", unit: "kgCO₂e/kg" },
  N2O:  { value: 273,  gas: "N₂O",      source: "IPCC AR6 (2021)", unit: "kgCO₂e/kg" },
  HFC:  { value: 1300, gas: "HFCs",     source: "IPCC AR6 (2021)", unit: "kgCO₂e/kg" },
  SF6:  { value: 25200,gas: "SF₆",      source: "IPCC AR6 (2021)", unit: "kgCO₂e/kg" },
};

// ─── Fuel Combustion Emission Factors ────────────────────────────────────────
export const FUEL_FACTORS = {
  diesel: {
    id: "diesel",
    activity: "Diesel combustion (stationary + mobile)",
    factor: 2.68,          // kgCO2e per litre
    unit: "kgCO₂e/litre",
    gas: "CO₂+CH₄+N₂O",
    scope: 1,
    source: "GHG Protocol — Emission Factors from Cross-Sector Tools (2023)",
    region: "India (applies globally for diesel combustion)",
    version: "GHG Protocol 2023",
    year: 2023,
    notes: "Includes CO₂ (2.62), CH₄ (0.028), N₂O (0.039) on CO₂e basis per IPCC AR6 GWP-100",
  },
  petrol: {
    id: "petrol",
    activity: "Petrol (gasoline) combustion",
    factor: 2.31,
    unit: "kgCO₂e/litre",
    gas: "CO₂+CH₄+N₂O",
    scope: 1,
    source: "GHG Protocol — Emission Factors from Cross-Sector Tools (2023)",
    region: "India",
    version: "GHG Protocol 2023",
    year: 2023,
    notes: "Includes CO₂, CH₄, N₂O on CO₂e basis",
  },
  naturalGas: {
    id: "naturalGas",
    activity: "Natural gas combustion",
    factor: 2.02,
    unit: "kgCO₂e/m³",
    gas: "CO₂+CH₄+N₂O",
    scope: 1,
    source: "GHG Protocol — Emission Factors from Cross-Sector Tools (2023)",
    region: "India",
    version: "GHG Protocol 2023",
    year: 2023,
    notes: "Factor per cubic metre of natural gas",
  },
  lpg: {
    id: "lpg",
    activity: "LPG combustion",
    factor: 1.56,
    unit: "kgCO₂e/litre",
    gas: "CO₂+CH₄+N₂O",
    scope: 1,
    source: "GHG Protocol — Emission Factors from Cross-Sector Tools (2023)",
    region: "India",
    version: "GHG Protocol 2023",
    year: 2023,
    notes: "",
  },
  coalDomestic: {
    id: "coalDomestic",
    activity: "Coal combustion (domestic thermal coal)",
    factor: 2.42,
    unit: "kgCO₂e/kg",
    gas: "CO₂+CH₄+N₂O",
    scope: 1,
    source: "IPCC 2006 Guidelines Vol 2 — Stationary Combustion",
    region: "India",
    version: "IPCC 2006",
    year: 2006,
    notes: "Thermal coal — used for energy generation at mine site",
  },
};

// ─── Electricity Grid Emission Factor ────────────────────────────────────────
export const ELECTRICITY_FACTORS = {
  indiaGrid: {
    id: "indiaGrid",
    activity: "Purchased electricity from India national grid",
    factor: 0.716,         // kgCO2e per kWh — CEA India 2022-23
    unit: "kgCO₂e/kWh",
    gas: "CO₂",
    scope: 2,
    source: "Central Electricity Authority (CEA), Government of India — CO₂ Baseline Database for the Indian Power Sector, User Guide Version 18.0 (2023)",
    region: "India (National Grid)",
    version: "CEA 2023",
    year: 2023,
    notes: "National grid average emission factor. For state-level factors, refer to CEA state-wise data.",
  },
  renewable: {
    id: "renewable",
    activity: "Renewable electricity (solar/wind)",
    factor: 0.0,
    unit: "kgCO₂e/kWh",
    gas: "CO₂",
    scope: 2,
    source: "GHG Protocol — Renewable Electricity",
    region: "India",
    version: "GHG Protocol 2023",
    year: 2023,
    notes: "Zero-emission factor for renewable electricity. Lifecycle emissions excluded per market-based method.",
  },
};

// ─── Methane (Fugitive) Emission Factors ─────────────────────────────────────
export const METHANE_FACTORS = {
  underground: {
    id: "underground_methane",
    activity: "Fugitive methane from underground coal mines",
    factor: 10.0,          // m³ CH4 per tonne coal (default for gassy mines)
    unit: "m³ CH₄/tonne coal",
    gas: "CH₄",
    scope: 1,
    source: "IPCC 2006 Guidelines Vol 2 Ch 4 — Fugitive Emissions from Mining of Hard Coal",
    region: "India",
    version: "IPCC 2006",
    year: 2006,
    notes: "Default factor for Indian underground coal mines. Range 0.1–25 m³/tonne depending on mine gassiness. Convert using CH4 density 0.000717 t/m³ × GWP 27.9.",
  },
  surface: {
    id: "surface_methane",
    activity: "Fugitive methane from surface/opencast coal mines",
    factor: 0.3,           // m³ CH4 per tonne coal
    unit: "m³ CH₄/tonne coal",
    gas: "CH₄",
    scope: 1,
    source: "IPCC 2006 Guidelines Vol 2 Ch 4 — Fugitive Emissions from Mining of Hard Coal",
    region: "India",
    version: "IPCC 2006",
    year: 2006,
    notes: "Default factor for surface/opencast mines. Much lower than underground.",
  },
};

// ─── CH4 Physical Constants ───────────────────────────────────────────────────
export const CH4_DENSITY_T_PER_M3 = 0.000717; // tonnes per m³ at standard conditions

// ─── Benchmarks (Performance categories — CarbonForge internal) ──────────────
// These are NOT government mandated limits. They are CarbonForge performance categories.
export const INTENSITY_BENCHMARKS = {
  surface: {
    low:      { max: 0.05, label: "Low",      color: "#22c55e", description: "Well below typical surface mine average" },
    moderate: { max: 0.10, label: "Moderate", color: "#f59e0b", description: "Around typical surface mine average" },
    high:     { max: 0.20, label: "High",     color: "#f97316", description: "Above typical surface mine average" },
    critical: { max: Infinity, label: "Critical", color: "#ef4444", description: "Significantly above typical surface mine levels" },
  },
  underground: {
    low:      { max: 0.20, label: "Low",      color: "#22c55e", description: "Well below typical underground mine average" },
    moderate: { max: 0.40, label: "Moderate", color: "#f59e0b", description: "Around typical underground mine average" },
    high:     { max: 0.80, label: "High",     color: "#f97316", description: "Above typical underground mine average" },
    critical: { max: Infinity, label: "Critical", color: "#ef4444", description: "Significantly above typical underground mine levels" },
  },
};

// Note: Benchmarks are CarbonForge performance indicators, NOT regulatory limits.
// They are based on publicly available Indian coal mine data and industry averages.
// Source: Coal India Limited Sustainability Reports 2020-23, IPCC sector benchmarks.

export const DISCLAIMER = {
  benchmarks: "Performance categories (Low/Moderate/High/Critical) are CarbonForge internal classifications based on industry averages. They are NOT government-mandated limits or regulatory thresholds.",
  factors: "Emission factors are sourced from IPCC, GHG Protocol, and Government of India (CEA/MoEFCC) publications. Factors may be updated by issuing authorities.",
};
