import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Brachiosaurus',
  nameAfterWith: 'the Brachiosaurus',
  lat: 'Brachiosaurus altithorax',
  found: 'morrison',
  len: 22,
  mass: ['mid', 'about 28–56 t'],
  kilos: [28000, 56000],
  hip: 4.2,
  size: 'mid',
  diet: ['ok', 'Plant-eater, it ate leaves from tall trees'],
  eats: 'plants',
  when: ['mid', 'about 154–150 million years ago'],
  lived: [154, 150],
  myth: 'The great skeleton in the museum in Berlin is a Brachiosaurus.',
  science: [
    [
      'ok',
      'The Berlin skeleton was dug up in Tanzania, in Africa. We know the American Brachiosaurus from one incomplete skeleton, which Elmer Riggs found in Colorado in 1900.',
    ],
    [
      'mid',
      'The bones of the two animals differ enough that the African one now has a name of its own: Giraffatitan (Taylor 2009).',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'mid',
    'It used to be drawn submerged up to its neck in a lake. But the water pressure would not have let it draw in air, and its narrow feet would have sunk into the mud. It was a land animal. Here it only wades.',
  ],
  parts: {
    head: [
      'Head',
      [
        'mid',
        'There was no skull with the first skeleton. An incomplete skull from Colorado, found in 1883, is attributed to Brachiosaurus (Carpenter and Tidwell 1998).',
      ],
      ['mid', 'It had a high nasal arch above the eyes and strong, spoon-shaped teeth.'],
    ],
    neck: [
      'Neck',
      [
        'mid',
        'We know almost nothing of the neck vertebrae of the American Brachiosaurus. The neck in the simulation is modelled on its relative from Africa.',
      ],
      [
        'mid',
        'It most likely held it steeply upwards, like a giraffe. The heart then had to pump blood very high.',
      ],
      ['hyp', 'At what angle it carried it, researchers still argue.'],
    ],
    body: [
      'Trunk and skin',
      [
        'ok',
        'The chest was very deep. The species name comes from it: altithorax means “high chest”.',
      ],
      ['ok', 'The back sloped down from the shoulders to the hips, the opposite of Diplodocus.'],
      ['hyp', 'The colours are invented. We do not know the colours of Brachiosaurus.'],
    ],
    legs: [
      'Legs',
      [
        'ok',
        'The upper arm bone is about 2 m long and a little longer than the thigh bone. In almost all other dinosaurs it is the other way round.',
      ],
      ['ok', 'The name Brachiosaurus means “arm lizard”: it refers to just these long front legs.'],
      ['mid', 'The long front legs raised the shoulders, and with them the neck and head.'],
    ],
    feet: [
      'Feet',
      [
        'mid',
        'The bones of the front foot stood upright and were long, so the foot resembled a narrow pillar. We know this better in its relative from Africa.',
      ],
      ['mid', 'The hind foot was wider, with three claws and a soft pad under the heel.'],
    ],
    tail: [
      'Tail',
      ['ok', 'Only two tail vertebrae were preserved with the first skeleton.'],
      [
        'mid',
        'Judging by its relatives, the tail was short for a sauropod and did not end in a whip.',
      ],
    ],
  },
  why: {
    browse: [
      [
        'mid',
        'Its head most likely reached over 9 m above the ground, higher than the other animals of this plain. So it had leaves that no one else could reach.',
      ],
      [
        'hyp',
        'It did not have to rear up on its hind legs. With its build that would have been hard anyway.',
      ],
    ],
    walk: [
      [
        'ok',
        'Brachiosaurus bones are rare in the Morrison Formation, much rarer than the bones of Camarasaurus or Diplodocus.',
      ],
      ['hyp', 'So large an animal probably had to walk a lot to find enough tall trees.'],
    ],
    rest: [
      [
        'hyp',
        'We do not know how it rested. Adult elephants and giraffes often doze standing up, so the Brachiosaurus in the simulation does too.',
      ],
    ],
  },
  quiz: [
    [
      'Which legs of Brachiosaurus were longer?',
      ['The front ones', 'The hind ones', 'All equal', 'It had no front legs'],
      0,
      [
        'ok',
        'The upper arm bone is longer than the thigh bone. That is why the back sloped down towards the rear.',
      ],
    ],
    [
      'Where does the famous skeleton in the museum in Berlin come from?',
      ['From Tanzania in Africa', 'From Colorado in the USA', 'From Poland', 'From China'],
      0,
      [
        'ok',
        'It was dug up at Tendaguru in Tanzania. Today this animal bears the name Giraffatitan (Taylor 2009).',
      ],
    ],
    [
      'What does the name Brachiosaurus mean?',
      ['Arm lizard', 'Thunder lizard', 'Chambered lizard', 'Giraffe lizard'],
      0,
      ['ok', 'Elmer Riggs gave the name in 1903 because of the very long upper arm bone.'],
    ],
    [
      'How many skeletons of the American Brachiosaurus do we know well?',
      ['One, and an incomplete one', 'Over a hundred', 'None', 'Ten complete ones'],
      0,
      ['ok', 'Apart from it, only single bones have been found. It is a rare animal.'],
    ],
    [
      'Why could Brachiosaurus not stand submerged up to its neck in a lake?',
      [
        'The water pressure would not let it breathe',
        'Because it did not like water',
        'Because there were no lakes in the Jurassic',
        'Because it would have dissolved',
      ],
      0,
      ['mid', 'Lungs deep under water could not have expanded. Its bones show a land animal.'],
    ],
  ],
  credit: {
    of: 'of the Brachiosaurus',
    changes: 'scaled to 22 m, data and texture compressed, procedural animation added',
  },
};
