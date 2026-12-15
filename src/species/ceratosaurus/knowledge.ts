import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ceratozaur',
  nameAfterWith: 'ceratozaurem',
  lat: 'Ceratosaurus nasicornis',
  found: 'morrison',
  len: 6,
  mass: ['mid', 'ok. 500–700 kg'],
  kilos: [500, 700],
  hip: 1.6,
  size: 'mid',
  diet: ['ok', 'Mięsożerca, średniej wielkości drapieżnik'],
  eats: 'meat',
  when: ['mid', 'ok. 153–148 mln lat temu'],
  lived: [153, 148],
  myth: 'Róg na nosie był bronią: ceratozaur przebijał nim zdobycz i wrogów.',
  science: [
    ['ok', 'Kostny rdzeń rogu jest wąski i spłaszczony z boków, a więc dość delikatny.'],
    [
      'mid',
      'Róg służył raczej do pokazywania się innym ceratozaurom niż do walki. Za życia pokrywała go warstwa rogowa, więc był większy niż sama kość.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'hyp',
    'Jego ogon był wysoki i giętki, trochę jak u krokodyla. Robert Bakker przypuszczał, że ceratozaur dobrze pływał i łowił w wodzie (Bakker i Bir 2004). Śladów pływania nie znamy. Tutaj brodzi, a w głębokiej wodzie płynie.',
  ],
  parts: {
    head: [
      'Czaszka i rogi',
      ['ok', 'Miał trzy rogi: jeden na nosie i po jednym mniejszym przed każdym okiem.'],
      [
        'ok',
        'Zęby górnej szczęki były bardzo długie i płaskie jak noże. Czaszka była duża w porównaniu z ciałem.',
      ],
      ['hyp', 'Kolory rogów są wymyślone. Nie wiemy, czy były jaskrawe.'],
    ],
    neck: [
      'Szyja',
      ['ok', 'Szyja była krótka i mocna, wygięta w kształt litery S.'],
      ['ok', 'Rząd małych kostnych płytek zaczynał się już na karku.'],
    ],
    body: [
      'Tułów i płytki',
      [
        'ok',
        'Środkiem grzbietu biegł rząd małych kostnych płytek. Znaleziono je przy pierwszym szkielecie. U innych teropodów takiego rzędu nie znamy.',
      ],
      ['mid', 'Płytki tkwiły w skórze i tworzyły niski grzebień.'],
      ['hyp', 'Kolor skóry jest nieznany, w symulacji wymyślony.'],
    ],
    arms: [
      'Ręce',
      [
        'ok',
        'Ręce były krótkie, z czterema palcami. To dawna cecha: allozaur miał już tylko trzy.',
      ],
      ['mid', 'Przy tak krótkich rękach zdobycz chwytał głównie paszczą.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Chodził na dwóch nogach. Udo było dłuższe od podudzia.'],
      ['mid', 'Takie proporcje nóg wskazują, że nie był wytrwałym biegaczem.'],
    ],
    feet: [
      'Stopy',
      ['ok', 'Stawał na trzech palcach z pazurami.'],
      [
        'ok',
        'U pierwszego znalezionego okazu trzy kości śródstopia zrosły się w jedną. To najpewniej ślad zagojonego złamania.',
      ],
    ],
    tail: [
      'Ogon',
      [
        'ok',
        'Ogon stanowił ok. połowy długości ciała. Był wysoki, bo kręgi miały długie wyrostki u góry i u dołu.',
      ],
      ['hyp', 'Taki ogon mógł pomagać w pływaniu, jak u krokodyla (Bakker i Bir 2004).'],
    ],
  },
  why: {
    hunt: [
      [
        'ok',
        'Ceratozaur jest w formacji Morrison dużo rzadszy od allozaura. Żył obok większego drapieżnika.',
      ],
      ['hyp', 'Może dlatego polował na mniejszą zdobycz albo w innych miejscach, np. bliżej wody.'],
    ],
    watch: [
      [
        'mid',
        'Przy masie ok. pół tony nie mógł powalić dorosłego zauropoda. Najpewniej wybierał młode i mniejsze zwierzęta.',
      ],
    ],
    drink: [
      [
        'hyp',
        'Według jednej z hipotez często bywał przy wodzie i łowił tam ryby oraz małe krokodyle (Bakker i Bir 2004).',
      ],
      ['mid', 'W okresowo suchym klimacie każdy duży zwierzak musiał wracać do rzeki, by pić.'],
    ],
  },
  quiz: [
    [
      'Ile rogów miał ceratozaur?',
      ['Trzy', 'Jeden', 'Dwa', 'Pięć'],
      0,
      ['ok', 'Jeden na nosie i dwa mniejsze przed oczami. Widać je na czaszkach.'],
    ],
    [
      'Co biegło środkiem grzbietu ceratozaura?',
      [
        'Rząd małych kostnych płytek',
        'Żagiel ze skóry',
        'Długie pióra',
        'Wielkie płyty jak u stegozaura',
      ],
      0,
      ['ok', 'Płytki znaleziono przy szkielecie. U innych teropodów takiego rzędu nie znamy.'],
    ],
    [
      'Do czego najpewniej służył róg na nosie?',
      [
        'Do pokazywania się innym',
        'Do przebijania zdobyczy',
        'Do kopania nor',
        'Do oddychania pod wodą',
      ],
      0,
      ['mid', 'Kostny rdzeń rogu jest cienki, więc słabo nadawał się do walki.'],
    ],
    [
      'Ile palców miała ręka ceratozaura?',
      ['Cztery', 'Dwa', 'Trzy', 'Pięć'],
      0,
      ['ok', 'Cztery krótkie palce. Późniejsze teropody miały ich mniej.'],
    ],
    [
      'Kto był większy: ceratozaur czy allozaur?',
      ['Allozaur', 'Ceratozaur', 'Były równe', 'Nie żyły w tym samym czasie'],
      0,
      [
        'ok',
        'Allozaur ważył ok. 2 ton, a ceratozaur ok. pół tony. Kości obu znajdujemy w tych samych skałach.',
      ],
    ],
  ],
};
