import React from "react";
import {
  BrowserRouter, Routes, Route, NavLink, useLocation, Navigate
} from "react-router-dom";
import { StoreProvider, useStore, useActiveMine } from "./store/store.jsx";

// Pages — App
import Dashboard        from "./pages/Dashboard.jsx";
import MineData         from "./pages/MineData.jsx";
import Calculator       from "./pages/Calculator.jsx";
import Hotspots         from "./pages/Hotspots.jsx";
import Forecast         from "./pages/Forecast.jsx";
import Scenarios        from "./pages/Scenarios.jsx";
import Optimization     from "./pages/Optimization.jsx";
import NeutralityPathway from "./pages/NeutralityPathway.jsx";
import Reports          from "./pages/Reports.jsx";
import Settings         from "./pages/Settings.jsx";
import UploadData       from "./pages/UploadData.jsx";

// Landing page
import LandingPage from "./pages/LandingPage.jsx";

// Icons
import {
  LayoutDashboard, Database, Calculator as CalcIcon, Flame,
  TrendingUp, GitBranch, Target, Leaf, FileText,
  Settings as SettingsIcon, Upload, ChevronRight, Zap, ArrowLeft
} from "lucide-react";

/* ── App nav items (under /app/*) ────────────────────────────────────────── */
const NAV_ITEMS = [
  { path: "/app",              label: "Dashboard",          icon: LayoutDashboard },
  { path: "/app/mine-data",    label: "Mine Data",          icon: Database },
  { path: "/app/upload",       label: "Upload Data",        icon: Upload },
  { path: "/app/calculator",   label: "Carbon Calculator",  icon: CalcIcon },
  { path: "/app/hotspots",     label: "Hotspot Analysis",   icon: Flame },
  { path: "/app/forecast",     label: "Emission Forecast",  icon: TrendingUp },
  { path: "/app/scenarios",    label: "Scenarios",          icon: GitBranch },
  { path: "/app/optimization", label: "Optimization",       icon: Target },
  { path: "/app/pathway",      label: "Neutrality Pathway", icon: Leaf },
  { path: "/app/reports",      label: "Reports",            icon: FileText },
  { path: "/app/settings",     label: "Settings",           icon: SettingsIcon },
];

/* ── Sidebar ─────────────────────────────────────────────────────────────── */
function Sidebar() {
  const location = useLocation();
  const { state, dispatch } = useStore();

  return (
    <nav className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🏭</div>
        <div className="logo-text">
          <span className="logo-name">CarbonForge</span>
          <span className="logo-tagline">Coal Mine Carbon Intelligence</span>
        </div>
      </div>

      {/* Back to landing */}
      <div style={{ padding: "12px 24px 0" }}>
        <NavLink
          to="/"
          style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            fontSize: "12px", color: "var(--ink-mute-2)", textDecoration: "none",
            transition: "color 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.color = "var(--on-primary)"}
          onMouseLeave={e => e.currentTarget.style.color = "var(--ink-mute-2)"}
        >
          <ArrowLeft size={12} /> Back to homepage
        </NavLink>
      </div>

      {/* Mine Selector */}
      <div className="sidebar-mine-selector">
        <div className="mine-label">Active Mine</div>
        {state.mines.length === 0 ? (
          <div style={{ color: "var(--ink-mute)", fontSize: "0.78rem" }}>
            No mine loaded
          </div>
        ) : (
          <select
            value={state.activeMineId || ""}
            onChange={e => dispatch({ type: "SET_ACTIVE_MINE", payload: e.target.value })}
          >
            {state.mines.map(m => (
              <option key={m.id} value={m.id}>{m.name} ({m.year})</option>
            ))}
          </select>
        )}
      </div>

      {/* Navigation */}
      <div className="sidebar-nav">
        <div className="nav-section-label">Analytics</div>
        {NAV_ITEMS.slice(0, 5).map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path ||
            (item.path === "/app" && location.pathname === "/app/");
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/app"}
              className={({ isActive: ia }) => `nav-item ${ia ? "active" : ""}`}
            >
              <Icon size={15} />
              {item.label}
            </NavLink>
          );
        })}

        <div className="nav-section-label">Planning</div>
        {NAV_ITEMS.slice(5, 9).map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={15} />
              {item.label}
            </NavLink>
          );
        })}

        <div className="nav-section-label">System</div>
        {NAV_ITEMS.slice(9).map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={15} />
              {item.label}
            </NavLink>
          );
        })}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div><span className="version">CarbonForge v1.0</span></div>
        <div>SIH 2026 — Carbon Intelligence</div>
        <div style={{ marginTop: 4, fontSize: "0.65rem" }}>
          GHG Protocol | IPCC AR6 | CEA India
        </div>
      </div>
    </nav>
  );
}

/* ── TopHeader ───────────────────────────────────────────────────────────── */
function TopHeader() {
  const location = useLocation();
  const { state, dispatch } = useStore();
  const current = NAV_ITEMS.find(n => n.path === location.pathname);

  const loadDemo = () => {
    dispatch({ type: "LOAD_DEMO" });
    dispatch({ type: "NOTIFY", payload: { type: "success", message: "Demo mine loaded successfully!" } });
  };

  return (
    <header className="top-header">
      <div className="page-title">
        <span style={{ color: "var(--ink-mute)" }}>CarbonForge</span>
        <ChevronRight size={12} style={{ color: "var(--ink-mute)" }} />
        <span style={{ color: "var(--ink)" }}>{current?.label || "App"}</span>
      </div>
      <div className="header-actions">
        {!state.demoLoaded && (
          <button className="btn btn-demo btn-sm" onClick={loadDemo}>
            <Zap size={14} />
            Load Demo Mine
          </button>
        )}
        {state.demoLoaded && (
          <span className="badge badge-green">
            <Zap size={10} /> Demo Active
          </span>
        )}
      </div>
    </header>
  );
}

/* ── Toasts ──────────────────────────────────────────────────────────────── */
function Toasts() {
  const { state, dispatch } = useStore();
  return (
    <div className="toast-container">
      {state.notifications.map(n => (
        <div key={n.id} className={`toast ${n.type || "info"}`}>
          <span style={{ flex: 1 }}>{n.message}</span>
          <button
            onClick={() => dispatch({ type: "DISMISS_NOTIFY", payload: n.id })}
            style={{ background: "none", border: "none", color: "var(--ink-mute)", cursor: "pointer", fontSize: "1rem" }}
          >×</button>
        </div>
      ))}
    </div>
  );
}

/* ── App layout (sidebar + content) ─────────────────────────────────────── */
function AppLayout() {
  const { state, dispatch } = useStore();

  React.useEffect(() => {
    // Auto-load demo data if empty so the dashboard is populated immediately
    if (state.mines.length === 0 && !state.demoLoaded) {
      dispatch({ type: "LOAD_DEMO" });
      dispatch({ type: "NOTIFY", payload: { type: "success", message: "Demo mine loaded automatically!" } });
    }
  }, [state.mines.length, state.demoLoaded, dispatch]);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <TopHeader />
        <div className="page-container">
          <Routes>
            <Route path=""            element={<Dashboard />} />
            <Route path="mine-data"   element={<MineData />} />
            <Route path="upload"      element={<UploadData />} />
            <Route path="calculator"  element={<Calculator />} />
            <Route path="hotspots"    element={<Hotspots />} />
            <Route path="forecast"    element={<Forecast />} />
            <Route path="scenarios"   element={<Scenarios />} />
            <Route path="optimization" element={<Optimization />} />
            <Route path="pathway"     element={<NeutralityPathway />} />
            <Route path="reports"     element={<Reports />} />
            <Route path="settings"    element={<Settings />} />
            {/* Fallback inside /app */}
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </div>
      </div>
      <Toasts />
    </div>
  );
}

/* ── Root ────────────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing page at root */}
          <Route path="/" element={<LandingPage />} />

          {/* App shell under /app/* */}
          <Route path="/app/*" element={<AppLayout />} />

          {/* Redirect old deep-links like /calculator → /app/calculator */}
          <Route path="/mine-data"    element={<Navigate to="/app/mine-data" replace />} />
          <Route path="/upload"       element={<Navigate to="/app/upload" replace />} />
          <Route path="/calculator"   element={<Navigate to="/app/calculator" replace />} />
          <Route path="/hotspots"     element={<Navigate to="/app/hotspots" replace />} />
          <Route path="/forecast"     element={<Navigate to="/app/forecast" replace />} />
          <Route path="/scenarios"    element={<Navigate to="/app/scenarios" replace />} />
          <Route path="/optimization" element={<Navigate to="/app/optimization" replace />} />
          <Route path="/pathway"      element={<Navigate to="/app/pathway" replace />} />
          <Route path="/reports"      element={<Navigate to="/app/reports" replace />} />
          <Route path="/settings"     element={<Navigate to="/app/settings" replace />} />

          {/* Catch-all → landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
