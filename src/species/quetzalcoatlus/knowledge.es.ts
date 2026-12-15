import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Quetzalcoatlus',
  nameAfterWith: 'del quetzalcoatlus',
  lat: 'Azhdarchidae, similar a Quetzalcoatlus',
  found: 'hellCreek',
  len: 6,
  mass: ['mid', 'aprox. 200–250 kg'],
  kilos: [200, 250],
  hip: 2.2,
  size: 'hyp',
  diet: ['mid', 'Carnívoro: animales pequeños atrapados en el suelo'],
  eats: 'meat',
  when: ['ok', 'Hace 68–66 millones de años'],
  lived: [68, 66],
  myth: 'Es un dinosaurio volador que arrebataba peces del agua como una gaviota.',
  science: [
    [
      'ok',
      'No es un dinosaurio, sino un pterosaurio: un grupo aparte de reptiles voladores, estrechamente emparentado con los dinosaurios.',
    ],
    [
      'mid',
      'La constitución del cuerpo y las huellas de sus parientes indican que cazaba caminando por tierra como una cigüeña (Witton y Naish 2008).',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha hallado nada que permita reconstruir su voz.' },
  water: [
    'mid',
    'Los huesos de estos pterosaurios yacen en sedimentos de tierra adentro, lejos del mar. Los pies, pequeños y estrechos, servían mal para vadear en el fango y para nadar (Witton y Naish 2008). En la simulación solo vadea en aguas poco profundas.',
  ],
  parts: {
    head: [
      'Cabeza y pico',
      ['ok', 'Pico largo y puntiagudo, sin dientes.'],
      [
        'mid',
        'No se ha hallado el cráneo del gigante. La forma de la cabeza procede de una especie más pequeña de Texas, Quetzalcoatlus lawsoni, que tenía una cresta en la cabeza.',
      ],
    ],
    neck: [
      'Cuello',
      [
        'ok',
        'Cuello muy largo, de vértebras parecidas a tubos: largas, ligeras y de paredes finas.',
      ],
      ['mid', 'Era bastante rígido. Se doblaba sobre todo en la base y junto a la cabeza.'],
    ],
    body: [
      'Tronco',
      [
        'ok',
        'Quetzalcoatlus northropi procede de Texas. En Hell Creek solo se han hallado huesos sueltos de pterosaurios de esta familia, entre ellos una vértebra del cuello (Henderson y Peterson 2006).',
      ],
      [
        'hyp',
        'No sabemos si en Hell Creek vivía un gigante de tal tamaño. El animal de la simulación es una suposición basada en los ejemplares de Texas.',
      ],
      [
        'mid',
        'El tronco era pequeño frente a la enorme cabeza y el cuello. De pie, llegaba con la cabeza a la altura de una jirafa.',
      ],
      [
        'mid',
        'Otros pterosaurios se conservaron con fibras parecidas al pelo. Este probablemente también las tenía. Los colores son inventados.',
      ],
    ],
    wings: [
      'Alas',
      [
        'ok',
        'El ala es una membrana de piel tendida sobre un único y enorme cuarto dedo de la mano.',
      ],
      [
        'mid',
        'La envergadura del gigante de Texas se estima en unos 10–11 m. De él solo conocemos los huesos de un ala.',
      ],
      [
        'mid',
        'Muy probablemente volaba y despegaba impulsándose con las cuatro extremidades (Habib 2008).',
      ],
      ['hyp', 'En la simulación no vuela: solo camina con las alas plegadas.'],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'Las huellas de pterosaurios muestran que en el suelo caminaban sobre las cuatro extremidades, con las alas plegadas.',
      ],
      [
        'mid',
        'Las extremidades quedaban rectas bajo el cuerpo, así que caminaba con soltura y no reptaba.',
      ],
    ],
    feet: [
      'Pies y manos',
      [
        'mid',
        'Los pies traseros eran pequeños y estrechos. Los apoyaba planos, con toda la planta.',
      ],
      [
        'mid',
        'Por delante se apoyaba en tres dedos cortos de la mano. El largo dedo del ala lo plegaba entonces hacia arriba.',
      ],
    ],
  },
  why: {
    forage: [
      [
        'mid',
        'El pico largo sobre el cuello largo llegaba al suelo sin agachar el cuerpo. Así atrapaba lagartos, mamíferos y dinosaurios jóvenes (Witton y Naish 2008).',
      ],
    ],
    walk: [
      [
        'ok',
        'Unas huellas grandes de Corea, atribuidas a sus parientes, muestran una marcha ágil sobre las cuatro extremidades.',
      ],
    ],
    watch: [
      [
        'hyp',
        'Desde una altura de varios metros veía lejos. Pudo acechar a animales jóvenes que se habían apartado de la manada. Es una suposición.',
      ],
    ],
  },
  quiz: [
    [
      '¿Era el quetzalcoatlus un dinosaurio?',
      [
        'No, era un pterosaurio',
        'Sí, el más grande',
        'Sí, un antepasado de las aves',
        'No, era un ave',
      ],
      0,
      [
        'ok',
        'Los pterosaurios son un grupo aparte de reptiles voladores, estrechamente emparentado con los dinosaurios.',
      ],
    ],
    [
      '¿Dónde se halló el gigantesco Quetzalcoatlus northropi?',
      ['En Texas', 'En Hell Creek, en Montana', 'En Polonia', 'En China'],
      0,
      [
        'ok',
        'En Hell Creek solo se han hallado huesos sueltos de pterosaurios de la misma familia.',
      ],
    ],
    [
      '¿Sobre qué estaba tendida la membrana del ala?',
      [
        'Sobre un solo dedo muy largo',
        'Sobre plumas',
        'Sobre las costillas',
        'Sobre cinco dedos, como en un murciélago',
      ],
      0,
      [
        'ok',
        'El ala del pterosaurio la sostenía el cuarto dedo de la mano, más largo que el resto del brazo.',
      ],
    ],
    [
      '¿Cómo caminaban los pterosaurios por el suelo?',
      [
        'Sobre las cuatro extremidades',
        'Solo sobre las patas traseras',
        'No caminaban en absoluto',
        'Saltaban sobre la cola',
      ],
      0,
      ['ok', 'Lo muestran sus huellas: en ellas se ven las marcas de los pies y de las manos.'],
    ],
    [
      '¿De dónde viene el nombre Quetzalcoatlus?',
      [
        'De un dios azteca, la serpiente emplumada',
        'Del apellido de su descubridor',
        'De un río de Montana',
        'De la palabra griega para «ala»',
      ],
      0,
      ['ok', 'Quetzalcóatl es un dios de los aztecas. El nombre se le puso en 1975.'],
    ],
  ],
  credit: {
    of: 'del azdárquido',
    changes:
      'se pasó de la pose de vuelo a las cuatro extremidades con las alas plegadas, se escaló a 7 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
