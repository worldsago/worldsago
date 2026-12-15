// Traces every animal from its left side and writes outlines.ts in the folder of its species, in metres.
// Run it against the development server after a change of the bodies: node tools/outlines.js
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('@playwright/test');

const URL = process.env.URL ?? 'http://127.0.0.1:3000';
/** A time in each scene when all its species lived, in millions of years ago. */
const TIMES = [152, 66];
const SPECIES = join(__dirname, '../src/species');

/** The folder of each species, by its key in the list. */
const folders = Object.fromEntries(
  [
    ...readFileSync(join(SPECIES, 'index.ts'), 'utf8').matchAll(/import (\w+) from '\.\/(\w+)'/g),
  ].map(([, key, folder]) => [key, folder]),
);

/** Runs in the page: the outline of the animal as points [along, up], the nose at the left. */
function trace(index) {
  const animal = window.__dbg.dinos[index];
  const { creature, root } = animal;
  const scale = animal.scale;
  Object.assign(creature, { x: 0, z: 0, heading: 0, action: 'idle', speed: 0 });
  animal.world = { ...animal.world, heightAt: () => 0 };
  for (let i = 0; i < 400; i++) {
    Object.assign(creature, { x: 0, z: 0, heading: 0, action: 'idle', speed: 0 });
    animal.update(1 / 60, false);
  }
  root.updateMatrixWorld(true);

  const step = animal.sp.len * scale * (1 / 700);
  const triangles = [];
  // The animal may still be settling onto the flat ground: its lowest point is the ground.
  let [left, right, top, low] = [Infinity, -Infinity, -Infinity, Infinity];
  const v = root.position.clone();
  root.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.visible) return;
    mesh.skeleton?.update();
    const { position } = mesh.geometry.attributes;
    const at = [];
    for (let i = 0; i < position.count; i++) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      const [along, up] = [-v.z, v.y];
      at.push([along, up]);
      left = Math.min(left, along);
      right = Math.max(right, along);
      top = Math.max(top, up);
      low = Math.min(low, up);
    }
    const order = mesh.geometry.index?.array ?? at.map((_, i) => i);
    for (let i = 0; i < order.length; i += 3)
      triangles.push([at[order[i]], at[order[i + 1]], at[order[i + 2]]]);
  });

  const margin = 4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((right - left) / step) + 2 * margin;
  canvas.height = Math.ceil((top - low) / step) + 2 * margin;
  const context = canvas.getContext('2d');
  const x = (along) => (along - left) / step + margin;
  const y = (up) => (top - up) / step + margin;
  context.lineWidth = 1;
  context.lineJoin = 'round';
  for (const [a, b, c] of triangles) {
    context.beginPath();
    context.moveTo(x(a[0]), y(a[1]));
    context.lineTo(x(b[0]), y(b[1]));
    context.lineTo(x(c[0]), y(c[1]));
    context.closePath();
    context.fill();
    context.stroke();
  }
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  const full = (i, j) =>
    i >= 0 && j >= 0 && i < width && j < height && data[(j * width + i) * 4 + 3] > 127;

  // The hind leg, a little above its foot.
  const row = Math.round(y(low) - 0.15 * animal.sp.hip * scale * (1 / step));
  let hind = width - 1;
  while (hind > 0 && !full(hind, row)) hind--;
  let shin = hind;
  while (shin > 0 && full(shin, row)) shin--;

  // Round the edges of the filled squares, the animal always on the right hand. The squares are
  // scanned for every loop; the longest is the outside, the others the gaps between the legs.
  const next = new Map();
  const key = (i, j) => j * (width + 1) + i;
  const edge = (a, b) => next.set(key(...a), [...(next.get(key(...a)) ?? []), b]);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      if (!full(i, j)) continue;
      if (!full(i, j - 1)) edge([i, j], [i + 1, j]);
      if (!full(i + 1, j)) edge([i + 1, j], [i + 1, j + 1]);
      if (!full(i, j + 1)) edge([i + 1, j + 1], [i, j + 1]);
      if (!full(i - 1, j)) edge([i, j + 1], [i, j]);
    }
  const loops = [];
  for (const [from, ends] of next)
    while (ends.length) {
      const loop = [];
      let at = from;
      while (next.get(at)?.length) {
        const to = next.get(at).pop();
        loop.push(to);
        at = key(...to);
      }
      loops.push(loop);
    }

  const simplify = (points, slack) => {
    if (points.length < 3) return points;
    const [a, b] = [points[0], points[points.length - 1]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let [far, most] = [0, 0];
    points.forEach((p, i) => {
      const off = length
        ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / length
        : Math.hypot(p[0] - a[0], p[1] - a[1]);
      if (off > most) [far, most] = [i, off];
    });
    if (most <= slack) return [a, b];
    return [
      ...simplify(points.slice(0, far + 1), slack).slice(0, -1),
      ...simplify(points.slice(far), slack),
    ];
  };
  return {
    length: right - left,
    height: top - low,
    hip: ((hind + shin) / 2 - margin) * step,
    loops: loops
      .filter((loop) => loop.length > 120)
      .map((loop) =>
        simplify([...loop, loop[0]], 1.1)
          .slice(0, -1)
          .map(([i, j]) => [(i - margin) * step, (j - margin) * step - (top - low)]),
      ),
  };
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const outlines = {};
  for (const time of TIMES) {
    await page.goto(`${URL}/#${time}`);
    await page.reload();
    await page.waitForFunction(() => window.__dbg && !document.querySelector('#load'), null, {
      timeout: 60_000,
    });
    const animals = await page.evaluate(() =>
      window.__dbg.dinos.map(({ key, juvenile }) => ({ key, juvenile })),
    );
    for (const [index, { key, juvenile }] of animals.entries()) {
      const age = juvenile ? 'young' : 'adult';
      const known = (outlines[key] ??= {});
      if (known[age]) continue;
      const { loops, ...size } = await page.evaluate(trace, index);
      const path = loops
        .map((loop) => `M${loop.map((p) => p.map((n) => +n.toFixed(2)).join(' ')).join('L')}Z`)
        .join('');
      const [length, height, hip] = [size.length, size.height, size.hip].map((n) => +n.toFixed(2));
      known[age] = { length, height, hip, path };
      console.log(folders[key], age, length, height, hip, path.length);
    }
  }
  await browser.close();

  for (const [key, ages] of Object.entries(outlines)) {
    const lines = ['adult', 'young'].flatMap((age) => {
      if (!ages[age]) return [];
      const { path, ...size } = ages[age];
      const sizes = Object.entries(size).map(([name, metres]) => `    ${name}: ${metres},\n`);
      return `  ${age}: {\n${sizes.join('')}    path: '${path}',\n  },\n`;
    });
    writeFileSync(
      join(SPECIES, folders[key], 'outlines.ts'),
      `import type { Outlines } from '../species';

// Written by tools/outlines.js.
export const outlines: Outlines = {
${lines.join('')}};
`,
    );
  }
})();
