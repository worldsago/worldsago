import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { SCENE_ORDER, SCENES } from '../src/data/scenes';
import type { Quality } from '../src/data/quality';
import { firstLevel, LEVELS, Pace } from '../src/sim/gfx/pace';
import { openAt } from './open';

interface Device {
  use: Parameters<typeof test.use>[0];
  quality: Quality;
  limits: { time: number; triangles: number; calls: number };
}

/**
 * What a picture may cost with the quality a device begins with, its shadows included; the model
 * holds the same limits for the measurements.
 */
const DEVICES: Record<string, Device> = {
  computer: {
    use: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
    quality: 'high',
    limits: { time: 16.7, triangles: 2_000_000, calls: 2500 },
  },
  phone: {
    use: {
      viewport: { width: 390, height: 780 },
      deviceScaleFactor: 3,
      hasTouch: true,
      isMobile: true,
    },
    quality: 'medium',
    limits: { time: 8, triangles: 600_000, calls: 1000 },
  },
};

/** Views that differ in what they cost: from where, to where. */
const VIEWS: Record<string, number[][]> = {
  start: [
    [-26, 10, 32],
    [0, 2, 0],
  ],
  forest: [
    [60, 4, -20],
    [110, 3, -60],
  ],
  river: [
    [10, 3, 28],
    [40, 0, 60],
  ],
  waterfall: [
    [60, 10, -70],
    [150, 15, -190],
  ],
  'from above': [
    [-100, 60, 100],
    [0, 0, 0],
  ],
  storm: [
    [10, 3, 28],
    [40, 0, 60],
  ],
};

/** What each view of the scene that is open costs. */
const measure = (page: Page, quality: Quality) =>
  page.evaluate(
    async ([views, quality]) => {
      const { renderer, camera, controls, pace, draw, state, weather } = window.__dbg!;
      const gl = renderer.getContext();
      const { info } = renderer;
      pace.choose(quality);
      info.autoReset = false;
      const point = new Uint8Array(4);
      /** Waits until the graphics processor has drawn all it was told to. */
      const finish = () => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, point);
      };
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      const graphics = String(gl.getParameter(debug!.UNMASKED_RENDERER_WEBGL));
      // The first pictures of a page also pay for getting ready.
      for (let i = 0; i < 90; i++) await new Promise(requestAnimationFrame);
      const costs: Record<string, { time: number; triangles: number; calls: number }> = {};
      for (const [name, [from, to]] of Object.entries(views)) {
        camera.position.set(from[0], from[1], from[2]);
        controls.target.set(to[0], to[1], to[2]);
        state.weather = name === 'storm' ? 'storm' : 'fair';
        for (let i = 0; i < 200; i++) weather.update(0.1, state.weather);
        for (let i = 0; i < 30; i++) await new Promise(requestAnimationFrame);
        // Shadows and the mirror are not drawn every time, so eight pictures together.
        const PICTURES = 8;
        const times: number[] = [];
        for (let round = 0; round < 9; round++) {
          finish();
          info.reset();
          const start = performance.now();
          for (let i = 0; i < PICTURES; i++) draw();
          finish();
          times.push((performance.now() - start) / PICTURES);
        }
        costs[name] = {
          // What else runs on the computer only makes some rounds slower: the third fastest.
          time: times.sort((a, b) => a - b)[2],
          triangles: info.render.triangles / PICTURES,
          calls: info.render.calls / PICTURES,
        };
      }
      info.autoReset = true;
      return { graphics, costs };
    },
    [VIEWS, quality] as const,
  );

for (const [device, { use, quality, limits }] of Object.entries(DEVICES)) {
  test.describe(`On a ${device}`, () => {
    test.use(use);

    test('Cost of a picture', async ({ page }) => {
      test.setTimeout(240_000);
      const found: Awaited<ReturnType<typeof measure>> = { graphics: '', costs: {} };
      for (const scene of SCENE_ORDER) {
        await openAt(page, SCENES[scene].best);
        const { graphics, costs } = await measure(page, quality);
        found.graphics = graphics;
        for (const [view, cost] of Object.entries(costs)) found.costs[`${scene} ${view}`] = cost;
      }

      const costs = Object.entries(found.costs);
      const asMetrics = (name: string, cost: (typeof found.costs)[string], labels: object) => [
        { metric: `${name}.time`, value: +cost.time.toFixed(2), unit: 'ms', labels },
        { metric: `${name}.triangles`, value: Math.round(cost.triangles), labels },
        { metric: `${name}.calls`, value: Math.round(cost.calls), labels },
      ];
      const most = (what: 'time' | 'triangles' | 'calls') =>
        Math.max(...costs.map(([, cost]) => cost[what]));
      const worst = { time: most('time'), triangles: most('triangles'), calls: most('calls') };
      const measurements = [
        // The dearest of the views, which the model sets limits for, and each on its own.
        ...asMetrics('picture', worst, { device }),
        ...costs.flatMap(([view, cost]) =>
          asMetrics('view', cost, { device, view: view.replaceAll(' ', '-') }),
        ),
      ];
      console.log(`${device}, ${found.graphics}`);
      console.table(found.costs);
      const folder = process.env.RADICAL_METRICS_DIR;
      if (folder) {
        mkdirSync(folder, { recursive: true });
        const at = new Date().toISOString();
        const context = { graphics: found.graphics };
        const file = { format: 'radical-metrics', version: 1, source: 'playwright', at, context };
        writeFileSync(
          join(folder, `picture-${device}.json`),
          JSON.stringify({ ...file, measurements }, null, 2),
        );
      }

      // Without a graphics processor the time says nothing of the page.
      const drawnByProcessor = /SwiftShader|llvmpipe|software/i.test(found.graphics);
      for (const [view, { time, triangles, calls }] of costs) {
        expect.soft(triangles, `triangles, ${view}`).toBeLessThanOrEqual(limits.triangles);
        expect.soft(calls, `draw calls, ${view}`).toBeLessThanOrEqual(limits.calls);
        if (!drawnByProcessor)
          expect.soft(time, `milliseconds, ${view}`).toBeLessThanOrEqual(limits.time);
      }
    });
  });
}

test('Simpler picture on a slow device', () => {
  /** A device that needs `cost` milliseconds for each level, and at least `least` for a frame. */
  const run = (level: number, cost: number[], seconds: number, least = 16.7) => {
    const levels: number[] = [];
    const pace = new Pace(level, (chosen) => levels.push(LEVELS.indexOf(chosen)));
    for (let time = 0; time < seconds * 1000;) {
      const frame = Math.max(least, cost[pace.level]);
      pace.frame(frame);
      time += frame;
    }
    return { level: pace.level, levels };
  };
  const fast = [24, 12, 11, 8, 6, 5, 4, 3];
  const times = (factor: number) => fast.map((ms) => ms * factor);
  // Fast enough: nothing changes, and the level beyond what it finds on its own is left alone.
  expect(run(1, fast, 60).levels).toEqual([]);
  // A little too slow for the two best levels.
  expect(run(1, times(2), 8).level).toBe(3);
  // Much too slow: it is as simple as it has to be within three seconds.
  expect(run(1, times(4), 3).level).toBeGreaterThanOrEqual(5);
  expect(run(1, times(4), 30).levels.length).toBeLessThan(6);
  // Seconds for a frame are no pause of the page when there are more of them.
  expect(run(1, times(60), 20).level).toBe(LEVELS.length - 1);
  // It begins simply, and gets all the detail the device is good for.
  expect(run(3, fast, 60).level).toBe(1);
  // A level that was too slow is tried again only now and then.
  expect(run(1, [60, 30, 14, 12, 10, 8, 7, 6], 120).levels.length).toBeLessThan(9);
  // Where the device draws 30 frames in a second whatever they cost, nothing is taken away.
  expect(run(1, fast, 60, 33.3).level).toBe(1);

  // Where one frame in six misses its turn, there is no time to spare for more detail.
  const uneven = new Pace(3, () => {});
  for (let i = 0; i < 6000; i++) uneven.frame(i % 6 ? 16.7 : 33.4);
  expect(uneven.level).toBe(3);

  // A chosen quality stays, until the device is to find one again.
  const levels: number[] = [];
  const pace = new Pace(3, (chosen) => levels.push(LEVELS.indexOf(chosen)));
  pace.choose('highest');
  for (let i = 0; i < 100; i++) pace.frame(90);
  expect(levels).toEqual([0]);
  pace.choose(null);
  for (let i = 0; i < 100; i++) pace.frame(90);
  expect(levels[1]).toBe(3);
  expect(pace.level).toBe(LEVELS.length - 1);

  // What is known to be weak begins simply.
  expect(firstLevel(false, 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4)')).toBe(1);
  expect(firstLevel(false, 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Direct3D11)')).toBe(1);
  expect(firstLevel(false, 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)')).toBe(3);
  expect(firstLevel(true, 'Apple GPU')).toBe(3);
  expect(firstLevel(false, 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))')).toBe(7);
});
