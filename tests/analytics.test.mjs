import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWeightTrend,
  computeAdaptiveTdee,
  computeDailyNutritionScore,
  getTopNutrientContributors,
  buildConsistencyCalendar,
  getExerciseProgressionSeries
} from '../js/analytics.js';

test('computeWeightTrend smooths daily weight spikes with EMA', () => {
  const measurements = [
    { dateKey: '2026-12-01', weightKg: 75.0 },
    { dateKey: '2026-12-05', weightKg: 75.8 }, // water spike
    { dateKey: '2026-12-08', weightKg: 74.6 },
    { dateKey: '2026-12-15', weightKg: 74.0 }
  ];
  const res = computeWeightTrend(measurements);
  assert.equal(res.points.length, 4);
  assert.equal(res.points[0].trendKg, 75.0);
  // Smoothed trend at spike should stay noticeably below raw spike 75.8
  assert.ok(res.points[1].trendKg < 75.4, `Expected smoothed spike < 75.4, got ${res.points[1].trendKg}`);
  assert.ok(res.weeklyRateKg < 0, `Expected negative weekly rate, got ${res.weeklyRateKg}`);
});

test('computeAdaptiveTdee estimates real expenditure when sufficient kcal and weight logs exist', () => {
  const logs = {};
  for (let d = 1; d <= 14; d++) {
    const key = `2026-12-${String(d).padStart(2, '0')}`;
    logs[key] = [{ name: 'Comida', kcal: 2000, p: 150, c: 200, f: 65 }];
  }
  const measurements = [
    { dateKey: '2026-12-01', weightKg: 76.0 },
    { dateKey: '2026-12-07', weightKg: 75.5 },
    { dateKey: '2026-12-14', weightKg: 75.0 }
  ];
  // Losing ~0.5 kg/week at 2000 kcal implies real TDEE around ~2450-2550 kcal
  const res = computeAdaptiveTdee({
    logs,
    measurements,
    goals: { kcal: 2000, p: 150, c: 200, f: 65, waterMl: 2000 },
    goalMode: 'cut',
    todayKey: '2026-12-14'
  });
  assert.equal(res.status, 'ready');
  assert.ok(res.estimatedTdee >= 2250 && res.estimatedTdee <= 2750, `Unexpected TDEE: ${res.estimatedTdee}`);
  assert.equal(res.avgDailyKcal, 2000);
  assert.ok(res.suggestedKcal >= 1500 && res.suggestedKcal <= 2400);
});

test('computeAdaptiveTdee reports needs-data cleanly when history is sparse', () => {
  const res = computeAdaptiveTdee({
    logs: { '2026-12-14': [{ kcal: 1900 }] },
    measurements: [{ dateKey: '2026-12-14', weightKg: 72 }],
    goals: { kcal: 2100 },
    todayKey: '2026-12-14'
  });
  assert.equal(res.status, 'needs-data');
  assert.equal(res.daysLogged, 1);
});

test('computeDailyNutritionScore rewards balanced macros, protein, fiber, and water', () => {
  const perfect = computeDailyNutritionScore({
    totals: { kcal: 2100, p: 145, c: 225, f: 65, fiber: 28 },
    goals: { kcal: 2100, p: 140, c: 230, f: 65, waterMl: 2000 },
    waterMl: 2200
  });
  assert.equal(perfect.score, 100);
  assert.equal(perfect.grade, 'Óptimo');

  const empty = computeDailyNutritionScore({
    totals: { kcal: 0, p: 0, c: 0, f: 0, fiber: 0 },
    goals: { kcal: 2100, p: 140, c: 230, f: 65, waterMl: 2000 },
    waterMl: 0
  });
  assert.equal(empty.score, 0);
});

test('getTopNutrientContributors aggregates duplicate entries and returns sorted top contributors', () => {
  const entries = [
    { name: 'Pechuga de pollo', kcal: 248, p: 46, c: 0, f: 5.4 },
    { name: 'Arroz cocido', kcal: 260, p: 5.4, c: 56, f: 0.6 },
    { name: 'Pechuga de pollo', kcal: 165, p: 31, c: 0, f: 3.6 },
    { name: 'Huevo entero', kcal: 143, p: 12.6, c: 1, f: 9.5 }
  ];
  const topP = getTopNutrientContributors(entries, 'p', 2);
  assert.equal(topP.length, 2);
  assert.equal(topP[0].name, 'Pechuga de pollo');
  assert.equal(Math.round(topP[0].value), 77);
  assert.ok(topP[0].sharePct > 70);
});

test('buildConsistencyCalendar builds 28 days combining workouts and nutrition logs', () => {
  const cal = buildConsistencyCalendar({
    workouts: [{ dateKey: '2026-12-28' }, { dateKey: '2026-12-26' }],
    logs: { '2026-12-28': [{ kcal: 1800 }], '2026-12-27': [{ kcal: 2000 }] },
    todayKey: '2026-12-28',
    days: 28
  });
  assert.equal(cal.days.length, 28);
  assert.equal(cal.workoutDays, 2);
  assert.equal(cal.nutritionDays, 2);
  assert.equal(cal.activeDays, 3);
  const todayCell = cal.days[27];
  assert.equal(todayCell.dateKey, '2026-12-28');
  assert.equal(todayCell.level, 3); // both workout and nutrition
});

test('getExerciseProgressionSeries extracts chronological 1RM and volume excluding warmups', () => {
  const workouts = [
    {
      dateKey: '2026-12-20',
      exercises: [{
        exerciseId: 'bench-press-barbell',
        sets: [
          { type: 'warmup', weightKg: 40, reps: 10, done: true },
          { type: 'normal', weightKg: 80, reps: 8, done: true },
          { type: 'normal', weightKg: 85, reps: 6, done: true }
        ]
      }]
    },
    {
      dateKey: '2026-12-10',
      exercises: [{
        exerciseId: 'bench-press-barbell',
        sets: [
          { type: 'normal', weightKg: 75, reps: 8, done: true }
        ]
      }]
    }
  ];
  const series = getExerciseProgressionSeries('bench-press-barbell', workouts);
  assert.equal(series.length, 2);
  assert.equal(series[0].dateKey, '2026-12-10');
  assert.equal(series[1].dateKey, '2026-12-20');
  assert.ok(series[1].best1RM > series[0].best1RM);
  assert.equal(series[1].totalVolumeKg, 80 * 8 + 85 * 6);
});
