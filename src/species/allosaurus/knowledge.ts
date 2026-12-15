import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Allozaur',
  nameAfterWith: 'allozaurem',
  lat: 'Allosaurus fragilis',
  found: 'morrison',
  len: 8.5,
  mass: ['mid', 'ok. 1500–2000 kg'],
  kilos: [1500, 2000],
  hip: 2,
  size: 'ok',
  diet: ['ok', 'Mięsożerca, najczęstszy duży drapieżnik formacji Morrison'],
  eats: 'meat',
  when: ['mid', 'ok. 155–147 mln lat temu'],
  lived: [155, 147],
  myth: 'Allozaury polowały w zgranych stadach, jak wilki.',
  science: [
    [
      'ok',
      'W kamieniołomie Cleveland-Lloyd w Utah leżały kości co najmniej 46 allozaurów. Nie wiadomo jednak, czy zginęły razem.',
    ],
    [
      'hyp',
      'Wspólne polowanie to tylko przypuszczenie. Zwierzęta mogły zbierać się przy padlinie albo przy wodzie, każde osobno.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'mid',
    'Śladów pływania allozaura nie znamy. Inne teropody zostawiły na dnie zadrapania pazurów, np. w La Rioja w Hiszpanii (Ezquerra i in. 2007), więc on pewnie też umiał pływać. Tutaj brodzi, a w głębokiej wodzie płynie.',
  ],
  parts: {
    head: [
      'Czaszka i zęby',
      [
        'ok',
        'Nad każdym okiem miał niski kostny róg. Zęby były spłaszczone, z piłką na krawędziach.',
      ],
      [
        'mid',
        'Zgryz miał słabszy niż lew czy aligator, ale czaszka wytrzymywała bardzo duże siły (Rayfield i in. 2001).',
      ],
      ['mid', 'Paszczę otwierał wyjątkowo szeroko (Lautenschlager 2015).'],
      ['hyp', 'Mógł uderzać górną szczęką z góry, jak toporem, a potem wyszarpywać mięso.'],
    ],
    neck: [
      'Szyja',
      ['ok', 'Szyja była mocna, wygięta w kształt litery S.'],
      [
        'mid',
        'Model mięśni pokazuje, że mógł odrywać mięso, ciągnąc głowę prosto w tył, podobnie jak sokół (Snively i in. 2013).',
      ],
    ],
    body: [
      'Tułów i skóra',
      ['ok', 'Znamy małe odciski skóry allozaura: widać na nich drobne łuski.'],
      [
        'ok',
        'Młody allozaur nazwany „Big Al” miał 19 kości złamanych lub chorych (Hanna 2002). Życie drapieżnika było niebezpieczne.',
      ],
      ['hyp', 'Kolor jest nieznany, w symulacji wymyślony.'],
    ],
    arms: [
      'Ręce',
      [
        'ok',
        'Ręce miały po trzy palce z dużymi, zakrzywionymi pazurami. Największy był pazur kciuka.',
      ],
      ['mid', 'Najpewniej przytrzymywał nimi zdobycz.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Chodził na dwóch długich, mocnych nogach.'],
      [
        'mid',
        'Komputerowy model biegu daje mu najwyżej ok. 34 km/h (Sellers i Manning 2007). To szybciej niż u większych drapieżników.',
      ],
    ],
    feet: [
      'Stopy',
      ['ok', 'Stawał na trzech palcach z pazurami. Czwarty, mały palec nie dotykał ziemi.'],
      ['ok', 'U „Big Ala” kość palca stopy była chora i zgrubiała, więc zwierzę pewnie kulało.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Długi ogon stanowił ok. połowy długości ciała.'],
      ['mid', 'Trzymał go nad ziemią jako przeciwwagę dla głowy i tułowia.'],
    ],
  },
  why: {
    hunt: [
      [
        'ok',
        'Kręg ogona allozaura ma dziurę pasującą do kolca stegozaura, a płyta stegozaura ślad ugryzienia allozaura (Carpenter i in. 2005).',
      ],
      ['ok', 'Na kościach zauropodów z formacji Morrison zostały ślady zębów dużych teropodów.'],
    ],
    watch: [
      [
        'mid',
        'W kamieniołomie Mygatt-Moore wiele kości nosi ślady zębów teropodów, także kości allozaurów. Drapieżniki zjadały więc również padlinę (Drumheller i in. 2020).',
      ],
      ['hyp', 'To, że długo obserwował stado i wybierał słabsze zwierzę, jest przypuszczeniem.'],
    ],
    rest: [
      ['ok', 'Część ran „Big Ala” zaczęła się goić. Zwierzę żyło więc z nimi jeszcze jakiś czas.'],
      ['hyp', 'Jak długo allozaur odpoczywał w ciągu dnia, nie wiemy.'],
    ],
  },
  quiz: [
    [
      'Co allozaur miał nad oczami?',
      ['Niskie kostne rogi', 'Długie pióra', 'Trzecie oko', 'Nic, gładką czaszkę'],
      0,
      ['ok', 'Nad każdym okiem wyrastał niski róg z kości łzowej. Widać go na czaszkach.'],
    ],
    [
      'Ile palców z pazurami miała ręka allozaura?',
      ['Trzy', 'Dwa', 'Cztery', 'Pięć'],
      0,
      ['ok', 'Trzy palce. Dwa palce miał dopiero dużo późniejszy tyranozaur.'],
    ],
    [
      'Skąd wiemy, że allozaur walczył ze stegozaurem?',
      [
        'Z dziury po kolcu w jego kręgu',
        'Z rysunków w jaskiniach',
        'Z odcisków piór',
        'Ze skamieniałych jaj',
      ],
      0,
      [
        'ok',
        'Dziura w kręgu ogona pasuje do kolca stegozaura. Kość wokół niej była chora, więc allozaur przeżył cios (Carpenter i in. 2005).',
      ],
    ],
    [
      'Czy allozaury na pewno polowały w stadach?',
      [
        'Nie, to tylko przypuszczenie',
        'Tak, znamy tropy całych stad',
        'Tak, widać to na filmach',
        'Nie, bo jadły rośliny',
      ],
      0,
      ['hyp', 'Wiele szkieletów w jednym miejscu nie dowodzi wspólnych łowów.'],
    ],
    [
      'Jak mocny był zgryz allozaura?',
      [
        'Słabszy niż u lwa',
        'Najmocniejszy ze wszystkich dinozaurów',
        'Taki sam jak u tyranozaura',
        'Nie miał zębów',
      ],
      0,
      [
        'mid',
        'Model czaszki pokazuje słaby zgryz, ale bardzo wytrzymałą czaszkę (Rayfield i in. 2001).',
      ],
    ],
  ],
};
