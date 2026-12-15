import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Triceratops',
  nameAfterWith: 'triceratopsem',
  lat: 'Triceratops horridus',
  found: 'hellCreek',
  len: 8.5,
  mass: ['mid', 'ok. 6–12 t'],
  kilos: [6000, 12000],
  hip: 2.2,
  size: 'ok',
  diet: ['ok', 'Roślinożerca (niskie rośliny)'],
  eats: 'plants',
  when: ['ok', '68–66 mln lat temu'],
  lived: [68, 66],
  myth: 'Kryza i rogi służyły wyłącznie do obrony przed drapieżnikami.',
  science: [
    [
      'ok',
      'Ślady zębów T. rexa na rogach i kryzach świadczą o walkach. Rogi zmieniały kształt z wiekiem.',
    ],
    ['hyp', 'Rogi i kryza mogły też służyć do pokazów i walk z innymi triceratopsami.'],
  ],
  voice: { note: 'Nie wiemy. Brak skamieniałych struktur, które pozwalałyby to odtworzyć.' },
  water: [
    'hyp',
    'Brodził, ale pływał pewnie słabo. Modele jego krewnego, centrozaura, pokazują, że ciężka głowa z trudem utrzymałaby się nad wodą (Henderson 2014). Tutaj omija głęboką wodę.',
  ],
  parts: {
    head: [
      'Głowa',
      [
        'ok',
        'Jedna z największych czaszek zwierząt lądowych, do ok. 2,5 m z kryzą. Bezzębny dziób rogowy odcinał rośliny, a dalej działały baterie zębów.',
      ],
    ],
    horns: [
      'Rogi',
      [
        'ok',
        'Dwa rogi nad oczami (do ok. 1 m z pochwą rogową), krótki róg na nosie i guzy na policzkach (epijugale). U młodych rogi zakrzywiały się do tyłu, a u dorosłych do przodu.',
      ],
    ],
    frill: [
      'Kryza',
      [
        'ok',
        'U triceratopsa kryza była lita, bez otworów jak u innych ceratopsów. Na brzegu miała kostne wyrostki (kości epokcypitalne), a na powierzchni rowki po naczyniach krwionośnych.',
      ],
      ['hyp', 'Barw kryzy nie znamy. Kolory w symulacji są wymyślone.'],
    ],
    teeth: [
      'Zęby',
      [
        'ok',
        'Baterie zębowe z kilkudziesięciu kolumn wymienianych zębów ścinały twarde rośliny jak nożyce, zamiast je mielić.',
      ],
    ],
    body: [
      'Tułów i skóra',
      [
        'ok',
        'Skóra pokryta dużymi wielokątnymi łuskami, niektóre do ok. 10 cm średnicy (okaz „Lane”). To najczęstszy duży dinozaur Hell Creek.',
      ],
    ],
    legs: [
      'Kończyny',
      ['ok', 'Chodził na czterech nogach.'],
      [
        'mid',
        'Przednie kończyny były ugięte w łokciach, a dłonie zwrócone do środka, nie płasko do ziemi (Fujiwara 2009).',
      ],
    ],
    feet: [
      'Stopy i dłonie',
      ['ok', 'Tylko trzy wewnętrzne palce dłoni miały kopytkowate pazury i dźwigały ciężar.'],
    ],
    tail: ['Ogon', ['ok', 'Stosunkowo krótki i gruby ogon, trzymany nad ziemią.']],
  },
  young: {
    scale: 0.55,
    mass: ['hyp', 'ok. 1,5 t'],
    kilos: [1500, 1500],
    about: [
      [
        'ok',
        'U młodych rogi nad oczami zakrzywiały się do tyłu, a u dorosłych do przodu (Horner i Goodwin 2006).',
      ],
      ['hyp', 'Długość, wysokość i masa są przeliczone z dorosłego.'],
    ],
    parts: {
      horns: [
        'Rogi',
        [
          'ok',
          'Rogi nad oczami są krótkie i zakrzywione do tyłu. U najmłodszych były prostymi wypustkami, a u dorosłych wyginały się do przodu (Horner i Goodwin 2006).',
        ],
      ],
      frill: [
        'Kryza',
        [
          'ok',
          'Kostki na brzegu kryzy były u młodych trójkątne i ostre. Z wiekiem spłaszczały się i zrastały z brzegiem.',
        ],
        ['hyp', 'Model w symulacji ma brzeg kryzy jak u dorosłego, a jej barwy są wymyślone.'],
      ],
    },
  },
  why: {
    graze: [
      ['ok', 'Triceratops ścinał rośliny zębami jak nożycami.'],
      ['mid', 'Duzi roślinożercy najpewniej spędzali większość dnia na jedzeniu, jak dzisiejsze.'],
    ],
    alert: [
      [
        'ok',
        'Zagojone rany po zębach T. rexa pokazują, że niektóre triceratopsy przeżywały ataki.',
      ],
      ['hyp', 'Dorosły triceratops mógł nie uciekać, tylko ustawiać się rogami do zagrożenia.'],
    ],
  },
  quiz: [
    [
      'Do czego triceratops używał zębów?',
      ['Ścinał nimi rośliny jak nożycami', 'Mielił kości', 'Łapał ryby', 'Nie miał zębów'],
      0,
      ['ok', 'Baterie zębowe działały jak nożyce do twardych roślin.'],
    ],
  ],
};
