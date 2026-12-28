import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FASTING_PROTOCOLS,
  getFastingStage,
  getFastingProgress,
  computeFastingStreak
} from '../js/fasting.js';

test('FASTING_PROTOCOLS exposes standard 12:12 through 20:4 protocols', () => {
  const ids = FASTING_PROTOCOLS.map(p => p.id);
  assert.ok(ids.includes('16:8'));
  assert.ok(ids.includes('18:6'));
  assert.ok(ids.includes('14:10'));
  assert.ok(ids.includes('20:4'));
});

test('getFastingStage transitions across metabolic stages by elapsed hours', () => {
  assert.equal(getFastingStage(1).id, 'digestion');
  assert.equal(getFastingStage(6).id, 'glycogen');
  assert.equal(getFastingStage(13.5).id, 'fat-burn');
  assert.equal(getFastingStage(17).id, 'ketosis');
  assert.equal(getFastingStage(22).id, 'renewal');
});

test('getFastingProgress computes elapsed, remaining, percentage, and completion cleanly', () => {
  const start = Date.UTC(2026, 11, 28, 0, 0, 0);
  const now8h = start + 8 * 3600 * 1000;
  const p8 = getFastingProgress({ startedAt: start, targetHours: 16, protocolId: '16:8' }, now8h);
  assert.equal(p8.active, true);
  assert.equal(p8.pct, 50);
  assert.equal(p8.completed, false);
  assert.equal(p8.stage.id, 'glycogen');
  assert.equal(p8.elapsedLabel, '08:00:00');
  assert.equal(p8.remainingLabel, '08:00:00');

  const now18h = start + 18 * 3600 * 1000;
  const p18 = getFastingProgress({ startedAt: start, targetHours: 16, protocolId: '16:8' }, now18h);
  assert.equal(p18.pct, 100);
  assert.equal(p18.completed, true);
  assert.equal(p18.stage.id, 'ketosis');
});

test('computeFastingStreak counts consecutive completed fasts from most recent', () => {
  const streak = computeFastingStreak([
    { completed: true },
    { completed: true },
    { completed: false },
    { completed: true }
  ]);
  assert.equal(streak, 2);
});
