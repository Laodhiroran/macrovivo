import { FOODS_DB } from '../data/foods.js';
import { computeMacros, searchLocalFoods, round1 } from './nutrition.js';

// Grouped everyday pantry staples for fast touch selection across budgets and diets
export const PANTRY_GROUPS = [
  {
    id: 'proteinas-animales',
    label: 'Proteínas animales y marinas',
    items: [
      { foodId: 'pechuga-pollo-cocida', label: 'Pechuga de pollo' },
      { foodId: 'muslo-pollo-cocido', label: 'Muslo / pierna de pollo' },
      { foodId: 'huevo-entero', label: 'Huevos' },
      { foodId: 'clara-huevo', label: 'Claras de huevo' },
      { foodId: 'atun-agua', label: 'Atún en agua' },
      { foodId: 'conserva-caballa', label: 'Caballa / Jurel en lata' },
      { foodId: 'bonito-jurel', label: 'Bonito / Pescado azul' },
      { foodId: 'tilapia-merluza', label: 'Pescado blanco' },
      { foodId: 'salmon-cocido', label: 'Salmón' },
      { foodId: 'sardinas-lata', label: 'Sardinas en lata' },
      { foodId: 'pota-calamar', label: 'Pota / Calamar' },
      { foodId: 'langostinos', label: 'Langostinos' },
      { foodId: 'carne-res-magra', label: 'Carne de res' },
      { foodId: 'carne-molida-90', label: 'Carne molida' },
      { foodId: 'lomo-cerdo', label: 'Lomo de cerdo' },
      { foodId: 'jamon-pavo', label: 'Jamón de pavo' },
      { foodId: 'sangrecita', label: 'Sangrecita' },
      { foodId: 'higado-res', label: 'Hígado de res' },
      { foodId: 'mollejitas-pollo', label: 'Mollejitas de pollo' }
    ]
  },
  {
    id: 'proteinas-vegetales',
    label: 'Legumbres, proteínas vegetales y suplementos',
    items: [
      { foodId: 'lentejas-cocidas', label: 'Lentejas' },
      { foodId: 'frijoles-cocidos', label: 'Frijoles / Frejoles' },
      { foodId: 'garbanzos-cocidos', label: 'Garbanzos' },
      { foodId: 'pallares-cocidos', label: 'Pallares' },
      { foodId: 'arvejas-cocidas', label: 'Arvejas' },
      { foodId: 'habas-cocidas', label: 'Habas' },
      { foodId: 'tofu-firme', label: 'Tofu' },
      { foodId: 'tempeh', label: 'Tempeh' },
      { foodId: 'soya-texturizada', label: 'Soya texturizada' },
      { foodId: 'tarwi-chocho', label: 'Tarwi / Chocho' },
      { foodId: 'edamame', label: 'Edamame' },
      { foodId: 'whey-protein', label: 'Proteína Whey' },
      { foodId: 'proteina-vegana', label: 'Proteína vegetal' }
    ]
  },
  {
    id: 'carbohidratos',
    label: 'Granos, tubérculos, panes y pastas',
    items: [
      { foodId: 'arroz-blanco-cocido', label: 'Arroz blanco' },
      { foodId: 'arroz-integral-cocido', label: 'Arroz integral' },
      { foodId: 'avena-cruda', label: 'Avena' },
      { foodId: 'quinua-cocida', label: 'Quinua' },
      { foodId: 'papa-sancochada', label: 'Papa' },
      { foodId: 'camote-cocido', label: 'Camote' },
      { foodId: 'yuca-cocida', label: 'Yuca' },
      { foodId: 'choclo-cocido', label: 'Choclo' },
      { foodId: 'trigo-mote', label: 'Trigo mote' },
      { foodId: 'olluco-cocido', label: 'Olluco' },
      { foodId: 'pasta-cocida', label: 'Fideos / Pasta' },
      { foodId: 'pasta-integral-cocida', label: 'Pasta integral' },
      { foodId: 'fideos-arroz', label: 'Fideos de arroz (sin gluten)' },
      { foodId: 'pan-integral-molde', label: 'Pan integral' },
      { foodId: 'pan-frances', label: 'Pan francés' },
      { foodId: 'pan-sin-gluten', label: 'Pan sin gluten' },
      { foodId: 'tortilla-trigo', label: 'Tortilla / Wrap' },
      { foodId: 'tortilla-maiz', label: 'Tortilla de maíz' },
      { foodId: 'galleta-arroz', label: 'Galleta de arroz' },
      { foodId: 'platano-maduro-sancochado', label: 'Plátano bellaco / macho' }
    ]
  },
  {
    id: 'lacteos-grasas',
    label: 'Lácteos, bebidas y grasas saludables',
    items: [
      { foodId: 'palta-aguacate', label: 'Palta' },
      { foodId: 'aceite-oliva', label: 'Aceite de oliva' },
      { foodId: 'mantequilla-mani', label: 'Mantequilla de maní' },
      { foodId: 'mani', label: 'Maní tostado' },
      { foodId: 'almendras', label: 'Almendras' },
      { foodId: 'nueces', label: 'Nueces' },
      { foodId: 'semillas-chia', label: 'Chía' },
      { foodId: 'linaza', label: 'Linaza' },
      { foodId: 'semillas-calabaza', label: 'Pepitas (calabaza / girasol)' },
      { foodId: 'aceitunas', label: 'Aceitunas' },
      { foodId: 'hummus', label: 'Hummus' },
      { foodId: 'cacao-en-polvo', label: 'Cacao 100%' },
      { foodId: 'yogurt-griego-natural', label: 'Yogurt griego' },
      { foodId: 'yogurt-vegetal-soya', label: 'Yogurt vegetal' },
      { foodId: 'leche-entera', label: 'Leche entera' },
      { foodId: 'leche-sin-lactosa', label: 'Leche deslactosada' },
      { foodId: 'leche-soya', label: 'Bebida de soya' },
      { foodId: 'leche-almendras', label: 'Bebida de almendras' },
      { foodId: 'queso-fresco', label: 'Queso fresco' },
      { foodId: 'queso-cottage', label: 'Queso cottage' },
      { foodId: 'queso-mozzarella', label: 'Mozzarella' }
    ]
  },
  {
    id: 'vegetales-frutas',
    label: 'Verduras y frutas',
    items: [
      { foodId: 'brocoli', label: 'Brócoli' },
      { foodId: 'espinaca', label: 'Espinaca' },
      { foodId: 'acelga', label: 'Acelga' },
      { foodId: 'tomate', label: 'Tomate' },
      { foodId: 'cebolla', label: 'Cebolla' },
      { foodId: 'lechuga', label: 'Lechuga' },
      { foodId: 'pepino', label: 'Pepino' },
      { foodId: 'zanahoria', label: 'Zanahoria' },
      { foodId: 'pimiento', label: 'Pimiento' },
      { foodId: 'champinones', label: 'Champiñones' },
      { foodId: 'zapallo-calabaza', label: 'Zapallo / Zapallito' },
      { foodId: 'vainitas', label: 'Vainitas' },
      { foodId: 'repollo-col', label: 'Col / Repollo' },
      { foodId: 'coliflor', label: 'Coliflor' },
      { foodId: 'platano-seda', label: 'Plátano de seda' },
      { foodId: 'manzana', label: 'Manzana' },
      { foodId: 'fresas', label: 'Fresas' },
      { foodId: 'arandanos', label: 'Arándanos' },
      { foodId: 'mango', label: 'Mango' },
      { foodId: 'papaya', label: 'Papaya' },
      { foodId: 'pina', label: 'Piña' }
    ]
  }
];

export const BASIC_PANTRY_PRESET = [
  'pechuga-pollo-cocida',
  'huevo-entero',
  'atun-agua',
  'arroz-blanco-cocido',
  'avena-cruda',
  'papa-sancochada',
  'pan-integral-molde',
  'palta-aguacate',
  'aceite-oliva',
  'yogurt-griego-natural',
  'brocoli',
  'tomate',
  'cebolla',
  'platano-seda'
];

export const PANTRY_PRESETS = [
  {
    id: 'basica',
    label: 'Despensa básica',
    items: BASIC_PANTRY_PRESET
  },
  {
    id: 'economica',
    label: 'Económica (hogar)',
    items: [
      'huevo-entero', 'muslo-pollo-cocido', 'conserva-caballa', 'sangrecita', 'pota-calamar',
      'lentejas-cocidas', 'frijoles-cocidos', 'arroz-blanco-cocido', 'papa-sancochada',
      'camote-cocido', 'avena-cruda', 'pan-frances', 'aceite-oliva', 'mani',
      'cebolla', 'tomate', 'zanahoria', 'repollo-col', 'platano-seda', 'manzana'
    ]
  },
  {
    id: 'vegetal',
    label: 'Vegetariana / Vegana',
    items: [
      'tofu-firme', 'soya-texturizada', 'tempeh', 'tarwi-chocho', 'lentejas-cocidas',
      'garbanzos-cocidos', 'frijoles-cocidos', 'edamame', 'proteina-vegana',
      'quinua-cocida', 'arroz-integral-cocido', 'avena-cruda', 'fideos-arroz', 'galleta-arroz',
      'palta-aguacate', 'aceite-oliva', 'mantequilla-mani', 'hummus', 'semillas-chia',
      'linaza', 'leche-soya', 'leche-almendras', 'yogurt-vegetal-soya', 'cacao-en-polvo',
      'brocoli', 'espinaca', 'tomate', 'pepino', 'pimiento', 'zapallo-calabaza',
      'platano-seda', 'fresas', 'mango'
    ]
  },
  {
    id: 'sin-gluten-lacteos',
    label: 'Sin gluten / Sin lácteos',
    items: [
      'pechuga-pollo-cocida', 'huevo-entero', 'clara-huevo', 'atun-agua', 'tilapia-merluza',
      'pota-calamar', 'carne-molida-90', 'arroz-blanco-cocido', 'papa-sancochada',
      'camote-cocido', 'quinua-cocida', 'fideos-arroz', 'tortilla-maiz', 'galleta-arroz',
      'pan-sin-gluten', 'palta-aguacate', 'aceite-oliva', 'leche-almendras', 'leche-sin-lactosa',
      'brocoli', 'espinaca', 'tomate', 'pimiento', 'champinones', 'coliflor', 'platano-seda', 'fresas'
    ]
  },
  {
    id: 'alta-proteina',
    label: 'Definición / Alta proteína',
    items: [
      'pechuga-pollo-cocida', 'clara-huevo', 'huevo-entero', 'atun-agua', 'tilapia-merluza',
      'pota-calamar', 'jamon-pavo', 'yogurt-griego-natural', 'queso-cottage', 'whey-protein',
      'arroz-blanco-cocido', 'camote-cocido', 'avena-cruda', 'galleta-arroz',
      'palta-aguacate', 'aceite-oliva', 'almendras', 'semillas-calabaza',
      'brocoli', 'espinaca', 'champinones', 'zapallo-calabaza', 'coliflor', 'fresas', 'pina'
    ]
  }
];

export const DIET_FILTERS = [
  { id: 'all', label: 'Todos los perfiles' },
  { id: 'economico', label: 'Económico' },
  { id: 'rapido', label: 'Rápido (≤12 min)' },
  { id: 'vegetariano', label: 'Vegetariano' },
  { id: 'vegano', label: 'Vegano' },
  { id: 'sin-gluten', label: 'Sin gluten' },
  { id: 'sin-lacteos', label: 'Sin lácteos' },
  { id: 'bajo-carbs', label: 'Bajo en carbs' },
  { id: 'alta-fibra', label: 'Alto en fibra' }
];

export const DIET_TAG_LABELS = {
  economico: 'Económico',
  rapido: 'Rápido',
  vegetariano: 'Vegetariano',
  vegano: 'Vegano',
  'sin-gluten': 'Sin gluten',
  'sin-lacteos': 'Sin lácteos',
  'bajo-carbs': 'Bajo en carbs',
  'alta-fibra': 'Alto en fibra'
};

// Exclusion sets used so dynamic custom dishes also obey dietary filters
const MEAT_FISH_IDS = new Set([
  'pechuga-pollo-cocida', 'pechuga-pollo-cruda', 'muslo-pollo-cocido', 'pechuga-pavo',
  'jamon-pavo', 'carne-res-magra', 'carne-molida-90', 'carne-molida-80', 'lomo-cerdo',
  'tocino', 'atun-agua', 'atun-aceite', 'salmon-cocido', 'tilapia-merluza', 'bonito-jurel',
  'trucha', 'langostinos', 'sardinas-lata', 'higado-res', 'sangrecita', 'conserva-caballa',
  'pota-calamar', 'anchoveta-pejerrey', 'mollejitas-pollo', 'salchicha-pavo'
]);

const EGG_IDS = new Set(['huevo-entero', 'huevo-frito', 'clara-huevo']);

const DAIRY_IDS = new Set([
  'leche-entera', 'leche-descremada', 'leche-evaporada', 'yogurt-griego-natural',
  'yogurt-griego-0', 'yogurt-frutado', 'queso-fresco', 'queso-fresco-light',
  'queso-mozzarella', 'queso-edam-gouda', 'queso-cheddar', 'queso-parmesano',
  'queso-cottage', 'queso-ricotta', 'queso-crema', 'mantequilla', 'whey-protein', 'whey-isolate'
]);

const GLUTEN_IDS = new Set([
  'seitan', 'pasta-cocida', 'pasta-cruda', 'pasta-integral-cocida', 'trigo-mote',
  'cuscus-cocido', 'pan-frances', 'pan-integral-molde', 'pan-blanco-molde',
  'pan-pita', 'tortilla-trigo', 'tostadas-integrales', 'galleta-soda', 'galleta-oreo'
]);

// 65 curated recipes spanning breakfast, lunch, dinner, snacks, budgets, and dietary needs
export const CURATED_RECIPES = [
  // Desayunos (15)
  {
    id: 'omelette-espinaca-pan',
    title: 'Omelette Proteico con Espinaca y Tostadas',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano'],
    ingredients: [
      { foodId: 'huevo-entero', base: 165, min: 55, max: 275, step: 55, role: 'p', required: true },
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'espinaca', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'queso-fresco', base: 30, min: 0, max: 75, step: 15, role: 'f', required: false }
    ],
    steps: [
      'Bate los huevos con una pizca de sal y pimienta.',
      'Saltea brevemente la espinaca en sartén antiadherente, vierte los huevos y agrega el queso fresco picado.',
      'Dobla el omelette cuando cuaje y acompáñalo con el pan integral tostado.'
    ]
  },
  {
    id: 'avena-proteica-platano-mani',
    title: 'Porridge de Avena Proteica con Plátano y Maní',
    mealType: 'desayuno',
    timeMin: 8,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten', 'alta-fibra'],
    ingredients: [
      { foodId: 'avena-cruda', base: 60, min: 30, max: 130, step: 5, role: 'c', required: true },
      { foodId: 'whey-protein', base: 30, min: 15, max: 60, step: 5, role: 'p', required: true },
      { foodId: 'platano-seda', base: 100, min: 50, max: 180, step: 10, role: 'c', required: false },
      { foodId: 'mantequilla-mani', base: 16, min: 0, max: 40, step: 4, role: 'f', required: false }
    ],
    steps: [
      'Cocina la avena en agua o bebida vegetal con canela por 4 a 5 minutos hasta espesar.',
      'Retira del fuego, deja entibiar 1 minuto y mezcla la proteína Whey hasta lograr textura cremosa.',
      'Sirve con rodajas de plátano y mantequilla de maní.'
    ]
  },
  {
    id: 'tostadas-palta-huevos',
    title: 'Tostadas Integrales con Palta y Huevos',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'huevo-entero', base: 110, min: 55, max: 275, step: 55, role: 'p', required: true },
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 75, min: 30, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'tomate', base: 80, min: 50, max: 160, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Tuesta las rebanadas de pan integral hasta quedar crujientes.',
      'Aplasta la palta con tenedor, sal y limón, y úntala sobre el pan.',
      'Coloca encima los huevos revueltos o pochados y rodajas frescas de tomate.'
    ]
  },
  {
    id: 'panqueques-avena-platano',
    title: 'Panqueques Caseros de Avena, Huevo y Plátano',
    mealType: 'desayuno',
    timeMin: 12,
    difficulty: 'Fácil',
    tags: ['rapido', 'economico', 'vegetariano', 'sin-gluten', 'alta-fibra'],
    ingredients: [
      { foodId: 'avena-cruda', base: 50, min: 30, max: 120, step: 5, role: 'c', required: true },
      { foodId: 'huevo-entero', base: 110, min: 55, max: 220, step: 55, role: 'p', required: true },
      { foodId: 'platano-seda', base: 110, min: 60, max: 180, step: 10, role: 'c', required: true },
      { foodId: 'yogurt-griego-natural', base: 100, min: 0, max: 220, step: 15, role: 'p', required: false }
    ],
    steps: [
      'Licúa o aplasta el plátano junto con los huevos, la avena y canela hasta obtener una mezcla homogénea.',
      'Cocina porciones en sartén antiadherente a fuego medio-bajo 2 min por lado.',
      'Sirve con yogurt griego por encima si tienes disponible.'
    ]
  },
  {
    id: 'bowl-yogurt-avena-frutos',
    title: 'Bowl Cremoso de Yogurt Griego, Avena y Fruta',
    mealType: 'desayuno',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten', 'alta-fibra'],
    ingredients: [
      { foodId: 'yogurt-griego-natural', base: 200, min: 100, max: 350, step: 25, role: 'p', required: true },
      { foodId: 'avena-cruda', base: 45, min: 20, max: 100, step: 5, role: 'c', required: true },
      { foodId: 'arandanos', base: 70, min: 30, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'almendras', base: 15, min: 0, max: 40, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Coloca el yogurt griego frío en un bowl hondo y añade canela o vainilla al gusto.',
      'Agrega la avena en hojuelas y los arándanos o fruta picada.',
      'Termina con almendras troceadas para aportar grasas saludables.'
    ]
  },
  {
    id: 'revuelto-claras-champinones-papa',
    title: 'Revuelto de Claras, Huevo y Champiñones con Papa',
    mealType: 'desayuno',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'clara-huevo', base: 165, min: 99, max: 330, step: 33, role: 'p', required: true },
      { foodId: 'huevo-entero', base: 55, min: 55, max: 165, step: 55, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 160, min: 80, max: 320, step: 20, role: 'c', required: true },
      { foodId: 'champinones', base: 80, min: 40, max: 160, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 5, min: 0, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Saltea los champiñones laminados y cubos de papa sancochada en una sartén caliente con un hilo de aceite.',
      'Agrega las claras y el huevo entero batidos con sal, pimienta y orégano.',
      'Remueve suavemente hasta cuajar y sirve caliente.'
    ]
  },
  {
    id: 'pan-sangrecita-criolla-camote',
    title: 'Desayuno Rico en Hierro: Sangrecita Criolla con Camote',
    mealType: 'desayuno',
    timeMin: 15,
    difficulty: 'Fácil',
    tags: ['economico', 'sin-lacteos', 'sin-gluten'],
    ingredients: [
      { foodId: 'sangrecita', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 160, min: 80, max: 320, step: 15, role: 'c', required: true },
      { foodId: 'cebolla', base: 50, min: 25, max: 100, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 6, min: 2, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Sofríe cebolla picada, ajo y hierbabuena en una sartén con un toque de aceite.',
      'Agrega la sangrecita cocida desmenuzada y saltea 5 minutos ajustando sal y pimienta.',
      'Sirve acompañada de rodajas de camote sancochado o al horno.'
    ]
  },
  {
    id: 'avena-nocturna-vegana-soya-fresas',
    title: 'Avena Nocturna Vegana con Bebida de Soya, Chía y Fresas',
    mealType: 'desayuno',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'avena-cruda', base: 55, min: 30, max: 120, step: 5, role: 'c', required: true },
      { foodId: 'leche-soya', base: 240, min: 150, max: 360, step: 30, role: 'p', required: true },
      { foodId: 'semillas-chia', base: 15, min: 5, max: 30, step: 5, role: 'f', required: true },
      { foodId: 'fresas', base: 100, min: 50, max: 200, step: 15, role: 'v', required: false }
    ],
    steps: [
      'Mezcla la avena, las semillas de chía, canela y la bebida de soya sin azúcar en un frasco o bowl.',
      'Deja reposar 15 minutos (o toda la noche en refrigeración) hasta espesar.',
      'Agrega fresas frescas picadas antes de servir.'
    ]
  },
  {
    id: 'revuelto-tofu-curcuma-pan',
    title: 'Revuelto Vegano de Tofu a la Cúrcuma con Pan Integral',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegano', 'vegetariano', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'tofu-firme', base: 160, min: 90, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'espinaca', base: 50, min: 25, max: 100, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Desmenuza el tofu firme con tenedor y saltéalo con cúrcuma, sal, pimienta y ajo en polvo.',
      'Agrega tomate en cubos y espinaca fresca, cocinando 3 minutos más.',
      'Sirve sobre las tostadas de pan integral.'
    ]
  },
  {
    id: 'bowl-quinua-deslactosada-manzana',
    title: 'Bowl Tibio de Quinua, Leche Deslactosada, Manzana y Nueces',
    mealType: 'desayuno',
    timeMin: 8,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'quinua-cocida', base: 160, min: 80, max: 300, step: 10, role: 'c', required: true },
      { foodId: 'leche-sin-lactosa', base: 200, min: 120, max: 320, step: 20, role: 'p', required: true },
      { foodId: 'manzana', base: 120, min: 60, max: 200, step: 15, role: 'c', required: false },
      { foodId: 'nueces', base: 18, min: 5, max: 40, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Calienta la quinua cocida con la leche deslactosada y canela durante 3 minutos.',
      'Incorpora manzana picada en cubitos para dar dulzor natural.',
      'Sirve tibio con nueces troceadas encima.'
    ]
  },
  {
    id: 'desayuno-economico-huevos-camote-palta',
    title: 'Desayuno Económico de Huevos Sancochados, Camote y Palta',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'huevo-entero', base: 165, min: 110, max: 275, step: 55, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 150, min: 75, max: 320, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 25, max: 130, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Pela los huevos sancochados y córtalos por la mitad con una pizca de sal y pimienta.',
      'Sirve junto con rodajas de camote cocido tibio.',
      'Agrega láminas de palta con unas gotas de limón.'
    ]
  },
  {
    id: 'tostadas-sin-gluten-cottage-tomate',
    title: 'Tostadas Sin Gluten con Queso Cottage y Tomate',
    mealType: 'desayuno',
    timeMin: 6,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten'],
    ingredients: [
      { foodId: 'queso-cottage', base: 150, min: 80, max: 280, step: 15, role: 'p', required: true },
      { foodId: 'pan-sin-gluten', base: 60, min: 30, max: 150, step: 30, role: 'c', required: true },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 6, min: 0, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Tuesta las rebanadas de pan sin gluten hasta dorar.',
      'Cubre generosamente con queso cottage y rodajas de tomate.',
      'Termina con orégano, pimienta y un hilo ligero de aceite de oliva.'
    ]
  },
  {
    id: 'batido-verde-vegano-proteina',
    title: 'Batido Verde Proteico Vegano con Espinaca y Plátano',
    mealType: 'desayuno',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'proteina-vegana', base: 32, min: 16, max: 64, step: 8, role: 'p', required: true },
      { foodId: 'platano-seda', base: 120, min: 60, max: 180, step: 10, role: 'c', required: true },
      { foodId: 'espinaca', base: 50, min: 30, max: 100, step: 10, role: 'v', required: true },
      { foodId: 'leche-almendras', base: 240, min: 150, max: 360, step: 30, role: 'f', required: false },
      { foodId: 'linaza', base: 10, min: 0, max: 20, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Coloca la bebida de almendras o agua fría, espinaca lavada, plátano, linaza y proteína vegetal en la licuadora.',
      'Licúa 40 segundos hasta que no queden restos de hoja.',
      'Sirve bien frío de inmediato.'
    ]
  },
  {
    id: 'pan-frances-queso-fresco-aceitunas',
    title: 'Desayuno Clásico: Pan Francés con Queso Fresco y Aceitunas',
    mealType: 'desayuno',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegetariano'],
    ingredients: [
      { foodId: 'pan-frances', base: 80, min: 40, max: 160, step: 20, role: 'c', required: true },
      { foodId: 'queso-fresco', base: 70, min: 30, max: 140, step: 10, role: 'p', required: true },
      { foodId: 'aceitunas', base: 25, min: 0, max: 50, step: 5, role: 'f', required: false },
      { foodId: 'papaya', base: 150, min: 0, max: 250, step: 25, role: 'v', required: false }
    ],
    steps: [
      'Abre el pan francés tibio y rellénalo con tajadas de queso fresco y aceitunas laminadas.',
      'Acompaña con papaya fresca picada o tu bebida caliente sin azúcar.'
    ]
  },
  {
    id: 'tortilla-avena-claras-pavo',
    title: 'Tortilla Salada de Avena y Claras con Jamón de Pavo',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'clara-huevo', base: 165, min: 99, max: 330, step: 33, role: 'p', required: true },
      { foodId: 'avena-cruda', base: 45, min: 25, max: 100, step: 5, role: 'c', required: true },
      { foodId: 'jamon-pavo', base: 75, min: 25, max: 150, step: 25, role: 'p', required: true },
      { foodId: 'palta-aguacate', base: 50, min: 0, max: 110, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Mezcla las claras con la avena, sal y orégano; cocina en sartén antiadherente como una tortilla grande 2 min por lado.',
      'Rellena con tajadas de jamón de pavo y palta en láminas.',
      'Dobla por la mitad y sirve caliente.'
    ]
  },

  // Almuerzos (24)
  {
    id: 'bowl-pollo-arroz-palta',
    title: 'Bowl Fit de Pollo a la Plancha, Arroz y Palta',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Muy fácil',
    tags: ['sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 160, min: 80, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 160, min: 60, max: 350, step: 10, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 70, min: 25, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'brocoli', base: 100, min: 60, max: 200, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sazona la pechuga de pollo con sal, pimienta, ajo y limón; cocínala a la plancha 4 a 5 min por lado.',
      'Sirve el arroz caliente como base del bowl y añade brócoli al vapor.',
      'Corta el pollo en tiras, agrega la palta en láminas y termina con limón.'
    ]
  },
  {
    id: 'chaufa-casero-fit',
    title: 'Arroz Chaufa Fit Casero con Pollo y Huevo',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    tags: ['economico', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 150, min: 80, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 180, min: 80, max: 350, step: 10, role: 'c', required: true },
      { foodId: 'huevo-entero', base: 55, min: 55, max: 165, step: 55, role: 'p', required: true },
      { foodId: 'aceite-oliva', base: 8, min: 3, max: 20, step: 1, role: 'f', required: false },
      { foodId: 'cebolla', base: 50, min: 30, max: 100, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Corta el pollo en cubos y saltéalo a fuego alto con kion, ajo y un chorrito de aceite.',
      'Haz una tortilla rápida con el huevo en la misma sartén y córtala en trozos.',
      'Incorpora el arroz cocido frío, sillao al gusto y cebolla picada; saltea 3 minutos.'
    ]
  },
  {
    id: 'pollo-papa-ensalada',
    title: 'Pollo Dorado al Limón con Papa Sancochada y Palta',
    mealType: 'almuerzo',
    timeMin: 20,
    difficulty: 'Muy fácil',
    tags: ['economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 170, min: 90, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 200, min: 100, max: 420, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 25, max: 140, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 100, min: 60, max: 180, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sancocha la papa en rodajas o cubos hasta que esté tierna (o dórala en freidora de aire).',
      'Cocina el pollo a la plancha con orégano, pimienta y jugo de limón.',
      'Sirve acompañado de tomate fresco y láminas de palta.'
    ]
  },
  {
    id: 'pescado-quinua-palta',
    title: 'Pescado a la Plancha con Quinua y Zarza Fresca',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    tags: ['sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'tilapia-merluza', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'quinua-cocida', base: 170, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 70, min: 25, max: 140, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 80, min: 50, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Cocina el filete de pescado a la plancha con ajo, comino, sal y limón 3 min de cada lado.',
      'Mezcla la quinua cocida con tomate y cebolla picados finos tipo tabulé criollo.',
      'Sirve el pescado sobre la quinua fresca y añade palta en cubos.'
    ]
  },
  {
    id: 'lomo-saltado-fit',
    title: 'Lomo Saltado Fit Casero con Arroz y Papa',
    mealType: 'almuerzo',
    timeMin: 20,
    difficulty: 'Media',
    tags: ['sin-lacteos'],
    ingredients: [
      { foodId: 'carne-res-magra', base: 160, min: 90, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 140, min: 60, max: 300, step: 10, role: 'c', required: true },
      { foodId: 'papa-sancochada', base: 120, min: 0, max: 260, step: 15, role: 'c', required: false },
      { foodId: 'cebolla', base: 60, min: 30, max: 120, step: 10, role: 'v', required: true },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: true },
      { foodId: 'aceite-oliva', base: 8, min: 3, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Corta la carne magra en tiras y séllala a fuego alto en sartén caliente con un poco de aceite.',
      'Agrega cebolla en gajos, tomate, vinagre y sillao; saltea 2 minutos sin recocer.',
      'Sirve con arroz blanco y bastones de papa dorados al horno o airfryer.'
    ]
  },
  {
    id: 'pasta-bolonesa-fit',
    title: 'Pasta Proteica a la Boloñesa con Carne Molida',
    mealType: 'almuerzo',
    timeMin: 20,
    difficulty: 'Fácil',
    tags: ['sin-lacteos'],
    ingredients: [
      { foodId: 'carne-molida-90', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'pasta-cocida', base: 180, min: 80, max: 360, step: 10, role: 'c', required: true },
      { foodId: 'tomate', base: 140, min: 80, max: 250, step: 10, role: 'v', required: true },
      { foodId: 'cebolla', base: 50, min: 25, max: 100, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sofríe la cebolla picada con ajo y dora la carne molida magra desmenuzándola bien.',
      'Licúa o pica el tomate maduro y cocínalo con la carne, sal, orégano y albahaca 10 minutos.',
      'Mezcla la salsa caliente con la pasta al dente y sirve.'
    ]
  },
  {
    id: 'bowl-atun-arroz-choclo',
    title: 'Bowl Express de Atún, Arroz y Palta',
    mealType: 'almuerzo',
    timeMin: 8,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'atun-agua', base: 120, min: 80, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 160, min: 60, max: 320, step: 10, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 25, max: 140, step: 5, role: 'f', required: false },
      { foodId: 'choclo-cocido', base: 70, min: 0, max: 150, step: 10, role: 'c', required: false }
    ],
    steps: [
      'Coloca el arroz cocido tibio o frío en un bowl amplio.',
      'Añade el atún escurrido, la palta en cubos y choclo desgranado.',
      'Adereza con limón, sal y pimienta.'
    ]
  },
  {
    id: 'lentejas-pollo-arroz',
    title: 'Plato Casero de Lentejas con Pollo y Arroz',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    tags: ['economico', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'lentejas-cocidas', base: 180, min: 100, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'pechuga-pollo-cocida', base: 130, min: 70, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 120, min: 0, max: 250, step: 10, role: 'c', required: false },
      { foodId: 'cebolla', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Calienta las lentejas guisadas con aderezo suave de cebolla, ajo y comino.',
      'Prepara el filete de pollo a la plancha bien sazonado.',
      'Sirve acompañado de arroz blanco y zarza criolla fresca.'
    ]
  },
  {
    id: 'bowl-texmex-frijoles-carne',
    title: 'Bowl Tex-Mex de Carne Molida, Frijoles y Palta',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    tags: ['sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'carne-molida-90', base: 140, min: 80, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'frijoles-cocidos', base: 150, min: 80, max: 300, step: 10, role: 'c', required: true },
      { foodId: 'arroz-blanco-cocido', base: 120, min: 0, max: 260, step: 10, role: 'c', required: false },
      { foodId: 'palta-aguacate', base: 60, min: 0, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Saltea la carne molida con comino, páprika, ajo y sal hasta dorar.',
      'Arma el bowl con arroz, frijoles calientes y la carne sazonada.',
      'Completa con tomate picado, palta y limón fresco.'
    ]
  },
  {
    id: 'tofu-quinua-brocoli',
    title: 'Bowl Vegano de Tofu Dorado, Quinua y Brócoli',
    mealType: 'almuerzo',
    timeMin: 16,
    difficulty: 'Fácil',
    tags: ['vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'tofu-firme', base: 180, min: 100, max: 340, step: 10, role: 'p', required: true },
      { foodId: 'quinua-cocida', base: 180, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'brocoli', base: 120, min: 60, max: 220, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 8, min: 0, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Seca el tofu, córtalo en cubos y dóralo en sartén con aceite de oliva y salsa de soya sin gluten.',
      'Cocina el brócoli al vapor 4 minutos para mantenerlo crocante.',
      'Sirve sobre la quinua cocida y añade limón o ajonjolí.'
    ]
  },
  {
    id: 'lentejas-economicas-huevos-arroz',
    title: 'Guiso Económico de Lentejas con Huevos y Arroz',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Muy fácil',
    tags: ['economico', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'lentejas-cocidas', base: 200, min: 120, max: 360, step: 15, role: 'c', required: true },
      { foodId: 'huevo-entero', base: 110, min: 55, max: 220, step: 55, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 130, min: 60, max: 260, step: 10, role: 'c', required: true },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Calienta las lentejas guisadas con comino, ajo y cebolla.',
      'Sancocha o escalfa los huevos y sírvelos sobre las lentejas con arroz blanco.',
      'Acompaña con ensalada criolla de tomate y cebolla.'
    ]
  },
  {
    id: 'saltado-soya-texturizada-arroz-integral',
    title: 'Saltado Vegano de Soya Texturizada con Verduras y Arroz Integral',
    mealType: 'almuerzo',
    timeMin: 16,
    difficulty: 'Fácil',
    tags: ['economico', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'soya-texturizada', base: 50, min: 30, max: 100, step: 5, role: 'p', required: true },
      { foodId: 'arroz-integral-cocido', base: 160, min: 70, max: 320, step: 10, role: 'c', required: true },
      { foodId: 'pimiento', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 8, min: 2, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Hidrata la soya texturizada en agua caliente 8 minutos y escúrrela bien presionando el exceso.',
      'Saltea la soya en sartén con aceite, ajo, páprika, cebolla y pimiento en tiras.',
      'Sirve caliente junto al arroz integral.'
    ]
  },
  {
    id: 'ceviche-pota-camote-choclo',
    title: 'Ceviche Casero de Pota con Camote y Choclo',
    mealType: 'almuerzo',
    timeMin: 12,
    difficulty: 'Fácil',
    tags: ['rapido', 'economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pota-calamar', base: 200, min: 120, max: 360, step: 15, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 140, min: 70, max: 280, step: 15, role: 'c', required: true },
      { foodId: 'choclo-cocido', base: 90, min: 0, max: 180, step: 15, role: 'c', required: false },
      { foodId: 'cebolla', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'palta-aguacate', base: 55, min: 0, max: 120, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Corta la pota cocida en cubos y sazónala con sal, ajo, culantro, ají limo y abundante jugo de limón.',
      'Mezcla con cebolla roja en pluma lavada y deja reposar 2 minutos.',
      'Sirve con camote sancochado, choclo desgranado y palta.'
    ]
  },
  {
    id: 'bonito-plancha-yuca-ensalada',
    title: 'Bonito o Jurel a la Plancha con Yuca Sancochada y Zarza',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Muy fácil',
    tags: ['economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'bonito-jurel', base: 170, min: 100, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'yuca-cocida', base: 160, min: 80, max: 320, step: 15, role: 'c', required: true },
      { foodId: 'cebolla', base: 50, min: 25, max: 100, step: 10, role: 'v', required: false },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sazona el filete de bonito o jurel con ajo, comino, pimienta y limón; cocínalo a la plancha 4 min por lado.',
      'Sirve acompañado de trozos de yuca sancochada tibia.',
      'Corona con zarza criolla de cebolla y tomate.'
    ]
  },
  {
    id: 'garbanzos-guisados-espinaca-arroz',
    title: 'Garbanzos Guisados con Espinaca, Tomate y Arroz',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Muy fácil',
    tags: ['economico', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'garbanzos-cocidos', base: 200, min: 120, max: 360, step: 15, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 140, min: 60, max: 280, step: 10, role: 'c', required: true },
      { foodId: 'espinaca', base: 70, min: 40, max: 140, step: 10, role: 'v', required: false },
      { foodId: 'tomate', base: 100, min: 50, max: 180, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 8, min: 2, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Sofríe tomate picado con ajo, comino, páprika y aceite de oliva durante 5 minutos.',
      'Agrega los garbanzos cocidos y un chorrito de agua; cocina 6 minutos a fuego medio.',
      'Integra la espinaca al final y sirve acompañado de arroz.'
    ]
  },
  {
    id: 'muslo-pollo-horno-camote-vainitas',
    title: 'Muslo de Pollo al Horno con Camote y Vainitas',
    mealType: 'almuerzo',
    timeMin: 25,
    difficulty: 'Muy fácil',
    tags: ['economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'muslo-pollo-cocido', base: 170, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 180, min: 80, max: 360, step: 15, role: 'c', required: true },
      { foodId: 'vainitas', base: 110, min: 60, max: 200, step: 10, role: 'v', required: false },
      { foodId: 'zanahoria', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Hornea o cocina a la sartén el muslo de pollo sin piel con ajo, orégano, limón y pimienta.',
      'Cocina las vainitas y zanahoria al vapor 5 minutos.',
      'Sirve con camote horneado o sancochado.'
    ]
  },
  {
    id: 'lomo-cerdo-papa-repollo',
    title: 'Lomo de Cerdo Magro con Papa y Repollo Salteado',
    mealType: 'almuerzo',
    timeMin: 20,
    difficulty: 'Fácil',
    tags: ['economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'lomo-cerdo', base: 160, min: 90, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 190, min: 90, max: 360, step: 15, role: 'c', required: true },
      { foodId: 'repollo-col', base: 120, min: 60, max: 220, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 6, min: 0, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Dora el lomo de cerdo magro en sartén con sal, pimienta, ajo y romero 4 min por lado.',
      'Saltea el repollo picado fino en la misma sartén 4 minutos hasta tiernizar.',
      'Sirve junto a la papa sancochada.'
    ]
  },
  {
    id: 'fideos-arroz-pollo-pimiento',
    title: 'Salteado Sin Gluten de Fideos de Arroz, Pollo y Pimiento',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Fácil',
    tags: ['sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 160, min: 90, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'fideos-arroz', base: 200, min: 100, max: 380, step: 15, role: 'c', required: true },
      { foodId: 'pimiento', base: 90, min: 50, max: 160, step: 10, role: 'v', required: false },
      { foodId: 'zanahoria', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 8, min: 2, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Saltea tiras de pollo, pimiento y zanahoria rallada a fuego alto con kion y aceite.',
      'Incorpora los fideos de arroz cocidos y un toque de tamari o limón.',
      'Mezcla 2 minutos y sirve caliente.'
    ]
  },
  {
    id: 'bowl-mediterraneo-garbanzos-hummus',
    title: 'Bowl Mediterráneo de Garbanzos, Hummus, Pepino y Queso',
    mealType: 'almuerzo',
    timeMin: 8,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten', 'alta-fibra'],
    ingredients: [
      { foodId: 'garbanzos-cocidos', base: 180, min: 100, max: 320, step: 15, role: 'c', required: true },
      { foodId: 'queso-fresco', base: 60, min: 30, max: 120, step: 10, role: 'p', required: true },
      { foodId: 'hummus', base: 50, min: 20, max: 100, step: 10, role: 'f', required: true },
      { foodId: 'pepino', base: 90, min: 50, max: 160, step: 10, role: 'v', required: false },
      { foodId: 'tomate', base: 90, min: 50, max: 160, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Coloca los garbanzos cocidos en un bowl con pepino y tomate en cubos.',
      'Agrega cubos de queso fresco y una porción generosa de hummus al centro.',
      'Termina con limón, orégano y pimienta.'
    ]
  },
  {
    id: 'ceviche-tarwi-choclo-camote',
    title: 'Ceviche Andino Vegano de Tarwi (Chocho) con Camote y Palta',
    mealType: 'almuerzo',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'tarwi-chocho', base: 190, min: 110, max: 340, step: 15, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 140, min: 70, max: 280, step: 15, role: 'c', required: true },
      { foodId: 'choclo-cocido', base: 90, min: 0, max: 180, step: 15, role: 'c', required: false },
      { foodId: 'palta-aguacate', base: 60, min: 0, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 50, min: 25, max: 100, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Enjuaga el tarwi cocido y mézclalo con tomate en cubos, cebolla roja, culantro y jugo de limón.',
      'Ajusta sal y ají al gusto.',
      'Sirve fresco con camote, choclo y láminas de palta.'
    ]
  },
  {
    id: 'trigo-mote-guisado-pollo-queso',
    title: 'Guiso Casero de Trigo Mote con Pollo y Queso Fresco',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    tags: ['economico', 'alta-fibra'],
    ingredients: [
      { foodId: 'trigo-mote', base: 190, min: 100, max: 340, step: 15, role: 'c', required: true },
      { foodId: 'pechuga-pollo-cocida', base: 140, min: 70, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'queso-fresco', base: 40, min: 0, max: 90, step: 10, role: 'f', required: false },
      { foodId: 'zanahoria', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Prepara un aderezo ligero con cebolla, ajo y ají amarillo; agrega el trigo cocido y zanahoria en cubitos.',
      'Incorpora cubos de queso fresco al final para dar cremosidad.',
      'Sirve acompañado de pollo a la plancha.'
    ]
  },
  {
    id: 'tacos-maiz-carne-palta',
    title: 'Tacos Sin Gluten en Tortilla de Maíz con Carne y Palta',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Muy fácil',
    tags: ['sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'carne-molida-90', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'tortilla-maiz', base: 90, min: 60, max: 180, step: 30, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 25, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Dora la carne molida con comino, orégano, ajo y sal.',
      'Calienta las tortillas de maíz 30 segundos por lado en sartén seca.',
      'Rellena cada tortilla con carne, pico de gallo de tomate y cebolla, y palta.'
    ]
  },
  {
    id: 'bowl-tempeh-arroz-integral-edamame',
    title: 'Bowl Vegano de Tempeh Glaseado, Edamame y Arroz Integral',
    mealType: 'almuerzo',
    timeMin: 16,
    difficulty: 'Fácil',
    tags: ['vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'tempeh', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'arroz-integral-cocido', base: 160, min: 70, max: 320, step: 10, role: 'c', required: true },
      { foodId: 'edamame', base: 80, min: 0, max: 160, step: 15, role: 'p', required: false },
      { foodId: 'brocoli', base: 100, min: 50, max: 180, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Corta el tempeh en láminas y dóralo en sartén con kion, ajo y tamari 3 min por lado.',
      'Sirve sobre arroz integral junto con edamame cocido y brócoli al vapor.'
    ]
  },
  {
    id: 'higado-encebollado-papa-arroz',
    title: 'Hígado Encebollado Rico en Hierro con Papa y Arroz',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Fácil',
    tags: ['economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'higado-res', base: 150, min: 80, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 160, min: 80, max: 320, step: 15, role: 'c', required: true },
      { foodId: 'arroz-blanco-cocido', base: 120, min: 0, max: 240, step: 10, role: 'c', required: false },
      { foodId: 'cebolla', base: 80, min: 40, max: 150, step: 10, role: 'v', required: true },
      { foodId: 'aceite-oliva', base: 6, min: 2, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Sazona el hígado en filetes finos con ajo, comino, vinagre y sal.',
      'Séllalo en sartén caliente 2 minutos por lado sin sobrecocinar y reserva.',
      'Saltea la cebolla en gajos en la misma sartén, vuelve a integrar el hígado y sirve con papa y arroz.'
    ]
  },
  {
    id: 'tallarines-integrales-atun-tomate',
    title: 'Tallarines Integrales con Atún, Tomate y Aceitunas',
    mealType: 'almuerzo',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'atun-agua', base: 130, min: 80, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'pasta-integral-cocida', base: 180, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'tomate', base: 120, min: 60, max: 220, step: 10, role: 'v', required: true },
      { foodId: 'aceitunas', base: 25, min: 0, max: 60, step: 5, role: 'f', required: false },
      { foodId: 'aceite-oliva', base: 6, min: 0, max: 16, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Saltea el tomate picado con ajo, orégano y aceite de oliva 5 minutos hasta formar una salsa rápida.',
      'Agrega el atún escurrido y las aceitunas laminadas.',
      'Integra la pasta integral cocida y sirve.'
    ]
  },

  // Cenas (14)
  {
    id: 'salmon-camote-brocoli',
    title: 'Salmón a la Plancha con Camote y Brócoli',
    mealType: 'cena',
    timeMin: 20,
    difficulty: 'Fácil',
    tags: ['sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'salmon-cocido', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 180, min: 80, max: 380, step: 15, role: 'c', required: true },
      { foodId: 'brocoli', base: 120, min: 60, max: 220, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 5, min: 0, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Hornea o sancocha el camote en bastones hasta que quede suave por dentro.',
      'Sella el salmón a fuego medio 3 a 4 min por lado con sal, pimienta y limón.',
      'Acompaña con brócoli al vapor y un hilo ligero de aceite de oliva.'
    ]
  },
  {
    id: 'ensalada-atun-papa-palta',
    title: 'Ensalada Completa de Atún, Papa y Palta',
    mealType: 'cena',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'atun-agua', base: 120, min: 80, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 160, min: 80, max: 340, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 70, min: 25, max: 140, step: 5, role: 'f', required: true },
      { foodId: 'tomate', base: 90, min: 50, max: 160, step: 10, role: 'v', required: false },
      { foodId: 'lechuga', base: 70, min: 40, max: 140, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Corta la papa sancochada en cubos y mézclala con lechuga troceada y tomate.',
      'Agrega el atún bien escurrido y cubos de palta fresca.',
      'Aliña con limón, sal, pimienta y orégano.'
    ]
  },
  {
    id: 'wrap-pollo-palta-espinaca',
    title: 'Wrap Proteico de Pollo, Palta y Espinaca',
    mealType: 'cena',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 140, min: 70, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'tortilla-trigo', base: 65, min: 45, max: 130, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 60, min: 25, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'espinaca', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false },
      { foodId: 'tomate', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Calienta ligeramente la tortilla de trigo 20 segundos en sartén.',
      'Unta la palta aplastada, coloca hojas de espinaca, tomate en tiras y el pollo cocido.',
      'Enrolla firme y dóralo 1 minuto por cada lado en sartén seca.'
    ]
  },
  {
    id: 'pasta-pollo-espinaca-queso',
    title: 'Pasta con Pollo, Espinaca y Mozzarella',
    mealType: 'cena',
    timeMin: 16,
    difficulty: 'Fácil',
    tags: [],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'pasta-cocida', base: 170, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'espinaca', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'queso-mozzarella', base: 30, min: 15, max: 70, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Saltea el pollo en cubos con ajo, pimienta y un poco de agua de cocción de la pasta.',
      'Agrega la espinaca fresca para suavizarla y mezcla la pasta cocida.',
      'Apaga el fuego e integra la mozzarella rallada.'
    ]
  },
  {
    id: 'pescado-camote-ensalada',
    title: 'Filete de Pescado con Camote y Ensalada',
    mealType: 'cena',
    timeMin: 18,
    difficulty: 'Muy fácil',
    tags: ['sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'tilapia-merluza', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 180, min: 80, max: 360, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 20, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'lechuga', base: 70, min: 40, max: 140, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sazona el pescado con limón, ajo y sal, y cocínalo a la plancha 3 a 4 min por lado.',
      'Sirve junto al camote sancochado o al horno en rodajas.',
      'Completa con ensalada fresca de lechuga y palta.'
    ]
  },
  {
    id: 'sandwich-pavo-queso-palta',
    title: 'Sándwich Proteico de Pavo, Queso Fresco y Palta',
    mealType: 'cena',
    timeMin: 6,
    difficulty: 'Muy fácil',
    tags: ['rapido'],
    ingredients: [
      { foodId: 'jamon-pavo', base: 100, min: 50, max: 200, step: 25, role: 'p', required: true },
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 55, min: 25, max: 120, step: 5, role: 'f', required: false },
      { foodId: 'queso-fresco', base: 35, min: 0, max: 80, step: 15, role: 'p', required: false },
      { foodId: 'tomate', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Tuesta ligeramente el pan integral y unta la palta con una pizca de sal.',
      'Arma capas con el jamón de pavo, el queso fresco y rodajas de tomate.',
      'Corta en diagonal y sirve al instante.'
    ]
  },
  {
    id: 'ensalada-caballa-papa-huevo',
    title: 'Ensalada Económica de Caballa en Lata, Papa y Huevo',
    mealType: 'cena',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'conserva-caballa', base: 120, min: 80, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 170, min: 80, max: 320, step: 15, role: 'c', required: true },
      { foodId: 'huevo-entero', base: 55, min: 0, max: 165, step: 55, role: 'p', required: false },
      { foodId: 'tomate', base: 90, min: 40, max: 160, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 45, min: 20, max: 90, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Escurre el filete de caballa y desmenúzalo en trozos grandes sobre un plato hondo.',
      'Agrega papa sancochada en cubos, huevo duro, tomate y cebolla.',
      'Aliña con limón, sal y pimienta.'
    ]
  },
  {
    id: 'salteado-lowcarb-pollo-zapallito-champinones',
    title: 'Salteado Bajo en Carbs de Pollo, Zapallito y Champiñones',
    mealType: 'cena',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'bajo-carbs', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'zapallo-calabaza', base: 150, min: 80, max: 260, step: 15, role: 'v', required: true },
      { foodId: 'champinones', base: 100, min: 50, max: 180, step: 10, role: 'v', required: false },
      { foodId: 'palta-aguacate', base: 70, min: 25, max: 140, step: 5, role: 'f', required: false },
      { foodId: 'aceite-oliva', base: 8, min: 2, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Saltea el pollo en cubos con ajo, orégano y aceite de oliva 3 minutos.',
      'Agrega zapallito italiano en medias lunas y champiñones laminados; cocina 5 minutos.',
      'Sirve caliente con palta fresca al costado.'
    ]
  },
  {
    id: 'tortilla-espanola-fit-huevo-papa',
    title: 'Tortilla Española Fit de Huevo, Papa y Cebolla',
    mealType: 'cena',
    timeMin: 15,
    difficulty: 'Fácil',
    tags: ['economico', 'vegetariano', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'huevo-entero', base: 165, min: 110, max: 275, step: 55, role: 'p', required: true },
      { foodId: 'papa-sancochada', base: 180, min: 90, max: 340, step: 15, role: 'c', required: true },
      { foodId: 'cebolla', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 6, min: 2, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Corta la papa cocida en láminas finas y dórala ligeramente con cebolla picada en sartén antiadherente.',
      'Vierte los huevos batidos con sal, tapa 4 minutos a fuego bajo y voltea con un plato.',
      'Cocina 2 minutos más y sirve.'
    ]
  },
  {
    id: 'bowl-lowcarb-pota-coliflor-brocoli',
    title: 'Bowl Ligero Bajo en Carbs de Pota, Coliflor y Brócoli',
    mealType: 'cena',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'bajo-carbs', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'pota-calamar', base: 200, min: 120, max: 340, step: 15, role: 'p', required: true },
      { foodId: 'coliflor', base: 140, min: 80, max: 240, step: 15, role: 'v', required: true },
      { foodId: 'brocoli', base: 110, min: 60, max: 200, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 10, min: 3, max: 22, step: 1, role: 'f', required: true }
    ],
    steps: [
      'Saltea la coliflor y el brócoli al vapor con ajo, pimienta y aceite de oliva.',
      'Añade la pota cocida en tiras con limón y perejil; saltea 3 minutos.',
      'Sirve caliente como cena saciante y baja en carbohidratos.'
    ]
  },
  {
    id: 'tacos-vegetarianos-frijoles-queso',
    title: 'Tacos Vegetarianos de Frijoles, Queso Fresco y Palta',
    mealType: 'cena',
    timeMin: 10,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegetariano', 'sin-gluten', 'alta-fibra'],
    ingredients: [
      { foodId: 'frijoles-cocidos', base: 160, min: 90, max: 300, step: 15, role: 'p', required: true },
      { foodId: 'tortilla-maiz', base: 90, min: 60, max: 180, step: 30, role: 'c', required: true },
      { foodId: 'queso-fresco', base: 45, min: 0, max: 90, step: 15, role: 'p', required: false },
      { foodId: 'palta-aguacate', base: 55, min: 0, max: 120, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 70, min: 35, max: 140, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Calienta los frijoles cocidos con comino y un poco de ajo.',
      'Tibia las tortillas de maíz y rellena con frijoles, queso fresco desmenuzado, tomate y palta.'
    ]
  },
  {
    id: 'pescado-vapor-arroz-coliflor',
    title: 'Pescado Blanco al Vapor con Arroz de Coliflor y Palta',
    mealType: 'cena',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'bajo-carbs', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'tilapia-merluza', base: 200, min: 120, max: 340, step: 10, role: 'p', required: true },
      { foodId: 'coliflor', base: 180, min: 100, max: 300, step: 15, role: 'v', required: true },
      { foodId: 'palta-aguacate', base: 75, min: 30, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'aceite-oliva', base: 6, min: 0, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Ralla o procesa la coliflor cruda y saltéala 4 minutos con ajo y aceite de oliva tipo arroz.',
      'Cocina el filete de pescado al vapor o a la plancha con limón y pimienta.',
      'Sirve el pescado sobre el arroz de coliflor y acompaña con palta.'
    ]
  },
  {
    id: 'salteado-vegano-tofu-fideos-arroz',
    title: 'Salteado Vegano de Tofu, Zapallito y Fideos de Arroz',
    mealType: 'cena',
    timeMin: 12,
    difficulty: 'Fácil',
    tags: ['rapido', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'tofu-firme', base: 170, min: 90, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'fideos-arroz', base: 180, min: 90, max: 340, step: 15, role: 'c', required: true },
      { foodId: 'zapallo-calabaza', base: 110, min: 60, max: 200, step: 10, role: 'v', required: false },
      { foodId: 'pimiento', base: 70, min: 35, max: 140, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 7, min: 2, max: 16, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Dora cubos de tofu firme en sartén caliente con kion, ajo y aceite.',
      'Agrega zapallito y pimiento en tiras; saltea 3 minutos.',
      'Incorpora los fideos de arroz cocidos y mezcla con tamari o limón.'
    ]
  },
  {
    id: 'sardinas-tostadas-integrales-tomate',
    title: 'Tostadas Rápidas de Sardinas con Tomate y Palta',
    mealType: 'cena',
    timeMin: 6,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-lacteos'],
    ingredients: [
      { foodId: 'sardinas-lata', base: 92, min: 60, max: 184, step: 20, role: 'p', required: true },
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'palta-aguacate', base: 45, min: 0, max: 100, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Tuesta el pan integral y unta palta aplastada si tienes disponible.',
      'Coloca encima las sardinas escurridas, rodajas de tomate, limón y pimienta negra.'
    ]
  },

  // Snacks y Post-entreno (12)
  {
    id: 'batido-whey-avena-platano',
    title: 'Batido Post-Entreno de Whey, Avena y Plátano',
    mealType: 'snack',
    timeMin: 4,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten'],
    ingredients: [
      { foodId: 'whey-protein', base: 30, min: 20, max: 60, step: 5, role: 'p', required: true },
      { foodId: 'platano-seda', base: 120, min: 60, max: 200, step: 10, role: 'c', required: true },
      { foodId: 'avena-cruda', base: 40, min: 0, max: 100, step: 5, role: 'c', required: false },
      { foodId: 'leche-entera', base: 240, min: 150, max: 350, step: 30, role: 'f', required: false }
    ],
    steps: [
      'Coloca la leche fría (o agua con hielo), el plátano troceado, la avena y el scoop de Whey en la licuadora.',
      'Licúa 30 a 40 segundos hasta que quede suave.',
      'Sirve frío después de entrenar o como merienda.'
    ]
  },
  {
    id: 'parfait-yogurt-manzana-almendras',
    title: 'Parfait de Yogurt Griego, Manzana y Almendras',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten', 'alta-fibra'],
    ingredients: [
      { foodId: 'yogurt-griego-natural', base: 180, min: 100, max: 320, step: 20, role: 'p', required: true },
      { foodId: 'manzana', base: 150, min: 80, max: 240, step: 15, role: 'c', required: true },
      { foodId: 'almendras', base: 20, min: 5, max: 45, step: 5, role: 'f', required: false },
      { foodId: 'semillas-chia', base: 10, min: 0, max: 20, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Pica la manzana en cubitos y espolvoréala con canela.',
      'Alterna capas de yogurt griego y manzana en un vaso o bowl.',
      'Termina con almendras picadas y semillas de chía.'
    ]
  },
  {
    id: 'wrap-atun-palta',
    title: 'Wrap Rápido de Atún, Palta y Lechuga',
    mealType: 'snack',
    timeMin: 6,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-lacteos'],
    ingredients: [
      { foodId: 'atun-agua', base: 120, min: 60, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'tortilla-trigo', base: 65, min: 45, max: 130, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 60, min: 20, max: 120, step: 5, role: 'f', required: false },
      { foodId: 'lechuga', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Mezcla el atún escurrido con la palta machacada, sal, pimienta y limón.',
      'Coloca hojas de lechuga sobre la tortilla y añade la mezcla de atún.',
      'Enrolla apretado y parte por la mitad.'
    ]
  },
  {
    id: 'tostada-mani-platano',
    title: 'Tostada Energética de Mantequilla de Maní y Plátano',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegano', 'vegetariano', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'mantequilla-mani', base: 24, min: 10, max: 50, step: 4, role: 'f', required: true },
      { foodId: 'platano-seda', base: 100, min: 50, max: 180, step: 10, role: 'c', required: true },
      { foodId: 'semillas-chia', base: 8, min: 0, max: 20, step: 4, role: 'f', required: false }
    ],
    steps: [
      'Tuesta el pan integral hasta que quede crocante.',
      'Unta la mantequilla de maní y coloca rodajas de plátano encima.',
      'Espolvorea chía o canela al gusto.'
    ]
  },
  {
    id: 'galletas-arroz-atun-palta',
    title: 'Galletas de Arroz con Atún y Palta',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-gluten', 'sin-lacteos'],
    ingredients: [
      { foodId: 'atun-agua', base: 100, min: 60, max: 200, step: 10, role: 'p', required: true },
      { foodId: 'galleta-arroz', base: 27, min: 18, max: 54, step: 9, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 50, min: 20, max: 110, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Aplasta la palta con limón y sal y úntala sobre las galletas de arroz.',
      'Coloca el atún escurrido encima y añade pimienta negra.'
    ]
  },
  {
    id: 'pudin-chia-vegano-cacao',
    title: 'Pudín de Chía Vegano con Cacao, Almendras y Plátano',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'semillas-chia', base: 25, min: 15, max: 40, step: 5, role: 'f', required: true },
      { foodId: 'leche-almendras', base: 220, min: 150, max: 320, step: 20, role: 'f', required: true },
      { foodId: 'cacao-en-polvo', base: 10, min: 5, max: 20, step: 5, role: 'c', required: true },
      { foodId: 'platano-seda', base: 90, min: 45, max: 160, step: 15, role: 'c', required: false }
    ],
    steps: [
      'Disuelve el cacao en la bebida de almendras y mezcla bien con las semillas de chía.',
      'Refrigera al menos 20 minutos removiendo una vez para evitar grumos.',
      'Sirve con rodajas de plátano encima.'
    ]
  },
  {
    id: 'bowl-cottage-pina-pepitas',
    title: 'Bowl Fresco de Queso Cottage con Piña y Pepitas',
    mealType: 'snack',
    timeMin: 4,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegetariano', 'sin-gluten'],
    ingredients: [
      { foodId: 'queso-cottage', base: 170, min: 100, max: 300, step: 20, role: 'p', required: true },
      { foodId: 'pina', base: 130, min: 65, max: 220, step: 15, role: 'c', required: true },
      { foodId: 'semillas-calabaza', base: 15, min: 0, max: 35, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Coloca el queso cottage frío en un bowl y agrega cubos de piña fresca.',
      'Espolvorea semillas de calabaza o girasol tostadas por encima.'
    ]
  },
  {
    id: 'galletas-arroz-hummus-pepino',
    title: 'Galletas de Arroz con Hummus, Pepino y Tomate',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'hummus', base: 70, min: 30, max: 140, step: 10, role: 'p', required: true },
      { foodId: 'galleta-arroz', base: 27, min: 18, max: 54, step: 9, role: 'c', required: true },
      { foodId: 'pepino', base: 80, min: 40, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'tomate', base: 70, min: 35, max: 140, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Unta el hummus de garbanzo sobre cada galleta de arroz.',
      'Coloca rodajas finas de pepino y tomate con una pizca de páprika.'
    ]
  },
  {
    id: 'batido-vegano-soya-avena-fresas',
    title: 'Batido Post-Entreno Vegano de Soya, Avena y Fresas',
    mealType: 'snack',
    timeMin: 4,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'proteina-vegana', base: 32, min: 16, max: 64, step: 8, role: 'p', required: true },
      { foodId: 'leche-soya', base: 240, min: 150, max: 360, step: 30, role: 'p', required: true },
      { foodId: 'fresas', base: 120, min: 60, max: 220, step: 15, role: 'c', required: true },
      { foodId: 'avena-cruda', base: 30, min: 0, max: 80, step: 5, role: 'c', required: false }
    ],
    steps: [
      'Licúa la bebida de soya fría con las fresas, avena y proteína vegetal durante 35 segundos.',
      'Sirve frío de inmediato.'
    ]
  },
  {
    id: 'snack-economico-huevos-manzana-mani',
    title: 'Snack Económico de Huevos Duros, Manzana y Maní',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'bajo-carbs'],
    ingredients: [
      { foodId: 'huevo-entero', base: 110, min: 55, max: 220, step: 55, role: 'p', required: true },
      { foodId: 'manzana', base: 140, min: 70, max: 220, step: 15, role: 'c', required: true },
      { foodId: 'mani', base: 20, min: 10, max: 45, step: 5, role: 'f', required: true }
    ],
    steps: [
      'Pela los huevos duros y sazónalos con sal y pimienta.',
      'Acompaña con gajos de manzana fresca y maní tostado sin sal añadida.'
    ]
  },
  {
    id: 'bowl-yogurt-vegetal-mango-linaza',
    title: 'Bowl Vegano de Yogurt de Soya, Mango, Avena y Linaza',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'vegano', 'vegetariano', 'sin-gluten', 'sin-lacteos', 'alta-fibra'],
    ingredients: [
      { foodId: 'yogurt-vegetal-soya', base: 180, min: 120, max: 320, step: 20, role: 'p', required: true },
      { foodId: 'mango', base: 130, min: 65, max: 220, step: 15, role: 'c', required: true },
      { foodId: 'avena-cruda', base: 35, min: 0, max: 80, step: 5, role: 'c', required: false },
      { foodId: 'linaza', base: 12, min: 5, max: 25, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Sirve el yogurt vegetal frío en un bowl.',
      'Añade mango picado en cubos, avena y linaza molida.'
    ]
  },
  {
    id: 'platano-bellaco-queso-fresco',
    title: 'Plátano Bellaco al Horno con Queso Fresco',
    mealType: 'snack',
    timeMin: 15,
    difficulty: 'Muy fácil',
    tags: ['economico', 'vegetariano', 'sin-gluten'],
    ingredients: [
      { foodId: 'platano-maduro-sancochado', base: 160, min: 90, max: 280, step: 20, role: 'c', required: true },
      { foodId: 'queso-fresco', base: 65, min: 30, max: 130, step: 10, role: 'p', required: true }
    ],
    steps: [
      'Hornea o sancocha el plátano bellaco maduro hasta dorar ligeramente.',
      'Ábrelo por la mitad y rellénalo con láminas de queso fresco para que se entibie.'
    ]
  },
  {
    id: 'huevos-espinaca-palta-lowcarb',
    title: 'Huevos Revueltos Bajos en Carbs con Espinaca, Palta y Queso',
    mealType: 'desayuno',
    timeMin: 8,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'vegetariano', 'sin-gluten', 'bajo-carbs'],
    ingredients: [
      { foodId: 'huevo-entero', base: 165, min: 110, max: 275, step: 55, role: 'p', required: true },
      { foodId: 'palta-aguacate', base: 75, min: 35, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'espinaca', base: 70, min: 35, max: 140, step: 10, role: 'v', required: false },
      { foodId: 'queso-fresco', base: 35, min: 0, max: 80, step: 10, role: 'p', required: false }
    ],
    steps: [
      'Saltea la espinaca 1 minuto en sartén y vierte los huevos batidos con sal y pimienta.',
      'Integra cubos de queso fresco al final y sirve acompañado de láminas de palta.'
    ]
  },
  {
    id: 'ensalada-pollo-palta-aceitunas-lowcarb',
    title: 'Ensalada Saciante de Pollo, Palta, Huevo y Aceitunas',
    mealType: 'almuerzo',
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'sin-gluten', 'sin-lacteos', 'bajo-carbs'],
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'palta-aguacate', base: 75, min: 30, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'huevo-entero', base: 55, min: 0, max: 165, step: 55, role: 'p', required: false },
      { foodId: 'lechuga', base: 100, min: 60, max: 180, step: 10, role: 'v', required: false },
      { foodId: 'aceitunas', base: 30, min: 0, max: 60, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Coloca una cama abundante de lechuga fresca con pollo a la plancha en tiras y huevo duro.',
      'Añade palta en cubos y aceitunas; aliña con limón, sal y pimienta.'
    ]
  },
  {
    id: 'salteado-res-brocoli-pimiento-lowcarb',
    title: 'Salteado Bajo en Carbs de Carne de Res, Brócoli y Pimiento',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Fácil',
    tags: ['sin-gluten', 'sin-lacteos', 'bajo-carbs'],
    ingredients: [
      { foodId: 'carne-res-magra', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'brocoli', base: 140, min: 80, max: 240, step: 15, role: 'v', required: true },
      { foodId: 'pimiento', base: 90, min: 45, max: 160, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 12, min: 4, max: 24, step: 2, role: 'f', required: true }
    ],
    steps: [
      'Sella las tiras de carne magra en sartén bien caliente con ajo, kion y aceite de oliva.',
      'Agrega ramilletes de brócoli y tiras de pimiento; saltea 4 minutos hasta dejar al dente.'
    ]
  },
  {
    id: 'ensalada-atun-pepino-palta-lowcarb',
    title: 'Ensalada Fresca de Atún, Pepino, Huevo y Palta',
    mealType: 'cena',
    timeMin: 8,
    difficulty: 'Muy fácil',
    tags: ['rapido', 'economico', 'sin-gluten', 'sin-lacteos', 'bajo-carbs'],
    ingredients: [
      { foodId: 'atun-agua', base: 140, min: 80, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'pepino', base: 120, min: 60, max: 220, step: 15, role: 'v', required: true },
      { foodId: 'palta-aguacate', base: 70, min: 30, max: 140, step: 5, role: 'f', required: true },
      { foodId: 'huevo-entero', base: 55, min: 0, max: 165, step: 55, role: 'p', required: false }
    ],
    steps: [
      'Corta el pepino en medias lunas y mézclalo con el atún escurrido, huevo duro picado y palta.',
      'Aliña con jugo de limón, sal y pimienta.'
    ]
  }
];

function buildFoodMap(customFoods = []) {
  const map = new Map();
  for (const f of FOODS_DB) map.set(f.id, f);
  for (const f of customFoods) map.set(f.id, f);
  return map;
}

function foodAllowedForDiet(foodId, dietFilter) {
  if (!dietFilter || dietFilter === 'all') return true;
  if (dietFilter === 'vegano') {
    return !MEAT_FISH_IDS.has(foodId) && !EGG_IDS.has(foodId) && !DAIRY_IDS.has(foodId);
  }
  if (dietFilter === 'vegetariano') {
    return !MEAT_FISH_IDS.has(foodId);
  }
  if (dietFilter === 'sin-lacteos') {
    return !DAIRY_IDS.has(foodId);
  }
  if (dietFilter === 'sin-gluten') {
    return !GLUTEN_IDS.has(foodId);
  }
  return true;
}

function recipeMatchesDiet(recipe, dietFilter) {
  if (!dietFilter || dietFilter === 'all') return true;
  if (dietFilter === 'rapido') return recipe.timeMin <= 12;
  return Array.isArray(recipe.tags) && recipe.tags.includes(dietFilter);
}

// Resolve comma or newline separated free-text ingredients into known food IDs
export function resolvePantryText(rawText, customFoods = []) {
  const tokens = String(rawText || '')
    .split(/[,\n;]+/)
    .map(t => t.trim())
    .filter(Boolean);

  const matchedIds = [];
  const unmatched = [];

  for (const token of tokens) {
    const { results } = searchLocalFoods(token, customFoods, 'all', 1);
    if (results[0]) {
      if (!matchedIds.includes(results[0].id)) matchedIds.push(results[0].id);
    } else {
      unmatched.push(token);
    }
  }
  return { matchedIds, unmatched };
}

function snapToStep(val, step, min, max) {
  const clamped = Math.max(min, Math.min(max, val));
  if (!step || step <= 1) return Math.round(clamped);
  return Math.max(min, Math.min(max, Math.round(clamped / step) * step));
}

function sumIngredients(items, foodMap) {
  let kcal = 0, p = 0, c = 0, f = 0, fiber = 0;
  for (const it of items) {
    const food = foodMap.get(it.foodId);
    if (!food || it.grams <= 0) continue;
    const m = computeMacros(food, it.grams);
    kcal += m.kcal; p += m.p; c += m.c; f += m.f; fiber += m.fiber;
  }
  return { kcal: Math.round(kcal), p: round1(p), c: round1(c), f: round1(f), fiber: round1(fiber) };
}

function macroLoss(totals, target) {
  const eK = (totals.kcal - target.kcal) / Math.max(target.kcal, 220);
  const eP = (totals.p - target.p) / Math.max(target.p, 20);
  const eC = (totals.c - target.c) / Math.max(target.c, 28);
  const eF = (totals.f - target.f) / Math.max(target.f, 12);
  return 1.5 * eK * eK + 1.8 * eP * eP + 1.15 * eC * eC + 1.25 * eF * eF;
}

export function computeMacroFitScore(totals, target) {
  const parts = [];
  if (target.kcal > 0) parts.push(Math.max(0, 1 - Math.abs(totals.kcal - target.kcal) / Math.max(target.kcal, 250)));
  if (target.p > 0) parts.push(Math.max(0, 1 - Math.abs(totals.p - target.p) / Math.max(target.p, 22)));
  if (target.c > 0) parts.push(Math.max(0, 1 - Math.abs(totals.c - target.c) / Math.max(target.c, 30)));
  if (target.f > 0) parts.push(Math.max(0, 1 - Math.abs(totals.f - target.f) / Math.max(target.f, 14)));
  if (parts.length === 0) return 100;
  const avg = parts.reduce((a, b) => a + b, 0) / parts.length;
  return Math.max(15, Math.min(99, Math.round(avg * 100)));
}

// Optimize ingredient grams with bounded coordinate descent to fit target macros
function optimizeRecipe(recipe, target, pantrySet, foodMap, dietFilter = 'all') {
  const activeSpecs = recipe.ingredients.filter(ing => {
    if (!foodMap.has(ing.foodId)) return false;
    if (!ing.required && !foodAllowedForDiet(ing.foodId, dietFilter)) return false;
    return ing.required || pantrySet.has(ing.foodId);
  });

  if (activeSpecs.length === 0) return null;

  const baseItems = activeSpecs.map(s => ({ ...s, grams: s.base }));
  const baseTotals = sumIngredients(baseItems, foodMap);
  const ratio = baseTotals.kcal > 0 ? Math.max(0.45, Math.min(2.1, target.kcal / baseTotals.kcal)) : 1;

  const working = activeSpecs.map(s => ({
    ...s,
    grams: snapToStep(s.base * ratio, s.step, s.min, s.max)
  }));

  let bestLoss = macroLoss(sumIngredients(working, foodMap), target);
  for (let iter = 0; iter < 24; iter++) {
    let improved = false;
    for (let i = 0; i < working.length; i++) {
      const spec = working[i];
      if (spec.role === 'v') continue;
      const deltas = [-spec.step * 2, -spec.step, spec.step, spec.step * 2];
      let localBestG = spec.grams;
      let localBestLoss = bestLoss;

      for (const d of deltas) {
        const candidateG = snapToStep(spec.grams + d, spec.step, spec.min, spec.max);
        if (candidateG === spec.grams) continue;
        working[i].grams = candidateG;
        const loss = macroLoss(sumIngredients(working, foodMap), target);
        if (loss + 0.0002 < localBestLoss) {
          localBestLoss = loss;
          localBestG = candidateG;
        }
      }
      working[i].grams = localBestG;
      if (localBestLoss < bestLoss) {
        bestLoss = localBestLoss;
        improved = true;
      }
    }
    if (!improved) break;
  }

  const finalItems = working.filter(w => w.grams > 0).map(w => {
    const food = foodMap.get(w.foodId);
    return {
      foodId: w.foodId,
      food,
      grams: w.grams,
      inPantry: pantrySet.has(w.foodId),
      macros: computeMacros(food, w.grams)
    };
  });

  const totals = sumIngredients(finalItems, foodMap);
  const missingFoods = finalItems.filter(i => !i.inPantry).map(i => i.food.name);
  const requiredCount = activeSpecs.filter(s => s.required).length;
  const matchedRequired = activeSpecs.filter(s => s.required && pantrySet.has(s.foodId)).length;
  const pantryMatchPct = requiredCount > 0 ? Math.round((matchedRequired / requiredCount) * 100) : 100;
  const macroFitPct = computeMacroFitScore(totals, target);

  return {
    id: recipe.id,
    title: recipe.title,
    mealType: recipe.mealType,
    timeMin: recipe.timeMin,
    difficulty: recipe.difficulty,
    tags: recipe.tags || [],
    isCustomBuilt: !!recipe.isCustomBuilt,
    items: finalItems,
    totals,
    missingFoods,
    pantryMatchPct,
    macroFitPct,
    steps: recipe.steps
  };
}

// Build a custom dish from exact pantry staples while honoring active dietary filters
function buildDynamicRecipe(pantryIds, target, foodMap, mealType = 'almuerzo', dietFilter = 'all') {
  const foods = pantryIds
    .filter(id => foodAllowedForDiet(id, dietFilter))
    .map(id => foodMap.get(id))
    .filter(Boolean);
  if (foods.length < 2) return null;

  const proteins = foods.filter(f => f.p >= 8 && f.p * 4 >= f.kcal * 0.22).sort((a, b) => b.p - a.p);
  const carbs = foods.filter(f => f.c >= 14 && f.c * 4 >= f.kcal * 0.4 && !proteins.includes(f)).sort((a, b) => b.c - a.c);
  const fats = foods.filter(f => f.f >= 12 && f.f * 9 >= f.kcal * 0.45 && !proteins.includes(f)).sort((a, b) => b.f - a.f);
  const veggies = foods.filter(f => f.cat === 'verduras');

  const picked = [];
  const pItem = proteins[0] || foods[0];
  if (pItem) {
    const isEgg = pItem.id === 'huevo-entero';
    picked.push({
      foodId: pItem.id,
      base: isEgg ? 110 : 150,
      min: isEgg ? 55 : 60,
      max: isEgg ? 275 : 320,
      step: isEgg ? 55 : 10,
      role: 'p',
      required: true
    });
  }

  const cItem = dietFilter === 'bajo-carbs' ? null : carbs.find(x => x.id !== pItem?.id);
  if (cItem) {
    picked.push({
      foodId: cItem.id,
      base: cItem.kcal > 280 ? 60 : 160,
      min: cItem.kcal > 280 ? 25 : 60,
      max: cItem.kcal > 280 ? 150 : 350,
      step: cItem.kcal > 280 ? 5 : 10,
      role: 'c',
      required: true
    });
  }

  const fItem = fats.find(x => x.id !== pItem?.id && x.id !== cItem?.id);
  if (fItem && target.f >= 8) {
    const isOil = fItem.kcal >= 700;
    picked.push({
      foodId: fItem.id,
      base: isOil ? 10 : 50,
      min: isOil ? 3 : 15,
      max: isOil ? 25 : 130,
      step: isOil ? 1 : 5,
      role: 'f',
      required: true
    });
  }

  const vItem = veggies[0];
  if (vItem) {
    picked.push({ foodId: vItem.id, base: 110, min: 60, max: 200, step: 10, role: 'v', required: true });
  }

  if (picked.length < 2) return null;

  const shortName = f => f.name.split('(')[0].split('/')[0].trim();
  const titleParts = picked.slice(0, 3).map(x => shortName(foodMap.get(x.foodId)));

  const synthetic = {
    id: `custom-plate-${picked.map(x => x.foodId).join('-')}`,
    title: `Plato a medida: ${titleParts.join(' + ')}`,
    mealType,
    timeMin: 12,
    difficulty: 'Muy fácil',
    tags: dietFilter !== 'all' ? [dietFilter] : [],
    isCustomBuilt: true,
    ingredients: picked,
    steps: [
      `Prepara ${shortName(foodMap.get(picked[0].foodId))} a la plancha, al horno o cocido con tus especias habituales (sal, pimienta, ajo o limón).`,
      cItem ? `Acompaña con la porción exacta de ${shortName(cItem)} para cuadrar tus carbohidratos.` : 'Sirve junto con tus verduras para sumar volumen y saciedad.',
      fItem ? `Agrega ${shortName(fItem)} al final para completar las grasas saludables.` : 'Sirve caliente o fresco según prefieras.'
    ]
  };

  return optimizeRecipe(synthetic, target, new Set(pantryIds), foodMap, dietFilter);
}

// Build a 2 or 3 meal daily plan when remaining calories are high or mode is full-day
function buildMultiMealPlan(pantryIds, target, foodMap, mode, loggedMeals = [], dietFilter = 'all') {
  const pantrySet = new Set(pantryIds);
  if (pantryIds.length < 3) return null;

  const wantThreeMeals = mode === 'full-day' || target.kcal >= 1550;
  const wantTwoMeals = !wantThreeMeals && target.kcal >= 820;
  if (!wantThreeMeals && !wantTwoMeals) return null;

  const loggedSet = new Set(mode === 'remaining' ? loggedMeals : []);
  const allSlotSpecs = [
    { mealType: 'desayuno', share: 0.28 },
    { mealType: 'almuerzo', share: 0.40 },
    { mealType: 'cena', share: 0.32 },
    { mealType: 'snack', share: 0.18 }
  ];

  let slots;
  if (mode === 'full-day') {
    slots = allSlotSpecs.slice(0, 3);
  } else {
    const openSlots = allSlotSpecs.filter(s => !loggedSet.has(s.mealType));
    const desiredCount = wantThreeMeals ? 3 : 2;
    slots = openSlots.length >= desiredCount
      ? openSlots.slice(0, desiredCount)
      : (wantThreeMeals ? allSlotSpecs.slice(0, 3) : [allSlotSpecs[1], allSlotSpecs[2]]);
  }

  const usedIds = new Set();
  const usedProteins = new Set();
  const chosen = [];
  let rem = { kcal: target.kcal, p: target.p, c: target.c, f: target.f };

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const isLast = i === slots.length - 1;
    const shareOfRemaining = isLast ? 1 : slot.share / slots.slice(i).reduce((a, b) => a + b.share, 0);

    const slotTarget = {
      kcal: Math.max(220, Math.round(rem.kcal * shareOfRemaining)),
      p: Math.max(15, round1(rem.p * shareOfRemaining)),
      c: Math.max(15, round1(rem.c * shareOfRemaining)),
      f: Math.max(6, round1(rem.f * shareOfRemaining))
    };

    const getMainProtein = rec => rec.items[0]?.foodId || '';

    const candidates = CURATED_RECIPES
      .filter(r => !usedIds.has(r.id) && recipeMatchesDiet(r, dietFilter))
      .map(r => optimizeRecipe(r, slotTarget, pantrySet, foodMap, dietFilter))
      .filter(Boolean)
      .filter(r => r.missingFoods.length === 0)
      .sort((a, b) => {
        const mealBonusA = a.mealType === slot.mealType ? 14 : (slot.mealType === 'cena' && a.mealType === 'almuerzo' ? 6 : 0);
        const mealBonusB = b.mealType === slot.mealType ? 14 : (slot.mealType === 'cena' && b.mealType === 'almuerzo' ? 6 : 0);
        const repPenA = usedProteins.has(getMainProtein(a)) ? -14 : 0;
        const repPenB = usedProteins.has(getMainProtein(b)) ? -14 : 0;
        return (b.macroFitPct + mealBonusB + repPenB) - (a.macroFitPct + mealBonusA + repPenA);
      });

    let picked = candidates[0];
    if (!picked) {
      picked = buildDynamicRecipe(pantryIds, slotTarget, foodMap, slot.mealType, dietFilter);
    }
    if (!picked) continue;

    usedIds.add(picked.id);
    if (getMainProtein(picked)) usedProteins.add(getMainProtein(picked));
    chosen.push({ ...picked, assignedMeal: slot.mealType });

    rem = {
      kcal: Math.max(150, rem.kcal - picked.totals.kcal),
      p: Math.max(5, round1(rem.p - picked.totals.p)),
      c: Math.max(5, round1(rem.c - picked.totals.c)),
      f: Math.max(3, round1(rem.f - picked.totals.f))
    };
  }

  if (chosen.length < 2) return null;

  const combinedTotals = chosen.reduce((acc, r) => {
    acc.kcal += r.totals.kcal;
    acc.p = round1(acc.p + r.totals.p);
    acc.c = round1(acc.c + r.totals.c);
    acc.f = round1(acc.f + r.totals.f);
    acc.fiber = round1(acc.fiber + r.totals.fiber);
    return acc;
  }, { kcal: 0, p: 0, c: 0, f: 0, fiber: 0 });

  return {
    meals: chosen,
    totals: combinedTotals,
    macroFitPct: computeMacroFitScore(combinedTotals, target)
  };
}

export function generateRecipesForPantry({
  pantryIds = [],
  target = { kcal: 650, p: 45, c: 65, f: 20 },
  mealFilter = 'all',
  dietFilter = 'all',
  mode = 'remaining',
  loggedMeals = [],
  customFoods = [],
  limit = 12
}) {
  const foodMap = buildFoodMap(customFoods);
  const pantrySet = new Set(pantryIds);

  if (pantryIds.length === 0) {
    return { plan: null, recipes: [], totalMatches: 0 };
  }

  const singleTarget = target.kcal > 1050
    ? {
        kcal: Math.round(target.kcal * 0.42),
        p: round1(target.p * 0.42),
        c: round1(target.c * 0.42),
        f: round1(target.f * 0.42)
      }
    : target;

  const scored = [];
  for (const recipe of CURATED_RECIPES) {
    if (!recipeMatchesDiet(recipe, dietFilter)) continue;

    if (mealFilter !== 'all') {
      if (mealFilter === 'principal') {
        if (recipe.mealType !== 'almuerzo' && recipe.mealType !== 'cena') continue;
      } else if (recipe.mealType !== mealFilter) {
        continue;
      }
    }

    const optimized = optimizeRecipe(recipe, singleTarget, pantrySet, foodMap, dietFilter);
    if (!optimized) continue;

    if (optimized.missingFoods.length <= 1) {
      scored.push(optimized);
    }
  }

  scored.sort((a, b) => {
    if (a.missingFoods.length !== b.missingFoods.length) {
      return a.missingFoods.length - b.missingFoods.length;
    }
    return b.macroFitPct - a.macroFitPct;
  });

  const exactMatches = scored.filter(r => r.missingFoods.length === 0);
  if (exactMatches.length < 2) {
    const dynMeal = mealFilter === 'desayuno' || mealFilter === 'snack' ? mealFilter : 'almuerzo';
    const dynamicDish = buildDynamicRecipe(pantryIds, singleTarget, foodMap, dynMeal, dietFilter);
    if (dynamicDish) {
      scored.unshift(dynamicDish);
    }
  }

  const plan = mealFilter === 'all'
    ? buildMultiMealPlan(pantryIds, target, foodMap, mode, loggedMeals, dietFilter)
    : null;

  return {
    plan,
    singleTarget,
    totalMatches: scored.length,
    recipes: scored.slice(0, limit)
  };
}
