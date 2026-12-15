import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ornitomimo',
  nameAfterWith: 'del ornitomimo',
  lat: 'Ornithomimus sp. / Struthiomimus sedens',
  found: 'hellCreek',
  len: 4.5,
  mass: ['mid', 'aprox. 150–300 kg'],
  kilos: [150, 300],
  hip: 1.5,
  size: 'mid',
  diet: ['mid', 'Muy probablemente omnívoro: sobre todo plantas, a veces animales pequeños'],
  eats: 'plants',
  when: ['ok', 'Hace 68–66 millones de años'],
  lived: [68, 66],
  myth: 'No tenía plumas y estaba cubierto de escamas como un lagarto.',
  science: [
    [
      'ok',
      'Ejemplares de ornitomimo de Canadá conservaron rastros de plumas: plumón en el cuerpo y, en el adulto, marcas de plumas grandes en los brazos (Zelenitsky et al. 2012).',
    ],
    [
      'ok',
      'Otro ejemplar de Canadá tenía la cola y el tronco emplumados, pero las patas desnudas, como el avestruz actual (van der Reest et al. 2016).',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha hallado nada que permita reconstruir su voz.' },
  water: [
    'hyp',
    'Los huesos de los ornitomimos de Hell Creek yacen en sedimentos de antiguos ríos, pero no conocemos huellas ni rastros de natación. En la simulación vadea y, en aguas más profundas, nada, como los avestruces y emúes actuales.',
  ],
  parts: {
    head: [
      'Cabeza y pico',
      [
        'ok',
        'Cabeza pequeña y ligera con un pico sin dientes. En sus parientes se conservó la funda córnea del pico.',
      ],
      ['ok', 'Órbitas muy grandes: tenía los ojos grandes.'],
      [
        'mid',
        'A los ornitomimos de Hell Creek los conocemos por esqueletos incompletos. Los investigadores no se ponen de acuerdo en cómo llamarlos: Ornithomimus o Struthiomimus.',
      ],
    ],
    neck: [
      'Cuello',
      [
        'ok',
        'El cuello, largo, fino y flexible, ocupaba una gran parte de la longitud del cuerpo.',
      ],
      ['mid', 'Le permitía llegar con el pico al suelo y otear muy por encima de la maleza.'],
    ],
    body: [
      'Tronco y plumas',
      [
        'mid',
        'Los ejemplares de Canadá tenían un plumón parecido al pelo (Zelenitsky et al. 2012). Los ornitomimos de Hell Creek probablemente estaban cubiertos igual.',
      ],
      [
        'mid',
        'En algunos parientes se hallaron en el vientre piedrecillas que ayudaban a triturar las plantas.',
      ],
      ['hyp', 'El color de las plumas se desconoce; en la simulación es inventado.'],
    ],
    arms: [
      'Brazos',
      [
        'ok',
        'Brazos largos y esbeltos, con tres dedos de longitud casi igual y garras poco curvadas.',
      ],
      [
        'mid',
        'En el ejemplar adulto de Canadá, los huesos del antebrazo tienen marcas de plumas grandes, como en un ala. Los jóvenes no las tenían (Zelenitsky et al. 2012).',
      ],
      [
        'hyp',
        'Las manos pudieron funcionar como ganchos para doblar ramas (Nicholls y Russell 1985). Las plumas de los brazos probablemente servían para exhibirse, no para volar.',
      ],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'Patas muy largas: la tibia y el metatarso eran más largos que el fémur, como en el avestruz.',
      ],
      ['mid', 'Estaba entre los dinosaurios más rápidos. Las estimaciones hablan de 50–60 km/h.'],
      [
        'ok',
        'En el ejemplar de Canadá las patas estaban desnudas por debajo del muslo (van der Reest et al. 2016).',
      ],
    ],
    feet: [
      'Pies',
      [
        'ok',
        'Pisaba sobre tres dedos. El primer dedo, dirigido hacia atrás, no lo tenía en absoluto.',
      ],
      [
        'ok',
        'Los huesos del metatarso estaban apretados en una sola columna fuerte y estrecha. Es un rasgo de los corredores.',
      ],
    ],
    tail: [
      'Cola',
      ['ok', 'La cola, larga, era rígida en la parte trasera y se sostenía por encima del suelo.'],
      ['mid', 'Ayudaba a mantener el equilibrio en los giros rápidos.'],
      [
        'ok',
        'En el ejemplar de Canadá la cola estaba cubierta de plumas (van der Reest et al. 2016).',
      ],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'Un pico sin dientes encaja con arrancar plantas, y las piedras halladas en los estómagos de sus parientes ayudaban a triturarlas. Muy probablemente las plantas eran la mayor parte de su alimento, aunque con un pico así también podía atrapar insectos y lagartos.',
      ],
    ],
    flee: [
      [
        'mid',
        'No tenía dientes, cuernos ni armadura. Su defensa eran las patas largas y los ojos grandes, que veían pronto al depredador.',
      ],
    ],
    walk: [
      [
        'ok',
        'En China se hallaron juntos muchos parientes jóvenes, los sinornitomimos. Vivían, pues, en grupos (Kobayashi y Lü 2003).',
      ],
      ['hyp', 'Si los ornitomimos de Hell Creek también se desplazaban en manadas, no lo sabemos.'],
    ],
  },
  quiz: [
    [
      '¿Qué tenía en la boca el ornitomimo?',
      [
        'Un pico sin dientes',
        'Dientes afilados como cuchillos',
        'Dientes parecidos a lápices',
        'Colmillos',
      ],
      0,
      [
        'ok',
        'No tenía ni un solo diente. Una funda córnea cubría las mandíbulas, como en las aves.',
      ],
    ],
    [
      '¿Qué parte del cuerpo del ornitomimo de Canadá estaba desnuda?',
      ['Las patas por debajo del muslo', 'La cola', 'El lomo', 'El cuello'],
      0,
      [
        'ok',
        'Lo mismo ocurre en el avestruz: las patas desnudas ayudan a disipar el calor (van der Reest et al. 2016).',
      ],
    ],
    [
      '¿Cómo se defendía el ornitomimo de los depredadores?',
      [
        'Huía',
        'Embestía con los cuernos',
        'Golpeaba con una cola con púas',
        'Se escondía en un caparazón',
      ],
      0,
      [
        'mid',
        'La tibia y el metatarso largos muestran que era uno de los dinosaurios más rápidos.',
      ],
    ],
    [
      '¿Qué significa el nombre Ornithomimus?',
      ['Imitador de aves', 'Ladrón veloz', 'Rey de los lagartos', 'Rostro de tres cuernos'],
      0,
      ['ok', 'El nombre se le puso en 1890, porque su pie recordaba al de un ave.'],
    ],
    [
      '¿Quién tenía plumas grandes en los brazos en el ornitomimo de Canadá?',
      ['Solo los adultos', 'Solo las crías', 'Ninguno', 'Todos, desde que salían del huevo'],
      0,
      [
        'mid',
        'Los jóvenes solo tenían plumón. Las alas aparecían con la edad, así que servían más bien para exhibirse (Zelenitsky et al. 2012).',
      ],
    ],
  ],
  credit: {
    of: 'del ornitomimo',
    changes:
      'se añadió un esqueleto, se escaló a 4,5 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
