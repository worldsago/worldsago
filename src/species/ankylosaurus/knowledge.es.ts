import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Anquilosaurio',
  nameAfterWith: 'del anquilosaurio',
  lat: 'Ankylosaurus magniventris',
  found: 'hellCreek',
  len: 7,
  mass: ['mid', 'aprox. 5–8 t'],
  kilos: [5000, 8000],
  hip: 1.7,
  size: 'mid',
  diet: ['ok', 'Herbívoro'],
  eats: 'plants',
  when: ['ok', 'Hace 68–66 millones de años'],
  lived: [68, 66],
  myth: 'Lo conocemos entero: era un tanque con hileras de grandes púas en los costados.',
  science: [
    [
      'ok',
      'No se ha hallado ni un solo esqueleto completo. Conocemos unos pocos incompletos, con tres cráneos y una sola maza.',
    ],
    [
      'mid',
      'Las placas de la armadura halladas son planas o tienen una quilla baja. Las grandes púas de los costados vienen de dibujos de otros dinosaurios acorazados (Arbour y Mallon 2017).',
    ],
  ],
  voice: {
    note: 'No lo sabemos. En un pariente, el pinacosaurio, se halló una laringe osificada parecida a la de las aves (Yoshida et al. 2023). Quizá, pues, los dinosaurios acorazados emitían sonidos variados, pero es una hipótesis.',
  },
  water: [
    'mid',
    'Era un animal terrestre. Sin embargo, los esqueletos de dinosaurios acorazados yacen a menudo en sedimentos de ríos y mares con el vientre hacia arriba: el agua arrastraba los cadáveres y les daba la vuelta (Mallon et al. 2018). Aquí solo vadea.',
  ],
  parts: {
    head: [
      'Cabeza',
      ['ok', 'El cráneo era más ancho que largo. El mayor que se conoce mide unos 65 cm de largo.'],
      [
        'ok',
        'De la parte trasera de la cabeza sobresalían cuatro cuernos cortos. La parte superior del cráneo estaba cubierta de placas óseas.',
      ],
      [
        'ok',
        'Los orificios nasales miraban hacia los lados, a diferencia de sus parientes (Arbour y Mallon 2017).',
      ],
      ['ok', 'Tenía un pico sin dientes y, más atrás, dientes pequeños en forma de hojita.'],
    ],
    body: [
      'Tronco y armadura',
      [
        'ok',
        'En la piel había placas óseas de distintos tamaños. El cuello estaba protegido por dos semianillos óseos.',
      ],
      [
        'mid',
        'Las placas se hallaron sueltas, así que su disposición sobre el cuerpo se reconstruye según parientes mejor conservados.',
      ],
      ['ok', 'El nombre magniventris significa «vientre grande»: el tronco era muy ancho.'],
      ['hyp', 'Los colores son inventados. No conocemos los colores del anquilosaurio.'],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'Solo conocemos parte de los huesos de las patas. Eran cortas y gruesas, y las traseras más largas que las delanteras.',
      ],
      ['mid', 'Con esa constitución caminaba despacio.'],
    ],
    feet: [
      'Pies',
      ['ok', 'Hasta ahora no se han hallado los pies del anquilosaurio.'],
      [
        'mid',
        'En sus parientes cercanos el pie trasero tenía tres dedos, así que se dibuja de ese modo.',
      ],
    ],
    tail: [
      'Cola',
      [
        'ok',
        'Las últimas vértebras de la cola se encajaban unas en otras y formaban un mango rígido, reforzado con tendones osificados.',
      ],
      [
        'mid',
        'Solo era flexible la parte delantera de la cola. Era ella la que blandía el mango hacia los lados.',
      ],
    ],
    club: [
      'Maza',
      [
        'ok',
        'La maza la formaban grandes placas óseas soldadas en el extremo de la cola. La que se conoce mide unos 60 cm de largo.',
      ],
      [
        'mid',
        'Según los cálculos, las mazas grandes de los dinosaurios acorazados podían romper huesos (Arbour 2009).',
      ],
      [
        'mid',
        'Su pariente Zuul tiene heridas cicatrizadas en los costados, allí donde alcanza la maza. Así que probablemente los dinosaurios acorazados también se golpeaban entre sí (Arbour et al. 2022).',
      ],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'Llevaba la cabeza a poca altura del suelo y tenía el hocico ancho. Así que arrancaba plantas bajas.',
      ],
      [
        'mid',
        'Los dientes pequeños masticaban mal. Las plantas no se descomponían hasta llegar al gran vientre.',
      ],
    ],
    alert: [
      ['mid', 'Era demasiado pesado y lento para huir. Lo protegían la armadura y la maza.'],
      [
        'hyp',
        'No sabemos cómo se colocaba ante un atacante. No se han hallado rastros de lucha con un tiranosaurio.',
      ],
    ],
    rest: [
      [
        'hyp',
        'No sabemos cómo descansaba. En la simulación se echa sobre el vientre, porque la armadura lo protegía por arriba.',
      ],
    ],
  },
  quiz: [
    [
      '¿Cuántos esqueletos completos de anquilosaurio se han hallado?',
      ['Ninguno', 'Uno', 'Diez', 'Más de cien'],
      0,
      [
        'ok',
        'Solo conocemos unos pocos esqueletos incompletos. El resto se reconstruye según sus parientes.',
      ],
    ],
    [
      '¿De qué estaba hecha la maza del anquilosaurio?',
      [
        'De placas óseas soldadas',
        'De cuerno, como una uña',
        'De una sola vértebra enorme',
        'De piedras',
      ],
      0,
      ['ok', 'Grandes placas óseas de la piel se soldaban en el extremo de la cola rígida.'],
    ],
    [
      '¿Qué no se ha hallado hasta ahora del anquilosaurio?',
      ['Los pies', 'El cráneo', 'La maza', 'Las placas de la armadura'],
      0,
      [
        'ok',
        'Los pies se dibujan según sus parientes cercanos, en los que el trasero tenía tres dedos.',
      ],
    ],
    [
      '¿Qué significa el nombre magniventris?',
      ['Vientre grande', 'Maza grande', 'Lomo duro', 'Cabeza pequeña'],
      0,
      [
        'ok',
        'El nombre se lo puso Barnum Brown en 1908. El tronco del anquilosaurio era muy ancho.',
      ],
    ],
    [
      '¿Por qué era rígido el extremo de la cola del anquilosaurio?',
      [
        'Las vértebras se encajaban unas en otras como un mango',
        'Estaba hueco por dentro',
        'No tenía huesos',
        'Estaba unido a las patas',
      ],
      0,
      ['ok', 'El mango rígido con tendones osificados llevaba la maza como un martillo.'],
    ],
  ],
  credit: {
    of: 'del anquilosaurio',
    changes:
      'se escaló a 7 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
