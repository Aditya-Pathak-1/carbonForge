import React, { useState } from "react";
import { useActiveMine } from "../store/store.jsx";
import { forecastEmissions } from "../engine/calculator.js";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend
} from "recharts";
import { TrendingUp, Info, AlertTriangle } from "lucide-react";

function fmt(n, d = 0) {
  if (n == null) return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="ct-title">Year {label}</div>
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

export default function Forecast() {
  const { mine, calc, historical } = useActiveMine();
  const [periods, setPeriods] = useState(5);

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Emission Forecast</h1><p>Project future emissions based on historical trends</p></div>
        <div className="empty-state card">
          <TrendingUp size={40} />
          <h3>No Data Available</h3>
          <p>Load demo data to see emission forecasting.</p>
        </div>
      </div>
    );
  }

  // Fill in current year if null
  const histWithCurrent = historical.map(h =>
    h.total_tco2e == null ? { ...h, total_tco2e: calc.total_tco2e } : h
  );

  const forecast = forecastEmissions(histWithCurrent, periods);

  // Build combined chart data
  const chartData = [
    ...histWithCurrent.map(h => ({
      year: String(h.year),
      actual: h.total_tco2e,
      predicted: null,
      lower: null,
      upper: null,
      is_forecast: false,
    })),
    ...forecast.forecast.map(f => ({
      year: String(f.year),
      actual: null,
      predicted: f.predicted,
      lower: f.lower,
      upper: f.upper,
      is_forecast: true,
    })),
  ];

  // BAU change %
  const lastActual = histWithCurrent[histWithCurrent.length - 1]?.total_tco2e;
  const lastForecast = forecast.forecast[forecast.forecast.length - 1]?.predicted;
  const bauChange = lastActual && lastForecast
    ? (((lastForecast - lastActual) / lastActual) * 100).toFixed(1)
    : null;

  return (
    <div>
      <div className="page-header">
        <h1>Emission Forecast</h1>
        <p>Business-as-usual projection based on historical emissions data — {mine.name}</p>
      </div>

      {/* Method info */}
      <div className={`alert ${forecast.method === "flat_projection" ? "alert-warning" : "alert-info"}`} style={{ marginBottom: "20px" }}>
        {forecast.method === "flat_projection" ? <AlertTriangle size={14} /> : <Info size={14} />}
        <div>
          <strong>{forecast.method_label}</strong><br />
          {forecast.note}
        </div>
      </div>

      {/* Controls */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <div className="form-group" style={{ flexDirection: "row", alignItems: "center", gap: "10px" }}>
            <label className="form-label" style={{ margin: 0, whiteSpace: "nowrap" }}>Forecast Horizon:</label>
            <select
              className="form-select"
              style={{ width: "160px" }}
              value={periods}
              onChange={e => setPeriods(Number(e.target.value))}
            >
              <option value={3}>3 years</option>
              <option value={5}>5 years</option>
              <option value={10}>10 years</option>
            </select>
          </div>
          {forecast.slope != null && (
            <div className="badge badge-gray">
              Trend: {forecast.slope > 0 ? "+" : ""}{fmt(forecast.slope, 0)} tCO₂e/year
            </div>
          )}
          {bauChange && (
            <div className={`badge ${bauChange > 0 ? "badge-red" : "badge-green"}`}>
              BAU projection {periods}yr: {bauChange > 0 ? "+" : ""}{bauChange}%
            </div>
          )}
        </div>
      </div>

      {/* Main chart */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div className="card-header">
          <div>
            <div className="card-title">Emissions Forecast — Historical + Projection</div>
            <div className="card-subtitle">
              Shaded area = 90% confidence interval (±1.645σ)
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--lemon)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--lemon)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--lemon)" stopOpacity={0.1} />
                <stop offset="95%" stopColor="var(--lemon)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#8b949e" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: "0.8rem" }}
              formatter={(value) => <span style={{ color: "var(--text-secondary)" }}>{value}</span>}
            />
            {/* Confidence band */}
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill="url(#colorBand)"
              name="Upper CI"
              legendType="none"
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="none"
              fill="var(--canvas-soft)"
              name="Lower CI"
              legendType="none"
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="actual"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="url(#colorActual)"
              name="Historical (actual)"
              dot={{ fill: "var(--primary)", r: 4 }}
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="predicted"
              stroke="var(--lemon)"
              strokeWidth={2}
              strokeDasharray="6 3"
              fill="url(#colorForecast)"
              name="Forecast (BAU)"
              dot={{ fill: "var(--lemon)", r: 3 }}
              connectNulls
            />
            <ReferenceLine
              x={String(mine.year)}
              stroke="rgba(255,255,255,0.2)"
              strokeDasharray="4 2"
              label={{ value: "Current", fill: "#8b949e", fontSize: 10 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Forecast Values</div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Year</th>
                <th>Type</th>
                <th>Predicted (tCO₂e)</th>
                <th>Lower CI</th>
                <th>Upper CI</th>
                <th>vs Current Year</th>
              </tr>
            </thead>
            <tbody>
              {histWithCurrent.map((h, i) => (
                <tr key={"h" + i}>
                  <td className="highlight">{h.year}</td>
                  <td><span className="badge badge-green">Actual</span></td>
                  <td className="mono">{fmt(h.total_tco2e, 0)}</td>
                  <td className="mono" style={{ color: "var(--text-muted)" }}>—</td>
                  <td className="mono" style={{ color: "var(--text-muted)" }}>—</td>
                  <td style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                    {h.year === mine.year ? "Current" : ""}
                  </td>
                </tr>
              ))}
              {forecast.forecast.map((f, i) => {
                const pct = lastActual ? (((f.predicted - lastActual) / lastActual) * 100).toFixed(1) : null;
                return (
                  <tr key={"f" + i}>
                    <td className="highlight">{f.year}</td>
                    <td><span className="badge badge-yellow">Forecast</span></td>
                    <td className="mono" style={{ color: "#f59e0b", fontWeight: 600 }}>{fmt(f.predicted, 0)}</td>
                    <td className="mono" style={{ color: "var(--text-muted)" }}>{fmt(f.lower, 0)}</td>
                    <td className="mono" style={{ color: "var(--text-muted)" }}>{fmt(f.upper, 0)}</td>
                    <td>
                      {pct && (
                        <span style={{ color: pct > 0 ? "var(--color-danger)" : "var(--color-success)", fontSize: "0.78rem" }}>
                          {pct > 0 ? "+" : ""}{pct}%
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="alert alert-warning" style={{ marginTop: "16px", fontSize: "0.8rem" }}>
          <AlertTriangle size={13} />
          <span>
            <strong>Forecast disclaimer:</strong> This is a Business-As-Usual (BAU) projection using {forecast.method_label}.
            It assumes no change in operational practices. Actual emissions will differ based on production changes, new interventions, or policy changes.
            Use the <a href="/scenarios" style={{ color: "var(--brand-green)" }}>Scenario Simulator</a> to explore emission reduction pathways.
          </span>
        </div>
      </div>
    </div>
  );
}
