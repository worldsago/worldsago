import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Dakotaraptor',
  nameAfterWith: 'dakotaraptorem',
  lat: 'Dakotaraptor steini',
  found: 'hellCreek',
  len: 5.5,
  mass: ['mid', 'ok. 220–350 kg'],
  kilos: [220, 350],
  hip: 1.5,
  size: 'mid',
  diet: ['mid', 'Mięsożerca, drapieżnik'],
  eats: 'meat',
  when: ['ok', 'ok. 67–66 mln lat temu'],
  lived: [67, 66],
  myth: 'Raptory były łyse i pokryte łuskami, jak w filmach.',
  science: [
    [
      'ok',
      'Na kości łokciowej dakotaraptora są guzki, do których przyczepiały się duże pióra (DePalma i in. 2015).',
    ],
    ['ok', 'Jego mniejsi krewni z Chin, np. mikroraptor, zachowali się razem z piórami.'],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'hyp',
    'O dakotaraptorze i wodzie nic nie wiadomo. Jego kości leżały w osadach dawnej rzeki. Ślady pływania zostawiły inne teropody, więc w symulacji brodzi, a w głębszej wodzie płynie.',
  ],
  parts: {
    head: [
      'Głowa',
      ['ok', 'Czaszki nie znaleziono. Znamy tylko pojedyncze zęby z ząbkowanymi krawędziami.'],
      ['hyp', 'Głowa w symulacji jest wzorowana na krewnych, takich jak deinonych.'],
    ],
    neck: [
      'Szyja',
      ['hyp', 'Kości szyi nie znamy.'],
      ['mid', 'U krewnych szyja miała kształt litery S, jak u ptaków.'],
    ],
    body: [
      'Tułów i pióra',
      [
        'ok',
        'Opisano go w 2015 r. na podstawie niepełnego szkieletu z Dakoty Południowej: kości rąk, nóg i ogona (DePalma i in. 2015).',
      ],
      [
        'ok',
        'Kości uznane za jego obojczyki okazały się częściami skorupy żółwia (Arbour i in. 2016).',
      ],
      [
        'hyp',
        'Część badaczy podejrzewa, że także inne kości mogą pochodzić od różnych zwierząt. Potrzebne są nowe znaleziska.',
      ],
      ['hyp', 'Ciało pokrywały najpewniej pióra. Ich kolor jest w symulacji wymyślony.'],
    ],
    wings: [
      'Skrzydła',
      ['ok', 'Guzki na kości łokciowej pokazują, że ręce nosiły długie pióra, jak skrzydła.'],
      ['mid', 'Był o wiele za ciężki, żeby latać.'],
      [
        'hyp',
        'Skrzydła mogły służyć do pokazów, osłaniania jaj albo łapania równowagi na szarpiącej się zdobyczy (Fowler i in. 2011).',
      ],
    ],
    legs: [
      'Nogi',
      ['ok', 'Goleń była dłuższa od uda. Takie proporcje mają zwierzęta, które dobrze biegają.'],
      ['mid', 'Był więc pewnie szybszy niż inne duże raptory, np. krępy utahraptor.'],
    ],
    feet: [
      'Stopy i pazur',
      ['ok', 'Pazur na drugim palcu stopy mierzył ok. 24 cm wzdłuż zewnętrznej krzywizny.'],
      ['mid', 'Jak krewni, trzymał ten palec uniesiony i chodził na dwóch pozostałych.'],
      [
        'hyp',
        'Pazur służył raczej do przytrzymywania zdobyczy niż do jej rozcinania (Fowler i in. 2011).',
      ],
    ],
    tail: [
      'Ogon',
      ['ok', 'Znamy kilka kręgów ogona.'],
      [
        'mid',
        'U krewnych ogon usztywniały długie kostne pręty. Sztywny ogon pomagał utrzymać równowagę w biegu.',
      ],
    ],
  },
  why: {
    hunt: [
      [
        'mid',
        'Był jednym z największych raptorów: większy od małych drapieżników Hell Creek, a dużo mniejszy od tyranozaura.',
      ],
      [
        'hyp',
        'Na co polował i czy robił to w grupie, nie wiemy. Nie znaleziono śladów jego posiłków.',
      ],
    ],
    watch: [
      [
        'hyp',
        'Dzisiejsze drapieżniki długo obserwują stado, zanim wybiorą słabsze zwierzę. Dakotaraptor w symulacji robi to samo.',
      ],
    ],
    forage: [
      [
        'hyp',
        'Duże drapieżniki zjadają też drobną zdobycz, gdy się trafi. W Hell Creek żyło wiele ssaków, jaszczurek i małych dinozaurów.',
      ],
    ],
  },
  quiz: [
    [
      'Skąd wiemy, że dakotaraptor miał duże pióra na rękach?',
      ['Z guzków na kości łokciowej', 'Z odcisków piór w skale', 'Z bursztynu', 'Z jego gniazda'],
      0,
      ['ok', 'Do takich guzków przyczepiają się duże pióra u ptaków (DePalma i in. 2015).'],
    ],
    [
      'Czym okazały się kości uznane za obojczyki dakotaraptora?',
      ['Częściami skorupy żółwia', 'Zębami rekina', 'Żebrami triceratopsa', 'Kawałkami drewna'],
      0,
      ['ok', 'Pomyłkę wykryto rok po opisaniu gatunku (Arbour i in. 2016).'],
    ],
    [
      'Której części dakotaraptora nie znaleziono?',
      ['Czaszki', 'Pazura stopy', 'Kości nóg', 'Kości rąk'],
      0,
      ['ok', 'Znamy tylko pojedyncze zęby. Głowę odtwarza się według krewnych.'],
    ],
    [
      'Czy dakotaraptor latał?',
      [
        'Nie, był za ciężki',
        'Tak, na duże odległości',
        'Tak, ale tylko nocą',
        'Nie, bo nie miał piór',
      ],
      0,
      ['mid', 'Ważył pewnie ponad 200 kg. Miał pióra, ale skrzydła służyły do czegoś innego.'],
    ],
    [
      'Jak długi był sierpowaty pazur dakotaraptora?',
      ['Ok. 24 cm', 'Ok. 2 cm', 'Ok. 1 m', 'Nie miał takiego pazura'],
      0,
      ['ok', 'Tyle mierzył wzdłuż zewnętrznej krzywizny, bez rogowej pochwy.'],
    ],
  ],
};
