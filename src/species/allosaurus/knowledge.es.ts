import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Alosaurio',
  nameAfterWith: 'del alosaurio',
  lat: 'Allosaurus fragilis',
  found: 'morrison',
  len: 8.5,
  mass: ['mid', 'aprox. 1500–2000 kg'],
  kilos: [1500, 2000],
  hip: 2,
  size: 'ok',
  diet: ['ok', 'Carnívoro, el gran depredador más común de la formación Morrison'],
  eats: 'meat',
  when: ['mid', 'Hace unos 155–147 millones de años'],
  lived: [155, 147],
  myth: 'Los alosaurios cazaban en manadas bien coordinadas, como los lobos.',
  science: [
    [
      'ok',
      'En la cantera Cleveland-Lloyd, en Utah, había huesos de al menos 46 alosaurios. Pero no se sabe si murieron juntos.',
    ],
    [
      'hyp',
      'La caza en grupo es solo una suposición. Los animales podían reunirse junto a la carroña o junto al agua, cada uno por su cuenta.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha encontrado nada que permita reconstruir su voz.' },
  water: [
    'mid',
    'No conocemos huellas de natación del alosaurio. Otros terópodos dejaron arañazos de garras en el fondo, p. ej. en La Rioja, en España (Ezquerra et al. 2007), así que él probablemente también sabía nadar. Aquí vadea y, en agua profunda, nada.',
  ],
  parts: {
    head: [
      'Cráneo y dientes',
      [
        'ok',
        'Sobre cada ojo tenía un cuerno óseo bajo. Los dientes eran aplanados, con los bordes aserrados.',
      ],
      [
        'mid',
        'Su mordida era más débil que la de un león o un aligátor, pero el cráneo resistía fuerzas muy grandes (Rayfield et al. 2001).',
      ],
      ['mid', 'Abría las fauces excepcionalmente (Lautenschlager 2015).'],
      [
        'hyp',
        'Podía golpear con la mandíbula superior desde arriba, como con un hacha, y luego arrancar la carne.',
      ],
    ],
    neck: [
      'Cuello',
      ['ok', 'El cuello era fuerte, curvado en forma de S.'],
      [
        'mid',
        'Un modelo de los músculos muestra que podía arrancar la carne tirando de la cabeza recto hacia atrás, de modo parecido a un halcón (Snively et al. 2013).',
      ],
    ],
    body: [
      'Tronco y piel',
      [
        'ok',
        'Conocemos pequeñas impresiones de la piel del alosaurio: en ellas se ven escamas menudas.',
      ],
      [
        'ok',
        'Un alosaurio joven llamado «Big Al» tenía 19 huesos rotos o enfermos (Hanna 2002). La vida de un depredador era peligrosa.',
      ],
      ['hyp', 'El color es desconocido; en la simulación es inventado.'],
    ],
    arms: [
      'Brazos',
      [
        'ok',
        'Cada mano tenía tres dedos con garras grandes y curvas. La mayor era la garra del pulgar.',
      ],
      ['mid', 'Lo más probable es que sujetara con ellas a la presa.'],
    ],
    legs: [
      'Patas',
      ['ok', 'Caminaba sobre dos patas largas y fuertes.'],
      [
        'mid',
        'Un modelo informático de la carrera le da como máximo unos 34 km/h (Sellers y Manning 2007). Es más rápido que los depredadores más grandes.',
      ],
    ],
    feet: [
      'Pies',
      ['ok', 'Se apoyaba en tres dedos con garras. El cuarto dedo, pequeño, no tocaba el suelo.'],
      [
        'ok',
        'En «Big Al», un hueso de un dedo del pie estaba enfermo y engrosado, así que el animal seguramente cojeaba.',
      ],
    ],
    tail: [
      'Cola',
      ['ok', 'La larga cola era aprox. la mitad de la longitud del cuerpo.'],
      ['mid', 'La mantenía sobre el suelo como contrapeso de la cabeza y el tronco.'],
    ],
  },
  why: {
    hunt: [
      [
        'ok',
        'Una vértebra de la cola de un alosaurio tiene un agujero que encaja con una púa de estegosaurio, y una placa de estegosaurio, la marca de un mordisco de alosaurio (Carpenter et al. 2005).',
      ],
      [
        'ok',
        'En huesos de saurópodos de la formación Morrison quedaron marcas de dientes de grandes terópodos.',
      ],
    ],
    watch: [
      [
        'mid',
        'En la cantera Mygatt-Moore muchos huesos tienen marcas de dientes de terópodos, también huesos de alosaurios. Así que los depredadores comían además carroña (Drumheller et al. 2020).',
      ],
      [
        'hyp',
        'Que observara largo rato a la manada y eligiera al animal más débil es una suposición.',
      ],
    ],
    rest: [
      [
        'ok',
        'Parte de las heridas de «Big Al» empezaron a curarse. El animal vivió, pues, con ellas un tiempo más.',
      ],
      ['hyp', 'No sabemos cuánto descansaba el alosaurio a lo largo del día.'],
    ],
  },
  quiz: [
    [
      '¿Qué tenía el alosaurio sobre los ojos?',
      ['Cuernos óseos bajos', 'Plumas largas', 'Un tercer ojo', 'Nada, un cráneo liso'],
      0,
      ['ok', 'Sobre cada ojo crecía un cuerno bajo del hueso lagrimal. Se ve en los cráneos.'],
    ],
    [
      '¿Cuántos dedos con garras tenía la mano del alosaurio?',
      ['Tres', 'Dos', 'Cuatro', 'Cinco'],
      0,
      ['ok', 'Tres dedos. Dos dedos tuvo solo el tiranosaurio, muy posterior.'],
    ],
    [
      '¿Cómo sabemos que el alosaurio luchaba con el estegosaurio?',
      [
        'Por el agujero de una púa en su vértebra',
        'Por dibujos en cuevas',
        'Por impresiones de plumas',
        'Por huevos fósiles',
      ],
      0,
      [
        'ok',
        'El agujero en la vértebra de la cola encaja con una púa de estegosaurio. El hueso de alrededor estaba enfermo, así que el alosaurio sobrevivió al golpe (Carpenter et al. 2005).',
      ],
    ],
    [
      '¿Es seguro que los alosaurios cazaban en manada?',
      [
        'No, es solo una suposición',
        'Sí, conocemos rastros de manadas enteras',
        'Sí, se ve en las películas',
        'No, porque comían plantas',
      ],
      0,
      ['hyp', 'Muchos esqueletos en un mismo lugar no prueban que cazaran juntos.'],
    ],
    [
      '¿Qué fuerza tenía la mordida del alosaurio?',
      [
        'Más débil que la de un león',
        'La más fuerte de todos los dinosaurios',
        'La misma que la del tiranosaurio',
        'No tenía dientes',
      ],
      0,
      [
        'mid',
        'Un modelo del cráneo muestra una mordida débil, pero un cráneo muy resistente (Rayfield et al. 2001).',
      ],
    ],
  ],
  credit: {
    of: 'del alosaurio',
    changes:
      'se escaló a 8.5 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
