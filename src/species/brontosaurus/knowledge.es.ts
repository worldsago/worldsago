import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Brontosaurio',
  nameAfterWith: 'del brontosaurio',
  lat: 'Brontosaurus excelsus',
  found: 'morrison',
  len: 22,
  mass: ['mid', 'aprox. 15–20 t'],
  kilos: [15000, 20000],
  hip: 3.2,
  size: 'mid',
  diet: ['ok', 'Herbívoro'],
  eats: 'plants',
  when: ['ok', 'Hace unos 156–147 millones de años'],
  lived: [156, 147],
  myth: 'El brontosaurio nunca existió. Es un apatosaurio confundido.',
  science: [
    [
      'ok',
      'En 1903 se lo consideró una especie de apatosaurio, así que el nombre Brontosaurus dejó de usarse en la ciencia.',
    ],
    [
      'mid',
      'En 2015 la comparación de muchos esqueletos mostró que se diferencia del apatosaurio lo bastante como para devolverle un género propio (Tschopp et al.). No todos los investigadores están de acuerdo.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'mid',
    'Era un animal terrestre. Antes se creía que los saurópodos vivían sumergidos en lagos. Pero los modelos muestran que sus cuerpos llenos de aire flotarían en el agua altos e inestables (Henderson 2004). Aquí solo vadea.',
  ],
  parts: {
    head: [
      'Cabeza',
      [
        'mid',
        'No se ha encontrado el cráneo del brontosaurio. La cabeza de la simulación se parece a la del apatosaurio: pequeña, con el hocico ancho.',
      ],
      [
        'ok',
        'El esqueleto de apatosaurio del museo Carnegie estuvo de 1932 a 1979 con una cabeza ajena: la de un camarasaurio.',
      ],
    ],
    teeth: [
      'Dientes',
      [
        'mid',
        'Probablemente tenía dientes finos parecidos a lápices, solo en la parte delantera del hocico. Con ellos arrancaba las plantas, pero casi no las masticaba.',
      ],
      [
        'ok',
        'Su pariente el diplodocus cambiaba cada diente más o menos cada 35 días (D’Emic et al. 2013).',
      ],
    ],
    neck: [
      'Cuello',
      [
        'ok',
        'Las vértebras del cuello estaban llenas de aire, así que el largo cuello era más ligero.',
      ],
      [
        'ok',
        'El cuello era excepcionalmente grueso, con costillas cervicales macizas dirigidas hacia abajo.',
      ],
      [
        'hyp',
        'Quizá estos animales luchaban entre sí golpeándose con el cuello (Taylor et al. 2015).',
      ],
      ['hyp', 'Los investigadores siguen discutiendo a qué altura llevaba el cuello.'],
    ],
    spikes: [
      'Púas',
      [
        'ok',
        'En un animal de la misma familia se descubrieron púas córneas cónicas en la cola (Czerkas 1992).',
      ],
      ['hyp', 'Que una fila parecida corriera por el lomo y el cuello es una suposición.'],
    ],
    body: [
      'Tronco y piel',
      [
        'mid',
        'El diplodocus tenía escamas de muchas formas: rectangulares, poligonales y ovaladas (Gallagher et al. 2021). El brontosaurio probablemente tenía una piel parecida.',
      ],
      ['hyp', 'Las rayas y los colores son inventados. No conocemos los colores del brontosaurio.'],
    ],
    legs: [
      'Patas',
      ['ok', 'Caminaba sobre cuatro patas, colocadas bajo el cuerpo rectas como columnas.'],
      ['mid', 'De los rastros de saurópodos se deduce que andaban despacio, a unos 3–4 km/h.'],
    ],
    feet: [
      'Pies y garras',
      ['ok', 'En el pie delantero tenía una garra grande, y en el trasero, tres.'],
      ['ok', 'Las huellas de saurópodos muestran un talón grande y redondeado.'],
    ],
    tail: [
      'Cola',
      ['ok', 'La cola ocupaba alrededor de la mitad de la longitud del cuerpo.'],
      [
        'ok',
        'En los rastros de saurópodos rara vez se ve la marca de la cola: la llevaban sobre el suelo.',
      ],
    ],
    whip: [
      'Punta de la cola',
      [
        'mid',
        'La cola terminaba en un látigo fino. Según una simulación, su punta podía moverse como máximo a unos 33 m/s, es decir, a más de 100 km/h. Así que no superaba la velocidad del sonido (Conti et al. 2022).',
      ],
      ['hyp', 'Podía servir para defenderse, hacer ruido o tocar a otros animales de la manada.'],
    ],
  },
  why: {
    browse: [
      [
        'hyp',
        'Según modelos de la mecánica del cuerpo, su pariente el diplodocus podía ponerse sobre las patas traseras, apoyado en la cola (Mallison 2009). No sabemos si comía así.',
      ],
      [
        'mid',
        'Las marcas en los dientes de sus parientes indican que casi siempre comía lo que crecía bajo (Whitlock 2011).',
      ],
    ],
    graze: [
      [
        'mid',
        'El hocico ancho y las marcas en los dientes de sus parientes indican que arrancaba sin elegir lo que crecía bajo (Whitlock 2011).',
      ],
      [
        'mid',
        'Lo más probable es que los grandes herbívoros pasaran la mayor parte del día comiendo, como los de hoy.',
      ],
    ],
    drink: [
      ['ok', 'Muchos huesos de la formación Morrison yacían en sedimentos de antiguos ríos.'],
      [
        'mid',
        'En un clima seco por temporadas, lo más probable es que los ríos fueran un abrevadero importante.',
      ],
    ],
    rest: [
      [
        'hyp',
        'No sabemos cómo descansaban los saurópodos. Los elefantes adultos duermen a menudo de pie, así que el brontosaurio de la simulación también.',
      ],
    ],
    walk: [
      [
        'mid',
        'El largo rastro de un saurópodo en Plagne, en Francia, de hace unos 150 millones de años, muestra un paso tranquilo: unos 4 km/h.',
      ],
    ],
  },
  quiz: [
    [
      '¿Pudo el brontosaurio encontrarse con un tiranosaurio?',
      [
        'No, los separan unos 80 millones de años',
        'Sí, en Hell Creek',
        'Sí, pero rara vez',
        'Solo de joven',
      ],
      0,
      [
        'ok',
        'El brontosaurio vivió en el Jurásico tardío y el tiranosaurio, al final del Cretácico. El tiranosaurio está más cerca en el tiempo de nosotros que del brontosaurio.',
      ],
    ],
    [
      '¿Con la cabeza de quién estuvo durante años el esqueleto de apatosaurio del museo Carnegie?',
      ['De un camarasaurio', 'De un diplodocus', 'De un triceratops', 'De un iguanodonte'],
      0,
      [
        'ok',
        'El error se corrigió en 1979: el apatosaurio tenía una cabeza parecida a la del diplodocus.',
      ],
    ],
    [
      '¿Qué llenaba las vértebras del cuello del brontosaurio?',
      ['Aire', 'Agua', 'Grasa', 'Piedras'],
      0,
      [
        'ok',
        'Las vértebras eran neumáticas, como las de las aves. Gracias a eso el cuello era más ligero.',
      ],
    ],
    [
      '¿Cómo se las arreglaba el brontosaurio con la comida?',
      [
        'Arrancaba y casi no masticaba',
        'La molía con un rallador de dientes',
        'Atrapaba peces',
        'Trituraba huesos',
      ],
      0,
      [
        'mid',
        'El contenido intestinal fosilizado de otro saurópodo muestra plantas poco trituradas: las descomponían después los microbios del intestino (Poropat et al. 2025).',
      ],
    ],
    [
      '¿Cuántas garras tenía el brontosaurio en cada pie delantero?',
      ['Una', 'Ninguna', 'Tres', 'Cinco'],
      0,
      ['ok', 'En el pie delantero había una garra grande, y en el trasero, tres.'],
    ],
    [
      '¿Restallaba la cola del brontosaurio como un látigo, más rápido que el sonido?',
      [
        'Más bien no: alcanzaba más de 100 km/h',
        'Sí, siempre',
        'No, porque no podía moverse',
        'No sabemos si tenía cola',
      ],
      0,
      [
        'mid',
        'Una simulación de 2022 da como máximo unos 33 m/s. A la velocidad del sonido, la piel y los tendones se habrían roto.',
      ],
    ],
  ],
  credit: {
    of: 'del brontosaurio',
    changes:
      'se escaló a 22 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
