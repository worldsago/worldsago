import * as THREE from 'three';

/** An animal, and how long it is. */
export interface Mover {
  root: THREE.Object3D;
  reach: number;
}

const VERTEX = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
uniform mat4 now,before,modelBefore;
varying vec4 vNow,vBefore;
#ifdef USE_SKINNING
uniform highp sampler2D bonesBefore;
mat4 boneBefore(const in float i){
  int size=textureSize(bonesBefore,0).x,j=int(i)*4,x=j%size,y=j/size;
  return mat4(texelFetch(bonesBefore,ivec2(x,y),0),texelFetch(bonesBefore,ivec2(x+1,y),0),
    texelFetch(bonesBefore,ivec2(x+2,y),0),texelFetch(bonesBefore,ivec2(x+3,y),0));
}
#endif
#ifdef BENDS
attribute vec3 was;
#endif
void main(){
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 at=modelMatrix*vec4(transformed,1.),past=modelBefore*vec4(position,1.);
  #ifdef BENDS
  past=modelBefore*vec4(was,1.);
  #endif
  #ifdef USE_SKINNING
  vec4 rest=bindMatrix*vec4(position,1.);
  past=boneBefore(skinIndex.x)*rest*skinWeight.x+boneBefore(skinIndex.y)*rest*skinWeight.y
    +boneBefore(skinIndex.z)*rest*skinWeight.z+boneBefore(skinIndex.w)*rest*skinWeight.w;
  past/=past.w;
  #endif
  vNow=now*at;vBefore=before*past;
  gl_Position=projectionMatrix*viewMatrix*at;
}`;

const FRAGMENT = /* glsl */ `
varying vec4 vNow,vBefore;
void main(){gl_FragColor=vec4((vBefore.xy/vBefore.w-vNow.xy/vNow.w)*.5,1.,1.);}`;

/** A part of an animal, and how it was in the last picture. */
interface Part {
  mesh: THREE.Mesh;
  twin: THREE.Mesh;
  material: THREE.ShaderMaterial;
  /** The places of a body whose points move one by one. */
  was?: THREE.BufferAttribute;
  bones?: THREE.DataTexture;
  seen: boolean;
}

/**
 * Where each point of an animal was in the last picture, as steps across the picture. An animal
 * bends, so where its root has gone says little of its head.
 */
export class Motion {
  readonly target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  private readonly scene = new THREE.Scene();
  private readonly parts = new Map<THREE.Object3D, Part[]>();
  private readonly uniforms = {
    now: { value: new THREE.Matrix4() },
    before: { value: new THREE.Matrix4() },
  };

  constructor() {
    this.scene.matrixWorldAutoUpdate = false;
  }

  /** `now` and `before` are what the camera saw and sees, without the part of a point aside. */
  draw(
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera,
    movers: Mover[],
    now: THREE.Matrix4,
    before: THREE.Matrix4,
  ) {
    const { target, uniforms } = this;
    uniforms.now.value.copy(now);
    uniforms.before.value.copy(before);
    const frustum = new THREE.Frustum().setFromProjectionMatrix(now);
    const ball = new THREE.Sphere();
    const shown: Part[] = [];
    // What is not told of now has no past the next time.
    const told = new Set(movers.map(({ root }) => root));
    for (const [root, parts] of this.parts)
      if (!told.has(root))
        for (const part of parts) {
          part.seen = false;
          part.twin.visible = false;
        }
    for (const { root, reach } of movers) {
      ball.set(root.position, reach);
      const there = frustum.intersectsSphere(ball);
      let parts = this.parts.get(root);
      if (there && !parts) this.parts.set(root, (parts = this.twinsOf(root)));
      for (const part of parts ?? []) {
        part.twin.visible = there && part.mesh.visible;
        if (!there) part.seen = false;
        else {
          // One that comes into the picture has no past.
          if (!part.seen) keep(part);
          shown.push(part);
        }
      }
    }
    renderer.setRenderTarget(target);
    const alpha = renderer.getClearAlpha();
    renderer.setClearAlpha(0);
    renderer.clear();
    renderer.setClearAlpha(alpha);
    if (!shown.length) return;
    const { autoUpdate } = renderer.shadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.render(this.scene, camera);
    renderer.shadowMap.autoUpdate = autoUpdate;
    for (const part of shown) keep(part);
  }

  dispose() {
    this.target.dispose();
    for (const { material, bones } of [...this.parts.values()].flat()) {
      material.dispose();
      bones?.dispose();
    }
  }

  private twinsOf(root: THREE.Object3D) {
    const parts: Part[] = [];
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const mesh = o as THREE.Mesh;
      const { geometry } = mesh;
      const skinned = mesh instanceof THREE.SkinnedMesh ? mesh : null;
      const places = geometry.attributes.position as THREE.BufferAttribute;
      const bends = !skinned && places.usage === THREE.DynamicDrawUsage;
      const part: Part = { mesh, twin: mesh, seen: false } as unknown as Part;
      if (bends) {
        part.was = new THREE.BufferAttribute(places.array.slice(), 3).setUsage(
          THREE.DynamicDrawUsage,
        );
        geometry.setAttribute('was', part.was);
      }
      if (skinned) {
        const { boneMatrices } = skinned.skeleton;
        if (!skinned.skeleton.boneTexture) skinned.skeleton.computeBoneTexture();
        const { width } = skinned.skeleton.boneTexture!.image;
        const all = new Float32Array(width * width * 4);
        all.set(boneMatrices.subarray(0, all.length));
        part.bones = new THREE.DataTexture(all, width, width, THREE.RGBAFormat, THREE.FloatType);
      }
      part.material = new THREE.ShaderMaterial({
        uniforms: {
          ...this.uniforms,
          modelBefore: { value: mesh.matrixWorld.clone() },
          bonesBefore: { value: part.bones ?? null },
        },
        defines: bends ? { BENDS: '' } : {},
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        side: [mesh.material].flat()[0].side,
        blending: THREE.NoBlending,
      });
      if (skinned) {
        const twin = new THREE.SkinnedMesh(geometry, part.material);
        twin.bind(skinned.skeleton, skinned.bindMatrix);
        twin.bindMatrixInverse = skinned.bindMatrixInverse;
        part.twin = twin;
      } else part.twin = new THREE.Mesh(geometry, part.material);
      // It is wherever the part is.
      part.twin.matrixWorld = mesh.matrixWorld;
      part.twin.matrixWorldAutoUpdate = false;
      part.twin.frustumCulled = false;
      this.scene.add(part.twin);
      parts.push(part);
    });
    return parts;
  }
}

/** Keeps how a part is now for the next picture. */
function keep(part: Part) {
  const { mesh, material, was, bones } = part;
  (material.uniforms.modelBefore.value as THREE.Matrix4).copy(mesh.matrixWorld);
  if (was) {
    was.array.set(mesh.geometry.attributes.position.array);
    was.needsUpdate = true;
  }
  if (bones) {
    const { data } = bones.image as unknown as { data: Float32Array };
    data.set((mesh as THREE.SkinnedMesh).skeleton.boneMatrices.subarray(0, data.length));
    bones.needsUpdate = true;
  }
  part.seen = true;
}
