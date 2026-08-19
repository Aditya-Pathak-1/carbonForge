import React, { useState } from "react";
import { useActiveMine } from "../store/store.jsx";
import { calculateScenario } from "../engine/calculator.js";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Leaf, Info, AlertTriangle } from "lucide-react";

function fmt(n, d = 0) {
  if (n == null) return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="ct-title">{label}</div>
      {payload.map((p, i) => (
        p.value != null && (
          <div key={i} className="ct-row">
            <span className="ct-label" style={{ color: p.color }}>{p.name}</span>
            <span className="ct-val">{fmt(p.value, 0)} tCO₂e</span>
          </div>
        )
      ))}
    </div>
  );
}

const DEFAULT_PATHWAY = [
  { year: 2025, label: "Baseline Assessment", actions: [], description: "Establish verified emissions baseline and measurement systems" },
  { year: 2026, label: "Quick Wins", actions: [{ diesel_reduction_pct: 0.05, name: "5% diesel reduction" }], description: "Route optimization, idle-stop policies, fuel monitoring" },
  { year: 2027, label: "Energy Efficiency", actions: [{ equipment_efficiency_pct: 0.10, name: "10% equipment efficiency" }, { renewable_pct: 0.15, name: "15% renewable electricity" }], description: "Equipment upgrades, preventive maintenance, initial solar installation" },
  { year: 2028, label: "Renewable Transition", actions: [{ renewable_pct: 0.35, name: "35% renewable electricity" }, { diesel_reduction_pct: 0.15, name: "15% diesel reduction" }], description: "Expanded solar/wind PPA, continued vehicle optimization" },
  { year: 2029, label: "EV & Methane", actions: [{ ev_pct: 0.20, name: "20% EV conversion" }, { methane_capture_pct: 0.25, name: "25% methane capture" }], description: "Fleet electrification programme, degasification system" },
  { year: 2030, label: "Deep Decarbonization", actions: [{ diesel_reduction_pct: 0.30, name: "30% diesel reduction" }, { renewable_pct: 0.60, name: "60% renewable electricity" }, { methane_capture_pct: 0.40, name: "40% methane capture" }], description: "Comprehensive decarbonization — residual emissions require offsets" },
];

export default function NeutralityPathway() {
  const { mine, calc } = useActiveMine();
  const [targetYear, setTargetYear] = useState(2030);
  const [targetReduction, setTargetReduction] = useState(40);

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Carbon Neutrality Pathway</h1><p>Roadmap toward emission reduction targets</p></div>
        <div className="empty-state card">
          <Leaf size={40} />
          <h3>No Data Available</h3>
          <p>Load demo data to see the carbon neutrality pathway.</p>
        </div>
      </div>
    );
  }

  // Calculate pathway emissions year by year
  const baseYear = mine.year;
  const pathwayData = DEFAULT_PATHWAY.map(step => {
    // Combine all actions cumulatively
    const combinedParams = step.actions.reduce((acc, a) => {
      return { ...acc, ...a };
    }, { name: step.label });

    const result = calculateScenario(calc, combinedParams);

    return {
      year: String(step.year),
      label: step.label,
      description: step.description,
      emissions: result.new_tco2e,
      reduction_pct: result.reduction_pct,
      reduction_tco2e: result.reduction_tco2e,
      actions: step.actions,
    };
  });

  // Insert baseline
  const chartData = [
    { year: String(baseYear), emissions: calc.total_tco2e, label: "Baseline (Current)" },
    ...pathwayData,
  ];

  const finalEmissions = pathwayData[pathwayData.length - 1]?.emissions;
  const totalReductionAchieved = calc.total_tco2e - finalEmissions;
  const residualPct = ((finalEmissions / calc.total_tco2e) * 100).toFixed(1);

  // Target line
  const targetEmissions = calc.total_tco2e * (1 - targetReduction / 100);

  return (
    <div>
      <div className="page-header">
        <h1>Carbon Neutrality Pathway</h1>
        <p>Emission reduction roadmap — {mine.name}</p>
      </div>

      <div className="alert alert-warning" style={{ marginBottom: "20px" }}>
        <AlertTriangle size={14} />
        <span>
          <strong>Important disclaimer:</strong> This pathway is a planning tool based on configurable scenarios.
          Carbon neutrality requires (1) maximum feasible emission reduction AND (2) verified offset/removal of residual emissions.
          CarbonForge does <strong>not</strong> declare a mine "carbon neutral" unless calculated residual emissions are zero.
        </span>
      </div>

      {/* Configuration */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div className="card-title">Pathway Configuration</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
          <div className="form-group">
            <label className="form-label">Target Year</label>
            <select className="form-select" value={targetYear} onChange={e => setTargetYear(Number(e.target.value))}>
              {[2027, 2028, 2029, 2030, 2035, 2040, 2050].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Reduction Target (%)</label>
            <input
              type="range" min={10} max={90} step={5} value={targetReduction}
              onChange={e => setTargetReduction(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--primary)", marginTop: "8px" }}
            />
            <div style={{ fontSize: "0.82rem", color: "var(--primary)", fontWeight: 600 }}>{targetReduction}% reduction target</div>
          </div>
          <div>
            <div style={{ padding: "12px", background: "var(--canvas-cream)", borderRadius: "var(--rounded-md)", border: "1px solid var(--hairline-input)" }}>
              <div style={{ fontSize: "0.72rem", color: "var(--ink-mute)" }}>TARGET EMISSIONS</div>
              <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--primary)", fontFamily: "var(--font-mono)" }}>
                {fmt(targetEmissions, 0)} tCO₂e
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--ink-mute)" }}>by {targetYear}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div className="card-title">Emission Reduction Pathway Chart</div>
          <div className="card-subtitle">Projected emissions under the configured action plan</div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="pathwayGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#8b949e" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={targetEmissions}
              stroke="var(--lemon)"
              strokeDasharray="6 3"
              label={{ value: `${targetReduction}% target`, fill: "var(--lemon)", fontSize: 10, position: "insideTopRight" }}
            />
            <Area
              type="monotone"
              dataKey="emissions"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#pathwayGrad)"
              name="Projected Emissions"
              dot={{ fill: "var(--primary)", r: 4, stroke: "var(--canvas)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Timeline */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Action Roadmap</div>
          </div>
          <div className="pathway-timeline">
            <div className="pathway-step">
              <div className="pathway-year">{baseYear} — Baseline</div>
              <div style={{ fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px" }}>Current Emissions</div>
              <p style={{ fontSize: "0.8rem" }}>{fmt(calc.total_tco2e)} tCO₂e/year — Scope 1 + Scope 2</p>
            </div>
            {pathwayData.map((step, i) => (
              <div key={i} className={`pathway-step ${step.year > String(mine.year + 1) ? "future" : ""}`}>
                <div className="pathway-year">{step.year} — {step.label}</div>
                <div style={{ fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px" }}>
                  {fmt(step.emissions)} tCO₂e
                  <span style={{ marginLeft: "8px", fontSize: "0.75rem", color: "var(--brand-green)" }}>(-{step.reduction_pct}%)</span>
                </div>
                <p style={{ fontSize: "0.8rem", marginBottom: "6px" }}>{step.description}</p>
                {step.actions.map((a, j) => (
                  <div key={j} style={{ fontSize: "0.75rem", color: "var(--text-muted)", padding: "2px 0" }}>
                    ✓ {a.name}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="card" style={{ marginBottom: "12px" }}>
            <h4 style={{ marginBottom: "16px" }}>Pathway Summary</h4>
            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Baseline emissions ({baseYear})</span>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{fmt(calc.total_tco2e)} t</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Projected reduction (by 2030)</span>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--brand-green)" }}>-{fmt(totalReductionAchieved)} t</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-secondary)" }}>Residual emissions (2030)</span>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--color-warning)" }}>{fmt(finalEmissions)} t</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--border)", paddingTop: "12px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Residual as % of baseline</span>
                <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>{residualPct}%</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: "12px" }}>
            <h4 style={{ marginBottom: "12px" }}>Neutrality Assessment</h4>
            {finalEmissions / calc.total_tco2e > 0.6 ? (
              <div className="alert alert-danger">
                <AlertTriangle size={14} />
                <div>
                  <strong>High Residual Emissions</strong><br />
                  {residualPct}% of baseline emissions remain after planned actions. Significantly more aggressive interventions or offsets required for neutrality.
                </div>
              </div>
            ) : finalEmissions / calc.total_tco2e > 0.3 ? (
              <div className="alert alert-warning">
                <Info size={14} />
                <div>
                  <strong>Partial Progress</strong><br />
                  {residualPct}% residual emissions remain. Additional actions or verified carbon offsets needed for neutrality claims.
                </div>
              </div>
            ) : (
              <div className="alert alert-success">
                <Leaf size={14} />
                <div>
                  <strong>Significant Progress</strong><br />
                  {residualPct}% residual. With verified offsets or removals for the remaining {fmt(finalEmissions)} t, neutrality may be achievable.
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h4 style={{ marginBottom: "12px" }}>Residual Emission Options</h4>
            <p style={{ fontSize: "0.83rem", marginBottom: "12px" }}>
              Residual emissions after maximum feasible reduction can be addressed via:
            </p>
            {[
              "Verified carbon offsets (afforestation, reforestation)",
              "Mine-specific carbon sink development",
              "Certified emission reduction credits (CDM, VCS)",
              "Mine reclamation activities with measurable sequestration",
              "Purchase of renewable energy certificates (RECs)",
            ].map((item, i) => (
              <div key={i} style={{ fontSize: "0.8rem", color: "var(--text-secondary)", padding: "4px 0", display: "flex", gap: "8px" }}>
                <span style={{ color: "var(--brand-green)", flexShrink: 0 }}>→</span>
                {item}
              </div>
            ))}
            <div className="alert alert-info" style={{ marginTop: "12px", fontSize: "0.75rem" }}>
              <Info size={12} />
              <span>CarbonForge does not facilitate offset trading. This section is for planning purposes only.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
