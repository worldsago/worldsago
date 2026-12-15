import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Kamptozaur',
  nameAfterWith: 'kamptozaurem',
  lat: 'Camptosaurus dispar',
  found: 'morrison',
  len: 6,
  mass: ['mid', 'ok. 500–900 kg'],
  kilos: [500, 900],
  hip: 1.5,
  size: 'mid',
  diet: ['ok', 'Roślinożerca'],
  eats: 'plants',
  when: ['mid', 'ok. 156–147 mln lat temu'],
  lived: [156, 147],
  myth: 'Chodził tylko na dwóch nogach, wyprostowany jak kangur, i podpierał się ogonem.',
  science: [
    [
      'ok',
      'Skostniałe ścięgna usztywniały grzbiet i ogon. Ciało było więc poziome, a ogon w powietrzu.',
    ],
    [
      'mid',
      'Mocny nadgarstek i krótkie, szerokie palce wskazują, że powoli chodził także na czterech nogach.',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'hyp',
    'O kamptozaurze w wodzie nic nie wiemy. Większość dzisiejszych zwierząt lądowych umie pływać, więc on pewnie też. Tutaj brodzi, a w głębszej wodzie płynie.',
  ],
  parts: {
    head: [
      'Głowa i dziób',
      ['ok', 'Czaszka była długa i niska. Z przodu miała rogowy dziób bez zębów.'],
      ['ok', 'Dalej w pysku ciasno rosły zęby w kształcie listków, którymi rozcierał rośliny.'],
      [
        'ok',
        'Przez ponad sto lat rysowano go z cudzą głową. Tamta czaszka należała do innego dinozaura, nazwanego później Theiophytalia (Brill i Carpenter 2007).',
      ],
    ],
    neck: [
      'Szyja',
      ['ok', 'Szyja była dość krótka i giętka, wygięta w łuk.'],
      ['mid', 'Pozwalała sięgać dziobem do ziemi bez kładzenia się.'],
    ],
    body: [
      'Tułów i skóra',
      ['ok', 'Wzdłuż kręgosłupa biegły skostniałe ścięgna, które usztywniały grzbiet.'],
      [
        'ok',
        'Nazwa znaczy „giętki jaszczur”. Najpierw nazwano go Camptonotus, ale tak nazywał się już pewien świerszcz.',
      ],
      ['hyp', 'Odcisków jego skóry nie znamy. Łuski i kolory są wymyślone.'],
    ],
    arms: [
      'Ręce',
      ['ok', 'Ręka miała pięć krótkich palców i mocny nadgarstek.'],
      ['ok', 'Kciuk kończył się małym, tępym szpikulcem, dużo mniejszym niż u iguanodona.'],
      ['mid', 'Na rękach opierał się, gdy stał albo szedł powoli.'],
    ],
    legs: [
      'Nogi',
      ['ok', 'Tylne nogi były dużo dłuższe i mocniejsze od rąk.'],
      ['mid', 'Biegał na samych tylnych nogach. Jak szybko, nie wiemy.'],
    ],
    feet: [
      'Stopy',
      ['ok', 'Tylna stopa miała cztery palce. Ciężar dźwigały trzy, a pierwszy był mały.'],
      ['ok', 'Palce kończyły się tępymi pazurami, podobnymi do kopytek.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Ogon był usztywniony skostniałymi ścięgnami.'],
      ['mid', 'Trzymany poziomo, równoważył przód ciała w biegu.'],
    ],
  },
  why: {
    graze: [
      ['mid', 'Dziób i zęby nadawały się do zrywania i rozcierania niskich roślin.'],
      ['ok', 'Trawy jeszcze wtedy nie było: rosły paprocie, skrzypy i sagowce.'],
    ],
    flee: [
      ['ok', 'Nie miał pancerza, rogów ani kolców na ogonie.'],
      ['mid', 'Przed allozaurem mogła go więc uratować tylko czujność i ucieczka.'],
    ],
    walk: [
      [
        'mid',
        'Powoli szedł pewnie na czterech nogach, a przyspieszając, podnosił się na dwie tylne.',
      ],
    ],
  },
  quiz: [
    [
      'Na ilu nogach chodził kamptozaur?',
      [
        'Powoli na czterech, szybko na dwóch',
        'Zawsze na dwóch',
        'Zawsze na czterech',
        'Skakał jak kangur',
      ],
      0,
      ['mid', 'Wskazuje na to mocny nadgarstek i dużo dłuższe tylne nogi.'],
    ],
    [
      'Co usztywniało grzbiet i ogon kamptozaura?',
      ['Skostniałe ścięgna', 'Kostny pancerz', 'Płyty na grzbiecie', 'Gęste pióra'],
      0,
      ['ok', 'Ścięgna wzdłuż kręgosłupa zamieniały się w cienkie kostne pręty.'],
    ],
    [
      'Jak kamptozaur bronił się przed allozaurem?',
      ['Uciekał', 'Bił kolcami na ogonie', 'Bódł rogami', 'Chował się w pancerzu'],
      0,
      ['mid', 'Nie miał pancerza, rogów ani kolców, więc najpewniej ratował się ucieczką.'],
    ],
    [
      'Co miał kamptozaur z przodu pyska?',
      ['Rogowy dziób bez zębów', 'Długie kły', 'Trąbę', 'Zęby jak ołówki'],
      0,
      ['ok', 'Dziobem zrywał rośliny, a zębami w głębi pyska je rozcierał.'],
    ],
    [
      'Dlaczego dawne rysunki kamptozaura mają złą głowę?',
      [
        'Użyto czaszki innego dinozaura',
        'Nikt nie znalazł żadnej czaszki',
        'Rysownicy nie widzieli kości',
        'Głowa zmieniała kształt',
      ],
      0,
      ['ok', 'Tamta czaszka należała do zwierzęcia nazwanego później Theiophytalia.'],
    ],
  ],
};
