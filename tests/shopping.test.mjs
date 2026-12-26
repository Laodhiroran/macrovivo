import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS_DB } from '../data/foods.js';
import {
  buildShoppingListFromMeals,
  toggleShoppingItem,
  formatShoppingListText
} from '../js/shopping.js';

test('buildShoppingListFromMeals aggregates duplicate ingredients and categorizes them', () => {
  const pollo = FOODS_DB.find(f => f.id === 'pechuga-pollo-cocida');
  const arroz = FOODS_DB.find(f => f.id === 'arroz-blanco-cocido');
  const palta = FOODS_DB.find(f => f.id === 'palta-aguacate');

  const meals = [
    {
      title: 'Almuerzo 1',
      items: [
        { food: pollo, grams: 150 },
        { food: arroz, grams: 200 }
      ]
    },
    {
      title: 'Cena 1',
      items: [
        { food: pollo, grams: 120 },
        { food: palta, grams: 80 }
      ]
    }
  ];

  const list = buildShoppingListFromMeals(meals);
  assert.equal(list.length, 3);
  const polloRow = list.find(i => i.foodId === 'pechuga-pollo-cocida');
  const arrozRow = list.find(i => i.foodId === 'arroz-blanco-cocido');
  const paltaRow = list.find(i => i.foodId === 'palta-aguacate');
  assert.ok(polloRow && arrozRow && paltaRow);
  assert.equal(polloRow.grams, 270);
  assert.equal(polloRow.category, 'proteinas');
  assert.equal(arrozRow.category, 'carbos');
  assert.equal(paltaRow.category, 'despensa');
  assert.equal(polloRow.checked, false);

  const toggled = toggleShoppingItem(list, polloRow.id);
  assert.equal(toggled.find(i => i.id === polloRow.id).checked, true);

  const text = formatShoppingListText(toggled);
  assert.match(text, /Lista de compras/i);
  assert.match(text, /270/);
});
