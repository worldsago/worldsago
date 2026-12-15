import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Triceratops',
  nameAfterWith: 'the Triceratops',
  lat: 'Triceratops horridus',
  found: 'hellCreek',
  len: 8.5,
  mass: ['mid', 'about 6–12 t'],
  kilos: [6000, 12000],
  hip: 2.2,
  size: 'ok',
  diet: ['ok', 'Herbivore (low plants)'],
  eats: 'plants',
  when: ['ok', '68–66 million years ago'],
  lived: [68, 66],
  myth: 'The frill and horns served only for defence against predators.',
  science: [
    [
      'ok',
      'T. rex tooth marks on horns and frills are evidence of fights. The horns changed shape with age.',
    ],
    [
      'hyp',
      'The horns and frill may also have served for display and for fights with other Triceratops.',
    ],
  ],
  voice: {
    note: 'We do not know. There are no fossilised structures that would let us recreate it.',
  },
  water: [
    'hyp',
    'It waded, but was probably a poor swimmer. Models of its relative Centrosaurus show that the heavy head would have struggled to stay above the water (Henderson 2014). Here it keeps out of deep water.',
  ],
  parts: {
    head: [
      'Head',
      [
        'ok',
        'One of the largest skulls of any land animal, up to about 2.5 m with the frill. A toothless horny beak cropped plants, and behind it worked batteries of teeth.',
      ],
    ],
    horns: [
      'Horns',
      [
        'ok',
        'Two horns above the eyes (up to about 1 m with the horny sheath), a short horn on the nose and bosses on the cheeks (epijugals). In the young the horns curved backward, and in adults forward.',
      ],
    ],
    frill: [
      'Frill',
      [
        'ok',
        'In Triceratops the frill was solid, without the openings of other ceratopsians. Along its edge it had bony projections (epoccipitals), and on its surface grooves left by blood vessels.',
      ],
      [
        'hyp',
        'We do not know the colours of the frill. The colours in the simulation are invented.',
      ],
    ],
    teeth: [
      'Teeth',
      [
        'ok',
        'Dental batteries of several dozen columns of replaceable teeth sheared tough plants like scissors, instead of grinding them.',
      ],
    ],
    body: [
      'Trunk and skin',
      [
        'ok',
        'Skin covered in large polygonal scales, some up to about 10 cm across (the specimen “Lane”). It is the most common large dinosaur of Hell Creek.',
      ],
    ],
    legs: [
      'Limbs',
      ['ok', 'It walked on four legs.'],
      [
        'mid',
        'The forelimbs were bent at the elbows, and the hands faced inward, not flat on the ground (Fujiwara 2009).',
      ],
    ],
    feet: [
      'Feet and hands',
      ['ok', 'Only the three inner fingers of the hand had hoof-like claws and bore weight.'],
    ],
    tail: ['Tail', ['ok', 'A relatively short, thick tail, held above the ground.']],
  },
  young: {
    scale: 0.55,
    mass: ['hyp', 'about 1.5 t'],
    kilos: [1500, 1500],
    about: [
      [
        'ok',
        'In the young the horns above the eyes curved backward, and in adults forward (Horner and Goodwin 2006).',
      ],
      ['hyp', 'The length, height and mass are scaled from the adult.'],
    ],
    parts: {
      horns: [
        'Horns',
        [
          'ok',
          'The horns above the eyes are short and curved backward. In the youngest they were straight stubs, and in adults they bent forward (Horner and Goodwin 2006).',
        ],
      ],
      frill: [
        'Frill',
        [
          'ok',
          'In the young the small bones on the edge of the frill were triangular and sharp. With age they flattened and fused with the edge.',
        ],
        [
          'hyp',
          'The model in the simulation has a frill edge like an adult’s, and its colours are invented.',
        ],
      ],
    },
  },
  why: {
    graze: [
      ['ok', 'Triceratops sheared plants with its teeth as if with scissors.'],
      [
        'mid',
        'Large herbivores most likely spent most of the day eating, as today’s large herbivores do.',
      ],
    ],
    alert: [
      ['ok', 'Healed wounds from T. rex teeth show that some Triceratops survived attacks.'],
      [
        'hyp',
        'An adult Triceratops may not have fled, but turned its horns towards the threat instead.',
      ],
    ],
  },
  quiz: [
    [
      'What did Triceratops use its teeth for?',
      [
        'It sheared plants with them like scissors',
        'It ground bones',
        'It caught fish',
        'It had no teeth',
      ],
      0,
      ['ok', 'The dental batteries worked like scissors for tough plants.'],
    ],
  ],
  credit: {
    of: 'of the Triceratops',
    changes:
      'rescaled to 8 m, reduced the texture, added procedural animation, and shortened the young one’s horns above the eyes and bent them backward',
  },
};
