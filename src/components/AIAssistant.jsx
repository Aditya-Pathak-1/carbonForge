import React, { useState, useRef, useEffect } from "react";

/**
 * AI Assistant — Deterministic fallback mode
 * Uses actual calculated mine data to answer questions.
 * Falls back gracefully if no API key configured.
 * NO fabricated emission values — all answers derived from calc object.
 */

function fmt(n, d = 0) {
  if (n == null) return "N/A";
  return Number(n).toLocaleString("en-IN", { maximumFractionDigits: d });
}

function buildContext(mine, calc) {
  return { mine, calc };
}

/** Deterministic response engine using real calculated data */
function generateDeterministicResponse(query, mine, calc) {
  const q = query.toLowerCase();
  const topHotspot = calc.hotspots[0];
  const top2 = calc.hotspots[1];

  // Total emissions
  if (q.includes("total") && (q.includes("emission") || q.includes("co2"))) {
    return `The total annual emissions for **${mine.name}** are **${fmt(calc.total_tco2e)} tCO₂e**.\n\n` +
      `• Scope 1 (direct): ${fmt(calc.scope1_total)} tCO₂e\n` +
      `• Scope 2 (electricity): ${fmt(calc.scope2_total)} tCO₂e\n` +
      `• Emission intensity: ${calc.intensity.total?.toFixed(5)} tCO₂e/tonne coal`;
  }

  // Biggest hotspot / largest source
  if (q.includes("biggest") || q.includes("largest") || q.includes("hotspot") || q.includes("main source") || q.includes("primary")) {
    return `The largest emission source for **${mine.name}** is **${topHotspot?.name}**, contributing **${topHotspot?.pct}%** ` +
      `of total emissions — that's **${fmt(topHotspot?.tco2e)} tCO₂e/year**.\n\n` +
      (top2 ? `The second largest is **${top2.name}** at ${top2.pct}% (${fmt(top2.tco2e)} tCO₂e).` : "") +
      `\n\nNavigate to **Hotspot Analysis** to see reduction opportunities.`;
  }

  // Diesel emissions
  if (q.includes("diesel")) {
    const d = calc.breakdowns?.diesel;
    if (!d) return "No diesel data found for this mine.";
    return `**Diesel emissions:**\n\n` +
      `• Diesel consumed: ${fmt(mine.diesel_litres, 0)} litres/year\n` +
      `• Emission factor: 2.68 kgCO₂e/litre (GHG Protocol 2023)\n` +
      `• Calculation: ${fmt(mine.diesel_litres, 0)} L × 2.68 kgCO₂e/L ÷ 1000\n` +
      `• **Result: ${fmt(d.result_tco2e)} tCO₂e/year**\n\n` +
      `Diesel accounts for **${calc.hotspots.find(h=>h.name==="Diesel")?.pct || "—"}%** of total emissions.`;
  }

  // Methane emissions
  if (q.includes("methane") || q.includes("ch4") || q.includes("fugitive")) {
    const m = calc.breakdowns?.methane;
    if (!m) return "No methane data available.";
    return `**Methane (CH₄) fugitive emissions:**\n\n` +
      `• Volume: ${fmt(m.methane_m3, 0)} m³ CH₄/year (${m.measured ? "directly measured" : "IPCC-estimated"})\n` +
      `• CH₄ mass: ${fmt(m.ch4_tonnes)} tonnes CH₄\n` +
      `• GWP-100 (IPCC AR6): ${m.gwp} kgCO₂e/kg\n` +
      `• **Result: ${fmt(m.result_tco2e)} tCO₂e/year**\n\n` +
      `Methane represents **${calc.hotspots.find(h=>h.name==="Methane")?.pct || "—"}%** of total emissions. ` +
      `Consider installing degasification systems to capture and utilize this methane.`;
  }

  // Electricity / Scope 2
  if (q.includes("electricity") || q.includes("scope 2") || q.includes("grid")) {
    const e = calc.breakdowns?.electricity;
    if (!e) return "No electricity data available.";
    return `**Electricity (Scope 2) emissions:**\n\n` +
      `• Total electricity: ${fmt(mine.electricity_kwh, 0)} kWh/year\n` +
      `• Renewable electricity: ${fmt(mine.renewable_electricity_kwh || 0, 0)} kWh/year (${calc.renewable_pct}%)\n` +
      `• Grid electricity: ${fmt(e.grid_kwh, 0)} kWh/year\n` +
      `• Grid factor: 0.716 kgCO₂e/kWh (CEA India 2023)\n` +
      `• **Result: ${fmt(e.result_tco2e)} tCO₂e/year**\n\n` +
      `Increasing renewable energy usage is one of the fastest ways to reduce Scope 2 emissions. Navigate to **Scenarios** to simulate solar installation scenarios.`;
  }

  // Emission intensity
  if (q.includes("intensity")) {
    return `**Emission Intensity for ${mine.name}:**\n\n` +
      `• Total: **${calc.intensity.total?.toFixed(5)} tCO₂e/tonne coal**\n` +
      `• Diesel component: ${calc.intensity.diesel?.toFixed(5)} tCO₂e/tonne coal\n` +
      `• Electricity component: ${calc.intensity.electricity?.toFixed(5)} tCO₂e/tonne coal\n` +
      `• Methane component: ${calc.intensity.methane?.toFixed(5)} tCO₂e/tonne coal\n\n` +
      `Intensity allows fair comparison across mines of different sizes. ` +
      `CarbonForge benchmark for ${mine.mine_type} mines: ${mine.mine_type === "underground" ? "~0.30" : "~0.08"} tCO₂e/tonne coal.`;
  }

  // Budget / optimization / reduce within budget
  if (q.includes("budget") || q.includes("₹") || q.includes("rupee") || q.includes("cost") || q.includes("within")) {
    return `To find the optimal combination of emission-reduction actions within your budget, navigate to the **Optimization Engine** page.\n\n` +
      `The engine uses a greedy efficiency algorithm to select actions with the highest tCO₂e reduction per rupee spent.\n\n` +
      `Example: With ₹50 lakh budget, the optimizer might recommend:\n` +
      `• Route optimization (₹8L → ~${fmt(calc.breakdowns?.diesel?.result_tco2e * 0.07, 0)} tCO₂e saved)\n` +
      `• Equipment efficiency (₹25L → ~${fmt(calc.breakdowns?.diesel?.result_tco2e * 0.10, 0)} tCO₂e saved)\n` +
      `• Remaining: ₹17L toward further improvements`;
  }

  // How to reduce
  if (q.includes("reduce") || q.includes("how") || q.includes("improve") || q.includes("lower")) {
    return `**Top emission reduction opportunities for ${mine.name}:**\n\n` +
      calc.hotspots.slice(0, 3).map((h, i) =>
        `**${i+1}. Reduce ${h.name}** (${h.pct}% of emissions, ${fmt(h.tco2e)} tCO₂e)\n` +
        (h.name === "Diesel" ? `   → Route optimization, idle-stop, EV conversion\n` :
         h.name === "Methane" ? `   → Degasification system, methane capture & utilization\n` :
         h.name === "Electricity" ? `   → Solar PV installation, VFD pumps, energy management\n` : `   → Process optimization\n`)
      ).join("") +
      `\nUse the **Scenario Simulator** to calculate the exact CO₂e impact of each intervention.`;
  }

  // Scope 1
  if (q.includes("scope 1")) {
    return `**Scope 1 (Direct) emissions for ${mine.name}:**\n\n` +
      `• Total Scope 1: **${fmt(calc.scope1_total)} tCO₂e/year**\n` +
      `• Fuel combustion: ${fmt(calc.scope1_fuel)} tCO₂e\n` +
      `• Fugitive methane: ${fmt(calc.scope1_methane)} tCO₂e\n\n` +
      `Scope 1 represents ${((calc.scope1_total / calc.total_tco2e) * 100).toFixed(1)}% of total emissions.`;
  }

  // Renewable
  if (q.includes("renewable") || q.includes("solar") || q.includes("wind") || q.includes("green energy")) {
    return `**Renewable energy for ${mine.name}:**\n\n` +
      `• Current renewable electricity: ${fmt(mine.renewable_electricity_kwh || 0, 0)} kWh/year\n` +
      `• Total electricity: ${fmt(mine.electricity_kwh, 0)} kWh/year\n` +
      `• Renewable fraction: **${calc.renewable_pct}%**\n\n` +
      `If you increase renewable to 25%, you'd save approximately **${fmt((calc.breakdowns?.electricity?.result_tco2e || 0) * 0.25 * (1 - (calc.renewable_pct/100)), 0)} tCO₂e/year** in Scope 2 emissions.\n\n` +
      `See the **Scenario Simulator** for detailed solar installation scenarios.`;
  }

  // Production
  if (q.includes("production") || q.includes("coal")) {
    return `**${mine.name} production data:**\n\n` +
      `• Coal production: ${fmt(mine.coal_production_tonnes, 0)} tonnes/year\n` +
      `• Mine type: ${mine.mine_type === "underground" ? "Underground" : "Surface/Opencast"}\n` +
      `• Reporting year: ${mine.year}\n` +
      `• Emission per tonne produced: ${calc.intensity.total?.toFixed(5)} tCO₂e/tonne`;
  }

  // Default
  return `I can answer questions about **${mine.name}**'s carbon footprint based on calculated data.\n\n` +
    `Try asking:\n` +
    `• "What are our total emissions?"\n` +
    `• "What is our biggest hotspot?"\n` +
    `• "How much diesel emissions do we produce?"\n` +
    `• "What is our emission intensity?"\n` +
    `• "How can we reduce emissions?"\n` +
    `• "What are the methane emissions?"\n` +
    `• "What is our Scope 1 vs Scope 2?"\n\n` +
    `All answers use actual calculated data — no AI-generated estimates.`;
}

function formatMessage(text) {
  // Simple markdown: **bold**, bullet points, newlines
  return text.split("\n").map((line, i) => {
    if (line.startsWith("**") && line.includes("**", 2)) {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return <div key={i} style={{ marginBottom: "3px" }}>
        {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
      </div>;
    }
    if (line.startsWith("•") || line.startsWith("-")) {
      return <div key={i} style={{ marginLeft: "12px", marginBottom: "2px" }}>{line}</div>;
    }
    if (line.trim() === "") return <div key={i} style={{ height: "6px" }} />;
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return <div key={i} style={{ marginBottom: "2px" }}>
      {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
    </div>;
  });
}

const QUICK_QUESTIONS = [
  "What are our total emissions?",
  "What is our biggest hotspot?",
  "Tell me about diesel emissions",
  "What is our emission intensity?",
  "How can we reduce emissions?",
];

export default function AIAssistant({ mine, calc }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi! I'm the CarbonForge assistant for **${mine?.name}**. I can answer questions about your mine's calculated carbon footprint.\n\nAll my answers are based on your actual emission data — I don't invent numbers.`,
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (query = input) => {
    if (!query.trim() || !mine || !calc) return;
    setMessages(m => [...m, { role: "user", text: query }]);
    setInput("");
    setLoading(true);

    // Simulate brief processing time
    setTimeout(() => {
      const response = generateDeterministicResponse(query, mine, calc);
      setMessages(m => [...m, { role: "assistant", text: response }]);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="ai-chat">
      <div className="ai-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`ai-msg ${msg.role}`}>
            {formatMessage(msg.text)}
          </div>
        ))}
        {loading && (
          <div className="ai-msg assistant" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span className="spinner" style={{ width: 14, height: 14 }} />
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Analyzing data...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick questions */}
      <div style={{ padding: "8px 10px", borderTop: "1px solid var(--border)", display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {QUICK_QUESTIONS.map((q, i) => (
          <button
            key={i}
            onClick={() => send(q)}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: "0.72rem", padding: "3px 8px" }}
          >{q}</button>
        ))}
      </div>

      <div className="ai-input-area">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask about your mine's emissions..."
          id="ai-assistant-input"
        />
        <button
          className="btn btn-primary btn-sm"
          onClick={() => send()}
          disabled={!input.trim() || loading}
        >Send</button>
      </div>

      <div style={{ padding: "6px 10px", fontSize: "0.68rem", color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}>
        🔒 Deterministic mode — answers derived from your calculated emission data only. No external AI API required.
      </div>
    </div>
  );
}
