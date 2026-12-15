import * as THREE from 'three';
import { cr, UP, V } from './shapes';
import { skinTex } from './skins';

/** A body lofted around a spine of nodes; it deforms as the nodes move. */
export class Loft {
  constructor(nodes, colorFn, rnd, opt = {}) {
    this.N = nodes.length;
    this.K = opt.K || 5;
    this.M = opt.M || 24;
    this.S = (this.N - 1) * this.K + 1;
    const S = this.S,
      M = this.M;
    // Each ring ends where it began, so that the skin goes round it without a seam.
    const W = M + 1;
    this.pos = new Float32Array(S * W * 3);
    const col = [],
      idx = [],
      uv = [];
    this.jit = new Float32Array(S * W);
    const c = new THREE.Color();
    const rp = opt.rep || [20, 6];
    for (let j = 0; j < S; j++)
      for (let k = 0; k < W; k++) {
        const a = (k / M) * Math.PI * 2;
        const u = j / (S - 1);
        const odd = k < M ? (opt.shag ? (rnd() - 0.3) * opt.shag : 0) : this.jit[j * W];
        this.jit[j * W + k] = odd;
        colorFn(c, u, Math.sin(a), Math.cos(a), j / this.K);
        col.push(c.r, c.g, c.b);
        uv.push(u * rp[0], (k / M) * rp[1]);
      }
    for (let j = 0; j < S - 1; j++)
      for (let k = 0; k < M; k++) {
        const a = j * W + k,
          b = a + 1,
          d = a + W,
          e = d + 1;
        idx.push(a, d, b, b, d, e);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage),
    );
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.geo = g;
    const bm = opt.tex ? skinTex(opt.tex) : null;
    this.mesh = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: opt.rough ?? 0.85,
        metalness: 0,
        bumpMap: bm,
        bumpScale: opt.bump ?? 1.2,
      }),
    );
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    g.setAttribute(
      'normal',
      new THREE.BufferAttribute(new Float32Array(S * W * 3), 3).setUsage(THREE.DynamicDrawUsage),
    );
    this.middle = new Float32Array(S * 3);
    this.radii = new Float32Array(S * 3);
    this.round = Float32Array.from({ length: W * 2 }, (_, i) => {
      const angle = ((i >> 1) / M) * Math.PI * 2;
      return i % 2 ? Math.sin(angle) : Math.cos(angle);
    });
    this.ridges = [];
    this.p = V();
    this.q = V();
    this.t = V();
    this.sd = V();
  }
  /** `P`: a Vector3 for each node, `R`: its [half width, height above, depth below]. */
  update(P, R) {
    this.followSpine(P, R);
    const { S, M, pos, middle, radii, round, jit } = this;
    const [from, to] = [this.p, this.q];
    for (let j = 0; j < S; j++) {
      from.fromArray(middle, Math.max(j - 1, 0) * 3);
      to.fromArray(middle, Math.min(j + 1, S - 1) * 3);
      const { x: tx, y: ty, z: tz } = this.t.subVectors(from, to).normalize();
      const { x: sx, y: sy, z: sz } = this.sd.crossVectors(UP, this.t).normalize();
      // Up from the spine: across both.
      const ux = ty * sz - tz * sy;
      const uy = tz * sx - tx * sz;
      const uz = tx * sy - ty * sx;
      const i = j * 3;
      for (let k = 0; k <= M; k++) {
        const v = j * (M + 1) + k;
        const f = 1 + jit[v];
        const up = round[k * 2 + 1];
        const a = round[k * 2] * radii[i] * f;
        const b = up * (up > 0 ? radii[i + 1] : radii[i + 2]) * f;
        pos[v * 3] = middle[i] + sx * a + ux * b;
        pos[v * 3 + 1] = middle[i + 1] + sy * a + uy * b;
        pos[v * 3 + 2] = middle[i + 2] + sz * a + uz * b;
      }
    }
    this.faceOut();
    for (const ridge of this.ridges) ridge.update(this);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
  }
  /** Smooths the nodes into the rings between them. */
  followSpine(P, R) {
    const { S, K, N, middle, radii } = this;
    for (let j = 0; j < S; j++) {
      const i = Math.min(Math.floor(j / K), N - 2);
      const t = j / K - i;
      const [a, b, c, d] = [Math.max(i - 1, 0), i, i + 1, Math.min(i + 2, N - 1)];
      const o = j * 3;
      middle[o] = cr(P[a].x, P[b].x, P[c].x, P[d].x, t);
      middle[o + 1] = cr(P[a].y, P[b].y, P[c].y, P[d].y, t);
      middle[o + 2] = cr(P[a].z, P[b].z, P[c].z, P[d].z, t);
      for (let m = 0; m < 3; m++)
        radii[o + m] = Math.max(cr(R[a][m], R[b][m], R[c][m], R[d][m], t), 0.002);
    }
  }
  /** Turns the normals away from the body: across the ring and the way along it. */
  faceOut() {
    const { S, M, pos } = this;
    const W = M + 1;
    const normal = this.geo.attributes.normal.array;
    for (let j = 0; j < S; j++) {
      const before = Math.max(j - 1, 0) * W;
      const after = Math.min(j + 1, S - 1) * W;
      for (let k = 0; k <= M; k++) {
        const a = (before + k) * 3;
        const b = (after + k) * 3;
        const c = (j * W + ((k + M - 1) % M)) * 3;
        const d = (j * W + ((k + 1) % M)) * 3;
        const [ax, ay, az] = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
        const [cx, cy, cz] = [pos[d] - pos[c], pos[d + 1] - pos[c + 1], pos[d + 2] - pos[c + 2]];
        const nx = ay * cz - az * cy;
        const ny = az * cx - ax * cz;
        const nz = ax * cy - ay * cx;
        const long = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        const o = (j * W + k) * 3;
        normal[o] = nx / long;
        normal[o + 1] = ny / long;
        normal[o + 2] = nz / long;
      }
    }
  }
}
/** Points across a ridge: one side from below to the edge, then the other. */
const ACROSS = 4;

/** What stands along the back of a body, and bends with it: a crest, or a row of spikes. */
export class Ridge {
  /**
   * `heights` at places along it, from the node `from` to `to`: each [share of the way, metres].
   * `wide` is half its width at the skin.
   */
  constructor(loft, material, { from, to, heights, wide }) {
    Object.assign(this, { from: from * loft.K, to: to * loft.K, heights, wide });
    const count = heights.length;
    const index = [];
    for (let j = 0; j < count - 1; j++)
      for (const k of [0, 2]) {
        const a = j * ACROSS + k;
        index.push(a, a + 1, a + ACROSS, a + 1, a + ACROSS + 1, a + ACROSS);
      }
    const geometry = new THREE.BufferGeometry();
    const places = new Float32Array(count * ACROSS * 3);
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(places, 3).setUsage(THREE.DynamicDrawUsage),
    );
    geometry.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(new Float32Array(count * ACROSS * 2), 2),
    );
    geometry.setIndex(index);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    loft.ridges.push(this);
  }
  update({ pos, M, S }) {
    const { position } = this.mesh.geometry.attributes;
    const W = M + 1;
    // The top of a ring, and the point of it across from that.
    const [top, low] = [Math.round(M / 4), Math.round((3 * M) / 4)];
    const at = V();
    const up = V();
    const side = V();
    const next = V();
    const spine = (u, vertex, to) => {
      const ring = Math.min(S - 1.001, u);
      const j = Math.floor(ring);
      const a = (j * W + vertex) * 3;
      return to.fromArray(pos, a).lerp(next.fromArray(pos, a + W * 3), ring - j);
    };
    this.heights.forEach(([share, height], j) => {
      const u = this.from + (this.to - this.from) * share;
      spine(u, top, at);
      up.copy(at)
        .sub(spine(u, low, side))
        .normalize();
      spine(u, 0, side);
      side.sub(spine(u, M / 2, new THREE.Vector3())).normalize();
      for (let k = 0; k < ACROSS; k++) {
        const edge = k === 1 || k === 2;
        const out = (k < 2 ? 1 : -1) * (edge ? 0.12 : 1) * this.wide;
        const high = edge ? height : -0.35 * this.wide;
        const v = j * ACROSS + k;
        position.setXYZ(
          v,
          at.x + side.x * out + up.x * high,
          at.y + side.y * out + up.y * high,
          at.z + side.z * out + up.z * high,
        );
      }
    });
    position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}
function frameAt(P, i) {
  const a = P[Math.max(i - 1, 0)],
    b = P[Math.min(i + 1, P.length - 1)];
  const f = V().subVectors(a, b).normalize();
  const s = V().crossVectors(UP, f).normalize(),
    u = V().crossVectors(f, s);
  return { p: P[i].clone(), f, s, u };
}
function placeAt(obj, P, i, dx = 0, dy = 0, dz = 0) {
  const F = frameAt(P, i);
  obj.position.copy(F.p).addScaledVector(F.s, dx).addScaledVector(F.u, dy).addScaledVector(F.f, dz);
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.s, F.u, F.f));
}
export { frameAt, placeAt };
