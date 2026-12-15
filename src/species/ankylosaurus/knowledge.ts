import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ankylozaur',
  nameAfterWith: 'ankylozaurem',
  lat: 'Ankylosaurus magniventris',
  found: 'hellCreek',
  len: 7,
  mass: ['mid', 'ok. 5–8 t'],
  kilos: [5000, 8000],
  hip: 1.7,
  size: 'mid',
  diet: ['ok', 'Roślinożerca'],
  eats: 'plants',
  when: ['ok', '68–66 mln lat temu'],
  lived: [68, 66],
  myth: 'Znamy go w całości: był czołgiem z rzędami wielkich kolców po bokach.',
  science: [
    [
      'ok',
      'Nie znaleziono ani jednego całego szkieletu. Znamy kilka niepełnych, w tym trzy czaszki i jedną maczugę.',
    ],
    [
      'mid',
      'Znalezione płytki pancerza są płaskie albo mają niski grzbiecik. Wielkie kolce na bokach pochodzą z rysunków innych pancernych dinozaurów (Arbour i Mallon 2017).',
    ],
  ],
  voice: {
    note: 'Nie wiemy. U krewnego, pinakozaura, znaleziono skostniałą krtań podobną do ptasiej (Yoshida i in. 2023). Może więc pancerne dinozaury wydawały różne dźwięki, ale to hipoteza.',
  },
  water: [
    'mid',
    'Był zwierzęciem lądowym. Szkielety pancernych dinozaurów często leżą jednak w osadach rzek i mórz brzuchem do góry: martwe ciała niosła woda i obracała je (Mallon i in. 2018). Tutaj tylko brodzi.',
  ],
  parts: {
    head: [
      'Głowa',
      ['ok', 'Czaszka była szersza niż dłuższa. Największa znana ma ok. 65 cm długości.'],
      [
        'ok',
        'Z tyłu głowy sterczały cztery krótkie rogi. Wierzch czaszki pokrywały kostne płytki.',
      ],
      ['ok', 'Nozdrza były skierowane na boki, inaczej niż u krewnych (Arbour i Mallon 2017).'],
      ['ok', 'Miał dziób bez zębów, a dalej małe zęby w kształcie listków.'],
    ],
    body: [
      'Tułów i pancerz',
      [
        'ok',
        'W skórze tkwiły kostne płytki różnej wielkości. Szyję chroniły dwa kostne półpierścienie.',
      ],
      [
        'mid',
        'Płytki znajdowano osobno, więc ich układ na ciele odtwarza się według lepiej zachowanych krewnych.',
      ],
      ['ok', 'Nazwa magniventris znaczy „wielki brzuch”: tułów był bardzo szeroki.'],
      ['hyp', 'Kolory są wymyślone. Barw ankylozaura nie znamy.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Znamy tylko część kości nóg. Były krótkie i grube, a tylne dłuższe od przednich.'],
      ['mid', 'Z taką budową chodził powoli.'],
    ],
    feet: [
      'Stopy',
      ['ok', 'Stóp ankylozaura dotąd nie znaleziono.'],
      ['mid', 'U jego bliskich krewnych tylna stopa miała trzy palce, więc tak się ją rysuje.'],
    ],
    tail: [
      'Ogon',
      [
        'ok',
        'Ostatnie kręgi ogona zachodziły na siebie i tworzyły sztywny trzonek, wzmocniony skostniałymi ścięgnami.',
      ],
      ['mid', 'Giętka była tylko przednia część ogona. To ona zamachiwała się trzonkiem na boki.'],
    ],
    club: [
      'Maczuga',
      [
        'ok',
        'Maczugę tworzyły duże kostne płytki zrośnięte na końcu ogona. Znana ma ok. 60 cm długości.',
      ],
      [
        'mid',
        'Według obliczeń duże maczugi pancernych dinozaurów mogły łamać kości (Arbour 2009).',
      ],
      [
        'mid',
        'Krewny Zuul ma zagojone rany na bokach, tam gdzie sięga maczuga. Pancerne dinozaury biły się więc pewnie także między sobą (Arbour i in. 2022).',
      ],
    ],
  },
  why: {
    graze: [
      ['mid', 'Głowę miał nisko nad ziemią, a pysk szeroki. Zrywał więc niskie rośliny.'],
      ['mid', 'Małe zęby słabo żuły. Rośliny rozkładały się dopiero w wielkim brzuchu.'],
    ],
    alert: [
      ['mid', 'Był za ciężki i za wolny, żeby uciec. Chronił go pancerz i maczuga.'],
      [
        'hyp',
        'Jak ustawiał się do napastnika, nie wiemy. Śladów walki z tyranozaurem nie znaleziono.',
      ],
    ],
    rest: [
      [
        'hyp',
        'Nie wiemy, jak odpoczywał. W symulacji kładzie się na brzuchu, bo pancerz chronił go z wierzchu.',
      ],
    ],
  },
  quiz: [
    [
      'Ile całych szkieletów ankylozaura znaleziono?',
      ['Żadnego', 'Jeden', 'Dziesięć', 'Ponad sto'],
      0,
      ['ok', 'Znamy tylko kilka niepełnych szkieletów. Resztę odtwarza się według krewnych.'],
    ],
    [
      'Z czego zbudowana była maczuga ankylozaura?',
      [
        'Ze zrośniętych kostnych płytek',
        'Z rogu jak paznokieć',
        'Z jednego wielkiego kręgu',
        'Z kamieni',
      ],
      0,
      ['ok', 'Duże kostne płytki ze skóry zrastały się na końcu sztywnego ogona.'],
    ],
    [
      'Czego dotąd nie znaleziono u ankylozaura?',
      ['Stóp', 'Czaszki', 'Maczugi', 'Płytek pancerza'],
      0,
      ['ok', 'Stopy rysuje się według bliskich krewnych, u których tylna miała trzy palce.'],
    ],
    [
      'Co znaczy nazwa magniventris?',
      ['Wielki brzuch', 'Wielka maczuga', 'Twardy grzbiet', 'Mała głowa'],
      0,
      ['ok', 'Nazwę nadał Barnum Brown w 1908 r. Tułów ankylozaura był bardzo szeroki.'],
    ],
    [
      'Dlaczego koniec ogona ankylozaura był sztywny?',
      [
        'Kręgi zachodziły na siebie jak trzonek',
        'Był pusty w środku',
        'Nie miał w nim kości',
        'Był przyrośnięty do nóg',
      ],
      0,
      ['ok', 'Sztywny trzonek ze skostniałymi ścięgnami niósł maczugę jak młot.'],
    ],
  ],
};
