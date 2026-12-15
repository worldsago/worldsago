import * as THREE from 'three';

/** Objects the mirror of the water leaves out: too small to be told on it. */
export const NOT_MIRRORED = 1;

/** The picture of the land upside down, which still water shows. */
export class Mirror {
  readonly uniforms = {
    uMirror: { value: null as THREE.Texture | null },
    uMirrored: { value: new THREE.Matrix4() },
    /** 1 where the picture is to be used, 0 where only the sky is mirrored. */
    uMirroring: { value: 0 },
  };
  on = true;
  private readonly target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  private readonly camera = new THREE.PerspectiveCamera();

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    /** The height of the water. */
    private readonly level: number,
  ) {
    this.uniforms.uMirror.value = this.target.texture;
  }

  /** Draws it for what the camera sees. `water` is what it is shown on. */
  draw(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    water: THREE.Object3D[],
    ratio: number,
  ) {
    this.uniforms.uMirroring.value = this.on ? 1 : 0;
    if (!this.on) return;
    const { renderer, target, level } = this;
    const [width, height] = [innerWidth, innerHeight].map((n) => Math.ceil((n * ratio) / 2));
    if (target.width !== width || target.height !== height) target.setSize(width, height);

    const seen = this.camera;
    camera.updateMatrixWorld();
    // The whole world turned over at the level of the water, seen by the same camera.
    const over = new THREE.Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * level, 0);
    seen.matrixAutoUpdate = false;
    seen.matrixWorldAutoUpdate = false;
    // Turned over twice, up and sideways, it is still a camera, which draws fronts as fronts.
    const aside = new THREE.Matrix4().makeScale(-1, 1, 1);
    seen.matrixWorld.multiplyMatrices(over, camera.matrixWorld).multiply(aside);
    seen.matrixWorldInverse.copy(seen.matrixWorld).invert();
    seen.projectionMatrix.copy(camera.projectionMatrix).premultiply(aside).multiply(aside);
    this.uniforms.uMirrored.value.copy(seen.projectionMatrix).multiply(seen.matrixWorldInverse);
    this.cutAtWater(seen);
    seen.projectionMatrixInverse.copy(seen.projectionMatrix).invert();
    seen.layers.set(0);

    const shown = water.map(({ visible }) => visible);
    for (const part of water) part.visible = false;
    const { autoUpdate } = renderer.shadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, seen);
    renderer.shadowMap.autoUpdate = autoUpdate;
    water.forEach((part, i) => (part.visible = shown[i]));
  }

  dispose() {
    this.target.dispose();
  }

  /** Lays the near side of what is seen on the water, so that nothing below it is mirrored. */
  private cutAtWater({ matrixWorldInverse, projectionMatrix }: THREE.PerspectiveCamera) {
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.06 - this.level);
    plane.applyMatrix4(matrixWorldInverse);
    const cut = new THREE.Vector4(...plane.normal.toArray(), plane.constant);
    const p = projectionMatrix.elements;
    const corner = new THREE.Vector4(
      (Math.sign(cut.x) + p[8]) / p[0],
      (Math.sign(cut.y) + p[9]) / p[5],
      -1,
      (1 + p[10]) / p[14],
    );
    cut.multiplyScalar(2 / cut.dot(corner));
    [p[2], p[6], p[10], p[14]] = [cut.x, cut.y, cut.z + 1, cut.w];
  }
}
