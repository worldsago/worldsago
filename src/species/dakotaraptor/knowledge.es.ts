import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Dakotaraptor',
  nameAfterWith: 'del dakotaraptor',
  lat: 'Dakotaraptor steini',
  found: 'hellCreek',
  len: 5.5,
  mass: ['mid', 'aprox. 220–350 kg'],
  kilos: [220, 350],
  hip: 1.5,
  size: 'mid',
  diet: ['mid', 'Carnívoro, depredador'],
  eats: 'meat',
  when: ['ok', 'Hace unos 67–66 millones de años'],
  lived: [67, 66],
  myth: 'Los raptores no tenían plumas y estaban cubiertos de escamas, como en las películas.',
  science: [
    [
      'ok',
      'En el cúbito del dakotaraptor hay protuberancias en las que se insertaban plumas grandes (DePalma et al. 2015).',
    ],
    [
      'ok',
      'Sus parientes más pequeños de China, p. ej. el microrraptor, se conservaron junto con sus plumas.',
    ],
  ],
  voice: { note: 'No lo sabemos. No se ha hallado nada que permita reconstruir su voz.' },
  water: [
    'hyp',
    'Del dakotaraptor y el agua no se sabe nada. Sus huesos yacían en los sedimentos de un antiguo río. Otros terópodos dejaron huellas de natación, así que en la simulación vadea y, en aguas más profundas, nada.',
  ],
  parts: {
    head: [
      'Cabeza',
      [
        'ok',
        'No se ha hallado el cráneo. Solo conocemos dientes sueltos con los bordes aserrados.',
      ],
      ['hyp', 'La cabeza de la simulación se basa en parientes como el deinonico.'],
    ],
    neck: [
      'Cuello',
      ['hyp', 'No conocemos los huesos del cuello.'],
      ['mid', 'En sus parientes el cuello tenía forma de S, como en las aves.'],
    ],
    body: [
      'Tronco y plumas',
      [
        'ok',
        'Se describió en 2015 a partir de un esqueleto incompleto de Dakota del Sur: huesos de los brazos, las patas y la cola (DePalma et al. 2015).',
      ],
      [
        'ok',
        'Los huesos que se tomaron por sus clavículas resultaron ser partes del caparazón de una tortuga (Arbour et al. 2016).',
      ],
      [
        'hyp',
        'Algunos investigadores sospechan que también otros huesos pueden proceder de animales distintos. Hacen falta nuevos hallazgos.',
      ],
      [
        'hyp',
        'Muy probablemente el cuerpo estaba cubierto de plumas. Su color es inventado en la simulación.',
      ],
    ],
    wings: [
      'Alas',
      [
        'ok',
        'Las protuberancias del cúbito muestran que los brazos llevaban plumas largas, como alas.',
      ],
      ['mid', 'Era demasiado pesado para volar.'],
      [
        'hyp',
        'Las alas pudieron servir para exhibirse, para cubrir los huevos o para mantener el equilibrio sobre una presa que forcejeaba (Fowler et al. 2011).',
      ],
    ],
    legs: [
      'Patas',
      [
        'ok',
        'La tibia era más larga que el fémur. Esas proporciones las tienen los animales que corren bien.',
      ],
      [
        'mid',
        'Así que probablemente era más rápido que otros raptores grandes, p. ej. el robusto utahraptor.',
      ],
    ],
    feet: [
      'Pies y garra',
      [
        'ok',
        'La garra del segundo dedo del pie medía unos 24 cm a lo largo de la curvatura exterior.',
      ],
      ['mid', 'Como sus parientes, llevaba ese dedo levantado y caminaba sobre los otros dos.'],
      ['hyp', 'La garra servía más para sujetar a la presa que para rajarla (Fowler et al. 2011).'],
    ],
    tail: [
      'Cola',
      ['ok', 'Conocemos unas pocas vértebras de la cola.'],
      [
        'mid',
        'En sus parientes, unas largas varillas óseas daban rigidez a la cola. Una cola rígida ayudaba a mantener el equilibrio al correr.',
      ],
    ],
  },
  why: {
    hunt: [
      [
        'mid',
        'Era uno de los raptores más grandes: mayor que los pequeños depredadores de Hell Creek y mucho menor que el tiranosaurio.',
      ],
      [
        'hyp',
        'No sabemos qué cazaba ni si lo hacía en grupo. No se han hallado restos de sus comidas.',
      ],
    ],
    watch: [
      [
        'hyp',
        'Los depredadores actuales observan largo rato a la manada antes de elegir al animal más débil. El dakotaraptor de la simulación hace lo mismo.',
      ],
    ],
    forage: [
      [
        'hyp',
        'Los grandes depredadores también comen presas pequeñas cuando se presenta la ocasión. En Hell Creek vivían muchos mamíferos, lagartos y dinosaurios pequeños.',
      ],
    ],
  },
  quiz: [
    [
      '¿Cómo sabemos que el dakotaraptor tenía plumas grandes en los brazos?',
      [
        'Por las protuberancias del cúbito',
        'Por impresiones de plumas en la roca',
        'Por el ámbar',
        'Por su nido',
      ],
      0,
      [
        'ok',
        'En protuberancias así se insertan las plumas grandes de las aves (DePalma et al. 2015).',
      ],
    ],
    [
      '¿Qué resultaron ser los huesos que se tomaron por las clavículas del dakotaraptor?',
      [
        'Partes del caparazón de una tortuga',
        'Dientes de tiburón',
        'Costillas de triceratops',
        'Trozos de madera',
      ],
      0,
      [
        'ok',
        'El error se descubrió un año después de describirse la especie (Arbour et al. 2016).',
      ],
    ],
    [
      '¿Qué parte del dakotaraptor no se ha hallado?',
      ['El cráneo', 'La garra del pie', 'Los huesos de las patas', 'Los huesos de los brazos'],
      0,
      ['ok', 'Solo conocemos dientes sueltos. La cabeza se reconstruye según sus parientes.'],
    ],
    [
      '¿Volaba el dakotaraptor?',
      [
        'No, era demasiado pesado',
        'Sí, a grandes distancias',
        'Sí, pero solo de noche',
        'No, porque no tenía plumas',
      ],
      0,
      [
        'mid',
        'Probablemente pesaba más de 200 kg. Tenía plumas, pero las alas servían para otra cosa.',
      ],
    ],
    [
      '¿Cuánto medía la garra en forma de hoz del dakotaraptor?',
      ['Unos 24 cm', 'Unos 2 cm', 'Aprox. 1 m', 'No tenía una garra así'],
      0,
      ['ok', 'Eso medía a lo largo de la curvatura exterior, sin la funda córnea.'],
    ],
  ],
  credit: {
    of: 'del dakotaraptor',
    changes:
      'se añadió un esqueleto, se escaló a 5,5 m, se comprimieron los datos y la textura, se añadió animación procedimental',
  },
};
