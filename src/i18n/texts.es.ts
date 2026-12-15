import type { Texts } from './texts.pl';

/** Every text of the interface in Spanish. */
export const texts = {
  title: 'Worlds Ago: un viaje en el tiempo',
  description: (scenes) =>
    `Un simulador educativo en 3D en el navegador. Eliges una época y observas los dinosaurios que vivían entonces: ${scenes}.`,
  ago: (time) => `hace ${time} millones de años`,
  young: (name) => `${name} (joven)`,
  periods: {
    triassic: 'Triásico',
    jurassic: 'Jurásico',
    cretaceous: 'Cretácico',
    after: 'después',
  },
  epochs: {
    triassic: 'Triásico',
    earlyJurassic: 'Jurásico temprano',
    middleJurassic: 'Jurásico medio',
    lateJurassic: 'Jurásico tardío',
    earlyCretaceous: 'Cretácico temprano',
    lateCretaceous: 'Cretácico tardío',
  },
  confidence: {
    ok: { label: 'Documentado por fósiles', short: 'Documentado' },
    mid: { label: 'Probable (por inferencia)', short: 'Probable' },
    hyp: { label: 'Hipótesis', short: 'Hipótesis' },
  },
  weather: {
    fair: 'Despejado',
    overcast: 'Nublado',
    rain: 'Lluvia',
    storm: 'Tormenta',
    fog: 'Niebla',
  },
  quality: {
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
    highest: 'Máxima',
  },
  scenes: {
    morrison: {
      where: 'Una llanura fluvial en lo que hoy son Wyoming y Colorado, Jurásico tardío.',
      about: [
        [
          'ok',
          'La Formación Morrison es un conjunto de capas de roca del Jurásico tardío en el oeste de EE. UU., entre otros lugares en Wyoming, Colorado y Utah. Las depositaron ríos, llanuras de inundación y lagos.',
        ],
        [
          'ok',
          'Era una llanura extensa y plana. La recorrían ríos que se dividían en brazos entre bancos de arena.',
        ],
        [
          'mid',
          'El clima era cálido y más bien seco, con una estación de lluvias (Parrish et al. 2004).',
        ],
        [
          'mid',
          'El suelo lo cubrían sobre todo helechos y otras plantas bajas, mientras que las coníferas, las cícadas y los ginkgos crecían principalmente junto a los ríos. Aquí no se han hallado restos de plantas con flores.',
        ],
        [
          'ok',
          'Junto a los grandes saurópodos vivían aquí grandes terópodos depredadores, dinosaurios con placas en el lomo y ornitópodos herbívoros más pequeños.',
        ],
      ],
      sounds: [
        ['ok', 'En estas rocas hay huesos de ranas diminutas, que pesaban unos pocos gramos.'],
        [
          'mid',
          'El saltamontes longicornio Archaboilus, del Jurásico de China, cantaba en un tono puro de unos 6,4 kHz, probablemente de noche. Se calculó a partir de la forma de sus alas (Gu et al. 2012).',
        ],
        [
          'hyp',
          'No sabemos si aquí también cantaban insectos parecidos ni cómo croaban las ranas de este lugar.',
        ],
      ],
      artistic:
        'el curso del río, las colinas y los lugares de los árboles son inventados. Las plantas son formas simplificadas de grupos conocidos por los fósiles: araucarias y otras coníferas, ginkgos, cícadas, helechos y colas de caballo, y no especies concretas.',
      quiz: [
        [
          '¿Qué plantas no se han encontrado en las rocas de la Formación Morrison?',
          ['Plantas con flores', 'Helechos', 'Coníferas', 'Ginkgos'],
          0,
          [
            'mid',
            'Aquí crecían helechos, cícadas, ginkgos y coníferas. Las plantas con flores no se extendieron hasta el Cretácico.',
          ],
        ],
        [
          '¿Cómo era el clima cuando se formó la Formación Morrison?',
          ['Cálido y más bien seco', 'Polar', 'Como hoy en Polonia', 'Lluvioso todo el año'],
          0,
          [
            'mid',
            'Las rocas y las plantas indican un clima cálido y semiárido con una estación de lluvias.',
          ],
        ],
      ],
    },
    hellCreek: {
      where: 'Una llanura de inundación en lo que hoy es Montana, al final del Cretácico.',
      about: [
        [
          'ok',
          'La Formación Hell Creek es un conjunto de capas de roca en Montana y las Dakotas de aproximadamente los últimos 2 millones de años del Cretácico. Aquí crecían sobre todo árboles de hoja ancha y otras plantas con flores, y junto a ellos coníferas, helechos y colas de caballo.',
        ],
        ['mid', 'Todavía no había grandes praderas de hierba.'],
      ],
      sounds: [
        ['ok', 'Aquí vivían ranas y muchas especies de aves (Longrich et al. 2011).'],
        [
          'mid',
          'La siringe de Vegavis, un ave de la misma época hallada en la Antártida, indica que su voz se parecía a la de los patos y gansos de hoy (Clarke et al. 2016).',
        ],
        ['hyp', 'No sabemos cómo sonaban las aves, las ranas y los insectos de aquí.'],
      ],
      artistic:
        'la colina con la cascada y unas montañas tan cercanas. La verdadera llanura de Hell Creek era baja y extensa, y las montañas se alzaban al oeste de ella.',
      note: 'Cascada: añadido artístico',
      quiz: [
        [
          '¿Qué faltaba en el paisaje de Hell Creek?',
          ['Grandes praderas de hierba', 'Ríos', 'Coníferas', 'Plantas con flores'],
          0,
          [
            'mid',
            'Las hierbas ya existían en el mundo, pero no conocemos restos de praderas de esta época. El suelo lo cubrían plantas con flores bajas y helechos.',
          ],
        ],
        [
          '¿Qué puso fin a la era de estos dinosaurios hace unos 66 millones de años?',
          [
            'El impacto del asteroide de Chicxulub',
            'Una glaciación',
            'Los humanos',
            'Una enfermedad de las plantas',
          ],
          0,
          [
            'ok',
            'El impacto en lo que hoy es México, junto con el vulcanismo del Decán, causó una extinción masiva.',
          ],
        ],
      ],
    },
  },
  behaviour: {
    doing: {
      idle: 'está de pie y mira alrededor',
      walk: 'deambula',
      graze: 'come plantas bajas',
      browse: 'come hojas de un árbol',
      forage: 'busca presas pequeñas',
      rest: 'descansa',
      flee: 'huye',
      alert: 'planta cara a la amenaza',
      hunt: 'rastrea una posible presa',
      watch: 'observa la manada a distancia',
      drink: 'bebe agua',
      cross: 'cruza el río',
    },
    onTheWay: {
      idle: 'sale a la orilla',
      graze: 'va a comer',
      browse: 'va hacia un árbol',
      rest: 'busca un lugar para descansar',
      drink: 'va hacia el agua',
    },
    command: {
      idle: 'Quieto',
      walk: 'Deambula',
      graze: 'Come junto al suelo',
      browse: 'Come de un árbol',
      forage: 'Busca presas',
      rest: 'Descansa',
      flee: 'Huye',
      alert: 'Planta cara',
      hunt: 'Rastrea una presa',
      watch: 'Acecha a la presa',
      drink: 'Bebe',
      cross: 'Cruza el río',
    },
    why: {
      rest: [
        [
          'ok',
          'Las impresiones del cuerpo de terópodos en reposo muestran que se echaban como las aves, con las patas plegadas bajo el cuerpo.',
        ],
      ],
      drink: [
        ['ok', 'Muchos fósiles de Hell Creek proceden de antiguos cauces de ríos.'],
        [
          'mid',
          'Los ríos eran con toda probabilidad el abrevadero de todos los animales de la llanura.',
        ],
      ],
      cross: [
        [
          'mid',
          'El río atravesaba la llanura, así que los animales seguramente lo cruzaban a veces. Los yacimientos de huesos de dinosaurios con cuernos de Alberta se explican por inundaciones en las que se ahogaban manadas enteras.',
        ],
      ],
      walk: [
        ['ok', 'La mayoría de los rastros de dinosaurios muestran una marcha tranquila.'],
        ['mid', 'La velocidad se calcula a partir de la longitud del paso.'],
      ],
      idle: [
        [
          'mid',
          'Los grandes animales de hoy pasan mucho tiempo de pie, inmóviles, observando su entorno.',
        ],
      ],
    },
    fleeing: (action, from) => `${action} ${from}`,
    swimming: (action) => `${action}, nadando`,
    wading: (action) => `${action}, vadeando`,
  },
  human: {
    of: 'del humano',
    changes:
      'se escaló a 1,75 m, se simplificó la malla, se redujo la textura y el paso se ajustó al camino que recorre',
  },
  quoted: (title) => `«${title}»`,
  modelCredit: ({ of, title, author, licence, changes }) => [
    `Modelo 3D ${of}: `,
    title,
    ', autor ',
    author,
    ', licencia ',
    licence,
    `. Cambios: ${changes}.`,
  ],
  loading: {
    of: (scene) => `Cargando: ${scene}`,
    scene: (scene) => `Cargando ${scene}…`,
    model: (of, progress) => `Cargando el modelo ${of}… ${progress}`,
    models: (progress) => `Cargando los modelos de los animales… ${progress}`,
    ready: 'Listo',
    failed: 'No se pudo cargar la escena 3D',
    check: 'Comprueba la conexión a internet y que el navegador sea compatible con WebGL.',
    again: 'Inténtalo de nuevo',
  },
  drawers: {
    show: (what) => `Mostrar ${what}`,
    hide: (what) => `Ocultar ${what}`,
    menu: 'el menú',
    animals: 'los animales',
    sky: 'la hora del día y el tiempo',
    settings: 'los ajustes',
  },
  scene: {
    canvas:
      'Escena 3D. Las flechas giran la cámara, más y menos la acercan y la alejan. Intro muestra lo que puede hacer el animal elegido.',
    hint: 'Haz clic en un animal para conocerlo o para decirle qué hacer.',
    modelFailed: (of) =>
      `No se pudo cargar el modelo ${of}. En su lugar ves una forma simplificada.`,
    humanNeedsAnimal: 'Elige un animal y a su lado aparecerá un humano.',
  },
  animals: {
    title: 'Animales',
    watching: (name) => `Animales, observas: ${name}`,
    watched: 'Observado',
    unwatch: 'Dejar de observar',
    unwatchNamed: (name) => `Dejar de observar: ${name}`,
  },
  time: {
    title: 'Época',
    earlier: '1 millón de años antes',
    later: '1 millón de años después',
    go: 'Ir',
    noScene: 'Todavía no hay escena de esta época. Las que hay están marcadas en el eje.',
  },
  sky: {
    now: (clock, weather) => `Hora del día y tiempo: ${clock}, ${weather.toLowerCase()}`,
    day: 'Hora del día',
    flows: 'El tiempo corre',
    weather: 'Tiempo',
  },
  settings: {
    title: 'Ajustes',
    view: 'Vista',
    labels: 'Etiquetas',
    human: 'Humano a escala',
    free: 'Cámara libre',
    quality: 'Calidad de imagen',
    auto: 'Automática',
    autoNote: (drawn) =>
      `Elige sola el nivel de detalle para que el movimiento sea fluido. Ahora: ${drawn.toLowerCase()}.`,
    fixedNote: 'El detalle no cambiará, aunque el movimiento deje de ser fluido.',
    sound: 'Sonido',
    soundOn: 'Sonidos de la escena',
    volume: 'Volumen',
    language: 'Idioma',
  },
  learn: {
    title: 'Aprender',
    guide: 'Guía',
    quiz: 'Cuestionario',
  },
  ring: {
    details: 'Detalles',
    observe: 'Observar',
    actions: 'Acciones',
  },
  panel: {
    shrink: 'Reducir el panel',
    full: 'Pantalla completa',
    close: 'Cerrar el panel',
    now: 'Ahora',
    parts: 'Partes del cuerpo',
    closePart: (name) => `Cerrar: ${name}`,
    size: 'Dimensiones',
    mass: 'Masa',
    when: 'Cuándo vivió',
    diet: 'Dieta',
    young: 'Ejemplar joven',
    water: 'Natación',
    voice: 'Voz',
    sound: '¿Cómo pudo sonar?',
    noSound: 'El navegador no reprodujo el sonido.',
    behaviour: 'Comportamiento',
    mythAndScience: 'Mito y ciencia',
    myth: 'Mito:',
    science: 'Ciencia:',
    oldPose: 'Postura de las reconstrucciones antiguas',
  },
  viewer: {
    canvas: (name) =>
      `${name}, modelo 3D. Las flechas lo giran. Las partes del cuerpo también están en la lista de abajo.`,
    hint: 'Haz clic en una parte del cuerpo, arrastra para girar',
    stop: 'Detener el giro',
    turn: 'Girar',
  },
  figures: {
    size: (name, length, hip, human) =>
      `${name} junto a un humano, a la misma escala: longitud ${length}, altura de la cadera aprox. ${hip}, humano ${human}`,
    hips: 'cadera',
    length: 'longitud',
    square: '1 cuadro = 1 m',
    elephant: 'elefante',
    person: 'persona',
    unit: (name, mass) => `1 ${name} = aprox. ${mass}`,
    time: (from, to, impact) =>
      `Línea del tiempo desde el Triásico hasta hoy: hace ${from}–${to} millones de años${impact ? ', justo antes del impacto del asteroide' : ''}`,
    tick: (time) => `hace ${time} Ma`,
    today: 'hoy',
    asteroid: 'asteroide',
  },
  guide: {
    howTitle: 'Cómo se usa',
    how: 'Haz clic en un dinosaurio de la escena. A su alrededor aparecerán botones. «Detalles» despliega desde la derecha un panel con su modelo y su descripción, y tras «Observar» la cámara lo seguirá. Los botones verdes son acciones: elige qué debe hacer. En el panel, haz clic en las partes del cuerpo: la cabeza, las patas, la cola. Cada dato indica su nivel de certeza. El logotipo de arriba a la izquierda abre el menú: allí viajas a otra época, con los animales que vivían entonces, y abres la guía o el cuestionario. La pestaña del borde izquierdo muestra los animales de la escena, la de arriba la hora del día y el tiempo, y la de abajo los ajustes: las etiquetas, una persona a escala, el sonido, el idioma y la calidad de imagen. Si el movimiento va a saltos, elige una calidad de imagen más baja.',
    where: 'Dónde estamos',
    artistic: 'Añadido artístico:',
    sounds: 'Sonidos',
    soundsInvented:
      'todos los sonidos los crea el ordenador, no son grabaciones. Las voces de los animales pequeños y el volumen de los pasos son inventados. Los dinosaurios no emiten sonidos por sí solos, porque no conocemos sus voces.',
    inhabitants: 'Habitantes de la escena',
    proportions: 'Las proporciones de los cuerpos se basan en esqueletos.',
    colours:
      'Los colores de la piel y de las plumas se desconocen; en la simulación son inventados.',
    sources: 'Fuentes de los modelos',
  },
  quiz: {
    title: 'Cuestionario',
    question: (number, of) => `Pregunta ${number} de ${of}`,
    next: 'Siguiente',
    close: 'Cerrar',
    score: (score, of) => `Resultado: ${score} / ${of}`,
    good: 'Genial, ya puedes ir a una excavación.',
    poor: 'Haz clic en las partes del cuerpo de los dinosaurios para conocer las respuestas e inténtalo otra vez.',
    again: 'Otra vez',
  },
} satisfies Texts;
