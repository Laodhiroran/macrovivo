const KEYS = {
  LOGS: 'macrovivo_logs_v1',
  WATER: 'macrovivo_water_v1',
  PANTRY: 'macrovivo_pantry_v1',
  CUSTOM_FOODS: 'macrovivo_custom_foods_v1',
  GOALS: 'macrovivo_goals_v1',
  THEME: 'macrovivo_theme_v1',
  // v5.0: Entrenamiento Symmetry, medidas y lista de compras
  WORKOUTS: 'macrovivo_workouts_v1',
  ACTIVE_WORKOUT: 'macrovivo_active_workout_v1',
  ROUTINES: 'macrovivo_routines_v1',
  CUSTOM_EXERCISES: 'macrovivo_custom_exercises_v1',
  MEASUREMENTS: 'macrovivo_measurements_v1',
  SHOPPING_LIST: 'macrovivo_shopping_list_v1',
  ATHLETE_PROFILE: 'macrovivo_athlete_profile_v1',
  // v6.0: Ayuno intermitente y notas persistentes por ejercicio
  FASTING: 'macrovivo_fasting_v1',
  EXERCISE_NOTES: 'macrovivo_ex_notes_v1'
};

export const DEFAULT_GOALS = {
  kcal: 2100,
  p: 140,
  c: 230,
  f: 65,
  waterMl: 2000
};

export const DEFAULT_ATHLETE_PROFILE = {
  sex: 'male',
  bodyweightKg: 72,
  unit: 'kg'
};

export function getTodayKey() {
  const d = new Date();
  return toDateKey(d);
}

export function toDateKey(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftDateKey(dateKey, deltaDays) {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toDateKey(dt);
}

export function formatFriendlyDate(dateKey) {
  const today = getTodayKey();
  if (dateKey === today) return 'Hoy';
  if (dateKey === shiftDateKey(today, -1)) return 'Ayer';
  if (dateKey === shiftDateKey(today, 1)) return 'Mañana';
  const dt = parseDateKey(dateKey);
  return dt.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatLongDate(dateKey) {
  const dt = parseDateKey(dateKey);
  const str = dt.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Devuelve los 7 días de la semana Lun-Dom que contiene a `anchorDateKey`.
 */
export function getWeekStrip(anchorDateKey) {
  const dt = parseDateKey(anchorDateKey);
  const dayOfWeek = (dt.getDay() + 6) % 7;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() - dayOfWeek);

  const letters = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const days = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    days.push({
      key: toDateKey(cur),
      letter: letters[i],
      dayNum: cur.getDate()
    });
  }
  return days;
}

export function getLastNDays(anchorDateKey, n = 7) {
  const days = [];
  const shortDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  for (let i = n - 1; i >= 0; i--) {
    const k = shiftDateKey(anchorDateKey, -i);
    const dt = parseDateKey(k);
    days.push({
      key: k,
      shortLabel: shortDays[dt.getDay()],
      dayNum: dt.getDate()
    });
  }
  return days;
}

export function computeStreak(logs) {
  const today = getTodayKey();
  let streak = 0;
  let cursor = (logs[today]?.length || 0) > 0 ? today : shiftDateKey(today, -1);
  while ((logs[cursor]?.length || 0) > 0) {
    streak++;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

function safeRead(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore private mode / quota errors
  }
}

export function loadAllLogs() {
  return safeRead(KEYS.LOGS, {});
}

export function saveAllLogs(logs) {
  safeWrite(KEYS.LOGS, logs);
}

export function loadAllWater() {
  return safeRead(KEYS.WATER, {});
}

export function saveAllWater(waterMap) {
  safeWrite(KEYS.WATER, waterMap);
}

export function loadPantry() {
  return safeRead(KEYS.PANTRY, []);
}

export function savePantry(items) {
  safeWrite(KEYS.PANTRY, Array.isArray(items) ? items : []);
}

export function loadCustomFoods() {
  return safeRead(KEYS.CUSTOM_FOODS, []);
}

export function saveCustomFoods(foods) {
  safeWrite(KEYS.CUSTOM_FOODS, Array.isArray(foods) ? foods : []);
}

export function loadGoals() {
  const stored = safeRead(KEYS.GOALS, null);
  return stored ? { ...DEFAULT_GOALS, ...stored } : { ...DEFAULT_GOALS };
}

export function saveGoals(goals) {
  safeWrite(KEYS.GOALS, goals);
}

export function loadTheme() {
  try {
    if (typeof localStorage === 'undefined') return 'light';
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

// ==================== v5.0 Entrenamiento, Simetría, Medidas y Compras ====================

export function loadWorkouts() {
  const list = safeRead(KEYS.WORKOUTS, []);
  return Array.isArray(list) ? list : [];
}

export function saveWorkouts(workouts) {
  safeWrite(KEYS.WORKOUTS, Array.isArray(workouts) ? workouts : []);
}

export function loadActiveWorkout() {
  const active = safeRead(KEYS.ACTIVE_WORKOUT, null);
  return active && typeof active === 'object' ? active : null;
}

export function saveActiveWorkout(activeWorkout) {
  safeWrite(KEYS.ACTIVE_WORKOUT, activeWorkout || null);
}

export function loadCustomRoutines() {
  const list = safeRead(KEYS.ROUTINES, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomRoutines(routines) {
  safeWrite(KEYS.ROUTINES, Array.isArray(routines) ? routines : []);
}

export function loadCustomExercises() {
  const list = safeRead(KEYS.CUSTOM_EXERCISES, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomExercises(exercises) {
  safeWrite(KEYS.CUSTOM_EXERCISES, Array.isArray(exercises) ? exercises : []);
}

export function loadMeasurements() {
  const list = safeRead(KEYS.MEASUREMENTS, []);
  return Array.isArray(list) ? list : [];
}

export function saveMeasurements(items) {
  safeWrite(KEYS.MEASUREMENTS, Array.isArray(items) ? items : []);
}

export function loadShoppingList() {
  const list = safeRead(KEYS.SHOPPING_LIST, []);
  return Array.isArray(list) ? list : [];
}

export function saveShoppingList(items) {
  safeWrite(KEYS.SHOPPING_LIST, Array.isArray(items) ? items : []);
}

export function loadAthleteProfile() {
  const stored = safeRead(KEYS.ATHLETE_PROFILE, null);
  return stored ? { ...DEFAULT_ATHLETE_PROFILE, ...stored } : { ...DEFAULT_ATHLETE_PROFILE };
}

export function saveAthleteProfile(profile) {
  safeWrite(KEYS.ATHLETE_PROFILE, { ...DEFAULT_ATHLETE_PROFILE, ...(profile || {}) });
}

export const DEFAULT_FASTING_STATE = {
  protocolId: '16:8',
  activeSession: null,
  history: []
};

export function loadFastingState() {
  const stored = safeRead(KEYS.FASTING, null);
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_FASTING_STATE };
  return {
    protocolId: typeof stored.protocolId === 'string' ? stored.protocolId : '16:8',
    activeSession: stored.activeSession && typeof stored.activeSession === 'object' ? stored.activeSession : null,
    history: Array.isArray(stored.history) ? stored.history.slice(0, 60) : []
  };
}

export function saveFastingState(fasting) {
  safeWrite(KEYS.FASTING, { ...DEFAULT_FASTING_STATE, ...(fasting || {}) });
}

export function loadExerciseNotes() {
  const map = safeRead(KEYS.EXERCISE_NOTES, {});
  return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
}

export function saveExerciseNotes(notesMap) {
  safeWrite(KEYS.EXERCISE_NOTES, notesMap && typeof notesMap === 'object' ? notesMap : {});
}

export function exportBackupData() {
  return JSON.stringify({
    app: 'MacroVivo',
    version: 6,
    exportedAt: new Date().toISOString(),
    logs: loadAllLogs(),
    water: loadAllWater(),
    pantry: loadPantry(),
    customFoods: loadCustomFoods(),
    goals: loadGoals(),
    workouts: loadWorkouts(),
    routines: loadCustomRoutines(),
    customExercises: loadCustomExercises(),
    measurements: loadMeasurements(),
    shoppingList: loadShoppingList(),
    athleteProfile: loadAthleteProfile(),
    fasting: loadFastingState(),
    exerciseNotes: loadExerciseNotes()
  }, null, 2);
}

export function importBackupData(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Archivo de respaldo no válido.');
  }
  if (parsed.logs && typeof parsed.logs === 'object') saveAllLogs(parsed.logs);
  if (parsed.water && typeof parsed.water === 'object') saveAllWater(parsed.water);
  if (Array.isArray(parsed.pantry)) savePantry(parsed.pantry);
  if (Array.isArray(parsed.customFoods)) saveCustomFoods(parsed.customFoods);
  if (parsed.goals && typeof parsed.goals === 'object') saveGoals({ ...DEFAULT_GOALS, ...parsed.goals });
  if (Array.isArray(parsed.workouts)) saveWorkouts(parsed.workouts);
  if (Array.isArray(parsed.routines)) saveCustomRoutines(parsed.routines);
  if (Array.isArray(parsed.customExercises)) saveCustomExercises(parsed.customExercises);
  if (Array.isArray(parsed.measurements)) saveMeasurements(parsed.measurements);
  if (Array.isArray(parsed.shoppingList)) saveShoppingList(parsed.shoppingList);
  if (parsed.athleteProfile && typeof parsed.athleteProfile === 'object') {
    saveAthleteProfile({ ...DEFAULT_ATHLETE_PROFILE, ...parsed.athleteProfile });
  }
  if (parsed.fasting && typeof parsed.fasting === 'object') {
    saveFastingState(parsed.fasting);
  }
  if (parsed.exerciseNotes && typeof parsed.exerciseNotes === 'object' && !Array.isArray(parsed.exerciseNotes)) {
    saveExerciseNotes(parsed.exerciseNotes);
  }
  return true;
}
