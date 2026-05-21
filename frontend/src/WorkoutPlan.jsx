import { useMemo, useState } from "react";
import { PLAN, CARDIO_TYPES, WEEKLY_SCHEDULE, REFS, formatDate, progressArrow, logDisplay } from "./data.js";
import { getCurrentSelection } from "./selection.js";

// Shared chip style
const chip = (color, bg = `${color}1a`, border = `${color}40`) => ({
  fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase",
  padding: "3px 9px", borderRadius: 4, background: bg, color, border: `1px solid ${border}`, fontWeight: 600,
});

// Format an ISO timestamp as the local YYYY-MM-DD string that <input type="date"> expects.
function toDateInput(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Swap the calendar date on an ISO timestamp while preserving its original local time-of-day.
function mergeDate(originalIso, dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const next = new Date(originalIso);
  next.setFullYear(y, m - 1, d);
  return next.toISOString();
}

const dateInputStyle = { padding: "10px 12px", background: "#ffffff", border: "1px solid #d6d2c8", borderRadius: 6, fontSize: 14, color: "#1a1a1a" };

// Tiny "Edit"/"Delete"/"Cancel"/"Save" buttons used inside the history rows.
const smallBtn = (variant) => {
  const styles = {
    edit:   { bg: "#f0ede5", color: "#444",    border: "#d6d2c8" },
    cancel: { bg: "#f0ede5", color: "#666",    border: "#d6d2c8" },
    save:   { bg: "#2d7a4f", color: "#ffffff", border: "#2d7a4f" },
    danger: { bg: "#ffffff", color: "#c0392b", border: "#e5c2bd" },
  }[variant];
  return {
    padding: "8px 12px", background: styles.bg, color: styles.color,
    border: `1px solid ${styles.border}`, borderRadius: 6,
    fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
  };
};

// Editable history row for a lift entry — read mode by default, switches to
// inline edit form when the user taps Edit. Save updates in place; Delete
// removes the entry after confirmation; Cancel reverts without saving.
function ExerciseLogRow({ entry, index, last, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [weight, setWeight] = useState(entry.weight ?? "");
  const [reps, setReps] = useState(entry.reps ?? "");
  const [unit, setUnit] = useState(entry.unit || "lbs");
  const [note, setNote] = useState(entry.note || "");
  const [dateStr, setDateStr] = useState(toDateInput(entry.date));
  const [err, setErr] = useState("");

  const startEdit = () => {
    setWeight(entry.weight ?? "");
    setReps(entry.reps ?? "");
    setUnit(entry.unit || "lbs");
    setNote(entry.note || "");
    setDateStr(toDateInput(entry.date));
    setErr("");
    setEditing(true);
  };

  const save = () => {
    const w = parseFloat(weight);
    const r = parseInt(reps);
    const validW = w > 0;
    const validR = r > 0;
    if (!validW && !validR) { setErr("Enter a weight or reps"); return; }
    const updated = { date: mergeDate(entry.date, dateStr), note: note.trim() };
    if (validW) { updated.weight = w; updated.unit = unit; }
    if (validR) updated.reps = r;
    onUpdate(index, updated);
    setEditing(false);
  };

  const remove = () => {
    if (window.confirm("Delete this entry?")) onDelete(index);
  };

  if (!editing) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderBottom: last ? "none" : "1px solid #ebe7df" }}>
        <span style={{ fontSize: 12, color: "#888", minWidth: 78 }}>{formatDate(entry.date)}</span>
        <span style={{ fontSize: 18, fontFamily: "'Bebas Neue', sans-serif", color: "#c96a1a", letterSpacing: "0.04em" }}>{logDisplay(entry)}</span>
        {entry.note && <span style={{ fontSize: 12, color: "#666", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.note}</span>}
        <button onClick={startEdit} style={{ ...smallBtn("edit"), marginLeft: "auto" }}>Edit</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "12px 16px", borderBottom: last ? "none" : "1px solid #ebe7df", background: "#fbf9f4" }}>
      <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>Editing entry from {formatDate(entry.date)}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input type="date" value={dateStr} onChange={e => setDateStr(e.target.value)} style={dateInputStyle} />
        <input type="number" inputMode="decimal" placeholder="Weight" value={weight} onChange={e => { setWeight(e.target.value); setErr(""); }} style={{ width: 90, padding: "10px 12px", background: "#ffffff", border: `1px solid ${err ? "#c0392b" : "#d6d2c8"}`, borderRadius: 6, fontSize: 16 }} />
        <div style={{ display: "flex", gap: 4 }}>
          {["lbs", "kg"].map(u => (
            <button key={u} onClick={() => setUnit(u)} style={{ padding: "10px 12px", background: unit === u ? "#e8832a" : "#ffffff", border: `1px solid ${unit === u ? "#e8832a" : "#d6d2c8"}`, borderRadius: 6, color: unit === u ? "#ffffff" : "#666", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{u}</button>
          ))}
        </div>
        <input type="number" inputMode="numeric" placeholder="Reps" value={reps} onChange={e => { setReps(e.target.value); setErr(""); }} style={{ width: 85, padding: "10px 12px", background: "#ffffff", border: `1px solid ${err ? "#c0392b" : "#d6d2c8"}`, borderRadius: 6, fontSize: 16 }} />
        <input type="text" placeholder="Note" value={note} onChange={e => setNote(e.target.value)} style={{ flex: 1, minWidth: 120, padding: "10px 12px", background: "#ffffff", border: "1px solid #d6d2c8", borderRadius: 6, fontSize: 14 }} />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <button onClick={save} style={smallBtn("save")}>Save</button>
        <button onClick={() => setEditing(false)} style={smallBtn("cancel")}>Cancel</button>
        <button onClick={remove} style={{ ...smallBtn("danger"), marginLeft: "auto" }}>Delete</button>
      </div>
      {err && <div style={{ fontSize: 12, color: "#c0392b", marginTop: 6 }}>{err}</div>}
    </div>
  );
}

function CardioLogRow({ entry, index, last, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [duration, setDuration] = useState(entry.duration ?? "");
  const [note, setNote] = useState(entry.note || "");
  const [dateStr, setDateStr] = useState(toDateInput(entry.date));
  const [err, setErr] = useState("");

  const startEdit = () => {
    setDuration(entry.duration ?? "");
    setNote(entry.note || "");
    setDateStr(toDateInput(entry.date));
    setErr("");
    setEditing(true);
  };

  const save = () => {
    const d = parseInt(duration);
    if (!(d > 0)) { setErr("Enter minutes"); return; }
    onUpdate(index, { date: mergeDate(entry.date, dateStr), duration: d, note: note.trim() });
    setEditing(false);
  };

  const remove = () => {
    if (window.confirm("Delete this entry?")) onDelete(index);
  };

  if (!editing) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderBottom: last ? "none" : "1px solid #ebe7df" }}>
        <span style={{ fontSize: 12, color: "#888", minWidth: 78 }}>{formatDate(entry.date)}</span>
        <span style={{ fontSize: 18, fontFamily: "'Bebas Neue', sans-serif", color: "#c96a1a", letterSpacing: "0.04em" }}>{entry.duration} min</span>
        {entry.note && <span style={{ fontSize: 12, color: "#666", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.note}</span>}
        <button onClick={startEdit} style={{ ...smallBtn("edit"), marginLeft: "auto" }}>Edit</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "12px 16px", borderBottom: last ? "none" : "1px solid #ebe7df", background: "#fbf9f4" }}>
      <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>Editing entry from {formatDate(entry.date)}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input type="date" value={dateStr} onChange={e => setDateStr(e.target.value)} style={dateInputStyle} />
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input type="number" inputMode="numeric" placeholder="Minutes" value={duration} onChange={e => { setDuration(e.target.value); setErr(""); }} style={{ width: 100, padding: "10px 12px", background: "#ffffff", border: `1px solid ${err ? "#c0392b" : "#d6d2c8"}`, borderRadius: 6, fontSize: 16 }} />
          <span style={{ fontSize: 13, color: "#888" }}>min</span>
        </div>
        <input type="text" placeholder="Note" value={note} onChange={e => setNote(e.target.value)} style={{ flex: 1, minWidth: 120, padding: "10px 12px", background: "#ffffff", border: "1px solid #d6d2c8", borderRadius: 6, fontSize: 14 }} />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        <button onClick={save} style={smallBtn("save")}>Save</button>
        <button onClick={() => setEditing(false)} style={smallBtn("cancel")}>Cancel</button>
        <button onClick={remove} style={{ ...smallBtn("danger"), marginLeft: "auto" }}>Delete</button>
      </div>
      {err && <div style={{ fontSize: 12, color: "#c0392b", marginTop: 6 }}>{err}</div>}
    </div>
  );
}

function ExerciseCard({ ex, index, allLogs, onSaveLog, onUpdateLog, onDeleteLog }) {
  const [logOpen, setLogOpen] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [unit, setUnit] = useState("lbs");
  const [note, setNote] = useState("");
  const [saveError, setSaveError] = useState("");

  const exLogs = allLogs[ex.name] || [];
  const lastLog = exLogs[0];
  const arrow = progressArrow(exLogs);

  const handleSave = () => {
    const w = parseFloat(weight);
    const r = parseInt(reps);
    const validW = w > 0;
    const validR = r > 0;
    if (!validW && !validR) {
      setSaveError("Enter a weight or reps");
      return;
    }
    const entry = { date: new Date().toISOString(), note: note.trim() };
    if (validW) { entry.weight = w; entry.unit = unit; }
    if (validR) entry.reps = r;
    onSaveLog(ex.name, entry);
    setLogOpen(false);
    setWeight(""); setReps(""); setNote(""); setSaveError("");
  };

  const clearError = () => { if (saveError) setSaveError(""); };

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e8e4dc", borderLeft: ex.knee ? "4px solid #4a9b6f" : "4px solid #d6d2c8", borderRadius: 8, overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", gap: 14, padding: "16px 16px", alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: "#1a1a1a", lineHeight: 1.3 }}>{index + 1}. {ex.name}</span>
            <span style={{ fontSize: 11, color: "#888", letterSpacing: "0.05em", textTransform: "uppercase", fontWeight: 600 }}>{ex.muscle}</span>
          </div>
          {lastLog && (
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 17, color: "#c96a1a", fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.04em", fontWeight: 600 }}>{logDisplay(lastLog)}</span>
              {arrow && <span style={{ fontSize: 14, color: arrow.color, fontWeight: 700 }}>{arrow.symbol}</span>}
              <span style={{ fontSize: 12, color: "#777" }}>{formatDate(lastLog.date)}{lastLog.note ? ` · ${lastLog.note}` : ""}</span>
            </div>
          )}
          <div style={{ fontSize: 13, color: "#555", marginTop: 8, lineHeight: 1.55 }}>{ex.notes}</div>
          <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
            {ex.knee && <span style={chip("#2d7a4f", "#e7f3ed", "#2d7a4f33")}>Knee Safe</span>}
            {ex.vanity && <span style={chip("#a07c0e", "#fbf2d8", "#a07c0e33")}>Aesthetic Focus</span>}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, minWidth: 88 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 30, color: "#c96a1a", lineHeight: 1, letterSpacing: "0.03em" }}>{ex.sets}</div>
              <div style={{ fontSize: 10, color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>Sets</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 17, color: "#c96a1a", lineHeight: 1.1 }}>{ex.reps}</div>
              <div style={{ fontSize: 10, color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>Reps</div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#555" }}>{ex.rest}</div>
            <div style={{ fontSize: 10, color: "#999", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>Rest</div>
          </div>
          <button onClick={() => { setLogOpen(o => !o); setHistOpen(false); }} style={{ marginTop: 4, padding: "10px 14px", background: logOpen ? "#eeeae0" : "#e8832a", border: "none", borderRadius: 6, color: logOpen ? "#666" : "#ffffff", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", cursor: "pointer" }}>
            {logOpen ? "✕ Close" : "+ Log"}
          </button>
        </div>
      </div>

      {logOpen && (
        <div style={{ borderTop: "1px solid #ebe7df", padding: "14px 16px", background: "#faf8f3", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <input type="number" inputMode="decimal" placeholder="Weight" value={weight} onChange={e => { setWeight(e.target.value); clearError(); }} onKeyDown={e => e.key === "Enter" && handleSave()} autoFocus style={{ width: 90, padding: "10px 12px", background: "#ffffff", border: `1px solid ${saveError ? "#c0392b" : "#d6d2c8"}`, borderRadius: 6, color: "#1a1a1a", fontSize: 16, outline: "none" }} />
          <div style={{ display: "flex", gap: 4 }}>
            {["lbs", "kg"].map(u => (
              <button key={u} onClick={() => setUnit(u)} style={{ padding: "10px 12px", background: unit === u ? "#e8832a" : "#ffffff", border: `1px solid ${unit === u ? "#e8832a" : "#d6d2c8"}`, borderRadius: 6, color: unit === u ? "#ffffff" : "#666", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{u}</button>
            ))}
          </div>
          <input type="number" inputMode="numeric" placeholder="Reps" value={reps} onChange={e => { setReps(e.target.value); clearError(); }} onKeyDown={e => e.key === "Enter" && handleSave()} style={{ width: 85, padding: "10px 12px", background: "#ffffff", border: `1px solid ${saveError ? "#c0392b" : "#d6d2c8"}`, borderRadius: 6, color: "#1a1a1a", fontSize: 16, outline: "none" }} />
          <input type="text" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSave()} style={{ flex: 1, minWidth: 120, padding: "10px 12px", background: "#ffffff", border: "1px solid #d6d2c8", borderRadius: 6, color: "#1a1a1a", fontSize: 14, outline: "none" }} />
          <button onClick={handleSave} style={{ padding: "10px 22px", background: "#2d7a4f", border: "none", borderRadius: 6, color: "#ffffff", fontSize: 14, fontWeight: 700, letterSpacing: "0.04em", cursor: "pointer" }}>Save</button>
          {saveError && <div style={{ width: "100%", fontSize: 12, color: "#c0392b", marginTop: 2 }}>{saveError}</div>}
        </div>
      )}

      {exLogs.length > 0 && (
        <button onClick={() => { setHistOpen(o => !o); setLogOpen(false); }} style={{ width: "100%", textAlign: "left", padding: "11px 16px", background: "none", border: "none", borderTop: "1px solid #ebe7df", color: "#888", fontSize: 12, letterSpacing: "0.06em", fontWeight: 600, cursor: "pointer", textTransform: "uppercase" }}>
          {histOpen ? "▾" : "▸"} History ({exLogs.length})
        </button>
      )}

      {histOpen && (
        <div style={{ borderTop: "1px solid #ebe7df", background: "#ffffff" }}>
          {exLogs.map((entry, i) => (
            <ExerciseLogRow
              key={`${entry.date}-${i}`}
              entry={entry}
              index={i}
              last={i === exLogs.length - 1}
              onUpdate={(idx, updated) => onUpdateLog(ex.name, idx, updated)}
              onDelete={(idx) => onDeleteLog(ex.name, idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CardioCard({ cardio, allLogs, onSaveLog, onUpdateLog, onDeleteLog }) {
  const [logOpen, setLogOpen] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [duration, setDuration] = useState("");
  const [note, setNote] = useState("");

  const key = `cardio:${cardio.name}`;
  const cardioLogs = allLogs[key] || [];
  const lastLog = cardioLogs[0];

  const handleSave = () => {
    const val = parseInt(duration);
    if (!val || val <= 0) return;
    onSaveLog(key, { date: new Date().toISOString(), duration: val, note: note.trim() });
    setLogOpen(false);
    setDuration("");
    setNote("");
  };

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e8e4dc", borderLeft: `4px solid ${cardio.priorityColor}`, borderRadius: 8, overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
      <div style={{ padding: "16px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
              <span style={{ fontSize: 22 }}>{cardio.icon}</span>
              <span style={{ fontSize: 16, fontWeight: 600, color: "#1a1a1a" }}>{cardio.name}</span>
              <span style={chip(cardio.priorityColor)}>{cardio.priority}</span>
            </div>

            {lastLog && (
              <div style={{ marginTop: 2, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 17, color: "#c96a1a", fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.04em" }}>{lastLog.duration} min</span>
                <span style={{ fontSize: 12, color: "#777" }}>{formatDate(lastLog.date)}{lastLog.note ? ` · ${lastLog.note}` : ""}</span>
              </div>
            )}

            <div style={{ fontSize: 13, color: "#555", marginBottom: 8 }}>
              <span style={{ color: "#888", fontWeight: 600 }}>Intensity: </span>{cardio.intensity}
            </div>
            <div style={{ fontSize: 13, color: "#555", lineHeight: 1.55 }}>{cardio.notes}</div>

            <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
              <span style={chip("#666", "#f0ede5", "#d6d2c8")}>Target: {cardio.duration}</span>
              {cardio.knee && <span style={chip("#2d7a4f", "#e7f3ed", "#2d7a4f33")}>Knee Safe</span>}
            </div>
          </div>

          <button onClick={() => { setLogOpen(o => !o); setHistOpen(false); }} style={{ padding: "10px 14px", background: logOpen ? "#eeeae0" : "#e8832a", border: "none", borderRadius: 6, color: logOpen ? "#666" : "#ffffff", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", cursor: "pointer", whiteSpace: "nowrap" }}>
            {logOpen ? "✕ Close" : "+ Log"}
          </button>
        </div>
      </div>

      {logOpen && (
        <div style={{ borderTop: "1px solid #ebe7df", padding: "14px 16px", background: "#faf8f3", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="number" inputMode="numeric" placeholder="Minutes" value={duration} onChange={e => setDuration(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSave()} autoFocus style={{ width: 100, padding: "10px 12px", background: "#ffffff", border: "1px solid #d6d2c8", borderRadius: 6, color: "#1a1a1a", fontSize: 16, outline: "none" }} />
            <span style={{ fontSize: 13, color: "#888" }}>min</span>
          </div>
          <input type="text" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSave()} style={{ flex: 1, minWidth: 120, padding: "10px 12px", background: "#ffffff", border: "1px solid #d6d2c8", borderRadius: 6, color: "#1a1a1a", fontSize: 14, outline: "none" }} />
          <button onClick={handleSave} style={{ padding: "10px 22px", background: "#2d7a4f", border: "none", borderRadius: 6, color: "#ffffff", fontSize: 14, fontWeight: 700, letterSpacing: "0.04em", cursor: "pointer" }}>Save</button>
        </div>
      )}

      {cardioLogs.length > 0 && (
        <button onClick={() => { setHistOpen(o => !o); setLogOpen(false); }} style={{ width: "100%", textAlign: "left", padding: "11px 16px", background: "none", border: "none", borderTop: "1px solid #ebe7df", color: "#888", fontSize: 12, letterSpacing: "0.06em", fontWeight: 600, cursor: "pointer", textTransform: "uppercase" }}>
          {histOpen ? "▾" : "▸"} History ({cardioLogs.length})
        </button>
      )}

      {histOpen && (
        <div style={{ borderTop: "1px solid #ebe7df", background: "#ffffff" }}>
          {cardioLogs.map((entry, i) => (
            <CardioLogRow
              key={`${entry.date}-${i}`}
              entry={entry}
              index={i}
              last={i === cardioLogs.length - 1}
              onUpdate={(idx, updated) => onUpdateLog(key, idx, updated)}
              onDelete={(idx) => onDeleteLog(key, idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WorkoutPlan({ allLogs, onSaveLog, onUpdateLog, onDeleteLog, saveStatus }) {
  const [activeTab, setActiveTab] = useState("A");
  const [showRefs, setShowRefs] = useState(false);
  const [showBank, setShowBank] = useState(false);

  const selection = useMemo(() => getCurrentSelection(allLogs), [allLogs]);

  const isCardioTab = activeTab === "CARDIO";
  const day = !isCardioTab ? PLAN[activeTab] : null;
  const exercises = day ? selection[activeTab] : [];
  const loggedCount = exercises.filter(ex => (allLogs[ex.name] || []).length > 0).length;
  const pickedNames = new Set(exercises.map(ex => ex.name));
  const benchedExercises = day ? day.bank.filter(ex => !pickedNames.has(ex.name)) : [];

  const weekLabel = selection.meta.weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const sourceBlurb =
    selection.meta.source === "rotated" ? "rotated for least-worked muscles" :
    selection.meta.source === "inherited" ? "carried over (light week)" :
    "starter selection";

  const typeColors = { lift: "#e8832a", cardio: "#4a9b6f", rest: "#999" };

  const tabs = [
    ...Object.entries(PLAN).map(([key, val]) => ({ key, label: key === "C" ? "Day C (opt)" : val.label })),
    { key: "CARDIO", label: "Cardio" },
  ];

  return (
    <>
      <div style={{ padding: "14px 18px", borderBottom: "1px solid #e8e4dc", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", background: "#fbf9f4" }}>
        <div style={{ display: "flex", gap: 4, background: "#ffffff", padding: 4, borderRadius: 8, border: "1px solid #e0dcd4", flexWrap: "wrap" }}>
          {tabs.map(({ key, label }) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              padding: "9px 14px",
              background: activeTab === key ? (key === "CARDIO" ? "#2d7a4f" : "#e8832a") : "transparent",
              border: "none", borderRadius: 6, cursor: "pointer",
              fontSize: 13, fontWeight: 600, letterSpacing: "0.02em",
              color: activeTab === key ? "#ffffff" : "#666",
            }}>{label}</button>
          ))}
        </div>

      </div>

      {!isCardioTab && day && (
        <>
          <div style={{ padding: "16px 18px 6px", display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, letterSpacing: "0.04em", color: "#1a1a1a" }}>{day.focus}</div>
            <div style={{ fontSize: 12, color: "#888", letterSpacing: "0.02em" }}>
              {loggedCount} of {exercises.length} logged
              {saveStatus === "saving" && <span style={{ color: "#888", marginLeft: 10 }}>· Saving…</span>}
              {saveStatus === "saved" && <span style={{ color: "#2d7a4f", marginLeft: 10 }}>· Saved</span>}
              {saveStatus === "error" && <span style={{ color: "#c0392b", marginLeft: 10 }}>· Save failed</span>}
            </div>
          </div>
          <div style={{ padding: "0 18px", fontSize: 11, color: "#888", letterSpacing: "0.04em", textTransform: "uppercase", fontWeight: 600 }}>
            Week of {weekLabel} · {sourceBlurb} · {exercises.length} of {day.bank.length} from bank
          </div>
          <div style={{ margin: "10px 18px", padding: "12px 14px", background: "#eef3f8", border: "1px solid #d2dee9", borderRadius: 8, fontSize: 12, color: "#3c5d7a", lineHeight: 1.65 }}>
            <span style={{ fontWeight: 700, color: "#1f4769" }}>Programming basis:</span> Rep ranges split between 6–10 (strength) and 10–20 (hypertrophy). Full-body trains each muscle 2× weekly (Schoenfeld et al., 2016). Lower body is hip-dominant to minimize patellofemoral compression (Escamilla, 2001). Aim for 0–3 reps left in the tank.
          </div>
          <div style={{ padding: "6px 18px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
            {exercises.map((ex, i) => (
              <ExerciseCard key={`${activeTab}-${ex.name}`} ex={ex} index={i} allLogs={allLogs} onSaveLog={onSaveLog} onUpdateLog={onUpdateLog} onDeleteLog={onDeleteLog} />
            ))}
          </div>
          {benchedExercises.length > 0 && (
            <div style={{ padding: "0 18px 24px" }}>
              <button
                onClick={() => setShowBank(s => !s)}
                style={{ width: "100%", textAlign: "left", padding: "11px 14px", background: "#ffffff", border: "1px solid #e8e4dc", borderRadius: 8, color: "#888", fontSize: 12, letterSpacing: "0.06em", fontWeight: 600, cursor: "pointer", textTransform: "uppercase" }}
              >
                {showBank ? "▾" : "▸"} Rest of bank ({benchedExercises.length})
              </button>
              {showBank && (
                <div style={{ marginTop: 8, background: "#ffffff", border: "1px solid #e8e4dc", borderRadius: 8, overflow: "hidden" }}>
                  {benchedExercises.map((ex, i) => (
                    <div key={ex.name} style={{ padding: "10px 14px", borderBottom: i < benchedExercises.length - 1 ? "1px solid #ebe7df" : "none", display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 14, color: "#1a1a1a", fontWeight: 500 }}>{ex.name}</span>
                      <span style={{ fontSize: 10, color: "#888", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>{ex.muscle}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {isCardioTab && (
        <>
          <div style={{ padding: "16px 18px 6px", display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, letterSpacing: "0.04em", color: "#1a1a1a" }}>Cardiovascular Training</div>
            {saveStatus && (
              <div style={{ fontSize: 12, color: "#888" }}>
                {saveStatus === "saving" && <span>Saving…</span>}
                {saveStatus === "saved" && <span style={{ color: "#2d7a4f" }}>Saved</span>}
                {saveStatus === "error" && <span style={{ color: "#c0392b" }}>Save failed</span>}
              </div>
            )}
          </div>

          <div style={{ margin: "10px 18px", padding: "12px 14px", background: "#eef3f8", border: "1px solid #d2dee9", borderRadius: 8, fontSize: 12, color: "#3c5d7a", lineHeight: 1.65 }}>
            <span style={{ fontWeight: 700, color: "#1f4769" }}>Programming basis:</span> 2–3 sessions per week at Zone 2. Low-to-moderate cardio separated from lifting doesn't blunt hypertrophy (Wilson et al., 2012). On lifting days, do cardio after — never before. Target: 150 min/wk.
          </div>

          <div style={{ padding: "6px 18px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
            {CARDIO_TYPES.map((cardio) => (
              <CardioCard key={cardio.name} cardio={cardio} allLogs={allLogs} onSaveLog={onSaveLog} onUpdateLog={onUpdateLog} onDeleteLog={onDeleteLog} />
            ))}
          </div>

          <div style={{ margin: "0 18px 24px", background: "#ffffff", border: "1px solid #e8e4dc", borderRadius: 8, overflow: "hidden", boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
            <div style={{ padding: "13px 16px", borderBottom: "1px solid #ebe7df", background: "#fbf9f4" }}>
              <div style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: "#666", fontWeight: 700 }}>Sample Weekly Schedule</div>
            </div>
            {WEEKLY_SCHEDULE.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderBottom: i < WEEKLY_SCHEDULE.length - 1 ? "1px solid #ebe7df" : "none" }}>
                <span style={{ fontSize: 13, color: "#888", minWidth: 80, fontWeight: 600 }}>{item.day}</span>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: typeColors[item.type], flexShrink: 0 }} />
                <span style={{ fontSize: 14, color: item.type === "rest" ? "#999" : "#1a1a1a" }}>{item.activity}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <button onClick={() => setShowRefs(r => !r)} style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 18px", padding: "14px 0", borderTop: "1px solid #e8e4dc", borderBottom: "none", borderLeft: "none", borderRight: "none", background: "none", color: "#777", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer", width: "calc(100% - 36px)", fontWeight: 600 }}>
        <span>{showRefs ? "▾" : "▸"}</span>
        Scientific References ({REFS.length})
      </button>

      {showRefs && (
        <div style={{ padding: "0 18px 32px", display: "flex", flexDirection: "column", gap: 10 }}>
          {REFS.map((ref, i) => (
            <div key={i} style={{ background: "#ffffff", border: "1px solid #e8e4dc", padding: "13px 14px", borderRadius: 8 }}>
              <div style={{ fontSize: 13, color: "#1a1a1a", marginBottom: 2, fontWeight: 600 }}>{ref.author} ({ref.year}) — {ref.title}</div>
              <div style={{ fontSize: 11, color: "#888", letterSpacing: "0.04em", marginBottom: 8 }}>{ref.journal}</div>
              <div style={{ fontSize: 12, color: "#555", lineHeight: 1.6, paddingTop: 8, borderTop: "1px solid #ebe7df" }}>{ref.note}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
