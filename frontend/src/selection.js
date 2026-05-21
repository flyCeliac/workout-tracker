// Weekly exercise rotation. Pure functions of (allLogs, today) so the UI can
// recompute on every render without persisting state. The rules:
//
//   1. Each week starts on Sunday (local time).
//   2. At the start of a new week, if the previous week had >= 2 distinct lifts
//      logged, regenerate the selection. Otherwise inherit last week's picks.
//   3. Regeneration is capped at MAX_SWAPS_PER_WEEK swap(s) across the whole
//      week. For each slot we compute the "ideal" picks (lowest muscle work
//      first, week-seeded hash to break ties), pair each outgoing-current pick
//      with an incoming-ideal one, and choose the top-N highest-benefit swaps
//      across all days, skipping any swap that would put two same-family
//      exercises in the same day. The rest of the picks stay from last week.
//
// First-ever week (no prior logs) falls back to the bank's natural order,
// which is intentionally laid out to reproduce the original picks per day,
// while preferring family-diverse picks within each day.

const MAX_SWAPS_PER_WEEK = 1;

import { PLAN } from "./data.js";

const DAY_MS = 86400000;
// Arbitrary Sunday anchor used only as a hash seed across weeks.
const EPOCH_SUNDAY = Date.UTC(2020, 0, 5);

export function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function weekIndex(date) {
  return Math.floor((startOfWeek(date).getTime() - EPOCH_SUNDAY) / (7 * DAY_MS));
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return h;
}

function distinctLiftsInRange(allLogs, start, end) {
  const s = start.getTime();
  const e = end.getTime();
  let count = 0;
  for (const [key, logs] of Object.entries(allLogs)) {
    if (key.startsWith("cardio:")) continue;
    if (logs.some(l => {
      const t = new Date(l.date).getTime();
      return t >= s && t < e;
    })) count++;
  }
  return count;
}

function buildMuscleLookup() {
  const out = {};
  for (const day of Object.values(PLAN)) {
    for (const ex of day.bank) out[ex.name] = ex.muscle;
  }
  return out;
}

function workByMuscleInRange(allLogs, start, end, muscleLookup) {
  const s = start.getTime();
  const e = end.getTime();
  const out = {};
  for (const [name, logs] of Object.entries(allLogs)) {
    if (name.startsWith("cardio:")) continue;
    const muscle = muscleLookup[name];
    if (!muscle) continue;
    const muscles = muscle.split(" / ");
    for (const log of logs) {
      const t = new Date(log.date).getTime();
      if (t < s || t >= e) continue;
      const work = (log.weight || 1) * (log.reps || 0);
      if (!work) continue;
      const share = work / muscles.length;
      for (const m of muscles) out[m] = (out[m] || 0) + share;
    }
  }
  return out;
}

// Pick `count` exercises matching `slot`, skipping any already-used name and
// preferring picks whose family is not yet used in this day. Falls back to
// allowing duplicate families only when no alternative exists.
function pickFromBank(bank, slot, count, used, usedFamilies) {
  const out = [];
  const tryPick = (allowDupFamily) => {
    for (const ex of bank) {
      if (ex.slot !== slot) continue;
      if (used.has(ex.name)) continue;
      if (!allowDupFamily && ex.family && usedFamilies.has(ex.family)) continue;
      out.push(ex);
      used.add(ex.name);
      if (ex.family) usedFamilies.add(ex.family);
      if (out.length === count) return true;
    }
    return false;
  };
  if (tryPick(false)) return out;
  tryPick(true);
  return out;
}

function defaultSelectionForDay(dayKey) {
  const def = PLAN[dayKey];
  const used = new Set();
  const usedFamilies = new Set();
  const out = [];
  for (const { slot, count } of def.slots) {
    out.push(...pickFromBank(def.bank, slot, count, used, usedFamilies));
  }
  return out;
}

function defaultSelection() {
  return Object.fromEntries(Object.keys(PLAN).map(k => [k, defaultSelectionForDay(k)]));
}

// Score an exercise by the avg muscle work across its (possibly compound) muscles.
function scoreExercise(ex, work) {
  const muscles = ex.muscle.split(" / ");
  return muscles.reduce((s, m) => s + (work[m] || 0), 0) / muscles.length;
}

function getDayProposals(dayKey, prevPicks, work, wkIdx) {
  const def = PLAN[dayKey];
  const proposals = [];

  for (const { slot, count } of def.slots) {
    const scored = def.bank
      .filter(ex => ex.slot === slot)
      .map(ex => ({
        ex,
        score: scoreExercise(ex, work),
        tie: (hash(ex.name) + wkIdx * 7919) >>> 0,
      }));
    scored.sort((a, b) => a.score - b.score || a.tie - b.tie);
    const ideal = scored.slice(0, count);
    const idealNames = new Set(ideal.map(s => s.ex.name));

    const current = [];
    prevPicks.forEach((p, i) => {
      if (p.slot === slot) {
        const s = scored.find(x => x.ex.name === p.name);
        current.push({ posIdx: i, ex: p, score: s ? s.score : 0, tie: s ? s.tie : 0 });
      }
    });
    const currentNames = new Set(current.map(c => c.ex.name));

    const outgoing = current.filter(c => !idealNames.has(c.ex.name))
      .sort((a, b) => b.score - a.score || b.tie - a.tie);
    const incoming = ideal.filter(s => !currentNames.has(s.ex.name))
      .sort((a, b) => a.score - b.score || a.tie - b.tie);

    for (let i = 0; i < outgoing.length && i < incoming.length; i++) {
      proposals.push({
        posIdx: outgoing[i].posIdx,
        newEx: incoming[i].ex,
        workBenefit: outgoing[i].score - incoming[i].score,
        tieBreak: outgoing[i].tie + incoming[i].tie,
      });
    }
  }

  return proposals;
}

// Would replacing dayPicks[posIdx] with newEx put two same-family picks in the day?
function wouldDuplicateFamily(dayPicks, posIdx, newEx) {
  if (!newEx.family) return false;
  return dayPicks.some((ex, i) => i !== posIdx && ex.family === newEx.family);
}

function rotateSelection(prev, work, wkIdx) {
  const allProposals = [];
  for (const dayKey of Object.keys(PLAN)) {
    for (const p of getDayProposals(dayKey, prev[dayKey], work, wkIdx)) {
      allProposals.push({ ...p, dayKey });
    }
  }
  allProposals.sort((a, b) => b.workBenefit - a.workBenefit || a.tieBreak - b.tieBreak);

  const result = Object.fromEntries(Object.keys(PLAN).map(k => [k, [...prev[k]]]));
  let swapsApplied = 0;
  for (const p of allProposals) {
    if (swapsApplied >= MAX_SWAPS_PER_WEEK) break;
    if (wouldDuplicateFamily(result[p.dayKey], p.posIdx, p.newEx)) continue;
    result[p.dayKey][p.posIdx] = p.newEx;
    swapsApplied++;
  }
  return result;
}

function firstLogDate(allLogs) {
  let earliest = null;
  for (const [name, logs] of Object.entries(allLogs)) {
    if (name.startsWith("cardio:")) continue;
    for (const log of logs) {
      const d = new Date(log.date);
      if (!earliest || d < earliest) earliest = d;
    }
  }
  return earliest;
}

// Returns { A: [exercises], B: [...], C: [...], meta: { weekStart, rotated, source } }
// `source`: "default" (no logs ever), "inherited" (last week was light),
// "rotated" (regenerated based on last week's volume).
export function getCurrentSelection(allLogs, today = new Date()) {
  const thisWeekStart = startOfWeek(today);
  const first = firstLogDate(allLogs);
  let selection = defaultSelection();
  let source = "default";

  if (!first || first.getTime() >= thisWeekStart.getTime()) {
    return { ...selection, meta: { weekStart: thisWeekStart, source } };
  }

  const muscleLookup = buildMuscleLookup();
  let cursor = startOfWeek(first);
  while (cursor.getTime() < thisWeekStart.getTime()) {
    const nextWeek = new Date(cursor);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const lifts = distinctLiftsInRange(allLogs, cursor, nextWeek);
    if (lifts >= 2) {
      const work = workByMuscleInRange(allLogs, cursor, nextWeek, muscleLookup);
      selection = rotateSelection(selection, work, weekIndex(nextWeek));
      source = "rotated";
    } else if (source !== "default") {
      source = "inherited";
    }
    cursor = nextWeek;
  }

  return { ...selection, meta: { weekStart: thisWeekStart, source } };
}
