import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ornithomimus',
  nameAfterWith: 'the Ornithomimus',
  lat: 'Ornithomimus sp. / Struthiomimus sedens',
  found: 'hellCreek',
  len: 4.5,
  mass: ['mid', 'about 150–300 kg'],
  kilos: [150, 300],
  hip: 1.5,
  size: 'mid',
  diet: ['mid', 'Most likely an omnivore: mainly plants, sometimes small animals'],
  eats: 'plants',
  when: ['ok', '68–66 million years ago'],
  lived: [68, 66],
  myth: 'It was bald and covered in scales like a lizard.',
  science: [
    [
      'ok',
      'Specimens of Ornithomimus from Canada preserve traces of feathers: down on the body, and in an adult traces of large feathers on the arms (Zelenitsky et al. 2012).',
    ],
    [
      'ok',
      'Another specimen from Canada had a feathered tail and trunk, but bare legs, like today’s ostrich (van der Reest et al. 2016).',
    ],
  ],
  voice: { note: 'We do not know. Nothing has been found that would let us recreate its voice.' },
  water: [
    'hyp',
    'The bones of the Hell Creek ornithomimids lie in the sediments of ancient rivers, but we know no footprints and no swim traces. In the simulation it wades, and in deeper water it swims, like today’s ostriches and emus.',
  ],
  parts: {
    head: [
      'Head and beak',
      [
        'ok',
        'A small, light head with a toothless beak. In its relatives the horny sheath of the beak has been preserved.',
      ],
      ['ok', 'Very large eye sockets: it had large eyes.'],
      [
        'mid',
        'The Hell Creek ornithomimids are known from incomplete skeletons. Researchers do not agree on what to call them: Ornithomimus or Struthiomimus.',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'The long, thin and flexible neck made up a large part of the body’s length.'],
      [
        'mid',
        'It let the animal reach the ground with its beak and look around high above the undergrowth.',
      ],
    ],
    body: [
      'Trunk and feathers',
      [
        'mid',
        'The specimens from Canada had hair-like down (Zelenitsky et al. 2012). The Hell Creek ornithomimids were probably covered in the same way.',
      ],
      [
        'mid',
        'In some relatives small stones have been found in the belly, which helped to grind up plants.',
      ],
      ['hyp', 'The colour of the feathers is unknown; in the simulation it is invented.'],
    ],
    arms: [
      'Arms',
      [
        'ok',
        'Long, slender arms with three fingers of almost equal length and weakly curved claws.',
      ],
      [
        'mid',
        'In an adult specimen from Canada the forearm bones bear marks left by large feathers, as on a wing. The young did not have them (Zelenitsky et al. 2012).',
      ],
      [
        'hyp',
        'The hands may have worked like hooks for bending branches down (Nicholls and Russell 1985). The feathers on the arms probably served for display, not for flight.',
      ],
    ],
    legs: [
      'Legs',
      [
        'ok',
        'Very long legs: the shin and the metatarsus were longer than the thigh, as in an ostrich.',
      ],
      ['mid', 'It was among the fastest dinosaurs. Estimates speak of 50–60 km/h.'],
      [
        'ok',
        'In a specimen from Canada the legs below the thigh were bare (van der Reest et al. 2016).',
      ],
    ],
    feet: [
      'Feet',
      ['ok', 'It stepped on three toes. It had no first toe, the one pointing backward, at all.'],
      [
        'ok',
        'The metatarsal bones were squeezed into one strong, narrow column. That is a feature of runners.',
      ],
    ],
    tail: [
      'Tail',
      ['ok', 'The long tail was stiff in its rear part and held above the ground.'],
      ['mid', 'It helped to keep balance in fast turns.'],
      ['ok', 'In a specimen from Canada feathers covered the tail (van der Reest et al. 2016).'],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'A toothless beak suits cropping plants, and the stones found in the stomachs of its relatives helped to grind them up. Plants were most likely the larger part of its food, though with such a beak it could also catch insects and lizards.',
      ],
    ],
    flee: [
      [
        'mid',
        'It had no teeth, horns or armour. Its defence was its long legs and its large eyes, which saw a predator early.',
      ],
    ],
    walk: [
      [
        'ok',
        'In China many young of a relative, Sinornithomimus, were found together. So they lived in groups (Kobayashi and Lü 2003).',
      ],
      ['hyp', 'Whether the Hell Creek ornithomimids also roamed in herds, we do not know.'],
    ],
  },
  quiz: [
    [
      'What did Ornithomimus have in its mouth?',
      ['A toothless beak', 'Sharp teeth like knives', 'Pencil-like teeth', 'Fangs'],
      0,
      ['ok', 'It did not have a single tooth. A horny sheath covered its jaws, as in birds.'],
    ],
    [
      'Which part of the body of the Ornithomimus from Canada was bare?',
      ['The legs below the thigh', 'The tail', 'The back', 'The neck'],
      0,
      [
        'ok',
        'It is the same in an ostrich: bare legs help to get rid of heat (van der Reest et al. 2016).',
      ],
    ],
    [
      'How did Ornithomimus defend itself against predators?',
      ['It fled', 'It butted with horns', 'It struck with a spiked tail', 'It hid in a shell'],
      0,
      ['mid', 'The long shin and metatarsus show that it was one of the fastest dinosaurs.'],
    ],
    [
      'What does the name Ornithomimus mean?',
      ['Bird mimic', 'Swift thief', 'King of the lizards', 'Three-horned face'],
      0,
      ['ok', 'The name was given in 1890, because its foot resembled a bird’s.'],
    ],
    [
      'Which of the Ornithomimus from Canada had large feathers on their arms?',
      ['Only the adults', 'Only the chicks', 'None', 'All of them, from hatching'],
      0,
      [
        'mid',
        'The young had only down. The wings appeared with age, so they more likely served for display (Zelenitsky et al. 2012).',
      ],
    ],
  ],
  credit: {
    of: 'of the Ornithomimus',
    changes:
      'added a skeleton, rescaled to 4.5 m, compressed the data and texture, added procedural animation',
  },
};
