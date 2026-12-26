// MacroVivo v5.0: Motor de rangos de fuerza y simetría muscular inspirado en Symmetry (9 niveles + escala alométrica)
import { MUSCLE_GROUPS, getAllExercises } from '../data/exercises.js';

export const SYMMETRY_TIERS = [
  { id: 'iron', name: 'Hierro', minScore: 1, maxScore: 12, hasDivisions: true },
  { id: 'bronze', name: 'Bronce', minScore: 13, maxScore: 25, hasDivisions: true },
  { id: 'silver', name: 'Plata', minScore: 26, maxScore: 40, hasDivisions: true },
  { id: 'gold', name: 'Oro', minScore: 41, maxScore: 55, hasDivisions: true },
  { id: 'ruby', name: 'Rubí', minScore: 56, maxScore: 68, hasDivisions: true },
  { id: 'emerald', name: 'Esmeralda', minScore: 69, maxScore: 79, hasDivisions: true },
  { id: 'diamond', name: 'Diamante', minScore: 80, maxScore: 88, hasDivisions: true },
  { id: 'champion', name: 'Campeón', minScore: 89, maxScore: 95, hasDivisions: true },
  { id: 'symmetric', name: 'Simétrico', minScore: 96, maxScore: 100, hasDivisions: false }
];

const UNRANKED = {
  tierId: 'unranked',
  tierName: 'Sin rango',
  division: '',
  label: 'Sin rango',
  score: 0,
  progressPct: 0,
  nextLabel: 'Hierro I'
};

function round1(n) {
  return Math.round((Number(n) || 0) * 10) / 10;
}

/**
 * Estima el 1RM (kg) usando Epley con soporte para ejercicios con peso corporal y lastre.
 */
export function estimate1RM(weightKg, reps, isBodyweight = false, bodyweightKg = 75, bwFactor = 0.85) {
  const cleanReps = Math.max(0, Math.min(30, Number(reps) || 0));
  if (cleanReps === 0) return 0;
  const added = Math.max(0, Number(weightKg) || 0);
  const bw = Math.max(35, Number(bodyweightKg) || 75);
  const effectiveLoad = isBodyweight ? bw * (Number(bwFactor) || 0.85) + added : added;
  if (effectiveLoad <= 0) return 0;
  if (cleanReps === 1) return round1(effectiveLoad);
  return round1(effectiveLoad * (1 + cleanReps / 30));
}

/**
 * Convierte un puntaje numérico (0..100) a uno de los 9 rangos Symmetry con división I/II/III.
 */
export function scoreToRank(rawScore) {
  const score = Math.max(0, Math.min(100, Math.round(Number(rawScore) || 0)));
  if (score <= 0) return { ...UNRANKED };

  const tierIdx = SYMMETRY_TIERS.findIndex(t => score >= t.minScore && score <= t.maxScore);
  const tier = SYMMETRY_TIERS[tierIdx >= 0 ? tierIdx : SYMMETRY_TIERS.length - 1];

  if (!tier.hasDivisions) {
    return {
      tierId: tier.id,
      tierName: tier.name,
      division: '',
      label: tier.name,
      score,
      progressPct: 100,
      nextLabel: 'Nivel máximo'
    };
  }

  const span = tier.maxScore - tier.minScore + 1;
  const offset = score - tier.minScore;
  const divSpan = span / 3;
  let divIndex = Math.min(2, Math.floor(offset / divSpan));
  const divisions = ['I', 'II', 'III'];
  const division = divisions[divIndex];

  const divStart = tier.minScore + divIndex * divSpan;
  const progressPct = Math.max(0, Math.min(99, Math.round(((score - divStart) / Math.max(1, divSpan)) * 100)));

  let nextLabel = tier.name;
  if (divIndex < 2) {
    nextLabel = `${tier.name} ${divisions[divIndex + 1]}`;
  } else {
    const nextTier = SYMMETRY_TIERS[tierIdx + 1];
    nextLabel = nextTier ? (nextTier.hasDivisions ? `${nextTier.name} I` : nextTier.name) : 'Simétrico';
  }

  return {
    tierId: tier.id,
    tierName: tier.name,
    division,
    label: `${tier.name} ${division}`,
    score,
    progressPct,
    nextLabel
  };
}

/**
 * Calcula el rango de fuerza de un ejercicio usando escalado alométrico (peso^0.67) y ajuste por sexo.
 */
export function computeExerciseRank(exercise, best1RMKg, profile = {}) {
  const oneRm = Number(best1RMKg) || 0;
  if (!exercise || oneRm <= 0) return { ...UNRANKED };

  const bw = Math.max(40, Math.min(180, Number(profile.bodyweightKg) || 75));
  const sex = profile.sex === 'female' ? 'female' : 'male';
  const isLowerOrCore = exercise.pattern === 'legs' || exercise.pattern === 'core';

  const allometricFactor = Math.pow(bw / 75, 0.67);
  const sexFactor = sex === 'female' ? (isLowerOrCore ? 0.78 : 0.65) : 1.0;
  const goldRef = (Number(exercise.goldRefKg) || 60) * allometricFactor * sexFactor;

  if (goldRef <= 0) return { ...UNRANKED };

  // Ratio r = 1.0 corresponde a Oro II (~49 puntos). r >= 2.15 alcanza Simétrico (96+).
  const r = oneRm / goldRef;
  let score = 0;
  if (r <= 0.15) {
    score = 1;
  } else if (r <= 1.0) {
    score = 1 + ((r - 0.15) / 0.85) * 48;
  } else {
    score = 49 + ((r - 1.0) / 1.15) * 51;
  }

  return scoreToRank(Math.max(1, Math.min(100, Math.round(score))));
}

function daysBetweenDateKeys(olderKey, newerKey) {
  if (!olderKey || !newerKey) return 999;
  const [y1, m1, d1] = olderKey.split('-').map(Number);
  const [y2, m2, d2] = newerKey.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

/**
 * Analiza todo el historial de entrenamientos para generar:
 * - Rango por músculo (los 12 grupos)
 * - Series efectivas de los últimos 7 días (directas = 1.0, secundarias = 0.5, excluyendo calentamiento)
 * - Rango global Symmetry y puntaje de equilibrio corporal (0..100)
 * - Alertas accionables de desbalance muscular
 */
export function computeSymmetryProfile(workouts = [], customOrAllExercises = [], profile = {}, referenceDateKey = null) {
  const allExercises = Array.isArray(customOrAllExercises) && customOrAllExercises.length > 0 && customOrAllExercises[0]?.cues
    ? customOrAllExercises
    : getAllExercises(customOrAllExercises);
  const byId = new Map(allExercises.map(e => [e.id, e]));

  const refDate = referenceDateKey || new Date().toISOString().slice(0, 10);
  const bw = Math.max(40, Number(profile.bodyweightKg) || 75);

  const exerciseBests = new Map();
  const weeklySetsByMuscle = Object.fromEntries(MUSCLE_GROUPS.map(m => [m.id, 0]));
  const totalSetsByMuscle = Object.fromEntries(MUSCLE_GROUPS.map(m => [m.id, 0]));

  for (const w of Array.isArray(workouts) ? workouts : []) {
    const diffDays = daysBetweenDateKeys(w.dateKey, refDate);
    const inLast7Days = diffDays >= 0 && diffDays < 7;

    for (const item of w.exercises || []) {
      const ex = byId.get(item.exerciseId);
      if (!ex) continue;

      let curBest = exerciseBests.get(ex.id) || {
        exercise: ex,
        best1RM: 0,
        bestWeight: 0,
        bestSetVolume: 0,
        lastDate: w.dateKey
      };

      for (const s of item.sets || []) {
        if (!s.done) continue;
        if (s.type === 'warmup') continue;

        const reps = Number(s.reps) || 0;
        const wKg = Number(s.weightKg) || 0;
        if (reps <= 0) continue;

        const est = estimate1RM(wKg, reps, ex.bodyweight, bw, ex.bwFactor);
        const effLoad = ex.bodyweight ? bw * (ex.bwFactor || 0.85) + wKg : wKg;
        const setVol = round1(effLoad * reps);

        if (est > curBest.best1RM) curBest.best1RM = est;
        if (wKg > curBest.bestWeight) curBest.bestWeight = wKg;
        if (setVol > curBest.bestSetVolume) curBest.bestSetVolume = setVol;
        if (w.dateKey && (!curBest.lastDate || w.dateKey > curBest.lastDate)) {
          curBest.lastDate = w.dateKey;
        }

        if (totalSetsByMuscle[ex.primary] !== undefined) {
          totalSetsByMuscle[ex.primary] += 1;
          if (inLast7Days) weeklySetsByMuscle[ex.primary] += 1;
        }
        for (const sec of ex.secondary || []) {
          if (totalSetsByMuscle[sec] !== undefined) {
            totalSetsByMuscle[sec] += 0.5;
            if (inLast7Days) weeklySetsByMuscle[sec] += 0.5;
          }
        }
      }

      if (curBest.best1RM > 0) {
        exerciseBests.set(ex.id, curBest);
      }
    }
  }

  // Calcular rango por cada músculo
  const muscles = {};
  const rankedScores = [];

  for (const m of MUSCLE_GROUPS) {
    const primaryCandidates = [];
    const secondaryCandidates = [];

    for (const entry of exerciseBests.values()) {
      const rank = computeExerciseRank(entry.exercise, entry.best1RM, profile);
      if (entry.exercise.primary === m.id) {
        primaryCandidates.push({ ...entry, rank });
      } else if ((entry.exercise.secondary || []).includes(m.id)) {
        secondaryCandidates.push({ ...entry, rank });
      }
    }

    primaryCandidates.sort((a, b) => b.rank.score - a.rank.score);
    secondaryCandidates.sort((a, b) => b.rank.score - a.rank.score);

    let muscleScore = 0;
    let topLift = null;

    if (primaryCandidates.length > 0) {
      topLift = primaryCandidates[0];
      // Promedio ponderado entre el mejor levantamiento (70%) y el segundo (30%) si existe
      muscleScore = primaryCandidates.length >= 2
        ? Math.round(primaryCandidates[0].rank.score * 0.7 + primaryCandidates[1].rank.score * 0.3)
        : primaryCandidates[0].rank.score;
    } else if (secondaryCandidates.length > 0) {
      topLift = secondaryCandidates[0];
      muscleScore = Math.max(1, Math.round(secondaryCandidates[0].rank.score * 0.72));
    }

    const rank = scoreToRank(muscleScore);
    if (muscleScore > 0) rankedScores.push(muscleScore);

    const weeklySets = round1(weeklySetsByMuscle[m.id] || 0);
    let volumeStatus = 'sin_volumen';
    if (weeklySets > 0 && weeklySets < m.mev) volumeStatus = 'bajo';
    else if (weeklySets >= m.mev && weeklySets <= m.mav + 4) volumeStatus = 'optimo';
    else if (weeklySets > m.mav + 4) volumeStatus = 'alto';

    muscles[m.id] = {
      ...m,
      rank,
      weeklySets,
      totalSets: round1(totalSetsByMuscle[m.id] || 0),
      volumeStatus,
      topLift: topLift
        ? {
            exerciseId: topLift.exercise.id,
            exerciseName: topLift.exercise.name,
            best1RM: topLift.best1RM,
            bestWeight: topLift.bestWeight
          }
        : null
    };
  }

  // Rango global Symmetry y equilibrio (balanceScore)
  let globalScore = 0;
  let balanceScore = 0;
  if (rankedScores.length > 0) {
    const avg = rankedScores.reduce((a, b) => a + b, 0) / rankedScores.length;
    globalScore = Math.round(avg);
    const maxS = Math.max(...rankedScores);
    const minS = Math.min(...rankedScores);
    const spread = maxS - minS;
    const coverageRatio = rankedScores.length / MUSCLE_GROUPS.length;
    balanceScore = Math.max(10, Math.min(100, Math.round((100 - spread * 0.9) * (0.5 + 0.5 * coverageRatio))));
  }

  // Detección de desbalances musculares accionables
  const imbalances = [];
  const pushScore = Math.max(muscles.pecho.rank.score, muscles.hombros.rank.score);
  const pullScore = Math.max(muscles.espalda.rank.score, muscles.trapecio.rank.score);
  const upperScore = Math.max(pushScore, pullScore);
  const lowerScore = Math.max(muscles.cuadriceps.rank.score, muscles.isquiotibiales.rank.score, muscles.gluteos.rank.score);

  if (pushScore > 0 && pullScore === 0) {
    imbalances.push({
      id: 'push-no-pull',
      severity: 'high',
      title: 'Falta trabajo de tirón (Espalda)',
      detail: 'Has registrado empuje (pecho/hombros) pero aún no tienes series de espalda. Añade jalones o remos para proteger hombros y postura.',
      targetMuscle: 'espalda'
    });
  } else if (pushScore - pullScore >= 16) {
    imbalances.push({
      id: 'push-gt-pull',
      severity: 'medium',
      title: 'Empuje domina sobre Tirón',
      detail: `Tu pecho/hombros superan a tu espalda (${muscles.pecho.rank.label} vs ${muscles.espalda.rank.label}). Suma 3 a 4 series semanales de remo o dominadas.`,
      targetMuscle: 'espalda'
    });
  } else if (pullScore - pushScore >= 16) {
    imbalances.push({
      id: 'pull-gt-push',
      severity: 'medium',
      title: 'Tirón domina sobre Empuje',
      detail: `Tu espalda supera a tu empuje (${muscles.espalda.rank.label} vs ${muscles.pecho.rank.label}). Prioriza press inclinado o fondos.`,
      targetMuscle: 'pecho'
    });
  }

  if (upperScore > 0 && lowerScore === 0) {
    imbalances.push({
      id: 'upper-no-lower',
      severity: 'high',
      title: 'Tren inferior sin registros',
      detail: 'Registra al menos una sesión semanal de piernas (sentadilla, peso muerto rumano o hip thrust) para subir tu simetría global.',
      targetMuscle: 'cuadriceps'
    });
  } else if (upperScore - lowerScore >= 18) {
    imbalances.push({
      id: 'upper-gt-lower',
      severity: 'medium',
      title: 'Tren superior adelantado vs piernas',
      detail: 'Tus piernas van por detrás del tren superior. Programa 2 días de pierna o Torso/Pierna para equilibrar tu físico.',
      targetMuscle: 'cuadriceps'
    });
  }

  if (muscles.cuadriceps.rank.score > 0 && muscles.isquiotibiales.rank.score > 0) {
    if (muscles.cuadriceps.rank.score - muscles.isquiotibiales.rank.score >= 16) {
      imbalances.push({
        id: 'quad-gt-ham',
        severity: 'medium',
        title: 'Cuádriceps más fuertes que Isquiotibiales',
        detail: 'Agrega peso muerto rumano y curl femoral sentado para equilibrar rodillas y cadena posterior.',
        targetMuscle: 'isquiotibiales'
      });
    }
  }

  // Si no hay alertas pero faltan músculos por rankear y ya entrenó algo
  if (imbalances.length === 0 && rankedScores.length > 0 && rankedScores.length < 6) {
    const missing = MUSCLE_GROUPS.find(m => muscles[m.id].rank.score === 0);
    if (missing) {
      imbalances.push({
        id: `start-${missing.id}`,
        severity: 'low',
        title: `Completa tu mapa: ${missing.shortName}`,
        detail: `Aún no registras series de ${missing.name.toLowerCase()}. Registra 1 ejercicio esta semana para desbloquear su rango.`,
        targetMuscle: missing.id
      });
    }
  }

  const exerciseRanks = {};
  for (const [id, entry] of exerciseBests.entries()) {
    exerciseRanks[id] = {
      ...entry,
      rank: computeExerciseRank(entry.exercise, entry.best1RM, profile)
    };
  }

  return {
    globalRank: scoreToRank(globalScore),
    balanceScore,
    rankedMuscleCount: rankedScores.length,
    totalMuscleCount: MUSCLE_GROUPS.length,
    muscles,
    exerciseRanks,
    imbalances
  };
}
