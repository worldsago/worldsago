import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ceratosaurio',
  nameAfterWith: 'del ceratosaurio',
  lat: 'Ceratosaurus nasicornis',
  found: 'morrison',
  len: 6,
  mass: ['mid', 'aprox. 500–700 kg'],
  kilos: [500, 700],
  hip: 1.6,
  size: 'mid',
  diet: ['ok', 'Carnívoro, depredador de tamaño medio'],
  eats: 'meat',
  when: ['mid', 'Hace unos 153–148 millones de años'],
  lived: [153, 148],
  myth: 'El cuerno de la nariz era un arma: el ceratosaurio atravesaba con él a sus presas y enemigos.',
  science: [
    [
      'ok',
      'El núcleo óseo del cuerno es estrecho y aplanado por los lados, así que es bastante frágil.',
    ],
    [
      'mid',
      'El cuerno servía más bien para exhibirse ante otros ceratosaurios que para luchar. En vida lo cubría una capa córnea, así que era más grande que el hueso solo.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'hyp',
    'Su cola era alta y flexible, un poco como la de un cocodrilo. Robert Bakker suponía que el ceratosaurio nadaba bien y pescaba en el agua (Bakker y Bir 2004). No conocemos huellas de natación. Aquí vadea y, en agua profunda, nada.',
  ],
  parts: {
    head: [
      'Cráneo y cuernos',
      ['ok', 'Tenía tres cuernos: uno en la nariz y uno más pequeño delante de cada ojo.'],
      [
        'ok',
        'Los dientes de la mandíbula superior eran muy largos y planos como cuchillos. El cráneo era grande en comparación con el cuerpo.',
      ],
      ['hyp', 'Los colores de los cuernos son inventados. No sabemos si eran vivos.'],
    ],
    neck: [
      'Cuello',
      ['ok', 'El cuello era corto y fuerte, curvado en forma de S.'],
      ['ok', 'Una fila de pequeñas placas óseas empezaba ya en la nuca.'],
    ],
    body: [
      'Tronco y placas',
      [
        'ok',
        'Por el centro del lomo corría una fila de pequeñas placas óseas. Se encontraron junto al primer esqueleto. En otros terópodos no conocemos una fila así.',
      ],
      ['mid', 'Las placas estaban incrustadas en la piel y formaban una cresta baja.'],
      ['hyp', 'El color de la piel es desconocido; en la simulación es inventado.'],
    ],
    arms: [
      'Brazos',
      [
        'ok',
        'Los brazos eran cortos, con cuatro dedos. Es un rasgo antiguo: el alosaurio ya solo tenía tres.',
      ],
      ['mid', 'Con brazos tan cortos, atrapaba a la presa sobre todo con las fauces.'],
    ],
    legs: [
      'Patas',
      ['ok', 'Caminaba sobre dos patas. El muslo era más largo que la pierna.'],
      ['mid', 'Estas proporciones de las patas indican que no era un corredor de fondo.'],
    ],
    feet: [
      'Pies',
      ['ok', 'Se apoyaba en tres dedos con garras.'],
      [
        'ok',
        'En el primer ejemplar encontrado, tres huesos del metatarso se soldaron en uno. Lo más probable es que sea la huella de una fractura curada.',
      ],
    ],
    tail: [
      'Cola',
      [
        'ok',
        'La cola era aprox. la mitad de la longitud del cuerpo. Era alta, porque las vértebras tenían largas apófisis arriba y abajo.',
      ],
      ['hyp', 'Una cola así podía ayudar a nadar, como la de un cocodrilo (Bakker y Bir 2004).'],
    ],
  },
  why: {
    hunt: [
      [
        'ok',
        'En la formación Morrison el ceratosaurio es mucho más raro que el alosaurio. Vivía junto a un depredador más grande.',
      ],
      [
        'hyp',
        'Quizá por eso cazaba presas más pequeñas o en otros lugares, p. ej. más cerca del agua.',
      ],
    ],
    watch: [
      [
        'mid',
        'Con una masa de aprox. media tonelada no podía derribar a un saurópodo adulto. Lo más probable es que eligiera animales jóvenes y más pequeños.',
      ],
    ],
    drink: [
      [
        'hyp',
        'Según una de las hipótesis, estaba a menudo junto al agua y allí atrapaba peces y pequeños cocodrilos (Bakker y Bir 2004).',
      ],
      [
        'mid',
        'En un clima seco por temporadas, todo animal grande tenía que volver al río para beber.',
      ],
    ],
  },
  quiz: [
    [
      '¿Cuántos cuernos tenía el ceratosaurio?',
      ['Tres', 'Uno', 'Dos', 'Cinco'],
      0,
      ['ok', 'Uno en la nariz y dos más pequeños delante de los ojos. Se ven en los cráneos.'],
    ],
    [
      '¿Qué corría por el centro del lomo del ceratosaurio?',
      [
        'Una fila de pequeñas placas óseas',
        'Una vela de piel',
        'Plumas largas',
        'Grandes placas como las del estegosaurio',
      ],
      0,
      [
        'ok',
        'Las placas se encontraron junto al esqueleto. En otros terópodos no conocemos una fila así.',
      ],
    ],
    [
      '¿Para qué servía más probablemente el cuerno de la nariz?',
      [
        'Para exhibirse ante otros',
        'Para atravesar a las presas',
        'Para cavar madrigueras',
        'Para respirar bajo el agua',
      ],
      0,
      ['mid', 'El núcleo óseo del cuerno es delgado, así que servía mal para luchar.'],
    ],
    [
      '¿Cuántos dedos tenía la mano del ceratosaurio?',
      ['Cuatro', 'Dos', 'Tres', 'Cinco'],
      0,
      ['ok', 'Cuatro dedos cortos. Los terópodos posteriores tenían menos.'],
    ],
    [
      '¿Quién era más grande: el ceratosaurio o el alosaurio?',
      ['El alosaurio', 'El ceratosaurio', 'Eran iguales', 'No vivieron en la misma época'],
      0,
      [
        'ok',
        'El alosaurio pesaba unas 2 toneladas y el ceratosaurio aprox. media tonelada. Los huesos de ambos se encuentran en las mismas rocas.',
      ],
    ],
  ],
  credit: {
    of: 'del ceratosaurio',
    changes:
      'se restauró la pose de reposo, se escaló a 6 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
