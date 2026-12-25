import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS_DB } from '../data/foods.js';
import {
  parseQueryInput,
  resolveServing,
  computeMacros,
  searchLocalFoods,
  calculateRecommendedGoals
} from '../js/nutrition.js';

test('parseQueryInput parses natural quantities, fractions, units, and barcodes', () => {
  const q1 = parseQueryInput('200g pechuga de pollo');
  assert.equal(q1.amount, 200);
  assert.equal(q1.unitKey, 'g');
  assert.equal(q1.foodQuery, 'pechuga de pollo');

  const q2 = parseQueryInput('1/2 palta');
  assert.equal(q2.amount, 0.5);
  assert.equal(q2.unitKey, 'unidad');
  assert.equal(q2.foodQuery, 'palta');

  const q3 = parseQueryInput('7750243055352');
  assert.equal(q3.isBarcode, true);
  assert.equal(q3.barcode, '7750243055352');
});

test('resolveServing and computeMacros calculate accurate scaled nutrition', () => {
  const pollo = FOODS_DB.find(f => f.id === 'pechuga-pollo-cocida');
  assert.ok(pollo, 'pechuga-pollo-cocida exists in FOODS_DB');

  const serving = resolveServing(pollo, parseQueryInput('200g pechuga de pollo'));
  assert.equal(serving.grams, 200);

  const macros = computeMacros(pollo, serving.grams);
  assert.equal(macros.kcal, 330);
  assert.equal(macros.p, 62);
  assert.equal(macros.c, 0);
  assert.equal(macros.f, 7.2);
});

test('searchLocalFoods ranks exact and relevant Peruvian foods', () => {
  assert.ok(FOODS_DB.length >= 205);
  const { results } = searchLocalFoods('ceviche', [], 'all', 10);
  assert.ok(results.length > 0);
  assert.match(results[0].name.toLowerCase(), /ceviche/);
});

test('calculateRecommendedGoals returns positive balanced Mifflin-St Jeor targets', () => {
  const goals = calculateRecommendedGoals({
    sex: 'male',
    age: 26,
    weightKg: 72,
    heightCm: 174,
    activity: '1.55',
    goal: 'maintain'
  });
  assert.ok(goals.kcal >= 1800 && goals.kcal <= 3200);
  assert.ok(goals.p >= 100);
  assert.ok(goals.c >= 100);
  assert.ok(goals.f >= 40);
});
