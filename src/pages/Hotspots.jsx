import React from "react";
import { useActiveMine } from "../store/store.jsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Flame, TrendingUp, TrendingDown, Info, AlertTriangle } from "lucide-react";
import { PEER_MINES } from "../data/demoData.js";

const COLORS = ["#533afd", "#665efd", "#ea2261", "#f96bee", "#9b6829", "#1c1e54"];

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
        <div key={i} className="ct-row">
          <span className="ct-label">{p.name}</span>
          <span className="ct-val">{typeof p.value === "number" ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  );
}

const REDUCTION_SUGGESTIONS = {
  "Diesel": [
    "Implement GPS-based haul route optimization to reduce travel distance by 5–15%",
    "Introduce idle-stop policies for diesel vehicles — potential 5–10% reduction",
    "Upgrade to Euro IV/BS VI compliant engines on vehicle replacements",
    "Consider EV conversion for light utility vehicles",
    "Conduct fuel audit to identify leakage and inefficiency",
  ],
  "Methane": [
    "Install mine degasification / ventilation-air methane (VAM) capture systems",
    "Utilize captured methane for electricity generation or mine heating",
    "Enhanced coal mine methane (CMM) monitoring and reporting",
    "Explore flaring of unrecoverable methane (reduces GWP from 27.9 to 1)",
  ],
  "Electricity": [
    "Install rooftop / ground-mounted solar PV to reduce grid dependency",
    "Switch to Power Purchase Agreements (PPAs) for renewable electricity",
    "Upgrade mine ventilation systems to variable frequency drive (VFD) pumps",
    "LED lighting retrofit across mine surface infrastructure",
    "Energy management system (EMS) for peak load management",
  ],
  "Petrol": [
    "Transition light vehicles to CNG or electric",
    "Pool/optimize staff transport routes",
  ],
  "Natural Gas": [
    "Switch to biomass or renewable energy where possible",
    "Ensure proper combustion efficiency with regular maintenance",
  ],
  "LPG": [
    "Upgrade to more efficient cooking equipment",
    "Transition canteen operations to induction/electric",
  ],
};

export default function Hotspots() {
  const { mine, calc, historical } = useActiveMine();

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Hotspot Analysis</h1><p>Identify and rank top emission sources</p></div>
        <div className="empty-state card">
          <Flame size={40} />
          <h3>No Data Available</h3>
          <p>Load demo data or enter mine data to see hotspot analysis.</p>
        </div>
      </div>
    );
  }

  const hotspots = calc.hotspots;

  // Peer benchmarking
  const peerData = mine.id === "demo-mine-001"
    ? PEER_MINES
    : [];

  const myIntensity = calc.intensity.total;

  return (
    <div>
      <div className="page-header">
        <h1>Hotspot Analysis</h1>
        <p>Ranked emission sources with reduction opportunities — {mine.name}</p>
      </div>

      {/* Top Hotspot Alert */}
      {hotspots.length > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: "20px" }}>
          <AlertTriangle size={14} />
          <span>
            <strong>Primary Hotspot: {hotspots[0].name}</strong> — accounts for {hotspots[0].pct}% of total emissions ({fmt(hotspots[0].tco2e)} tCO₂e/year).
            Targeting this source offers the highest emission reduction potential.
          </span>
        </div>
      )}

      {/* Hotspot Ranked List */}
      <div className="grid-2" style={{ marginBottom: "16px" }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Emission Sources — Ranked</div>
          </div>
          {hotspots.map((h, i) => (
            <div key={i} className="hotspot-row">
              <div className="hotspot-rank" style={{
                background: i === 0 ? "rgba(239,68,68,0.2)" : "var(--bg-elevated)",
                color: i === 0 ? "#ef4444" : "var(--text-muted)",
                fontWeight: i === 0 ? 800 : 700,
              }}>{i + 1}</div>
              <div className="hotspot-name" style={{ color: COLORS[i % COLORS.length] }}>{h.name}</div>
              <div className="hotspot-bar">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${h.pct}%`, background: COLORS[i % COLORS.length] }} />
                </div>
              </div>
              <div className="hotspot-pct">{h.pct}%</div>
              <div className="hotspot-val">{fmt(h.tco2e)} t</div>
              <span className={`badge ${h.scope === 1 ? "badge-orange" : "badge-blue"}`} style={{ fontSize: "0.65rem" }}>S{h.scope}</span>
            </div>
          ))}
        </div>

        {/* Bar Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Hotspot Bar Chart (tCO₂e)</div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={hotspots}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: "#8b949e" }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="tco2e" name="tCO₂e" radius={[0, 4, 4, 0]}>
                {hotspots.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Reduction Suggestions per source */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div className="card-title">Reduction Opportunities by Hotspot</div>
        </div>
        <div style={{ display: "grid", gap: "16px" }}>
          {hotspots.map((h, i) => {
            const suggestions = REDUCTION_SUGGESTIONS[h.name] || [];
            return (
              <div key={i} style={{ borderBottom: i < hotspots.length - 1 ? "1px solid var(--border)" : "none", paddingBottom: i < hotspots.length - 1 ? "16px" : "0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                  <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>#{i+1} {h.name}</span>
                  <span className="badge badge-gray">{fmt(h.tco2e)} tCO₂e ({h.pct}%)</span>
                  <span className={`badge ${h.scope === 1 ? "badge-orange" : "badge-blue"}`}>Scope {h.scope}</span>
                </div>
                {suggestions.length > 0 ? (
                  <ul style={{ margin: "0 0 0 20px", padding: 0 }}>
                    {suggestions.map((s, j) => (
                      <li key={j} style={{ color: "var(--text-secondary)", fontSize: "0.855rem", marginBottom: "4px" }}>{s}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Consult process engineering for source-specific reduction options.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Benchmarking */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Benchmarking — Emission Intensity</div>
        </div>
        <div className="alert alert-info" style={{ marginBottom: "16px" }}>
          <Info size={13} />
          <span>
            <strong>Important:</strong> Performance categories below are CarbonForge internal classifications based on industry averages.
            They are <strong>NOT government-mandated regulatory limits</strong>.
            Source: CIL Sustainability Reports 2020-23 and IPCC sector data.
          </span>
        </div>
        {peerData.length > 0 && (
          <>
            <h4 style={{ marginBottom: "12px" }}>Peer Mine Comparison (Underground Mines)</h4>
            <div className="table-wrapper" style={{ marginBottom: "16px" }}>
              <table>
                <thead>
                  <tr>
                    <th>Mine</th>
                    <th>Type</th>
                    <th>Production (t)</th>
                    <th>Intensity (tCO₂e/t)</th>
                    <th>vs. This Mine</th>
                  </tr>
                </thead>
                <tbody>
                  {peerData.map((p, i) => (
                    <tr key={i}>
                      <td className="highlight">{p.name}</td>
                      <td><span className="badge badge-gray">{p.type}</span></td>
                      <td className="mono">{fmt(p.production, 0)}</td>
                      <td className="mono">{p.intensity.toFixed(4)}</td>
                      <td>
                        {myIntensity && (
                          myIntensity < p.intensity
                            ? <span style={{ color: "var(--color-success)", display: "flex", alignItems: "center", gap: "4px" }}><TrendingDown size={12} /> Better</span>
                            : <span style={{ color: "var(--color-danger)", display: "flex", alignItems: "center", gap: "4px" }}><TrendingUp size={12} /> Higher</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background: "rgba(34,197,94,0.06)" }}>
                    <td style={{ fontWeight: 700, color: "var(--brand-green)" }}>{mine.name} (This Mine)</td>
                    <td><span className="badge badge-green">{mine.mine_type}</span></td>
                    <td className="mono">{fmt(mine.coal_production_tonnes, 0)}</td>
                    <td className="mono" style={{ color: "var(--brand-green)", fontWeight: 700 }}>{myIntensity?.toFixed(4)}</td>
                    <td>—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
        <h4 style={{ marginBottom: "12px" }}>CarbonForge Performance Categories</h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
          {[
            { label: "Low", range: mine.mine_type === "underground" ? "< 0.20" : "< 0.05", color: "#22c55e", desc: "Well below industry average" },
            { label: "Moderate", range: mine.mine_type === "underground" ? "0.20–0.40" : "0.05–0.10", color: "#f59e0b", desc: "Around industry average" },
            { label: "High", range: mine.mine_type === "underground" ? "0.40–0.80" : "0.10–0.20", color: "#f97316", desc: "Above industry average" },
            { label: "Critical", range: mine.mine_type === "underground" ? "> 0.80" : "> 0.20", color: "#ef4444", desc: "Significantly above average" },
          ].map((cat, i) => (
            <div key={i} className="card" style={{ borderColor: cat.color + "40", textAlign: "center" }}>
              <div style={{ fontWeight: 700, color: cat.color, marginBottom: "4px" }}>{cat.label}</div>
              <div style={{ fontSize: "0.82rem", fontFamily: "var(--font-mono)", color: "var(--text-primary)", marginBottom: "4px" }}>{cat.range}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{cat.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
