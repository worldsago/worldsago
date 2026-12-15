import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Kecalkoatl',
  nameAfterWith: 'kecalkoatlem',
  lat: 'Azhdarchidae, podobny do Quetzalcoatlus',
  found: 'hellCreek',
  len: 6,
  mass: ['mid', 'ok. 200–250 kg'],
  kilos: [200, 250],
  hip: 2.2,
  size: 'hyp',
  diet: ['mid', 'Mięsożerca: drobne zwierzęta łapane na ziemi'],
  eats: 'meat',
  when: ['ok', '68–66 mln lat temu'],
  lived: [68, 66],
  myth: 'To latający dinozaur, który porywał ryby z wody jak mewa.',
  science: [
    [
      'ok',
      'To nie dinozaur, tylko pterozaur: osobna grupa latających gadów, blisko spokrewniona z dinozaurami.',
    ],
    [
      'mid',
      'Budowa ciała i tropy krewnych wskazują, że polował, chodząc po lądzie jak bocian (Witton i Naish 2008).',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'mid',
    'Kości tych pterozaurów leżą w osadach z głębi lądu, daleko od morza. Małe, wąskie stopy słabo nadawały się do brodzenia w mule i do pływania (Witton i Naish 2008). W symulacji tylko brodzi w płytkiej wodzie.',
  ],
  parts: {
    head: [
      'Głowa i dziób',
      ['ok', 'Długi, spiczasty dziób bez zębów.'],
      [
        'mid',
        'Czaszki olbrzyma nie znaleziono. Kształt głowy pochodzi od mniejszego gatunku z Teksasu, Quetzalcoatlus lawsoni, który miał na głowie grzebień.',
      ],
    ],
    neck: [
      'Szyja',
      ['ok', 'Bardzo długa szyja z kręgów podobnych do rur: długich, lekkich i cienkościennych.'],
      ['mid', 'Była dość sztywna. Zginała się głównie u podstawy i przy głowie.'],
    ],
    body: [
      'Tułów',
      [
        'ok',
        'Quetzalcoatlus northropi pochodzi z Teksasu. W Hell Creek znaleziono tylko pojedyncze kości pterozaurów z tej rodziny, m.in. kręg szyi (Henderson i Peterson 2006).',
      ],
      [
        'hyp',
        'Nie wiemy, czy w Hell Creek żył aż taki olbrzym. Zwierzę w symulacji jest przypuszczeniem opartym na okazach z Teksasu.',
      ],
      ['mid', 'Tułów był mały przy ogromnej głowie i szyi. Stojąc, sięgał głową wysokości żyrafy.'],
      [
        'mid',
        'Inne pterozaury zachowały się z włóknami podobnymi do sierści. Ten pewnie też je miał. Kolory są wymyślone.',
      ],
    ],
    wings: [
      'Skrzydła',
      ['ok', 'Skrzydło to błona skóry rozpięta na jednym, ogromnym czwartym palcu ręki.'],
      [
        'mid',
        'Rozpiętość skrzydeł olbrzyma z Teksasu szacuje się na ok. 10–11 m. Znamy od niego tylko kości jednego skrzydła.',
      ],
      ['mid', 'Najpewniej latał i startował, odbijając się z czterech kończyn (Habib 2008).'],
      ['hyp', 'W symulacji nie lata: tylko chodzi ze złożonymi skrzydłami.'],
    ],
    legs: [
      'Nogi',
      [
        'ok',
        'Tropy pterozaurów pokazują, że na ziemi chodziły na czterech kończynach, ze złożonymi skrzydłami.',
      ],
      ['mid', 'Kończyny stały prosto pod ciałem, więc chodził sprawnie, a nie pełzał.'],
    ],
    feet: [
      'Stopy i dłonie',
      ['mid', 'Tylne stopy były małe i wąskie. Stawiał je płasko, całą podeszwą.'],
      [
        'mid',
        'Z przodu opierał się na trzech krótkich palcach dłoni. Długi palec skrzydła składał wtedy do góry.',
      ],
    ],
  },
  why: {
    forage: [
      [
        'mid',
        'Długi dziób na długiej szyi sięgał ziemi bez schylania ciała. Tak łapał jaszczurki, ssaki i młode dinozaury (Witton i Naish 2008).',
      ],
    ],
    walk: [
      [
        'ok',
        'Duże tropy z Korei, przypisywane jego krewnym, pokazują sprawny chód na czterech kończynach.',
      ],
    ],
    watch: [
      [
        'hyp',
        'Z wysokości kilku metrów widział daleko. Mógł wypatrywać młodych zwierząt, które odeszły od stada. To przypuszczenie.',
      ],
    ],
  },
  quiz: [
    [
      'Czy kecalkoatl był dinozaurem?',
      ['Nie, był pterozaurem', 'Tak, największym', 'Tak, przodkiem ptaków', 'Nie, był ptakiem'],
      0,
      ['ok', 'Pterozaury to osobna grupa latających gadów, blisko spokrewniona z dinozaurami.'],
    ],
    [
      'Gdzie znaleziono olbrzymiego Quetzalcoatlus northropi?',
      ['W Teksasie', 'W Hell Creek w Montanie', 'W Polsce', 'W Chinach'],
      0,
      ['ok', 'W Hell Creek znaleziono tylko pojedyncze kości pterozaurów z tej samej rodziny.'],
    ],
    [
      'Na czym rozpięta była błona skrzydła?',
      [
        'Na jednym, bardzo długim palcu',
        'Na piórach',
        'Na żebrach',
        'Na pięciu palcach, jak u nietoperza',
      ],
      0,
      ['ok', 'Skrzydło pterozaura trzymał czwarty palec ręki, dłuższy niż reszta ręki.'],
    ],
    [
      'Jak pterozaury chodziły po ziemi?',
      [
        'Na czterech kończynach',
        'Tylko na tylnych nogach',
        'Nie chodziły wcale',
        'Skakały na ogonie',
      ],
      0,
      ['ok', 'Pokazują to ich tropy: widać w nich odciski stóp i dłoni.'],
    ],
    [
      'Skąd pochodzi nazwa Quetzalcoatlus?',
      [
        'Od azteckiego boga, pierzastego węża',
        'Od nazwiska odkrywcy',
        'Od rzeki w Montanie',
        'Od greckiego słowa „skrzydło”',
      ],
      0,
      ['ok', 'Quetzalcoatl to bóg Azteków. Nazwę nadano w 1975 r.'],
    ],
  ],
};
