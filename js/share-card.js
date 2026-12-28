/**
 * MacroVivo v6.0 Shareable Workout Summary Card Generator (Strava / Hevy inspired)
 * Renders a crisp 1080x1350 editorial PNG card using HTML5 Canvas, ready for
 * Web Share API (WhatsApp / Instagram Stories) or instant PNG download.
 */

import { kgToLb, estimateWorkoutCalories } from './workout.js';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderWorkoutShareCardCanvas(workout, options = {}) {
  const {
    unit = 'kg',
    rankUps = [],
    records = [],
    globalRankLabel = '',
    bodyweightKg = 72,
    exerciseNameLookup = id => id,
    dateLabel = workout?.dateKey || ''
  } = options;

  const canvas = document.createElement('canvas');
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Editorial deep-emerald surface background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B1D14');
  bg.addColorStop(0.55, '#102B1D');
  bg.addColorStop(1, '#08140E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative architectural ring behind top-right
  ctx.save();
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.08)';
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.arc(W - 140, 170, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Brand header
  ctx.fillStyle = '#6EE7B7';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MACROVIVO', 84, 112);

  ctx.fillStyle = 'rgba(236, 245, 240, 0.65)';
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(String(dateLabel).toUpperCase(), 84, 154);

  // Workout title
  ctx.fillStyle = '#F3F8F5';
  ctx.font = '700 62px "Instrument Serif", Georgia, serif';
  const title = String(workout?.name || 'Entrenamiento completado').slice(0, 34);
  ctx.fillText(title, 84, 250);

  // Compute KPI metrics
  const exercises = Array.isArray(workout?.exercises) ? workout.exercises : [];
  const doneSets = exercises.reduce((s, ex) => s + (ex.sets || []).filter(x => x.done !== false).length, 0);
  const volKg = exercises.reduce(
    (s, ex) => s + (ex.sets || []).reduce((acc, x) => acc + (Number(x.weightKg) || 0) * (Number(x.reps) || 0), 0),
    0
  );
  const volShown = Math.round(unit === 'lb' ? kgToLb(volKg) : volKg).toLocaleString('es-PE');
  const kcal = estimateWorkoutCalories(workout, bodyweightKg);
  const durMin = Math.max(1, Number(workout?.durationMin) || 45);

  const kpis = [
    { label: 'DURACIÓN', value: `${durMin} min` },
    { label: 'SERIES', value: `${doneSets}` },
    { label: 'VOLUMEN', value: `${volShown} ${unit}` },
    { label: 'GASTO EST.', value: `~${kcal} kcal` }
  ];

  // KPI 2x2 Grid
  const cardW = 442;
  const cardH = 148;
  const gap = 28;
  kpis.forEach((k, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 84 + col * (cardW + gap);
    const y = 308 + row * (cardH + gap);

    roundRectPath(ctx, x, y, cardW, cardH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(203, 224, 212, 0.72)';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(k.label, x + 32, y + 54);

    ctx.fillStyle = '#F4FAF6';
    ctx.font = '800 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(k.value, x + 32, y + 114);
  });

  // Highlights (PRs & Rank-Ups)
  let cursorY = 678;
  if (records.length > 0 || rankUps.length > 0) {
    roundRectPath(ctx, 84, cursorY, W - 168, 132, 24);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.36)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#6EE7B7';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const badgeParts = [];
    if (records.length > 0) badgeParts.push(`${records.length} RÉCORD${records.length === 1 ? '' : 'S'} PERSONAL${records.length === 1 ? '' : 'ES'}`);
    if (rankUps.length > 0) badgeParts.push(`${rankUps.length} ASCENSO${rankUps.length === 1 ? '' : 'S'} SYMMETRY`);
    ctx.fillText(badgeParts.join(' · '), 116, cursorY + 50);

    const detail = rankUps.length > 0
      ? rankUps.slice(0, 2).map(r => `${r.muscleName}: ${r.to}`).join(' · ')
      : records.slice(0, 2).map(r => exerciseNameLookup(r.exerciseId)).join(' · ');
    ctx.fillStyle = '#ECF7F1';
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(detail.slice(0, 48), 116, cursorY + 98);
    cursorY += 164;
  }

  // Exercise breakdown list
  ctx.fillStyle = 'rgba(203, 224, 212, 0.72)';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RESUMEN DE EJERCICIOS', 84, cursorY + 14);
  cursorY += 46;

  exercises.slice(0, 6).forEach(ex => {
    const name = String(exerciseNameLookup(ex.exerciseId) || ex.exerciseId).slice(0, 36);
    const setsCount = (ex.sets || []).length;
    const bestW = Math.max(0, ...(ex.sets || []).map(s => Number(s.weightKg) || 0));
    const bestStr = bestW > 0
      ? `${Math.round((unit === 'lb' ? kgToLb(bestW) : bestW) * 10) / 10} ${unit}`
      : 'Peso corporal';

    roundRectPath(ctx, 84, cursorY, W - 168, 64, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();

    ctx.fillStyle = '#F1F7F4';
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(name, 112, cursorY + 41);

    ctx.fillStyle = '#6EE7B7';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const rightTxt = `${setsCount} series · ${bestStr}`;
    const tw = ctx.measureText(rightTxt).width;
    ctx.fillText(rightTxt, W - 112 - tw, cursorY + 41);

    cursorY += 76;
  });

  // Footer
  ctx.fillStyle = 'rgba(203, 224, 212, 0.55)';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const footerLeft = globalRankLabel ? `Rango Symmetry: ${globalRankLabel}` : 'Nutrición, Fuerza y Simetría';
  ctx.fillText(footerLeft, 84, H - 72);

  const brandUrl = 'macrovivo.app';
  const urlW = ctx.measureText(brandUrl).width;
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText(brandUrl, W - 84 - urlW, H - 72);

  return canvas;
}

export async function shareOrDownloadWorkoutCard(workout, options = {}) {
  const canvas = renderWorkoutShareCardCanvas(workout, options);
  const safeSlug = String(workout?.name || 'entrenamiento')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'sesion';
  const fileName = `macrovivo-${safeSlug}.png`;

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('No se pudo generar la tarjeta PNG.');

  if (typeof navigator !== 'undefined' && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: `MacroVivo: ${workout?.name || 'Entrenamiento'}`,
          text: 'Resumen de mi sesión en MacroVivo',
          files: [file]
        });
        return 'shared';
      } catch (err) {
        if (err?.name === 'AbortError') return 'cancelled';
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
