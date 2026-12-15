import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Tyranozaur',
  nameAfterWith: 'tyranozaurem',
  lat: 'Tyrannosaurus rex',
  found: 'hellCreek',
  len: 12,
  mass: ['mid', 'ok. 8–9 t'],
  kilos: [8000, 9000],
  hip: 3.5,
  size: 'ok',
  diet: ['ok', 'Mięsożerca, drapieżnik szczytowy'],
  eats: 'meat',
  when: ['ok', '68–66 mln lat temu'],
  lived: [68, 66],
  myth: 'Ryczał z otwartą paszczą, a zęby wystawały mu jak u krokodyla. Stał pionowo jak kangur.',
  science: [
    ['ok', 'Ciało było poziome, a ogon w powietrzu jako przeciwwaga.'],
    ['mid', 'Zęby najpewniej zakrywały wargi (Cullen i in. 2023).'],
    ['hyp', 'Dźwięki mógł wydawać z zamkniętym pyskiem, jak krokodyle i ptaki.'],
  ],
  oldPose: true,
  voice: {
    tones: [38, 57],
    note: 'Hipoteza: niskie dudnienie z zamkniętym pyskiem, jak u krokodyli i niektórych ptaków (Riede i in. 2016). Na słuchawkach słychać lepiej.',
  },
  water: [
    'mid',
    'Najpewniej pływał, choć śladów pływania tyranozaura nie znamy. Zostawiły je inne teropody, np. w La Rioja w Hiszpanii (Ezquerra i in. 2007). W płytszej wodzie brodził.',
  ],
  parts: {
    head: [
      'Czaszka',
      [
        'ok',
        'Czaszka ok. 1,5 m długości, z oczami skierowanymi częściowo do przodu. Ślady zębów pokazują, że miażdżył kości.',
      ],
      [
        'mid',
        'Widzenie obuoczne obejmowało ok. 55°, więcej niż u wielu dzisiejszych drapieżników. Siłę zgryzu szacuje się na 35–57 tys. niutonów.',
      ],
    ],
    lips: [
      'Wargi',
      [
        'mid',
        'Rekonstrukcja z wargami zakrywającymi zęby opiera się na porównaniu ze zużyciem szkliwa i proporcjach zębów do czaszki (Cullen i in., Science 2023). U krokodyli zęby są odsłonięte, u jaszczurek takich jak warany są zakryte.',
      ],
    ],
    neck: [
      'Szyja',
      ['ok', 'Krótka, mocna szyja w kształcie litery S z miejscami przyczepu potężnych mięśni.'],
      ['mid', 'Pozwalała szarpać zdobycz w górę i w bok.'],
    ],
    body: [
      'Tułów i skóra',
      ['ok', 'Odciski skóry z kilku okazów pokazują drobne łuski (Bell i in. 2017).'],
      [
        'mid',
        'Dorosłe T. rexy prawdopodobnie nie miały pierzastego okrycia, choć ich krewni, jak Yutyrannus, mieli pióra.',
      ],
      ['hyp', 'Kolor jest nieznany, w symulacji wymyślony.'],
    ],
    arms: [
      'Ręce',
      ['ok', 'Ręce ok. 1 m długości, z dwoma palcami. Krótkie, ale bardzo umięśnione.'],
      [
        'hyp',
        'Nie wiadomo, do czego służyły: do przytrzymywania partnera, do wstawania z ziemi, a może po prostu zanikały.',
      ],
    ],
    legs: [
      'Nogi',
      ['ok', 'Długie nogi z ogromnym mięśniem ogonowo-udowym.'],
      [
        'mid',
        'Modele biomechaniczne dają prędkość ok. 18–20 km/h, a typowy chód ok. 5 km/h. Przy masie 8 ton T. rex nie mógł biegać jak struś.',
      ],
    ],
    feet: [
      'Stopy',
      [
        'ok',
        'Chodził na trzech palcach (stopa palcochodna), czwarty palec był zredukowany. Tropy tyranozaurydów mają ponad 70 cm długości.',
      ],
    ],
    tail: [
      'Ogon',
      [
        'ok',
        'Długi ogon trzymany poziomo był przeciwwagą dla głowy i kotwiczył główny mięsień nogi. Nie wlókł się po ziemi: brak takich śladów przy tropach.',
      ],
    ],
  },
  why: {
    hunt: [
      ['ok', 'T. rex miał duże opuszki węchowe, a więc dobry węch.'],
      ['mid', 'Polował, ale też zjadał padlinę.'],
    ],
    watch: [
      [
        'mid',
        'Duże drapieżniki rzadko atakują czujne, zdrowe zwierzęta. T. rex pewnie też wybierał słabsze.',
      ],
    ],
  },
  quiz: [
    [
      'Czym pokryta była skóra dorosłego T. rexa według odcisków skóry?',
      [
        'Drobnymi łuskami',
        'Gęstym puchem jak u kurczaka',
        'Gładką skórą bez łusek',
        'Kostnymi płytami',
      ],
      0,
      ['ok', 'Odciski skóry z kilku okazów pokazują drobne łuski (Bell i in. 2017).'],
    ],
    [
      'Ile funkcjonalnych palców miała ręka T. rexa?',
      ['Dwa', 'Trzy', 'Cztery', 'Pięć'],
      0,
      ['ok', 'Dwa palce z pazurami, trzeci był szczątkowy.'],
    ],
    [
      'Jak T. rex trzymał ogon?',
      ['Poziomo, w powietrzu', 'Wlókł go po ziemi', 'Pionowo w górę', 'Owinięty wokół nóg'],
      0,
      ['ok', 'Ogon był przeciwwagą dla głowy. Tropy nie mają śladów wleczonego ogona.'],
    ],
  ],
};
