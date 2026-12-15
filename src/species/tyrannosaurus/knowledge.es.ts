import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Tiranosaurio',
  nameAfterWith: 'del tiranosaurio',
  lat: 'Tyrannosaurus rex',
  found: 'hellCreek',
  len: 12,
  mass: ['mid', 'aprox. 8–9 t'],
  kilos: [8000, 9000],
  hip: 3.5,
  size: 'ok',
  diet: ['ok', 'Carnívoro, superdepredador'],
  eats: 'meat',
  when: ['ok', 'Hace 68–66 millones de años'],
  lived: [68, 66],
  myth: 'Rugía con la boca abierta y los dientes le sobresalían como a un cocodrilo. Se mantenía erguido como un canguro.',
  science: [
    ['ok', 'El cuerpo era horizontal, con la cola en el aire como contrapeso.'],
    ['mid', 'Muy probablemente los labios cubrían los dientes (Cullen et al. 2023).'],
    ['hyp', 'Pudo emitir sonidos con la boca cerrada, como los cocodrilos y las aves.'],
  ],
  oldPose: true,
  voice: {
    tones: [38, 57],
    note: 'Hipótesis: un retumbo grave con la boca cerrada, como en los cocodrilos y en algunas aves (Riede et al. 2016). Con auriculares se oye mejor.',
  },
  water: [
    'mid',
    'Muy probablemente nadaba, aunque no conocemos huellas de natación de tiranosaurio. Las dejaron otros terópodos, p. ej. en La Rioja, España (Ezquerra et al. 2007). En aguas menos profundas vadeaba.',
  ],
  parts: {
    head: [
      'Cráneo',
      [
        'ok',
        'Cráneo de unos 1,5 m de largo, con los ojos dirigidos en parte hacia delante. Las marcas de dientes muestran que trituraba huesos.',
      ],
      [
        'mid',
        'La visión binocular abarcaba unos 55°, más que en muchos depredadores actuales. La fuerza de la mordida se estima en 35 000–57 000 newtons.',
      ],
    ],
    lips: [
      'Labios',
      [
        'mid',
        'La reconstrucción con labios que cubren los dientes se basa en la comparación del desgaste del esmalte y en la proporción entre los dientes y el cráneo (Cullen et al., Science 2023). En los cocodrilos los dientes quedan al descubierto; en lagartos como los varanos, cubiertos.',
      ],
    ],
    neck: [
      'Cuello',
      [
        'ok',
        'Cuello corto y robusto en forma de S, con puntos de inserción de músculos muy potentes.',
      ],
      ['mid', 'Le permitía tirar de la presa hacia arriba y hacia los lados.'],
    ],
    body: [
      'Tronco y piel',
      [
        'ok',
        'Las impresiones de piel de varios ejemplares muestran escamas pequeñas (Bell et al. 2017).',
      ],
      [
        'mid',
        'Los T. rex adultos probablemente no tenían una cubierta de plumas, aunque sus parientes, como Yutyrannus, sí las tenían.',
      ],
      ['hyp', 'El color se desconoce; en la simulación es inventado.'],
    ],
    arms: [
      'Brazos',
      ['ok', 'Brazos de aprox. 1 m de largo, con dos dedos. Cortos, pero muy musculosos.'],
      [
        'hyp',
        'No se sabe para qué servían: para sujetar a la pareja, para levantarse del suelo o quizá simplemente se estaban atrofiando.',
      ],
    ],
    legs: [
      'Patas',
      ['ok', 'Patas largas con un enorme músculo caudofemoral.'],
      [
        'mid',
        'Los modelos biomecánicos dan una velocidad de unos 18–20 km/h y una marcha habitual de unos 5 km/h. Con una masa de 8 toneladas, el T. rex no podía correr como un avestruz.',
      ],
    ],
    feet: [
      'Pies',
      [
        'ok',
        'Caminaba sobre tres dedos (pie digitígrado); el cuarto dedo estaba reducido. Las huellas de tiranosáuridos miden más de 70 cm de largo.',
      ],
    ],
    tail: [
      'Cola',
      [
        'ok',
        'La cola larga, sostenida en horizontal, hacía de contrapeso de la cabeza y anclaba el músculo principal de la pata. No se arrastraba por el suelo: junto a las huellas no hay marcas de ello.',
      ],
    ],
  },
  why: {
    hunt: [
      ['ok', 'El T. rex tenía bulbos olfativos grandes y, por tanto, buen olfato.'],
      ['mid', 'Cazaba, pero también comía carroña.'],
    ],
    watch: [
      [
        'mid',
        'Los grandes depredadores rara vez atacan a animales sanos y alerta. El T. rex seguramente también elegía a los más débiles.',
      ],
    ],
  },
  quiz: [
    [
      '¿De qué estaba cubierta la piel del T. rex adulto según las impresiones de piel?',
      [
        'De escamas pequeñas',
        'De un plumón denso como el de un pollito',
        'De piel lisa sin escamas',
        'De placas óseas',
      ],
      0,
      [
        'ok',
        'Las impresiones de piel de varios ejemplares muestran escamas pequeñas (Bell et al. 2017).',
      ],
    ],
    [
      '¿Cuántos dedos funcionales tenía el brazo del T. rex?',
      ['Dos', 'Tres', 'Cuatro', 'Cinco'],
      0,
      ['ok', 'Dos dedos con garras; el tercero era vestigial.'],
    ],
    [
      '¿Cómo llevaba la cola el T. rex?',
      [
        'En horizontal, en el aire',
        'La arrastraba por el suelo',
        'En vertical, hacia arriba',
        'Enrollada alrededor de las patas',
      ],
      0,
      [
        'ok',
        'La cola hacía de contrapeso de la cabeza. Las huellas no tienen marcas de una cola arrastrada.',
      ],
    ],
  ],
  credit: {
    of: 'del tiranosaurio',
    changes:
      'se escaló a 12 m, se añadieron un esqueleto y animación procedimental, se cerró la boca y se ocultaron los dientes tras los labios, se redujeron las texturas',
  },
};
