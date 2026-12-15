import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Diplodocus',
  nameAfterWith: 'del diplodocus',
  lat: 'Diplodocus carnegii',
  found: 'morrison',
  len: 25,
  mass: ['mid', 'aprox. 11–15 t'],
  kilos: [11000, 15000],
  hip: 3.6,
  size: 'mid',
  diet: ['ok', 'Herbívoro'],
  eats: 'plants',
  when: ['ok', 'Hace unos 154–150 millones de años'],
  lived: [154, 150],
  myth: 'Arrastraba la cola por el suelo y tenía las patas abiertas hacia los lados, como un lagarto.',
  science: [
    ['ok', 'En los rastros de saurópodos casi nunca hay marca de la cola: la llevaban en el aire.'],
    [
      'ok',
      'Los rastros y las articulaciones muestran patas rectas, colocadas bajo el cuerpo. Con las patas hacia los lados, el profundo tórax rozaría el suelo.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'mid',
    'Era un animal terrestre. Antes se creía que los saurópodos vivían sumergidos en lagos. Pero los modelos muestran que sus cuerpos llenos de aire flotarían en el agua altos e inestables (Henderson 2004). Aquí solo vadea.',
  ],
  parts: {
    head: [
      'Cabeza y dientes',
      [
        'ok',
        'La cabeza era pequeña y alargada. Los dientes finos, parecidos a lápices, crecían solo en la parte delantera del hocico.',
      ],
      [
        'ok',
        'Cada diente se cambiaba por uno nuevo más o menos cada 35 días (D’Emic et al. 2013).',
      ],
      [
        'mid',
        'La abertura nasal del cráneo está arriba, sobre los ojos. Pero lo más probable es que los orificios nasales estuvieran en la parte delantera del hocico (Witmer 2001).',
      ],
    ],
    neck: [
      'Cuello',
      ['ok', 'El cuello tenía 15 vértebras y más de 6 m de longitud.'],
      ['ok', 'Las vértebras estaban llenas de aire, así que el cuello era más ligero.'],
      ['hyp', 'Los investigadores siguen discutiendo a qué altura lo llevaba.'],
    ],
    body: [
      'Tronco y piel',
      [
        'ok',
        'Las impresiones de la piel de un diplodocus joven muestran escamas de muchas formas: rectangulares, poligonales y ovaladas (Gallagher et al. 2021).',
      ],
      [
        'mid',
        'En un animal de la misma familia se descubrieron púas córneas cónicas (Czerkas 1992). El diplodocus pudo tener unas parecidas a lo largo del lomo.',
      ],
      ['hyp', 'Los colores son inventados. No conocemos los colores del diplodocus.'],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'Caminaba sobre cuatro patas, rectas como columnas. Las delanteras eran más cortas que las traseras.',
      ],
      ['mid', 'De los rastros de saurópodos se deduce que andaban despacio, a unos 3–4 km/h.'],
    ],
    feet: [
      'Pies y garras',
      ['ok', 'En el pie delantero tenía una garra grande, y en el trasero, tres.'],
      [
        'ok',
        'Las huellas de saurópodos muestran un talón grande y redondeado con una almohadilla blanda.',
      ],
    ],
    tail: [
      'Cola',
      ['ok', 'La cola tenía unas 80 vértebras y era más larga que el cuello y el tronco juntos.'],
      [
        'ok',
        'Bajo las vértebras de la cola hay huesos de dos ramas. De ellos viene el nombre: Diplodocus significa «doble viga».',
      ],
    ],
    whip: [
      'Punta de la cola',
      [
        'ok',
        'Las últimas vértebras eran finas como varillas. Así que la cola terminaba en un látigo.',
      ],
      [
        'mid',
        'Antes se calculaba que la punta del látigo se movía más rápido que el sonido (Myhrvold y Currie 1997). Una simulación más reciente da como máximo unos 33 m/s, es decir, más de 100 km/h (Conti et al. 2022).',
      ],
      ['hyp', 'Podía servir para defenderse, hacer ruido o tocar a otros animales de la manada.'],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'El hocico ancho y anguloso y los arañazos en los dientes indican que arrancaba sin elegir lo que crecía bajo (Whitlock 2011).',
      ],
      [
        'ok',
        'Entonces aún no había hierba: comía helechos, colas de caballo y otras plantas bajas.',
      ],
    ],
    browse: [
      [
        'hyp',
        'Según modelos de la mecánica del cuerpo, el diplodocus podía ponerse sobre las patas traseras, apoyado en la cola (Mallison 2011). No sabemos si comía así.',
      ],
    ],
    walk: [
      [
        'mid',
        'Un animal tan grande se comía pronto las plantas de su alrededor, así que tenía que seguir adelante.',
      ],
      [
        'ok',
        'Los rastros de saurópodos que corren uno junto a otro muestran que algunos viajaban en grupos.',
      ],
    ],
  },
  quiz: [
    [
      '¿Qué significa el nombre Diplodocus?',
      ['Doble viga', 'Cuello largo', 'Lagarto del trueno', 'Gran látigo'],
      0,
      ['ok', 'Se refiere a los huesos bajo las vértebras de la cola, que tienen dos ramas.'],
    ],
    [
      '¿Cada cuánto cambiaba el diplodocus un diente por uno nuevo?',
      ['Más o menos cada 35 días', 'Una vez en la vida', 'Cada diez años', 'Nunca'],
      0,
      ['ok', 'Lo muestran las líneas de crecimiento de los dientes (D’Emic et al. 2013).'],
    ],
    [
      '¿Arrastraba el diplodocus la cola por el suelo?',
      [
        'No, la llevaba en el aire',
        'Sí, siempre',
        'Sí, pero solo al correr',
        'No, porque no tenía cola',
      ],
      0,
      ['ok', 'En los rastros de saurópodos casi nunca hay marca de la cola.'],
    ],
    [
      '¿Cuántas vértebras tenía el cuello del diplodocus?',
      ['15', '7', '40', '100'],
      0,
      ['ok', 'Quince vértebras largas llenas de aire. La jirafa solo tiene siete.'],
    ],
    [
      '¿Vivía el diplodocus sumergido en un lago?',
      [
        'No, era un animal terrestre',
        'Sí, respiraba por el cuello como por un tubo',
        'Sí, solo salía de noche',
        'Sí, porque no sabía caminar',
      ],
      0,
      ['mid', 'Su cuerpo lleno de aire flotaría en el agua alto e inestable.'],
    ],
  ],
  credit: {
    of: 'del diplodocus',
    changes:
      'se escaló a 25 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
