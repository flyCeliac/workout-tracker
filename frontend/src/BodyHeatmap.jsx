import Model from "react-body-highlighter";

// Map our exercise muscle labels (from data.js) to react-body-highlighter
// muscle names. Compound labels split across multiple regions.
export const MUSCLE_TO_REGIONS = {
  "Chest": ["chest"],
  "Shoulders": ["front-deltoids"],
  "Hamstrings / Glutes": ["hamstring", "gluteal"],
  "Hamstrings": ["hamstring"],
  "Triceps": ["triceps"],
  "Mid Back / Lats": ["upper-back"],
  "Mid Back": ["upper-back"],
  "Rear Delts": ["back-deltoids"],
  "Glutes": ["gluteal"],
  "Quads / Glutes": ["quadriceps", "gluteal"],
  "Biceps / Brachialis": ["biceps"],
  "Chest / Triceps": ["chest", "triceps"],
  "Lats / Serratus": ["upper-back", "obliques"],
  "Calves": ["calves"],
  "Core": ["abs"],
};

// 5-stop ramp from light to dark green. Library indexes: frequency-1.
const COLOR_RAMP = ["#d2e4d6", "#a3c5ad", "#6ea182", "#3a7e54", "#1f5b3a"];
const BODY_COLOR = "#d8d4cc";
const BUCKETS = COLOR_RAMP.length;

function bucketize(work, max) {
  if (!work || !max) return 0;
  // sqrt scale so light work still registers visibly
  const t = Math.min(1, Math.sqrt(work / max));
  return Math.max(1, Math.ceil(t * BUCKETS));
}

function buildData(work) {
  const max = Math.max(0, ...Object.values(work));
  if (!max) return [];
  return Object.entries(work)
    .filter(([, v]) => v > 0)
    .map(([muscle, v]) => ({
      name: "Weekly volume",
      muscles: [muscle],
      frequency: bucketize(v, max),
    }));
}

function Legend() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, justifyContent: "center" }}>
      <span style={{ fontSize: 11, color: "#888" }}>Less</span>
      <div style={{ display: "flex", borderRadius: 4, overflow: "hidden", border: "1px solid #d6d2c8" }}>
        {COLOR_RAMP.map((c, i) => (
          <div key={i} style={{ width: 24, height: 12, background: c }} />
        ))}
      </div>
      <span style={{ fontSize: 11, color: "#888" }}>More</span>
    </div>
  );
}

export default function BodyHeatmap({ work, weekLabel, onPrev, onNext, onToday, isCurrentWeek }) {
  const data = buildData(work);
  const hasWork = data.length > 0;

  const figureStyle = { width: "100%", maxWidth: 160, padding: "0 4px" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 8 }}>
        <button onClick={onPrev} style={navBtnStyle} aria-label="Previous week">‹</button>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.03em", color: "#1a1a1a" }}>{weekLabel}</div>
          {!isCurrentWeek && (
            <button onClick={onToday} style={{ background: "none", border: "none", color: "#c96a1a", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", cursor: "pointer", padding: 0 }}>This week</button>
          )}
        </div>
        <button onClick={onNext} style={navBtnStyle} aria-label="Next week">›</button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Model
            data={data}
            type="anterior"
            highlightedColors={COLOR_RAMP}
            bodyColor={BODY_COLOR}
            style={figureStyle}
          />
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#888", fontWeight: 700 }}>Front</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Model
            data={data}
            type="posterior"
            highlightedColors={COLOR_RAMP}
            bodyColor={BODY_COLOR}
            style={figureStyle}
          />
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#888", fontWeight: 700 }}>Back</div>
        </div>
      </div>

      {hasWork ? (
        <Legend />
      ) : (
        <div style={{ padding: "16px 8px", fontSize: 13, color: "#888", textAlign: "center" }}>
          No lift logs this week.
        </div>
      )}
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
