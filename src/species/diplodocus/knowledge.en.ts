import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Diplodocus',
  nameAfterWith: 'the Diplodocus',
  lat: 'Diplodocus carnegii',
  found: 'morrison',
  len: 25,
  mass: ['mid', 'about 11–15 t'],
  kilos: [11000, 15000],
  hip: 3.6,
  size: 'mid',
  diet: ['ok', 'Plant-eater'],
  eats: 'plants',
  when: ['ok', 'about 154–150 million years ago'],
  lived: [154, 150],
  myth: 'It dragged its tail along the ground, and its legs sprawled out to the sides like a lizard’s.',
  science: [
    ['ok', 'Sauropod trackways almost never show a tail mark: they held it in the air.'],
    [
      'ok',
      'Tracks and joints show straight legs, set under the body. With legs out to the sides, the deep chest would have scraped along the ground.',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'mid',
    'It was a land animal. Sauropods were once thought to have lived submerged in lakes. But models show that their air-filled bodies would have floated high and unsteadily on the water (Henderson 2004). Here it only wades.',
  ],
  parts: {
    head: [
      'Head and teeth',
      [
        'ok',
        'The head was small and long. Thin, pencil-like teeth grew only at the front of the snout.',
      ],
      ['ok', 'Each tooth was replaced by a new one roughly every 35 days (D’Emic et al. 2013).'],
      [
        'mid',
        'The nasal opening in the skull is high up, above the eyes. But the nostrils themselves were most likely at the front of the snout (Witmer 2001).',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'The neck had 15 vertebrae and was over 6 m long.'],
      ['ok', 'The vertebrae were filled with air, so the neck was lighter.'],
      ['hyp', 'How high it held it, researchers still argue.'],
    ],
    body: [
      'Trunk and skin',
      [
        'ok',
        'Skin impressions of a young Diplodocus show scales of many shapes: rectangular, polygonal and oval (Gallagher et al. 2021).',
      ],
      [
        'mid',
        'In an animal of the same family, conical horny spines were discovered (Czerkas 1992). Diplodocus may have had similar ones along its back.',
      ],
      ['hyp', 'The colours are invented. We do not know the colours of Diplodocus.'],
    ],
    legs: [
      'Legs',
      [
        'ok',
        'It walked on four legs, straight like columns. The front ones were shorter than the hind ones.',
      ],
      ['mid', 'Sauropod trackways show that they walked slowly, at about 3–4 km/h.'],
    ],
    feet: [
      'Feet and claws',
      ['ok', 'It had one large claw on the front foot and three on the hind foot.'],
      ['ok', 'Sauropod tracks show a large, rounded heel with a soft pad.'],
    ],
    tail: [
      'Tail',
      ['ok', 'The tail had about 80 vertebrae and was longer than the neck and trunk together.'],
      [
        'ok',
        'Under the tail vertebrae there are bones with two arms. The name comes from them: Diplodocus means “double beam”.',
      ],
    ],
    whip: [
      'Tip of the tail',
      ['ok', 'The last vertebrae were thin like little rods. So the tail ended in a whip.'],
      [
        'mid',
        'It was once calculated that the tip of the whip moved faster than sound (Myhrvold and Currie 1997). A newer simulation gives about 33 m/s at most, that is, over 100 km/h (Conti et al. 2022).',
      ],
      [
        'hyp',
        'It may have served for defence, for making noise or for touching other animals in the herd.',
      ],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'The broad, squared snout and the scratches on the teeth suggest that it plucked whatever grew low, without choosing (Whitlock 2011).',
      ],
      ['ok', 'There was no grass yet: it ate ferns, horsetails and other low plants.'],
    ],
    browse: [
      [
        'hyp',
        'According to models of body mechanics Diplodocus could rear up on its hind legs, propped on its tail (Mallison 2011). Whether it fed that way, we do not know.',
      ],
    ],
    walk: [
      ['mid', 'So large an animal quickly ate the plants around it, so it had to move on.'],
      ['ok', 'Sauropod trackways running side by side show that some travelled in groups.'],
    ],
  },
  quiz: [
    [
      'What does the name Diplodocus mean?',
      ['Double beam', 'Long neck', 'Thunder lizard', 'Great whip'],
      0,
      ['ok', 'It refers to the bones under the tail vertebrae, which have two arms.'],
    ],
    [
      'How often did Diplodocus replace a tooth with a new one?',
      ['Roughly every 35 days', 'Once in its life', 'Every ten years', 'Never'],
      0,
      ['ok', 'Growth lines in the teeth show this (D’Emic et al. 2013).'],
    ],
    [
      'Did Diplodocus drag its tail along the ground?',
      [
        'No, it held it in the air',
        'Yes, always',
        'Yes, but only when running',
        'No, because it had no tail',
      ],
      0,
      ['ok', 'Sauropod trackways almost never show a tail mark.'],
    ],
    [
      'How many vertebrae did the neck of Diplodocus have?',
      ['15', '7', '40', '100'],
      0,
      ['ok', 'Fifteen long vertebrae filled with air. A giraffe has only seven.'],
    ],
    [
      'Did Diplodocus live submerged in a lake?',
      [
        'No, it was a land animal',
        'Yes, it breathed through its neck as through a snorkel',
        'Yes, it came out only at night',
        'Yes, because it could not walk',
      ],
      0,
      ['mid', 'Its air-filled body would have floated high and unsteadily on the water.'],
    ],
  ],
  credit: {
    of: 'of the Diplodocus',
    changes: 'scaled to 25 m, data and texture compressed, procedural animation added',
  },
};
