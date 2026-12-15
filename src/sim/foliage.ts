import * as THREE from 'three';

/** Puts pieces together into one, with their own normals and, if any has them, shades. */
export function join(pieces: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  const shaded = pieces.some(({ attributes }) => attributes.color);
  for (const { attributes, index: corners } of pieces) {
    const from = position.length / 3;
    const { count } = attributes.position;
    for (let i = 0; i < count; i++) {
      position.push(...triple(attributes.position, i));
      normal.push(...triple(attributes.normal, i));
      uv.push(attributes.uv.getX(i), attributes.uv.getY(i));
      if (shaded) color.push(...(attributes.color ? triple(attributes.color, i) : [1, 1, 1]));
    }
    if (corners) for (let i = 0; i < corners.count; i++) index.push(corners.getX(i) + from);
    else for (let i = 0; i < count; i++) index.push(i + from);
  }
  const all = new THREE.BufferGeometry();
  all.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  all.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  all.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (shaded) all.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  all.setIndex(index);
  return all;
}

type Attribute = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
const triple = (a: Attribute, i: number) => [a.getX(i), a.getY(i), a.getZ(i)];

/**
 * Lights leaves as the one round body they make up together, not as the flat cards they are: their
 * normals point away from `middle`, and those deep inside are darker. `size` is half of its extent.
 */
export function rounded(
  leaves: THREE.BufferGeometry,
  middle: THREE.Vector3,
  size: THREE.Vector3,
  { up = 0.35, dark = 0.4 } = {},
) {
  const { position, normal } = leaves.attributes;
  const color = new Float32Array(position.count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).sub(middle).divide(size);
    const shade = dark + (1 - dark) * THREE.MathUtils.smoothstep(p.length() + 0.25 * p.y, 0.25, 1);
    color.fill(shade, 3 * i, 3 * i + 3);
    p.divide(size).normalize();
    p.y += up;
    p.normalize();
    normal.setXYZ(i, p.x, p.y, p.z);
  }
  leaves.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return leaves;
}

/** A branch with its leaves: a card from its foot along z, that hangs and folds down at the sides. */
function branch(width: number, length: number, hang: number, steps: number, fold = 0.25) {
  const card = new THREE.PlaneGeometry(width, length, fold ? 2 : 1, steps);
  card.translate(0, length / 2, 0);
  card.rotateX(Math.PI / 2);
  const { position } = card.attributes;
  for (let i = 0; i < position.count; i++) {
    const along = position.getZ(i) / length;
    const aside = Math.abs(position.getX(i));
    position.setY(i, -hang * length * along * along - fold * aside);
  }
  return card;
}

/** A cone of feathery branches, as of Metasequoia and Glyptostrobus. */
export function conifer(rnd: () => number, fine: boolean) {
  const trunk = new THREE.CylinderGeometry(0.05, 0.42, 22, fine ? 10 : 5, fine ? 6 : 1, true);
  trunk.translate(0, 11, 0);
  if (fine) {
    // Wider and fluted at the foot, like trees of wet ground.
    const { position } = trunk.attributes;
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = triple(position, i);
      const foot = Math.exp(-y * 0.55);
      const wide = 1 + foot * (0.8 + 0.45 * Math.sin(Math.atan2(z, x) * 5));
      position.setXYZ(i, x * wide, y, z * wide);
    }
    trunk.computeVertexNormals();
  }
  const leaves: THREE.BufferGeometry[] = [];
  const rows = fine ? 38 : 18;
  const round = fine ? 8 : 6;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const reach = 3.7 * (1 - t) ** 0.8 + 0.5;
    for (let k = 0; k < round; k++) {
      const length = reach * (0.6 + 0.6 * rnd());
      const wide = Math.max(length * (fine ? 0.72 : 0.9), 0.9);
      const card = branch(wide, length, 0.2 + 0.14 * rnd(), fine ? 3 : 1, fine ? 0.4 : 0);
      // Turned about its own stalk, so that the tree is as full from the side as from above.
      card.rotateZ((k % 2 ? 1 : -1) * (fine ? 0.35 + 0.3 * rnd() : 0.75));
      // Low branches hang, high ones reach up.
      card.rotateX(0.22 - 0.95 * t ** 1.5 + 0.2 * (rnd() - 0.5));
      card.rotateY(((k + rnd() * 0.5) / round) * 2 * Math.PI + i * 2.4);
      card.translate(0, 2.4 + 18.6 * t + 0.35 * rnd(), 0);
      // From afar nobody misses one in eight.
      if (fine || (i * round + k) % 8) leaves.push(card);
    }
  }
  for (const turn of [0, Math.PI / 2]) {
    const tip = new THREE.PlaneGeometry(0.9, 2.6);
    tip.translate(0, 21.6, 0);
    tip.rotateY(turn);
    leaves.push(tip);
  }
  const crown = join(leaves);
  // Round the trunk at every height, so from the axis and not from one middle.
  const { position, normal } = crown.attributes;
  const color = new Float32Array(position.count * 3);
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = triple(position, i);
    const reach = 3.7 * (1 - Math.min(1, Math.max(0, (y - 2) / 19))) ** 0.8 + 0.5;
    const out = Math.min(1, Math.hypot(x, z) / reach);
    color.fill(0.38 + 0.62 * out ** 1.2, 3 * i, 3 * i + 3);
    n.set(x / reach, 0.45, z / reach).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  crown.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return { trunk, crown };
}

/** A tree with a wide crown of several clumps: the broadleaf plants of Hell Creek, and ginkgos. */
export function broadleaf(rnd: () => number) {
  const wood: THREE.BufferGeometry[] = [];
  const limb = (from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number, sides: number) => {
    const along = to.clone().sub(from);
    const g = new THREE.CylinderGeometry(r1, r0, along.length(), sides, 1, true);
    g.translate(0, along.length() / 2, 0);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      along.normalize(),
    );
    g.applyQuaternion(turn);
    g.translate(from.x, from.y, from.z);
    return g;
  };
  const fork = new THREE.Vector3(0.15, 4.1, 0.1);
  const bole = limb(new THREE.Vector3(0, -0.3, 0), fork, 0.46, 0.27, 9);
  wood.push(bole);
  const near: THREE.BufferGeometry[] = [];
  const far: THREE.BufferGeometry[] = [];
  const boughs = [bole];
  const CLUMPS = 13;
  for (let i = 0; i < CLUMPS; i++) {
    const turn = i * 2.4 + rnd() * 0.5;
    const out = i === CLUMPS - 1 ? 0.3 : 1.1 + 2 * rnd();
    const middle = new THREE.Vector3(
      Math.cos(turn) * out,
      i === CLUMPS - 1 ? 9.1 : 5.6 + 2.9 * rnd(),
      Math.sin(turn) * out,
    );
    const bough = limb(fork, middle, 0.17, 0.05, 4);
    wood.push(bough);
    if (i % 2) boughs.push(bough);
    const r = 1.1 + 0.6 * rnd();
    for (let k = 0; k < 22; k++) {
      const simple = k % 5 === 0;
      const size = 1.25 + 0.65 * rnd();
      const a = rnd() * 2 * Math.PI;
      const h = rnd() * 2 - 1;
      const s = Math.sqrt(1 - h * h) * r;
      const at = new THREE.Vector3(Math.cos(a) * s, h * r * 0.72, Math.sin(a) * s).add(middle);
      const tilt: [number, number] = [rnd() * Math.PI, rnd() * Math.PI];
      const card = (wide: number) =>
        new THREE.PlaneGeometry(wide, wide)
          .rotateX(tilt[0])
          .rotateY(tilt[1])
          .translate(at.x, at.y, at.z);
      near.push(card(size));
      if (simple) far.push(card(size * 2));
    }
  }
  const middle = new THREE.Vector3(0, 6.9, 0);
  const size = new THREE.Vector3(4.1, 3.5, 4.1);
  return {
    wood: join(wood),
    simpleWood: join(boughs),
    crown: rounded(join(near), middle, size),
    simpleCrown: rounded(join(far), middle, size),
  };
}

/** Sabalites: fans on long stalks round the top of a bare trunk, old ones hanging below. */
export function palm(rnd: () => number) {
  const trunk = new THREE.CylinderGeometry(0.2, 0.31, 6, 9, 8, true);
  trunk.translate(0, 3, 0);
  const { position } = trunk.attributes;
  const lean = (y: number) => 0.3 * Math.sin(y * 0.4);
  for (let i = 0; i < position.count; i++) {
    // The stubs of old leaves make steps.
    const [x, y, z] = triple(position, i);
    const step = 1 + 0.09 * (i % 2);
    position.setXYZ(i, x * step + lean(y), y, z * step);
  }
  trunk.computeVertexNormals();
  const top = new THREE.Vector3(lean(6), 5.9, 0);
  const fans: THREE.BufferGeometry[] = [];
  const COUNT = 19;
  for (let i = 0; i < COUNT; i++) {
    const t = i / (COUNT - 1);
    const fan = new THREE.PlaneGeometry(2.1, 2.3, 4, 3);
    fan.translate(0, 1.15, 0);
    const { position } = fan.attributes;
    for (let j = 0; j < position.count; j++) {
      const [x, y] = triple(position, j);
      // Folded along the middle, with tips that hang.
      position.setZ(j, 0.3 * Math.abs(x) - 0.16 * y * y);
    }
    fan.rotateX(0.15 + 2.1 * t ** 1.3 + 0.2 * (rnd() - 0.5));
    fan.rotateY(i * 2.4 + rnd() * 0.3);
    fan.translate(top.x, top.y, top.z);
    fans.push(fan);
  }
  const crown = rounded(join(fans), top.clone().setY(5.6), new THREE.Vector3(2.4, 2.2, 2.4), {
    up: 0.6,
    dark: 0.55,
  });
  return { trunk, crown };
}

/** A clump of cards for the thickets. */
export function shrub(rnd: () => number, cards: number, size: number) {
  const leaves = Array.from({ length: cards }, () => {
    const a = rnd() * 2 * Math.PI;
    const r = 0.75 * Math.sqrt(rnd());
    return new THREE.PlaneGeometry(size, size)
      .rotateX(rnd() * Math.PI)
      .rotateY(rnd() * Math.PI)
      .translate(Math.cos(a) * r, 0.45 + rnd() * 1.05, Math.sin(a) * r);
  });
  return rounded(join(leaves), new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(1.3, 1.3, 1.3));
}

/** Arching fronds round one foot. */
export function fern(rnd: () => number, fronds: number, steps: number) {
  const leaves = Array.from({ length: fronds }, (_, i) => {
    const length = 1.35 * (0.75 + 0.4 * rnd());
    const rise = 0.75 + 0.35 * rnd();
    const frond = new THREE.PlaneGeometry(length, 0.42, steps, steps > 3 ? 2 : 1);
    frond.translate(length / 2, 0, 0);
    const { position } = frond.attributes;
    for (let j = 0; j < position.count; j++) {
      const [x, y] = triple(position, j);
      const t = x / length;
      const up = rise * Math.sin(t * 2.3) * 0.95;
      position.setXYZ(j, x * (0.35 + 0.65 * t), up - 0.35 * Math.abs(y), y);
    }
    return frond.rotateY((i / fronds) * 2 * Math.PI + rnd() * 0.5);
  });
  const clump = join(leaves);
  return rounded(clump, new THREE.Vector3(0, -0.25, 0), new THREE.Vector3(1.4, 1.1, 1.4), {
    up: 0.9,
    dark: 0.5,
  });
}

/** Horsetails: jointed stems with a skirt of thin twigs at each joint. */
export function horsetail(rnd: () => number, stems: number, fine: boolean) {
  const wood: THREE.BufferGeometry[] = [];
  const skirts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < stems; i++) {
    const [x, z] = [(rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7];
    const high = 1.6 * (0.6 + 0.7 * rnd());
    const tilt = (rnd() - 0.5) * 0.16;
    const put = (g: THREE.BufferGeometry) => g.rotateZ(tilt).translate(x, 0, z);
    const stem = new THREE.CylinderGeometry(0.006, 0.015, high, fine ? 5 : 3, 1, true);
    wood.push(put(stem.translate(0, high / 2, 0)));
    const joints = fine ? 8 : 4;
    for (let k = 1; k <= joints; k++) {
      const t = k / (joints + 0.5);
      const r = (fine ? 0.24 : 0.28) * (1.05 - 0.75 * t);
      const skirt = new THREE.CylinderGeometry(r, 0.012, r * 0.75, fine ? 7 : 4, 1, true);
      skirts.push(put(skirt.translate(0, t * high + r * 0.36, 0)));
    }
  }
  const lit = (g: THREE.BufferGeometry) =>
    rounded(g, new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(0.7, 1.4, 0.7), {
      up: 0.6,
      dark: 0.6,
    });
  return { stems: lit(join(wood)), twigs: lit(join(skirts)) };
}

/** A stone worn by water, different on every side. */
export function stone(noise: (x: number, y: number) => number, steps: number) {
  const ball = new THREE.SphereGeometry(0.6, 4 * steps, 3 * steps);
  const { position } = ball.attributes;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = triple(position, i);
    const bump = 0.72 + 0.55 * noise(x * 2.1 + 7 + y, z * 2.1 + 3 - y);
    position.setXYZ(i, x * bump * 1.15, y * bump * 0.62, z * bump);
  }
  ball.computeVertexNormals();
  return ball;
}

/** A tall bare trunk with boughs in rings round its upper half, which reach up at their ends. */
export function araucaria(rnd: () => number, fine: boolean) {
  const trunk = new THREE.CylinderGeometry(0.1, 0.5, 25, fine ? 10 : 5, fine ? 4 : 1, true);
  trunk.translate(0, 12.5, 0);
  const cards: THREE.BufferGeometry[] = [];
  const rows = fine ? 13 : 8;
  const round = fine ? 7 : 5;
  const reachAt = (t: number) => 1.2 + 4.6 * Math.sin(Math.PI * (0.16 + 0.68 * t)) ** 1.3;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    for (let k = 0; k < round; k++) {
      const length = reachAt(t) * (0.85 + 0.3 * rnd());
      const wide = Math.max(1.1, length * (fine ? 0.5 : 0.75));
      const card = branch(wide, length, -0.12 - 0.1 * rnd(), fine ? 3 : 1, fine ? 0.2 : 0);
      card.rotateZ((k % 2 ? 1 : -1) * (fine ? 0.3 + 0.3 * rnd() : 0.7));
      // The lowest ones hang, those at the top stand up.
      card.rotateX(0.34 - 0.8 * t ** 1.6);
      card.rotateY(((k + rnd() * 0.4) / round) * 2 * Math.PI + i * 0.45);
      card.translate(0, 13.6 + 11.2 * t, 0);
      cards.push(card);
    }
  }
  const crown = rounded(
    join(cards),
    new THREE.Vector3(0, 18.5, 0),
    new THREE.Vector3(5.4, 7.4, 5.4),
    {
      dark: 0.45,
    },
  );
  return { trunk, crown };
}

/** Long fronds round the top of a trunk: a tree fern or, on a short thick one, a cycad. */
export function crowned(
  rnd: () => number,
  shape: { high: number; thick: number; fronds: number; long: number; wide: number; fine: boolean },
) {
  const { high, thick, fronds, long, wide, fine } = shape;
  const trunk = new THREE.CylinderGeometry(thick * 0.85, thick, high + 0.3, fine ? 9 : 5, 3);
  trunk.translate(0, high / 2 - 0.15, 0);
  const leaves = Array.from({ length: fronds }, (_, i) => {
    const t = i / (fronds - 1);
    const length = long * (0.85 + 0.3 * rnd());
    const frond = new THREE.PlaneGeometry(length, wide, fine ? 5 : 3, fine ? 2 : 1);
    frond.translate(length / 2, 0, 0);
    const { position } = frond.attributes;
    for (let j = 0; j < position.count; j++) {
      const [x, y] = triple(position, j);
      const along = x / length;
      position.setXYZ(j, x, -0.34 * length * along * along - 0.35 * Math.abs(y), y);
    }
    // The youngest stand up in the middle, the oldest hang.
    return frond.rotateZ(1.15 - 1.25 * t).rotateY(i * 2.4 + rnd() * 0.3);
  });
  const middle = new THREE.Vector3(0, high - 0.2, 0);
  const crown = join(leaves).translate(0, high, 0);
  const size = new THREE.Vector3(long, long * 0.8, long);
  return { trunk, crown: rounded(crown, middle, size, { up: 0.7, dark: 0.5 }) };
}
