import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Stegosaurus',
  nameAfterWith: 'the Stegosaurus',
  lat: 'Stegosaurus stenops',
  found: 'morrison',
  len: 6.5,
  mass: ['mid', 'about 3–4 t'],
  kilos: [3000, 4000],
  hip: 2,
  size: 'mid',
  diet: ['ok', 'Plant-eater'],
  eats: 'plants',
  when: ['ok', 'about 155–150 million years ago'],
  lived: [155, 150],
  myth: 'It had a second brain in its hips, because the one in its head was too small to control the tail.',
  science: [
    [
      'ok',
      'In the vertebrae above the hips there is a wide space for the spinal cord, not for a brain.',
    ],
    [
      'mid',
      'Today’s birds have a similar space. It holds a cluster of cells with a store of sugar, which does not think.',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'hyp',
    'We know nothing about Stegosaurus in water. It was a land animal, and its bones often lie in the sediments of ancient rivers and floodplain pools. Here it only wades.',
  ],
  parts: {
    head: [
      'Head and beak',
      ['ok', 'The head was small, narrow and low. At the front it had a toothless beak.'],
      ['ok', 'Further back in the mouth grew small leaf-shaped teeth.'],
      ['ok', 'The brain was very small for so large an animal.'],
    ],
    neck: [
      'Neck',
      ['ok', 'Under its throat it had armour of many small bones, like chain mail.'],
      ['mid', 'It held its head low, roughly a metre above the ground.'],
    ],
    body: [
      'Trunk and skin',
      ['ok', 'The back curved in an arch and was highest above the hips.'],
      [
        'mid',
        'Skin impressions of a relative, Hesperosaurus, show small scales without feathers (Christiansen and Tschopp 2010). Stegosaurus probably had similar skin.',
      ],
      ['hyp', 'The colours are invented. We do not know the colours of Stegosaurus.'],
    ],
    plates: [
      'Plates',
      [
        'ok',
        'The plates stood in two rows, alternating, not in pairs. That is how they lie in a skeleton found complete.',
      ],
      ['ok', 'They sat in the skin and were not joined to the skeleton.'],
      [
        'ok',
        'Their surface shows grooves left by blood vessels, so they were covered with living tissue or horn.',
      ],
      [
        'hyp',
        'They probably served for showing off to other Stegosaurus. They may also have helped to warm and cool the body.',
      ],
    ],
    legs: [
      'Legs',
      ['ok', 'The front legs were much shorter than the hind legs, which is why the head was low.'],
      ['mid', 'With such leg proportions it could not run fast.'],
    ],
    feet: [
      'Feet',
      ['ok', 'The hind foot had three short, broad toes, and the front foot five.'],
      ['mid', 'Stegosaurus tracks are rare, so we know about its gait mainly from bones.'],
    ],
    tail: [
      'Tail',
      ['ok', 'The tail was in the air. Smaller plates continued along it right up to the spikes.'],
      [
        'ok',
        'It had no ossified tendons, which stiffened the tail in many dinosaurs. So it was flexible.',
      ],
    ],
    spikes: [
      'Tail spikes',
      ['ok', 'At the end of the tail there were four long spikes, two on each side.'],
      [
        'ok',
        'An Allosaurus vertebra has been found with a hole that such a spike fits (Carpenter et al. 2005).',
      ],
      ['ok', 'Roughly every tenth spike studied has a broken tip (McWhinney et al. 2001).'],
      [
        'ok',
        'The name “thagomizer” was invented in 1982 by the cartoonist Gary Larson in a humorous cartoon. Scientists adopted it.',
      ],
    ],
  },
  why: {
    graze: [
      ['mid', 'The low-held head reached only for low plants: ferns, horsetails and cycads.'],
      ['ok', 'There was no grass yet.'],
    ],
    alert: [
      [
        'ok',
        'Broken spikes and the wound in an Allosaurus vertebra show that Stegosaurus defended itself with its tail.',
      ],
      [
        'hyp',
        'How it positioned itself towards an attacker, we do not know. It probably tried to keep it within reach of its tail.',
      ],
    ],
    drink: [
      ['ok', 'Many bones from the Morrison Formation lay in the sediments of ancient rivers.'],
      [
        'mid',
        'In a seasonally dry climate the rivers were most likely an important watering place.',
      ],
    ],
  },
  quiz: [
    [
      'How were the plates arranged on the back of Stegosaurus?',
      ['In two rows, alternating', 'In one row', 'In pairs, side by side', 'Flat on its sides'],
      0,
      ['ok', 'That is how they lie in a skeleton found complete: no two plates are the same.'],
    ],
    [
      'How many spikes did Stegosaurus have at the end of its tail?',
      ['Four', 'Two', 'Eight', 'None'],
      0,
      ['ok', 'Four spikes, two on each side. They are called the “thagomizer”.'],
    ],
    [
      'How do we know that Stegosaurus defended itself with its spikes?',
      [
        'From a wound in an Allosaurus bone',
        'From a film shot in the Jurassic',
        'From impressions of its plates',
        'From the shape of its teeth',
      ],
      0,
      [
        'ok',
        'In an Allosaurus vertebra there is a hole that a spike fits (Carpenter et al. 2005).',
      ],
    ],
    [
      'Did Stegosaurus have a second brain in its hips?',
      [
        'No, it is a space for the spinal cord',
        'Yes, bigger than the first',
        'Yes, but only when young',
        'No, it had one in its tail',
      ],
      0,
      ['ok', 'The wide space in the vertebrae above the hips held the spinal cord, not a brain.'],
    ],
    [
      'Did Stegosaurus eat grass?',
      [
        'No, there was no grass yet',
        'Yes, all day long',
        'Yes, but only dry grass',
        'No, because it ate meat',
      ],
      0,
      [
        'ok',
        'There were no grasses in the Late Jurassic. It ate ferns, horsetails and other low plants.',
      ],
    ],
  ],
  credit: {
    of: 'of the Stegosaurus',
    changes: 'scaled to 6.5 m, data and texture compressed, procedural animation added',
  },
};
