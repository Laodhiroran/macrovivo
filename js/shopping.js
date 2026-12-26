// MacroVivo v5.0: Lista de compras inteligente estilo Fitia (agregación por pasillo + texto WhatsApp)

export const SHOPPING_CATEGORIES = [
  { id: 'proteinas', label: 'Proteínas y carnes' },
  { id: 'carbos', label: 'Granos, tubérculos y panes' },
  { id: 'vegetales', label: 'Frutas y verduras' },
  { id: 'lacteos', label: 'Lácteos y huevos' },
  { id: 'despensa', label: 'Grasas, frutos secos y despensa' }
];

function mapFoodToAisle(food) {
  const cat = String(food?.cat || food?.category || '').toLowerCase();
  const id = String(food?.id || '').toLowerCase();
  if (cat === 'lacteos' || id.includes('huevo') || cat.includes('lacteo')) return 'lacteos';
  if (cat === 'proteinas' || cat.includes('proteina') || cat.includes('carne') || cat.includes('pescado')) return 'proteinas';
  if (cat === 'frutas' || cat === 'verduras' || cat.includes('fruta') || cat.includes('verdura') || cat.includes('vegetal')) return 'vegetales';
  if (cat === 'grasas' || cat === 'bebidas' || cat === 'snacks' || cat.includes('grasa') || cat.includes('fruto') || cat.includes('semilla') || id.includes('palta') || id.includes('aceite')) return 'despensa';
  return 'carbos';
}

function cleanFoodName(name = '') {
  return String(name).split('(')[0].trim();
}

export function buildShoppingListFromMeals(meals = []) {
  const byFoodId = new Map();

  for (const meal of Array.isArray(meals) ? meals : []) {
    for (const item of meal?.items || []) {
      const food = item?.food;
      if (!food || !food.id) continue;
      const grams = Math.max(0, Number(item.grams) || 0);
      if (grams <= 0) continue;

      const existing = byFoodId.get(food.id);
      if (existing) {
        existing.grams = Math.round(existing.grams + grams);
      } else {
        byFoodId.set(food.id, {
          id: `shop-${food.id}`,
          foodId: food.id,
          name: cleanFoodName(food.name),
          grams: Math.round(grams),
          liquid: Boolean(food.liquid),
          category: mapFoodToAisle(food),
          checked: false
        });
      }
    }
  }

  const order = new Map(SHOPPING_CATEGORIES.map((c, idx) => [c.id, idx]));
  return [...byFoodId.values()].sort((a, b) => {
    const diff = (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99);
    return diff !== 0 ? diff : a.name.localeCompare(b.name, 'es');
  });
}

export function mergeShoppingItems(existing = [], incoming = []) {
  const map = new Map();
  for (const item of Array.isArray(existing) ? existing : []) {
    map.set(item.foodId || item.id, { ...item });
  }
  for (const item of Array.isArray(incoming) ? incoming : []) {
    const key = item.foodId || item.id;
    const prev = map.get(key);
    if (prev) {
      prev.grams = Math.round((Number(prev.grams) || 0) + (Number(item.grams) || 0));
      prev.checked = false;
    } else {
      map.set(key, { ...item, checked: false });
    }
  }
  const order = new Map(SHOPPING_CATEGORIES.map((c, idx) => [c.id, idx]));
  return [...map.values()].sort((a, b) => {
    const diff = (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99);
    return diff !== 0 ? diff : a.name.localeCompare(b.name, 'es');
  });
}

export function toggleShoppingItem(items = [], itemId) {
  return (Array.isArray(items) ? items : []).map(it =>
    it.id === itemId ? { ...it, checked: !it.checked } : it
  );
}

export function formatShoppingListText(items = []) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) return 'Lista de compras MacroVivo (vacía)';

  const lines = ['Lista de compras MacroVivo'];
  for (const cat of SHOPPING_CATEGORIES) {
    const group = list.filter(i => i.category === cat.id);
    if (group.length === 0) continue;
    lines.push('');
    lines.push(`${cat.label}:`);
    for (const item of group) {
      const mark = item.checked ? '[x]' : '[ ]';
      const qty = item.grams >= 1000
        ? `${(item.grams / 1000).toFixed(2).replace(/\.00$/, '')} ${item.liquid ? 'L' : 'kg'}`
        : `${item.grams} ${item.liquid ? 'ml' : 'g'}`;
      lines.push(`${mark} ${item.name}: ${qty}`);
    }
  }
  return lines.join('\n');
}
