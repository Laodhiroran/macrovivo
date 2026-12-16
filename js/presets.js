/**
 * Metadatos de comidas, categorías con paleta restringida (R-29), etiquetas nutricionales,
 * combos de 1 toque, comparaciones rápidas y perfiles de macros.
 */

export const MEAL_META = {
  desayuno: {
    id: 'desayuno',
    label: 'Desayuno',
    share: 0.25,
    tint: 'carbs',
    subtitle: 'Primera comida',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M5 11l1.5 1.5M19 11l-1.5 1.5M3 18h18M7 18a5 5 0 0 1 10 0"/></svg>`
  },
  almuerzo: {
    id: 'almuerzo',
    label: 'Almuerzo',
    share: 0.35,
    tint: 'accent',
    subtitle: 'Comida principal',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>`
  },
  cena: {
    id: 'cena',
    label: 'Cena',
    share: 0.25,
    tint: 'neutral',
    subtitle: 'Cierre del día',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
  },
  snack: {
    id: 'snack',
    label: 'Snacks',
    share: 0.15,
    tint: 'protein',
    subtitle: 'Entre comidas',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20c3.5 0 6-4.5 6-8.5a5 5 0 0 0-6-4.5 5 5 0 0 0-6 4.5C6 15.5 8.5 20 12 20Z"/><path d="M12 7V4"/></svg>`
  }
};

// Paleta disciplinada (R-29): solo los 3 núcleos de macro + 1 acento de marca + neutral
export const CATEGORY_META = {
  proteinas: { label: 'Proteínas', color: 'var(--protein)', soft: 'var(--protein-soft)' },
  carbohidratos: { label: 'Carbohidratos', color: 'var(--carbs)', soft: 'var(--carbs-soft)' },
  frutas: { label: 'Frutas', color: 'var(--carbs)', soft: 'var(--carbs-soft)' },
  verduras: { label: 'Verduras', color: 'var(--fat)', soft: 'var(--fat-soft)' },
  grasas: { label: 'Grasas', color: 'var(--fat)', soft: 'var(--fat-soft)' },
  lacteos: { label: 'Lácteos y huevos', color: 'var(--protein)', soft: 'var(--protein-soft)' },
  platos: { label: 'Platos', color: 'var(--accent)', soft: 'var(--accent-soft)' },
  bebidas: { label: 'Bebidas y suples', color: 'var(--accent)', soft: 'var(--accent-soft)' },
  snacks: { label: 'Snacks', color: 'var(--carbs)', soft: 'var(--carbs-soft)' },
  cloud: { label: 'Nube', color: 'var(--carbs)', soft: 'var(--carbs-soft)' },
  custom: { label: 'Personalizado', color: 'var(--accent)', soft: 'var(--accent-soft)' }
};

export function getCategoryMeta(cat) {
  return CATEGORY_META[cat] || CATEGORY_META.platos;
}

/**
 * Etiquetas funcionales basadas en umbrales nutricionales verificables.
 */
export function getQualityTags(food) {
  const tags = [];
  const pKcal = (food.p || 0) * 4;
  const totalKcal = Math.max(food.kcal || 0, 1);

  if ((food.p || 0) >= 15 || (pKcal / totalKcal >= 0.32 && (food.p || 0) >= 7)) {
    tags.push({ label: 'Alta proteína', cls: 'tag-p' });
  }
  if ((food.fiber || 0) >= 4.5) {
    tags.push({ label: 'Rico en fibra', cls: 'tag-f' });
  }
  if ((food.kcal || 0) <= 95 && (food.kcal || 0) > 0) {
    tags.push({ label: 'Ligero en kcal', cls: 'tag-accent' });
  }
  if (food.cat === 'grasas' && (food.f || 0) >= 12) {
    tags.push({ label: 'Grasas saludables', cls: 'tag-f' });
  }
  if ((food.c || 0) >= 20 && (food.sugar || 0) <= 5 && tags.length < 2) {
    tags.push({ label: 'Carbs complejos', cls: 'tag-c' });
  }
  return tags.slice(0, 2);
}

export const MEAL_COMBOS = [
  {
    id: 'combo-desayuno-fit',
    title: 'Desayuno proteico',
    meal: 'desayuno',
    subtitle: '2 huevos, 50g avena, 1 plátano',
    items: [
      { id: 'huevo-entero', grams: 110 },
      { id: 'avena-cruda', grams: 50 },
      { id: 'platano-seda', grams: 120 }
    ]
  },
  {
    id: 'combo-almuerzo-fit',
    title: 'Almuerzo clásico',
    meal: 'almuerzo',
    subtitle: '180g pollo, arroz, palta, brócoli',
    items: [
      { id: 'pechuga-pollo-cocida', grams: 180 },
      { id: 'arroz-blanco-cocido', grams: 158 },
      { id: 'palta-aguacate', grams: 75 },
      { id: 'brocoli', grams: 120 }
    ]
  },
  {
    id: 'combo-ceviche',
    title: 'Ceviche y chicha',
    meal: 'almuerzo',
    subtitle: '1 plato ceviche, 1 vaso chicha',
    items: [
      { id: 'ceviche-pescado', grams: 350 },
      { id: 'chicha-morada', grams: 250 }
    ]
  },
  {
    id: 'combo-postentreno',
    title: 'Post-entreno rápido',
    meal: 'snack',
    subtitle: '1 scoop whey, yogurt griego, arándanos',
    items: [
      { id: 'whey-protein', grams: 30 },
      { id: 'yogurt-griego-natural', grams: 150 },
      { id: 'arandanos', grams: 60 }
    ]
  },
  {
    id: 'combo-cena-ligera',
    title: 'Cena con salmón',
    meal: 'cena',
    subtitle: '150g salmón, camote, ensalada',
    items: [
      { id: 'salmon-cocido', grams: 150 },
      { id: 'camote-cocido', grams: 150 },
      { id: 'ensalada-mixta', grams: 150 }
    ]
  }
];

export const COMPARE_PRESETS = [
  { label: 'Pollo vs Salmón', a: 'pechuga-pollo-cocida', gA: 150, b: 'salmon-cocido', gB: 150 },
  { label: 'Arroz vs Quinua', a: 'arroz-blanco-cocido', gA: 160, b: 'quinua-cocida', gB: 160 },
  { label: 'Ceviche vs Lomo saltado', a: 'ceviche-pescado', gA: 350, b: 'lomo-saltado', gB: 380 },
  { label: 'Palta vs Mantequilla maní', a: 'palta-aguacate', gA: 100, b: 'mantequilla-mani', gB: 32 },
  { label: 'Avena vs Pan integral', a: 'avena-cruda', gA: 60, b: 'pan-integral-molde', gB: 60 }
];

export const MACRO_SPLITS = [
  { id: 'fit', name: 'Alta proteína', desc: 'Recomposición y entrenamiento', pPct: 32, cPct: 43, fPct: 25 },
  { id: 'balanced', name: 'Balanceada', desc: 'Equilibrio diario sostenible', pPct: 25, cPct: 48, fPct: 27 },
  { id: 'cut', name: 'Definición', desc: 'Mayor saciedad en déficit', pPct: 38, cPct: 37, fPct: 25 },
  { id: 'lowcarb', name: 'Baja en carbs', desc: 'Más grasas y proteína', pPct: 35, cPct: 20, fPct: 45 },
  { id: 'bulk', name: 'Volumen limpio', desc: 'Superávit orientado a energía', pPct: 26, cPct: 52, fPct: 22 }
];
