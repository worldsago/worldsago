import * as THREE from 'three';
import { createRandom } from './random';

type Context = CanvasRenderingContext2D;
export type Draw = (x: Context, w: number, h: number) => void;

const random = createRandom(23);
/** A number from a to b. */
export const R = (a: number, b: number) => a + random() * (b - a);
export const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

function drawn(w: number, h: number, draw: Draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const x = canvas.getContext('2d', { willReadFrequently: true })!;
  draw(x, w, h);
  return x;
}

export function canvasTex(
  w: number,
  h: number,
  draw: Draw,
  { repeat = 1, srgb = true } = {},
): THREE.Texture {
  const t = new THREE.CanvasTexture(drawn(w, h, draw).canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
}

/** How much of a point a leaf has to cover to be there, see Nursery.leaves(). */
export const COVER = 0.42;

/**
 * A picture of leaves with nothing round them. What is not leaf gets the mean colour of the
 * leaves: a canvas keeps it black, which would show as a dark edge, and far away as a black tree.
 * Its smaller copies are made here, so that a tree keeps as many leaves from afar as it has near.
 */
export function leafTex(w: number, h: number, draw: Draw) {
  const { data } = drawn(w, h, draw).getImageData(0, 0, w, h);
  const mean = [0, 0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    for (let k = 0; k < 3; k++) mean[k] += data[i + k] * data[i + 3];
    mean[3] += data[i + 3];
  }
  for (let i = 0; i < data.length; i += 4)
    for (let k = 0; k < 3; k++) {
      const solid = data[i + 3] / 255;
      data[i + k] = data[i + k] * solid + (mean[k] / mean[3]) * (1 - solid);
    }
  const covered = (alpha: ArrayLike<number>, step: number, from: number, more = 1) => {
    let n = 0;
    for (let i = from; i < alpha.length; i += step) if (alpha[i] * more >= COVER * 255) n++;
    return n / (alpha.length / step);
  };
  const wanted = covered(data, 4, 3);
  const levels = [{ data: new Uint8Array(data.buffer), width: w, height: h }];
  let plain = { data: Float32Array.from(data), width: w, height: h };
  while (plain.width > 1 || plain.height > 1) {
    const [pw, ph] = [plain.width, plain.height];
    const [width, height] = [Math.max(1, pw >> 1), Math.max(1, ph >> 1)];
    const smaller = new Float32Array(width * height * 4);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++)
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ]) {
          const from = 4 * (Math.min(ph - 1, 2 * j + b) * pw + Math.min(pw - 1, 2 * i + a));
          for (let k = 0; k < 4; k++) smaller[4 * (j * width + i) + k] += plain.data[from + k] / 4;
        }
    plain = { data: smaller, width, height };
    let [least, most] = [0.2, 5];
    for (let k = 0; k < 12; k++) {
      const middle = (least + most) / 2;
      if (covered(smaller, 4, 3, middle) < wanted) least = middle;
      else most = middle;
    }
    const level = Uint8Array.from(smaller, (v, i) =>
      Math.min(255, Math.round(i % 4 === 3 ? v * least : v)),
    );
    levels.push({ data: level, width, height });
  }
  const t = new THREE.DataTexture(levels[0].data, w, h);
  t.mipmaps = levels as unknown as typeof t.mipmaps;
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = true;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = false;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** One leaf from its stalk at 0, 0 along x: two halves that take the light unlike, and veins. */
function leaf(x: Context, length: number, wide: number, hue: number, light: number, veins = 5) {
  for (const side of [-1, 1]) {
    x.fillStyle = hsl(hue + R(-4, 4), R(34, 46), light + side * 2.5);
    x.beginPath();
    x.moveTo(0, 0);
    x.bezierCurveTo(length * 0.25, side * wide, length * 0.7, side * wide * 0.85, length, 0);
    x.closePath();
    x.fill();
  }
  x.strokeStyle = hsl(hue - 6, 34, light + 13, 0.55);
  x.lineWidth = Math.max(0.7, length * 0.02);
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(length * 0.96, 0);
  for (let i = 1; i <= veins; i++) {
    const t = i / (veins + 1);
    for (const side of [-1, 1]) {
      x.moveTo(length * t * 0.85, 0);
      x.lineTo(length * (t * 0.85 + 0.14), side * wide * 0.55 * Math.sin(Math.PI * t ** 0.8));
    }
  }
  x.stroke();
}

/**
 * What lies on the ground, and the same as heights: what lies on top is higher. Under a forest it
 * is leaves and twigs on dark soil; in the open, pale clay with cracks, crumbs and a few needles.
 */
function groundOf(floor: 'leaves' | 'soil', size: number) {
  const open = floor === 'soil';
  const colour = drawn(size, size, (x) => {
    x.fillStyle = open ? '#6b5646' : '#4d4232';
    x.fillRect(0, 0, size, size);
  });
  const height = drawn(size, size, (x) => {
    x.fillStyle = '#404040';
    x.fillRect(0, 0, size, size);
  });
  const k = size / 1024;
  /** Draws on both, again over each edge it is near to, so that the tile meets itself. */
  const put = (reach: number, draw: (x: Context, isHeight: boolean) => void) => {
    const [px, py] = [R(0, size), R(0, size)];
    const turn = R(0, 2 * Math.PI);
    const near = (p: number) => [
      0,
      ...(p < reach ? [size] : []),
      ...(p > size - reach ? [-size] : []),
    ];
    const state = R(0, 1);
    for (const dx of near(px))
      for (const dy of near(py))
        for (const x of [colour, height]) {
          x.save();
          x.translate(px + dx, py + dy);
          x.rotate(turn);
          draw(x, x === height);
          x.restore();
        }
    return state;
  };
  const disc = (r: number, rgb: string, grey: string) =>
    put(r, (x, isHeight) => {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, (isHeight ? grey : rgb).replace('A', '1'));
      g.addColorStop(1, (isHeight ? grey : rgb).replace('A', '0'));
      x.fillStyle = g;
      x.beginPath();
      x.arc(0, 0, r, 0, 7);
      x.fill();
    });
  // Soil in lumps, crumbs, and moss between them.
  for (let i = 0; i < 260; i++)
    disc(
      R(20, 90) * k,
      open
        ? `hsla(${R(16, 32)},${R(16, 28)}%,${R(28, 42)}%,A)`
        : `hsla(${R(26, 38)},${R(14, 26)}%,${R(14, 30)}%,A)`,
      `rgba(${i % 2 ? '95,95,95' : '30,30,30'},A)`,
    );
  for (let i = 0; i < 3200; i++) {
    const [r, light] = [R(1, 4.5) * k, open ? R(26, 52) : R(16, 40)];
    disc(r, `hsla(${R(24, 40)},${R(10, 24)}%,${light}%,A)`, `rgba(120,120,120,A)`);
  }
  for (let i = 0; i < (open ? 24 : 110); i++) {
    const r = R(14, 46) * k;
    disc(r, `hsla(${R(74, 96)},${R(26, 40)}%,${R(18, 27)}%,A)`, 'rgba(96,96,96,A)');
  }
  if (open) {
    // Cracks where the clay has dried, each with its side branches.
    for (let i = 0; i < 420; i++) {
      const l = R(16, 60) * k;
      const bends = [R(-0.3, 0.3), R(-0.3, 0.3), R(-0.9, 0.9), R(-0.9, 0.9)];
      put(l * 1.5, (x, isHeight) => {
        x.strokeStyle = isHeight ? 'rgba(10,10,10,.8)' : 'rgba(38,26,20,.5)';
        x.lineWidth = 1.5 * k;
        x.beginPath();
        x.moveTo(-l, 0);
        x.lineTo(-l * 0.3, l * bends[0]);
        x.lineTo(l * 0.3, l * bends[1]);
        x.lineTo(l, 0);
        x.moveTo(-l * 0.3, l * bends[0]);
        x.lineTo(0, l * bends[2]);
        x.moveTo(l * 0.3, l * bends[1]);
        x.lineTo(l * 0.6, l * bends[3]);
        x.stroke();
      });
    }
  }
  // Old needles, twigs, and leaves, the newest on top.
  for (let i = 0; i < (open ? 900 : 2600); i++) {
    const [l, light] = [R(5, 13) * k, R(20, 44)];
    const colourOf = hsl(R(22, 40), R(22, 42), light);
    put(l, (x, isHeight) => {
      x.strokeStyle = isHeight ? 'rgb(130,130,130)' : colourOf;
      x.lineWidth = 1.1 * k;
      x.beginPath();
      x.moveTo(-l / 2, 0);
      x.lineTo(l / 2, 0);
      x.stroke();
    });
  }
  for (let i = 0; i < (open ? 0 : 1500); i++) {
    const [l, hue, light] = [R(9, 25) * k, random() < 0.2 ? R(52, 74) : R(22, 42), R(17, 41)];
    const wide = l * R(0.22, 0.36);
    const top = 90 + (i / 1500) * 130;
    const sat = R(20, 42);
    put(l * 1.3, (x, isHeight) => {
      if (!isHeight) {
        // The shade it throws on those below.
        x.fillStyle = 'rgba(10,7,4,.34)';
        x.beginPath();
        x.ellipse(1.6 * k, 2 * k, l * 0.54, wide * 0.66, 0, 0, 7);
        x.fill();
      }
      for (const side of [-1, 1]) {
        const tone = top + side * 14;
        x.fillStyle = isHeight ? `rgb(${tone},${tone},${tone})` : hsl(hue, sat, light + side * 2.6);
        x.beginPath();
        x.moveTo(-l / 2, 0);
        x.quadraticCurveTo(-l * 0.05, side * wide * 1.25, l / 2, 0);
        x.closePath();
        x.fill();
      }
      x.strokeStyle = isHeight
        ? `rgb(${top - 30},${top - 30},${top - 30})`
        : hsl(hue, sat, light + 9, 0.6);
      x.lineWidth = 0.9 * k;
      x.beginPath();
      x.moveTo(-l / 2, 0);
      x.lineTo(l / 2, 0);
      x.stroke();
    });
  }
  for (let i = 0; i < (open ? 22 : 130); i++) {
    const [l, w, light] = [R(24, 90) * k, R(1.6, 4.4) * k, R(15, 27)];
    const bend = R(-0.2, 0.2) * l;
    put(l, (x, isHeight) => {
      x.lineCap = 'round';
      for (const [wide, rgb, grey] of [
        [w * 1.9, 'rgba(8,6,4,.35)', 'rgb(120,120,120)'],
        [w, hsl(27, 24, light), 'rgb(225,225,225)'],
        [w * 0.35, hsl(30, 22, light + 14), 'rgb(250,250,250)'],
      ] as [number, string, string][]) {
        x.strokeStyle = isHeight ? grey : rgb;
        x.lineWidth = wide;
        x.beginPath();
        x.moveTo(-l / 2, 0);
        x.quadraticCurveTo(0, bend, l / 2, 0);
        x.stroke();
      }
    });
  }
  return [colour, height, slopesOf(height, 2.6 * k)].map((x, i) => {
    const t = new THREE.CanvasTexture(x.canvas);
    if (!i) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(112, 112);
    t.anisotropy = i ? 4 : 8;
    return t;
  });
}

/** Heights turned into the normals of their surface; the picture meets itself at its edges. */
function slopesOf(heights: Context, steep: number) {
  const { width: w, height: h } = heights.canvas;
  const { data } = heights.getImageData(0, 0, w, h);
  const at = (i: number, j: number) => data[4 * (((j + h) % h) * w + ((i + w) % w))] / 255;
  return drawn(w, h, (x) => {
    const image = x.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const dx = (at(i - 1, j) - at(i + 1, j)) * steep;
        const dy = (at(i, j + 1) - at(i, j - 1)) * steep;
        const l = 127 / Math.hypot(dx, dy, 1);
        image.data.set([dx * l + 128, dy * l + 128, l + 128, 255], 4 * (j * w + i));
      }
    x.putImageData(image, 0, 0);
  });
}

/** Feathery side twigs on both sides of a stalk from the foot of the picture to its top. */
const spray: Draw = (x, w, h) => {
  const needles = (length: number, reach: number, tone: number) => {
    const count = Math.round(length / (h * 0.0105));
    const hue = R(84, 106);
    for (let k = 1; k <= count; k++) {
      const t = k / count;
      const l = reach * Math.sin(Math.PI * Math.min(1, 0.3 + t * 0.66)) + 2;
      for (const side of [-1, 1]) {
        // Darker at the stalk, so that each row shows.
        const g = x.createLinearGradient(length * t, 0, length * t + l * 0.4, side * l);
        const light = tone + R(-5, 5) + 7 * t;
        g.addColorStop(0, hsl(hue, 30, light * 0.6));
        g.addColorStop(1, hsl(hue + R(-6, 6), R(28, 42), light + 5));
        x.strokeStyle = g;
        x.lineWidth = h * 0.0062;
        x.beginPath();
        x.moveTo(length * t, 0);
        x.lineTo(length * t + l * 0.4, side * l);
        x.stroke();
      }
    }
  };
  x.lineCap = 'round';
  x.translate(w / 2, h);
  x.rotate(-Math.PI / 2);
  const twigs = 13;
  for (const under of [true, false])
    for (let i = 0; i < twigs; i++) {
      const t = (i + (under ? 0.5 : 0)) / twigs;
      const l = w * 0.49 * Math.sin(Math.PI * Math.min(1, 0.2 + 0.82 * t)) * R(0.72, 1);
      for (const side of [-1, 1]) {
        if (under && random() < 0.45) continue;
        x.save();
        x.translate(h * (0.03 + 0.88 * t + R(-0.012, 0.012)), 0);
        x.rotate(side * R(0.78, 1.12) * (1 - 0.35 * t));
        x.strokeStyle = hsl(30, 24, under ? 15 : 23);
        x.lineWidth = h * 0.0055;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(l, 0);
        x.stroke();
        needles(l, h * 0.027, under ? R(13, 18) : R(22, 32));
        x.restore();
      }
    }
  x.strokeStyle = hsl(26, 26, 20);
  x.lineWidth = h * 0.011;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(h * 0.95, 0);
  x.stroke();
  x.save();
  x.translate(h * 0.86, 0);
  needles(h * 0.12, h * 0.028, 32);
  x.restore();
};

/** Twigs with leaves, those that lie deeper darker. */
export const leafyTwigs: Draw = (x, w, h) => {
  for (const [count, reach, dark] of [
    [10, 0.47, 0.5],
    [10, 0.44, 0.75],
    [9, 0.36, 1],
  ])
    for (let i = 0; i < count; i++) {
      const l = w * reach * R(0.72, 1);
      x.save();
      x.translate(w / 2, h / 2);
      x.rotate((i / count) * 2 * Math.PI + R(-0.35, 0.35));
      x.strokeStyle = hsl(32, 24, 24 * dark);
      x.lineWidth = w * 0.005;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(l * 0.5, l * 0.1, l, 0);
      x.stroke();
      const leaves = 15;
      for (let k = 0; k < leaves; k++) {
        const t = 0.1 + (k / leaves) * 0.9;
        x.save();
        x.translate(l * t, l * 0.2 * t * (1 - t));
        x.rotate((k % 2 ? 1 : -1) * R(0.4, 1.2) * (1 - 0.6 * t));
        const size = w * R(0.052, 0.086);
        leaf(x, size, size * R(0.32, 0.46), R(74, 102), R(21, 37) * dark, 4);
        x.restore();
      }
      x.restore();
    }
};

const frond: Draw = (x, w, h) => {
  const pinnae = 34;
  for (let i = 0; i < pinnae; i++) {
    const t = i / pinnae;
    const shape = Math.sin(Math.PI * Math.min(1, (1 - t) * 1.1 + 0.02)) * (0.5 + 0.5 * (1 - t));
    for (const side of [-1, 1]) {
      const l = h * 0.49 * Math.min(1, shape * 1.15) * R(0.9, 1.02);
      x.save();
      x.translate(w * (0.02 + 0.96 * t + R(-0.003, 0.003)), h / 2);
      x.rotate(side * (1.25 - 0.45 * t + R(-0.05, 0.05)));
      const light = R(22, 32) + 5 * t;
      const hue = R(80, 100);
      // Each of its own leaflets, darker towards the stalk.
      const leaflets = 13;
      const wide = Math.max(3, l * 0.17);
      for (let k = 0; k < leaflets; k++) {
        const a = k / leaflets;
        const r = wide * (1 - a * 0.8);
        for (const edge of [-1, 1]) {
          const shade = light * (0.62 + 0.45 * a) + R(-2.5, 2.5) + (edge * side < 0 ? 2.5 : -1.5);
          x.fillStyle = hsl(hue + R(-5, 5), R(32, 46), shade);
          x.beginPath();
          x.moveTo(l * a, 0);
          x.quadraticCurveTo(l * a + r * 0.1, edge * r * 0.9, l * a + r * 0.62, edge * r);
          x.quadraticCurveTo(
            l * (a + 1.15 / leaflets),
            edge * r * 0.55,
            l * (a + 0.95 / leaflets),
            0,
          );
          x.closePath();
          x.fill();
        }
      }
      x.strokeStyle = hsl(74, 32, light + 8, 0.7);
      x.lineWidth = Math.max(1, w * 0.0013);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(l * 0.97, 0);
      x.stroke();
      x.restore();
    }
  }
  x.strokeStyle = hsl(56, 28, 24);
  x.lineWidth = h * 0.022;
  x.beginPath();
  x.moveTo(0, h / 2);
  x.lineTo(w, h / 2);
  x.stroke();
};

export const fan: Draw = (x, w, h) => {
  x.translate(w / 2, h * 0.99);
  x.strokeStyle = hsl(72, 30, 30);
  x.lineWidth = w * 0.03;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -h * 0.35);
  x.stroke();
  x.translate(0, -h * 0.33);
  const blades = 40;
  for (let i = 0; i < blades; i++) {
    const t = i / (blades - 1);
    const a = -Math.PI * (1.16 - 1.32 * t);
    const l = h * (0.44 + 0.2 * Math.sin(Math.PI * t)) * R(0.94, 1.02);
    x.save();
    x.rotate(a);
    for (const side of [-1, 1]) {
      x.fillStyle = hsl(R(82, 96), R(32, 42), 31 + side * 4 + R(-3, 3));
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(l * 0.62, side * w * 0.017);
      x.lineTo(l, 0);
      x.closePath();
      x.fill();
    }
    x.restore();
  }
};

/** Boughs of an araucaria: thick green ropes of scales, side by side. */
export const scalyTwigs: Draw = (x, w, h) => {
  x.lineCap = 'round';
  x.translate(w / 2, h);
  x.rotate(-Math.PI / 2);
  const rope = (length: number, thick: number, light: number) => {
    const scales = Math.round(length / (thick * 0.32));
    for (let i = 0; i < scales; i++) {
      const t = i / scales;
      for (const side of [-1, 1]) {
        x.strokeStyle = hsl(R(88, 112), R(24, 36), light + R(-5, 7) + 5 * t);
        x.lineWidth = thick * 0.3;
        x.beginPath();
        x.moveTo(length * t, 0);
        x.lineTo(length * t + thick * 0.5, side * thick * 0.55 * (1 - 0.3 * t));
        x.stroke();
      }
    }
  };
  const boughs = 11;
  for (let i = 0; i < boughs; i++) {
    const t = i / boughs;
    const l = w * 0.46 * Math.sin(Math.PI * Math.min(1, 0.25 + 0.72 * t)) * R(0.85, 1.05);
    for (const side of [-1, 1]) {
      x.save();
      x.translate(h * (0.08 + 0.82 * t), 0);
      x.rotate(side * R(0.75, 1.05) * (1 - 0.3 * t));
      rope(l, h * 0.036, R(15, 29));
      x.restore();
    }
  }
  rope(h * 0.96, h * 0.034, 20);
};

/** Short shoots of a ginkgo with their fans, notched in the middle; those that lie deeper darker. */
export const ginkgoTwigs: Draw = (x, w, h) => {
  for (const [count, reach, dark] of [
    [10, 0.46, 0.5],
    [10, 0.43, 0.76],
    [9, 0.34, 1],
  ])
    for (let i = 0; i < count; i++) {
      const l = w * reach * R(0.72, 1);
      x.save();
      x.translate(w / 2, h / 2);
      x.rotate((i / count) * 2 * Math.PI + R(-0.35, 0.35));
      x.strokeStyle = hsl(34, 18, 28 * dark);
      x.lineWidth = w * 0.006;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(l, 0);
      x.stroke();
      for (let k = 0; k < 14; k++) {
        x.save();
        x.translate(l * (0.12 + (k / 14) * 0.88), 0);
        x.rotate((k % 2 ? 1 : -1) * R(0.3, 1.5));
        const r = w * R(0.034, 0.054);
        const light = R(25, 40) * dark;
        const hue = R(68, 88);
        for (const side of [-1, 1]) {
          const g = x.createRadialGradient(r * 0.5, 0, 0, r * 0.5, 0, r);
          g.addColorStop(0, hsl(hue, 34, light * 0.72));
          g.addColorStop(1, hsl(hue, 44, light + side * 2 + 3));
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(0, 0);
          x.lineTo(r * 0.5, 0);
          x.arc(r * 0.5, 0, r, side * 0.1, side * 1.15, side < 0);
          x.closePath();
          x.fill();
        }
        x.restore();
      }
      x.restore();
    }
};

/** A leaf of a cycad: stiff narrow leaflets, all of one kind, on both sides of a stalk. */
export const stiffFrond: Draw = (x, w, h) => {
  const leaflets = 44;
  for (let i = 0; i < leaflets; i++) {
    const t = i / leaflets;
    const l = h * 0.5 * Math.min(1, 1.25 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.86 * t)));
    for (const side of [-1, 1]) {
      x.strokeStyle = hsl(R(82, 100), R(28, 40), R(25, 36));
      x.lineWidth = w * 0.0125;
      x.beginPath();
      x.moveTo(w * (0.03 + 0.93 * t), h / 2);
      x.lineTo(w * (0.03 + 0.93 * t) + l * 0.45, h / 2 + side * l);
      x.stroke();
    }
  }
  x.strokeStyle = hsl(60, 30, 34);
  x.lineWidth = h * 0.05;
  x.beginPath();
  x.moveTo(0, h / 2);
  x.lineTo(w * 0.97, h / 2);
  x.stroke();
};

/** The twigs round a joint of a horsetail, side by side round its skirt. */
const twigs: Draw = (x, w, h) => {
  for (let i = 0; i < 22; i++) {
    const at = ((i + 0.5) / 22) * w;
    x.strokeStyle = hsl(R(84, 100), R(28, 40), R(27, 40));
    x.lineWidth = w * 0.017;
    x.beginPath();
    x.moveTo(at, h);
    x.lineTo(at + R(-3, 3), h * R(0.02, 0.2));
    x.stroke();
  }
};

/** Plates of bark with deep cracks between them, as colours or as heights. */
const bark =
  (isHeight: boolean): Draw =>
  (x, w, h) => {
    const random = createRandom(5);
    const r = (a: number, b: number) => a + random() * (b - a);
    x.fillStyle = isHeight ? '#777' : '#6a5544';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      const [px, py, l, wide, tone] = [r(0, w), r(0, h), r(h * 0.1, h * 0.42), r(2, 8), r(0, 1)];
      for (const dx of [-w, 0, w])
        for (const dy of [-h, 0, h]) {
          const grey = 30 + tone * 200;
          x.strokeStyle = isHeight
            ? `rgba(${grey},${grey},${grey},.75)`
            : hsl(24 + 10 * tone, 18 + 8 * (1 - tone), 12 + 34 * tone, 0.6);
          x.lineWidth = wide * (tone < 0.3 ? 0.6 : 1);
          x.beginPath();
          x.moveTo(px + dx, py + dy);
          x.bezierCurveTo(
            px + dx + wide,
            py + dy + l * 0.3,
            px + dx - wide,
            py + dy + l * 0.7,
            px + dx + wide * 0.4,
            py + dy + l,
          );
          x.stroke();
        }
    }
  };

/** Beds of sandstone and mudstone, with cracks. */
const beds: Draw = (x, w, h) => {
  let y = 0;
  while (y < h) {
    const t = R(6, 40);
    x.fillStyle = hsl(R(28, 40), R(8, 18), R(48, 64));
    x.fillRect(0, y, w, t);
    y += t;
  }
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,240,220'},${R(0.03, 0.12)})`;
    x.fillRect(R(0, w), R(0, h), R(1, 4), R(1, 3));
  }
  for (let i = 0; i < 70; i++) {
    let [px, py] = [R(0, w), R(0, h)];
    x.strokeStyle = `rgba(20,12,6,${R(0.25, 0.6)})`;
    x.lineWidth = R(1, 2.5);
    x.beginPath();
    x.moveTo(px, py);
    for (let k = 0; k < 8; k++) {
      px += R(-6, 6);
      py += R(6, 16);
      x.lineTo(px, py);
    }
    x.stroke();
  }
};

/** The slopes of small waves, as the normals of a surface. */
const ripples: Draw = (x, w, h) => {
  const id = x.createImageData(w, h);
  const H = new Float32Array(w * h);
  const waves = Array.from({ length: 34 }, () => {
    const [a, b] = [1, 1].map(() => Math.round(R(1, 11)) * (random() < 0.5 ? -1 : 1));
    return [a, b, R(0, 7), R(0.4, 1) / Math.hypot(a, b) ** 0.8];
  });
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let s = 0;
      for (const [a, b, p, m] of waves)
        s += m * Math.sin(((a * i) / w + (b * j) / h) * Math.PI * 2 + p);
      H[j * w + i] = s;
    }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const dx = H[j * w + ((i + 1) % w)] - H[j * w + ((i + w - 1) % w)];
      const dy = H[((j + 1) % h) * w + i] - H[((j + h - 1) % h) * w + i];
      const [nx, ny] = [-dx * 4, -dy * 4];
      const l = Math.hypot(nx, ny, 1);
      const k = (j * w + i) * 4;
      id.data.set([(nx / l) * 127 + 128, (ny / l) * 127 + 128, 127 / l + 128, 255], k);
    }
  x.putImageData(id, 0, 0);
};

/** Draws the textures of the world. Runs in the browser only. */
export function createTextures({ fine }: { fine: boolean }, floor: 'leaves' | 'soil') {
  const k = fine ? 1 : 0.5;
  const [groundTex, groundBump, groundNormal] = groundOf(floor, 2048 * k);
  return {
    groundTex,
    groundBump,
    groundNormal,
    frondTex: leafTex(1024 * k, 256 * k, frond),
    needleTex: leafTex(1024 * k, 1024 * k, spray),
    twigTex: leafTex(256, 64, twigs),
    barkTex: canvasTex(256, 512, bark(false)),
    barkBump: canvasTex(256, 512, bark(true), { srgb: false }),
    rockTex: canvasTex(512, 512, beds),
    waterNorm: canvasTex(256, 256, ripples, { srgb: false }),
  };
}
export type Textures = ReturnType<typeof createTextures>;
