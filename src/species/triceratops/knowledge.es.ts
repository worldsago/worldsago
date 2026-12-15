import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Triceratops',
  nameAfterWith: 'del triceratops',
  lat: 'Triceratops horridus',
  found: 'hellCreek',
  len: 8.5,
  mass: ['mid', 'aprox. 6–12 t'],
  kilos: [6000, 12000],
  hip: 2.2,
  size: 'ok',
  diet: ['ok', 'Herbívoro (plantas bajas)'],
  eats: 'plants',
  when: ['ok', 'Hace 68–66 millones de años'],
  lived: [68, 66],
  myth: 'La gola y los cuernos servían únicamente para defenderse de los depredadores.',
  science: [
    [
      'ok',
      'Las marcas de dientes de T. rex en cuernos y golas dan fe de combates. Los cuernos cambiaban de forma con la edad.',
    ],
    [
      'hyp',
      'Los cuernos y la gola pudieron servir también para exhibirse y para luchar con otros triceratops.',
    ],
  ],
  voice: {
    note: 'No lo sabemos. Faltan estructuras fosilizadas que permitan reconstruirlo.',
  },
  water: [
    'hyp',
    'Vadeaba, pero probablemente nadaba mal. Los modelos de su pariente, el centrosaurio, muestran que la pesada cabeza se habría mantenido a duras penas sobre el agua (Henderson 2014). Aquí evita el agua profunda.',
  ],
  parts: {
    head: [
      'Cabeza',
      [
        'ok',
        'Uno de los cráneos más grandes de los animales terrestres, de hasta unos 2,5 m con la gola. El pico córneo sin dientes cortaba las plantas y, más atrás, actuaban las baterías de dientes.',
      ],
    ],
    horns: [
      'Cuernos',
      [
        'ok',
        'Dos cuernos sobre los ojos (de hasta aprox. 1 m con la funda córnea), un cuerno corto en la nariz y protuberancias en las mejillas (epiyugales). En los jóvenes los cuernos se curvaban hacia atrás y en los adultos, hacia delante.',
      ],
    ],
    frill: [
      'Gola',
      [
        'ok',
        'En el triceratops la gola era maciza, sin las aberturas de otros ceratopsios. En el borde tenía salientes óseos (epoccipitales) y en la superficie, surcos dejados por vasos sanguíneos.',
      ],
      ['hyp', 'No conocemos los colores de la gola. Los de la simulación son inventados.'],
    ],
    teeth: [
      'Dientes',
      [
        'ok',
        'Las baterías dentales, de varias decenas de columnas de dientes que se iban reemplazando, cortaban las plantas duras como tijeras en lugar de molerlas.',
      ],
    ],
    body: [
      'Tronco y piel',
      [
        'ok',
        'Piel cubierta de grandes escamas poligonales, algunas de hasta unos 10 cm de diámetro (ejemplar «Lane»). Es el dinosaurio grande más frecuente de Hell Creek.',
      ],
    ],
    legs: [
      'Extremidades',
      ['ok', 'Caminaba a cuatro patas.'],
      [
        'mid',
        'Las extremidades delanteras estaban flexionadas en los codos y las manos miraban hacia dentro, no planas contra el suelo (Fujiwara 2009).',
      ],
    ],
    feet: [
      'Pies y manos',
      [
        'ok',
        'Solo los tres dedos interiores de la mano tenían garras en forma de pezuña y soportaban el peso.',
      ],
    ],
    tail: ['Cola', ['ok', 'Cola relativamente corta y gruesa, sostenida por encima del suelo.']],
  },
  young: {
    scale: 0.55,
    mass: ['hyp', 'aprox. 1,5 t'],
    kilos: [1500, 1500],
    about: [
      [
        'ok',
        'En los jóvenes los cuernos sobre los ojos se curvaban hacia atrás y en los adultos, hacia delante (Horner y Goodwin 2006).',
      ],
      ['hyp', 'La longitud, la altura y la masa están calculadas a partir del adulto.'],
    ],
    parts: {
      horns: [
        'Cuernos',
        [
          'ok',
          'Los cuernos sobre los ojos son cortos y están curvados hacia atrás. En los más jóvenes eran simples salientes rectos y en los adultos se doblaban hacia delante (Horner y Goodwin 2006).',
        ],
      ],
      frill: [
        'Gola',
        [
          'ok',
          'Los huesecillos del borde de la gola eran triangulares y afilados en los jóvenes. Con la edad se aplanaban y se soldaban al borde.',
        ],
        [
          'hyp',
          'El modelo de la simulación tiene el borde de la gola como el del adulto, y sus colores son inventados.',
        ],
      ],
    },
  },
  why: {
    graze: [
      ['ok', 'El triceratops cortaba las plantas con los dientes como con unas tijeras.'],
      [
        'mid',
        'Muy probablemente los grandes herbívoros pasaban la mayor parte del día comiendo, como los actuales.',
      ],
    ],
    alert: [
      [
        'ok',
        'Las heridas cicatrizadas de dientes de T. rex muestran que algunos triceratops sobrevivían a los ataques.',
      ],
      [
        'hyp',
        'Un triceratops adulto pudo no huir, sino plantarse con los cuernos hacia la amenaza.',
      ],
    ],
  },
  quiz: [
    [
      '¿Para qué usaba los dientes el triceratops?',
      [
        'Cortaba las plantas con ellos como con tijeras',
        'Molía huesos',
        'Atrapaba peces',
        'No tenía dientes',
      ],
      0,
      ['ok', 'Las baterías dentales funcionaban como tijeras para las plantas duras.'],
    ],
  ],
  credit: {
    of: 'del triceratops',
    changes:
      'se escaló a 8 m, se redujo la textura, se añadió animación procedimental, y al joven se le acortaron y curvaron hacia atrás los cuernos sobre los ojos',
  },
};
