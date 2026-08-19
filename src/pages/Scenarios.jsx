import React, { useState } from "react";
import { useActiveMine, useStore } from "../store/store.jsx";
import { calculateScenario } from "../engine/calculator.js";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { GitBranch, Play, RotateCcw, TrendingDown, IndianRupee, Clock } from "lucide-react";

function fmt(n, d = 0) {
  if (n == null) return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

const PRESET_SCENARIOS = [
  {
    id: "diesel_10",
    name: "Diesel Reduction 10%",
    description: "Optimize haul routes and enforce idle-stop protocols",
    icon: "🚛",
    params: { diesel_reduction_pct: 0.10 },
    cost_lakhs: 8,
    implementation_months: 3,
    category: "Operational",
  },
  {
    id: "diesel_20",
    name: "Diesel Reduction 20%",
    description: "Full route optimization + driver training + fuel monitoring",
    icon: "🚛",
    params: { diesel_reduction_pct: 0.20 },
    cost_lakhs: 18,
    implementation_months: 6,
    category: "Operational",
  },
  {
    id: "ev_20",
    name: "EV Conversion 20% Fleet",
    description: "Convert 20% of light vehicles to electric — reduces diesel, increases grid electricity",
    icon: "⚡",
    params: { ev_pct: 0.20 },
    cost_lakhs: 45,
    implementation_months: 12,
    category: "Technology",
  },
  {
    id: "solar_25",
    name: "Solar Power 25%",
    description: "Replace 25% of grid electricity with solar PV",
    icon: "☀️",
    params: { renewable_pct: 0.25 },
    cost_lakhs: 90,
    implementation_months: 8,
    category: "Renewable",
  },
  {
    id: "solar_50",
    name: "Solar Power 50%",
    description: "Replace 50% of grid electricity with solar + storage",
    icon: "☀️",
    params: { renewable_pct: 0.50 },
    cost_lakhs: 165,
    implementation_months: 14,
    category: "Renewable",
  },
  {
    id: "efficiency_10",
    name: "Equipment Efficiency 10%",
    description: "Predictive maintenance + equipment upgrade programme",
    icon: "⚙️",
    params: { equipment_efficiency_pct: 0.10 },
    cost_lakhs: 25,
    implementation_months: 6,
    category: "Efficiency",
  },
  {
    id: "efficiency_20",
    name: "Equipment Efficiency 20%",
    description: "Major overhaul of high-emission equipment",
    icon: "⚙️",
    params: { equipment_efficiency_pct: 0.20 },
    cost_lakhs: 55,
    implementation_months: 10,
    category: "Efficiency",
  },
  {
    id: "methane_capture_30",
    name: "Methane Capture 30%",
    description: "Install degasification system to capture 30% of mine methane",
    icon: "💨",
    params: { methane_capture_pct: 0.30 },
    cost_lakhs: 120,
    implementation_months: 18,
    category: "Methane",
  },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="ct-title">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="ct-row">
          <span className="ct-label" style={{ color: p.color }}>{p.name}</span>
          <span className="ct-val">{fmt(p.value, 0)} tCO₂e</span>
        </div>
      ))}
    </div>
  );
}

const CATEGORY_COLORS = {
  Operational: "var(--primary)",
  Technology: "var(--primary-soft)",
  Renewable: "var(--lemon)",
  Efficiency: "var(--primary-deep)",
  Methane: "var(--ruby)",
  Custom: "var(--magenta)",
};

export default function Scenarios() {
  const { mine, calc } = useActiveMine();
  const { dispatch } = useStore();
  const [selectedId, setSelectedId] = useState(null);
  const [result, setResult] = useState(null);
  const [custom, setCustom] = useState({ diesel_reduction_pct: 0, renewable_pct: 0, equipment_efficiency_pct: 0, methane_capture_pct: 0, ev_pct: 0 });
  const [tab, setTab] = useState("preset");

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Scenario Simulator</h1><p>Model emission reduction interventions</p></div>
        <div className="empty-state card">
          <GitBranch size={40} />
          <h3>No Data Available</h3>
          <p>Load demo data to use the scenario simulator.</p>
        </div>
      </div>
    );
  }

  const runScenario = (scenario) => {
    const r = calculateScenario(calc, { ...scenario.params, name: scenario.name, cost_lakhs: scenario.cost_lakhs });
    setResult({ ...r, scenario_meta: scenario });
    setSelectedId(scenario.id);
  };

  const runCustom = () => {
    const params = {};
    if (custom.diesel_reduction_pct > 0) params.diesel_reduction_pct = custom.diesel_reduction_pct / 100;
    if (custom.renewable_pct > 0) params.renewable_pct = custom.renewable_pct / 100;
    if (custom.equipment_efficiency_pct > 0) params.equipment_efficiency_pct = custom.equipment_efficiency_pct / 100;
    if (custom.methane_capture_pct > 0) params.methane_capture_pct = custom.methane_capture_pct / 100;
    if (custom.ev_pct > 0) params.ev_pct = custom.ev_pct / 100;

    const r = calculateScenario(calc, { ...params, name: "Custom Scenario" });
    setResult({ ...r, scenario_meta: { name: "Custom Scenario", category: "Custom", cost_lakhs: 0 } });
    setSelectedId("custom");
  };

  const chartData = result ? [
    { name: "Baseline", value: result.base_tco2e, fill: "var(--ruby)" },
    { name: "With Scenario", value: result.new_tco2e, fill: "var(--primary)" },
  ] : [];

  const saveScenario = () => {
    if (!result) return;
    dispatch({
      type: "SAVE_SCENARIO",
      payload: { id: Date.now(), ...result, mine_id: mine.id }
    });
    dispatch({ type: "NOTIFY", payload: { type: "success", message: "Scenario saved!" } });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Scenario Simulator</h1>
        <p>Test emission reduction interventions and see their calculated impact — {mine.name}</p>
      </div>

      <div className="grid-2-1">
        {/* Left: Scenario Selector */}
        <div>
          <div className="tabs">
            <button className={`tab-btn ${tab === "preset" ? "active" : ""}`} onClick={() => setTab("preset")}>Preset Scenarios</button>
            <button className={`tab-btn ${tab === "custom" ? "active" : ""}`} onClick={() => setTab("custom")}>Custom Scenario</button>
          </div>

          {tab === "preset" && (
            <div style={{ display: "grid", gap: "10px" }}>
              {PRESET_SCENARIOS.map(s => (
                <div
                  key={s.id}
                  className={`scenario-card ${selectedId === s.id ? "selected" : ""}`}
                  onClick={() => runScenario(s)}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                    <span style={{ fontSize: "1.3rem" }}>{s.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{s.name}</span>
                        <span className="badge badge-gray" style={{ fontSize: "0.65rem", borderColor: CATEGORY_COLORS[s.category] + "40", color: CATEGORY_COLORS[s.category] }}>
                          {s.category}
                        </span>
                      </div>
                      <p style={{ fontSize: "0.8rem", margin: 0 }}>{s.description}</p>
                      <div style={{ display: "flex", gap: "12px", marginTop: "8px", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                          <IndianRupee size={11} /> ₹{s.cost_lakhs}L est. cost
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                          <Clock size={11} /> {s.implementation_months}mo
                        </span>
                      </div>
                    </div>
                    <Play size={16} style={{ color: selectedId === s.id ? "var(--brand-green)" : "var(--text-muted)", flexShrink: 0 }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "custom" && (
            <div className="card">
              <h4 style={{ marginBottom: "16px" }}>Configure Custom Scenario</h4>
              <div style={{ display: "grid", gap: "14px" }}>
                {[
                  { key: "diesel_reduction_pct", label: "Diesel Reduction", icon: "🚛" },
                  { key: "ev_pct", label: "EV Fleet Conversion", icon: "⚡" },
                  { key: "renewable_pct", label: "Renewable Electricity", icon: "☀️" },
                  { key: "equipment_efficiency_pct", label: "Equipment Efficiency Gain", icon: "⚙️" },
                  { key: "methane_capture_pct", label: "Methane Capture", icon: "💨" },
                ].map(({ key, label, icon }) => (
                  <div key={key}>
                    <label className="form-label">{icon} {label}: <strong style={{ color: "var(--brand-green)" }}>{custom[key]}%</strong></label>
                    <input
                      type="range"
                      min={0} max={100} step={5}
                      value={custom[key]}
                      onChange={e => setCustom(c => ({ ...c, [key]: Number(e.target.value) }))}
                      style={{ width: "100%", accentColor: "var(--brand-green)", marginTop: "6px" }}
                    />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                      <span>0%</span><span>50%</span><span>100%</span>
                    </div>
                  </div>
                ))}
                <button className="btn btn-primary" onClick={runCustom}>
                  <Play size={14} /> Run Custom Scenario
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div>
          {!result ? (
            <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
              <GitBranch size={36} style={{ opacity: 0.3, marginBottom: "12px" }} />
              <h3>Select a scenario</h3>
              <p>Click any scenario on the left to calculate its emission reduction impact.</p>
            </div>
          ) : (
            <div>
              <div className="card" style={{ marginBottom: "12px", borderColor: "var(--brand-green-border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <h3 style={{ margin: 0 }}>{result.scenario_meta?.name}</h3>
                  <button className="btn btn-secondary btn-sm" onClick={saveScenario}>Save</button>
                </div>

                {/* Key results */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ background: "var(--bg-input)", borderRadius: "8px", padding: "14px", textAlign: "center" }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "4px" }}>CURRENT EMISSIONS</div>
                    <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--scope1-color)", fontFamily: "var(--font-mono)" }}>{fmt(result.base_tco2e)}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>tCO₂e/year</div>
                  </div>
                  <div style={{ background: "rgba(34,197,94,0.08)", borderRadius: "8px", padding: "14px", textAlign: "center", border: "1px solid var(--brand-green-border)" }}>
                    <div style={{ fontSize: "0.72rem", color: "var(--brand-green)", marginBottom: "4px" }}>WITH SCENARIO</div>
                    <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--brand-green)", fontFamily: "var(--font-mono)" }}>{fmt(result.new_tco2e)}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>tCO₂e/year</div>
                  </div>
                </div>

                {/* Reduction highlight */}
                <div style={{ background: "rgba(34,197,94,0.06)", border: "1px solid var(--brand-green-border)", borderRadius: "8px", padding: "16px", textAlign: "center", marginBottom: "16px" }}>
                  <TrendingDown size={24} style={{ color: "var(--brand-green)", marginBottom: "6px" }} />
                  <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--brand-green)", fontFamily: "var(--font-mono)" }}>
                    -{fmt(result.reduction_tco2e)} tCO₂e
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    {result.reduction_pct}% reduction · {result.scenario_meta?.cost_lakhs > 0 ? `₹${result.scenario_meta.cost_lakhs}L estimated cost` : "Cost TBD"}
                  </div>
                </div>

                {/* Bar chart */}
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#8b949e" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Emissions" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Breakdown details */}
              <div className="card">
                <h4 style={{ marginBottom: "12px" }}>Calculation Breakdown</h4>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Metric</th>
                        <th>Baseline</th>
                        <th>Scenario</th>
                        <th>Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="highlight">Total CO₂e</td>
                        <td className="mono">{fmt(result.base_tco2e)}</td>
                        <td className="mono" style={{ color: "var(--brand-green)" }}>{fmt(result.new_tco2e)}</td>
                        <td className="mono" style={{ color: "var(--color-success)" }}>-{fmt(result.reduction_tco2e)}</td>
                      </tr>
                      <tr>
                        <td className="highlight">Scope 1</td>
                        <td className="mono">{fmt(calc.scope1_total)}</td>
                        <td className="mono" style={{ color: "var(--brand-green)" }}>{fmt(result.new_result?.scope1_total)}</td>
                        <td className="mono" style={{ color: "var(--color-success)" }}>-{fmt(result.scope1_change)}</td>
                      </tr>
                      <tr>
                        <td className="highlight">Scope 2</td>
                        <td className="mono">{fmt(calc.scope2_total)}</td>
                        <td className="mono" style={{ color: "var(--brand-green)" }}>{fmt(result.new_result?.scope2_total)}</td>
                        <td className="mono" style={{ color: result.scope2_change >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
                          {result.scope2_change >= 0 ? "-" : "+"}{fmt(Math.abs(result.scope2_change))}
                        </td>
                      </tr>
                      <tr>
                        <td className="highlight">Reduction</td>
                        <td className="mono">—</td>
                        <td className="mono" style={{ color: "var(--brand-green)", fontWeight: 700 }}>{result.reduction_pct}%</td>
                        <td className="mono" style={{ color: "var(--brand-green)", fontWeight: 700 }}>{fmt(result.reduction_tco2e)} tCO₂e</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                {result.changes?.length > 0 && (
                  <div style={{ marginTop: "12px" }}>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "6px" }}>Applied changes:</div>
                    {result.changes.map((c, i) => (
                      <div key={i} style={{ fontSize: "0.82rem", color: "var(--text-secondary)", padding: "2px 0" }}>
                        ✓ {c}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
