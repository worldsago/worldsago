import * as THREE from 'three';
import { mix, srgb, V } from '@/sim/animals/shapes';

function hornGeo(len, r0, bend) {
  const path = new THREE.QuadraticBezierCurve3(
    V(0, 0, 0),
    V(0, len * 0.55, bend * len * 0.2),
    V(0, len, bend * len),
  );
  const T = 14,
    Rs = 12,
    g = new THREE.TubeGeometry(path, T, 1, Rs, false);
  const p = g.attributes.position,
    col = [];
  const c = new THREE.Color();
  for (let i = 0; i <= T; i++) {
    const t = i / T,
      ctr = path.getPointAt(t),
      r = Math.max(r0 * Math.pow(1 - t, 0.85), 0.004);
    for (let k = 0; k <= Rs; k++) {
      const idx = i * (Rs + 1) + k;
      const v = V(p.getX(idx), p.getY(idx), p.getZ(idx)).sub(ctr).multiplyScalar(r).add(ctr);
      p.setXYZ(idx, v.x, v.y, v.z);
      srgb(c, mix(0.78, 0.32, t * t), mix(0.72, 0.27, t * t), mix(0.6, 0.22, t * t));
      col.push(c.r, c.g, c.b);
    }
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
function frillGeo(juv) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.42, 0);
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = -1.72 + (3.44 * i) / 40;
    pts.push(new THREE.Vector2(1.1 * Math.sin(a), 0.6 + 0.95 * Math.cos(a)));
  }
  sh.lineTo(pts[0].x, pts[0].y);
  sh.splineThru(pts.slice(1));
  sh.lineTo(0.42, 0);
  sh.lineTo(-0.42, 0);
  const g = new THREE.ExtrudeGeometry(sh, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 48,
  });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setZ(i, p.getZ(i) - 0.04 + 0.12 * x * x + (juv ? 0 : 0.04 * y));
  }
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 1.15) / 2.3, uv.getY(i) / 1.6);
  g.computeVertexNormals();
  return g;
}
let FT;
function frillTex() {
  if (FT) return FT;
  const S = 512,
    cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const x = cv.getContext('2d');
  const gr = x.createRadialGradient(S / 2, S, 20, S / 2, S, S * 0.95);
  gr.addColorStop(0, '#6e6152');
  gr.addColorStop(0.55, '#5d4a3b');
  gr.addColorStop(0.8, '#6a3a2c');
  gr.addColorStop(1, '#2e221b');
  x.fillStyle = gr;
  x.fillRect(0, 0, S, S);
  const R = (() => {
    let s = 11;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  x.strokeStyle = 'rgba(25,15,10,.55)';
  x.lineCap = 'round';
  const branch = (px, py, a, len, w, d) => {
    if (d > 5 || len < 6) return;
    const nx = px + Math.cos(a) * len,
      ny = py + Math.sin(a) * len;
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo((px + nx) / 2 + (R() - 0.5) * 14, (py + ny) / 2 + (R() - 0.5) * 14, nx, ny);
    x.stroke();
    branch(nx, ny, a + (R() - 0.5) * 0.5, len * 0.78, w * 0.75, d + 1);
    if (R() < 0.55)
      branch(nx, ny, a + (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.3), len * 0.6, w * 0.6, d + 1);
  };
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * (0.08 + (0.84 * i) / 25) + (R() - 0.5) * 0.05;
    branch(S / 2 + (R() - 0.5) * 60, S - 10, a, 58 + R() * 20, 3.2, 0);
  }
  for (let i = 0; i < 500; i++) {
    x.fillStyle = `rgba(${R() < 0.5 ? 255 : 0},${R() < 0.5 ? 240 : 0},${R() < 0.5 ? 220 : 0},.05)`;
    x.beginPath();
    x.arc(R() * S, R() * S, 2 + R() * 6, 0, 6.283);
    x.fill();
  }
  FT = new THREE.CanvasTexture(cv);
  FT.colorSpace = THREE.SRGBColorSpace;
  return FT;
}

export { hornGeo, frillGeo, frillTex };
