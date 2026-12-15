# Worlds Ago: an educational dinosaur simulator

A simulator of the worlds of the dinosaurs that runs in the browser. You choose a time, and the
scene and the animals that lived then follow from it: Hell Creek 66 million years ago or Morrison
152 million years ago. It is a static Next.js, React and Three.js application.

The model of its architecture, requirements and decisions is in `.radical/model/`.

## Running it

It needs Node.js 20.9 or later.

```
npm install
npm run dev        # development: http://localhost:3000
npm run build      # the finished site in out/
npm run preview    # serves out/: http://127.0.0.1:8137

npm run dev:site     # the site about the dinosaurs: http://127.0.0.1:3001
npm run build:site   # the finished site in site/out/
```

`out/` holds plain files that any static host can serve. To serve the site from a subfolder, build
it with the folder's name: `NEXT_PUBLIC_BASE_PATH=/worldsago npm run build`.

The site does not work when opened straight from the disk (`file://`). It fetches nothing from
other servers.

## Tests

```
npm run check                              # everything below and radical check, before each commit
npm run build && npm run build:site        # what the tests need
npm run test:e2e                           # the tests alone
npm run build && npm run measure           # what a frame costs on a computer and on a phone
npm audit                                  # after changing dependencies
```

The end-to-end tests (Playwright) check the built site in the installed Google Chrome.

`npm run measure` measures the time, the triangles and the draw calls of a frame in six views of
each scene. The limits are in `e2e/performance.spec.ts` and in the model (fitness function "Picture
within its budget"). Run it with no other heavy program running. "Phone" here means the window and
the settings of a phone on the same computer, not a real phone.

Changes reach `master` through pull requests: the branch has to be up to date and its check green.
On GitHub every push and pull request builds the application and the site, checks the rules of the
code (the tests that open no page) and opens the pages of the site, and a push to `master` that
passes is deployed: see
`.github/workflows/deploy.yml` and `infra/README.md`. The tests of the 3D scene, the cost of a
frame and radical check are run only here, with `npm run check`: GitHub's runners have no graphics
processor to draw the scene with.

## Structure

- `src/app/`: the page, its layout and styles
- `src/components/`: the interface in React
- `src/species/`: everything about the species, one folder each. The list is `index.ts`; what a
  species must have is in `species.ts`
- `src/data/`: what the species share and no language changes: behaviours, confidence levels,
  periods (`periods.ts`) and the scenes in time (`scenes.ts`)
- `src/i18n/`: the languages of the interface and all its texts, see "Languages"
- `src/sim/`: the Three.js scene, independent of React. It starts in `createSimulation.ts`
  - `lands/`: the land of each scene, one folder each: the height of the ground and the course of
    the river (`height`), the plants (`plants.ts`), the colours and the horizon (`index`). The list
    is `lands/index.ts`
  - `nursery.ts`, `foliage.ts`: the kinds of trees and ferns the scenes choose from
  - `cover.ts`: the low plants that cover the ground around the camera
  - `life/`: the rules of the animals' lives, without graphics: actions (`actions.ts`), finding a
    way, collisions
  - `animals/`: how a body is built and animated
  - `sound/`: the sounds of the scene, made in code with the Web Audio API, with no recordings. All go
    through `output.ts`; `Soundscape.ts` and the rest are loaded only once the sound is switched on.
    `vocalisation.ts` is the voice of an animal, played only when asked for
  - `gfx/`: the picture pipeline: light and shadows (`sun.ts`), the shared air, sky and clouds
    (`air.ts`, `surface.ts`), rocks (`rock.ts`), the mirror in the water (`mirror.ts`), a sharp
    picture gathered from several frames (`history.ts`) with the motion of the animals
    (`motion.ts`), the developing of the picture (`picture.ts`), and the levels of detail and how
    one is found for a device (`pace.ts`)
- `public/models/`: the models as JSON with a GLB in base64 (`{ format, license, glb }`). Each
  level of picture quality has its own: low from `low/`, medium from the folder itself, high from
  `high/`, highest from `full/` (the model as its author made it). A species with no file in the
  folder of a level has its medium model there. `sizes.json` lists the files of every level with
  their sizes; `node tools/sizes.js` writes it, to be run after packing a model. A level chosen by
  hand loads its models and builds the animals again where they stand; in the automatic mode the
  models of the level the device began with stay
- `public/fonts.json`: the typefaces Inter and Barlow Condensed (WOFF2 in base64, SIL OFL 1.1)
- `site/`: the site about the dinosaurs, see "The site"
- `e2e/`: the tests in the browser
- `blender/`: Blender scripts. `tyrannosaurus.py` gives the model of the Tyrannosaurus a skeleton,
  and `pack.py` packs into JSON a model that has one. `pose.py` puts a model into a new rest pose
  (settings in `blender/poses/`), and `bones.py` gives a skeleton to a model without one. `pack.py` with `thin=<triangles>` lowers the number of triangles of
  the skin, so that the scene stays within the picture's budget; `unpack.py` unpacks a packed model
  for that. `picture=<pixels>` limits the width of the textures, and `moves` keeps the model's own
  animations (the human for scale is packed so and walks with its own stride; the application
  animates the animals)
- `tools/packglb.py`: packs a scene.gltf from Sketchfab into a GLB without Blender
- `tools/outlines.js`: the outlines of the animals to scale, into `outlines.ts` of each species'
  folder; run it after changing a body
- `tools/*.js`: screenshots in headless Chrome, e.g. `node tools/shot.js URL out.png 25000`
- `licences/`: the licence notes of the first models
- `infra/`: the AWS infrastructure the site is served from (Terraform), see `infra/README.md`

## Time and scenes

The time is in the address, in millions of years ago: `/#152`. A scene is an entry in
`src/data/scenes.ts` (its name and the years it covers) and in `scenes` of every dictionary in
`src/i18n/`: its description, an honest list of what was added for the picture's sake, and the
questions of the quiz. The years of two scenes must not overlap. A scene holds the species that
name it (`found`) and lived at the chosen time (`lived`).

Each scene has its own land, river and plants in `src/sim/lands/`. Hell Creek is a forest by a
river, with a waterfall and mountains added; Morrison is a flat, dry plain with trees mostly by
the water. The small animals heard in it are in `src/sim/sound/chorus.ts`, and what is known of them
in `sounds` of every dictionary. A new scene needs an entry in all these places.

## The site

`site/` is a second Next.js application, exported to plain files like the first: the site at
https://worlds-ago.com that leads to the simulator at https://app.worlds-ago.com. It has four
pages (the journey through time, the animals to one scale, the myths and the quiz, and the manual
of the application), each in every language at an address of its own: `/pl`, `/en/animals`,
`/es/myths`. The bare address goes on to the language chosen before, or that of the browser, or
English.

What it tells of the animals comes from `src/`: their names, facts, myths, outlines and the
questions on the scenes. So a new species or a corrected fact is on both. Its own are only the
words around them, in `site/texts/` (one dictionary a language), and the pictures of the
application in `site/public/`, which `node tools/site.js` takes from `npm run preview` (to be run
after a change of how the application looks). The manual calls every button as the dictionaries of
the application do. A new species needs the part its card tells of in `TOLD` (`site/animals.ts`).

Its links open the application on a world or on an animal, in the language of the reader
(`appAt` in `site/places.ts`). `npm run dev:site` links to the application of `npm run dev` on
port 3000; `NEXT_PUBLIC_APP_URL` sets another address.

What is read is counted without cookies or another company's script, from the access logs of our own
server (`site/seen.ts`); `npm run stats` shows the report to whoever has access to the logs, see
"Analytics" in `infra/README.md`.

## Languages

The interface is in Polish, English and Spanish. The language is changed in the settings (lower
left corner), without loading the scene again. At first it is the language of the browser, or
English when that is none of the three. A chosen language goes into the address after the time
(`/#152,es`), so that a link opens in it. An animal of that time may be named there too, by its key in
`src/species/index.ts`: `/#152,stego` or `/#152,es,stego` opens the scene with the camera on it.

- `src/i18n/languages.ts`: the list of the languages, their own names and how each writes numbers
- `src/i18n/texts.pl.ts`: the dictionary of every text of the interface, in Polish. Its type
  (`Texts`) is the pattern for `texts.en.ts` and `texts.es.ts`. Texts with grammar are functions,
  e.g. `ago(66)`, so that each language orders its words its own way
- `src/species/<species>/knowledge.ts`: what is known of a species, in Polish, with
  `knowledge.en.ts` and `knowledge.es.ts` beside it. The lists `src/species/lang/en.ts` and `es.ts`
  gather them
- `src/i18n/pack.ts`: puts a dictionary and the knowledge of the species together into the whole
  of one language. Polish comes with the page; the others are fetched only when chosen
- `src/i18n/Language.tsx`: the components take their texts from `useTexts()`, the species from
  `useSpecies()` and the measures from `useUnits()`. The 3D scene gets its words through
  `simulation.setLanguage()`

A new language:

1. Add it to `languages.ts` (code, name, how it writes numbers).
2. Copy `texts.en.ts` to `texts.<code>.ts` and translate it. `satisfies Texts` points at what is
   missing.
3. In the folder of every species add `knowledge.<code>.ts`: the same keys, numbers and confidence
   levels as in `knowledge.ts`, and `credit` with the credit of the model. Gather them in
   `src/species/lang/<code>.ts`.
4. Add the language to `LOADERS` in `pack.ts`.
5. Add it to the tests `e2e/language.spec.ts` (`TEXTS`, `KNOWLEDGE`) and `e2e/structure.spec.ts`
   (`TRANSLATED`). The test "Every text in every language" compares it with the Polish.

The tests read the interface in Polish: `playwright.config.ts` sets the browser's language to
`pl-PL`.

## Settings kept in the browser

The language, the picture quality and whether the names of the animals are shown are saved in the
local storage of the browser (`src/components/kept.ts`, under the name `worlds-ago:settings`), so
that they stay after a reload. A language named in the address comes first, then the saved one,
then that of the browser. Nothing else is stored, the site sets no cookie, and nothing is sent
anywhere.

## A new animal

A new species is a folder in `src/species/` and an entry in the list in `src/species/index.ts`.
The rest of the code reads that list and names no species (a test sees to it).

1. Copy the folder of the most similar species and add it to the list (the import and the name in
   `LIST`).
2. `knowledge.ts`: its scene (`found`) and the years it lived (`lived`), its description, body
   parts, voice, the reasons of its behaviours, quiz questions. Every fact has a confidence level.
   The same in the other languages: `knowledge.en.ts` and `knowledge.es.ts`, added to the lists in
   `src/species/lang/`.
3. `life.ts`: speeds, swimming, the outline from above, the repertoire of behaviours, the reaction
   to predators and its places in the scene. `dangerous: true` marks a species the others react to.
4. `body.ts`: the body built in code (`plan`) and what is added to it, e.g. horns (`details`). It
   is required: it stands in for the model when that fails to load.
5. With a 3D model: the file in `public/models/`, the author's credit and the licence in
   `model.ts`, and the names of the bones in `rig.ts`. A skeleton may have two legs (`hind`) or
   four (`hind` and `fore`). An example is `triceratops/`. `blender/pack.py` packs a model with a
   skeleton that was downloaded from Sketchfab as glTF.
6. Run `npm run dev` and `node tools/outlines.js`, which writes `outlines.ts`. Look through the
   changes: the tool draws every species again.
7. `npm run check`. The test "Animals of the scene" counts the animals of Hell Creek, so add the
   new ones to it.

An animal that flies or has no legs also needs new code for its movement in `src/sim/`.

## Licences of the models

The 3D models are under CC BY 4.0: the author's credit must be visible (it is in the panel
of the application). The licence of each model is given in `model.ts` of its species and in the
field `license` of its file in `public/models/`; older notes are in `licences/`.

The human for scale is "Nathan Animated 003 - Walking 3D Man" (Renderpeople, Sketchfab, CC BY
4.0): `public/models/human.json`, described in `src/data/human.ts`, with its code in
`src/sim/human.ts`; the author's credit shows in the settings when the human is switched on.

Without a model the application shows the body built in code: it is enough to remove `model` from
the `index.ts` of the species.

Models that came in another pose or without a skeleton were reworked with the Blender scripts: the
Ceratosaurus was put back into its rest pose and the Quetzalcoatlus was brought from its flying
pose onto four limbs with folded wings.
