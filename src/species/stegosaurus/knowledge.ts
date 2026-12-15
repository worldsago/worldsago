import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Stegozaur',
  nameAfterWith: 'stegozaurem',
  lat: 'Stegosaurus stenops',
  found: 'morrison',
  len: 6.5,
  mass: ['mid', 'ok. 3–4 t'],
  kilos: [3000, 4000],
  hip: 2,
  size: 'mid',
  diet: ['ok', 'Roślinożerca'],
  eats: 'plants',
  when: ['ok', 'ok. 155–150 mln lat temu'],
  lived: [155, 150],
  myth: 'Miał drugi mózg w biodrach, bo ten w głowie był za mały, żeby kierować ogonem.',
  science: [
    ['ok', 'W kręgach nad biodrami jest szerokie miejsce na rdzeń kręgowy, a nie na mózg.'],
    [
      'mid',
      'Podobne miejsce mają dzisiejsze ptaki. Mieści się w nim skupisko komórek z zapasem cukru, które nie myśli.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'hyp',
    'O stegozaurze w wodzie nic nie wiemy. Był zwierzęciem lądowym, a jego kości leżą często w osadach dawnych rzek i rozlewisk. Tutaj tylko brodzi.',
  ],
  parts: {
    head: [
      'Głowa i dziób',
      ['ok', 'Głowa była mała, wąska i niska. Z przodu miała bezzębny dziób.'],
      ['ok', 'Dalej w pysku rosły małe zęby w kształcie listków.'],
      ['ok', 'Mózg był bardzo mały jak na tak duże zwierzę.'],
    ],
    neck: [
      'Szyja',
      ['ok', 'Pod gardłem miał pancerz z wielu drobnych kostek, jak kolczugę.'],
      ['mid', 'Głowę trzymał nisko, mniej więcej metr nad ziemią.'],
    ],
    body: [
      'Tułów i skóra',
      ['ok', 'Grzbiet wyginał się w łuk, a najwyżej był nad biodrami.'],
      [
        'mid',
        'Odciski skóry krewnego, hesperozaura, pokazują drobne łuski bez piór (Christiansen i Tschopp 2010). Stegozaur miał pewnie podobną skórę.',
      ],
      ['hyp', 'Kolory są wymyślone. Barw stegozaura nie znamy.'],
    ],
    plates: [
      'Płyty',
      [
        'ok',
        'Płyty stały w dwóch rzędach na przemian, a nie parami. Tak leżą w szkielecie znalezionym w całości.',
      ],
      ['ok', 'Tkwiły w skórze i nie łączyły się ze szkieletem.'],
      [
        'ok',
        'Na ich powierzchni widać rowki po naczyniach krwionośnych, więc były pokryte żywą tkanką albo rogiem.',
      ],
      [
        'hyp',
        'Służyły pewnie do pokazywania się innym stegozaurom. Mogły też pomagać w ogrzewaniu i chłodzeniu ciała.',
      ],
    ],
    legs: [
      'Nogi',
      ['ok', 'Przednie nogi były dużo krótsze od tylnych, dlatego głowa była nisko.'],
      ['mid', 'Przy takich proporcjach nóg nie mógł szybko biegać.'],
    ],
    feet: [
      'Stopy',
      ['ok', 'Tylna stopa miała trzy krótkie, szerokie palce, a przednia pięć.'],
      ['mid', 'Tropy stegozaurów są rzadkie, więc o jego chodzie wiemy głównie z kości.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Ogon był w powietrzu. Mniejsze płyty ciągnęły się po nim aż do kolców.'],
      [
        'ok',
        'Nie miał skostniałych ścięgien, które u wielu dinozaurów usztywniały ogon. Był więc giętki.',
      ],
    ],
    spikes: [
      'Kolce ogona',
      ['ok', 'Na końcu ogona były cztery długie kolce, po dwa z każdej strony.'],
      [
        'ok',
        'Znaleziono kręg allozaura z dziurą, do której pasuje taki kolec (Carpenter i in. 2005).',
      ],
      ['ok', 'Mniej więcej co dziesiąty badany kolec ma ułamany czubek (McWhinney i in. 2001).'],
      [
        'ok',
        'Nazwę „thagomizer” wymyślił w 1982 r. rysownik Gary Larson w żartobliwym komiksie. Naukowcy ją przyjęli.',
      ],
    ],
  },
  why: {
    graze: [
      ['mid', 'Nisko trzymana głowa sięgała tylko po niskie rośliny: paprocie, skrzypy i sagowce.'],
      ['ok', 'Trawy jeszcze wtedy nie było.'],
    ],
    alert: [
      ['ok', 'Ułamane kolce i rana w kręgu allozaura pokazują, że stegozaury broniły się ogonem.'],
      [
        'hyp',
        'Jak ustawiał się do napastnika, nie wiemy. Pewnie starał się mieć go w zasięgu ogona.',
      ],
    ],
    drink: [
      ['ok', 'Wiele kości z formacji Morrison leżało w osadach dawnych rzek.'],
      ['mid', 'W okresowo suchym klimacie rzeki były najpewniej ważnym wodopojem.'],
    ],
  },
  quiz: [
    [
      'Jak ustawione były płyty na grzbiecie stegozaura?',
      [
        'W dwóch rzędach, na przemian',
        'W jednym rzędzie',
        'Parami, obok siebie',
        'Płasko na bokach',
      ],
      0,
      ['ok', 'Tak leżą w szkielecie znalezionym w całości: żadne dwie płyty nie są takie same.'],
    ],
    [
      'Ile kolców miał stegozaur na końcu ogona?',
      ['Cztery', 'Dwa', 'Osiem', 'Żadnego'],
      0,
      ['ok', 'Cztery kolce, po dwa z każdej strony. Nazywa się je „thagomizer”.'],
    ],
    [
      'Skąd wiemy, że stegozaur bronił się kolcami?',
      [
        'Z rany w kości allozaura',
        'Z filmu nakręconego w jurze',
        'Z odcisków jego płyt',
        'Z kształtu jego zębów',
      ],
      0,
      ['ok', 'W kręgu allozaura jest dziura, do której pasuje kolec (Carpenter i in. 2005).'],
    ],
    [
      'Czy stegozaur miał drugi mózg w biodrach?',
      [
        'Nie, to miejsce na rdzeń kręgowy',
        'Tak, większy od pierwszego',
        'Tak, ale tylko młody',
        'Nie, miał go w ogonie',
      ],
      0,
      ['ok', 'Szerokie miejsce w kręgach nad biodrami mieściło rdzeń kręgowy, a nie mózg.'],
    ],
    [
      'Czy stegozaur jadł trawę?',
      [
        'Nie, trawy jeszcze nie było',
        'Tak, całymi dniami',
        'Tak, ale tylko suchą',
        'Nie, bo jadł mięso',
      ],
      0,
      ['ok', 'W późnej jurze nie było traw. Jadł paprocie, skrzypy i inne niskie rośliny.'],
    ],
  ],
};
