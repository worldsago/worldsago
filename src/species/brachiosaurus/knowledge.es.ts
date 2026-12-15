import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Braquiosaurio',
  nameAfterWith: 'del braquiosaurio',
  lat: 'Brachiosaurus altithorax',
  found: 'morrison',
  len: 22,
  mass: ['mid', 'aprox. 28–56 t'],
  kilos: [28000, 56000],
  hip: 4.2,
  size: 'mid',
  diet: ['ok', 'Herbívoro, comía hojas de árboles altos'],
  eats: 'plants',
  when: ['mid', 'Hace unos 154–150 millones de años'],
  lived: [154, 150],
  myth: 'El gran esqueleto del museo de Berlín es un braquiosaurio.',
  science: [
    [
      'ok',
      'El esqueleto de Berlín se excavó en Tanzania, en África. Al braquiosaurio de América lo conocemos por un solo esqueleto incompleto, que Elmer Riggs encontró en 1900 en Colorado.',
    ],
    [
      'mid',
      'Los huesos de ambos animales se diferencian lo bastante como para que al africano se le dé hoy un nombre aparte: Giraffatitan (Taylor 2009).',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'mid',
    'Antes se lo dibujaba sumergido hasta el cuello en un lago. Pero la presión del agua no le habría dejado tomar aire, y sus pies estrechos se habrían hundido en el lodo. Era un animal terrestre. Aquí solo vadea.',
  ],
  parts: {
    head: [
      'Cabeza',
      [
        'mid',
        'Junto al primer esqueleto no había cráneo. Al braquiosaurio se le atribuye un cráneo incompleto de Colorado, encontrado en 1883 (Carpenter y Tidwell 1998).',
      ],
      ['mid', 'Tenía un alto arco nasal sobre los ojos y dientes fuertes en forma de cuchara.'],
    ],
    neck: [
      'Cuello',
      [
        'mid',
        'Casi no conocemos las vértebras del cuello del braquiosaurio de América. El cuello de la simulación se basa en su pariente de África.',
      ],
      [
        'mid',
        'Lo más probable es que lo llevara muy empinado hacia arriba, como una jirafa. El corazón tenía entonces que bombear la sangre muy alto.',
      ],
      ['hyp', 'Los investigadores siguen discutiendo con qué ángulo lo llevaba.'],
    ],
    body: [
      'Tronco y piel',
      [
        'ok',
        'El tórax era muy profundo. De él viene el nombre de la especie: altithorax significa «pecho alto».',
      ],
      ['ok', 'El lomo descendía de los hombros hacia las caderas, al revés que en el diplodocus.'],
      ['hyp', 'Los colores son inventados. No conocemos los colores del braquiosaurio.'],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'El húmero mide unos 2 m de longitud y es un poco más largo que el fémur. En casi todos los demás dinosaurios es al revés.',
      ],
      [
        'ok',
        'El nombre Brachiosaurus significa «lagarto de brazos»: se refiere precisamente a las largas patas delanteras.',
      ],
      [
        'mid',
        'Las largas patas delanteras elevaban los hombros y, con ellos, el cuello y la cabeza.',
      ],
    ],
    feet: [
      'Pies',
      [
        'mid',
        'Los huesos del pie delantero estaban verticales y eran largos, así que el pie parecía una columna estrecha. Lo conocemos mejor en su pariente de África.',
      ],
      [
        'mid',
        'El pie trasero era más ancho, con tres garras y una almohadilla blanda bajo el talón.',
      ],
    ],
    tail: [
      'Cola',
      ['ok', 'Junto al primer esqueleto solo se conservaron dos vértebras de la cola.'],
      [
        'mid',
        'A juzgar por sus parientes, la cola era corta para un saurópodo y no terminaba en un látigo.',
      ],
    ],
  },
  why: {
    browse: [
      [
        'mid',
        'Lo más probable es que con la cabeza llegara a más de 9 m sobre el suelo, más alto que los demás animales de esta llanura. Así que tenía hojas a las que nadie más alcanzaba.',
      ],
      [
        'hyp',
        'No necesitaba ponerse sobre las patas traseras. Con su constitución, además, habría sido difícil.',
      ],
    ],
    walk: [
      [
        'ok',
        'Los huesos de braquiosaurio son raros en la formación Morrison, mucho más raros que los de camarasaurio o diplodocus.',
      ],
      [
        'hyp',
        'Un animal tan grande probablemente tenía que caminar mucho para encontrar suficientes árboles altos.',
      ],
    ],
    rest: [
      [
        'hyp',
        'No sabemos cómo descansaba. Los elefantes y las jirafas adultos dormitan a menudo de pie, así que el braquiosaurio de la simulación también.',
      ],
    ],
  },
  quiz: [
    [
      '¿Qué patas del braquiosaurio eran más largas?',
      ['Las delanteras', 'Las traseras', 'Todas iguales', 'No tenía patas delanteras'],
      0,
      ['ok', 'El húmero es más largo que el fémur. Por eso el lomo descendía hacia atrás.'],
    ],
    [
      '¿De dónde procede el famoso esqueleto del museo de Berlín?',
      ['De Tanzania, en África', 'De Colorado, en EE. UU.', 'De Polonia', 'De China'],
      0,
      [
        'ok',
        'Se excavó en Tendaguru, en Tanzania. Hoy ese animal lleva el nombre de Giraffatitan (Taylor 2009).',
      ],
    ],
    [
      '¿Qué significa el nombre Brachiosaurus?',
      ['Lagarto de brazos', 'Lagarto del trueno', 'Lagarto con cámaras', 'Lagarto jirafa'],
      0,
      ['ok', 'El nombre se lo dio Elmer Riggs en 1903 por su húmero, muy largo.'],
    ],
    [
      '¿Cuántos esqueletos del braquiosaurio de América conocemos bien?',
      ['Uno, y además incompleto', 'Más de cien', 'Ninguno', 'Diez completos'],
      0,
      ['ok', 'Aparte de él solo se han encontrado huesos sueltos. Es un animal raro.'],
    ],
    [
      '¿Por qué el braquiosaurio no podía estar sumergido hasta el cuello en un lago?',
      [
        'La presión del agua no le dejaría respirar',
        'Porque no le gustaba el agua',
        'Porque en el Jurásico no había lagos',
        'Porque se habría disuelto',
      ],
      0,
      [
        'mid',
        'Los pulmones, a gran profundidad bajo el agua, no podrían expandirse. Sus huesos muestran un animal terrestre.',
      ],
    ],
  ],
  credit: {
    of: 'del braquiosaurio',
    changes:
      'se escaló a 22 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
