import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Camptosaurus',
  nameAfterWith: 'the Camptosaurus',
  lat: 'Camptosaurus dispar',
  found: 'morrison',
  len: 6,
  mass: ['mid', 'about 500–900 kg'],
  kilos: [500, 900],
  hip: 1.5,
  size: 'mid',
  diet: ['ok', 'Plant-eater'],
  eats: 'plants',
  when: ['mid', 'about 156–147 million years ago'],
  lived: [156, 147],
  myth: 'It walked only on two legs, upright like a kangaroo, and propped itself on its tail.',
  science: [
    [
      'ok',
      'Ossified tendons stiffened the back and the tail. So the body was horizontal, and the tail in the air.',
    ],
    [
      'mid',
      'A strong wrist and short, broad fingers suggest that it also walked slowly on four legs.',
    ],
  ],
  voice: {
    note: 'We do not know. Nothing has been found that would let us reconstruct its voice.',
  },
  water: [
    'hyp',
    'We know nothing about Camptosaurus in water. Most land animals of today can swim, so it probably could too. Here it wades, and in deeper water it swims.',
  ],
  parts: {
    head: [
      'Head and beak',
      ['ok', 'The skull was long and low. At the front it had a horny beak without teeth.'],
      [
        'ok',
        'Further back in the mouth grew closely packed leaf-shaped teeth, with which it ground plants.',
      ],
      [
        'ok',
        'For over a hundred years it was drawn with the wrong head. That skull belonged to another dinosaur, later named Theiophytalia (Brill and Carpenter 2007).',
      ],
    ],
    neck: [
      'Neck',
      ['ok', 'The neck was fairly short and flexible, curved in an arch.'],
      ['mid', 'It let the animal reach the ground with its beak without lying down.'],
    ],
    body: [
      'Trunk and skin',
      ['ok', 'Ossified tendons ran along the spine and stiffened the back.'],
      [
        'ok',
        'The name means “flexible lizard”. It was first named Camptonotus, but a certain cricket already bore that name.',
      ],
      ['hyp', 'We know no impressions of its skin. The scales and colours are invented.'],
    ],
    arms: [
      'Arms',
      ['ok', 'The hand had five short fingers and a strong wrist.'],
      ['ok', 'The thumb ended in a small, blunt spike, much smaller than in Iguanodon.'],
      ['mid', 'It leaned on its hands when it stood or walked slowly.'],
    ],
    legs: [
      'Legs',
      ['ok', 'The hind legs were much longer and stronger than the arms.'],
      ['mid', 'It ran on its hind legs alone. How fast, we do not know.'],
    ],
    feet: [
      'Feet',
      ['ok', 'The hind foot had four toes. Three bore the weight, and the first was small.'],
      ['ok', 'The toes ended in blunt claws, like little hooves.'],
    ],
    tail: [
      'Tail',
      ['ok', 'The tail was stiffened by ossified tendons.'],
      ['mid', 'Held horizontally, it balanced the front of the body in running.'],
    ],
  },
  why: {
    graze: [
      ['mid', 'The beak and teeth were suited to plucking and grinding low plants.'],
      ['ok', 'There was no grass yet: ferns, horsetails and cycads grew.'],
    ],
    flee: [
      ['ok', 'It had no armour, horns or tail spikes.'],
      ['mid', 'So only watchfulness and flight could save it from an Allosaurus.'],
    ],
    walk: [
      [
        'mid',
        'It probably walked slowly on four legs and, speeding up, rose onto its two hind legs.',
      ],
    ],
  },
  quiz: [
    [
      'On how many legs did Camptosaurus walk?',
      [
        'Slowly on four, fast on two',
        'Always on two',
        'Always on four',
        'It hopped like a kangaroo',
      ],
      0,
      ['mid', 'The strong wrist and the much longer hind legs point to this.'],
    ],
    [
      'What stiffened the back and tail of Camptosaurus?',
      ['Ossified tendons', 'Bony armour', 'Plates on its back', 'Thick feathers'],
      0,
      ['ok', 'The tendons along the spine turned into thin bony rods.'],
    ],
    [
      'How did Camptosaurus defend itself against Allosaurus?',
      ['It fled', 'It struck with tail spikes', 'It butted with horns', 'It hid in its armour'],
      0,
      ['mid', 'It had no armour, horns or spikes, so it most likely saved itself by fleeing.'],
    ],
    [
      'What did Camptosaurus have at the front of its mouth?',
      ['A horny beak without teeth', 'Long fangs', 'A trunk', 'Teeth like pencils'],
      0,
      ['ok', 'It plucked plants with its beak and ground them with the teeth further back.'],
    ],
    [
      'Why do old drawings of Camptosaurus have the wrong head?',
      [
        'The skull of another dinosaur was used',
        'No one had found any skull',
        'The artists had not seen the bones',
        'The head changed shape',
      ],
      0,
      ['ok', 'That skull belonged to an animal later named Theiophytalia.'],
    ],
  ],
  credit: {
    of: 'of the Camptosaurus',
    changes: 'scaled to 6 m, data and texture compressed, procedural animation added',
  },
};
