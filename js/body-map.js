// MacroVivo v5.0: Mapa anatómico interactivo SVG (Frente y Espalda) para Rangos Symmetry y Volumen Semanal

function volumeLevel(muscleData) {
  if (!muscleData || !muscleData.weeklySets) return 0;
  const sets = muscleData.weeklySets;
  const mev = muscleData.mev || 6;
  const mav = muscleData.mav || 14;
  if (sets < mev) return 1;
  if (sets <= mav + 4) return 2;
  return 3;
}

function muscleClasses(muscleId, muscles, mode, selectedMuscle) {
  const m = muscles?.[muscleId];
  const isSelected = selectedMuscle === muscleId;
  const tierId = m?.rank?.tierId || 'unranked';
  const volLvl = volumeLevel(m);
  const modeCls = mode === 'volume' ? `bm-vol-${volLvl}` : `bm-tier-${tierId}`;
  return `bm-muscle ${modeCls}${isSelected ? ' is-selected' : ''}`;
}

function muscleAria(muscleId, muscles, mode) {
  const m = muscles?.[muscleId];
  const name = m?.name || muscleId;
  if (mode === 'volume') {
    const sets = m?.weeklySets || 0;
    return `${name}: ${sets} series efectivas esta semana`;
  }
  const rank = m?.rank?.label || 'Sin rango';
  return `${name}: Rango ${rank}`;
}

/**
 * Renderiza un mapa muscular SVG dual (Frente y Espalda) accesible e interactivo con los 12 grupos musculares.
 */
export function renderBodyMapSvg({ mode = 'rank', muscles = {}, selectedMuscle = null } = {}) {
  const cls = id => muscleClasses(id, muscles, mode, selectedMuscle);
  const aria = id => muscleAria(id, muscles, mode);
  const sel = id => (selectedMuscle === id ? 'true' : 'false');

  return `
<svg class="body-map-svg" viewBox="0 0 440 370" role="img" aria-label="Mapa muscular interactivo de frente y espalda" xmlns="http://www.w3.org/2000/svg">
  <!-- Etiquetas de vista -->
  <text x="108" y="18" text-anchor="middle" class="bm-view-label">FRENTE</text>
  <text x="332" y="18" text-anchor="middle" class="bm-view-label">ESPALDA</text>

  <!-- ==================== SILUETA FRONTAL ==================== -->
  <g class="bm-figure bm-front" transform="translate(8, 22)">
    <!-- Cabeza y cuello base -->
    <ellipse cx="100" cy="24" rx="16" ry="20" class="bm-silhouette" />
    <path d="M90 42 L110 42 L114 56 L86 56 Z" class="bm-silhouette" />
    <!-- Contorno base torso, pelvis, manos y pies -->
    <path d="M74 58 L126 58 L138 78 L130 156 L132 192 L68 192 L70 156 L62 78 Z" class="bm-silhouette" />
    <!-- Manos -->
    <ellipse cx="44" cy="184" rx="7" ry="11" class="bm-silhouette" />
    <ellipse cx="156" cy="184" rx="7" ry="11" class="bm-silhouette" />
    <!-- Rodillas y pies -->
    <ellipse cx="83" cy="252" rx="11" ry="10" class="bm-silhouette" />
    <ellipse cx="117" cy="252" rx="11" ry="10" class="bm-silhouette" />
    <path d="M71 320 L89 320 L91 334 C91 338 69 338 69 334 Z" class="bm-silhouette" />
    <path d="M111 320 L129 320 L131 334 C131 338 109 338 109 334 Z" class="bm-silhouette" />

    <!-- TRAPECIO FRONTAL -->
    <g class="${cls('trapecio')}" data-muscle="trapecio" tabindex="0" role="button" aria-pressed="${sel('trapecio')}" aria-label="${aria('trapecio')}">
      <path d="M87 50 L68 62 L88 64 Z" />
      <path d="M113 50 L132 62 L112 64 Z" />
    </g>

    <!-- HOMBROS (DELTOIDES ANTERIOR/LATERAL) -->
    <g class="${cls('hombros')}" data-muscle="hombros" tabindex="0" role="button" aria-pressed="${sel('hombros')}" aria-label="${aria('hombros')}">
      <path d="M67 62 C55 64 48 76 50 92 C58 94 67 86 70 74 Z" />
      <path d="M133 62 C145 64 152 76 150 92 C142 94 133 86 130 74 Z" />
    </g>

    <!-- PECHO (PECTORALES) -->
    <g class="${cls('pecho')}" data-muscle="pecho" tabindex="0" role="button" aria-pressed="${sel('pecho')}" aria-label="${aria('pecho')}">
      <path d="M71 66 C82 63 96 66 98 73 L98 98 C86 102 72 97 69 85 Z" />
      <path d="M129 66 C118 63 104 66 102 73 L102 98 C114 102 128 97 131 85 Z" />
    </g>

    <!-- BICEPS -->
    <g class="${cls('biceps')}" data-muscle="biceps" tabindex="0" role="button" aria-pressed="${sel('biceps')}" aria-label="${aria('biceps')}">
      <path d="M51 95 C47 110 47 125 51 136 L63 135 C66 123 66 108 64 95 Z" />
      <path d="M149 95 C153 110 153 125 149 136 L137 135 C134 123 134 108 136 95 Z" />
    </g>

    <!-- ANTEBRAZOS FRONTALES -->
    <g class="${cls('antebrazos')}" data-muscle="antebrazos" tabindex="0" role="button" aria-pressed="${sel('antebrazos')}" aria-label="${aria('antebrazos')}">
      <path d="M50 139 L62 138 L54 176 L43 174 Z" />
      <path d="M150 139 L138 138 L146 176 L157 174 Z" />
    </g>

    <!-- ABDOMEN Y OBLICUOS -->
    <g class="${cls('abdomen')}" data-muscle="abdomen" tabindex="0" role="button" aria-pressed="${sel('abdomen')}" aria-label="${aria('abdomen')}">
      <rect x="86" y="103" width="12.5" height="16" rx="4" />
      <rect x="101.5" y="103" width="12.5" height="16" rx="4" />
      <rect x="86" y="122" width="12.5" height="16" rx="4" />
      <rect x="101.5" y="122" width="12.5" height="16" rx="4" />
      <rect x="87" y="141" width="11.5" height="18" rx="4" />
      <rect x="101.5" y="141" width="11.5" height="18" rx="4" />
      <path d="M72 103 L83 105 L83 152 L73 148 Z" opacity="0.88" />
      <path d="M128 103 L117 105 L117 152 L127 148 Z" opacity="0.88" />
    </g>

    <!-- CUADRICEPS -->
    <g class="${cls('cuadriceps')}" data-muscle="cuadriceps" tabindex="0" role="button" aria-pressed="${sel('cuadriceps')}" aria-label="${aria('cuadriceps')}">
      <path d="M69 178 C64 202 65 228 73 247 L93 247 C97 226 97 204 96 184 Z" />
      <path d="M131 178 C136 202 135 228 127 247 L107 247 C103 226 103 204 104 184 Z" />
    </g>

    <!-- PANTORRILLAS FRONTALES -->
    <g class="${cls('pantorrillas')}" data-muscle="pantorrillas" tabindex="0" role="button" aria-pressed="${sel('pantorrillas')}" aria-label="${aria('pantorrillas')}">
      <path d="M74 263 C69 278 70 298 75 318 L89 318 C92 298 93 278 90 263 Z" />
      <path d="M126 263 C131 278 130 298 125 318 L111 318 C108 298 107 278 110 263 Z" />
    </g>
  </g>

  <!-- ==================== SILUETA POSTERIOR ==================== -->
  <g class="bm-figure bm-back" transform="translate(232, 22)">
    <!-- Cabeza y cuello -->
    <ellipse cx="100" cy="24" rx="16" ry="20" class="bm-silhouette" />
    <path d="M90 42 L110 42 L114 55 L86 55 Z" class="bm-silhouette" />
    <!-- Base torso posterior, manos y pies -->
    <path d="M72 58 L128 58 L138 82 L130 164 L132 190 L68 190 L70 164 L62 82 Z" class="bm-silhouette" />
    <ellipse cx="44" cy="184" rx="7" ry="11" class="bm-silhouette" />
    <ellipse cx="156" cy="184" rx="7" ry="11" class="bm-silhouette" />
    <ellipse cx="83" cy="252" rx="11" ry="9" class="bm-silhouette" />
    <ellipse cx="117" cy="252" rx="11" ry="9" class="bm-silhouette" />
    <path d="M72 320 L89 320 L90 334 C90 338 70 338 70 334 Z" class="bm-silhouette" />
    <path d="M111 320 L128 320 L130 334 C130 338 110 338 110 334 Z" class="bm-silhouette" />

    <!-- TRAPECIO POSTERIOR (ALTO Y MEDIO) -->
    <g class="${cls('trapecio')}" data-muscle="trapecio" tabindex="0" role="button" aria-pressed="${sel('trapecio')}" aria-label="${aria('trapecio')}">
      <path d="M90 48 L110 48 L130 66 L100 106 L70 66 Z" />
    </g>

    <!-- HOMBROS POSTERIORES -->
    <g class="${cls('hombros')}" data-muscle="hombros" tabindex="0" role="button" aria-pressed="${sel('hombros')}" aria-label="${aria('hombros')}">
      <path d="M68 64 C55 66 49 78 51 94 C60 95 69 87 72 74 Z" />
      <path d="M132 64 C145 66 151 78 149 94 C140 95 131 87 128 74 Z" />
    </g>

    <!-- ESPALDA / DORSALES Y LUMBARES -->
    <g class="${cls('espalda')}" data-muscle="espalda" tabindex="0" role="button" aria-pressed="${sel('espalda')}" aria-label="${aria('espalda')}">
      <path d="M71 78 L100 108 L100 156 L76 156 C70 132 66 106 71 78 Z" />
      <path d="M129 78 L100 108 L100 156 L124 156 C130 132 134 106 129 78 Z" />
    </g>

    <!-- TRICEPS -->
    <g class="${cls('triceps')}" data-muscle="triceps" tabindex="0" role="button" aria-pressed="${sel('triceps')}" aria-label="${aria('triceps')}">
      <path d="M51 96 C46 111 47 126 52 137 L64 136 C67 123 67 109 64 96 Z" />
      <path d="M149 96 C154 111 153 126 148 137 L136 136 C133 123 133 109 136 96 Z" />
    </g>

    <!-- ANTEBRAZOS POSTERIORES -->
    <g class="${cls('antebrazos')}" data-muscle="antebrazos" tabindex="0" role="button" aria-pressed="${sel('antebrazos')}" aria-label="${aria('antebrazos')}">
      <path d="M51 140 L63 139 L54 176 L43 174 Z" />
      <path d="M149 140 L137 139 L146 176 L157 174 Z" />
    </g>

    <!-- GLUTEOS -->
    <g class="${cls('gluteos')}" data-muscle="gluteos" tabindex="0" role="button" aria-pressed="${sel('gluteos')}" aria-label="${aria('gluteos')}">
      <path d="M72 160 C66 172 67 190 77 198 C86 202 95 198 100 190 L100 160 Z" />
      <path d="M128 160 C134 172 133 190 123 198 C114 202 105 198 100 190 L100 160 Z" />
    </g>

    <!-- ISQUIOTIBIALES -->
    <g class="${cls('isquiotibiales')}" data-muscle="isquiotibiales" tabindex="0" role="button" aria-pressed="${sel('isquiotibiales')}" aria-label="${aria('isquiotibiales')}">
      <path d="M71 200 C68 218 69 235 74 247 L94 247 C96 232 97 215 96 198 Z" />
      <path d="M129 200 C132 218 131 235 126 247 L106 247 C104 232 103 215 104 198 Z" />
    </g>

    <!-- PANTORRILLAS POSTERIORES (GEMELOS) -->
    <g class="${cls('pantorrillas')}" data-muscle="pantorrillas" tabindex="0" role="button" aria-pressed="${sel('pantorrillas')}" aria-label="${aria('pantorrillas')}">
      <path d="M74 261 C67 277 69 294 76 318 L89 318 C94 295 95 277 91 261 Z" />
      <path d="M126 261 C133 277 131 294 124 318 L111 318 C106 295 105 277 109 261 Z" />
    </g>
  </g>
</svg>`.trim();
}
