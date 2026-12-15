import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Dakotaraptor',
  nameAfterWith: 'the Dakotaraptor',
  lat: 'Dakotaraptor steini',
  found: 'hellCreek',
  len: 5.5,
  mass: ['mid', 'about 220–350 kg'],
  kilos: [220, 350],
  hip: 1.5,
  size: 'mid',
  diet: ['mid', 'Carnivore, predator'],
  eats: 'meat',
  when: ['ok', 'about 67–66 million years ago'],
  lived: [67, 66],
  myth: 'Raptors were bald and covered in scales, as in the films.',
  science: [
    [
      'ok',
      'The ulna of Dakotaraptor bears knobs to which large feathers were attached (DePalma et al. 2015).',
    ],
    [
      'ok',
      'Its smaller relatives from China, such as Microraptor, were preserved together with their feathers.',
    ],
  ],
  voice: { note: 'We do not know. Nothing has been found that would let us recreate its voice.' },
  water: [
    'hyp',
    'Nothing is known about Dakotaraptor and water. Its bones lay in the sediments of an ancient river. Other theropods left swim traces, so in the simulation it wades, and in deeper water it swims.',
  ],
  parts: {
    head: [
      'Head',
      ['ok', 'No skull has been found. We know only isolated teeth with serrated edges.'],
      ['hyp', 'The head in the simulation is modelled on relatives such as Deinonychus.'],
    ],
    neck: [
      'Neck',
      ['hyp', 'The neck bones are unknown.'],
      ['mid', 'In its relatives the neck was S-shaped, as in birds.'],
    ],
    body: [
      'Trunk and feathers',
      [
        'ok',
        'It was described in 2015 from an incomplete skeleton from South Dakota: bones of the arms, legs and tail (DePalma et al. 2015).',
      ],
      [
        'ok',
        'The bones taken for its wishbone turned out to be parts of a turtle shell (Arbour et al. 2016).',
      ],
      [
        'hyp',
        'Some researchers suspect that other bones too may come from different animals. New finds are needed.',
      ],
      [
        'hyp',
        'The body was most likely covered in feathers. Their colour in the simulation is invented.',
      ],
    ],
    wings: [
      'Wings',
      ['ok', 'The knobs on the ulna show that the arms carried long feathers, like wings.'],
      ['mid', 'It was far too heavy to fly.'],
      [
        'hyp',
        'The wings may have served for display, for sheltering eggs, or for keeping balance on struggling prey (Fowler et al. 2011).',
      ],
    ],
    legs: [
      'Legs',
      ['ok', 'The shin was longer than the thigh. Animals that run well have such proportions.'],
      ['mid', 'So it was probably faster than other large raptors, such as the stocky Utahraptor.'],
    ],
    feet: [
      'Feet and claw',
      ['ok', 'The claw on the second toe measured about 24 cm along its outer curve.'],
      ['mid', 'Like its relatives, it held this toe raised and walked on the other two.'],
      [
        'hyp',
        'The claw served to hold prey down rather than to slash it open (Fowler et al. 2011).',
      ],
    ],
    tail: [
      'Tail',
      ['ok', 'We know a few tail vertebrae.'],
      [
        'mid',
        'In its relatives the tail was stiffened by long bony rods. A stiff tail helped to keep balance while running.',
      ],
    ],
  },
  why: {
    hunt: [
      [
        'mid',
        'It was one of the largest raptors: bigger than the small predators of Hell Creek, and much smaller than Tyrannosaurus.',
      ],
      [
        'hyp',
        'What it hunted, and whether it did so in a group, we do not know. No traces of its meals have been found.',
      ],
    ],
    watch: [
      [
        'hyp',
        'Today’s predators watch a herd for a long time before they pick a weaker animal. The Dakotaraptor in the simulation does the same.',
      ],
    ],
    forage: [
      [
        'hyp',
        'Large predators also eat small prey when it comes their way. Many mammals, lizards and small dinosaurs lived in Hell Creek.',
      ],
    ],
  },
  quiz: [
    [
      'How do we know that Dakotaraptor had large feathers on its arms?',
      ['From knobs on the ulna', 'From feather impressions in rock', 'From amber', 'From its nest'],
      0,
      ['ok', 'In birds, large feathers are attached to knobs like these (DePalma et al. 2015).'],
    ],
    [
      'What did the bones taken for Dakotaraptor’s wishbone turn out to be?',
      ['Parts of a turtle shell', 'Shark teeth', 'Triceratops ribs', 'Pieces of wood'],
      0,
      [
        'ok',
        'The mistake was spotted a year after the species was described (Arbour et al. 2016).',
      ],
    ],
    [
      'Which part of Dakotaraptor has not been found?',
      ['The skull', 'The foot claw', 'The leg bones', 'The arm bones'],
      0,
      ['ok', 'We know only isolated teeth. The head is reconstructed from relatives.'],
    ],
    [
      'Did Dakotaraptor fly?',
      [
        'No, it was too heavy',
        'Yes, over long distances',
        'Yes, but only at night',
        'No, because it had no feathers',
      ],
      0,
      [
        'mid',
        'It probably weighed over 200 kg. It had feathers, but the wings served some other purpose.',
      ],
    ],
    [
      'How long was Dakotaraptor’s sickle claw?',
      ['About 24 cm', 'About 2 cm', 'About 1 m', 'It had no such claw'],
      0,
      ['ok', 'That is what it measured along its outer curve, without the horny sheath.'],
    ],
  ],
  credit: {
    of: 'of the Dakotaraptor',
    changes:
      'added a skeleton, rescaled to 5.5 m, compressed the data and texture, added procedural animation',
  },
};
