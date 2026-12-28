import { FOODS_DB, FOOD_CATEGORIES } from '../data/foods.js';
import {
  parseQueryInput,
  resolveServing,
  computeMacros,
  searchLocalFoods,
  searchCloudFoods,
  calculateRecommendedGoals,
  round1
} from './nutrition.js';
import {
  getTodayKey,
  shiftDateKey,
  formatFriendlyDate,
  formatLongDate,
  getWeekStrip,
  getLastNDays,
  computeStreak,
  loadAllLogs,
  saveAllLogs,
  loadAllWater,
  saveAllWater,
  loadPantry,
  savePantry,
  loadCustomFoods,
  saveCustomFoods,
  loadGoals,
  saveGoals,
  loadTheme,
  saveTheme,
  loadWorkouts,
  loadActiveWorkout,
  loadCustomRoutines,
  loadCustomExercises,
  loadMeasurements,
  loadShoppingList,
  saveShoppingList,
  loadAthleteProfile,
  saveAthleteProfile,
  loadFastingState,
  saveFastingState,
  loadExerciseNotes,
  exportBackupData,
  importBackupData
} from './storage.js';
import {
  MEAL_META,
  getCategoryMeta,
  getQualityTags,
  MEAL_COMBOS,
  COMPARE_PRESETS,
  MACRO_SPLITS
} from './presets.js';
import {
  PANTRY_GROUPS,
  BASIC_PANTRY_PRESET,
  PANTRY_PRESETS,
  DIET_FILTERS,
  DIET_TAG_LABELS,
  resolvePantryText,
  generateRecipesForPantry
} from './recipes.js';
import {
  SHOPPING_CATEGORIES,
  buildShoppingListFromMeals,
  mergeShoppingItems,
  toggleShoppingItem,
  formatShoppingListText
} from './shopping.js';
import { createWorkoutController } from './workout-ui.js';
import { initNativeSelectSheets } from './select-sheet.js';
import {
  computeDailyNutritionScore,
  getTopNutrientContributors
} from './analytics.js';
import {
  FASTING_PROTOCOLS,
  getProtocolById,
  getFastingProgress,
  computeFastingStreak
} from './fasting.js';
import {
  APP_VERSION,
  evaluateOtaManifest,
  fetchOtaManifest
} from './ota.js';

const MEAL_ORDER = ['desayuno', 'almuerzo', 'cena', 'snack'];
const MAIN_ARC_LEN = 263.9;
const MINI_RING_LEN = 2 * Math.PI * 26;
const SIDEBAR_STORAGE_KEY = 'macrovivo_sidebar_collapsed_v1';

function getDefaultMealForHour() {
  const h = new Date().getHours();
  if (h < 11) return 'desayuno';
  if (h < 16) return 'almuerzo';
  if (h < 19) return 'snack';
  return 'cena';
}

function loadSidebarCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

const state = {
  view: 'calc',
  dateKey: getTodayKey(),
  targetMeal: getDefaultMealForHour(),
  ringShowConsumed: false,
  sidebarCollapsed: loadSidebarCollapsed(),

  logs: loadAllLogs(),
  water: loadAllWater(),
  pantry: loadPantry(),
  customFoods: loadCustomFoods(),
  goals: loadGoals(),
  theme: loadTheme(),

  workouts: loadWorkouts(),
  activeWorkout: loadActiveWorkout(),
  customRoutines: loadCustomRoutines(),
  customExercises: loadCustomExercises(),
  measurements: loadMeasurements(),
  shoppingList: loadShoppingList(),
  athleteProfile: loadAthleteProfile(),
  fasting: loadFastingState(),
  exerciseNotes: loadExerciseNotes(),

  recipeMode: 'remaining',
  recipeMealFilter: 'all',
  recipeDietFilter: 'all',
  pantryFilterQuery: '',
  recipeLimit: 12,
  pantryCollapsedGroups: new Set(),

  searchQuery: '',
  searchParsed: null,
  localResults: [],
  cloudResults: [],
  cloudLoading: false,
  cloudError: null,
  highlightIndex: -1,
  cloudAbort: null,
  cloudDebounce: null,

  inspector: null,

  catalogQuery: '',
  catalogCat: 'all',
  catalogSmart: null,
  catalogSort: 'default',

  compareA: { food: FOODS_DB.find(f => f.id === 'pechuga-pollo-cocida') || FOODS_DB[0], grams: 150 },
  compareB: { food: FOODS_DB.find(f => f.id === 'salmon-cocido') || FOODS_DB[1], grams: 150 }
};

let workoutUi = null;
let selectSheetCtrl = null;

const $ = id => document.getElementById(id);

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtNum(n) {
  return Math.round(Number(n) || 0).toLocaleString('es-PE');
}

function fmtGrams(n) {
  const r = round1(n);
  return Number.isInteger(r) ? `${r}` : r.toFixed(1);
}

const SVG_CHECK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const SVG_CHEVRON = '<svg class="details-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const SVG_CLOSE = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
const SVG_MINUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
const SVG_PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

function triggerHaptic(ms = 10) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported or blocked haptics
  }
}

function pulseElement(el) {
  if (!el) return;
  el.classList.remove('goal-pulse');
  void el.offsetWidth;
  el.classList.add('goal-pulse');
}

function isNativeAndroid() {
  return Boolean(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.());
}

let toastTimer = null;
let toastActionHandler = null;

function hideToast() {
  const el = $('toast');
  if (!el) return;
  el.classList.remove('show');
  toastActionHandler = null;
}

function showToast(message, opts = {}) {
  const el = $('toast');
  const msgEl = $('toast-msg');
  const actBtn = $('toast-action');
  if (!el || !msgEl) return;

  msgEl.textContent = message;
  toastActionHandler = typeof opts.onAction === 'function' ? opts.onAction : null;
  if (actBtn) {
    if (opts.actionLabel && toastActionHandler) {
      actBtn.textContent = opts.actionLabel;
      actBtn.hidden = false;
    } else {
      actBtn.hidden = true;
      actBtn.textContent = '';
    }
  }

  el.classList.add('show');
  clearTimeout(toastTimer);
  const duration = opts.duration || (toastActionHandler ? 4800 : 2600);
  toastTimer = setTimeout(hideToast, duration);
}

function syncOnlineStatus() {
  const pill = $('offline-pill');
  if (!pill) return;
  pill.hidden = navigator.onLine !== false;
}

function getDayTotals(dateKey) {
  const entries = state.logs[dateKey] || [];
  return entries.reduce((acc, entry) => {
    const m = computeMacros(entry.food, entry.grams);
    acc.kcal += m.kcal;
    acc.p += m.p;
    acc.c += m.c;
    acc.f += m.f;
    acc.fiber += m.fiber;
    acc.sugar += m.sugar;
    return acc;
  }, { kcal: 0, p: 0, c: 0, f: 0, fiber: 0, sugar: 0 });
}

// Theme, desktop sidebar collapse, mobile drawer, and view routing

function syncNativeStatusBar() {
  const metaTheme = $('meta-theme-color');
  const barColor = '#113B28';
  if (metaTheme) metaTheme.setAttribute('content', barColor);
  try {
    const sb = window.Capacitor?.Plugins?.StatusBar;
    if (sb) {
      sb.setBackgroundColor?.({ color: barColor }).catch(() => {});
      sb.setStyle?.({ style: 'DARK' }).catch(() => {});
    }
  } catch {
    // Ignore when running outside native shell
  }
}

function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  saveTheme(state.theme);

  const isDark = state.theme === 'dark';
  $('theme-icon-sun').toggleAttribute('hidden', !isDark);
  $('theme-icon-moon').toggleAttribute('hidden', isDark);
  $('theme-icon-sun-mob').toggleAttribute('hidden', !isDark);
  $('theme-icon-moon-mob').toggleAttribute('hidden', isDark);
  $('theme-toggle-label').textContent = isDark ? 'Modo claro' : 'Modo oscuro';
  syncNativeStatusBar();
}

function applySidebarCollapsed(collapsed) {
  state.sidebarCollapsed = Boolean(collapsed);
  $('app-shell').classList.toggle('sidebar-collapsed', state.sidebarCollapsed);
  const btn = $('sidebar-collapse-btn');
  if (btn) {
    btn.setAttribute('aria-expanded', state.sidebarCollapsed ? 'false' : 'true');
    const lbl = state.sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral';
    btn.setAttribute('aria-label', lbl);
    btn.setAttribute('title', lbl);
  }
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, state.sidebarCollapsed ? '1' : '0');
  } catch {
    // Ignore restricted storage mode
  }
}

function syncOverlayScrollLock() {
  const hasOpenDialog = Boolean(document.querySelector('[role="dialog"]:not([hidden])'));
  document.body.classList.toggle('modal-open', hasOpenDialog);
}

function openMobileDrawer() {
  closeSearchDropdown();
  const drawer = $('mobile-nav-drawer');
  const trigger = $('mobile-menu-open-btn');
  drawer.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
  syncOverlayScrollLock();
  $('mobile-menu-close-btn').focus();
}

function closeMobileDrawer(restoreFocus = true) {
  const drawer = $('mobile-nav-drawer');
  if (drawer.hidden) return;
  drawer.hidden = true;
  const trigger = $('mobile-menu-open-btn');
  trigger.setAttribute('aria-expanded', 'false');
  syncOverlayScrollLock();
  if (restoreFocus) trigger.focus();
}

function openBatchModal() {
  hideToast();
  closeMobileDrawer(false);
  closeSearchDropdown();
  $('batch-modal').hidden = false;
  syncOverlayScrollLock();
  $('batch-textarea').focus();
}

function closeBatchModal(restoreFocus = true) {
  const modal = $('batch-modal');
  if (modal.hidden) return;
  modal.hidden = true;
  syncOverlayScrollLock();
  if (restoreFocus) $('open-batch-btn')?.focus();
}

function switchView(viewName) {
  closeSearchDropdown();
  const dropA = $('compare-drop-a');
  const dropB = $('compare-drop-b');
  if (dropA) dropA.hidden = true;
  if (dropB) dropB.hidden = true;

  state.view = viewName;
  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.setAttribute('aria-selected', btn.dataset.view === viewName ? 'true' : 'false');
  });
  document.querySelectorAll('.view-panel').forEach(panel => {
    panel.hidden = panel.id !== `view-${viewName}`;
  });

  if (viewName === 'calc') workoutUi?.renderDiaryTrainingCard();
  if (viewName === 'recipes') renderRecipesView();
  if (viewName === 'explore') renderCatalog();
  if (viewName === 'compare') renderCompare();
  if (viewName === 'custom') renderCustomFoods();
  if (viewName === 'workout') workoutUi?.renderWorkoutView();
  if (viewName === 'symmetry') workoutUi?.renderSymmetryView();
  if (viewName === 'goals') {
    syncGoalsForm();
    renderMacroSplitPresets();
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function setTargetMeal(mealId) {
  if (!MEAL_META[mealId]) return;
  state.targetMeal = mealId;
  $('search-target-pill').textContent = `En: ${MEAL_META[mealId].label}`;
  $('batch-meal-select').value = mealId;
}

// Hero ledger board: 7-day strip, calorie arc, and macro rings

function renderWeekStrip() {
  const days = getWeekStrip(state.dateKey);
  const strip = $('week-strip');
  strip.innerHTML = `
    <button type="button" class="week-nav-btn" data-week-shift="-7" aria-label="Semana anterior">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
    </button>
    ${days.map(d => {
      const isActive = d.key === state.dateKey;
      const hasLog = (state.logs[d.key]?.length || 0) > 0;
      return `
        <button type="button" class="week-day-btn${isActive ? ' active' : ''}${hasLog ? ' has-log' : ''}" data-day-key="${d.key}" aria-label="${formatLongDate(d.key)}" aria-pressed="${isActive}">
          <span class="week-day-letter">${d.letter}</span>
          <span class="week-day-num tabular">${d.dayNum}</span>
          <span class="week-day-dot" aria-hidden="true"></span>
        </button>
      `;
    }).join('')}
    <button type="button" class="week-nav-btn" data-week-shift="7" aria-label="Semana siguiente">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
    </button>
  `;
}

function renderHeroEnergy(totals) {
  const g = state.goals;
  const kcal = Math.round(totals.kcal);
  const remaining = g.kcal - kcal;
  const isOver = remaining < 0;

  $('hero-long-date').textContent = formatLongDate(state.dateKey);
  $('current-date-label').textContent = formatFriendlyDate(state.dateKey);
  $('date-picker-input').value = state.dateKey;
  renderWeekStrip();

  const kcalRatio = g.kcal > 0 ? Math.min(1, kcal / g.kcal) : 0;
  const arcOffset = MAIN_ARC_LEN * (1 - kcalRatio);
  const arcEl = $('main-kcal-arc');
  arcEl.setAttribute('stroke-dashoffset', `${arcOffset.toFixed(1)}`);
  arcEl.classList.toggle('over', isOver);

  $('hero-consumed-val').textContent = fmtNum(kcal);
  $('goal-kcal-display').textContent = fmtNum(g.kcal);
  $('calorie-ring-toggle').setAttribute('aria-pressed', state.ringShowConsumed ? 'true' : 'false');

  if (state.ringShowConsumed) {
    $('main-ring-val').textContent = fmtNum(kcal);
    $('main-ring-lbl').textContent = 'kcal consumidas';
  } else if (isOver) {
    $('main-ring-val').textContent = `+${fmtNum(Math.abs(remaining))}`;
    $('main-ring-lbl').textContent = 'kcal sobre meta';
  } else {
    $('main-ring-val').textContent = fmtNum(remaining);
    $('main-ring-lbl').textContent = 'kcal restantes';
  }

  const updateMacroRing = (key, val, goalVal) => {
    const pct = goalVal > 0 ? Math.round((val / goalVal) * 100) : 0;
    const capped = Math.min(1, goalVal > 0 ? val / goalVal : 0);
    $(`ring-${key}`).setAttribute('stroke-dashoffset', `${(MINI_RING_LEN * (1 - capped)).toFixed(1)}`);
    $(`ring-${key}-pct`).textContent = `${pct}%`;
    $(`total-${key}`).textContent = `${fmtGrams(val)}g`;
    $(`goal-${key}-lbl`).textContent = `${goalVal}g`;
  };

  updateMacroRing('p', totals.p, g.p);
  updateMacroRing('c', totals.c, g.c);
  updateMacroRing('f', totals.f, g.f);

  $('total-fiber').textContent = `${fmtGrams(totals.fiber)} g`;
  $('total-sugar').textContent = `${fmtGrams(totals.sugar)} g`;

  const waterMl = state.water[state.dateKey] || 0;
  const waterGoal = g.waterMl || 2000;
  $('hero-water-val').textContent = `${(waterMl / 1000).toFixed(2).replace(/\.00$/, '')} / ${(waterGoal / 1000).toFixed(1)} L`;

  const streak = computeStreak(state.logs);
  const streakTxt = streak === 1 ? '1 día' : `${streak} días`;
  $('sidebar-streak').textContent = `Racha: ${streakTxt}`;
  $('mob-streak-badge').textContent = streakTxt;

  const todayTotals = getDayTotals(getTodayKey());
  const todayPct = g.kcal > 0 ? Math.min(100, Math.round((todayTotals.kcal / g.kcal) * 100)) : 0;
  $('sidebar-mini-kcal').innerHTML = `${fmtNum(todayTotals.kcal)} <span>/ ${fmtNum(g.kcal)} kcal</span>`;
  $('sidebar-mini-bar').style.width = `${todayPct}%`;
}

// Quick one-tap combos

function renderCombosRail() {
  const rail = $('combos-rail');
  rail.innerHTML = MEAL_COMBOS.map(combo => {
    let kcal = 0, p = 0, c = 0, f = 0;
    for (const item of combo.items) {
      const food = FOODS_DB.find(x => x.id === item.id);
      if (!food) continue;
      const m = computeMacros(food, item.grams);
      kcal += m.kcal; p += m.p; c += m.c; f += m.f;
    }
    return `
      <button type="button" class="combo-card" data-combo-id="${combo.id}">
        <div>
          <div class="combo-top">
            <span class="combo-title">${escapeHtml(combo.title)}</span>
            <span class="combo-plus" aria-hidden="true">+</span>
          </div>
          <div class="combo-sub">${escapeHtml(combo.subtitle)}</div>
        </div>
        <div class="combo-macros tabular">
          <span>${fmtNum(kcal)} kcal</span>
          <span class="macro-pill-inline p">P ${Math.round(p)}g</span>
          <span class="macro-pill-inline c">C ${Math.round(c)}g</span>
          <span class="macro-pill-inline f">G ${Math.round(f)}g</span>
        </div>
      </button>
    `;
  }).join('');
}

function applyCombo(comboId) {
  const combo = MEAL_COMBOS.find(c => c.id === comboId);
  if (!combo) return;
  for (const item of combo.items) {
    const food = FOODS_DB.find(x => x.id === item.id);
    if (food) addEntryToDay(food, item.grams, combo.meal, true);
  }
  saveAllLogs(state.logs);
  renderDayWorkspace();
  showToast(`Combo "${combo.title}" agregado a ${MEAL_META[combo.meal].label}`);
}

// Food search: local instant index + Open Food Facts cloud lookup with error/retry state

function getCombinedResults() {
  return [...state.localResults, ...state.cloudResults];
}

async function runCloudSearch(rawVal) {
  if (state.cloudAbort) {
    state.cloudAbort.abort();
    state.cloudAbort = null;
  }
  if (navigator.onLine === false) {
    state.cloudResults = [];
    state.cloudError = 'offline';
    state.cloudLoading = false;
    renderSearchResults();
    return;
  }
  const controller = new AbortController();
  state.cloudAbort = controller;
  state.cloudLoading = true;
  state.cloudError = null;
  renderSearchResults();

  const { items, error } = await searchCloudFoods(rawVal, controller.signal);
  if (controller.signal.aborted || state.inspector || state.searchQuery !== rawVal) return;

  state.cloudResults = items;
  state.cloudError = error;
  state.cloudLoading = false;
  if (state.highlightIndex === -1 && items.length > 0) {
    state.highlightIndex = 0;
  }
  renderSearchResults();
}

function handleSearchInput(rawVal) {
  state.searchQuery = rawVal;
  $('search-clear-btn').hidden = !rawVal.trim();

  clearTimeout(state.cloudDebounce);
  if (state.cloudAbort) {
    state.cloudAbort.abort();
    state.cloudAbort = null;
  }

  if (!rawVal.trim()) {
    state.localResults = [];
    state.cloudResults = [];
    state.cloudLoading = false;
    state.cloudError = null;
    state.highlightIndex = -1;
    $('search-results-panel').hidden = true;
    return;
  }

  const { parsed, results } = searchLocalFoods(rawVal, state.customFoods, 'all', 10);
  state.searchParsed = parsed;
  state.localResults = results;
  state.cloudResults = [];
  state.cloudError = null;
  state.highlightIndex = results.length > 0 ? 0 : -1;

  const queryForCloud = parsed.isBarcode ? parsed.barcode : parsed.foodQuery;
  state.cloudLoading = queryForCloud.length >= 2 && navigator.onLine !== false;
  if (queryForCloud.length >= 2 && navigator.onLine === false) {
    state.cloudError = 'offline';
  }
  renderSearchResults();

  if (queryForCloud.length >= 2 && navigator.onLine !== false) {
    state.cloudDebounce = setTimeout(() => {
      if (state.inspector || document.activeElement !== $('food-search-input')) return;
      runCloudSearch(rawVal);
    }, 340);
  }
}

function renderSearchResultRow(food, flatIndex) {
  const serving = resolveServing(food, state.searchParsed);
  const macros = computeMacros(food, serving.grams);
  const unitHint = serving.unitLabel === 'g' || serving.unitLabel === 'ml'
    ? `${fmtGrams(serving.grams)} ${serving.unitLabel}`
    : `${serving.qty} ${serving.unitLabel} (${fmtGrams(serving.grams)} g)`;

  const catLabel = getCategoryMeta(food.cat).label;
  const sourceBadge = food.source === 'cloud'
    ? '<span class="source-tag cloud">Nube</span>'
    : food.source === 'custom'
      ? '<span class="source-tag custom">Tuyo</span>'
      : `<span class="cat-text-tag">${escapeHtml(catLabel)}</span>`;

  const qTags = getQualityTags(food).slice(0, 1)
    .map(t => `<span class="q-tag ${t.cls}">${t.label}</span>`).join('');

  const highlightedClass = flatIndex === state.highlightIndex ? ' highlighted' : '';

  return `
    <div class="result-item${highlightedClass}" role="option" aria-selected="${flatIndex === state.highlightIndex}">
      <button type="button" class="result-inspect-btn" data-action="inspect" data-result-idx="${flatIndex}">
        <span class="result-title-row">
          <span class="result-name">${escapeHtml(food.name)}</span>
          ${sourceBadge}${qTags}
        </span>
        <span class="result-meta tabular">
          <span>${escapeHtml(unitHint)}</span>
          <span class="macro-pill-inline p">P ${fmtGrams(macros.p)}g</span>
          <span class="macro-pill-inline c">C ${fmtGrams(macros.c)}g</span>
          <span class="macro-pill-inline f">G ${fmtGrams(macros.f)}g</span>
        </span>
      </button>
      <div class="result-actions">
        <span class="result-kcal tabular">${fmtNum(macros.kcal)} kcal</span>
        <button type="button" class="quick-add-btn" data-action="quick-add" data-result-idx="${flatIndex}">+ Agregar</button>
      </div>
    </div>
  `;
}

function renderSearchResults() {
  const panel = $('search-results-panel');
  if (!state.searchQuery.trim()) {
    panel.hidden = true;
    return;
  }

  let html = '';
  let idx = 0;

  if (state.localResults.length > 0) {
    const n = state.localResults.length;
    html += `<div class="results-section-head"><span>Base verificada (instantáneo)</span><span>${n} ${n === 1 ? 'resultado' : 'resultados'}</span></div>`;
    for (const food of state.localResults) {
      html += renderSearchResultRow(food, idx++);
    }
  }

  if (state.cloudLoading) {
    html += `
      <div class="results-section-head"><span>Open Food Facts (nube)</span></div>
      <div class="cloud-loading"><span class="spinner" aria-hidden="true"></span> Buscando marcas y productos en Open Food Facts...</div>
    `;
  } else if (state.cloudError) {
    const offlineMsg = state.cloudError === 'offline'
      ? 'Sin conexión a internet. Tu catálogo local (205 alimentos) y 70 recetas siguen activos.'
      : 'No pudimos consultar la nube. Revisa tu conexión o usa la base local.';
    html += `
      <div class="results-section-head"><span>Open Food Facts (nube)</span></div>
      <div class="cloud-error-state" role="alert">
        <span>${offlineMsg}</span>
        <button type="button" class="btn-secondary" id="cloud-retry-btn">Reintentar</button>
      </div>
    `;
  } else if (state.cloudResults.length > 0) {
    const n = state.cloudResults.length;
    html += `<div class="results-section-head"><span>Open Food Facts (nube)</span><span>${n} ${n === 1 ? 'producto' : 'productos'}</span></div>`;
    for (const food of state.cloudResults) {
      html += renderSearchResultRow(food, idx++);
    }
  }

  if (!html) {
    html = `
      <div class="search-empty-state">
        No encontramos coincidencias para "${escapeHtml(state.searchQuery)}". Prueba con otro término o
        <button type="button" class="link-btn" id="empty-create-custom-btn">créalo en Mis alimentos</button>.
      </div>
    `;
  }

  panel.innerHTML = html;
  panel.hidden = false;
}

function closeSearchDropdown() {
  clearTimeout(state.cloudDebounce);
  if (state.cloudAbort) {
    state.cloudAbort.abort();
    state.cloudAbort = null;
  }
  state.cloudLoading = false;
  $('search-results-panel').hidden = true;
  state.highlightIndex = -1;
}

// Food inspector sheet

function openInspector(food, parsedInput = null, forcedMeal = null) {
  const serving = resolveServing(food, parsedInput);
  state.inspector = {
    food,
    qty: serving.qty,
    unitLabel: serving.unitLabel,
    unitGrams: serving.unitGrams,
    grams: serving.grams,
    meal: forcedMeal || state.targetMeal
  };
  closeSearchDropdown();
  $('food-search-input').blur();
  renderInspector();
  $('inspector-card').hidden = false;
  $('inspector-card').scrollIntoView({ behavior: 'auto', block: 'nearest' });
}

function renderInspector() {
  const ins = state.inspector;
  if (!ins) return;

  const { food, qty, unitLabel, grams, meal } = ins;
  const macros = computeMacros(food, grams);
  const g = state.goals;
  const catMeta = getCategoryMeta(food.cat);

  $('inspector-name').textContent = food.name;

  const sourceLabel = food.source === 'cloud'
    ? 'Nube · Open Food Facts'
    : food.source === 'custom'
      ? 'Personalizado'
      : 'Verificado';
  const tagsHtml = getQualityTags(food)
    .map(t => `<span class="q-tag ${t.cls}">${t.label}</span>`).join('');
  $('inspector-badges').innerHTML = `
    <span class="cat-text-tag">${escapeHtml(catMeta.label)}</span>
    <span class="source-tag ${food.source || 'local'}">${sourceLabel}</span>
    ${tagsHtml}
  `;

  const baseLabel = food.liquid ? 'ml' : 'g';
  $('inspector-qty-input').value = Number.isInteger(round1(qty)) ? round1(qty) : round1(qty);
  $('inspector-unit-label').textContent = unitLabel;
  $('inspector-grams-readout').textContent = `${fmtGrams(grams)} ${baseLabel}`;

  const slider = $('inspector-slider');
  const maxSlider = Math.max(500, Math.ceil(grams / 50) * 50);
  slider.max = String(maxSlider);
  slider.value = String(Math.round(grams));

  const presets = [
    { label: `100 ${baseLabel}`, qty: 100, unitLabel: baseLabel, unitGrams: 1 },
    { label: `150 ${baseLabel}`, qty: 150, unitLabel: baseLabel, unitGrams: 1 },
    { label: `200 ${baseLabel}`, qty: 200, unitLabel: baseLabel, unitGrams: 1 },
    ...(food.units || []).map(u => ({
      label: `${/^\d/.test(u.label) ? u.label : `1 ${u.label}`} (${u.g}${baseLabel})`,
      qty: 1,
      unitLabel: u.label,
      unitGrams: u.g
    }))
  ];

  $('inspector-unit-presets').innerHTML = presets.map((p, i) => {
    const isActive = p.unitLabel === unitLabel && Math.abs(p.unitGrams * p.qty - grams) < 0.25;
    return `<button type="button" class="unit-pill${isActive ? ' active' : ''}" data-preset-idx="${i}">${escapeHtml(p.label)}</button>`;
  }).join('');
  $('inspector-unit-presets')._presets = presets;

  document.querySelectorAll('[data-ins-meal]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.insMeal === meal);
  });
  $('inspector-add-label').textContent = `Agregar a ${MEAL_META[meal].label}`;

  $('ins-kcal').textContent = fmtNum(macros.kcal);
  $('ins-p').textContent = `${fmtGrams(macros.p)}g`;
  $('ins-c').textContent = `${fmtGrams(macros.c)}g`;
  $('ins-f').textContent = `${fmtGrams(macros.f)}g`;

  $('ins-kcal-goal').textContent = `${g.kcal > 0 ? Math.round((macros.kcal / g.kcal) * 100) : 0}%`;
  $('ins-p-goal').textContent = `${g.p > 0 ? Math.round((macros.p / g.p) * 100) : 0}%`;
  $('ins-c-goal').textContent = `${g.c > 0 ? Math.round((macros.c / g.c) * 100) : 0}%`;
  $('ins-f-goal').textContent = `${g.f > 0 ? Math.round((macros.f / g.f) * 100) : 0}%`;

  $('ins-bar-p').style.width = `${macros.pctP}%`;
  $('ins-bar-c').style.width = `${macros.pctC}%`;
  $('ins-bar-f').style.width = `${macros.pctF}%`;

  $('inspector-extras').innerHTML = `
    <span><strong>Fibra:</strong> ${fmtGrams(macros.fiber)} g</span>
    <span><strong>Azúcares:</strong> ${fmtGrams(macros.sugar)} g</span>
    <span><strong>Reparto:</strong> ${macros.pctP}% P · ${macros.pctC}% C · ${macros.pctF}% G</span>
  `;

  $('inspector-base-ref').textContent = `Ref. 100 ${baseLabel}: ${food.kcal} kcal · P ${fmtGrams(food.p)}g · C ${fmtGrams(food.c)}g · G ${fmtGrams(food.f)}g`;
}

function updateInspectorQuantity(newQty) {
  if (!state.inspector) return;
  const safe = Math.max(0.1, Number(newQty) || 0.1);
  state.inspector.qty = round1(safe);
  state.inspector.grams = round1(safe * state.inspector.unitGrams);
  renderInspector();
}

// Meal cards (Desayuno, Almuerzo, Cena, Snacks)

function getDayEntries(dateKey = state.dateKey) {
  return state.logs[dateKey] || [];
}

function addEntryToDay(food, grams, meal, skipRender = false) {
  const safeGrams = Math.max(1, round1(grams));
  const targetMeal = meal || state.targetMeal || getDefaultMealForHour();
  const list = [...getDayEntries()];
  list.push({
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    food: {
      id: food.id,
      name: food.name,
      cat: food.cat || 'platos',
      kcal: food.kcal,
      p: food.p,
      c: food.c,
      f: food.f,
      fiber: food.fiber || 0,
      sugar: food.sugar || 0,
      liquid: !!food.liquid,
      source: food.source || 'local',
      units: food.units || []
    },
    grams: safeGrams,
    meal: targetMeal
  });
  state.logs[state.dateKey] = list;
  if (!skipRender) {
    saveAllLogs(state.logs);
    renderDayWorkspace();
    triggerHaptic(10);
  }
}

function updateEntryGrams(uid, newGrams) {
  const item = getDayEntries().find(e => e.uid === uid);
  if (!item) return;
  item.grams = Math.max(1, round1(newGrams));
  saveAllLogs(state.logs);
  renderDayWorkspace();
}

function removeEntry(uid) {
  const targetDate = state.dateKey;
  const prevEntries = [...getDayEntries(targetDate)];
  const removed = prevEntries.find(e => e.uid === uid);
  if (!removed) return;

  state.logs[targetDate] = prevEntries.filter(e => e.uid !== uid);
  saveAllLogs(state.logs);
  renderDayWorkspace();
  triggerHaptic(10);
  showToast(`Eliminado: ${removed.food.name}`, {
    actionLabel: 'Deshacer',
    onAction: () => {
      state.logs[targetDate] = prevEntries;
      saveAllLogs(state.logs);
      renderDayWorkspace();
      triggerHaptic(12);
      showToast('Comida restaurada');
    }
  });
}

function renderMealCards() {
  const entries = getDayEntries();
  const container = $('meals-container');

  container.innerHTML = MEAL_ORDER.map(mealId => {
    const meta = MEAL_META[mealId];
    const items = entries.filter(e => e.meal === mealId);
    const suggestedKcal = Math.round(state.goals.kcal * meta.share);

    let subKcal = 0, subP = 0, subC = 0, subF = 0;
    for (const e of items) {
      const m = computeMacros(e.food, e.grams);
      subKcal += m.kcal; subP += m.p; subC += m.c; subF += m.f;
    }

    const subLine = items.length > 0
      ? `<span>${items.length} ${items.length === 1 ? 'alimento' : 'alimentos'}</span>
         <span class="macro-pill-inline p">P ${fmtGrams(subP)}g</span>
         <span class="macro-pill-inline c">C ${fmtGrams(subC)}g</span>
         <span class="macro-pill-inline f">G ${fmtGrams(subF)}g</span>`
      : `<span>Sugerido ~${fmtNum(suggestedKcal)} kcal · Toca + para agregar</span>`;

    const itemsHtml = items.length > 0 ? `
      <div class="meal-items-list">
        ${items.map(entry => {
          const m = computeMacros(entry.food, entry.grams);
          const u = entry.food.liquid ? 'ml' : 'g';
          const safeName = escapeHtml(entry.food.name);
          return `
            <div class="meal-food-row" data-uid="${entry.uid}">
              <button type="button" class="meal-food-btn" data-entry-action="inspect" data-uid="${entry.uid}" aria-label="Ver detalles de ${safeName}">
                <span class="entry-name">${safeName}</span>
                <span class="entry-macros-row tabular">
                  <span class="entry-kcal">${fmtNum(m.kcal)} kcal</span>
                  <span class="macro-pill-inline p">P ${fmtGrams(m.p)}g</span>
                  <span class="macro-pill-inline c">C ${fmtGrams(m.c)}g</span>
                  <span class="macro-pill-inline f">G ${fmtGrams(m.f)}g</span>
                </span>
              </button>
              <div class="entry-controls">
                <div class="entry-gram-box">
                  <button type="button" class="entry-gram-btn" data-entry-action="dec" data-uid="${entry.uid}" aria-label="Restar 10 ${u} a ${safeName}">${SVG_MINUS}</button>
                  <label class="entry-gram-label">
                    <span class="sr-only">Cantidad de ${safeName}</span>
                    <input type="number" class="entry-gram-input tabular" data-entry-action="input" data-uid="${entry.uid}" value="${fmtGrams(entry.grams)}" min="1" step="any" />
                    <span class="entry-unit-suffix">${u}</span>
                  </label>
                  <button type="button" class="entry-gram-btn" data-entry-action="inc" data-uid="${entry.uid}" aria-label="Sumar 10 ${u} a ${safeName}">${SVG_PLUS}</button>
                </div>
                <button type="button" class="entry-remove-btn" data-entry-action="remove" data-uid="${entry.uid}" aria-label="Eliminar ${safeName}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    return `
      <section class="meal-card" data-meal-section="${mealId}">
        <div class="meal-card-head">
          <div class="meal-head-left">
            <span class="meal-icon-inline ${meta.tint}" aria-hidden="true">${meta.icon}</span>
            <div class="meal-title-wrap">
              <h2 class="meal-title">${meta.label}</h2>
              <div class="meal-sub-line tabular">${subLine}</div>
            </div>
          </div>
          <div class="meal-head-right">
            <span class="meal-kcal-badge tabular">${items.length > 0 ? `${fmtNum(subKcal)} kcal` : '0 kcal'}</span>
            <button type="button" class="meal-add-circle" data-meal-add="${mealId}" title="Agregar a ${meta.label}" aria-label="Agregar comida a ${meta.label}">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            </button>
          </div>
        </div>
        ${itemsHtml}
      </section>
    `;
  }).join('');
}

// Right column widgets: hydration, 7-day trend, and macro balance

function renderWaterWidget() {
  const currentMl = state.water[state.dateKey] || 0;
  const goalMl = state.goals.waterMl || 2000;
  const totalGlasses = Math.max(4, Math.min(12, Math.round(goalMl / 250)));
  const filledGlasses = Math.round(currentMl / 250);

  $('water-badge').textContent = `${fmtNum(currentMl)} / ${fmtNum(goalMl)} ml`;
  const grid = $('water-glasses-grid');

  let html = '';
  for (let i = 1; i <= totalGlasses; i++) {
    const filled = i <= filledGlasses;
    html += `
      <button type="button" class="water-glass-btn${filled ? ' filled' : ''}" data-glass="${i}" title="${i * 250} ml" aria-label="Vaso ${i} (${i * 250} ml)" aria-pressed="${filled}">
        <span class="water-glass-fill"></span>
      </button>
    `;
  }
  grid.innerHTML = html;
}

function setWaterMl(newMl) {
  const prevMl = state.water[state.dateKey] || 0;
  const goalMl = state.goals.waterMl || 2000;
  const clamped = Math.max(0, Math.min(8000, Math.round(newMl)));
  state.water[state.dateKey] = clamped;
  saveAllWater(state.water);
  renderWaterWidget();
  renderHeroEnergy(getDayTotals(state.dateKey));
  triggerHaptic(8);

  if (prevMl < goalMl && clamped >= goalMl) {
    pulseElement($('water-badge'));
    triggerHaptic(18);
    showToast(`Meta de hidratación alcanzada (${fmtNum(goalMl)} ml)`);
  }
}

function renderSevenDayTrend() {
  const days = getLastNDays(state.dateKey, 7);
  const goal = state.goals.kcal || 2100;

  const series = days.map(d => ({
    ...d,
    kcal: Math.round(getDayTotals(d.key).kcal)
  }));

  const loggedDays = series.filter(s => s.kcal > 0);
  const avg = loggedDays.length > 0
    ? Math.round(loggedDays.reduce((a, b) => a + b.kcal, 0) / loggedDays.length)
    : 0;
  $('trend-avg-badge').textContent = `Prom: ${fmtNum(avg)} kcal`;

  const maxKcal = Math.max(goal * 1.15, ...series.map(s => s.kcal), 1000);
  const goalBottomPct = Math.min(92, Math.round((goal / maxKcal) * 100));

  $('trend-chart-wrap').innerHTML = `
    <div style="position:relative; height:126px;">
      <div class="trend-goal-line" style="bottom: ${Math.round(goalBottomPct * 0.78 + 26)}px;">
        <span class="trend-goal-tag tabular">Meta ${fmtNum(goal)}</span>
      </div>
      <div class="trend-bars">
        ${series.map(s => {
          const hPct = s.kcal > 0 ? Math.max(8, Math.round((s.kcal / maxKcal) * 100)) : 4;
          const isActive = s.key === state.dateKey;
          const isOver = s.kcal > goal * 1.05;
          const cls = `trend-col${s.kcal > 0 ? ' has-data' : ''}${isActive ? ' active' : ''}${isOver ? ' over' : ''}`;
          return `
            <button type="button" class="${cls}" data-trend-day="${s.key}" title="${s.shortLabel} ${s.dayNum}: ${fmtNum(s.kcal)} kcal" aria-label="${s.shortLabel} ${s.dayNum}: ${fmtNum(s.kcal)} calorías">
              <span class="trend-bar-track">
                <span class="trend-bar-fill" style="height: ${hPct}%;"></span>
              </span>
              <span class="trend-day-lbl">${s.shortLabel}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

let fastingTickTimer = null;

function ensureFastingClockLoop() {
  if (fastingTickTimer) {
    clearInterval(fastingTickTimer);
    fastingTickTimer = null;
  }
  if (!state.fasting?.activeSession) return;
  fastingTickTimer = setInterval(() => {
    if (!state.fasting?.activeSession) {
      clearInterval(fastingTickTimer);
      fastingTickTimer = null;
      return;
    }
    if (state.view === 'calc') updateFastingLiveDom();
  }, 1000);
}

function updateFastingLiveDom() {
  const session = state.fasting?.activeSession;
  if (!session) return;
  const prog = getFastingProgress(session, Date.now());
  const elapsedEl = $('fasting-elapsed-val');
  const remEl = $('fasting-rem-val');
  const pctEl = $('fasting-pct-val');
  const stageEl = $('fasting-stage-label');
  const stageDetailEl = $('fasting-stage-detail');
  const ringEl = $('fasting-ring-arc');
  if (elapsedEl) elapsedEl.textContent = prog.elapsedLabel;
  if (remEl) remEl.textContent = prog.completed ? 'Meta cumplida' : `Faltan ${prog.remainingLabel}`;
  if (pctEl) pctEl.textContent = `${prog.pct}%`;
  if (stageEl) stageEl.textContent = prog.stage.label;
  if (stageDetailEl) stageDetailEl.textContent = prog.stage.detail;
  if (ringEl) {
    const circ = 2 * Math.PI * 36;
    ringEl.style.strokeDashoffset = String(circ * (1 - prog.pct / 100));
  }
}

function renderFastingWidget() {
  const body = $('fasting-widget-body');
  const badge = $('fasting-streak-badge');
  if (!body) return;

  const fasting = state.fasting || { protocolId: '16:8', activeSession: null, history: [] };
  const streak = computeFastingStreak(fasting.history);
  const completedTotal = (fasting.history || []).filter(h => h.completed).length;
  if (badge) {
    badge.textContent = streak > 1
      ? `Racha ${streak} · ${completedTotal} total`
      : `${completedTotal} ${completedTotal === 1 ? 'completado' : 'completados'}`;
  }

  const proto = getProtocolById(fasting.protocolId);
  const active = fasting.activeSession;
  const prog = getFastingProgress(active, Date.now());
  const circ = 2 * Math.PI * 36;
  const dashOffset = active ? circ * (1 - prog.pct / 100) : circ;

  body.innerHTML = `
    <div class="fasting-proto-rail" role="group" aria-label="Protocolos de ayuno intermitente">
      ${FASTING_PROTOCOLS.map(p => `
        <button type="button" class="fasting-proto-chip${p.id === proto.id ? ' is-active' : ''}" data-fast-proto="${p.id}" aria-pressed="${p.id === proto.id}"${active ? ' disabled' : ''}>${p.label}</button>
      `).join('')}
    </div>

    <div class="fasting-main-row">
      <div class="fasting-ring-box" aria-hidden="true">
        <svg viewBox="0 0 88 88" width="84" height="84">
          <circle cx="44" cy="44" r="36" fill="none" stroke="var(--surface-muted)" stroke-width="7"></circle>
          <circle id="fasting-ring-arc" cx="44" cy="44" r="36" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" transform="rotate(-90 44 44)"></circle>
        </svg>
        <span class="fasting-ring-pct tabular" id="fasting-pct-val">${active ? `${prog.pct}%` : `${proto.fastHours}h`}</span>
      </div>

      <div class="fasting-copy">
        ${active ? `
          <div class="fasting-clock tabular" id="fasting-elapsed-val">${prog.elapsedLabel}</div>
          <div class="fasting-rem tabular" id="fasting-rem-val">${prog.completed ? 'Meta cumplida' : `Faltan ${prog.remainingLabel}`}</div>
          <div class="fasting-stage-pill" id="fasting-stage-label">${escapeHtml(prog.stage.label)}</div>
          <p class="fasting-stage-detail" id="fasting-stage-detail">${escapeHtml(prog.stage.detail)}</p>
        ` : `
          <div class="fasting-idle-title">Plan ${escapeHtml(proto.label)} (${proto.fastHours}h ayuno / ${proto.eatHours}h comida)</div>
          <p class="fasting-stage-detail">${escapeHtml(proto.summary)}. Inicia el contador tras tu última comida.</p>
        `}
      </div>
    </div>

    <div class="fasting-actions">
      ${active ? `
        <button type="button" class="btn-secondary btn-compact" id="fasting-finish-btn">Finalizar ayuno</button>
      ` : `
        <button type="button" class="btn-primary btn-compact" id="fasting-start-btn">Iniciar ayuno ${escapeHtml(proto.label)}</button>
      `}
    </div>
  `;

  ensureFastingClockLoop();
}

function openQuickMacroModal() {
  closeMobileDrawer(false);
  closeSearchDropdown();
  $('qm-name').value = '';
  $('qm-kcal').value = '';
  $('qm-p').value = '';
  $('qm-c').value = '';
  $('qm-f').value = '';
  const mealSel = $('qm-meal');
  if (mealSel) mealSel.value = state.targetMeal || getDefaultMealForHour();
  updateQuickMacroPreview();
  $('quick-macro-modal').hidden = false;
  syncOverlayScrollLock();
  if (window.matchMedia?.('(pointer: fine)').matches) $('qm-p')?.focus();
}

function closeQuickMacroModal(restoreFocus = false) {
  const modal = $('quick-macro-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  syncOverlayScrollLock();
  if (restoreFocus) $('open-quick-macro-btn')?.focus();
}

function updateQuickMacroPreview() {
  const p = Math.max(0, Math.min(400, Number($('qm-p')?.value) || 0));
  const c = Math.max(0, Math.min(600, Number($('qm-c')?.value) || 0));
  const f = Math.max(0, Math.min(300, Number($('qm-f')?.value) || 0));
  const rawKcal = Number($('qm-kcal')?.value);
  const autoKcal = Math.round(p * 4 + c * 4 + f * 9);
  const finalKcal = Number.isFinite(rawKcal) && rawKcal > 0 ? Math.min(5000, Math.round(rawKcal)) : autoKcal;
  const el = $('qm-live-preview');
  if (el) {
    el.textContent = `Total a registrar: ${fmtNum(finalKcal)} kcal · P ${fmtGrams(p)}g · C ${fmtGrams(c)}g · G ${fmtGrams(f)}g`;
  }
}

function renderBalanceAndCoach(totals) {
  const entries = getDayEntries();
  $('total-entries-badge').textContent = `${entries.length} ${entries.length === 1 ? 'alimento' : 'alimentos'}`;

  const waterMl = Number(state.water[state.dateKey]) || 0;
  const scoreRes = computeDailyNutritionScore({ totals, goals: state.goals, waterMl });
  const scoreWrap = $('daily-score-wrap');
  if (scoreWrap) {
    scoreWrap.innerHTML = `
      <div class="daily-score-row tabular">
        <div class="daily-score-badge score-grade-${scoreRes.score >= 85 ? 'high' : scoreRes.score >= 55 ? 'mid' : 'low'}">
          <strong>${scoreRes.score}</strong><span>/100</span>
        </div>
        <div class="daily-score-meta">
          <span class="daily-score-grade">${escapeHtml(scoreRes.grade)}</span>
          <span class="daily-score-sub">Kcal ${scoreRes.breakdown.kcalPts}/35 · Prot ${scoreRes.breakdown.proteinPts}/35 · Fibra ${scoreRes.breakdown.fiberPts}/15 · Agua ${scoreRes.breakdown.waterPts}/15</span>
        </div>
      </div>
    `;
  }

  const macroKcal = totals.p * 4 + totals.c * 4 + totals.f * 9;
  const pctP = macroKcal > 0 ? Math.round((totals.p * 4 / macroKcal) * 100) : 0;
  const pctC = macroKcal > 0 ? Math.round((totals.c * 4 / macroKcal) * 100) : 0;
  const pctF = macroKcal > 0 ? Math.max(0, 100 - pctP - pctC) : 0;

  $('day-bar-p').style.width = `${macroKcal > 0 ? pctP : 33}%`;
  $('day-bar-c').style.width = `${macroKcal > 0 ? pctC : 34}%`;
  $('day-bar-f').style.width = `${macroKcal > 0 ? pctF : 33}%`;

  $('day-pct-p').textContent = `${pctP}%`;
  $('day-pct-c').textContent = `${pctC}%`;
  $('day-pct-f').textContent = `${pctF}%`;

  const topWrap = $('top-contributors-wrap');
  if (topWrap) {
    const topProt = getTopNutrientContributors(entries, 'p', 3);
    if (topProt.length > 0) {
      topWrap.hidden = false;
      topWrap.innerHTML = `
        <div class="top-contrib-head">Principales fuentes de proteína hoy</div>
        <div class="top-contrib-list tabular">
          ${topProt.map(item => `
            <div class="top-contrib-row">
              <span class="top-contrib-name">${escapeHtml(item.name)}</span>
              <span class="top-contrib-val">${fmtGrams(item.value)} g (${item.sharePct}%)</span>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      topWrap.hidden = true;
      topWrap.innerHTML = '';
    }
  }

  const noteEl = $('coach-note');
  const g = state.goals;
  if (entries.length === 0) {
    noteEl.textContent = 'Busca cualquier comida arriba o toca uno de los combos rápidos para calcular tu balance al instante.';
  } else if (totals.kcal > g.kcal * 1.05) {
    noteEl.textContent = `Superaste tu meta por ${fmtNum(totals.kcal - g.kcal)} kcal. Puedes ajustar gramos directamente en cada alimento.`;
  } else if (totals.p >= g.p * 0.9) {
    noteEl.textContent = `Buen aporte proteico (${fmtGrams(totals.p)} g). Te quedan ${fmtNum(Math.max(0, g.kcal - totals.kcal))} kcal disponibles hoy.`;
  } else {
    const missingP = Math.max(0, Math.round(g.p - totals.p));
    noteEl.textContent = `Llevas ${fmtNum(totals.kcal)} kcal (${pctP}% proteína). Te faltan ~${missingP} g de proteína para llegar a tu meta.`;
  }
}

function renderDayWorkspace() {
  const totals = getDayTotals(state.dateKey);
  renderHeroEnergy(totals);
  renderMealCards();
  workoutUi?.renderDiaryTrainingCard();
  renderWaterWidget();
  renderFastingWidget();
  renderSevenDayTrend();
  renderBalanceAndCoach(totals);
}

// Nutrition catalog view

function renderCatalogCategories() {
  $('catalog-cat-pills').innerHTML = FOOD_CATEGORIES.map(c => `
    <button type="button" class="cat-pill${state.catalogCat === c.id ? ' active' : ''}" data-cat-id="${c.id}" aria-pressed="${state.catalogCat === c.id}">${escapeHtml(c.label)}</button>
  `).join('');
}

function renderCatalog() {
  renderCatalogCategories();
  document.querySelectorAll('[data-smart]').forEach(btn => {
    const active = state.catalogSmart === btn.dataset.smart;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  let list = [...state.customFoods.map(f => ({ ...f, source: 'custom' })), ...FOODS_DB.map(f => ({ ...f, source: 'local' }))];

  if (state.catalogCat !== 'all') {
    list = list.filter(f => f.cat === state.catalogCat);
  }
  if (state.catalogQuery.trim()) {
    const { results } = searchLocalFoods(state.catalogQuery, state.customFoods, state.catalogCat, 60);
    list = results;
  }

  if (state.catalogSmart === 'high-protein') list = list.filter(f => (f.p || 0) >= 15);
  else if (state.catalogSmart === 'low-kcal') list = list.filter(f => (f.kcal || 0) <= 100);
  else if (state.catalogSmart === 'high-fiber') list = list.filter(f => (f.fiber || 0) >= 4);
  else if (state.catalogSmart === 'low-carb') list = list.filter(f => (f.c || 0) <= 5);

  if (state.catalogSort === 'protein-desc') list.sort((a, b) => (b.p || 0) - (a.p || 0));
  else if (state.catalogSort === 'kcal-asc') list.sort((a, b) => (a.kcal || 0) - (b.kcal || 0));
  else if (state.catalogSort === 'fiber-desc') list.sort((a, b) => (b.fiber || 0) - (a.fiber || 0));
  else if (state.catalogSort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name, 'es'));

  const grid = $('catalog-grid');
  grid._items = list;

  if (list.length === 0) {
    grid.innerHTML = '<div class="panel-card search-empty-state" style="grid-column:1/-1;">No hay alimentos con esa combinación de filtros. Quita un filtro o prueba otra palabra clave.</div>';
    return;
  }

  grid.innerHTML = list.map((food, idx) => {
    const m = computeMacros(food, 100);
    const catLabel = getCategoryMeta(food.cat).label;
    const tags = getQualityTags(food).map(t => `<span class="q-tag ${t.cls}">${t.label}</span>`).join('');
    const unitLabel = food.liquid ? '100 ml' : '100 g';
    return `
      <article class="catalog-card">
        <div class="catalog-card-top">
          <div style="flex:1; min-width:0;">
            <div class="catalog-card-name">${escapeHtml(food.name)}</div>
            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
              <span class="cat-text-tag">${escapeHtml(catLabel)}</span>
              ${tags}
            </div>
          </div>
          <div class="catalog-card-kcal tabular">${food.kcal}<span> kcal</span></div>
        </div>
        <div style="margin-top:auto;">
          <div class="macro-ratio-bar" style="height:5px; margin-top:0; margin-bottom:10px;">
            <div class="ratio-seg p" style="width:${m.pctP}%"></div>
            <div class="ratio-seg c" style="width:${m.pctC}%"></div>
            <div class="ratio-seg f" style="width:${m.pctF}%"></div>
          </div>
          <div class="catalog-card-foot">
            <div class="result-meta tabular" style="margin:0; gap:8px;">
              <span>/${unitLabel}</span>
              <span class="macro-pill-inline p">P ${fmtGrams(food.p)}g</span>
              <span class="macro-pill-inline c">C ${fmtGrams(food.c)}g</span>
              <span class="macro-pill-inline f">G ${fmtGrams(food.f)}g</span>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn-secondary" style="min-height:36px; padding:5px 10px; font-size:0.8rem;" data-cat-action="inspect" data-cat-idx="${idx}">Ver</button>
              <button type="button" class="quick-add-btn" style="padding:5px 12px;" data-cat-action="add" data-cat-idx="${idx}" aria-label="Agregar ${escapeHtml(food.name)}">+</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// Diary actions: copy summary, repeat yesterday, and batch modal

async function copyDaySummary() {
  const entries = getDayEntries();
  if (entries.length === 0) {
    showToast('Agrega al menos una comida primero');
    return;
  }

  let totalKcal = 0, totalP = 0, totalC = 0, totalF = 0;
  const lines = [`MacroVivo: ${formatFriendlyDate(state.dateKey)} (${state.dateKey})`, ''];

  for (const mealId of MEAL_ORDER) {
    const items = entries.filter(e => e.meal === mealId);
    if (items.length === 0) continue;
    lines.push(`${MEAL_META[mealId].label}:`);
    for (const e of items) {
      const m = computeMacros(e.food, e.grams);
      totalKcal += m.kcal; totalP += m.p; totalC += m.c; totalF += m.f;
      const u = e.food.liquid ? 'ml' : 'g';
      lines.push(`  - ${e.food.name} (${fmtGrams(e.grams)}${u}): ${m.kcal} kcal | P ${fmtGrams(m.p)}g, C ${fmtGrams(m.c)}g, G ${fmtGrams(m.f)}g`);
    }
  }

  const waterMl = state.water[state.dateKey] || 0;
  lines.push('');
  lines.push(`Total: ${Math.round(totalKcal)} kcal | Proteína ${fmtGrams(totalP)}g, Carbs ${fmtGrams(totalC)}g, Grasas ${fmtGrams(totalF)}g`);
  if (waterMl > 0) lines.push(`Agua: ${fmtNum(waterMl)} ml`);

  const text = lines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    showToast('Resumen copiado para compartir');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('Resumen copiado');
  }
}

function duplicateYesterday() {
  const prevKey = shiftDateKey(state.dateKey, -1);
  const prevEntries = state.logs[prevKey] || [];
  if (prevEntries.length === 0) {
    showToast('No hay comidas registradas el día anterior');
    return;
  }
  const current = [...getDayEntries()];
  for (const e of prevEntries) {
    current.push({
      ...e,
      uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    });
  }
  state.logs[state.dateKey] = current;
  saveAllLogs(state.logs);
  renderDayWorkspace();
  showToast(`Se copiaron ${prevEntries.length} alimentos del día anterior`);
}

function parseBatchLines(text) {
  return text
    .split(/\n+/)
    .map(l => l.trim())
    .filter(Boolean)
    .slice(0, 30)
    .map(line => {
      const { parsed, results } = searchLocalFoods(line, state.customFoods, 'all', 1);
      const best = results[0] || null;
      if (!best) return { line, parsed, food: null };
      const serving = resolveServing(best, parsed);
      serving.grams = Math.max(1, Math.min(5000, round1(serving.grams || 100)));
      const macros = computeMacros(best, serving.grams);
      return { line, parsed, food: best, serving, macros };
    });
}

function renderBatchPreview() {
  const items = parseBatchLines($('batch-textarea').value);
  const preview = $('batch-preview');
  if (items.length === 0) {
    preview.innerHTML = '';
    return;
  }
  preview.innerHTML = items.map(item => {
    if (!item.food) {
      return `<div class="batch-preview-row miss"><span>"${escapeHtml(item.line)}"</span><span>Se buscará en la nube al agregar</span></div>`;
    }
    return `
      <div class="batch-preview-row tabular">
        <span><strong>${escapeHtml(item.food.name)}</strong> (${fmtGrams(item.serving.grams)}${item.food.liquid ? 'ml' : 'g'})</span>
        <span>${item.macros.kcal} kcal · P ${fmtGrams(item.macros.p)}g · C ${fmtGrams(item.macros.c)}g · G ${fmtGrams(item.macros.f)}g</span>
      </div>
    `;
  }).join('');
}

async function confirmBatchAdd() {
  const items = parseBatchLines($('batch-textarea').value);
  if (items.length === 0) {
    showToast('Escribe al menos una comida');
    return;
  }

  const meal = $('batch-meal-select').value;
  const btn = $('batch-confirm-btn');
  btn.disabled = true;
  btn.textContent = 'Agregando...';

  let added = 0;
  let cloudFailed = 0;
  for (const item of items) {
    if (item.food) {
      addEntryToDay(item.food, item.serving.grams, meal, true);
      added++;
    } else {
      const { items: cloudMatches, error } = await searchCloudFoods(item.line);
      if (error) {
        cloudFailed++;
      } else if (cloudMatches.length > 0) {
        const bestCloud = cloudMatches[0];
        const serving = resolveServing(bestCloud, item.parsed);
        addEntryToDay(bestCloud, serving.grams, meal, true);
        added++;
      }
    }
  }

  saveAllLogs(state.logs);
  renderDayWorkspace();
  btn.disabled = false;
  btn.textContent = 'Agregar todo';
  closeBatchModal(true);
  $('batch-textarea').value = '';
  $('batch-preview').innerHTML = '';
  if (added > 0) {
    showToast(`Se agregaron ${added} comidas a ${MEAL_META[meal].label}`);
  } else if (cloudFailed > 0) {
    showToast('Sin conexión para buscar en la nube; usa nombres de la base local');
  } else {
    showToast('No se pudieron reconocer las comidas');
  }
}

// Compare X vs Y view

function renderComparePresets() {
  $('compare-presets-row').innerHTML = `
    <span style="font-size:0.82rem; font-weight:700; color:var(--ink-secondary);">Comparaciones rápidas:</span>
    ${COMPARE_PRESETS.map((p, i) => `<button type="button" class="cat-pill" data-cmp-preset="${i}">${escapeHtml(p.label)}</button>`).join('')}
  `;
}

function setupCompareSearch(side) {
  const input = $(`compare-input-${side}`);
  const drop = $(`compare-drop-${side}`);
  const gramsInput = $(`compare-grams-${side}`);
  const key = side === 'a' ? 'compareA' : 'compareB';
  let timer = null;
  let ctrl = null;

  input.addEventListener('input', () => {
    const val = input.value.trim();
    clearTimeout(timer);
    if (ctrl) ctrl.abort();
    if (!val) {
      drop.hidden = true;
      return;
    }

    const { parsed, results } = searchLocalFoods(val, state.customFoods, 'all', 7);
    renderCompareDrop(drop, results, side);

    if (parsed.foodQuery.length >= 2) {
      timer = setTimeout(async () => {
        ctrl = new AbortController();
        const { items: cloud } = await searchCloudFoods(val, ctrl.signal);
        if (ctrl.signal.aborted) return;
        renderCompareDrop(drop, [...results, ...cloud.slice(0, 5)], side);
      }, 350);
    }
  });

  gramsInput.addEventListener('input', () => {
    state[key].grams = Math.max(1, Number(gramsInput.value) || 1);
    renderCompare();
  });

  drop.addEventListener('click', e => {
    const btn = e.target.closest('[data-cmp-idx]');
    if (!btn) return;
    const picked = drop._items?.[Number(btn.dataset.cmpIdx)];
    if (!picked) return;
    const parsed = parseQueryInput(input.value);
    const serving = resolveServing(picked, parsed);
    state[key] = { food: picked, grams: parsed.amount ? serving.grams : state[key].grams };
    input.value = '';
    gramsInput.value = Math.round(state[key].grams);
    drop.hidden = true;
    renderCompare();
  });
}

function renderCompareDrop(dropEl, items, side) {
  dropEl._items = items;
  if (items.length === 0) {
    dropEl.innerHTML = '<div class="search-empty-state">Sin coincidencias. Prueba otro nombre.</div>';
    dropEl.hidden = false;
    return;
  }
  dropEl.innerHTML = items.map((food, i) => `
    <button type="button" class="result-inspect-btn" style="width:100%; padding:8px 10px;" data-cmp-idx="${i}" data-side="${side}">
      <span class="result-name">${escapeHtml(food.name)}</span>
      <span class="result-meta tabular">Por 100g: ${food.kcal} kcal · P ${fmtGrams(food.p)}g · C ${fmtGrams(food.c)}g · G ${fmtGrams(food.f)}g</span>
    </button>
  `).join('');
  dropEl.hidden = false;
}

function renderCompare() {
  renderComparePresets();
  const a = state.compareA;
  const b = state.compareB;
  const mA = computeMacros(a.food, a.grams);
  const mB = computeMacros(b.food, b.grams);

  $('compare-grams-a').value = Math.round(a.grams);
  $('compare-grams-b').value = Math.round(b.grams);

  const renderBox = (food, grams, m) => `
    <div style="min-width:0;">
      <div class="compare-selected-name">${escapeHtml(food.name)}</div>
      <div class="result-meta tabular" style="margin-top:4px;">
        <span><strong>${fmtGrams(grams)} ${food.liquid ? 'ml' : 'g'}</strong></span>
        <span><strong>${fmtNum(m.kcal)} kcal</strong></span>
        <span class="macro-pill-inline p">P ${fmtGrams(m.p)}g</span>
        <span class="macro-pill-inline c">C ${fmtGrams(m.c)}g</span>
        <span class="macro-pill-inline f">G ${fmtGrams(m.f)}g</span>
      </div>
    </div>
  `;

  $('compare-card-a').innerHTML = renderBox(a.food, a.grams, mA);
  $('compare-card-b').innerHTML = renderBox(b.food, b.grams, mB);

  const metrics = [
    { label: 'Calorías', unit: 'kcal', vA: mA.kcal, vB: mB.kcal, barColor: 'var(--accent)' },
    { label: 'Proteínas', unit: 'g', vA: mA.p, vB: mB.p, barColor: 'var(--protein)' },
    { label: 'Carbohidratos', unit: 'g', vA: mA.c, vB: mB.c, barColor: 'var(--carbs)' },
    { label: 'Grasas', unit: 'g', vA: mA.f, vB: mB.f, barColor: 'var(--fat)' },
    { label: 'Fibra', unit: 'g', vA: mA.fiber, vB: mB.fiber, barColor: 'var(--fiber)' }
  ];

  const rowsHtml = metrics.map(mt => {
    const maxVal = Math.max(mt.vA, mt.vB, 1);
    const wA = Math.round((mt.vA / maxVal) * 100);
    const wB = Math.round((mt.vB / maxVal) * 100);
    const diff = round1(mt.vA - mt.vB);
    let deltaText = 'Empate';
    if (diff > 0) deltaText = `Comida X +${fmtGrams(diff)} ${mt.unit}`;
    else if (diff < 0) deltaText = `Comida Y +${fmtGrams(Math.abs(diff))} ${mt.unit}`;

    return `
      <div class="compare-metric-row">
        <div class="compare-metric-head">
          <span>${mt.label}</span>
          <span class="compare-delta tabular">${deltaText}</span>
        </div>
        <div class="compare-dual-bars">
          <div class="dual-bar-item">
            <div class="dual-bar-top tabular"><span>Comida X</span><strong>${fmtGrams(mt.vA)} ${mt.unit}</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${wA}%; background:${mt.barColor};"></div></div>
          </div>
          <div class="dual-bar-item">
            <div class="dual-bar-top tabular"><span>Comida Y</span><strong>${fmtGrams(mt.vB)} ${mt.unit}</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${wB}%; background:${mt.barColor}; opacity:0.65;"></div></div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  $('compare-bars-output').innerHTML = `
    <div class="panel-header" style="margin-bottom:4px;">
      <h3 class="panel-title">Comparativa cara a cara</h3>
      <button type="button" class="btn-secondary" id="compare-add-both-btn">+ Agregar ambas al diario</button>
    </div>
    ${rowsHtml}
  `;
}

// Custom foods and daily goals views

function renderCustomFoods() {
  const list = state.customFoods;
  $('custom-count-badge').textContent = `${list.length}`;
  const container = $('custom-foods-list');

  if (list.length === 0) {
    container.innerHTML = '<div class="search-empty-state">Aún no guardaste alimentos personalizados. Completa el formulario a la izquierda para guardar tu primera preparación.</div>';
    return;
  }

  container.innerHTML = list.map(food => `
    <div class="custom-food-row">
      <div style="min-width:0;">
        <div class="entry-name">${escapeHtml(food.name)}</div>
        <div class="result-meta tabular">
          <span>Por 100g: <strong>${food.kcal} kcal</strong></span>
          <span class="macro-pill-inline p">P ${fmtGrams(food.p)}g</span>
          <span class="macro-pill-inline c">C ${fmtGrams(food.c)}g</span>
          <span class="macro-pill-inline f">G ${fmtGrams(food.f)}g</span>
        </div>
      </div>
      <div style="display:flex; gap:6px; align-items:center; flex-shrink:0;">
        <button type="button" class="btn-secondary" style="min-height:36px; padding:6px 12px;" data-cf-action="use" data-cf-id="${food.id}">Usar</button>
        <button type="button" class="entry-remove-btn" data-cf-action="delete" data-cf-id="${food.id}" aria-label="Eliminar ${escapeHtml(food.name)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      </div>
    </div>
  `).join('');
}

function handleCreateCustomFood(e) {
  e.preventDefault();
  const name = $('cf-name').value.trim();
  const refGrams = Math.max(1, Number($('cf-serving-g').value) || 100);
  const servingLabel = $('cf-serving-label').value.trim();
  const rawP = Math.max(0, Number($('cf-p').value) || 0);
  const rawC = Math.max(0, Number($('cf-c').value) || 0);
  const rawF = Math.max(0, Number($('cf-f').value) || 0);
  const rawFiber = Math.max(0, Number($('cf-fiber').value) || 0);
  const rawKcalInput = $('cf-kcal').value.trim();
  const rawKcal = rawKcalInput === '' ? rawP * 4 + rawC * 4 + rawF * 9 : Math.max(0, Number(rawKcalInput) || 0);
  if (!name) return;

  const scale = 100 / refGrams;
  const units = [];
  if (servingLabel || refGrams !== 100) {
    units.push({ label: servingLabel || `porción (${refGrams}g)`, g: refGrams });
  }

  state.customFoods.unshift({
    id: `custom-${Date.now()}`,
    name,
    cat: 'custom',
    source: 'custom',
    aliases: [],
    kcal: Math.round(rawKcal * scale),
    p: round1(rawP * scale),
    c: round1(rawC * scale),
    f: round1(rawF * scale),
    fiber: round1(rawFiber * scale),
    sugar: 0,
    units
  });

  saveCustomFoods(state.customFoods);
  e.target.reset();
  $('cf-serving-g').value = '100';
  $('cf-p').value = '0';
  $('cf-c').value = '0';
  $('cf-f').value = '0';
  $('cf-fiber').value = '0';
  renderCustomFoods();
  showToast(`"${name}" guardado en Mis alimentos`);
}

function renderMacroSplitPresets() {
  const kcal = state.goals.kcal || 2100;
  $('macro-splits-grid').innerHTML = MACRO_SPLITS.map(sp => {
    const p = Math.round((kcal * sp.pPct / 100) / 4);
    const c = Math.round((kcal * sp.cPct / 100) / 4);
    const f = Math.round((kcal * sp.fPct / 100) / 9);
    return `
      <button type="button" class="split-preset-card" data-split-id="${sp.id}">
        <div class="split-preset-name">${sp.name}</div>
        <div class="split-preset-desc">${sp.desc}</div>
        <div class="split-preset-nums tabular">
          <span class="macro-pill-inline p">P ${p}g</span>
          <span class="macro-pill-inline c">C ${c}g</span>
          <span class="macro-pill-inline f">G ${f}g</span>
        </div>
      </button>
    `;
  }).join('');
}

function syncGoalsForm() {
  $('goal-kcal-input').value = state.goals.kcal;
  $('goal-p-input').value = state.goals.p;
  $('goal-c-input').value = state.goals.c;
  $('goal-f-input').value = state.goals.f;
  $('goal-water-input').value = state.goals.waterMl || 2000;
  if ($('tdee-sex')) $('tdee-sex').value = state.athleteProfile.sex || 'male';
  if ($('tdee-weight')) $('tdee-weight').value = state.athleteProfile.bodyweightKg || 72;
}

function renderShoppingListCard() {
  const card = $('shopping-list-card');
  const groupsEl = $('shopping-groups');
  const badgeEl = $('shopping-count-badge');
  if (!card || !groupsEl || !badgeEl) return;

  const list = state.shoppingList || [];
  if (list.length === 0) {
    card.hidden = true;
    return;
  }

  card.hidden = false;
  const pending = list.filter(i => !i.checked).length;
  badgeEl.textContent = `${pending} pendientes de ${list.length}`;

  groupsEl.innerHTML = SHOPPING_CATEGORIES.map(cat => {
    const items = list.filter(i => i.category === cat.id);
    if (items.length === 0) return '';
    return `
      <div class="shopping-group">
        <div class="shopping-group-title">${escapeHtml(cat.label)}</div>
        <div class="shopping-items-grid">
          ${items.map(it => {
            const qty = it.grams >= 1000
              ? `${(it.grams / 1000).toFixed(2).replace(/\.00$/, '')} ${it.liquid ? 'L' : 'kg'}`
              : `${it.grams} ${it.liquid ? 'ml' : 'g'}`;
            return `
              <button type="button" class="shopping-item-row${it.checked ? ' checked' : ''}" data-shop-toggle="${escapeHtml(it.id)}" aria-pressed="${it.checked ? 'true' : 'false'}">
                <span class="shop-check-box" aria-hidden="true">${it.checked ? SVG_CHECK : ''}</span>
                <span class="shop-item-name">${escapeHtml(it.name)}</span>
                <span class="shop-item-qty tabular">${qty}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).filter(Boolean).join('');
}

// Pantry-driven recipes view

const PRESET_PANTRY_IDS = new Set(PANTRY_GROUPS.flatMap(g => g.items.map(i => i.foodId)));

function computeRecipeTarget() {
  const g = state.goals;
  if (state.recipeMode === 'full-day') {
    return {
      kcal: g.kcal, p: g.p, c: g.c, f: g.f,
      eyebrow: 'Objetivo: día completo (tu meta diaria)'
    };
  }
  if (state.recipeMode === 'single-meal') {
    return {
      kcal: Math.round(g.kcal * 0.35),
      p: Math.round(g.p * 0.35),
      c: Math.round(g.c * 0.35),
      f: Math.round(g.f * 0.35),
      eyebrow: 'Objetivo: una comida principal (~35% de tu día)'
    };
  }
  const totals = getDayTotals(state.dateKey);
  const remKcal = Math.round(g.kcal - totals.kcal);
  const remP = Math.max(0, round1(g.p - totals.p));
  const remC = Math.max(0, round1(g.c - totals.c));
  const remF = Math.max(0, round1(g.f - totals.f));

  if (remKcal < 140) {
    return {
      kcal: 280, p: Math.max(20, remP), c: Math.max(20, remC), f: Math.max(8, remF),
      eyebrow: 'Ya casi completas tu meta hoy: sugerencias ligeras'
    };
  }
  return {
    kcal: remKcal,
    p: Math.max(15, Math.round(remP)),
    c: Math.max(15, Math.round(remC)),
    f: Math.max(6, Math.round(remF)),
    eyebrow: `Lo que te falta para completar ${formatFriendlyDate(state.dateKey).toLowerCase()}`
  };
}

function normalizeFilterStr(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function renderPantryPresets() {
  const container = $('pantry-presets-row');
  if (!container) return;
  container.innerHTML = '<span class="pantry-presets-label">Despensas rápidas:</span>' +
    PANTRY_PRESETS.map(pr => `
      <button type="button" class="btn-secondary pantry-preset-btn" data-pantry-preset="${pr.id}">${escapeHtml(pr.label)}</button>
    `).join('');
}

function renderDietFilters() {
  const container = $('recipe-diet-filters');
  if (!container) return;
  container.innerHTML = '<span class="pantry-presets-label">Perfil o necesidad:</span>' +
    DIET_FILTERS.map(df => {
      const active = state.recipeDietFilter === df.id;
      return `<button type="button" class="smart-filter-pill${active ? ' active' : ''}" data-recipe-diet="${df.id}" aria-pressed="${active}">${escapeHtml(df.label)}</button>`;
    }).join('');
}

function renderPantrySelector() {
  const selected = new Set(state.pantry);
  const n = state.pantry.length;
  $('pantry-count-badge').textContent = `${n} ${n === 1 ? 'insumo' : 'insumos'}`;

  const q = normalizeFilterStr(state.pantryFilterQuery);
  const groupsHtml = PANTRY_GROUPS.map(group => {
    const visibleItems = q
      ? group.items.filter(item => normalizeFilterStr(item.label).includes(q))
      : group.items;

    if (q && visibleItems.length === 0) return '';

    const selCount = group.items.filter(item => selected.has(item.foodId)).length;
    const isOpen = q ? true : !state.pantryCollapsedGroups.has(group.id);
    const metaTxt = selCount > 0
      ? `${selCount} de ${group.items.length} seleccionados`
      : `${group.items.length} opciones`;

    return `
      <details class="pantry-group-details" data-pantry-group-id="${group.id}"${isOpen ? ' open' : ''}>
        <summary class="pantry-group-summary">
          <span>${escapeHtml(group.label)}</span>
          <span class="pantry-group-meta tabular" style="display:inline-flex; align-items:center; gap:5px;">${metaTxt} ${SVG_CHEVRON}</span>
        </summary>
        <div class="pantry-chips">
          ${visibleItems.map(item => {
            const isSel = selected.has(item.foodId);
            return `
              <button type="button" class="pantry-chip${isSel ? ' selected' : ''}" data-pantry-id="${item.foodId}" aria-pressed="${isSel}">
                ${isSel ? SVG_CHECK : ''}
                <span>${escapeHtml(item.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </details>
    `;
  }).filter(Boolean).join('');

  $('pantry-groups').innerHTML = groupsHtml || `
    <div class="search-empty-state" style="padding:14px;">
      No hay coincidencias para "${escapeHtml(state.pantryFilterQuery)}" en la lista rápida. Puedes añadirlo arriba en "Añadir insumos escritos".
    </div>
  `;

  const extras = state.pantry.filter(id => !PRESET_PANTRY_IDS.has(id));
  const extrasEl = $('pantry-extra-chips');
  if (extras.length === 0) {
    extrasEl.hidden = true;
    extrasEl.innerHTML = '';
  } else {
    const allFoods = [...state.customFoods, ...FOODS_DB];
    extrasEl.hidden = false;
    extrasEl.innerHTML = '<span style="font-size:0.78rem; font-weight:700; color:var(--ink-secondary); align-self:center;">Otros añadidos:</span>' +
      extras.map(id => {
        const f = allFoods.find(x => x.id === id);
        const label = f ? f.name : id;
        return `<button type="button" class="pantry-extra-pill" data-pantry-id="${id}" title="Quitar ${escapeHtml(label)}">${escapeHtml(label)} ${SVG_CLOSE}</button>`;
      }).join('');
  }
}

function renderRecipesView() {
  renderShoppingListCard();
  const target = computeRecipeTarget();

  $('recipe-target-eyebrow').textContent = target.eyebrow;
  $('recipe-target-nums').innerHTML = `
    <strong>${fmtNum(target.kcal)} kcal</strong>
    <span class="hero-macro-chip p">P ${fmtGrams(target.p)}g</span>
    <span class="hero-macro-chip c">C ${fmtGrams(target.c)}g</span>
    <span class="hero-macro-chip f">G ${fmtGrams(target.f)}g</span>
  `;

  document.querySelectorAll('[data-recipe-mode]').forEach(btn => {
    const active = btn.dataset.recipeMode === state.recipeMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  document.querySelectorAll('[data-recipe-meal]').forEach(btn => {
    const active = btn.dataset.recipeMeal === state.recipeMealFilter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  renderPantryPresets();
  renderDietFilters();
  renderPantrySelector();

  const planContainer = $('recipe-plan-container');
  const resultsHead = $('recipes-results-head');
  const grid = $('recipes-results-grid');
  const moreWrap = $('recipes-more-wrap');

  if (state.pantry.length === 0) {
    planContainer.innerHTML = '';
    resultsHead.hidden = true;
    moreWrap.hidden = true;
    grid.innerHTML = `
      <div class="panel-card search-empty-state" style="grid-column:1/-1; padding:32px 20px;">
        <h3 style="margin:0 0 8px; font-family:var(--font-display); font-size:1.2rem; color:var(--ink);">Indica qué tienes en tu cocina</h3>
        <p style="margin:0 auto 16px; max-width:52ch; color:var(--ink-secondary);">
          Elige una de las despensas rápidas (básica, económica, vegetariana/vegana, sin gluten o alta proteína) o marca tus insumos arriba para calcular recetas con gramos exactos.
        </p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-primary" data-empty-preset="basica">Cargar despensa básica</button>
          <button type="button" class="btn-secondary" data-empty-preset="economica">Probar despensa económica</button>
          <button type="button" class="btn-secondary" data-empty-preset="vegetal">Probar vegetariana / vegana</button>
        </div>
      </div>
    `;
    return;
  }

  const loggedMeals = [...new Set(getDayEntries().map(e => e.meal))];
  const { plan, recipes, totalMatches } = generateRecipesForPantry({
    pantryIds: state.pantry,
    target,
    mealFilter: state.recipeMealFilter,
    dietFilter: state.recipeDietFilter,
    mode: state.recipeMode,
    loggedMeals,
    customFoods: state.customFoods,
    limit: state.recipeLimit
  });

  planContainer._plan = plan;
  grid._recipes = recipes;

  if (plan && plan.meals.length >= 2) {
    const planScopeText = state.recipeMode === 'full-day' ? 'para tu día completo' : 'para cerrar tu día';
    const dietBadge = state.recipeDietFilter !== 'all'
      ? `<span class="recipe-badge meta-pill">${escapeHtml(DIET_TAG_LABELS[state.recipeDietFilter] || state.recipeDietFilter)}</span>`
      : '';
    planContainer.innerHTML = `
      <section class="plan-card" aria-label="Plan sugerido para cerrar tus macros">
        <div class="plan-head">
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="recipe-badge match-full">100% con tus insumos</span>
              <span class="recipe-badge fit-score tabular">${plan.macroFitPct}% ajuste a tus macros</span>
              ${dietBadge}
            </div>
            <h3 class="plan-title">Plan sugerido (${plan.meals.length} comidas) ${planScopeText}</h3>
            <div class="plan-sub tabular">
              <span><strong>${fmtNum(plan.totals.kcal)} kcal</strong></span>
              <span class="macro-pill-inline p">P ${fmtGrams(plan.totals.p)}g</span>
              <span class="macro-pill-inline c">C ${fmtGrams(plan.totals.c)}g</span>
              <span class="macro-pill-inline f">G ${fmtGrams(plan.totals.f)}g</span>
              <span>Fibra ${fmtGrams(plan.totals.fiber)}g</span>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary" id="add-plan-shopping-btn">Lista de compras</button>
            <button type="button" class="btn-primary" id="log-full-plan-btn">+ Registrar plan completo</button>
          </div>
        </div>

        <div class="plan-meals-grid">
          ${plan.meals.map(m => `
            <div class="plan-meal-box">
              <div class="plan-meal-kicker tabular">
                <span>${MEAL_META[m.assignedMeal]?.label || m.assignedMeal}</span>
                <span>${fmtNum(m.totals.kcal)} kcal</span>
              </div>
              <div class="plan-meal-name">${escapeHtml(m.title)}</div>
              <div class="result-meta tabular" style="margin:0; gap:8px;">
                <span class="macro-pill-inline p">P ${fmtGrams(m.totals.p)}g</span>
                <span class="macro-pill-inline c">C ${fmtGrams(m.totals.c)}g</span>
                <span class="macro-pill-inline f">G ${fmtGrams(m.totals.f)}g</span>
              </div>
              <div class="plan-ing-mini tabular">
                ${m.items.map(it => `${fmtGrams(it.grams)}${it.food.liquid ? 'ml' : 'g'} ${escapeHtml(it.food.name.split('(')[0].trim())}`).join(' · ')}
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  } else {
    planContainer.innerHTML = '';
  }

  if (recipes.length === 0) {
    resultsHead.hidden = true;
    moreWrap.hidden = true;
    const filterMsg = state.recipeDietFilter !== 'all'
      ? `No encontramos recetas del perfil "${DIET_TAG_LABELS[state.recipeDietFilter] || state.recipeDietFilter}" con los insumos marcados. Agrega insumos compatibles (por ejemplo legumbres, tofu, verduras o granos sin gluten) o cambia el perfil.`
      : 'Con esos insumos aún no alcanza para armar una receta completa. Agrega al menos 1 proteína (ej. pollo, huevos, atún, lentejas o tofu) y 1 carbohidrato (ej. arroz, avena, papa o quinua).';
    grid.innerHTML = `
      <div class="panel-card search-empty-state" style="grid-column:1/-1;">
        <p style="margin:0 0 12px;">${escapeHtml(filterMsg)}</p>
        ${state.recipeDietFilter !== 'all' ? '<button type="button" class="btn-secondary" id="reset-diet-filter-btn">Ver todos los perfiles</button>' : ''}
      </div>
    `;
    return;
  }

  resultsHead.hidden = false;
  resultsHead.innerHTML = `
    <span class="tabular">Mostrando ${recipes.length} de ${totalMatches} ${totalMatches === 1 ? 'receta compatible' : 'recetas compatibles'}</span>
    ${state.recipeDietFilter !== 'all' ? '<button type="button" class="link-btn" id="clear-diet-head-btn">Quitar filtro de perfil</button>' : ''}
  `;

  grid.innerHTML = recipes.map((rec, idx) => {
    const macroKcal = rec.totals.p * 4 + rec.totals.c * 4 + rec.totals.f * 9;
    const pctP = macroKcal > 0 ? Math.round((rec.totals.p * 4 / macroKcal) * 100) : 33;
    const pctC = macroKcal > 0 ? Math.round((rec.totals.c * 4 / macroKcal) * 100) : 34;
    const pctF = macroKcal > 0 ? Math.max(0, 100 - pctP - pctC) : 33;

    const matchBadge = rec.missingFoods.length === 0
      ? `<span class="recipe-badge match-full" style="display:inline-flex; align-items:center; gap:4px;">${SVG_CHECK} 100% tus insumos</span>`
      : `<span class="recipe-badge match-near">Te falta: ${escapeHtml(rec.missingFoods[0].split('(')[0].trim())}</span>`;

    const visibleDietTags = (rec.tags || [])
      .filter(t => t !== 'rapido' && DIET_TAG_LABELS[t])
      .slice(0, 2)
      .map(t => `<span class="recipe-badge meta-pill">${escapeHtml(DIET_TAG_LABELS[t])}</span>`)
      .join('');

    return `
      <article class="recipe-card">
        <div>
          <div class="recipe-badges-row">
            <span class="recipe-badge meta-pill">${MEAL_META[rec.mealType]?.label || 'Comida'} · ${rec.timeMin} min</span>
            ${matchBadge}
            <span class="recipe-badge fit-score tabular">${rec.macroFitPct}% ajuste</span>
            ${visibleDietTags}
          </div>
          <h3 class="recipe-card-title">${escapeHtml(rec.title)}</h3>

          <div class="recipe-macros-strip tabular">
            <div class="recipe-macro-mini kcal"><strong>${fmtNum(rec.totals.kcal)}</strong><span>kcal</span></div>
            <div class="recipe-macro-mini p"><strong>${fmtGrams(rec.totals.p)}g</strong><span>Proteína</span></div>
            <div class="recipe-macro-mini c"><strong>${fmtGrams(rec.totals.c)}g</strong><span>Carbs</span></div>
            <div class="recipe-macro-mini f"><strong>${fmtGrams(rec.totals.f)}g</strong><span>Grasas</span></div>
          </div>

          <div class="macro-ratio-bar" style="height:5px; margin-top:10px;">
            <div class="ratio-seg p" style="width:${pctP}%"></div>
            <div class="ratio-seg c" style="width:${pctC}%"></div>
            <div class="ratio-seg f" style="width:${pctF}%"></div>
          </div>

          <ul class="recipe-ingredients-list tabular">
            ${rec.items.map(it => `
              <li class="recipe-ing-row${it.inPantry ? '' : ' missing'}">
                <span class="recipe-ing-left">
                  <span class="recipe-ing-grams">${fmtGrams(it.grams)} ${it.food.liquid ? 'ml' : 'g'}</span>
                  <span class="recipe-ing-name">${escapeHtml(it.food.name)}</span>
                </span>
                <span style="font-size:0.78rem; color:var(--ink-muted); white-space:nowrap;">
                  ${it.inPantry ? `${it.macros.kcal} kcal` : 'Falta'}
                </span>
              </li>
            `).join('')}
          </ul>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          <details class="recipe-steps-details">
            <summary>
              <span>Ver preparación paso a paso (${rec.steps.length} pasos)</span>
              ${SVG_CHEVRON}
            </summary>
            <ol class="recipe-steps-ol">
              ${rec.steps.map(st => `<li>${escapeHtml(st)}</li>`).join('')}
            </ol>
          </details>

          <div class="recipe-card-foot">
            <label class="recipe-meal-select-wrap">
              <span>En:</span>
              <select class="meal-select" data-recipe-meal-select="${idx}" style="padding:7px 10px; font-size:0.84rem;">
                <option value="desayuno"${rec.mealType === 'desayuno' ? ' selected' : ''}>Desayuno</option>
                <option value="almuerzo"${rec.mealType === 'almuerzo' ? ' selected' : ''}>Almuerzo</option>
                <option value="cena"${rec.mealType === 'cena' ? ' selected' : ''}>Cena</option>
                <option value="snack"${rec.mealType === 'snack' ? ' selected' : ''}>Snacks</option>
              </select>
            </label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary btn-compact" data-recipe-shopping="${idx}" title="Añadir ingredientes a tu lista de compras">+ Compras</button>
              <button type="button" class="btn-primary" style="padding:9px 14px; font-size:0.85rem;" data-log-recipe="${idx}">+ Diario</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if (totalMatches > recipes.length) {
    moreWrap.hidden = false;
    moreWrap.innerHTML = `<button type="button" class="btn-secondary" id="recipes-show-more-btn">Ver más recetas (${totalMatches - recipes.length} restantes)</button>`;
  } else {
    moreWrap.hidden = true;
    moreWrap.innerHTML = '';
  }
}

function applyPantryPreset(presetId) {
  const preset = PANTRY_PRESETS.find(p => p.id === presetId);
  if (!preset) return;
  state.pantry = [...preset.items];
  state.recipeLimit = 12;
  savePantry(state.pantry);
  renderRecipesView();
  showToast(`Cargada "${preset.label}" (${preset.items.length} insumos)`);
}

function togglePantryItem(foodId) {
  if (state.pantry.includes(foodId)) {
    state.pantry = state.pantry.filter(id => id !== foodId);
  } else {
    state.pantry = [...state.pantry, foodId];
  }
  savePantry(state.pantry);
  renderRecipesView();
}

function bindRecipesEvents() {
  $('coach-recipes-btn')?.addEventListener('click', () => switchView('recipes'));
  $('explore-custom-shortcut')?.addEventListener('click', () => switchView('custom'));

  $('shopping-groups')?.addEventListener('click', e => {
    const row = e.target.closest('[data-shop-toggle]');
    if (!row) return;
    state.shoppingList = toggleShoppingItem(state.shoppingList, row.dataset.shopToggle);
    saveShoppingList(state.shoppingList);
    triggerHaptic(10);
    renderShoppingListCard();
  });

  $('shopping-copy-btn')?.addEventListener('click', async () => {
    const text = formatShoppingListText(state.shoppingList);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Lista de compras copiada para WhatsApp');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Lista de compras copiada');
    }
  });

  $('shopping-clear-btn')?.addEventListener('click', () => {
    if (!state.shoppingList.length) return;
    const prev = [...state.shoppingList];
    state.shoppingList = [];
    saveShoppingList(state.shoppingList);
    renderShoppingListCard();
    showToast('Lista de compras vaciada', {
      actionLabel: 'Deshacer',
      onAction: () => {
        state.shoppingList = prev;
        saveShoppingList(state.shoppingList);
        renderShoppingListCard();
      }
    });
  });

  $('recipe-target-banner').addEventListener('click', e => {
    const btn = e.target.closest('[data-recipe-mode]');
    if (!btn) return;
    state.recipeMode = btn.dataset.recipeMode;
    renderRecipesView();
  });

  $('recipe-meal-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-recipe-meal]');
    if (!btn) return;
    state.recipeMealFilter = btn.dataset.recipeMeal;
    state.recipeLimit = 12;
    renderRecipesView();
  });

  $('recipe-diet-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-recipe-diet]');
    if (!btn) return;
    state.recipeDietFilter = btn.dataset.recipeDiet;
    state.recipeLimit = 12;
    renderRecipesView();
  });

  $('pantry-presets-row').addEventListener('click', e => {
    const btn = e.target.closest('[data-pantry-preset]');
    if (btn) applyPantryPreset(btn.dataset.pantryPreset);
  });

  $('pantry-filter-input').addEventListener('input', e => {
    state.pantryFilterQuery = e.target.value;
    renderPantrySelector();
  });

  $('pantry-groups').addEventListener('toggle', e => {
    const details = e.target;
    if (!(details instanceof HTMLDetailsElement)) return;
    const gid = details.dataset.pantryGroupId;
    if (!gid || state.pantryFilterQuery.trim()) return;
    if (details.open) state.pantryCollapsedGroups.delete(gid);
    else state.pantryCollapsedGroups.add(gid);
  }, true);

  $('pantry-groups').addEventListener('click', e => {
    const chip = e.target.closest('[data-pantry-id]');
    if (chip) togglePantryItem(chip.dataset.pantryId);
  });

  $('pantry-extra-chips').addEventListener('click', e => {
    const chip = e.target.closest('[data-pantry-id]');
    if (chip) togglePantryItem(chip.dataset.pantryId);
  });

  $('pantry-clear-btn').addEventListener('click', () => {
    if (state.pantry.length === 0) return;
    const prevPantry = [...state.pantry];
    state.pantry = [];
    state.recipeLimit = 12;
    savePantry(state.pantry);
    renderRecipesView();
    triggerHaptic(10);
    showToast('Despensa limpiada', {
      actionLabel: 'Deshacer',
      onAction: () => {
        state.pantry = prevPantry;
        savePantry(state.pantry);
        renderRecipesView();
        triggerHaptic(12);
        showToast('Despensa restaurada');
      }
    });
  });

  $('pantry-add-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('pantry-text-input');
    const raw = input.value.trim();
    if (!raw) return;
    const { matchedIds, unmatched } = resolvePantryText(raw, state.customFoods);
    if (matchedIds.length > 0) {
      state.pantry = [...new Set([...state.pantry, ...matchedIds])];
      savePantry(state.pantry);
      renderRecipesView();
    }
    input.value = '';
    if (matchedIds.length > 0 && unmatched.length === 0) {
      showToast(`Añadidos ${matchedIds.length} ${matchedIds.length === 1 ? 'insumo' : 'insumos'} a tu despensa`);
    } else if (matchedIds.length > 0 && unmatched.length > 0) {
      showToast(`Añadidos ${matchedIds.length} insumos (no reconocido: ${unmatched.join(', ')})`);
    } else {
      showToast(`No reconocimos "${raw}". Prueba nombres simples como pollo, caballa, arroz o palta`);
    }
  });

  $('recipes-results-head').addEventListener('click', e => {
    if (e.target.id === 'clear-diet-head-btn') {
      state.recipeDietFilter = 'all';
      state.recipeLimit = 12;
      renderRecipesView();
    }
  });

  $('recipes-more-wrap').addEventListener('click', e => {
    if (e.target.id === 'recipes-show-more-btn') {
      state.recipeLimit += 18;
      renderRecipesView();
    }
  });

  $('recipe-plan-container').addEventListener('click', e => {
    const plan = $('recipe-plan-container')._plan;
    if (!plan) return;
    if (e.target.id === 'add-plan-shopping-btn') {
      const incoming = buildShoppingListFromMeals(plan.meals);
      state.shoppingList = mergeShoppingItems(state.shoppingList, incoming);
      saveShoppingList(state.shoppingList);
      renderShoppingListCard();
      $('shopping-list-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`Lista de compras actualizada (${incoming.length} productos del plan)`);
      return;
    }
    if (e.target.id !== 'log-full-plan-btn') return;
    let totalItems = 0;
    for (const mealRec of plan.meals) {
      for (const it of mealRec.items) {
        addEntryToDay(it.food, it.grams, mealRec.assignedMeal, true);
        totalItems++;
      }
    }
    saveAllLogs(state.logs);
    renderDayWorkspace();
    switchView('calc');
    showToast(`Plan completo registrado (${plan.meals.length} comidas · ${totalItems} ingredientes)`);
  });

  $('recipes-results-grid').addEventListener('click', e => {
    const emptyPreset = e.target.closest('[data-empty-preset]');
    if (emptyPreset) {
      applyPantryPreset(emptyPreset.dataset.emptyPreset);
      return;
    }
    if (e.target.id === 'reset-diet-filter-btn') {
      state.recipeDietFilter = 'all';
      state.recipeLimit = 12;
      renderRecipesView();
      return;
    }
    const shopBtn = e.target.closest('[data-recipe-shopping]');
    if (shopBtn) {
      const idx = Number(shopBtn.dataset.recipeShopping);
      const rec = $('recipes-results-grid')._recipes?.[idx];
      if (!rec) return;
      const incoming = buildShoppingListFromMeals([rec]);
      state.shoppingList = mergeShoppingItems(state.shoppingList, incoming);
      saveShoppingList(state.shoppingList);
      renderShoppingListCard();
      showToast(`Ingredientes añadidos a tu lista de compras: ${rec.title}`);
      return;
    }
    const btn = e.target.closest('[data-log-recipe]');
    if (!btn) return;
    const idx = Number(btn.dataset.logRecipe);
    const rec = $('recipes-results-grid')._recipes?.[idx];
    if (!rec) return;
    const selectEl = $('recipes-results-grid').querySelector(`[data-recipe-meal-select="${idx}"]`);
    const meal = selectEl ? selectEl.value : rec.mealType;
    for (const it of rec.items) {
      addEntryToDay(it.food, it.grams, meal, true);
    }
    saveAllLogs(state.logs);
    renderDayWorkspace();
    renderRecipesView();
    showToast(`Receta agregada a ${MEAL_META[meal].label}: ${rec.title}`);
  });
}

function init() {
  selectSheetCtrl = initNativeSelectSheets({ syncOverlayScrollLock, hideToast });
  workoutUi = createWorkoutController({
    $,
    state,
    escapeHtml,
    showToast,
    hideToast,
    triggerHaptic,
    switchView,
    onAthleteProfileUpdated: syncGoalsForm,
    onGoalsUpdated: () => {
      syncGoalsForm();
      renderDayWorkspace();
    },
    syncOverlayScrollLock,
    closeMobileDrawer
  });

  applyTheme(state.theme);
  applySidebarCollapsed(state.sidebarCollapsed);
  setTargetMeal(state.targetMeal);
  renderCombosRail();

  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.view);
      if (btn.dataset.drawerNav === 'true') closeMobileDrawer(false);
    });
  });

  $('brand-home').addEventListener('click', e => { e.preventDefault(); switchView('calc'); });
  $('brand-home-mob').addEventListener('click', e => { e.preventDefault(); switchView('calc'); });
  $('jump-to-goals-btn').addEventListener('click', () => switchView('goals'));
  $('explore-shortcut-btn').addEventListener('click', () => switchView('explore'));

  $('sidebar-collapse-btn')?.addEventListener('click', () => {
    applySidebarCollapsed(!state.sidebarCollapsed);
  });

  $('mobile-menu-open-btn')?.addEventListener('click', openMobileDrawer);
  $('mobile-menu-close-btn')?.addEventListener('click', () => closeMobileDrawer(true));
  $('mobile-nav-drawer')?.addEventListener('click', e => {
    if (e.target === $('mobile-nav-drawer')) closeMobileDrawer(true);
  });

  const toggleTheme = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  $('theme-toggle-btn').addEventListener('click', toggleTheme);
  $('theme-toggle-mob-btn').addEventListener('click', toggleTheme);
  $('drawer-theme-btn')?.addEventListener('click', () => {
    toggleTheme();
    closeMobileDrawer(true);
  });

  // Global Escape handler for modals, mobile drawer, and dropdowns
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (selectSheetCtrl?.closeIfOpen()) {
      e.preventDefault();
      return;
    }
    if (workoutUi?.closeOpenModalIfAny()) {
      e.preventDefault();
      return;
    }
    if (!$('quick-macro-modal').hidden) {
      e.preventDefault();
      closeQuickMacroModal(true);
      return;
    }
    if (!$('batch-modal').hidden) {
      e.preventDefault();
      closeBatchModal(true);
      return;
    }
    if (!$('mobile-nav-drawer').hidden) {
      e.preventDefault();
      closeMobileDrawer(true);
      return;
    }
    if (!$('search-results-panel').hidden) {
      closeSearchDropdown();
    }
  });

  $('week-strip').addEventListener('click', e => {
    const dayBtn = e.target.closest('[data-day-key]');
    if (dayBtn) {
      state.dateKey = dayBtn.dataset.dayKey;
      renderDayWorkspace();
      return;
    }
    const shiftBtn = e.target.closest('[data-week-shift]');
    if (shiftBtn) {
      state.dateKey = shiftDateKey(state.dateKey, Number(shiftBtn.dataset.weekShift));
      renderDayWorkspace();
    }
  });

  $('date-picker-input').addEventListener('change', e => {
    if (e.target.value) {
      state.dateKey = e.target.value;
      renderDayWorkspace();
    }
  });

  $('calorie-ring-toggle').addEventListener('click', () => {
    state.ringShowConsumed = !state.ringShowConsumed;
    renderHeroEnergy(getDayTotals(state.dateKey));
  });

  $('combos-rail').addEventListener('click', e => {
    const card = e.target.closest('[data-combo-id]');
    if (card) applyCombo(card.dataset.comboId);
  });

  const searchInput = $('food-search-input');
  searchInput.addEventListener('input', e => handleSearchInput(e.target.value));
  searchInput.addEventListener('focus', () => {
    if (state.searchQuery.trim()) renderSearchResults();
  });
  searchInput.addEventListener('keydown', e => {
    const combined = getCombinedResults();
    if (e.key === 'Escape') { closeSearchDropdown(); return; }
    if (combined.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.highlightIndex = (state.highlightIndex + 1) % combined.length;
      renderSearchResults();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.highlightIndex = (state.highlightIndex - 1 + combined.length) % combined.length;
      renderSearchResults();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = combined[Math.max(0, state.highlightIndex)];
      if (target) openInspector(target, state.searchParsed);
    }
  });

  $('search-clear-btn').addEventListener('click', () => {
    searchInput.value = '';
    handleSearchInput('');
    searchInput.focus();
  });

  document.addEventListener('click', e => {
    if (!$('search-zone').contains(e.target)) closeSearchDropdown();
    if (!e.target.closest('.compare-picker')) {
      $('compare-drop-a').hidden = true;
      $('compare-drop-b').hidden = true;
    }
  });

  $('search-results-panel').addEventListener('click', e => {
    if (e.target.id === 'empty-create-custom-btn') {
      closeSearchDropdown();
      $('cf-name').value = state.searchParsed?.foodQuery || state.searchQuery;
      switchView('custom');
      return;
    }
    if (e.target.id === 'cloud-retry-btn') {
      runCloudSearch(state.searchQuery);
      return;
    }
    const actionEl = e.target.closest('[data-result-idx]');
    if (!actionEl) return;
    const food = getCombinedResults()[Number(actionEl.dataset.resultIdx)];
    if (!food) return;

    if (actionEl.dataset.action === 'quick-add') {
      const serving = resolveServing(food, state.searchParsed);
      addEntryToDay(food, serving.grams, state.targetMeal);
      closeSearchDropdown();
      searchInput.value = '';
      handleSearchInput('');
      showToast(`Agregado a ${MEAL_META[state.targetMeal].label}: ${food.name}`);
    } else {
      openInspector(food, state.searchParsed);
    }
  });

  $('inspector-close-btn').addEventListener('click', () => {
    $('inspector-card').hidden = true;
    state.inspector = null;
  });

  $('inspector-dec-btn').addEventListener('click', () => {
    if (!state.inspector) return;
    const step = state.inspector.unitGrams === 1 ? 10 : 0.5;
    updateInspectorQuantity(Math.max(step === 10 ? 5 : 0.25, state.inspector.qty - step));
  });

  $('inspector-inc-btn').addEventListener('click', () => {
    if (!state.inspector) return;
    const step = state.inspector.unitGrams === 1 ? 10 : 0.5;
    updateInspectorQuantity(state.inspector.qty + step);
  });

  $('inspector-qty-input').addEventListener('input', e => {
    if (!state.inspector) return;
    const val = Number(e.target.value);
    if (Number.isFinite(val) && val > 0) {
      state.inspector.qty = val;
      state.inspector.grams = round1(val * state.inspector.unitGrams);
      renderInspector();
    }
  });

  $('inspector-slider').addEventListener('input', e => {
    if (!state.inspector) return;
    const g = Number(e.target.value);
    const baseLabel = state.inspector.food.liquid ? 'ml' : 'g';
    state.inspector.grams = g;
    state.inspector.qty = g;
    state.inspector.unitLabel = baseLabel;
    state.inspector.unitGrams = 1;
    renderInspector();
  });

  $('inspector-unit-presets').addEventListener('click', e => {
    const pill = e.target.closest('[data-preset-idx]');
    if (!pill || !state.inspector) return;
    const preset = $('inspector-unit-presets')._presets?.[Number(pill.dataset.presetIdx)];
    if (!preset) return;
    state.inspector.qty = preset.qty;
    state.inspector.unitLabel = preset.unitLabel;
    state.inspector.unitGrams = preset.unitGrams;
    state.inspector.grams = round1(preset.qty * preset.unitGrams);
    renderInspector();
  });

  $('inspector-meal-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-ins-meal]');
    if (!btn || !state.inspector) return;
    state.inspector.meal = btn.dataset.insMeal;
    setTargetMeal(btn.dataset.insMeal);
    renderInspector();
  });

  $('inspector-add-btn').addEventListener('click', () => {
    if (!state.inspector) return;
    const { food, grams, meal } = state.inspector;
    addEntryToDay(food, grams, meal);
    $('inspector-card').hidden = true;
    state.inspector = null;
    searchInput.value = '';
    handleSearchInput('');
    showToast(`Agregado a ${MEAL_META[meal].label}: ${food.name}`);
  });

  $('meals-container').addEventListener('click', e => {
    const addCircle = e.target.closest('[data-meal-add]');
    if (addCircle) {
      setTargetMeal(addCircle.dataset.mealAdd);
      searchInput.focus();
      $('search-zone').scrollIntoView({ behavior: 'auto', block: 'center' });
      showToast(`Buscando para ${MEAL_META[state.targetMeal].label}`);
      return;
    }

    const actionEl = e.target.closest('[data-entry-action]');
    if (!actionEl) return;
    const uid = actionEl.dataset.uid;
    const action = actionEl.dataset.entryAction;
    const entry = getDayEntries().find(x => x.uid === uid);
    if (!entry) return;

    if (action === 'dec') updateEntryGrams(uid, Math.max(5, entry.grams - 10));
    else if (action === 'inc') updateEntryGrams(uid, entry.grams + 10);
    else if (action === 'remove') removeEntry(uid);
    else if (action === 'inspect') {
      openInspector(entry.food, { amount: entry.grams, unitKey: entry.food.liquid ? 'ml' : 'g' }, entry.meal);
    }
  });

  $('meals-container').addEventListener('change', e => {
    const inp = e.target.closest('[data-entry-action="input"]');
    if (!inp) return;
    const val = Number(inp.value);
    if (Number.isFinite(val) && val > 0) updateEntryGrams(inp.dataset.uid, val);
  });

  $('copy-summary-btn').addEventListener('click', copyDaySummary);
  $('duplicate-yesterday-btn').addEventListener('click', duplicateYesterday);

  // Quick-Add Raw Macros modal (MacroFactor 3-tap flow)
  $('open-quick-macro-btn')?.addEventListener('click', openQuickMacroModal);
  $('quick-macro-close-btn')?.addEventListener('click', () => closeQuickMacroModal(true));
  $('qm-cancel-btn')?.addEventListener('click', () => closeQuickMacroModal(true));
  $('quick-macro-modal')?.addEventListener('click', e => {
    if (e.target === $('quick-macro-modal')) closeQuickMacroModal(true);
  });
  ['qm-kcal', 'qm-p', 'qm-c', 'qm-f'].forEach(id => {
    $(id)?.addEventListener('input', updateQuickMacroPreview);
  });
  $('quick-macro-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const p = Math.max(0, Math.min(400, round1(Number($('qm-p').value) || 0)));
    const c = Math.max(0, Math.min(600, round1(Number($('qm-c').value) || 0)));
    const f = Math.max(0, Math.min(300, round1(Number($('qm-f').value) || 0)));
    const rawKcal = Number($('qm-kcal').value);
    const autoKcal = Math.round(p * 4 + c * 4 + f * 9);
    const kcal = Number.isFinite(rawKcal) && rawKcal > 0 ? Math.min(5000, Math.round(rawKcal)) : autoKcal;
    if (kcal <= 0 && p <= 0 && c <= 0 && f <= 0) {
      showToast('Ingresa al menos calorías o un macronutriente');
      return;
    }
    const meal = $('qm-meal')?.value || state.targetMeal || getDefaultMealForHour();
    const label = $('qm-name').value.trim().slice(0, 80) || 'Registro rápido de macros';
    const quickFood = {
      id: `quick-${Date.now()}`,
      name: label,
      cat: 'platos',
      kcal,
      p,
      c,
      f,
      fiber: 0,
      sugar: 0,
      liquid: false,
      source: 'quick',
      units: []
    };
    addEntryToDay(quickFood, 100, meal);
    closeQuickMacroModal(false);
    showToast(`Agregado a ${MEAL_META[meal].label}: ${label} (${kcal} kcal)`);
  });

  // Intermittent Fasting widget interactions (YAZIO-style)
  $('fasting-widget')?.addEventListener('click', e => {
    const protoBtn = e.target.closest('[data-fast-proto]');
    if (protoBtn) {
      if (state.fasting?.activeSession) return;
      state.fasting = { ...state.fasting, protocolId: protoBtn.dataset.fastProto };
      saveFastingState(state.fasting);
      renderFastingWidget();
      triggerHaptic(8);
      return;
    }
    if (e.target.closest('#fasting-start-btn')) {
      const proto = getProtocolById(state.fasting?.protocolId);
      state.fasting = {
        ...state.fasting,
        activeSession: {
          startedAt: Date.now(),
          targetHours: proto.fastHours,
          protocolId: proto.id
        }
      };
      saveFastingState(state.fasting);
      renderFastingWidget();
      triggerHaptic(12);
      showToast(`Ayuno ${proto.label} iniciado`);
      return;
    }
    if (e.target.closest('#fasting-finish-btn')) {
      const active = state.fasting?.activeSession;
      if (!active) return;
      const prog = getFastingProgress(active, Date.now());
      const entry = {
        startedAt: active.startedAt,
        endedAt: Date.now(),
        protocolId: active.protocolId,
        targetHours: active.targetHours,
        elapsedHours: Math.round(prog.elapsedHours * 10) / 10,
        completed: prog.completed
      };
      state.fasting = {
        ...state.fasting,
        activeSession: null,
        history: [entry, ...(state.fasting.history || [])].slice(0, 60)
      };
      saveFastingState(state.fasting);
      renderFastingWidget();
      triggerHaptic(14);
      showToast(prog.completed
        ? `Ayuno ${active.protocolId} completado (${entry.elapsedHours} h)`
        : `Ayuno finalizado tras ${entry.elapsedHours} h`);
    }
  });
  $('clear-day-btn').addEventListener('click', () => {
    const targetDate = state.dateKey;
    const prevEntries = [...getDayEntries(targetDate)];
    if (prevEntries.length === 0) return;
    state.logs[targetDate] = [];
    saveAllLogs(state.logs);
    renderDayWorkspace();
    triggerHaptic(12);
    showToast('Día limpiado', {
      actionLabel: 'Deshacer',
      onAction: () => {
        state.logs[targetDate] = prevEntries;
        saveAllLogs(state.logs);
        renderDayWorkspace();
        triggerHaptic(12);
        showToast('Día restaurado');
      }
    });
  });

  $('water-glasses-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-glass]');
    if (!btn) return;
    const idx = Number(btn.dataset.glass);
    const currentGlasses = Math.round((state.water[state.dateKey] || 0) / 250);
    const targetGlasses = idx === currentGlasses ? idx - 1 : idx;
    setWaterMl(targetGlasses * 250);
  });
  $('water-minus-btn').addEventListener('click', () => setWaterMl((state.water[state.dateKey] || 0) - 250));
  $('water-plus-btn').addEventListener('click', () => setWaterMl((state.water[state.dateKey] || 0) + 250));

  $('trend-chart-wrap').addEventListener('click', e => {
    const col = e.target.closest('[data-trend-day]');
    if (col) {
      state.dateKey = col.dataset.trendDay;
      renderDayWorkspace();
    }
  });

  $('open-batch-btn').addEventListener('click', openBatchModal);
  $('batch-close-btn').addEventListener('click', () => closeBatchModal(true));
  $('batch-modal').addEventListener('click', e => { if (e.target === $('batch-modal')) closeBatchModal(true); });
  $('batch-textarea').addEventListener('input', renderBatchPreview);
  $('batch-confirm-btn').addEventListener('click', confirmBatchAdd);

  let catalogSearchTimer = null;
  $('catalog-search-input').addEventListener('input', e => {
    state.catalogQuery = e.target.value;
    clearTimeout(catalogSearchTimer);
    catalogSearchTimer = setTimeout(() => renderCatalog(), 60);
  });
  $('catalog-sort-select').addEventListener('change', e => {
    state.catalogSort = e.target.value;
    renderCatalog();
  });
  $('catalog-cat-pills').addEventListener('click', e => {
    const pill = e.target.closest('[data-cat-id]');
    if (!pill) return;
    state.catalogCat = pill.dataset.catId;
    renderCatalog();
  });
  $('catalog-smart-pills').addEventListener('click', e => {
    const pill = e.target.closest('[data-smart]');
    if (!pill) return;
    state.catalogSmart = state.catalogSmart === pill.dataset.smart ? null : pill.dataset.smart;
    renderCatalog();
  });
  $('catalog-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-cat-action]');
    if (!btn) return;
    const food = $('catalog-grid')._items?.[Number(btn.dataset.catIdx)];
    if (!food) return;
    if (btn.dataset.catAction === 'add') {
      const defGrams = food.units?.[0]?.g || 100;
      addEntryToDay(food, defGrams, state.targetMeal);
      showToast(`Agregado (${defGrams}${food.liquid ? 'ml' : 'g'}): ${food.name}`);
    } else {
      switchView('calc');
      openInspector(food);
    }
  });

  setupCompareSearch('a');
  setupCompareSearch('b');
  $('compare-presets-row').addEventListener('click', e => {
    const btn = e.target.closest('[data-cmp-preset]');
    if (!btn) return;
    const preset = COMPARE_PRESETS[Number(btn.dataset.cmpPreset)];
    if (!preset) return;
    const fA = FOODS_DB.find(x => x.id === preset.a);
    const fB = FOODS_DB.find(x => x.id === preset.b);
    if (fA && fB) {
      state.compareA = { food: fA, grams: preset.gA };
      state.compareB = { food: fB, grams: preset.gB };
      renderCompare();
    }
  });
  $('compare-swap-btn').addEventListener('click', () => {
    const tmp = state.compareA;
    state.compareA = state.compareB;
    state.compareB = tmp;
    renderCompare();
  });
  $('compare-bars-output').addEventListener('click', e => {
    if (e.target.id === 'compare-add-both-btn') {
      addEntryToDay(state.compareA.food, state.compareA.grams, state.targetMeal, true);
      addEntryToDay(state.compareB.food, state.compareB.grams, state.targetMeal, true);
      saveAllLogs(state.logs);
      renderDayWorkspace();
      switchView('calc');
      showToast('Ambas comidas agregadas a tu diario');
    }
  });

  $('custom-food-form').addEventListener('submit', handleCreateCustomFood);
  $('custom-foods-list').addEventListener('click', e => {
    const btn = e.target.closest('[data-cf-action]');
    if (!btn) return;
    const id = btn.dataset.cfId;
    if (btn.dataset.cfAction === 'delete') {
      const prevCustom = [...state.customFoods];
      state.customFoods = state.customFoods.filter(f => f.id !== id);
      saveCustomFoods(state.customFoods);
      renderCustomFoods();
      showToast('Alimento eliminado', {
        actionLabel: 'Deshacer',
        onAction: () => {
          state.customFoods = prevCustom;
          saveCustomFoods(state.customFoods);
          renderCustomFoods();
          showToast('Alimento restaurado');
        }
      });
    } else if (btn.dataset.cfAction === 'use') {
      const food = state.customFoods.find(f => f.id === id);
      if (food) {
        switchView('calc');
        openInspector(food);
      }
    }
  });

  $('export-backup-btn').addEventListener('click', async () => {
    const jsonText = exportBackupData();
    const filename = `macrovivo-respaldo-${getTodayKey()}.json`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const file = new File([jsonText], filename, { type: 'application/json' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: 'Respaldo MacroVivo', files: [file] });
          showToast('Respaldo compartido');
          return;
        }
        if (isNativeAndroid()) {
          await navigator.share({ title: 'Respaldo MacroVivo', text: jsonText });
          showToast('Respaldo compartido');
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Respaldo descargado');
    } catch {
      try {
        await navigator.clipboard.writeText(jsonText);
        showToast('Respaldo JSON copiado al portapapeles');
      } catch {
        showToast('No se pudo exportar el respaldo en este dispositivo');
      }
    }
  });

  $('import-backup-input').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      importBackupData(await file.text());
      state.logs = loadAllLogs();
      state.water = loadAllWater();
      state.pantry = loadPantry();
      state.customFoods = loadCustomFoods();
      state.goals = loadGoals();
      state.workouts = loadWorkouts();
      state.customRoutines = loadCustomRoutines();
      state.customExercises = loadCustomExercises();
      state.measurements = loadMeasurements();
      state.shoppingList = loadShoppingList();
      state.athleteProfile = loadAthleteProfile();
      renderCustomFoods();
      renderDayWorkspace();
      workoutUi?.renderWorkoutView();
      workoutUi?.renderSymmetryView();
      showToast('Respaldo completo importado con éxito');
    } catch {
      showToast('No se pudo leer ese archivo JSON');
    }
    e.target.value = '';
  });

  $('macro-splits-grid').addEventListener('click', e => {
    const card = e.target.closest('[data-split-id]');
    if (!card) return;
    const sp = MACRO_SPLITS.find(x => x.id === card.dataset.splitId);
    if (!sp) return;
    const kcal = Math.max(800, Number($('goal-kcal-input').value) || state.goals.kcal);
    state.goals = {
      ...state.goals,
      kcal,
      p: Math.round((kcal * sp.pPct / 100) / 4),
      c: Math.round((kcal * sp.cPct / 100) / 4),
      f: Math.round((kcal * sp.fPct / 100) / 9)
    };
    saveGoals(state.goals);
    syncGoalsForm();
    renderDayWorkspace();
    showToast(`Perfil "${sp.name}" aplicado`);
  });

  $('manual-goals-form').addEventListener('submit', e => {
    e.preventDefault();
    state.goals = {
      kcal: Math.max(800, Math.round(Number($('goal-kcal-input').value) || 2100)),
      p: Math.max(20, Math.round(Number($('goal-p-input').value) || 140)),
      c: Math.max(0, Math.round(Number($('goal-c-input').value) || 230)),
      f: Math.max(15, Math.round(Number($('goal-f-input').value) || 65)),
      waterMl: Math.max(500, Math.round(Number($('goal-water-input').value) || 2000))
    };
    saveGoals(state.goals);
    renderMacroSplitPresets();
    renderDayWorkspace();
    showToast('Objetivos diarios actualizados');
  });

  $('tdee-calc-form').addEventListener('submit', e => {
    e.preventDefault();
    const sexVal = $('tdee-sex').value;
    const weightVal = Math.max(35, Math.min(220, Number($('tdee-weight').value) || 72));
    const rec = calculateRecommendedGoals({
      sex: sexVal,
      age: $('tdee-age').value,
      weightKg: weightVal,
      heightCm: $('tdee-height').value,
      activity: $('tdee-activity').value,
      goal: $('tdee-goal').value
    });
    state.goals = { ...state.goals, ...rec };
    saveGoals(state.goals);
    state.athleteProfile = {
      ...state.athleteProfile,
      sex: sexVal === 'female' ? 'female' : 'male',
      bodyweightKg: weightVal
    };
    saveAthleteProfile(state.athleteProfile);
    syncGoalsForm();
    renderMacroSplitPresets();
    renderDayWorkspace();
    showToast(`Metas calculadas: ${fmtNum(rec.kcal)} kcal · P ${rec.p}g · C ${rec.c}g · G ${rec.f}g`);
  });

  $('toast-action')?.addEventListener('click', () => {
    const fn = toastActionHandler;
    clearTimeout(toastTimer);
    hideToast();
    if (typeof fn === 'function') fn();
  });

  window.addEventListener('online', syncOnlineStatus);
  window.addEventListener('offline', syncOnlineStatus);
  syncOnlineStatus();

  bindRecipesEvents();
  workoutUi.bindEvents();
  renderDayWorkspace();
  syncGoalsForm();
  initCapacitorNative();

  if (!isNativeAndroid() && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(reg => reg.update().catch(() => {}))
      .catch(() => {});
  }
}

function initCapacitorNative() {
  if (!isNativeAndroid()) return;
  document.documentElement.classList.add('is-native');
  syncNativeStatusBar();
  initOtaUpdater();

  const capApp = window.Capacitor?.Plugins?.App;
  if (!capApp?.addListener) return;

  let lastBackTs = 0;
  capApp.addListener('backButton', () => {
    if (selectSheetCtrl?.closeIfOpen()) {
      return;
    }
    if (workoutUi?.closeOpenModalIfAny()) {
      return;
    }
    if (!$('quick-macro-modal').hidden) {
      closeQuickMacroModal(false);
      return;
    }
    if (!$('batch-modal').hidden) {
      closeBatchModal(false);
      return;
    }
    if (!$('mobile-nav-drawer').hidden) {
      closeMobileDrawer(false);
      return;
    }
    if (!$('search-results-panel').hidden) {
      closeSearchDropdown();
      return;
    }
    if (!$('compare-drop-a').hidden || !$('compare-drop-b').hidden) {
      $('compare-drop-a').hidden = true;
      $('compare-drop-b').hidden = true;
      return;
    }
    if (!$('inspector-card').hidden) {
      $('inspector-card').hidden = true;
      state.inspector = null;
      return;
    }
    if (state.view !== 'calc') {
      switchView('calc');
      return;
    }
    const now = Date.now();
    if (now - lastBackTs < 2000) {
      capApp.exitApp?.();
    } else {
      lastBackTs = now;
      showToast('Pulsa Atrás otra vez para salir', { duration: 1900 });
    }
  });
}

function initOtaUpdater() {
  const ota = window.Capacitor?.Plugins?.OtaUpdater;
  if (!ota) return;

  const badgeEl = $('ota-version-badge');
  const statusEl = $('ota-status-text');
  const checkBtn = $('ota-check-btn');
  const applyBtn = $('ota-apply-btn');
  let checking = false;

  const refreshBadge = async () => {
    try {
      const info = await ota.getInfo();
      const activeVer = info.activeOtaVersion || APP_VERSION;
      if (badgeEl) {
        badgeEl.textContent = info.isUsingOta ? `v${activeVer} · OTA` : `v${activeVer}`;
      }
      if (info.pendingVersion && applyBtn) {
        applyBtn.hidden = false;
        if (statusEl) {
          statusEl.textContent = `La versión v${info.pendingVersion} ya está descargada y lista para aplicarse sin perder tus datos.`;
        }
      }
      return info;
    } catch {
      if (badgeEl) badgeEl.textContent = `v${APP_VERSION}`;
      return { nativeVersionCode: 410, activeOtaVersion: APP_VERSION, isUsingOta: false };
    }
  };

  const applyPendingNow = async () => {
    try {
      await ota.applyPending();
    } catch {
      showToast('No se pudo aplicar la actualización todavía');
    }
  };

  const runCheck = async ({ silent = true } = {}) => {
    if (checking) return;
    if (navigator.onLine === false) {
      if (!silent) {
        if (statusEl) statusEl.textContent = 'Sin conexión a internet. Tus datos y recetas locales siguen funcionando sin conexión.';
        showToast('Sin conexión para buscar actualizaciones');
      }
      return;
    }

    checking = true;
    if (checkBtn) {
      checkBtn.disabled = true;
      checkBtn.textContent = 'Buscando...';
    }

    try {
      const info = await refreshBadge();
      const manifest = await fetchOtaManifest();
      const currentVersion = info.activeOtaVersion || APP_VERSION;
      const decision = evaluateOtaManifest(manifest, {
        currentVersion,
        nativeVersionCode: info.nativeVersionCode
      });

      if (decision.status === 'up-to-date') {
        if (statusEl) {
          statusEl.textContent = `Tu app está al día (v${currentVersion}). Las futuras mejoras de diseño, alimentos y recetas se instalarán automáticamente.`;
        }
        if (!silent) showToast(`MacroVivo v${currentVersion} está al día`);
        return;
      }

      if (decision.status === 'apk-required') {
        if (statusEl) {
          statusEl.textContent = `Hay una versión mayor v${decision.version} que añade funciones nativas nuevas. Descarga el nuevo APK desde GitHub Releases.`;
        }
        showToast(`Nueva versión mayor v${decision.version} disponible (requiere APK)`);
        return;
      }

      if (decision.status === 'ota-available') {
        if (statusEl) {
          statusEl.textContent = `Descargando actualización v${decision.version} en segundo plano...`;
        }
        await ota.downloadAndApply({
          url: decision.bundleUrl,
          version: decision.version,
          sha256: decision.sha256,
          applyImmediately: false
        });
        if (applyBtn) applyBtn.hidden = false;
        if (statusEl) {
          statusEl.textContent = `Versión v${decision.version} descargada y verificada por SHA-256. Aplícala ahora o al volver a abrir la app.`;
        }
        triggerHaptic(16);
        showToast(`Actualización v${decision.version} lista`, {
          actionLabel: 'Aplicar ahora',
          duration: 7000,
          onAction: applyPendingNow
        });
      }
    } catch {
      if (!silent) {
        if (statusEl) statusEl.textContent = 'No pudimos comprobar actualizaciones ahora. Intenta nuevamente más tarde.';
        showToast('No se pudo comprobar actualizaciones');
      }
    } finally {
      checking = false;
      if (checkBtn) {
        checkBtn.disabled = false;
        checkBtn.textContent = 'Buscar actualizaciones';
      }
    }
  };

  checkBtn?.addEventListener('click', () => runCheck({ silent: false }));
  applyBtn?.addEventListener('click', applyPendingNow);

  refreshBadge();
  setTimeout(() => runCheck({ silent: true }), 2500);
}

init();
