import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUSCLE_GROUPS,
  EQUIPMENT_LIST,
  EXERCISES_DB,
  searchExercises
} from '../data/exercises.js';
import {
  SYMMETRY_TIERS,
  estimate1RM,
  scoreToRank,
  computeExerciseRank,
  computeSymmetryProfile
} from '../js/symmetry.js';

test('EXERCISES_DB contains 120+ unique Spanish exercises covering all 12 muscle groups', () => {
  assert.ok(EXERCISES_DB.length >= 120, `Expected >= 120 exercises, got ${EXERCISES_DB.length}`);
  assert.equal(MUSCLE_GROUPS.length, 12);
  assert.ok(EQUIPMENT_LIST.length >= 6);

  const ids = new Set();
  const coveredMuscles = new Set();
  const validMuscles = new Set(MUSCLE_GROUPS.map(m => m.id));
  const validEquip = new Set(EQUIPMENT_LIST.map(e => e.id));

  for (const ex of EXERCISES_DB) {
    assert.ok(ex.id && !ids.has(ex.id), `Duplicate or missing exercise id: ${ex.id}`);
    ids.add(ex.id);
    assert.ok(validMuscles.has(ex.primary), `Invalid primary muscle ${ex.primary} on ${ex.id}`);
    coveredMuscles.add(ex.primary);
    assert.ok(validEquip.has(ex.equipment), `Invalid equipment ${ex.equipment} on ${ex.id}`);
    assert.ok(Array.isArray(ex.cues) && ex.cues.length >= 2, `Missing cues on ${ex.id}`);
    assert.ok(Number(ex.goldRefKg) > 0, `Invalid goldRefKg on ${ex.id}`);
    assert.ok(!ex.name.includes('—'), `Em dash found in exercise name: ${ex.name}`);
  }

  for (const m of MUSCLE_GROUPS) {
    assert.ok(coveredMuscles.has(m.id), `Muscle group ${m.id} has no primary exercises`);
  }
});

test('searchExercises filters by accent-insensitive query, muscle, and equipment', () => {
  const byQuery = searchExercises('hip thrust', [], {});
  assert.ok(byQuery.length > 0);
  assert.equal(byQuery[0].primary, 'gluteos');

  const chestCable = searchExercises('', [], { muscle: 'pecho', equipment: 'polea' });
  assert.ok(chestCable.length > 0);
  assert.ok(chestCable.every(ex => ex.primary === 'pecho' && ex.equipment === 'polea'));
});

test('estimate1RM calculates Epley 1RM for weighted and bodyweight lifts', () => {
  assert.equal(estimate1RM(100, 1, false, 75), 100);
  const est = estimate1RM(80, 10, false, 75);
  assert.ok(est > 106 && est < 107.5);

  const pullup = estimate1RM(0, 10, true, 75, 0.95);
  assert.ok(pullup > 90, `Expected bodyweight 1RM > 90kg, got ${pullup}`);
});

test('scoreToRank maps 0..100 cleanly across all 9 Symmetry tiers', () => {
  assert.equal(SYMMETRY_TIERS.length, 9);
  assert.equal(scoreToRank(0).tierId, 'unranked');
  assert.equal(scoreToRank(10).tierId, 'iron');
  assert.equal(scoreToRank(50).tierId, 'gold');
  assert.equal(scoreToRank(98).tierId, 'symmetric');
  assert.equal(scoreToRank(98).division, '');
  assert.equal(scoreToRank(98).label, 'Simétrico');
});

test('computeExerciseRank applies bodyweight allometric and sex scaling', () => {
  const bench = EXERCISES_DB.find(e => e.id === 'press-banca-barra');
  assert.ok(bench);

  const male75 = computeExerciseRank(bench, 95, { bodyweightKg: 75, sex: 'male' });
  assert.equal(male75.tierId, 'gold');

  const lighterMale = computeExerciseRank(bench, 95, { bodyweightKg: 62, sex: 'male' });
  assert.ok(lighterMale.score > male75.score, 'Lighter athlete lifting same weight should score higher');

  const female60 = computeExerciseRank(bench, 60, { bodyweightKg: 60, sex: 'female' });
  assert.ok(female60.score >= 45, `Female 60kg pressing 60kg should be at least Gold, got ${female60.score}`);
});

test('computeSymmetryProfile computes muscle ranks, weekly effective sets, and imbalance alerts', () => {
  const today = '2026-12-25';
  const workouts = [
    {
      id: 'w1',
      dateKey: today,
      name: 'Push pesado',
      durationMin: 55,
      exercises: [
        {
          exerciseId: 'press-banca-barra',
          sets: [
            { weightKg: 60, reps: 8, type: 'warmup', done: true },
            { weightKg: 110, reps: 6, type: 'normal', done: true },
            { weightKg: 110, reps: 6, type: 'normal', done: true },
            { weightKg: 110, reps: 5, type: 'failure', done: true }
          ]
        },
        {
          exerciseId: 'press-inclinado-mancuernas',
          sets: [
            { weightKg: 34, reps: 10, type: 'normal', done: true },
            { weightKg: 34, reps: 10, type: 'normal', done: true },
            { weightKg: 34, reps: 9, type: 'normal', done: true }
          ]
        }
      ]
    },
    {
      id: 'w2',
      dateKey: '2026-12-23',
      name: 'Pull ligero',
      durationMin: 35,
      exercises: [
        {
          exerciseId: 'jalon-pecho-polea',
          sets: [
            { weightKg: 35, reps: 10, type: 'normal', done: true },
            { weightKg: 35, reps: 10, type: 'normal', done: true }
          ]
        }
      ]
    }
  ];

  const profile = computeSymmetryProfile(workouts, EXERCISES_DB, { bodyweightKg: 75, sex: 'male' }, today);
  // Warmup sets must NOT count as effective hypertrophy sets
  assert.equal(profile.muscles.pecho.weeklySets, 6);
  // Triceps is secondary on bench + incline -> 6 * 0.5 = 3 effective sets
  assert.equal(profile.muscles.triceps.weeklySets, 3);
  assert.ok(profile.muscles.pecho.rank.score > profile.muscles.espalda.rank.score);
  assert.ok(profile.globalRank.score > 0);
  assert.ok(profile.imbalances.length > 0, 'Should detect Push > Pull or Upper > Lower imbalance');
});
