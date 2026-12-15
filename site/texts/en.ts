import type { SiteTexts } from './pl';

export const texts: SiteTexts = {
  title: 'Worlds Ago: a journey through time',
  description:
    'When the dinosaurs lived, how big they were and which stories about them are myths. See them in 3D in the app.',
  nav: { label: 'Main', home: 'Journey through time', animals: 'Animals', myths: 'Myths and quiz' },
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
  missing: { heading: 'There’s no such page', back: 'Go back to the front page' },
  credits: {
    title: 'Authors of the 3D models',
    about:
      'The silhouettes on this site were made from 3D models shared by their authors. We changed their scale and pose. The same models appear in the picture of the app.',
    by: 'by',
  },
};
