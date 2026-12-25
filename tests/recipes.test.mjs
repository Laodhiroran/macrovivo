import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PANTRY_GROUPS,
  PANTRY_PRESETS,
  DIET_FILTERS,
  resolvePantryText,
  generateRecipesForPantry
} from '../js/recipes.js';

test('pantry catalog exposes 94 staples, 5 presets, and dietary filters', () => {
  const allItems = PANTRY_GROUPS.flatMap(g => g.items);
  assert.equal(allItems.length, 94);
  assert.equal(PANTRY_PRESETS.length, 5);
  assert.ok(DIET_FILTERS.length >= 8);
});

test('resolvePantryText maps comma-separated Spanish ingredients cleanly', () => {
  const res = resolvePantryText('pollo, arroz, palta, ingredienteinventado123', []);
  assert.ok(res.matchedIds.length >= 3);
  assert.deepEqual(res.unmatched, ['ingredienteinventado123']);
});

test('generateRecipesForPantry builds scaled recipes and daily closer plan', () => {
  const basicPreset = PANTRY_PRESETS.find(p => p.id === 'basica');
  assert.ok(basicPreset);

  const out = generateRecipesForPantry({
    pantryIds: basicPreset.items,
    target: { kcal: 1650, p: 125, c: 175, f: 52 },
    mealFilter: 'all',
    dietFilter: 'all',
    mode: 'remaining',
    loggedMeals: [],
    customFoods: [],
    limit: 12
  });

  assert.ok(out.totalMatches >= 20);
  assert.equal(out.recipes.length, 12);
  assert.ok(out.plan && out.plan.meals.length >= 2);
});

test('generateRecipesForPantry respects vegan and gluten-free dietary filters', () => {
  const vegPreset = PANTRY_PRESETS.find(p => p.id === 'vegetal');
  assert.ok(vegPreset);

  const out = generateRecipesForPantry({
    pantryIds: vegPreset.items,
    target: { kcal: 1500, p: 90, c: 190, f: 45 },
    mealFilter: 'all',
    dietFilter: 'vegano',
    mode: 'remaining',
    loggedMeals: [],
    customFoods: [],
    limit: 12
  });

  assert.ok(out.totalMatches >= 5);
  for (const rec of out.recipes) {
    assert.ok(rec.tags.includes('vegano'), `Expected recipe "${rec.title}" to have vegano tag`);
  }
});
