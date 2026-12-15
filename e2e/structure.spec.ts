import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { expect, test } from '@playwright/test';
import type { Behaviour } from '../src/data/behaviour';
import { SCENE_ORDER, sceneAt, SCENES } from '../src/data/scenes';
import { BUILT_IN, LANGS } from '../src/i18n/languages';
import { texts } from '../src/i18n/texts.pl';
import { SPECIES, SPECIES_ORDER, speciesAt } from '../src/species';
import { knowledge as english } from '../src/species/lang/en';
import { knowledge as spanish } from '../src/species/lang/es';

/** What is told of the species in the languages that are not built into the page. */
const TRANSLATED = { en: english, es: spanish };

const BEHAVIOUR_WHY = texts.behaviour.why;

// Rules of the code itself: no page is opened.
const files = (folder: string) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

const sources = files('src').filter((file) => /\.(js|tsx?)$/.test(file));
/** The site about the dinosaurs, without what its build writes. */
const siteSources = files('site').filter(
  (file) => /\.tsx?$/.test(file) && !/^site\/(\.next|out|next-env)/.test(file),
);

/** What a file imports: files of src/ by their path, packages by their name. */
const imports = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].map(([, name]) => {
    if (name.startsWith('@/')) return name.replace('@/', 'src/');
    return name.startsWith('.') ? normalize(join(dirname(file), name)) : name;
  });

/** Imports of the files under `folder` that `allowed` does not name. */
const breaches = (folder: string, allowed: RegExp) =>
  sources
    .filter((file) => file.startsWith(folder))
    .flatMap((file) => imports(file).map((name) => ({ file, name })))
    .filter(({ name }) => !allowed.test(name))
    .map(({ file, name }) => `${file} imports ${name}`);

test('Module boundaries', () => {
  expect(sources.length).toBeGreaterThan(30);
  expect(breaches('src/data/', /^src\/data\//)).toEqual([]);
  // Of a species only its looks use the drawing library: ./body and what that imports.
  const looks = /\/(body|rig|horns|youngHorns)\.(ts|js)$/;
  expect(breaches('src/species/', /^src\/(data|species|sim\/animals)(\/|$)|^three$/)).toEqual([]);
  expect(
    sources
      .filter((file) => file.startsWith('src/species/') && !looks.test(file))
      .flatMap((file) => imports(file).map((name) => `${file} imports ${name}`))
      .filter((line) => /imports (three|src\/sim)/.test(line)),
  ).toEqual(['src/species/species.ts imports src/sim/animals/design']);
  // The rules of life know neither the pictures nor the page.
  const aboutSpecies = 'src\\/species($|\\/(species|quiz)$)';
  expect(
    breaches(
      'src/sim/life/',
      new RegExp(`^src\\/(data|sim\\/life)\\/|^src\\/sim\\/lands\\/land$|^${aboutSpecies}`),
    ),
  ).toEqual([]);
  expect(
    breaches('src/sim/', new RegExp(`^src\\/(data|sim)\\/|^three(\\/|$)|^${aboutSpecies}`)),
  ).toEqual([]);
  // The dictionaries know the data and the species, and neither the scene nor the page.
  expect(
    breaches('src/i18n/', /^src\/(data|i18n)\/|^src\/species($|\/(species|lang\/\w+)$)|^react$/),
  ).toEqual([]);
  // The texts of the other languages come only when asked for, each through its one door.
  const later = /^src\/(i18n\/texts\.(?!pl$)|species\/lang\/)|\/knowledge\.\w+$/;
  expect(
    sources
      .filter((file) => !/^src\/species\/lang\//.test(file))
      .flatMap((file) => imports(file).map((name) => `${file} imports ${name}`))
      .filter((line) => later.test(line.split(' imports ')[1]))
      .sort(),
  ).toEqual(
    LANGS.filter((lang) => lang !== BUILT_IN)
      .flatMap((lang) => [`i18n/texts.${lang}`, `species/lang/${lang}`])
      .map((name) => `src/i18n/pack.ts imports src/${name}`)
      .sort(),
  );
  const pack = readFileSync('src/i18n/pack.ts', 'utf8');
  expect(pack.match(/import\('[^']+'\)/g)).toHaveLength(2 * (LANGS.length - 1));
  // The page knows the scene by what it offers, not by its parts.
  expect(
    breaches(
      'src/components/',
      new RegExp(
        `^src\\/(data|components|i18n)\\/|^src\\/sim\\/(createSimulation|vocalisation)$|^react$|^${aboutSpecies}`,
      ),
    ),
  ).toEqual([
    'src/components/Logo.tsx imports src/species/brontosaurus/outlines',
    'src/components/Logo.tsx imports src/species/triceratops/outlines',
  ]);
});

test('Site tells what the application knows', () => {
  expect(siteSources.length).toBeGreaterThan(15);
  // Of the application it takes the facts, the species, the texts and the logo, and nothing of the
  // scene; and the application knows nothing of the site.
  const allowed =
    /^site\/|^src\/(data|i18n)\/|^src\/species$|^src\/components\/Logo$|^(react|next|next\/(link|navigation)|react-dom|node:path)$/;
  expect(
    siteSources.flatMap((file) =>
      imports(file)
        .filter((name) => !allowed.test(name))
        .map((name) => `${file} imports ${name}`),
    ),
  ).toEqual([]);
  expect(sources.flatMap(imports).filter((name) => name.startsWith('site/'))).toEqual([]);
});

/** The folders of the species: all beside their list but `lang`, which gathers their translations. */
const speciesFolders = () =>
  readdirSync('src/species', { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'lang')
    .map(({ name }) => name);

test('No species named elsewhere', () => {
  const folders = speciesFolders();
  const listed = imports('src/species/index.ts').filter((name) =>
    /^src\/species\/(?!species$)/.test(name),
  );
  expect(listed.map((name) => name.split('/').pop()).sort()).toEqual(folders.sort());
  expect(SPECIES_ORDER).toHaveLength(folders.length);

  const names = SPECIES_ORDER.flatMap((key) => {
    const { name, nameAfterWith, lat } = SPECIES[key];
    const elsewhere = Object.values(TRANSLATED).map((knowledge) => knowledge[key].name);
    // The key as a whole word: "ornithopods" are no species of the list.
    return [`${key}\\b`, name, nameAfterWith, lat.split(' ')[0], ...elsewhere];
  });
  const named = new RegExp(`\\b(${names.join('|')}|t\\. ?rex)`, 'i');
  const naming = sources
    .filter((file) => !file.startsWith('src/species/') && !file.endsWith('/Logo.tsx'))
    .filter((file) => named.test(readFileSync(file, 'utf8')));
  expect(naming).toEqual([]);
});

test('Species complete', () => {
  // Each language gathers what the folder of every species tells in it.
  for (const lang of Object.keys(TRANSLATED))
    expect(imports(`src/species/lang/${lang}.ts`).filter((name) => /knowledge/.test(name))).toEqual(
      speciesFolders().map((folder) => `src/species/${folder}/knowledge.${lang}`),
    );
  for (const key of SPECIES_ORDER) {
    const { abilities, habits, herds, young, parts, why, model, outlines } = SPECIES[key];
    // Whatever the panel says it does, it also says why.
    const does = Object.keys(habits.repertoire) as Behaviour[];
    for (const behaviour of [...does, 'rest', 'walk', habits.reaction?.action ?? 'rest'] as const)
      expect(why?.[behaviour] ?? BEHAVIOUR_WHY[behaviour], `${key}: ${behaviour}`).toBeTruthy();
    if (does.includes('cross')) expect(abilities.swim, key).not.toBeNull();
    // As many buttons stand around an animal on a phone with none over another.
    const offered = new Set([
      ...does,
      'rest',
      ...(habits.reaction ? [habits.reaction.action] : []),
    ]);
    expect(offered.size, `${key}: actions around it`).toBeLessThanOrEqual(7);

    expect(herds.flat().length, key).toBeGreaterThan(0);
    if (herds.flat().some((member) => member.young)) expect(young, key).toBeTruthy();
    expect(parts.body, key).toBeTruthy();
    expect(outlines.adult.path.length, key).toBeGreaterThan(100);
    // Each language tells of it with the same parts and reasons.
    for (const [lang, knowledge] of Object.entries(TRANSLATED)) {
      const told = knowledge[key];
      expect(Object.keys(told.parts), `${key}: ${lang}`).toEqual(Object.keys(parts));
      expect(Object.keys(told.why ?? {}), `${key}: ${lang}`).toEqual(Object.keys(why ?? {}));
      expect(Object.keys(told.young?.parts ?? {}), `${key}: ${lang}`).toEqual(
        Object.keys(young?.parts ?? {}),
      );
      expect(!!told.credit, `${key}: ${lang}`).toBe(!!model);
    }
    if (!model) continue;
    const { format, license } = JSON.parse(readFileSync(`public/models/${model.file}`, 'utf8'));
    expect([format, typeof license], key).toEqual(['glb-base64', 'string']);
  }
});

test('Models listed by level of detail', () => {
  // As tools/sizes.js writes it: the simulator takes from it what each level has.
  const sizes = JSON.parse(readFileSync('public/models/sizes.json', 'utf8'));
  expect(Object.keys(sizes)).toEqual(['', 'low', 'high', 'full']);
  for (const [level, listed] of Object.entries<Record<string, number>>(sizes)) {
    const folder = join('public/models', level);
    const there = readdirSync(folder)
      .filter((file) => file.endsWith('.json') && file !== 'sizes.json')
      .sort();
    expect(Object.keys(listed), level).toEqual(there);
    for (const file of there) {
      expect(listed[file], `${level}/${file}`).toBe(statSync(join(folder, file)).size);
      // A finer or a coarser model is of a species that has a plain one, under the same licence.
      const { license } = JSON.parse(readFileSync(join(folder, file), 'utf8'));
      const plain = JSON.parse(readFileSync(join('public/models', file), 'utf8'));
      expect(license, `${level}/${file}`).toBe(plain.license);
    }
  }
});

test('Models name their licence', () => {
  const readme = readFileSync('README.md', 'utf8');
  for (const key of SPECIES_ORDER) {
    const { model } = SPECIES[key];
    if (!model) continue;
    const { licence, licenceUrl, author } = model.credit;
    expect(['CC BY 4.0', 'Sketchfab Standard'], key).toContain(licence);
    expect(licenceUrl, key).toMatch(/^https?:\/\//);
    const { license } = JSON.parse(readFileSync(`public/models/${model.file}`, 'utf8'));
    expect(license.startsWith(licence), `${key}: ${license}`).toBe(true);
    // What may not be handed out as a file is named where publishing is explained.
    if (licence !== 'CC BY 4.0')
      expect(readme, key).toContain(`(${author}) are under the ${licence} licence`);
  }
});

test('Scenes apart in time', () => {
  const spans = SCENE_ORDER.map((key) => SCENES[key].lasted);
  for (const [i, [from, to]] of spans.entries()) {
    expect(from).toBeGreaterThan(to);
    // From the oldest, and each over before the next begins.
    if (i) expect(from).toBeLessThan(spans[i - 1][1]);
  }
  for (const key of SCENE_ORDER) {
    const { lasted, best } = SCENES[key];
    expect(sceneAt(best)).toBe(key);
    // The time is set by whole millions of years: there is always somebody to meet.
    for (let time = lasted[0]; time >= lasted[1]; time--)
      expect(speciesAt(time), `${time}`).not.toEqual([]);
  }
  for (const key of SPECIES_ORDER) {
    const { found, lived } = SPECIES[key];
    expect(speciesAt(SCENES[found].best), key).toContain(key);
    expect(lived[0], key).toBeGreaterThanOrEqual(lived[1]);
  }
});

test('Code formatted and typed', () => {
  test.setTimeout(120_000);
  const run = (tool: string, ...args: string[]) =>
    execFileSync(join('node_modules/.bin', tool), args, { encoding: 'utf8', stdio: 'pipe' });
  run('prettier', '--check', 'src', 'site', 'e2e');
  run('tsc', '--noEmit');
  run('tsc', '--noEmit', '-p', 'site');
  const { compilerOptions } = JSON.parse(readFileSync('tsconfig.json', 'utf8'));
  expect(compilerOptions.strict).toBe(true);
  // What is still to do is kept in the model, not in comments.
  expect(
    [...sources, ...siteSources].filter((file) =>
      /\b(TODO|FIXME|HACK)\b/.test(readFileSync(file, 'utf8')),
    ),
  ).toEqual([]);
});

test('Assets only in JSON', () => {
  expect(files('public').filter((file) => !/\.json$/.test(file))).toEqual([]);
  // Nor does the build add any.
  expect(files('out').filter((file) => !/\.(html|js|css|json|txt)$/.test(file))).toEqual([]);
});

test('Sound loaded when asked for', () => {
  // The output alone comes with the scene; what plays there comes only once it is switched on.
  const eager = sources
    .filter((file) => !file.startsWith('src/sim/sound/'))
    .flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/^import (?!type).*'(.*\/sound\/.*)';$/gm)].map(
        ([, name]) => name.split('/').pop(),
      ),
    );
  expect(new Set(eager)).toEqual(new Set(['output']));
  expect(imports('src/sim/sound/output.ts')).toEqual(['src/data/sound']);
});

test('Dependencies pinned and free to use', () => {
  const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
  for (const version of Object.values(dependencies)) expect(version).toMatch(/^\d+\.\d+\.\d+$/);

  const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8')) as {
    packages: Record<
      string,
      { resolved?: string; integrity?: string; license?: string; dev?: boolean }
    >;
  };
  const installed = Object.entries(packages).filter(([path]) => path);
  expect(installed.length).toBeGreaterThan(10);
  for (const [path, { resolved, integrity, license, dev }] of installed) {
    expect(resolved, path).toMatch(/^https:\/\/registry\.npmjs\.org\//);
    expect(integrity, path).toMatch(/^sha512-/);
    if (!dev) expect(LICENCES, `${path}: ${license}`).toContain(license);
  }
});

/** Licences that what the page is built with may carry. */
const LICENCES: (string | undefined)[] = [
  'MIT',
  'ISC',
  '0BSD',
  'BSD-3-Clause',
  'Apache-2.0',
  // caniuse-lite and the image library of Next.js: they run in the build, the page has none of them.
  'CC-BY-4.0',
  'LGPL-3.0-or-later',
  'Apache-2.0 AND LGPL-3.0-or-later',
  'Apache-2.0 AND LGPL-3.0-or-later AND MIT',
];

test('No HTML from text', () => {
  const all = [...sources, ...siteSources];
  const breaking = all.filter((file) =>
    /\.(inner|outer)HTML|insertAdjacentHTML|document\.write|\beval\(|new Function/.test(
      readFileSync(file, 'utf8'),
    ),
  );
  expect(breaking).toEqual([]);
  const inline = all.filter((file) =>
    readFileSync(file, 'utf8').includes('dangerouslySetInnerHTML'),
  );
  // Only our own scripts: one reports a failed start, one goes on to the reader's language.
  expect(inline).toEqual(['src/app/layout.tsx', 'site/app/(entry)/page.tsx']);
});
