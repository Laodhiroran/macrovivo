// MacroVivo v5.0: Base de datos de 128 ejercicios en español con técnica, músculos y estándares alométricos

export const MUSCLE_GROUPS = [
  { id: 'pecho', name: 'Pecho', shortName: 'Pecho', region: 'upper_push', mev: 8, mav: 16 },
  { id: 'espalda', name: 'Espalda (Dorsales)', shortName: 'Espalda', region: 'upper_pull', mev: 10, mav: 18 },
  { id: 'hombros', name: 'Hombros (Deltoides)', shortName: 'Hombros', region: 'upper_push', mev: 8, mav: 16 },
  { id: 'trapecio', name: 'Trapecio y Espalda Alta', shortName: 'Trapecio', region: 'upper_pull', mev: 4, mav: 12 },
  { id: 'biceps', name: 'Bíceps', shortName: 'Bíceps', region: 'upper_pull', mev: 6, mav: 14 },
  { id: 'triceps', name: 'Tríceps', shortName: 'Tríceps', region: 'upper_push', mev: 6, mav: 14 },
  { id: 'antebrazos', name: 'Antebrazos y Agarre', shortName: 'Antebrazos', region: 'upper_pull', mev: 4, mav: 10 },
  { id: 'cuadriceps', name: 'Cuádriceps', shortName: 'Cuádriceps', region: 'lower', mev: 8, mav: 16 },
  { id: 'isquiotibiales', name: 'Isquiotibiales', shortName: 'Isquios', region: 'lower', mev: 6, mav: 14 },
  { id: 'gluteos', name: 'Glúteos', shortName: 'Glúteos', region: 'lower', mev: 6, mav: 16 },
  { id: 'pantorrillas', name: 'Pantorrillas (Gemelos)', shortName: 'Pantorrillas', region: 'lower', mev: 6, mav: 14 },
  { id: 'abdomen', name: 'Abdomen y Core', shortName: 'Abdomen', region: 'core', mev: 6, mav: 14 }
];

export const EQUIPMENT_LIST = [
  { id: 'barra', name: 'Barra' },
  { id: 'mancuernas', name: 'Mancuernas' },
  { id: 'polea', name: 'Polea / Cable' },
  { id: 'maquina', name: 'Máquina' },
  { id: 'peso_corporal', name: 'Peso corporal' },
  { id: 'bandas', name: 'Bandas / Kettlebell' }
];

const RAW_EXERCISES = [
  // ==================== PECHO (14) ====================
  {
    id: 'press-banca-barra',
    name: 'Press de banca plano con barra',
    primary: 'pecho', secondary: ['triceps', 'hombros'], equipment: 'barra', pattern: 'push',
    repRange: [5, 10], restSec: 150, goldRefKg: 95,
    cues: ['Retrae escápulas y planta los pies firmemente.', 'Baja controlado a la línea media del pecho con codos a 45 grados.', 'Empuja de forma explosiva sin despegar glúteos del banco.']
  },
  {
    id: 'press-inclinado-barra',
    name: 'Press inclinado con barra',
    primary: 'pecho', secondary: ['hombros', 'triceps'], equipment: 'barra', pattern: 'push',
    repRange: [6, 10], restSec: 150, goldRefKg: 82,
    cues: ['Inclina el banco a 30 grados para priorizar el haz clavicular.', 'Controla la bajada hacia la parte superior del pecho.', 'Mantén las muñecas neutras y alineadas con los codos.']
  },
  {
    id: 'press-declinado-barra',
    name: 'Press declinado con barra',
    primary: 'pecho', secondary: ['triceps', 'hombros'], equipment: 'barra', pattern: 'push',
    repRange: [6, 10], restSec: 120, goldRefKg: 100,
    cues: ['Asegura las piernas en el soporte antes de sacar la barra.', 'Desciende hacia la parte baja del esternón.', 'Extiende sin bloquear de golpe los codos.']
  },
  {
    id: 'press-banca-mancuernas',
    name: 'Press plano con mancuernas',
    primary: 'pecho', secondary: ['triceps', 'hombros'], equipment: 'mancuernas', pattern: 'push',
    repRange: [6, 12], restSec: 120, goldRefKg: 42,
    cues: ['Registra el peso de cada mancuerna; permite un estiramiento profundo.', 'Baja manteniendo los antebrazos verticales al suelo.', 'Converge suavemente las mancuernas arriba sin chocarlas.']
  },
  {
    id: 'press-inclinado-mancuernas',
    name: 'Press inclinado con mancuernas',
    primary: 'pecho', secondary: ['hombros', 'triceps'], equipment: 'mancuernas', pattern: 'push',
    repRange: [8, 12], restSec: 120, goldRefKg: 36,
    cues: ['Ajusta el banco entre 25 y 35 grados.', 'Baja abriendo el pecho sin dejar caer los hombros hacia adelante.', 'Empuja en arco suave buscando contracción en el pecho superior.']
  },
  {
    id: 'aperturas-mancuernas',
    name: 'Aperturas planas con mancuernas',
    primary: 'pecho', secondary: ['hombros'], equipment: 'mancuernas', pattern: 'push',
    repRange: [10, 15], restSec: 90, goldRefKg: 22,
    cues: ['Mantén una ligera flexión fija en los codos durante todo el recorrido.', 'Abre los brazos hasta sentir un estiramiento cómodo en el pectoral.', 'Cierra imaginando que abrazas un árbol grande.']
  },
  {
    id: 'aperturas-inclinadas-mancuernas',
    name: 'Aperturas inclinadas con mancuernas',
    primary: 'pecho', secondary: ['hombros'], equipment: 'mancuernas', pattern: 'push',
    repRange: [10, 15], restSec: 90, goldRefKg: 20,
    cues: ['Usa banco a 30 grados y peso moderado.', 'Controla la fase excéntrica en 2 a 3 segundos.', 'Evita bajar los codos por debajo de tu movilidad cómoda.']
  },
  {
    id: 'cruces-polea-alta',
    name: 'Cruces en polea alta',
    primary: 'pecho', secondary: ['hombros'], equipment: 'polea', pattern: 'push',
    repRange: [10, 15], restSec: 75, goldRefKg: 28,
    cues: ['Da un paso adelante con el torso inclinado ligeramente.', 'Junta las manos frente a la cintura baja manteniendo codos semiflexionados.', 'Sostén 1 segundo la contracción en el centro.']
  },
  {
    id: 'cruces-polea-baja',
    name: 'Cruces en polea baja (pecho superior)',
    primary: 'pecho', secondary: ['hombros'], equipment: 'polea', pattern: 'push',
    repRange: [12, 16], restSec: 75, goldRefKg: 22,
    cues: ['Sube los brazos en diagonal hasta la altura de la barbilla.', 'Mantén el pecho erguido sin balancear la espalda baja.', 'Enfócate en acercar los bíceps al centro del pecho superior.']
  },
  {
    id: 'press-pecho-maquina',
    name: 'Press de pecho sentado en máquina',
    primary: 'pecho', secondary: ['triceps', 'hombros'], equipment: 'maquina', pattern: 'push',
    repRange: [8, 12], restSec: 120, goldRefKg: 95,
    cues: ['Ajusta el asiento para que los agarres queden a la altura del pecho medio.', 'Mantén la espalda pegada al respaldo durante todo el empuje.', 'Controla el regreso sin dejar golpear las placas.']
  },
  {
    id: 'pec-deck-mariposa',
    name: 'Contractora de pecho (Pec Deck)',
    primary: 'pecho', secondary: ['hombros'], equipment: 'maquina', pattern: 'push',
    repRange: [10, 15], restSec: 90, goldRefKg: 75,
    cues: ['Mantén los hombros bajos y pegados al respaldo.', 'Acerca los brazos al centro apretando el pectoral 1 segundo.', 'Regresa lentamente buscando máximo estiramiento controlado.']
  },
  {
    id: 'press-inclinado-smith',
    name: 'Press inclinado en máquina Smith',
    primary: 'pecho', secondary: ['hombros', 'triceps'], equipment: 'maquina', pattern: 'push',
    repRange: [8, 12], restSec: 120, goldRefKg: 85,
    cues: ['Alinea el banco para que la barra baje 3 cm debajo de la clavícula.', 'Aprovecha la estabilidad para controlar la bajada lenta.', 'Empuja firme manteniendo la retracción escapular.']
  },
  {
    id: 'fondos-pecho',
    name: 'Fondos en paralelas para pecho',
    primary: 'pecho', secondary: ['triceps', 'hombros'], equipment: 'peso_corporal', pattern: 'push',
    bodyweight: true, bwFactor: 0.95, repRange: [6, 12], restSec: 120, goldRefKg: 102,
    cues: ['Inclina el torso unos 25 grados hacia adelante y abre ligeramente los codos.', 'Desciende hasta que los hombros queden en línea con los codos.', 'Empuja con control; puedes añadir lastre en cinturón.']
  },
  {
    id: 'flexiones-clasicas',
    name: 'Flexiones de pecho (Lagartijas)',
    primary: 'pecho', secondary: ['triceps', 'hombros', 'abdomen'], equipment: 'peso_corporal', pattern: 'push',
    bodyweight: true, bwFactor: 0.65, repRange: [10, 20], restSec: 90, goldRefKg: 78,
    cues: ['Mantén el cuerpo en línea recta apretando abdomen y glúteos.', 'Baja el pecho casi hasta tocar el suelo con codos a 45 grados.', 'Empuja extendiendo completamente los brazos arriba.']
  },

  // ==================== ESPALDA / DORSALES (15) ====================
  {
    id: 'dominadas-pronas',
    name: 'Dominadas agarre prono',
    primary: 'espalda', secondary: ['biceps', 'trapecio', 'antebrazos'], equipment: 'peso_corporal', pattern: 'pull',
    bodyweight: true, bwFactor: 1.0, repRange: [5, 12], restSec: 150, goldRefKg: 104,
    cues: ['Inicia deprimiendo las escápulas antes de flexionar los codos.', 'Lleva el pecho hacia la barra evitando balanceo con las piernas.', 'Desciende hasta estirar por completo los dorsales.']
  },
  {
    id: 'dominadas-supinas',
    name: 'Dominadas supinas (Chin-ups)',
    primary: 'espalda', secondary: ['biceps', 'antebrazos'], equipment: 'peso_corporal', pattern: 'pull',
    bodyweight: true, bwFactor: 1.0, repRange: [6, 12], restSec: 150, goldRefKg: 108,
    cues: ['Toma la barra al ancho de hombros con las palmas mirando hacia ti.', 'Sube hasta pasar la barbilla por encima de la barra.', 'Controla la bajada en 2 segundos para estimular dorsales y bíceps.']
  },
  {
    id: 'dominadas-neutras',
    name: 'Dominadas agarre neutro',
    primary: 'espalda', secondary: ['biceps', 'antebrazos'], equipment: 'peso_corporal', pattern: 'pull',
    bodyweight: true, bwFactor: 1.0, repRange: [6, 12], restSec: 120, goldRefKg: 106,
    cues: ['Agarre paralelo muy amigable para hombros y muñecas.', 'Tira llevando los codos hacia las costillas.', 'Estira por completo abajo en cada repetición.']
  },
  {
    id: 'remo-barra',
    name: 'Remo con barra inclinado',
    primary: 'espalda', secondary: ['trapecio', 'biceps', 'antebrazos'], equipment: 'barra', pattern: 'pull',
    repRange: [6, 10], restSec: 150, goldRefKg: 92,
    cues: ['Inclina el torso a 45 grados con espalda neutra y abdomen firme.', 'Lleva la barra hacia la parte baja del esternón o el ombligo.', 'Evita usar impulso excesivo con la zona lumbar.']
  },
  {
    id: 'remo-pendlay',
    name: 'Remo Pendlay con barra',
    primary: 'espalda', secondary: ['trapecio', 'biceps', 'isquiotibiales'], equipment: 'barra', pattern: 'pull',
    repRange: [5, 8], restSec: 150, goldRefKg: 90,
    cues: ['Torso casi paralelo al suelo y cada repetición parte desde peso muerto.', 'Tira de forma explosiva hacia el pecho bajo.', 'Vuelve a apoyar la barra en el suelo antes de la siguiente repetición.']
  },
  {
    id: 'remo-barra-t',
    name: 'Remo en barra T (Landmine)',
    primary: 'espalda', secondary: ['trapecio', 'biceps'], equipment: 'barra', pattern: 'pull',
    repRange: [8, 12], restSec: 120, goldRefKg: 85,
    cues: ['Mantén el pecho alto y la columna estable.', 'Tira con los codos pegados o abiertos a 45 grados según el enfoque.', 'Aprieta escápulas arriba 1 segundo.']
  },
  {
    id: 'remo-mancuerna-unilateral',
    name: 'Remo con mancuerna a una mano',
    primary: 'espalda', secondary: ['biceps', 'trapecio', 'antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    unilateral: true, repRange: [8, 12], restSec: 90, goldRefKg: 42,
    cues: ['Apoya mano y rodilla contraria en banco manteniendo espalda plana.', 'Lleva la mancuerna en arco hacia la cadera para activar el dorsal.', 'Deja estirar el hombro hacia abajo sin rotar la cintura.']
  },
  {
    id: 'remo-pecho-apoyado-mancuernas',
    name: 'Remo con mancuernas pecho apoyado',
    primary: 'espalda', secondary: ['trapecio', 'biceps'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [8, 12], restSec: 90, goldRefKg: 34,
    cues: ['Apoya el pecho en banco inclinado a 30 grados para eliminar fatiga lumbar.', 'Tira llevando los codos hacia atrás y ligeramente afuera.', 'Controla el descenso sin dejar caer los hombros de golpe.']
  },
  {
    id: 'jalon-pecho-polea',
    name: 'Jalón al pecho en polea (agarre amplio)',
    primary: 'espalda', secondary: ['biceps', 'trapecio'], equipment: 'polea', pattern: 'pull',
    repRange: [8, 12], restSec: 120, goldRefKg: 78,
    cues: ['Fija los muslos bajo la almohadilla e inclina el torso ligeramente atrás.', 'Tira de los codos hacia abajo hasta llevar la barra a la clavícula.', 'Sube con control manteniendo tensión en los dorsales.']
  },
  {
    id: 'jalon-agarre-estrecho',
    name: 'Jalón al pecho agarre neutro estrecho',
    primary: 'espalda', secondary: ['biceps', 'antebrazos'], equipment: 'polea', pattern: 'pull',
    repRange: [8, 12], restSec: 120, goldRefKg: 80,
    cues: ['Usa el triángulo en V y mantén el pecho abierto.', 'Dirige los codos hacia las costillas apretando el dorsal inferior.', 'Estira los brazos completamente arriba al finalizar cada rep.']
  },
  {
    id: 'remo-polea-baja',
    name: 'Remo sentado en polea baja (Gironda)',
    primary: 'espalda', secondary: ['trapecio', 'biceps'], equipment: 'polea', pattern: 'pull',
    repRange: [8, 12], restSec: 120, goldRefKg: 82,
    cues: ['Siéntate erguido con rodillas ligeramente flexionadas.', 'Lleva el agarre hacia el abdomen juntando escápulas al final.', 'Estira hacia adelante con control sin encorvar la zona lumbar.']
  },
  {
    id: 'pullover-polea-alta',
    name: 'Pullover en polea alta con cuerda',
    primary: 'espalda', secondary: ['triceps', 'abdomen'], equipment: 'polea', pattern: 'pull',
    repRange: [12, 15], restSec: 75, goldRefKg: 36,
    cues: ['Inclina el torso 30 grados con brazos casi rectos.', 'Baja la cuerda en arco hasta tocar los muslos usando los dorsales.', 'Evita doblar demasiado los codos para no convertirlo en extensión de tríceps.']
  },
  {
    id: 'remo-maquina-palanca',
    name: 'Remo en máquina con soporte de pecho',
    primary: 'espalda', secondary: ['trapecio', 'biceps'], equipment: 'maquina', pattern: 'pull',
    repRange: [8, 12], restSec: 120, goldRefKg: 90,
    cues: ['Pega el pecho al soporte y estira bien los omóplatos al inicio.', 'Tira pensando en llevar los codos detrás del torso.', 'Pausa breve en contracción máxima.']
  },
  {
    id: 'remo-invertido-australiano',
    name: 'Remo invertido (Dominadas australianas)',
    primary: 'espalda', secondary: ['biceps', 'trapecio', 'abdomen'], equipment: 'peso_corporal', pattern: 'pull',
    bodyweight: true, bwFactor: 0.65, repRange: [8, 15], restSec: 90, goldRefKg: 72,
    cues: ['Cuerpo rígido como tabla bajo una barra fija o anillas.', 'Lleva el pecho hacia la barra apretando la espalda alta.', 'Baja despacio hasta extender totalmente los codos.']
  },
  {
    id: 'remo-banda-elastica',
    name: 'Remo sentado con banda elástica',
    primary: 'espalda', secondary: ['biceps', 'trapecio'], equipment: 'bandas', pattern: 'pull',
    repRange: [12, 20], restSec: 75, goldRefKg: 35,
    cues: ['Engancha la banda alrededor de los pies con espalda recta.', 'Tira hacia la cintura manteniendo hombros alejados de las orejas.', 'Sostén 1 segundo la contracción para compensar la curva elástica.']
  },

  // ==================== HOMBROS (13) ====================
  {
    id: 'press-militar-barra',
    name: 'Press militar de pie con barra',
    primary: 'hombros', secondary: ['triceps', 'trapecio', 'abdomen'], equipment: 'barra', pattern: 'push',
    repRange: [5, 10], restSec: 150, goldRefKg: 64,
    cues: ['Aprieta glúteos y abdomen para proteger la zona lumbar.', 'Empuja la barra en línea vertical pasando cerca del rostro.', 'Mete suavemente la cabeza adelante al bloquear arriba.']
  },
  {
    id: 'press-hombros-mancuernas',
    name: 'Press de hombros sentado con mancuernas',
    primary: 'hombros', secondary: ['triceps', 'trapecio'], equipment: 'mancuernas', pattern: 'push',
    repRange: [6, 12], restSec: 120, goldRefKg: 30,
    cues: ['Respaldo a 75 u 80 grados y codos ligeramente adelantados en plano escapular.', 'Baja hasta la altura de las orejas o barbilla.', 'Empuja arriba sin chocar las mancuernas ni arquear la espalda.']
  },
  {
    id: 'press-arnold',
    name: 'Press Arnold con mancuernas',
    primary: 'hombros', secondary: ['triceps'], equipment: 'mancuernas', pattern: 'push',
    repRange: [8, 12], restSec: 105, goldRefKg: 26,
    cues: ['Empieza con las palmas mirándote frente al pecho superior.', 'Rota suavemente las muñecas hacia afuera mientras empujas arriba.', 'Invierte el giro con control al descender.']
  },
  {
    id: 'elevaciones-laterales-mancuernas',
    name: 'Elevaciones laterales con mancuernas',
    primary: 'hombros', secondary: ['trapecio'], equipment: 'mancuernas', pattern: 'push',
    repRange: [12, 20], restSec: 75, goldRefKg: 16,
    cues: ['Eleva ligeramente hacia adelante en plano escapular (~30 grados).', 'Piensa en empujar las mancuernas hacia las paredes laterales, no solo arriba.', 'Detente al nivel de los hombros sin encoger el trapecio.']
  },
  {
    id: 'elevaciones-laterales-polea',
    name: 'Elevaciones laterales en polea baja',
    primary: 'hombros', secondary: ['trapecio'], equipment: 'polea', pattern: 'push',
    unilateral: true, repRange: [12, 20], restSec: 60, goldRefKg: 14,
    cues: ['Coloca la polea a la altura de la muñeca para máxima tensión inicial.', 'Lleva el brazo hacia un lado con ligera flexión de codo.', 'Controla la bajada cruzando ligeramente por delante o detrás del muslo.']
  },
  {
    id: 'elevaciones-frontales-mancuernas',
    name: 'Elevaciones frontales con mancuernas',
    primary: 'hombros', secondary: ['pecho'], equipment: 'mancuernas', pattern: 'push',
    repRange: [10, 15], restSec: 75, goldRefKg: 16,
    cues: ['Evita impulsarte con la cadera manteniendo el torso firme.', 'Sube la mancuerna hasta la altura de los ojos.', 'Baja lentamente controlando el peso.']
  },
  {
    id: 'pajaros-mancuernas',
    name: 'Pájaros inclinados (Deltoides posterior)',
    primary: 'hombros', secondary: ['trapecio', 'espalda'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [12, 20], restSec: 75, goldRefKg: 15,
    cues: ['Inclina el torso casi paralelo al piso o apóyate en un banco inclinado.', 'Abre los brazos llevando los meñiques ligeramente hacia atrás.', 'Mantén la tensión en la parte posterior del hombro sin juntar escápulas en exceso.']
  },
  {
    id: 'cruces-posteriores-polea',
    name: 'Cruces inversos en polea (Deltoides posterior)',
    primary: 'hombros', secondary: ['trapecio'], equipment: 'polea', pattern: 'pull',
    repRange: [12, 20], restSec: 75, goldRefKg: 16,
    cues: ['Toma los cables cruzados a la altura de los hombros sin maneral o con asa.', 'Abre en diagonal hacia atrás manteniendo brazos largos.', 'Regresa controlado sin perder tensión.']
  },
  {
    id: 'pec-deck-inverso',
    name: 'Aperturas inversas en máquina (Reverse Pec Deck)',
    primary: 'hombros', secondary: ['trapecio'], equipment: 'maquina', pattern: 'pull',
    repRange: [12, 18], restSec: 75, goldRefKg: 58,
    cues: ['Pecho apoyado en la almohadilla con agarre neutro.', 'Empuja los brazos hacia atrás en arco amplio.', 'Evita encoger los hombros hacia las orejas.']
  },
  {
    id: 'press-hombros-maquina',
    name: 'Press de hombros en máquina',
    primary: 'hombros', secondary: ['triceps'], equipment: 'maquina', pattern: 'push',
    repRange: [8, 12], restSec: 120, goldRefKg: 70,
    cues: ['Ajusta el asiento para iniciar a la altura de la barbilla.', 'Empuja arriba sin despegar la cabeza ni la espalda del respaldo.', 'Baja controlado manteniendo tensión constante.']
  },
  {
    id: 'elevacion-lateral-maquina',
    name: 'Elevaciones laterales en máquina',
    primary: 'hombros', secondary: ['trapecio'], equipment: 'maquina', pattern: 'push',
    repRange: [12, 18], restSec: 75, goldRefKg: 50,
    cues: ['Alinea el eje de la máquina con tu articulación del hombro.', 'Eleva guiando el movimiento con los codos, no con las manos.', 'Haz una breve pausa en la parte superior.']
  },
  {
    id: 'flexiones-pica',
    name: 'Flexiones en pica (Pike Push-ups)',
    primary: 'hombros', secondary: ['triceps', 'pecho'], equipment: 'peso_corporal', pattern: 'push',
    bodyweight: true, bwFactor: 0.72, repRange: [8, 15], restSec: 90, goldRefKg: 76,
    cues: ['Forma una V invertida elevando bien la cadera.', 'Baja la coronilla hacia adelante entre las manos.', 'Empuja extendiendo brazos por encima de la cabeza.']
  },
  {
    id: 'press-kettlebell-unilateral',
    name: 'Press militar con kettlebell a una mano',
    primary: 'hombros', secondary: ['triceps', 'abdomen'], equipment: 'bandas', pattern: 'push',
    unilateral: true, repRange: [6, 12], restSec: 90, goldRefKg: 26,
    cues: ['Coloca la pesa en posición de rack con muñeca recta.', 'Activa el core para no inclinarte hacia el lado contrario.', 'Empuja verticalmente hasta alinear bíceps con la oreja.']
  },

  // ==================== TRAPECIO Y ESPALDA ALTA (6) ====================
  {
    id: 'encogimientos-barra',
    name: 'Encogimientos de trapecio con barra',
    primary: 'trapecio', secondary: ['antebrazos'], equipment: 'barra', pattern: 'pull',
    repRange: [10, 15], restSec: 90, goldRefKg: 125,
    cues: ['Eleva los hombros recto hacia las orejas sin rotarlos.', 'Sostén 1 a 2 segundos en la cima para contracción real.', 'Desciende estirando completamente el trapecio.']
  },
  {
    id: 'encogimientos-mancuernas',
    name: 'Encogimientos con mancuernas',
    primary: 'trapecio', secondary: ['antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [10, 16], restSec: 90, goldRefKg: 42,
    cues: ['Inclina el torso 10 grados adelante para alinear mejor las fibras.', 'Sube los hombros hacia arriba y ligeramente atrás.', 'Controla la bajada sin dejar rebotar los brazos.']
  },
  {
    id: 'face-pull-polea',
    name: 'Face Pull en polea con cuerda',
    primary: 'trapecio', secondary: ['hombros', 'espalda'], equipment: 'polea', pattern: 'pull',
    repRange: [12, 20], restSec: 75, goldRefKg: 34,
    cues: ['Polea a la altura del rostro; tira separando la cuerda hacia las orejas.', 'Termina en postura de doble bíceps rotando externamente los hombros.', 'Excelente para postura y salud del manguito rotador.']
  },
  {
    id: 'remo-menton-barra',
    name: 'Remo al mentón agarre ancho (barra o EZ)',
    primary: 'trapecio', secondary: ['hombros', 'biceps'], equipment: 'barra', pattern: 'pull',
    repRange: [10, 15], restSec: 90, goldRefKg: 52,
    cues: ['Usa agarre al ancho de los hombros para proteger el hombro.', 'Sube guiando con los codos hasta la altura del pecho superior.', 'Evita tirar demasiado arriba si notas molestia articular.']
  },
  {
    id: 'encogimientos-polea',
    name: 'Encogimientos en polea baja',
    primary: 'trapecio', secondary: ['antebrazos'], equipment: 'polea', pattern: 'pull',
    repRange: [12, 18], restSec: 75, goldRefKg: 75,
    cues: ['Aprovecha la tensión constante del cable desde el inicio.', 'Aprieta los hombros hacia arriba 1 segundo.', 'Mantén la cabeza neutra sin adelantar el cuello.']
  },
  {
    id: 'paseo-granjero',
    name: 'Paseo del granjero (Farmer Walk)',
    primary: 'trapecio', secondary: ['antebrazos', 'abdomen'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [8, 15], restSec: 90, goldRefKg: 44,
    cues: ['Registra las repeticiones como bloques de 5 metros o segundos caminados.', 'Pecho erguido, hombros firmes atrás y pasos cortos controlados.', 'Fortalece trapecio, agarre y estabilidad central.']
  },

  // ==================== BICEPS (10) ====================
  {
    id: 'curl-barra-recta',
    name: 'Curl de bíceps con barra recta',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'barra', pattern: 'pull',
    repRange: [8, 12], restSec: 90, goldRefKg: 48,
    cues: ['Mantén los codos fijos a los costados del torso.', 'Sube sin balancear la espalda baja.', 'Controla el descenso en 2 segundos hasta casi extender por completo.']
  },
  {
    id: 'curl-barra-ez',
    name: 'Curl de bíceps con barra Z (EZ)',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'barra', pattern: 'pull',
    repRange: [8, 12], restSec: 90, goldRefKg: 48,
    cues: ['El agarre semineutro alivia la tensión en las muñecas.', 'Aprieta el bíceps arriba sin llevar los codos hacia adelante en exceso.', 'Baja despacio estirando por completo el brazo.']
  },
  {
    id: 'curl-mancuernas-alterno',
    name: 'Curl alterno con mancuernas',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    unilateral: true, repRange: [8, 14], restSec: 75, goldRefKg: 20,
    cues: ['Empieza neutro y supina (gira el meñique hacia arriba) al subir.', 'Alterna brazos manteniendo el tronco completamente quieto.', 'Controla cada bajada sin balanceo.']
  },
  {
    id: 'curl-martillo',
    name: 'Curl martillo con mancuernas',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [8, 14], restSec: 75, goldRefKg: 22,
    cues: ['Mantén las palmas enfrentadas durante todo el movimiento.', 'Enfoca el braquial y braquiorradial para mayor grosor de brazo.', 'Evita subir los hombros al flexionar.']
  },
  {
    id: 'curl-inclinado-mancuernas',
    name: 'Curl en banco inclinado con mancuernas',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [10, 14], restSec: 90, goldRefKg: 17,
    cues: ['Banco a 45 grados para estirar al máximo la cabeza larga del bíceps.', 'Deja los brazos colgando perpendiculares al piso y fija los codos atrás.', 'Sube con control sin adelantar los hombros.']
  },
  {
    id: 'curl-predicador-ez',
    name: 'Curl predicador (banco Scott) con barra Z',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'barra', pattern: 'pull',
    repRange: [8, 12], restSec: 90, goldRefKg: 42,
    cues: ['Apoya firmemente la parte posterior de los brazos sobre el acolchado.', 'Baja controlado sin hiperextender bruscamente el codo.', 'Sube contrayendo fuerte en la zona media del rango.']
  },
  {
    id: 'curl-concentrado',
    name: 'Curl concentrado con mancuerna',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    unilateral: true, repRange: [10, 15], restSec: 60, goldRefKg: 18,
    cues: ['Apoya el tríceps en la cara interna del muslo.', 'Flexiona lentamente girando ligeramente la muñeca arriba.', 'Aislamiento puro sin participación de espalda.']
  },
  {
    id: 'curl-polea-baja',
    name: 'Curl en polea baja con barra recta',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'polea', pattern: 'pull',
    repRange: [10, 15], restSec: 75, goldRefKg: 44,
    cues: ['Mantén tensión continua desde el inicio del recorrido.', 'Codos pegados a las costillas y pecho abierto.', 'Baja suavemente resistiendo el cable.']
  },
  {
    id: 'curl-bayesian-polea',
    name: 'Curl Bayesian en polea (brazo atrás)',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'polea', pattern: 'pull',
    unilateral: true, repRange: [10, 15], restSec: 60, goldRefKg: 18,
    cues: ['Da un paso adelante de la polea baja para extender el hombro atrás.', 'Flexiona el codo manteniendo el brazo fijo detrás de la línea del torso.', 'Excelente estímulo en estiramiento máximo del bíceps.']
  },
  {
    id: 'curl-predicador-maquina',
    name: 'Curl de bíceps en máquina predicador',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'maquina', pattern: 'pull',
    repRange: [10, 15], restSec: 75, goldRefKg: 50,
    cues: ['Ajusta el asiento para alinear los codos con la polea de giro.', 'Realiza repeticiones lentas y controladas hasta el fallo técnico.', 'Evita despegar el pecho del soporte.']
  },

  // ==================== TRICEPS (10) ====================
  {
    id: 'press-banca-cerrado',
    name: 'Press de banca agarre cerrado',
    primary: 'triceps', secondary: ['pecho', 'hombros'], equipment: 'barra', pattern: 'push',
    repRange: [6, 10], restSec: 120, goldRefKg: 84,
    cues: ['Toma la barra al ancho exacto de los hombros (no más cerrada para cuidar muñecas).', 'Baja con los codos cerca del torso hacia el pecho inferior.', 'Empuja extendiendo fuerte el tríceps arriba.']
  },
  {
    id: 'press-frances-ez',
    name: 'Press francés con barra Z (Rompecráneos)',
    primary: 'triceps', secondary: ['antebrazos'], equipment: 'barra', pattern: 'push',
    repRange: [8, 12], restSec: 90, goldRefKg: 42,
    cues: ['Inclina los brazos ligeramente atrás para mantener tensión arriba.', 'Flexiona llevando la barra detrás de la coronilla para estirar la cabeza larga.', 'Extiende sin abrir en exceso los codos.']
  },
  {
    id: 'extension-polea-cuerda',
    name: 'Extensión de tríceps en polea con cuerda',
    primary: 'triceps', secondary: [], equipment: 'polea', pattern: 'push',
    repRange: [10, 15], restSec: 75, goldRefKg: 38,
    cues: ['Fija los codos a los costados con ligera inclinación del torso.', 'Extiende abajo abriendo ligeramente los extremos de la cuerda.', 'Sube controlando hasta superar los 90 grados de flexión.']
  },
  {
    id: 'extension-polea-barra',
    name: 'Jalón de tríceps en polea con barra recta',
    primary: 'triceps', secondary: [], equipment: 'polea', pattern: 'push',
    repRange: [8, 14], restSec: 75, goldRefKg: 46,
    cues: ['Empuja hacia abajo manteniendo los hombros bajos y fijos.', 'Aprieta los tríceps al extender completamente los codos.', 'Evita dejarte llevar hacia arriba por el peso.']
  },
  {
    id: 'extension-katana-polea',
    name: 'Extensión sobre la cabeza en polea con cuerda',
    primary: 'triceps', secondary: [], equipment: 'polea', pattern: 'push',
    repRange: [10, 15], restSec: 75, goldRefKg: 34,
    cues: ['De espaldas a la polea, inclina ligeramente el torso y fija codos arriba.', 'Extiende hacia adelante y arriba estirando la cabeza larga al regresar.', 'Uno de los mejores ejercicios científicos para hipertrofia de tríceps.']
  },
  {
    id: 'extension-triceps-unilateral-polea',
    name: 'Extensión de tríceps a una mano en polea',
    primary: 'triceps', secondary: [], equipment: 'polea', pattern: 'push',
    unilateral: true, repRange: [10, 15], restSec: 60, goldRefKg: 18,
    cues: ['Sujeta directamente el cable o un asa cruzando ligeramente el cuerpo.', 'Mantén el codo completamente estable al extender.', 'Corrige asimetrías de fuerza entre brazo izquierdo y derecho.']
  },
  {
    id: 'extension-copa-mancuerna',
    name: 'Extensión copa sobre cabeza con mancuerna',
    primary: 'triceps', secondary: [], equipment: 'mancuernas', pattern: 'push',
    repRange: [10, 14], restSec: 90, goldRefKg: 34,
    cues: ['Sujeta una mancuerna con ambas manos detrás de la cabeza.', 'Mantén los codos apuntando hacia el techo sin abrirlos demasiado.', 'Baja profundamente y extiende con control.']
  },
  {
    id: 'patada-triceps-mancuerna',
    name: 'Patada de tríceps con mancuerna',
    primary: 'triceps', secondary: [], equipment: 'mancuernas', pattern: 'push',
    unilateral: true, repRange: [12, 16], restSec: 60, goldRefKg: 14,
    cues: ['Apoya la mano libre en un banco con el codo del brazo de trabajo paralelo al piso.', 'Extiende completamente atrás pausando 1 segundo.', 'No bajes el brazo superior durante el movimiento.']
  },
  {
    id: 'fondos-triceps-maquina',
    name: 'Fondos de tríceps sentado en máquina',
    primary: 'triceps', secondary: ['pecho', 'hombros'], equipment: 'maquina', pattern: 'push',
    repRange: [8, 12], restSec: 90, goldRefKg: 88,
    cues: ['Torso erguido y codos pegados al cuerpo.', 'Empuja hacia abajo extendiendo completamente el tríceps.', 'Sube con control sin encoger los hombros.']
  },
  {
    id: 'flexiones-diamante',
    name: 'Flexiones diamante (Tríceps en casa)',
    primary: 'triceps', secondary: ['pecho', 'hombros'], equipment: 'peso_corporal', pattern: 'push',
    bodyweight: true, bwFactor: 0.68, repRange: [8, 16], restSec: 90, goldRefKg: 76,
    cues: ['Coloca las manos juntas debajo del esternón formando un triángulo.', 'Mantén los codos cerca del cuerpo al bajar.', 'Empuja extendiendo totalmente los brazos.']
  },

  // ==================== ANTEBRAZOS (5) ====================
  {
    id: 'curl-muneca-barra',
    name: 'Curl de muñeca con barra',
    primary: 'antebrazos', secondary: [], equipment: 'barra', pattern: 'pull',
    repRange: [12, 20], restSec: 60, goldRefKg: 36,
    cues: ['Apoya los antebrazos sobre un banco con palmas hacia arriba.', 'Deja rodar suavemente la barra hasta los dedos y flexiona la muñeca arriba.', 'Movimiento lento para máxima quemazón en flexores.']
  },
  {
    id: 'curl-muneca-inverso-barra',
    name: 'Curl inverso con barra (antebrazos y braquiorradial)',
    primary: 'antebrazos', secondary: ['biceps'], equipment: 'barra', pattern: 'pull',
    repRange: [10, 15], restSec: 60, goldRefKg: 34,
    cues: ['Toma la barra con agarre prono (palmas hacia abajo).', 'Mantén muñecas rectas al flexionar los codos.', 'Controla la bajada para desarrollar extensores del antebrazo.']
  },
  {
    id: 'curl-muneca-mancuernas',
    name: 'Curl de muñeca con mancuernas',
    primary: 'antebrazos', secondary: [], equipment: 'mancuernas', pattern: 'pull',
    repRange: [12, 20], restSec: 60, goldRefKg: 16,
    cues: ['Apoya los antebrazos en los muslos o un banco.', 'Flexiona arriba sosteniendo 1 segundo.', 'Evita usar impulso de los codos.']
  },
  {
    id: 'colgado-barra-agarre',
    name: 'Colgado en barra (Dead Hang)',
    primary: 'antebrazos', secondary: ['espalda'], equipment: 'peso_corporal', pattern: 'pull',
    bodyweight: true, bwFactor: 0.9, repRange: [10, 30], restSec: 75, goldRefKg: 95,
    cues: ['Registra las repeticiones como bloques de 2 segundos colgado.', 'Agarra firme con el pulgar envolviendo la barra.', 'Descomprime hombros y dispara la fuerza de agarre.']
  },
  {
    id: 'curl-inverso-polea',
    name: 'Curl inverso en polea baja',
    primary: 'antebrazos', secondary: ['biceps'], equipment: 'polea', pattern: 'pull',
    repRange: [12, 18], restSec: 60, goldRefKg: 32,
    cues: ['Agarre prono con barra recta en polea inferior.', 'Mantén codos pegados al cuerpo y tensión constante.', 'Ideal como remate al final de sesiones de tirón.']
  },

  // ==================== CUADRICEPS (14) ====================
  {
    id: 'sentadilla-barra',
    name: 'Sentadilla trasera con barra',
    primary: 'cuadriceps', secondary: ['gluteos', 'isquiotibiales', 'abdomen'], equipment: 'barra', pattern: 'legs',
    repRange: [5, 10], restSec: 180, goldRefKg: 130,
    cues: ['Toma aire hacia el abdomen (bracing) antes de iniciar el descenso.', 'Baja rompiendo el paralelo con rodillas alineadas con las puntas de los pies.', 'Sube empujando el suelo con todo el pie y el pecho firme.']
  },
  {
    id: 'sentadilla-frontal-barra',
    name: 'Sentadilla frontal con barra',
    primary: 'cuadriceps', secondary: ['gluteos', 'abdomen', 'trapecio'], equipment: 'barra', pattern: 'legs',
    repRange: [5, 10], restSec: 180, goldRefKg: 105,
    cues: ['Apoya la barra sobre los deltoides anteriores con codos bien altos.', 'Mantén el torso lo más vertical posible al descender.', 'Gran énfasis en cuádriceps y core.']
  },
  {
    id: 'sentadilla-goblet',
    name: 'Sentadilla Goblet con mancuerna o kettlebell',
    primary: 'cuadriceps', secondary: ['gluteos', 'abdomen'], equipment: 'mancuernas', pattern: 'legs',
    repRange: [8, 15], restSec: 90, goldRefKg: 40,
    cues: ['Sostén la pesa pegada al pecho con los codos apuntando abajo.', 'Baja profundo entre las rodillas manteniendo talones apoyados.', 'Ideal para aprender técnica o entrenar en casa.']
  },
  {
    id: 'sentadilla-bulgara',
    name: 'Sentadilla búlgara con mancuernas',
    primary: 'cuadriceps', secondary: ['gluteos', 'isquiotibiales'], equipment: 'mancuernas', pattern: 'legs',
    unilateral: true, repRange: [8, 12], restSec: 120, goldRefKg: 30,
    cues: ['Apoya el empeine trasero en un banco y da un paso cómodo adelante.', 'Baja verticalmente llevando la rodilla trasera cerca del suelo.', 'Empuja firme con el talón y mediopié delantero.']
  },
  {
    id: 'zancadas-mancuernas',
    name: 'Zancadas caminando con mancuernas',
    primary: 'cuadriceps', secondary: ['gluteos', 'isquiotibiales'], equipment: 'mancuernas', pattern: 'legs',
    unilateral: true, repRange: [10, 16], restSec: 105, goldRefKg: 28,
    cues: ['Da pasos largos controlados evitando golpear la rodilla trasera.', 'Mantén el torso erguido y la mirada al frente.', 'Aprieta glúteo y cuádriceps en cada paso.']
  },
  {
    id: 'prensa-piernas-45',
    name: 'Prensa de piernas inclinada 45 grados',
    primary: 'cuadriceps', secondary: ['gluteos', 'isquiotibiales'], equipment: 'maquina', pattern: 'legs',
    repRange: [8, 15], restSec: 150, goldRefKg: 230,
    cues: ['Coloca los pies en la zona media-baja de la plataforma para enfatizar cuádriceps.', 'Baja al máximo sin que la zona lumbar se despegue del respaldo.', 'Empuja sin bloquear agresivamente las rodillas.']
  },
  {
    id: 'sentadilla-hack',
    name: 'Sentadilla Hack en máquina',
    primary: 'cuadriceps', secondary: ['gluteos'], equipment: 'maquina', pattern: 'legs',
    repRange: [8, 12], restSec: 150, goldRefKg: 145,
    cues: ['Espalda y cabeza apoyadas por completo en el carro.', 'Desciende con máxima flexión de rodilla controlando el peso.', 'Empuja con fuerza manteniendo los talones firmes.']
  },
  {
    id: 'extension-cuadriceps-maquina',
    name: 'Extensión de cuádriceps en máquina',
    primary: 'cuadriceps', secondary: [], equipment: 'maquina', pattern: 'legs',
    repRange: [10, 15], restSec: 90, goldRefKg: 88,
    cues: ['Alinea la rodilla con el eje de rotación y sujeta firme las asas.', 'Extiende por completo sosteniendo 1 segundo arriba.', 'Desciende lentamente para activar el recto femoral.']
  },
  {
    id: 'sentadilla-pendulo',
    name: 'Sentadilla en péndulo (Pendulum Squat)',
    primary: 'cuadriceps', secondary: ['gluteos'], equipment: 'maquina', pattern: 'legs',
    repRange: [8, 12], restSec: 150, goldRefKg: 90,
    cues: ['Permite profundidad extrema sin carga compresiva en la espalda baja.', 'Controla la parte más baja sin rebotar.', 'Empuja explosivo en la subida.']
  },
  {
    id: 'sentadilla-smith',
    name: 'Sentadilla en máquina Smith',
    primary: 'cuadriceps', secondary: ['gluteos'], equipment: 'maquina', pattern: 'legs',
    repRange: [8, 12], restSec: 120, goldRefKg: 120,
    cues: ['Coloca los pies ligeramente adelantados bajo la barra.', 'Desciende con el torso erguido buscando buena flexión de rodilla.', 'Controla cada repetición de principio a fin.']
  },
  {
    id: 'subida-cajon',
    name: 'Subida al cajón con mancuernas (Step-up)',
    primary: 'cuadriceps', secondary: ['gluteos'], equipment: 'mancuernas', pattern: 'legs',
    unilateral: true, repRange: [8, 14], restSec: 90, goldRefKg: 22,
    cues: ['Usa un cajón a la altura de la rodilla.', 'Sube empujando solo con la pierna de arriba sin impulsarte con el pie trasero.', 'Desciende despacio en 2 segundos.']
  },
  {
    id: 'sentadilla-sissy',
    name: 'Sentadilla Sissy (asistida o con soporte)',
    primary: 'cuadriceps', secondary: ['abdomen'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.7, repRange: [10, 15], restSec: 90, goldRefKg: 74,
    cues: ['Mantén cadera y torso en una misma línea recta al inclinarte atrás.', 'Flexiona las rodillas hacia adelante controlando el estiramiento.', 'Excelente aislador del recto femoral.']
  },
  {
    id: 'sentadilla-pistol',
    name: 'Sentadilla Pistol (a una pierna)',
    primary: 'cuadriceps', secondary: ['gluteos', 'abdomen'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 1.0, unilateral: true, repRange: [5, 10], restSec: 120, goldRefKg: 92,
    cues: ['Extiende la pierna libre al frente y baja despacio manteniendo equilibrio.', 'Puedes apoyarte suavemente en un marco al aprenderla.', 'Sube firme sin colapsar la rodilla hacia adentro.']
  },
  {
    id: 'sentadilla-peso-corporal',
    name: 'Sentadilla libre (Peso corporal)',
    primary: 'cuadriceps', secondary: ['gluteos'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.65, repRange: [15, 30], restSec: 60, goldRefKg: 75,
    cues: ['Pies al ancho de hombros y rodillas alineadas con las puntas.', 'Baja hasta romper el paralelo manteniendo pecho erguido.', 'Sube contrayendo cuádriceps y glúteos.']
  },

  // ==================== ISQUIOTIBIALES (10) ====================
  {
    id: 'peso-muerto-barra',
    name: 'Peso muerto convencional con barra',
    primary: 'isquiotibiales', secondary: ['gluteos', 'espalda', 'trapecio', 'antebrazos'], equipment: 'barra', pattern: 'legs',
    repRange: [3, 8], restSec: 180, goldRefKg: 160,
    cues: ['Barra pegada a las espinillas sobre la mitad del pie.', 'Tensa dorsales y core antes de despegar, empujando el suelo con las piernas.', 'Bloquea llevando la cadera hacia la barra sin hiperextender la espalda.']
  },
  {
    id: 'peso-muerto-rumano-barra',
    name: 'Peso muerto rumano con barra (RDL)',
    primary: 'isquiotibiales', secondary: ['gluteos', 'espalda', 'antebrazos'], equipment: 'barra', pattern: 'legs',
    repRange: [6, 12], restSec: 150, goldRefKg: 128,
    cues: ['Desbloquea ligeramente las rodillas y lleva la cadera atrás como cerrando una puerta.', 'Baja la barra pegada a los muslos hasta sentir estiramiento firme en isquios.', 'Sube contrayendo glúteos e isquiotibiales sin redondear la lumbar.']
  },
  {
    id: 'peso-muerto-rumano-mancuernas',
    name: 'Peso muerto rumano con mancuernas',
    primary: 'isquiotibiales', secondary: ['gluteos', 'antebrazos'], equipment: 'mancuernas', pattern: 'legs',
    repRange: [8, 12], restSec: 120, goldRefKg: 40,
    cues: ['Desliza las mancuernas cerca de los muslos y espinillas.', 'Mantén la mirada en un punto diagonal al suelo para cuello neutro.', 'Sube empujando la cadera hacia adelante.']
  },
  {
    id: 'peso-muerto-piernas-rigidas',
    name: 'Peso muerto piernas semirrígidas',
    primary: 'isquiotibiales', secondary: ['gluteos', 'espalda'], equipment: 'barra', pattern: 'legs',
    repRange: [8, 12], restSec: 120, goldRefKg: 115,
    cues: ['Rodillas casi extendidas con bisagra pura de cadera.', 'Controla la bajada lenta sintiendo el estiramiento posterior.', 'Mantén la columna neutra durante todo el recorrido.']
  },
  {
    id: 'buenos-dias-barra',
    name: 'Buenos días con barra (Good Morning)',
    primary: 'isquiotibiales', secondary: ['gluteos', 'espalda'], equipment: 'barra', pattern: 'legs',
    repRange: [8, 12], restSec: 120, goldRefKg: 82,
    cues: ['Coloca la barra en espalda alta como en sentadilla.', 'Empuja la cadera hacia atrás inclinando el torso con espalda plana.', 'Regresa arriba extendiendo la cadera con control.']
  },
  {
    id: 'curl-femoral-tumbado',
    name: 'Curl femoral tumbado en máquina',
    primary: 'isquiotibiales', secondary: ['pantorrillas'], equipment: 'maquina', pattern: 'legs',
    repRange: [10, 15], restSec: 90, goldRefKg: 66,
    cues: ['Mantén la cadera pegada al banco evitando levantar los glúteos.', 'Flexiona llevando el rodillo hacia atrás y pausa 1 segundo.', 'Baja lentamente resistiendo el peso.']
  },
  {
    id: 'curl-femoral-sentado',
    name: 'Curl femoral sentado en máquina',
    primary: 'isquiotibiales', secondary: ['pantorrillas'], equipment: 'maquina', pattern: 'legs',
    repRange: [10, 15], restSec: 90, goldRefKg: 75,
    cues: ['Fija bien el soporte sobre los muslos; al estar sentado estiras más el isquio.', 'Lleva los talones lo más atrás posible bajo el asiento.', 'Controla la extensión lenta en 2 a 3 segundos.']
  },
  {
    id: 'curl-nordico',
    name: 'Curl nórdico (Nordic Hamstring Curl)',
    primary: 'isquiotibiales', secondary: ['gluteos', 'pantorrillas'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.85, repRange: [4, 10], restSec: 120, goldRefKg: 95,
    cues: ['Fija los tobillos bajo un soporte o compañero.', 'Desciende el torso recto lo más despacio posible frenando con los isquios.', 'Impúlsate suavemente con las manos desde el piso si aún no subes solo.']
  },
  {
    id: 'swing-kettlebell',
    name: 'Swing con kettlebell',
    primary: 'isquiotibiales', secondary: ['gluteos', 'espalda', 'abdomen'], equipment: 'bandas', pattern: 'legs',
    repRange: [12, 20], restSec: 75, goldRefKg: 28,
    cues: ['Bisagra explosiva de cadera, no sentadilla ni elevación de brazos.', 'Los brazos actúan como cuerdas y la pesa flota hasta la altura del pecho.', 'Aprieta glúteos y abdomen al final de cada impulso.']
  },
  {
    id: 'curl-femoral-deslizante',
    name: 'Curl femoral deslizante en suelo (Sliders)',
    primary: 'isquiotibiales', secondary: ['gluteos'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.7, repRange: [10, 15], restSec: 75, goldRefKg: 72,
    cues: ['Acostado boca arriba con toallas bajo los talones y cadera elevada.', 'Extiende lentamente las piernas y recógelas jalando con los isquiotibiales.', 'Mantén el glúteo elevado durante toda la serie.']
  },

  // ==================== GLUTEOS (11) ====================
  {
    id: 'hip-thrust-barra',
    name: 'Hip Thrust con barra (Empuje de cadera)',
    primary: 'gluteos', secondary: ['isquiotibiales', 'cuadriceps'], equipment: 'barra', pattern: 'legs',
    repRange: [8, 12], restSec: 150, goldRefKg: 145,
    cues: ['Apoya la punta inferior de las escápulas en el banco y usa almohadilla.', 'Mantén la barbilla hacia el pecho y empuja con talones hasta alinear torso y muslos.', 'Sostén 1 segundo arriba apretando fuerte los glúteos sin arquear la lumbar.']
  },
  {
    id: 'hip-thrust-maquina',
    name: 'Hip Thrust en máquina',
    primary: 'gluteos', secondary: ['isquiotibiales'], equipment: 'maquina', pattern: 'legs',
    repRange: [8, 15], restSec: 120, goldRefKg: 140,
    cues: ['Ajusta el cinturón sobre la cadera y pies a 90 grados arriba.', 'Empuja de forma explosiva y pausa en la cima.', 'Desciende controlado buscando buen rango de cadera.']
  },
  {
    id: 'puente-gluteo-barra',
    name: 'Puente de glúteo en suelo con barra',
    primary: 'gluteos', secondary: ['isquiotibiales'], equipment: 'barra', pattern: 'legs',
    repRange: [8, 15], restSec: 120, goldRefKg: 135,
    cues: ['Espalda apoyada en el suelo y rodillas flexionadas cerca de los glúteos.', 'Eleva la cadera haciendo retroversión pélvica en la cima.', 'Menor rango que el hip thrust, ideal para sobrecarga pesada.']
  },
  {
    id: 'peso-muerto-sumo',
    name: 'Peso muerto sumo con barra',
    primary: 'gluteos', secondary: ['cuadriceps', 'isquiotibiales', 'espalda'], equipment: 'barra', pattern: 'legs',
    repRange: [4, 8], restSec: 180, goldRefKg: 162,
    cues: ['Postura amplia con puntas de los pies rotadas hacia afuera.', 'Abre las rodillas alineadas con los pies y mantén el torso más vertical.', 'Empuja el suelo hacia afuera y bloquea apretando glúteos.']
  },
  {
    id: 'patada-gluteo-polea',
    name: 'Patada de glúteo en polea baja',
    primary: 'gluteos', secondary: ['isquiotibiales'], equipment: 'polea', pattern: 'legs',
    unilateral: true, repRange: [12, 18], restSec: 60, goldRefKg: 26,
    cues: ['Inclina el torso 30 grados sujetándote a la estructura con abdomen firme.', 'Lleva la pierna hacia atrás y ligeramente en diagonal sin arquear la lumbar.', 'Pausa arriba 1 segundo sintiendo el glúteo mayor.']
  },
  {
    id: 'abduccion-cadera-polea',
    name: 'Abducción de cadera en polea baja',
    primary: 'gluteos', secondary: [], equipment: 'polea', pattern: 'legs',
    unilateral: true, repRange: [12, 20], restSec: 60, goldRefKg: 20,
    cues: ['De lado a la polea, eleva la pierna lateralmente sin inclinar el torso.', 'Enfoca el glúteo medio para redondez lateral y estabilidad de cadera.', 'Regresa cruzando despacio por delante.']
  },
  {
    id: 'abduccion-cadera-maquina',
    name: 'Abducción de cadera en máquina',
    primary: 'gluteos', secondary: [], equipment: 'maquina', pattern: 'legs',
    repRange: [12, 20], restSec: 75, goldRefKg: 82,
    cues: ['Puedes inclinarte ligeramente hacia adelante para mayor activación del glúteo medio.', 'Abre las rodillas controlando 1 segundo en apertura máxima.', 'Regresa despacio sin chocar las placas.']
  },
  {
    id: 'pull-through-polea',
    name: 'Pull-Through en polea baja con cuerda',
    primary: 'gluteos', secondary: ['isquiotibiales'], equipment: 'polea', pattern: 'legs',
    repRange: [10, 15], restSec: 90, goldRefKg: 48,
    cues: ['De espaldas a la polea, pasa la cuerda entre las piernas con brazos rectos.', 'Haz bisagra de cadera hacia atrás y extiende fuerte apretando glúteos.', 'Cero compresión en la espalda baja.']
  },
  {
    id: 'hiperextensiones-gluteos',
    name: 'Hiperextensiones en banco 45 grados (enfoque glúteo)',
    primary: 'gluteos', secondary: ['isquiotibiales', 'espalda'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.72, repRange: [10, 16], restSec: 90, goldRefKg: 84,
    cues: ['Ajusta el soporte debajo de la cadera y redondea levemente la espalda alta.', 'Sube contrayendo glúteos sin hiperextender la columna lumbar.', 'Sostén un disco o mancuerna contra el pecho para progresar.']
  },
  {
    id: 'puente-gluteo-unilateral',
    name: 'Puente de glúteo a una pierna',
    primary: 'gluteos', secondary: ['isquiotibiales'], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.85, unilateral: true, repRange: [10, 16], restSec: 60, goldRefKg: 80,
    cues: ['Mantén la pelvis nivelada sin dejar caer el lado de la pierna libre.', 'Empuja con el talón y sostén 1 segundo arriba.', 'Excelente entrenamiento de glúteo en casa.']
  },
  {
    id: 'caminata-lateral-banda',
    name: 'Caminata lateral con minibanda (Monster Walk)',
    primary: 'gluteos', secondary: ['cuadriceps'], equipment: 'bandas', pattern: 'legs',
    repRange: [12, 20], restSec: 60, goldRefKg: 25,
    cues: ['Coloca la banda sobre rodillas o tobillos en media sentadilla.', 'Da pasos laterales manteniendo tensión constante en la banda.', 'Activa profundamente el glúteo medio.']
  },

  // ==================== PANTORRILLAS (6) ====================
  {
    id: 'elevacion-talones-pie-maquina',
    name: 'Elevación de talones de pie en máquina',
    primary: 'pantorrillas', secondary: [], equipment: 'maquina', pattern: 'legs',
    repRange: [10, 16], restSec: 75, goldRefKg: 115,
    cues: ['Baja los talones al máximo pausando 1 segundo en el estiramiento inferior.', 'Sube empujando desde la base del dedo gordo hasta contracción completa.', 'Evita rebotar con el tendón de Aquiles.']
  },
  {
    id: 'elevacion-talones-sentado',
    name: 'Elevación de talones sentado (Sóleo)',
    primary: 'pantorrillas', secondary: [], equipment: 'maquina', pattern: 'legs',
    repRange: [12, 20], restSec: 75, goldRefKg: 75,
    cues: ['La flexión de rodilla enfoca directamente el músculo sóleo.', 'Haz un rango completo con pausa abajo y arriba.', 'Controla cada repetición sin prisas.']
  },
  {
    id: 'gemelos-prensa',
    name: 'Elevación de pantorrillas en prensa de piernas',
    primary: 'pantorrillas', secondary: [], equipment: 'maquina', pattern: 'legs',
    repRange: [10, 18], restSec: 75, goldRefKg: 170,
    cues: ['Apoya solo la parte anterior del pie en el borde inferior de la plataforma.', 'Mantén rodillas casi extendidas sin bloquear.', 'Estira lento y empuja fuerte con la punta del pie.']
  },
  {
    id: 'elevacion-talones-smith',
    name: 'Elevación de talones en máquina Smith',
    primary: 'pantorrillas', secondary: [], equipment: 'maquina', pattern: 'legs',
    repRange: [10, 16], restSec: 75, goldRefKg: 110,
    cues: ['Usa un escalón o discos debajo de las puntas para rango completo.', 'Pausa en el estiramiento inferior en cada repetición.', 'Mantén el core firme y cuerpo vertical.']
  },
  {
    id: 'elevacion-talones-mancuerna-unilateral',
    name: 'Elevación de talón a una pierna con mancuerna',
    primary: 'pantorrillas', secondary: [], equipment: 'mancuernas', pattern: 'legs',
    unilateral: true, repRange: [12, 18], restSec: 60, goldRefKg: 26,
    cues: ['Sujétate con la mano libre en un borde para equilibrarte.', 'Sube todo lo posible sobre el escalón y baja lento.', 'Gran ejercicio en casa o gimnasio sin esperar máquina.']
  },
  {
    id: 'elevacion-talones-peso-corporal',
    name: 'Elevación de talones en escalón (Peso corporal)',
    primary: 'pantorrillas', secondary: [], equipment: 'peso_corporal', pattern: 'legs',
    bodyweight: true, bwFactor: 0.9, repRange: [15, 25], restSec: 60, goldRefKg: 88,
    cues: ['Baja por debajo del nivel del escalón y mantén 1 segundo.', 'Sube lento hasta quedar completamente en puntas.', 'Realízalo a una pierna cuando domines 20 reps con ambas.']
  },

  // ==================== ABDOMEN Y CORE (10) ====================
  {
    id: 'crunch-polea-alta',
    name: 'Crunch abdominal en polea alta (Cable Crunch)',
    primary: 'abdomen', secondary: [], equipment: 'polea', pattern: 'core',
    repRange: [10, 18], restSec: 75, goldRefKg: 48,
    cues: ['Arrodillado con la cuerda a los lados de la cabeza y cadera fija.', 'Flexiona la columna acercando las costillas hacia la pelvis (no bajes solo cadera).', 'Exhala fuerte al contraer abajo.']
  },
  {
    id: 'elevacion-piernas-colgado',
    name: 'Elevación de piernas colgado en barra',
    primary: 'abdomen', secondary: ['antebrazos'], equipment: 'peso_corporal', pattern: 'core',
    bodyweight: true, bwFactor: 0.78, repRange: [8, 15], restSec: 90, goldRefKg: 86,
    cues: ['Sube las piernas enrollando la pelvis hacia arriba para activar el recto abdominal.', 'Evita balancearte controlando la bajada.', 'Flexiona rodillas si necesitas progresión intermedia.']
  },
  {
    id: 'rueda-abdominal',
    name: 'Rueda abdominal (Ab Wheel)',
    primary: 'abdomen', secondary: ['espalda', 'hombros'], equipment: 'peso_corporal', pattern: 'core',
    bodyweight: true, bwFactor: 0.78, repRange: [8, 16], restSec: 90, goldRefKg: 84,
    cues: ['Mantén retroversión pélvica (glúteos apretados) para que no caiga la lumbar.', 'Rueda hacia adelante tanto como mantengas control y vuelve jalando con abdomen.', 'Uno de los ejercicios de core con mayor activación electromiográfica.']
  },
  {
    id: 'plancha-abdominal',
    name: 'Plancha frontal (en bloques de 5s)',
    primary: 'abdomen', secondary: ['hombros', 'gluteos'], equipment: 'peso_corporal', pattern: 'core',
    bodyweight: true, bwFactor: 0.65, repRange: [8, 20], restSec: 60, goldRefKg: 78,
    cues: ['Registra las repeticiones en bloques de 5 segundos (ej. 12 = 60 seg).', 'Aprieta abdomen y glúteos empujando los codos hacia los pies.', 'Mantén la espalda recta sin hundir la cadera.']
  },
  {
    id: 'plancha-lateral',
    name: 'Plancha lateral (Oblicuos, bloques de 5s)',
    primary: 'abdomen', secondary: ['gluteos', 'hombros'], equipment: 'peso_corporal', pattern: 'core',
    bodyweight: true, bwFactor: 0.65, unilateral: true, repRange: [6, 14], restSec: 60, goldRefKg: 74,
    cues: ['Alinea hombro, cadera y tobillos en una recta lateral.', 'Empuja la cadera hacia arriba activando el oblicuo inferior.', 'Trabaja ambos lados por igual.']
  },
  {
    id: 'press-pallof-polea',
    name: 'Press Pallof en polea (Antirrotación)',
    primary: 'abdomen', secondary: ['hombros'], equipment: 'polea', pattern: 'core',
    unilateral: true, repRange: [10, 15], restSec: 60, goldRefKg: 24,
    cues: ['De lado a la polea a la altura del pecho, extiende los brazos al frente.', 'Resiste el giro del cable manteniendo pecho y cadera inmóviles.', 'Sostén 2 segundos con brazos extendidos.']
  },
  {
    id: 'lenador-polea',
    name: 'Leñador en polea (Woodchopper)',
    primary: 'abdomen', secondary: ['hombros'], equipment: 'polea', pattern: 'core',
    unilateral: true, repRange: [10, 15], restSec: 60, goldRefKg: 28,
    cues: ['Rota el torso en diagonal desde arriba hacia la cadera opuesta.', 'Genera la fuerza desde los oblicuos manteniendo brazos largos.', 'Controla el retorno sin dejarte jalar por el cable.']
  },
  {
    id: 'crunch-maquina',
    name: 'Crunch abdominal en máquina',
    primary: 'abdomen', secondary: [], equipment: 'maquina', pattern: 'core',
    repRange: [12, 18], restSec: 75, goldRefKg: 58,
    cues: ['Enróllate llevando el pecho hacia el ombligo, no solo jalando con los brazos.', 'Exhala al contraer y pausa 1 segundo.', 'Permite sobrecarga progresiva medible igual que cualquier músculo.']
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug (Bicho muerto)',
    primary: 'abdomen', secondary: [], equipment: 'peso_corporal', pattern: 'core',
    bodyweight: true, bwFactor: 0.55, repRange: [10, 20], restSec: 60, goldRefKg: 65,
    cues: ['Presiona la espalda baja contra el suelo en todo momento.', 'Extiende brazo y pierna contrarios exhalando despacio.', 'Excelente control lumbo-pélvico sin carga espinal.']
  },
  {
    id: 'giros-rusos-mancuerna',
    name: 'Giros rusos con mancuerna o disco',
    primary: 'abdomen', secondary: [], equipment: 'mancuernas', pattern: 'core',
    repRange: [14, 24], restSec: 60, goldRefKg: 18,
    cues: ['Inclina el torso 45 grados con espalda recta y abdomen firme.', 'Rota los hombros (no solo las manos) de lado a lado con control.', 'Apoya talones si prefieres mayor estabilidad lumbar.']
  },

  // ==================== EXTRAS COMPUESTOS / CALISTENIA (9) ====================
  {
    id: 'flexiones-inclinadas',
    name: 'Flexiones inclinadas (manos elevadas)',
    primary: 'pecho', secondary: ['triceps', 'hombros'], equipment: 'peso_corporal', pattern: 'push',
    bodyweight: true, bwFactor: 0.5, repRange: [12, 20], restSec: 75, goldRefKg: 60,
    cues: ['Apoya las manos en banco o superficie elevada estable.', 'Ideal para principiantes o series de alto volumen al fallo.', 'Baja el pecho hacia el borde con codos a 45 grados.']
  },
  {
    id: 'flexiones-declinadas',
    name: 'Flexiones declinadas (pies elevados)',
    primary: 'pecho', secondary: ['hombros', 'triceps'], equipment: 'peso_corporal', pattern: 'push',
    bodyweight: true, bwFactor: 0.74, repRange: [8, 16], restSec: 90, goldRefKg: 86,
    cues: ['Apoya los pies en un banco o silla para cargar el pectoral superior.', 'Mantén la zona media firme sin arquear la cadera.', 'Desciende controlado hasta casi tocar el suelo.']
  },
  {
    id: 'pullover-mancuerna',
    name: 'Pullover con mancuerna en banco',
    primary: 'espalda', secondary: ['pecho', 'triceps'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [10, 15], restSec: 90, goldRefKg: 32,
    cues: ['Baja la mancuerna detrás de la cabeza con codos semiflexionados.', 'Mantén la caja torácica controlada sin hiperextender la lumbar.', 'Sube tirando desde dorsales hasta quedar sobre el pecho.']
  },
  {
    id: 'jalon-unilateral-polea',
    name: 'Jalón unilateral arrodillado en polea',
    primary: 'espalda', secondary: ['biceps'], equipment: 'polea', pattern: 'pull',
    unilateral: true, repRange: [10, 14], restSec: 75, goldRefKg: 38,
    cues: ['Arrodíllate mirando a la polea alta y estira bien el brazo arriba.', 'Tira llevando el codo hacia la cadera del mismo lado.', 'Aísla cada dorsal eliminando compensaciones.']
  },
  {
    id: 'press-landmine-unilateral',
    name: 'Press Landmine a una mano (barra angular)',
    primary: 'hombros', secondary: ['pecho', 'triceps', 'abdomen'], equipment: 'barra', pattern: 'push',
    unilateral: true, repRange: [8, 12], restSec: 90, goldRefKg: 36,
    cues: ['Empuja la barra en diagonal hacia arriba y adelante.', 'Muy amigable para articulaciones de hombro sensibles.', 'Activa fuertemente el core y el serrato anterior.']
  },
  {
    id: 'curl-arana-mancuernas',
    name: 'Curl araña en banco inclinado (Spider Curl)',
    primary: 'biceps', secondary: ['antebrazos'], equipment: 'mancuernas', pattern: 'pull',
    repRange: [10, 15], restSec: 75, goldRefKg: 17,
    cues: ['Pecho apoyado en banco a 45 grados y brazos colgando al frente.', 'Máxima tensión en el punto de contracción pico del bíceps.', 'Cero impulso de espalda.']
  },
  {
    id: 'zancada-inversa-barra',
    name: 'Zancada inversa con barra',
    primary: 'cuadriceps', secondary: ['gluteos', 'isquiotibiales'], equipment: 'barra', pattern: 'legs',
    unilateral: true, repRange: [8, 12], restSec: 120, goldRefKg: 88,
    cues: ['Da un paso hacia atrás controlando el descenso de la rodilla.', 'Más amable para las rodillas que la zancada frontal.', 'Empuja firme con el pie delantero para volver al inicio.']
  },
  {
    id: 'peso-muerto-unilateral-mancuerna',
    name: 'Peso muerto rumano a una pierna (B-Stance)',
    primary: 'gluteos', secondary: ['isquiotibiales'], equipment: 'mancuernas', pattern: 'legs',
    unilateral: true, repRange: [8, 12], restSec: 90, goldRefKg: 32,
    cues: ['Apoya solo la punta del pie trasero ligeramente detrás como estabilizador.', 'Carga el 85% del peso en la pierna delantera haciendo bisagra de cadera.', 'Excelente para equilibrio y desarrollo unilateral de glúteo e isquios.']
  },
  {
    id: 'elevacion-rodillas-paralelas',
    name: 'Elevación de rodillas en silla romana',
    primary: 'abdomen', secondary: [], equipment: 'peso_corporal', pattern: 'core',
    bodyweight: true, bwFactor: 0.7, repRange: [10, 18], restSec: 75, goldRefKg: 76,
    cues: ['Apoya espalda y antebrazos firmemente.', 'Lleva las rodillas hacia el pecho despegando ligeramente la pelvis del respaldo.', 'Baja despacio sin balancearte.']
  }
];

export function normalizeExerciseText(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const EXERCISES_DB = RAW_EXERCISES.map(ex => ({
  bodyweight: false,
  bwFactor: 0.85,
  unilateral: false,
  ...ex,
  _searchText: normalizeExerciseText(
    `${ex.name} ${ex.primary} ${(ex.secondary || []).join(' ')} ${ex.equipment}`
  )
}));

export const EXERCISES_BY_ID = new Map(EXERCISES_DB.map(ex => [ex.id, ex]));

export function getAllExercises(customExercises = []) {
  return Array.isArray(customExercises) && customExercises.length > 0
    ? [...customExercises, ...EXERCISES_DB]
    : EXERCISES_DB;
}

export function findExerciseById(id, customExercises = []) {
  if (!id) return null;
  if (Array.isArray(customExercises) && customExercises.length > 0) {
    const custom = customExercises.find(e => e.id === id);
    if (custom) return custom;
  }
  return EXERCISES_BY_ID.get(id) || null;
}

export function searchExercises(query = '', customExercises = [], filters = {}) {
  const all = getAllExercises(customExercises);
  const q = normalizeExerciseText(query);
  const tokens = q ? q.split(/\s+/) : null;
  const { muscle = 'all', equipment = 'all', pattern = 'all' } = filters;

  return all.filter(ex => {
    if (muscle && muscle !== 'all') {
      const matchesPrimary = ex.primary === muscle;
      const matchesSecondary = filters.includeSecondary && Array.isArray(ex.secondary) && ex.secondary.includes(muscle);
      if (!matchesPrimary && !matchesSecondary) return false;
    }
    if (equipment && equipment !== 'all' && ex.equipment !== equipment) return false;
    if (pattern && pattern !== 'all' && ex.pattern !== pattern) return false;
    if (!tokens) return true;

    const hay = ex._searchText || normalizeExerciseText(
      `${ex.name} ${ex.primary} ${(ex.secondary || []).join(' ')} ${ex.equipment}`
    );
    return tokens.every(tok => hay.includes(tok));
  });
}
