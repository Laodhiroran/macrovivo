/**
 * Base de datos nutricional curada (valores por cada 100 g o 100 ml).
 * Referencias: USDA FoodData Central & Tablas Peruanas de Composición de Alimentos (CENAN).
 * Campos: id, name, cat, aliases[], kcal, p (proteína g), c (carbohidratos g), f (grasas g),
 *         fiber (fibra g), sugar (azúcar g), liquid (bool), units: [{ label, g }]
 */

export const FOOD_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'proteinas', label: 'Proteínas' },
  { id: 'carbohidratos', label: 'Carbohidratos' },
  { id: 'frutas', label: 'Frutas' },
  { id: 'verduras', label: 'Verduras' },
  { id: 'grasas', label: 'Grasas saludables' },
  { id: 'lacteos', label: 'Lácteos y huevos' },
  { id: 'platos', label: 'Platos preparados' },
  { id: 'bebidas', label: 'Bebidas y suples' },
  { id: 'snacks', label: 'Snacks y otros' }
];

export const FOODS_DB = [
  // ======================== PROTEÍNAS ========================
  {
    id: 'pechuga-pollo-cocida',
    name: 'Pechuga de pollo (cocida / a la plancha)',
    cat: 'proteinas',
    aliases: ['pechuga de pollo', 'pollo', 'pechuga', 'pollo a la plancha', 'chicken breast', 'pollo sancochado', 'filete de pollo'],
    kcal: 165, p: 31.0, c: 0.0, f: 3.6, fiber: 0, sugar: 0,
    units: [{ label: 'filete mediano', g: 150 }, { label: 'porción', g: 120 }, { label: 'taza desmenuzada', g: 140 }]
  },
  {
    id: 'pechuga-pollo-cruda',
    name: 'Pechuga de pollo (cruda)',
    cat: 'proteinas',
    aliases: ['pollo crudo', 'pechuga cruda', 'raw chicken breast'],
    kcal: 120, p: 22.5, c: 0.0, f: 2.6, fiber: 0, sugar: 0,
    units: [{ label: 'filete mediano', g: 180 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'muslo-pollo-cocido',
    name: 'Muslo / pierna de pollo sin piel (cocido)',
    cat: 'proteinas',
    aliases: ['pierna de pollo', 'encuentro de pollo', 'chicken thigh', 'pollo muslo'],
    kcal: 179, p: 24.8, c: 0.0, f: 8.2, fiber: 0, sugar: 0,
    units: [{ label: 'pieza mediana', g: 115 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'pechuga-pavo',
    name: 'Pechuga de pavo (cocida)',
    cat: 'proteinas',
    aliases: ['pavo', 'turkey breast', 'filete de pavo'],
    kcal: 147, p: 30.1, c: 0.0, f: 2.1, fiber: 0, sugar: 0,
    units: [{ label: 'filete', g: 150 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'jamon-pavo',
    name: 'Jamón de pavo / pechuga de pavo en tajadas',
    cat: 'proteinas',
    aliases: ['jamonada de pavo', 'pavo en lonchas', 'turkey ham', 'jamon de pavita'],
    kcal: 104, p: 17.5, c: 2.5, f: 2.2, fiber: 0, sugar: 1.5,
    units: [{ label: 'tajada', g: 25 }, { label: 'porción (3 tajadas)', g: 75 }]
  },
  {
    id: 'carne-res-magra',
    name: 'Carne de res magra / lomo fino (cocida)',
    cat: 'proteinas',
    aliases: ['carne', 'res', 'bistec', 'lomo', 'ternera', 'beef', 'steak', 'churrasco magro'],
    kcal: 187, p: 27.4, c: 0.0, f: 7.7, fiber: 0, sugar: 0,
    units: [{ label: 'bistec mediano', g: 150 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'carne-molida-90',
    name: 'Carne molida de res 90% magra (cocida)',
    cat: 'proteinas',
    aliases: ['carne picada', 'ground beef', 'molida magra'],
    kcal: 217, p: 26.1, c: 0.0, f: 11.7, fiber: 0, sugar: 0,
    units: [{ label: 'porción', g: 120 }, { label: 'taza', g: 150 }]
  },
  {
    id: 'carne-molida-80',
    name: 'Carne molida de res 80/20 (cocida)',
    cat: 'proteinas',
    aliases: ['carne molida normal', 'hamburguesa carne', 'ground beef 80/20'],
    kcal: 254, p: 25.6, c: 0.0, f: 16.0, fiber: 0, sugar: 0,
    units: [{ label: 'medallón', g: 115 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'lomo-cerdo',
    name: 'Lomo de cerdo magro (cocido)',
    cat: 'proteinas',
    aliases: ['cerdo', 'chancho', 'chuleta magra', 'pork loin'],
    kcal: 195, p: 27.3, c: 0.0, f: 8.6, fiber: 0, sugar: 0,
    units: [{ label: 'chuleta mediana', g: 140 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'tocino',
    name: 'Tocino / bacon (frito o crocante)',
    cat: 'proteinas',
    aliases: ['bacon', 'panceta', 'tocineta'],
    kcal: 541, p: 37.0, c: 1.4, f: 41.8, fiber: 0, sugar: 0,
    units: [{ label: 'tira', g: 12 }, { label: 'porción (3 tiras)', g: 36 }]
  },
  {
    id: 'atun-agua',
    name: 'Atún en agua (escurrido)',
    cat: 'proteinas',
    aliases: ['atun', 'lata de atun', 'tuna', 'filete de atun en agua'],
    kcal: 116, p: 25.5, c: 0.0, f: 0.8, fiber: 0, sugar: 0,
    units: [{ label: 'lata escurrida', g: 120 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'atun-aceite',
    name: 'Atún en aceite vegetal (escurrido)',
    cat: 'proteinas',
    aliases: ['atun en aceite', 'tuna in oil'],
    kcal: 198, p: 29.1, c: 0.0, f: 8.2, fiber: 0, sugar: 0,
    units: [{ label: 'lata escurrida', g: 120 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'salmon-cocido',
    name: 'Salmón (al horno o plancha)',
    cat: 'proteinas',
    aliases: ['salmon', 'filete de salmon'],
    kcal: 206, p: 22.1, c: 0.0, f: 12.4, fiber: 0, sugar: 0,
    units: [{ label: 'filete mediano', g: 150 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'tilapia-merluza',
    name: 'Pescado blanco (tilapia / merluza / perico)',
    cat: 'proteinas',
    aliases: ['pescado', 'tilapia', 'merluza', 'perico', 'lenguado', 'corvina', 'white fish', 'filete de pescado'],
    kcal: 128, p: 26.2, c: 0.0, f: 2.7, fiber: 0, sugar: 0,
    units: [{ label: 'filete mediano', g: 150 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'bonito-jurel',
    name: 'Bonito / Jurel / Caballa (cocido)',
    cat: 'proteinas',
    aliases: ['bonito', 'jurel', 'caballa', 'pescado azul', 'mackerel'],
    kcal: 189, p: 24.5, c: 0.0, f: 9.4, fiber: 0, sugar: 0,
    units: [{ label: 'filete mediano', g: 150 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'trucha',
    name: 'Trucha (a la plancha o al horno)',
    cat: 'proteinas',
    aliases: ['trout', 'trucha arcoiris'],
    kcal: 168, p: 23.8, c: 0.0, f: 7.2, fiber: 0, sugar: 0,
    units: [{ label: 'filete', g: 150 }]
  },
  {
    id: 'langostinos',
    name: 'Langostinos / Camarones (cocidos)',
    cat: 'proteinas',
    aliases: ['camarones', 'shrimp', 'gambas', 'mariscos'],
    kcal: 99, p: 24.0, c: 0.2, f: 0.3, fiber: 0, sugar: 0,
    units: [{ label: 'porción', g: 100 }, { label: 'taza', g: 120 }]
  },
  {
    id: 'sardinas-lata',
    name: 'Sardinas en salsa de tomate o aceite (escurridas)',
    cat: 'proteinas',
    aliases: ['sardina', 'sardines'],
    kcal: 208, p: 24.6, c: 0.0, f: 11.5, fiber: 0, sugar: 0,
    units: [{ label: 'lata escurrida', g: 92 }]
  },
  {
    id: 'higado-res',
    name: 'Hígado de res (cocido)',
    cat: 'proteinas',
    aliases: ['higado', 'beef liver'],
    kcal: 175, p: 26.5, c: 5.1, f: 4.7, fiber: 0, sugar: 0,
    units: [{ label: 'filete', g: 100 }]
  },
  {
    id: 'sangrecita',
    name: 'Sangrecita de pollo (cocida)',
    cat: 'proteinas',
    aliases: ['sangre de pollo', 'sangrecita peruana'],
    kcal: 85, p: 16.0, c: 1.0, f: 1.5, fiber: 0, sugar: 0,
    units: [{ label: 'porción', g: 100 }, { label: 'cucharada', g: 20 }]
  },
  {
    id: 'conserva-caballa',
    name: 'Filete de caballa / jurel en lata (escurrido)',
    cat: 'proteinas',
    aliases: ['caballa en lata', 'filete de caballa', 'conserva de pescado', 'jurel en lata'],
    kcal: 182, p: 23.2, c: 0.0, f: 9.6, fiber: 0, sugar: 0,
    units: [{ label: 'lata escurrida', g: 120 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'pota-calamar',
    name: 'Pota / Calamar (cocido)',
    cat: 'proteinas',
    aliases: ['pota', 'calamar', 'squid', 'chicharron de pota sin empanizar'],
    kcal: 92, p: 15.6, c: 3.1, f: 1.4, fiber: 0, sugar: 0,
    units: [{ label: 'porción', g: 150 }, { label: 'taza', g: 140 }]
  },
  {
    id: 'anchoveta-pejerrey',
    name: 'Anchoveta / Pejerrey (cocido o en conserva)',
    cat: 'proteinas',
    aliases: ['anchoveta', 'pejerrey', 'anchovies', 'pescado chico'],
    kcal: 190, p: 24.0, c: 0.0, f: 10.0, fiber: 0, sugar: 0,
    units: [{ label: 'porción', g: 100 }, { label: 'lata escurrida', g: 95 }]
  },
  {
    id: 'mollejitas-pollo',
    name: 'Mollejitas de pollo (cocidas)',
    cat: 'proteinas',
    aliases: ['mollejitas', 'molleja', 'chicken gizzard'],
    kcal: 154, p: 30.4, c: 0.0, f: 2.7, fiber: 0, sugar: 0,
    units: [{ label: 'porción', g: 120 }]
  },
  {
    id: 'salchicha-pavo',
    name: 'Salchicha / Hot dog de pavo o pollo',
    cat: 'proteinas',
    aliases: ['hot dog pavo', 'salchicha pollo', 'frankfurter pavo'],
    kcal: 148, p: 13.5, c: 3.5, f: 8.8, fiber: 0, sugar: 1.5,
    units: [{ label: 'unidad', g: 45 }, { label: '2 unidades', g: 90 }]
  },
  {
    id: 'tofu-firme',
    name: 'Tofu firme',
    cat: 'proteinas',
    aliases: ['tofu', 'queso de soya', 'soja'],
    kcal: 144, p: 15.8, c: 2.8, f: 8.7, fiber: 2.3, sugar: 0.7,
    units: [{ label: 'porción', g: 100 }, { label: 'bloque medio', g: 150 }]
  },
  {
    id: 'tempeh',
    name: 'Tempeh',
    cat: 'proteinas',
    aliases: ['soya fermentada'],
    kcal: 192, p: 20.3, c: 7.6, f: 10.8, fiber: 5.0, sugar: 0,
    units: [{ label: 'porción', g: 100 }]
  },
  {
    id: 'seitan',
    name: 'Seitán',
    cat: 'proteinas',
    aliases: ['proteina de trigo', 'gluten'],
    kcal: 148, p: 25.0, c: 6.0, f: 2.0, fiber: 1.0, sugar: 0.5,
    units: [{ label: 'porción', g: 100 }]
  },
  {
    id: 'soya-texturizada',
    name: 'Carne de soya / soya texturizada (seca)',
    cat: 'proteinas',
    aliases: ['soja texturizada', 'tvp', 'proteina vegetal'],
    kcal: 336, p: 51.0, c: 30.0, f: 1.2, fiber: 17.5, sugar: 5.0,
    units: [{ label: 'porción seca', g: 40 }, { label: 'taza seca', g: 70 }]
  },
  {
    id: 'tarwi-chocho',
    name: 'Tarwi / Chocho (cocido)',
    cat: 'proteinas',
    aliases: ['chocho', 'lupino', 'altramuz'],
    kcal: 151, p: 17.3, c: 8.2, f: 6.0, fiber: 4.5, sugar: 0.5,
    units: [{ label: 'taza', g: 150 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'edamame',
    name: 'Edamame cocido (sin vaina)',
    cat: 'proteinas',
    aliases: ['soya verde', 'frijol de soya'],
    kcal: 121, p: 11.9, c: 8.9, f: 5.2, fiber: 5.2, sugar: 2.2,
    units: [{ label: 'taza', g: 155 }]
  },

  // ======================== LÁCTEOS Y HUEVOS ========================
  {
    id: 'huevo-entero',
    name: 'Huevo de gallina entero (cocido / duro)',
    cat: 'lacteos',
    aliases: ['huevo', 'huevos', 'egg', 'eggs', 'huevo sancochado', 'huevo duro', 'huevo revuelto'],
    kcal: 143, p: 12.6, c: 0.7, f: 9.5, fiber: 0, sugar: 0.4,
    units: [{ label: 'unidad grande', g: 55 }, { label: 'unidad mediana', g: 50 }, { label: '2 huevos', g: 110 }]
  },
  {
    id: 'huevo-frito',
    name: 'Huevo frito (con poco aceite)',
    cat: 'lacteos',
    aliases: ['huevos fritos', 'fried egg'],
    kcal: 196, p: 13.6, c: 0.8, f: 14.8, fiber: 0, sugar: 0.4,
    units: [{ label: 'unidad', g: 50 }]
  },
  {
    id: 'clara-huevo',
    name: 'Clara de huevo',
    cat: 'lacteos',
    aliases: ['claras', 'egg white', 'egg whites'],
    kcal: 52, p: 10.9, c: 0.7, f: 0.2, fiber: 0, sugar: 0.7,
    units: [{ label: 'unidad (1 clara)', g: 33 }, { label: 'taza', g: 240 }]
  },
  {
    id: 'leche-entera',
    name: 'Leche entera fluida',
    cat: 'lacteos',
    aliases: ['leche', 'milk', 'whole milk', 'leche fresca'],
    kcal: 61, p: 3.2, c: 4.8, f: 3.3, fiber: 0, sugar: 5.0, liquid: true,
    units: [{ label: 'vaso (240 ml)', g: 240 }, { label: 'taza', g: 240 }]
  },
  {
    id: 'leche-descremada',
    name: 'Leche descremada / light',
    cat: 'lacteos',
    aliases: ['leche desnatada', 'leche light', 'skim milk', 'leche sin grasa'],
    kcal: 34, p: 3.4, c: 5.0, f: 0.1, fiber: 0, sugar: 5.0, liquid: true,
    units: [{ label: 'vaso (240 ml)', g: 240 }]
  },
  {
    id: 'leche-evaporada',
    name: 'Leche evaporada entera (tarro)',
    cat: 'lacteos',
    aliases: ['leche gloria', 'leche de tarro', 'evaporated milk', 'leche ideal'],
    kcal: 135, p: 6.8, c: 10.0, f: 7.6, fiber: 0, sugar: 10.0, liquid: true,
    units: [{ label: 'taza diluida (100 ml pura)', g: 100 }, { label: 'cucharada', g: 15 }, { label: 'tarro grande', g: 400 }]
  },
  {
    id: 'leche-almendras',
    name: 'Bebida / leche de almendras sin azúcar',
    cat: 'lacteos',
    aliases: ['leche almendra', 'almond milk'],
    kcal: 15, p: 0.6, c: 0.6, f: 1.1, fiber: 0.2, sugar: 0.0, liquid: true,
    units: [{ label: 'vaso (240 ml)', g: 240 }]
  },
  {
    id: 'leche-soya',
    name: 'Bebida / leche de soya sin azúcar',
    cat: 'lacteos',
    aliases: ['leche de soja', 'soy milk'],
    kcal: 33, p: 3.3, c: 1.6, f: 1.6, fiber: 0.5, sugar: 0.5, liquid: true,
    units: [{ label: 'vaso (240 ml)', g: 240 }]
  },
  {
    id: 'leche-sin-lactosa',
    name: 'Leche deslactosada semidescremada',
    cat: 'lacteos',
    aliases: ['leche sin lactosa', 'lactose free milk', 'leche light sin lactosa'],
    kcal: 46, p: 3.3, c: 4.8, f: 1.5, fiber: 0, sugar: 4.8, liquid: true,
    units: [{ label: 'vaso (240 ml)', g: 240 }]
  },
  {
    id: 'yogurt-vegetal-soya',
    name: 'Yogurt vegetal de soya / coco sin azúcar',
    cat: 'lacteos',
    aliases: ['yogur vegano', 'yogurt de soya', 'yogurt vegetal', 'soy yogurt'],
    kcal: 54, p: 4.0, c: 3.2, f: 2.6, fiber: 0.6, sugar: 1.8,
    units: [{ label: 'envase individual', g: 150 }, { label: 'taza', g: 200 }]
  },
  {
    id: 'yogurt-griego-natural',
    name: 'Yogurt griego natural (sin azúcar)',
    cat: 'lacteos',
    aliases: ['yogur griego', 'greek yogurt', 'yogurt natural'],
    kcal: 73, p: 10.0, c: 3.8, f: 1.9, fiber: 0, sugar: 3.6,
    units: [{ label: 'envase individual', g: 150 }, { label: 'taza', g: 200 }, { label: 'cucharada', g: 20 }]
  },
  {
    id: 'yogurt-griego-0',
    name: 'Yogurt griego 0% grasa sin azúcar',
    cat: 'lacteos',
    aliases: ['yogur griego light', 'greek yogurt 0%', 'skyr'],
    kcal: 59, p: 10.3, c: 3.6, f: 0.4, fiber: 0, sugar: 3.2,
    units: [{ label: 'envase individual', g: 150 }, { label: 'taza', g: 200 }]
  },
  {
    id: 'yogurt-frutado',
    name: 'Yogurt bebible / frutado regular',
    cat: 'lacteos',
    aliases: ['yogurt', 'yogur', 'yogurt fresa', 'yogurt vainilla'],
    kcal: 86, p: 3.2, c: 14.2, f: 1.8, fiber: 0, sugar: 12.5, liquid: true,
    units: [{ label: 'vaso (200 ml)', g: 200 }, { label: 'botella chica', g: 180 }]
  },
  {
    id: 'queso-fresco',
    name: 'Queso fresco',
    cat: 'lacteos',
    aliases: ['queso blanco', 'queso serrano', 'fresh cheese'],
    kcal: 240, p: 17.5, c: 2.5, f: 18.0, fiber: 0, sugar: 1.0,
    units: [{ label: 'tajada', g: 30 }, { label: 'porción', g: 50 }]
  },
  {
    id: 'queso-fresco-light',
    name: 'Queso fresco light / bajo en grasa',
    cat: 'lacteos',
    aliases: ['queso light', 'queso diet', 'queso descremado'],
    kcal: 158, p: 19.5, c: 3.0, f: 7.5, fiber: 0, sugar: 1.5,
    units: [{ label: 'tajada', g: 30 }, { label: 'porción', g: 50 }]
  },
  {
    id: 'queso-mozzarella',
    name: 'Queso mozzarella',
    cat: 'lacteos',
    aliases: ['mozzarella', 'mozarella', 'queso pizza'],
    kcal: 280, p: 22.2, c: 2.2, f: 20.0, fiber: 0, sugar: 1.0,
    units: [{ label: 'tajada', g: 28 }, { label: 'taza rallada', g: 112 }]
  },
  {
    id: 'queso-edam-gouda',
    name: 'Queso Edam / Gouda',
    cat: 'lacteos',
    aliases: ['queso edam', 'queso gouda', 'queso amarillo', 'queso sandwich'],
    kcal: 356, p: 25.0, c: 1.4, f: 27.8, fiber: 0, sugar: 1.4,
    units: [{ label: 'tajada', g: 25 }]
  },
  {
    id: 'queso-cheddar',
    name: 'Queso cheddar',
    cat: 'lacteos',
    aliases: ['cheddar'],
    kcal: 403, p: 24.9, c: 1.3, f: 33.1, fiber: 0, sugar: 0.5,
    units: [{ label: 'tajada', g: 28 }]
  },
  {
    id: 'queso-parmesano',
    name: 'Queso parmesano rallado',
    cat: 'lacteos',
    aliases: ['parmesano', 'parmesan'],
    kcal: 420, p: 38.0, c: 3.2, f: 28.0, fiber: 0, sugar: 0.8,
    units: [{ label: 'cucharada', g: 8 }, { label: 'porción', g: 20 }]
  },
  {
    id: 'queso-cottage',
    name: 'Queso cottage (bajo en grasa)',
    cat: 'lacteos',
    aliases: ['cottage', 'requeson'],
    kcal: 82, p: 11.1, c: 3.4, f: 2.3, fiber: 0, sugar: 2.7,
    units: [{ label: 'media taza', g: 113 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'queso-ricotta',
    name: 'Queso ricotta semidescremado',
    cat: 'lacteos',
    aliases: ['ricota', 'ricotta'],
    kcal: 138, p: 11.4, c: 5.1, f: 7.9, fiber: 0, sugar: 0.3,
    units: [{ label: 'cucharada', g: 20 }, { label: 'porción', g: 60 }]
  },
  {
    id: 'queso-crema',
    name: 'Queso crema (tipo Philadelphia)',
    cat: 'lacteos',
    aliases: ['philadelphia', 'cream cheese'],
    kcal: 342, p: 6.2, c: 4.1, f: 34.4, fiber: 0, sugar: 3.2,
    units: [{ label: 'cucharada', g: 15 }, { label: 'porción', g: 30 }]
  },

  // ======================== CARBOHIDRATOS ========================
  {
    id: 'arroz-blanco-cocido',
    name: 'Arroz blanco (cocido)',
    cat: 'carbohidratos',
    aliases: ['arroz blanco', 'arroz', 'white rice', 'arroz graneado', 'rice'],
    kcal: 130, p: 2.7, c: 28.2, f: 0.3, fiber: 0.4, sugar: 0.1,
    units: [{ label: 'taza cocida', g: 158 }, { label: 'porción', g: 150 }, { label: 'cucharada', g: 15 }]
  },
  {
    id: 'arroz-blanco-crudo',
    name: 'Arroz blanco (crudo / en seco)',
    cat: 'carbohidratos',
    aliases: ['arroz crudo', 'arroz seco', 'raw rice'],
    kcal: 365, p: 7.1, c: 80.0, f: 0.7, fiber: 1.3, sugar: 0.1,
    units: [{ label: 'porción seca', g: 75 }, { label: 'taza cruda', g: 185 }]
  },
  {
    id: 'arroz-integral-cocido',
    name: 'Arroz integral (cocido)',
    cat: 'carbohidratos',
    aliases: ['brown rice', 'arroz integral'],
    kcal: 123, p: 2.7, c: 25.6, f: 1.0, fiber: 1.6, sugar: 0.2,
    units: [{ label: 'taza cocida', g: 195 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'avena-cruda',
    name: 'Avena en hojuelas (cruda / seca)',
    cat: 'carbohidratos',
    aliases: ['avena', 'oats', 'oatmeal', 'quaker', 'hojuelas de avena'],
    kcal: 389, p: 16.9, c: 66.3, f: 6.9, fiber: 10.6, sugar: 1.0,
    units: [{ label: 'media taza', g: 45 }, { label: 'taza', g: 90 }, { label: 'cucharada', g: 10 }]
  },
  {
    id: 'avena-cocida',
    name: 'Avena cocida en agua',
    cat: 'carbohidratos',
    aliases: ['porridge', 'avena preparada', 'cooked oats'],
    kcal: 71, p: 2.5, c: 12.0, f: 1.5, fiber: 1.7, sugar: 0.3,
    units: [{ label: 'taza cocida', g: 234 }]
  },
  {
    id: 'quinua-cocida',
    name: 'Quinua / Quinoa (cocida)',
    cat: 'carbohidratos',
    aliases: ['quinoa', 'quinua'],
    kcal: 120, p: 4.4, c: 21.3, f: 1.9, fiber: 2.8, sugar: 0.9,
    units: [{ label: 'taza cocida', g: 185 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'quinua-cruda',
    name: 'Quinua / Quinoa (cruda)',
    cat: 'carbohidratos',
    aliases: ['quinoa cruda', 'quinua seca'],
    kcal: 368, p: 14.1, c: 64.2, f: 6.1, fiber: 7.0, sugar: 0,
    units: [{ label: 'porción seca', g: 60 }, { label: 'taza cruda', g: 170 }]
  },
  {
    id: 'kiwicha-cocida',
    name: 'Kiwicha / Amaranto (cocido)',
    cat: 'carbohidratos',
    aliases: ['amaranto', 'kiwicha'],
    kcal: 102, p: 3.8, c: 18.7, f: 1.6, fiber: 2.1, sugar: 0,
    units: [{ label: 'taza', g: 246 }]
  },
  {
    id: 'pasta-cocida',
    name: 'Pasta / Fideos blancos (cocidos)',
    cat: 'carbohidratos',
    aliases: ['fideos', 'tallarines', 'spaghetti', 'macarrones', 'pasta', 'espagueti'],
    kcal: 158, p: 5.8, c: 30.9, f: 0.9, fiber: 1.8, sugar: 0.6,
    units: [{ label: 'taza cocida', g: 140 }, { label: 'plato mediano', g: 200 }]
  },
  {
    id: 'pasta-cruda',
    name: 'Pasta / Fideos (crudos / en seco)',
    cat: 'carbohidratos',
    aliases: ['fideos crudos', 'pasta seca', 'raw pasta'],
    kcal: 371, p: 13.0, c: 74.7, f: 1.5, fiber: 3.2, sugar: 2.7,
    units: [{ label: 'porción seca', g: 80 }]
  },
  {
    id: 'pasta-integral-cocida',
    name: 'Pasta / Fideos integrales (cocidos)',
    cat: 'carbohidratos',
    aliases: ['fideos integrales', 'whole wheat pasta'],
    kcal: 149, p: 5.3, c: 30.2, f: 0.9, fiber: 3.9, sugar: 0.8,
    units: [{ label: 'taza cocida', g: 140 }, { label: 'plato mediano', g: 200 }]
  },
  {
    id: 'papa-sancochada',
    name: 'Papa blanca / amarilla (sancochada o al horno)',
    cat: 'carbohidratos',
    aliases: ['papa', 'patata', 'potato', 'papa amarilla', 'papa blanca', 'papa cocida'],
    kcal: 87, p: 1.9, c: 20.1, f: 0.1, fiber: 1.8, sugar: 0.9,
    units: [{ label: 'unidad mediana', g: 150 }, { label: 'unidad pequeña', g: 100 }]
  },
  {
    id: 'camote-cocido',
    name: 'Camote / Batata (sancochado o al horno)',
    cat: 'carbohidratos',
    aliases: ['camote', 'batata', 'boniato', 'sweet potato'],
    kcal: 90, p: 2.0, c: 20.7, f: 0.2, fiber: 3.3, sugar: 6.5,
    units: [{ label: 'unidad mediana', g: 150 }, { label: 'porción', g: 130 }]
  },
  {
    id: 'yuca-cocida',
    name: 'Yuca / Mandioca (sancochada)',
    cat: 'carbohidratos',
    aliases: ['yuca', 'mandioca', 'cassava'],
    kcal: 160, p: 1.4, c: 38.1, f: 0.3, fiber: 1.8, sugar: 1.7,
    units: [{ label: 'trozo mediano', g: 120 }]
  },
  {
    id: 'choclo-cocido',
    name: 'Choclo / Maíz desgranado (cocido)',
    cat: 'carbohidratos',
    aliases: ['choclo', 'elote', 'maiz', 'corn', 'mazorca'],
    kcal: 96, p: 3.4, c: 21.0, f: 1.5, fiber: 2.4, sugar: 4.5,
    units: [{ label: 'taza desgranada', g: 150 }, { label: 'unidad (mazorca)', g: 120 }]
  },
  {
    id: 'cancha-serrana',
    name: 'Cancha serrana / maíz chulpi tostado',
    cat: 'carbohidratos',
    aliases: ['canchita', 'maiz tostado', 'cancha'],
    kcal: 410, p: 8.5, c: 70.0, f: 11.0, fiber: 6.5, sugar: 1.0,
    units: [{ label: 'puñado', g: 30 }, { label: 'media taza', g: 50 }]
  },
  {
    id: 'pan-frances',
    name: 'Pan francés / marraqueta / ciabatta',
    cat: 'carbohidratos',
    aliases: ['pan', 'pan frances', 'ciabatta', 'baguette', 'bread', 'bolillo'],
    kcal: 274, p: 8.8, c: 55.6, f: 1.8, fiber: 2.4, sugar: 2.5,
    units: [{ label: 'unidad (pan francés)', g: 40 }, { label: 'ciabatta grande', g: 65 }]
  },
  {
    id: 'pan-integral-molde',
    name: 'Pan de molde integral',
    cat: 'carbohidratos',
    aliases: ['pan integral', 'pan bimbo integral', 'whole wheat bread', 'tostada integral'],
    kcal: 252, p: 12.4, c: 42.7, f: 3.5, fiber: 6.0, sugar: 4.3,
    units: [{ label: 'rebanada', g: 28 }, { label: '2 rebanadas', g: 56 }]
  },
  {
    id: 'pan-blanco-molde',
    name: 'Pan de molde blanco',
    cat: 'carbohidratos',
    aliases: ['pan blanco', 'pan bimbo blanco', 'white bread'],
    kcal: 266, p: 8.9, c: 49.4, f: 3.3, fiber: 2.7, sugar: 5.0,
    units: [{ label: 'rebanada', g: 25 }, { label: '2 rebanadas', g: 50 }]
  },
  {
    id: 'pan-pita',
    name: 'Pan pita integral',
    cat: 'carbohidratos',
    aliases: ['pita', 'pan arabe'],
    kcal: 262, p: 9.8, c: 55.0, f: 1.7, fiber: 6.1, sugar: 1.0,
    units: [{ label: 'unidad', g: 60 }]
  },
  {
    id: 'tortilla-trigo',
    name: 'Tortilla de trigo (wrap)',
    cat: 'carbohidratos',
    aliases: ['wrap', 'rapidita', 'tortilla harina', 'flour tortilla'],
    kcal: 304, p: 8.2, c: 50.4, f: 7.7, fiber: 3.3, sugar: 2.0,
    units: [{ label: 'unidad mediana', g: 45 }, { label: 'unidad grande (wrap)', g: 65 }]
  },
  {
    id: 'tortilla-maiz',
    name: 'Tortilla de maíz',
    cat: 'carbohidratos',
    aliases: ['tortilla mexicana', 'corn tortilla'],
    kcal: 218, p: 5.7, c: 44.6, f: 2.9, fiber: 6.3, sugar: 0.9,
    units: [{ label: 'unidad', g: 30 }]
  },
  {
    id: 'arepa',
    name: 'Arepa de maíz asada (sin relleno)',
    cat: 'carbohidratos',
    aliases: ['harina pan', 'arepa'],
    kcal: 218, p: 4.6, c: 44.0, f: 2.0, fiber: 3.2, sugar: 0.5,
    units: [{ label: 'unidad mediana', g: 120 }]
  },
  {
    id: 'galleta-arroz',
    name: 'Galleta de arroz inflado',
    cat: 'carbohidratos',
    aliases: ['tortita de arroz', 'rice cake', 'galletas de arroz'],
    kcal: 387, p: 8.2, c: 81.5, f: 2.8, fiber: 4.2, sugar: 0.9,
    units: [{ label: 'unidad', g: 9 }, { label: 'paquete (3 unid)', g: 27 }]
  },
  {
    id: 'granola',
    name: 'Granola clásica con miel',
    cat: 'carbohidratos',
    aliases: ['cereal granola'],
    kcal: 450, p: 10.5, c: 64.0, f: 17.5, fiber: 7.0, sugar: 19.0,
    units: [{ label: 'porción', g: 40 }, { label: 'media taza', g: 55 }, { label: 'cucharada', g: 12 }]
  },
  {
    id: 'lentejas-cocidas',
    name: 'Lentejas (cocidas)',
    cat: 'carbohidratos',
    aliases: ['lenteja', 'lentils', 'menestra'],
    kcal: 116, p: 9.0, c: 20.1, f: 0.4, fiber: 7.9, sugar: 1.8,
    units: [{ label: 'taza cocida', g: 198 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'garbanzos-cocidos',
    name: 'Garbanzos (cocidos)',
    cat: 'carbohidratos',
    aliases: ['garbanzo', 'chickpeas'],
    kcal: 164, p: 8.9, c: 27.4, f: 2.6, fiber: 7.6, sugar: 4.8,
    units: [{ label: 'taza cocida', g: 164 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'frijoles-cocidos',
    name: 'Frijoles / Frejoles (negros, canario, castilla cocidos)',
    cat: 'carbohidratos',
    aliases: ['frejol', 'frejoles', 'frijol', 'porotos', 'beans', 'alubias', 'frejol canario'],
    kcal: 132, p: 8.9, c: 23.7, f: 0.5, fiber: 8.7, sugar: 0.3,
    units: [{ label: 'taza cocida', g: 172 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'pallares-cocidos',
    name: 'Pallares (cocidos)',
    cat: 'carbohidratos',
    aliases: ['pallar', 'lima beans', 'habas grandes'],
    kcal: 115, p: 7.8, c: 20.9, f: 0.4, fiber: 7.0, sugar: 2.9,
    units: [{ label: 'taza cocida', g: 188 }]
  },
  {
    id: 'arvejas-cocidas',
    name: 'Arvejas / Guisantes verdes (cocidos)',
    cat: 'carbohidratos',
    aliases: ['arvejitas', 'guisantes', 'chicharos', 'peas'],
    kcal: 84, p: 5.4, c: 15.6, f: 0.2, fiber: 5.5, sugar: 5.9,
    units: [{ label: 'taza', g: 160 }]
  },
  {
    id: 'cuscus-cocido',
    name: 'Cuscús (cocido)',
    cat: 'carbohidratos',
    aliases: ['couscous'],
    kcal: 112, p: 3.8, c: 23.2, f: 0.2, fiber: 1.4, sugar: 0.1,
    units: [{ label: 'taza cocida', g: 157 }]
  },
  {
    id: 'habas-cocidas',
    name: 'Habas (frescas o secas cocidas)',
    cat: 'carbohidratos',
    aliases: ['haba', 'habas verdes', 'fava beans'],
    kcal: 110, p: 7.6, c: 19.6, f: 0.4, fiber: 5.4, sugar: 1.8,
    units: [{ label: 'taza cocida', g: 170 }, { label: 'porción', g: 120 }]
  },
  {
    id: 'trigo-mote',
    name: 'Trigo mote / Trigo pelado (cocido)',
    cat: 'carbohidratos',
    aliases: ['trigo', 'guiso de trigo', 'trigo cocido'],
    kcal: 128, p: 4.2, c: 27.5, f: 0.6, fiber: 3.8, sugar: 0.4,
    units: [{ label: 'taza cocida', g: 170 }, { label: 'porción', g: 150 }]
  },
  {
    id: 'maiz-mote',
    name: 'Mote de maíz (cocido)',
    cat: 'carbohidratos',
    aliases: ['mote', 'maiz pelado', 'hominy'],
    kcal: 118, p: 2.9, c: 25.0, f: 1.2, fiber: 2.8, sugar: 0.8,
    units: [{ label: 'taza cocida', g: 165 }]
  },
  {
    id: 'olluco-cocido',
    name: 'Olluco (cocido)',
    cat: 'carbohidratos',
    aliases: ['olluquito', 'ulluco'],
    kcal: 62, p: 1.1, c: 14.3, f: 0.1, fiber: 1.8, sugar: 1.5,
    units: [{ label: 'taza', g: 150 }]
  },
  {
    id: 'harina-avena',
    name: 'Harina de avena',
    cat: 'carbohidratos',
    aliases: ['oat flour', 'avena molida'],
    kcal: 389, p: 16.9, c: 66.3, f: 6.9, fiber: 10.6, sugar: 1.0,
    units: [{ label: 'media taza', g: 50 }, { label: 'cucharada', g: 10 }]
  },
  {
    id: 'pan-sin-gluten',
    name: 'Pan de molde sin gluten',
    cat: 'carbohidratos',
    aliases: ['pan gluten free', 'gluten free bread', 'pan celiaco'],
    kcal: 245, p: 4.8, c: 46.5, f: 4.5, fiber: 4.0, sugar: 3.5,
    units: [{ label: 'rebanada', g: 30 }, { label: '2 rebanadas', g: 60 }]
  },
  {
    id: 'fideos-arroz',
    name: 'Fideos de arroz (cocidos, sin gluten)',
    cat: 'carbohidratos',
    aliases: ['rice noodles', 'tallarines de arroz', 'fideos sin gluten'],
    kcal: 109, p: 1.8, c: 24.0, f: 0.2, fiber: 1.0, sugar: 0.1,
    units: [{ label: 'taza cocida', g: 175 }, { label: 'plato', g: 200 }]
  },
  {
    id: 'tostadas-integrales',
    name: 'Tostadas integrales / crackers integrales',
    cat: 'carbohidratos',
    aliases: ['tostadas', 'galletas integrales', 'whole grain crackers'],
    kcal: 395, p: 11.5, c: 72.0, f: 6.5, fiber: 8.5, sugar: 3.0,
    units: [{ label: 'porción (4 unid)', g: 30 }, { label: 'unidad', g: 8 }]
  },

  // ======================== FRUTAS ========================
  {
    id: 'platano-seda',
    name: 'Plátano de seda / Banana',
    cat: 'frutas',
    aliases: ['platano', 'banana', 'guineo', 'cambur', 'plátano'],
    kcal: 89, p: 1.1, c: 22.8, f: 0.3, fiber: 2.6, sugar: 12.2,
    units: [{ label: 'unidad mediana', g: 120 }, { label: 'unidad grande', g: 150 }]
  },
  {
    id: 'platano-maduro-sancochado',
    name: 'Plátano bellaco / macho (sancochado o al horno)',
    cat: 'frutas',
    aliases: ['platano maduro', 'platano verde', 'plantain', 'platano macho'],
    kcal: 116, p: 0.8, c: 31.2, f: 0.2, fiber: 2.3, sugar: 14.0,
    units: [{ label: 'mitad', g: 100 }, { label: 'unidad mediana', g: 200 }]
  },
  {
    id: 'manzana',
    name: 'Manzana (roja o verde, con cáscara)',
    cat: 'frutas',
    aliases: ['apple', 'manzana verde', 'manzana roja'],
    kcal: 52, p: 0.3, c: 13.8, f: 0.2, fiber: 2.4, sugar: 10.4,
    units: [{ label: 'unidad mediana', g: 180 }, { label: 'unidad pequeña', g: 140 }]
  },
  {
    id: 'naranja',
    name: 'Naranja',
    cat: 'frutas',
    aliases: ['orange'],
    kcal: 47, p: 0.9, c: 11.8, f: 0.1, fiber: 2.4, sugar: 9.4,
    units: [{ label: 'unidad mediana', g: 140 }]
  },
  {
    id: 'mandarina',
    name: 'Mandarina',
    cat: 'frutas',
    aliases: ['tangerine', 'clementina'],
    kcal: 53, p: 0.8, c: 13.3, f: 0.3, fiber: 1.8, sugar: 10.6,
    units: [{ label: 'unidad mediana', g: 90 }]
  },
  {
    id: 'fresas',
    name: 'Fresas / Frutillas',
    cat: 'frutas',
    aliases: ['fresa', 'frutilla', 'strawberries'],
    kcal: 32, p: 0.7, c: 7.7, f: 0.3, fiber: 2.0, sugar: 4.9,
    units: [{ label: 'taza entera', g: 150 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'arandanos',
    name: 'Arándanos (blueberries)',
    cat: 'frutas',
    aliases: ['blueberry', 'blueberries', 'arandano'],
    kcal: 57, p: 0.7, c: 14.5, f: 0.3, fiber: 2.4, sugar: 10.0,
    units: [{ label: 'taza', g: 148 }, { label: 'puñado', g: 50 }]
  },
  {
    id: 'mango',
    name: 'Mango',
    cat: 'frutas',
    aliases: ['mango edward', 'mango kent'],
    kcal: 60, p: 0.8, c: 15.0, f: 0.4, fiber: 1.6, sugar: 13.7,
    units: [{ label: 'taza en cubos', g: 165 }, { label: 'unidad mediana (pulpa)', g: 200 }]
  },
  {
    id: 'papaya',
    name: 'Papaya',
    cat: 'frutas',
    aliases: ['lechosa'],
    kcal: 43, p: 0.5, c: 10.8, f: 0.3, fiber: 1.7, sugar: 7.8,
    units: [{ label: 'taza en cubos', g: 145 }, { label: 'tajada grande', g: 200 }]
  },
  {
    id: 'pina',
    name: 'Piña / Ananá',
    cat: 'frutas',
    aliases: ['piña', 'anana', 'pineapple', 'pina golden'],
    kcal: 50, p: 0.5, c: 13.1, f: 0.1, fiber: 1.4, sugar: 9.9,
    units: [{ label: 'taza en trozos', g: 165 }, { label: 'rodaja', g: 85 }]
  },
  {
    id: 'sandia',
    name: 'Sandía',
    cat: 'frutas',
    aliases: ['watermelon', 'patilla'],
    kcal: 30, p: 0.6, c: 7.6, f: 0.2, fiber: 0.4, sugar: 6.2,
    units: [{ label: 'taza en cubos', g: 152 }, { label: 'tajada mediana', g: 280 }]
  },
  {
    id: 'melon',
    name: 'Melón',
    cat: 'frutas',
    aliases: ['cantaloupe'],
    kcal: 34, p: 0.8, c: 8.2, f: 0.2, fiber: 0.9, sugar: 7.9,
    units: [{ label: 'taza en cubos', g: 160 }]
  },
  {
    id: 'uvas',
    name: 'Uvas (verdes o rojas)',
    cat: 'frutas',
    aliases: ['uva', 'grapes'],
    kcal: 69, p: 0.7, c: 18.1, f: 0.2, fiber: 0.9, sugar: 15.5,
    units: [{ label: 'taza', g: 150 }, { label: 'racimo pequeño', g: 100 }]
  },
  {
    id: 'pera',
    name: 'Pera',
    cat: 'frutas',
    aliases: ['pear'],
    kcal: 57, p: 0.4, c: 15.2, f: 0.1, fiber: 3.1, sugar: 9.8,
    units: [{ label: 'unidad mediana', g: 178 }]
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    cat: 'frutas',
    aliases: ['kiwifruit'],
    kcal: 61, p: 1.1, c: 14.7, f: 0.5, fiber: 3.0, sugar: 9.0,
    units: [{ label: 'unidad mediana', g: 75 }]
  },
  {
    id: 'durazno',
    name: 'Durazno / Melocotón',
    cat: 'frutas',
    aliases: ['melocoton', 'peach', 'blanquillo'],
    kcal: 39, p: 0.9, c: 9.5, f: 0.3, fiber: 1.5, sugar: 8.4,
    units: [{ label: 'unidad mediana', g: 150 }]
  },
  {
    id: 'lucuma',
    name: 'Lúcuma (pulpa fresca)',
    cat: 'frutas',
    aliases: ['lucuma'],
    kcal: 99, p: 1.5, c: 25.0, f: 0.5, fiber: 1.3, sugar: 14.0,
    units: [{ label: 'unidad mediana (pulpa)', g: 100 }]
  },
  {
    id: 'chirimoya',
    name: 'Chirimoya',
    cat: 'frutas',
    aliases: ['cherimoya'],
    kcal: 75, p: 1.6, c: 17.7, f: 0.7, fiber: 3.0, sugar: 12.9,
    units: [{ label: 'media unidad (pulpa)', g: 150 }]
  },
  {
    id: 'tuna-fruta',
    name: 'Tuna (fruta)',
    cat: 'frutas',
    aliases: ['higo chumbo', 'prickly pear'],
    kcal: 41, p: 0.7, c: 9.6, f: 0.5, fiber: 3.6, sugar: 6.0,
    units: [{ label: 'unidad mediana', g: 100 }]
  },
  {
    id: 'maracuya',
    name: 'Maracuyá (pulpa)',
    cat: 'frutas',
    aliases: ['fruta de la pasion', 'passion fruit'],
    kcal: 97, p: 2.2, c: 23.4, f: 0.7, fiber: 10.4, sugar: 11.2,
    units: [{ label: 'unidad (pulpa)', g: 25 }]
  },
  {
    id: 'datiles',
    name: 'Dátiles secos',
    cat: 'frutas',
    aliases: ['datil', 'dates'],
    kcal: 277, p: 1.8, c: 75.0, f: 0.2, fiber: 6.7, sugar: 66.5,
    units: [{ label: 'unidad', g: 24 }]
  },
  {
    id: 'pasas',
    name: 'Pasas / Uvas pasas',
    cat: 'frutas',
    aliases: ['raisins'],
    kcal: 299, p: 3.1, c: 79.2, f: 0.5, fiber: 3.7, sugar: 59.2,
    units: [{ label: 'cucharada', g: 10 }, { label: 'puñado', g: 30 }]
  },

  // ======================== VERDURAS ========================
  {
    id: 'brocoli',
    name: 'Brócoli (cocido al vapor)',
    cat: 'verduras',
    aliases: ['broccoli', 'brocoli'],
    kcal: 35, p: 2.4, c: 7.2, f: 0.4, fiber: 3.3, sugar: 1.4,
    units: [{ label: 'taza', g: 156 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'espinaca',
    name: 'Espinaca fresca',
    cat: 'verduras',
    aliases: ['spinach', 'espinacas'],
    kcal: 23, p: 2.9, c: 3.6, f: 0.4, fiber: 2.2, sugar: 0.4,
    units: [{ label: 'taza cruda', g: 30 }, { label: 'porción cocida', g: 100 }]
  },
  {
    id: 'lechuga',
    name: 'Lechuga (romana / americana / orgánica)',
    cat: 'verduras',
    aliases: ['lettuce', 'ensalada verde'],
    kcal: 15, p: 1.4, c: 2.9, f: 0.2, fiber: 1.3, sugar: 0.8,
    units: [{ label: 'taza picada', g: 50 }, { label: 'plato de ensalada', g: 100 }]
  },
  {
    id: 'tomate',
    name: 'Tomate rojo',
    cat: 'verduras',
    aliases: ['jitomate', 'tomato', 'tomates'],
    kcal: 18, p: 0.9, c: 3.9, f: 0.2, fiber: 1.2, sugar: 2.6,
    units: [{ label: 'unidad mediana', g: 123 }]
  },
  {
    id: 'pepino',
    name: 'Pepino / Pepinillo fresco',
    cat: 'verduras',
    aliases: ['pepinillo', 'cucumber'],
    kcal: 15, p: 0.7, c: 3.6, f: 0.1, fiber: 0.5, sugar: 1.7,
    units: [{ label: 'taza en rodajas', g: 104 }, { label: 'unidad mediana', g: 200 }]
  },
  {
    id: 'zanahoria',
    name: 'Zanahoria',
    cat: 'verduras',
    aliases: ['carrot', 'zanahorias'],
    kcal: 41, p: 0.9, c: 9.6, f: 0.2, fiber: 2.8, sugar: 4.7,
    units: [{ label: 'unidad mediana', g: 61 }, { label: 'taza rallada', g: 110 }]
  },
  {
    id: 'cebolla',
    name: 'Cebolla (roja o blanca)',
    cat: 'verduras',
    aliases: ['onion', 'cebolla roja', 'cebolla morada'],
    kcal: 40, p: 1.1, c: 9.3, f: 0.1, fiber: 1.7, sugar: 4.2,
    units: [{ label: 'unidad mediana', g: 110 }, { label: 'media cebolla', g: 55 }]
  },
  {
    id: 'pimiento',
    name: 'Pimiento / Morrón (rojo, verde, amarillo)',
    cat: 'verduras',
    aliases: ['pimenton', 'morron', 'bell pepper'],
    kcal: 26, p: 1.0, c: 6.0, f: 0.3, fiber: 2.1, sugar: 4.2,
    units: [{ label: 'unidad mediana', g: 120 }]
  },
  {
    id: 'esparragos',
    name: 'Espárragos',
    cat: 'verduras',
    aliases: ['asparagus', 'esparrago'],
    kcal: 20, p: 2.2, c: 3.9, f: 0.1, fiber: 2.1, sugar: 1.9,
    units: [{ label: 'porción (6 tallos)', g: 100 }]
  },
  {
    id: 'champinones',
    name: 'Champiñones / Hongos frescos',
    cat: 'verduras',
    aliases: ['hongos', 'mushrooms', 'setas'],
    kcal: 22, p: 3.1, c: 3.3, f: 0.3, fiber: 1.0, sugar: 2.0,
    units: [{ label: 'taza laminados', g: 70 }]
  },
  {
    id: 'vainitas',
    name: 'Vainitas / Ejotes / Judías verdes',
    cat: 'verduras',
    aliases: ['ejotes', 'judias verdes', 'green beans', 'habichuelas'],
    kcal: 31, p: 1.8, c: 7.0, f: 0.2, fiber: 2.7, sugar: 3.3,
    units: [{ label: 'taza', g: 110 }]
  },
  {
    id: 'coliflor',
    name: 'Coliflor',
    cat: 'verduras',
    aliases: ['cauliflower'],
    kcal: 25, p: 1.9, c: 5.0, f: 0.3, fiber: 2.0, sugar: 1.9,
    units: [{ label: 'taza', g: 107 }]
  },
  {
    id: 'zapallo-calabaza',
    name: 'Zapallo / Calabaza / Zapallito italiano',
    cat: 'verduras',
    aliases: ['calabaza', 'calabacin', 'zucchini', 'zapallo macre', 'zapallito'],
    kcal: 26, p: 1.0, c: 6.5, f: 0.1, fiber: 1.0, sugar: 2.8,
    units: [{ label: 'taza cocida', g: 150 }]
  },
  {
    id: 'beterraga',
    name: 'Beterraga / Remolacha (cocida)',
    cat: 'verduras',
    aliases: ['remolacha', 'betabel', 'beet'],
    kcal: 44, p: 1.7, c: 10.0, f: 0.2, fiber: 2.0, sugar: 8.0,
    units: [{ label: 'unidad mediana', g: 100 }]
  },
  {
    id: 'berenjena',
    name: 'Berenjena',
    cat: 'verduras',
    aliases: ['eggplant'],
    kcal: 25, p: 1.0, c: 5.9, f: 0.2, fiber: 3.0, sugar: 3.5,
    units: [{ label: 'taza en cubos', g: 100 }]
  },
  {
    id: 'ensalada-mixta',
    name: 'Ensalada mixta fresca (sin aderezo)',
    cat: 'verduras',
    aliases: ['ensalada', 'ensalada criolla', 'salad'],
    kcal: 22, p: 1.1, c: 4.5, f: 0.2, fiber: 1.8, sugar: 2.0,
    units: [{ label: 'plato mediano', g: 150 }, { label: 'bowl grande', g: 250 }]
  },
  {
    id: 'repollo-col',
    name: 'Col / Repollo (crudo o cocido)',
    cat: 'verduras',
    aliases: ['col', 'repollo', 'cabbage', 'col morada'],
    kcal: 25, p: 1.3, c: 5.8, f: 0.1, fiber: 2.5, sugar: 3.2,
    units: [{ label: 'taza picada', g: 89 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'acelga',
    name: 'Acelga (fresca o cocida)',
    cat: 'verduras',
    aliases: ['acelgas', 'swiss chard'],
    kcal: 20, p: 1.9, c: 4.1, f: 0.1, fiber: 2.1, sugar: 1.1,
    units: [{ label: 'taza cocida', g: 140 }, { label: 'porción', g: 100 }]
  },
  {
    id: 'apio',
    name: 'Apio fresco',
    cat: 'verduras',
    aliases: ['celery', 'tallos de apio'],
    kcal: 14, p: 0.7, c: 3.0, f: 0.2, fiber: 1.6, sugar: 1.3,
    units: [{ label: 'tallo grande', g: 60 }, { label: 'taza picada', g: 100 }]
  },
  {
    id: 'caigua',
    name: 'Caigua fresca / cocida',
    cat: 'verduras',
    aliases: ['caigua rellena', 'achojcha'],
    kcal: 18, p: 0.6, c: 3.9, f: 0.1, fiber: 1.4, sugar: 1.5,
    units: [{ label: 'unidad mediana', g: 90 }]
  },
  {
    id: 'alcachofa',
    name: 'Alcachofa (corazón cocido)',
    cat: 'verduras',
    aliases: ['artichoke', 'alcachofas'],
    kcal: 53, p: 2.9, c: 11.9, f: 0.3, fiber: 5.7, sugar: 1.0,
    units: [{ label: 'unidad mediana', g: 120 }, { label: 'taza corazones', g: 150 }]
  },

  // ======================== GRASAS SALUDABLES ========================
  {
    id: 'palta-aguacate',
    name: 'Palta / Aguacate',
    cat: 'grasas',
    aliases: ['palta', 'aguacate', 'avocado', 'palta hass', 'palta fuerte'],
    kcal: 160, p: 2.0, c: 8.5, f: 14.7, fiber: 6.7, sugar: 0.7,
    units: [{ label: 'mitad mediana', g: 75 }, { label: 'cuarto', g: 40 }, { label: 'unidad mediana', g: 150 }]
  },
  {
    id: 'aceite-oliva',
    name: 'Aceite de oliva extra virgen',
    cat: 'grasas',
    aliases: ['aceite', 'olive oil', 'aceite vegetal'],
    kcal: 884, p: 0.0, c: 0.0, f: 100.0, fiber: 0, sugar: 0, liquid: true,
    units: [{ label: 'cucharada (15 ml)', g: 14 }, { label: 'cucharadita (5 ml)', g: 5 }]
  },
  {
    id: 'mantequilla',
    name: 'Mantequilla con o sin sal',
    cat: 'grasas',
    aliases: ['manteca', 'butter'],
    kcal: 717, p: 0.9, c: 0.1, f: 81.1, fiber: 0, sugar: 0.1,
    units: [{ label: 'cucharada', g: 14 }, { label: 'cucharadita', g: 5 }]
  },
  {
    id: 'mantequilla-mani',
    name: 'Mantequilla de maní / crema de cacahuate natural',
    cat: 'grasas',
    aliases: ['crema de mani', 'peanut butter', 'mantequilla de cacahuate'],
    kcal: 588, p: 25.1, c: 20.0, f: 50.4, fiber: 6.0, sugar: 5.0,
    units: [{ label: 'cucharada', g: 16 }, { label: 'porción (2 cdas)', g: 32 }]
  },
  {
    id: 'almendras',
    name: 'Almendras naturales / tostadas',
    cat: 'grasas',
    aliases: ['almendra', 'almonds', 'frutos secos'],
    kcal: 579, p: 21.2, c: 21.6, f: 49.9, fiber: 12.5, sugar: 4.4,
    units: [{ label: 'puñado (23 unid)', g: 28 }, { label: 'cucharada', g: 10 }]
  },
  {
    id: 'mani',
    name: 'Maní / Cacahuate tostado',
    cat: 'grasas',
    aliases: ['cacahuate', 'peanuts', 'mani tostado'],
    kcal: 567, p: 25.8, c: 16.1, f: 49.2, fiber: 8.5, sugar: 4.7,
    units: [{ label: 'puñado', g: 30 }, { label: 'cucharada', g: 10 }]
  },
  {
    id: 'nueces',
    name: 'Nueces',
    cat: 'grasas',
    aliases: ['nuez', 'walnuts', 'pecanas'],
    kcal: 654, p: 15.2, c: 13.7, f: 65.2, fiber: 6.7, sugar: 2.6,
    units: [{ label: 'puñado (7 mitades)', g: 28 }]
  },
  {
    id: 'cashews-maranon',
    name: 'Anacardos / Cashews / Marañón',
    cat: 'grasas',
    aliases: ['castanas de caju', 'cashews', 'nueces de la india', 'caju'],
    kcal: 553, p: 18.2, c: 30.2, f: 43.9, fiber: 3.3, sugar: 5.9,
    units: [{ label: 'puñado', g: 28 }]
  },
  {
    id: 'pistachos',
    name: 'Pistachos (sin cáscara)',
    cat: 'grasas',
    aliases: ['pistacho', 'pistachios'],
    kcal: 562, p: 20.2, c: 27.2, f: 45.3, fiber: 10.6, sugar: 7.7,
    units: [{ label: 'puñado', g: 28 }]
  },
  {
    id: 'semillas-chia',
    name: 'Semillas de chía',
    cat: 'grasas',
    aliases: ['chia', 'chia seeds'],
    kcal: 486, p: 16.5, c: 42.1, f: 30.7, fiber: 34.4, sugar: 0,
    units: [{ label: 'cucharada', g: 12 }, { label: 'porción', g: 25 }]
  },
  {
    id: 'linaza',
    name: 'Linaza molida / semillas de lino',
    cat: 'grasas',
    aliases: ['flaxseed', 'semillas de lino'],
    kcal: 534, p: 18.3, c: 28.9, f: 42.2, fiber: 27.3, sugar: 1.6,
    units: [{ label: 'cucharada', g: 10 }]
  },
  {
    id: 'aceitunas',
    name: 'Aceitunas (negras o verdes)',
    cat: 'grasas',
    aliases: ['olivas', 'olives', 'aceituna botija'],
    kcal: 145, p: 1.0, c: 3.8, f: 15.3, fiber: 3.3, sugar: 0.5,
    units: [{ label: 'porción (5 unid)', g: 25 }]
  },
  {
    id: 'hummus',
    name: 'Hummus de garbanzo',
    cat: 'grasas',
    aliases: ['humus', 'pasta de garbanzo'],
    kcal: 177, p: 7.9, c: 14.3, f: 9.6, fiber: 6.0, sugar: 0.5,
    units: [{ label: 'cucharada', g: 15 }, { label: 'porción', g: 50 }]
  },
  {
    id: 'mayonesa',
    name: 'Mayonesa regular',
    cat: 'grasas',
    aliases: ['mayo', 'mayonnaise'],
    kcal: 680, p: 1.0, c: 1.0, f: 75.0, fiber: 0, sugar: 0.6,
    units: [{ label: 'cucharada', g: 15 }]
  },
  {
    id: 'semillas-calabaza',
    name: 'Semillas de calabaza / girasol (pepitas)',
    cat: 'grasas',
    aliases: ['pepitas', 'semillas de girasol', 'pumpkin seeds', 'sunflower seeds'],
    kcal: 574, p: 29.8, c: 14.7, f: 49.0, fiber: 6.5, sugar: 1.4,
    units: [{ label: 'puñado', g: 28 }, { label: 'cucharada', g: 10 }]
  },
  {
    id: 'ajonjoli-tahini',
    name: 'Ajonjolí / Tahini (pasta de sésamo)',
    cat: 'grasas',
    aliases: ['tahini', 'sesamo', 'ajonjoli', 'sesame seeds'],
    kcal: 595, p: 17.0, c: 21.2, f: 53.8, fiber: 9.3, sugar: 0.5,
    units: [{ label: 'cucharada', g: 15 }]
  },
  {
    id: 'coco-rallado',
    name: 'Coco rallado sin azúcar',
    cat: 'grasas',
    aliases: ['coco seco', 'shredded coconut'],
    kcal: 660, p: 6.9, c: 23.7, f: 64.5, fiber: 16.3, sugar: 7.4,
    units: [{ label: 'cucharada', g: 10 }, { label: 'porción', g: 20 }]
  },

  // ======================== PLATOS PREPARADOS (PERÚ & INTERNACIONAL) ========================
  {
    id: 'ceviche-pescado',
    name: 'Ceviche de pescado (con camote y choclo)',
    cat: 'platos',
    aliases: ['ceviche', 'cebiche', 'ceviche peruano'],
    kcal: 112, p: 13.5, c: 11.2, f: 1.4, fiber: 1.4, sugar: 2.0,
    units: [{ label: 'plato regular', g: 350 }, { label: 'porción personal', g: 250 }]
  },
  {
    id: 'lomo-saltado',
    name: 'Lomo saltado (con arroz y papas fritas)',
    cat: 'platos',
    aliases: ['lomo saltado peruano', 'saltado de carne'],
    kcal: 178, p: 11.2, c: 18.5, f: 6.6, fiber: 1.4, sugar: 1.8,
    units: [{ label: 'plato regular', g: 420 }, { label: 'porción mediana', g: 300 }]
  },
  {
    id: 'pollo-a-la-brasa',
    name: 'Pollo a la brasa (solo presa con piel)',
    cat: 'platos',
    aliases: ['pollo brasa', 'cuarto de pollo', 'rotisserie chicken'],
    kcal: 215, p: 24.5, c: 1.2, f: 12.5, fiber: 0, sugar: 0.2,
    units: [{ label: '1/4 de pollo (parte pecho)', g: 260 }, { label: '1/4 de pollo (parte pierna)', g: 230 }]
  },
  {
    id: 'arroz-con-pollo',
    name: 'Arroz con pollo peruano',
    cat: 'platos',
    aliases: ['arroz con pollo'],
    kcal: 162, p: 10.8, c: 18.2, f: 5.0, fiber: 1.6, sugar: 1.0,
    units: [{ label: 'plato regular', g: 380 }]
  },
  {
    id: 'aji-de-gallina',
    name: 'Ají de gallina (con arroz y papa)',
    cat: 'platos',
    aliases: ['aji de gallina', 'aji gallina'],
    kcal: 175, p: 11.0, c: 17.5, f: 6.8, fiber: 1.2, sugar: 1.5,
    units: [{ label: 'plato regular', g: 380 }]
  },
  {
    id: 'arroz-chaufa',
    name: 'Arroz chaufa de pollo',
    cat: 'platos',
    aliases: ['chaufa', 'arroz frito', 'fried rice'],
    kcal: 174, p: 9.2, c: 22.8, f: 5.1, fiber: 1.0, sugar: 1.2,
    units: [{ label: 'plato regular', g: 380 }, { label: 'porción', g: 250 }]
  },
  {
    id: 'causa-rellena',
    name: 'Causa limeña rellena de pollo / atún',
    cat: 'platos',
    aliases: ['causa', 'causa rellena', 'causa limena'],
    kcal: 148, p: 7.5, c: 16.5, f: 5.8, fiber: 1.8, sugar: 1.0,
    units: [{ label: 'porción', g: 220 }]
  },
  {
    id: 'tallarines-verdes',
    name: 'Tallarines verdes (sin bistec)',
    cat: 'platos',
    aliases: ['tallarin verde', 'pasta al pesto'],
    kcal: 185, p: 6.5, c: 24.5, f: 6.8, fiber: 2.0, sugar: 1.5,
    units: [{ label: 'plato regular', g: 320 }]
  },
  {
    id: 'tallarines-rojos',
    name: 'Tallarines rojos con pollo',
    cat: 'platos',
    aliases: ['tallarin rojo', 'pasta bolognesa', 'spaghetti bolognese'],
    kcal: 158, p: 9.8, c: 20.5, f: 4.1, fiber: 1.8, sugar: 2.5,
    units: [{ label: 'plato regular', g: 360 }]
  },
  {
    id: 'seco-carne',
    name: 'Seco de carne con frejoles y arroz',
    cat: 'platos',
    aliases: ['seco de res', 'seco a la nortena', 'seco con frejoles'],
    kcal: 156, p: 11.4, c: 18.0, f: 4.2, fiber: 3.0, sugar: 1.2,
    units: [{ label: 'plato completo', g: 420 }]
  },
  {
    id: 'papa-huancaina',
    name: 'Papa a la huancaína',
    cat: 'platos',
    aliases: ['huancaina', 'papa a la huancaina'],
    kcal: 152, p: 4.2, c: 16.0, f: 7.9, fiber: 1.4, sugar: 2.0,
    units: [{ label: 'porción entrada', g: 220 }]
  },
  {
    id: 'anticuchos',
    name: 'Anticuchos de corazón (solo carne)',
    cat: 'platos',
    aliases: ['anticucho', 'corazon de res'],
    kcal: 168, p: 24.0, c: 1.5, f: 7.2, fiber: 0, sugar: 0.5,
    units: [{ label: '2 palitos', g: 160 }, { label: 'palito', g: 80 }]
  },
  {
    id: 'pan-con-palta',
    name: 'Pan con palta',
    cat: 'platos',
    aliases: ['tostada con palta', 'avocado toast', 'pan frances con palta'],
    kcal: 222, p: 5.8, c: 34.0, f: 7.6, fiber: 4.2, sugar: 1.6,
    units: [{ label: 'pan preparado', g: 90 }]
  },
  {
    id: 'pan-con-chicharron',
    name: 'Pan con chicharrón (con camote y zarza)',
    cat: 'platos',
    aliases: ['chicharron', 'sanguche de chicharron'],
    kcal: 268, p: 14.5, c: 24.0, f: 12.6, fiber: 1.8, sugar: 2.2,
    units: [{ label: 'sánguche completo', g: 260 }]
  },
  {
    id: 'tamal',
    name: 'Tamal criollo de pollo / chancho',
    cat: 'platos',
    aliases: ['tamal peruano', 'humita'],
    kcal: 195, p: 6.5, c: 23.0, f: 8.8, fiber: 2.2, sugar: 1.5,
    units: [{ label: 'unidad mediana', g: 200 }]
  },
  {
    id: 'empanada-carne',
    name: 'Empanada horneada de carne o pollo',
    cat: 'platos',
    aliases: ['empanada', 'empanada de pollo'],
    kcal: 272, p: 9.5, c: 31.0, f: 12.2, fiber: 1.6, sugar: 2.5,
    units: [{ label: 'unidad mediana', g: 120 }]
  },
  {
    id: 'pizza-queso-pepperoni',
    name: 'Pizza clásica (queso / americana / pepperoni)',
    cat: 'platos',
    aliases: ['pizza', 'porcion de pizza', 'slice pizza'],
    kcal: 266, p: 11.4, c: 33.3, f: 9.8, fiber: 2.3, sugar: 3.6,
    units: [{ label: 'tajada (slice)', g: 110 }, { label: '2 tajadas', g: 220 }]
  },
  {
    id: 'hamburguesa-clasica',
    name: 'Hamburguesa clásica con queso (en pan)',
    cat: 'platos',
    aliases: ['hamburguesa', 'burger', 'cheeseburger'],
    kcal: 263, p: 14.8, c: 24.0, f: 12.0, fiber: 1.4, sugar: 4.5,
    units: [{ label: 'unidad mediana', g: 200 }, { label: 'unidad grande', g: 280 }]
  },
  {
    id: 'papas-fritas',
    name: 'Papas fritas',
    cat: 'platos',
    aliases: ['french fries', 'patatas fritas', 'salchipapa papas'],
    kcal: 312, p: 3.4, c: 41.4, f: 14.7, fiber: 3.8, sugar: 0.3,
    units: [{ label: 'porción mediana', g: 115 }, { label: 'porción grande', g: 160 }]
  },
  {
    id: 'salchipapa',
    name: 'Salchipapa clásica (sin cremas)',
    cat: 'platos',
    aliases: ['salchipapas'],
    kcal: 285, p: 7.5, c: 28.0, f: 16.0, fiber: 2.5, sugar: 0.8,
    units: [{ label: 'porción regular', g: 300 }]
  },
  {
    id: 'sushi-maki',
    name: 'Sushi / Maki (acevichado, california, salmón)',
    cat: 'platos',
    aliases: ['sushi', 'makis', 'maki roll'],
    kcal: 154, p: 6.2, c: 24.5, f: 3.5, fiber: 1.2, sugar: 3.5,
    units: [{ label: 'pieza (bocado)', g: 32 }, { label: 'media tabla (5 piezas)', g: 160 }, { label: 'tabla (10 piezas)', g: 320 }]
  },
  {
    id: 'tacos-carne',
    name: 'Tacos de carne / pollo (en tortilla de maíz)',
    cat: 'platos',
    aliases: ['taco', 'tacos al pastor'],
    kcal: 210, p: 11.8, c: 20.5, f: 9.0, fiber: 2.5, sugar: 1.2,
    units: [{ label: 'taco', g: 85 }, { label: '3 tacos', g: 255 }]
  },
  {
    id: 'burrito-pollo',
    name: 'Burrito de pollo con arroz y frijoles',
    cat: 'platos',
    aliases: ['burrito', 'wrap de pollo'],
    kcal: 192, p: 10.5, c: 24.2, f: 5.8, fiber: 3.2, sugar: 1.5,
    units: [{ label: 'unidad mediana', g: 300 }]
  },
  {
    id: 'ensalada-cesar',
    name: 'Ensalada César con pollo',
    cat: 'platos',
    aliases: ['caesar salad', 'ensalada cesar'],
    kcal: 142, p: 11.5, c: 6.8, f: 7.6, fiber: 1.5, sugar: 1.4,
    units: [{ label: 'bowl regular', g: 300 }]
  },
  {
    id: 'panqueques-avena',
    name: 'Panqueques de avena y plátano (caseros)',
    cat: 'platos',
    aliases: ['pancakes', 'hotcakes', 'panqueques fit', 'tortitas de avena'],
    kcal: 175, p: 8.5, c: 24.5, f: 4.8, fiber: 3.2, sugar: 5.5,
    units: [{ label: 'panqueque', g: 60 }, { label: 'porción (3 panqueques)', g: 180 }]
  },
  {
    id: 'omelette-verduras',
    name: 'Omelette / Tortilla de 2 huevos con verduras',
    cat: 'platos',
    aliases: ['omelet', 'tortilla de huevo', 'huevos revueltos con verduras'],
    kcal: 138, p: 10.2, c: 2.4, f: 9.8, fiber: 0.8, sugar: 1.2,
    units: [{ label: 'porción (2 huevos)', g: 150 }]
  },
  {
    id: 'sandwich-pollo',
    name: 'Sándwich de pollo deshilachado (pan integral)',
    cat: 'platos',
    aliases: ['sanguche de pollo', 'pan con pollo', 'chicken sandwich'],
    kcal: 212, p: 14.5, c: 24.0, f: 6.2, fiber: 3.0, sugar: 2.5,
    units: [{ label: 'sándwich', g: 160 }]
  },

  // ======================== BEBIDAS Y SUPLEMENTOS ========================
  {
    id: 'whey-protein',
    name: 'Proteína Whey en polvo (concentrado / aislado)',
    cat: 'bebidas',
    aliases: ['whey', 'proteina', 'scoop proteina', 'batido de proteina', 'protein powder', 'iso100', 'gold standard'],
    kcal: 380, p: 78.0, c: 7.0, f: 4.5, fiber: 1.0, sugar: 3.0,
    units: [{ label: 'scoop (30 g)', g: 30 }, { label: '2 scoops (60 g)', g: 60 }]
  },
  {
    id: 'whey-isolate',
    name: 'Proteína Whey Isolate (aislada)',
    cat: 'bebidas',
    aliases: ['isolatada', 'proteina aislada', 'isolate'],
    kcal: 365, p: 86.0, c: 2.5, f: 1.0, fiber: 0, sugar: 1.0,
    units: [{ label: 'scoop (30 g)', g: 30 }]
  },
  {
    id: 'proteina-vegana',
    name: 'Proteína vegetal en polvo (arveja / arroz)',
    cat: 'bebidas',
    aliases: ['vegan protein', 'proteina de arveja'],
    kcal: 375, p: 72.0, c: 10.0, f: 5.5, fiber: 4.0, sugar: 1.5,
    units: [{ label: 'scoop (32 g)', g: 32 }]
  },
  {
    id: 'creatina',
    name: 'Creatina monohidratada',
    cat: 'bebidas',
    aliases: ['creatine'],
    kcal: 0, p: 0.0, c: 0.0, f: 0.0, fiber: 0, sugar: 0,
    units: [{ label: 'scoop (5 g)', g: 5 }]
  },
  {
    id: 'cafe-negro',
    name: 'Café negro / Americano / Espresso (sin azúcar)',
    cat: 'bebidas',
    aliases: ['cafe', 'coffee', 'americano', 'espresso', 'cafe pasado'],
    kcal: 2, p: 0.1, c: 0.0, f: 0.0, fiber: 0, sugar: 0, liquid: true,
    units: [{ label: 'taza (240 ml)', g: 240 }, { label: 'espresso (60 ml)', g: 60 }]
  },
  {
    id: 'cafe-con-leche',
    name: 'Café con leche / Latte (sin azúcar)',
    cat: 'bebidas',
    aliases: ['latte', 'capuchino', 'cappuccino'],
    kcal: 42, p: 2.2, c: 3.4, f: 2.2, fiber: 0, sugar: 3.3, liquid: true,
    units: [{ label: 'taza mediana (250 ml)', g: 250 }]
  },
  {
    id: 'chicha-morada',
    name: 'Chicha morada (endulzada)',
    cat: 'bebidas',
    aliases: ['chicha', 'chicha morada peruana'],
    kcal: 42, p: 0.1, c: 10.4, f: 0.0, fiber: 0, sugar: 9.5, liquid: true,
    units: [{ label: 'vaso (250 ml)', g: 250 }]
  },
  {
    id: 'jugo-naranja',
    name: 'Jugo de naranja natural',
    cat: 'bebidas',
    aliases: ['zumo de naranja', 'orange juice'],
    kcal: 45, p: 0.7, c: 10.4, f: 0.2, fiber: 0.2, sugar: 8.4, liquid: true,
    units: [{ label: 'vaso (250 ml)', g: 250 }]
  },
  {
    id: 'gaseosa-regular',
    name: 'Gaseosa / Refresco con azúcar (Inca Kola, Coca-Cola)',
    cat: 'bebidas',
    aliases: ['inca kola', 'coca cola', 'soda', 'refresco', 'cola'],
    kcal: 42, p: 0.0, c: 10.6, f: 0.0, fiber: 0, sugar: 10.6, liquid: true,
    units: [{ label: 'vaso (250 ml)', g: 250 }, { label: 'lata (355 ml)', g: 355 }, { label: 'botella personal (500 ml)', g: 500 }]
  },
  {
    id: 'gaseosa-zero',
    name: 'Gaseosa Zero / Sin azúcar',
    cat: 'bebidas',
    aliases: ['coca zero', 'inca kola sin azucar', 'diet soda'],
    kcal: 0, p: 0.0, c: 0.0, f: 0.0, fiber: 0, sugar: 0, liquid: true,
    units: [{ label: 'lata (355 ml)', g: 355 }, { label: 'botella (500 ml)', g: 500 }]
  },
  {
    id: 'cerveza',
    name: 'Cerveza rubia regular (lager)',
    cat: 'bebidas',
    aliases: ['pilsen', 'cristal', 'cusquena', 'beer', 'chela'],
    kcal: 43, p: 0.5, c: 3.6, f: 0.0, fiber: 0, sugar: 0, liquid: true,
    units: [{ label: 'lata / botella (330 ml)', g: 330 }, { label: 'vaso grande (500 ml)', g: 500 }]
  },
  {
    id: 'vino-tinto',
    name: 'Vino tinto seco',
    cat: 'bebidas',
    aliases: ['vino', 'red wine', 'copa de vino'],
    kcal: 85, p: 0.1, c: 2.6, f: 0.0, fiber: 0, sugar: 0.6, liquid: true,
    units: [{ label: 'copa (150 ml)', g: 150 }]
  },

  // ======================== SNACKS Y OTROS ========================
  {
    id: 'chocolate-negro-70',
    name: 'Chocolate negro 70% cacao',
    cat: 'snacks',
    aliases: ['chocolate', 'chocolate amargo', 'dark chocolate'],
    kcal: 598, p: 7.8, c: 45.9, f: 42.6, fiber: 10.9, sugar: 24.0,
    units: [{ label: 'porción (2 cuadros)', g: 20 }, { label: 'tableta chica', g: 50 }]
  },
  {
    id: 'chocolate-con-leche',
    name: 'Chocolate con leche (tipo Sublime / Hershey)',
    cat: 'snacks',
    aliases: ['sublime', 'milk chocolate', 'chocolate dulce'],
    kcal: 535, p: 7.6, c: 59.4, f: 29.7, fiber: 3.4, sugar: 51.5,
    units: [{ label: 'barra chica', g: 30 }]
  },
  {
    id: 'barra-proteina',
    name: 'Barra de proteína (estándar)',
    cat: 'snacks',
    aliases: ['barrita proteina', 'protein bar', 'quest bar'],
    kcal: 365, p: 33.0, c: 35.0, f: 11.5, fiber: 12.0, sugar: 4.0,
    units: [{ label: 'barra', g: 60 }]
  },
  {
    id: 'miel-abeja',
    name: 'Miel de abeja',
    cat: 'snacks',
    aliases: ['miel', 'honey'],
    kcal: 304, p: 0.3, c: 82.4, f: 0.0, fiber: 0.2, sugar: 82.1,
    units: [{ label: 'cucharada', g: 21 }, { label: 'cucharadita', g: 7 }]
  },
  {
    id: 'azucar-blanca',
    name: 'Azúcar (blanca o rubia)',
    cat: 'snacks',
    aliases: ['azucar', 'sugar'],
    kcal: 387, p: 0.0, c: 100.0, f: 0.0, fiber: 0, sugar: 100.0,
    units: [{ label: 'cucharadita', g: 5 }, { label: 'cucharada', g: 12 }]
  },
  {
    id: 'mermelada',
    name: 'Mermelada de fruta',
    cat: 'snacks',
    aliases: ['jam', 'mermelada de fresa'],
    kcal: 250, p: 0.4, c: 65.0, f: 0.1, fiber: 1.0, sugar: 50.0,
    units: [{ label: 'cucharada', g: 20 }]
  },
  {
    id: 'canchita-popcorn',
    name: 'Palomitas de maíz / Canchita pop corn (caseras)',
    cat: 'snacks',
    aliases: ['popcorn', 'palomitas', 'canchita', 'pochoclo', 'cotufas'],
    kcal: 387, p: 12.9, c: 77.8, f: 4.5, fiber: 14.5, sugar: 0.9,
    units: [{ label: 'porción (3 tazas hechas)', g: 25 }, { label: 'bowl grande', g: 50 }]
  },
  {
    id: 'papas-lays',
    name: 'Papas fritas de bolsa (chips)',
    cat: 'snacks',
    aliases: ['lays', 'chips', 'papitas'],
    kcal: 536, p: 7.0, c: 53.0, f: 34.6, fiber: 4.4, sugar: 0.3,
    units: [{ label: 'bolsa personal', g: 42 }, { label: 'porción', g: 28 }]
  },
  {
    id: 'galleta-soda',
    name: 'Galletas de soda / agua',
    cat: 'snacks',
    aliases: ['soda field', 'crackers', 'galletas saladas'],
    kcal: 421, p: 9.2, c: 74.0, f: 9.5, fiber: 2.8, sugar: 2.0,
    units: [{ label: 'paquete individual (6 unid)', g: 34 }]
  },
  {
    id: 'galleta-oreo',
    name: 'Galletas rellenas tipo Oreo',
    cat: 'snacks',
    aliases: ['oreo', 'galletas chocolate'],
    kcal: 480, p: 5.0, c: 71.0, f: 20.0, fiber: 2.7, sugar: 38.0,
    units: [{ label: 'paquete (4 galletas)', g: 36 }, { label: 'galleta', g: 9 }]
  },
  {
    id: 'helado-crema',
    name: 'Helado de crema (vainilla / chocolate)',
    cat: 'snacks',
    aliases: ['helado', 'ice cream'],
    kcal: 207, p: 3.5, c: 23.6, f: 11.0, fiber: 0.7, sugar: 21.2,
    units: [{ label: 'bola', g: 66 }, { label: 'porción (2 bolas)', g: 132 }]
  },
  {
    id: 'alfajor',
    name: 'Alfajor de maicena con manjar blanco',
    cat: 'snacks',
    aliases: ['alfajor', 'dulce de leche'],
    kcal: 410, p: 5.2, c: 60.0, f: 16.5, fiber: 1.0, sugar: 32.0,
    units: [{ label: 'unidad mediana', g: 55 }]
  },
  {
    id: 'cacao-en-polvo',
    name: 'Cacao en polvo sin azúcar (100%)',
    cat: 'snacks',
    aliases: ['cacao', 'cocoa powder'],
    kcal: 228, p: 19.6, c: 57.9, f: 13.7, fiber: 33.2, sugar: 1.8,
    units: [{ label: 'cucharada', g: 7 }]
  },
  {
    id: 'ketchup',
    name: 'Kétchup / Salsa de tomate',
    cat: 'snacks',
    aliases: ['catsup', 'ketchup'],
    kcal: 112, p: 1.7, c: 25.8, f: 0.1, fiber: 0.3, sugar: 22.8,
    units: [{ label: 'cucharada', g: 15 }]
  }
];
