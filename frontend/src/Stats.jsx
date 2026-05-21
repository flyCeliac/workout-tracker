import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { PLAN } from "./data.js";
import BodyHeatmap, { MUSCLE_TO_REGIONS } from "./BodyHeatmap.jsx";

const DAY_MS = 86400000;
const LIFT_COLOR = "#e8832a";
const CARDIO_COLOR = "#2d7a4f";

function daysAgo(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS);
}

function isoDay(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function weekKey(iso) {
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function weekStart(iso) {
  const d = new Date(iso);
  d.setDate(d.getDate() - d.getDay());
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function weekRangeLabel(start) {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(start)} – ${fmt(end)}`;
}

function buildExerciseMeta() {
  const meta = {};
  for (const day of Object.values(PLAN)) {
    for (const ex of day.bank) {
      if (!meta[ex.name]) {
        meta[ex.name] = { muscle: ex.muscle, sets: ex.sets };
      }
    }
  }
  return meta;
}

export default function Stats({ allLogs }) {
  const meta = useMemo(buildExerciseMeta, []);
  const today = new Date();
  const [monthCursor, setMonthCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [weekCursor, setWeekCursor] = useState(startOfWeek(today));

  const allEntries = useMemo(() => {
    const arr = [];
    for (const [key, logs] of Object.entries(allLogs)) {
      const isCardio = key.startsWith("cardio:");
      for (const log of logs) {
        arr.push({ key, isCardio, name: isCardio ? key.slice(7) : key, ...log });
      }
    }
    return arr;
  }, [allLogs]);

  const dayTypes = useMemo(() => {
    const map = new Map();
    for (const e of allEntries) {
      const d = isoDay(e.date);
      const cur = map.get(d) || { lift: false, cardio: false };
      if (e.isCardio) cur.cardio = true; else cur.lift = true;
      map.set(d, cur);
    }
    return map;
  }, [allEntries]);

  const cardioByWeek = useMemo(() => {
    const out = new Map();
    for (const e of allEntries) {
      if (!e.isCardio) continue;
      if (daysAgo(e.date) > 84) continue;
      const wk = weekKey(e.date);
      const cur = out.get(wk) || { week: wk, label: weekStart(e.date), minutes: 0 };
      cur.minutes += e.duration || 0;
      out.set(wk, cur);
    }
    return [...out.values()].sort((a, b) => a.week.localeCompare(b.week));
  }, [allEntries]);

  const weekWork = useMemo(() => {
    const start = weekCursor.getTime();
    const end = start + 7 * DAY_MS;
    const out = {};
    for (const e of allEntries) {
      if (e.isCardio) continue;
      const t = new Date(e.date).getTime();
      if (t < start || t >= end) continue;
      const m = meta[e.name];
      if (!m) continue;
      const work = (e.weight || 1) * (e.reps || 0);
      if (!work) continue;
      const regions = MUSCLE_TO_REGIONS[m.muscle] || [];
      if (regions.length === 0) continue;
      const share = work / regions.length;
      for (const r of regions) {
        out[r] = (out[r] || 0) + share;
      }
    }
    return out;
  }, [allEntries, meta, weekCursor]);

  const isCurrentWeek = weekCursor.getTime() === startOfWeek(today).getTime();
  const stepWeek = (delta) => {
    const next = new Date(weekCursor);
    next.setDate(next.getDate() + delta * 7);
    setWeekCursor(next);
  };

  if (allEntries.length === 0) {
    return (
      <div style={{ padding: "60px 22px", textAlign: "center", color: "#888", fontSize: 15 }}>
        No logs yet. Switch to the <strong style={{ color: "#1a1a1a" }}>Plan</strong> view and tap <span style={{ color: "#c96a1a", fontWeight: 700 }}>+ Log</span> on any exercise to start tracking.
      </div>
    );
  }

  return (
    <div style={{ padding: "16px 18px 40px", display: "flex", flexDirection: "column", gap: 16 }}>

      <CalendarSection monthCursor={monthCursor} setMonthCursor={setMonthCursor} dayTypes={dayTypes} today={today} />

      <Section title="Cardio minutes per week" hint="Dashed line = 150 min/wk target">
        {cardioByWeek.length === 0 ? (
          <Empty>No cardio logs in the last 12 weeks.</Empty>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={cardioByWeek}>
              <CartesianGrid stroke="#ebe7df" />
              <XAxis dataKey="label" stroke="#888" tick={{ fontSize: 12 }} />
              <YAxis stroke="#888" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #d6d2c8", fontSize: 13, borderRadius: 6 }} />
              <ReferenceLine y={150} stroke={CARDIO_COLOR} strokeDasharray="4 4" strokeWidth={1.5} />
              <Bar dataKey="minutes" fill={CARDIO_COLOR} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Section>

      <Section title="Muscle work by week" hint="Darker green = more work this week">
        <BodyHeatmap
          work={weekWork}
          weekLabel={weekRangeLabel(weekCursor)}
          onPrev={() => stepWeek(-1)}
          onNext={() => stepWeek(1)}
          onToday={() => setWeekCursor(startOfWeek(today))}
          isCurrentWeek={isCurrentWeek}
        />
      </Section>

    </div>
  );
}

function CalendarSection({ monthCursor, setMonthCursor, dayTypes, today }) {
  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const monthLabel = monthCursor.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    cells.push(d);
  }

  const todayIso = isoDay(today.toISOString());
  const goPrev = () => setMonthCursor(new Date(year, month - 1, 1));
  const goNext = () => setMonthCursor(new Date(year, month + 1, 1));
  const goToday = () => setMonthCursor(new Date(today.getFullYear(), today.getMonth(), 1));
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  return (
    <div style={{ background: "#ffffff", border: "1px solid #e8e4dc", borderRadius: 8, padding: "16px", boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 8 }}>
        <button onClick={goPrev} style={navBtnStyle} aria-label="Previous month">‹</button>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: "0.03em", color: "#1a1a1a" }}>{monthLabel}</div>
          {!isCurrentMonth && (
            <button onClick={goToday} style={{ background: "none", border: "none", color: "#c96a1a", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", cursor: "pointer", padding: 0 }}>Today</button>
          )}
        </div>
        <button onClick={goNext} style={navBtnStyle} aria-label="Next month">›</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
          <div key={d} style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#888", fontWeight: 700, textAlign: "center", padding: "4px 0" }}>{d}</div>
        ))}
        {cells.map((d, i) => {
          const key = isoDay(d.toISOString());
          const inMonth = d.getMonth() === month;
          const isToday = key === todayIso;
          const type = dayTypes.get(key);
          return (
            <div key={i} style={{
              aspectRatio: "1 / 1",
              border: isToday ? `1.5px solid ${LIFT_COLOR}` : "1px solid #ebe7df",
              borderRadius: 6,
              background: inMonth ? "#fbfaf6" : "#f4f2ec",
              opacity: inMonth ? 1 : 0.45,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "4px 0 6px",
              minHeight: 44,
            }}>
              <div style={{ fontSize: 12, fontWeight: isToday ? 700 : 500, color: isToday ? LIFT_COLOR : "#1a1a1a" }}>{d.getDate()}</div>
              <div style={{ display: "flex", gap: 3, minHeight: 8 }}>
                {type?.lift && <span style={{ width: 8, height: 8, borderRadius: "50%", background: LIFT_COLOR }} />}
                {type?.cardio && <span style={{ width: 8, height: 8, borderRadius: "50%", background: CARDIO_COLOR }} />}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 14, fontSize: 12, color: "#666" }}>
        <LegendDot color={LIFT_COLOR} label="Lift" />
        <LegendDot color={CARDIO_COLOR} label="Cardio" />
      </div>
    </div>
  );
}

const navBtnStyle = {
  background: "#ffffff",
  border: "1px solid #d6d2c8",
  borderRadius: 6,
  width: 36,
  height: 36,
  fontSize: 20,
  color: "#1a1a1a",
  cursor: "pointer",
  lineHeight: 1,
};

function LegendDot({ color, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
      <span>{label}</span>
    </div>
  );
}

function Section({ title, hint, children }) {
  return (
    <div style={{ background: "#ffffff", border: "1px solid #e8e4dc", borderRadius: 8, padding: "16px", boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12, gap: 8, flexWrap: "wrap" }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: "0.03em", color: "#1a1a1a" }}>{title}</div>
        {hint && <div style={{ fontSize: 11, color: "#888" }}>{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Empty({ children }) {
  return <div style={{ padding: "24px 8px", fontSize: 13, color: "#888", textAlign: "center" }}>{children}</div>;
}
