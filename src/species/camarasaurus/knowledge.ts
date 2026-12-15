import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Kamarazaur',
  nameAfterWith: 'kamarazaurem',
  lat: 'Camarasaurus supremus',
  found: 'morrison',
  len: 18,
  mass: ['mid', 'ok. 20–40 t'],
  kilos: [20000, 40000],
  hip: 4,
  size: 'mid',
  diet: ['ok', 'Roślinożerca, najczęstszy zauropod formacji Morrison'],
  eats: 'plants',
  when: ['mid', 'ok. 152–147 mln lat temu'],
  lived: [152, 147],
  myth: 'Zauropody stały w jeziorach, a nozdrza na czubku głowy służyły im za rurkę do oddychania.',
  science: [
    [
      'ok',
      'Otwór nosowy w czaszce kamarazaura jest ogromny i leży wysoko, przed oczami. Stąd wziął się ten pomysł.',
    ],
    [
      'mid',
      'Same nozdrza były najpewniej niżej, bliżej końca pyska (Witmer 2001). Kości i tropy pokazują zwierzę lądowe.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'mid',
    'Był zwierzęciem lądowym. Pełne powietrza ciało zauropoda unosiłoby się na wodzie wysoko i chwiejnie (Henderson 2004). Tutaj kamarazaur tylko brodzi.',
  ],
  parts: {
    head: [
      'Głowa i zęby',
      ['ok', 'Czaszka była krótka i wysoka, jak pudełko, z wielkimi otworami na nos i oczy.'],
      [
        'ok',
        'Zęby miały kształt łyżek i rosły wzdłuż całych szczęk. Były grube i mocne, inaczej niż cienkie zęby diplodoka.',
      ],
      ['ok', 'Nowy ząb zastępował stary mniej więcej co 62 dni (D’Emic i in. 2013).'],
    ],
    neck: [
      'Szyja',
      ['ok', 'Szyja miała 12 kręgów. Była krótsza i grubsza niż u diplodoka czy brontozaura.'],
      [
        'ok',
        'Kręgi miały w środku komory z powietrzem. Od nich pochodzi nazwa: Camarasaurus znaczy „jaszczur z komorami”.',
      ],
      ['hyp', 'Jak wysoko trzymał szyję, badacze wciąż się spierają.'],
    ],
    body: [
      'Tułów i skóra',
      ['ok', 'Grzbiet był prawie poziomy: przednie i tylne nogi miały podobną długość.'],
      ['mid', 'Skórę pokrywały najpewniej drobne łuski, jak u innych zauropodów.'],
      ['hyp', 'Kolory są wymyślone. Barw kamarazaura nie znamy.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Chodził na czterech nogach, prostych jak kolumny.'],
      ['ok', 'Kość udowa największych okazów ma ok. 1,8 m długości.'],
      ['mid', 'Z tropów zauropodów wynika, że szły powoli, kilka kilometrów na godzinę.'],
    ],
    feet: [
      'Stopy i pazury',
      [
        'ok',
        'Kości przedniej stopy stały pionowo, w półkolu, jak słupki. Jedyny duży pazur był na kciuku.',
      ],
      ['ok', 'Tylna stopa była szersza i miała trzy pazury.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Ogon był krótszy niż u diplodoka i nie kończył się cienkim biczem.'],
      ['mid', 'Trzymał go nad ziemią: przy tropach zauropodów rzadko widać ślad ogona.'],
    ],
  },
  why: {
    browse: [
      [
        'mid',
        'Rysy na zębach wskazują na twardszy, grubszy pokarm niż u diplodoka (Fiorillo 1998). Zwierzęta te pewnie jadły inne rośliny i nie wchodziły sobie w drogę.',
      ],
      ['mid', 'Mocne zęby nadawały się do zrywania gałązek i twardych liści z drzew iglastych.'],
    ],
    graze: [
      ['mid', 'Szyją sięgał także nisko, do paproci i skrzypów przy ziemi.'],
      ['hyp', 'Ile czasu jadł nisko, a ile wysoko, nie wiemy.'],
    ],
    walk: [
      [
        'mid',
        'Skład chemiczny zębów kamarazaurów wskazuje, że w porze suchej wędrowały ok. 300 km na wyżyny i wracały (Fricke i in. 2011).',
      ],
    ],
  },
  quiz: [
    [
      'Jaki kształt miały zęby kamarazaura?',
      ['Łyżek', 'Ołówków', 'Noży z piłką', 'Płaskich tarek'],
      0,
      ['ok', 'Grube zęby w kształcie łyżek dobrze znamy z wielu czaszek.'],
    ],
    [
      'Co znaczy nazwa Camarasaurus?',
      ['Jaszczur z komorami', 'Jaszczur gromu', 'Jaszczur z ramionami', 'Wielki jaszczur'],
      0,
      ['ok', 'Nazwę dał Edward Cope w 1877 r., bo kręgi miały w środku puste komory.'],
    ],
    [
      'Czym ogon kamarazaura różnił się od ogona diplodoka?',
      ['Był krótszy, bez bicza', 'Miał kolce', 'Miał maczugę', 'Niczym'],
      0,
      ['ok', 'Ogon diplodoka kończył się długim, cienkim biczem. U kamarazaura go nie było.'],
    ],
    [
      'Skąd wiemy, że kamarazaury wędrowały daleko?',
      ['Ze składu chemicznego zębów', 'Z odcisków piór', 'Z map', 'Z kształtu pazurów'],
      0,
      [
        'mid',
        'Ząb rośnie warstwami i zapisuje, jaką wodę piło zwierzę. Część warstw pasuje do wody z wyżyn (Fricke i in. 2011).',
      ],
    ],
    [
      'Czy kamarazaur oddychał pod wodą przez nozdrza na czubku głowy?',
      [
        'Nie, żył na lądzie',
        'Tak, jak przez rurkę',
        'Tak, ale tylko młody',
        'Nie, bo nie miał nozdrzy',
      ],
      0,
      ['mid', 'Nozdrza leżały najpewniej bliżej końca pyska (Witmer 2001).'],
    ],
  ],
};
