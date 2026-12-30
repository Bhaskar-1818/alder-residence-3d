import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seed, rr, rand } from './util.js';

// ------------------------------------------------------------------ painted leaf-cluster cards ---------------------------------
// Each card is a transparent quad with a painted cluster of leaves. Hundreds of cards per tree
// give soft, feathery crowns that read far better than low-poly blobs.
function drawCluster(ctx, S, pal, leafCount = 14) {
  ctx.clearRect(0, 0, S, S);
  const leaves = [];
  for (let i = 0; i < leafCount; i++) {
    const a = (i / leafCount) * Math.PI * 2 + rr(-0.5, 0.5);
    const rad = (i === 0 ? 0 : rr(0.12, 0.3)) * S;
    const cx = S * 0.5 + Math.cos(a) * rad;
    const cy = S * 0.5 + Math.sin(a) * rad;
    const ang = a + rr(-1.1, 1.1) + (rand() > 0.5 ? Math.PI : 0);
    const len = rr(0.3, 0.44) * S;
    const wid = len * rr(0.28, 0.4);
    leaves.push({ cx, cy, ang, len, wid, shade: rand(), order: rand() });
  }
  leaves.sort((p, q) => p.order - q.order);
  for (const lf of leaves) {
    ctx.save();
    ctx.translate(lf.cx, lf.cy);
    ctx.rotate(lf.ang);
    const L = lf.len, w = lf.wid;
    const g = ctx.createLinearGradient(0, -w, 0, w);
    const c0 = pal.hi, c1 = lf.shade > 0.45 ? pal.mid : pal.mid2, c2 = pal.dark;
    g.addColorStop(0, c0);
    g.addColorStop(0.45, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-L * 0.5, 0);
    ctx.bezierCurveTo(-L * 0.28, -w, L * 0.22, -w * 0.92, L * 0.5, rr(-0.02, 0.02) * S);
    ctx.bezierCurveTo(L * 0.22, w * 0.9, -L * 0.28, w, -L * 0.5, 0);
    ctx.fill();
    // central vein
    ctx.strokeStyle = pal.vein;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1.2, S * 0.007);
    ctx.beginPath();
    ctx.moveTo(-L * 0.46, 0);
    ctx.quadraticCurveTo(0, -L * 0.025, L * 0.44, 0);
    ctx.stroke();
    // soft highlight along the upper edge
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = pal.hi;
    ctx.lineWidth = Math.max(1.0, S * 0.008);
    ctx.beginPath();
    ctx.moveTo(-L * 0.38, -w * 0.25);
    ctx.quadraticCurveTo(0, -w * 0.78, L * 0.34, -w * 0.3);
    ctx.stroke();
    ctx.restore();
  }
}

function leafTexture(pal, leafCount) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  seed(pal.seed || 7);
  drawCluster(ctx, S, pal, leafCount);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function barkTexture() {
  const W = 128, H = 256;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  seed(4242);
  x.fillStyle = '#5a4637';
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const px = rr(0, W), py = rr(0, H);
    const light = rand() > 0.5;
    x.strokeStyle = light ? `rgba(140,112,86,${rr(0.12, 0.35)})` : `rgba(38,28,22,${rr(0.15, 0.42)})`;
    x.lineWidth = rr(0.8, 2.6);
    x.beginPath();
    x.moveTo(px, py);
    x.bezierCurveTo(px + rr(-5, 5), py + 14, px + rr(-6, 6), py + 28, px + rr(-4, 4), py + 44);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1.5);
  return t;
}

export const LEAF_PALETTES = {
  oak: { seed: 11, hi: '#b7c46a', mid: '#76964a', mid2: '#5f8340', dark: '#2f4f2c', vein: '#dbe3a4' },
  dark: { seed: 23, hi: '#84a866', mid: '#4d7748', mid2: '#3f6a40', dark: '#1f3b2a', vein: '#b9d29a' },
  olive: { seed: 37, hi: '#c9d2a2', mid: '#8fa27c', mid2: '#7b8f6d', dark: '#4a5f49', vein: '#e4e8c8' },
  bush: { seed: 53, hi: '#a7c072', mid: '#6f9550', mid2: '#5a8447', dark: '#2e5030', vein: '#d4e2ac' },
  hedge: { seed: 71, hi: '#7fa062', mid: '#4d7245', mid2: '#3f653f', dark: '#1f3a28', vein: '#a9c58f' },
};

export function createFoliageMaterials() {
  const mats = {};
  for (const [name, pal] of Object.entries(LEAF_PALETTES)) {
    const map = leafTexture(pal, name === 'hedge' || name === 'bush' ? 18 : 14);
    mats[name] = new THREE.MeshStandardMaterial({
      map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86, metalness: 0, vertexColors: true,
      name: 'leaf_' + name,
    });
  }
  const barkMap = barkTexture();
  mats.bark = new THREE.MeshStandardMaterial({ map: barkMap, color: 0xbda58d, roughness: 0.95, metalness: 0, name: 'bark' });
  return mats;
}

// ------------------------------------------------------------------ card cloud primitives ---------------------------------------
const _t = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Vector3();

function pushCard(out, pos, nrm, size, tint, crownCenter) {
  // orthonormal basis around the card normal
  _n.copy(nrm).normalize();
  const up = Math.abs(_n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  _t.crossVectors(up, _n).normalize();
  _b.crossVectors(_n, _t).normalize();
  // random roll
  const roll = rr(0, Math.PI * 2), cs = Math.cos(roll), sn = Math.sin(roll);
  const tx = _t.x * cs + _b.x * sn, ty = _t.y * cs + _b.y * sn, tz = _t.z * cs + _b.z * sn;
  const bx = -_t.x * sn + _b.x * cs, by = -_t.y * sn + _b.y * cs, bz = -_t.z * sn + _b.z * cs;
  const u = size * 0.5, v = size * 0.5;
  const base = out.pos.length / 3;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
  // per-card colour variation
  const g = rr(0.82, 1.1) * tint;
  const wr = rr(0.92, 1.06), wb = rr(0.86, 1.0);
  for (let i = 0; i < 4; i++) {
    const cu = corners[i][0] * u, cv = corners[i][1] * v;
    const px = pos.x + tx * cu + bx * cv, py = pos.y + ty * cu + by * cv, pz = pos.z + tz * cu + bz * cv;
    out.pos.push(px, py, pz);
    // puffy spherical-ish normals blended from the crown centre + the card's own facing
    _c.set(px - crownCenter.x, py - crownCenter.y, pz - crownCenter.z).normalize().multiplyScalar(0.72).addScaledVector(_n, 0.45).normalize();
    out.nor.push(_c.x, _c.y, _c.z);
    out.uv.push(uvs[i][0], uvs[i][1]);
    out.col.push(g * wr, g, g * wb);
  }
  out.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function cardsToGeometry(out) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3));
  g.setIndex(out.idx);
  return g;
}

function randomDir() {
  const z = rr(-1, 1), a = rr(0, Math.PI * 2), r = Math.sqrt(Math.max(0, 1 - z * z));
  return new THREE.Vector3(r * Math.cos(a), z, r * Math.sin(a));
}

// ------------------------------------------------------------------ trees ---------------------------------------------------------
export function bigTree(parent, mat, x, y, h = 5.5, spread = 2.2, kind = 'oak', seedN = 1) {
  seed(seedN * 97 + 131);
  const fol = mat.foliage;
  const g = new THREE.Group();
  g.position.set(x, 0, -y);
  parent.add(g);

  const kindKey = kind === 'olive' ? 'olive' : kind === 'dark' ? 'dark' : 'oak';
  const kindBias = kind === 'olive' ? 0.95 : kind === 'dark' ? 0.86 : 1.0;
  const trunkH = h * 0.46;
  const rBase = 0.048 * h, rTop = 0.03 * h;

  // trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBase, trunkH, 12, 3), fol.bark);
  trunk.position.set(0, trunkH / 2, 0);
  trunk.castShadow = true; trunk.receiveShadow = true;
  g.add(trunk);

  // crown = a handful of overlapping lobes
  const crownC = new THREE.Vector3(0, trunkH + (h - trunkH) * 0.55, 0);
  const nLobes = 9;
  const lobes = [];
  lobes.push({ c: new THREE.Vector3(rr(-0.2, 0.2), h * 0.84, rr(-0.2, 0.2)), r: spread * rr(0.46, 0.56) });
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rr(-0.35, 0.35);
    const rad = spread * rr(0.44, 0.72);
    const yy = trunkH + (h - trunkH) * rr(0.34, 0.68);
    lobes.push({ c: new THREE.Vector3(Math.cos(a) * rad, yy, Math.sin(a) * rad), r: spread * rr(0.34, 0.48) });
  }
  for (let i = 8; i < nLobes + 3; i++) {
    const a = rr(0, Math.PI * 2);
    lobes.push({ c: new THREE.Vector3(Math.cos(a) * spread * 0.3, trunkH + (h - trunkH) * rr(0.55, 0.82), Math.sin(a) * spread * 0.3), r: spread * rr(0.38, 0.5) });
  }

  // branches from the top of the trunk to several lobes
  const branchGeos = [];
  const top = new THREE.Vector3(0, trunkH * 0.86, 0);
  for (let i = 1; i < 8; i++) {
    const end = lobes[i].c.clone().multiplyScalar(0.86); end.y -= 0.15;
    const mid = top.clone().lerp(end, 0.45); mid.y += h * 0.05;
    const curve = new THREE.CatmullRomCurve3([top.clone(), mid, end]);
    const tg = new THREE.TubeGeometry(curve, 7, 0.03 * h * rr(0.7, 1.0), 6, false);
    branchGeos.push(tg);
  }
  branchGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([top.clone(), new THREE.Vector3(0, trunkH + 0.6, 0), lobes[0].c.clone().multiplyScalar(0.7)]), 5, 0.028 * h, 6, false));
  const branches = new THREE.Mesh(mergeGeometries(branchGeos, false), fol.bark);
  branches.castShadow = true; branches.receiveShadow = true;
  g.add(branches);

  // leaf cards
  const out = { pos: [], nor: [], uv: [], col: [], idx: [] };
  for (const lb of lobes) {
    const count = Math.round((kind === 'olive' ? 20 : 24) * Math.max(0.7, lb.r / (spread * 0.45)));
    for (let k = 0; k < count; k++) {
      const dir = randomDir();
      const rr0 = Math.pow(rr(0.5, 1.0), 0.55);
      const p = lb.c.clone().addScaledVector(dir, lb.r * rr0);
      const nrm = dir.clone().multiplyScalar(0.8).add(randomDir().multiplyScalar(0.55)).add(new THREE.Vector3(0, 0.12, 0)).normalize();
      const size = spread * rr(0.3, 0.42);
      pushCard(out, p, nrm, size, kindBias, crownC);
    }
  }
  const canopy = new THREE.Mesh(cardsToGeometry(out), fol[kindKey]);
  canopy.castShadow = true; canopy.receiveShadow = true;
  canopy.name = 'canopy_' + kindKey;
  g.add(canopy);
  return g;
}

// ------------------------------------------------------------------ shrubs + hedges -----------------------------------------------
export function shrub(parent, mat, x, y, r = 0.45, h = 0.5, seedN = 1) {
  seed(seedN * 211 + 17);
  const fol = mat.foliage;
  const center = new THREE.Vector3(x, h * 0.56, -y);
  const out = { pos: [], nor: [], uv: [], col: [], idx: [] };
  const nLobes = 4;
  for (let i = 0; i < nLobes; i++) {
    const a = (i / nLobes) * Math.PI * 2 + rr(-0.4, 0.4);
    const lr = i === 0 ? 0 : r * rr(0.35, 0.55);
    const lc = new THREE.Vector3(x + Math.cos(a) * lr, h * rr(0.48, 0.62), -y + Math.sin(a) * lr);
    const lobeR = r * rr(0.6, 0.78);
    const count = 8;
    for (let k = 0; k < count; k++) {
      const dir = randomDir();
      dir.y = Math.abs(dir.y) * 0.8 + 0.1; dir.normalize();
      const p = lc.clone().addScaledVector(dir, lobeR * rr(0.45, 0.95));
      p.y = Math.max(p.y, 0.1);
      const nrm = dir.clone().add(randomDir().multiplyScalar(0.45)).normalize();
      pushCard(out, p, nrm, Math.max(0.34, r * rr(1.0, 1.35)), rr(0.88, 1.06), center);
    }
  }
  const m = new THREE.Mesh(cardsToGeometry(out), fol.bush);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

// A clipped hedge built from overlapping card clouds along a line (used for the rear boundary).
export function hedgeBlob(parent, mat, x, y, w = 1.8, h = 1.9, d = 0.85, seedN = 1) {
  seed(seedN * 307 + 29);
  const fol = mat.foliage;
  const center = new THREE.Vector3(x, h * 0.55, -y);
  const out = { pos: [], nor: [], uv: [], col: [], idx: [] };
  const lobes = 6;
  for (let i = 0; i < lobes; i++) {
    const lx = x + (i / (lobes - 1) - 0.5) * w * 0.95;
    const lc = new THREE.Vector3(lx, h * rr(0.5, 0.62), -y + rr(-d * 0.15, d * 0.15));
    const count = 11;
    for (let k = 0; k < count; k++) {
      const dir = randomDir();
      const p = new THREE.Vector3(lx + dir.x * w * 0.12, lc.y + dir.y * h * 0.42, -y + dir.z * d * 0.5 + rr(-0.08, 0.08));
      p.y = Math.max(0.15, Math.min(h * 0.98, p.y));
      const nrm = new THREE.Vector3(dir.x, dir.y + 0.2, dir.z).add(randomDir().multiplyScalar(0.4)).normalize();
      pushCard(out, p, nrm, rr(0.7, 0.98), rr(0.86, 1.02), center);
    }
  }
  const m = new THREE.Mesh(cardsToGeometry(out), fol.hedge);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
