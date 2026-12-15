import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { SPECIES } from '@/species';
import { surface } from '../gfx/surface';
import { makeLimb, reach, toes } from './limbs';
import { Loft, Ridge } from './loft';
import { modelParts } from './modelParts';
import { cone, ellip, mat, mix, srgb, V } from './shapes';
import { dress, skinTex } from './skins';
import { weld } from './weld';

/** The body of one animal, and which body part a point of it belongs to. */
export class AnimalBody {
  constructor(world, creature) {
    const { species: key, scale } = creature;
    this.world = world;
    this.creature = creature;
    this.key = key;
    this.sp = SPECIES[key];
    this.design = world.bodies[key];
    this.m = this.design.plan;
    this.scale = scale;
    this.juvenile = scale === this.sp.young?.scale;
    this.t = Math.random() * 10;
    this.walkPh = 0;
    /** Seconds since its body was last bent. */
    this.unposed = 0;
    this.pitch = 0;
    this.yaw = 0;
    this.afloat = 0;
    this.oldPose = 0;
    this.tag = document.createElement('div');
    this.tag.className = 'tag';
    world.tags.append(this.tag);
    const m = this.m;
    this.root = new THREE.Group();
    this.root.scale.setScalar(scale);
    world.scene.add(this.root);
    if (this.design.model && this.design.rig) {
      this.initGlb();
      return;
    }
    const C0 = m.colors,
      cb = m.colors.back,
      cl = m.colors.belly,
      ca = m.colors.accent;
    const N = m.nodes.length;
    this.R = m.nodes.map((n) => [n[2], n[3], n[4]]);
    const headEndU = m.head[1] / (N - 1);
    const colorFn = (c, u, s, cs, node) => {
      let t = THREE.MathUtils.smoothstep(s, -0.55, 0.35);
      let r = mix(cl[0], cb[0], t),
        g = mix(cl[1], cb[1], t),
        b = mix(cl[2], cb[2], t);
      if (m.spots) {
        const n = Math.sin(u * 90 + cs * 4) * Math.sin(u * 37 - s * 5);
        if (n > 0.55 && s > -0.1) {
          const k = 0.6 * m.spots;
          r = mix(r, ca[0], k);
          g = mix(g, ca[1], k);
          b = mix(b, ca[2], k);
        }
      }
      if (m.stripes && node > m.hip + 1) {
        const n = Math.sin(node * 6.5);
        if (n > 0.3 && s > -0.4) {
          r *= 0.45;
          g *= 0.45;
          b *= 0.45;
        }
      }
      if (m.stripes && node <= m.head[1] + 1 && s > -0.2 && cs > -2) {
        r = mix(r, 0.08, 0.3);
        g = mix(g, 0.07, 0.3);
        b = mix(b, 0.06, 0.3);
      }
      if (
        node <= m.head[1] &&
        Math.abs(s + 0.28) < 0.05 &&
        node > 0.4 &&
        !(m.beakN && node < m.beakN)
      ) {
        r *= 0.35;
        g *= 0.35;
        b *= 0.35;
      } // mouth line (lips)
      if (m.beakN && node < m.beakN) {
        const k = 1 - THREE.MathUtils.smoothstep(node, m.beakN - 0.35, m.beakN);
        r = mix(r, 0.1, k);
        g = mix(g, 0.09, k);
        b = mix(b, 0.08, k);
      }
      if (m.folds && node > m.folds[0] && node < m.folds[1] && s < 0.5) {
        const f = Math.sin(node * 26 + cs * 2);
        if (f > 0.9) {
          r *= 0.8;
          g *= 0.8;
          b *= 0.8;
        }
      }
      srgb(c, r, g, b);
    };
    this.body = new Loft(
      m.nodes.map((n) => V(0, n[1], n[0])),
      colorFn,
      world.rnd,
      {
        shag: m.shag || 0,
        rough: m.shag ? 1 : 0.78,
        M: m.shag ? 28 : 24,
        K: 6,
        tex: m.tex,
        rep: m.rep,
        bump: m.bump,
      },
    );
    this.body.mesh.userData.dino = this;
    this.root.add(this.body.mesh);
    const skin = new THREE.Color();
    srgb(skin, mix(cl[0], cb[0], 0.7), mix(cl[1], cb[1], 0.7), mix(cl[2], cb[2], 0.7));
    const lt = skinTex(m.tex).clone();
    lt.needsUpdate = true;
    lt.repeat.set(m.limbRep || 3, m.limbRep || 3);
    this.limbMat = mat(skin.getHex(), m.shag ? 1 : 0.78, { bumpMap: lt, bumpScale: m.bump ?? 1.2 });
    const claw = mat(0x2a241e, 0.5),
      dark = mat(0x14110d, 0.3);
    this.legs = [];
    // hind legs
    const lift = [];
    for (const side of [1, -1]) {
      const L = makeLimb(m.hind, this.limbMat, 'legs');
      this.root.add(L.root);
      L.side = side;
      L.type = 'hind';
      L.phase = side > 0 ? 0 : Math.PI;
      toes(L.foot, m.hind, this.limbMat, 'feet', m.hind.hoof ? null : claw);
      if (m.hind.sickle) {
        const sk = new THREE.Group();
        sk.position.set(-0.03 * side * 0, 0, 0.02);
        const c = cone(0.012, 0.07, claw, 6);
        c.rotation.x = 0.5;
        c.position.set(0.025 * side, -0.0, 0.01);
        sk.add(c);
        c.userData.part = 'claw';
        L.foot.add(sk);
      }
      this.legs.push(L);
    }
    if (m.fore)
      for (const side of [1, -1]) {
        const L = makeLimb(m.fore, this.limbMat, 'legs');
        this.root.add(L.root);
        L.side = side;
        L.type = 'fore';
        L.phase = side > 0 ? Math.PI * 1.5 : Math.PI * 0.5;
        toes(L.foot, m.fore, this.limbMat, 'feet', m.fore.hoof ? null : claw);
        this.legs.push(L);
      }
    // ground fit: shift nodes so hind feet touch ground
    const hipNode = m.nodes[m.hind.node];
    const pivotY = hipNode[1] + m.hind.dy;
    const rh = reach(m.hind, m.hind.ang);
    this.lift = rh - pivotY;
    if (m.fore) {
      const sn = m.nodes[m.fore.node];
      const want = sn[1] + this.lift + m.fore.dy;
      const rf = reach(m.fore, m.fore.ang);
      const k = want / rf;
      this.legs
        .filter((l) => l.type === 'fore')
        .forEach((l) => {
          l.root.scale.setScalar(k);
        });
    }
    // arms (bipeds)
    this.arms = [];
    if (m.arm)
      for (const side of [1, -1]) {
        const A = makeLimb(m.arm, this.limbMat, 'arms');
        A.side = side;
        this.root.add(A.root);
        for (let f = 0; f < m.arm.fingers; f++) {
          const c = cone(m.arm.r[2] * 0.8, m.arm.lens[1] * 0.45, claw, 6);
          c.rotation.x = Math.PI * 0.85;
          c.position.set((f - (m.arm.fingers - 1) / 2) * m.arm.r[2] * 1.2, 0, 0);
          A.foot.add(c);
          c.userData.part = 'arms';
        }
        if (m.arm.wing) {
          const fm = mat(0x2b2018, 1, { side: THREE.DoubleSide });
          for (let f = 0; f < 9; f++) {
            const g = new THREE.PlaneGeometry(0.045, 0.26 - f * 0.012);
            g.translate(0, -0.13, 0);
            const p = new THREE.Mesh(g, fm);
            p.position.set(0, -f * 0.026 * 0 + (f < 5 ? 0 : -0.12), 0);
            const holder = f < 5 ? A.joints[1] : A.joints[1];
            p.position.y = -(f / 8) * 0.12;
            p.rotation.set(-0.3 - f * 0.12, Math.PI / 2, 0);
            p.userData.part = 'wings';
            p.castShadow = true;
            holder.add(p);
          }
        }
        this.arms.push(A);
      }
    // eyes
    this.extras = [];
    for (const side of [1, -1]) {
      const e = ellip(m.eye.r, m.eye.r, m.eye.r, dark, 10);
      e.userData.part = 'head';
      this.root.add(e);
      this.extras.push({ o: e, node: m.eye.node, dx: m.eye.x * side, dy: m.eye.y, dz: m.eye.z });
    }
    this.design.details?.(this);
    // What cannot move against another part is drawn with it.
    const limbs = [...this.legs, ...this.arms];
    const moving = limbs.flatMap(({ root, joints, foot }) => [root, ...joints, foot]);
    for (const bone of new Set([...moving, ...this.extras.map(({ o }) => o)])) weld(bone, moving);
    this.P = m.nodes.map((n) => V());
    this.root.traverse((o) => {
      if (o.isMesh) o.userData.dino = this;
    });
    dress(this.root, scale);
  }
  get speed() {
    return this.creature.speed;
  }
  get turn() {
    return this.creature.turn;
  }
  get crouch() {
    return this.creature.crouch;
  }
  /** 0 to 1 while it stands up on its hind legs: slow at first and at last. */
  get rear() {
    const { rear = 0 } = this.creature;
    return rear * rear * (3 - 2 * rear);
  }
  initGlb() {
    const { model, rig } = this.design;
    const g = SkeletonUtils.clone(model.scene);
    g.scale.setScalar(rig.scale);
    g.position.z = rig.forward;
    this.root.add(g);
    this.glb = g;
    this.allBones = [];
    g.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        o.userData.dino = this;
        [o.material].flat().forEach((m) => surface(m, { kind: 'body', body: true }));
      }
      if (o.isBone) {
        this.allBones.push(o);
        o.userData.rest = o.quaternion.clone();
      }
    });
    if (this.juvenile) this.skins().forEach((mesh) => rig.makeYoung?.(mesh, this.root));
    const bone = (start) => {
      const found = this.allBones.find(({ name }) => name.startsWith(start));
      if (!found) throw new Error(`The model of ${this.sp.lat} has no bone ${start}`);
      return found;
    };
    this.bones = {
      // As they step: left hind, left fore, right hind, right fore.
      legs: [0, 1].flatMap((side) =>
        ['hind', 'fore']
          .filter((type) => rig[type])
          .map((type) => ({ type, chain: rig[type][side].map(bone) })),
      ),
      spine: rig.spine.map(bone),
      neck: rig.neck.map(bone),
      tail: rig.tail.map(bone),
      arms: (rig.arms ?? []).map(bone),
      jaw: rig.jaw && bone(rig.jaw),
      lids: (rig.lids ?? []).map(bone),
    };
    this.deform = () => {};
    this.pose = (dt) => this.poseGlb(dt);
  }
  /** The meshes of the model that its bones move. */
  skins(model = this.glb) {
    const skins = [];
    model.traverse((o) => o.isSkinnedMesh && skins.push(o));
    return skins;
  }
  /** Tells the meshes of the model the parts of their vertices: found once, in an adult. */
  nameParts() {
    const { model, rig } = this.design;
    if (!model.userData.parts) {
      const adult = new THREE.Group();
      const body = SkeletonUtils.clone(model.scene);
      body.scale.copy(this.glb.scale);
      body.position.copy(this.glb.position);
      adult.add(body);
      adult.updateMatrixWorld(true);
      model.userData.parts = this.skins(body).map((mesh) => modelParts(mesh, adult, rig.partOf));
    }
    const skins = this.skins();
    skins.forEach((mesh, i) => (mesh.userData.parts = model.userData.parts[i]));
    model.userData.snout ??= this.foremost(skins);
    const [mesh, vertex] = model.userData.snout;
    this.snout = { mesh: skins[mesh], vertices: [vertex], shares: [1] };
  }
  /** The point of the head the farthest ahead, as [mesh, vertex]: horns are parts of their own. */
  foremost(skins) {
    const at = V();
    let most = -Infinity;
    let found = null;
    skins.forEach((mesh, i) =>
      mesh.userData.parts.forEach((part, vertex) => {
        if (part !== 'head' && part !== 'lips') return;
        this.root.worldToLocal(mesh.getVertexPosition(vertex, at).applyMatrix4(mesh.matrixWorld));
        if (at.z > most) [most, found] = [at.z, [i, vertex]];
      }),
    );
    return found;
  }
  attach(obj, node, dx, dy, dz, part) {
    obj.userData.part = obj.userData.part || part;
    this.root.add(obj);
    this.extras.push({ o: obj, node, dx, dy, dz });
    obj.traverse((c) => {
      if (c.isMesh) c.userData.part = c.userData.part || part;
    });
    return obj;
  }
  ridge(material, plan, part) {
    const { mesh } = new Ridge(this.body, material, plan);
    mesh.userData.part = part;
    this.root.add(mesh);
  }
  partFromBody(fi) {
    const node = Math.floor(fi / 2 / this.body.M) / this.body.K;
    const { head, shoulder, hip, shag } = this.m;
    if (node <= head[1] + 0.3) return 'head';
    if (node < shoulder) return shag ? 'feathers' : 'neck';
    return node < hip + 0.6 ? 'body' : 'tail';
  }
}
