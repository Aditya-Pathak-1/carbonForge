import React, { useState } from "react";
import { useActiveMine, useStore } from "../store/store.jsx";
import { FUEL_FACTORS, ELECTRICITY_FACTORS, METHANE_FACTORS, GWP } from "../data/emissionFactors.js";
import { DISCLAIMER } from "../data/emissionFactors.js";
import { FileText, Download, Printer, CheckCircle, Info } from "lucide-react";

function fmt(n, d = 0) {
  if (n == null) return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: "24px" }}>
      <h3 style={{ marginBottom: "12px", color: "var(--text-primary)", borderBottom: "1px solid var(--border)", paddingBottom: "8px" }}>{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value, unit, bold }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
      <span style={{ color: "var(--text-secondary)", fontSize: "0.855rem" }}>{label}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontWeight: bold ? 700 : 400, color: bold ? "var(--text-primary)" : "var(--text-secondary)", fontSize: "0.855rem" }}>
        {value} {unit && <span style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{unit}</span>}
      </span>
    </div>
  );
}

export default function Reports() {
  const { mine, calc, historical } = useActiveMine();
  const [generated, setGenerated] = useState(false);
  const today = new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Reports</h1><p>Generate downloadable emission reports</p></div>
        <div className="empty-state card">
          <FileText size={40} />
          <h3>No Data Available</h3>
          <p>Load demo data or enter mine data to generate a report.</p>
        </div>
      </div>
    );
  }

  const printReport = () => {
    setGenerated(true);
    setTimeout(() => window.print(), 300);
  };

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Emission Report</h1>
          <p>GHG Protocol compliant carbon footprint report — {mine.name}</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary" onClick={() => setGenerated(true)}>
            <CheckCircle size={14} /> Preview Report
          </button>
          <button className="btn btn-primary" onClick={printReport}>
            <Printer size={14} /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Report content */}
      <div className="card" id="report-content">
        {/* Header */}
        <div style={{ textAlign: "center", padding: "24px 0 16px", borderBottom: "2px solid var(--primary)", marginBottom: "24px" }}>
          <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--primary)", letterSpacing: "0.05em", marginBottom: "4px" }}>
            🏭 CARBONFORGE
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--ink-mute)", marginBottom: "16px" }}>
            Coal Mine Carbon Intelligence Platform · SIH 2026
          </div>
          <h2 style={{ fontSize: "1.4rem", marginBottom: "4px" }}>Greenhouse Gas Emissions Report</h2>
          <div style={{ fontSize: "0.875rem", color: "var(--ink-secondary)" }}>
            {mine.name} · Reporting Year: {mine.year} · Generated: {today}
          </div>
          <div style={{ marginTop: "12px", display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
            <span className="badge badge-green">GHG Protocol Corporate Standard</span>
            <span className="badge badge-blue">IPCC AR6 GWP-100</span>
            <span className="badge badge-yellow">CEA India 2023 Grid Factor</span>
          </div>
        </div>

        <Section title="1. Mine Information">
          <Row label="Mine Name" value={mine.name} bold />
          <Row label="Location" value={mine.location || "—"} />
          <Row label="Mine Type" value={mine.mine_type === "underground" ? "Underground" : "Surface / Opencast"} />
          <Row label="Reporting Year" value={mine.year} />
          <Row label="Coal Production" value={fmt(mine.coal_production_tonnes)} unit="tonnes/year" />
          <Row label="Number of Vehicles" value={mine.vehicles_count || "—"} />
        </Section>

        <Section title="2. Summary — Total GHG Emissions">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "12px", marginBottom: "16px" }}>
            {[
              { label: "Total CO₂e", value: fmt(calc.total_tco2e), unit: "tCO₂e", color: "var(--primary)" },
              { label: "Scope 1 (Direct)", value: fmt(calc.scope1_total), unit: "tCO₂e", color: "var(--ruby)" },
              { label: "Scope 2 (Electricity)", value: fmt(calc.scope2_total), unit: "tCO₂e", color: "var(--primary-soft)" },
            ].map((m, i) => (
              <div key={i} style={{ background: "var(--canvas-soft)", borderRadius: "8px", padding: "16px", textAlign: "center", border: `1px solid ${m.color}30` }}>
                <div style={{ fontSize: "0.72rem", color: "var(--ink-mute)", marginBottom: "4px" }}>{m.label}</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: m.color, fontFamily: "var(--font-mono)" }}>{m.value}</div>
                <div style={{ fontSize: "0.72rem", color: "var(--ink-mute)" }}>{m.unit}</div>
              </div>
            ))}
          </div>
          <Row label="Emission Intensity" value={calc.intensity.total?.toFixed(5)} unit="tCO₂e / tonne coal" bold />
          <Row label="Renewable Energy %" value={`${calc.renewable_pct}%`} unit="of total electricity" />
          <Row label="Methodology" value="GHG Protocol Corporate Standard + IPCC AR6" />
          <Row label="Grid Factor (Scope 2)" value={ELECTRICITY_FACTORS.indiaGrid.factor} unit="kgCO₂e/kWh (CEA India 2023)" />
        </Section>

        <Section title="3. Activity Data & Emission Calculations">
          <div className="alert alert-info" style={{ marginBottom: "12px", fontSize: "0.78rem" }}>
            <Info size={12} />
            <span>Formula: <strong>Emissions = Activity Data × Emission Factor</strong>. All factors from centralized database.</span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Scope</th>
                  <th>Activity</th>
                  <th>Emission Factor</th>
                  <th>Source</th>
                  <th>Result (tCO₂e)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  calc.breakdowns.diesel && {
                    source: "Diesel Combustion",
                    scope: 1,
                    activity: `${fmt(mine.diesel_litres, 0)} L`,
                    factor: `${FUEL_FACTORS.diesel.factor} ${FUEL_FACTORS.diesel.unit}`,
                    src: "GHG Protocol 2023",
                    result: calc.breakdowns.diesel.result_tco2e,
                  },
                  calc.breakdowns.petrol?.result_tco2e > 0 && {
                    source: "Petrol",
                    scope: 1,
                    activity: `${fmt(mine.petrol_litres, 0)} L`,
                    factor: `${FUEL_FACTORS.petrol.factor} ${FUEL_FACTORS.petrol.unit}`,
                    src: "GHG Protocol 2023",
                    result: calc.breakdowns.petrol.result_tco2e,
                  },
                  calc.breakdowns.natural_gas?.result_tco2e > 0 && {
                    source: "Natural Gas",
                    scope: 1,
                    activity: `${fmt(mine.natural_gas_m3, 0)} m³`,
                    factor: `${FUEL_FACTORS.naturalGas.factor} ${FUEL_FACTORS.naturalGas.unit}`,
                    src: "GHG Protocol 2023",
                    result: calc.breakdowns.natural_gas.result_tco2e,
                  },
                  calc.breakdowns.methane && {
                    source: "Fugitive Methane",
                    scope: 1,
                    activity: `${fmt(calc.breakdowns.methane.methane_m3, 0)} m³ CH₄`,
                    factor: `GWP=${GWP.CH4.value} (IPCC AR6)`,
                    src: "IPCC AR6 (2021)",
                    result: calc.breakdowns.methane.result_tco2e,
                  },
                  calc.breakdowns.electricity && {
                    source: "Grid Electricity",
                    scope: 2,
                    activity: `${fmt(calc.breakdowns.electricity.grid_kwh, 0)} kWh`,
                    factor: `${ELECTRICITY_FACTORS.indiaGrid.factor} ${ELECTRICITY_FACTORS.indiaGrid.unit}`,
                    src: "CEA India 2023",
                    result: calc.breakdowns.electricity.result_tco2e,
                  },
                ].filter(Boolean).map((r, i) => (
                  <tr key={i}>
                    <td className="highlight">{r.source}</td>
                    <td><span className={`badge ${r.scope === 1 ? "badge-orange" : "badge-blue"}`} style={{ fontSize: "0.65rem" }}>Scope {r.scope}</span></td>
                    <td className="mono" style={{ fontSize: "0.78rem" }}>{r.activity}</td>
                    <td className="mono" style={{ fontSize: "0.75rem", color: "var(--color-info)" }}>{r.factor}</td>
                    <td style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{r.src}</td>
                    <td className="mono" style={{ fontWeight: 700, color: "var(--brand-green)" }}>{fmt(r.result)}</td>
                  </tr>
                ))}
                <tr style={{ background: "rgba(34,197,94,0.05)" }}>
                  <td style={{ fontWeight: 800, color: "var(--text-primary)" }} colSpan={5}>TOTAL CO₂e</td>
                  <td className="mono" style={{ fontWeight: 900, color: "var(--brand-green)", fontSize: "1rem" }}>{fmt(calc.total_tco2e)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="4. Hotspot Analysis">
          {calc.hotspots.map((h, i) => (
            <Row
              key={i}
              label={`#${i+1} ${h.name} (Scope ${h.scope})`}
              value={`${fmt(h.tco2e)} tCO₂e (${h.pct}%)`}
              bold={i === 0}
            />
          ))}
        </Section>

        <Section title="5. Emission Intensity">
          <Row label="Total Intensity" value={calc.intensity.total?.toFixed(5)} unit="tCO₂e / tonne coal" bold />
          <Row label="Diesel Intensity" value={calc.intensity.diesel?.toFixed(5)} unit="tCO₂e / tonne coal" />
          <Row label="Electricity Intensity" value={calc.intensity.electricity?.toFixed(5)} unit="tCO₂e / tonne coal" />
          <Row label="Methane Intensity" value={calc.intensity.methane?.toFixed(5)} unit="tCO₂e / tonne coal" />
        </Section>

        <Section title="6. Data Quality & Methodology">
          <Row label="GWP Methodology" value="IPCC AR6 (2021) — GWP-100" />
          <Row label="CH₄ GWP" value={GWP.CH4.value} unit="kgCO₂e/kg" />
          <Row label="Diesel Factor" value={FUEL_FACTORS.diesel.factor} unit="kgCO₂e/L (GHG Protocol 2023)" />
          <Row label="Grid Factor" value={ELECTRICITY_FACTORS.indiaGrid.factor} unit="kgCO₂e/kWh (CEA India 2023)" />
          <Row label="Methane Estimation" value={mine.methane_measured ? "Directly measured" : "IPCC 2006 default factor"} />
          <Row label="Scope 2 Method" value="Location-based (national grid average)" />
          <Row label="Calculation Engine" value="CarbonForge Deterministic Calculator v1.0" />
          <Row label="Report Generated" value={today} />
        </Section>

        {/* Disclaimer */}
        <div className="alert alert-warning" style={{ marginTop: "8px", fontSize: "0.75rem" }}>
          <Info size={12} />
          <div>
            <strong>Disclaimer: </strong>{DISCLAIMER.factors} {DISCLAIMER.benchmarks}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "24px", fontSize: "0.72rem", color: "var(--text-muted)" }}>
          Generated by CarbonForge · Carbon Intelligence for Indian Coal Mines · Smart India Hackathon 2026
        </div>
      </div>
    </div>
  );
}
