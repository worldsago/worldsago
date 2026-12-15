import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Brontozaur',
  nameAfterWith: 'brontozaurem',
  lat: 'Brontosaurus excelsus',
  found: 'morrison',
  len: 22,
  mass: ['mid', 'ok. 15–20 t'],
  kilos: [15000, 20000],
  hip: 3.2,
  size: 'mid',
  diet: ['ok', 'Roślinożerca'],
  eats: 'plants',
  when: ['ok', 'ok. 156–147 mln lat temu'],
  lived: [156, 147],
  myth: 'Brontozaur nigdy nie istniał. To pomylony apatozaur.',
  science: [
    [
      'ok',
      'W 1903 r. uznano go za gatunek apatozaura, więc nazwa Brontosaurus wyszła z użycia w nauce.',
    ],
    [
      'mid',
      'W 2015 r. porównanie wielu szkieletów pokazało, że różni się od apatozaura na tyle, by przywrócić mu osobny rodzaj (Tschopp i in.). Nie wszyscy badacze się z tym zgadzają.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'mid',
    'Był zwierzęciem lądowym. Dawniej sądzono, że zauropody żyły zanurzone w jeziorach. Modele pokazują jednak, że ich pełne powietrza ciała unosiłyby się na wodzie wysoko i chwiejnie (Henderson 2004). Tutaj tylko brodzi.',
  ],
  parts: {
    head: [
      'Głowa',
      [
        'mid',
        'Czaszki brontozaura nie znaleziono. Głowa w symulacji jest podobna do apatozaura: mała, z szerokim pyskiem.',
      ],
      [
        'ok',
        'Szkielet apatozaura w muzeum Carnegie stał w latach 1932–1979 z cudzą głową: kamarazaura.',
      ],
    ],
    teeth: [
      'Zęby',
      [
        'mid',
        'Miał pewnie cienkie zęby podobne do ołówków, tylko z przodu pyska. Zrywał nimi rośliny, ale prawie ich nie żuł.',
      ],
      ['ok', 'Jego krewny diplodok wymieniał ząb mniej więcej co 35 dni (D’Emic i in. 2013).'],
    ],
    neck: [
      'Szyja',
      ['ok', 'Kręgi szyi były wypełnione powietrzem, więc długa szyja była lżejsza.'],
      ['ok', 'Szyja była wyjątkowo gruba, z masywnymi żebrami szyjnymi skierowanymi w dół.'],
      ['hyp', 'Może zwierzęta te walczyły ze sobą, uderzając się szyjami (Taylor i in. 2015).'],
      ['hyp', 'Jak wysoko trzymał szyję, badacze wciąż się spierają.'],
    ],
    spikes: [
      'Kolce',
      [
        'ok',
        'U zwierzęcia z tej samej rodziny odkryto stożkowe, rogowe kolce na ogonie (Czerkas 1992).',
      ],
      ['hyp', 'To, że podobny rząd biegł przez grzbiet i szyję, jest przypuszczeniem.'],
    ],
    body: [
      'Tułów i skóra',
      [
        'mid',
        'Diplodok miał łuski wielu kształtów: prostokątne, wielokątne i owalne (Gallagher i in. 2021). Brontozaur miał pewnie podobną skórę.',
      ],
      ['hyp', 'Pasy i kolory są wymyślone. Barw brontozaura nie znamy.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Chodził na czterech nogach, ustawionych pod ciałem prosto jak kolumny.'],
      ['mid', 'Z tropów zauropodów wynika, że szły powoli, ok. 3–4 km/h.'],
    ],
    feet: [
      'Stopy i pazury',
      ['ok', 'Na przedniej stopie miał jeden duży pazur, a na tylnej trzy.'],
      ['ok', 'Tropy zauropodów pokazują dużą, zaokrągloną piętę.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Ogon zajmował około połowy długości ciała.'],
      ['ok', 'W tropach zauropodów rzadko widać ślad ogona: trzymały go nad ziemią.'],
    ],
    whip: [
      'Koniec ogona',
      [
        'mid',
        'Ogon kończył się cienkim biczem. Według symulacji jego koniec mógł pędzić najwyżej ok. 33 m/s, czyli ponad 100 km/h. Nie przekraczał więc prędkości dźwięku (Conti i in. 2022).',
      ],
      ['hyp', 'Mógł służyć do obrony, hałasowania albo dotykania innych zwierząt w stadzie.'],
    ],
  },
  why: {
    browse: [
      [
        'hyp',
        'Według modeli mechaniki ciała krewny diplodok mógł stawać na tylnych nogach, podparty ogonem (Mallison 2009). Czy tak jadł, nie wiemy.',
      ],
      [
        'mid',
        'Ślady na zębach krewnych wskazują, że najczęściej jadł to, co rosło nisko (Whitlock 2011).',
      ],
    ],
    graze: [
      [
        'mid',
        'Szeroki pysk i ślady na zębach krewnych wskazują, że zrywał bez wybierania to, co rosło nisko (Whitlock 2011).',
      ],
      ['mid', 'Duzi roślinożercy najpewniej spędzali większość dnia na jedzeniu, jak dzisiejsze.'],
    ],
    drink: [
      ['ok', 'Wiele kości z formacji Morrison leżało w osadach dawnych rzek.'],
      ['mid', 'W okresowo suchym klimacie rzeki były najpewniej ważnym wodopojem.'],
    ],
    rest: [
      [
        'hyp',
        'Nie wiemy, jak odpoczywały zauropody. Dorosłe słonie często śpią na stojąco, więc brontozaur w symulacji też.',
      ],
    ],
    walk: [
      [
        'mid',
        'Długi trop zauropoda z Plagne we Francji, sprzed ok. 150 mln lat, pokazuje spokojny chód: ok. 4 km/h.',
      ],
    ],
  },
  quiz: [
    [
      'Czy brontozaur mógł spotkać tyranozaura?',
      ['Nie, dzieli ich ok. 80 mln lat', 'Tak, w Hell Creek', 'Tak, ale rzadko', 'Tylko młody'],
      0,
      [
        'ok',
        'Brontozaur żył w późnej jurze, a tyranozaur pod koniec kredy. Tyranozaurowi jest bliżej w czasie do nas niż do brontozaura.',
      ],
    ],
    [
      'Z czyją głową stał przez lata szkielet apatozaura w muzeum Carnegie?',
      ['Kamarazaura', 'Diplodoka', 'Triceratopsa', 'Iguanodona'],
      0,
      ['ok', 'Pomyłkę naprawiono w 1979 r.: apatozaur miał głowę podobną do diplodoka.'],
    ],
    [
      'Co wypełniało kręgi szyi brontozaura?',
      ['Powietrze', 'Woda', 'Tłuszcz', 'Kamienie'],
      0,
      ['ok', 'Kręgi były pneumatyczne, jak u ptaków. Dzięki temu szyja była lżejsza.'],
    ],
    [
      'Jak brontozaur radził sobie z jedzeniem?',
      ['Zrywał i prawie nie żuł', 'Mielił je tarką zębów', 'Łapał ryby', 'Kruszył kości'],
      0,
      [
        'mid',
        'Skamieniała treść jelit innego zauropoda pokazuje słabo rozdrobnione rośliny: rozkładały je dopiero mikroby w jelitach (Poropat i in. 2025).',
      ],
    ],
    [
      'Ile pazurów miał brontozaur na każdej przedniej stopie?',
      ['Jeden', 'Żadnego', 'Trzy', 'Pięć'],
      0,
      ['ok', 'Na przedniej stopie był jeden duży pazur, a na tylnej trzy.'],
    ],
    [
      'Czy ogon brontozaura strzelał jak bicz, szybciej od dźwięku?',
      [
        'Raczej nie: sięgał ponad 100 km/h',
        'Tak, zawsze',
        'Nie, bo nie mógł się ruszać',
        'Nie wiemy, czy miał ogon',
      ],
      0,
      [
        'mid',
        'Symulacja z 2022 r. daje najwyżej ok. 33 m/s. Przy prędkości dźwięku skóra i ścięgna by pękły.',
      ],
    ],
  ],
};
