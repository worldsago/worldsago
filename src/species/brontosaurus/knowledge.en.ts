import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Brontosaurus',
  nameAfterWith: 'the Brontosaurus',
  lat: 'Brontosaurus excelsus',
  found: 'morrison',
  len: 22,
  mass: ['mid', 'about 15–20 t'],
  kilos: [15000, 20000],
  hip: 3.2,
  size: 'mid',
  diet: ['ok', 'Plant-eater'],
  eats: 'plants',
  when: ['ok', 'about 156–147 million years ago'],
  lived: [156, 147],
  myth: 'Brontosaurus never existed. It is a mistaken Apatosaurus.',
  science: [
    [
      'ok',
      'In 1903 it was judged to be a species of Apatosaurus, so the name Brontosaurus fell out of use in science.',
    ],
    [
      'mid',
      'In 2015 a comparison of many skeletons showed that it differs from Apatosaurus enough to be given back a genus of its own (Tschopp et al.). Not all researchers agree with this.',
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
      'Head',
      [
        'mid',
        'No skull of Brontosaurus has been found. The head in the simulation is like that of Apatosaurus: small, with a broad snout.',
      ],
      [
        'ok',
        'The Apatosaurus skeleton in the Carnegie Museum stood from 1932 to 1979 with the wrong head: that of a Camarasaurus.',
      ],
    ],
    teeth: [
      'Teeth',
      [
        'mid',
        'It probably had thin, pencil-like teeth, only at the front of the snout. It plucked plants with them but hardly chewed them.',
      ],
      [
        'ok',
        'Its relative Diplodocus replaced a tooth roughly every 35 days (D’Emic et al. 2013).',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'The neck vertebrae were filled with air, so the long neck was lighter.'],
      ['ok', 'The neck was exceptionally thick, with massive neck ribs pointing downwards.'],
      [
        'hyp',
        'Perhaps these animals fought one another by striking with their necks (Taylor et al. 2015).',
      ],
      ['hyp', 'How high it held its neck, researchers still argue.'],
    ],
    spikes: [
      'Spines',
      [
        'ok',
        'In an animal of the same family, conical horny spines were discovered on the tail (Czerkas 1992).',
      ],
      ['hyp', 'That a similar row ran along the back and the neck is a guess.'],
    ],
    body: [
      'Trunk and skin',
      [
        'mid',
        'Diplodocus had scales of many shapes: rectangular, polygonal and oval (Gallagher et al. 2021). Brontosaurus probably had similar skin.',
      ],
      ['hyp', 'The stripes and colours are invented. We do not know the colours of Brontosaurus.'],
    ],
    legs: [
      'Legs',
      ['ok', 'It walked on four legs, set under the body straight like columns.'],
      ['mid', 'Sauropod trackways show that they walked slowly, at about 3–4 km/h.'],
    ],
    feet: [
      'Feet and claws',
      ['ok', 'It had one large claw on the front foot and three on the hind foot.'],
      ['ok', 'Sauropod tracks show a large, rounded heel.'],
    ],
    tail: [
      'Tail',
      ['ok', 'The tail took up about half of the body length.'],
      ['ok', 'Sauropod trackways rarely show a tail mark: they held it above the ground.'],
    ],
    whip: [
      'Tip of the tail',
      [
        'mid',
        'The tail ended in a thin whip. According to a simulation its tip could move at about 33 m/s at most, that is, over 100 km/h. So it did not break the speed of sound (Conti et al. 2022).',
      ],
      [
        'hyp',
        'It may have served for defence, for making noise or for touching other animals in the herd.',
      ],
    ],
  },
  why: {
    browse: [
      [
        'hyp',
        'According to models of body mechanics its relative Diplodocus could rear up on its hind legs, propped on its tail (Mallison 2009). Whether it fed that way, we do not know.',
      ],
      [
        'mid',
        'Marks on the teeth of its relatives suggest that it mostly ate what grew low (Whitlock 2011).',
      ],
    ],
    graze: [
      [
        'mid',
        'The broad snout and the marks on the teeth of its relatives suggest that it plucked whatever grew low, without choosing (Whitlock 2011).',
      ],
      ['mid', 'Large plant-eaters most likely spent most of the day eating, as those of today do.'],
    ],
    drink: [
      ['ok', 'Many bones from the Morrison Formation lay in the sediments of ancient rivers.'],
      [
        'mid',
        'In a seasonally dry climate the rivers were most likely an important watering place.',
      ],
    ],
    rest: [
      [
        'hyp',
        'We do not know how sauropods rested. Adult elephants often sleep standing up, so the Brontosaurus in the simulation does too.',
      ],
    ],
    walk: [
      [
        'mid',
        'A long sauropod trackway from Plagne in France, from about 150 million years ago, shows a calm walk: about 4 km/h.',
      ],
    ],
  },
  quiz: [
    [
      'Could Brontosaurus have met Tyrannosaurus?',
      [
        'No, about 80 million years separate them',
        'Yes, in Hell Creek',
        'Yes, but rarely',
        'Only a young one',
      ],
      0,
      [
        'ok',
        'Brontosaurus lived in the Late Jurassic, and Tyrannosaurus at the end of the Cretaceous. Tyrannosaurus is closer in time to us than to Brontosaurus.',
      ],
    ],
    [
      'Whose head did the Apatosaurus skeleton in the Carnegie Museum carry for years?',
      ['A Camarasaurus’s', 'A Diplodocus’s', 'A Triceratops’s', 'An Iguanodon’s'],
      0,
      ['ok', 'The mistake was corrected in 1979: Apatosaurus had a head like that of Diplodocus.'],
    ],
    [
      'What filled the neck vertebrae of Brontosaurus?',
      ['Air', 'Water', 'Fat', 'Stones'],
      0,
      ['ok', 'The vertebrae were pneumatic, as in birds. That made the neck lighter.'],
    ],
    [
      'How did Brontosaurus deal with its food?',
      [
        'It plucked it and hardly chewed',
        'It ground it with a grater of teeth',
        'It caught fish',
        'It crushed bones',
      ],
      0,
      [
        'mid',
        'The fossilised gut contents of another sauropod show poorly shredded plants: only microbes in the gut broke them down (Poropat et al. 2025).',
      ],
    ],
    [
      'How many claws did Brontosaurus have on each front foot?',
      ['One', 'None', 'Three', 'Five'],
      0,
      ['ok', 'There was one large claw on the front foot and three on the hind foot.'],
    ],
    [
      'Did the tail of Brontosaurus crack like a whip, faster than sound?',
      [
        'Probably not: it reached over 100 km/h',
        'Yes, always',
        'No, because it could not move',
        'We do not know whether it had a tail',
      ],
      0,
      [
        'mid',
        'A simulation from 2022 gives about 33 m/s at most. At the speed of sound the skin and tendons would have torn.',
      ],
    ],
  ],
  credit: {
    of: 'of the Brontosaurus',
    changes: 'scaled to 22 m, data and texture compressed, procedural animation added',
  },
};
