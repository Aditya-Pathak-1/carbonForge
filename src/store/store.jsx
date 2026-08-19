/**
 * CarbonForge — Application State Store
 * =======================================
 * Simple React context-based global state.
 * Persists to localStorage for demo reliability.
 */

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { calculateEmissions } from "../engine/calculator.js";
import { DEMO_MINE, DEMO_MONTHLY_EMISSIONS, DEMO_HISTORICAL } from "../data/demoData.js";

const STORAGE_KEY = "carbonforge_state_v2";

const initialState = {
  mines: [],               // list of saved mines
  activeMineId: null,      // currently selected mine
  calculations: {},        // mineId → calculation result
  monthlyData: {},         // mineId → monthly emissions array
  historicalData: {},      // mineId → historical array
  scenarios: [],           // saved scenarios
  demoLoaded: false,
  notifications: [],
};

function reducer(state, action) {
  switch (action.type) {
    case "LOAD_DEMO": {
      const calc = calculateEmissions(DEMO_MINE);
      const demoId = DEMO_MINE.id;
      return {
        ...state,
        mines: [DEMO_MINE],
        activeMineId: demoId,
        calculations: { [demoId]: calc },
        monthlyData: { [demoId]: DEMO_MONTHLY_EMISSIONS },
        historicalData: { [demoId]: DEMO_HISTORICAL.map(h =>
          h.total_tco2e === null
            ? { ...h, total_tco2e: calc.total_tco2e }
            : h
        )},
        demoLoaded: true,
      };
    }

    case "SAVE_MINE": {
      const mine = action.payload;
      const existing = state.mines.find(m => m.id === mine.id);
      const mines = existing
        ? state.mines.map(m => m.id === mine.id ? mine : m)
        : [...state.mines, mine];
      const calc = calculateEmissions(mine);
      return {
        ...state,
        mines,
        activeMineId: mine.id,
        calculations: { ...state.calculations, [mine.id]: calc },
        monthlyData: {
          ...state.monthlyData,
          [mine.id]: state.monthlyData[mine.id] || generateMonthlyEstimate(calc.total_tco2e),
        },
        historicalData: {
          ...state.historicalData,
          [mine.id]: state.historicalData[mine.id] || [
            { year: mine.year, total_tco2e: calc.total_tco2e, production: mine.coal_production_tonnes },
          ],
        },
      };
    }

    case "SET_ACTIVE_MINE":
      return { ...state, activeMineId: action.payload };

    case "SAVE_SCENARIO":
      return { ...state, scenarios: [...state.scenarios, action.payload] };

    case "DELETE_SCENARIO":
      return { ...state, scenarios: state.scenarios.filter(s => s.id !== action.payload) };

    case "ADD_HISTORICAL": {
      const { mineId, entry } = action.payload;
      const existing = state.historicalData[mineId] || [];
      const updated = existing.some(h => h.year === entry.year)
        ? existing.map(h => h.year === entry.year ? entry : h)
        : [...existing, entry].sort((a, b) => a.year - b.year);
      return {
        ...state,
        historicalData: { ...state.historicalData, [mineId]: updated },
      };
    }

    case "NOTIFY":
      return {
        ...state,
        notifications: [...state.notifications, { id: Date.now(), ...action.payload }],
      };

    case "DISMISS_NOTIFY":
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };

    case "HYDRATE":
      return { ...initialState, ...action.payload };

    default:
      return state;
  }
}

function generateMonthlyEstimate(totalTco2e) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const weights = [0.085, 0.078, 0.090, 0.088, 0.092, 0.080, 0.075, 0.078, 0.082, 0.087, 0.085, 0.090];
  return months.map((month, i) => ({
    month,
    scope1: Math.round(totalTco2e * weights[i] * 0.83),
    scope2: Math.round(totalTco2e * weights[i] * 0.17),
    methane: Math.round(totalTco2e * weights[i] * 0.29),
  }));
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...init, ...parsed };
      }
    } catch (e) { /* ignore */ }
    return init;
  });

  useEffect(() => {
    try {
      const { notifications, ...rest } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
    } catch (e) { /* ignore */ }
  }, [state]);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/** Convenience selector — active mine calculation result */
export function useActiveMine() {
  const { state } = useStore();
  const mine = state.mines.find(m => m.id === state.activeMineId) || null;
  const calc = mine ? state.calculations[mine.id] || null : null;
  const monthly = mine ? state.monthlyData[mine.id] || [] : [];
  const historical = mine ? state.historicalData[mine.id] || [] : [];
  return { mine, calc, monthly, historical };
}
