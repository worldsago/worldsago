import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Diplodok',
  nameAfterWith: 'diplodokiem',
  lat: 'Diplodocus carnegii',
  found: 'morrison',
  len: 25,
  mass: ['mid', 'ok. 11–15 t'],
  kilos: [11000, 15000],
  hip: 3.6,
  size: 'mid',
  diet: ['ok', 'Roślinożerca'],
  eats: 'plants',
  when: ['ok', 'ok. 154–150 mln lat temu'],
  lived: [154, 150],
  myth: 'Wlókł ogon po ziemi, a nogi miał rozstawione na boki jak jaszczurka.',
  science: [
    ['ok', 'W tropach zauropodów prawie nigdy nie ma śladu ogona: trzymały go w powietrzu.'],
    [
      'ok',
      'Tropy i stawy pokazują nogi proste, ustawione pod ciałem. Z nogami na boki głęboka klatka piersiowa szorowałaby po ziemi.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'mid',
    'Był zwierzęciem lądowym. Dawniej sądzono, że zauropody żyły zanurzone w jeziorach. Modele pokazują jednak, że ich pełne powietrza ciała unosiłyby się na wodzie wysoko i chwiejnie (Henderson 2004). Tutaj tylko brodzi.',
  ],
  parts: {
    head: [
      'Głowa i zęby',
      [
        'ok',
        'Głowa była mała i długa. Cienkie zęby, podobne do ołówków, rosły tylko z przodu pyska.',
      ],
      ['ok', 'Każdy ząb był wymieniany na nowy mniej więcej co 35 dni (D’Emic i in. 2013).'],
      [
        'mid',
        'Otwór nosowy w czaszce jest wysoko, nad oczami. Same nozdrza były jednak najpewniej z przodu pyska (Witmer 2001).',
      ],
    ],
    neck: [
      'Szyja',
      ['ok', 'Szyja miała 15 kręgów i ponad 6 m długości.'],
      ['ok', 'Kręgi były wypełnione powietrzem, więc szyja była lżejsza.'],
      ['hyp', 'Jak wysoko ją trzymał, badacze wciąż się spierają.'],
    ],
    body: [
      'Tułów i skóra',
      [
        'ok',
        'Odciski skóry młodego diplodoka pokazują łuski wielu kształtów: prostokątne, wielokątne i owalne (Gallagher i in. 2021).',
      ],
      [
        'mid',
        'U zwierzęcia z tej samej rodziny odkryto stożkowe, rogowe kolce (Czerkas 1992). Diplodok mógł mieć podobne wzdłuż grzbietu.',
      ],
      ['hyp', 'Kolory są wymyślone. Barw diplodoka nie znamy.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Chodził na czterech nogach, prostych jak kolumny. Przednie były krótsze od tylnych.'],
      ['mid', 'Z tropów zauropodów wynika, że szły powoli, ok. 3–4 km/h.'],
    ],
    feet: [
      'Stopy i pazury',
      ['ok', 'Na przedniej stopie miał jeden duży pazur, a na tylnej trzy.'],
      ['ok', 'Tropy zauropodów pokazują dużą, zaokrągloną piętę z miękką poduszką.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Ogon miał ok. 80 kręgów i był dłuższy niż szyja z tułowiem.'],
      [
        'ok',
        'Pod kręgami ogona są kości o dwóch ramionach. Od nich pochodzi nazwa: Diplodocus znaczy „podwójna belka”.',
      ],
    ],
    whip: [
      'Koniec ogona',
      ['ok', 'Ostatnie kręgi były cienkie jak pręciki. Ogon kończył się więc biczem.'],
      [
        'mid',
        'Dawniej liczono, że koniec bicza pędził szybciej od dźwięku (Myhrvold i Currie 1997). Nowsza symulacja daje najwyżej ok. 33 m/s, czyli ponad 100 km/h (Conti i in. 2022).',
      ],
      ['hyp', 'Mógł służyć do obrony, hałasowania albo dotykania innych zwierząt w stadzie.'],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'Szeroki, kanciasty pysk i rysy na zębach wskazują, że zrywał bez wybierania to, co rosło nisko (Whitlock 2011).',
      ],
      ['ok', 'Trawy jeszcze wtedy nie było: jadł paprocie, skrzypy i inne niskie rośliny.'],
    ],
    browse: [
      [
        'hyp',
        'Według modeli mechaniki ciała diplodok mógł stawać na tylnych nogach, podparty ogonem (Mallison 2011). Czy tak jadł, nie wiemy.',
      ],
    ],
    walk: [
      ['mid', 'Tak duże zwierzę szybko zjadało rośliny wokół siebie, więc musiało iść dalej.'],
      ['ok', 'Tropy zauropodów biegnące obok siebie pokazują, że niektóre wędrowały grupami.'],
    ],
  },
  quiz: [
    [
      'Co znaczy nazwa Diplodocus?',
      ['Podwójna belka', 'Długa szyja', 'Grzmiący jaszczur', 'Wielki bicz'],
      0,
      ['ok', 'Chodzi o kości pod kręgami ogona, które mają dwa ramiona.'],
    ],
    [
      'Jak często diplodok wymieniał ząb na nowy?',
      ['Mniej więcej co 35 dni', 'Raz w życiu', 'Co dziesięć lat', 'Nigdy'],
      0,
      ['ok', 'Pokazują to linie przyrostu w zębach (D’Emic i in. 2013).'],
    ],
    [
      'Czy diplodok wlókł ogon po ziemi?',
      [
        'Nie, trzymał go w powietrzu',
        'Tak, zawsze',
        'Tak, ale tylko w biegu',
        'Nie, bo nie miał ogona',
      ],
      0,
      ['ok', 'W tropach zauropodów prawie nigdy nie ma śladu ogona.'],
    ],
    [
      'Ile kręgów miała szyja diplodoka?',
      ['15', '7', '40', '100'],
      0,
      ['ok', 'Piętnaście długich kręgów wypełnionych powietrzem. Żyrafa ma ich tylko siedem.'],
    ],
    [
      'Czy diplodok żył zanurzony w jeziorze?',
      [
        'Nie, był zwierzęciem lądowym',
        'Tak, oddychał przez szyję jak przez rurkę',
        'Tak, wychodził tylko nocą',
        'Tak, bo nie umiał chodzić',
      ],
      0,
      ['mid', 'Jego pełne powietrza ciało unosiłoby się na wodzie wysoko i chwiejnie.'],
    ],
  ],
};
