import type { SiteTexts } from './pl';

export const texts: SiteTexts = {
  title: 'Worlds Ago: a journey through time',
  description:
    'When the dinosaurs lived, how big they were and which stories about them are myths. See them in 3D in the app.',
  nav: {
    label: 'Main',
    home: 'Journey through time',
    animals: 'Animals',
    myths: 'Myths and quiz',
    guide: 'How to use',
  },
  open: 'Open the app',
  language: 'Language',
  skip: 'Skip to the content',
  home: {
    heading: 'Dinosaurs didn’t all live at the same time',
    lead: 'Visit two places from millions of years ago and meet the animals that really did live there side by side. In the app you can see them in 3D.',
    enter: (place) => `See ${place} in 3D`,
    years: (time) => `${time} million years ago`,
    hellCreek: {
      era: 'Late Cretaceous · Hell Creek, today’s Montana',
      about:
        'A lowland full of rivers, trees and flowering plants, but with no grasslands: there weren’t any yet. Not long after, an asteroid hit the Earth.',
    },
    morrison: {
      era: 'Late Jurassic · Morrison, today’s Wyoming and Colorado',
      about:
        'A flat, fairly dry plain. Trees grew mostly along the rivers, with ferns around them. No flowers have been found in these rocks, but there are plenty of bones of giant sauropods.',
    },
    between:
      'Stegosaurus and T. rex never met: 86 million years lie between them. Between T. rex and us there are only 66 million.',
    gap: (time: number) => `${time} million years`,
    today: 'Today',
    animals: 'Compare how big they were and when they lived.',
    myths: 'Find out which popular stories aren’t true.',
    evidence: 'How do we know?',
    sure: {
      ok: 'The fossils show it.',
      mid: 'Studies and comparisons with other animals point to it.',
      hyp: 'Scientists think so, but the evidence is still missing.',
    },
    picture: 'The Worlds Ago app: Brontosaurus and Camptosaurus by a river, 152 million years ago',
    closing:
      'In the app, every fact tells you how certain it is. It runs in your browser, with nothing to install.',
  },
  kinds: {
    meat: 'meat eater',
    plants: 'plant eater',
    pterosaur: 'a pterosaur, not a dinosaur',
  },
  animals: {
    title: 'How big were the dinosaurs',
    heading: 'How big were the dinosaurs?',
    lead: 'All the silhouettes are drawn to the same scale, so you can see at a glance who was bigger. There’s a human next to them for comparison.',
    ruler: (names) => `${names} to one scale, marked in metres`,
    human: 'Human',
    atlas: 'Get to know them',
    show: 'Show',
    all: 'All',
    hellCreek: 'Cretaceous, 66 million years ago',
    morrison: 'Jurassic, 152 million years ago',
    meat: 'Meat eaters',
    plants: 'Plant eaters',
    lived: 'When',
    length: 'Length',
    mass: 'Mass',
    meet: (name) => `${name} in 3D`,
    closing: 'In the app they walk, eat and drink. Click an animal to find out more about it.',
  },
  myths: {
    title: 'Myths and quiz',
    heading: 'Popular myths about dinosaurs',
    of: (name, number, all) => `${name} · myth ${number} of ${all}`,
    said: (myth) => `“${myth}”`,
    science: 'What does science say?',
    next: 'Next myth',
    question: (number, all) => `Quiz · question ${number} of ${all}`,
    right: 'That’s right!',
    wrong: 'Not quite.',
    nextQuestion: 'Next question',
    closing: 'Now see them move. In the app you can tell them what to do.',
  },
  guide: {
    title: 'How to use the app',
    heading: 'How to use the app',
    lead: 'The app runs in your browser, on a computer or a phone. There’s nothing to install and no account to create. The first load may take a moment, because the browser downloads the models of the animals.',
    camera: {
      title: 'Look around',
      text: 'You can turn, zoom and move the view.',
      does: 'What you want to do',
      mouse: 'Mouse',
      touch: 'Fingers',
      keys: 'Keyboard',
      moves: [
        ['Turn the view', 'drag with the left button', 'drag with one finger', 'arrow keys'],
        ['Zoom in or out', 'turn the wheel', 'spread or pinch two fingers', 'plus and minus'],
        ['Move the view', 'drag with the right button', 'drag with two fingers', '–'],
      ],
    },
    steps: (app) => [
      {
        title: 'Choose an animal',
        text: [
          `Click an animal and buttons appear around it. With “${app.ring.observe}” the camera follows it. The green buttons tell it what to do, for example “${app.behaviour.command.drink}” or “${app.behaviour.command.rest}”.`,
          `Can’t see the animal you’re looking for? Open the “${app.animals.title}” tab at the left edge and choose it from the list. The camera will find it for you.`,
        ],
        picture: 'animal',
        alt: 'Triceratops with the action buttons around it',
      },
      {
        title: 'Find out more about it',
        text: [
          `The “${app.ring.details}” button opens a panel with a close-up of the animal. You can turn it and click the parts of its body: the head, the legs, the tail. Below are its size, mass and diet, and a myth with what science says about it.`,
          `The facts are marked with how certain they are: “${app.confidence.ok.short}”, “${app.confidence.mid.short}” or “${app.confidence.hyp.short}”.`,
        ],
        picture: 'panel',
        alt: 'The panel with the model of Triceratops and the list of its body parts',
      },
      {
        title: 'Travel to another time',
        text: [
          `Click the logo in the top left corner. Choose a place, or set the time on the axis, and press “${app.time.go}”. Under the date you can see which animals lived then.`,
          `The same menu has the “${app.learn.guide}”, which tells you about the place you’re in, and the “${app.learn.quiz}”.`,
        ],
        picture: 'menu',
        alt: 'The menu under the logo: the time axis, the guide and the quiz',
      },
      {
        title: 'Change the time of day and the weather',
        text: [
          `Click the clock in the top right corner. You can make it night, or bring on a storm or fog. Turn on “${app.sky.flows}” and the hours go by on their own.`,
        ],
        picture: 'sky',
        alt: 'The slider for the time of day and the weather buttons',
      },
      {
        title: 'Adjust the settings',
        text: [
          `The settings are in the bottom left corner. “${app.settings.human}” puts a person next to the chosen animal, so you can see how big it was. “${app.settings.labels}” shows or hides the names above the animals. You can change the language here too.`,
          `The scene is silent at first. Switch on “${app.settings.soundOn}” and set the volume with the slider.`,
          `Your browser remembers the language, the picture quality, the labels and the sound for next time.`,
        ],
        picture: 'settings',
        alt: 'The settings: view, sound, picture quality and language',
      },
      {
        title: 'If something doesn’t work',
        text: [
          `Is the picture jerky? Choose a lower picture quality in the settings: “${app.quality.medium}” or “${app.quality.low}”.`,
          `Does the scene fail to load? Check your internet connection and update your browser. It has to support WebGL, which draws 3D graphics.`,
        ],
      },
    ],
    closing: 'That’s all you need. You’ll discover the rest by clicking around.',
  },
  missing: { heading: 'There’s no such page', back: 'Go back to the front page' },
  privacy: {
    title: 'Privacy',
    about: [
      "We use no cookies and no one else's tracking tools. We only count how many times someone opened a page, read about a myth, finished the quiz or went to an animal in the app.",
      'Our server notes the time, the country, the type of browser and the page someone came from. It does not note the IP address, so we do not know who visits us. We delete these records after 400 days.',
      'The only thing kept in your browser is the language you chose.',
    ],
  },
  credits: {
    title: 'Authors of the 3D models',
    about:
      'The silhouettes on this site were made from 3D models shared by their authors. We changed their scale and pose. The same models appear in the pictures of the app.',
    by: 'by',
  },
};
