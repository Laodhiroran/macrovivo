const KEYS = {
  LOGS: 'macrovivo_logs_v1',
  CUSTOM_FOODS: 'macrovivo_custom_foods_v1',
  GOALS: 'macrovivo_goals_v1',
  THEME: 'macrovivo_theme_v1'
};

export const DEFAULT_GOALS = {
  kcal: 2100,
  p: 140,
  c: 230,
  f: 65
};

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatFriendlyDate(dateKey) {
  const today = getTodayKey();
  if (dateKey === today) return 'Hoy';
  if (dateKey === shiftDateKey(today, -1)) return 'Ayer';
  if (dateKey === shiftDateKey(today, 1)) return 'Mañana';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' });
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
    // Ignore quota / private mode errors gracefully
  }
}

export function loadAllLogs() {
  return safeRead(KEYS.LOGS, {});
}

export function saveAllLogs(logs) {
  safeWrite(KEYS.LOGS, logs);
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
    return localStorage.getItem(KEYS.THEME) || 'light';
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
    version: 1,
    exportedAt: new Date().toISOString(),
    logs: loadAllLogs(),
    customFoods: loadCustomFoods(),
    goals: loadGoals()
  }, null, 2);
}

export function importBackupData(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Archivo de respaldo no válido.');
  }
  if (parsed.logs && typeof parsed.logs === 'object') {
    saveAllLogs(parsed.logs);
  }
  if (Array.isArray(parsed.customFoods)) {
    saveCustomFoods(parsed.customFoods);
  }
  if (parsed.goals && typeof parsed.goals === 'object') {
    saveGoals({ ...DEFAULT_GOALS, ...parsed.goals });
  }
  return true;
}
