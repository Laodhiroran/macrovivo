import { FOODS_DB } from '../data/foods.js';
import { computeMacros, searchLocalFoods, round1 } from './nutrition.js';

/**
 * Insumos frecuentes de cocina agrupados para selección táctil rápida.
 */
export const PANTRY_GROUPS = [
  {
    id: 'proteinas',
    label: 'Proteínas',
    items: [
      { foodId: 'pechuga-pollo-cocida', label: 'Pollo' },
      { foodId: 'huevo-entero', label: 'Huevos' },
      { foodId: 'atun-agua', label: 'Atún' },
      { foodId: 'carne-res-magra', label: 'Carne de res' },
      { foodId: 'carne-molida-90', label: 'Carne molida' },
      { foodId: 'tilapia-merluza', label: 'Pescado blanco' },
      { foodId: 'salmon-cocido', label: 'Salmón' },
      { foodId: 'jamon-pavo', label: 'Jamón de pavo' },
      { foodId: 'tofu-firme', label: 'Tofu' },
      { foodId: 'whey-protein', label: 'Proteína Whey' }
    ]
  },
  {
    id: 'carbohidratos',
    label: 'Carbohidratos',
    items: [
      { foodId: 'arroz-blanco-cocido', label: 'Arroz' },
      { foodId: 'avena-cruda', label: 'Avena' },
      { foodId: 'papa-sancochada', label: 'Papa' },
      { foodId: 'camote-cocido', label: 'Camote' },
      { foodId: 'quinua-cocida', label: 'Quinua' },
      { foodId: 'pasta-cocida', label: 'Fideos / Pasta' },
      { foodId: 'pan-integral-molde', label: 'Pan integral' },
      { foodId: 'tortilla-trigo', label: 'Tortilla / Wrap' },
      { foodId: 'lentejas-cocidas', label: 'Lentejas' },
      { foodId: 'frijoles-cocidos', label: 'Frijoles' }
    ]
  },
  {
    id: 'grasas',
    label: 'Grasas y Lácteos',
    items: [
      { foodId: 'palta-aguacate', label: 'Palta' },
      { foodId: 'aceite-oliva', label: 'Aceite de oliva' },
      { foodId: 'mantequilla-mani', label: 'Mantequilla de maní' },
      { foodId: 'yogurt-griego-natural', label: 'Yogurt griego' },
      { foodId: 'leche-entera', label: 'Leche' },
      { foodId: 'queso-fresco', label: 'Queso fresco' },
      { foodId: 'queso-mozzarella', label: 'Mozzarella' },
      { foodId: 'almendras', label: 'Almendras' },
      { foodId: 'semillas-chia', label: 'Chía' }
    ]
  },
  {
    id: 'vegetales',
    label: 'Verduras y Frutas',
    items: [
      { foodId: 'brocoli', label: 'Brócoli' },
      { foodId: 'espinaca', label: 'Espinaca' },
      { foodId: 'tomate', label: 'Tomate' },
      { foodId: 'cebolla', label: 'Cebolla' },
      { foodId: 'lechuga', label: 'Lechuga' },
      { foodId: 'choclo-cocido', label: 'Choclo' },
      { foodId: 'platano-seda', label: 'Plátano' },
      { foodId: 'manzana', label: 'Manzana' },
      { foodId: 'arandanos', label: 'Arándanos' }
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

/**
 * Recetas curadas con ingredientes reales, roles escalables y pasos claros.
 * role: 'p' | 'c' | 'f' | 'v' (verdura/fruta)
 */
export const CURATED_RECIPES = [
  {
    id: 'bowl-pollo-arroz-palta',
    title: 'Bowl Fit de Pollo a la Plancha, Arroz y Palta',
    mealType: 'almuerzo',
    timeMin: 15,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 160, min: 80, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 160, min: 60, max: 350, step: 10, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 70, min: 25, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'brocoli', base: 100, min: 60, max: 200, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sazona la pechuga de pollo con sal, pimienta, ajo y limón; cocínala a la plancha 4–5 min por lado hasta dorar.',
      'Sirve el arroz caliente como base del bowl y añade el brócoli al vapor (o tu verdura favorita).',
      'Corta el pollo en tiras, agrega la palta en láminas y termina con un chorrito de limón.'
    ]
  },
  {
    id: 'omelette-espinaca-pan',
    title: 'Omelette Proteico con Espinaca y Tostadas',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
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
    ingredients: [
      { foodId: 'avena-cruda', base: 60, min: 30, max: 130, step: 5, role: 'c', required: true },
      { foodId: 'whey-protein', base: 30, min: 15, max: 60, step: 5, role: 'p', required: true },
      { foodId: 'platano-seda', base: 100, min: 50, max: 180, step: 10, role: 'c', required: false },
      { foodId: 'mantequilla-mani', base: 16, min: 0, max: 40, step: 4, role: 'f', required: false }
    ],
    steps: [
      'Cocina la avena en agua o leche con una pizca de canela por 4–5 minutos hasta espesar.',
      'Retira del fuego, deja entibiar 1 minuto y mezcla la proteína Whey hasta lograr textura cremosa.',
      'Corona con rodajas de plátano y un hilo de mantequilla de maní.'
    ]
  },
  {
    id: 'tostadas-palta-huevos',
    title: 'Tostadas Integrales con Palta y Huevos',
    mealType: 'desayuno',
    timeMin: 10,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'huevo-entero', base: 110, min: 55, max: 275, step: 55, role: 'p', required: true },
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 75, min: 30, max: 150, step: 5, role: 'f', required: true },
      { foodId: 'tomate', base: 80, min: 50, max: 160, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Tuesta las rebanadas de pan integral hasta quedar crujientes.',
      'Aplasta la palta con tenedor, sal y unas gotas de limón, y úntala sobre el pan.',
      'Coloca encima los huevos revueltos o pochados y rodajas frescas de tomate.'
    ]
  },
  {
    id: 'panqueques-avena-platano',
    title: 'Panqueques Caseros de Avena, Huevo y Plátano',
    mealType: 'desayuno',
    timeMin: 12,
    difficulty: 'Fácil',
    ingredients: [
      { foodId: 'avena-cruda', base: 50, min: 30, max: 120, step: 5, role: 'c', required: true },
      { foodId: 'huevo-entero', base: 110, min: 55, max: 220, step: 55, role: 'p', required: true },
      { foodId: 'platano-seda', base: 110, min: 60, max: 180, step: 10, role: 'c', required: true },
      { foodId: 'yogurt-griego-natural', base: 100, min: 0, max: 220, step: 15, role: 'p', required: false }
    ],
    steps: [
      'Licúa o aplasta el plátano junto con los huevos, la avena y canela hasta obtener una mezcla homogénea.',
      'Cocina porciones en sartén antiadherente a fuego medio-bajo 2 min por lado.',
      'Sirve con yogurt griego por encima para potenciar la proteína.'
    ]
  },
  {
    id: 'bowl-yogurt-avena-frutos',
    title: 'Bowl Cremoso de Yogurt Griego, Avena y Fruta',
    mealType: 'desayuno',
    timeMin: 5,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'yogurt-griego-natural', base: 200, min: 100, max: 350, step: 25, role: 'p', required: true },
      { foodId: 'avena-cruda', base: 45, min: 20, max: 100, step: 5, role: 'c', required: true },
      { foodId: 'arandanos', base: 70, min: 30, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'almendras', base: 15, min: 0, max: 40, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Coloca el yogurt griego frío en un bowl hondo y espolvorea canela o vainilla si deseas.',
      'Agrega la avena en hojuelas y los arándanos (o plátano picado).',
      'Termina con almendras troceadas para aportar crocancia y grasas saludables.'
    ]
  },
  {
    id: 'chaufa-casero-fit',
    title: 'Arroz Chaufa Fit Casero con Pollo y Huevo',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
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
      'Incorpora el arroz cocido frío, sillao (salsa de soya) al gusto y cebolla picada; saltea 3 minutos.'
    ]
  },
  {
    id: 'pollo-papa-ensalada',
    title: 'Pollo Dorado al Limón con Papa Sancochada y Palta',
    mealType: 'almuerzo',
    timeMin: 20,
    difficulty: 'Muy fácil',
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
    id: 'salmon-camote-brocoli',
    title: 'Salmón a la Plancha con Camote y Brócoli',
    mealType: 'cena',
    timeMin: 20,
    difficulty: 'Fácil',
    ingredients: [
      { foodId: 'salmon-cocido', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 180, min: 80, max: 380, step: 15, role: 'c', required: true },
      { foodId: 'brocoli', base: 120, min: 60, max: 220, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 5, min: 0, max: 15, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Hornea o sancocha el camote en bastones hasta que quede suave por dentro.',
      'Sella el salmón a fuego medio 3–4 min por lado con sal, pimienta y limón.',
      'Acompaña con brócoli al vapor y un hilo ligero de aceite de oliva.'
    ]
  },
  {
    id: 'pescado-quinua-palta',
    title: 'Pescado a la Plancha con Quinua y Zarza Fresca',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    ingredients: [
      { foodId: 'tilapia-merluza', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'quinua-cocida', base: 170, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 70, min: 25, max: 140, step: 5, role: 'f', required: false },
      { foodId: 'tomate', base: 80, min: 50, max: 150, step: 10, role: 'v', required: false },
      { foodId: 'cebolla', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Cocina el filete de pescado a la plancha con ajo, comino, sal y limón por 3 min de cada lado.',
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
    ingredients: [
      { foodId: 'carne-res-magra', base: 160, min: 90, max: 300, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 140, min: 60, max: 300, step: 10, role: 'c', required: true },
      { foodId: 'papa-sancochada', base: 120, min: 0, max: 260, step: 15, role: 'c', required: false },
      { foodId: 'cebolla', base: 60, min: 30, max: 120, step: 10, role: 'v', required: true },
      { foodId: 'tomate', base: 80, min: 40, max: 150, step: 10, role: 'v', required: true },
      { foodId: 'aceite-oliva', base: 8, min: 3, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Corta la carne magra en tiras y séllala a fuego bien alto en sartén caliente con un poco de aceite.',
      'Agrega cebolla en gajos, tomate, un chorrito de vinagre y sillao; saltea 2 minutos sin recocer.',
      'Sirve con arroz blanco y bastones de papa dorados al horno o airfryer.'
    ]
  },
  {
    id: 'pasta-bolonesa-fit',
    title: 'Pasta Proteica a la Boloñesa con Carne Molida',
    mealType: 'almuerzo',
    timeMin: 20,
    difficulty: 'Fácil',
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
    id: 'ensalada-atun-papa-palta',
    title: 'Ensalada Completa de Atún, Papa y Palta',
    mealType: 'cena',
    timeMin: 12,
    difficulty: 'Muy fácil',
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
      'Aliña con limón, sal, pimienta y un toque de orégano.'
    ]
  },
  {
    id: 'bowl-atun-arroz-choclo',
    title: 'Bowl Express de Atún, Arroz y Palta',
    mealType: 'almuerzo',
    timeMin: 8,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'atun-agua', base: 120, min: 80, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 160, min: 60, max: 320, step: 10, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 25, max: 140, step: 5, role: 'f', required: false },
      { foodId: 'choclo-cocido', base: 70, min: 0, max: 150, step: 10, role: 'c', required: false }
    ],
    steps: [
      'Coloca el arroz cocido tibio o frío en un bowl amplio.',
      'Añade el atún escurrido, la palta en cubos y choclo desgranado si tienes disponible.',
      'Adereza con limón, sal y pimienta (o un chorrito de sillao).'
    ]
  },
  {
    id: 'wrap-pollo-palta-espinaca',
    title: 'Wrap Proteico de Pollo, Palta y Espinaca',
    mealType: 'cena',
    timeMin: 10,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 140, min: 70, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'tortilla-trigo', base: 65, min: 45, max: 130, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 60, min: 25, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'espinaca', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false },
      { foodId: 'tomate', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Calienta ligeramente la tortilla de trigo 20 segundos en sartén para que sea flexible.',
      'Unta la palta aplastada, coloca hojas de espinaca, tomate en tiras y el pollo cocido.',
      'Enrolla firme y dóralo 1 minuto por cada lado en sartén seca.'
    ]
  },
  {
    id: 'lentejas-pollo-arroz',
    title: 'Plato Casero de Lentejas con Pollo y Arroz',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
    ingredients: [
      { foodId: 'lentejas-cocidas', base: 180, min: 100, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'pechuga-pollo-cocida', base: 130, min: 70, max: 260, step: 10, role: 'p', required: true },
      { foodId: 'arroz-blanco-cocido', base: 120, min: 0, max: 250, step: 10, role: 'c', required: false },
      { foodId: 'cebolla', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Calienta las lentejas guisadas con un aderezo suave de cebolla, ajo y comino.',
      'Prepara el filete de pollo a la plancha bien sazonado.',
      'Sirve acompañado de arroz blanco y, si deseas, una zarza criolla fresca.'
    ]
  },
  {
    id: 'bowl-texmex-frijoles-carne',
    title: 'Bowl Tex-Mex de Carne Molida, Frijoles y Palta',
    mealType: 'almuerzo',
    timeMin: 18,
    difficulty: 'Fácil',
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
    ingredients: [
      { foodId: 'tofu-firme', base: 180, min: 100, max: 340, step: 10, role: 'p', required: true },
      { foodId: 'quinua-cocida', base: 180, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'brocoli', base: 120, min: 60, max: 220, step: 10, role: 'v', required: false },
      { foodId: 'aceite-oliva', base: 8, min: 0, max: 18, step: 1, role: 'f', required: false }
    ],
    steps: [
      'Seca el tofu con papel absorbente, córtalo en cubos y dóralo en sartén con aceite de oliva y sillao.',
      'Cocina el brócoli al vapor 4 minutos para mantenerlo verde y crocante.',
      'Sirve todo sobre la quinua cocida y añade limón o ajonjolí.'
    ]
  },
  {
    id: 'pasta-pollo-espinaca-queso',
    title: 'Pasta con Pollo, Espinaca y Mozzarella',
    mealType: 'cena',
    timeMin: 16,
    difficulty: 'Fácil',
    ingredients: [
      { foodId: 'pechuga-pollo-cocida', base: 150, min: 80, max: 280, step: 10, role: 'p', required: true },
      { foodId: 'pasta-cocida', base: 170, min: 80, max: 340, step: 10, role: 'c', required: true },
      { foodId: 'espinaca', base: 60, min: 30, max: 120, step: 10, role: 'v', required: false },
      { foodId: 'queso-mozzarella', base: 30, min: 15, max: 70, step: 5, role: 'f', required: false }
    ],
    steps: [
      'Saltea el pollo en cubos con ajo, pimienta y un chorrito de agua de cocción de la pasta.',
      'Agrega la espinaca fresca para que se suavice y mezcla la pasta cocida.',
      'Apaga el fuego e integra la mozzarella rallada para dar cremosidad.'
    ]
  },
  {
    id: 'pescado-camote-ensalada',
    title: 'Filete de Pescado con Camote y Ensalada',
    mealType: 'cena',
    timeMin: 18,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'tilapia-merluza', base: 180, min: 100, max: 320, step: 10, role: 'p', required: true },
      { foodId: 'camote-cocido', base: 180, min: 80, max: 360, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 65, min: 20, max: 130, step: 5, role: 'f', required: false },
      { foodId: 'lechuga', base: 70, min: 40, max: 140, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Sazona el pescado con limón, ajo y sal, y cocínalo a la plancha 3–4 min por lado.',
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
      'Corta en diagonal y disfruta al instante.'
    ]
  },
  {
    id: 'batido-whey-avena-platano',
    title: 'Batido Post-Entreno de Whey, Avena y Plátano',
    mealType: 'snack',
    timeMin: 4,
    difficulty: 'Muy fácil',
    ingredients: [
      { foodId: 'whey-protein', base: 30, min: 20, max: 60, step: 5, role: 'p', required: true },
      { foodId: 'platano-seda', base: 120, min: 60, max: 200, step: 10, role: 'c', required: true },
      { foodId: 'avena-cruda', base: 40, min: 0, max: 100, step: 5, role: 'c', required: false },
      { foodId: 'leche-entera', base: 240, min: 150, max: 350, step: 30, role: 'f', required: false }
    ],
    steps: [
      'Coloca la leche fría (o agua con hielo), el plátano troceado, la avena y el scoop de Whey en la licuadora.',
      'Licúa 30–40 segundos hasta que quede suave y espumoso.',
      'Sirve frío inmediatamente después de entrenar o como merienda.'
    ]
  },
  {
    id: 'parfait-yogurt-manzana-almendras',
    title: 'Parfait de Yogurt Griego, Manzana y Almendras',
    mealType: 'snack',
    timeMin: 5,
    difficulty: 'Muy fácil',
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
    ingredients: [
      { foodId: 'atun-agua', base: 120, min: 60, max: 240, step: 10, role: 'p', required: true },
      { foodId: 'tortilla-trigo', base: 65, min: 45, max: 130, step: 15, role: 'c', required: true },
      { foodId: 'palta-aguacate', base: 60, min: 20, max: 120, step: 5, role: 'f', required: false },
      { foodId: 'lechuga', base: 40, min: 20, max: 80, step: 10, role: 'v', required: false }
    ],
    steps: [
      'Mezcla el atún escurrido con la palta machacada, sal, pimienta y jugo de limón.',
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
    ingredients: [
      { foodId: 'pan-integral-molde', base: 56, min: 28, max: 140, step: 28, role: 'c', required: true },
      { foodId: 'mantequilla-mani', base: 24, min: 10, max: 50, step: 4, role: 'f', required: true },
      { foodId: 'platano-seda', base: 100, min: 50, max: 180, step: 10, role: 'c', required: true },
      { foodId: 'semillas-chia', base: 8, min: 0, max: 20, step: 4, role: 'f', required: false }
    ],
    steps: [
      'Tuesta el pan integral hasta que quede crocante.',
      'Unta la mantequilla de maní de manera uniforme y coloca rodajas de plátano encima.',
      'Espolvorea chía o canela para un snack lleno de energía.'
    ]
  }
];

function buildFoodMap(customFoods = []) {
  const map = new Map();
  for (const f of FOODS_DB) map.set(f.id, f);
  for (const f of customFoods) map.set(f.id, f);
  return map;
}

/**
 * Resuelve texto libre separado por comas o saltos de línea a IDs de alimentos reales.
 */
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

/**
 * Optimiza los gramos de cada ingrediente de una receta para acercarse lo más posible
 * al objetivo de calorías, proteínas, carbohidratos y grasas.
 */
function optimizeRecipe(recipe, target, pantrySet, foodMap) {
  // Usar todos los ingredientes requeridos + opcionales que el usuario sí tiene en despensa
  const activeSpecs = recipe.ingredients.filter(ing => {
    if (!foodMap.has(ing.foodId)) return false;
    return ing.required || pantrySet.has(ing.foodId);
  });

  if (activeSpecs.length === 0) return null;

  // Escala inicial proporcional a calorías
  const baseItems = activeSpecs.map(s => ({ ...s, grams: s.base }));
  const baseTotals = sumIngredients(baseItems, foodMap);
  const ratio = baseTotals.kcal > 0 ? Math.max(0.45, Math.min(2.1, target.kcal / baseTotals.kcal)) : 1;

  const working = activeSpecs.map(s => ({
    ...s,
    grams: snapToStep(s.base * ratio, s.step, s.min, s.max)
  }));

  // Coordinate descent acotado (24 pasadas)
  let bestLoss = macroLoss(sumIngredients(working, foodMap), target);
  for (let iter = 0; iter < 24; iter++) {
    let improved = false;
    for (let i = 0; i < working.length; i++) {
      const spec = working[i];
      if (spec.role === 'v') continue; // No distorsionar verduras a cantidades irreales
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
    isCustomBuilt: !!recipe.isCustomBuilt,
    items: finalItems,
    totals,
    missingFoods,
    pantryMatchPct,
    macroFitPct,
    steps: recipe.steps
  };
}

/**
 * Genera un "Plato a Medida" 100% con los insumos exactos del usuario si combinó alimentos
 * que no están en una receta fija (o como opción ultra-precisa para cerrar sus macros).
 */
function buildDynamicRecipe(pantryIds, target, foodMap, mealType = 'almuerzo') {
  const foods = pantryIds.map(id => foodMap.get(id)).filter(Boolean);
  if (foods.length < 2) return null;

  // Clasificar insumos disponibles por macro dominante
  const proteins = foods.filter(f => f.p >= 10 && f.p * 4 >= f.kcal * 0.28).sort((a, b) => b.p - a.p);
  const carbs = foods.filter(f => f.c >= 14 && f.c * 4 >= f.kcal * 0.42 && !proteins.includes(f)).sort((a, b) => b.c - a.c);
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

  const cItem = carbs.find(x => x.id !== pItem?.id);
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
    picked.push({ foodId: vItem.id, base: 100, min: 60, max: 180, step: 10, role: 'v', required: true });
  }

  if (picked.length < 2) return null;

  const shortName = f => f.name.split('(')[0].split('/')[0].trim();
  const titleParts = picked.slice(0, 3).map(x => shortName(foodMap.get(x.foodId)));

  const synthetic = {
    id: `custom-plate-${picked.map(x => x.foodId).join('-')}`,
    title: `Plato a medida: ${titleParts.join(' + ')}`,
    mealType,
    timeMin: 15,
    difficulty: 'Muy fácil',
    isCustomBuilt: true,
    ingredients: picked,
    steps: [
      `Prepara ${shortName(foodMap.get(picked[0].foodId))} a la plancha, al horno o cocido con tus especias favoritas (sal, pimienta, ajo o limón).`,
      cItem ? `Acompaña con la porción exacta de ${shortName(cItem)} para cuadrar tus carbohidratos del objetivo.` : 'Combina los ingredientes en un plato o bowl amplio.',
      fItem ? `Agrega ${shortName(fItem)} al final para completar las grasas saludables y potenciar el sabor.` : 'Sirve caliente o fresco según prefieras y ajusta condimentos al gusto.'
    ]
  };

  return optimizeRecipe(synthetic, target, new Set(pantryIds), foodMap);
}

/**
 * Arma un plan multi-comida (2 o 3 recetas) cuando el objetivo restante es alto (>850 kcal)
 * o cuando el usuario elige "Día completo", cerrando el 90-100% de los macros diarios.
 */
function buildMultiMealPlan(pantryIds, target, foodMap, mode, loggedMeals = []) {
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

    // Candidatos que coincidan 100% con despensa para este momento
    const candidates = CURATED_RECIPES
      .filter(r => !usedIds.has(r.id))
      .map(r => optimizeRecipe(r, slotTarget, pantrySet, foodMap))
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
      picked = buildDynamicRecipe(pantryIds, slotTarget, foodMap, slot.mealType);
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

/**
 * Punto de entrada principal: genera recetas escaladas + plan combinado según
 * la despensa del usuario y sus macros objetivo.
 */
export function generateRecipesForPantry({
  pantryIds = [],
  target = { kcal: 650, p: 45, c: 65, f: 20 },
  mealFilter = 'all',
  mode = 'remaining', // 'remaining' | 'full-day' | 'single-meal'
  loggedMeals = [],
  customFoods = []
}) {
  const foodMap = buildFoodMap(customFoods);
  const pantrySet = new Set(pantryIds);

  if (pantryIds.length === 0) {
    return { plan: null, recipes: [] };
  }

  // Para tarjetas individuales, si el objetivo es un día completo (>1100 kcal),
  // apuntar cada receta individual a 1 comida balanceada (~40% del objetivo)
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
    if (mealFilter !== 'all') {
      if (mealFilter === 'principal') {
        if (recipe.mealType !== 'almuerzo' && recipe.mealType !== 'cena') continue;
      } else if (recipe.mealType !== mealFilter) {
        continue;
      }
    }

    const optimized = optimizeRecipe(recipe, singleTarget, pantrySet, foodMap);
    if (!optimized) continue;

    // Mostrar recetas donde tienes todos los requeridos o te falta como máximo 1 insumo
    if (optimized.missingFoods.length <= 1) {
      scored.push(optimized);
    }
  }

  // Ordenar: 100% tus insumos primero, luego mayor ajuste a macros
  scored.sort((a, b) => {
    if (a.missingFoods.length !== b.missingFoods.length) {
      return a.missingFoods.length - b.missingFoods.length;
    }
    return b.macroFitPct - a.macroFitPct;
  });

  // Agregar plato a medida exacto si no hay al menos 2 recetas 100% completas o si encaja mejor
  const exactMatches = scored.filter(r => r.missingFoods.length === 0);
  if (exactMatches.length < 2) {
    const dynMeal = mealFilter === 'desayuno' || mealFilter === 'snack' ? mealFilter : 'almuerzo';
    const dynamicDish = buildDynamicRecipe(pantryIds, singleTarget, foodMap, dynMeal);
    if (dynamicDish) {
      scored.unshift(dynamicDish);
    }
  }

  const plan = mealFilter === 'all'
    ? buildMultiMealPlan(pantryIds, target, foodMap, mode, loggedMeals)
    : null;

  return {
    plan,
    singleTarget,
    recipes: scored.slice(0, 8)
  };
}
