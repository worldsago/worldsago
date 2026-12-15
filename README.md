# Worlds Ago: edukacyjny symulator dinozaurów

Przeglądarkowy symulator świata dinozaurów. Wybierasz czas, a z niego wynikają scena i zwierzęta,
które wtedy żyły: Hell Creek sprzed 66 mln lat albo Morrison sprzed 152 mln lat. Statyczna aplikacja
Next.js, React i Three.js.

Model architektury, wymagań i decyzji: `.radical/model/`.

## Uruchomienie

Potrzebny Node.js 20.9 lub nowszy.

```
npm install
npm run dev        # wersja deweloperska: http://localhost:3000
npm run build      # gotowa strona w out/
npm run preview    # podgląd out/: http://127.0.0.1:8137
```

`out/` to zwykłe pliki, które można położyć na dowolnym hostingu statycznym. Jeśli strona ma
działać w podkatalogu, zbuduj ją z jego nazwą: `NEXT_PUBLIC_BASE_PATH=/worldsago npm run build`.

Strona nie zadziała otwarta bezpośrednio z dysku (`file://`). Niczego nie pobiera z innych serwerów.

## Testy

```
npm run check                              # wszystko poniżej i radical check, przed każdym commitem
npm run build && npm run test:e2e          # same testy
npm run build && npm run measure           # ile kosztuje klatka na komputerze i telefonie
npm audit                                  # po zmianie zależności
```

Testy e2e (Playwright) sprawdzają zbudowaną stronę w zainstalowanym Google Chrome.

`npm run measure` mierzy w sześciu widokach każdej sceny czas, trójkąty i wywołania rysowania na klatkę. Limity są
w `e2e/performance.spec.ts` i w modelu (fitness function „Picture within its budget”). Uruchamiaj go
bez innych obciążających programów. „Telefon” to tu okno i ustawienia telefonu na tym samym
komputerze, a nie prawdziwy telefon.

## Struktura

- `src/app/`: strona, układ i style
- `src/components/`: interfejs w React
- `src/species/`: wszystko o gatunkach, jeden folder na gatunek. Lista: `index.ts`, co gatunek musi
  mieć: `species.ts`
- `src/data/`: to, co wspólne dla gatunków i niezależne od języka: zachowania, poziomy pewności,
  okresy (`periods.ts`) i sceny w czasie (`scenes.ts`)
- `src/i18n/`: języki interfejsu i wszystkie jego teksty, patrz „Języki”
- `src/sim/`: scena Three.js, niezależna od Reacta. Wejście: `createSimulation.ts`
  - `lands/`: ziemia każdej sceny, jeden folder na scenę: wysokość terenu i bieg rzeki (`height`),
    rośliny (`plants.ts`), kolory i widnokrąg (`index`). Lista: `lands/index.ts`
  - `nursery.ts`, `foliage.ts`: gatunki drzew i paproci, z których sceny wybierają swoje
  - `cover.ts`: niskie rośliny, które pokrywają ziemię wokół kamery
  - `life/`: zasady życia zwierząt, bez grafiki: akcje (`actions.ts`), szukanie drogi i kolizje
  - `animals/`: budowa ciała i animacja
  - `gfx/`: potok obrazu: światło i cienie (`sun.ts`), wspólne powietrze, niebo i chmury (`air.ts`,
    `surface.ts`), skały (`rock.ts`), odbicie w wodzie (`mirror.ts`), składanie ostrego obrazu
    z kilku klatek (`history.ts`) z ruchem zwierząt (`motion.ts`), wywołanie obrazu (`picture.ts`)
    oraz poziomy szczegółów i ich dobór do urządzenia (`pace.ts`)
- `public/models/`: modele jako JSON z GLB w base64 (`{ format, license, glb }`). Każdy poziom
  jakości obrazu ma własne: niski z `low/`, średni z samego folderu, wysoki z `high/`, najwyższy
  z `full/` (model, jak zrobił go autor). Gatunek bez pliku w folderze poziomu ma na nim model
  średni. `sizes.json` wymienia pliki każdego poziomu z ich wielkością; zapisuje go
  `node tools/sizes.js`, do uruchomienia po spakowaniu modelu. Poziom wybrany ręcznie wczytuje
  swoje modele i buduje zwierzęta od nowa tam, gdzie stoją; w trybie automatycznym zostają modele
  poziomu, od którego urządzenie zaczęło
- `public/fonts.json`: kroje pisma Inter i Barlow Condensed (WOFF2 w base64, licencja SIL OFL 1.1)
- `e2e/`: testy w przeglądarce
- `blender/`: skrypty Blendera. `tyrannosaurus.py` dodaje szkielet
  modelowi tyranozaura, a `pack.py` pakuje do JSON model, który ma już własny szkielet. `pose.py` ustawia
  model w nowej pozie spoczynkowej (ustawienia w `blender/poses/`), a `bones.py` daje szkielet modelowi,
  który go nie ma (listy kości w `blender/bones/`). `pack.py` z `thin=<trójkąty>` zmniejsza liczbę trójkątów
  skóry, żeby scena mieściła się w budżecie obrazu; `unpack.py` rozpakowuje do tego już spakowany model.
  `picture=<piksele>` ogranicza szerokość tekstur, a `moves` zachowuje animacje modelu (tak jest spakowany
  człowiek dla skali, który idzie własnym krokiem; zwierzęta animuje aplikacja).
- `tools/packglb.py`: pakowanie scene.gltf ze Sketchfab do GLB bez Blendera
- `tools/outlines.js`: obrysy zwierząt w skali do `outlines.ts` w folderze gatunku, do uruchomienia
  po zmianie brył
- `tools/*.js`: zrzuty ekranu w headless Chrome, np. `node tools/shot.js URL out.png 25000`
- `licences/`: opisy licencji pierwszych modeli

## Czas i sceny

Czas jest w adresie, w milionach lat temu: `/#152`. Scena to wpis w `src/data/scenes.ts` (nazwa
i lata, które obejmuje) oraz w `scenes` każdego słownika w `src/i18n/`: opis, uczciwa lista dodatków
artystycznych i pytania quizu. Lata dwóch scen nie mogą się pokrywać. W scenie są gatunki, które ją wskazują (`found`) i żyły w wybranym czasie (`lived`).

Każda scena ma własny teren, rzekę i rośliny w `src/sim/lands/`. Hell Creek to las nad rzeką
z dodanym wodospadem i górami, a Morrison to płaska, sucha równina z drzewami głównie przy wodzie.
Nowa scena wymaga wpisu we wszystkich tych miejscach.

## Języki

Interfejs jest po polsku, angielsku i hiszpańsku. Język zmienia się w ustawieniach (lewy dolny róg),
bez ponownego wczytywania sceny. Na początku jest to język przeglądarki, a gdy nie jest żadnym
z tych trzech, angielski. Wybrany język trafia do adresu po czasie: `/#152,es`. Strona niczego nie
zapisuje w przeglądarce.

- `src/i18n/languages.ts`: lista języków, ich nazwy własne i sposób zapisu liczb
- `src/i18n/texts.pl.ts`: słownik wszystkich tekstów interfejsu po polsku. Jego typ (`Texts`) jest
  wzorcem dla `texts.en.ts` i `texts.es.ts`. Teksty z gramatyką są funkcjami, np. `ago(66)`, żeby
  każdy język ustawiał słowa po swojemu
- `src/species/<gatunek>/knowledge.ts`: wiedza o gatunku po polsku, a obok `knowledge.en.ts`
  i `knowledge.es.ts`. Zbierają je listy `src/species/lang/en.ts` i `es.ts`
- `src/i18n/pack.ts`: składa słownik i wiedzę o gatunkach w komplet jednego języka. Polski jest
  w stronie od razu, pozostałe języki dociągają się dopiero po wybraniu
- `src/i18n/Language.tsx`: komponenty biorą teksty z `useTexts()`, gatunki z `useSpecies()`, a miary
  z `useUnits()`. Scena 3D dostaje swoje napisy przez `simulation.setLanguage()`

Nowy język:

1. Dopisz go w `languages.ts` (kod, nazwa, zapis liczb).
2. Skopiuj `texts.en.ts` do `texts.<kod>.ts` i przetłumacz. `satisfies Texts` wskaże braki.
3. W folderze każdego gatunku dodaj `knowledge.<kod>.ts`: te same klucze, liczby i poziomy pewności
   co w `knowledge.ts`, do tego `credit` z podpisem modelu. Zbierz je w `src/species/lang/<kod>.ts`.
4. Dopisz język do `LOADERS` w `pack.ts`.
5. Dopisz go w testach `e2e/language.spec.ts` (`TEXTS`, `KNOWLEDGE`) i `e2e/structure.spec.ts`
   (`TRANSLATED`). Test „Every text in every language” porówna go z polskim.

Testy czytają interfejs po polsku: `playwright.config.ts` ustawia przeglądarce język `pl-PL`.

## Nowe zwierzę

Nowy gatunek to folder w `src/species/` i wpis na liście w `src/species/index.ts`. Reszta kodu czyta
tę listę i nie wymienia gatunków z nazwy (pilnuje tego test).

1. Skopiuj folder najbardziej podobnego gatunku i dopisz go do listy (import i nazwa w `LIST`).
2. `knowledge.ts`: scena (`found`) i lata życia (`lived`), opis, części ciała, głos, wyjaśnienia
   zachowań, pytania quizu. Każdy fakt ma poziom pewności. To samo w pozostałych językach:
   `knowledge.en.ts` i `knowledge.es.ts`, dopisane do list w `src/species/lang/`.
3. `life.ts`: prędkości, pływanie, obrys z góry, repertuar zachowań, reakcja na drapieżniki i miejsca
   w scenie. `dangerous: true` oznacza gatunek, na który inne reagują.
4. `body.ts`: bryła budowana w kodzie (`plan`) i dodatki, np. rogi (`details`). Jest wymagana, bo
   zastępuje model, gdy ten się nie wczyta.
5. Jeśli jest model 3D: plik w `public/models/`, podpis autora i licencja w `model.ts`, a w `rig.ts`
   nazwy kości. Szkielet może mieć dwie nogi (`hind`) albo cztery (`hind` i `fore`). Przykład:
   `triceratops/`. Model ze szkieletem, pobrany ze Sketchfab jako glTF, spakuje `blender/pack.py`.
6. Uruchom `npm run dev` i `node tools/outlines.js`, który zapisze `outlines.ts`. Przejrzyj zmiany:
   narzędzie rysuje od nowa wszystkie gatunki.
7. `npm run check`. Test „Animals of the scene” liczy zwierzęta Hell Creek, więc dopisz w nim nowe.

Zwierzę, które lata albo nie ma nóg, wymaga też nowego kodu ruchu w `src/sim/`.

## Licencje modeli

Większość modeli 3D jest na licencji CC BY 4.0: podpis autora musi być widoczny (jest w panelu
aplikacji). Licencję każdego modelu podaje `model.ts` jego gatunku i pole `license` pliku w
`public/models/`; starsze opisy są w `licences/`.

Człowiek dla skali to „Nathan Animated 003 - Walking 3D Man” (Renderpeople, Sketchfab, CC BY 4.0):
`public/models/human.json`, opis w `src/data/human.ts`, kod w `src/sim/human.ts`; podpis autora
pokazuje się w ustawieniach, gdy człowiek jest włączony.

**Przed publikacją strony:**

- Dakotaraptor i ornitomim (CGreature) są na licencji Sketchfab Standard, nie CC BY: wolno ich użyć
  w gotowym dziele, ale nie wolno udostępniać samych plików modelu tak, by dało się je wydobyć.
  Plik JSON z GLB w `public/models/` jest właśnie taki, więc te dwa modele nadają się tylko do
  użytku lokalnego.

Bez modelu aplikacja pokaże bryłę budowaną w kodzie: wystarczy usunąć `model` z `index.ts` gatunku.

Modele, które przyszły w innej pozie albo bez szkieletu, zostały przerobione skryptami Blendera:
ceratozaur wrócił do pozy spoczynkowej, kecalkoatl z pozy lotu stanął na czterech kończynach ze
złożonymi skrzydłami, a dakotaraptor i ornitomim dostały własny szkielet.
