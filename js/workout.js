// MacroVivo v5.0: Motor de entrenamientos, rutinas, calculadora de discos, sobrecarga progresiva y récords (PR)
import { findExerciseById, getAllExercises } from '../data/exercises.js';
import { estimate1RM, computeSymmetryProfile } from './symmetry.js';

export const KG_TO_LB = 2.20462262;

export function kgToLb(kg) {
  return Math.round((Number(kg) || 0) * KG_TO_LB * 10) / 10;
}

export function lbToKg(lb) {
  return Math.round(((Number(lb) || 0) / KG_TO_LB) * 10) / 10;
}

export function displayWeightNum(kg, unit = 'kg') {
  const val = unit === 'lb' ? kgToLb(kg) : Math.round((Number(kg) || 0) * 10) / 10;
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export function formatWeight(kg, unit = 'kg') {
  return `${displayWeightNum(kg, unit)} ${unit === 'lb' ? 'lb' : 'kg'}`;
}

export const PRESET_ROUTINES = [
  {
    id: 'ppl-empuje',
    name: 'Empuje (Push): Pecho, Hombros y Tríceps',
    tag: 'Gimnasio · 55 min',
    focus: 'Hipertrofia y fuerza de tren superior empuje',
    exercises: [
      { exerciseId: 'press-banca-barra', sets: 4, reps: 8, restSec: 150 },
      { exerciseId: 'press-inclinado-mancuernas', sets: 3, reps: 10, restSec: 120 },
      { exerciseId: 'press-hombros-mancuernas', sets: 3, reps: 10, restSec: 120 },
      { exerciseId: 'elevaciones-laterales-mancuernas', sets: 4, reps: 15, restSec: 75 },
      { exerciseId: 'extension-polea-cuerda', sets: 3, reps: 12, restSec: 75 },
      { exerciseId: 'extension-katana-polea', sets: 3, reps: 12, restSec: 75 }
    ]
  },
  {
    id: 'ppl-tiron',
    name: 'Tirón (Pull): Espalda, Trapecio y Bíceps',
    tag: 'Gimnasio · 55 min',
    focus: 'Amplitud dorsal, densidad y balance postural',
    exercises: [
      { exerciseId: 'jalon-pecho-polea', sets: 4, reps: 10, restSec: 120 },
      { exerciseId: 'remo-barra', sets: 4, reps: 8, restSec: 150 },
      { exerciseId: 'remo-polea-baja', sets: 3, reps: 10, restSec: 120 },
      { exerciseId: 'face-pull-polea', sets: 3, reps: 15, restSec: 75 },
      { exerciseId: 'curl-barra-ez', sets: 3, reps: 10, restSec: 90 },
      { exerciseId: 'curl-martillo', sets: 3, reps: 12, restSec: 75 }
    ]
  },
  {
    id: 'ppl-pierna',
    name: 'Pierna Completa y Core (Legs)',
    tag: 'Gimnasio · 60 min',
    focus: 'Cuádriceps, cadena posterior, gemelos y abdomen',
    exercises: [
      { exerciseId: 'sentadilla-barra', sets: 4, reps: 8, restSec: 180 },
      { exerciseId: 'peso-muerto-rumano-barra', sets: 3, reps: 10, restSec: 150 },
      { exerciseId: 'prensa-piernas-45', sets: 3, reps: 12, restSec: 120 },
      { exerciseId: 'curl-femoral-sentado', sets: 3, reps: 12, restSec: 90 },
      { exerciseId: 'elevacion-talones-pie-maquina', sets: 4, reps: 14, restSec: 75 },
      { exerciseId: 'crunch-polea-alta', sets: 3, reps: 15, restSec: 75 }
    ]
  },
  {
    id: 'torso-fuerza',
    name: 'Torso Completo (Upper Body)',
    tag: 'Gimnasio · 55 min',
    focus: 'Ideal para rutinas Torso/Pierna de 4 días',
    exercises: [
      { exerciseId: 'press-inclinado-barra', sets: 4, reps: 8, restSec: 150 },
      { exerciseId: 'dominadas-pronas', sets: 3, reps: 8, restSec: 150 },
      { exerciseId: 'remo-mancuerna-unilateral', sets: 3, reps: 10, restSec: 90 },
      { exerciseId: 'elevaciones-laterales-polea', sets: 4, reps: 15, restSec: 60 },
      { exerciseId: 'curl-inclinado-mancuernas', sets: 3, reps: 12, restSec: 75 },
      { exerciseId: 'extension-polea-barra', sets: 3, reps: 12, restSec: 75 }
    ]
  },
  {
    id: 'gluteos-pierna',
    name: 'Glúteos y Cadena Posterior',
    tag: 'Gimnasio · 55 min',
    focus: 'Enfoque en glúteo mayor, medio e isquiotibiales',
    exercises: [
      { exerciseId: 'hip-thrust-barra', sets: 4, reps: 10, restSec: 150 },
      { exerciseId: 'sentadilla-bulgara', sets: 3, reps: 10, restSec: 120 },
      { exerciseId: 'peso-muerto-rumano-mancuernas', sets: 3, reps: 10, restSec: 120 },
      { exerciseId: 'patada-gluteo-polea', sets: 3, reps: 15, restSec: 60 },
      { exerciseId: 'abduccion-cadera-maquina', sets: 3, reps: 16, restSec: 75 }
    ]
  },
  {
    id: 'calistenia-casa',
    name: 'Calistenia y Fuerza en Casa (Sin Gimnasio)',
    tag: 'Casa · 40 min',
    focus: 'Cuerpo completo usando solo tu peso corporal',
    exercises: [
      { exerciseId: 'flexiones-clasicas', sets: 4, reps: 14, restSec: 90 },
      { exerciseId: 'dominadas-neutras', sets: 4, reps: 8, restSec: 120 },
      { exerciseId: 'sentadilla-peso-corporal', sets: 4, reps: 20, restSec: 75 },
      { exerciseId: 'puente-gluteo-unilateral', sets: 3, reps: 14, restSec: 60 },
      { exerciseId: 'flexiones-pica', sets: 3, reps: 10, restSec: 90 },
      { exerciseId: 'plancha-abdominal', sets: 3, reps: 12, restSec: 60 }
    ]
  }
];

const PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];
const PLATES_LB = [45, 35, 25, 10, 5, 2.5];

export function clampWeightKg(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(Math.min(1500, n) * 10) / 10;
}

export function clampReps(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(500, Math.round(n));
}

/**
 * Calculadora de discos por lado para barra olímpica (kg o lb).
 */
export function calculateBarbellPlates(targetWeight, options = {}) {
  const unit = options.unit === 'lb' ? 'lb' : 'kg';
  const defaultBar = unit === 'lb' ? 45 : 20;
  const maxTarget = unit === 'lb' ? 2200 : 1000;
  const barWeight = options.barWeight !== undefined ? Math.max(0, Math.min(100, Number(options.barWeight) || 0)) : defaultBar;
  const rawTarget = Number(targetWeight);
  const target = Number.isFinite(rawTarget) ? Math.max(0, Math.min(maxTarget, rawTarget)) : 0;
  const available = unit === 'lb' ? PLATES_LB : PLATES_KG;

  if (target <= barWeight) {
    return {
      unit,
      barWeight,
      targetWeight: target,
      perSideWeight: 0,
      achievableWeight: barWeight,
      remainder: 0,
      platesPerSide: []
    };
  }

  let neededPerSide = (target - barWeight) / 2;
  const platesPerSide = [];
  let loadedPerSide = 0;

  for (const plate of available) {
    const count = Math.floor((neededPerSide + 1e-6) / plate);
    if (count > 0) {
      platesPerSide.push({ weight: plate, count });
      loadedPerSide += plate * count;
      neededPerSide -= plate * count;
    }
  }

  const achievableWeight = Math.round((barWeight + loadedPerSide * 2) * 100) / 100;
  const remainder = Math.round(Math.max(0, target - achievableWeight) * 100) / 100;

  return {
    unit,
    barWeight,
    targetWeight: target,
    perSideWeight: Math.round(loadedPerSide * 100) / 100,
    achievableWeight,
    remainder,
    platesPerSide
  };
}

/**
 * Busca el último entrenamiento completado que contenga `exerciseId` para poblar la columna "Anterior".
 */
export function getLastExercisePerformance(exerciseId, workouts = []) {
  const sorted = [...(Array.isArray(workouts) ? workouts : [])]
    .sort((a, b) => String(b.dateKey || '').localeCompare(String(a.dateKey || '')) || (b.finishedAt || 0) - (a.finishedAt || 0));

  for (const w of sorted) {
    const found = (w.exercises || []).find(ex => ex.exerciseId === exerciseId);
    if (found) {
      const doneSets = (found.sets || []).filter(s => s.done && (Number(s.reps) || 0) > 0);
      if (doneSets.length > 0) {
        return {
          dateKey: w.dateKey,
          workoutName: w.name,
          sets: doneSets
        };
      }
    }
  }
  return null;
}

/**
 * Sobrecarga progresiva algorítmica (doble progresión):
 * Si todas las series efectivas alcanzaron el tope del rango de reps -> sugiere subir peso.
 * Si no -> sugiere sumar +1 repetición manteniendo el peso.
 */
export function suggestProgressiveOverload(exercise, lastSets = [], unit = 'kg') {
  const working = (Array.isArray(lastSets) ? lastSets : []).filter(s => s.done !== false && s.type !== 'warmup' && (Number(s.reps) || 0) > 0);
  const [minReps, maxReps] = exercise?.repRange || [8, 12];

  if (working.length === 0) {
    return {
      action: 'establish',
      nextWeightKg: 0,
      nextReps: minReps,
      label: `Rango meta: ${minReps}-${maxReps} reps`
    };
  }

  const topWeight = Math.max(...working.map(s => Number(s.weightKg) || 0));
  const minHitReps = Math.min(...working.map(s => Number(s.reps) || 0));
  const maxHitReps = Math.max(...working.map(s => Number(s.reps) || 0));
  const avgRpe = working.some(s => Number(s.rpe) > 0)
    ? working.reduce((sum, s) => sum + (Number(s.rpe) || 8), 0) / working.length
    : 8;

  const isSmallOrIso = exercise && ['hombros', 'biceps', 'triceps', 'antebrazos', 'pantorrillas'].includes(exercise.primary);
  const stepKg = unit === 'lb' ? lbToKg(isSmallOrIso ? 2.5 : 5) : (isSmallOrIso ? 1.25 : 2.5);

  if (minHitReps >= maxReps && avgRpe <= 9.2) {
    const nextWeightKg = Math.round((topWeight + stepKg) * 10) / 10;
    return {
      action: 'increase_weight',
      nextWeightKg,
      nextReps: minReps,
      label: exercise?.bodyweight && topWeight === 0
        ? `Añade +${formatWeight(stepKg, unit)} de lastre × ${minReps} reps`
        : `Sube a ${formatWeight(nextWeightKg, unit)} × ${minReps} reps`
    };
  }

  const nextReps = Math.min(maxReps, maxHitReps + 1);
  return {
    action: 'increase_reps',
    nextWeightKg: topWeight,
    nextReps,
    label: exercise?.bodyweight && topWeight === 0
      ? `Meta hoy: ${nextReps} reps limpias`
      : `Mantén ${formatWeight(topWeight, unit)} e intenta ${nextReps} reps`
  };
}

/**
 * Detecta nuevos récords personales (1RM, Peso Máximo, Volumen de Serie) y ascensos de rango Symmetry.
 */
export function detectWorkoutPRs(activeWorkout, previousWorkouts = [], allExercises = [], profile = {}) {
  const catalog = Array.isArray(allExercises) && allExercises.length > 0 ? allExercises : getAllExercises();
  const byId = new Map(catalog.map(e => [e.id, e]));
  const bw = Math.max(40, Number(profile.bodyweightKg) || 75);

  const beforeProfile = computeSymmetryProfile(previousWorkouts, catalog, profile, activeWorkout.dateKey);
  const afterProfile = computeSymmetryProfile([...previousWorkouts, activeWorkout], catalog, profile, activeWorkout.dateKey);

  const records = [];

  for (const item of activeWorkout.exercises || []) {
    const ex = byId.get(item.exerciseId);
    if (!ex) continue;

    const prev = beforeProfile.exerciseRanks[ex.id] || { best1RM: 0, bestWeight: 0, bestSetVolume: 0 };
    let session1RM = 0;
    let sessionWeight = 0;
    let sessionVol = 0;

    for (const s of item.sets || []) {
      if (!s.done || s.type === 'warmup') continue;
      const reps = Number(s.reps) || 0;
      const wKg = Number(s.weightKg) || 0;
      if (reps <= 0) continue;

      const est = estimate1RM(wKg, reps, ex.bodyweight, bw, ex.bwFactor);
      const effLoad = ex.bodyweight ? bw * (ex.bwFactor || 0.85) + wKg : wKg;
      const vol = Math.round(effLoad * reps * 10) / 10;

      if (est > session1RM) session1RM = est;
      if (wKg > sessionWeight) sessionWeight = wKg;
      if (vol > sessionVol) sessionVol = vol;
    }

    if (session1RM <= 0) continue;

    const types = [];
    if (session1RM > prev.best1RM) types.push('1rm');
    if (sessionWeight > prev.bestWeight && sessionWeight > 0) types.push('weight');
    if (sessionVol > prev.bestSetVolume) types.push('volume');

    if (types.length > 0) {
      records.push({
        exerciseId: ex.id,
        exerciseName: ex.name,
        types,
        best1RM: session1RM,
        bestWeight: sessionWeight,
        bestSetVolume: sessionVol
      });
    }
  }

  const rankUps = [];
  for (const [mId, afterM] of Object.entries(afterProfile.muscles)) {
    const beforeM = beforeProfile.muscles[mId];
    if (afterM.rank.score > 0 && (!beforeM || afterM.rank.label !== beforeM.rank.label) && afterM.rank.score > (beforeM?.rank.score || 0)) {
      rankUps.push({
        muscleId: mId,
        muscleName: afterM.shortName,
        from: beforeM?.rank.label || 'Sin rango',
        to: afterM.rank.label,
        tierId: afterM.rank.tierId
      });
    }
  }

  return { records, rankUps };
}

function dateKeyToUtcDay(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/**
 * Calcula la racha de entrenamiento tolerando hasta 2 días de descanso seguidos (regla Symmetry).
 */
export function computeWorkoutStreak(workouts = [], todayKey = null) {
  const list = Array.isArray(workouts) ? workouts : [];
  const refKey = todayKey || new Date().toISOString().slice(0, 10);
  const refDay = dateKeyToUtcDay(refKey);

  let totalVolumeKg = 0;
  let sessionsThisWeek = 0;
  const uniqueDays = new Set();

  for (const w of list) {
    if (!w.dateKey) continue;
    const d = dateKeyToUtcDay(w.dateKey);
    uniqueDays.add(d);
    if (refDay - d >= 0 && refDay - d < 7) sessionsThisWeek += 1;

    for (const ex of w.exercises || []) {
      for (const s of ex.sets || []) {
        if (!s.done) continue;
        totalVolumeKg += (Number(s.weightKg) || 0) * (Number(s.reps) || 0);
      }
    }
  }

  const sortedDays = [...uniqueDays].sort((a, b) => b - a);
  let currentStreak = 0;

  if (sortedDays.length > 0 && refDay - sortedDays[0] <= 3) {
    currentStreak = 1;
    for (let i = 1; i < sortedDays.length; i++) {
      // Permite hasta 2 días completos de descanso entre sesiones (diferencia <= 3 días calendario)
      if (sortedDays[i - 1] - sortedDays[i] <= 3) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    sessionsThisWeek,
    totalSessions: list.length,
    totalVolumeKg: Math.round(totalVolumeKg)
  };
}

/**
 * Estima el gasto calórico activo de una sesión de fuerza según duración, series completadas y peso corporal.
 */
export function estimateWorkoutCalories(workout, bodyweightKg = 75) {
  if (!workout) return 0;
  const bw = Math.max(40, Number(bodyweightKg) || 75);
  const doneSets = (workout.exercises || []).reduce(
    (sum, ex) => sum + (ex.sets || []).filter(s => s.done).length,
    0
  );
  const mins = Math.max(Number(workout.durationMin) || 0, Math.round(doneSets * 2.4));
  if (mins <= 0) return 0;
  // ~4.8 kcal/min para 75kg en entrenamiento de hipertrofia/fuerza
  return Math.round(mins * 4.8 * (bw / 75));
}

export const SUPERSET_GROUPS = ['A', 'B', 'C'];

export function cycleSupersetGroup(current) {
  if (!current) return SUPERSET_GROUPS[0];
  const idx = SUPERSET_GROUPS.indexOf(String(current).toUpperCase());
  if (idx < 0 || idx === SUPERSET_GROUPS.length - 1) return null;
  return SUPERSET_GROUPS[idx + 1];
}

/**
 * Generates calibrated ramp-up warm-up sets (type='warmup') based on working weight
 * (inspired by Hevy Pro Warm-up Calculator). Warm-up sets are excluded from PRs & effective volume.
 */
export function generateWarmupSets(workingWeightKg, { unit = 'kg', isBodyweight = false } = {}) {
  const workKg = clampWeightKg(workingWeightKg);
  if (isBodyweight || workKg <= 0) {
    return [{ weightKg: 0, reps: 6, type: 'warmup', rpe: '', done: false }];
  }

  const stepKg = unit === 'lb' ? lbToKg(5) : 2.5;
  const roundToStep = kg => Math.max(0, Math.round(kg / stepKg) * stepKg);

  if (workKg < 20) {
    const w1 = roundToStep(workKg * 0.5);
    return [{ weightKg: Math.round(w1 * 10) / 10, reps: 8, type: 'warmup', rpe: '', done: false }];
  }

  const rawScheme = [
    { pct: 0.5, reps: 8 },
    { pct: 0.7, reps: 5 },
    { pct: 0.85, reps: 2 }
  ];

  const out = [];
  let prevKg = -1;
  for (const step of rawScheme) {
    let w = roundToStep(workKg * step.pct);
    if (w >= workKg) w = Math.max(0, roundToStep(workKg - stepKg));
    w = Math.round(w * 10) / 10;
    if (w !== prevKg) {
      out.push({ weightKg: w, reps: step.reps, type: 'warmup', rpe: '', done: false });
      prevKg = w;
    }
  }
  return out.length > 0 ? out : [{ weightKg: Math.round(roundToStep(workKg * 0.5) * 10) / 10, reps: 8, type: 'warmup', rpe: '', done: false }];
}

