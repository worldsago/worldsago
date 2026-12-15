import type { Behaviour } from '@/data/behaviour';
import type { Confidence, Fact, QuizQuestion } from '@/data/facts';
import type { Epoch, Period } from '@/data/periods';
import type { Quality } from '@/data/quality';
import type { SceneKey } from '@/data/scenes';
import type { Weather } from '@/data/weather';

/** What is told of a scene. */
export interface SceneTexts {
  where: string;
  /** What is told of the land and its plants. */
  about: Fact[];
  /** What is known of the voices of its small animals. */
  sounds: Fact[];
  /** What in it is not as science has it. */
  artistic: string;
  /** The label of that in the scene, where it has a place there. */
  note?: string;
  quiz: QuizQuestion[];
}

/** The parts of the credit of a model; `T` is a link. */
interface Credit<T> {
  /** Whose model it is, as it follows "Model 3D". */
  of: string;
  /** Quoted. */
  title: T;
  author: T;
  licence: T;
  changes: string;
}

const scenes: Record<SceneKey, SceneTexts> = {
  morrison: {
    where: 'Równina rzeczna w dzisiejszym Wyoming i Kolorado, późna jura.',
    about: [
      [
        'ok',
        'Formacja Morrison to warstwy skał z późnej jury na zachodzie USA, m.in. w Wyoming, Kolorado i Utah. Odkładały je rzeki, równiny zalewowe i jeziora.',
      ],
      [
        'ok',
        'Była to rozległa, płaska równina. Płynęły po niej rzeki, które dzieliły się na odnogi między łachami piasku.',
      ],
      ['mid', 'Klimat był ciepły i raczej suchy, z porą deszczową (Parrish i in. 2004).'],
      [
        'mid',
        'Ziemię pokrywały głównie paprocie i inne niskie rośliny, a drzewa iglaste, sagowce i miłorzęby rosły przede wszystkim nad rzekami. Śladów roślin kwiatowych tu nie znaleziono.',
      ],
      [
        'ok',
        'Obok wielkich zauropodów żyły tu duże drapieżne teropody, dinozaury z płytami na grzbiecie i mniejsze roślinożerne ornitopody.',
      ],
    ],
    sounds: [
      ['ok', 'W tych skałach są kości maleńkich żab, które ważyły kilka gramów.'],
      [
        'mid',
        'Pasikonik Archaboilus z jury Chin grał czystym tonem ok. 6,4 kHz, pewnie nocą. Wyliczono to z kształtu jego skrzydeł (Gu i in. 2012).',
      ],
      [
        'hyp',
        'Czy podobne pasikoniki grały także tutaj i jak odzywały się tutejsze żaby, nie wiemy.',
      ],
    ],
    artistic:
      'bieg rzeki, pagórki i miejsca drzew są wymyślone. Rośliny to uproszczone kształty grup znanych ze skamieniałości: araukarii i innych iglastych, miłorzębów, sagowców, paproci i skrzypów, a nie konkretne gatunki.',
    quiz: [
      [
        'Jakich roślin nie znaleziono w skałach formacji Morrison?',
        ['Kwiatowych', 'Paproci', 'Iglastych', 'Miłorzębów'],
        0,
        [
          'mid',
          'Rosły tu paprocie, sagowce, miłorzęby i drzewa iglaste. Rośliny kwiatowe rozpowszechniły się dopiero w kredzie.',
        ],
      ],
      [
        'Jaki był klimat, w którym powstawała formacja Morrison?',
        ['Ciepły i raczej suchy', 'Polarny', 'Taki jak dziś w Polsce', 'Deszczowy przez cały rok'],
        0,
        ['mid', 'Skały i rośliny wskazują na ciepły, półsuchy klimat z porą deszczową.'],
      ],
    ],
  },
  hellCreek: {
    where: 'Równina zalewowa w dzisiejszej Montanie, u schyłku kredy.',
    about: [
      [
        'ok',
        'Formacja Hell Creek to warstwy skał w Montanie i Dakotach z ostatnich ok. 2 mln lat kredy. Rosły tu głównie drzewa liściaste i inne rośliny kwiatowe, a obok nich iglaste, paprocie i skrzypy.',
      ],
      ['mid', 'Rozległych łąk trawiastych jeszcze nie było.'],
    ],
    sounds: [
      ['ok', 'Żyły tu żaby i wiele gatunków ptaków (Longrich i in. 2011).'],
      [
        'mid',
        'Krtań wegawisa, ptaka z tego samego czasu z Antarktydy, wskazuje, że odzywał się podobnie do dzisiejszych kaczek i gęsi (Clarke i in. 2016).',
      ],
      ['hyp', 'Jak brzmiały tutejsze ptaki, żaby i owady, nie wiemy.'],
    ],
    artistic:
      'wzgórze z wodospadem i góry tak blisko. Prawdziwa równina Hell Creek była niska i rozległa, a góry wznosiły się na zachód od niej.',
    note: 'Wodospad: dodatek artystyczny',
    quiz: [
      [
        'Czego brakowało w krajobrazie Hell Creek?',
        ['Rozległych łąk trawiastych', 'Rzek', 'Drzew iglastych', 'Roślin kwiatowych'],
        0,
        [
          'mid',
          'Trawy istniały już na świecie, ale śladów łąk z tego czasu nie znamy. Grunt pokrywały niskie rośliny kwiatowe i paprocie.',
        ],
      ],
      [
        'Co zakończyło erę tych dinozaurów ok. 66 mln lat temu?',
        ['Uderzenie planetoidy Chicxulub', 'Epoka lodowcowa', 'Ludzie', 'Choroba roślin'],
        0,
        [
          'ok',
          'Uderzenie w dzisiejszym Meksyku, wraz z wulkanizmem Dekanu, spowodowało masowe wymieranie.',
        ],
      ],
    ],
  },
};

const periods: Record<Period, string> = {
  triassic: 'trias',
  jurassic: 'jura',
  cretaceous: 'kreda',
  after: 'po wymieraniu',
};

const epochs: Record<Epoch, string> = {
  triassic: 'trias',
  earlyJurassic: 'wczesna jura',
  middleJurassic: 'środkowa jura',
  lateJurassic: 'późna jura',
  earlyCretaceous: 'wczesna kreda',
  lateCretaceous: 'późna kreda',
};

const confidence: Record<Confidence, { label: string; short: string }> = {
  ok: { label: 'Udokumentowane skamieniałościami', short: 'Udokumentowane' },
  mid: { label: 'Prawdopodobne (wnioskowanie)', short: 'Prawdopodobne' },
  hyp: { label: 'Hipoteza', short: 'Hipoteza' },
};

/** The weathers, as the menu names them. */
const weather: Record<Weather, string> = {
  fair: 'Pogodnie',
  overcast: 'Pochmurno',
  rain: 'Deszcz',
  storm: 'Burza',
  fog: 'Mgła',
};

const quality: Record<Quality, string> = {
  low: 'Niska',
  medium: 'Średnia',
  high: 'Wysoka',
  highest: 'Najwyższa',
};

/** What the animal does now, as the panel and the labels say it. */
const doing: Record<Behaviour, string> = {
  idle: 'stoi i rozgląda się',
  walk: 'wędruje',
  graze: 'żeruje na niskich roślinach',
  browse: 'zjada liście z drzewa',
  forage: 'szuka drobnej zdobyczy',
  rest: 'odpoczywa',
  flee: 'ucieka',
  alert: 'staje frontem do zagrożenia',
  hunt: 'tropi potencjalną zdobycz',
  watch: 'obserwuje stado z dystansu',
  drink: 'pije wodę',
  cross: 'przeprawia się przez rzekę',
};

/** What to call an action while the animal goes to where it will do it. */
const onTheWay: Partial<Record<Behaviour, string>> = {
  idle: 'wychodzi na brzeg',
  graze: 'idzie żerować',
  browse: 'idzie do drzewa',
  rest: 'szuka miejsca do odpoczynku',
  drink: 'idzie do wody',
};

/** What the learner tells an animal to do. */
const command: Record<Behaviour, string> = {
  idle: 'Stój',
  walk: 'Wędruj',
  graze: 'Żeruj przy ziemi',
  browse: 'Żeruj na drzewie',
  forage: 'Szukaj zdobyczy',
  rest: 'Odpocznij',
  flee: 'Uciekaj',
  alert: 'Stań do obrony',
  hunt: 'Trop zdobycz',
  watch: 'Czatuj na zdobycz',
  drink: 'Pij',
  cross: 'Przejdź rzekę',
};

/** Why any animal does it. What only some do is explained in their species. */
const why: Partial<Record<Behaviour, Fact[]>> = {
  rest: [
    [
      'ok',
      'Odciski ciała odpoczywających teropodów pokazują, że kładły się jak ptaki, składając nogi pod sobą.',
    ],
  ],
  drink: [
    ['ok', 'Wiele skamieniałości z Hell Creek pochodzi z dawnych koryt rzecznych.'],
    ['mid', 'Rzeki były najpewniej wodopojem dla wszystkich zwierząt równiny.'],
  ],
  cross: [
    [
      'mid',
      'Rzeka przecinała równinę, więc zwierzęta pewnie ją czasem pokonywały. Cmentarzyska dinozaurów rogatych z Alberty tłumaczy się powodziami, w których tonęły całe stada.',
    ],
  ],
  walk: [
    ['ok', 'Większość tropów dinozaurów pokazuje spokojny chód.'],
    ['mid', 'Prędkość wylicza się z długości kroku.'],
  ],
  idle: [['mid', 'Dzisiejsze duże zwierzęta długo stoją nieruchomo i obserwują otoczenie.']],
};

/**
 * Every text of the interface in Polish. Its type is the contract that the dictionaries of the
 * other languages fulfil. What has grammar is a function, so that each language orders the words
 * its own way.
 */
export const texts = {
  title: 'Worlds Ago: podróż w czasie',
  /** `scenes` lists them with their times. */
  description: (scenes: string) =>
    `Edukacyjny symulator 3D w przeglądarce. Wybierasz czas i oglądasz dinozaury, które wtedy żyły: ${scenes}.`,
  /** A time in millions of years. */
  ago: (time: number) => `${time} mln lat temu`,
  /** The name of a young animal. */
  young: (name: string) => `${name} (młody)`,
  periods,
  epochs,
  confidence,
  weather,
  quality,
  scenes,
  behaviour: {
    doing,
    onTheWay,
    command,
    why,
    /** `from` is the name of a species as its knowledge gives it in `nameAfterWith`. */
    fleeing: (action: string, from: string) => `${action} przed ${from}`,
    swimming: (action: string) => `${action}, płynie`,
    wading: (action: string) => `${action}, brodzi`,
  },
  /** The human for scale: whose model it is and what was changed in it. */
  human: {
    of: 'człowieka',
    changes:
      'przeskalowano do 1,75 m, uproszczono siatkę, zmniejszono teksturę, a krok dopasowano do drogi, którą idzie',
  },
  /** A title as it is quoted. */
  quoted: (title: string) => `„${title}”`,
  /** Creative Commons licences ask for the author, a link, the licence and the changes made. */
  modelCredit: <T>({ of, title, author, licence, changes }: Credit<T>): (string | T)[] => [
    `Model 3D ${of}: `,
    title,
    ', autor ',
    author,
    ', licencja ',
    licence,
    `. Zmiany: ${changes}.`,
  ],
  loading: {
    /** How the progress is called. */
    of: (scene: string) => `Wczytywanie: ${scene}`,
    scene: (scene: string) => `Wczytywanie ${scene}…`,
    /** `of` is whose model it is, as in its credit. */
    model: (of: string, progress: string) => `Wczytywanie modelu ${of}… ${progress}`,
    models: (progress: string) => `Wczytywanie modeli zwierząt… ${progress}`,
    ready: 'Gotowe',
    failed: 'Nie udało się wczytać sceny 3D',
    check: 'Sprawdź połączenie z internetem i czy przeglądarka obsługuje WebGL.',
    again: 'Spróbuj ponownie',
  },
  /** The menus that roll out from their tabs; each is named as what "show" and "hide" take. */
  drawers: {
    show: (what: string) => `Pokaż ${what}`,
    hide: (what: string) => `Schowaj ${what}`,
    menu: 'menu',
    animals: 'zwierzęta',
    sky: 'porę dnia i pogodę',
    settings: 'ustawienia',
  },
  /** What lies over the scene. */
  scene: {
    canvas:
      'Scena 3D. Strzałki obracają kamerę, plus i minus ją przybliżają i oddalają. Enter pokazuje, co może zrobić wybrane zwierzę.',
    hint: 'Kliknij zwierzę, aby je poznać lub powiedzieć mu, co ma robić.',
    /** `of` is whose model it is, as in its credit. */
    modelFailed: (of: string) =>
      `Nie udało się wczytać modelu ${of}. Zamiast niego widzisz uproszczoną bryłę.`,
    humanNeedsAnimal: 'Wybierz zwierzę, a obok niego stanie człowiek.',
  },
  animals: {
    title: 'Zwierzęta',
    watching: (name: string) => `Zwierzęta, obserwujesz: ${name}`,
    watched: 'Obserwowane',
    unwatch: 'Przestań obserwować',
    unwatchNamed: (name: string) => `Przestań obserwować: ${name}`,
  },
  time: {
    title: 'Czas',
    earlier: '1 mln lat wcześniej',
    later: '1 mln lat później',
    go: 'Przejdź',
    noScene: 'Z tego czasu nie ma jeszcze sceny. Te, które są, zaznaczono na osi.',
  },
  sky: {
    /** How the tab is called; the weather is as the menu names it. */
    now: (clock: string, weather: string) =>
      `Pora dnia i pogoda: ${clock}, ${weather.toLowerCase()}`,
    day: 'Pora dnia',
    flows: 'Czas płynie',
    weather: 'Pogoda',
  },
  settings: {
    title: 'Ustawienia',
    view: 'Widok',
    labels: 'Etykiety',
    human: 'Człowiek dla skali',
    free: 'Wolna kamera',
    quality: 'Jakość obrazu',
    auto: 'Automatyczna',
    /** `drawn` is the quality as the menu names it. */
    autoNote: (drawn: string) =>
      `Sama dobiera szczegóły, żeby ruch był płynny. Teraz: ${drawn.toLowerCase()}.`,
    fixedNote: 'Szczegóły się nie zmienią, nawet gdy ruch przestanie być płynny.',
    sound: 'Dźwięk',
    soundOn: 'Dźwięki sceny',
    volume: 'Głośność',
    language: 'Język',
  },
  learn: {
    title: 'Nauka',
    guide: 'Przewodnik',
    quiz: 'Quiz',
  },
  /** The buttons around the selected animal. */
  ring: {
    details: 'Szczegóły',
    observe: 'Obserwuj',
    actions: 'Akcje',
  },
  panel: {
    shrink: 'Zmniejsz panel',
    full: 'Pełny ekran',
    close: 'Zamknij panel',
    /** Before what the animal does. */
    now: 'Teraz',
    parts: 'Części ciała',
    closePart: (name: string) => `Zamknij: ${name}`,
    size: 'Wymiary',
    mass: 'Masa',
    when: 'Kiedy żył',
    diet: 'Dieta',
    young: 'Młody osobnik',
    water: 'Pływanie',
    voice: 'Głos',
    sound: 'Jak mógł brzmieć?',
    noSound: 'Przeglądarka nie odtworzyła dźwięku.',
    behaviour: 'Zachowanie',
    mythAndScience: 'Mit i nauka',
    myth: 'Mit:',
    science: 'Nauka:',
    oldPose: 'Postawa z dawnych rekonstrukcji',
  },
  /** The animal on its own, turning. */
  viewer: {
    canvas: (name: string) =>
      `${name}, model 3D. Strzałki go obracają. Części ciała są też na liście poniżej.`,
    hint: 'Kliknij część ciała, przeciągnij, aby obrócić',
    stop: 'Zatrzymaj obrót',
    turn: 'Obracaj',
  },
  figures: {
    /** The lengths come with their units. */
    size: (name: string, length: string, hip: string, human: string) =>
      `${name} obok człowieka, w jednej skali: długość ${length}, wysokość bioder ok. ${hip}, człowiek ${human}`,
    hips: 'biodra',
    length: 'długość',
    square: '1 kratka = 1 m',
    elephant: 'słoń',
    person: 'człowiek',
    /** What a mass is counted in. */
    unit: (name: string, mass: string) => `1 ${name} = ok. ${mass}`,
    time: (from: number, to: number, impact: boolean) =>
      `Oś czasu od triasu do dziś: ${from}–${to} mln lat temu${impact ? ', tuż przed uderzeniem planetoidy' : ''}`,
    /** A time under the axis, where there is little room. */
    tick: (time: number) => `${time} mln lat temu`,
    today: 'dziś',
    asteroid: 'planetoida',
  },
  guide: {
    howTitle: 'Jak korzystać',
    how: 'Kliknij dinozaura w scenie. Wokół niego pojawią się przyciski. „Szczegóły” wysuną z prawej panel z jego modelem i opisem, a po „Obserwuj” kamera pójdzie za nim. Zielone przyciski to akcje: wybierz, co ma zrobić. W panelu klikaj części ciała: głowę, nogi, ogon. Każdy fakt ma oznaczony poziom pewności. Logo u góry po lewej otwiera menu: przeniesiesz się w nim w inny czas, do zwierząt, które wtedy żyły, i otworzysz przewodnik albo quiz. Zakładka przy lewej krawędzi pokazuje zwierzęta sceny, ta u góry porę dnia i pogodę, a ta na dole ustawienia: etykiety, człowieka dla skali, dźwięk, język i jakość obrazu. Gdy ruch jest nierówny, wybierz niższą jakość obrazu.',
    where: 'Gdzie jesteśmy',
    artistic: 'Dodatek artystyczny:',
    sounds: 'Dźwięki',
    soundsInvented:
      'wszystkie dźwięki tworzy komputer, nie są to nagrania. Głosy małych zwierząt i głośność kroków są wymyślone. Dinozaury same się nie odzywają, bo ich głosów nie znamy.',
    inhabitants: 'Mieszkańcy sceny',
    proportions: 'Proporcje ciał opierają się na szkieletach.',
    colours: 'Kolory skóry i piór są nieznane, w symulacji wymyślone.',
    sources: 'Źródła modeli',
  },
  quiz: {
    title: 'Quiz',
    question: (number: number, of: number) => `Pytanie ${number} z ${of}`,
    next: 'Dalej',
    close: 'Zamknij',
    score: (score: number, of: number) => `Wynik: ${score} / ${of}`,
    good: 'Świetnie, jesteś gotów na wykopaliska.',
    poor: 'Kliknij części ciała dinozaurów, by poznać odpowiedzi, i spróbuj jeszcze raz.',
    again: 'Jeszcze raz',
  },
};

export type Texts = typeof texts;
