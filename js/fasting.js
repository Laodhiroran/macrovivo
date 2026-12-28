/**
 * MacroVivo v6.0 Intermittent Fasting Engine (YAZIO / Fastic inspired)
 * Tracks fasting protocols, live progress, physiological metabolic stages,
 * and consecutive completed fasting streaks.
 */

export const FASTING_PROTOCOLS = [
  { id: '12:12', label: '12:12', fastHours: 12, eatHours: 12, summary: 'Suave · Ideal para empezar' },
  { id: '14:10', label: '14:10', fastHours: 14, eatHours: 10, summary: 'Equilibrado · Fácil de mantener' },
  { id: '16:8', label: '16:8', fastHours: 16, eatHours: 8, summary: 'Estándar · El más popular' },
  { id: '18:6', label: '18:6', fastHours: 18, eatHours: 6, summary: 'Intermedio · Ventana compacta' },
  { id: '20:4', label: '20:4', fastHours: 20, eatHours: 4, summary: 'Avanzado · Protocolo guerrero' }
];

export const FASTING_STAGES = [
  {
    id: 'digestion',
    minHours: 0,
    maxHours: 4,
    label: 'Digestión activa',
    detail: 'Absorción de nutrientes y pico normal de glucosa tras tu última comida.'
  },
  {
    id: 'glycogen',
    minHours: 4,
    maxHours: 12,
    label: 'Descenso de insulina',
    detail: 'La insulina baja y el cuerpo moviliza glucógeno hepático como energía.'
  },
  {
    id: 'fat-burn',
    minHours: 12,
    maxHours: 16,
    label: 'Quema de grasa',
    detail: 'Aumenta la oxidación de ácidos grasos al reducirse el glucógeno disponible.'
  },
  {
    id: 'ketosis',
    minHours: 16,
    maxHours: 20,
    label: 'Cetosis ligera',
    detail: 'Mayor producción de cuerpos cetónicos y estabilidad energética.'
  },
  {
    id: 'renewal',
    minHours: 20,
    maxHours: 72,
    label: 'Renovación celular',
    detail: 'Fase prolongada de ayuno asociada a procesos de reciclaje celular.'
  }
];

export function getProtocolById(id) {
  return FASTING_PROTOCOLS.find(p => p.id === id) || FASTING_PROTOCOLS[2]; // default 16:8
}

export function getFastingStage(elapsedHours = 0) {
  const hrs = Math.max(0, Number(elapsedHours) || 0);
  for (let i = FASTING_STAGES.length - 1; i >= 0; i--) {
    if (hrs >= FASTING_STAGES[i].minHours) return FASTING_STAGES[i];
  }
  return FASTING_STAGES[0];
}

export function formatDurationHms(ms) {
  const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function getFastingProgress(session, nowMs = Date.now()) {
  if (!session || !Number.isFinite(Number(session.startedAt))) {
    return {
      active: false,
      elapsedMs: 0,
      remainingMs: 0,
      elapsedHours: 0,
      pct: 0,
      completed: false,
      stage: FASTING_STAGES[0],
      targetEndMs: 0,
      elapsedLabel: '00:00:00',
      remainingLabel: '00:00:00'
    };
  }

  const startedAt = Number(session.startedAt);
  const targetHours = Math.max(1, Math.min(72, Number(session.targetHours) || 16));
  const targetMs = targetHours * 3600 * 1000;
  const elapsedMs = Math.max(0, nowMs - startedAt);
  const remainingMs = Math.max(0, targetMs - elapsedMs);
  const elapsedHours = elapsedMs / 3600000;
  const pct = Math.min(100, Math.round((elapsedMs / targetMs) * 100));

  return {
    active: true,
    elapsedMs,
    remainingMs,
    elapsedHours,
    pct,
    completed: elapsedMs >= targetMs,
    stage: getFastingStage(elapsedHours),
    targetEndMs: startedAt + targetMs,
    elapsedLabel: formatDurationHms(elapsedMs),
    remainingLabel: formatDurationHms(remainingMs)
  };
}

export function computeFastingStreak(history = []) {
  if (!Array.isArray(history) || history.length === 0) return 0;
  let streak = 0;
  for (const item of history) {
    if (item && item.completed) streak++;
    else break;
  }
  return streak;
}
