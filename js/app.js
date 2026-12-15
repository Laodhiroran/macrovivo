import { FOODS_DB } from '../data/foods.js';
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
  loadAllLogs,
  saveAllLogs,
  loadCustomFoods,
  saveCustomFoods,
  loadGoals,
  saveGoals,
  loadTheme,
  saveTheme,
  exportBackupData,
  importBackupData
} from './storage.js';

const MEAL_LABELS = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  cena: 'Cena',
  snack: 'Snack'
};

const DONUT_CIRCUMFERENCE = 2 * Math.PI * 48; // r = 48 -> ~301.59

const state = {
  view: 'calc',
  dateKey: getTodayKey(),
  mealFilter: 'all',
  logs: loadAllLogs(),
  customFoods: loadCustomFoods(),
  goals: loadGoals(),
  theme: loadTheme(),

  // Búsqueda principal
  searchQuery: '',
  searchParsed: null,
  localResults: [],
  cloudResults: [],
  cloudLoading: false,
  highlightIndex: -1,
  cloudAbort: null,
  cloudDebounce: null,

  // Inspector de alimento activo
  inspector: null, // { food, qty, unitLabel, unitGrams, grams }

  // Comparador Comida X vs Comida Y
  compareA: { food: FOODS_DB.find(f => f.id === 'pechuga-pollo-cocida') || FOODS_DB[0], grams: 150 },
  compareB: { food: FOODS_DB.find(f => f.id === 'salmon-cocido') || FOODS_DB[1], grams: 150 }
};

/* ==========================================================================
   Utilidades DOM y formato
   ========================================================================== */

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

let toastTimer = null;
function showToast(message) {
  const el = $('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function getDefaultMealForHour() {
  const h = new Date().getHours();
  if (h < 11) return 'desayuno';
  if (h < 16) return 'almuerzo';
  if (h < 19) return 'snack';
  return 'cena';
}

/* ==========================================================================
   Tema claro / oscuro y navegación de vistas
   ========================================================================== */

function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  saveTheme(state.theme);
  $('theme-icon-sun').toggleAttribute('hidden', state.theme !== 'dark');
  $('theme-icon-moon').toggleAttribute('hidden', state.theme === 'dark');
}

function switchView(viewName) {
  state.view = viewName;
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.setAttribute('aria-selected', btn.dataset.view === viewName ? 'true' : 'false');
  });
  document.querySelectorAll('.view-panel').forEach(panel => {
    panel.hidden = panel.id !== `view-${viewName}`;
  });

  if (viewName === 'compare') renderCompare();
  if (viewName === 'custom') renderCustomFoods();
  if (viewName === 'goals') syncGoalsForm();
  updateMobileSummaryVisibility();
}

/* ==========================================================================
   Búsqueda principal (Instantánea local + Nube Open Food Facts)
   ========================================================================== */

function getCombinedResults() {
  return [...state.localResults, ...state.cloudResults];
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
    state.highlightIndex = -1;
    $('search-results-panel').hidden = true;
    return;
  }

  const { parsed, results } = searchLocalFoods(rawVal, state.customFoods, 'all', 10);
  state.searchParsed = parsed;
  state.localResults = results;
  state.cloudResults = [];
  state.highlightIndex = results.length > 0 ? 0 : -1;

  const queryForCloud = parsed.isBarcode ? parsed.barcode : parsed.foodQuery;
  state.cloudLoading = queryForCloud.length >= 2;
  renderSearchResults();

  if (queryForCloud.length >= 2) {
    state.cloudDebounce = setTimeout(async () => {
      const controller = new AbortController();
      state.cloudAbort = controller;
      const cloudItems = await searchCloudFoods(rawVal, controller.signal);
      if (controller.signal.aborted) return;
      state.cloudResults = cloudItems;
      state.cloudLoading = false;
      if (state.highlightIndex === -1 && cloudItems.length > 0) {
        state.highlightIndex = 0;
      }
      renderSearchResults();
    }, 340);
  }
}

function renderSearchResultRow(food, flatIndex) {
  const serving = resolveServing(food, state.searchParsed);
  const macros = computeMacros(food, serving.grams);
  const unitHint = serving.unitLabel === 'g' || serving.unitLabel === 'ml'
    ? `${fmtGrams(serving.grams)} ${serving.unitLabel}`
    : `${serving.qty} ${serving.unitLabel} (${fmtGrams(serving.grams)} g)`;

  const sourceBadge = food.source === 'cloud'
    ? '<span class="source-tag cloud">Nube</span>'
    : food.source === 'custom'
      ? '<span class="source-tag custom">Tuyo</span>'
      : '<span class="source-tag local">Verificado</span>';

  const highlightedClass = flatIndex === state.highlightIndex ? ' highlighted' : '';

  return `
    <div class="result-item${highlightedClass}" role="option" data-result-idx="${flatIndex}">
      <div class="result-main" data-action="inspect" data-result-idx="${flatIndex}">
        <div class="result-title-row">
          <span class="result-name">${escapeHtml(food.name)}</span>
          ${sourceBadge}
        </div>
        <div class="result-meta tabular">
          <span>${escapeHtml(unitHint)}</span>
          <span class="macro-pill-inline p">P ${fmtGrams(macros.p)}g</span>
          <span class="macro-pill-inline c">C ${fmtGrams(macros.c)}g</span>
          <span class="macro-pill-inline f">G ${fmtGrams(macros.f)}g</span>
        </div>
      </div>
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
      <div class="results-section-head"><span>Buscando en la nube (Open Food Facts)</span></div>
      <div class="cloud-loading"><span class="spinner"></span> Buscando marcas y productos globales…</div>
    `;
  } else if (state.cloudResults.length > 0) {
    const n = state.cloudResults.length;
    html += `<div class="results-section-head"><span>Nube global · Open Food Facts</span><span>${n} ${n === 1 ? 'producto' : 'productos'}</span></div>`;
    for (const food of state.cloudResults) {
      html += renderSearchResultRow(food, idx++);
    }
  }

  if (!html) {
    html = `
      <div class="search-empty-state">
        No encontramos "<strong>${escapeHtml(state.searchQuery)}</strong>". Prueba con otro nombre o
        <button type="button" class="link-btn" id="empty-create-custom-btn">créalo en Mis alimentos</button>.
      </div>
    `;
  }

  panel.innerHTML = html;
  panel.hidden = false;
}

function closeSearchDropdown() {
  $('search-results-panel').hidden = true;
  state.highlightIndex = -1;
}

/* ==========================================================================
   Tarjeta Inspectora de Alimento (Macros al instante + ajuste de porción)
   ========================================================================== */

function openInspector(food, parsedInput = null) {
  const serving = resolveServing(food, parsedInput);
  state.inspector = {
    food,
    qty: serving.qty,
    unitLabel: serving.unitLabel,
    unitGrams: serving.unitGrams,
    grams: serving.grams
  };
  closeSearchDropdown();
  renderInspector();
  $('inspector-card').hidden = false;
  $('inspector-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderInspector() {
  const ins = state.inspector;
  if (!ins) return;

  const { food, qty, unitLabel, grams } = ins;
  const macros = computeMacros(food, grams);

  $('inspector-name').textContent = food.name;

  const sourceText = food.source === 'cloud'
    ? 'Nube · Open Food Facts'
    : food.source === 'custom'
      ? 'Alimento personalizado'
      : 'Base nutricional verificada';
  const baseUnit = food.liquid ? '100 ml' : '100 g';
  $('inspector-sub').innerHTML = `
    <span class="source-tag ${food.source || 'local'}">${sourceText}</span>
    <span class="tabular">Por ${baseUnit}: ${food.kcal} kcal · P ${fmtGrams(food.p)}g · C ${fmtGrams(food.c)}g · G ${fmtGrams(food.f)}g</span>
  `;

  $('inspector-qty-input').value = Number.isInteger(round1(qty)) ? round1(qty) : round1(qty);
  $('inspector-unit-label').textContent = unitLabel;

  // Botones de porciones rápidas
  const baseLabel = food.liquid ? 'ml' : 'g';
  const presets = [
    { label: `100 ${baseLabel}`, qty: 100, unitLabel: baseLabel, unitGrams: 1 },
    { label: `150 ${baseLabel}`, qty: 150, unitLabel: baseLabel, unitGrams: 1 },
    { label: `200 ${baseLabel}`, qty: 200, unitLabel: baseLabel, unitGrams: 1 },
    ...(food.units || []).map(u => ({
      label: `1 ${u.label} (${u.g}${baseLabel})`,
      qty: 1,
      unitLabel: u.label,
      unitGrams: u.g
    }))
  ];

  $('inspector-unit-presets').innerHTML = presets.map((p, i) => {
    const isActive = p.unitLabel === unitLabel && Math.abs(p.unitGrams * p.qty - grams) < 0.2;
    return `<button type="button" class="unit-pill${isActive ? ' active' : ''}" data-preset-idx="${i}">${escapeHtml(p.label)}</button>`;
  }).join('');

  $('inspector-unit-presets')._presets = presets;

  // Macros calculados
  $('ins-kcal').textContent = fmtNum(macros.kcal);
  $('ins-p').textContent = `${fmtGrams(macros.p)}g`;
  $('ins-c').textContent = `${fmtGrams(macros.c)}g`;
  $('ins-f').textContent = `${fmtGrams(macros.f)}g`;

  $('ins-bar-p').style.width = `${macros.pctP}%`;
  $('ins-bar-c').style.width = `${macros.pctC}%`;
  $('ins-bar-f').style.width = `${macros.pctF}%`;

  const totalWeightText = unitLabel === baseLabel
    ? `${fmtGrams(grams)} ${baseLabel}`
    : `${fmtGrams(qty)} × ${unitLabel} = ${fmtGrams(grams)} ${baseLabel}`;

  $('inspector-extras').innerHTML = `
    <span><strong>Porción:</strong> ${escapeHtml(totalWeightText)}</span>
    <span><strong>Fibra:</strong> ${fmtGrams(macros.fiber)} g</span>
    <span><strong>Azúcares:</strong> ${fmtGrams(macros.sugar)} g</span>
    <span><strong>Reparto:</strong> ${macros.pctP}% P · ${macros.pctC}% C · ${macros.pctF}% G</span>
  `;
}

function updateInspectorQuantity(newQty) {
  if (!state.inspector) return;
  const safe = Math.max(0.1, Number(newQty) || 0.1);
  state.inspector.qty = round1(safe);
  state.inspector.grams = round1(safe * state.inspector.unitGrams);
  renderInspector();
}

/* ==========================================================================
   Registro diario (Lista de comidas + Resumen + SVG Donut)
   ========================================================================== */

function getDayEntries(dateKey = state.dateKey) {
  return state.logs[dateKey] || [];
}

function addEntryToDay(food, grams, meal) {
  const safeGrams = Math.max(1, round1(grams));
  const targetMeal = meal || $('inspector-meal-select').value || getDefaultMealForHour();
  const list = [...getDayEntries()];
  list.push({
    uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    food: {
      id: food.id,
      name: food.name,
      kcal: food.kcal,
      p: food.p,
      c: food.c,
      f: food.f,
      fiber: food.fiber || 0,
      sugar: food.sugar || 0,
      liquid: !!food.liquid,
      source: food.source || 'local'
    },
    grams: safeGrams,
    meal: targetMeal
  });
  state.logs[state.dateKey] = list;
  saveAllLogs(state.logs);
  renderDayWorkspace();
}

function updateEntryGrams(uid, newGrams) {
  const list = getDayEntries();
  const item = list.find(e => e.uid === uid);
  if (!item) return;
  item.grams = Math.max(1, round1(newGrams));
  saveAllLogs(state.logs);
  renderDayWorkspace();
}

function removeEntry(uid) {
  state.logs[state.dateKey] = getDayEntries().filter(e => e.uid !== uid);
  saveAllLogs(state.logs);
  renderDayWorkspace();
  showToast('Comida eliminada');
}

function loadSampleMeal() {
  const samples = [
    { id: 'pechuga-pollo-cocida', grams: 180, meal: 'almuerzo' },
    { id: 'arroz-blanco-cocido', grams: 160, meal: 'almuerzo' },
    { id: 'palta-aguacate', grams: 75, meal: 'almuerzo' },
    { id: 'brocoli', grams: 120, meal: 'almuerzo' }
  ];
  for (const s of samples) {
    const f = FOODS_DB.find(x => x.id === s.id);
    if (f) addEntryToDay(f, s.grams, s.meal);
  }
  showToast('Ejemplo de almuerzo cargado');
}

function renderDateHeader() {
  $('current-date-label').textContent = formatFriendlyDate(state.dateKey);
  $('date-picker-input').value = state.dateKey;
}

function renderDayWorkspace() {
  renderDateHeader();

  const allDayEntries = getDayEntries();
  const visibleEntries = state.mealFilter === 'all'
    ? allDayEntries
    : allDayEntries.filter(e => e.meal === state.mealFilter);

  const count = visibleEntries.length;
  $('entries-count-badge').textContent = count === 1 ? '1 alimento' : `${count} alimentos`;
  $('summary-scope-label').textContent = state.mealFilter === 'all'
    ? formatFriendlyDate(state.dateKey)
    : MEAL_LABELS[state.mealFilter];

  const listEl = $('logged-food-list');
  $('list-footer-actions').hidden = allDayEntries.length === 0;

  if (visibleEntries.length === 0) {
    const emptyMsg = allDayEntries.length === 0
      ? 'Busca arriba cualquier comida (ej. "200g pollo", "2 huevos", "1 palta") y agrégala para ver tus macros acumulados.'
      : `Aún no agregaste alimentos en ${MEAL_LABELS[state.mealFilter]}.`;
    listEl.innerHTML = `
      <div class="empty-log">
        <h3>${allDayEntries.length === 0 ? 'Tu lista está vacía' : 'Sin comidas en esta sección'}</h3>
        <p>${escapeHtml(emptyMsg)}</p>
        ${allDayEntries.length === 0 ? '<button type="button" class="btn-secondary" id="load-sample-btn">Cargar ejemplo de almuerzo</button>' : ''}
      </div>
    `;
  } else {
    listEl.innerHTML = visibleEntries.map(entry => {
      const m = computeMacros(entry.food, entry.grams);
      const unitStr = entry.food.liquid ? 'ml' : 'g';
      return `
        <div class="food-entry" data-uid="${entry.uid}">
          <div>
            <div class="entry-head">
              <span class="entry-meal-badge">${MEAL_LABELS[entry.meal] || 'Comida'}</span>
              <span class="entry-name">${escapeHtml(entry.food.name)}</span>
            </div>
            <div class="entry-macros-row tabular">
              <span class="entry-kcal">${fmtNum(m.kcal)} kcal</span>
              <span class="macro-pill-inline p">P ${fmtGrams(m.p)}g</span>
              <span class="macro-pill-inline c">C ${fmtGrams(m.c)}g</span>
              <span class="macro-pill-inline f">G ${fmtGrams(m.f)}g</span>
              ${m.fiber > 0 ? `<span style="color: var(--ink-muted);">Fib ${fmtGrams(m.fiber)}g</span>` : ''}
            </div>
          </div>

          <div class="entry-controls">
            <div class="entry-gram-box">
              <button type="button" class="entry-gram-btn" data-entry-action="dec" data-uid="${entry.uid}" aria-label="Restar 10 gramos">−</button>
              <input type="number" class="entry-gram-input tabular" data-entry-action="input" data-uid="${entry.uid}" value="${fmtGrams(entry.grams)}" min="1" step="any" aria-label="Cantidad en ${unitStr}" />
              <span class="entry-unit-suffix">${unitStr}</span>
              <button type="button" class="entry-gram-btn" data-entry-action="inc" data-uid="${entry.uid}" aria-label="Sumar 10 gramos">+</button>
            </div>
            <button type="button" class="entry-remove-btn" data-entry-action="remove" data-uid="${entry.uid}" title="Eliminar" aria-label="Eliminar alimento">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Calcular totales del alcance activo
  const totals = visibleEntries.reduce((acc, entry) => {
    const m = computeMacros(entry.food, entry.grams);
    acc.kcal += m.kcal;
    acc.p += m.p;
    acc.c += m.c;
    acc.f += m.f;
    acc.fiber += m.fiber;
    acc.sugar += m.sugar;
    return acc;
  }, { kcal: 0, p: 0, c: 0, f: 0, fiber: 0, sugar: 0 });

  renderSummaryPanel(totals);
  updateMobileSummaryVisibility(totals, allDayEntries.length);
}

function renderSummaryPanel(totals) {
  const g = state.goals;
  const macroKcal = totals.p * 4 + totals.c * 4 + totals.f * 9;
  const pctP = macroKcal > 0 ? Math.round((totals.p * 4 / macroKcal) * 100) : 0;
  const pctC = macroKcal > 0 ? Math.round((totals.c * 4 / macroKcal) * 100) : 0;
  const pctF = macroKcal > 0 ? Math.max(0, 100 - pctP - pctC) : 0;

  $('total-kcal').textContent = fmtNum(totals.kcal);
  $('goal-kcal-display').textContent = `${fmtNum(g.kcal)} kcal`;
  $('total-fiber').textContent = `${fmtGrams(totals.fiber)} g`;
  $('total-sugar').textContent = `${fmtGrams(totals.sugar)} g`;

  const remaining = g.kcal - Math.round(totals.kcal);
  const remPill = $('kcal-remaining-pill');
  if (remaining >= 0) {
    remPill.textContent = `Faltan ${fmtNum(remaining)} kcal`;
    remPill.classList.remove('over');
  } else {
    remPill.textContent = `+${fmtNum(Math.abs(remaining))} kcal sobre tu meta`;
    remPill.classList.add('over');
  }

  $('total-p').textContent = `${fmtGrams(totals.p)} g`;
  $('total-c').textContent = `${fmtGrams(totals.c)} g`;
  $('total-f').textContent = `${fmtGrams(totals.f)} g`;

  $('goal-p-lbl').textContent = `${g.p} g`;
  $('goal-c-lbl').textContent = `${g.c} g`;
  $('goal-f-lbl').textContent = `${g.f} g`;

  $('pct-p-lbl').textContent = `(${pctP}%)`;
  $('pct-c-lbl').textContent = `(${pctC}%)`;
  $('pct-f-lbl').textContent = `(${pctF}%)`;

  $('prog-p').style.width = `${Math.min(100, g.p > 0 ? (totals.p / g.p) * 100 : 0)}%`;
  $('prog-c').style.width = `${Math.min(100, g.c > 0 ? (totals.c / g.c) * 100 : 0)}%`;
  $('prog-f').style.width = `${Math.min(100, g.f > 0 ? (totals.f / g.f) * 100 : 0)}%`;

  // SVG Donut segments
  const lenP = macroKcal > 0 ? (totals.p * 4 / macroKcal) * DONUT_CIRCUMFERENCE : 0;
  const lenC = macroKcal > 0 ? (totals.c * 4 / macroKcal) * DONUT_CIRCUMFERENCE : 0;
  const lenF = macroKcal > 0 ? (totals.f * 9 / macroKcal) * DONUT_CIRCUMFERENCE : 0;

  $('donut-p').setAttribute('stroke-dasharray', `${lenP} ${DONUT_CIRCUMFERENCE}`);
  $('donut-p').setAttribute('stroke-dashoffset', '0');

  $('donut-c').setAttribute('stroke-dasharray', `${lenC} ${DONUT_CIRCUMFERENCE}`);
  $('donut-c').setAttribute('stroke-dashoffset', `${-lenP}`);

  $('donut-f').setAttribute('stroke-dasharray', `${lenF} ${DONUT_CIRCUMFERENCE}`);
  $('donut-f').setAttribute('stroke-dashoffset', `${-(lenP + lenC)}`);
}

let summaryInView = false;

function updateMobileSummaryVisibility(totals, totalItems) {
  const bar = $('mobile-summary-bar');
  if (!bar) return;
  const entries = getDayEntries();
  const hasEntries = (typeof totalItems === 'number' ? totalItems : entries.length) > 0;
  bar.hidden = state.view !== 'calc' || !hasEntries || summaryInView;

  if (totals) {
    $('mobile-summary-text').textContent = `${fmtNum(totals.kcal)} kcal · P ${fmtGrams(totals.p)}g · C ${fmtGrams(totals.c)}g · G ${fmtGrams(totals.f)}g`;
  }
}

async function copyDaySummary() {
  const entries = getDayEntries();
  if (entries.length === 0) return;

  let totalKcal = 0, totalP = 0, totalC = 0, totalF = 0;
  const lines = [`MacroVivo — ${formatFriendlyDate(state.dateKey)} (${state.dateKey})`, ''];

  for (const e of entries) {
    const m = computeMacros(e.food, e.grams);
    totalKcal += m.kcal;
    totalP += m.p;
    totalC += m.c;
    totalF += m.f;
    const u = e.food.liquid ? 'ml' : 'g';
    lines.push(`• [${MEAL_LABELS[e.meal]}] ${e.food.name} (${fmtGrams(e.grams)}${u}): ${m.kcal} kcal | P ${fmtGrams(m.p)}g · C ${fmtGrams(m.c)}g · G ${fmtGrams(m.f)}g`);
  }

  lines.push('');
  lines.push(`TOTAL: ${Math.round(totalKcal)} kcal | Proteína ${fmtGrams(totalP)}g · Carbs ${fmtGrams(totalC)}g · Grasas ${fmtGrams(totalF)}g`);
  const text = lines.join('\n');

  try {
    await navigator.clipboard.writeText(text);
    showToast('Resumen copiado al portapapeles');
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

/* ==========================================================================
   Modal: Varios alimentos a la vez (Comida X, Comida Y, Comida Z...)
   ========================================================================== */

function parseBatchLines(text) {
  return text
    .split(/\n+/)
    .map(l => l.trim())
    .filter(Boolean)
    .map(line => {
      const { parsed, results } = searchLocalFoods(line, state.customFoods, 'all', 1);
      const best = results[0] || null;
      if (!best) return { line, parsed, food: null };
      const serving = resolveServing(best, parsed);
      const macros = computeMacros(best, serving.grams);
      return { line, parsed, food: best, serving, macros };
    });
}

function renderBatchPreview() {
  const text = $('batch-textarea').value;
  const items = parseBatchLines(text);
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
  const text = $('batch-textarea').value;
  const items = parseBatchLines(text);
  if (items.length === 0) {
    showToast('Escribe al menos una comida');
    return;
  }

  const meal = $('batch-meal-select').value;
  const btn = $('batch-confirm-btn');
  btn.disabled = true;
  btn.textContent = 'Agregando…';

  let added = 0;
  for (const item of items) {
    if (item.food) {
      addEntryToDay(item.food, item.serving.grams, meal);
      added++;
    } else {
      // Intentar resolver en la nube Open Food Facts
      const cloudMatches = await searchCloudFoods(item.line);
      if (cloudMatches.length > 0) {
        const bestCloud = cloudMatches[0];
        const serving = resolveServing(bestCloud, item.parsed);
        addEntryToDay(bestCloud, serving.grams, meal);
        added++;
      }
    }
  }

  btn.disabled = false;
  btn.textContent = 'Agregar todo';
  $('batch-modal').hidden = true;
  $('batch-textarea').value = '';
  $('batch-preview').innerHTML = '';
  showToast(added > 0 ? `Se agregaron ${added} comidas a tu lista` : 'No se pudieron reconocer las comidas');
}

/* ==========================================================================
   Vista 2: Comparador Comida X vs Comida Y
   ========================================================================== */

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
    renderCompareDrop(drop, results, parsed, side);

    if (parsed.foodQuery.length >= 2) {
      timer = setTimeout(async () => {
        ctrl = new AbortController();
        const cloud = await searchCloudFoods(val, ctrl.signal);
        if (ctrl.signal.aborted) return;
        renderCompareDrop(drop, [...results, ...cloud.slice(0, 5)], parsed, side);
      }, 350);
    }
  });

  gramsInput.addEventListener('input', () => {
    const g = Math.max(1, Number(gramsInput.value) || 1);
    state[key].grams = g;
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

function renderCompareDrop(dropEl, items, parsed, side) {
  dropEl._items = items;
  if (items.length === 0) {
    dropEl.innerHTML = '<div class="search-empty-state">Sin coincidencias</div>';
    dropEl.hidden = false;
    return;
  }
  dropEl.innerHTML = items.map((food, i) => `
    <button type="button" class="result-item" data-cmp-idx="${i}" data-side="${side}">
      <div class="result-main">
        <div class="result-name">${escapeHtml(food.name)}</div>
        <div class="result-meta tabular">Por 100g: ${food.kcal} kcal · P ${fmtGrams(food.p)}g · C ${fmtGrams(food.c)}g · G ${fmtGrams(food.f)}g</div>
      </div>
    </button>
  `).join('');
  dropEl.hidden = false;
}

function renderCompare() {
  const a = state.compareA;
  const b = state.compareB;
  const mA = computeMacros(a.food, a.grams);
  const mB = computeMacros(b.food, b.grams);

  $('compare-grams-a').value = Math.round(a.grams);
  $('compare-grams-b').value = Math.round(b.grams);

  const renderBox = (food, grams, m) => `
    <div class="compare-selected-name">${escapeHtml(food.name)}</div>
    <div class="result-meta tabular" style="margin-top: 6px;">
      <span><strong>${fmtGrams(grams)} ${food.liquid ? 'ml' : 'g'}</strong></span>
      <span><strong>${fmtNum(m.kcal)} kcal</strong></span>
      <span class="macro-pill-inline p">P ${fmtGrams(m.p)}g</span>
      <span class="macro-pill-inline c">C ${fmtGrams(m.c)}g</span>
      <span class="macro-pill-inline f">G ${fmtGrams(m.f)}g</span>
    </div>
  `;

  $('compare-card-a').innerHTML = renderBox(a.food, a.grams, mA);
  $('compare-card-b').innerHTML = renderBox(b.food, b.grams, mB);

  const metrics = [
    { label: 'Calorías', unit: 'kcal', vA: mA.kcal, vB: mB.kcal, cls: 'p', barColor: 'var(--accent)' },
    { label: 'Proteínas', unit: 'g', vA: mA.p, vB: mB.p, cls: 'p', barColor: 'var(--protein)' },
    { label: 'Carbohidratos', unit: 'g', vA: mA.c, vB: mB.c, cls: 'c', barColor: 'var(--carbs)' },
    { label: 'Grasas', unit: 'g', vA: mA.f, vB: mB.f, cls: 'f', barColor: 'var(--fat)' },
    { label: 'Fibra', unit: 'g', vA: mA.fiber, vB: mB.fiber, cls: 'f', barColor: 'var(--fiber)' }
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
            <div class="dual-bar-top tabular">
              <span>Comida X</span>
              <strong>${fmtGrams(mt.vA)} ${mt.unit}</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${wA}%; background: ${mt.barColor};"></div>
            </div>
          </div>
          <div class="dual-bar-item">
            <div class="dual-bar-top tabular">
              <span>Comida Y</span>
              <strong>${fmtGrams(mt.vB)} ${mt.unit}</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${wB}%; background: ${mt.barColor}; opacity: 0.72;"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  $('compare-bars-output').innerHTML = `
    <div class="panel-header" style="margin-bottom: 4px;">
      <h3 class="panel-title">Comparativa nutricional</h3>
      <button type="button" class="btn-secondary" id="compare-add-both-btn">+ Agregar ambas a mi día</button>
    </div>
    ${rowsHtml}
  `;
}

/* ==========================================================================
   Vista 3: Alimentos personalizados + Respaldo JSON
   ========================================================================== */

function renderCustomFoods() {
  const list = state.customFoods;
  $('custom-count-badge').textContent = `${list.length}`;
  const container = $('custom-foods-list');

  if (list.length === 0) {
    container.innerHTML = '<div class="search-empty-state">Todavía no guardaste alimentos personalizados. Crea uno a la izquierda y aparecerá en tu buscador.</div>';
    return;
  }

  container.innerHTML = list.map(food => `
    <div class="custom-food-row">
      <div>
        <div class="entry-name">${escapeHtml(food.name)}</div>
        <div class="result-meta tabular">
          <span>Por 100g: <strong>${food.kcal} kcal</strong></span>
          <span class="macro-pill-inline p">P ${fmtGrams(food.p)}g</span>
          <span class="macro-pill-inline c">C ${fmtGrams(food.c)}g</span>
          <span class="macro-pill-inline f">G ${fmtGrams(food.f)}g</span>
        </div>
      </div>
      <div style="display:flex; gap:6px; align-items:center;">
        <button type="button" class="btn-secondary" data-cf-action="use" data-cf-id="${food.id}">Usar</button>
        <button type="button" class="entry-remove-btn" data-cf-action="delete" data-cf-id="${food.id}" aria-label="Eliminar alimento personalizado">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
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

  const newFood = {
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
  };

  state.customFoods.unshift(newFood);
  saveCustomFoods(state.customFoods);
  e.target.reset();
  $('cf-serving-g').value = '100';
  $('cf-p').value = '0';
  $('cf-c').value = '0';
  $('cf-f').value = '0';
  $('cf-fiber').value = '0';
  renderCustomFoods();
  showToast(`"${name}" guardado en tus alimentos`);
}

/* ==========================================================================
   Vista 4: Objetivos diarios y calculadora TDEE
   ========================================================================== */

function syncGoalsForm() {
  $('goal-kcal-input').value = state.goals.kcal;
  $('goal-p-input').value = state.goals.p;
  $('goal-c-input').value = state.goals.c;
  $('goal-f-input').value = state.goals.f;
}

/* ==========================================================================
   Inicialización y Wiring de Eventos
   ========================================================================== */

function init() {
  applyTheme(state.theme);
  $('inspector-meal-select').value = getDefaultMealForHour();
  $('batch-meal-select').value = getDefaultMealForHour();

  // Navegación principal
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });
  $('brand-home').addEventListener('click', e => {
    e.preventDefault();
    switchView('calc');
  });
  $('jump-to-goals-btn').addEventListener('click', () => switchView('goals'));
  $('theme-toggle-btn').addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // Navegación de fecha
  $('date-prev-btn').addEventListener('click', () => {
    state.dateKey = shiftDateKey(state.dateKey, -1);
    renderDayWorkspace();
  });
  $('date-next-btn').addEventListener('click', () => {
    state.dateKey = shiftDateKey(state.dateKey, 1);
    renderDayWorkspace();
  });
  $('date-picker-input').addEventListener('change', e => {
    if (e.target.value) {
      state.dateKey = e.target.value;
      renderDayWorkspace();
    }
  });

  // Buscador principal
  const searchInput = $('food-search-input');
  searchInput.addEventListener('input', e => handleSearchInput(e.target.value));
  searchInput.addEventListener('focus', () => {
    if (state.searchQuery.trim()) renderSearchResults();
  });
  searchInput.addEventListener('keydown', e => {
    const combined = getCombinedResults();
    if (e.key === 'Escape') {
      closeSearchDropdown();
      return;
    }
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

  // Clic fuera del buscador cierra dropdowns
  document.addEventListener('click', e => {
    if (!$('search-zone').contains(e.target)) {
      closeSearchDropdown();
    }
    if (!e.target.closest('.compare-picker')) {
      $('compare-drop-a').hidden = true;
      $('compare-drop-b').hidden = true;
    }
  });

  // Clics en resultados del dropdown
  $('search-results-panel').addEventListener('click', e => {
    if (e.target.id === 'empty-create-custom-btn') {
      closeSearchDropdown();
      $('cf-name').value = state.searchParsed?.foodQuery || state.searchQuery;
      switchView('custom');
      return;
    }
    const actionEl = e.target.closest('[data-result-idx]');
    if (!actionEl) return;
    const idx = Number(actionEl.dataset.resultIdx);
    const food = getCombinedResults()[idx];
    if (!food) return;

    if (actionEl.dataset.action === 'quick-add') {
      const serving = resolveServing(food, state.searchParsed);
      addEntryToDay(food, serving.grams);
      closeSearchDropdown();
      searchInput.value = '';
      handleSearchInput('');
      showToast(`Agregado: ${food.name}`);
    } else {
      openInspector(food, state.searchParsed);
    }
  });

  // Chips de prueba rápida
  $('quick-suggestions').addEventListener('click', e => {
    const chip = e.target.closest('[data-quick]');
    if (!chip) return;
    const text = chip.dataset.quick;
    searchInput.value = text;
    const { parsed, results } = searchLocalFoods(text, state.customFoods, 'all', 1);
    if (results[0]) {
      openInspector(results[0], parsed);
    }
  });

  // Controles de la Tarjeta Inspectora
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

  $('inspector-add-btn').addEventListener('click', () => {
    if (!state.inspector) return;
    const { food, grams } = state.inspector;
    const meal = $('inspector-meal-select').value;
    addEntryToDay(food, grams, meal);
    $('inspector-card').hidden = true;
    state.inspector = null;
    searchInput.value = '';
    handleSearchInput('');
    showToast(`Agregado: ${food.name}`);
  });

  // Filtros de comida
  $('meal-filter-bar').addEventListener('click', e => {
    const pill = e.target.closest('[data-meal]');
    if (!pill) return;
    state.mealFilter = pill.dataset.meal;
    document.querySelectorAll('.meal-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.meal === state.mealFilter);
    });
    renderDayWorkspace();
  });

  // Interacciones en la lista de comidas del día
  $('logged-food-list').addEventListener('click', e => {
    if (e.target.id === 'load-sample-btn') {
      loadSampleMeal();
      return;
    }
    const btn = e.target.closest('[data-entry-action]');
    if (!btn) return;
    const uid = btn.dataset.uid;
    const action = btn.dataset.entryAction;
    const entry = getDayEntries().find(x => x.uid === uid);
    if (!entry) return;

    if (action === 'dec') updateEntryGrams(uid, Math.max(5, entry.grams - 10));
    else if (action === 'inc') updateEntryGrams(uid, entry.grams + 10);
    else if (action === 'remove') removeEntry(uid);
  });

  $('logged-food-list').addEventListener('change', e => {
    const inp = e.target.closest('[data-entry-action="input"]');
    if (!inp) return;
    const val = Number(inp.value);
    if (Number.isFinite(val) && val > 0) {
      updateEntryGrams(inp.dataset.uid, val);
    }
  });

  $('copy-summary-btn').addEventListener('click', copyDaySummary);
  $('clear-day-btn').addEventListener('click', () => {
    if (getDayEntries().length === 0) return;
    state.logs[state.dateKey] = [];
    saveAllLogs(state.logs);
    renderDayWorkspace();
    showToast('Día limpiado');
  });

  // Barra resumen móvil
  $('mobile-summary-bar').addEventListener('click', () => {
    $('summary-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Modal entrada múltiple
  $('open-batch-btn').addEventListener('click', () => {
    $('batch-modal').hidden = false;
    $('batch-textarea').focus();
  });
  $('batch-close-btn').addEventListener('click', () => {
    $('batch-modal').hidden = true;
  });
  $('batch-modal').addEventListener('click', e => {
    if (e.target === $('batch-modal')) $('batch-modal').hidden = true;
  });
  $('batch-textarea').addEventListener('input', renderBatchPreview);
  $('batch-confirm-btn').addEventListener('click', confirmBatchAdd);

  // Comparador Comida X vs Comida Y
  setupCompareSearch('a');
  setupCompareSearch('b');
  $('compare-bars-output').addEventListener('click', e => {
    if (e.target.id === 'compare-add-both-btn') {
      addEntryToDay(state.compareA.food, state.compareA.grams);
      addEntryToDay(state.compareB.food, state.compareB.grams);
      switchView('calc');
      showToast('Ambas comidas agregadas a tu día');
    }
  });

  // Alimentos personalizados & respaldo
  $('custom-food-form').addEventListener('submit', handleCreateCustomFood);
  $('custom-foods-list').addEventListener('click', e => {
    const btn = e.target.closest('[data-cf-action]');
    if (!btn) return;
    const id = btn.dataset.cfId;
    if (btn.dataset.cfAction === 'delete') {
      state.customFoods = state.customFoods.filter(f => f.id !== id);
      saveCustomFoods(state.customFoods);
      renderCustomFoods();
      showToast('Alimento eliminado');
    } else if (btn.dataset.cfAction === 'use') {
      const food = state.customFoods.find(f => f.id === id);
      if (food) {
        switchView('calc');
        openInspector(food);
      }
    }
  });

  $('export-backup-btn').addEventListener('click', () => {
    const blob = new Blob([exportBackupData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `macrovivo-respaldo-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo descargado');
  });

  $('import-backup-input').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackupData(text);
      state.logs = loadAllLogs();
      state.customFoods = loadCustomFoods();
      state.goals = loadGoals();
      renderCustomFoods();
      renderDayWorkspace();
      showToast('Respaldo importado con éxito');
    } catch {
      showToast('No se pudo leer ese archivo JSON');
    }
    e.target.value = '';
  });

  // Objetivos y TDEE
  $('manual-goals-form').addEventListener('submit', e => {
    e.preventDefault();
    state.goals = {
      kcal: Math.max(800, Math.round(Number($('goal-kcal-input').value) || 2100)),
      p: Math.max(20, Math.round(Number($('goal-p-input').value) || 140)),
      c: Math.max(0, Math.round(Number($('goal-c-input').value) || 230)),
      f: Math.max(15, Math.round(Number($('goal-f-input').value) || 65))
    };
    saveGoals(state.goals);
    renderDayWorkspace();
    showToast('Objetivos diarios actualizados');
  });

  $('tdee-calc-form').addEventListener('submit', e => {
    e.preventDefault();
    const rec = calculateRecommendedGoals({
      sex: $('tdee-sex').value,
      age: $('tdee-age').value,
      weightKg: $('tdee-weight').value,
      heightCm: $('tdee-height').value,
      activity: $('tdee-activity').value,
      goal: $('tdee-goal').value
    });
    state.goals = rec;
    saveGoals(state.goals);
    syncGoalsForm();
    renderDayWorkspace();
    showToast(`Metas calculadas: ${fmtNum(rec.kcal)} kcal · P ${rec.p}g · C ${rec.c}g · G ${rec.f}g`);
  });

  // Ocultar barra flotante móvil cuando el resumen ya está visible
  if ('IntersectionObserver' in window && $('summary-section')) {
    const obs = new IntersectionObserver(entries => {
      summaryInView = entries[0]?.isIntersecting || false;
      updateMobileSummaryVisibility();
    }, { threshold: 0.2 });
    obs.observe($('summary-section'));
  }

  // Render inicial
  renderDayWorkspace();
  syncGoalsForm();

  // Service Worker para acceso rápido y soporte offline
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
