/** What the site itself says, in Polish. What it tells of the animals is the application's. */
export const texts = {
  title: 'Worlds Ago: podróż w czasie',
  description:
    'Kiedy żyły dinozaury, jak duże były i które historie o nich to mity. W aplikacji zobaczysz je w 3D.',
  nav: { label: 'Główne', home: 'Podróż w czasie', animals: 'Zwierzęta', myths: 'Mity i quiz' },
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
  missing: { heading: 'Nie ma takiej strony', back: 'Wróć na stronę główną' },
  credits: {
    title: 'Autorzy modeli 3D',
    about:
      'Sylwetki na tej stronie powstały z modeli 3D, które udostępnili ich autorzy. Zmieniliśmy ich skalę i pozę. Te same modele widać na zdjęciu z aplikacji.',
    by: 'autor:',
  },
};

export type SiteTexts = typeof texts;
