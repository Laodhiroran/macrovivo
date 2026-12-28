/**
 * MacroVivo v6.0 Analytics Engine
 * Inspired by MacroFactor (EMA weight trend & adaptive TDEE),
 * Yuka/Cronometer (daily nutrition quality score & top contributors),
 * Strava/Hevy (28-day dual consistency calendar & per-exercise 1RM progression).
 */

import { parseDateKey, shiftDateKey } from './storage.js';
import { estimate1RM } from './symmetry.js';

const KCAL_PER_KG_BODYWEIGHT = 7700;

function round1(n) {
  return Math.round((Number(n) || 0) * 10) / 10;
}

function diffDays(dateKeyA, dateKeyB) {
  const ms = parseDateKey(dateKeyB).getTime() - parseDateKey(dateKeyA).getTime();
  return Math.round(ms / 86400000);
}

/**
 * Exponentially Weighted Moving Average (EMA) smoothing of body weight logs
 * to filter day-to-day water/sodium fluctuations (MacroFactor-style weight trend).
 */
export function computeWeightTrend(measurements = [], tauDays = 7) {
  const valid = (Array.isArray(measurements) ? measurements : [])
    .filter(m => m && typeof m.dateKey === 'string' && Number(m.weightKg) > 20 && Number(m.weightKg) < 350)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  if (valid.length === 0) {
    return {
      points: [],
      latestRawKg: null,
      latestTrendKg: null,
      weeklyRateKg: 0
    };
  }

  // Time-aware EMA with ~7-day decay constant (MacroFactor-style noise filter)
  const tau = Math.max(2, Number(tauDays) || 7);
  let ema = Number(valid[0].weightKg);
  const points = valid.map((m, idx) => {
    const rawKg = round1(m.weightKg);
    if (idx > 0) {
      const dtDays = Math.max(1, diffDays(valid[idx - 1].dateKey, m.dateKey));
      const effAlpha = Math.min(0.75, 1 - Math.exp(-dtDays / tau));
      ema = effAlpha * rawKg + (1 - effAlpha) * ema;
    }
    return {
      dateKey: m.dateKey,
      rawKg,
      trendKg: round1(ema)
    };
  });

  const last = points[points.length - 1];
  const slopePerDay = computeLinearSlopeKgPerDay(points, 'rawKg');
  const weeklyRateKg = round1(slopePerDay * 7);

  return {
    points,
    latestRawKg: last.rawKg,
    latestTrendKg: last.trendKg,
    weeklyRateKg
  };
}

function computeLinearSlopeKgPerDay(points, field = 'rawKg') {
  if (!Array.isArray(points) || points.length < 2) return 0;
  const t0 = parseDateKey(points[0].dateKey).getTime();
  const xs = points.map(p => (parseDateKey(p.dateKey).getTime() - t0) / 86400000);
  const ys = points.map(p => Number(p[field]) || 0);
  const n = xs.length;
  const meanX = xs.reduce((s, x) => s + x, 0) / n;
  const meanY = ys.reduce((s, y) => s + y, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    num += dx * (ys[i] - meanY);
    den += dx * dx;
  }
  return den > 0 ? num / den : 0;
}

function extractEntryMacros(item) {
  if (!item || typeof item !== 'object') return { name: 'Alimento', kcal: 0, p: 0, c: 0, f: 0 };
  if (item.food && typeof item.food === 'object') {
    const mult = (Math.max(0, Number(item.grams) || 0)) / 100;
    return {
      name: String(item.food.name || item.food.id || 'Alimento').trim(),
      kcal: (Number(item.food.kcal) || 0) * mult,
      p: (Number(item.food.p) || 0) * mult,
      c: (Number(item.food.c) || 0) * mult,
      f: (Number(item.food.f) || 0) * mult
    };
  }
  return {
    name: String(item.name || item.foodId || 'Alimento').trim(),
    kcal: Number(item.kcal) || 0,
    p: Number(item.p) || 0,
    c: Number(item.c) || 0,
    f: Number(item.f) || 0
  };
}

/**
 * Adaptive TDEE estimator combining real logged daily calories + smoothed weight trend
 * over the trailing 7 to 28 days. Returns honest `needs-data` status when logs are sparse.
 */
export function computeAdaptiveTdee({
  logs = {},
  measurements = [],
  goals = {},
  goalMode = 'maintain',
  todayKey
} = {}) {
  const anchorKey = todayKey || new Date().toISOString().slice(0, 10);
  const windowStart = shiftDateKey(anchorKey, -27);

  // Collect daily calorie totals in the 28-day trailing window (ignore partial < 600 kcal days)
  const dailyKcals = [];
  for (const [k, entries] of Object.entries(logs || {})) {
    if (k < windowStart || k > anchorKey || !Array.isArray(entries)) continue;
    const total = entries.reduce((sum, item) => sum + extractEntryMacros(item).kcal, 0);
    if (total >= 600 && total <= 8000) {
      dailyKcals.push({ dateKey: k, kcal: total });
    }
  }
  dailyKcals.sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const recentMeasurements = (Array.isArray(measurements) ? measurements : [])
    .filter(m => m && m.dateKey >= shiftDateKey(anchorKey, -35) && m.dateKey <= anchorKey);
  const trend = computeWeightTrend(recentMeasurements);
  const pts = trend.points;
  const spanDays = pts.length >= 2 ? diffDays(pts[0].dateKey, pts[pts.length - 1].dateKey) : 0;

  if (dailyKcals.length < 5 || pts.length < 2 || spanDays < 5) {
    return {
      status: 'needs-data',
      daysLogged: dailyKcals.length,
      weightPoints: pts.length,
      spanDays,
      latestTrendKg: trend.latestTrendKg,
      weeklyRateKg: trend.weeklyRateKg,
      avgDailyKcal: dailyKcals.length
        ? Math.round(dailyKcals.reduce((s, x) => s + x.kcal, 0) / dailyKcals.length)
        : 0,
      estimatedTdee: null,
      suggestedKcal: null,
      deltaFromGoal: 0,
      recommendationTitle: 'Calibrando tu gasto energético real',
      recommendationCopy: `Registra al menos 5 días de comidas (${dailyKcals.length}/5) y 2 pesajes separados por 5+ días (${pts.length}/2) para estimar tu TDEE adaptativo real.`
    };
  }

  const avgDailyKcal = Math.round(dailyKcals.reduce((s, x) => s + x.kcal, 0) / dailyKcals.length);
  const slopeKgPerDay = computeLinearSlopeKgPerDay(pts, 'rawKg');
  const impliedDailyBalance = slopeKgPerDay * KCAL_PER_KG_BODYWEIGHT;
  const rawEstimatedTdee = avgDailyKcal - impliedDailyBalance;
  const estimatedTdee = Math.max(1150, Math.min(5200, Math.round(rawEstimatedTdee / 10) * 10));

  const targetOffset = goalMode === 'cut' ? -350 : goalMode === 'bulk' ? 250 : 0;
  const currentGoalKcal = Number(goals?.kcal) || estimatedTdee;
  const targetKcalRaw = Math.max(1200, Math.min(5000, estimatedTdee + targetOffset));
  // Gentle weekly damping (max +/- 200 kcal step per adjustment) for sustainability
  const rawDiff = targetKcalRaw - currentGoalKcal;
  const dampedDiff = Math.max(-200, Math.min(200, Math.round(rawDiff / 25) * 25));
  const suggestedKcal = Math.max(1200, currentGoalKcal + dampedDiff);
  const deltaFromGoal = suggestedKcal - currentGoalKcal;

  let recommendationTitle = 'Tus calorías están bien calibradas';
  let recommendationCopy = `Con un promedio de ${avgDailyKcal} kcal/día y una tendencia de ${trend.weeklyRateKg >= 0 ? '+' : ''}${trend.weeklyRateKg} kg/sem, tu gasto real estimado es ~${estimatedTdee} kcal/día.`;
  if (Math.abs(deltaFromGoal) >= 50) {
    recommendationTitle = deltaFromGoal > 0
      ? `Sube +${deltaFromGoal} kcal para ajustar tu meta`
      : `Ajusta ${deltaFromGoal} kcal según tu metabolismo real`;
    recommendationCopy = `Tu gasto estimado real es ~${estimatedTdee} kcal/día (promedio ingerido: ${avgDailyKcal} kcal/día, tendencia: ${trend.weeklyRateKg >= 0 ? '+' : ''}${trend.weeklyRateKg} kg/sem). Sugerimos ${suggestedKcal} kcal/día.`;
  }

  return {
    status: 'ready',
    daysLogged: dailyKcals.length,
    weightPoints: pts.length,
    spanDays,
    latestTrendKg: trend.latestTrendKg,
    weeklyRateKg: trend.weeklyRateKg,
    avgDailyKcal,
    estimatedTdee,
    suggestedKcal,
    deltaFromGoal,
    recommendationTitle,
    recommendationCopy
  };
}

/**
 * Objective 0-100 daily nutrition quality score based on calorie balance,
 * protein target completion, fiber density, and hydration.
 */
export function computeDailyNutritionScore({ totals = {}, goals = {}, waterMl = 0 } = {}) {
  const kcal = Number(totals.kcal) || 0;
  const p = Number(totals.p) || 0;
  const fiber = Number(totals.fiber) || 0;
  const water = Number(waterMl) || 0;

  const goalKcal = Math.max(800, Number(goals.kcal) || 2100);
  const goalP = Math.max(40, Number(goals.p) || 140);
  const goalWater = Math.max(1000, Number(goals.waterMl) || 2000);

  if (kcal === 0 && water === 0) {
    return {
      score: 0,
      grade: 'Inicio',
      breakdown: { kcalPts: 0, proteinPts: 0, fiberPts: 0, waterPts: 0 }
    };
  }

  // 1. Calorie proximity (0..35 pts): full credit within +/- 8%, tapers linearly
  const kcalErrorRatio = Math.abs(kcal - goalKcal) / goalKcal;
  let kcalPts = 0;
  if (kcal > 0) {
    if (kcalErrorRatio <= 0.08) kcalPts = 35;
    else kcalPts = Math.max(0, Math.round(35 * (1 - (kcalErrorRatio - 0.08) / 0.55)));
  }

  // 2. Protein hit (0..35 pts)
  const proteinPts = Math.min(35, Math.round((p / goalP) * 35));

  // 3. Fiber density (0..15 pts, target 25g/day)
  const fiberPts = Math.min(15, Math.round((fiber / 25) * 15));

  // 4. Hydration (0..15 pts)
  const waterPts = Math.min(15, Math.round((water / goalWater) * 15));

  const score = Math.min(100, kcalPts + proteinPts + fiberPts + waterPts);
  const grade = score >= 85 ? 'Óptimo' : score >= 65 ? 'Muy bien' : score >= 35 ? 'En progreso' : 'Inicio';

  return {
    score,
    grade,
    breakdown: { kcalPts, proteinPts, fiberPts, waterPts }
  };
}

/**
 * Aggregate day food entries by name and return top N contributors for a nutrient ('p' | 'kcal' | 'c' | 'f').
 */
export function getTopNutrientContributors(dayEntries = [], nutrient = 'p', limit = 3) {
  const entries = Array.isArray(dayEntries) ? dayEntries : [];
  if (entries.length === 0) return [];

  const totalsByFood = new Map();
  let grandTotal = 0;

  for (const item of entries) {
    const m = extractEntryMacros(item);
    const val = Math.max(0, Number(m[nutrient]) || 0);
    if (val <= 0) continue;
    grandTotal += val;
    const key = m.name;
    const prev = totalsByFood.get(key) || { name: key, value: 0, kcal: 0, p: 0 };
    prev.value += val;
    prev.kcal += m.kcal;
    prev.p += m.p;
    totalsByFood.set(key, prev);
  }

  if (grandTotal <= 0) return [];

  return [...totalsByFood.values()]
    .sort((a, b) => b.value - a.value)
    .slice(0, Math.max(1, limit))
    .map(row => ({
      name: row.name,
      value: round1(row.value),
      kcal: Math.round(row.kcal),
      p: round1(row.p),
      sharePct: Math.min(100, Math.round((row.value / grandTotal) * 100))
    }));
}

/**
 * Build a 28-day dual consistency calendar (Strava/Hevy style) combining
 * logged workouts and nutrition tracking days.
 * level: 0 = rest/empty, 1 = nutrition only, 2 = workout only, 3 = both workout + nutrition.
 */
export function buildConsistencyCalendar({ workouts = [], logs = {}, todayKey, days = 28 } = {}) {
  const anchor = todayKey || new Date().toISOString().slice(0, 10);
  const workoutCounts = new Map();
  for (const w of Array.isArray(workouts) ? workouts : []) {
    if (w?.dateKey) {
      workoutCounts.set(w.dateKey, (workoutCounts.get(w.dateKey) || 0) + 1);
    }
  }

  const shortWeekdays = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const list = [];
  let workoutDays = 0;
  let nutritionDays = 0;
  let activeDays = 0;

  for (let i = days - 1; i >= 0; i--) {
    const k = shiftDateKey(anchor, -i);
    const dt = parseDateKey(k);
    const wc = workoutCounts.get(k) || 0;
    const hasWorkout = wc > 0;
    const hasNutrition = Array.isArray(logs?.[k]) && logs[k].length > 0;
    const level = hasWorkout && hasNutrition ? 3 : hasWorkout ? 2 : hasNutrition ? 1 : 0;

    if (hasWorkout) workoutDays++;
    if (hasNutrition) nutritionDays++;
    if (hasWorkout || hasNutrition) activeDays++;

    list.push({
      dateKey: k,
      dayNum: dt.getDate(),
      weekdayShort: shortWeekdays[dt.getDay()],
      hasWorkout,
      hasNutrition,
      workoutCount: wc,
      level
    });
  }

  return {
    days: list,
    workoutDays,
    nutritionDays,
    activeDays
  };
}

/**
 * Extract chronological 1RM and total working volume per session for a specific exercise
 * (excluding warmup sets) for Hevy-style progression charts.
 */
export function getExerciseProgressionSeries(exerciseId, workouts = [], limit = 12) {
  if (!exerciseId || !Array.isArray(workouts)) return [];
  const rows = [];

  for (const w of workouts) {
    const matched = (w?.exercises || []).filter(ex => ex.exerciseId === exerciseId);
    if (matched.length === 0) continue;

    let best1RM = 0;
    let totalVolumeKg = 0;
    let bestWeightKg = 0;
    let bestReps = 0;

    for (const ex of matched) {
      for (const s of ex.sets || []) {
        if (!s?.done || s.type === 'warmup') continue;
        const wKg = Math.max(0, Number(s.weightKg) || 0);
        const reps = Math.max(0, Number(s.reps) || 0);
        if (reps <= 0) continue;
        const e1rm = estimate1RM(wKg, reps);
        if (e1rm > best1RM) {
          best1RM = e1rm;
          bestWeightKg = wKg;
          bestReps = reps;
        }
        totalVolumeKg += wKg * reps;
      }
    }

    if (best1RM > 0 || totalVolumeKg > 0) {
      rows.push({
        dateKey: w.dateKey || '',
        best1RM: round1(best1RM),
        totalVolumeKg: Math.round(totalVolumeKg),
        bestWeightKg: round1(bestWeightKg),
        bestReps
      });
    }
  }

  rows.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  return rows.slice(-limit);
}
