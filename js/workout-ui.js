// MacroVivo v5.0.1: Controlador UI optimizado de Entrenamiento, Mapa Muscular Symmetry, Ejercicios, Discos y Medidas
import {
  MUSCLE_GROUPS,
  EQUIPMENT_LIST,
  getAllExercises,
  findExerciseById,
  searchExercises
} from '../data/exercises.js';
import {
  SYMMETRY_TIERS,
  computeSymmetryProfile
} from './symmetry.js';
import {
  PRESET_ROUTINES,
  kgToLb,
  lbToKg,
  clampWeightKg,
  clampReps,
  displayWeightNum,
  formatWeight,
  calculateBarbellPlates,
  getLastExercisePerformance,
  suggestProgressiveOverload,
  detectWorkoutPRs,
  computeWorkoutStreak,
  estimateWorkoutCalories,
  generateWarmupSets,
  cycleSupersetGroup
} from './workout.js';
import {
  computeWeightTrend,
  computeAdaptiveTdee,
  buildConsistencyCalendar,
  getExerciseProgressionSeries
} from './analytics.js';
import { shareOrDownloadWorkoutCard } from './share-card.js';
import { renderBodyMapSvg } from './body-map.js';
import {
  getTodayKey,
  formatFriendlyDate,
  saveWorkouts,
  saveActiveWorkout,
  saveCustomRoutines,
  saveCustomExercises,
  saveMeasurements,
  saveAthleteProfile,
  saveExerciseNotes,
  saveGoals
} from './storage.js';

const SVG_CHECK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const SVG_CLOSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
const SVG_INFO = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
const SVG_DISC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>';
const SVG_PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const SVG_MINUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
const SVG_UP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
const SVG_DOWN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const SVG_EDIT = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const SVG_DUMBBELL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>';
const SVG_SHARE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>';
const REST_PRESETS = [45, 60, 90, 120, 150, 180];

const SET_TYPES = [
  { id: 'normal', short: 'N', title: 'Serie normal' },
  { id: 'warmup', short: 'W', title: 'Calentamiento (no cuenta para PR ni volumen efectivo)' },
  { id: 'dropset', short: 'D', title: 'Dropset' },
  { id: 'failure', short: 'F', title: 'Al fallo técnico' }
];

const EQUIP_MAP = Object.fromEntries(EQUIPMENT_LIST.map(e => [e.id, e.name]));
const MUSCLE_MAP = Object.fromEntries(MUSCLE_GROUPS.map(m => [m.id, m]));

function fmtClock(totalSec) {
  const s = Math.max(0, Math.floor(Number(totalSec) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = n => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function fmtInt(n) {
  return Math.round(Number(n) || 0).toLocaleString('es-PE');
}

export function createWorkoutController(ctx) {
  const {
    $,
    state,
    escapeHtml,
    showToast,
    hideToast,
    triggerHaptic,
    switchView,
    onAthleteProfileUpdated,
    onGoalsUpdated,
    syncOverlayScrollLock,
    closeMobileDrawer
  } = ctx;

  const ui = {
    selectedMuscle: 'pecho',
    mapMode: 'rank',
    exQuery: '',
    exMuscle: 'all',
    exEquip: 'all',
    exLimit: 18,
    pickerMode: 'workout', // 'workout' | 'routine'
    pickerQuery: '',
    pickerMuscle: 'all',
    editingRoutineId: null,
    routineDraftExercises: [],
    lastSummaryPayload: null,
    restTimer: {
      active: false,
      totalSec: 90,
      remainingSec: 0,
      endsAt: 0
    },
    clockInterval: null,
    finishingLock: false,
    // Cache memoizado para evitar recalcular Symmetry en cada toque
    symCache: {
      workoutsRef: null,
      workoutsLen: -1,
      customExRef: null,
      bw: 0,
      sex: '',
      today: '',
      value: null
    }
  };

  function allExercises() {
    return getAllExercises(state.customExercises);
  }

  function unit() {
    return state.athleteProfile?.unit === 'lb' ? 'lb' : 'kg';
  }

  function getSymmetry() {
    const today = getTodayKey();
    const bw = Number(state.athleteProfile?.bodyweightKg) || 72;
    const sex = state.athleteProfile?.sex || 'male';
    const c = ui.symCache;
    if (
      c.value &&
      c.workoutsRef === state.workouts &&
      c.workoutsLen === state.workouts.length &&
      c.customExRef === state.customExercises &&
      c.bw === bw &&
      c.sex === sex &&
      c.today === today
    ) {
      return c.value;
    }
    const computed = computeSymmetryProfile(state.workouts, allExercises(), state.athleteProfile, today);
    c.workoutsRef = state.workouts;
    c.workoutsLen = state.workouts.length;
    c.customExRef = state.customExercises;
    c.bw = bw;
    c.sex = sex;
    c.today = today;
    c.value = computed;
    return computed;
  }

  function syncNavDots() {
    const active = Boolean(state.activeWorkout);
    $('sidebar-workout-dot')?.toggleAttribute('hidden', !active);
    $('mob-workout-dot')?.toggleAttribute('hidden', !active);
  }

  function syncUnitButtons() {
    const u = unit();
    document.querySelectorAll('[data-weight-unit]').forEach(btn => {
      const isMatch = btn.dataset.weightUnit === u;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
  }

  function ensureClockLoop() {
    if (ui.clockInterval) return;
    ui.clockInterval = setInterval(() => {
      if (!state.activeWorkout && !ui.restTimer.active) {
        clearInterval(ui.clockInterval);
        ui.clockInterval = null;
        return;
      }

      if (state.activeWorkout && state.view === 'workout') {
        const elapsedEl = $('active-workout-elapsed');
        if (elapsedEl) {
          const sec = Math.max(0, Math.floor((Date.now() - state.activeWorkout.startedAt) / 1000));
          elapsedEl.textContent = fmtClock(sec);
        }
      }

      if (ui.restTimer.active) {
        const rem = Math.max(0, Math.ceil((ui.restTimer.endsAt - Date.now()) / 1000));
        ui.restTimer.remainingSec = rem;
        if (state.view === 'workout') updateRestBarDom();
        if (rem <= 0) {
          ui.restTimer.active = false;
          triggerHaptic([80, 50, 80]);
          showToast('Descanso terminado. Listo para la siguiente serie.');
          if (state.view === 'workout') updateRestBarDom();
        }
      }
    }, 500);
  }

  function startRestTimer(seconds = 90) {
    const sec = Math.max(15, Math.min(600, Math.round(Number(seconds) || 90)));
    ui.restTimer.active = true;
    ui.restTimer.totalSec = sec;
    ui.restTimer.remainingSec = sec;
    ui.restTimer.endsAt = Date.now() + sec * 1000;
    ensureClockLoop();
    updateRestBarDom();
  }

  function adjustRestTimer(deltaSec) {
    if (!ui.restTimer.active) {
      startRestTimer(Math.max(30, 90 + deltaSec));
      return;
    }
    const nextRem = Math.max(0, Math.ceil((ui.restTimer.endsAt - Date.now()) / 1000) + deltaSec);
    if (nextRem <= 0) {
      stopRestTimer();
      return;
    }
    ui.restTimer.remainingSec = nextRem;
    ui.restTimer.totalSec = Math.max(ui.restTimer.totalSec, nextRem);
    ui.restTimer.endsAt = Date.now() + nextRem * 1000;
    updateRestBarDom();
  }

  function stopRestTimer() {
    ui.restTimer.active = false;
    ui.restTimer.remainingSec = 0;
    ui.restTimer.endsAt = 0;
    updateRestBarDom();
  }

  function updateRestBarDom() {
    const bar = $('rest-timer-bar');
    if (!bar) return;
    const remEl = $('rest-timer-countdown');
    const fillEl = $('rest-timer-fill');
    bar.classList.toggle('is-running', ui.restTimer.active);
    if (remEl) {
      remEl.textContent = ui.restTimer.active ? fmtClock(ui.restTimer.remainingSec) : '00:00';
    }
    if (fillEl) {
      const pct = ui.restTimer.active && ui.restTimer.totalSec > 0
        ? Math.max(0, Math.min(100, (ui.restTimer.remainingSec / ui.restTimer.totalSec) * 100))
        : 0;
      fillEl.style.width = `${pct.toFixed(1)}%`;
    }
  }

  function computeActiveStats(wk) {
    let doneSets = 0;
    let totalSets = 0;
    let liveVolKg = 0;
    for (const ex of wk?.exercises || []) {
      for (const s of ex.sets || []) {
        totalSets += 1;
        if (s.done) {
          doneSets += 1;
          liveVolKg += (Number(s.weightKg) || 0) * (Number(s.reps) || 0);
        }
      }
    }
    return { doneSets, totalSets, liveVolKg };
  }

  /**
   * Actualización quirúrgica de contadores superiores sin reconstruir el DOM de la sesión activa.
   */
  function updateActiveWorkoutStatsDom() {
    const wk = state.activeWorkout;
    if (!wk) return;
    const u = unit();
    const { doneSets, totalSets, liveVolKg } = computeActiveStats(wk);
    const setsEl = $('active-wk-sets-stat');
    const volEl = $('active-wk-vol-stat');
    if (setsEl) setsEl.textContent = `${doneSets}/${totalSets}`;
    if (volEl) volEl.textContent = `${fmtInt(u === 'lb' ? kgToLb(liveVolKg) : liveVolKg)} ${u}`;
  }

  // ==================== DIARIO: INTEGRACION DE ENTRENAMIENTO ====================

  function renderDiaryTrainingCard() {
    const body = $('diary-training-body');
    const badge = $('diary-symmetry-badge');
    if (!body || !badge) return;

    const sym = getSymmetry();
    badge.className = `rank-pill rank-tier-${sym.globalRank.tierId}`;
    badge.textContent = sym.globalRank.label;

    const dateWorkouts = state.workouts.filter(w => w.dateKey === state.dateKey);
    const streak = computeWorkoutStreak(state.workouts, getTodayKey());
    const u = unit();

    if (state.activeWorkout) {
      const { doneSets } = computeActiveStats(state.activeWorkout);
      body.innerHTML = `
        <div class="training-sync-live">
          <span class="live-status-pill">Sesión en curso</span>
          <strong>${escapeHtml(state.activeWorkout.name)}</strong>
          <span class="tabular" style="font-size:0.84rem; color:var(--ink-secondary);">${state.activeWorkout.exercises.length} ejercicios · ${doneSets} series marcadas</span>
        </div>
        <button type="button" class="btn-primary" style="width:100%;" data-jump-view="workout">Continuar entrenamiento</button>
      `;
      return;
    }

    if (dateWorkouts.length > 0) {
      const w = dateWorkouts[0];
      const doneSets = (w.exercises || []).reduce((s, ex) => s + (ex.sets || []).filter(x => x.done).length, 0);
      const volKg = (w.exercises || []).reduce(
        (s, ex) => s + (ex.sets || []).reduce((acc, x) => acc + (x.done ? (Number(x.weightKg) || 0) * (Number(x.reps) || 0) : 0), 0),
        0
      );
      const estKcal = estimateWorkoutCalories(w, state.athleteProfile.bodyweightKg);
      body.innerHTML = `
        <div class="training-sync-done">
          <div class="training-sync-name">${escapeHtml(w.name)}</div>
          <div class="training-sync-stats tabular">
            <span><strong>${doneSets}</strong> series</span>
            <span><strong>${fmtInt(u === 'lb' ? kgToLb(volKg) : volKg)} ${u}</strong> volumen</span>
            <span><strong>~${estKcal}</strong> kcal activas</span>
          </div>
          ${w.prCount > 0 ? `<span class="pr-chip">${w.prCount} ${w.prCount === 1 ? 'nuevo récord PR' : 'nuevos récords PR'}</span>` : ''}
        </div>
        <div class="training-sync-actions">
          <button type="button" class="btn-secondary" data-jump-view="symmetry">Ver mapa muscular</button>
          <button type="button" class="btn-secondary" data-jump-view="workout">Ir a Entreno</button>
        </div>
      `;
      return;
    }

    const streakLabel = streak.currentStreak === 1 ? '1 sesión' : `${streak.currentStreak} sesiones`;
    body.innerHTML = `
      <p class="training-sync-empty">
        Sin sesión registrada para ${formatFriendlyDate(state.dateKey).toLowerCase()}.
        ${streak.totalSessions > 0 ? `Racha activa: <strong class="tabular">${streakLabel}</strong> (${streak.sessionsThisWeek} esta semana).` : 'Inicia una rutina guiada para activar tus rangos musculares.'}
      </p>
      <div class="training-sync-actions">
        <button type="button" class="btn-primary" data-jump-view="workout">Iniciar entreno</button>
        <button type="button" class="btn-secondary" data-jump-view="symmetry">Mapa muscular</button>
      </div>
    `;
  }

  // ==================== CREACION / EDICION DE SESION ACTIVA ====================

  function createSetsForExercise(exerciseId, count = 3, defaultReps = 10) {
    const last = getLastExercisePerformance(exerciseId, state.workouts);
    const sets = [];
    const total = Math.max(1, Math.min(12, Number(count) || 3));
    for (let i = 0; i < total; i++) {
      const prev = last?.sets?.[i] || last?.sets?.[last.sets.length - 1] || null;
      sets.push({
        id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${i}`,
        type: 'normal',
        weightKg: prev ? clampWeightKg(prev.weightKg) : 0,
        reps: prev ? clampReps(prev.reps) : clampReps(defaultReps),
        rpe: '',
        done: false
      });
    }
    return sets;
  }

  function startWorkoutFromRoutine(routine) {
    if (state.activeWorkout) return;
    const items = (routine?.exercises || []).map(item => ({
      exerciseId: item.exerciseId,
      restSec: item.restSec || findExerciseById(item.exerciseId, state.customExercises)?.restSec || 90,
      sets: createSetsForExercise(item.exerciseId, item.sets || 3, item.reps || 10)
    }));

    state.activeWorkout = {
      id: `wk-${Date.now()}`,
      name: (routine ? routine.name : `Sesión libre (${formatFriendlyDate(getTodayKey())})`).slice(0, 80),
      dateKey: getTodayKey(),
      startedAt: Date.now(),
      exercises: items
    };
    saveActiveWorkout(state.activeWorkout);
    syncNavDots();
    ensureClockLoop();
    if (state.view === 'workout') renderWorkoutView();
    if (state.view === 'calc') renderDiaryTrainingCard();
    showToast(`Entrenamiento iniciado: ${state.activeWorkout.name}`);
  }

  function addExerciseToActiveWorkout(exerciseId) {
    if (!state.activeWorkout) {
      startWorkoutFromRoutine(null);
    }
    const ex = findExerciseById(exerciseId, state.customExercises);
    if (!ex) return;
    state.activeWorkout.exercises.push({
      exerciseId: ex.id,
      restSec: ex.restSec || 90,
      sets: createSetsForExercise(ex.id, 3, ex.repRange?.[0] || 10)
    });
    saveActiveWorkout(state.activeWorkout);
    if (state.view === 'workout') renderWorkoutView();
    if (state.view === 'calc') renderDiaryTrainingCard();
    showToast(`Añadido: ${ex.name}`);
  }

  function finishActiveWorkout() {
    if (ui.finishingLock || !state.activeWorkout) return;
    const wk = state.activeWorkout;

    const doneSetsCount = wk.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter(s => s.done && clampReps(s.reps) > 0).length,
      0
    );
    if (doneSetsCount === 0) {
      showToast('Marca al menos 1 serie completada antes de finalizar el entrenamiento');
      return;
    }

    ui.finishingLock = true;
    try {
      const durationMin = Math.max(1, Math.min(480, Math.round((Date.now() - wk.startedAt) / 60000)));
      const cleanedExercises = wk.exercises
        .map(ex => ({
          exerciseId: ex.exerciseId,
          restSec: ex.restSec,
          sets: ex.sets
            .filter(s => s.done && clampReps(s.reps) > 0)
            .map(s => ({ ...s, weightKg: clampWeightKg(s.weightKg), reps: clampReps(s.reps) }))
        }))
        .filter(ex => ex.sets.length > 0);

      const finished = {
        id: wk.id,
        name: (wk.name || 'Entrenamiento').trim().slice(0, 80) || 'Entrenamiento',
        dateKey: wk.dateKey || getTodayKey(),
        startedAt: wk.startedAt,
        finishedAt: Date.now(),
        durationMin,
        exercises: cleanedExercises
      };

      const { records, rankUps } = detectWorkoutPRs(finished, state.workouts, allExercises(), state.athleteProfile);
      finished.prCount = records.length;

      state.workouts = [finished, ...state.workouts];
      saveWorkouts(state.workouts);

      state.activeWorkout = null;
      saveActiveWorkout(null);
      stopRestTimer();
      syncNavDots();
      triggerHaptic([30, 40, 60]);

      renderWorkoutView();
      if (state.view === 'symmetry') renderSymmetryView();
      if (state.view === 'calc') renderDiaryTrainingCard();
      openWorkoutSummaryModal(finished, records, rankUps);
    } finally {
      ui.finishingLock = false;
    }
  }

  function cancelActiveWorkout() {
    if (!state.activeWorkout) return;
    const backup = JSON.parse(JSON.stringify(state.activeWorkout));
    state.activeWorkout = null;
    saveActiveWorkout(null);
    stopRestTimer();
    syncNavDots();
    renderWorkoutView();
    if (state.view === 'calc') renderDiaryTrainingCard();
    showToast('Sesión descartada', {
      actionLabel: 'Deshacer',
      onAction: () => {
        state.activeWorkout = backup;
        saveActiveWorkout(state.activeWorkout);
        syncNavDots();
        ensureClockLoop();
        if (state.view === 'workout') renderWorkoutView();
        if (state.view === 'calc') renderDiaryTrainingCard();
        showToast('Sesión restaurada');
      }
    });
  }

  function saveActiveWorkoutAsRoutine() {
    const wk = state.activeWorkout;
    if (!wk || wk.exercises.length === 0) {
      showToast('Añade al menos 1 ejercicio para guardar la rutina');
      return;
    }
    const newRoutine = {
      id: `rt-${Date.now()}`,
      name: (wk.name || 'Mi rutina personalizada').trim().slice(0, 80),
      tag: `Personalizada · ${wk.exercises.length} ejercicios`,
      focus: 'Guardada desde sesión activa',
      custom: true,
      exercises: wk.exercises.map(ex => ({
        exerciseId: ex.exerciseId,
        sets: Math.max(1, ex.sets.length),
        reps: clampReps(ex.sets[0]?.reps) || 10,
        restSec: ex.restSec || 90
      }))
    };
    state.customRoutines = [newRoutine, ...state.customRoutines];
    saveCustomRoutines(state.customRoutines);
    showToast(`Rutina "${newRoutine.name}" guardada`);
  }

  // ==================== RENDER VISTA ENTRENAMIENTO (#view-workout) ====================

  function renderWorkoutView() {
    syncUnitButtons();
    syncNavDots();

    const activeStage = $('active-workout-stage');
    const hubStage = $('workout-hub-stage');
    if (!activeStage || !hubStage) return;

    if (state.activeWorkout) {
      activeStage.hidden = false;
      hubStage.hidden = true;
      ensureClockLoop();
      renderActiveWorkoutStage();
    } else {
      activeStage.hidden = true;
      hubStage.hidden = false;
      renderWorkoutHubStage();
    }
  }

  function renderWorkoutHubStage() {
    const sym = getSymmetry();
    const streak = computeWorkoutStreak(state.workouts, getTodayKey());
    const u = unit();
    const totalVolDisp = u === 'lb' ? kgToLb(streak.totalVolumeKg) : streak.totalVolumeKg;

    const hero = $('workout-hero-board');
    if (hero) {
      hero.innerHTML = `
        <div class="workout-hero-top">
          <div>
            <span class="workout-hero-eyebrow">Centro de Fuerza y Simetría</span>
            <h3 class="workout-hero-title">
              ${sym.globalRank.score > 0 ? `Rango actual: ${escapeHtml(sym.globalRank.label)}` : 'Construye tu mapa de fuerza'}
            </h3>
            <p class="workout-hero-sub">
              Racha tolerante a 2 días de descanso: <strong class="tabular">${streak.currentStreak} ${streak.currentStreak === 1 ? 'sesión' : 'sesiones'}</strong> ·
              ${streak.sessionsThisWeek} esta semana ·
              Volumen acumulado <strong class="tabular">${fmtInt(totalVolDisp)} ${u}</strong>
            </p>
          </div>
          <div class="workout-hero-actions">
            <button type="button" class="btn-hero-primary" id="start-empty-workout-btn">
              ${SVG_PLUS}
              <span>Iniciar sesión libre</span>
            </button>
            <button type="button" class="btn-hero-ghost" id="hero-open-symmetry-btn">Ver mapa muscular</button>
          </div>
        </div>
      `;
    }

    const calGrid = $('consistency-calendar-grid');
    const calSub = $('consistency-summary-text');
    if (calGrid) {
      const cal = buildConsistencyCalendar({
        workouts: state.workouts,
        logs: state.logs,
        todayKey: getTodayKey(),
        days: 28
      });
      if (calSub) {
        calSub.textContent = `${cal.activeDays}/28 días activos · ${cal.workoutDays} entrenamientos · ${cal.nutritionDays} días de nutrición`;
      }
      calGrid.innerHTML = cal.days.map(d => {
        const cls = d.level === 3 ? 'lvl-both' : d.level === 2 ? 'lvl-wk' : d.level === 1 ? 'lvl-nut' : 'lvl-empty';
        const title = `${d.dateKey}: ${d.hasWorkout ? 'Entrenamiento' : 'Descanso'} · ${d.hasNutrition ? 'Dieta registrada' : 'Sin registro dieta'}`;
        return `
          <div class="cal-cell ${cls}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">
            <span class="cal-cell-wd">${d.weekdayShort}</span>
            <span class="cal-cell-num">${d.dayNum}</span>
          </div>
        `;
      }).join('');
    }

    const allRoutines = [...state.customRoutines, ...PRESET_ROUTINES];
    const rBadge = $('routines-count-badge');
    if (rBadge) rBadge.textContent = `${allRoutines.length} rutinas`;

    const rGrid = $('routines-grid');
    if (rGrid) {
      rGrid.innerHTML = allRoutines.map(r => {
        const preview = (r.exercises || [])
          .slice(0, 4)
          .map(it => findExerciseById(it.exerciseId, state.customExercises)?.name || it.exerciseId)
          .join(' · ');
        const extra = (r.exercises || []).length > 4 ? ` +${r.exercises.length - 4} más` : '';
        const muscleIds = [...new Set((r.exercises || [])
          .map(it => findExerciseById(it.exerciseId, state.customExercises)?.primary)
          .filter(Boolean))].slice(0, 3);

        return `
          <article class="routine-card">
            <div class="routine-card-head">
              <span class="routine-tag">${escapeHtml(r.tag || 'Rutina')}</span>
              ${r.custom ? `
                <div class="routine-card-actions">
                  <button type="button" class="icon-btn icon-btn-sm" data-edit-routine="${escapeHtml(r.id)}" aria-label="Editar rutina ${escapeHtml(r.name)}">${SVG_EDIT}</button>
                  <button type="button" class="icon-btn icon-btn-sm" data-delete-routine="${escapeHtml(r.id)}" aria-label="Eliminar rutina ${escapeHtml(r.name)}">${SVG_CLOSE}</button>
                </div>
              ` : ''}
            </div>
            <h4 class="routine-name">${escapeHtml(r.name)}</h4>
            <p class="routine-focus">${escapeHtml(r.focus || '')}</p>
            <div class="routine-muscles">
              ${muscleIds.map(mId => `<span class="muscle-mini-chip">${escapeHtml(MUSCLE_MAP[mId]?.shortName || mId)}</span>`).join('')}
            </div>
            <p class="routine-preview">${escapeHtml(preview + extra)}</p>
            <div class="routine-card-foot">
              <span class="tabular" style="font-size:0.8rem; color:var(--ink-muted);">${(r.exercises || []).length} ejercicios</span>
              <button type="button" class="btn-primary btn-compact" data-start-routine="${escapeHtml(r.id)}">Iniciar rutina</button>
            </div>
          </article>
        `;
      }).join('');
    }

    const hBadge = $('workout-history-count');
    if (hBadge) hBadge.textContent = `${state.workouts.length} ${state.workouts.length === 1 ? 'sesión' : 'sesiones'}`;

    const hList = $('workout-history-list');
    if (hList) {
      if (state.workouts.length === 0) {
        hList.innerHTML = `
          <div class="empty-inline-state">
            Aún no registras entrenamientos. Inicia cualquiera de las rutinas de arriba o una sesión libre para desbloquear tus rangos musculares.
          </div>
        `;
      } else {
        hList.innerHTML = state.workouts.slice(0, 15).map(w => {
          const doneSets = (w.exercises || []).reduce((s, ex) => s + (ex.sets || []).filter(x => x.done).length, 0);
          const volKg = (w.exercises || []).reduce(
            (s, ex) => s + (ex.sets || []).reduce((acc, x) => acc + (x.done ? (Number(x.weightKg) || 0) * (Number(x.reps) || 0) : 0), 0),
            0
          );
          const volShown = u === 'lb' ? kgToLb(volKg) : volKg;
          const kcal = estimateWorkoutCalories(w, state.athleteProfile.bodyweightKg);
          const exSummary = (w.exercises || []).slice(0, 3).map(it => {
            const ex = findExerciseById(it.exerciseId, state.customExercises);
            return `${ex ? ex.name : it.exerciseId} (${it.sets.length})`;
          }).join(' · ');

          return `
            <article class="history-card">
              <div class="history-card-top">
                <div style="min-width:0;">
                  <div class="history-date-row">
                    <span class="history-date">${formatFriendlyDate(w.dateKey)}</span>
                    <span class="history-meta-dot">·</span>
                    <span class="tabular">${w.durationMin || 45} min</span>
                    ${w.prCount > 0 ? `<span class="pr-chip">${w.prCount} PR</span>` : ''}
                  </div>
                  <h4 class="history-title">${escapeHtml(w.name)}</h4>
                </div>
                <div class="history-actions">
                  <button type="button" class="icon-btn icon-btn-sm" data-share-workout="${escapeHtml(w.id)}" aria-label="Compartir tarjeta de ${escapeHtml(w.name)}" title="Compartir tarjeta PNG">${SVG_SHARE}</button>
                  <button type="button" class="btn-secondary btn-compact" data-repeat-workout="${escapeHtml(w.id)}">Repetir</button>
                  <button type="button" class="icon-btn icon-btn-sm" data-delete-workout="${escapeHtml(w.id)}" aria-label="Eliminar sesión ${escapeHtml(w.name)}">${SVG_CLOSE}</button>
                </div>
              </div>
              <div class="history-stats-row tabular">
                <span><strong>${doneSets}</strong> series</span>
                <span><strong>${fmtInt(volShown)} ${u}</strong> volumen</span>
                <span><strong>~${kcal}</strong> kcal</span>
              </div>
              <p class="history-exercises-preview">${escapeHtml(exSummary)}${(w.exercises || []).length > 3 ? ` +${w.exercises.length - 3} más` : ''}</p>
            </article>
          `;
        }).join('');
      }
    }
  }

  function renderActiveWorkoutStage() {
    const wk = state.activeWorkout;
    if (!wk) return;
    const u = unit();
    const elapsedSec = Math.max(0, Math.floor((Date.now() - wk.startedAt) / 1000));
    const { doneSets, totalSets, liveVolKg } = computeActiveStats(wk);
    const volDisp = u === 'lb' ? kgToLb(liveVolKg) : liveVolKg;

    const stage = $('active-workout-stage');
    stage.innerHTML = `
      <div class="active-wk-topbar">
        <div class="active-wk-title-wrap">
          <label for="active-wk-name-input" class="sr-only">Nombre del entrenamiento activo</label>
          <input type="text" id="active-wk-name-input" class="active-wk-name-input" maxlength="80" value="${escapeHtml(wk.name)}" aria-label="Nombre del entrenamiento" />
          <div class="active-wk-live-stats tabular">
            <span class="live-clock-chip" id="active-workout-elapsed">${fmtClock(elapsedSec)}</span>
            <span><strong id="active-wk-sets-stat">${doneSets}/${totalSets}</strong> series</span>
            <span><strong id="active-wk-vol-stat">${fmtInt(volDisp)} ${u}</strong> volumen</span>
          </div>
        </div>
        <div class="active-wk-head-actions">
          <button type="button" class="btn-danger-ghost" id="cancel-active-wk-btn">Descartar</button>
          <button type="button" class="btn-primary" id="finish-active-wk-btn">Finalizar entreno</button>
        </div>
      </div>

      <!-- Cronómetro de descanso inline -->
      <div class="rest-timer-bar${ui.restTimer.active ? ' is-running' : ''}" id="rest-timer-bar" aria-label="Cronómetro de descanso">
        <div class="rest-timer-progress"><div class="rest-timer-fill" id="rest-timer-fill"></div></div>
        <div class="rest-timer-inner">
          <div class="rest-timer-left">
            <span class="rest-timer-label">Descanso</span>
            <strong class="rest-timer-countdown tabular" id="rest-timer-countdown">${ui.restTimer.active ? fmtClock(ui.restTimer.remainingSec) : '00:00'}</strong>
          </div>
          <div class="rest-timer-controls">
            <span class="rest-presets-group">
              <button type="button" class="rest-chip" data-rest-start="60">60s</button>
              <button type="button" class="rest-chip" data-rest-start="90">90s</button>
              <button type="button" class="rest-chip" data-rest-start="120">2m</button>
              <button type="button" class="rest-chip" data-rest-start="180">3m</button>
            </span>
            <span class="rest-adjust-group">
              <button type="button" class="rest-chip" data-rest-adjust="-15">-15s</button>
              <button type="button" class="rest-chip" data-rest-adjust="15">+15s</button>
              <button type="button" class="rest-chip rest-chip-stop" id="rest-timer-stop-btn">Omitir</button>
            </span>
          </div>
        </div>
      </div>

      <div class="active-exercises-stack" id="active-exercises-stack">
        ${wk.exercises.length === 0 ? `
          <div class="panel-card empty-inline-state">
            Tu sesión está vacía. Pulsa "Añadir ejercicio" para elegir entre más de 125 ejercicios con técnica y sobrecarga progresiva.
          </div>
        ` : wk.exercises.map((item, exIdx) => {
          const ex = findExerciseById(item.exerciseId, state.customExercises) || {
            id: item.exerciseId, name: item.exerciseId, primary: 'pecho', equipment: 'barra', repRange: [8, 12], bodyweight: false
          };
          const lastPerf = getLastExercisePerformance(ex.id, state.workouts);
          const overload = suggestProgressiveOverload(ex, lastPerf?.sets || [], u);
          const mLabel = MUSCLE_MAP[ex.primary]?.shortName || ex.primary;
          const firstWorkingSet = item.sets.find(s => s.type !== 'warmup' && s.weightKg > 0) || item.sets[0];
          const firstWeightDisp = firstWorkingSet?.weightKg ? displayWeightNum(firstWorkingSet.weightKg, u) : (u === 'lb' ? '135' : '60');
          const superset = item.supersetGroup || null;
          const savedNote = typeof item.note === 'string' ? item.note : (state.exerciseNotes?.[ex.id] || '');
          const prevWorkingSets = (lastPerf?.sets || []).filter(ps => ps.type !== 'warmup');
          const prevWarmupSets = (lastPerf?.sets || []).filter(ps => ps.type === 'warmup');
          let workSetCounter = 0;
          let warmSetCounter = 0;

          return `
            <article class="wk-ex-card${superset ? ` wk-superset wk-superset-${superset.toLowerCase()}` : ''}" data-ex-idx="${exIdx}">
              <div class="wk-ex-head">
                <div class="wk-ex-title-col">
                  <div class="wk-ex-badges">
                    ${superset ? `<span class="superset-pill superset-pill-${superset.toLowerCase()}">Superserie ${escapeHtml(superset)}</span>` : ''}
                    <span class="muscle-mini-chip">${escapeHtml(mLabel)}</span>
                    <span class="equip-mini-chip">${escapeHtml(EQUIP_MAP[ex.equipment] || ex.equipment)}</span>
                    <span class="overload-chip">${escapeHtml(overload.label)}</span>
                  </div>
                  <button type="button" class="wk-ex-name-btn" data-open-ex-detail="${escapeHtml(ex.id)}">
                    ${escapeHtml(ex.name)}
                  </button>
                </div>
                <div class="wk-ex-tools">
                  <button type="button" class="icon-btn icon-btn-sm" data-open-ex-detail="${escapeHtml(ex.id)}" aria-label="Ver técnica de ${escapeHtml(ex.name)}" title="Técnica y progresión">${SVG_INFO}</button>
                  <button type="button" class="icon-btn icon-btn-sm" data-open-plate-weight="${escapeHtml(firstWeightDisp)}" aria-label="Calcular discos para ${escapeHtml(ex.name)}" title="Calculadora de discos">${SVG_DISC}</button>
                  <button type="button" class="icon-btn icon-btn-sm" data-remove-wk-ex="${exIdx}" aria-label="Quitar ${escapeHtml(ex.name)} de la sesión" title="Quitar ejercicio">${SVG_CLOSE}</button>
                </div>
              </div>

              <div class="wk-ex-note-row">
                <input
                  type="text"
                  class="wk-ex-note-input"
                  maxlength="120"
                  data-ex-note-idx="${exIdx}"
                  value="${escapeHtml(savedNote)}"
                  placeholder="Nota técnica o ajuste de máquina (se recuerda en próximas sesiones)..."
                  aria-label="Nota para ${escapeHtml(ex.name)}"
                />
              </div>

              <div class="set-table" role="table" aria-label="Series de ${escapeHtml(ex.name)}">
                <div class="set-row set-row-head" role="row">
                  <span role="columnheader">Serie</span>
                  <span role="columnheader" title="Sesión anterior">Ant.</span>
                  <span role="columnheader">${ex.bodyweight ? `+${u}` : `Peso (${u})`}</span>
                  <span role="columnheader">Reps</span>
                  <span role="columnheader">RPE</span>
                  <span role="columnheader" class="set-check-col">Hecho</span>
                </div>
                ${item.sets.map((s, sIdx) => {
                  const typeMeta = SET_TYPES.find(t => t.id === s.type) || SET_TYPES[0];
                  const isWarmup = typeMeta.id === 'warmup';
                  const prevSet = isWarmup
                    ? (prevWarmupSets[warmSetCounter++] || null)
                    : (prevWorkingSets[workSetCounter++] || null);
                  const prevLabel = prevSet
                    ? `${displayWeightNum(prevSet.weightKg, u)}×${prevSet.reps}`
                    : '-';
                  const wDisp = s.weightKg ? displayWeightNum(s.weightKg, u) : (s.weightKg === 0 && ex.bodyweight ? '0' : '');
                  return `
                    <div class="set-row${s.done ? ' is-done' : ''}" role="row" data-set-row="${exIdx}:${sIdx}">
                      <button type="button" class="set-type-btn type-${typeMeta.id}" data-cycle-set-type="${exIdx}:${sIdx}" title="${typeMeta.title}" aria-label="Tipo de serie ${sIdx + 1}: ${typeMeta.title}">
                        ${typeMeta.id === 'normal' ? workSetCounter : typeMeta.short}
                      </button>
                      <button type="button" class="set-prev-btn tabular" data-copy-prev="${exIdx}:${sIdx}" data-prev-w="${prevSet ? prevSet.weightKg : ''}" data-prev-r="${prevSet ? prevSet.reps : ''}" ${prevSet ? '' : 'disabled'} title="Copiar peso y repeticiones anteriores">
                        ${escapeHtml(prevLabel)}
                      </button>
                      <input type="number" inputmode="decimal" step="any" min="0" max="2200" class="set-num-input tabular" data-set-field="weight" data-set-loc="${exIdx}:${sIdx}" value="${wDisp}" placeholder="0" aria-label="Peso serie ${sIdx + 1} en ${u}" />
                      <input type="number" inputmode="numeric" step="1" min="0" max="500" class="set-num-input tabular" data-set-field="reps" data-set-loc="${exIdx}:${sIdx}" value="${s.reps || ''}" placeholder="${ex.repRange?.[0] || 10}" aria-label="Repeticiones serie ${sIdx + 1}" />
                      <select class="set-rpe-select tabular" data-set-field="rpe" data-set-loc="${exIdx}:${sIdx}" aria-label="RPE serie ${sIdx + 1}">
                        <option value="">-</option>
                        ${[6, 7, 7.5, 8, 8.5, 9, 9.5, 10].map(val => `<option value="${val}"${String(s.rpe) === String(val) ? ' selected' : ''}>${val}</option>`).join('')}
                      </select>
                      <div class="set-end-actions">
                        <button type="button" class="set-done-btn${s.done ? ' checked' : ''}" data-toggle-set-done="${exIdx}:${sIdx}" aria-pressed="${s.done ? 'true' : 'false'}" aria-label="Marcar serie ${sIdx + 1} como completada">
                          ${SVG_CHECK}
                        </button>
                        ${item.sets.length > 1 ? `<button type="button" class="set-del-btn" data-del-set="${exIdx}:${sIdx}" aria-label="Eliminar serie ${sIdx + 1}">${SVG_CLOSE}</button>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="wk-ex-foot">
                <div class="wk-ex-foot-btns">
                  <button type="button" class="btn-secondary btn-compact" data-add-set="${exIdx}">${SVG_PLUS} Serie</button>
                  <button type="button" class="btn-secondary btn-compact" data-add-warmup="${exIdx}" title="Generar series de calentamiento progresivo (W)">+ Calent.</button>
                  <button type="button" class="btn-secondary btn-compact${superset ? ' is-superset-active' : ''}" data-toggle-superset="${exIdx}" title="Agrupar en superserie (A/B/C)">${superset ? `Superserie ${superset}` : 'Superserie'}</button>
                </div>
                <span class="tabular" style="font-size:0.78rem; color:var(--ink-muted);">Descanso: ${item.restSec || 90}s</span>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="active-wk-footer-bar">
        <button type="button" class="btn-primary" id="active-add-exercise-btn">${SVG_PLUS} Añadir ejercicio</button>
        <button type="button" class="btn-secondary" id="save-active-as-routine-btn">Guardar como rutina</button>
      </div>
    `;

    updateRestBarDom();
  }

  // ==================== RENDER VISTA SIMETRIA (#view-symmetry) ====================

  function renderMuscleInspectorOnly(sym) {
    const u = unit();
    const sel = sym.muscles[ui.selectedMuscle] || sym.muscles.pecho;
    const inspBody = $('muscle-inspector-body');
    if (!inspBody || !sel) return;

    const volPct = Math.min(100, Math.round((sel.weeklySets / Math.max(1, sel.mav)) * 100));
    const statusLabel = {
      sin_volumen: 'Sin estímulo esta semana',
      bajo: 'Volumen bajo (sube series)',
      optimo: 'Rango óptimo de hipertrofia',
      alto: 'Alto volumen semanal'
    }[sel.volumeStatus] || '';

    inspBody.innerHTML = `
      <div class="muscle-insp-head">
        <div>
          <h4 class="muscle-insp-name">${escapeHtml(sel.name)}</h4>
          <span class="muscle-insp-sub">Rango óptimo semanal: ${sel.mev} a ${sel.mav} series efectivas</span>
        </div>
        <span class="rank-pill rank-tier-${sel.rank.tierId}">${escapeHtml(sel.rank.label)}</span>
      </div>

      <div class="muscle-insp-bars">
        <div class="insp-metric-block">
          <div class="insp-metric-row tabular">
            <span>Progreso hacia ${escapeHtml(sel.rank.nextLabel)}</span>
            <strong>${sel.rank.score}/100</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${sel.rank.score > 0 ? Math.max(8, sel.rank.progressPct) : 0}%; background:var(--accent);"></div></div>
        </div>

        <div class="insp-metric-block">
          <div class="insp-metric-row tabular">
            <span>Volumen últimos 7 días (${escapeHtml(statusLabel)})</span>
            <strong>${sel.weeklySets} / ${sel.mav} series</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${volPct}%; background:var(--water);"></div></div>
        </div>
      </div>

      <div class="muscle-insp-top-lift">
        ${sel.topLift ? `
          <span>Mejor ejercicio registrado: <strong>${escapeHtml(sel.topLift.exerciseName)}</strong></span>
          <span class="tabular">1RM estimado: <strong>${formatWeight(sel.topLift.best1RM, u)}</strong></span>
        ` : `
          <span>Aún no registras levantamientos directos para ${escapeHtml(sel.shortName)}.</span>
        `}
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">
        <button type="button" class="btn-secondary btn-compact" data-filter-lib-muscle="${sel.id}">Ver ejercicios de ${escapeHtml(sel.shortName)}</button>
      </div>
    `;
  }

  /**
   * Selección quirúrgica de músculo (<2ms, cero reconstrucción del SVG ni de la biblioteca, cero salto de scroll).
   */
  function selectMuscleInPlace(muscleId) {
    if (!MUSCLE_MAP[muscleId]) return;
    ui.selectedMuscle = muscleId;

    const mapCanvas = $('body-map-canvas');
    if (mapCanvas) {
      mapCanvas.querySelectorAll('[data-muscle]').forEach(el => {
        const match = el.dataset.muscle === muscleId;
        el.classList.toggle('is-selected', match);
        el.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
    }

    const tilesGrid = $('muscle-tiles-grid');
    if (tilesGrid) {
      tilesGrid.querySelectorAll('[data-select-muscle]').forEach(btn => {
        const match = btn.dataset.selectMuscle === muscleId;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
    }

    renderMuscleInspectorOnly(getSymmetry());
  }

  function renderBodyMapOnly(sym) {
    document.querySelectorAll('[data-map-mode]').forEach(btn => {
      const active = btn.dataset.mapMode === ui.mapMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const mapCanvas = $('body-map-canvas');
    if (mapCanvas) {
      mapCanvas.innerHTML = renderBodyMapSvg({
        mode: ui.mapMode,
        muscles: sym.muscles,
        selectedMuscle: ui.selectedMuscle
      });
    }

    const legend = $('body-map-legend');
    if (legend) {
      if (ui.mapMode === 'rank') {
        legend.innerHTML = SYMMETRY_TIERS.map(t =>
          `<span class="legend-dot-item"><span class="legend-swatch swatch-${t.id}"></span>${t.name}</span>`
        ).join('');
      } else {
        legend.innerHTML = `
          <span class="legend-dot-item"><span class="legend-swatch swatch-vol-0"></span>Sin series (0)</span>
          <span class="legend-dot-item"><span class="legend-swatch swatch-vol-1"></span>Bajo (&lt;MEV)</span>
          <span class="legend-dot-item"><span class="legend-swatch swatch-vol-2"></span>Óptimo hipertrofia</span>
          <span class="legend-dot-item"><span class="legend-swatch swatch-vol-3"></span>Alto volumen</span>
        `;
      }
    }
  }

  function renderSymmetryView() {
    const sym = getSymmetry();
    const profile = state.athleteProfile;

    // 1. Hero de Simetría
    const hero = $('symmetry-hero-board');
    if (hero) {
      hero.innerHTML = `
        <div class="symmetry-hero-grid">
          <div class="symmetry-rank-main">
            <span class="workout-hero-eyebrow">Nivel global de fuerza relativa</span>
            <div class="symmetry-rank-headline">
              <span class="rank-pill rank-pill-lg rank-tier-${sym.globalRank.tierId}">${escapeHtml(sym.globalRank.label)}</span>
              <span class="symmetry-score-big tabular">${sym.globalRank.score}<span>/100</span></span>
            </div>
            <div class="symmetry-progress-bar">
              <div class="symmetry-progress-fill" style="width:${sym.globalRank.score}%;"></div>
            </div>
            <div class="symmetry-rank-meta tabular">
              <span>Siguiente meta: <strong>${escapeHtml(sym.globalRank.nextLabel)}</strong></span>
              <span>Índice de simetría: <strong>${sym.balanceScore}%</strong></span>
              <span>Músculos rankeados: <strong>${sym.rankedMuscleCount}/${sym.totalMuscleCount}</strong></span>
            </div>
          </div>

          <div class="symmetry-profile-box">
            <div class="symmetry-profile-title">Calibración alométrica</div>
            <div class="symmetry-profile-fields">
              <div class="form-field">
                <label for="sym-sex-select">Sexo</label>
                <select id="sym-sex-select" class="hero-field-input">
                  <option value="male"${profile.sex === 'male' ? ' selected' : ''}>Masculino</option>
                  <option value="female"${profile.sex === 'female' ? ' selected' : ''}>Femenino</option>
                </select>
              </div>
              <div class="form-field">
                <label for="sym-bw-input">Peso corporal (kg)</label>
                <input type="number" id="sym-bw-input" class="hero-field-input tabular" min="35" max="220" step="0.5" value="${profile.bodyweightKg}" />
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // 2. Mapa anatómico SVG y leyenda
    renderBodyMapOnly(sym);

    // 3. Inspector del músculo seleccionado
    renderMuscleInspectorOnly(sym);

    // 4. Desbalances y alertas
    const imbCount = $('imbalances-count-badge');
    if (imbCount) imbCount.textContent = `${sym.imbalances.length} ${sym.imbalances.length === 1 ? 'sugerencia' : 'sugerencias'}`;

    const imbList = $('imbalances-list');
    if (imbList) {
      if (sym.imbalances.length === 0) {
        imbList.innerHTML = `
          <div class="empty-inline-state">
            ${sym.rankedMuscleCount === 0
              ? 'Registra tu primer entrenamiento para recibir análisis personalizado de equilibrio entre empuje, tirón y tren inferior.'
              : 'Excelente equilibrio muscular entre los grupos registrados. Sigue progresando en cargas y volumen.'}
          </div>
        `;
      } else {
        imbList.innerHTML = sym.imbalances.map(a => `
          <button type="button" class="imbalance-item severity-${a.severity}" data-select-muscle="${a.targetMuscle}">
            <span class="imbalance-title">${escapeHtml(a.title)}</span>
            <span class="imbalance-detail">${escapeHtml(a.detail)}</span>
          </button>
        `).join('');
      }
    }

    // 5. Grid de los 12 músculos
    const rankedBadge = $('ranked-muscles-badge');
    if (rankedBadge) rankedBadge.textContent = `${sym.rankedMuscleCount} / ${sym.totalMuscleCount} con rango`;

    const tilesGrid = $('muscle-tiles-grid');
    if (tilesGrid) {
      tilesGrid.innerHTML = MUSCLE_GROUPS.map(m => {
        const data = sym.muscles[m.id];
        const active = ui.selectedMuscle === m.id;
        return `
          <button type="button" class="muscle-tile${active ? ' active' : ''}" data-select-muscle="${m.id}" aria-pressed="${active}">
            <span class="muscle-tile-name">${escapeHtml(m.shortName)}</span>
            <span class="rank-pill rank-pill-sm rank-tier-${data.rank.tierId}">${escapeHtml(data.rank.label)}</span>
            <span class="muscle-tile-vol tabular">${data.weeklySets} series/7d</span>
          </button>
        `;
      }).join('');
    }

    // 6. Biblioteca de 125+ ejercicios
    renderExerciseLibrary(sym);

    // 7. Peso corporal y medidas
    renderMeasurementsSection();
  }

  function populateExerciseFilterSelects() {
    const mOpts = '<option value="all">Todos los músculos</option>' +
      MUSCLE_GROUPS.map(m => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('');
    const eOpts = '<option value="all">Todo equipamiento</option>' +
      EQUIPMENT_LIST.map(e => `<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('');

    const libM = $('ex-lib-muscle');
    if (libM && libM.options.length <= 1) libM.innerHTML = mOpts;
    const libE = $('ex-lib-equip');
    if (libE && libE.options.length <= 1) libE.innerHTML = eOpts;

    const cePrimary = $('ce-primary');
    if (cePrimary && cePrimary.options.length === 0) {
      cePrimary.innerHTML = MUSCLE_GROUPS.map(m => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('');
    }
    const ceEquip = $('ce-equipment');
    if (ceEquip && ceEquip.options.length === 0) {
      ceEquip.innerHTML = EQUIPMENT_LIST.map(e => `<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('');
    }
  }

  function renderExerciseLibrary(symCache = null) {
    populateExerciseFilterSelects();
    const sym = symCache || getSymmetry();
    const results = searchExercises(ui.exQuery, state.customExercises, {
      muscle: ui.exMuscle,
      equipment: ui.exEquip,
      includeSecondary: false
    });

    const countEl = $('exercise-lib-count');
    if (countEl) countEl.textContent = `${results.length} ejercicios`;

    const grid = $('exercise-lib-grid');
    const moreWrap = $('exercise-lib-more-wrap');
    if (!grid) return;

    if (results.length === 0) {
      grid.innerHTML = `<div class="empty-inline-state" style="grid-column:1/-1;">No encontramos ejercicios con esos filtros. Puedes crearlo arriba con "+ Crear ejercicio propio".</div>`;
      if (moreWrap) moreWrap.hidden = true;
      return;
    }

    const visible = results.slice(0, ui.exLimit);
    grid.innerHTML = visible.map(ex => {
      const exRank = sym.exerciseRanks[ex.id]?.rank || null;
      const mName = MUSCLE_MAP[ex.primary]?.shortName || ex.primary;
      const eqName = EQUIP_MAP[ex.equipment] || ex.equipment;
      return `
        <article class="ex-lib-card">
          <div class="ex-lib-top">
            <div class="ex-lib-chips">
              <span class="muscle-mini-chip">${escapeHtml(mName)}</span>
              <span class="equip-mini-chip">${escapeHtml(eqName)}</span>
              ${ex.custom ? '<span class="equip-mini-chip">Propio</span>' : ''}
            </div>
            ${exRank ? `<span class="rank-pill rank-pill-sm rank-tier-${exRank.tierId}">${escapeHtml(exRank.label)}</span>` : ''}
          </div>
          <h4 class="ex-lib-name">${escapeHtml(ex.name)}</h4>
          <p class="ex-lib-cue">${escapeHtml(ex.cues?.[0] || '')}</p>
          <div class="ex-lib-foot">
            <button type="button" class="btn-secondary btn-compact" data-open-ex-detail="${escapeHtml(ex.id)}">Ver técnica</button>
            <button type="button" class="btn-primary btn-compact" data-quick-add-ex="${escapeHtml(ex.id)}">+ Entrenar</button>
          </div>
        </article>
      `;
    }).join('');

    if (moreWrap) {
      if (results.length > ui.exLimit) {
        moreWrap.hidden = false;
        moreWrap.innerHTML = `<button type="button" class="btn-secondary" id="ex-lib-show-more-btn">Mostrar más ejercicios (${results.length - ui.exLimit} restantes)</button>`;
      } else {
        moreWrap.hidden = true;
        moreWrap.innerHTML = '';
      }
    }
  }

  // ==================== PESO CORPORAL Y MEDIDAS ====================

  function renderMeasurementsSection() {
    const items = [...state.measurements].sort((a, b) => String(b.dateKey).localeCompare(String(a.dateKey)));
    const badge = $('measurements-trend-badge');
    const tdeeBox = $('adaptive-tdee-box');
    const chartEl = $('weight-trend-chart');
    const histEl = $('measurements-history');

    const wInput = $('meas-weight');
    if (wInput && !wInput.value) {
      wInput.placeholder = String(state.athleteProfile.bodyweightKg || 72);
    }

    // MacroFactor-style Adaptive TDEE & EMA Weight Trend Coach
    const goalMode = $('calc-goal-type')?.value || 'maintain';
    const tdee = computeAdaptiveTdee({
      logs: state.logs,
      measurements: state.measurements,
      goals: state.goals,
      goalMode,
      todayKey: getTodayKey()
    });

    if (tdeeBox) {
      if (tdee.status === 'ready') {
        const rateStr = `${tdee.weeklyRateKg >= 0 ? '+' : ''}${tdee.weeklyRateKg} kg/sem`;
        const canApply = Math.abs(tdee.deltaFromGoal) >= 50 && tdee.suggestedKcal;
        tdeeBox.innerHTML = `
          <div class="tdee-coach-head">
            <span class="tdee-coach-title">Coach metabólico adaptativo</span>
            <span class="tdee-coach-pill tabular">Gasto real ~${fmtInt(tdee.estimatedTdee)} kcal</span>
          </div>
          <div class="tdee-coach-kpis tabular">
            <div><span>Tendencia EMA</span><strong>${tdee.latestTrendKg} kg</strong></div>
            <div><span>Ritmo semanal</span><strong>${rateStr}</strong></div>
            <div><span>Ingesta prom.</span><strong>${fmtInt(tdee.avgDailyKcal)} kcal</strong></div>
          </div>
          <p class="tdee-coach-copy">${escapeHtml(tdee.recommendationCopy)}</p>
          ${canApply ? `
            <button type="button" class="btn-primary btn-compact" data-apply-tdee-kcal="${tdee.suggestedKcal}">
              Aplicar ${fmtInt(tdee.suggestedKcal)} kcal a mi meta diaria
            </button>
          ` : ''}
        `;
      } else {
        tdeeBox.innerHTML = `
          <div class="tdee-coach-head">
            <span class="tdee-coach-title">Coach metabólico adaptativo</span>
            <span class="tdee-coach-pill tdee-pill-muted tabular">Calibrando</span>
          </div>
          <p class="tdee-coach-copy">${escapeHtml(tdee.recommendationCopy)}</p>
        `;
      }
    }

    if (items.length === 0) {
      if (badge) badge.textContent = 'Sin registros';
      if (chartEl) {
        chartEl.innerHTML = `<div class="empty-inline-state">Registra tu peso hoy para visualizar tu curva de tendencia EMA y calibrar tu fuerza relativa.</div>`;
      }
      if (histEl) histEl.innerHTML = '';
      return;
    }

    const trendRes = computeWeightTrend(items);
    const latest = items[0];
    const rateSign = trendRes.weeklyRateKg > 0 ? `+${trendRes.weeklyRateKg}` : `${trendRes.weeklyRateKg}`;
    if (badge) {
      badge.textContent = items.length >= 2
        ? `${latest.weightKg} kg · EMA ${trendRes.latestTrendKg} kg (${rateSign}/sem)`
        : `Actual: ${latest.weightKg} kg`;
    }

    if (chartEl) {
      const series = trendRes.points.slice(-14);
      const allVals = series.flatMap(x => [x.rawKg, x.trendKg]);
      const minW = Math.min(...allVals) - 0.8;
      const maxW = Math.max(...allVals) + 0.8;
      const span = Math.max(1, maxW - minW);
      const W = 320;
      const H = 114;
      const padX = 18;
      const padY = 16;

      const mapY = val => Number((H - padY - ((val - minW) / span) * (H - padY * 2)).toFixed(1));
      const pts = series.map((pt, i) => {
        const x = series.length === 1
          ? W / 2
          : Number((padX + (i / (series.length - 1)) * (W - padX * 2)).toFixed(1));
        return { x, yRaw: mapY(pt.rawKg), yTrend: mapY(pt.trendKg), raw: pt.rawKg, trend: pt.trendKg, d: pt.dateKey };
      });

      const rawPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.yRaw}`).join(' ');
      const trendPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.yTrend}`).join(' ');
      chartEl.innerHTML = `
        <div class="weight-svg-wrap">
          <svg viewBox="0 0 ${W} ${H}" class="weight-trend-svg" role="img" aria-label="Curva de peso real y tendencia EMA">
            <line x1="${padX}" y1="${padY}" x2="${W - padX}" y2="${padY}" class="wt-grid-line" />
            <line x1="${padX}" y1="${H - padY}" x2="${W - padX}" y2="${H - padY}" class="wt-grid-line" />
            ${pts.length > 1 ? `<path d="${rawPath}" fill="none" class="wt-raw-line" />` : ''}
            ${pts.length > 1 ? `<path d="${trendPath}" fill="none" class="wt-line" />` : ''}
            ${pts.map(p => `<circle cx="${p.x}" cy="${p.yRaw}" r="3.5" class="wt-dot"><title>${p.d}: ${p.raw} kg (EMA ${p.trend} kg)</title></circle>`).join('')}
          </svg>
          <div class="wt-axis-labels tabular">
            <span>${series[0].dateKey} (${series[0].rawKg} kg)</span>
            <span>Tendencia EMA: ${series[series.length - 1].trendKg} kg</span>
          </div>
        </div>
      `;
    }

    if (histEl) {
      histEl.innerHTML = items.slice(0, 6).map(m => {
        const extras = [
          m.waistCm ? `Cintura ${m.waistCm}cm` : '',
          m.chestCm ? `Pecho ${m.chestCm}cm` : '',
          m.armsCm ? `Brazo ${m.armsCm}cm` : '',
          m.thighsCm ? `Muslo ${m.thighsCm}cm` : '',
          m.bodyFatPct ? `${m.bodyFatPct}% grasa` : ''
        ].filter(Boolean).join(' · ');

        return `
          <div class="meas-row">
            <div style="min-width:0;">
              <strong class="tabular">${m.weightKg} kg</strong>
              <span class="meas-date">${formatFriendlyDate(m.dateKey)}</span>
              ${extras ? `<div class="meas-extras tabular">${escapeHtml(extras)}</div>` : ''}
            </div>
            <button type="button" class="icon-btn icon-btn-sm" data-del-meas="${escapeHtml(m.id)}" aria-label="Eliminar registro de peso">${SVG_CLOSE}</button>
          </div>
        `;
      }).join('');
    }
  }

  // ==================== MODALES (DISCOS, PICKER, TECNICA, RUTINA, RESUMEN) ====================

  function prepareForModalOpen() {
    hideToast?.();
    closeMobileDrawer?.(false);
  }

  function openPlateModal(presetWeight = null) {
    prepareForModalOpen();
    const modal = $('plate-modal');
    if (!modal) return;
    const u = unit();
    const targetInput = $('plate-target-input');
    const barSelect = $('plate-bar-select');

    if (u === 'lb') {
      barSelect.options[0].value = '45';
      barSelect.options[1].value = '35';
      barSelect.options[2].value = '25';
    } else {
      barSelect.options[0].value = '20';
      barSelect.options[1].value = '15';
      barSelect.options[2].value = '10';
    }
    if (presetWeight !== null && !Number.isNaN(Number(presetWeight)) && Number(presetWeight) > 0) {
      targetInput.value = presetWeight;
    } else if (!targetInput.value) {
      targetInput.value = u === 'lb' ? '225' : '100';
    }
    modal.hidden = false;
    syncOverlayScrollLock?.();
    renderPlateCalculatorOutput();
    targetInput.focus();
  }

  function closePlateModal() {
    const modal = $('plate-modal');
    if (modal) modal.hidden = true;
    syncOverlayScrollLock?.();
  }

  function renderPlateCalculatorOutput() {
    const out = $('plate-visual-output');
    if (!out) return;
    const u = unit();
    const target = Number($('plate-target-input')?.value) || 0;
    const barWeight = Number($('plate-bar-select')?.value) || 0;
    const res = calculateBarbellPlates(target, { unit: u, barWeight });

    const allDiscs = [];
    for (const p of res.platesPerSide) {
      for (let i = 0; i < p.count; i++) allDiscs.push(p.weight);
    }
    const MAX_VISUAL_DISCS = 12;
    const visualDiscs = allDiscs.slice(0, MAX_VISUAL_DISCS);
    const hiddenDiscs = Math.max(0, allDiscs.length - MAX_VISUAL_DISCS);

    out.innerHTML = `
      <div class="plate-summary-strip tabular">
        <div><span>Total cargado</span><strong>${res.achievableWeight} ${u}</strong></div>
        <div><span>Barra</span><strong>${res.barWeight} ${u}</strong></div>
        <div><span>Por cada lado</span><strong>${res.perSideWeight} ${u}</strong></div>
      </div>

      <div class="barbell-diagram" aria-label="Discos en un lado de la barra">
        <div class="barbell-shaft"></div>
        <div class="barbell-collar"></div>
        <div class="barbell-plates-row">
          ${visualDiscs.length === 0
            ? '<span class="barbell-empty-msg">Solo la barra</span>'
            : visualDiscs.map(w => {
                const h = Math.max(36, Math.min(82, Math.round(36 + (w / (u === 'lb' ? 45 : 25)) * 44)));
                return `<span class="barbell-plate" style="height:${h}px;" title="${w} ${u}"><span>${w}</span></span>`;
              }).join('')}
          ${hiddenDiscs > 0 ? `<span class="barbell-more-badge">+${hiddenDiscs}</span>` : ''}
        </div>
        <div class="barbell-sleeve-end"></div>
      </div>

      <div class="plate-breakdown-list tabular">
        ${res.platesPerSide.length === 0
          ? '<span>No necesitas discos adicionales para este peso.</span>'
          : res.platesPerSide.map(p => `<span class="plate-count-pill"><strong>${p.count}×</strong> ${p.weight} ${u} por lado</span>`).join('')}
      </div>
      ${res.remainder > 0 ? `<p class="plate-remainder-note">Diferencia no exacta con discos estándar: faltan ${res.remainder} ${u}.</p>` : ''}
    `;
  }

  function renderPickerMuscleChips() {
    const rail = $('picker-muscle-chips');
    if (!rail) return;
    const chips = [{ id: 'all', label: 'Todos' }, ...MUSCLE_GROUPS.map(m => ({ id: m.id, label: m.shortName }))];
    rail.innerHTML = chips.map(ch => {
      const active = ui.pickerMuscle === ch.id;
      return `<button type="button" class="picker-muscle-chip${active ? ' is-active' : ''}" role="tab" aria-selected="${active ? 'true' : 'false'}" data-picker-muscle="${escapeHtml(ch.id)}">${escapeHtml(ch.label)}</button>`;
    }).join('');
  }

  function updatePickerSelectionSummary() {
    const foot = $('picker-sheet-foot');
    const countEl = $('picker-selected-count');
    const doneBtn = $('picker-done-btn');
    const isRoutine = ui.pickerMode === 'routine';
    if (foot) foot.hidden = !isRoutine;
    if (!isRoutine) return;
    const n = ui.routineDraftExercises.length;
    if (countEl) {
      countEl.textContent = n === 0
        ? 'Ningún ejercicio seleccionado'
        : `${n} ${n === 1 ? 'ejercicio en tu rutina' : 'ejercicios en tu rutina'}`;
    }
    if (doneBtn) {
      doneBtn.textContent = n > 0 ? `Listo (${n})` : 'Listo';
    }
  }

  function openExercisePickerModal(mode = 'workout') {
    prepareForModalOpen();
    ui.pickerMode = mode;
    ui.pickerQuery = '';
    ui.pickerMuscle = 'all';
    const searchEl = $('picker-search-input');
    const clearBtn = $('picker-search-clear-btn');
    if (searchEl) searchEl.value = '';
    if (clearBtn) clearBtn.hidden = true;
    $('exercise-picker-title').textContent = mode === 'routine'
      ? 'Elegir ejercicios'
      : 'Añadir al entrenamiento';
    const subEl = $('exercise-picker-subtitle');
    if (subEl) {
      subEl.textContent = mode === 'routine'
        ? 'Toca uno o varios ejercicios para sumarlos a tu rutina.'
        : 'Toca un ejercicio para agregarlo directo a tu sesión activa.';
    }
    renderPickerMuscleChips();
    updatePickerSelectionSummary();
    $('exercise-picker-modal').hidden = false;
    syncOverlayScrollLock?.();
    renderExercisePickerList();
    if (window.matchMedia?.('(pointer: fine)').matches) {
      searchEl?.focus();
    }
  }

  function closeExercisePickerModal() {
    const modal = $('exercise-picker-modal');
    if (modal) modal.hidden = true;
    syncOverlayScrollLock?.();
  }

  function renderExercisePickerList() {
    const list = $('exercise-picker-list');
    if (!list) return;
    const matches = searchExercises(ui.pickerQuery, state.customExercises, {
      muscle: ui.pickerMuscle
    }).slice(0, 75);

    if (matches.length === 0) {
      list.innerHTML = `<div class="empty-inline-state">Sin coincidencias. Prueba otro término o crea un ejercicio propio en la vista Simetría.</div>`;
      return;
    }

    const pickedSet = ui.pickerMode === 'routine'
      ? new Set(ui.routineDraftExercises.map(it => it.exerciseId))
      : null;

    list.innerHTML = matches.map(ex => {
      const picked = pickedSet ? pickedSet.has(ex.id) : false;
      return `
        <button type="button" class="picker-item-row${picked ? ' is-picked' : ''}" data-pick-exercise="${escapeHtml(ex.id)}" aria-pressed="${picked ? 'true' : 'false'}">
          <div style="min-width:0;">
            <div class="picker-item-name">${escapeHtml(ex.name)}</div>
            <div class="picker-item-meta">${escapeHtml(MUSCLE_MAP[ex.primary]?.shortName || ex.primary)} · ${escapeHtml(EQUIP_MAP[ex.equipment] || ex.equipment)}</div>
          </div>
          <span class="picker-add-tag${picked ? ' is-picked' : ''}">${picked ? `${SVG_CHECK}<span>Añadido</span>` : 'Añadir'}</span>
        </button>
      `;
    }).join('');
  }

  function openExerciseDetailModal(exerciseId) {
    prepareForModalOpen();
    const ex = findExerciseById(exerciseId, state.customExercises);
    if (!ex) return;
    const sym = getSymmetry();
    const stat = sym.exerciseRanks[ex.id] || null;
    const last = getLastExercisePerformance(ex.id, state.workouts);
    const progSeries = getExerciseProgressionSeries(ex.id, state.workouts, 10);
    const u = unit();

    let progChartHtml = '';
    if (progSeries.length >= 2) {
      const vals = progSeries.map(pt => (u === 'lb' ? kgToLb(pt.best1RM) : pt.best1RM));
      const minV = Math.max(0, Math.min(...vals) * 0.92);
      const maxV = Math.max(minV + 1, Math.max(...vals) * 1.05);
      const W = 320;
      const H = 96;
      const padX = 16;
      const padY = 14;
      const pts = progSeries.map((pt, i) => {
        const val = vals[i];
        const x = Number((padX + (i / (progSeries.length - 1)) * (W - padX * 2)).toFixed(1));
        const y = Number((H - padY - ((val - minV) / (maxV - minV)) * (H - padY * 2)).toFixed(1));
        return { x, y, val: Math.round(val * 10) / 10, d: pt.dateKey, vol: pt.totalVolumeKg };
      });
      const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
      const gain = Math.round((vals[vals.length - 1] - vals[0]) * 10) / 10;
      progChartHtml = `
        <div class="ex-prog-chart-block">
          <div class="ex-prog-head">
            <h4>Progresión 1RM estimado (${progSeries.length} sesiones)</h4>
            <span class="tabular ex-prog-delta ${gain >= 0 ? 'is-up' : ''}">${gain >= 0 ? '+' : ''}${gain} ${u}</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" class="weight-trend-svg" role="img" aria-label="Progresión de fuerza 1RM en ${escapeHtml(ex.name)}">
            <line x1="${padX}" y1="${padY}" x2="${W - padX}" y2="${padY}" class="wt-grid-line" />
            <line x1="${padX}" y1="${H - padY}" x2="${W - padX}" y2="${H - padY}" class="wt-grid-line" />
            <path d="${pathD}" fill="none" class="wt-line" />
            ${pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="3.6" class="wt-dot"><title>${p.d}: 1RM ${p.val} ${u}</title></circle>`).join('')}
          </svg>
          <div class="wt-axis-labels tabular">
            <span>${pts[0].d} (${pts[0].val} ${u})</span>
            <span>${pts[pts.length - 1].d} (${pts[pts.length - 1].val} ${u})</span>
          </div>
        </div>
      `;
    }

    $('exercise-detail-title').textContent = ex.name;
    $('exercise-detail-body').innerHTML = `
      <div class="ex-detail-badges">
        <span class="muscle-mini-chip">Principal: ${escapeHtml(MUSCLE_MAP[ex.primary]?.name || ex.primary)}</span>
        <span class="equip-mini-chip">${escapeHtml(EQUIP_MAP[ex.equipment] || ex.equipment)}</span>
        ${stat ? `<span class="rank-pill rank-tier-${stat.rank.tierId}">${escapeHtml(stat.rank.label)}</span>` : ''}
      </div>
      ${(ex.secondary || []).length > 0 ? `
        <p class="ex-detail-sec">Músculos secundarios: ${(ex.secondary || []).map(s => escapeHtml(MUSCLE_MAP[s]?.shortName || s)).join(', ')}</p>
      ` : ''}

      <div class="ex-detail-cues">
        <h4>Claves de técnica</h4>
        <ol>
          ${(ex.cues || []).map(c => `<li>${escapeHtml(c)}</li>`).join('')}
        </ol>
      </div>

      <div class="ex-detail-stats tabular">
        <div><span>Rango sugerido</span><strong>${ex.repRange?.[0] || 8}-${ex.repRange?.[1] || 12} reps</strong></div>
        <div><span>Descanso</span><strong>${ex.restSec || 90} s</strong></div>
        <div><span>Mejor 1RM est.</span><strong>${stat ? formatWeight(stat.best1RM, u) : '-'}</strong></div>
      </div>

      ${progChartHtml}

      ${last ? `
        <div class="ex-detail-last">
          <span>Última vez (${formatFriendlyDate(last.dateKey)}):</span>
          <span class="tabular">${last.sets.map(s => `${displayWeightNum(s.weightKg, u)}${u}×${s.reps}`).join(' · ')}</span>
        </div>
      ` : ''}

      <div class="modal-actions" style="margin-top:16px;">
        <button type="button" class="btn-primary" data-detail-add-wk="${escapeHtml(ex.id)}">Añadir a mi entreno</button>
      </div>
    `;
    $('exercise-detail-modal').hidden = false;
    syncOverlayScrollLock?.();
  }

  function closeExerciseDetailModal() {
    const modal = $('exercise-detail-modal');
    if (modal) modal.hidden = true;
    syncOverlayScrollLock?.();
  }

  function openRoutineBuilderModal(existingRoutine = null) {
    prepareForModalOpen();
    const isEdit = Boolean(existingRoutine && existingRoutine.id);
    ui.editingRoutineId = isEdit ? existingRoutine.id : null;
    ui.routineDraftExercises = isEdit
      ? (existingRoutine.exercises || []).map(x => ({
          exerciseId: x.exerciseId,
          sets: Math.max(1, Math.min(10, Math.round(Number(x.sets) || 3))),
          reps: Math.max(1, Math.min(50, Math.round(Number(x.reps) || 10))),
          restSec: Math.max(30, Math.min(300, Math.round(Number(x.restSec) || 90)))
        }))
      : [];
    $('rb-name').value = isEdit ? (existingRoutine.name || '') : '';
    $('rb-focus').value = isEdit && existingRoutine.focus !== 'Rutina personalizada' ? (existingRoutine.focus || '') : '';
    const titleEl = $('routine-builder-title');
    if (titleEl) titleEl.textContent = isEdit ? 'Editar rutina' : 'Crear rutina personalizada';
    const submitBtn = $('rb-submit-btn');
    if (submitBtn) submitBtn.textContent = isEdit ? 'Guardar cambios' : 'Guardar rutina';
    renderRoutineDraftExercises();
    $('routine-builder-modal').hidden = false;
    syncOverlayScrollLock?.();
    if (!isEdit && window.matchMedia?.('(pointer: fine)').matches) {
      $('rb-name').focus();
    }
  }

  function closeRoutineBuilderModal() {
    const modal = $('routine-builder-modal');
    if (modal) modal.hidden = true;
    ui.editingRoutineId = null;
    syncOverlayScrollLock?.();
  }

  function updateRoutineSummaryDom() {
    const countBadge = $('rb-ex-count');
    const summaryEl = $('rb-summary-strip');
    const items = ui.routineDraftExercises;
    if (countBadge) countBadge.textContent = String(items.length);
    if (!summaryEl) return;

    if (items.length === 0) {
      summaryEl.hidden = true;
      summaryEl.innerHTML = '';
      return;
    }

    const totalSets = items.reduce((s, it) => s + (Number(it.sets) || 0), 0);
    const estMin = Math.max(
      10,
      Math.round(items.reduce((s, it) => s + (Number(it.sets) || 0) * ((Number(it.restSec) || 90) + 45) / 60, 0))
    );
    const muscles = [...new Set(
      items
        .map(it => findExerciseById(it.exerciseId, state.customExercises)?.primary)
        .filter(Boolean)
    )].slice(0, 4);

    summaryEl.hidden = false;
    summaryEl.innerHTML = `
      <div class="rb-summary-metrics tabular">
        <span><strong>${items.length}</strong> ${items.length === 1 ? 'ejercicio' : 'ejercicios'}</span>
        <span class="rb-summary-dot" aria-hidden="true">·</span>
        <span><strong>${totalSets}</strong> ${totalSets === 1 ? 'serie' : 'series'}</span>
        <span class="rb-summary-dot" aria-hidden="true">·</span>
        <span><strong>~${estMin} min</strong> est.</span>
      </div>
      ${muscles.length > 0 ? `
        <div class="rb-summary-muscles">
          ${muscles.map(mId => `<span class="muscle-mini-chip">${escapeHtml(MUSCLE_MAP[mId]?.shortName || mId)}</span>`).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderRoutineDraftExercises() {
    const el = $('rb-exercises-list');
    if (!el) return;
    updateRoutineSummaryDom();

    if (ui.routineDraftExercises.length === 0) {
      el.innerHTML = `
        <div class="rb-empty-card">
          <div class="rb-empty-icon">${SVG_DUMBBELL}</div>
          <p class="rb-empty-title">Aún no añades ejercicios</p>
          <p class="rb-empty-copy">Elige varios ejercicios de una sola vez y ajusta sus series, repeticiones y descanso.</p>
          <button type="button" class="btn-primary btn-compact" data-rb-open-picker="1">
            ${SVG_PLUS}
            <span>Elegir ejercicios</span>
          </button>
        </div>
      `;
      return;
    }

    const lastIdx = ui.routineDraftExercises.length - 1;
    el.innerHTML = ui.routineDraftExercises.map((it, idx) => {
      const ex = findExerciseById(it.exerciseId, state.customExercises);
      const muscleName = MUSCLE_MAP[ex?.primary]?.shortName || '';
      const equipName = ex?.equipment ? (EQUIP_MAP[ex.equipment] || ex.equipment) : '';
      const meta = [muscleName, equipName].filter(Boolean).join(' · ');
      const restSec = it.restSec || 90;

      return `
        <div class="rb-ex-row" data-rb-row="${idx}">
          <div class="rb-ex-top">
            <span class="rb-ex-num tabular">${idx + 1}</span>
            <div class="rb-ex-info">
              <strong>${escapeHtml(ex ? ex.name : it.exerciseId)}</strong>
              ${meta ? `<span>${escapeHtml(meta)}</span>` : ''}
            </div>
            <div class="rb-ex-order-actions">
              <button type="button" class="icon-btn icon-btn-sm" data-rb-move="up" data-rb-idx="${idx}" aria-label="Subir ejercicio"${idx === 0 ? ' disabled' : ''}>${SVG_UP}</button>
              <button type="button" class="icon-btn icon-btn-sm" data-rb-move="down" data-rb-idx="${idx}" aria-label="Bajar ejercicio"${idx === lastIdx ? ' disabled' : ''}>${SVG_DOWN}</button>
              <button type="button" class="icon-btn icon-btn-sm" data-rb-del="${idx}" aria-label="Quitar ejercicio">${SVG_CLOSE}</button>
            </div>
          </div>

          <div class="rb-ex-controls tabular">
            <div class="rb-stepper-group">
              <span class="rb-control-label">Series</span>
              <div class="rb-stepper">
                <button type="button" class="rb-step-btn" data-rb-step="sets" data-rb-delta="-1" data-rb-idx="${idx}" aria-label="Reducir series">${SVG_MINUS}</button>
                <input type="number" inputmode="numeric" min="1" max="10" value="${it.sets}" data-rb-field="sets" data-rb-idx="${idx}" class="rb-mini-input" aria-label="Series" />
                <button type="button" class="rb-step-btn" data-rb-step="sets" data-rb-delta="1" data-rb-idx="${idx}" aria-label="Aumentar series">${SVG_PLUS}</button>
              </div>
            </div>

            <div class="rb-stepper-group">
              <span class="rb-control-label">Reps</span>
              <div class="rb-stepper">
                <button type="button" class="rb-step-btn" data-rb-step="reps" data-rb-delta="-1" data-rb-idx="${idx}" aria-label="Reducir repeticiones">${SVG_MINUS}</button>
                <input type="number" inputmode="numeric" min="1" max="50" value="${it.reps}" data-rb-field="reps" data-rb-idx="${idx}" class="rb-mini-input" aria-label="Repeticiones" />
                <button type="button" class="rb-step-btn" data-rb-step="reps" data-rb-delta="1" data-rb-idx="${idx}" aria-label="Aumentar repeticiones">${SVG_PLUS}</button>
              </div>
            </div>

            <div class="rb-stepper-group rb-rest-group">
              <span class="rb-control-label">Descanso</span>
              <button type="button" class="rb-rest-btn tabular" data-rb-rest="${idx}" title="Toca para cambiar el descanso">${restSec} s</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function openWorkoutSummaryModal(finished, records, rankUps) {
    prepareForModalOpen();
    ui.lastSummaryPayload = { finished, records, rankUps };
    const u = unit();
    const doneSets = finished.exercises.reduce((s, ex) => s + ex.sets.length, 0);
    const volKg = finished.exercises.reduce(
      (s, ex) => s + ex.sets.reduce((acc, x) => acc + (Number(x.weightKg) || 0) * (Number(x.reps) || 0), 0),
      0
    );
    const kcal = estimateWorkoutCalories(finished, state.athleteProfile.bodyweightKg);

    $('workout-summary-title').textContent = `Sesión completada: ${finished.name}`;
    $('workout-summary-body').innerHTML = `
      <div class="summary-kpis tabular">
        <div><span>Duración</span><strong>${finished.durationMin} min</strong></div>
        <div><span>Series</span><strong>${doneSets}</strong></div>
        <div><span>Volumen</span><strong>${fmtInt(u === 'lb' ? kgToLb(volKg) : volKg)} ${u}</strong></div>
        <div><span>Gasto est.</span><strong>~${kcal} kcal</strong></div>
      </div>

      ${rankUps.length > 0 ? `
        <div class="summary-block">
          <h4>Ascensos de rango Symmetry</h4>
          <div class="rankup-list">
            ${rankUps.map(r => `
              <div class="rankup-row">
                <strong>${escapeHtml(r.muscleName)}</strong>
                <span>${escapeHtml(r.from)}</span>
                <span class="rank-pill rank-pill-sm rank-tier-${r.tierId}">${escapeHtml(r.to)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${records.length > 0 ? `
        <div class="summary-block">
          <h4>Nuevos récords personales (${records.length})</h4>
          <div class="pr-summary-list">
            ${records.map(r => `
              <div class="pr-summary-row">
                <span>${escapeHtml(r.exerciseName)}</span>
                <strong class="tabular">1RM est. ${formatWeight(r.best1RM, u)}</strong>
              </div>
            `).join('')}
          </div>
        </div>
      ` : `
        <p style="margin:12px 0 0; font-size:0.88rem; color:var(--ink-secondary);">
          Sesión guardada en tu historial y sincronizada con tu Diario y Mapa Muscular.
        </p>
      `}
    `;
    $('workout-summary-modal').hidden = false;
    syncOverlayScrollLock?.();
  }

  function closeWorkoutSummaryModal() {
    const modal = $('workout-summary-modal');
    if (modal) modal.hidden = true;
    syncOverlayScrollLock?.();
  }

  function closeOpenModalIfAny() {
    if (!$('exercise-picker-modal')?.hidden) { closeExercisePickerModal(); return true; }
    if (!$('plate-modal')?.hidden) { closePlateModal(); return true; }
    if (!$('exercise-detail-modal')?.hidden) { closeExerciseDetailModal(); return true; }
    if (!$('routine-builder-modal')?.hidden) { closeRoutineBuilderModal(); return true; }
    if (!$('workout-summary-modal')?.hidden) { closeWorkoutSummaryModal(); return true; }
    return false;
  }

  // ==================== EVENT BINDINGS ====================

  function bindEvents() {
    $('diary-training-card')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-jump-view]');
      if (btn) switchView(btn.dataset.jumpView);
    });

    // Global kg / lb unit toggle (solo re-renderiza la vista activa para 60fps instantáneo)
    document.querySelectorAll('[data-weight-unit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextUnit = btn.dataset.weightUnit === 'lb' ? 'lb' : 'kg';
        if (state.athleteProfile.unit === nextUnit) return;
        state.athleteProfile = { ...state.athleteProfile, unit: nextUnit };
        saveAthleteProfile(state.athleteProfile);
        syncUnitButtons();
        if (state.view === 'workout') renderWorkoutView();
        else if (state.view === 'symmetry') renderSymmetryView();
        else if (state.view === 'calc') renderDiaryTrainingCard();
        showToast(`Unidad de entrenamiento cambiada a ${nextUnit}`);
      });
    });

    $('open-plate-calc-btn')?.addEventListener('click', () => openPlateModal());
    $('open-routine-builder-btn')?.addEventListener('click', () => openRoutineBuilderModal(null));
    $('jump-symmetry-from-workout')?.addEventListener('click', () => switchView('symmetry'));
    $('symmetry-start-workout-btn')?.addEventListener('click', () => switchView('workout'));

    // Workout Hub clicks
    $('workout-hub-stage')?.addEventListener('click', e => {
      if (e.target.closest('#start-empty-workout-btn')) {
        startWorkoutFromRoutine(null);
        return;
      }
      if (e.target.closest('#hero-open-symmetry-btn')) {
        switchView('symmetry');
        return;
      }
      const startBtn = e.target.closest('[data-start-routine]');
      if (startBtn) {
        const all = [...state.customRoutines, ...PRESET_ROUTINES];
        const found = all.find(r => r.id === startBtn.dataset.startRoutine);
        if (found) startWorkoutFromRoutine(found);
        return;
      }
      const editRt = e.target.closest('[data-edit-routine]');
      if (editRt) {
        const found = state.customRoutines.find(r => r.id === editRt.dataset.editRoutine);
        if (found) openRoutineBuilderModal(found);
        return;
      }
      const delRt = e.target.closest('[data-delete-routine]');
      if (delRt) {
        const id = delRt.dataset.deleteRoutine;
        const prev = [...state.customRoutines];
        state.customRoutines = state.customRoutines.filter(r => r.id !== id);
        saveCustomRoutines(state.customRoutines);
        renderWorkoutView();
        showToast('Rutina eliminada', {
          actionLabel: 'Deshacer',
          onAction: () => {
            state.customRoutines = prev;
            saveCustomRoutines(state.customRoutines);
            if (state.view === 'workout') renderWorkoutView();
          }
        });
        return;
      }
      const repWk = e.target.closest('[data-repeat-workout]');
      if (repWk) {
        const found = state.workouts.find(w => w.id === repWk.dataset.repeatWorkout);
        if (found) {
          startWorkoutFromRoutine({
            name: found.name,
            exercises: found.exercises.map(ex => ({
              exerciseId: ex.exerciseId,
              sets: Math.max(1, ex.sets.length),
              reps: ex.sets[0]?.reps || 10,
              restSec: ex.restSec || 90
            }))
          });
        }
        return;
      }
      const shareWk = e.target.closest('[data-share-workout]');
      if (shareWk) {
        const found = state.workouts.find(w => w.id === shareWk.dataset.shareWorkout);
        if (found) {
          const sym = getSymmetry();
          shareOrDownloadWorkoutCard(found, {
            unit: unit(),
            globalRankLabel: sym.globalRank.score > 0 ? sym.globalRank.label : '',
            bodyweightKg: state.athleteProfile.bodyweightKg,
            exerciseNameLookup: id => findExerciseById(id, state.customExercises)?.name || id,
            dateLabel: formatFriendlyDate(found.dateKey)
          }).then(res => {
            if (res === 'downloaded') showToast('Tarjeta PNG guardada en Descargas');
            else if (res === 'shared') showToast('Tarjeta compartida');
          }).catch(() => showToast('No se pudo generar la tarjeta PNG'));
        }
        return;
      }
      const delWk = e.target.closest('[data-delete-workout]');
      if (delWk) {
        const id = delWk.dataset.deleteWorkout;
        const prev = [...state.workouts];
        state.workouts = state.workouts.filter(w => w.id !== id);
        saveWorkouts(state.workouts);
        renderWorkoutView();
        showToast('Sesión eliminada del historial', {
          actionLabel: 'Deshacer',
          onAction: () => {
            state.workouts = prev;
            saveWorkouts(state.workouts);
            if (state.view === 'workout') renderWorkoutView();
            if (state.view === 'symmetry') renderSymmetryView();
            if (state.view === 'calc') renderDiaryTrainingCard();
          }
        });
      }
    });

    // Active Workout live interactions (parches DOM quirúrgicos sin parpadeo ni pérdida de foco)
    const activeStage = $('active-workout-stage');
    activeStage?.addEventListener('click', e => {
      const wk = state.activeWorkout;
      if (!wk) return;

      if (e.target.closest('#finish-active-wk-btn')) { finishActiveWorkout(); return; }
      if (e.target.closest('#cancel-active-wk-btn')) { cancelActiveWorkout(); return; }
      if (e.target.closest('#active-add-exercise-btn')) { openExercisePickerModal('workout'); return; }
      if (e.target.closest('#save-active-as-routine-btn')) { saveActiveWorkoutAsRoutine(); return; }
      if (e.target.closest('#rest-timer-stop-btn')) { stopRestTimer(); return; }

      const restStart = e.target.closest('[data-rest-start]');
      if (restStart) { startRestTimer(Number(restStart.dataset.restStart)); return; }
      const restAdj = e.target.closest('[data-rest-adjust]');
      if (restAdj) { adjustRestTimer(Number(restAdj.dataset.restAdjust)); return; }

      const detailBtn = e.target.closest('[data-open-ex-detail]');
      if (detailBtn) { openExerciseDetailModal(detailBtn.dataset.openExDetail); return; }

      const plateBtn = e.target.closest('[data-open-plate-weight]');
      if (plateBtn) { openPlateModal(Number(plateBtn.dataset.openPlateWeight)); return; }

      const remEx = e.target.closest('[data-remove-wk-ex]');
      if (remEx) {
        const idx = Number(remEx.dataset.removeWkEx);
        wk.exercises.splice(idx, 1);
        saveActiveWorkout(wk);
        renderActiveWorkoutStage();
        return;
      }

      const addWarmup = e.target.closest('[data-add-warmup]');
      if (addWarmup) {
        const idx = Number(addWarmup.dataset.addWarmup);
        const exItem = wk.exercises[idx];
        if (!exItem || exItem.sets.length >= 18) return;
        const exDef = findExerciseById(exItem.exerciseId, state.customExercises);
        const firstWorkSet = exItem.sets.find(s => s.type !== 'warmup' && Number(s.weightKg) > 0);
        const lastPerf = getLastExercisePerformance(exItem.exerciseId, state.workouts);
        const refWeightKg = firstWorkSet?.weightKg || lastPerf?.sets?.[0]?.weightKg || (exDef?.bodyweight ? 0 : 40);
        const warmups = generateWarmupSets(refWeightKg, {
          unit: unit(),
          isBodyweight: Boolean(exDef?.bodyweight)
        }).map((ws, i) => ({
          ...ws,
          id: `ws-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`
        }));
        exItem.sets = [...warmups, ...exItem.sets];
        saveActiveWorkout(wk);
        renderActiveWorkoutStage();
        triggerHaptic(10);
        showToast(`${warmups.length} ${warmups.length === 1 ? 'serie' : 'series'} de calentamiento (W) añadidas`);
        return;
      }

      const supBtn = e.target.closest('[data-toggle-superset]');
      if (supBtn) {
        const idx = Number(supBtn.dataset.toggleSuperset);
        const exItem = wk.exercises[idx];
        if (!exItem) return;
        exItem.supersetGroup = cycleSupersetGroup(exItem.supersetGroup || null);
        saveActiveWorkout(wk);
        renderActiveWorkoutStage();
        triggerHaptic(8);
        showToast(exItem.supersetGroup ? `Agrupado en Superserie ${exItem.supersetGroup}` : 'Superserie desactivada');
        return;
      }

      const addSet = e.target.closest('[data-add-set]');
      if (addSet) {
        const idx = Number(addSet.dataset.addSet);
        const exItem = wk.exercises[idx];
        if (!exItem || exItem.sets.length >= 20) return;
        const lastS = exItem.sets[exItem.sets.length - 1] || { weightKg: 0, reps: 10 };
        exItem.sets.push({
          id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'normal',
          weightKg: lastS.weightKg,
          reps: lastS.reps,
          rpe: '',
          done: false
        });
        saveActiveWorkout(wk);
        renderActiveWorkoutStage();
        return;
      }

      // Parche DOM en el lugar para tipo de serie (N -> W -> D -> F)
      const cycType = e.target.closest('[data-cycle-set-type]');
      if (cycType) {
        const [exIdx, sIdx] = cycType.dataset.cycleSetType.split(':').map(Number);
        const s = wk.exercises[exIdx]?.sets?.[sIdx];
        if (!s) return;
        const curIdx = SET_TYPES.findIndex(t => t.id === s.type);
        const nextMeta = SET_TYPES[(curIdx + 1) % SET_TYPES.length];
        s.type = nextMeta.id;
        saveActiveWorkout(wk);
        cycType.className = `set-type-btn type-${nextMeta.id}`;
        cycType.textContent = nextMeta.id === 'normal' ? String(sIdx + 1) : nextMeta.short;
        cycType.title = nextMeta.title;
        cycType.setAttribute('aria-label', `Tipo de serie ${sIdx + 1}: ${nextMeta.title}`);
        return;
      }

      // Parche DOM en el lugar para copiar Anterior
      const copyPrev = e.target.closest('[data-copy-prev]');
      if (copyPrev && !copyPrev.disabled) {
        const [exIdx, sIdx] = copyPrev.dataset.copyPrev.split(':').map(Number);
        const s = wk.exercises[exIdx]?.sets?.[sIdx];
        if (!s) return;
        s.weightKg = clampWeightKg(copyPrev.dataset.prevW);
        s.reps = clampReps(copyPrev.dataset.prevR) || 10;
        saveActiveWorkout(wk);
        const row = copyPrev.closest('.set-row');
        if (row) {
          const wInp = row.querySelector('[data-set-field="weight"]');
          const rInp = row.querySelector('[data-set-field="reps"]');
          if (wInp) wInp.value = displayWeightNum(s.weightKg, unit());
          if (rInp) rInp.value = String(s.reps);
        }
        updateActiveWorkoutStatsDom();
        return;
      }

      // Parche DOM en el lugar para marcar serie completada (cero reconstrucción de la lista)
      const doneBtn = e.target.closest('[data-toggle-set-done]');
      if (doneBtn) {
        const [exIdx, sIdx] = doneBtn.dataset.toggleSetDone.split(':').map(Number);
        const exItem = wk.exercises[exIdx];
        const s = exItem?.sets?.[sIdx];
        if (!s) return;
        s.done = !s.done;
        if (s.done && !s.reps) {
          const exDef = findExerciseById(exItem.exerciseId, state.customExercises);
          s.reps = exDef?.repRange?.[0] || 10;
          const row = doneBtn.closest('.set-row');
          const rInp = row?.querySelector('[data-set-field="reps"]');
          if (rInp) rInp.value = String(s.reps);
        }
        saveActiveWorkout(wk);
        triggerHaptic(14);
        doneBtn.classList.toggle('checked', s.done);
        doneBtn.setAttribute('aria-pressed', s.done ? 'true' : 'false');
        doneBtn.closest('.set-row')?.classList.toggle('is-done', s.done);
        updateActiveWorkoutStatsDom();
        if (s.done) {
          startRestTimer(exItem.restSec || 90);
        }
        return;
      }

      const delSet = e.target.closest('[data-del-set]');
      if (delSet) {
        const [exIdx, sIdx] = delSet.dataset.delSet.split(':').map(Number);
        const exItem = wk.exercises[exIdx];
        if (!exItem || exItem.sets.length <= 1) return;
        exItem.sets.splice(sIdx, 1);
        saveActiveWorkout(wk);
        renderActiveWorkoutStage();
      }
    });

    activeStage?.addEventListener('input', e => {
      const wk = state.activeWorkout;
      if (!wk) return;
      if (e.target.id === 'active-wk-name-input') {
        wk.name = e.target.value.slice(0, 80);
        saveActiveWorkout(wk);
        return;
      }
      if (e.target.dataset?.exNoteIdx !== undefined) {
        const idx = Number(e.target.dataset.exNoteIdx);
        const exItem = wk.exercises[idx];
        if (exItem) {
          const text = e.target.value.slice(0, 120);
          exItem.note = text;
          state.exerciseNotes = { ...(state.exerciseNotes || {}), [exItem.exerciseId]: text };
          saveExerciseNotes(state.exerciseNotes);
          saveActiveWorkout(wk);
        }
        return;
      }
      const field = e.target.dataset?.setField;
      const loc = e.target.dataset?.setLoc;
      if (!field || !loc) return;
      const [exIdx, sIdx] = loc.split(':').map(Number);
      const s = wk.exercises[exIdx]?.sets?.[sIdx];
      if (!s) return;
      if (field === 'weight') {
        const raw = Number(e.target.value);
        const safe = Number.isFinite(raw) && raw > 0 ? Math.min(unit() === 'lb' ? 2200 : 1500, raw) : 0;
        s.weightKg = unit() === 'lb' ? clampWeightKg(lbToKg(safe)) : clampWeightKg(safe);
      } else if (field === 'reps') {
        s.reps = clampReps(e.target.value);
      } else if (field === 'rpe') {
        s.rpe = e.target.value;
      }
      saveActiveWorkout(wk);
      if (s.done) updateActiveWorkoutStatsDom();
    });

    activeStage?.addEventListener('change', e => {
      const wk = state.activeWorkout;
      if (!wk) return;
      if (e.target.dataset?.setField === 'rpe' && e.target.dataset?.setLoc) {
        const [exIdx, sIdx] = e.target.dataset.setLoc.split(':').map(Number);
        const s = wk.exercises[exIdx]?.sets?.[sIdx];
        if (s) {
          s.rpe = e.target.value;
          saveActiveWorkout(wk);
        }
      }
    });

    // Symmetry View interactions (selección de músculo y cambio de modo quirúrgicos)
    const symView = $('view-symmetry');
    symView?.addEventListener('click', e => {
      const modeBtn = e.target.closest('[data-map-mode]');
      if (modeBtn) {
        const nextMode = modeBtn.dataset.mapMode === 'volume' ? 'volume' : 'rank';
        if (ui.mapMode !== nextMode) {
          ui.mapMode = nextMode;
          renderBodyMapOnly(getSymmetry());
        }
        return;
      }

      const muscleSvg = e.target.closest('[data-muscle]');
      if (muscleSvg) {
        selectMuscleInPlace(muscleSvg.dataset.muscle);
        return;
      }

      const selMuscleBtn = e.target.closest('[data-select-muscle]');
      if (selMuscleBtn) {
        selectMuscleInPlace(selMuscleBtn.dataset.selectMuscle);
        return;
      }

      const filterLibBtn = e.target.closest('[data-filter-lib-muscle]');
      if (filterLibBtn) {
        ui.exMuscle = filterLibBtn.dataset.filterLibMuscle;
        ui.exLimit = 24;
        const selEl = $('ex-lib-muscle');
        if (selEl) selEl.value = ui.exMuscle;
        renderExerciseLibrary();
        $('exercise-lib-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      const detailBtn = e.target.closest('[data-open-ex-detail]');
      if (detailBtn) {
        openExerciseDetailModal(detailBtn.dataset.openExDetail);
        return;
      }

      const quickAdd = e.target.closest('[data-quick-add-ex]');
      if (quickAdd) {
        addExerciseToActiveWorkout(quickAdd.dataset.quickAddEx);
        switchView('workout');
        return;
      }

      if (e.target.id === 'ex-lib-show-more-btn') {
        ui.exLimit += 30;
        renderExerciseLibrary();
        return;
      }

      const delMeas = e.target.closest('[data-del-meas]');
      if (delMeas) {
        const id = delMeas.dataset.delMeas;
        const prev = [...state.measurements];
        state.measurements = state.measurements.filter(m => m.id !== id);
        saveMeasurements(state.measurements);
        renderMeasurementsSection();
        showToast('Registro de peso eliminado', {
          actionLabel: 'Deshacer',
          onAction: () => {
            state.measurements = prev;
            saveMeasurements(state.measurements);
            renderMeasurementsSection();
          }
        });
      }
    });

    symView?.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-muscle]')) {
        e.preventDefault();
        selectMuscleInPlace(e.target.closest('[data-muscle]').dataset.muscle);
      }
    });

    symView?.addEventListener('change', e => {
      if (e.target.id === 'sym-sex-select') {
        state.athleteProfile = { ...state.athleteProfile, sex: e.target.value === 'female' ? 'female' : 'male' };
        saveAthleteProfile(state.athleteProfile);
        onAthleteProfileUpdated?.();
        renderSymmetryView();
      } else if (e.target.id === 'sym-bw-input') {
        const raw = Number(e.target.value);
        const bw = Number.isFinite(raw) && raw >= 35 ? Math.min(220, Math.round(raw * 10) / 10) : 72;
        e.target.value = String(bw);
        state.athleteProfile = { ...state.athleteProfile, bodyweightKg: bw };
        saveAthleteProfile(state.athleteProfile);
        onAthleteProfileUpdated?.();
        renderSymmetryView();
      }
    });

    // Debounce ligero en buscador de ejercicios para fluidez total en Android
    let exSearchTimer = null;
    $('ex-lib-search')?.addEventListener('input', e => {
      ui.exQuery = e.target.value;
      ui.exLimit = 18;
      clearTimeout(exSearchTimer);
      exSearchTimer = setTimeout(() => renderExerciseLibrary(), 60);
    });
    $('ex-lib-muscle')?.addEventListener('change', e => {
      ui.exMuscle = e.target.value;
      ui.exLimit = 18;
      renderExerciseLibrary();
    });
    $('ex-lib-equip')?.addEventListener('change', e => {
      ui.exEquip = e.target.value;
      ui.exLimit = 18;
      renderExerciseLibrary();
    });

    // Custom exercise creator (unlimited!)
    $('toggle-custom-ex-form-btn')?.addEventListener('click', () => {
      populateExerciseFilterSelects();
      const form = $('custom-exercise-form');
      form.hidden = !form.hidden;
      if (!form.hidden) $('ce-name')?.focus();
    });
    $('cancel-custom-ex-btn')?.addEventListener('click', () => {
      $('custom-exercise-form').hidden = true;
    });
    $('custom-exercise-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('ce-name').value.trim().slice(0, 80);
      if (!name) return;
      const primary = $('ce-primary').value || 'pecho';
      const equipment = $('ce-equipment').value || 'mancuernas';
      const cue = $('ce-cue').value.trim().slice(0, 160) || 'Mantén control técnico en toda la amplitud del movimiento.';
      const bodyweight = $('ce-bodyweight').checked;
      const mInfo = MUSCLE_MAP[primary];
      const pattern = mInfo?.region === 'lower' ? 'legs' : (mInfo?.region === 'core' ? 'core' : (mInfo?.region === 'upper_pull' ? 'pull' : 'push'));

      const newEx = {
        id: `cx-${Date.now()}`,
        name,
        primary,
        secondary: [],
        equipment,
        pattern,
        bodyweight,
        bwFactor: 0.85,
        unilateral: false,
        repRange: [8, 12],
        restSec: 90,
        goldRefKg: pattern === 'legs' ? 110 : 65,
        cues: [cue, 'Registra tus cargas y busca sobrecarga progresiva constante.'],
        custom: true
      };
      state.customExercises = [newEx, ...state.customExercises];
      saveCustomExercises(state.customExercises);
      e.target.reset();
      $('custom-exercise-form').hidden = true;
      renderExerciseLibrary();
      showToast(`Ejercicio propio guardado: ${name}`);
    });

    // Measurements form
    $('measurement-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const weightKg = Math.round((Number($('meas-weight').value) || 0) * 10) / 10;
      if (!Number.isFinite(weightKg) || weightKg < 35 || weightKg > 220) {
        showToast('Ingresa un peso válido entre 35 y 220 kg');
        return;
      }
      const clampCm = (val, min, max) => {
        const n = Number(val);
        return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : 0;
      };
      const entry = {
        id: `ms-${Date.now()}`,
        dateKey: getTodayKey(),
        weightKg,
        waistCm: clampCm($('meas-waist').value, 40, 200),
        chestCm: clampCm($('meas-chest').value, 50, 200),
        armsCm: clampCm($('meas-arms').value, 18, 80),
        thighsCm: clampCm($('meas-thighs').value, 30, 120),
        bodyFatPct: clampCm($('meas-bf').value, 3, 65)
      };
      const others = state.measurements.filter(m => m.dateKey !== entry.dateKey);
      state.measurements = [entry, ...others];
      saveMeasurements(state.measurements);

      state.athleteProfile = { ...state.athleteProfile, bodyweightKg: weightKg };
      saveAthleteProfile(state.athleteProfile);
      onAthleteProfileUpdated?.();

      e.target.reset();
      renderSymmetryView();
      showToast(`Peso registrado (${weightKg} kg) y rangos Symmetry calibrados`);
    });

    // Modal: Plate Calculator
    $('plate-close-btn')?.addEventListener('click', closePlateModal);
    $('plate-modal')?.addEventListener('click', e => { if (e.target === $('plate-modal')) closePlateModal(); });
    $('plate-target-input')?.addEventListener('input', renderPlateCalculatorOutput);
    $('plate-bar-select')?.addEventListener('change', renderPlateCalculatorOutput);

    // Modal: Exercise Picker (1-tap chips + multi-select in routine mode)
    let pickerTimer = null;
    $('exercise-picker-close-btn')?.addEventListener('click', closeExercisePickerModal);
    $('picker-done-btn')?.addEventListener('click', closeExercisePickerModal);
    $('exercise-picker-modal')?.addEventListener('click', e => { if (e.target === $('exercise-picker-modal')) closeExercisePickerModal(); });
    $('picker-search-input')?.addEventListener('input', e => {
      ui.pickerQuery = e.target.value;
      const clearBtn = $('picker-search-clear-btn');
      if (clearBtn) clearBtn.hidden = !ui.pickerQuery.trim();
      clearTimeout(pickerTimer);
      pickerTimer = setTimeout(() => renderExercisePickerList(), 50);
    });
    $('picker-search-clear-btn')?.addEventListener('click', () => {
      ui.pickerQuery = '';
      const input = $('picker-search-input');
      if (input) {
        input.value = '';
        input.focus();
      }
      const clearBtn = $('picker-search-clear-btn');
      if (clearBtn) clearBtn.hidden = true;
      renderExercisePickerList();
    });
    $('picker-muscle-chips')?.addEventListener('click', e => {
      const chip = e.target.closest('[data-picker-muscle]');
      if (!chip) return;
      const next = chip.dataset.pickerMuscle || 'all';
      if (ui.pickerMuscle === next) return;
      ui.pickerMuscle = next;
      document.querySelectorAll('#picker-muscle-chips [data-picker-muscle]').forEach(btn => {
        const active = btn.dataset.pickerMuscle === next;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderExercisePickerList();
    });
    $('exercise-picker-list')?.addEventListener('click', e => {
      const row = e.target.closest('[data-pick-exercise]');
      if (!row) return;
      const exId = row.dataset.pickExercise;
      if (ui.pickerMode === 'routine') {
        const existingIdx = ui.routineDraftExercises.findIndex(it => it.exerciseId === exId);
        let picked = false;
        if (existingIdx >= 0) {
          ui.routineDraftExercises.splice(existingIdx, 1);
          picked = false;
        } else {
          const ex = findExerciseById(exId, state.customExercises);
          ui.routineDraftExercises.push({
            exerciseId: exId,
            sets: 3,
            reps: ex?.repRange?.[0] || 10,
            restSec: ex?.restSec || 90
          });
          picked = true;
        }
        triggerHaptic?.(10);
        // Patch picked state in place so scroll position in the picker never jumps
        row.classList.toggle('is-picked', picked);
        row.setAttribute('aria-pressed', picked ? 'true' : 'false');
        const tagEl = row.querySelector('.picker-add-tag');
        if (tagEl) {
          tagEl.classList.toggle('is-picked', picked);
          tagEl.innerHTML = picked ? `${SVG_CHECK}<span>Añadido</span>` : 'Añadir';
        }
        updatePickerSelectionSummary();
        renderRoutineDraftExercises();
      } else {
        closeExercisePickerModal();
        addExerciseToActiveWorkout(exId);
      }
    });

    // Modal: Exercise Detail
    $('exercise-detail-close-btn')?.addEventListener('click', closeExerciseDetailModal);
    $('exercise-detail-modal')?.addEventListener('click', e => { if (e.target === $('exercise-detail-modal')) closeExerciseDetailModal(); });
    $('exercise-detail-body')?.addEventListener('click', e => {
      const addBtn = e.target.closest('[data-detail-add-wk]');
      if (!addBtn) return;
      closeExerciseDetailModal();
      addExerciseToActiveWorkout(addBtn.dataset.detailAddWk);
      switchView('workout');
    });

    // Modal: Routine Builder
    $('routine-builder-close-btn')?.addEventListener('click', closeRoutineBuilderModal);
    $('rb-cancel-btn')?.addEventListener('click', closeRoutineBuilderModal);
    $('routine-builder-modal')?.addEventListener('click', e => { if (e.target === $('routine-builder-modal')) closeRoutineBuilderModal(); });
    $('rb-add-ex-btn')?.addEventListener('click', () => openExercisePickerModal('routine'));
    $('rb-exercises-list')?.addEventListener('input', e => {
      const field = e.target.dataset?.rbField;
      if (!field) return;
      const idx = Number(e.target.dataset.rbIdx);
      const it = ui.routineDraftExercises[idx];
      if (!it) return;
      const maxVal = field === 'sets' ? 10 : 50;
      it[field] = Math.max(1, Math.min(maxVal, Math.round(Number(e.target.value) || 1)));
      updateRoutineSummaryDom();
    });
    $('rb-exercises-list')?.addEventListener('click', e => {
      if (e.target.closest('[data-rb-open-picker]')) {
        openExercisePickerModal('routine');
        return;
      }
      const stepBtn = e.target.closest('[data-rb-step]');
      if (stepBtn) {
        const field = stepBtn.dataset.rbStep;
        const delta = Number(stepBtn.dataset.rbDelta) || 0;
        const idx = Number(stepBtn.dataset.rbIdx);
        const it = ui.routineDraftExercises[idx];
        if (!it) return;
        const maxVal = field === 'sets' ? 10 : 50;
        const nextVal = Math.max(1, Math.min(maxVal, (Number(it[field]) || 1) + delta));
        it[field] = nextVal;
        const rowEl = stepBtn.closest('[data-rb-row]');
        const inputEl = rowEl?.querySelector(`[data-rb-field="${field}"]`);
        if (inputEl) inputEl.value = String(nextVal);
        updateRoutineSummaryDom();
        triggerHaptic?.(8);
        return;
      }
      const restBtn = e.target.closest('[data-rb-rest]');
      if (restBtn) {
        const idx = Number(restBtn.dataset.rbRest);
        const it = ui.routineDraftExercises[idx];
        if (!it) return;
        const curIdx = REST_PRESETS.indexOf(Number(it.restSec) || 90);
        const nextSec = REST_PRESETS[(curIdx + 1) % REST_PRESETS.length];
        it.restSec = nextSec;
        restBtn.textContent = `${nextSec} s`;
        updateRoutineSummaryDom();
        triggerHaptic?.(8);
        return;
      }
      const moveBtn = e.target.closest('[data-rb-move]');
      if (moveBtn) {
        const idx = Number(moveBtn.dataset.rbIdx);
        const dir = moveBtn.dataset.rbMove === 'up' ? -1 : 1;
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < ui.routineDraftExercises.length) {
          const arr = ui.routineDraftExercises;
          [arr[idx], arr[nextIdx]] = [arr[nextIdx], arr[idx]];
          renderRoutineDraftExercises();
          triggerHaptic?.(10);
        }
        return;
      }
      const del = e.target.closest('[data-rb-del]');
      if (!del) return;
      ui.routineDraftExercises.splice(Number(del.dataset.rbDel), 1);
      renderRoutineDraftExercises();
    });
    $('routine-builder-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('rb-name').value.trim().slice(0, 80);
      if (!name) return;
      if (ui.routineDraftExercises.length === 0) {
        showToast('Añade al menos 1 ejercicio a tu rutina');
        return;
      }
      const isEdit = Boolean(ui.editingRoutineId);
      const savedRoutine = {
        id: isEdit ? ui.editingRoutineId : `rt-${Date.now()}`,
        name,
        tag: `Personalizada · ${ui.routineDraftExercises.length} ${ui.routineDraftExercises.length === 1 ? 'ejercicio' : 'ejercicios'}`,
        focus: $('rb-focus').value.trim().slice(0, 140) || 'Rutina personalizada',
        custom: true,
        exercises: ui.routineDraftExercises.map(x => ({ ...x }))
      };
      if (isEdit) {
        state.customRoutines = state.customRoutines.map(r => (r.id === savedRoutine.id ? savedRoutine : r));
      } else {
        state.customRoutines = [savedRoutine, ...state.customRoutines];
      }
      saveCustomRoutines(state.customRoutines);
      closeRoutineBuilderModal();
      renderWorkoutView();
      showToast(isEdit ? `Rutina actualizada: ${name}` : `Rutina creada: ${name}`);
    });

    // Modal: Workout Summary
    $('workout-summary-close-btn')?.addEventListener('click', closeWorkoutSummaryModal);
    $('summary-done-btn')?.addEventListener('click', closeWorkoutSummaryModal);
    $('workout-summary-modal')?.addEventListener('click', e => { if (e.target === $('workout-summary-modal')) closeWorkoutSummaryModal(); });
    $('summary-open-symmetry-btn')?.addEventListener('click', () => {
      closeWorkoutSummaryModal();
      switchView('symmetry');
    });
    $('summary-share-card-btn')?.addEventListener('click', () => {
      const payload = ui.lastSummaryPayload;
      if (!payload?.finished) return;
      const sym = getSymmetry();
      shareOrDownloadWorkoutCard(payload.finished, {
        unit: unit(),
        rankUps: payload.rankUps || [],
        records: payload.records || [],
        globalRankLabel: sym.globalRank.score > 0 ? sym.globalRank.label : '',
        bodyweightKg: state.athleteProfile.bodyweightKg,
        exerciseNameLookup: id => findExerciseById(id, state.customExercises)?.name || id,
        dateLabel: formatFriendlyDate(payload.finished.dateKey)
      }).then(res => {
        if (res === 'downloaded') showToast('Tarjeta PNG descargada');
        else if (res === 'shared') showToast('Tarjeta compartida');
      }).catch(() => showToast('No se pudo generar la tarjeta PNG'));
    });

    // Adaptive TDEE Coach: 1-tap apply calibrated calorie target
    $('adaptive-tdee-box')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-apply-tdee-kcal]');
      if (!btn) return;
      const nextKcal = Math.max(1200, Math.min(5000, Math.round(Number(btn.dataset.applyTdeeKcal) || 0)));
      if (!nextKcal) return;
      const prev = { ...state.goals };
      const proteinG = Math.max(70, Math.round(prev.p || 140));
      const fatG = Math.max(35, Math.round((nextKcal * 0.25) / 9));
      const remKcal = Math.max(200, nextKcal - proteinG * 4 - fatG * 9);
      const carbG = Math.round(remKcal / 4);
      state.goals = { ...prev, kcal: nextKcal, p: proteinG, c: carbG, f: fatG };
      saveGoals(state.goals);
      onGoalsUpdated?.();
      renderMeasurementsSection();
      triggerHaptic(12);
      showToast(`Meta calibrada a ${fmtInt(nextKcal)} kcal/día`, {
        actionLabel: 'Deshacer',
        onAction: () => {
          state.goals = prev;
          saveGoals(state.goals);
          onGoalsUpdated?.();
          renderMeasurementsSection();
        }
      });
    });

    if (state.activeWorkout) {
      ensureClockLoop();
    }
    syncNavDots();
  }

  return {
    bindEvents,
    renderDiaryTrainingCard,
    renderWorkoutView,
    renderSymmetryView,
    closeOpenModalIfAny,
    syncNavDots
  };
}
