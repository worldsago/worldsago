import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ankylosaurus',
  nameAfterWith: 'the Ankylosaurus',
  lat: 'Ankylosaurus magniventris',
  found: 'hellCreek',
  len: 7,
  mass: ['mid', 'about 5–8 t'],
  kilos: [5000, 8000],
  hip: 1.7,
  size: 'mid',
  diet: ['ok', 'Herbivore'],
  eats: 'plants',
  when: ['ok', '68–66 million years ago'],
  lived: [68, 66],
  myth: 'We know all of it: it was a tank with rows of great spikes along its sides.',
  science: [
    [
      'ok',
      'Not a single complete skeleton has been found. We know a few incomplete ones, including three skulls and one club.',
    ],
    [
      'mid',
      'The armour plates that have been found are flat or have a low keel. The great spikes along the sides come from drawings of other armoured dinosaurs (Arbour and Mallon 2017).',
    ],
  ],
  voice: {
    note: 'We do not know. In a relative, Pinacosaurus, a bony larynx similar to a bird’s has been found (Yoshida et al. 2023). So perhaps armoured dinosaurs made a variety of sounds, but that is a hypothesis.',
  },
  water: [
    'mid',
    'It was a land animal. Yet skeletons of armoured dinosaurs often lie belly up in river and sea sediments: the water carried the dead bodies and turned them over (Mallon et al. 2018). Here it only wades.',
  ],
  parts: {
    head: [
      'Head',
      ['ok', 'The skull was wider than it was long. The largest known is about 65 cm long.'],
      [
        'ok',
        'Four short horns stuck out from the back of the head. Bony plates covered the top of the skull.',
      ],
      ['ok', 'The nostrils faced sideways, unlike in its relatives (Arbour and Mallon 2017).'],
      ['ok', 'It had a toothless beak, and behind it small leaf-shaped teeth.'],
    ],
    body: [
      'Trunk and armour',
      [
        'ok',
        'Bony plates of various sizes sat in the skin. Two bony half-rings protected the neck.',
      ],
      [
        'mid',
        'The plates were found separately, so their arrangement on the body is reconstructed from better-preserved relatives.',
      ],
      ['ok', 'The name magniventris means “great belly”: the trunk was very wide.'],
      ['hyp', 'The colours are invented. We do not know the colours of Ankylosaurus.'],
    ],
    legs: [
      'Legs',
      [
        'ok',
        'We know only some of the leg bones. The legs were short and thick, and the hind ones longer than the front ones.',
      ],
      ['mid', 'With such a build it walked slowly.'],
    ],
    feet: [
      'Feet',
      ['ok', 'The feet of Ankylosaurus have not been found so far.'],
      ['mid', 'In its close relatives the hind foot had three toes, so that is how it is drawn.'],
    ],
    tail: [
      'Tail',
      [
        'ok',
        'The last tail vertebrae overlapped one another and formed a stiff handle, strengthened by ossified tendons.',
      ],
      [
        'mid',
        'Only the front part of the tail was flexible. It was this part that swung the handle from side to side.',
      ],
    ],
    club: [
      'Club',
      [
        'ok',
        'The club was made of large bony plates fused at the end of the tail. The known one is about 60 cm long.',
      ],
      [
        'mid',
        'According to calculations, the large clubs of armoured dinosaurs could break bones (Arbour 2009).',
      ],
      [
        'mid',
        'A relative, Zuul, has healed wounds on its sides, where a club reaches. So armoured dinosaurs probably also fought one another (Arbour et al. 2022).',
      ],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'It carried its head low above the ground, and its muzzle was wide. So it cropped low plants.',
      ],
      ['mid', 'The small teeth chewed poorly. The plants broke down only in the great belly.'],
    ],
    alert: [
      ['mid', 'It was too heavy and too slow to escape. Its armour and club protected it.'],
      [
        'hyp',
        'How it positioned itself towards an attacker, we do not know. No traces of a fight with a Tyrannosaurus have been found.',
      ],
    ],
    rest: [
      [
        'hyp',
        'We do not know how it rested. In the simulation it lies down on its belly, because the armour protected it from above.',
      ],
    ],
  },
  quiz: [
    [
      'How many complete skeletons of Ankylosaurus have been found?',
      ['None', 'One', 'Ten', 'More than a hundred'],
      0,
      ['ok', 'We know only a few incomplete skeletons. The rest is reconstructed from relatives.'],
    ],
    [
      'What was the club of Ankylosaurus made of?',
      ['Fused bony plates', 'Horn, like a fingernail', 'One huge vertebra', 'Stones'],
      0,
      ['ok', 'Large bony plates from the skin fused at the end of the stiff tail.'],
    ],
    [
      'What has not been found of Ankylosaurus so far?',
      ['The feet', 'The skull', 'The club', 'The armour plates'],
      0,
      ['ok', 'The feet are drawn from close relatives, in which the hind foot had three toes.'],
    ],
    [
      'What does the name magniventris mean?',
      ['Great belly', 'Great club', 'Hard back', 'Small head'],
      0,
      ['ok', 'Barnum Brown gave the name in 1908. The trunk of Ankylosaurus was very wide.'],
    ],
    [
      'Why was the end of the tail of Ankylosaurus stiff?',
      [
        'The vertebrae overlapped like a handle',
        'It was hollow inside',
        'It had no bones in it',
        'It was fused to the legs',
      ],
      0,
      ['ok', 'The stiff handle with ossified tendons carried the club like a hammer.'],
    ],
  ],
  credit: {
    of: 'of the Ankylosaurus',
    changes: 'rescaled to 7 m, compressed the data and texture, added procedural animation',
  },
};
