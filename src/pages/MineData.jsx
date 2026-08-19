import React, { useState } from "react";
import { useStore } from "../store/store.jsx";
import { validateMineData } from "../engine/calculator.js";
import { Database, Info, AlertTriangle, CheckCircle, Flame, Zap, Wind, Factory, Truck } from "lucide-react";

function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="section-header">
      <div className="section-icon"><Icon size={14} /></div>
      <div>
        <h3>{title}</h3>
        {subtitle && <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "2px" }}>{subtitle}</div>}
      </div>
    </div>
  );
}

function Field({ label, name, type = "number", value, onChange, error, hint, unit, min = 0, required = false, options }) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label}
        {required && <span className="required">*</span>}
        {unit && <span className="hint">({unit})</span>}
      </label>
      {options ? (
        <select
          className={`form-select ${error ? "error" : ""}`}
          value={value || ""}
          onChange={e => onChange(name, e.target.value)}
        >
          <option value="">Select...</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input
          className={`form-input ${error ? "error" : ""}`}
          type={type}
          min={min}
          value={value ?? ""}
          onChange={e => onChange(name, type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
          placeholder={hint}
        />
      )}
      {error && <span className="form-error">{error}</span>}
      {hint && !error && <span className="form-hint">{hint}</span>}
    </div>
  );
}

const defaultForm = {
  name: "",
  mine_type: "underground",
  location: "",
  year: new Date().getFullYear(),
  coal_production_tonnes: "",
  overburden_tonnes: "",
  vehicles_count: "",
  diesel_litres: "",
  petrol_litres: "",
  natural_gas_m3: "",
  lpg_litres: "",
  electricity_kwh: "",
  renewable_electricity_kwh: "",
  excavator_hours: "",
  dumper_hours: "",
  dozer_hours: "",
  pump_hours: "",
  methane_measured: false,
  methane_m3: "",
};

export default function MineData() {
  const { state, dispatch } = useStore();
  const activeMine = state.mines.find(m => m.id === state.activeMineId);

  const [form, setForm] = useState(activeMine || defaultForm);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const setField = (name, value) => {
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(e => ({ ...e, [name]: null }));
    setSaved(false);
  };

  const handleSubmit = () => {
    const validation = validateMineData(form);
    if (!validation.valid) {
      const errMap = {};
      validation.errors.forEach(e => {
        if (e.includes("Mine name")) errMap.name = e;
        else if (e.includes("mine type")) errMap.mine_type = e;
        else if (e.includes("year")) errMap.year = e;
        else if (e.includes("Coal production")) errMap.coal_production_tonnes = e;
        else if (e.includes("diesel")) errMap.diesel_litres = e;
        else if (e.includes("electricity") && e.includes("Renewable")) errMap.renewable_electricity_kwh = e;
      });
      setErrors(errMap);
      dispatch({ type: "NOTIFY", payload: { type: "error", message: `Please fix ${validation.errors.length} error(s)` } });
      return;
    }

    const mineId = form.id || `mine-${Date.now()}`;
    dispatch({
      type: "SAVE_MINE",
      payload: { ...form, id: mineId }
    });
    dispatch({ type: "NOTIFY", payload: { type: "success", message: "Mine data saved and emissions calculated!" } });
    setSaved(true);
  };

  const resetForm = () => {
    setForm(defaultForm);
    setErrors({});
    setSaved(false);
  };

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Mine Data Input</h1>
          <p>Enter annual activity data to calculate your mine's carbon footprint</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {state.mines.length > 0 && (
            <select
              className="form-select"
              style={{ width: "220px" }}
              onChange={e => {
                const m = state.mines.find(mine => mine.id === e.target.value);
                if (m) { setForm(m); setSaved(false); }
              }}
            >
              <option value="">— Load existing mine —</option>
              {state.mines.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.year})</option>
              ))}
            </select>
          )}
          <button className="btn btn-secondary" onClick={resetForm}>New Mine</button>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginBottom: "20px" }}>
        <Info size={14} />
        <span>
          Fields marked <strong>*</strong> are required. All fuel/electricity values are annual totals.
          Emissions are calculated automatically using <strong>GHG Protocol + CEA India 2023 + IPCC AR6</strong> emission factors.
        </span>
      </div>

      <div className="card" style={{ marginBottom: "16px" }}>
        <SectionHeader icon={Database} title="Mine Information" subtitle="Basic identification and reporting period" />
        <div className="form-grid">
          <Field label="Mine Name" name="name" type="text" value={form.name} onChange={setField} error={errors.name} required hint="e.g., Jharia Central Colliery" />
          <Field label="Mine Type" name="mine_type" value={form.mine_type} onChange={setField} error={errors.mine_type} required
            options={[
              { value: "underground", label: "Underground" },
              { value: "surface", label: "Surface / Opencast" },
            ]}
          />
          <Field label="Location" name="location" type="text" value={form.location} onChange={setField} hint="Coalfield, State" />
          <Field label="Reporting Year" name="year" value={form.year} onChange={setField} error={errors.year} required min={2000} hint="Financial year" />
          <Field label="Coal Production" name="coal_production_tonnes" value={form.coal_production_tonnes} onChange={setField} error={errors.coal_production_tonnes} required unit="tonnes/year" hint="Total ROM coal produced" />
          <Field label="Overburden Removed" name="overburden_tonnes" value={form.overburden_tonnes} onChange={setField} unit="tonnes/year" hint="Surface mines only" />
          <Field label="Major Diesel Vehicles" name="vehicles_count" value={form.vehicles_count} onChange={setField} hint="Total count (dumpers, excavators, etc.)" />
        </div>
      </div>

      <div className="card" style={{ marginBottom: "16px" }}>
        <SectionHeader icon={Flame} title="Fuel Consumption" subtitle="All fuels consumed at the mine — Scope 1 emissions" />
        <div className="alert alert-info" style={{ marginBottom: "16px", fontSize: "0.8rem" }}>
          <Info size={12} />
          <span>Diesel factor: 2.68 kgCO₂e/litre (GHG Protocol 2023) · Petrol: 2.31 kgCO₂e/L · Natural Gas: 2.02 kgCO₂e/m³</span>
        </div>
        <div className="form-grid">
          <Field label="Diesel Consumption" name="diesel_litres" value={form.diesel_litres} onChange={setField} unit="litres/year" hint="Include all vehicles + stationary" />
          <Field label="Petrol Consumption" name="petrol_litres" value={form.petrol_litres} onChange={setField} unit="litres/year" hint="Cars, light vehicles" />
          <Field label="Natural Gas" name="natural_gas_m3" value={form.natural_gas_m3} onChange={setField} unit="m³/year" hint="If used at mine site" />
          <Field label="LPG" name="lpg_litres" value={form.lpg_litres} onChange={setField} unit="litres/year" hint="Canteen, heating, etc." />
        </div>
      </div>

      <div className="card" style={{ marginBottom: "16px" }}>
        <SectionHeader icon={Zap} title="Electricity" subtitle="Grid electricity and renewable energy — Scope 2 emissions" />
        <div className="alert alert-info" style={{ marginBottom: "16px", fontSize: "0.8rem" }}>
          <Info size={12} />
          <span>India grid factor: 0.716 kgCO₂e/kWh (CEA India 2023). Renewable electricity = 0 kgCO₂e/kWh (market-based method).</span>
        </div>
        <div className="form-grid">
          <Field label="Total Electricity Consumed" name="electricity_kwh" value={form.electricity_kwh} onChange={setField} unit="kWh/year" hint="Total from all sources" />
          <Field label="Renewable Electricity" name="renewable_electricity_kwh" value={form.renewable_electricity_kwh} onChange={setField} error={errors.renewable_electricity_kwh} unit="kWh/year" hint="Solar, wind — must be ≤ total" />
        </div>
        {form.electricity_kwh > 0 && form.renewable_electricity_kwh > 0 && (
          <div style={{ marginTop: "12px" }} className="alert alert-success">
            <CheckCircle size={13} />
            <span>
              Renewable fraction: <strong>{((form.renewable_electricity_kwh / form.electricity_kwh) * 100).toFixed(1)}%</strong> of electricity
            </span>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: "16px" }}>
        <SectionHeader icon={Truck} title="Mining Equipment" subtitle="Operating hours for major equipment (optional — for granular reporting)" />
        <div className="form-grid">
          <Field label="Excavator Hours" name="excavator_hours" value={form.excavator_hours} onChange={setField} unit="hours/year" hint="Surface mines" />
          <Field label="Dumper Hours" name="dumper_hours" value={form.dumper_hours} onChange={setField} unit="hours/year" />
          <Field label="Dozer Hours" name="dozer_hours" value={form.dozer_hours} onChange={setField} unit="hours/year" />
          <Field label="Pump Hours" name="pump_hours" value={form.pump_hours} onChange={setField} unit="hours/year" hint="Dewatering (underground)" />
        </div>
      </div>

      <div className="card" style={{ marginBottom: "16px" }}>
        <SectionHeader icon={Wind} title="Methane Emissions" subtitle="Fugitive CH₄ from coal seams — Scope 1, calculated using IPCC AR6 GWP (27.9)" />

        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={form.methane_measured}
              onChange={e => setField("methane_measured", e.target.checked)}
              style={{ width: "16px", height: "16px", accentColor: "var(--brand-green)" }}
            />
            <span className="form-label" style={{ margin: 0 }}>Methane is measured by mine monitoring equipment</span>
          </label>
        </div>

        {form.methane_measured ? (
          <div className="form-grid">
            <Field label="Measured Methane Volume" name="methane_m3" value={form.methane_m3} onChange={setField} unit="m³/year" hint="From mine gas monitoring system" />
          </div>
        ) : (
          <div className="alert alert-warning">
            <AlertTriangle size={14} />
            <div>
              <strong>Estimation Mode</strong><br />
              Methane will be estimated using IPCC 2006 default factors:<br />
              Underground: 10.0 m³ CH₄ / tonne coal · Surface: 0.3 m³ CH₄ / tonne coal
              <br />
              <em>Enter measured value above for better accuracy.</em>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
        <button className="btn btn-secondary" onClick={resetForm}>Reset Form</button>
        <button className="btn btn-primary btn-lg" onClick={handleSubmit}>
          <Factory size={16} />
          Calculate Emissions
        </button>
      </div>

      {saved && (
        <div className="alert alert-success" style={{ marginTop: "16px" }}>
          <CheckCircle size={14} />
          <span>
            <strong>Emissions calculated successfully!</strong> Navigate to Dashboard to view results, or to Carbon Calculator for the detailed breakdown.
          </span>
        </div>
      )}
    </div>
  );
}
