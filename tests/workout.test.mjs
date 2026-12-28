import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES_DB } from '../data/exercises.js';
import {
  PRESET_ROUTINES,
  kgToLb,
  lbToKg,
  clampWeightKg,
  clampReps,
  formatWeight,
  calculateBarbellPlates,
  getLastExercisePerformance,
  suggestProgressiveOverload,
  detectWorkoutPRs,
  computeWorkoutStreak,
  estimateWorkoutCalories,
  generateWarmupSets,
  cycleSupersetGroup
} from '../js/workout.js';

test('kg/lb unit conversions and numeric sanitizers clamp negative/absurd values cleanly', () => {
  assert.equal(kgToLb(100), 220.5);
  assert.equal(lbToKg(225), 102.1);
  assert.equal(formatWeight(80, 'kg'), '80 kg');
  assert.equal(formatWeight(60, 'lb'), '132.3 lb');
  assert.equal(clampWeightKg(-40), 0);
  assert.equal(clampWeightKg(99999), 1500);
  assert.equal(clampWeightKg('abc'), 0);
  assert.equal(clampReps(-5), 0);
  assert.equal(clampReps(9999), 500);
});

test('PRESET_ROUTINES reference valid exercises from EXERCISES_DB', () => {
  assert.ok(PRESET_ROUTINES.length >= 6);
  const byId = new Set(EXERCISES_DB.map(e => e.id));
  for (const r of PRESET_ROUTINES) {
    assert.ok(r.id && r.name && r.exercises.length >= 4);
    for (const item of r.exercises) {
      assert.ok(byId.has(item.exerciseId), `Routine ${r.id} references unknown exercise ${item.exerciseId}`);
    }
  }
});

test('calculateBarbellPlates computes exact plates per side and clamps extreme weights', () => {
  const resKg = calculateBarbellPlates(100, { unit: 'kg', barWeight: 20 });
  assert.equal(resKg.perSideWeight, 40);
  assert.equal(resKg.achievableWeight, 100);
  assert.equal(resKg.remainder, 0);
  assert.deepEqual(resKg.platesPerSide, [{ weight: 25, count: 1 }, { weight: 15, count: 1 }]);

  const resLb = calculateBarbellPlates(225, { unit: 'lb', barWeight: 45 });
  assert.equal(resLb.perSideWeight, 90);
  assert.equal(resLb.achievableWeight, 225);
  assert.deepEqual(resLb.platesPerSide, [{ weight: 45, count: 2 }]);

  const barOnly = calculateBarbellPlates(20, { unit: 'kg', barWeight: 20 });
  assert.deepEqual(barOnly.platesPerSide, []);
  assert.equal(barOnly.achievableWeight, 20);

  const clamped = calculateBarbellPlates(99999, { unit: 'kg', barWeight: 20 });
  assert.equal(clamped.achievableWeight, 1000);
  const neg = calculateBarbellPlates(-50, { unit: 'kg', barWeight: 20 });
  assert.deepEqual(neg.platesPerSide, []);
});

test('suggestProgressiveOverload recommends weight increase when top of rep range is reached', () => {
  const bench = EXERCISES_DB.find(e => e.id === 'press-banca-barra'); // repRange [6, 10]
  const hitTop = suggestProgressiveOverload(bench, [
    { weightKg: 80, reps: 10, type: 'normal', done: true },
    { weightKg: 80, reps: 10, type: 'normal', done: true },
    { weightKg: 80, reps: 10, type: 'normal', done: true }
  ], 'kg');
  assert.equal(hitTop.action, 'increase_weight');
  assert.equal(hitTop.nextWeightKg, 82.5);
  assert.equal(hitTop.nextReps, bench.repRange[0]);

  const stillBuilding = suggestProgressiveOverload(bench, [
    { weightKg: 80, reps: 8, type: 'normal', done: true },
    { weightKg: 80, reps: 7, type: 'normal', done: true }
  ], 'kg');
  assert.equal(stillBuilding.action, 'increase_reps');
  assert.equal(stillBuilding.nextWeightKg, 80);
  assert.equal(stillBuilding.nextReps, 9);
});

test('getLastExercisePerformance and detectWorkoutPRs identify new records accurately', () => {
  const prevWorkouts = [
    {
      id: 'old-1',
      dateKey: '2026-12-20',
      exercises: [
        {
          exerciseId: 'sentadilla-barra',
          sets: [
            { weightKg: 100, reps: 5, type: 'normal', done: true },
            { weightKg: 100, reps: 5, type: 'normal', done: true }
          ]
        }
      ]
    }
  ];

  const last = getLastExercisePerformance('sentadilla-barra', prevWorkouts);
  assert.ok(last);
  assert.equal(last.sets.length, 2);
  assert.equal(last.sets[0].weightKg, 100);

  const newSession = {
    id: 'new-1',
    dateKey: '2026-12-25',
    durationMin: 48,
    exercises: [
      {
        exerciseId: 'sentadilla-barra',
        sets: [
          { weightKg: 105, reps: 6, type: 'normal', done: true }
        ]
      }
    ]
  };

  const prs = detectWorkoutPRs(newSession, prevWorkouts, EXERCISES_DB, { bodyweightKg: 75, sex: 'male' });
  assert.ok(prs.records.length >= 1);
  assert.equal(prs.records[0].exerciseId, 'sentadilla-barra');
  assert.ok(prs.records[0].types.includes('1rm'));
  assert.ok(prs.records[0].types.includes('weight'));
});

test('computeWorkoutStreak allows up to 2 consecutive rest days (Symmetry rule)', () => {
  const today = '2026-12-25';
  const workouts = [
    { id: '1', dateKey: '2026-12-23', exercises: [{ exerciseId: 'press-banca-barra', sets: [{ weightKg: 80, reps: 8, type: 'normal', done: true }] }] },
    { id: '2', dateKey: '2026-12-20', exercises: [{ exerciseId: 'sentadilla-barra', sets: [{ weightKg: 100, reps: 8, type: 'normal', done: true }] }] },
    { id: '3', dateKey: '2026-12-18', exercises: [{ exerciseId: 'peso-muerto-barra', sets: [{ weightKg: 120, reps: 5, type: 'normal', done: true }] }] }
  ];
  const stats = computeWorkoutStreak(workouts, today);
  assert.equal(stats.currentStreak, 3);
  assert.equal(stats.totalSessions, 3);
  assert.ok(stats.totalVolumeKg > 0);

  const kcal = estimateWorkoutCalories({ durationMin: 50, exercises: workouts[0].exercises }, 75);
  assert.ok(kcal >= 120 && kcal <= 600);
});

test('generateWarmupSets creates calibrated ramp-up sets and cycleSupersetGroup cycles A/B/C/null', () => {
  const ramp = generateWarmupSets(100, { unit: 'kg' });
  assert.equal(ramp.length, 3);
  assert.ok(ramp.every(s => s.type === 'warmup' && s.done === false));
  assert.equal(ramp[0].weightKg, 50);
  assert.equal(ramp[1].weightKg, 70);
  assert.equal(ramp[2].weightKg, 85);
  assert.ok(ramp[0].reps > ramp[2].reps);

  const bwRamp = generateWarmupSets(0, { isBodyweight: true });
  assert.equal(bwRamp.length, 1);
  assert.equal(bwRamp[0].type, 'warmup');

  assert.equal(cycleSupersetGroup(null), 'A');
  assert.equal(cycleSupersetGroup('A'), 'B');
  assert.equal(cycleSupersetGroup('B'), 'C');
  assert.equal(cycleSupersetGroup('C'), null);
});
