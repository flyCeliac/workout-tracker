// Workout program data. All exercise definitions, cardio types, weekly
// schedule, and scientific references live here. Edit the program by editing
// this file — UI is read-only.

// Each day has a `bank` of 12+ exercises and a `slots` config that says how many
// exercises of each muscle slot make up the 6 weekly picks. Selection rotates
// weekly. See selection.js for the algorithm.
export const PLAN = {
  A: {
    label: "Day A",
    focus: "Push + Hip Hinge",
    slots: [
      { slot: "push", count: 2 },
      { slot: "shoulders", count: 1 },
      { slot: "hinge", count: 2 },
      { slot: "triceps", count: 1 },
    ],
    bank: [
      { name: "Push-up (weighted or feet elevated)", slot: "push", family: "pushup", sets: 4, reps: "10–20", rest: "90s", notes: "Add a backpack for resistance. Feet elevated = more upper chest. Full range of motion, pause at bottom.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Dumbbell Floor Press", slot: "push", family: "db-bench-press", sets: 3, reps: "10–12", rest: "2 min", notes: "Limits range of motion at bottom, actually shoulder-joint friendly. Solid primary press option.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Dumbbell Squeeze Press", slot: "push", family: "db-bench-press", sets: 3, reps: "12–15", rest: "90s", notes: "Press two dumbbells together throughout, palms facing. Inner chest emphasis. On the bench.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Archer Push-up", slot: "push", family: "pushup", sets: 3, reps: "6–10 each", rest: "90s", notes: "Wide hand position, shift weight onto one arm, opposite arm straight. Progression toward one-arm push-up.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Decline Push-up (feet on bench)", slot: "push", family: "pushup", sets: 3, reps: "10–15", rest: "90s", notes: "Higher feet shifts emphasis to upper chest and front delts. Hands shoulder-width.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Dumbbell Lateral Raise", slot: "shoulders", sets: 4, reps: "15–20", rest: "60s", notes: "Seated reduces momentum cheating. Unmatched for shoulder width.", knee: false, vanity: true, muscle: "Shoulders" },
      { name: "Dumbbell Arnold Press", slot: "shoulders", sets: 3, reps: "10–12", rest: "90s", notes: "Start palms facing you at chin, rotate as you press overhead. Hits all three deltoid heads.", knee: false, vanity: true, muscle: "Shoulders" },
      { name: "Pike Push-up", slot: "shoulders", family: "pushup", sets: 3, reps: "8–12", rest: "90s", notes: "Hips high, head between hands. Closer to vertical = more delt, less chest. Strong overhead pressing pattern.", knee: false, vanity: true, muscle: "Shoulders" },
      { name: "Dumbbell Romanian Deadlift", slot: "hinge", family: "rdl", sets: 3, reps: "10–12", rest: "2 min", notes: "Two dumbbells or one heavy one. Hip hinge pattern. Go slow to maximize time under tension.", knee: true, vanity: false, muscle: "Hamstrings / Glutes" },
      { name: "Prone Dumbbell Leg Curl (on bench)", slot: "hinge", sets: 3, reps: "10–15", rest: "90s", notes: "Lie face down on the bench, hook a dumbbell between feet. Controlled only, no momentum.", knee: true, vanity: true, muscle: "Hamstrings" },
      { name: "Single-Leg Romanian Deadlift", slot: "hinge", family: "rdl", sets: 3, reps: "8–10 each", rest: "90s", notes: "Single dumbbell in opposite hand. Balance challenge plus full hamstring stretch. Move slow.", knee: true, vanity: false, muscle: "Hamstrings / Glutes" },
      { name: "Dumbbell Good Morning", slot: "hinge", family: "rdl", sets: 3, reps: "10–12", rest: "90s", notes: "One dumbbell at chest, hinge forward keeping back flat. Use lighter weight than RDL, long lever.", knee: true, vanity: false, muscle: "Hamstrings / Glutes" },
      { name: "Dumbbell Overhead Tricep Extension", slot: "triceps", sets: 3, reps: "12–15", rest: "60s", notes: "Seated. Keep elbows forward. Long head stretch, where arm shape comes from.", knee: false, vanity: true, muscle: "Triceps" },
      { name: "Close-Grip Push-up", slot: "triceps", family: "pushup", sets: 3, reps: "10–15", rest: "60s", notes: "Hands inside shoulder width. Elbows tucked to ribs. Bodyweight tricep emphasis.", knee: false, vanity: true, muscle: "Triceps" },
      { name: "Tricep Dip (on bench)", slot: "triceps", sets: 3, reps: "10–15", rest: "60s", notes: "Hands on the bench edge, feet out. Elbows back, not flared. Lower until upper arms parallel.", knee: false, vanity: true, muscle: "Triceps" },
    ],
  },
  B: {
    label: "Day B",
    focus: "Pull + Glutes",
    slots: [
      { slot: "pull", count: 2 },
      { slot: "rear-delts", count: 1 },
      { slot: "glutes", count: 1 },
      { slot: "legs", count: 1 },
      { slot: "biceps", count: 1 },
    ],
    bank: [
      { name: "Single-Arm Dumbbell Row", slot: "pull", family: "row", sets: 3, reps: "10–12 each", rest: "90s", notes: "Brace on knee or bench. Row to hip, not shoulder. Full stretch at bottom.", knee: false, vanity: false, muscle: "Mid Back / Lats" },
      { name: "Inverted Row (bar or TRX)", slot: "pull", family: "row", sets: 3, reps: "10–15", rest: "90s", notes: "Feet elevated = harder. One of the best horizontal pulls available with minimal equipment.", knee: false, vanity: false, muscle: "Mid Back" },
      { name: "Two-Arm Dumbbell Bent-Over Row", slot: "pull", family: "row", sets: 3, reps: "10–12", rest: "90s", notes: "Hinge at hips, flat back. Pull both dumbbells to hips. Squeeze shoulder blades at top.", knee: false, vanity: false, muscle: "Mid Back" },
      { name: "Renegade Row", slot: "pull", family: "row", sets: 3, reps: "8 each", rest: "90s", notes: "Plank with two dumbbells. Row one side at a time, fight rotation through the core. Punishing.", knee: false, vanity: false, muscle: "Mid Back / Lats" },
      { name: "Rear Delt Fly or Band Face Pull", slot: "rear-delts", family: "rear-fly", sets: 3, reps: "15–20", rest: "60s", notes: "Prone dumbbell fly or bent-over reverse fly. Lead with elbows. Rear delts round out the shoulder, visible from behind.", knee: false, vanity: true, muscle: "Rear Delts" },
      { name: "Prone Reverse Fly (on bench)", slot: "rear-delts", family: "rear-fly", sets: 3, reps: "15–20", rest: "60s", notes: "Face down on the bench, arms out wide, lift dumbbells to ceiling. No body english. Squeeze hold at top.", knee: false, vanity: true, muscle: "Rear Delts" },
      { name: "Single-Leg Glute Bridge (feet on bench)", slot: "glutes", family: "glute-bridge", sets: 3, reps: "12–15 each", rest: "90s", notes: "Single leg increases load significantly. Pause 1s at top. Glutes respond well to sustained contraction.", knee: true, vanity: true, muscle: "Glutes" },
      { name: "Dumbbell Hip Thrust", slot: "glutes", family: "hip-thrust", sets: 3, reps: "12–15", rest: "90s", notes: "Shoulders on the bench, dumbbell on hips. Drive heels, full hip extension. Highest glute activation of any exercise.", knee: true, vanity: true, muscle: "Glutes" },
      { name: "Single-Leg Dumbbell Hip Thrust", slot: "glutes", family: "hip-thrust", sets: 3, reps: "10 each", rest: "90s", notes: "Same setup, one leg. Dumbbell on working-side hip. Brutal, start without weight if it's new.", knee: true, vanity: true, muscle: "Glutes" },
      { name: "Reverse Lunge (Bodyweight or Dumbbell)", slot: "legs", family: "lunge", sets: 3, reps: "10 each", rest: "90s", notes: "Wide step back. Heel drive on front foot. Controlled tempo throughout.", knee: true, vanity: false, muscle: "Quads / Glutes" },
      { name: "Dumbbell Curtsy Lunge", slot: "legs", family: "lunge", sets: 3, reps: "10 each", rest: "90s", notes: "Step back foot diagonally behind, like a curtsy. Glute med emphasis. Knee-safe lateral pattern.", knee: true, vanity: false, muscle: "Quads / Glutes" },
      { name: "Walking Lunges (Bodyweight or Dumbbell)", slot: "legs", family: "lunge", sets: 3, reps: "10 each", rest: "90s", notes: "Long stride, controlled descent. Keep torso upright. Locomotive variant trains balance.", knee: true, vanity: false, muscle: "Quads / Glutes" },
      { name: "Dumbbell Bicep Curl + Hammer Curl", slot: "biceps", family: "curl", sets: 3, reps: "10 + 10", rest: "60s", notes: "Superset: standard curl immediately into hammer. Go slow to compensate if dumbbells are light.", knee: false, vanity: true, muscle: "Biceps / Brachialis" },
      { name: "Dumbbell Concentration Curl", slot: "biceps", family: "curl", sets: 3, reps: "10–12 each", rest: "60s", notes: "Seated, elbow braced on inner thigh. Strict isolation, peak bicep contraction.", knee: false, vanity: true, muscle: "Biceps / Brachialis" },
      { name: "Dumbbell Incline Curl", slot: "biceps", family: "curl", sets: 3, reps: "10–12", rest: "60s", notes: "Recline on the bench at a steep angle, arms hanging back. Maximal long-head stretch, where bicep peak grows.", knee: false, vanity: true, muscle: "Biceps / Brachialis" },
    ],
  },
  C: {
    label: "Day C",
    focus: "Accessory + Aesthetics",
    slots: [
      { slot: "chest-acc", count: 2 },
      { slot: "back-acc", count: 1 },
      { slot: "legs-acc", count: 1 },
      { slot: "calves", count: 1 },
      { slot: "core", count: 1 },
    ],
    bank: [
      { name: "Push-up Tri-Set (wide / standard / close)", slot: "chest-acc", family: "pushup", sets: 3, reps: "8–12 each", rest: "90s", notes: "Three grip widths in sequence, no rest between. Hits all heads of chest and triceps.", knee: false, vanity: true, muscle: "Chest / Triceps" },
      { name: "Dumbbell Fly on Bench", slot: "chest-acc", sets: 3, reps: "12–15", rest: "60s", notes: "Light dumbbells, full range. Inner chest finisher. Focus on the stretch and squeeze.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Spider Push-up", slot: "chest-acc", family: "pushup", sets: 3, reps: "8–10 each", rest: "60s", notes: "Bring knee to elbow each rep, alternating sides. Chest plus deep oblique stretch.", knee: false, vanity: true, muscle: "Chest" },
      { name: "Diamond Push-up", slot: "chest-acc", family: "pushup", sets: 3, reps: "10–15", rest: "60s", notes: "Thumbs and index fingers touching. Inner chest and tricep finisher. Elbows back, not flared.", knee: false, vanity: true, muscle: "Chest / Triceps" },
      { name: "Dumbbell Pullover", slot: "back-acc", sets: 3, reps: "12–15", rest: "90s", notes: "Lat stretch and serratus activation. Underrated for that wide-ribcage look. Keep elbows slightly bent.", knee: false, vanity: true, muscle: "Lats / Serratus" },
      { name: "Prone Y-Raise (on bench)", slot: "back-acc", sets: 3, reps: "12–15", rest: "60s", notes: "Face down on the bench, arms out in Y shape, lift to ceiling. Lower trap activation. No weight needed at first.", knee: false, vanity: true, muscle: "Mid Back" },
      { name: "Step-Up (controlled, no momentum)", slot: "legs-acc", sets: 3, reps: "10 each", rest: "90s", notes: "Use a stable surface. Drive through the heel. Low step preferred for knee comfort.", knee: true, vanity: false, muscle: "Quads / Glutes" },
      { name: "Dumbbell Side Lunge", slot: "legs-acc", family: "lunge", sets: 3, reps: "10 each", rest: "90s", notes: "Step wide to one side, sit into that hip, opposite leg straight. Inner thigh and glute med.", knee: true, vanity: false, muscle: "Quads / Glutes" },
      { name: "Calf Raise on Step (single leg)", slot: "calves", family: "calf-raise", sets: 4, reps: "15–20", rest: "60s", notes: "Single leg for meaningful load. Full range, pause at stretch. Don't bounce.", knee: false, vanity: true, muscle: "Calves" },
      { name: "Seated Dumbbell Calf Raise", slot: "calves", family: "calf-raise", sets: 4, reps: "15–20", rest: "60s", notes: "Dumbbell on knee, knee bent 90°. Hits soleus specifically (different from standing).", knee: false, vanity: true, muscle: "Calves" },
      { name: "Single-Leg Standing Calf Raise", slot: "calves", family: "calf-raise", sets: 4, reps: "15–20", rest: "60s", notes: "No step needed. Full range on the floor, pause at top contraction. Optional dumbbell at side.", knee: false, vanity: true, muscle: "Calves" },
      { name: "Dead Bug", slot: "core", sets: 3, reps: "10 each side", rest: "60s", notes: "Anti-extension core. Lumbar spine stays pinned to floor throughout. Slow and deliberate.", knee: false, vanity: false, muscle: "Core" },
      { name: "Forearm Plank", slot: "core", sets: 3, reps: "45–60 sec", rest: "60s", notes: "Hips level, glutes tight, no sag. Quality over duration, stop when form breaks.", knee: false, vanity: false, muscle: "Core" },
      { name: "Hollow Body Hold", slot: "core", sets: 3, reps: "20–40 sec", rest: "60s", notes: "Lower back pressed to floor, arms and legs lifted. Gymnastic core staple, brutal anti-extension.", knee: false, vanity: false, muscle: "Core" },
    ],
  },
};

export const CARDIO_TYPES = [
  {
    name: "Stationary Bike",
    icon: "🚴",
    priority: "First Choice",
    priorityColor: "#4a9b6f",
    duration: "20–30 min",
    intensity: "Zone 2 — conversational pace. You should be able to speak in full sentences but not sing.",
    knee: true,
    notes: "Zero impact, zero knee compression. Best default at home and in hotels — almost always available. Easiest modality to hold a consistent Zone 2 heart rate.",
  },
  {
    name: "Elliptical",
    icon: "🤸",
    priority: "First Choice",
    priorityColor: "#4a9b6f",
    duration: "20–30 min",
    intensity: "Zone 2 — conversational pace. Use the moving arm handles for a true full-body session.",
    knee: true,
    notes: "Zero impact, knee-safe alternative to the bike. The moving arms turn it into a low-impact full-body cardio session — useful variety from cycling. Maintain the same Zone 2 effort in the legs even when arms are engaged.",
  },
  {
    name: "Walking or Hiking",
    icon: "🚶",
    priority: "Second Choice",
    priorityColor: "#e8832a",
    duration: "25–35 min",
    intensity: "Brisk pace with slightly elevated heart rate. Great for rest days and active recovery.",
    knee: true,
    notes: "Lowest impact option. Genuinely underrated for cardiovascular health and longevity. Pairs naturally with rest days.",
  },
  {
    name: "Treadmill Running",
    icon: "🏃",
    priority: "Third Choice",
    priorityColor: "#888",
    duration: "20 min max",
    intensity: "Zone 2 only — keep it conversational. No steep inclines.",
    knee: false,
    notes: "Fine in moderation. Keep sessions under 20 minutes. Avoid steep inclines, which load the patellofemoral joint significantly. Do not schedule the day before a heavy lower body session.",
  },
];

export const WEEKLY_SCHEDULE = [
  { day: "Monday",    activity: "Lift — Day A",                 type: "lift" },
  { day: "Tuesday",   activity: "Cardio — 25 min bike or walk", type: "cardio" },
  { day: "Wednesday", activity: "Lift — Day B",                 type: "lift" },
  { day: "Thursday",  activity: "Rest or 25 min walk",          type: "rest" },
  { day: "Friday",    activity: "Lift — Day C (optional)",      type: "lift" },
  { day: "Saturday",  activity: "Cardio — 25 min bike or hike", type: "cardio" },
  { day: "Sunday",    activity: "Full Rest",                    type: "rest" },
];

export const REFS = [
  { author: "Schoenfeld et al.", year: 2016, title: "Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy", journal: "Journal of Strength and Conditioning Research", note: "2× frequency per muscle per week is superior to 1× for hypertrophy in intermediate trainees." },
  { author: "Schoenfeld et al.", year: 2017, title: "Strength and Hypertrophy Adaptations Between Low vs. High-Load Resistance Training", journal: "Journal of Strength and Conditioning Research", note: "Rep ranges 6–30 all drive hypertrophy; heavier sets (6–10) preferentially drive strength adaptations alongside size." },
  { author: "Schoenfeld", year: 2010, title: "The Mechanisms of Muscle Hypertrophy and Their Application to Resistance Training", journal: "Journal of Strength and Conditioning Research", note: "Mechanical tension is the primary driver of hypertrophy. Volume (sets × reps) is the key modifiable variable." },
  { author: "Krieger", year: 2010, title: "Single vs. Multiple Sets of Resistance Exercise for Muscle Hypertrophy", journal: "Journal of Strength and Conditioning Research", note: "3–6 sets produce significantly greater hypertrophy than single sets." },
  { author: "Escamilla", year: 2001, title: "Knee Biomechanics of the Dynamic Squat Exercise", journal: "Medicine and Science in Sports and Exercise", note: "Patellofemoral compression peaks at deep knee flexion. Hip-dominant patterns and limited range of motion substantially reduce this." },
  { author: "Neto et al.", year: 2020, title: "Gluteus Maximus Activation during Common Strength and Hypertrophy Exercises", journal: "Journal of Sports Science and Medicine", note: "Hip thrust produces the highest glute muscle activation of all common exercises." },
  { author: "Schoenfeld & Grgic", year: 2019, title: "Does Training to Failure Maximize Muscle Hypertrophy?", journal: "Strength and Conditioning Journal", note: "Training within 0–4 reps of failure is sufficient for maximal hypertrophy. Training to failure is not required and may increase injury risk." },
  { author: "Hickson", year: 1980, title: "Interference of Strength Development by Simultaneously Training for Strength and Endurance", journal: "European Journal of Applied Physiology", note: "First documented the interference effect between endurance and strength training — most pronounced at high cardio volumes." },
  { author: "Wilson et al.", year: 2012, title: "Concurrent Training: A Meta-Analysis Examining Interference of Aerobic and Resistance Exercises", journal: "Journal of Strength and Conditioning Research", note: "Interference is mainly a problem at high cardio volumes and back-to-back sessions. Low-to-moderate cardio separated from lifting does not meaningfully blunt hypertrophy." },
];

export function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now - d) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function progressArrow(logs) {
  if (logs.length < 2) return null;
  // Compare on whichever metric both logs share. Prefer weight.
  let a, b;
  if (logs[0].weight != null && logs[1].weight != null) {
    a = logs[0].weight; b = logs[1].weight;
  } else if (logs[0].reps != null && logs[1].reps != null) {
    a = logs[0].reps; b = logs[1].reps;
  } else {
    return null;
  }
  const diff = a - b;
  if (diff > 0) return { symbol: "↑", color: "#2d7a4f" };
  if (diff < 0) return { symbol: "↓", color: "#c0392b" };
  return { symbol: "—", color: "#888" };
}

// Renders a log entry as a short string: "135lbs", "10 reps", or "135lbs × 10".
export function logDisplay(entry) {
  if (!entry) return "";
  const parts = [];
  if (entry.weight) parts.push(`${entry.weight}${entry.unit || ""}`);
  if (entry.reps) parts.push(`${entry.reps} reps`);
  return parts.join(" × ");
}
