import { useState, useEffect, useCallback } from "react";
import WorkoutPlan from "./WorkoutPlan.jsx";
import Stats from "./Stats.jsx";
import { fetchLogs, addLog, updateLog, deleteLog } from "./api.js";

export default function App() {
  const [view, setView] = useState("plan");
  const [allLogs, setAllLogs] = useState({});
  const [saveStatus, setSaveStatus] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const logs = await fetchLogs();
        setAllLogs(logs || {});
      } catch (err) {
        setLoadError(err.message || "Failed to load logs.");
      }
    })();
  }, []);

  const flashStatus = (s) => {
    setSaveStatus(s);
    setTimeout(() => setSaveStatus(null), s === "error" ? 2500 : 1800);
  };

  const handleSaveLog = useCallback(async (key, entry) => {
    setSaveStatus("saving");
    setAllLogs(prev => {
      const updated = { ...prev };
      const existing = updated[key] ? [...updated[key]] : [];
      existing.unshift(entry);
      if (existing.length > 30) existing.length = 30;
      updated[key] = existing;
      return updated;
    });
    try { await addLog(key, entry); flashStatus("saved"); }
    catch { flashStatus("error"); }
  }, []);

  const handleUpdateLog = useCallback(async (key, index, entry) => {
    setSaveStatus("saving");
    setAllLogs(prev => {
      const updated = { ...prev };
      const list = [...(updated[key] || [])];
      if (index >= 0 && index < list.length) {
        list[index] = entry;
        updated[key] = list;
      }
      return updated;
    });
    try { await updateLog(key, index, entry); flashStatus("saved"); }
    catch { flashStatus("error"); }
  }, []);

  const handleDeleteLog = useCallback(async (key, index) => {
    setSaveStatus("saving");
    setAllLogs(prev => {
      const updated = { ...prev };
      const list = [...(updated[key] || [])];
      if (index >= 0 && index < list.length) {
        list.splice(index, 1);
        if (list.length === 0) delete updated[key];
        else updated[key] = list;
      }
      return updated;
    });
    try { await deleteLog(key, index); flashStatus("saved"); }
    catch { flashStatus("error"); }
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#faf8f3", color: "#1a1a1a", fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
        body { background: #faf8f3; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
        input::placeholder { color: #b0a999; }
        button { font-family: inherit; }
      `}</style>

      {/* Minimal top bar */}
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "16px 18px 14px", borderBottom: "1px solid #e8e4dc", background: "#ffffff", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, letterSpacing: "0.04em", color: "#1a1a1a" }}>WORKOUT</div>
        <div style={{ display: "flex", gap: 6 }}>
          {[["plan", "Plan"], ["stats", "Stats"]].map(([key, label]) => (
            <button key={key} onClick={() => setView(key)} style={{
              padding: "10px 18px",
              background: view === key ? "#e8832a" : "#f0ede5",
              color: view === key ? "#ffffff" : "#444",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}>{label}</button>
          ))}
        </div>
      </header>

      {loadError && (
        <div style={{ margin: "14px 18px 0", padding: "10px 14px", background: "#fdecec", border: "1px solid #f5cccc", borderRadius: 6, fontSize: 13, color: "#a02818" }}>
          Couldn't load logs from server: {loadError}
        </div>
      )}

      {view === "plan"
        ? <WorkoutPlan allLogs={allLogs} onSaveLog={handleSaveLog} onUpdateLog={handleUpdateLog} onDeleteLog={handleDeleteLog} saveStatus={saveStatus} />
        : <Stats allLogs={allLogs} />}
    </div>
  );
}
