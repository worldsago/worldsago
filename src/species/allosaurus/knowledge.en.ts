import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Allosaurus',
  nameAfterWith: 'the Allosaurus',
  lat: 'Allosaurus fragilis',
  found: 'morrison',
  len: 8.5,
  mass: ['mid', 'about 1500–2000 kg'],
  kilos: [1500, 2000],
  hip: 2,
  size: 'ok',
  diet: ['ok', 'Meat-eater, the most common large predator of the Morrison Formation'],
  eats: 'meat',
  when: ['mid', 'about 155–147 million years ago'],
  lived: [155, 147],
  myth: 'Allosaurs hunted in well-coordinated packs, like wolves.',
  science: [
    [
      'ok',
      'The Cleveland-Lloyd quarry in Utah held the bones of at least 46 allosaurs. But we do not know whether they died together.',
    ],
    [
      'hyp',
      'Hunting together is only a guess. The animals may have gathered at a carcass or at water, each on its own.',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'mid',
    'We know of no traces of an Allosaurus swimming. Other theropods left claw scratches on the bottom, e.g. in La Rioja in Spain (Ezquerra et al. 2007), so it could probably swim too. Here it wades, and in deep water it swims.',
  ],
  parts: {
    head: [
      'Skull and teeth',
      [
        'ok',
        'It had a low bony horn above each eye. The teeth were flattened, with serrated edges.',
      ],
      [
        'mid',
        'Its bite was weaker than that of a lion or an alligator, but the skull withstood very large forces (Rayfield et al. 2001).',
      ],
      ['mid', 'It opened its jaws exceptionally wide (Lautenschlager 2015).'],
      [
        'hyp',
        'It may have struck with its upper jaw from above, like an axe, and then torn the meat away.',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'The neck was strong and curved in the shape of the letter S.'],
      [
        'mid',
        'A model of the muscles shows that it could tear meat off by pulling its head straight back, much like a falcon (Snively et al. 2013).',
      ],
    ],
    body: [
      'Trunk and skin',
      ['ok', 'We know small skin impressions of Allosaurus: they show tiny scales.'],
      [
        'ok',
        'A young Allosaurus named “Big Al” had 19 broken or diseased bones (Hanna 2002). The life of a predator was dangerous.',
      ],
      ['hyp', 'The colour is unknown; in the simulation it is invented.'],
    ],
    arms: [
      'Arms',
      [
        'ok',
        'Each hand had three fingers with large, curved claws. The thumb claw was the largest.',
      ],
      ['mid', 'It most likely held its prey with them.'],
    ],
    legs: [
      'Legs',
      ['ok', 'It walked on two long, strong legs.'],
      [
        'mid',
        'A computer model of its running gives it at most about 34 km/h (Sellers and Manning 2007). That is faster than larger predators.',
      ],
    ],
    feet: [
      'Feet',
      ['ok', 'It stood on three clawed toes. The fourth, small toe did not touch the ground.'],
      ['ok', 'In “Big Al” a toe bone was diseased and thickened, so the animal probably limped.'],
    ],
    tail: [
      'Tail',
      ['ok', 'The long tail made up about half of the body length.'],
      ['mid', 'It held it above the ground as a counterweight to the head and trunk.'],
    ],
  },
  why: {
    hunt: [
      [
        'ok',
        'An Allosaurus tail vertebra has a hole that fits a Stegosaurus spike, and a Stegosaurus plate has an Allosaurus bite mark (Carpenter et al. 2005).',
      ],
      ['ok', 'Sauropod bones from the Morrison Formation bear tooth marks of large theropods.'],
    ],
    watch: [
      [
        'mid',
        'In the Mygatt-Moore quarry many bones bear theropod tooth marks, Allosaurus bones among them. So the predators also ate carrion (Drumheller et al. 2020).',
      ],
      ['hyp', 'That it watched a herd for a long time and picked a weaker animal is a guess.'],
    ],
    rest: [
      [
        'ok',
        'Some of “Big Al”’s wounds had begun to heal. So the animal lived with them for some time.',
      ],
      ['hyp', 'How long an Allosaurus rested during the day, we do not know.'],
    ],
  },
  quiz: [
    [
      'What did Allosaurus have above its eyes?',
      ['Low bony horns', 'Long feathers', 'A third eye', 'Nothing, a smooth skull'],
      0,
      ['ok', 'A low horn grew from the lacrimal bone above each eye. It can be seen on skulls.'],
    ],
    [
      'How many clawed fingers did an Allosaurus hand have?',
      ['Three', 'Two', 'Four', 'Five'],
      0,
      ['ok', 'Three fingers. Only the much later Tyrannosaurus had two.'],
    ],
    [
      'How do we know that Allosaurus fought Stegosaurus?',
      [
        'From a spike hole in its vertebra',
        'From cave drawings',
        'From feather impressions',
        'From fossil eggs',
      ],
      0,
      [
        'ok',
        'A hole in a tail vertebra fits a Stegosaurus spike. The bone around it was diseased, so the Allosaurus survived the blow (Carpenter et al. 2005).',
      ],
    ],
    [
      'Is it certain that allosaurs hunted in packs?',
      [
        'No, it is only a guess',
        'Yes, we know the tracks of whole packs',
        'Yes, you can see it in films',
        'No, because they ate plants',
      ],
      0,
      ['hyp', 'Many skeletons in one place do not prove that they hunted together.'],
    ],
    [
      'How strong was the bite of Allosaurus?',
      [
        'Weaker than a lion’s',
        'The strongest of all dinosaurs',
        'The same as that of Tyrannosaurus',
        'It had no teeth',
      ],
      0,
      [
        'mid',
        'A model of the skull shows a weak bite but a very sturdy skull (Rayfield et al. 2001).',
      ],
    ],
  ],
  credit: {
    of: 'of the Allosaurus',
    changes: 'scaled to 8.5 m, data and texture compressed, procedural animation added',
  },
};
