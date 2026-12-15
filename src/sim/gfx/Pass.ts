import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VERTEX = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

export type Uniforms = Record<string, unknown>;

/** A step that fills a whole picture. */
export class Pass {
  private readonly material: THREE.ShaderMaterial;
  private readonly quad: FullScreenQuad;

  constructor(names: string[], fragmentShader: string, defines = {}, blending = false) {
    this.material = new THREE.ShaderMaterial({
      uniforms: Object.fromEntries(names.map((name) => [name, { value: null }])),
      defines,
      vertexShader: VERTEX,
      fragmentShader: `varying vec2 vUv;\n${fragmentShader}`,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: blending ? THREE.AdditiveBlending : THREE.NoBlending,
    });
    this.quad = new FullScreenQuad(this.material);
  }

  draw(renderer: THREE.WebGLRenderer, to: THREE.WebGLRenderTarget | null, uniforms: Uniforms) {
    for (const [name, value] of Object.entries(uniforms))
      this.material.uniforms[name].value = value;
    renderer.setRenderTarget(to);
    this.quad.render(renderer);
  }

  dispose() {
    this.material.dispose();
    this.quad.dispose();
  }
}

export function resize(target: THREE.WebGLRenderTarget, width: number, height: number) {
  if (target.width !== width || target.height !== height) target.setSize(width, height);
}
