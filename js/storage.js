const KEYS = {
  LOGS: 'macrovivo_logs_v1',
  WATER: 'macrovivo_water_v1',
  PANTRY: 'macrovivo_pantry_v1',
  CUSTOM_FOODS: 'macrovivo_custom_foods_v1',
  GOALS: 'macrovivo_goals_v1',
  THEME: 'macrovivo_theme_v1'
};

export const DEFAULT_GOALS = {
  kcal: 2100,
  p: 140,
  c: 230,
  f: 65,
  waterMl: 2000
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
 * Devuelve los 7 días centrados alrededor de la semana de `anchorDateKey`
 * (por defecto últimos 6 días hasta `anchorDateKey`, o la semana Lun-Dom).
 */
export function getWeekStrip(anchorDateKey) {
  const dt = parseDateKey(anchorDateKey);
  const dayOfWeek = (dt.getDay() + 6) % 7; // 0 = Lunes ... 6 = Domingo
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
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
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
  safeWrite(KEYS.CUSTOM_FOODS, foods);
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
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function exportBackupData() {
  return JSON.stringify({
    app: 'MacroVivo',
    version: 3,
    exportedAt: new Date().toISOString(),
    logs: loadAllLogs(),
    water: loadAllWater(),
    pantry: loadPantry(),
    customFoods: loadCustomFoods(),
    goals: loadGoals()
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
  return true;
}
