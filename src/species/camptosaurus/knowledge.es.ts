import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Camptosaurio',
  nameAfterWith: 'del camptosaurio',
  lat: 'Camptosaurus dispar',
  found: 'morrison',
  len: 6,
  mass: ['mid', 'aprox. 500–900 kg'],
  kilos: [500, 900],
  hip: 1.5,
  size: 'mid',
  diet: ['ok', 'Herbívoro'],
  eats: 'plants',
  when: ['mid', 'Hace unos 156–147 millones de años'],
  lived: [156, 147],
  myth: 'Caminaba solo sobre dos patas, erguido como un canguro, y se apoyaba en la cola.',
  science: [
    [
      'ok',
      'Los tendones osificados hacían rígidos el lomo y la cola. Así que el cuerpo iba horizontal y la cola, en el aire.',
    ],
    [
      'mid',
      'La muñeca fuerte y los dedos cortos y anchos indican que, despacio, caminaba también sobre cuatro patas.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'hyp',
    'Del camptosaurio en el agua no sabemos nada. La mayoría de los animales terrestres de hoy sabe nadar, así que él probablemente también. Aquí vadea y, en agua más profunda, nada.',
  ],
  parts: {
    head: [
      'Cabeza y pico',
      ['ok', 'El cráneo era largo y bajo. Delante tenía un pico córneo sin dientes.'],
      [
        'ok',
        'Más atrás en la boca crecían, apretados, dientes en forma de hojita, con los que trituraba las plantas.',
      ],
      [
        'ok',
        'Durante más de cien años se lo dibujó con una cabeza ajena. Aquel cráneo pertenecía a otro dinosaurio, llamado más tarde Theiophytalia (Brill y Carpenter 2007).',
      ],
    ],
    neck: [
      'Cuello',
      ['ok', 'El cuello era bastante corto y flexible, curvado en arco.'],
      ['mid', 'Le permitía llegar con el pico al suelo sin tumbarse.'],
    ],
    body: [
      'Tronco y piel',
      ['ok', 'A lo largo de la columna corrían tendones osificados, que hacían rígido el lomo.'],
      [
        'ok',
        'El nombre significa «lagarto flexible». Primero se lo llamó Camptonotus, pero así se llamaba ya cierto grillo.',
      ],
      ['hyp', 'No conocemos impresiones de su piel. Las escamas y los colores son inventados.'],
    ],
    arms: [
      'Brazos',
      ['ok', 'La mano tenía cinco dedos cortos y una muñeca fuerte.'],
      ['ok', 'El pulgar terminaba en un pequeño espolón romo, mucho menor que el del iguanodonte.'],
      ['mid', 'Se apoyaba en las manos cuando estaba parado o andaba despacio.'],
    ],
    legs: [
      'Patas',
      ['ok', 'Las patas traseras eran mucho más largas y fuertes que los brazos.'],
      ['mid', 'Corría solo sobre las patas traseras. No sabemos a qué velocidad.'],
    ],
    feet: [
      'Pies',
      [
        'ok',
        'El pie trasero tenía cuatro dedos. El peso lo cargaban tres, y el primero era pequeño.',
      ],
      ['ok', 'Los dedos terminaban en garras romas, parecidas a pequeñas pezuñas.'],
    ],
    tail: [
      'Cola',
      ['ok', 'La cola estaba reforzada con tendones osificados.'],
      ['mid', 'Llevada en horizontal, equilibraba la parte delantera del cuerpo al correr.'],
    ],
  },
  why: {
    graze: [
      ['mid', 'El pico y los dientes servían para arrancar y triturar plantas bajas.'],
      ['ok', 'Entonces aún no había hierba: crecían helechos, colas de caballo y cícadas.'],
    ],
    flee: [
      ['ok', 'No tenía armadura, cuernos ni púas en la cola.'],
      ['mid', 'Así que del alosaurio solo podían salvarlo la vigilancia y la huida.'],
    ],
    walk: [
      [
        'mid',
        'Despacio andaba probablemente sobre cuatro patas y, al acelerar, se alzaba sobre las dos traseras.',
      ],
    ],
  },
  quiz: [
    [
      '¿Sobre cuántas patas caminaba el camptosaurio?',
      [
        'Despacio sobre cuatro, rápido sobre dos',
        'Siempre sobre dos',
        'Siempre sobre cuatro',
        'Saltaba como un canguro',
      ],
      0,
      ['mid', 'Lo indican la muñeca fuerte y las patas traseras, mucho más largas.'],
    ],
    [
      '¿Qué hacía rígidos el lomo y la cola del camptosaurio?',
      ['Tendones osificados', 'Una armadura ósea', 'Placas en el lomo', 'Plumas densas'],
      0,
      ['ok', 'Los tendones a lo largo de la columna se convertían en finas varillas óseas.'],
    ],
    [
      '¿Cómo se defendía el camptosaurio del alosaurio?',
      [
        'Huía',
        'Golpeaba con las púas de la cola',
        'Embestía con los cuernos',
        'Se escondía en su armadura',
      ],
      0,
      [
        'mid',
        'No tenía armadura, cuernos ni púas, así que lo más probable es que se salvara huyendo.',
      ],
    ],
    [
      '¿Qué tenía el camptosaurio en la parte delantera del hocico?',
      ['Un pico córneo sin dientes', 'Colmillos largos', 'Una trompa', 'Dientes como lápices'],
      0,
      [
        'ok',
        'Con el pico arrancaba las plantas y con los dientes del fondo de la boca las trituraba.',
      ],
    ],
    [
      '¿Por qué los dibujos antiguos del camptosaurio tienen la cabeza equivocada?',
      [
        'Se usó el cráneo de otro dinosaurio',
        'Nadie encontró ningún cráneo',
        'Los dibujantes no vieron los huesos',
        'La cabeza cambiaba de forma',
      ],
      0,
      ['ok', 'Aquel cráneo pertenecía a un animal llamado más tarde Theiophytalia.'],
    ],
  ],
  credit: {
    of: 'del camptosaurio',
    changes:
      'se escaló a 6 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
