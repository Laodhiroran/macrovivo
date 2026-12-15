/**
 * Metadatos visuales, íconos por categoría, etiquetas de calidad nutricional,
 * combos de comidas (1 clic), comparaciones rápidas y perfiles de reparto de macros.
 */

export const MEAL_META = {
  desayuno: {
    id: 'desayuno',
    label: 'Desayuno',
    share: 0.25,
    tint: 'amber',
    subtitle: 'Energía para empezar',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0"/></svg>`
  },
  almuerzo: {
    id: 'almuerzo',
    label: 'Almuerzo',
    share: 0.35,
    tint: 'emerald',
    subtitle: 'Comida principal',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`
  },
  cena: {
    id: 'cena',
    label: 'Cena',
    share: 0.25,
    tint: 'slate',
    subtitle: 'Recuperación nocturna',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
  },
  snack: {
    id: 'snack',
    label: 'Snacks',
    share: 0.15,
    tint: 'coral',
    subtitle: 'Entre comidas',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-3.2 1.5-5 1.5S9.22 5 7 5a4.91 4.91 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>`
  }
};

export const CATEGORY_META = {
  proteinas: {
    label: 'Proteínas',
    color: 'var(--protein)',
    soft: 'var(--protein-soft)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"/><path d="m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"/></svg>`
  },
  carbohidratos: {
    label: 'Carbohidratos',
    color: 'var(--carbs)',
    soft: 'var(--carbs-soft)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/></svg>`
  },
  frutas: {
    label: 'Frutas',
    color: 'hsl(345, 65%, 48%)',
    soft: 'hsla(345, 70%, 52%, 0.12)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-3.2 1.5-5 1.5S9.22 5 7 5a4.91 4.91 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>`
  },
  verduras: {
    label: 'Verduras',
    color: 'var(--accent)',
    soft: 'var(--accent-soft)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`
  },
  grasas: {
    label: 'Grasas',
    color: 'var(--fat)',
    soft: 'var(--fat-soft)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`
  },
  lacteos: {
    label: 'Lácteos y huevos',
    color: 'hsl(206, 60%, 44%)',
    soft: 'hsla(206, 65%, 48%, 0.12)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z"/></svg>`
  },
  platos: {
    label: 'Platos',
    color: 'hsl(26, 72%, 44%)',
    soft: 'hsla(26, 75%, 48%, 0.13)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/></svg>`
  },
  bebidas: {
    label: 'Bebidas y suples',
    color: 'var(--fiber)',
    soft: 'hsla(182, 46%, 38%, 0.13)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`
  },
  snacks: {
    label: 'Snacks',
    color: 'hsl(32, 62%, 44%)',
    soft: 'hsla(32, 68%, 48%, 0.13)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>`
  },
  cloud: {
    label: 'Nube',
    color: 'var(--carbs)',
    soft: 'var(--carbs-soft)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`
  },
  custom: {
    label: 'Personalizado',
    color: 'var(--protein)',
    soft: 'var(--protein-soft)',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
  }
};

export function getCategoryMeta(cat) {
  return CATEGORY_META[cat] || CATEGORY_META.platos;
}

/**
 * Etiquetas automáticas de perfil nutricional (estilo Cronometer / Yazio / Fitia).
 */
export function getQualityTags(food) {
  const tags = [];
  const pKcal = (food.p || 0) * 4;
  const totalKcal = Math.max(food.kcal || 0, 1);

  if ((food.p || 0) >= 15 || (pKcal / totalKcal >= 0.32 && (food.p || 0) >= 7)) {
    tags.push({ label: 'Alta proteína', cls: 'tag-p' });
  }
  if ((food.fiber || 0) >= 4.5) {
    tags.push({ label: 'Rico en fibra', cls: 'tag-fiber' });
  }
  if ((food.kcal || 0) <= 95 && (food.kcal || 0) > 0) {
    tags.push({ label: 'Ligero en kcal', cls: 'tag-light' });
  }
  if (food.cat === 'grasas' && (food.f || 0) >= 12) {
    tags.push({ label: 'Grasas saludables', cls: 'tag-f' });
  }
  if ((food.c || 0) >= 20 && (food.sugar || 0) <= 5 && tags.length < 2) {
    tags.push({ label: 'Carbs complejos', cls: 'tag-c' });
  }
  return tags.slice(0, 2);
}

/**
 * Plantillas de comidas listas en 1 toque.
 */
export const MEAL_COMBOS = [
  {
    id: 'combo-desayuno-fit',
    title: 'Desayuno Proteico',
    meal: 'desayuno',
    subtitle: '2 huevos · 50g avena · 1 plátano',
    items: [
      { id: 'huevo-entero', grams: 110 },
      { id: 'avena-cruda', grams: 50 },
      { id: 'platano-seda', grams: 120 }
    ]
  },
  {
    id: 'combo-almuerzo-fit',
    title: 'Almuerzo Fit Clásico',
    meal: 'almuerzo',
    subtitle: '180g pollo · 1 taza arroz · ½ palta · brócoli',
    items: [
      { id: 'pechuga-pollo-cocida', grams: 180 },
      { id: 'arroz-blanco-cocido', grams: 158 },
      { id: 'palta-aguacate', grams: 75 },
      { id: 'brocoli', grams: 120 }
    ]
  },
  {
    id: 'combo-ceviche',
    title: 'Almuerzo Peruano Ligero',
    meal: 'almuerzo',
    subtitle: '1 plato ceviche · 1 vaso chicha morada',
    items: [
      { id: 'ceviche-pescado', grams: 350 },
      { id: 'chicha-morada', grams: 250 }
    ]
  },
  {
    id: 'combo-postentreno',
    title: 'Post-Entreno Express',
    meal: 'snack',
    subtitle: '1 scoop whey · 150g yogurt griego · arándanos',
    items: [
      { id: 'whey-protein', grams: 30 },
      { id: 'yogurt-griego-natural', grams: 150 },
      { id: 'arandanos', grams: 60 }
    ]
  },
  {
    id: 'combo-cena-ligera',
    title: 'Cena Alta en Proteína',
    meal: 'cena',
    subtitle: '150g salmón · 150g camote · ensalada mixta',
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
  { id: 'fit', name: 'Alta Proteína / Fit', desc: 'Ideal para recomposición y gym', pPct: 32, cPct: 43, fPct: 25 },
  { id: 'balanced', name: 'Balanceada', desc: 'Equilibrio sostenible diario', pPct: 25, cPct: 48, fPct: 27 },
  { id: 'cut', name: 'Definición', desc: 'Proteína alta para saciedad', pPct: 38, cPct: 37, fPct: 25 },
  { id: 'lowcarb', name: 'Low-Carb', desc: 'Menos carbohidratos, más grasas', pPct: 35, cPct: 20, fPct: 45 },
  { id: 'bulk', name: 'Volumen Limpio', desc: 'Más energía para rendir', pPct: 26, cPct: 52, fPct: 22 }
];
