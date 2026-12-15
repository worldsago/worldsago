import * as THREE from 'three';
import { ROCK } from '../../gfx/rock';
import { surface } from '../../gfx/surface';
import { canvasTex, R } from '../../textures';
import { WATER } from '../land';
import { fbm2, hash2 } from '../noise';
import { cliffU, FALL, FN, FTAN, hellCreek } from './height';

/**
 * The hill with its waterfall, and `tree`s on its top.
 * Returns update(dt, light), which moves the water and the mist.
 */
export function addEscarpment({ scene, water, nursery }, tree) {
  let MIST;
  // escarpment with waterfall (artistic: such cliffs belonged to the uplands, not the floodplain itself)
  const waterfallU = { time: { value: 0 }, lum: { value: 1 } };
  {
    const fine = nursery.detail.detailed > 60;
    const NS = fine ? 300 : 180,
      NY = fine ? 90 : 56,
      pos = [],
      col = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= NY; j++)
      for (let i = 0; i <= NS; i++) {
        const s = -98 + (196 * i) / NS,
          lp = FALL.clone()
            .addScaledVector(FTAN, s)
            .addScaledVector(FN, -cliffU(s) - 1.5),
          top = hellCreek.ground(lp.x, lp.z) - 0.4,
          y = WATER - 4 + ((top - WATER + 4) * j) / NY;
        const notch = Math.exp(-((s / 9) ** 2));
        let d =
          -cliffU(s) +
          6.5 +
          // Buttresses with gullies between them, and ledges where a bed is hard.
          (5 * (fbm2(s / 11 + 4, y / 40) - 0.4) -
            1.9 * Math.max(0, 1 - 7 * Math.abs(fbm2(s / 13, y / 55 + 3, 3) - 0.5)) +
            1.5 * (fbm2(s / 3.1, y / 4.2) - 0.5)) *
            (1 - 0.75 * notch) +
          1.9 *
            THREE.MathUtils.smoothstep(fbm2(y / 3.1 + 0.8 * fbm2(s / 24, 1), 7.7, 2), 0.35, 0.65);
        // Behind the water the wall is worn back, under a ledge that throws it clear.
        d -= 5.5 * Math.exp(-((s / 8) ** 4)) * (1 - THREE.MathUtils.smoothstep(j / NY, 0.9, 1));
        d += -Math.max(0, j / NY - 0.88) * 45; // lip rounds back onto the mesa edge
        const p = FALL.clone().addScaledVector(FTAN, s).addScaledVector(FN, d);
        pos.push(p.x, y, p.z);
        uv.push(s / 14, y / 14);
        // Wet and dark behind the water, and how much of the top has plants.
        col.push(1 - 0.5 * Math.exp(-((s / 11) ** 2)), j / NY, 0);
      }
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NS; i++) {
        const a = j * (NS + 1) + i,
          b = a + 1,
          d = a + NS + 1,
          e = d + 1;
        idx.push(a, b, d, b, e, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const rm = surface(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.93,
        side: THREE.DoubleSide,
      }),
      {
        kind: 'cliff',
        before: ROCK,
        colour: /* glsl */ `
          vec2 way=vec2(${FTAN.x.toFixed(4)},${FTAN.z.toFixed(4)});
          vec3 rock=rockAt(worldAt,dot(worldAt.xz,way));
          float plants=smoothstep(.93,.99,vColor.g+.12*(texture2D(uNoise,worldAt.xz*.05).b-.5));
          diffuseColor.rgb=mix(rock,vec3(.075,.1,.035),plants)*vColor.r;`,
        normal: 'normal=tilted(normal,rockRelief*.85*(1.-plants));',
      },
    );
    const wall = new THREE.Mesh(g, rm);
    wall.castShadow = true;
    wall.receiveShadow = true;
    wall.name = 'cliff';
    scene.add(wall);
    // stream on the plateau feeding the fall
    const sg = new THREE.PlaneGeometry(9, 300, 1, 30);
    sg.rotateX(-Math.PI / 2);
    sg.translate(0, 0, -150);
    const st = new THREE.Mesh(sg, water.material);
    st.position.set(FALL.x, 30.6, FALL.z);
    st.lookAt(FALL.x + FN.x, 30.6, FALL.z + FN.z);
    st.position.addScaledVector(FN, -1);
    scene.add(st);
    water.add(st);
    // trees on the plateau
    const tm = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      sc = new THREE.Vector3();
    const mats = [];
    for (let k = 0; k < 420; k++) {
      const s = (nursery.rnd() - 0.5) * 200,
        u = 8 + nursery.rnd() * 190;
      if (Math.abs(s) < 14) continue;
      const p = FALL.clone()
        .addScaledVector(FTAN, s)
        .addScaledVector(FN, -(s * s) / 240 - u);
      const y = hellCreek.far(p.x, p.z) - 0.3;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), nursery.rnd() * 6.3);
      const k2 = 0.6 + nursery.rnd() * 0.7;
      tm.compose(new THREE.Vector3(p.x, y, p.z), q, sc.set(k2, k2, k2));
      mats.push(tm.clone());
    }
    nursery.planting.add({
      name: 'conifers',
      places: mats,
      parts: tree,
      detailed: Math.min(60, nursery.detail.detailed),
    });
    // the waterfall: two scrolling streak layers on a slightly arched sheet
    const streak = canvasTex(
      128,
      256,
      (x, w, h) => {
        x.fillStyle = '#000';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) {
          const px = R(0, w),
            l = R(20, 120),
            py = R(0, h);
          const gr = x.createLinearGradient(0, py, 0, py + l);
          gr.addColorStop(0, 'rgba(255,255,255,0)');
          gr.addColorStop(0.5, `rgba(255,255,255,${R(0.3, 0.9)})`);
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = gr;
          const wide = R(1, 4);
          for (const dy of [-h, 0]) {
            x.setTransform(1, 0, 0, 1, 0, dy);
            x.fillRect(px, py, wide, l);
          }
          x.resetTransform();
        }
      },
      { srgb: false },
    );
    waterfallU.map = { value: streak };
    const H = 31 - WATER + 1,
      fg = new THREE.PlaneGeometry(10, H, 8, 40);
    fg.translate(0, H / 2 + WATER - 1, 0);
    {
      const p = fg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
          t = (y - WATER) / H;
        const x = p.getX(i);
        p.setZ(
          i,
          2.2 * (1 - t) * (1 - t) * 0 +
            3.2 * (1 - t) +
            0.8 * Math.sin(x * 0.7 + y * 0.2) -
            (t > 0.95 ? (t - 0.95) * 40 : 0),
        );
        p.setX(i, x * (1 + 0.5 * (1 - t)));
      }
      fg.computeVertexNormals();
    }
    const fm = new THREE.ShaderMaterial({
      uniforms: waterfallU,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader:
        'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D map;uniform float time,lum;varying vec2 vUv;void main(){
   float a=texture2D(map,vec2(vUv.x*2.,vUv.y*1.4+time*.55)).r,b=texture2D(map,vec2(vUv.x*3.3+.3,vUv.y*2.+time*.9)).r;
   float edge=smoothstep(0.,.18,vUv.x)*smoothstep(1.,.82,vUv.x);float s=clamp(a*.7+b*.6,0.,1.);
   vec3 c=mix(vec3(.55,.66,.68),vec3(1.),s)*lum;gl_FragColor=vec4(c,edge*(.35+.6*s)*smoothstep(0.,.05,vUv.y));}`,
    });
    const fall = new THREE.Mesh(fg, fm);
    fall.position.copy(FALL).addScaledVector(FN, -1.2);
    fall.lookAt(FALL.x + FN.x * 10, 0, FALL.z + FN.z * 10);
    fall.position.y = 0;
    fall.name = 'waterfall';
    scene.add(fall);
    // spray / mist at the base
    const N = 420,
      mp = new Float32Array(N * 3),
      life = new Float32Array(N);
    const mtex = canvasTex(64, 64, (x, w, h) => {
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,.6)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr;
      x.fillRect(0, 0, w, h);
    });
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    const mmat = new THREE.PointsMaterial({
      map: mtex,
      size: 9,
      transparent: true,
      depthWrite: false,
      opacity: 0.1,
      color: 0xf4f8fa,
      sizeAttenuation: true,
    });
    const mist = new THREE.Points(mg, mmat);
    mist.frustumCulled = false;
    scene.add(mist);
    const base = FALL.clone().addScaledVector(FN, 4);
    for (let i = 0; i < N; i++) life[i] = Math.random();
    MIST = {
      update(dt, l) {
        for (let i = 0; i < N; i++) {
          life[i] += dt * 0.22;
          if (life[i] > 1) life[i] -= 1;
          const t = life[i],
            a = i * 2.399,
            r = 2 + t * 12 * (0.5 + 0.5 * hash2(i, 1));
          mp[i * 3] = base.x + FTAN.x * (Math.cos(a) * r) + FN.x * Math.abs(Math.sin(a)) * r;
          mp[i * 3 + 1] = WATER + t * t * 14 * hash2(i, 2) + 0.5;
          mp[i * 3 + 2] = base.z + FTAN.z * (Math.cos(a) * r) + FN.z * Math.abs(Math.sin(a)) * r;
        }
        mg.attributes.position.needsUpdate = true;
        mmat.opacity = 0.1 * l;
      },
    };
  }
  return {
    update(dt, light) {
      waterfallU.time.value += dt;
      waterfallU.lum.value = light;
      MIST.update(dt, light);
    },
  };
}
