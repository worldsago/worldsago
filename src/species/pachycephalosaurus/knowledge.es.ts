import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Paquicefalosaurio',
  nameAfterWith: 'del paquicefalosaurio',
  lat: 'Pachycephalosaurus wyomingensis',
  found: 'hellCreek',
  len: 4.5,
  mass: ['mid', 'aprox. 370–450 kg'],
  kilos: [370, 450],
  hip: 1.4,
  size: 'mid',
  diet: ['mid', 'Herbívoro; quizá también comía animales pequeños'],
  eats: 'plants',
  when: ['ok', 'Hace 68–66 millones de años'],
  lived: [68, 66],
  myth: 'Los machos tomaban carrerilla y chocaban las cabezas como carneros. Es seguro.',
  science: [
    [
      'mid',
      'En muchas cúpulas se ven heridas cicatrizadas, así que golpeaba algo con ellas (Peterson et al. 2013). Cómo luchaba exactamente, no lo sabemos.',
    ],
    [
      'hyp',
      'Otros investigadores creen que la cúpula servía sobre todo para exhibirse y para reconocer a los suyos (Goodwin y Horner 2004). El debate sigue abierto.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha hallado nada que permita reconstruir su voz.' },
  water: [
    'hyp',
    'Del paquicefalosaurio y el agua no se sabe nada: no hay huellas ni rastros de natación. Sus huesos yacen en sedimentos de antiguos ríos, así que vivía cerca del agua. En la simulación vadea y, en aguas más profundas, nada, como la mayoría de los animales terrestres actuales.',
  ],
  parts: {
    head: [
      'Cabeza',
      [
        'ok',
        'El cráneo medía más de 60 cm de largo. El hocico y la parte trasera de la cabeza estaban cubiertos de protuberancias y púas cortas.',
      ],
      ['ok', 'Los dientes eran pequeños: puntiagudos delante y parecidos a hojitas detrás.'],
      [
        'mid',
        'Las grandes órbitas miraban un poco hacia delante, así que probablemente veía bien.',
      ],
    ],
    dome: [
      'Cúpula',
      ['ok', 'El hueso de lo alto del cráneo llegaba a tener unos 25 cm de grosor.'],
      [
        'mid',
        'Más o menos una de cada cinco cúpulas de paquicefalosaurios tiene marcas de heridas cicatrizadas (Peterson et al. 2013). Eso apunta a que golpeaban con la cabeza.',
      ],
      [
        'mid',
        'Dracorex y Stygimoloch, con púas y la cabeza plana, son muy probablemente paquicefalosaurios jóvenes. Con la edad las púas menguaban y la cúpula crecía (Horner y Goodwin 2009). No todos los investigadores están de acuerdo.',
      ],
    ],
    neck: [
      'Cuello',
      [
        'mid',
        'Apenas conocemos los huesos del cuello. La unión del cráneo con el cuello muestra que llevaba la cabeza inclinada, con la cúpula hacia delante.',
      ],
      [
        'hyp',
        'No se sabe si el cuello habría resistido un choque de cabezas a la carrera. Algunos investigadores creen que golpeaba más bien el costado del rival.',
      ],
    ],
    body: [
      'Tronco y piel',
      [
        'mid',
        'Conocemos sobre todo cráneos. El resto del cuerpo se reconstruye según parientes más pequeños, como Stegoceras.',
      ],
      [
        'mid',
        'Sus parientes tenían el tronco y las caderas anchos, con sitio para unos intestinos largos con los que digerir plantas.',
      ],
      [
        'hyp',
        'No se ha hallado la piel. Los colores y los dibujos de la simulación son inventados.',
      ],
    ],
    arms: [
      'Brazos',
      ['mid', 'En sus parientes los brazos eran cortos y débiles. No servían para caminar.'],
      [
        'hyp',
        'No conocemos las manos del paquicefalosaurio, así que los dedos de la simulación son una suposición.',
      ],
    ],
    legs: [
      'Patas',
      ['ok', 'Caminaba solo sobre las patas traseras, como todos sus parientes.'],
      ['hyp', 'A qué velocidad corría, no lo sabemos: no se han hallado sus huellas.'],
    ],
    feet: [
      'Pies',
      [
        'mid',
        'En sus parientes, el peso del cuerpo lo soportaban los tres dedos centrales del pie, y el primer dedo era pequeño.',
      ],
      ['mid', 'Pisaba con los dedos y no con todo el pie, como otros dinosaurios.'],
    ],
    tail: [
      'Cola',
      [
        'mid',
        'En sus parientes, una densa red de tendones osificados envolvía el extremo de la cola. La cola era, pues, rígida.',
      ],
      [
        'mid',
        'La cola rígida, sostenida por encima del suelo, hacía de contrapeso de la pesada cabeza.',
      ],
    ],
  },
  why: {
    graze: [
      ['mid', 'Llevaba la cabeza a cerca de un metro del suelo, así que arrancaba plantas bajas.'],
      [
        'hyp',
        'Los dientes pequeños no servían para los tallos duros. Probablemente comía hojas, frutos y semillas, y quizá también insectos.',
      ],
    ],
    flee: [
      [
        'mid',
        'Aparte del grueso cráneo, no tenía armadura ni cuernos. Ante un gran depredador, la mejor defensa era la huida.',
      ],
    ],
    alert: [
      [
        'hyp',
        'La cúpula y las púas pudieron ahuyentar a atacantes más pequeños. Es una suposición: ningún fósil muestra una defensa así.',
      ],
    ],
  },
  quiz: [
    [
      '¿Qué grosor tenía el hueso de lo alto de la cabeza del paquicefalosaurio?',
      ['Hasta unos 25 cm', 'Fino como una cáscara de huevo', 'Aprox. 1 cm', 'Más de un metro'],
      0,
      ['ok', 'La cúpula de hueso macizo llegaba a tener unos 25 cm de grosor.'],
    ],
    [
      '¿Qué son muy probablemente Dracorex y Stygimoloch?',
      [
        'Paquicefalosaurios jóvenes',
        'Antepasados del tiranosaurio',
        'Reptiles voladores',
        'Triceratops adultos',
      ],
      0,
      [
        'mid',
        'Con la edad las púas menguaban y la cúpula crecía (Horner y Goodwin 2009). Algunos investigadores siguen considerándolos especies distintas.',
      ],
    ],
    [
      '¿Qué indica que los paquicefalosaurios golpeaban con la cabeza?',
      [
        'Las heridas cicatrizadas de las cúpulas',
        'Huellas de dos animales luchando',
        'Impresiones de piel',
        'Huevos fosilizados',
      ],
      0,
      [
        'mid',
        'Más o menos una de cada cinco cúpulas tiene marcas de heridas (Peterson et al. 2013).',
      ],
    ],
    [
      '¿Qué partes del paquicefalosaurio conocemos mejor?',
      ['Los cráneos', 'Las manos', 'La piel', 'Los huevos y los nidos'],
      0,
      [
        'ok',
        'La gruesa cúpula se conserva bien. El resto del cuerpo se reconstruye sobre todo según sus parientes.',
      ],
    ],
    [
      '¿Sobre cuántas patas caminaba el paquicefalosaurio?',
      ['Sobre dos', 'Sobre cuatro', 'Unas veces sobre dos y otras sobre cuatro', 'Reptaba'],
      0,
      ['ok', 'Caminaba sobre las patas traseras, y los cortos brazos no tocaban el suelo.'],
    ],
  ],
  credit: {
    of: 'del paquicefalosaurio',
    changes:
      'se escaló a 4,5 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
