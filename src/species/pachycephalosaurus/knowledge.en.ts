import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Pachycephalosaurus',
  nameAfterWith: 'the Pachycephalosaurus',
  lat: 'Pachycephalosaurus wyomingensis',
  found: 'hellCreek',
  len: 4.5,
  mass: ['mid', 'about 370–450 kg'],
  kilos: [370, 450],
  hip: 1.4,
  size: 'mid',
  diet: ['mid', 'Herbivore, perhaps it also ate small animals'],
  eats: 'plants',
  when: ['ok', '68–66 million years ago'],
  lived: [68, 66],
  myth: 'Males charged and rammed their heads together like rams. That is certain.',
  science: [
    [
      'mid',
      'Many domes show healed wounds, so it struck something with them (Peterson et al. 2013). Exactly how it fought, we do not know.',
    ],
    [
      'hyp',
      'Other researchers think the dome served mainly for showing off and for recognising its own kind (Goodwin and Horner 2004). The dispute goes on.',
    ],
  ],
  voice: { note: 'We do not know. Nothing has been found that would let us recreate its voice.' },
  water: [
    'hyp',
    'Nothing is known about Pachycephalosaurus and water: there are no footprints and no swim traces. Its bones lie in the sediments of ancient rivers, so it lived close to water. In the simulation it wades, and in deeper water it swims, like most of today’s land animals.',
  ],
  parts: {
    head: [
      'Head',
      [
        'ok',
        'The skull was more than 60 cm long. Knobs and short spikes covered the snout and the back of the head.',
      ],
      ['ok', 'The teeth were small: pointed at the front, leaf-like at the back.'],
      ['mid', 'The large eye sockets faced a little forward, so it probably had good eyesight.'],
    ],
    dome: [
      'Dome',
      ['ok', 'The bone on top of the skull was as much as about 25 cm thick.'],
      [
        'mid',
        'Roughly one in five pachycephalosaur domes bears marks of healed wounds (Peterson et al. 2013). That points to head-butting.',
      ],
      [
        'mid',
        'Dracorex and Stygimoloch, with spikes and a flat head, are most likely young Pachycephalosaurus. With age the spikes shrank and the dome grew (Horner and Goodwin 2009). Not all researchers agree with this.',
      ],
    ],
    neck: [
      'Neck',
      [
        'mid',
        'We hardly know the neck bones. The joint between the skull and the neck shows that it carried its head tilted down, dome forward.',
      ],
      [
        'hyp',
        'It is not known whether the neck would have withstood a head-on collision at a run. Some researchers think it struck a rival’s side instead.',
      ],
    ],
    body: [
      'Trunk and skin',
      [
        'mid',
        'We know mainly skulls. The rest of the body is reconstructed from smaller relatives, such as Stegoceras.',
      ],
      [
        'mid',
        'Its relatives had a wide trunk and hips, with room for long intestines to digest plants.',
      ],
      ['hyp', 'No skin has been found. The colours and patterns in the simulation are invented.'],
    ],
    arms: [
      'Arms',
      ['mid', 'In its relatives the arms were short and weak. They were not used for walking.'],
      [
        'hyp',
        'We do not know the hands of Pachycephalosaurus, so the fingers in the simulation are a guess.',
      ],
    ],
    legs: [
      'Legs',
      ['ok', 'It walked only on its hind legs, like all its relatives.'],
      ['hyp', 'How fast it ran, we do not know: its footprints have not been found.'],
    ],
    feet: [
      'Feet',
      [
        'mid',
        'In its relatives the three middle toes of the foot carried the body’s weight, and the first toe was small.',
      ],
      ['mid', 'It stepped on its toes, not on the whole foot, like other dinosaurs.'],
    ],
    tail: [
      'Tail',
      [
        'mid',
        'In its relatives a dense mesh of ossified tendons wrapped the end of the tail. So the tail was stiff.',
      ],
      ['mid', 'The stiff tail, held above the ground, was a counterweight to the heavy head.'],
    ],
  },
  why: {
    graze: [
      ['mid', 'It carried its head about a metre above the ground, so it cropped low plants.'],
      [
        'hyp',
        'The small teeth were no good for tough stems. It probably ate leaves, fruit and seeds, and perhaps insects too.',
      ],
    ],
    flee: [
      [
        'mid',
        'Apart from its thick skull it had no armour and no horns. Against a large predator the best defence was to flee.',
      ],
    ],
    alert: [
      [
        'hyp',
        'The dome and spikes may have deterred smaller attackers. This is a guess: no fossil shows such a defence.',
      ],
    ],
  },
  quiz: [
    [
      'How thick was the bone on top of the head of Pachycephalosaurus?',
      ['As much as about 25 cm', 'As thin as an eggshell', 'About 1 cm', 'More than a metre'],
      0,
      ['ok', 'The dome of solid bone was as much as about 25 cm thick.'],
    ],
    [
      'What are Dracorex and Stygimoloch most likely?',
      [
        'Young Pachycephalosaurus',
        'Ancestors of Tyrannosaurus',
        'Flying reptiles',
        'Adult Triceratops',
      ],
      0,
      [
        'mid',
        'With age the spikes shrank and the dome grew (Horner and Goodwin 2009). Some researchers still regard them as separate species.',
      ],
    ],
    [
      'What suggests that pachycephalosaurs butted with their heads?',
      [
        'Healed wounds on the domes',
        'Footprints of two fighting animals',
        'Skin impressions',
        'Fossil eggs',
      ],
      0,
      ['mid', 'Roughly one in five domes bears marks of wounds (Peterson et al. 2013).'],
    ],
    [
      'Which parts of Pachycephalosaurus do we know best?',
      ['The skulls', 'The hands', 'The skin', 'The eggs and nests'],
      0,
      [
        'ok',
        'The thick dome preserves well. The rest of the body is reconstructed mainly from relatives.',
      ],
    ],
    [
      'On how many legs did Pachycephalosaurus walk?',
      ['On two', 'On four', 'Sometimes on two, sometimes on four', 'It crawled'],
      0,
      ['ok', 'It walked on its hind legs, and its short arms did not touch the ground.'],
    ],
  ],
  credit: {
    of: 'of the Pachycephalosaurus',
    changes: 'rescaled to 4.5 m, compressed the data and texture, added procedural animation',
  },
};
