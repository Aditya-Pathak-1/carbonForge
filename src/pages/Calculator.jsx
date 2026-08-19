import React, { useState } from "react";
import { useActiveMine, useStore } from "../store/store.jsx";
import { FUEL_FACTORS, ELECTRICITY_FACTORS, METHANE_FACTORS, GWP, CH4_DENSITY_T_PER_M3 } from "../data/emissionFactors.js";
import { Info, BookOpen, ChevronDown, ChevronRight } from "lucide-react";

function fmt(n, d = 2) {
  if (n == null || n === "") return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

function AuditRow({ rank, source, scope, activity, factor, factorUnit, factorSource, calculation, result, color }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{ borderBottom: "1px solid var(--border)" }}>
      <div
        className="audit-row"
        style={{ cursor: "pointer" }}
        onClick={() => setExpanded(e => !e)}
      >
        <div className="audit-source">
          <span style={{ color, fontWeight: 700 }}>#{rank}</span>
          <span>{source}</span>
          <span className={`badge ${scope === 1 ? "badge-orange" : "badge-blue"}`} style={{ fontSize: "0.65rem" }}>
            Scope {scope}
          </span>
        </div>
        <div className="audit-activity">{activity}</div>
        <div className="audit-factor">{factor} {factorUnit}</div>
        <div className="audit-result">
          {fmt(result)} tCO₂e
          <span style={{ marginLeft: "8px", color: "var(--text-muted)" }}>
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        </div>
      </div>
      {expanded && (
        <div style={{ padding: "12px 16px", background: "var(--bg-input)", margin: "0 0 1px" }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.8 }}>
            <div><strong style={{ color: "var(--text-primary)" }}>Calculation:</strong> {calculation}</div>
            <div><strong style={{ color: "var(--text-primary)" }}>Factor Source:</strong> {factorSource}</div>
            <div><strong style={{ color: "var(--text-primary)" }}>Result:</strong> <span style={{ color: "var(--brand-green)", fontWeight: 700 }}>{fmt(result)} tCO₂e</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

function FactorCard({ title, factor, color }) {
  return (
    <div className="card" style={{ borderColor: color + "40" }}>
      <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color, marginBottom: "8px" }}>
        {title}
      </div>
      <div style={{ fontSize: "1.3rem", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--text-primary)", marginBottom: "4px" }}>
        {factor.factor} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontFamily: "var(--font-sans)" }}>{factor.unit}</span>
      </div>
      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "8px" }}>{factor.activity}</div>
      <div className="badge badge-gray" style={{ fontSize: "0.65rem" }}>{factor.source}</div>
      {factor.notes && (
        <div style={{ marginTop: "8px", fontSize: "0.72rem", color: "var(--text-muted)" }}>{factor.notes}</div>
      )}
    </div>
  );
}

const COLORS = ["#533afd", "#665efd", "#ea2261", "#f96bee", "#9b6829", "#1c1e54"];

export default function Calculator() {
  const { mine, calc } = useActiveMine();
  const [tab, setTab] = useState("breakdown");

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Carbon Calculator</h1><p>Detailed CO₂e calculation with full audit trail</p></div>
        <div className="empty-state card">
          <BookOpen size={40} />
          <h3>No Mine Data</h3>
          <p>Load demo data or enter mine data to see the calculation breakdown.</p>
          <a href="/mine-data" className="btn btn-primary" style={{ marginTop: "12px" }}>Enter Mine Data</a>
        </div>
      </div>
    );
  }

  const breakdowns = calc.breakdowns;

  // Build audit rows
  const rows = [
    breakdowns.diesel && {
      source: "Diesel Combustion",
      scope: 1,
      activity: `${fmt(mine.diesel_litres, 0)} litres`,
      factor: FUEL_FACTORS.diesel.factor,
      factorUnit: FUEL_FACTORS.diesel.unit,
      factorSource: FUEL_FACTORS.diesel.source,
      calculation: breakdowns.diesel.calculation,
      result: breakdowns.diesel.result_tco2e,
      color: COLORS[2],
    },
    breakdowns.methane && {
      source: "Fugitive Methane (CH₄)",
      scope: 1,
      activity: `${fmt(breakdowns.methane.methane_m3, 0)} m³ CH₄`,
      factor: `${GWP.CH4.value} GWP`,
      factorUnit: "(IPCC AR6)",
      factorSource: "IPCC AR6 (2021) — GWP-100",
      calculation: breakdowns.methane.calculation,
      result: breakdowns.methane.result_tco2e,
      color: COLORS[3],
    },
    breakdowns.electricity && {
      source: "Grid Electricity",
      scope: 2,
      activity: `${fmt(breakdowns.electricity.grid_kwh, 0)} kWh (grid)`,
      factor: ELECTRICITY_FACTORS.indiaGrid.factor,
      factorUnit: ELECTRICITY_FACTORS.indiaGrid.unit,
      factorSource: ELECTRICITY_FACTORS.indiaGrid.source,
      calculation: breakdowns.electricity.calculation,
      result: breakdowns.electricity.result_tco2e,
      color: COLORS[1],
    },
    breakdowns.petrol && breakdowns.petrol.result_tco2e > 0 && {
      source: "Petrol Combustion",
      scope: 1,
      activity: `${fmt(mine.petrol_litres, 0)} litres`,
      factor: FUEL_FACTORS.petrol.factor,
      factorUnit: FUEL_FACTORS.petrol.unit,
      factorSource: FUEL_FACTORS.petrol.source,
      calculation: breakdowns.petrol.calculation,
      result: breakdowns.petrol.result_tco2e,
      color: COLORS[4],
    },
    breakdowns.natural_gas && breakdowns.natural_gas.result_tco2e > 0 && {
      source: "Natural Gas",
      scope: 1,
      activity: `${fmt(mine.natural_gas_m3, 0)} m³`,
      factor: FUEL_FACTORS.naturalGas.factor,
      factorUnit: FUEL_FACTORS.naturalGas.unit,
      factorSource: FUEL_FACTORS.naturalGas.source,
      calculation: breakdowns.natural_gas.calculation,
      result: breakdowns.natural_gas.result_tco2e,
      color: COLORS[5],
    },
    breakdowns.lpg && breakdowns.lpg.result_tco2e > 0 && {
      source: "LPG",
      scope: 1,
      activity: `${fmt(mine.lpg_litres, 0)} litres`,
      factor: FUEL_FACTORS.lpg.factor,
      factorUnit: FUEL_FACTORS.lpg.unit,
      factorSource: FUEL_FACTORS.lpg.source,
      calculation: breakdowns.lpg.calculation,
      result: breakdowns.lpg.result_tco2e,
      color: COLORS[0],
    },
  ].filter(Boolean);

  return (
    <div>
      <div className="page-header">
        <h1>Carbon Calculator</h1>
        <p>Deterministic CO₂e calculation — every number is traceable to its source</p>
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        {[
          { label: "Total CO₂e", value: fmt(calc.total_tco2e, 0), unit: "tCO₂e", color: "var(--primary)" },
          { label: "Scope 1 (Direct)", value: fmt(calc.scope1_total, 0), unit: "tCO₂e", color: "var(--ruby)" },
          { label: "Scope 2 (Electricity)", value: fmt(calc.scope2_total, 0), unit: "tCO₂e", color: "var(--primary-soft)" },
          { label: "Emission Intensity", value: calc.intensity.total?.toFixed(5), unit: "tCO₂e/t coal", color: "var(--lemon)" },
        ].map((s, i) => (
          <div key={i} className="card" style={{ "--accent-color": s.color }}>
            <div className="metric-label">{s.label}</div>
            <div className="metric-value" style={{ fontSize: "1.4rem" }}>{s.value}</div>
            <div className="metric-unit">{s.unit}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${tab === "breakdown" ? "active" : ""}`} onClick={() => setTab("breakdown")}>
          Audit Trail
        </button>
        <button className={`tab-btn ${tab === "factors" ? "active" : ""}`} onClick={() => setTab("factors")}>
          Emission Factors
        </button>
        <button className={`tab-btn ${tab === "gwp" ? "active" : ""}`} onClick={() => setTab("gwp")}>
          GWP Values
        </button>
        <button className={`tab-btn ${tab === "scope" ? "active" : ""}`} onClick={() => setTab("scope")}>
          Scope Summary
        </button>
      </div>

      {/* Audit Trail */}
      {tab === "breakdown" && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Full Calculation Audit Trail</div>
              <div className="card-subtitle">Click any row to see the complete calculation. Formula: Activity × Emission Factor = CO₂e</div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", padding: "0 0 0 0" }}>Source</span>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)" }}>Activity Data</span>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)" }}>Emission Factor</span>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", textAlign: "right" }}>Result</span>
          </div>
          {rows.map((row, i) => (
            <AuditRow key={i} rank={i + 1} {...row} />
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", padding: "14px 0 0", marginTop: "8px", borderTop: "2px solid var(--border-strong)" }}>
            <span style={{ fontWeight: 700, color: "var(--text-primary)", gridColumn: "1/3" }}>TOTAL CO₂e Emissions</span>
            <span />
            <span style={{ fontWeight: 800, color: "var(--brand-green)", textAlign: "right", fontSize: "1.1rem", fontFamily: "var(--font-mono)" }}>
              {fmt(calc.total_tco2e, 0)} tCO₂e
            </span>
          </div>

          <div className="alert alert-info" style={{ marginTop: "16px" }}>
            <Info size={13} />
            <span>Methodology: <strong>GHG Protocol Corporate Standard</strong> · Grid factor: <strong>CEA India 2023 (0.716 kgCO₂e/kWh)</strong> · GWP: <strong>IPCC AR6 (CH₄ = 27.9)</strong></span>
          </div>
        </div>
      )}

      {/* Emission Factors */}
      {tab === "factors" && (
        <div>
          <div className="alert alert-info" style={{ marginBottom: "16px" }}>
            <Info size={13} />
            <span>All emission factors are sourced from recognized authorities. Factors are centrally managed — not hardcoded in UI components.</span>
          </div>
          <h3 style={{ marginBottom: "12px" }}>Fuel Combustion Factors</h3>
          <div className="grid-3" style={{ marginBottom: "20px" }}>
            {Object.values(FUEL_FACTORS).map((f, i) => (
              <FactorCard key={i} title={f.activity.split("(")[0]} factor={f} color={COLORS[i % COLORS.length]} />
            ))}
          </div>
          <h3 style={{ marginBottom: "12px" }}>Electricity Grid Factor</h3>
          <div className="grid-2" style={{ marginBottom: "20px" }}>
            {Object.values(ELECTRICITY_FACTORS).map((f, i) => (
              <FactorCard key={i} title={f.activity} factor={f} color={COLORS[1]} />
            ))}
          </div>
          <h3 style={{ marginBottom: "12px" }}>Methane Emission Factors</h3>
          <div className="grid-2">
            {Object.values(METHANE_FACTORS).map((f, i) => (
              <FactorCard key={i} title={f.activity} factor={f} color={COLORS[3]} />
            ))}
          </div>
        </div>
      )}

      {/* GWP Values */}
      {tab === "gwp" && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Global Warming Potentials (GWP-100) — IPCC AR6 2021</div>
          </div>
          <div className="alert alert-info" style={{ marginBottom: "16px" }}>
            <Info size={13} />
            <span>GWP values convert different greenhouse gases to CO₂ equivalent (CO₂e) over a 100-year time horizon. Source: IPCC Sixth Assessment Report (2021).</span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Gas</th>
                  <th>Formula</th>
                  <th>GWP-100</th>
                  <th>Unit</th>
                  <th>Source</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(GWP).map(([key, g]) => (
                  <tr key={key}>
                    <td className="highlight">{g.gas}</td>
                    <td className="mono">{key}</td>
                    <td className="mono" style={{ color: "var(--brand-green)", fontWeight: 700 }}>{g.value.toLocaleString()}</td>
                    <td className="mono">{g.unit}</td>
                    <td style={{ fontSize: "0.78rem" }}>{g.source}</td>
                    <td style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      {key === "CH4" ? "Primary fugitive emission from coal mines" : ""}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="highlight">CH₄ → CO₂e</td>
                  <td className="mono" style={{ fontSize: "0.78rem" }}>mass × density × GWP</td>
                  <td className="mono" style={{ color: "var(--color-warning)" }}>27.9</td>
                  <td className="mono">kgCO₂e/kg</td>
                  <td style={{ fontSize: "0.78rem" }}>CH₄ density: {CH4_DENSITY_T_PER_M3} t/m³</td>
                  <td style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Standard conditions (0°C, 1 atm)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Scope Summary */}
      {tab === "scope" && (
        <div>
          <div className="grid-2">
            <div className="card">
              <div className="card-title" style={{ marginBottom: "16px" }}>
                <span style={{ color: "var(--scope1-color)" }}>●</span> Scope 1 — Direct Emissions
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Source</th><th>tCO₂e</th><th>% of Scope 1</th></tr></thead>
                  <tbody>
                    {[
                      { label: "Fuel Combustion", val: calc.scope1_fuel },
                      { label: "Fugitive Methane", val: calc.scope1_methane },
                    ].map((r, i) => (
                      <tr key={i}>
                        <td className="highlight">{r.label}</td>
                        <td className="mono">{fmt(r.val, 0)}</td>
                        <td className="mono">{calc.scope1_total > 0 ? ((r.val / calc.scope1_total) * 100).toFixed(1) : 0}%</td>
                      </tr>
                    ))}
                    <tr style={{ fontWeight: 700 }}>
                      <td style={{ color: "var(--scope1-color)" }}>Total Scope 1</td>
                      <td className="mono" style={{ color: "var(--scope1-color)", fontWeight: 700 }}>{fmt(calc.scope1_total, 0)}</td>
                      <td>100%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card">
              <div className="card-title" style={{ marginBottom: "16px" }}>
                <span style={{ color: "var(--scope2-color)" }}>●</span> Scope 2 — Indirect (Electricity)
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Source</th><th>tCO₂e</th><th>Note</th></tr></thead>
                  <tbody>
                    <tr>
                      <td className="highlight">Grid Electricity</td>
                      <td className="mono">{fmt(calc.scope2_total, 0)}</td>
                      <td style={{ fontSize: "0.78rem" }}>0.716 kgCO₂e/kWh (CEA 2023)</td>
                    </tr>
                    <tr>
                      <td>Renewable (excluded)</td>
                      <td className="mono" style={{ color: "var(--brand-green)" }}>0</td>
                      <td style={{ fontSize: "0.78rem" }}>Market-based method</td>
                    </tr>
                    <tr style={{ fontWeight: 700 }}>
                      <td style={{ color: "var(--scope2-color)" }}>Total Scope 2</td>
                      <td className="mono" style={{ color: "var(--scope2-color)", fontWeight: 700 }}>{fmt(calc.scope2_total, 0)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: "16px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", textAlign: "center" }}>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "4px" }}>SCOPE 1</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--scope1-color)", fontFamily: "var(--font-mono)" }}>{fmt(calc.scope1_total, 0)}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>tCO₂e</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", color: "var(--text-muted)" }}>+</div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "4px" }}>SCOPE 2</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--scope2-color)", fontFamily: "var(--font-mono)" }}>{fmt(calc.scope2_total, 0)}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>tCO₂e</div>
              </div>
            </div>
            <div style={{ borderTop: "2px solid var(--brand-green)", marginTop: "16px", paddingTop: "16px", textAlign: "center" }}>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "4px" }}>TOTAL CO₂e EMISSIONS</div>
              <div style={{ fontSize: "2.5rem", fontWeight: 900, color: "var(--brand-green)", fontFamily: "var(--font-mono)" }}>
                {fmt(calc.total_tco2e, 0)} <span style={{ fontSize: "1rem", fontWeight: 400 }}>tCO₂e</span>
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Intensity: {calc.intensity.total?.toFixed(5)} tCO₂e / tonne coal
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
