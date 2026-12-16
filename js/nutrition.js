import { FOODS_DB } from '../data/foods.js';

const cloudCache = new Map();

/**
 * Normaliza texto eliminando acentos, signos y espacios duplicados.
 */
export function normalizeText(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s./-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parsea fracciones simples o números decimales ("1/2", "1,5", "200").
 */
function parseNumericToken(token) {
  if (!token) return null;
  const cleaned = token.replace(',', '.').trim();
  if (/^\d+\/\d+$/.test(cleaned)) {
    const [a, b] = cleaned.split('/').map(Number);
    return b ? a / b : null;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

const UNIT_MAP = {
  g: 'g', gr: 'g', grs: 'g', gramo: 'g', gramos: 'g',
  kg: 'kg', kilo: 'kg', kilos: 'kg',
  ml: 'ml', cc: 'ml', mililitro: 'ml', mililitros: 'ml',
  l: 'l', lt: 'l', litro: 'l', litros: 'l',
  oz: 'oz', onza: 'oz', onzas: 'oz',
  taza: 'taza', tazas: 'taza', cup: 'taza', cups: 'taza',
  vaso: 'vaso', vasos: 'vaso',
  cda: 'cucharada', cdas: 'cucharada', cucharada: 'cucharada', cucharadas: 'cucharada', tbsp: 'cucharada',
  cdta: 'cucharadita', cdtas: 'cucharadita', cucharadita: 'cucharadita', cucharaditas: 'cucharadita', tsp: 'cucharadita',
  unidad: 'unidad', unidades: 'unidad', unid: 'unidad', u: 'unidad', pieza: 'unidad', piezas: 'unidad',
  rebanada: 'rebanada', rebanadas: 'rebanada', tajada: 'tajada', tajadas: 'tajada', slice: 'tajada',
  porcion: 'porcion', porciones: 'porcion', plato: 'plato', platos: 'plato',
  scoop: 'scoop', scoops: 'scoop', cazo: 'scoop',
  lata: 'lata', latas: 'lata',
  filete: 'filete', filetes: 'filete',
  mitad: 'mitad', media: 'mitad', medio: 'mitad',
  punado: 'punado', punados: 'punado',
  barra: 'barra', barras: 'barra',
  paquete: 'paquete', paquetes: 'paquete',
  tira: 'tira', tiras: 'tira',
  bola: 'bola', bolas: 'bola',
  copa: 'copa', copas: 'copa',
  botella: 'botella', botellas: 'botella',
  cuarto: 'cuarto'
};

/**
 * Extrae cantidad, unidad y nombre del alimento desde entradas naturales como:
 * "200g pechuga de pollo", "2 huevos", "1 taza de arroz", "palta 80g", "7750243055352".
 */
export function parseQueryInput(rawInput = '') {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { raw: '', foodQuery: '', amount: null, unitKey: null, isBarcode: false };
  }

  // Detección de código de barras (8 a 14 dígitos)
  const digitsOnly = trimmed.replace(/\s+/g, '');
  if (/^\d{8,14}$/.test(digitsOnly)) {
    return { raw: trimmed, foodQuery: digitsOnly, amount: null, unitKey: null, isBarcode: true, barcode: digitsOnly };
  }

  const norm = normalizeText(trimmed);

  // Caso especial: "media palta" o "medio platano"
  const halfMatch = norm.match(/^(medi[oa])\s+(.+)$/);
  if (halfMatch) {
    return { raw: trimmed, foodQuery: halfMatch[2].replace(/^de\s+/, ''), amount: 0.5, unitKey: 'unidad', isBarcode: false };
  }

  // Patrón prefijo: "<cantidad> [unidad] [de] <alimento>"
  const prefixMatch = norm.match(/^(\d+(?:[.,]\d+)?|\d+\/\d+)\s*([a-z]+)?(?:\s+de)?\s+(.+)$/);
  if (prefixMatch) {
    const qty = parseNumericToken(prefixMatch[1]);
    const maybeUnit = prefixMatch[2] || '';
    const mappedUnit = UNIT_MAP[maybeUnit];
    if (qty && mappedUnit) {
      return {
        raw: trimmed,
        foodQuery: prefixMatch[3].replace(/^de\s+/, '').trim(),
        amount: qty,
        unitKey: mappedUnit,
        isBarcode: false
      };
    }
    if (qty && !maybeUnit) {
      return {
        raw: trimmed,
        foodQuery: prefixMatch[3].trim(),
        amount: qty,
        unitKey: 'unidad',
        isBarcode: false
      };
    }
    if (qty && maybeUnit && !mappedUnit) {
      // Ej: "2 huevos" -> maybeUnit era "huevos", no una unidad
      return {
        raw: trimmed,
        foodQuery: `${maybeUnit} ${prefixMatch[3]}`.trim(),
        amount: qty,
        unitKey: 'unidad',
        isBarcode: false
      };
    }
  }

  // Patrón corto prefijo: "2 huevos" (solo 2 tokens)
  const shortPrefix = norm.match(/^(\d+(?:[.,]\d+)?|\d+\/\d+)\s+([a-z][a-z\s]+)$/);
  if (shortPrefix) {
    const qty = parseNumericToken(shortPrefix[1]);
    if (qty) {
      return {
        raw: trimmed,
        foodQuery: shortPrefix[2].trim(),
        amount: qty,
        unitKey: 'unidad',
        isBarcode: false
      };
    }
  }

  // Patrón sufijo: "pollo 200g" o "arroz 150 gr"
  const suffixMatch = norm.match(/^(.+?)\s+(\d+(?:[.,]\d+)?|\d+\/\d+)\s*([a-z]+)$/);
  if (suffixMatch) {
    const qty = parseNumericToken(suffixMatch[2]);
    const mappedUnit = UNIT_MAP[suffixMatch[3]];
    if (qty && mappedUnit) {
      return {
        raw: trimmed,
        foodQuery: suffixMatch[1].trim(),
        amount: qty,
        unitKey: mappedUnit,
        isBarcode: false
      };
    }
  }

  return { raw: trimmed, foodQuery: norm, amount: null, unitKey: null, isBarcode: false };
}

/**
 * Resuelve cuántos gramos y qué unidad aplicar a un alimento según el input parseado.
 */
export function resolveServing(food, parsed) {
  const baseUnit = food.liquid ? 'ml' : 'g';
  const units = Array.isArray(food.units) ? food.units : [];

  if (!parsed || !parsed.amount) {
    return {
      grams: 100,
      qty: 100,
      unitLabel: baseUnit,
      unitGrams: 1
    };
  }

  const { amount, unitKey } = parsed;

  if (unitKey === 'g' || unitKey === 'ml') {
    return { grams: Math.round(amount * 10) / 10, qty: amount, unitLabel: baseUnit, unitGrams: 1 };
  }
  if (unitKey === 'kg' || unitKey === 'l') {
    const g = amount * 1000;
    return { grams: g, qty: g, unitLabel: baseUnit, unitGrams: 1 };
  }
  if (unitKey === 'oz') {
    const g = Math.round(amount * 28.35);
    return { grams: g, qty: g, unitLabel: baseUnit, unitGrams: 1 };
  }

  // Buscar coincidencia con unidades naturales del alimento
  if (units.length > 0) {
    const matched = units.find(u => normalizeText(u.label).includes(unitKey));
    if (matched) {
      return {
        grams: Math.round(amount * matched.g * 10) / 10,
        qty: amount,
        unitLabel: matched.label,
        unitGrams: matched.g
      };
    }
    // Si escribió "2 huevos" o "1 platano" (unitKey === 'unidad') usar primera unidad natural
    if (unitKey === 'unidad') {
      const first = units[0];
      return {
        grams: Math.round(amount * first.g * 10) / 10,
        qty: amount,
        unitLabel: first.label,
        unitGrams: first.g
      };
    }
  }

  // Fallback estándar para medidas caseras si el alimento no tiene esa unidad explícita
  const genericGrams = {
    taza: food.liquid ? 240 : 150,
    vaso: 240,
    cucharada: 15,
    cucharadita: 5,
    porcion: 120,
    plato: 250,
    rebanada: 30,
    tajada: 30,
    scoop: 30,
    lata: 120,
    filete: 150,
    punado: 30,
    unidad: 100
  };
  const gPerUnit = genericGrams[unitKey] || 100;
  return {
    grams: Math.round(amount * gPerUnit * 10) / 10,
    qty: amount,
    unitLabel: unitKey,
    unitGrams: gPerUnit
  };
}

/**
 * Calcula los macronutrientes escalados a los gramos/ml indicados.
 */
export function computeMacros(food, grams) {
  const safeGrams = Math.max(0, Number(grams) || 0);
  const factor = safeGrams / 100;

  const p = round1((food.p || 0) * factor);
  const c = round1((food.c || 0) * factor);
  const f = round1((food.f || 0) * factor);
  const fiber = round1((food.fiber || 0) * factor);
  const sugar = round1((food.sugar || 0) * factor);
  const kcal = Math.round((food.kcal || 0) * factor);

  const macroKcal = p * 4 + c * 4 + f * 9;
  const pctP = macroKcal > 0 ? Math.round((p * 4 / macroKcal) * 100) : 0;
  const pctC = macroKcal > 0 ? Math.round((c * 4 / macroKcal) * 100) : 0;
  const pctF = macroKcal > 0 ? Math.max(0, 100 - pctP - pctC) : 0;

  return { grams: round1(safeGrams), kcal, p, c, f, fiber, sugar, pctP, pctC, pctF };
}

export function round1(n) {
  return Math.round((Number(n) || 0) * 10) / 10;
}

/**
 * Búsqueda inteligente en base local + alimentos personalizados.
 */
export function searchLocalFoods(rawQuery, customFoods = [], category = 'all', limit = 16) {
  const allFoods = [...customFoods.map(f => ({ ...f, source: 'custom' })), ...FOODS_DB.map(f => ({ ...f, source: 'local' }))];
  const filteredByCat = category && category !== 'all'
    ? allFoods.filter(f => f.cat === category)
    : allFoods;

  const parsed = parseQueryInput(rawQuery);
  const q = normalizeText(parsed.foodQuery || rawQuery);

  if (!q) {
    return { parsed, results: filteredByCat.slice(0, limit) };
  }

  const tokens = q.split(' ').filter(Boolean);
  const scored = [];

  for (const food of filteredByCat) {
    const nameNorm = normalizeText(food.name);
    const aliasesNorm = (food.aliases || []).map(normalizeText);
    const searchable = [nameNorm, ...aliasesNorm].join(' ');

    let score = 0;

    if (nameNorm === q || aliasesNorm.includes(q)) {
      score += 120;
    } else if (nameNorm.startsWith(q) || aliasesNorm.some(a => a.startsWith(q))) {
      score += 90;
    } else if (nameNorm.includes(q) || aliasesNorm.some(a => a.includes(q))) {
      score += 70;
    } else {
      // Coincidencia por tokens
      let matchedTokens = 0;
      for (const t of tokens) {
        if (searchable.includes(t)) {
          matchedTokens++;
        } else if (t.length >= 4 && searchable.includes(t.slice(0, -1))) {
          // Plural/singular aproximado (ej: huevos -> huevo)
          matchedTokens += 0.85;
        }
      }
      if (matchedTokens === tokens.length) {
        score += 55 + matchedTokens * 5;
      } else if (matchedTokens >= Math.max(1, tokens.length * 0.6)) {
        score += 25 + matchedTokens * 8;
      }
    }

    if (score > 0) {
      // Ligera prioridad a alimentos personalizados del usuario
      if (food.source === 'custom') score += 6;
      scored.push({ food, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.food.name.length - b.food.name.length);
  return {
    parsed,
    results: scored.slice(0, limit).map(s => s.food)
  };
}

/**
 * Limpia y convierte un producto de Open Food Facts a nuestro formato interno.
 */
function mapOpenFoodFactsProduct(raw) {
  if (!raw || !raw.nutriments) return null;
  const n = raw.nutriments;

  const p = Number(n.proteins_100g);
  const c = Number(n.carbohydrates_100g);
  const f = Number(n.fat_100g);
  let kcal = Number(n['energy-kcal_100g']);

  if (!Number.isFinite(kcal) && Number.isFinite(Number(n['energy-kj_100g']))) {
    kcal = Number(n['energy-kj_100g']) / 4.184;
  }

  const hasMacros = [p, c, f].filter(v => Number.isFinite(v) && v >= 0).length >= 2;
  const safeP = Number.isFinite(p) && p >= 0 && p <= 100 ? round1(p) : 0;
  const safeC = Number.isFinite(c) && c >= 0 && c <= 100 ? round1(c) : 0;
  const safeF = Number.isFinite(f) && f >= 0 && f <= 100 ? round1(f) : 0;

  if (!Number.isFinite(kcal) || kcal < 0) {
    if (!hasMacros) return null;
    kcal = safeP * 4 + safeC * 4 + safeF * 9;
  }

  // Descartar registros comunitarios corruptos (>950 kcal/100g o macros > 106g/100g)
  if (kcal > 950 || (safeP + safeC + safeF) > 106) return null;
  if (kcal === 0 && !hasMacros) return null;

  const rawName = (raw.product_name || '').trim();
  if (!rawName) return null;

  let brand = '';
  if (Array.isArray(raw.brands) && raw.brands.length > 0) {
    brand = String(raw.brands[0]).replace(/^[a-z]{2}:/i, '').trim();
  } else if (typeof raw.brands === 'string' && raw.brands.trim()) {
    brand = raw.brands.split(',')[0].replace(/^[a-z]{2}:/i, '').trim();
  }

  const fiber = Number.isFinite(Number(n.fiber_100g)) && Number(n.fiber_100g) <= 100 ? round1(Number(n.fiber_100g)) : 0;
  const sugar = Number.isFinite(Number(n.sugars_100g)) && Number(n.sugars_100g) <= 100 ? round1(Number(n.sugars_100g)) : 0;

  // Extraer porción si existe
  const units = [];
  let servingGrams = Number(raw.serving_quantity);
  if (!Number.isFinite(servingGrams) && typeof raw.serving_size === 'string') {
    const m = raw.serving_size.match(/(\d+(?:[.,]\d+)?)\s*(g|ml)/i);
    if (m) servingGrams = Number(m[1].replace(',', '.'));
  }
  if (Number.isFinite(servingGrams) && servingGrams >= 5 && servingGrams <= 1000 && servingGrams !== 100) {
    units.push({
      label: `porción (${Math.round(servingGrams)} g)`,
      g: Math.round(servingGrams)
    });
  }

  const displayName = brand && !normalizeText(rawName).includes(normalizeText(brand))
    ? `${rawName} (${brand})`
    : rawName;

  return {
    id: `off-${raw.code || normalizeText(displayName).slice(0, 24)}`,
    name: displayName,
    brand,
    barcode: raw.code || '',
    cat: 'cloud',
    source: 'cloud',
    kcal: Math.round(kcal),
    p: safeP,
    c: safeC,
    f: safeF,
    fiber,
    sugar,
    liquid: typeof raw.serving_size === 'string' && /ml\b/i.test(raw.serving_size),
    units
  };
}

/**
 * Consulta la nube en Open Food Facts (Search-a-licious para texto, v2 para código de barras).
 * Sin headers personalizados para evitar CORS preflight OPTIONS.
 * Devuelve { items, error } para mostrar un estado de error claro (R-27).
 */
export async function searchCloudFoods(rawQuery, signal) {
  const parsed = parseQueryInput(rawQuery);
  const query = parsed.isBarcode ? parsed.barcode : parsed.foodQuery;
  if (!query || query.length < 2) return { items: [], error: null };

  const cacheKey = `${parsed.isBarcode ? 'bc' : 'tx'}:${query}`;
  if (cloudCache.has(cacheKey)) {
    return { items: cloudCache.get(cacheKey), error: null };
  }

  try {
    let mapped = [];
    if (parsed.isBarcode) {
      const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(parsed.barcode)}.json?fields=product_name,brands,code,nutriments,serving_size,serving_quantity`;
      const res = await fetch(url, { signal });
      if (!res.ok) return { items: [], error: `Open Food Facts respondió ${res.status}.` };
      const data = await res.json();
      if (data && data.status === 1 && data.product) {
        const item = mapOpenFoodFactsProduct({ ...data.product, code: parsed.barcode });
        if (item) mapped = [item];
      }
    } else {
      const url = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(query)}&fields=product_name,brands,code,nutriments,serving_size,serving_quantity&page_size=24&sort_by=unique_scans_n`;
      const res = await fetch(url, { signal });
      if (!res.ok) return { items: [], error: `Open Food Facts respondió ${res.status}.` };
      const data = await res.json();
      const hits = Array.isArray(data?.hits) ? data.hits : [];
      const seen = new Set();
      for (const hit of hits) {
        const item = mapOpenFoodFactsProduct(hit);
        if (!item) continue;
        const dedupKey = normalizeText(item.name);
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);
        mapped.push(item);
        if (mapped.length >= 10) break;
      }
    }

    cloudCache.set(cacheKey, mapped);
    return { items: mapped, error: null };
  } catch (err) {
    if (err.name === 'AbortError') return { items: [], error: null };
    return { items: [], error: 'No se pudo conectar con Open Food Facts.' };
  }
}

/**
 * Calcula metas diarias recomendadas (fórmula Mifflin-St Jeor).
 */
export function calculateRecommendedGoals({ sex, age, weightKg, heightCm, activity, goal }) {
  const w = Math.max(30, Number(weightKg) || 70);
  const h = Math.max(120, Number(heightCm) || 170);
  const a = Math.max(14, Number(age) || 26);
  const act = Number(activity) || 1.55;

  const bmr = sex === 'female'
    ? 10 * w + 6.25 * h - 5 * a - 161
    : 10 * w + 6.25 * h - 5 * a + 5;

  let tdee = bmr * act;
  if (goal === 'cut') tdee *= 0.82;
  else if (goal === 'bulk') tdee *= 1.12;

  const kcal = Math.round(tdee / 10) * 10;
  const proteinPerKg = goal === 'cut' ? 2.0 : goal === 'bulk' ? 1.8 : 1.7;
  const p = Math.round(w * proteinPerKg);
  const f = Math.round((kcal * 0.27) / 9);
  const remainingKcal = Math.max(0, kcal - p * 4 - f * 9);
  const c = Math.round(remainingKcal / 4);

  return { kcal, p, c, f };
}
