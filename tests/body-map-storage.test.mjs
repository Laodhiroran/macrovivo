import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSCLE_GROUPS } from '../data/exercises.js';
import { renderBodyMapSvg } from '../js/body-map.js';
import {
  saveWorkouts,
  loadWorkouts,
  saveMeasurements,
  loadMeasurements,
  saveAthleteProfile,
  loadAthleteProfile,
  saveFastingState,
  loadFastingState,
  saveExerciseNotes,
  loadExerciseNotes,
  exportBackupData,
  importBackupData
} from '../js/storage.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); }
  };
}

test('renderBodyMapSvg includes all 12 clickable muscle groups in rank and volume modes', () => {
  const mockMuscles = Object.fromEntries(
    MUSCLE_GROUPS.map((m, idx) => [
      m.id,
      { ...m, weeklySets: idx * 2, rank: { tierId: idx % 2 === 0 ? 'gold' : 'iron', label: 'Oro I', score: 45 } }
    ])
  );

  const svgRank = renderBodyMapSvg({ mode: 'rank', muscles: mockMuscles, selectedMuscle: 'pecho' });
  assert.match(svgRank, /FRENTE/);
  assert.match(svgRank, /ESPALDA/);
  assert.match(svgRank, /is-selected/);
  for (const m of MUSCLE_GROUPS) {
    assert.ok(svgRank.includes(`data-muscle="${m.id}"`), `Missing muscle group ${m.id} in SVG`);
  }

  const svgVol = renderBodyMapSvg({ mode: 'volume', muscles: mockMuscles });
  assert.match(svgVol, /bm-vol-2/);
});

test('storage v6 export/import backup preserves workouts, measurements, fasting, notes, and athlete profile', () => {
  const prevStorage = globalThis.localStorage;
  globalThis.localStorage = createMemoryStorage();
  try {
    saveWorkouts([{ id: 'w1', dateKey: '2026-12-25', name: 'Empuje', exercises: [] }]);
    saveMeasurements([{ id: 'm1', dateKey: '2026-12-25', weightKg: 74.5, waistCm: 80 }]);
    saveAthleteProfile({ sex: 'female', bodyweightKg: 62, unit: 'lb' });
    saveFastingState({ protocolId: '18:6', activeSession: null, history: [{ completed: true }] });
    saveExerciseNotes({ 'press-banca-barra': 'Agarre medio, pausa 1s' });

    const json = exportBackupData();
    const parsed = JSON.parse(json);
    assert.equal(parsed.version, 6);
    assert.equal(parsed.workouts.length, 1);
    assert.equal(parsed.measurements.length, 1);
    assert.equal(parsed.athleteProfile.unit, 'lb');
    assert.equal(parsed.fasting.protocolId, '18:6');
    assert.equal(parsed.exerciseNotes['press-banca-barra'], 'Agarre medio, pausa 1s');

    globalThis.localStorage.clear();
    assert.equal(loadWorkouts().length, 0);

    importBackupData(json);
    assert.equal(loadWorkouts().length, 1);
    assert.equal(loadMeasurements()[0].weightKg, 74.5);
    assert.equal(loadAthleteProfile().sex, 'female');
    assert.equal(loadFastingState().protocolId, '18:6');
    assert.equal(loadExerciseNotes()['press-banca-barra'], 'Agarre medio, pausa 1s');
  } finally {
    globalThis.localStorage = prevStorage;
  }
});
