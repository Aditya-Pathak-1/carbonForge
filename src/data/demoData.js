/**
 * CarbonForge — Demo Data
 * ========================
 * Pre-loaded realistic demo mine dataset for SIH demonstration.
 * All values are based on realistic Indian coal mine operational data.
 * Sources: CIL Sustainability Reports, IPCC, industry averages.
 *
 * This data is used to populate the dashboard immediately on first load.
 */

export const DEMO_MINE = {
  id: "demo-mine-001",
  name: "Jharia Central Colliery",
  type: "underground",          // underground | surface
  location: "Jharia Coalfield, Jharkhand",
  year: 2024,
  coal_production_tonnes: 1800000,   // 18 lakh tonnes/year
  overburden_tonnes: 0,              // underground — no overburden
  vehicles_count: 85,

  // Fuel consumption
  diesel_litres: 4200000,            // 42 lakh litres/year
  petrol_litres: 120000,
  natural_gas_m3: 0,
  lpg_litres: 18000,

  // Electricity
  electricity_kwh: 28000000,         // 2.8 crore kWh/year
  renewable_electricity_kwh: 1400000,// 5% renewable

  // Equipment operating hours/year
  excavator_hours: 0,                // underground — not applicable
  dumper_hours: 61320,               // 85 vehicles × avg 720 hrs
  dozer_hours: 0,
  pump_hours: 52560,                 // continuous pumping (underground)

  // Methane — measured for underground mine
  methane_measured: true,
  methane_m3: 8500000,               // 85 lakh m³/year (gassy mine)

  // Previous year data for YoY comparison
  prev_year: {
    year: 2023,
    coal_production_tonnes: 1650000,
    diesel_litres: 3900000,
    electricity_kwh: 26500000,
    methane_m3: 7800000,
    renewable_electricity_kwh: 0,
    petrol_litres: 115000,
  },
};

// Monthly breakdown for the demo mine (2024)
// Values in tonnes CO2e — approximate distribution
export const DEMO_MONTHLY_EMISSIONS = [
  { month: "Jan", scope1: 14200, scope2: 1680, methane: 4120 },
  { month: "Feb", scope1: 12900, scope2: 1520, methane: 3750 },
  { month: "Mar", scope1: 15100, scope2: 1820, methane: 4380 },
  { month: "Apr", scope1: 14800, scope2: 1750, methane: 4290 },
  { month: "May", scope1: 15500, scope2: 1840, methane: 4500 },
  { month: "Jun", scope1: 13200, scope2: 1610, methane: 3830 },
  { month: "Jul", scope1: 12400, scope2: 1490, methane: 3600 },
  { month: "Aug", scope1: 12900, scope2: 1550, methane: 3745 },
  { month: "Sep", scope1: 13800, scope2: 1660, methane: 4007 },
  { month: "Oct", scope1: 14600, scope2: 1730, methane: 4238 },
  { month: "Nov", scope1: 14200, scope2: 1700, methane: 4120 },
  { month: "Dec", scope1: 15400, scope2: 1850, methane: 4471 },
];

// Historical annual emissions (for forecasting)
export const DEMO_HISTORICAL = [
  { year: 2019, total_tco2e: 148000, production: 1420000 },
  { year: 2020, total_tco2e: 138000, production: 1310000 }, // COVID dip
  { year: 2021, total_tco2e: 152000, production: 1500000 },
  { year: 2022, total_tco2e: 161000, production: 1580000 },
  { year: 2023, total_tco2e: 168000, production: 1650000 },
  { year: 2024, total_tco2e: null,   production: 1800000 }, // current year — calculated
];

// Peer mines for benchmarking
export const PEER_MINES = [
  { name: "Sudamdih Colliery",      type: "underground", production: 1650000, intensity: 0.098 },
  { name: "Moonidih Colliery",      type: "underground", production: 2100000, intensity: 0.091 },
  { name: "Patherdih Colliery",     type: "underground", production: 1450000, intensity: 0.112 },
  { name: "Bharat Coking Coal",     type: "underground", production: 1900000, intensity: 0.089 },
  { name: "Kulti Colliery",         type: "underground", production: 980000,  intensity: 0.135 },
];

// Available optimization actions with configurable costs & reductions
export const OPTIMIZATION_ACTIONS = [
  {
    id: "diesel_reduction_10",
    name: "Diesel Reduction (10%)",
    description: "Optimize haul routes and implement idle-reduction protocols",
    cost_lakhs: 8,
    emission_reduction_pct_diesel: 0.10,
    implementation_months: 3,
    category: "operational",
    payback_years: 1.5,
  },
  {
    id: "diesel_reduction_20",
    name: "Diesel Reduction (20%)",
    description: "Route optimization + driver training + fuel monitoring system",
    cost_lakhs: 18,
    emission_reduction_pct_diesel: 0.20,
    implementation_months: 6,
    category: "operational",
    payback_years: 2.0,
  },
  {
    id: "ev_conversion_20",
    name: "EV Conversion (20% fleet)",
    description: "Convert 20% of light diesel vehicles to electric",
    cost_lakhs: 45,
    emission_reduction_pct_diesel: 0.18,
    electricity_increase_pct: 0.08,
    implementation_months: 12,
    category: "technology",
    payback_years: 5.0,
  },
  {
    id: "solar_25",
    name: "Solar Power (25% of electricity)",
    description: "Install rooftop + ground-mounted solar PV (2 MW approximate)",
    cost_lakhs: 90,
    renewable_increase_kwh_pct: 0.25,
    implementation_months: 8,
    category: "renewable",
    payback_years: 4.5,
  },
  {
    id: "solar_50",
    name: "Solar Power (50% of electricity)",
    description: "Install 4 MW solar PV plant with battery storage",
    cost_lakhs: 165,
    renewable_increase_kwh_pct: 0.50,
    implementation_months: 14,
    category: "renewable",
    payback_years: 5.2,
  },
  {
    id: "equipment_efficiency_10",
    name: "Equipment Efficiency (10%)",
    description: "Predictive maintenance + equipment upgrade programme",
    cost_lakhs: 25,
    emission_reduction_pct_diesel: 0.10,
    implementation_months: 6,
    category: "efficiency",
    payback_years: 3.0,
  },
  {
    id: "methane_capture",
    name: "Methane Capture & Utilization",
    description: "Degasification system to capture and utilize mine gas",
    cost_lakhs: 120,
    methane_capture_pct: 0.30,
    implementation_months: 18,
    category: "methane",
    payback_years: 6.0,
  },
  {
    id: "route_optimization",
    name: "Haul Route Optimization",
    description: "GPS-based route optimization to reduce haulage distance",
    cost_lakhs: 5,
    emission_reduction_pct_diesel: 0.07,
    implementation_months: 2,
    category: "operational",
    payback_years: 0.8,
  },
];
