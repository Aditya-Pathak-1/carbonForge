import React from "react";
import { useStore, useActiveMine } from "../store/store.jsx";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine
} from "recharts";
import {
  TrendingUp, TrendingDown, Zap, Flame, Wind, Factory,
  Activity, Leaf, AlertTriangle, Info
} from "lucide-react";
import AIAssistant from "../components/AIAssistant.jsx";

const COLORS = ["#533afd", "#665efd", "#ea2261", "#f96bee", "#9b6829", "#1c1e54"];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="ct-title">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="ct-row">
          <span className="ct-label" style={{ color: p.color }}>{p.name}</span>
          <span className="ct-val">{typeof p.value === "number" ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  );
}

function fmt(n, d = 0) {
  if (n == null) return "—";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

function MetricCard({ label, value, unit, change, changeDir, accentColor, icon: Icon }) {
  return (
    <div className="metric-card" style={{ "--accent-color": accentColor }}>
      <div className="metric-label">
        {Icon && <Icon size={12} />}
        {label}
      </div>
      <div className="metric-value">{value}</div>
      {unit && <div className="metric-unit">{unit}</div>}
      {change != null && (
        <div className={`metric-change ${changeDir}`}>
          {changeDir === "up" ? <TrendingUp size={11} /> : changeDir === "down" ? <TrendingDown size={11} /> : null}
          {change}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { state, dispatch } = useStore();
  const { mine, calc, monthly, historical } = useActiveMine();

  const loadDemo = () => {
    dispatch({ type: "LOAD_DEMO" });
    dispatch({ type: "NOTIFY", payload: { type: "success", message: "Demo mine loaded!" } });
  };

  if (!mine || !calc) {
    return (
      <div>
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Carbon footprint overview for your coal mine</p>
        </div>
        <div className="card" style={{ textAlign: "center", padding: "60px 24px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🏭</div>
          <h2 style={{ marginBottom: "8px" }}>Welcome to CarbonForge</h2>
          <p style={{ marginBottom: "24px", maxWidth: "480px", margin: "0 auto 24px" }}>
            Carbon footprint quantification and neutrality planning for Indian coal mines.
            Load a demo mine to see a fully-populated dashboard instantly.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "20px" }}>
            <button className="btn btn-demo btn-lg" onClick={loadDemo}>
              <Zap size={16} /> Load Demo Mine
            </button>
            <a href="/mine-data" className="btn btn-secondary btn-lg">
              <Factory size={16} /> Enter Mine Data
            </a>
          </div>
          <div style={{ marginTop: "32px" }} className="alert alert-info">
            <Info size={14} />
            <span>Demo mine: <strong>Jharia Central Colliery</strong> — Underground mine, 18 lakh tonnes/year coal production, Jharkhand. All calculations use real emission factors (GHG Protocol, CEA India 2023, IPCC AR6).</span>
          </div>
        </div>
      </div>
    );
  }

  // Compute YoY change
  const prevCalcData = historical.find(h => h.year === mine.year - 1);
  const yoyChange = prevCalcData?.total_tco2e
    ? (((calc.total_tco2e - prevCalcData.total_tco2e) / prevCalcData.total_tco2e) * 100).toFixed(1)
    : null;

  // Scope data for pie
  const scopeData = [
    { name: "Scope 1", value: calc.scope1_total, color: "#ea2261" },
    { name: "Scope 2", value: calc.scope2_total, color: "#533afd" },
  ];

  // Hotspot pie
  const hotspotData = calc.hotspots.map((h, i) => ({
    name: h.name, value: h.tco2e, pct: h.pct, color: COLORS[i % COLORS.length]
  }));

  // Monthly chart data
  const monthlyChart = monthly.map(m => ({
    ...m,
    total: m.scope1 + m.scope2,
  }));

  // Historical + forecast for trend chart
  const trendData = historical.map(h => ({
    year: String(h.year),
    actual: h.total_tco2e,
  }));

  const intensityBenchmark = mine.mine_type === "underground" ? 0.30 : 0.08;

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>{mine.name}</h1>
          <p>{mine.location} · {mine.mine_type === "underground" ? "Underground Mine" : "Surface Mine"} · FY {mine.year}</p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span className="badge badge-green">
            <Leaf size={10} /> GHG Protocol Compliant
          </span>
          {mine.id === "demo-mine-001" && (
            <span className="badge badge-yellow">Demo Data</span>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metric-grid">
        <MetricCard
          label="Total CO₂e Emissions"
          value={fmt(calc.total_tco2e)}
          unit="tCO₂e / year"
          change={yoyChange != null ? `${Math.abs(yoyChange)}% YoY` : null}
          changeDir={yoyChange > 0 ? "up" : "down"}
          accentColor="var(--primary)"
          icon={Activity}
        />
        <MetricCard
          label="Scope 1 — Direct"
          value={fmt(calc.scope1_total)}
          unit="tCO₂e / year"
          accentColor="var(--ruby)"
          icon={Flame}
        />
        <MetricCard
          label="Scope 2 — Electricity"
          value={fmt(calc.scope2_total)}
          unit="tCO₂e / year"
          accentColor="var(--primary-soft)"
          icon={Zap}
        />
        <MetricCard
          label="Emission Intensity"
          value={calc.intensity.total != null ? calc.intensity.total.toFixed(4) : "—"}
          unit="tCO₂e / tonne coal"
          change={`Benchmark: ~${intensityBenchmark}`}
          changeDir={calc.intensity.total > intensityBenchmark ? "up" : "down"}
          accentColor="var(--lemon)"
          icon={TrendingUp}
        />
        <MetricCard
          label="Coal Production"
          value={fmt(mine.coal_production_tonnes)}
          unit="tonnes / year"
          accentColor="var(--brand-dark-900)"
          icon={Factory}
        />
        <MetricCard
          label="Diesel Consumed"
          value={fmt(mine.diesel_litres)}
          unit="litres / year"
          accentColor="var(--primary-soft)"
          icon={Flame}
        />
        <MetricCard
          label="Electricity Used"
          value={fmt(mine.electricity_kwh)}
          unit="kWh / year"
          accentColor="var(--primary-deep)"
          icon={Zap}
        />
        <MetricCard
          label="Methane Contribution"
          value={fmt(calc.scope1_methane)}
          unit="tCO₂e / year"
          accentColor="var(--ruby)"
          icon={Wind}
        />
        <MetricCard
          label="Renewable Energy"
          value={fmt(calc.renewable_pct, 1)}
          unit="% of electricity"
          accentColor="var(--primary)"
          icon={Leaf}
        />
        <MetricCard
          label="Methane Emitted"
          value={mine.methane_measured ? fmt(mine.methane_m3) : "Estimated"}
          unit={mine.methane_measured ? "m³ / year" : ""}
          change={mine.methane_measured ? "Directly measured" : "IPCC factor"}
          changeDir="neutral"
          accentColor="var(--lemon)"
          icon={Wind}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid-2" style={{ marginBottom: "16px" }}>
        {/* Monthly Emissions */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Monthly Emissions (FY {mine.year})</div>
              <div className="card-subtitle">Scope 1 + Scope 2 breakdown</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyChart} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#8b949e" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="scope1" stackId="a" fill="var(--ruby)" name="Scope 1" radius={[0,0,0,0]} />
              <Bar dataKey="scope2" stackId="a" fill="var(--primary)" name="Scope 2" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Emission Source Breakdown Pie */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Emission Source Breakdown</div>
              <div className="card-subtitle">By source category</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie
                  data={hotspotData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={2}
                >
                  {hotspotData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {hotspotData.map((h, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                  <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: h.color, flexShrink: 0 }} />
                  <span style={{ fontSize: "0.8rem", flex: 1, color: "var(--text-secondary)" }}>{h.name}</span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{h.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-2" style={{ marginBottom: "16px" }}>
        {/* Historical Trend */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Annual Emissions Trend</div>
              <div className="card-subtitle">Total tCO₂e over reporting years</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#8b949e" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#8b949e" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="actual"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#colorEmissions)"
                name="Total CO₂e (t)"
                dot={{ fill: "var(--primary)", r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Scope 1 vs Scope 2 */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Scope 1 vs Scope 2</div>
              <div className="card-subtitle">Direct vs indirect emissions</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "24px", alignItems: "center", marginTop: "12px" }}>
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={scopeData} cx="50%" cy="50%" outerRadius={60} dataKey="value" paddingAngle={3}>
                  {scopeData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {scopeData.map((s, i) => (
                <div key={i} style={{ marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "0.83rem", color: s.color, fontWeight: 600 }}>{s.name}</span>
                    <span style={{ fontSize: "0.83rem", fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>
                      {fmt(s.value)} t
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${((s.value / calc.total_tco2e) * 100).toFixed(1)}%`,
                        background: s.color,
                      }}
                    />
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "2px" }}>
                    {((s.value / calc.total_tco2e) * 100).toFixed(1)}% of total
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Intensity Chart + Hotspots */}
      <div className="grid-2" style={{ marginBottom: "16px" }}>
        {/* Emission Intensity */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Emission Intensity Breakdown</div>
              <div className="card-subtitle">tCO₂e per tonne of coal produced</div>
            </div>
          </div>
          <div style={{ marginTop: "8px" }}>
            {[
              { label: "Total Intensity", value: calc.intensity.total, color: "var(--primary)" },
              { label: "Diesel Intensity", value: calc.intensity.diesel, color: "var(--ruby)" },
              { label: "Electricity Intensity", value: calc.intensity.electricity, color: "var(--primary-soft)" },
              { label: "Methane Intensity", value: calc.intensity.methane, color: "var(--lemon)" },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{item.label}</span>
                  <span style={{ fontSize: "0.82rem", fontFamily: "var(--font-mono)", color: "var(--text-primary)", fontWeight: 600 }}>
                    {item.value != null ? item.value.toFixed(5) : "—"}
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, ((item.value || 0) / (calc.intensity.total || 1)) * 100)}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
            <div className="alert alert-info" style={{ marginTop: "12px", fontSize: "0.75rem" }}>
              <Info size={12} />
              <span>CarbonForge benchmark for {mine.mine_type} mines: ~{intensityBenchmark} tCO₂e/t coal. Not a government limit.</span>
            </div>
          </div>
        </div>

        {/* Top Hotspots */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Top Emission Hotspots</div>
              <div className="card-subtitle">Ranked by contribution</div>
            </div>
          </div>
          {calc.hotspots.map((h, i) => (
            <div key={i} className="hotspot-row">
              <div className="hotspot-rank">{i + 1}</div>
              <div className="hotspot-name" style={{ color: COLORS[i % COLORS.length] }}>{h.name}</div>
              <div className="hotspot-bar">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${h.pct}%`, background: COLORS[i % COLORS.length] }} />
                </div>
              </div>
              <div className="hotspot-pct">{h.pct}%</div>
              <div className="hotspot-val">{fmt(h.tco2e)} t</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Assistant */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">🤖 Carbon Intelligence Assistant</div>
            <div className="card-subtitle">Ask questions about your mine's carbon footprint</div>
          </div>
        </div>
        <AIAssistant mine={mine} calc={calc} />
      </div>
    </div>
  );
}
