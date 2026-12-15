import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ceratosaurus',
  nameAfterWith: 'the Ceratosaurus',
  lat: 'Ceratosaurus nasicornis',
  found: 'morrison',
  len: 6,
  mass: ['mid', 'about 500–700 kg'],
  kilos: [500, 700],
  hip: 1.6,
  size: 'mid',
  diet: ['ok', 'Meat-eater, a medium-sized predator'],
  eats: 'meat',
  when: ['mid', 'about 153–148 million years ago'],
  lived: [153, 148],
  myth: 'The horn on its nose was a weapon: Ceratosaurus pierced prey and enemies with it.',
  science: [
    [
      'ok',
      'The bony core of the horn is narrow and flattened from the sides, so it is quite fragile.',
    ],
    [
      'mid',
      'The horn served for showing off to other Ceratosaurus rather than for fighting. In life it was covered with a horny layer, so it was larger than the bone alone.',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'hyp',
    'Its tail was deep and flexible, a little like a crocodile’s. Robert Bakker supposed that Ceratosaurus swam well and hunted in water (Bakker and Bir 2004). We know of no traces of it swimming. Here it wades, and in deep water it swims.',
  ],
  parts: {
    head: [
      'Skull and horns',
      ['ok', 'It had three horns: one on the nose and a smaller one in front of each eye.'],
      [
        'ok',
        'The teeth of the upper jaw were very long and flat like knives. The skull was large compared with the body.',
      ],
      ['hyp', 'The colours of the horns are invented. We do not know whether they were bright.'],
    ],
    neck: [
      'Neck',
      ['ok', 'The neck was short and strong, curved in the shape of the letter S.'],
      ['ok', 'A row of small bony plates began already on the nape.'],
    ],
    body: [
      'Trunk and plates',
      [
        'ok',
        'A row of small bony plates ran down the middle of the back. They were found with the first skeleton. We know of no such row in other theropods.',
      ],
      ['mid', 'The plates sat in the skin and formed a low crest.'],
      ['hyp', 'The colour of the skin is unknown; in the simulation it is invented.'],
    ],
    arms: [
      'Arms',
      [
        'ok',
        'The arms were short, with four fingers. That is an old trait: Allosaurus had only three.',
      ],
      ['mid', 'With arms so short, it seized prey mainly with its jaws.'],
    ],
    legs: [
      'Legs',
      ['ok', 'It walked on two legs. The thigh was longer than the shin.'],
      ['mid', 'Such leg proportions suggest that it was not an enduring runner.'],
    ],
    feet: [
      'Feet',
      ['ok', 'It stood on three clawed toes.'],
      [
        'ok',
        'In the first specimen found, three bones of the foot (metatarsals) had fused into one. That is most likely the mark of a healed fracture.',
      ],
    ],
    tail: [
      'Tail',
      [
        'ok',
        'The tail made up about half of the body length. It was deep, because the vertebrae had long spines above and below.',
      ],
      ['hyp', 'Such a tail may have helped in swimming, as in a crocodile (Bakker and Bir 2004).'],
    ],
  },
  why: {
    hunt: [
      [
        'ok',
        'In the Morrison Formation Ceratosaurus is much rarer than Allosaurus. It lived alongside a larger predator.',
      ],
      [
        'hyp',
        'Perhaps that is why it hunted smaller prey or in other places, e.g. closer to water.',
      ],
    ],
    watch: [
      [
        'mid',
        'At about half a tonne, it could not bring down an adult sauropod. It most likely picked young and smaller animals.',
      ],
    ],
    drink: [
      [
        'hyp',
        'According to one hypothesis it was often near water and caught fish and small crocodiles there (Bakker and Bir 2004).',
      ],
      [
        'mid',
        'In a seasonally dry climate every large animal had to return to the river to drink.',
      ],
    ],
  },
  quiz: [
    [
      'How many horns did Ceratosaurus have?',
      ['Three', 'One', 'Two', 'Five'],
      0,
      [
        'ok',
        'One on the nose and two smaller ones in front of the eyes. They can be seen on skulls.',
      ],
    ],
    [
      'What ran down the middle of the back of Ceratosaurus?',
      [
        'A row of small bony plates',
        'A sail of skin',
        'Long feathers',
        'Great plates like those of Stegosaurus',
      ],
      0,
      ['ok', 'The plates were found with the skeleton. We know of no such row in other theropods.'],
    ],
    [
      'What was the horn on the nose most likely for?',
      [
        'For showing off to others',
        'For piercing prey',
        'For digging burrows',
        'For breathing under water',
      ],
      0,
      ['mid', 'The bony core of the horn is thin, so it was poorly suited to fighting.'],
    ],
    [
      'How many fingers did a Ceratosaurus hand have?',
      ['Four', 'Two', 'Three', 'Five'],
      0,
      ['ok', 'Four short fingers. Later theropods had fewer.'],
    ],
    [
      'Which was bigger: Ceratosaurus or Allosaurus?',
      ['Allosaurus', 'Ceratosaurus', 'They were equal', 'They did not live at the same time'],
      0,
      [
        'ok',
        'Allosaurus weighed about 2 tonnes, and Ceratosaurus about half a tonne. We find the bones of both in the same rocks.',
      ],
    ],
  ],
  credit: {
    of: 'of the Ceratosaurus',
    changes:
      'rest pose restored, scaled to 6 m, data and texture compressed, procedural animation added',
  },
};
