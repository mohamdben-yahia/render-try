import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

// Procedural textures & normal maps for rich micro-detail without external assets.
export function noiseCanvas(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  fn(ctx, w, h);
  return c;
}

function hash2(x, y, seed = 1) {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

export function makeTex(w, h, fn, repeatX = 1, repeatY = 1, srgb = true) {
  const c = noiseCanvas(w, h, fn);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  return t;
}

export function makeBumpTex(w, h, scale = 1, repeatX = 4, repeatY = 4, mode = 'fabric') {
  return makeTex(w, h, (ctx) => {
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = 128;
        if (mode === 'fabric') {
          const wx = (x % 4 < 2) ? 18 : -18;
          const wy = (y % 4 < 2) ? 18 : -18;
          const diag = ((x + y) % 6 < 3) ? 10 : -10;
          v = 128 + (wx + wy) * 0.5 + diag + (hash2(x, y, 3) - 0.5) * 26;
        } else if (mode === 'knit') {
          const rib = Math.sin((x / w) * Math.PI * 32) * 34;
          const stitch = Math.sin((y / h) * Math.PI * 64 + ((x >> 2) % 2) * 1.5) * 24;
          v = 128 + rib + stitch + (hash2(x, y, 7) - 0.5) * 16;
        } else if (mode === 'leather') {
          const cell = Math.sin(x * 0.45 + hash2(x >> 2, y >> 2, 1) * 3.0) * Math.cos(y * 0.45 + hash2(x >> 2, y >> 2, 2) * 3.0);
          v = 128 + cell * 32 + (hash2(x, y, 9) - 0.5) * 28;
        } else if (mode === 'rubber') {
          const gx = (x % 16) - 8, gy = (y % 16) - 8;
          const stud = Math.hypot(gx, gy) < 4.5 ? 52 : -14;
          v = 128 + stud + (hash2(x, y, 5) - 0.5) * 18;
        } else {
          v = 128 + (hash2(x, y, 11) - 0.5) * 34 * scale;
        }
        v = Math.max(0, Math.min(255, v));
        const idx = (y * w + x) * 4;
        d[idx] = d[idx + 1] = d[idx + 2] = v; d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, repeatX, repeatY, false);
}

export function makeSeatFabricTex() {
  return makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#234c58';
    ctx.fillRect(0, 0, w, h);
    // Transit bus geometric flecks (RATP/urban transit style)
    const cols = ['#2f6877', '#1a3842', '#d9a441', '#5496a6', '#e06d53'];
    for (let i = 0; i < 620; i++) {
      ctx.fillStyle = cols[i % cols.length];
      const x = hash2(i, 1, 2) * w, y = hash2(i, 2, 5) * h;
      const rw = 3 + hash2(i, 3, 8) * 9, rh = 2 + hash2(i, 4, 11) * 5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((hash2(i, 5, 13) - 0.5) * 1.2);
      ctx.globalAlpha = 0.28 + (i % 3) * 0.12;
      ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
      ctx.restore();
    }
    ctx.globalAlpha = 0.10;
    ctx.strokeStyle = '#0f242b';
    for (let y = 0; y < h; y += 4) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, 3, 3, true);
}

export function makeFloorTex() {
  return makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3b4047';
    ctx.fillRect(0, 0, w, h);
    // Speckled transit anti-slip vinyl
    const specs = ['#596069', '#282c31', '#8a9096', '#c5b89b'];
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = specs[i % specs.length];
      ctx.globalAlpha = 0.25 + (i % 4) * 0.12;
      const x = hash2(i, 9, 1) * w, y = hash2(i, 7, 3) * h;
      const r = 0.8 + hash2(i, 4, 6) * 1.9;
      ctx.fillRect(x, y, r, r);
    }
  }, 6, 14, true);
}

export function makeDenimTex(base = '#3e4d61', hi = '#53657d') {
  return makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = hi;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.24;
    for (let i = -h; i < w + h; i += 3) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - h, h); ctx.stroke();
    }
  }, 5, 7, true);
}

export function makeKnitTex(base = '#b59b78', dark = '#957c5b', light = '#cdb492') {
  return makeTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = (x / 6) % 2 === 0 ? light : dark;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(x, 0, 3, h);
    }
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = dark;
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.5);
  }, 5, 6, true);
}

export function makeSkinTex(base = '#eab896', blush = '#df8b77', stubble = false) {
  return makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    // Warm cheek & nose subsurface blush
    const g1 = ctx.createRadialGradient(w * 0.34, h * 0.54, 4, w * 0.34, h * 0.54, w * 0.16);
    g1.addColorStop(0, blush); g1.addColorStop(1, 'rgba(223,139,119,0)');
    ctx.globalAlpha = 0.34; ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h);
    const g2 = ctx.createRadialGradient(w * 0.66, h * 0.54, 4, w * 0.66, h * 0.54, w * 0.16);
    g2.addColorStop(0, blush); g2.addColorStop(1, 'rgba(223,139,119,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);
    const gn = ctx.createRadialGradient(w * 0.5, h * 0.50, 2, w * 0.5, h * 0.50, w * 0.10);
    gn.addColorStop(0, blush); gn.addColorStop(1, 'rgba(223,139,119,0)');
    ctx.globalAlpha = 0.28; ctx.fillStyle = gn; ctx.fillRect(0, 0, w, h);

    if (stubble) {
      // Soft jaw/chin 5-o'clock shadow + tiny follicle dots (never floating black bars!)
      const gs = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.92);
      gs.addColorStop(0, 'rgba(72,56,48,0)');
      gs.addColorStop(0.45, 'rgba(72,56,48,0.16)');
      gs.addColorStop(1, 'rgba(72,56,48,0.24)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = gs;
      ctx.fillRect(w * 0.2, h * 0.56, w * 0.6, h * 0.38);
      ctx.fillStyle = '#4a382e';
      for (let i = 0; i < 650; i++) {
        const x = w * (0.24 + hash2(i, 1, 19) * 0.52);
        const y = h * (0.60 + hash2(i, 2, 23) * 0.28);
        ctx.globalAlpha = 0.10 + hash2(i, 3, 29) * 0.12;
        ctx.fillRect(x, y, 1.1, 1.1);
      }
    }
  }, 1, 1, true);
}

export function makeIrisTex(main = '#5c7c74', ring = '#2c403b', gold = '#b89b5e') {
  return makeTex(128, 128, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, r = w * 0.48;
    const g = ctx.createRadialGradient(cx, cy, r * 0.18, cx, cy, r);
    g.addColorStop(0, gold);
    g.addColorStop(0.42, main);
    g.addColorStop(0.86, main);
    g.addColorStop(1, ring);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.24, cy + Math.sin(a) * r * 0.24);
      ctx.lineTo(cx + Math.cos(a) * r * 0.90, cy + Math.sin(a) * r * 0.90);
      ctx.stroke();
    }
    ctx.fillStyle = '#11161b';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2); ctx.fill();
  }, 1, 1, true);
}

export function makeSkyTex() {
  return makeTex(64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#6ba6d6');
    g.addColorStop(0.48, '#a8d0ea');
    g.addColorStop(0.78, '#f4dec0');
    g.addColorStop(1.0, '#f7cfa0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }, 1, 1, true);
}

export function makeContactShadowTex() {
  return makeTex(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.48);
    g.addColorStop(0, 'rgba(18,20,25,0.52)');
    g.addColorStop(0.55, 'rgba(18,20,25,0.22)');
    g.addColorStop(1, 'rgba(18,20,25,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }, 1, 1, true);
}

export function makeSignMat(title, sub = '', bg = '#e8c872', fg = '#1e3338', border = '#2c464d') {
  const c = noiseCanvas(512, 192, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border; ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 56px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(title, w / 2, sub ? h * 0.40 : h * 0.52);
    if (sub) {
      ctx.font = '600 28px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(sub, w / 2, h * 0.73);
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.05 });
}

export function makeRouteMapMat() {
  const c = noiseCanvas(512, 140, (ctx, w, h) => {
    ctx.fillStyle = '#f4efe4'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f4e5f'; ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('LIGNE 14  •  GARE CENTRALE  →  LYCÉE PASTEUR', 16, 23);
    ctx.strokeStyle = '#e05a3f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(34, 82); ctx.lineTo(w - 34, 82); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const x = 38 + i * 62;
      ctx.fillStyle = i === 3 ? '#e05a3f' : '#ffffff';
      ctx.strokeStyle = '#1f4e5f'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x, 82, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 });
}

// Geometry helpers
export const rbox = (w, h, d, r = 0.04, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, r);
export const sph = (w = 32, h = 24) => new THREE.SphereGeometry(1, w, h);

export function addMesh(geo, mat, parent, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function tube(parent, pts, radius, mat, tubularSeg = 28, radialSeg = 12, closed = false) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed);
  return addMesh(new THREE.TubeGeometry(curve, tubularSeg, radius, radialSeg, closed), mat, parent);
}

export function cylBetween(parent, a, b, rTop, rBot, mat, seg = 16) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = addMesh(new THREE.CylinderGeometry(rTop, rBot, len, seg), mat, parent);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.sub(va).normalize());
  return m;
}

export function setupComposer(renderer, scene, camera, w, h) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const rt = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.16, 0.55, 0.88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const smaa = new SMAAPass(w, h);
  composer.addPass(smaa);
  return { composer, bloom, smaa };
}
