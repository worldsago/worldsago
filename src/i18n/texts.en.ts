import type { Texts } from './texts.pl';

/** Every text of the interface in English. */
export const texts = {
  title: 'Worlds Ago: a journey through time',
  description: (scenes) =>
    `An educational 3D simulator in the browser. You choose a time and watch the dinosaurs that lived then: ${scenes}.`,
  ago: (time) => `${time} million years ago`,
  young: (name) => `${name} (young)`,
  periods: {
    triassic: 'Triassic',
    jurassic: 'Jurassic',
    cretaceous: 'Cretaceous',
    after: 'afterwards',
  },
  epochs: {
    triassic: 'Triassic',
    earlyJurassic: 'Early Jurassic',
    middleJurassic: 'Middle Jurassic',
    lateJurassic: 'Late Jurassic',
    earlyCretaceous: 'Early Cretaceous',
    lateCretaceous: 'Late Cretaceous',
  },
  confidence: {
    ok: { label: 'Documented by fossils', short: 'Documented' },
    mid: { label: 'Probable (inferred)', short: 'Probable' },
    hyp: { label: 'Hypothesis', short: 'Hypothesis' },
  },
  weather: {
    fair: 'Fair',
    overcast: 'Overcast',
    rain: 'Rain',
    storm: 'Storm',
    fog: 'Fog',
  },
  quality: {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    highest: 'Highest',
  },
  scenes: {
    morrison: {
      where: 'A river plain in what is now Wyoming and Colorado, Late Jurassic.',
      about: [
        [
          'ok',
          'The Morrison Formation is a set of Late Jurassic rock layers in the western USA, in Wyoming, Colorado, Utah and beyond. Rivers, floodplains and lakes laid them down.',
        ],
        [
          'ok',
          'It was a vast, flat plain. Rivers flowed across it and split into channels between sandbars.',
        ],
        ['mid', 'The climate was warm and rather dry, with a rainy season (Parrish et al. 2004).'],
        [
          'mid',
          'The ground was covered mainly by ferns and other low plants, while conifers, cycads and ginkgoes grew mostly along the rivers. No traces of flowering plants have been found here.',
        ],
        [
          'ok',
          'Beside the giant sauropods lived large predatory theropods, dinosaurs with plates on their backs and smaller plant-eating ornithopods.',
        ],
      ],
      sounds: [
        ['ok', 'These rocks hold the bones of tiny frogs that weighed a few grams.'],
        [
          'mid',
          'The katydid Archaboilus from the Jurassic of China sang in a pure tone of about 6.4 kHz, probably at night. This was worked out from the shape of its wings (Gu et al. 2012).',
        ],
        [
          'hyp',
          'Whether similar katydids sang here too, and how the frogs here called, we do not know.',
        ],
      ],
      artistic:
        'the course of the river, the hills and the places of the trees are invented. The plants are simplified shapes of groups known from fossils: araucarias and other conifers, ginkgoes, cycads, ferns and horsetails, not particular species.',
      quiz: [
        [
          'Which plants have not been found in the rocks of the Morrison Formation?',
          ['Flowering plants', 'Ferns', 'Conifers', 'Ginkgoes'],
          0,
          [
            'mid',
            'Ferns, cycads, ginkgoes and conifers grew here. Flowering plants spread only in the Cretaceous.',
          ],
        ],
        [
          'What was the climate like when the Morrison Formation was laid down?',
          ['Warm and rather dry', 'Polar', 'Like in Poland today', 'Rainy all year round'],
          0,
          [
            'mid',
            'The rocks and the plants point to a warm, semi-arid climate with a rainy season.',
          ],
        ],
      ],
    },
    hellCreek: {
      where: 'A floodplain in what is now Montana, at the very end of the Cretaceous.',
      about: [
        [
          'ok',
          'The Hell Creek Formation is a set of rock layers in Montana and the Dakotas from about the last 2 million years of the Cretaceous. Mostly broad-leaved trees and other flowering plants grew here, and beside them conifers, ferns and horsetails.',
        ],
        ['mid', 'There were no wide grasslands yet.'],
      ],
      sounds: [
        ['ok', 'Frogs and many species of birds lived here (Longrich et al. 2011).'],
        [
          'mid',
          'The voice box of Vegavis, a bird of the same time from Antarctica, suggests that it called much like the ducks and geese of today (Clarke et al. 2016).',
        ],
        ['hyp', 'How the birds, frogs and insects here sounded, we do not know.'],
      ],
      artistic:
        'the hill with the waterfall, and mountains this close. The real Hell Creek plain was low and wide, and the mountains rose to the west of it.',
      note: 'Waterfall: artistic addition',
      quiz: [
        [
          'What was missing from the Hell Creek landscape?',
          ['Wide grasslands', 'Rivers', 'Conifers', 'Flowering plants'],
          0,
          [
            'mid',
            'Grasses already existed in the world, but we know no traces of grasslands from this time. Low flowering plants and ferns covered the ground.',
          ],
        ],
        [
          'What ended the era of these dinosaurs about 66 million years ago?',
          ['The Chicxulub asteroid impact', 'An ice age', 'Humans', 'A plant disease'],
          0,
          [
            'ok',
            'The impact in what is now Mexico, together with the Deccan volcanism, caused a mass extinction.',
          ],
        ],
      ],
    },
  },
  behaviour: {
    doing: {
      idle: 'standing and looking around',
      walk: 'roaming',
      graze: 'feeding on low plants',
      browse: 'eating leaves from a tree',
      forage: 'looking for small prey',
      rest: 'resting',
      flee: 'fleeing',
      alert: 'facing the threat',
      hunt: 'tracking possible prey',
      watch: 'watching the herd from a distance',
      drink: 'drinking water',
      cross: 'crossing the river',
    },
    onTheWay: {
      idle: 'coming out onto the bank',
      graze: 'going to feed',
      browse: 'going to a tree',
      rest: 'looking for a place to rest',
      drink: 'going to the water',
    },
    command: {
      idle: 'Stand',
      walk: 'Roam',
      graze: 'Feed near the ground',
      browse: 'Feed from a tree',
      forage: 'Look for prey',
      rest: 'Rest',
      flee: 'Flee',
      alert: 'Stand your ground',
      hunt: 'Track prey',
      watch: 'Lie in wait',
      drink: 'Drink',
      cross: 'Cross the river',
    },
    why: {
      rest: [
        [
          'ok',
          'Body impressions of resting theropods show that they lay down like birds, folding their legs beneath them.',
        ],
      ],
      drink: [
        ['ok', 'Many Hell Creek fossils come from ancient river channels.'],
        ['mid', 'The rivers were most likely the watering place of every animal of the plain.'],
      ],
      cross: [
        [
          'mid',
          'The river cut across the plain, so the animals probably crossed it at times. The bonebeds of horned dinosaurs in Alberta are explained by floods in which whole herds drowned.',
        ],
      ],
      walk: [
        ['ok', 'Most dinosaur trackways show a calm walk.'],
        ['mid', 'The speed is worked out from the length of the stride.'],
      ],
      idle: [['mid', 'Large animals of today stand still for a long time and watch around them.']],
    },
    fleeing: (action, from) => `${action} from ${from}`,
    swimming: (action) => `${action}, swimming`,
    wading: (action) => `${action}, wading`,
  },
  human: {
    of: 'of the human',
    changes:
      'rescaled to 1.75 m, simplified the mesh, reduced the texture, and fitted the stride to the path it walks',
  },
  quoted: (title) => `“${title}”`,
  modelCredit: ({ of, title, author, licence, changes }) => [
    `3D model ${of}: `,
    title,
    ' by ',
    author,
    ', licence ',
    licence,
    `. Changes: ${changes}.`,
  ],
  loading: {
    of: (scene) => `Loading: ${scene}`,
    scene: (scene) => `Loading ${scene}…`,
    model: (of, progress) => `Loading the model ${of}… ${progress}`,
    models: (progress) => `Loading the models of the animals… ${progress}`,
    ready: 'Ready',
    failed: 'The 3D scene could not be loaded',
    check: 'Check your internet connection and that your browser supports WebGL.',
    again: 'Try again',
  },
  drawers: {
    show: (what) => `Show ${what}`,
    hide: (what) => `Hide ${what}`,
    menu: 'the menu',
    animals: 'the animals',
    sky: 'the time of day and the weather',
    settings: 'the settings',
  },
  scene: {
    canvas:
      '3D scene. The arrow keys turn the camera, plus and minus move it closer and away. Enter shows what the selected animal can do.',
    hint: 'Click an animal to learn about it or to tell it what to do.',
    modelFailed: (of) => `The model ${of} could not be loaded. You see a simplified shape instead.`,
    humanNeedsAnimal: 'Choose an animal, and a human will stand beside it.',
  },
  animals: {
    title: 'Animals',
    watching: (name) => `Animals, you are observing: ${name}`,
    watched: 'Observed',
    unwatch: 'Stop observing',
    unwatchNamed: (name) => `Stop observing: ${name}`,
  },
  time: {
    title: 'Time',
    earlier: '1 million years earlier',
    later: '1 million years later',
    go: 'Go',
    noScene: 'There is no scene from this time yet. Those there are, are marked on the axis.',
  },
  sky: {
    now: (clock, weather) => `Time of day and weather: ${clock}, ${weather.toLowerCase()}`,
    day: 'Time of day',
    flows: 'Time flows',
    weather: 'Weather',
  },
  settings: {
    title: 'Settings',
    view: 'View',
    labels: 'Labels',
    human: 'Human for scale',
    free: 'Free camera',
    quality: 'Picture quality',
    auto: 'Automatic',
    autoNote: (drawn) =>
      `It chooses the detail itself to keep the motion smooth. Now: ${drawn.toLowerCase()}.`,
    fixedNote: 'The detail will not change, even when the motion stops being smooth.',
    sound: 'Sound',
    soundOn: 'Sounds of the scene',
    volume: 'Volume',
    language: 'Language',
  },
  learn: {
    title: 'Learning',
    guide: 'Guide',
    quiz: 'Quiz',
  },
  ring: {
    details: 'Details',
    observe: 'Observe',
    actions: 'Actions',
  },
  panel: {
    shrink: 'Shrink the panel',
    full: 'Full screen',
    close: 'Close the panel',
    now: 'Now',
    parts: 'Body parts',
    closePart: (name) => `Close: ${name}`,
    size: 'Size',
    mass: 'Mass',
    when: 'When it lived',
    diet: 'Diet',
    young: 'Young animal',
    water: 'Swimming',
    voice: 'Voice',
    sound: 'What might it have sounded like?',
    noSound: 'The browser did not play the sound.',
    behaviour: 'Behaviour',
    mythAndScience: 'Myth and science',
    myth: 'Myth:',
    science: 'Science:',
    oldPose: 'Posture from old reconstructions',
  },
  viewer: {
    canvas: (name) =>
      `${name}, 3D model. The arrow keys turn it. The body parts are also in the list below.`,
    hint: 'Click a body part, drag to turn',
    stop: 'Stop turning',
    turn: 'Turn',
  },
  figures: {
    size: (name, length, hip, human) =>
      `${name} beside a human, at one scale: length ${length}, hip height about ${hip}, human ${human}`,
    hips: 'hips',
    length: 'length',
    square: '1 square = 1 m',
    elephant: 'elephant',
    person: 'person',
    unit: (name, mass) => `1 ${name} = about ${mass}`,
    time: (from, to, impact) =>
      `Timeline from the Triassic to today: ${from}–${to} million years ago${impact ? ', just before the asteroid impact' : ''}`,
    tick: (time) => `${time} mya`,
    today: 'today',
    asteroid: 'asteroid',
  },
  guide: {
    howTitle: 'How to use it',
    how: 'Click a dinosaur in the scene. Buttons will appear around it. “Details” slides out a panel from the right with its model and description, and after “Observe” the camera follows it. The green buttons are actions: choose what it should do. In the panel, click the body parts: the head, the legs, the tail. Every fact is marked with how sure it is. The logo in the upper left opens the menu: there you travel to another time, to the animals that lived then, and open the guide or the quiz. The tab at the left edge shows the animals of the scene, the one at the top the time of day and the weather, and the one at the bottom the settings: labels, a human for scale, the sound, the language and the picture quality. When the motion is uneven, choose a lower picture quality.',
    where: 'Where we are',
    artistic: 'Artistic addition:',
    sounds: 'Sounds',
    soundsInvented:
      'all sounds are made by the computer, none is a recording. The voices of the small animals and the loudness of the steps are invented. The dinosaurs make no calls of their own, because we do not know their voices.',
    inhabitants: 'Inhabitants of the scene',
    proportions: 'The proportions of the bodies are based on skeletons.',
    colours: 'The colours of skin and feathers are unknown; in the simulation they are invented.',
    sources: 'Sources of the models',
  },
  quiz: {
    title: 'Quiz',
    question: (number, of) => `Question ${number} of ${of}`,
    next: 'Next',
    close: 'Close',
    score: (score, of) => `Score: ${score} / ${of}`,
    good: 'Excellent, you are ready for a dig.',
    poor: 'Click the body parts of the dinosaurs to learn the answers, and try again.',
    again: 'Once more',
  },
} satisfies Texts;
