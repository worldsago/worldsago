import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Tyrannosaurus',
  nameAfterWith: 'the Tyrannosaurus',
  lat: 'Tyrannosaurus rex',
  found: 'hellCreek',
  len: 12,
  mass: ['mid', 'about 8–9 t'],
  kilos: [8000, 9000],
  hip: 3.5,
  size: 'ok',
  diet: ['ok', 'Carnivore, apex predator'],
  eats: 'meat',
  when: ['ok', '68–66 million years ago'],
  lived: [68, 66],
  myth: 'It roared with its jaws wide open, and its teeth stuck out like a crocodile’s. It stood upright like a kangaroo.',
  science: [
    ['ok', 'The body was horizontal, with the tail in the air as a counterweight.'],
    ['mid', 'Lips most likely covered the teeth (Cullen et al. 2023).'],
    ['hyp', 'It may have made sounds with its mouth closed, as crocodiles and birds do.'],
  ],
  oldPose: true,
  voice: {
    tones: [38, 57],
    note: 'Hypothesis: a low rumble with the mouth closed, as in crocodiles and some birds (Riede et al. 2016). It is easier to hear on headphones.',
  },
  water: [
    'mid',
    'It most likely swam, though no swim traces of a Tyrannosaurus are known. Other theropods left them, for example in La Rioja in Spain (Ezquerra et al. 2007). In shallower water it waded.',
  ],
  parts: {
    head: [
      'Skull',
      [
        'ok',
        'A skull about 1.5 m long, with eyes facing partly forward. Tooth marks show that it crushed bones.',
      ],
      [
        'mid',
        'Its binocular vision covered about 55°, more than in many of today’s predators. Its bite force is estimated at 35,000–57,000 newtons.',
      ],
    ],
    lips: [
      'Lips',
      [
        'mid',
        'The reconstruction with lips covering the teeth rests on a comparison of enamel wear and on the proportions of the teeth to the skull (Cullen et al., Science 2023). In crocodiles the teeth are exposed; in monitor lizards they are covered.',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'A short, strong S-shaped neck with attachment sites for powerful muscles.'],
      ['mid', 'It let the animal tear at its prey upward and sideways.'],
    ],
    body: [
      'Trunk and skin',
      ['ok', 'Skin impressions from several specimens show small scales (Bell et al. 2017).'],
      [
        'mid',
        'Adult T. rexes probably had no feathery covering, though their relatives, such as Yutyrannus, had feathers.',
      ],
      ['hyp', 'The colour is unknown; in the simulation it is invented.'],
    ],
    arms: [
      'Arms',
      ['ok', 'Arms about 1 m long, with two fingers. Short, but very muscular.'],
      [
        'hyp',
        'Nobody knows what they were for: holding a mate, getting up from the ground, or perhaps they were simply dwindling away.',
      ],
    ],
    legs: [
      'Legs',
      ['ok', 'Long legs with a huge caudofemoral muscle.'],
      [
        'mid',
        'Biomechanical models give a top speed of about 18–20 km/h, and a typical walk of about 5 km/h. At a mass of 8 tonnes T. rex could not run like an ostrich.',
      ],
    ],
    feet: [
      'Feet',
      [
        'ok',
        'It walked on three toes (a digitigrade foot); the fourth toe was reduced. Tyrannosaurid footprints are more than 70 cm long.',
      ],
    ],
    tail: [
      'Tail',
      [
        'ok',
        'The long tail, held horizontally, was a counterweight to the head and anchored the main leg muscle. It did not drag on the ground: there are no such marks beside the footprints.',
      ],
    ],
  },
  why: {
    hunt: [
      ['ok', 'T. rex had large olfactory bulbs, and so a good sense of smell.'],
      ['mid', 'It hunted, but it also ate carrion.'],
    ],
    watch: [
      [
        'mid',
        'Large predators rarely attack alert, healthy animals. T. rex probably chose the weaker ones too.',
      ],
    ],
  },
  quiz: [
    [
      'According to skin impressions, what covered the skin of an adult T. rex?',
      ['Small scales', 'Thick down like a chick’s', 'Smooth skin without scales', 'Bony plates'],
      0,
      ['ok', 'Skin impressions from several specimens show small scales (Bell et al. 2017).'],
    ],
    [
      'How many working fingers did a T. rex hand have?',
      ['Two', 'Three', 'Four', 'Five'],
      0,
      ['ok', 'Two fingers with claws; the third was vestigial.'],
    ],
    [
      'How did T. rex hold its tail?',
      [
        'Horizontally, in the air',
        'It dragged it on the ground',
        'Straight up',
        'Wrapped around its legs',
      ],
      0,
      [
        'ok',
        'The tail was a counterweight to the head. The trackways show no marks of a dragged tail.',
      ],
    ],
  ],
  credit: {
    of: 'of the Tyrannosaurus',
    changes:
      'rescaled to 12 m, added a skeleton and procedural animation, closed the mouth and hid the teeth behind lips, reduced the textures',
  },
};
