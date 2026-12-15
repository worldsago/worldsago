import * as THREE from 'three';
import { AnimalBody } from './AnimalBody';
import { Footwork } from './Footwork';
import { reach } from './limbs';
import { frameAt, placeAt } from './loft';
import { mix, V } from './shapes';

/** How far the body was turned up in old reconstructions, in radians. */
const OLD_POSE = 0.75;
/** How far the body turns up to stand on the hind legs. */
const REARED = 0.85;
/** How thick a tail is at its root and at its tip, in hip heights: it lies on the ground so high. */
const TAIL = [0.13, 0.015];

/** Moves the body: walking, breathing, looking, lying down. */
export class AnimalGait extends AnimalBody {
  setupGlbIK() {
    // rest data in root-local space, used by foot-planting IK
    this.root.updateMatrixWorld(true);
    const rq = this.root.getWorldQuaternion(new THREE.Quaternion()).invert();
    const place = (bone) => this.root.worldToLocal(bone.getWorldPosition(V()));
    const turn = (bone) => rq.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion()));
    this.legsIK = this.bones.legs.map(({ type, chain: [A, B, C, D] }) => {
      const ankle = place(C);
      const toes = D && place(D);
      return {
        ...{ type, A, B, C, D, ankle, q: turn(C) },
        // What stands on the ground, and how the ankle is above it.
        sole: toes ?? ankle,
        shank: toes && ankle.clone().sub(toes),
        toesQ: toes && turn(D),
      };
    });
    this.nameParts();
    const { stands } = this.design.rig;
    this.setupFootwork(
      this.legsIK.map(({ sole: { x, z }, type }) =>
        stands && type === 'hind'
          ? { type, x: Math.sign(x) * stands[0], z: stands[1] }
          : { type, x, z },
      ),
    );
    this.glbAt = this.glb.position.clone();
    const hind = this.bones.legs.filter(({ type }) => type === 'hind');
    this.hips = V();
    for (const { chain } of hind) this.hips.addScaledVector(place(chain[0]), 1 / hind.length);
    this.turnS = 0;
  }
  poseGlb(dt) {
    const { bones, afloat, scale } = this,
      { lies, tailLies = 0.02, stoops = 0, bends } = this.design.rig,
      v = this.speed,
      able = this.creature.abilities,
      TAU = Math.PI * 2;
    for (const b of this.allBones) b.quaternion.copy(b.userData.rest);
    const run = Math.min(1, Math.max(0, (v - able.walk) / (able.run - able.walk)));
    const { phase: gp } = this.footwork;
    const e = this.footwork.effort * (1 - afloat);
    this.turnS = mix(this.turnS, this.turn, Math.min(1, dt * 3));
    // body: two dips per cycle (each mid-stance), slight roll toward the supporting side
    const g = this.glb,
      cr = this.crouch;
    const dip = (0.016 + 0.018 * run) * able.hip * e * (0.5 + 0.5 * Math.cos(TAU * 2 * gp));
    const old = this.oldPose;
    g.rotation.z = 0.025 * e * Math.sin(TAU * gp);
    g.rotation.x = 0.012 * e * Math.sin(TAU * 2 * gp + 0.6) + 0.04 * cr;
    // About its hips it stoops to the ground, and stands upright in the old pose.
    const stoop = stoops * Math.max(0, this.pitch) * (1 - cr);
    const { rear } = this;
    const up = OLD_POSE * old + REARED * rear;
    const lean = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), stoop - up);
    g.quaternion.premultiply(lean);
    g.position.copy(this.glbAt).sub(this.hips).applyQuaternion(lean).add(this.hips);
    g.position.y -= dip + lies * cr;
    // On two legs it brings its weight over the foot that stands.
    if (this.legsIK.length === 2)
      g.position.x += 0.03 * able.hip * e * Math.sin(TAU * (gp - this.footwork.duty / 2 + 0.25));
    g.updateMatrixWorld(true);
    const pq = new THREE.Quaternion(),
      q = new THREE.Quaternion(),
      ax = new THREE.Vector3(),
      Y = new THREE.Vector3(0, 1, 0);
    const X = new THREE.Vector3(1, 0, 0).applyQuaternion(this.root.quaternion);
    // Who asks where a bone is in the world gets it worked out from its parents then: after a
    // turn nothing below it has to be, which was most of the work of a long tail.
    const rotW = (b, axis, ang) => {
      if (!ang) return;
      b.parent.getWorldQuaternion(pq);
      ax.copy(axis).applyQuaternion(pq.invert());
      b.quaternion.premultiply(q.setFromAxisAngle(ax, ang));
    };
    const applyW = (b, qw) => {
      b.parent.getWorldQuaternion(pq);
      const ip = pq.clone().invert();
      b.quaternion.premultiply(ip.multiply(qw).multiply(pq));
    };
    /** Turns a bone in the world, whatever its parents do. */
    const setW = (b, qw) => {
      b.parent.getWorldQuaternion(pq);
      b.quaternion.copy(pq.invert().multiply(qw));
    };
    // spine bends into turns, slight counter-twist with the gait
    for (const b of bones.spine)
      rotW(b, Y, this.turnS * 0.04 + 0.012 * e * Math.sin(TAU * gp + 1.2));
    // neck / head (head stabilised against body bob), however many bones there are
    const many = bones.neck.length,
      upright = (0.6 * OLD_POSE * old) / many,
      y = (this.yaw * 1.2) / many;
    for (const [i, b] of bones.neck.entries()) {
      const bend = (this.pitch - stoop) * (bends?.[i] ?? 1.2 / many);
      rotW(b, X, bend + upright + ((0.04 * e) / many) * Math.cos(TAU * 2 * gp));
      rotW(b, Y, y + this.turnS * 0.03);
    }
    if (rear) rotW(bones.neck[many - 1], X, (this.design.rig.rearsHead ?? 0) * rear);
    // tail: follows the gait with a travelling wave, plus idle sway; it drives a swimmer
    bones.tail.forEach((b, i) =>
      rotW(
        b,
        Y,
        Math.sin(this.t * 1.3 - i * 0.45) * 0.025 * (1 - e * 0.6 + 1.5 * afloat) +
          0.045 * e * Math.sin(TAU * gp - i * 0.35) -
          this.turnS * 0.025,
      ),
    );
    bones.tail.forEach((b, i) =>
      rotW(
        b,
        X,
        -0.015 * e * Math.cos(TAU * 2 * gp - i * 0.4) +
          tailLies * cr +
          (OLD_POSE * old) / bones.tail.length,
      ),
    );
    if (rear) this.layTail(bones.tail, rotW, X);
    for (const b of bones.arms) rotW(b, X, 0.05 * Math.sin(this.t * 1.3));
    if (bones.jaw && this.eating) rotW(bones.jaw, X, 0.12 * Math.max(0, Math.sin(this.t * 5)));
    const blink = this.t % 4.3 < 0.12;
    if (blink) for (const l of bones.lids) rotW(l, X, 0.5);
    // legs: planted feet + two-bone IK
    this.reachFor = -0.02;
    const body = this.root.getWorldQuaternion(new THREE.Quaternion());
    const a = new THREE.Vector3(),
      b2 = new THREE.Vector3(),
      c = new THREE.Vector3(),
      t = new THREE.Vector3(),
      n1 = new THREE.Vector3(),
      u = new THREE.Vector3(),
      w = new THREE.Vector3();
    this.legsIK.forEach((F, i) => {
      const foot = this.footwork.feet[i];
      const sole = this.soleTurn(foot);
      const floor = this.world.heightAt(foot.x, foot.z) + foot.lift;
      t.set(foot.x, floor + F.sole.y * scale, foot.z);
      // On its toes the ankle is higher, and in front of where it was.
      if (F.shank) t.add(u.copy(F.shank).multiplyScalar(scale).applyQuaternion(sole));
      else t.y += 0.09 * able.hip * scale * Math.sin(foot.roll);
      // While it swims the legs paddle, and the feet trail behind them.
      if (afloat) t.lerp(this.paddle(F, this.walkPh + foot.offset * TAU), afloat);
      // While it stands on its hind legs the fore legs hang from the chest, a little bent.
      const hangs = F.type === 'fore' ? Math.min(1, rear * 3) : 0;
      if (hangs) t.lerp(this.hanging(F, lean), hangs);
      F.A.getWorldPosition(a);
      F.B.getWorldPosition(b2);
      F.C.getWorldPosition(c);
      const l1 = a.distanceTo(b2),
        l2 = b2.distanceTo(c);
      if (!hangs && (!afloat || foot.air === null))
        this.reachFor = Math.max(this.reachFor, a.distanceTo(t) - 0.995 * (l1 + l2));
      const d = Math.min(l1 + l2 - 0.002, Math.max(Math.abs(l1 - l2) + 0.01, a.distanceTo(t)));
      // knee/elbow: set interior angle by law of cosines
      n1.subVectors(b2, a).cross(w.subVectors(c, b2));
      if (n1.lengthSq() > 1e-8) {
        n1.normalize();
        const cur = u.subVectors(a, b2).angleTo(w.subVectors(c, b2));
        const want = Math.acos(
          Math.min(1, Math.max(-1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))),
        );
        rotW(F.B, n1, cur - want);
        F.C.getWorldPosition(c);
        if (Math.abs(u.subVectors(a, b2).angleTo(w.subVectors(c, b2)) - want) > 0.01) {
          rotW(F.B, n1, 2 * (want - cur));
          F.C.getWorldPosition(c);
        }
      }
      // hip/shoulder: swing chain so the ankle reaches the target
      q.setFromUnitVectors(u.subVectors(c, a).normalize(), w.subVectors(t, a).normalize());
      applyW(F.A, q.clone());
      // keep the foot/hand flat on the ground, roll it at toe-off
      const trailing = q
        .setFromAxisAngle(ax.set(1, 0, 0), hangs ? 0.5 - 0.6 * up : 0.6)
        .premultiply(body)
        .clone();
      const loose = Math.max(afloat, hangs);
      setW(F.C, sole.slerp(trailing, loose).multiply(F.q));
      if (F.D)
        setW(
          F.D,
          this.soleTurn({ ...foot, roll: 0 })
            .slerp(trailing, loose)
            .multiply(F.toesQ),
        );
    });
  }
  /** Bends the tail up where it would go into the ground, so that it lies on it. */
  layTail(tail, rotW, axis) {
    const hip = this.creature.abilities.hip * this.scale;
    const from = V();
    const to = V();
    // The first bones take most of the turn of the body back, in a curve.
    for (const bone of tail.slice(0, 6)) rotW(bone, axis, (0.55 * REARED * this.rear) / 6);
    for (let i = 0; i < tail.length - 1; i++) {
      tail[i].getWorldPosition(from);
      tail[i + 1].getWorldPosition(to);
      const thick = mix(TAIL[0], TAIL[1], (i + 1) / tail.length) * hip;
      const least = this.world.heightAt(to.x, to.z) + thick;
      if (to.y >= least) continue;
      const length = from.distanceTo(to);
      const slope = (y) => Math.asin(Math.max(-1, Math.min(1, (y - from.y) / length)));
      rotW(tail[i], axis, slope(least) - slope(to.y));
    }
  }
  /** Where the ankle of a fore leg is while it hangs: as under the chest, drawn up a little. */
  hanging({ ankle }, lean) {
    const { hip } = this.creature.abilities;
    const to = ankle
      .clone()
      .sub(this.hips)
      .add(V(0, 0.16 * hip, -0.1 * hip));
    return this.root.localToWorld(to.applyQuaternion(lean).add(this.hips));
  }
  /** Where a swimmer has its ankle: it goes back below the body and forward nearer to it. */
  paddle({ ankle }, phase) {
    const { hip } = this.creature.abilities;
    const up = 0.18 + 0.1 * Math.max(0, -Math.cos(phase));
    const to = ankle.clone().add(V(0, up * hip, (-0.1 - 0.22 * Math.sin(phase)) * hip));
    return this.root.localToWorld(to);
  }
  /** `standing`: where each foot stands at rest, in the units of the body: left hind, left fore, … */
  setupFootwork(standing) {
    const { scale } = this;
    // A lateral sequence walk: left hind, left fore, right hind, right fore. On two legs, in turn.
    const offsets = { hind: [0, 0.5], fore: [0.75, 0.25] };
    const hip = this.creature.abilities.hip * scale;
    const biped = standing.length === 2;
    this.footwork = new Footwork(
      standing.map(({ type, x, z }) => ({
        side: x * scale,
        forward: z * scale,
        offset: offsets[type][x > 0 ? 0 : 1],
      })),
      {
        hip,
        heightAt: this.world.heightAt,
        lift: (biped ? 0.13 : 0.1) * hip,
        roll: biped ? 0.6 : 0.3,
        stride: biped ? 1 : 0.85,
        narrow: biped ? 0.4 : 0,
      },
    );
    this.sink = 0;
    this.reachFor = 0;
  }
  /** Lets the body follow the ground under its feet, and the feet follow the body. */
  stepOn(dt) {
    const { creature, footwork } = this;
    footwork.update(dt, creature);
    const { feet } = footwork;
    const heights = feet.map((foot) => {
      const s = Math.sin(creature.heading),
        c = Math.cos(creature.heading);
      return this.world.heightAt(
        creature.x + foot.side * c + foot.forward * s,
        creature.z - foot.side * s + foot.forward * c,
      );
    });
    const mean = heights.reduce((sum, h) => sum + h, 0) / feet.length;
    const floor = this.world.heightAt(creature.x, creature.z);
    const front = feet.reduce((sum, foot, i) => sum + foot.forward * heights[i], 0);
    const spread = feet.reduce((sum, foot) => sum + foot.forward ** 2, 0);
    const middle = feet.reduce((sum, foot) => sum + foot.forward, 0) / feet.length;
    const slope =
      feet.length > 2
        ? (front - middle * mean * feet.length) / (spread - middle ** 2 * feet.length)
        : 0;
    const ground = 1 - this.afloat;
    // Down a little when a leg would not reach its foot.
    const deepest = 0.12 * creature.abilities.hip * this.scale;
    const wanted = Math.max(0, Math.min(deepest, this.sink + this.reachFor));
    this.sink = mix(this.sink, wanted, Math.min(1, dt * (wanted > this.sink ? 12 : 3)));
    this.root.rotation.order = 'YXZ';
    this.root.rotation.x = -Math.atan(slope) * 0.8 * ground;
    this.root.position.y += (mean - slope * middle - floor - this.sink) * ground;
  }
  /** How a foot is turned in the world: along the ground under it, and over its toes. */
  soleTurn({ x, z, yaw, roll }) {
    const d = 0.25;
    const up = new THREE.Vector3(
      this.world.heightAt(x - d, z) - this.world.heightAt(x + d, z),
      2 * d,
      this.world.heightAt(x, z - d) - this.world.heightAt(x, z + d),
    ).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
    return q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, yaw, 0, 'YXZ')));
  }
  deform() {
    const m = this.m,
      R0 = m.nodes,
      P = this.P,
      N = R0.length,
      lift = this.lift - this.crouchDrop();
    const base = R0.map((n) => V(0, n[1] + lift, n[0]));
    // whole-body pitch about the hips: down to the ground, up in the old pose and on the hind legs
    const hp = base[m.hip].clone();
    const { rear } = this;
    const stoop = (m.stoops ?? 0) * Math.max(0, this.pitch) * (1 - this.crouch);
    const bodyPitch = stoop - OLD_POSE * this.oldPose - REARED * rear;
    const rot = (v, px, py) => {
      const e = new THREE.Euler(px, py, 0, 'YXZ');
      return v.applyEuler(e);
    };
    for (let i = 0; i < N; i++) {
      P[i].copy(base[i]).sub(hp);
      rot(P[i], bodyPitch, 0);
      P[i].add(hp);
    }
    const Q = P.map((p) => p.clone());
    // neck/head chain forward from shoulder
    let ap = 0,
      ay = 0;
    const nn = m.shoulder - m.head[1];
    for (let i = m.shoulder - 1; i >= 0; i--) {
      if (i >= m.head[1] - 1) {
        ap += ((this.pitch * m.neckFlex) / nn) * 1.6;
        if (i === m.head[1] - 1) ap -= (m.level ?? 0) * Math.max(0, this.pitch);
        ay += this.yaw / nn;
      }
      const v = V().subVectors(Q[i], Q[i + 1]);
      rot(v, ap, ay);
      P[i].copy(P[i + 1]).add(v);
    }
    // tail chain
    ap = 0;
    ay = 0;
    for (let i = m.hip + 1; i < N; i++) {
      const k = (i - m.hip) / (N - m.hip);
      ay +=
        Math.sin(this.t * 1.6 - i * 0.55) *
          m.tailAmp *
          (1 + Math.abs(this.speed) * 0.15 + this.afloat * 1.5) *
          k *
          2 +
        this.turn * 0.06 * k;
      ap += this.oldPose * 0.13 * (i > m.hip + 2 ? 1 : 0);
      const v = V().subVectors(Q[i], Q[i - 1]);
      rot(v, -ap * 0 + ap, ay);
      P[i].copy(P[i - 1]).add(v);
      if (rear) P[i].y = Math.max(P[i].y, this.R[i][2] * rear);
    }
    // breathing
    const br = 1 + 0.018 * Math.sin(this.t * (m.breath ?? 1.2));
    const R = this.R.map((r, i) =>
      i > m.head[1] && i <= m.hip ? [r[0] * br, r[1] * br, r[2] * br] : r,
    );
    this.body.update(P, R);
  }
  /** Where the feet of a body built in code stand at rest: under the ankles of its legs. */
  standingFeet() {
    return this.legs.map(({ o, side, type, root }) => {
      const [z] = this.m.nodes[o.node];
      let angle = 0,
        back = 0;
      o.lens.forEach((length, i) => {
        angle += o.ang[i];
        back += length * Math.sin(angle);
      });
      const k = root.scale.y;
      const out = Math.sin(o.splay || 0) * reach(o, o.ang) * k;
      return { type, x: (o.x + out) * side, z: z - back * k };
    });
  }
  /** The angles that bring the ankle of a leg to its foot: { tilt, ang: [hip, knee, ankle] }. */
  legTo(L, foot) {
    const { o } = L;
    const k = L.root.scale.y;
    const toe = (o.toeL || 0) * k * Math.sin(foot.roll);
    const height = (o.footH || 0) * k + toe;
    const to = new THREE.Vector3(foot.x, this.world.heightAt(foot.x, foot.z) + foot.lift, foot.z);
    this.root.worldToLocal(to);
    to.y += height;
    to.sub(L.root.position).divideScalar(k);
    if (L.type === 'fore') {
      // The shoulder blade glides along the chest after the foot.
      const glide = 0.16 * (o.lens[0] + o.lens[1]);
      const shift = Math.max(-glide, Math.min(glide, 0.25 * to.z));
      L.root.position.z += shift * k;
      to.z -= shift;
    }
    const tilt = Math.atan2(to.x, -to.y);
    const down = Math.hypot(to.x, to.y);
    const [l1, l2, l3] = o.lens;
    // The last bone leans back with the leg, and folds while the foot is in the air.
    const atRest = mix(o.ang[0] + o.ang[1] + o.ang[2], L.type === 'hind' ? -0.7 : 0, this.crouch);
    const behind = Math.atan2(-to.z, down);
    const fold = foot.air === null ? 0 : 0.5 * Math.sin(Math.PI * foot.air);
    const last = atRest + 0.6 * behind + (L.type === 'hind' ? 0.5 : 0.7) * fold + 0.5 * foot.roll;
    const y = down - l3 * Math.cos(last);
    const z = to.z + l3 * Math.sin(last);
    const far = Math.hypot(y, z);
    if (foot.air === null)
      this.reachFor = Math.max(this.reachFor, (far - 0.995 * (l1 + l2)) * k * this.scale);
    const d = Math.min(l1 + l2 - 0.001, Math.max(Math.abs(l1 - l2) + 0.01, far));
    const bend = Math.sign(o.ang[1]);
    const acos = (x) => Math.acos(Math.min(1, Math.max(-1, x)));
    const hip = Math.atan2(-z, y) - bend * acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    const knee = bend * (Math.PI - acos((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)));
    return { tilt, ang: [hip, knee, last - hip - knee] };
  }
  crouchDrop() {
    if (!this._cd) {
      const m = this.m;
      this._cd = reach(m.hind, m.hind.ang) - reach(m.hind, [-1.1, 2.3, -1.9]) - 0.05;
    }
    return this._cd * this.crouch;
  }
  pose(dt) {
    const m = this.m,
      P = this.P;
    // legs
    const afloat = this.afloat;
    const amp = mix(
      Math.min(Math.abs(this.speed) / this.creature.abilities.walk, 2.2),
      1.8,
      afloat,
    );
    this.root.updateMatrixWorld(true);
    this.reachFor = -0.02;
    this.legs.forEach((L, i) => {
      const o = L.o;
      const F = frameAt(P, o.node);
      L.root.position.copy(F.p);
      L.root.position.x += o.x * L.side;
      L.root.position.y += o.dy;
      const ground = afloat < 0.99 ? this.legTo(L, this.footwork.feet[i]) : null;
      // While it swims the legs paddle, and the feet trail behind them.
      const ph = this.walkPh + L.phase;
      const back = Math.max(0, -Math.cos(ph));
      const paddle = [
        o.ang[0] + 0.21 * amp * Math.sin(ph),
        o.ang[1] + 0.33 * amp * back,
        o.ang[2] - 0.15 * amp * back,
      ];
      // While it stands on its hind legs the fore legs hang.
      const loose = L.type === 'fore' ? Math.max(afloat, Math.min(1, this.rear * 3)) : afloat;
      const [h, k, a] = paddle.map((angle, j) =>
        ground ? mix(ground.ang[j], angle, loose) : angle,
      );
      L.root.rotation.set(h, 0, ground ? mix(ground.tilt, 0, loose) : 0, 'ZYX');
      L.joints[1].rotation.x = k;
      L.joints[2].rotation.x = a;
      L.foot.rotation.set(0.6, 0, 0);
      if (!ground) return;
      const trailing = L.foot.quaternion.clone();
      L.root.updateMatrixWorld(true);
      const leg = L.joints[2].getWorldQuaternion(new THREE.Quaternion()).invert();
      L.foot.quaternion.copy(leg.multiply(this.soleTurn(this.footwork.feet[i])));
      L.foot.quaternion.slerp(trailing, loose);
    });
    for (const A of this.arms) {
      const o = A.o;
      placeAt(A.root, P, o.node, o.x * A.side, o.dy, o.dz);
      A.root.rotation.z += 0;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
      A.joints[0].rotation.set(o.ang[0] + 0.05 * Math.sin(this.t * 1.3), 0, -0.15 * A.side);
      A.joints[1].rotation.x = o.ang[1];
    }
    for (const e of this.extras) placeAt(e.o, P, e.node, e.dx, e.dy, e.dz);
  }
}
