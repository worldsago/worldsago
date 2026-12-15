import type { Texts } from '@/i18n/texts.pl';

/** A way to move the camera: what it does, and how with a mouse, with fingers and with the keys. */
export type Move = [does: string, mouse: string, touch: string, keys: string];

/** A part of the manual; `picture` names the picture of the application beside it. */
export interface Step {
  title: string;
  text: string[];
  picture?: 'animal' | 'panel' | 'menu' | 'sky' | 'settings';
  alt?: string;
}

/** What the site itself says, in Polish. What it tells of the animals is the application's. */
export const texts = {
  title: 'Worlds Ago: podróż w czasie',
  description:
    'Kiedy żyły dinozaury, jak duże były i które historie o nich to mity. W aplikacji zobaczysz je w 3D.',
  nav: {
    label: 'Główne',
    home: 'Podróż w czasie',
    animals: 'Zwierzęta',
    myths: 'Mity i quiz',
    guide: 'Instrukcja',
  },
  open: 'Otwórz aplikację',
  language: 'Język',
  skip: 'Przejdź do treści',
  home: {
    heading: 'Dinozaury nie żyły wszystkie naraz',
    lead: 'Zobacz dwa miejsca sprzed milionów lat i zwierzęta, które naprawdę żyły tam obok siebie. W aplikacji obejrzysz je w 3D.',
    enter: (place: string) => `Zobacz ${place} w 3D`,
    years: (time: number) => `${time} mln lat temu`,
    hellCreek: {
      era: 'Późna kreda · Hell Creek, dzisiejsza Montana',
      about:
        'Nizina pełna rzek, drzew i kwitnących roślin, ale bez łąk, bo tych jeszcze nie było. Niedługo później w Ziemię uderzyła planetoida.',
    },
    morrison: {
      era: 'Późna jura · Morrison, dzisiejsze Wyoming i Kolorado',
      about:
        'Płaska, dość sucha równina. Drzewa rosły głównie nad rzekami, a wokół nich paprocie. Kwiatów w tych skałach nie znaleziono, za to kości olbrzymich zauropodów jest mnóstwo.',
    },
    between:
      'Stegozaur i tyranozaur nigdy się nie spotkały: dzieli je 86 milionów lat. Nas od tyranozaura dzieli 66 milionów.',
    gap: (time: number) => `${time} mln lat`,
    today: 'Dziś',
    animals: 'Porównaj, jak duże były i kiedy żyły.',
    myths: 'Sprawdź, które popularne historie są nieprawdziwe.',
    evidence: 'Skąd to wiemy?',
    sure: {
      ok: 'Widać to na skamieniałościach.',
      mid: 'Tak wynika z badań i z porównań z innymi zwierzętami.',
      hyp: 'Tak przypuszczają naukowcy, ale dowodów wciąż brakuje.',
    },
    picture: 'Aplikacja Worlds Ago: brontozaury i kamptozaury nad rzeką, 152 mln lat temu',
    closing:
      'W aplikacji przy każdej informacji zobaczysz, na ile jest pewna. Działa w przeglądarce, niczego nie instalujesz.',
  },
  kinds: {
    meat: 'mięsożerca',
    plants: 'roślinożerca',
    pterosaur: 'pterozaur, nie dinozaur',
  },
  animals: {
    title: 'Jak duże były dinozaury',
    heading: 'Jak duże były dinozaury?',
    lead: 'Wszystkie sylwetki są narysowane w tej samej skali, więc od razu widać, kto był większy. Dla porównania obok stoi człowiek.',
    ruler: (names: string) => `${names} w jednej skali, z podziałką w metrach`,
    human: 'Człowiek',
    atlas: 'Poznaj je bliżej',
    show: 'Pokaż',
    all: 'Wszystkie',
    hellCreek: 'Kreda, 66 mln lat temu',
    morrison: 'Jura, 152 mln lat temu',
    meat: 'Mięsożercy',
    plants: 'Roślinożercy',
    lived: 'Kiedy',
    length: 'Długość',
    mass: 'Masa',
    /** What opens the application with the camera on the animal. */
    meet: (name: string) => `${name} w 3D`,
    closing: 'W aplikacji chodzą, jedzą i piją. Kliknij zwierzę, żeby dowiedzieć się o nim więcej.',
  },
  myths: {
    title: 'Mity i quiz',
    heading: 'Popularne mity o dinozaurach',
    of: (name: string, number: number, all: number) => `${name} · mit ${number} z ${all}`,
    said: (myth: string) => `„${myth}”`,
    science: 'Co na to nauka?',
    next: 'Następny mit',
    question: (number: number, all: number) => `Quiz · pytanie ${number} z ${all}`,
    right: 'Dobrze!',
    wrong: 'Niestety nie.',
    nextQuestion: 'Następne pytanie',
    closing: 'Teraz zobacz je w ruchu. W aplikacji możesz im powiedzieć, co mają zrobić.',
  },
  guide: {
    title: 'Jak używać aplikacji',
    heading: 'Jak używać aplikacji',
    lead: 'Aplikacja działa w przeglądarce, na komputerze i w telefonie. Niczego nie instalujesz i nie zakładasz konta. Pierwsze wczytanie może chwilę potrwać, bo przeglądarka pobiera modele zwierząt.',
    camera: {
      title: 'Rozejrzyj się',
      text: 'Widok możesz obracać, przybliżać i przesuwać.',
      does: 'Co chcesz zrobić',
      mouse: 'Mysz',
      touch: 'Palce',
      keys: 'Klawiatura',
      moves: [
        ['Obrócić widok', 'przeciągnij lewym przyciskiem', 'przeciągnij jednym palcem', 'strzałki'],
        ['Przybliżyć lub oddalić', 'kręć kółkiem', 'rozsuń lub zsuń dwa palce', 'plus i minus'],
        ['Przesunąć widok', 'przeciągnij prawym przyciskiem', 'przeciągnij dwoma palcami', '–'],
      ] as Move[],
    },
    /** Every button is called as the application calls it. */
    steps: (app: Texts): Step[] => [
      {
        title: 'Wybierz zwierzę',
        text: [
          `Kliknij zwierzę, a wokół niego pojawią się przyciski. Po „${app.ring.observe}” kamera pójdzie za nim. Zielone przyciski mówią mu, co ma zrobić, na przykład „${app.behaviour.command.drink}” albo „${app.behaviour.command.rest}”.`,
          `Nie widzisz zwierzęcia, którego szukasz? Otwórz zakładkę „${app.animals.title}” przy lewej krawędzi i wybierz je z listy. Kamera sama je znajdzie.`,
        ],
        picture: 'animal',
        alt: 'Triceratops, a wokół niego przyciski z akcjami',
      },
      {
        title: 'Dowiedz się o nim więcej',
        text: [
          `Przycisk „${app.ring.details}” otwiera panel ze zwierzęciem z bliska. Możesz je obracać i klikać części ciała: głowę, nogi, ogon. Niżej są wymiary, masa, dieta oraz mit i to, co mówi o nim nauka.`,
          `Przy informacjach jest napisane, na ile są pewne: „${app.confidence.ok.short}”, „${app.confidence.mid.short}” albo „${app.confidence.hyp.short}”.`,
        ],
        picture: 'panel',
        alt: 'Panel z modelem triceratopsa i listą części ciała',
      },
      {
        title: 'Przenieś się w inny czas',
        text: [
          `Kliknij logo w lewym górnym rogu. Wybierz miejsce albo ustaw czas na osi i naciśnij „${app.time.go}”. Pod datą widać, jakie zwierzęta wtedy żyły.`,
          `W tym samym menu są „${app.learn.guide}”, który opowiada o miejscu, w którym jesteś, i „${app.learn.quiz}”.`,
        ],
        picture: 'menu',
        alt: 'Menu pod logo: oś czasu, przewodnik i quiz',
      },
      {
        title: 'Zmień porę dnia i pogodę',
        text: [
          `Kliknij godzinę w prawym górnym rogu. Możesz przesunąć ją na noc, wywołać burzę albo mgłę. Po włączeniu „${app.sky.flows}” godziny mijają same.`,
        ],
        picture: 'sky',
        alt: 'Suwak pory dnia i przyciski pogody',
      },
      {
        title: 'Dopasuj ustawienia',
        text: [
          `Ustawienia są w lewym dolnym rogu. „${app.settings.human}” stawia człowieka obok wybranego zwierzęcia, więc widać, jak było duże. „${app.settings.labels}” pokazuje lub ukrywa nazwy nad zwierzętami. Tu zmienisz też język.`,
          `Scena jest na początku cicha. Włącz „${app.settings.soundOn}” i ustaw głośność suwakiem.`,
          `Język, jakość obrazu, etykiety i dźwięk przeglądarka zapamięta do następnego razu.`,
        ],
        picture: 'settings',
        alt: 'Ustawienia: widok, dźwięk, jakość obrazu i język',
      },
      {
        title: 'Gdy coś nie działa',
        text: [
          `Obraz się zacina? Wybierz w ustawieniach niższą jakość obrazu: „${app.quality.medium}” albo „${app.quality.low}”.`,
          `Scena się nie wczytuje? Sprawdź połączenie z internetem i zaktualizuj przeglądarkę. Musi obsługiwać WebGL, czyli grafikę 3D.`,
        ],
      },
    ],
    closing: 'To wszystko, czego potrzebujesz. Resztę odkryjesz, klikając.',
  },
  missing: { heading: 'Nie ma takiej strony', back: 'Wróć na stronę główną' },
  privacy: {
    title: 'Prywatność',
    about: [
      'Nie używamy ciasteczek ani cudzych narzędzi do śledzenia. Liczymy tylko, ile razy ktoś otworzył stronę, przeczytał mit, skończył quiz albo przeszedł do zwierzęcia w aplikacji.',
      'Nasz serwer zapisuje przy tym godzinę, kraj, rodzaj przeglądarki i stronę, z której ktoś przyszedł. Adresu IP nie zapisuje, więc nie wiemy, kto nas odwiedza. Te zapisy usuwamy po 400 dniach.',
      'W Twojej przeglądarce zostaje tylko wybrany język.',
    ],
  },
  credits: {
    title: 'Autorzy modeli 3D',
    about:
      'Sylwetki na tej stronie powstały z modeli 3D, które udostępnili ich autorzy. Zmieniliśmy ich skalę i pozę. Te same modele widać na zdjęciach z aplikacji.',
    by: 'autor:',
  },
};

export type SiteTexts = typeof texts;
