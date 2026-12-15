import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Estegosaurio',
  nameAfterWith: 'del estegosaurio',
  lat: 'Stegosaurus stenops',
  found: 'morrison',
  len: 6.5,
  mass: ['mid', 'aprox. 3–4 t'],
  kilos: [3000, 4000],
  hip: 2,
  size: 'mid',
  diet: ['ok', 'Herbívoro'],
  eats: 'plants',
  when: ['ok', 'Hace unos 155–150 millones de años'],
  lived: [155, 150],
  myth: 'Tenía un segundo cerebro en las caderas, porque el de la cabeza era demasiado pequeño para dirigir la cola.',
  science: [
    [
      'ok',
      'En las vértebras sobre las caderas hay un espacio ancho para la médula espinal, y no para un cerebro.',
    ],
    [
      'mid',
      'Las aves de hoy tienen un espacio parecido. En él cabe un cúmulo de células con reserva de azúcar, que no piensa.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'hyp',
    'Del estegosaurio en el agua no sabemos nada. Era un animal terrestre, y sus huesos yacen a menudo en sedimentos de antiguos ríos y zonas inundadas. Aquí solo vadea.',
  ],
  parts: {
    head: [
      'Cabeza y pico',
      ['ok', 'La cabeza era pequeña, estrecha y baja. Delante tenía un pico sin dientes.'],
      ['ok', 'Más atrás en la boca crecían pequeños dientes en forma de hojita.'],
      ['ok', 'El cerebro era muy pequeño para un animal tan grande.'],
    ],
    neck: [
      'Cuello',
      ['ok', 'Bajo la garganta tenía una armadura de muchos huesecillos, como una cota de malla.'],
      ['mid', 'Llevaba la cabeza baja, más o menos a un metro del suelo.'],
    ],
    body: [
      'Tronco y piel',
      ['ok', 'El lomo se curvaba en arco, y su punto más alto estaba sobre las caderas.'],
      [
        'mid',
        'Las impresiones de la piel de un pariente, el hesperosaurio, muestran escamas menudas sin plumas (Christiansen y Tschopp 2010). El estegosaurio probablemente tenía una piel parecida.',
      ],
      ['hyp', 'Los colores son inventados. No conocemos los colores del estegosaurio.'],
    ],
    plates: [
      'Placas',
      [
        'ok',
        'Las placas estaban en dos filas alternas, y no en parejas. Así yacen en un esqueleto encontrado entero.',
      ],
      ['ok', 'Estaban incrustadas en la piel y no se unían al esqueleto.'],
      [
        'ok',
        'En su superficie se ven surcos de vasos sanguíneos, así que estaban cubiertas de tejido vivo o de cuerno.',
      ],
      [
        'hyp',
        'Probablemente servían para exhibirse ante otros estegosaurios. También podían ayudar a calentar y enfriar el cuerpo.',
      ],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'Las patas delanteras eran mucho más cortas que las traseras, por eso la cabeza quedaba baja.',
      ],
      ['mid', 'Con estas proporciones de las patas no podía correr rápido.'],
    ],
    feet: [
      'Pies',
      ['ok', 'El pie trasero tenía tres dedos cortos y anchos, y el delantero, cinco.'],
      [
        'mid',
        'Las huellas de estegosaurios son raras, así que de su modo de andar sabemos sobre todo por los huesos.',
      ],
    ],
    tail: [
      'Cola',
      ['ok', 'La cola iba en el aire. Unas placas más pequeñas seguían por ella hasta las púas.'],
      [
        'ok',
        'No tenía los tendones osificados que en muchos dinosaurios hacían rígida la cola. Así que era flexible.',
      ],
    ],
    spikes: [
      'Púas de la cola',
      ['ok', 'En el extremo de la cola había cuatro púas largas, dos a cada lado.'],
      [
        'ok',
        'Se encontró una vértebra de alosaurio con un agujero en el que encaja una púa así (Carpenter et al. 2005).',
      ],
      [
        'ok',
        'Más o menos una de cada diez púas estudiadas tiene la punta rota (McWhinney et al. 2001).',
      ],
      [
        'ok',
        'El nombre «thagomizer» lo inventó en 1982 el dibujante Gary Larson en una viñeta humorística. Los científicos lo adoptaron.',
      ],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'La cabeza, que llevaba baja, solo alcanzaba plantas bajas: helechos, colas de caballo y cícadas.',
      ],
      ['ok', 'Entonces aún no había hierba.'],
    ],
    alert: [
      [
        'ok',
        'Las púas rotas y la herida en la vértebra de un alosaurio muestran que los estegosaurios se defendían con la cola.',
      ],
      [
        'hyp',
        'No sabemos cómo se colocaba ante el atacante. Probablemente procuraba tenerlo al alcance de la cola.',
      ],
    ],
    drink: [
      ['ok', 'Muchos huesos de la formación Morrison yacían en sedimentos de antiguos ríos.'],
      [
        'mid',
        'En un clima seco por temporadas, lo más probable es que los ríos fueran un abrevadero importante.',
      ],
    ],
  },
  quiz: [
    [
      '¿Cómo estaban colocadas las placas en el lomo del estegosaurio?',
      [
        'En dos filas, alternas',
        'En una sola fila',
        'En parejas, una junto a otra',
        'Planas sobre los costados',
      ],
      0,
      ['ok', 'Así yacen en un esqueleto encontrado entero: no hay dos placas iguales.'],
    ],
    [
      '¿Cuántas púas tenía el estegosaurio en el extremo de la cola?',
      ['Cuatro', 'Dos', 'Ocho', 'Ninguna'],
      0,
      ['ok', 'Cuatro púas, dos a cada lado. Se las llama «thagomizer».'],
    ],
    [
      '¿Cómo sabemos que el estegosaurio se defendía con las púas?',
      [
        'Por una herida en un hueso de alosaurio',
        'Por una película rodada en el Jurásico',
        'Por las impresiones de sus placas',
        'Por la forma de sus dientes',
      ],
      0,
      [
        'ok',
        'En una vértebra de alosaurio hay un agujero en el que encaja una púa (Carpenter et al. 2005).',
      ],
    ],
    [
      '¿Tenía el estegosaurio un segundo cerebro en las caderas?',
      [
        'No, es un espacio para la médula espinal',
        'Sí, mayor que el primero',
        'Sí, pero solo de joven',
        'No, lo tenía en la cola',
      ],
      0,
      [
        'ok',
        'El espacio ancho de las vértebras sobre las caderas alojaba la médula espinal, y no un cerebro.',
      ],
    ],
    [
      '¿Comía hierba el estegosaurio?',
      [
        'No, aún no había hierba',
        'Sí, todo el día',
        'Sí, pero solo seca',
        'No, porque comía carne',
      ],
      0,
      [
        'ok',
        'En el Jurásico tardío no había hierbas. Comía helechos, colas de caballo y otras plantas bajas.',
      ],
    ],
  ],
  credit: {
    of: 'del estegosaurio',
    changes:
      'se escaló a 6.5 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
