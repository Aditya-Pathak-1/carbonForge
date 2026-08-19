import React from "react";
import { Settings as SettingsIcon, Info, Database, BookOpen } from "lucide-react";
import { FUEL_FACTORS, ELECTRICITY_FACTORS, METHANE_FACTORS, GWP, DISCLAIMER } from "../data/emissionFactors.js";
import { useStore } from "../store/store.jsx";

export default function Settings() {
  const { state, dispatch } = useStore();

  const clearData = () => {
    if (window.confirm("Clear all mine data? This cannot be undone.")) {
      localStorage.removeItem("carbonforge_state_v2");
      window.location.reload();
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Settings & Configuration</h1>
        <p>System configuration, emission factor library, and data management</p>
      </div>

      {/* System Info */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div className="card-title"><SettingsIcon size={15} /> System Information</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {[
            { label: "Application", value: "CarbonForge v1.0" },
            { label: "Event", value: "Smart India Hackathon 2026" },
            { label: "GWP Methodology", value: "IPCC AR6 (2021) — GWP-100" },
            { label: "GHG Protocol Version", value: "2023 Cross-Sector Tools" },
            { label: "Grid Factor Source", value: "CEA India 2023 (Version 18.0)" },
            { label: "Mines Loaded", value: `${state.mines.length}` },
            { label: "Data Storage", value: "Browser localStorage" },
            { label: "Calculation Engine", value: "Deterministic (no AI)" },
          ].map((item, i) => (
            <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.855rem" }}>{item.label}</span>
              <span style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.855rem" }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Emission Factor Library */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div className="card-title"><Database size={15} /> Active Emission Factor Library</div>
        </div>
        <div className="alert alert-info" style={{ marginBottom: "16px" }}>
          <Info size={13} />
          <span>All emission factors are centralized in <strong>/src/data/emissionFactors.js</strong>. They are NOT scattered throughout the codebase.</span>
        </div>

        <h4 style={{ marginBottom: "10px" }}>Fuel Combustion Factors</h4>
        <div className="table-wrapper" style={{ marginBottom: "16px" }}>
          <table>
            <thead><tr><th>Fuel</th><th>Factor</th><th>Unit</th><th>Year</th><th>Source</th></tr></thead>
            <tbody>
              {Object.values(FUEL_FACTORS).map((f, i) => (
                <tr key={i}>
                  <td className="highlight">{f.id}</td>
                  <td className="mono" style={{ color: "var(--brand-green)", fontWeight: 600 }}>{f.factor}</td>
                  <td className="mono">{f.unit}</td>
                  <td className="mono">{f.year}</td>
                  <td style={{ fontSize: "0.75rem" }}>{f.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 style={{ marginBottom: "10px" }}>Electricity Grid Factors</h4>
        <div className="table-wrapper" style={{ marginBottom: "16px" }}>
          <table>
            <thead><tr><th>Source</th><th>Factor</th><th>Unit</th><th>Year</th><th>Source</th></tr></thead>
            <tbody>
              {Object.values(ELECTRICITY_FACTORS).map((f, i) => (
                <tr key={i}>
                  <td className="highlight">{f.id}</td>
                  <td className="mono" style={{ color: "#3b82f6", fontWeight: 600 }}>{f.factor}</td>
                  <td className="mono">{f.unit}</td>
                  <td className="mono">{f.year}</td>
                  <td style={{ fontSize: "0.75rem" }}>{f.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 style={{ marginBottom: "10px" }}>Methane Factors</h4>
        <div className="table-wrapper" style={{ marginBottom: "16px" }}>
          <table>
            <thead><tr><th>Mine Type</th><th>Factor</th><th>Unit</th><th>Source</th></tr></thead>
            <tbody>
              {Object.values(METHANE_FACTORS).map((f, i) => (
                <tr key={i}>
                  <td className="highlight">{f.id}</td>
                  <td className="mono" style={{ color: "#f97316", fontWeight: 600 }}>{f.factor}</td>
                  <td className="mono">{f.unit}</td>
                  <td style={{ fontSize: "0.75rem" }}>{f.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 style={{ marginBottom: "10px" }}>GWP Values (IPCC AR6)</h4>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Gas</th><th>GWP-100</th><th>Source</th></tr></thead>
            <tbody>
              {Object.entries(GWP).map(([key, g]) => (
                <tr key={key}>
                  <td className="highlight">{g.gas} ({key})</td>
                  <td className="mono" style={{ color: "var(--brand-green)", fontWeight: 700 }}>{g.value.toLocaleString()}</td>
                  <td style={{ fontSize: "0.75rem" }}>{g.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclaimers */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div className="card-title"><BookOpen size={15} /> Disclaimers</div>
        </div>
        <div className="alert alert-warning" style={{ marginBottom: "10px" }}>
          <Info size={13} />
          <span>{DISCLAIMER.benchmarks}</span>
        </div>
        <div className="alert alert-info">
          <Info size={13} />
          <span>{DISCLAIMER.factors}</span>
        </div>
      </div>

      {/* Data Management */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Data Management</div>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button className="btn btn-secondary" onClick={() => dispatch({ type: "LOAD_DEMO" })}>
            Reload Demo Mine
          </button>
          <button className="btn btn-danger" onClick={clearData}>
            Clear All Data
          </button>
        </div>
        <div style={{ marginTop: "12px", fontSize: "0.78rem", color: "var(--text-muted)" }}>
          Data is stored in your browser's localStorage. It persists across page refreshes but is cleared when you clear browser data.
        </div>
      </div>
    </div>
  );
}
