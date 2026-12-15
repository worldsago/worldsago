import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Camarasaurus',
  nameAfterWith: 'the Camarasaurus',
  lat: 'Camarasaurus supremus',
  found: 'morrison',
  len: 18,
  mass: ['mid', 'about 20–40 t'],
  kilos: [20000, 40000],
  hip: 4,
  size: 'mid',
  diet: ['ok', 'Plant-eater, the most common sauropod of the Morrison Formation'],
  eats: 'plants',
  when: ['mid', 'about 152–147 million years ago'],
  lived: [152, 147],
  myth: 'Sauropods stood in lakes, and the nostrils on top of the head served them as a snorkel.',
  science: [
    [
      'ok',
      'The nasal opening in the skull of Camarasaurus is huge and lies high up, in front of the eyes. That is where this idea came from.',
    ],
    [
      'mid',
      'The nostrils themselves were most likely lower, closer to the tip of the snout (Witmer 2001). Bones and tracks show a land animal.',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'mid',
    'It was a land animal. The air-filled body of a sauropod would have floated high and unsteadily on the water (Henderson 2004). Here the Camarasaurus only wades.',
  ],
  parts: {
    head: [
      'Head and teeth',
      [
        'ok',
        'The skull was short and tall, like a box, with great openings for the nose and eyes.',
      ],
      [
        'ok',
        'The teeth were spoon-shaped and grew along the whole of the jaws. They were thick and strong, unlike the thin teeth of Diplodocus.',
      ],
      ['ok', 'A new tooth replaced the old one roughly every 62 days (D’Emic et al. 2013).'],
    ],
    neck: [
      'Neck',
      [
        'ok',
        'The neck had 12 vertebrae. It was shorter and thicker than in Diplodocus or Brontosaurus.',
      ],
      [
        'ok',
        'The vertebrae had air chambers inside. The name comes from them: Camarasaurus means “chambered lizard”.',
      ],
      ['hyp', 'How high it held its neck, researchers still argue.'],
    ],
    body: [
      'Trunk and skin',
      ['ok', 'The back was almost level: the front and hind legs were of similar length.'],
      ['mid', 'The skin was most likely covered with small scales, as in other sauropods.'],
      ['hyp', 'The colours are invented. We do not know the colours of Camarasaurus.'],
    ],
    legs: [
      'Legs',
      ['ok', 'It walked on four legs, straight like columns.'],
      ['ok', 'The thigh bone of the largest specimens is about 1.8 m long.'],
      ['mid', 'Sauropod trackways show that they walked slowly, at a few kilometres per hour.'],
    ],
    feet: [
      'Feet and claws',
      [
        'ok',
        'The bones of the front foot stood upright, in a semicircle, like posts. The only large claw was on the thumb.',
      ],
      ['ok', 'The hind foot was wider and had three claws.'],
    ],
    tail: [
      'Tail',
      ['ok', 'The tail was shorter than in Diplodocus and did not end in a thin whip.'],
      [
        'mid',
        'It held it above the ground: sauropod trackways rarely show a tail mark beside them.',
      ],
    ],
  },
  why: {
    browse: [
      [
        'mid',
        'Scratches on the teeth point to harder, coarser food than in Diplodocus (Fiorillo 1998). These animals probably ate different plants and did not get in each other’s way.',
      ],
      ['mid', 'The strong teeth were suited to plucking twigs and tough leaves from conifers.'],
    ],
    graze: [
      ['mid', 'With its neck it also reached low, to ferns and horsetails near the ground.'],
      ['hyp', 'How much time it fed low and how much high, we do not know.'],
    ],
    walk: [
      [
        'mid',
        'The chemical composition of Camarasaurus teeth suggests that in the dry season they travelled about 300 km to the uplands and came back (Fricke et al. 2011).',
      ],
    ],
  },
  quiz: [
    [
      'What shape were the teeth of Camarasaurus?',
      ['Spoons', 'Pencils', 'Serrated knives', 'Flat graters'],
      0,
      ['ok', 'We know the thick, spoon-shaped teeth well from many skulls.'],
    ],
    [
      'What does the name Camarasaurus mean?',
      ['Chambered lizard', 'Thunder lizard', 'Arm lizard', 'Great lizard'],
      0,
      [
        'ok',
        'Edward Cope gave the name in 1877, because the vertebrae had hollow chambers inside.',
      ],
    ],
    [
      'How did the tail of Camarasaurus differ from the tail of Diplodocus?',
      ['It was shorter, with no whip', 'It had spikes', 'It had a club', 'In no way'],
      0,
      ['ok', 'The tail of Diplodocus ended in a long, thin whip. Camarasaurus did not have one.'],
    ],
    [
      'How do we know that Camarasaurus travelled far?',
      [
        'From the chemical composition of its teeth',
        'From feather impressions',
        'From maps',
        'From the shape of its claws',
      ],
      0,
      [
        'mid',
        'A tooth grows in layers and records what water the animal drank. Some of the layers match water from the uplands (Fricke et al. 2011).',
      ],
    ],
    [
      'Did Camarasaurus breathe under water through nostrils on top of its head?',
      [
        'No, it lived on land',
        'Yes, as through a snorkel',
        'Yes, but only when young',
        'No, because it had no nostrils',
      ],
      0,
      ['mid', 'The nostrils most likely lay closer to the tip of the snout (Witmer 2001).'],
    ],
  ],
  credit: {
    of: 'of the Camarasaurus',
    changes: 'scaled to 18 m, data and texture compressed, procedural animation added',
  },
};
