import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Quetzalcoatlus',
  nameAfterWith: 'the Quetzalcoatlus',
  lat: 'Azhdarchidae, similar to Quetzalcoatlus',
  found: 'hellCreek',
  len: 6,
  mass: ['mid', 'about 200–250 kg'],
  kilos: [200, 250],
  hip: 2.2,
  size: 'hyp',
  diet: ['mid', 'Carnivore: small animals caught on the ground'],
  eats: 'meat',
  when: ['ok', '68–66 million years ago'],
  lived: [68, 66],
  myth: 'It is a flying dinosaur that snatched fish from the water like a gull.',
  science: [
    [
      'ok',
      'It is not a dinosaur but a pterosaur: a separate group of flying reptiles, closely related to dinosaurs.',
    ],
    [
      'mid',
      'Its build and the footprints of its relatives indicate that it hunted while walking on land, like a stork (Witton and Naish 2008).',
    ],
  ],
  voice: { note: 'We do not know. Nothing has been found that would let us recreate its voice.' },
  water: [
    'mid',
    'The bones of these pterosaurs lie in inland sediments, far from the sea. Their small, narrow feet were poorly suited to wading in mud and to swimming (Witton and Naish 2008). In the simulation it only wades in shallow water.',
  ],
  parts: {
    head: [
      'Head and beak',
      ['ok', 'A long, pointed beak without teeth.'],
      [
        'mid',
        'No skull of the giant has been found. The shape of the head comes from a smaller species from Texas, Quetzalcoatlus lawsoni, which had a crest on its head.',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'A very long neck of tube-like vertebrae: long, light and thin-walled.'],
      ['mid', 'It was fairly stiff. It bent mainly at the base and near the head.'],
    ],
    body: [
      'Trunk',
      [
        'ok',
        'Quetzalcoatlus northropi comes from Texas. In Hell Creek only isolated bones of pterosaurs of this family have been found, among them a neck vertebra (Henderson and Peterson 2006).',
      ],
      [
        'hyp',
        'We do not know whether such a giant lived in Hell Creek. The animal in the simulation is a guess based on the specimens from Texas.',
      ],
      [
        'mid',
        'The trunk was small beside the enormous head and neck. Standing, its head reached the height of a giraffe.',
      ],
      [
        'mid',
        'Other pterosaurs were preserved with fur-like fibres. This one probably had them too. The colours are invented.',
      ],
    ],
    wings: [
      'Wings',
      ['ok', 'The wing is a membrane of skin stretched on a single, enormous fourth finger.'],
      [
        'mid',
        'The wingspan of the giant from Texas is estimated at about 10–11 m. Of it we know only the bones of one wing.',
      ],
      ['mid', 'It most likely flew, and took off by pushing off from all four limbs (Habib 2008).'],
      ['hyp', 'In the simulation it does not fly: it only walks with its wings folded.'],
    ],
    legs: [
      'Legs',
      [
        'ok',
        'Pterosaur footprints show that on the ground they walked on four limbs, with their wings folded.',
      ],
      ['mid', 'The limbs stood straight under the body, so it walked well and did not crawl.'],
    ],
    feet: [
      'Feet and hands',
      ['mid', 'The hind feet were small and narrow. It set them down flat, on the whole sole.'],
      [
        'mid',
        'At the front it rested on the three short fingers of the hand. The long wing finger was then folded upward.',
      ],
    ],
  },
  why: {
    forage: [
      [
        'mid',
        'The long beak on the long neck reached the ground without the body bending down. That is how it caught lizards, mammals and young dinosaurs (Witton and Naish 2008).',
      ],
    ],
    walk: [
      [
        'ok',
        'Large footprints from Korea, attributed to its relatives, show an able walk on four limbs.',
      ],
    ],
    watch: [
      [
        'hyp',
        'From a height of several metres it could see far. It may have looked out for young animals that had strayed from the herd. This is a guess.',
      ],
    ],
  },
  quiz: [
    [
      'Was Quetzalcoatlus a dinosaur?',
      [
        'No, it was a pterosaur',
        'Yes, the largest one',
        'Yes, an ancestor of birds',
        'No, it was a bird',
      ],
      0,
      ['ok', 'Pterosaurs are a separate group of flying reptiles, closely related to dinosaurs.'],
    ],
    [
      'Where was the giant Quetzalcoatlus northropi found?',
      ['In Texas', 'In Hell Creek in Montana', 'In Poland', 'In China'],
      0,
      ['ok', 'In Hell Creek only isolated bones of pterosaurs of the same family have been found.'],
    ],
    [
      'What was the wing membrane stretched on?',
      ['On one very long finger', 'On feathers', 'On ribs', 'On five fingers, as in a bat'],
      0,
      ['ok', 'A pterosaur’s wing was held by the fourth finger, longer than the rest of the arm.'],
    ],
    [
      'How did pterosaurs walk on the ground?',
      [
        'On four limbs',
        'Only on their hind legs',
        'They did not walk at all',
        'They hopped on their tails',
      ],
      0,
      ['ok', 'Their footprints show it: prints of both feet and hands can be seen in them.'],
    ],
    [
      'Where does the name Quetzalcoatlus come from?',
      [
        'From an Aztec god, the feathered serpent',
        'From the discoverer’s surname',
        'From a river in Montana',
        'From the Greek word for “wing”',
      ],
      0,
      ['ok', 'Quetzalcoatl is a god of the Aztecs. The name was given in 1975.'],
    ],
  ],
  credit: {
    of: 'of an azhdarchid',
    changes:
      'moved from a flight pose onto four limbs with folded wings, rescaled to 7 m, compressed the data and texture, added procedural animation',
  },
};
