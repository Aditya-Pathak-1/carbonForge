import React, { useState } from "react";
import { useActiveMine } from "../store/store.jsx";
import { optimizeActions } from "../engine/calculator.js";
import { OPTIMIZATION_ACTIONS } from "../data/demoData.js";
import { Target, CheckCircle, IndianRupee, Clock, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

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
          <span className="ct-label" style={{ color: p.color }}>{p.name}</span>
          <span className="ct-val">{fmt(p.value, 0)}</span>
        </div>
      ))}
    </div>
  );
}

const CATEGORY_COLORS = {
  operational: "var(--primary)",
  technology: "var(--primary-soft)",
  renewable: "var(--lemon)",
  efficiency: "var(--primary-deep)",
  methane: "var(--ruby)",
};

export default function Optimization() {
  const { mine, calc } = useActiveMine();
  const [budget, setBudget] = useState(50);
  const [result, setResult] = useState(null);

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header"><h1>Optimization Engine</h1><p>Best combination of interventions within your budget</p></div>
        <div className="empty-state card">
          <Target size={40} />
          <h3>No Data Available</h3>
          <p>Load demo data to use the optimization engine.</p>
        </div>
      </div>
    );
  }

  const runOptimization = () => {
    const r = optimizeActions(calc, budget, OPTIMIZATION_ACTIONS);
    setResult(r);
  };

  const chartData = result?.selected_actions.map(a => ({
    name: a.name.split("(")[0].trim(),
    reduction: a.reduction_tco2e,
    cost: a.cost_lakhs,
  })) || [];

  return (
    <div>
      <div className="page-header">
        <h1>Optimization Engine</h1>
        <p>Greedy knapsack optimization — maximize emission reduction within your budget</p>
      </div>

      {/* Budget Input */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <h3 style={{ marginBottom: "16px" }}>Budget & Constraints</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", alignItems: "end" }}>
          <div className="form-group">
            <label className="form-label">Available Budget (₹ Lakhs)</label>
            <input
              type="number"
              className="form-input"
              value={budget}
              min={5}
              max={1000}
              step={5}
              onChange={e => setBudget(Number(e.target.value))}
            />
            <span className="form-hint">Enter budget in Indian Rupees Lakhs</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Quick select:</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[20, 50, 100, 200, 500].map(b => (
                <button
                  key={b}
                  className={`btn btn-sm ${budget === b ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setBudget(b)}
                >₹{b}L</button>
              ))}
            </div>
          </div>
          <div>
            <button className="btn btn-primary btn-lg" onClick={runOptimization} style={{ width: "100%" }}>
              <Target size={16} /> Find Optimal Combination
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <>
          {/* Summary */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "16px" }}>
            {[
              { label: "Budget Used", value: `₹${fmt(result.total_cost_lakhs)}L`, unit: `of ₹${fmt(result.budget_lakhs)}L`, color: "var(--primary)" },
              { label: "CO₂e Reduction", value: fmt(result.total_reduction_tco2e), unit: "tCO₂e/year", color: "var(--primary-soft)" },
              { label: "Reduction %", value: `${result.reduction_pct}%`, unit: "of total emissions", color: "var(--primary-deep)" },
              { label: "New Emissions", value: fmt(result.new_total_tco2e), unit: "tCO₂e/year", color: "var(--lemon)" },
            ].map((m, i) => (
              <div key={i} className="card" style={{ "--accent-color": m.color }}>
                <div className="metric-label">{m.label}</div>
                <div className="metric-value" style={{ fontSize: "1.4rem" }}>{m.value}</div>
                <div className="metric-unit">{m.unit}</div>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ marginBottom: "16px" }}>
            {/* Selected actions */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <CheckCircle size={16} style={{ color: "var(--primary)" }} />
                  Recommended Actions ({result.selected_actions.length})
                </div>
                <span className="badge badge-green">Within Budget</span>
              </div>
              {result.selected_actions.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.855rem" }}>No actions feasible within this budget. Increase budget.</p>
              ) : (
                result.selected_actions.map((a, i) => (
                  <div key={i} style={{ padding: "12px 0", borderBottom: i < result.selected_actions.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <span style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.875rem" }}>{a.name}</span>
                      <span className="badge" style={{ background: CATEGORY_COLORS[a.category] + "20", color: CATEGORY_COLORS[a.category], borderColor: CATEGORY_COLORS[a.category] + "40" }}>
                        {a.category}
                      </span>
                    </div>
                    <p style={{ fontSize: "0.78rem", margin: "0 0 8px" }}>{a.description}</p>
                    <div style={{ display: "flex", gap: "16px", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <IndianRupee size={11} /> ₹{a.cost_lakhs}L cost
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <TrendingDown size={11} style={{ color: "var(--brand-green)" }} />
                        <span style={{ color: "var(--brand-green)", fontWeight: 600 }}>{fmt(a.reduction_tco2e)} tCO₂e</span>
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <Clock size={11} /> {a.implementation_months}mo
                      </span>
                    </div>
                    <div style={{ marginTop: "6px", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      Efficiency: {fmt(a.reduction_per_lakh, 1)} tCO₂e per ₹lakh
                    </div>
                  </div>
                ))
              )}

              <div style={{ borderTop: "2px solid var(--brand-green)", marginTop: "12px", paddingTop: "12px", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700 }}>Total</span>
                <span>
                  <span style={{ color: "var(--brand-green)", fontWeight: 700, fontFamily: "var(--font-mono)" }}>
                    {fmt(result.total_reduction_tco2e)} tCO₂e
                  </span>
                  {" "}<span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>@ ₹{result.total_cost_lakhs}L</span>
                </span>
              </div>
            </div>

            {/* Chart */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">Reduction by Action (tCO₂e/year)</div>
              </div>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} width={120} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="reduction" name="CO₂e Reduction" radius={[0, 4, 4, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={Object.values(CATEGORY_COLORS)[i % 5]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <p style={{ color: "var(--text-muted)", textAlign: "center" }}>No actions selected</p>}
            </div>
          </div>

          {/* All Actions Table */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">All Available Actions — Ranked by Efficiency</div>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Category</th>
                    <th>Cost (₹L)</th>
                    <th>CO₂e Reduction (t)</th>
                    <th>Efficiency (t/₹L)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.all_actions
                    .sort((a, b) => b.reduction_per_lakh - a.reduction_per_lakh)
                    .map((a, i) => {
                      const selected = result.selected_actions.some(s => s.id === a.id);
                      return (
                        <tr key={i} style={{ opacity: selected ? 1 : 0.6 }}>
                          <td className="highlight">{a.name}</td>
                          <td>
                            <span className="badge" style={{
                              background: CATEGORY_COLORS[a.category] + "20",
                              color: CATEGORY_COLORS[a.category],
                              borderColor: CATEGORY_COLORS[a.category] + "40"
                            }}>{a.category}</span>
                          </td>
                          <td className="mono">₹{a.cost_lakhs}L</td>
                          <td className="mono" style={{ color: "var(--brand-green)" }}>{fmt(a.reduction_tco2e)}</td>
                          <td className="mono">{fmt(a.reduction_per_lakh, 1)}</td>
                          <td>
                            {selected
                              ? <span className="badge badge-green">✓ Selected</span>
                              : a.cost_lakhs > budget
                                ? <span className="badge badge-red">Over budget</span>
                                : <span className="badge badge-gray">Not selected</span>
                            }
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
