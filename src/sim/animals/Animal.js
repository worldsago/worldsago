import { AnimalGait } from './AnimalGait';
import { pointAt } from '../picking';
import { mix, V } from './shapes';

/** How far the head goes down (or up, below 0) for what the animal does. */
const HEAD_DOWN = { graze: 0.85, forage: 0.6, rest: 0.35, alert: -0.2, watch: -0.2 };

/** The body of an animal, shown doing what its creature (life/Creature.ts) does. */
export class Animal extends AnimalGait {
  /** It has its mouth to the plants. */
  get eating() {
    const { settled, action } = this.creature;
    return settled && (action === 'graze' || action === 'browse');
  }

  /** The tip of its mouth in the world, as it was last drawn. */
  mouth() {
    if (this.glb) return pointAt(this.snout);
    return this.root.localToWorld(this.P[0].clone());
  }

  /** How far the head has to go down to have the mouth at a height: a little nearer to it each time. */
  headFor(height, dt) {
    this.root.updateMatrixWorld(true);
    const off = (this.mouth().y - height) / (this.creature.abilities.hip * this.scale);
    const rate = Math.max(-0.7, Math.min(0.7, 2.5 * off));
    return Math.max(-1, Math.min(1.3, this.pitch + rate * dt));
  }

  setUpLegs() {
    if (this.glb) this.setupGlbIK();
    else this.setupFootwork(this.standingFeet());
  }

  /** Without `posed` the body goes on, but does not bend: enough where that is not seen. */
  update(dt, oldPose, posed = true) {
    const { creature, scale: sc } = this;
    const { headAfloat = 0 } = this.m;
    const { action, settled, speed, locomotion } = creature;
    this.t += dt;
    const { hip, walk } = creature.abilities;
    this.afloat = mix(this.afloat, locomotion === 'swim' ? 1 : 0, Math.min(1, dt * 2.5));
    this.walkPh += (6 / Math.sqrt(hip * sc)) * dt * this.afloat;

    this.root.position.set(creature.x, creature.y, creature.z);
    this.root.rotation.y = creature.heading;
    if (!this.footwork) this.setUpLegs();
    this.stepOn(dt);
    if (!this.glb) {
      // Highest over the foot that stands at a walk, lowest at a run.
      const { effort, duty, phase } = this.footwork;
      const bob = Math.cos(4 * Math.PI * (phase - duty / 2)) * (duty > 0.5 ? 1 : -1);
      this.root.position.y += 0.008 * hip * sc * effort * bob * (1 - this.afloat);
    }
    this.root.position.y += Math.sin(this.t * 1.7) * 0.02 * this.afloat * hip * sc;

    // head targets
    let tp = settled ? (HEAD_DOWN[action] ?? 0) : 0;
    let ty = Math.sin(this.t * 0.4) * 0.25;
    if (settled && (action === 'graze' || action === 'forage')) tp += 0.05 * Math.sin(this.t * 2);
    if (settled && action === 'rest') ty = 0.2;
    if (action === 'alert' || action === 'watch') ty = 0;
    if (Math.abs(speed) > walk * 0.25) ty *= 0.2;
    const { mouth } = creature;
    // While it stands up the head only follows; then the mouth goes to the leaves.
    const aims = mouth !== undefined && dt > 0 && (action !== 'browse' || creature.rear > 0.95);
    if (aims) {
      ty = 0;
      this.pitch = this.headFor(mouth, dt);
    } else {
      tp = mix(tp, headAfloat, this.afloat);
      this.pitch = mix(this.pitch, tp, Math.min(1, dt * 1.2));
    }
    this.yaw = mix(this.yaw, ty, Math.min(1, dt * 1.2));
    this.oldPose = mix(this.oldPose, this.sp.oldPose && oldPose ? 1 : 0, dt * 2);
    this.unposed += dt;
    if (!posed) return;
    this.deform();
    this.pose(this.unposed);
    this.unposed = 0;
  }
}
