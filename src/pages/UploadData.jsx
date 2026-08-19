import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import * as XLSX from "xlsx";
import { useStore } from "../store/store.jsx";
import { validateMineData } from "../engine/calculator.js";
import { Upload, FileText, CheckCircle, AlertTriangle, X, Download } from "lucide-react";

// Supported column mappings
const COLUMN_MAP = {
  mine_name: ["mine_name", "mine name", "name", "colliery_name"],
  mine_type: ["mine_type", "mine type", "type", "mining_type"],
  year: ["year", "reporting_year", "report_year", "fy"],
  coal_production_tonnes: ["coal_production_tonnes", "coal_production", "production_tonnes", "production"],
  diesel_litres: ["diesel_litres", "diesel", "diesel_consumption", "diesel_liters"],
  petrol_litres: ["petrol_litres", "petrol", "petrol_consumption", "gasoline_litres"],
  natural_gas_m3: ["natural_gas_m3", "natural_gas", "natgas_m3", "gas_m3"],
  lpg_litres: ["lpg_litres", "lpg", "lpg_consumption"],
  electricity_kwh: ["electricity_kwh", "electricity", "grid_electricity_kwh", "power_kwh"],
  renewable_electricity_kwh: ["renewable_electricity_kwh", "renewable_kwh", "solar_kwh", "renewable"],
  methane_m3: ["methane_m3", "methane", "ch4_m3", "methane_emissions"],
  overburden_tonnes: ["overburden_tonnes", "overburden", "ob_tonnes"],
};

function mapColumns(headers) {
  const mapping = {};
  const lowerHeaders = headers.map(h => String(h).toLowerCase().trim());

  Object.entries(COLUMN_MAP).forEach(([field, aliases]) => {
    for (const alias of aliases) {
      const idx = lowerHeaders.indexOf(alias);
      if (idx !== -1) {
        mapping[field] = headers[idx];
        break;
      }
    }
  });
  return mapping;
}

function parseRow(row, colMap) {
  const parsed = {};
  Object.entries(colMap).forEach(([field, col]) => {
    if (col && row[col] !== undefined && row[col] !== null && row[col] !== "") {
      const val = row[col];
      if (["year", "coal_production_tonnes", "diesel_litres", "petrol_litres", "natural_gas_m3",
           "lpg_litres", "electricity_kwh", "renewable_electricity_kwh", "methane_m3", "overburden_tonnes"].includes(field)) {
        parsed[field] = Number(val);
      } else {
        parsed[field] = String(val).trim();
      }
    }
  });
  return parsed;
}

export default function UploadData() {
  const { dispatch } = useStore();
  const [status, setStatus] = useState("idle"); // idle | parsing | preview | importing | done | error
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [fileName, setFileName] = useState("");
  const [colMap, setColMap] = useState({});
  const [rawHeaders, setRawHeaders] = useState([]);

  const processFile = useCallback((file) => {
    setFileName(file.name);
    setStatus("parsing");
    setRows([]);
    setErrors([]);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: null });

        if (json.length === 0) {
          setStatus("error");
          setErrors(["File is empty or has no data rows"]);
          return;
        }

        const headers = Object.keys(json[0]);
        setRawHeaders(headers);
        const mapping = mapColumns(headers);
        setColMap(mapping);

        if (!mapping.mine_name && !mapping.name) {
          setErrors(prev => [...prev, "Warning: No 'mine_name' column found — using row index as name"]);
        }

        // Parse + validate each row
        const parsed = json.map((row, i) => {
          const data = parseRow(row, mapping);
          if (!data.mine_name) data.mine_name = data.name || `Mine Row ${i + 1}`;
          if (!data.mine_type) data.mine_type = "surface";
          if (!data.year) data.year = new Date().getFullYear();
          const validation = validateMineData({ ...data, name: data.mine_name });
          return { ...data, _row: i + 1, _valid: validation.valid, _errors: validation.errors };
        });

        setRows(parsed);
        setStatus("preview");
      } catch (err) {
        setStatus("error");
        setErrors([`Parse error: ${err.message}`]);
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) processFile(acceptedFiles[0]);
  }, [processFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "text/csv": [".csv"],
    },
    multiple: false,
  });

  const importData = () => {
    setStatus("importing");
    const validRows = rows.filter(r => r._valid);
    validRows.forEach(row => {
      const mine = {
        id: `import-${Date.now()}-${row._row}`,
        name: row.mine_name || `Imported Mine ${row._row}`,
        mine_type: row.mine_type || "surface",
        year: row.year || new Date().getFullYear(),
        coal_production_tonnes: row.coal_production_tonnes || 0,
        diesel_litres: row.diesel_litres || 0,
        petrol_litres: row.petrol_litres || 0,
        natural_gas_m3: row.natural_gas_m3 || 0,
        lpg_litres: row.lpg_litres || 0,
        electricity_kwh: row.electricity_kwh || 0,
        renewable_electricity_kwh: row.renewable_electricity_kwh || 0,
        methane_m3: row.methane_m3 || 0,
        methane_measured: !!row.methane_m3,
        overburden_tonnes: row.overburden_tonnes || 0,
      };
      dispatch({ type: "SAVE_MINE", payload: mine });
    });
    dispatch({
      type: "NOTIFY",
      payload: { type: "success", message: `Imported ${validRows.length} mine(s) and calculated emissions.` }
    });
    setStatus("done");
  };

  const downloadTemplate = () => {
    const headers = [
      "mine_name", "mine_type", "year", "coal_production_tonnes",
      "diesel_litres", "petrol_litres", "natural_gas_m3", "lpg_litres",
      "electricity_kwh", "renewable_electricity_kwh", "methane_m3", "overburden_tonnes"
    ];
    const sample = [
      "Jharia Colliery", "underground", 2024, 1800000,
      4200000, 120000, 0, 18000,
      28000000, 1400000, 8500000, 0
    ];
    const ws = XLSX.utils.aoa_to_sheet([headers, sample]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Mine Data");
    XLSX.writeFile(wb, "carbonforge_template.xlsx");
  };

  const validCount = rows.filter(r => r._valid).length;
  const invalidCount = rows.length - validCount;

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1>Upload Mine Data</h1>
          <p>Import mine activity data from Excel (.xlsx) or CSV files</p>
        </div>
        <button className="btn btn-secondary" onClick={downloadTemplate}>
          <Download size={14} /> Download Template
        </button>
      </div>

      {/* Dropzone */}
      {(status === "idle" || status === "error") && (
        <>
          <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`} style={{ marginBottom: "16px" }}>
            <input {...getInputProps()} />
            <div className="upload-icon">
              <Upload size={40} />
            </div>
            <h3>{isDragActive ? "Drop file here..." : "Drag & drop Excel or CSV file"}</h3>
            <p>Supports .xlsx, .xls, .csv · Click to browse</p>
          </div>

          {status === "error" && errors.map((e, i) => (
            <div key={i} className="alert alert-danger" style={{ marginBottom: "8px" }}>
              <AlertTriangle size={14} /> {e}
            </div>
          ))}
        </>
      )}

      {/* Parsing indicator */}
      {status === "parsing" && (
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <div className="spinner" style={{ margin: "0 auto 16px" }} />
          <p>Parsing {fileName}...</p>
        </div>
      )}

      {/* Preview */}
      {(status === "preview" || status === "done") && (
        <div>
          <div className="card" style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <FileText size={16} style={{ color: "var(--brand-green)" }} />
                  <span style={{ fontWeight: 600 }}>{fileName}</span>
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  {rows.length} rows · {validCount} valid · {invalidCount} with errors
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button className="btn btn-secondary btn-sm" onClick={() => { setStatus("idle"); setRows([]); setErrors([]); }}>
                  <X size={13} /> Clear
                </button>
                {status === "preview" && validCount > 0 && (
                  <button className="btn btn-primary" onClick={importData}>
                    <CheckCircle size={14} /> Import {validCount} Mine{validCount > 1 ? "s" : ""}
                  </button>
                )}
              </div>
            </div>

            {/* Column mapping */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Detected Column Mappings
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {Object.entries(colMap).map(([field, col]) => (
                  <span key={field} className="badge badge-green" style={{ fontSize: "0.65rem" }}>
                    {col} → {field}
                  </span>
                ))}
                {Object.keys(COLUMN_MAP).filter(f => !colMap[f]).map(f => (
                  <span key={f} className="badge badge-gray" style={{ fontSize: "0.65rem", opacity: 0.5 }}>
                    {f}: not found
                  </span>
                ))}
              </div>
            </div>

            {/* Data preview table */}
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Mine Name</th>
                    <th>Type</th>
                    <th>Year</th>
                    <th>Production (t)</th>
                    <th>Diesel (L)</th>
                    <th>Electricity (kWh)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td className="mono">{row._row}</td>
                      <td className="highlight">{row.mine_name || "—"}</td>
                      <td>{row.mine_type || "—"}</td>
                      <td className="mono">{row.year || "—"}</td>
                      <td className="mono">{row.coal_production_tonnes?.toLocaleString() || "—"}</td>
                      <td className="mono">{row.diesel_litres?.toLocaleString() || "—"}</td>
                      <td className="mono">{row.electricity_kwh?.toLocaleString() || "—"}</td>
                      <td>
                        {row._valid ? (
                          <span className="badge badge-green"><CheckCircle size={10} /> Valid</span>
                        ) : (
                          <div>
                            <span className="badge badge-red"><AlertTriangle size={10} /> Error</span>
                            {row._errors.map((e, j) => (
                              <div key={j} style={{ fontSize: "0.68rem", color: "var(--color-danger)", marginTop: "2px" }}>{e}</div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {status === "done" && (
            <div className="alert alert-success">
              <CheckCircle size={14} />
              <span>
                <strong>Successfully imported!</strong> {validCount} mine(s) added and emissions calculated.{" "}
                <a href="/" style={{ color: "var(--brand-green)" }}>Go to Dashboard →</a>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Template guide */}
      <div className="card" style={{ marginTop: "16px" }}>
        <div className="card-header">
          <div className="card-title">Required Columns</div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Column Name</th><th>Required</th><th>Unit</th><th>Example</th></tr>
            </thead>
            <tbody>
              {[
                { col: "mine_name", req: "Yes", unit: "text", ex: "Jharia Central Colliery" },
                { col: "mine_type", req: "Yes", unit: "underground / surface", ex: "underground" },
                { col: "year", req: "Yes", unit: "integer", ex: "2024" },
                { col: "coal_production_tonnes", req: "Yes", unit: "tonnes/year", ex: "1800000" },
                { col: "diesel_litres", req: "No", unit: "litres/year", ex: "4200000" },
                { col: "electricity_kwh", req: "No", unit: "kWh/year", ex: "28000000" },
                { col: "renewable_electricity_kwh", req: "No", unit: "kWh/year", ex: "1400000" },
                { col: "methane_m3", req: "No", unit: "m³/year", ex: "8500000" },
                { col: "petrol_litres", req: "No", unit: "litres/year", ex: "120000" },
                { col: "overburden_tonnes", req: "No", unit: "tonnes/year", ex: "0" },
              ].map((r, i) => (
                <tr key={i}>
                  <td className="mono">{r.col}</td>
                  <td><span className={`badge ${r.req === "Yes" ? "badge-orange" : "badge-gray"}`}>{r.req}</span></td>
                  <td style={{ fontSize: "0.78rem" }}>{r.unit}</td>
                  <td className="mono" style={{ fontSize: "0.78rem" }}>{r.ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
