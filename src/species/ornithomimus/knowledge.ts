import type { Knowledge } from '../species';

export const knowledge: Knowledge = {
  name: 'Ornitomim',
  nameAfterWith: 'ornitomimem',
  lat: 'Ornithomimus sp. / Struthiomimus sedens',
  found: 'hellCreek',
  len: 4.5,
  mass: ['mid', 'ok. 150–300 kg'],
  kilos: [150, 300],
  hip: 1.5,
  size: 'mid',
  diet: ['mid', 'Najpewniej wszystkożerca: głównie rośliny, czasem drobne zwierzęta'],
  eats: 'plants',
  when: ['ok', '68–66 mln lat temu'],
  lived: [68, 66],
  myth: 'Był łysy i pokryty łuskami jak jaszczurka.',
  science: [
    [
      'ok',
      'Okazy ornitomima z Kanady zachowały ślady piór: puch na ciele, a u dorosłego ślady dużych piór na rękach (Zelenitsky i in. 2012).',
    ],
    [
      'ok',
      'Inny okaz z Kanady miał pierzasty ogon i tułów, ale nagie nogi, jak dzisiejszy struś (van der Reest i in. 2016).',
    ],
  ],
  voice: { note: 'Nie wiemy. Nie znaleziono niczego, co pozwalałoby odtworzyć jego głos.' },
  water: [
    'hyp',
    'Kości ornitomimów z Hell Creek leżą w osadach dawnych rzek, ale tropów ani śladów pływania nie znamy. W symulacji brodzi, a w głębszej wodzie płynie, jak dzisiejsze strusie i emu.',
  ],
  parts: {
    head: [
      'Głowa i dziób',
      [
        'ok',
        'Mała, lekka głowa z bezzębnym dziobem. U krewnych zachowała się rogowa pochwa dzioba.',
      ],
      ['ok', 'Bardzo duże oczodoły: miał duże oczy.'],
      [
        'mid',
        'Ornitomimy z Hell Creek znamy z niepełnych szkieletów. Badacze nie są zgodni, jak je nazywać: Ornithomimus czy Struthiomimus.',
      ],
    ],
    neck: [
      'Szyja',
      ['ok', 'Długa, cienka i giętka szyja zajmowała dużą część długości ciała.'],
      ['mid', 'Pozwalała sięgać dziobem do ziemi i rozglądać się wysoko ponad zaroślami.'],
    ],
    body: [
      'Tułów i pióra',
      [
        'mid',
        'Okazy z Kanady miały puch podobny do włosów (Zelenitsky i in. 2012). Ornitomimy z Hell Creek były pewnie pokryte tak samo.',
      ],
      [
        'mid',
        'U niektórych krewnych znaleziono w brzuchu kamyki, które pomagały rozcierać rośliny.',
      ],
      ['hyp', 'Kolor piór jest nieznany, w symulacji wymyślony.'],
    ],
    arms: [
      'Ręce',
      [
        'ok',
        'Długie, smukłe ręce z trzema palcami prawie równej długości i słabo zakrzywionymi pazurami.',
      ],
      [
        'mid',
        'U dorosłego okazu z Kanady na kościach przedramienia są ślady po dużych piórach, jak na skrzydle. Młode ich nie miały (Zelenitsky i in. 2012).',
      ],
      [
        'hyp',
        'Dłonie mogły działać jak haki do przyginania gałęzi (Nicholls i Russell 1985). Pióra na rękach służyły pewnie do pokazów, nie do lotu.',
      ],
    ],
    legs: [
      'Nogi',
      ['ok', 'Bardzo długie nogi: goleń i śródstopie były dłuższe od uda, jak u strusia.'],
      ['mid', 'Należał do najszybszych dinozaurów. Szacunki mówią o 50–60 km/h.'],
      ['ok', 'U okazu z Kanady nogi poniżej uda były nagie (van der Reest i in. 2016).'],
    ],
    feet: [
      'Stopy',
      ['ok', 'Stąpał na trzech palcach. Pierwszego palca, skierowanego do tyłu, nie miał wcale.'],
      ['ok', 'Kości śródstopia były ściśnięte w jeden mocny, wąski słupek. To cecha biegaczy.'],
    ],
    tail: [
      'Ogon',
      ['ok', 'Długi ogon był sztywny w tylnej części i trzymany nad ziemią.'],
      ['mid', 'Pomagał utrzymać równowagę przy szybkich zwrotach.'],
      ['ok', 'U okazu z Kanady ogon pokrywały pióra (van der Reest i in. 2016).'],
    ],
  },
  why: {
    graze: [
      [
        'mid',
        'Bezzębny dziób pasuje do zrywania roślin, a kamienie znajdowane w żołądkach jego krewnych pomagały je rozcierać. Rośliny były najpewniej większą częścią jego pożywienia, choć takim dziobem mógł też łapać owady i jaszczurki.',
      ],
    ],
    flee: [
      [
        'mid',
        'Nie miał zębów, rogów ani pancerza. Jego obroną były długie nogi i duże oczy, które wcześnie widziały drapieżnika.',
      ],
    ],
    walk: [
      [
        'ok',
        'W Chinach znaleziono razem wiele młodych krewnych, sinornitomimów. Żyły więc w grupach (Kobayashi i Lü 2003).',
      ],
      ['hyp', 'Czy ornitomimy z Hell Creek też wędrowały stadami, nie wiemy.'],
    ],
  },
  quiz: [
    [
      'Co miał w pysku ornitomim?',
      ['Bezzębny dziób', 'Ostre zęby jak noże', 'Zęby podobne do ołówków', 'Kły'],
      0,
      ['ok', 'Nie miał ani jednego zęba. Szczęki pokrywała rogowa pochwa, jak u ptaków.'],
    ],
    [
      'Która część ciała ornitomima z Kanady była naga?',
      ['Nogi poniżej uda', 'Ogon', 'Grzbiet', 'Szyja'],
      0,
      [
        'ok',
        'Tak samo jest u strusia: nagie nogi pomagają pozbyć się ciepła (van der Reest i in. 2016).',
      ],
    ],
    [
      'Jak ornitomim bronił się przed drapieżnikami?',
      ['Uciekał', 'Bódł rogami', 'Uderzał ogonem z kolcami', 'Chował się w skorupie'],
      0,
      ['mid', 'Długa goleń i śródstopie pokazują, że był jednym z najszybszych dinozaurów.'],
    ],
    [
      'Co znaczy nazwa Ornithomimus?',
      ['Naśladowca ptaków', 'Szybki złodziej', 'Król jaszczurów', 'Trójrogie oblicze'],
      0,
      ['ok', 'Nazwę nadano w 1890 r., bo jego stopa przypominała ptasią.'],
    ],
    [
      'Kto miał duże pióra na rękach u ornitomima z Kanady?',
      ['Tylko dorosłe', 'Tylko pisklęta', 'Nikt', 'Wszystkie, od wyklucia'],
      0,
      [
        'mid',
        'Młode miały sam puch. Skrzydła pojawiały się z wiekiem, więc służyły raczej do pokazów (Zelenitsky i in. 2012).',
      ],
    ],
  ],
};
