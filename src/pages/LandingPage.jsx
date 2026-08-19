import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Leaf, BarChart2, Zap, GitBranch, Target, FileText,
  TrendingDown, Factory, ArrowRight, ChevronRight, CheckCircle,
  Shield, Globe, Award, Flame, TrendingUp, Wind, Database
} from "lucide-react";
import "./LandingPage.css";

/* ── Helpers ────────────────────────────────────────────────────────────────── */
function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`lp-nav ${scrolled ? "lp-nav--scrolled" : ""}`}>
      <div className="lp-nav__inner">
        <a href="/" className="lp-nav__logo">
          <span className="lp-nav__logo-icon">🏭</span>
          <span className="lp-nav__logo-text">CarbonForge</span>
        </a>

        <div className="lp-nav__links">
          <a href="#features" className="lp-nav__link">Features</a>
          <a href="#pipeline" className="lp-nav__link">How it works</a>
          <a href="#compliance" className="lp-nav__link">Compliance</a>
          <a href="#about" className="lp-nav__link">About</a>
        </div>

        <div className="lp-nav__actions">
          <button
            className="lp-btn lp-btn--secondary"
            onClick={() => navigate("/app")}>
            Sign in
          </button>
          <button
            className="lp-btn lp-btn--primary"
            onClick={() => navigate("/app")}>
            Open App <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </nav>
  );
}

/* ── Hero ───────────────────────────────────────────────────────────────────── */
function Hero() {
  const navigate = useNavigate();
  return (
    <section className="lp-hero">
      {/* Gradient mesh */}
      <div className="lp-hero__mesh" aria-hidden="true">
        <div className="lp-mesh__blob lp-mesh__blob--cream" />
        <div className="lp-mesh__blob lp-mesh__blob--orange" />
        <div className="lp-mesh__blob lp-mesh__blob--lavender" />
        <div className="lp-mesh__blob lp-mesh__blob--indigo" />
        <div className="lp-mesh__blob lp-mesh__blob--ruby" />
        <div className="lp-mesh__blob lp-mesh__blob--magenta" />
        <div className="lp-hero__mesh-fade" />
      </div>

      <div className="lp-container lp-hero__content">
        <div className="lp-pill-tag">
          <span className="lp-pill-tag__dot" />
          Smart India Hackathon 2026 — Carbon Intelligence Platform
        </div>

        <h1 className="lp-hero__headline">
          Quantify, Reduce &<br />
          <span className="lp-hero__headline-accent">Forge a Net-Zero</span><br />
          Coal Mine
        </h1>

        <p className="lp-hero__sub">
          CarbonForge gives Indian coal mines a deterministic CO₂e calculation engine,
          hotspot analysis, emission forecasting, and AI-guided neutrality pathways —
          all in one GHG Protocol-compliant platform.
        </p>

        <div className="lp-hero__actions">
          <button
            className="lp-btn lp-btn--primary lp-btn--lg"
            onClick={() => navigate("/app")}>
            Open the App <ArrowRight size={16} />
          </button>
          <a href="#pipeline" className="lp-btn lp-btn--secondary lp-btn--lg">
            See how it works
          </a>
        </div>

        <div className="lp-hero__stats">
          {[
            { value: "GHG Protocol", label: "2023 Cross-Sector" },
            { value: "IPCC AR6", label: "GWP-100 factors" },
            { value: "CEA 2023", label: "India grid factor" },
            { value: "10 modules", label: "End-to-end pipeline" },
          ].map((s) => (
            <div key={s.value} className="lp-hero__stat">
              <div className="lp-hero__stat-value">{s.value}</div>
              <div className="lp-hero__stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dashboard mockup composite */}
      <div className="lp-container lp-hero__mockup-wrap">
        <div className="lp-dashboard-mockup">
          <div className="lp-dashboard-mockup__chrome">
            <span className="lp-dm__dot lp-dm__dot--red" />
            <span className="lp-dm__dot lp-dm__dot--yellow" />
            <span className="lp-dm__dot lp-dm__dot--green" />
            <span className="lp-dm__chrome-title">CarbonForge Dashboard — Jharia Central Colliery</span>
          </div>
          <div className="lp-dashboard-mockup__body">
            {/* Metrics row */}
            <div className="lp-dm__metrics">
              {[
                { label: "TOTAL CO₂e", value: "185,420", unit: "tCO₂e/yr", accent: "#533afd", delta: "+2.1%" },
                { label: "SCOPE 1", value: "172,318", unit: "tCO₂e/yr", accent: "#ea2261", delta: "93%" },
                { label: "SCOPE 2", value: "13,102", unit: "tCO₂e/yr", accent: "#9b6829", delta: "7%" },
                { label: "INTENSITY", value: "0.1030", unit: "tCO₂e/tonne", accent: "#665efd", delta: "—" },
              ].map((m) => (
                <div key={m.label} className="lp-dm__metric" style={{ "--metric-accent": m.accent }}>
                  <div className="lp-dm__metric-label">{m.label}</div>
                  <div className="lp-dm__metric-value">{m.value}</div>
                  <div className="lp-dm__metric-unit">{m.unit}</div>
                  <div className="lp-dm__metric-delta">{m.delta}</div>
                </div>
              ))}
            </div>

            {/* Chart + hotspots row */}
            <div className="lp-dm__split">
              {/* Mini chart */}
              <div className="lp-dm__chart-panel">
                <div className="lp-dm__panel-title">Emission Trend (5yr)</div>
                <div className="lp-dm__chart">
                  {[68, 82, 75, 91, 100].map((h, i) => (
                    <div key={i} className="lp-dm__bar-wrap">
                      <div
                        className="lp-dm__bar"
                        style={{
                          height: `${h}%`,
                          background: i === 4
                            ? "var(--lp-primary)"
                            : "rgba(83,58,253,0.15)"
                        }}
                      />
                      <div className="lp-dm__bar-year">{2020 + i}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hotspots */}
              <div className="lp-dm__hotspots-panel">
                <div className="lp-dm__panel-title">Top Emission Sources</div>
                {[
                  { name: "Methane (CH₄)", pct: 61, color: "#ea2261" },
                  { name: "Diesel Vehicles", pct: 24, color: "#533afd" },
                  { name: "Electricity", pct: 7, color: "#9b6829" },
                  { name: "Explosives", pct: 8, color: "#665efd" },
                ].map((h) => (
                  <div key={h.name} className="lp-dm__hotspot-row">
                    <div className="lp-dm__hotspot-name">{h.name}</div>
                    <div className="lp-dm__hotspot-bar-wrap">
                      <div
                        className="lp-dm__hotspot-bar"
                        style={{ width: `${h.pct}%`, background: h.color }}
                      />
                    </div>
                    <div className="lp-dm__hotspot-pct">{h.pct}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Pipeline ───────────────────────────────────────────────────────────────── */
function Pipeline() {
  const steps = [
    { icon: Database,      label: "Mine Data",          sub: "Activity inputs" },
    { icon: Shield,        label: "Validation",         sub: "GHG Protocol checks" },
    { icon: Zap,           label: "Emission Factors",   sub: "IPCC AR6 / CEA 2023" },
    { icon: BarChart2,     label: "CO₂e Calculation",   sub: "Deterministic engine" },
    { icon: Flame,         label: "Hotspot Analysis",   sub: "Identify top sources" },
    { icon: TrendingUp,    label: "Forecast",           sub: "BAU projection" },
    { icon: GitBranch,     label: "Scenarios",          sub: "Reduction pathways" },
    { icon: Target,        label: "Optimisation",       sub: "Cost-efficient cuts" },
    { icon: Leaf,          label: "Net-Zero Pathway",   sub: "Neutrality roadmap" },
    { icon: FileText,      label: "Compliance Report",  sub: "Audit-ready PDF" },
  ];

  return (
    <section className="lp-pipeline" id="pipeline">
      <div className="lp-container">
        <div className="lp-section-eyebrow">End-to-end pipeline</div>
        <h2 className="lp-section-title">
          From raw activity data<br />to carbon neutrality — in one platform
        </h2>
        <p className="lp-section-sub">
          Every module feeds the next. No spreadsheets, no manual factor lookups — just
          auditable, deterministic carbon accounting at mine scale.
        </p>

        <div className="lp-pipeline__steps">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <React.Fragment key={s.label}>
                <div className="lp-pipeline__step">
                  <div className="lp-pipeline__step-num">{String(i + 1).padStart(2, "0")}</div>
                  <div className="lp-pipeline__step-icon">
                    <Icon size={18} />
                  </div>
                  <div className="lp-pipeline__step-label">{s.label}</div>
                  <div className="lp-pipeline__step-sub">{s.sub}</div>
                </div>
                {i < steps.length - 1 && (
                  <div className="lp-pipeline__arrow">
                    <ChevronRight size={14} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Core equation */}
        <div className="lp-equation">
          <div className="lp-equation__term lp-equation__term--highlight">EMISSIONS</div>
          <div className="lp-equation__op">=</div>
          <div className="lp-equation__term">Activity Data</div>
          <div className="lp-equation__op">×</div>
          <div className="lp-equation__term">Emission Factor</div>
        </div>
      </div>
    </section>
  );
}

/* ── Features ───────────────────────────────────────────────────────────────── */
function Features() {
  const features = [
    {
      icon: BarChart2,
      title: "Deterministic Calculation Engine",
      body:
        "No AI hallucinations. Every tCO₂e value traces back to a published emission factor from GHG Protocol 2023, CEA India, or IPCC AR6 — with a full audit trail per source.",
      tag: "Scope 1 + 2",
    },
    {
      icon: Flame,
      title: "Hotspot Analysis",
      body:
        "Instantly identify your top emitters — methane fugitives, diesel fleet, grid electricity — ranked by absolute tCO₂e contribution and % share. Drill into category-level breakdowns.",
      tag: "Visual analytics",
    },
    {
      icon: TrendingDown,
      title: "Scenario Simulator",
      body:
        "Model diesel-to-EV transition, solar adoption, methane capture, and explosive substitution. See instant before/after tCO₂e and % reduction — no coding required.",
      tag: "5 scenarios",
    },
    {
      icon: Target,
      title: "Cost–Emission Optimiser",
      body:
        "Knapsack-algorithm optimiser finds the portfolio of interventions that maximises emission reduction within your ₹ budget constraint. Prioritise high-impact, low-cost actions.",
      tag: "₹ budget aware",
    },
    {
      icon: TrendingUp,
      title: "BAU Emission Forecast",
      body:
        "Project business-as-usual emissions 3–10 years forward using linear regression on historical data, with 90% confidence intervals to quantify forecast uncertainty.",
      tag: "Multi-year",
    },
    {
      icon: Leaf,
      title: "Carbon Neutrality Pathway",
      body:
        "Build a step-by-step neutrality roadmap to 2030 and 2050. Toggle interventions, see residual emissions, and understand the gap to net-zero with offset recommendations.",
      tag: "2030 / 2050 targets",
    },
    {
      icon: Wind,
      title: "Methane Intelligence",
      body:
        "Supports both measured CH₄ volumes and IPCC-estimated defaults. GWP-100 AR6 (27.9 kgCO₂e/kg) applied automatically — the largest emission source at most Indian coal mines.",
      tag: "IPCC AR6",
    },
    {
      icon: FileText,
      title: "Compliance-Ready Reports",
      body:
        "Generate structured emission inventory reports with methodology notes, factor references, and audit tables — aligned with MoEFCC and BEE reporting requirements.",
      tag: "Audit-ready",
    },
  ];

  return (
    <section className="lp-features" id="features">
      <div className="lp-container">
        <div className="lp-section-eyebrow">Platform capabilities</div>
        <h2 className="lp-section-title">
          Every tool your mine needs<br />to reach net-zero
        </h2>

        <div className="lp-features__grid">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className={`lp-feature-card ${i === 0 ? "lp-feature-card--featured" : ""}`}>
                <div className="lp-feature-card__tag">{f.tag}</div>
                <div className="lp-feature-card__icon">
                  <Icon size={20} />
                </div>
                <h3 className="lp-feature-card__title">{f.title}</h3>
                <p className="lp-feature-card__body">{f.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── Compliance band ────────────────────────────────────────────────────────── */
function Compliance() {
  const standards = [
    { name: "GHG Protocol", detail: "2023 Cross-Sector Guidance", color: "#533afd" },
    { name: "IPCC AR6", detail: "GWP-100 (2021)", color: "#ea2261" },
    { name: "CEA India", detail: "Grid EF v18.0 (2023)", color: "#9b6829" },
    { name: "ISO 14064-1", detail: "Inventory principles", color: "#665efd" },
    { name: "MoEFCC", detail: "Reporting alignment", color: "#f96bee" },
    { name: "BEE India", detail: "Energy benchmarking", color: "#4434d4" },
  ];

  return (
    <section className="lp-compliance" id="compliance">
      <div className="lp-container">
        <div className="lp-section-eyebrow">Standards & compliance</div>
        <h2 className="lp-section-title lp-section-title--light">
          Built on the standards<br />regulators actually use
        </h2>
        <p className="lp-section-sub lp-section-sub--light">
          Every emission factor, GWP value, and methodology reference is cited inline.
          Your inventory is traceable from input activity data to final tCO₂e figure.
        </p>

        <div className="lp-compliance__grid">
          {standards.map((s) => (
            <div key={s.name} className="lp-compliance__card">
              <div
                className="lp-compliance__dot"
                style={{ background: s.color }}
              />
              <div className="lp-compliance__name">{s.name}</div>
              <div className="lp-compliance__detail">{s.detail}</div>
            </div>
          ))}
        </div>

        <div className="lp-compliance__checklist">
          {[
            "All emission factors sourced from peer-reviewed publications",
            "GWP-100 from IPCC AR6 (2021) — CH₄: 27.9, N₂O: 273",
            "India grid emission factor: CEA Version 18.0 (2023): 0.716 kgCO₂e/kWh",
            "Scope 1 and Scope 2 inventories per GHG Protocol definitions",
            "Market-based method for renewable electricity (0 kgCO₂e/kWh)",
            "Full audit trail — every line item traceable to source",
          ].map((item) => (
            <div key={item} className="lp-compliance__check-row">
              <CheckCircle size={14} className="lp-compliance__check-icon" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Cream-band CTA ─────────────────────────────────────────────────────────── */
function CreamCTA() {
  const navigate = useNavigate();
  return (
    <section className="lp-cream-cta">
      <div className="lp-container lp-cream-cta__inner">
        <div className="lp-cream-cta__text">
          <div className="lp-section-eyebrow lp-section-eyebrow--dark">Ready to start?</div>
          <h2 className="lp-cream-cta__title">
            Launch CarbonForge for<br />your mine — right now
          </h2>
          <p className="lp-cream-cta__sub">
            Load the demo mine in one click and explore the full platform — no sign-up, no
            data entry required. Or enter your mine's activity data and get your CO₂e
            footprint in under 5 minutes.
          </p>
          <div className="lp-cream-cta__actions">
            <button
              className="lp-btn lp-btn--primary lp-btn--lg"
              onClick={() => navigate("/app")}>
              Open CarbonForge <ArrowRight size={16} />
            </button>
            <button
              className="lp-btn lp-btn--on-dark lp-btn--lg"
              onClick={() => navigate("/app")}>
              Load Demo Mine
            </button>
          </div>
        </div>
        <div className="lp-cream-cta__panel">
          <div className="lp-mini-report">
            <div className="lp-mini-report__header">
              <Leaf size={14} style={{ color: "#22c55e" }} />
              <span>Neutrality Pathway Summary</span>
            </div>
            {[
              { label: "Baseline (2024)", val: "185,420 tCO₂e", color: "#ea2261" },
              { label: "EV Fleet (2025)", val: "−44,000 tCO₂e", color: "#533afd" },
              { label: "Solar (2026)", val: "−9,380 tCO₂e", color: "#533afd" },
              { label: "CH₄ Capture (2027)", val: "−81,400 tCO₂e", color: "#533afd" },
              { label: "Residual (2030)", val: "50,640 tCO₂e", color: "#9b6829" },
              { label: "Net-Zero Gap", val: "27% remaining", color: "#ea2261" },
            ].map((r) => (
              <div key={r.label} className="lp-mini-report__row">
                <span className="lp-mini-report__label">{r.label}</span>
                <span className="lp-mini-report__val" style={{ color: r.color }}>
                  {r.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── About / SIH ────────────────────────────────────────────────────────────── */
function About() {
  return (
    <section className="lp-about" id="about">
      <div className="lp-container lp-about__inner">
        <div className="lp-about__text">
          <div className="lp-section-eyebrow">About CarbonForge</div>
          <h2 className="lp-section-title lp-section-title--left">
            Built for Smart India<br />Hackathon 2026
          </h2>
          <p className="lp-about__body">
            CarbonForge was built to solve a real problem: Indian coal mines produce
            over 700 million tonnes of coal annually, yet most lack the tools to
            systematically measure, report, and reduce their carbon footprint.
          </p>
          <p className="lp-about__body">
            We believe the path to India's net-zero coal sector runs through accurate
            measurement first — then targeted reduction. CarbonForge implements that
            pipeline end-to-end, using only published, peer-reviewed emission factors
            and no proprietary black-box models.
          </p>
          <div className="lp-about__badges">
            <span className="lp-badge"><Award size={12} /> SIH 2026</span>
            <span className="lp-badge"><Globe size={12} /> India Coal Sector</span>
            <span className="lp-badge"><Shield size={12} /> Open methodology</span>
            <span className="lp-badge"><Factory size={12} /> Mine-scale</span>
          </div>
        </div>
        <div className="lp-about__tech">
          <div className="lp-tech-card">
            <div className="lp-tech-card__title">Technical Stack</div>
            {[
              ["Calculation", "Deterministic JS engine, no AI"],
              ["Framework", "React 18 + Vite 5"],
              ["Charts", "Recharts (SVG)"],
              ["Data store", "Browser localStorage"],
              ["File import", "XLSX / CSV via SheetJS"],
              ["Factors DB", "Centralised emissionFactors.js"],
            ].map(([k, v]) => (
              <div key={k} className="lp-tech-card__row">
                <span className="lp-tech-card__key">{k}</span>
                <span className="lp-tech-card__val">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ─────────────────────────────────────────────────────────────────── */
function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer__inner">
        <div className="lp-footer__brand">
          <div className="lp-footer__logo">
            <span className="lp-nav__logo-icon">🏭</span>
            <span className="lp-footer__logo-name">CarbonForge</span>
          </div>
          <p className="lp-footer__tagline">
            Coal Mine Carbon Intelligence<br />
            Powered by GHG Protocol · IPCC AR6 · CEA India
          </p>
          <button
            className="lp-btn lp-btn--primary"
            style={{ marginTop: "20px" }}
            onClick={() => navigate("/app")}>
            Open App <ArrowRight size={14} />
          </button>
        </div>

        <div className="lp-footer__col">
          <div className="lp-footer__col-title">Platform</div>
          <a href="#features" className="lp-footer__link">Features</a>
          <a href="#pipeline" className="lp-footer__link">How it works</a>
          <a href="#compliance" className="lp-footer__link">Standards</a>
          <a onClick={() => navigate("/app")} className="lp-footer__link" style={{cursor:"pointer"}}>Dashboard</a>
          <a onClick={() => navigate("/app/calculator")} className="lp-footer__link" style={{cursor:"pointer"}}>Carbon Calculator</a>
        </div>

        <div className="lp-footer__col">
          <div className="lp-footer__col-title">Modules</div>
          <a onClick={() => navigate("/app/mine-data")} className="lp-footer__link" style={{cursor:"pointer"}}>Mine Data</a>
          <a onClick={() => navigate("/app/hotspots")} className="lp-footer__link" style={{cursor:"pointer"}}>Hotspot Analysis</a>
          <a onClick={() => navigate("/app/scenarios")} className="lp-footer__link" style={{cursor:"pointer"}}>Scenarios</a>
          <a onClick={() => navigate("/app/optimization")} className="lp-footer__link" style={{cursor:"pointer"}}>Optimisation</a>
          <a onClick={() => navigate("/app/pathway")} className="lp-footer__link" style={{cursor:"pointer"}}>Net-Zero Pathway</a>
        </div>

        <div className="lp-footer__col">
          <div className="lp-footer__col-title">References</div>
          <a href="https://ghgprotocol.org" target="_blank" rel="noreferrer" className="lp-footer__link">GHG Protocol</a>
          <a href="https://www.ipcc.ch/ar6" target="_blank" rel="noreferrer" className="lp-footer__link">IPCC AR6</a>
          <a href="https://cea.nic.in" target="_blank" rel="noreferrer" className="lp-footer__link">CEA India</a>
          <a href="https://moef.gov.in" target="_blank" rel="noreferrer" className="lp-footer__link">MoEFCC</a>
        </div>
      </div>

      <div className="lp-container lp-footer__legal">
        <span>© 2026 CarbonForge · Smart India Hackathon</span>
        <span>
          Emission factors sourced from publicly available peer-reviewed publications.
          This tool is for planning purposes only and does not constitute regulatory advice.
        </span>
      </div>
    </footer>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="lp-root">
      <NavBar />
      <main>
        <Hero />
        <Pipeline />
        <Features />
        <Compliance />
        <CreamCTA />
        <About />
      </main>
      <Footer />
    </div>
  );
}
