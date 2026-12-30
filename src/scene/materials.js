import * as THREE from 'three';
import { createFoliageMaterials } from './foliage.js';

// ------------------------------------------------------------------ texture loading ----------------------------------------
const TEX_BASE = 'assets/textures/';
const MAPS = { diff: 'diff', nor: 'nor_gl', rough: 'rough', ao: 'ao' };

function loadOne(loader, id, map, srgb) {
  const url = `${TEX_BASE}${id}/${id}_${MAPS[map]}_1k.jpg`;
  return new Promise((resolve) => {
    loader.load(
      url,
      (t) => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
        resolve(t);
      },
      undefined,
      () => resolve(null)
    );
  });
}

export async function loadTextures() {
  const loader = new THREE.TextureLoader();
  const ids = [
    'herringbone_parquet', 'oak_wood_planks', 'walnut_veneer', 'oak_veneer_01', 'marble_01', 'floor_tiles_04',
    'long_white_tiles', 'rounded_square_tiled_wall', 'curly_teddy_natural', 'terlenka', 'hessian_380',
    'poly_wool_herringbone', 'caban', 'fabric_leather_02', 'beige_wall_001', 'white_stucco', 'corrugated_iron_02',
    'bitumen', 'leafy_grass', 'grey_stone_path',
  ];
  const out = {};
  await Promise.all(
    ids.map(async (id) => {
      const [diff, nor, rough, ao] = await Promise.all([
        loadOne(loader, id, 'diff', true),
        loadOne(loader, id, 'nor', false),
        loadOne(loader, id, 'rough', false),
        loadOne(loader, id, 'ao', false),
      ]);
      out[id] = { diff, nor, rough, ao };
    })
  );
  return out;
}

// ------------------------------------------------------------------ PBR material factory --------------------------------
function pbr(texSet, opts = {}) {
  const {
    id, tile = 1, color = 0xffffff, roughness = 1, metalness = 0, normalScale = 1,
    roughnessMap = true, aoMap = false, side = THREE.FrontSide, envMapIntensity = 1,
    useMap = true, emissive = 0x000000, emissiveIntensity = 0, sheen = 0, sheenColor = 0xffffff, sheenRoughness = 0.6,
    clearcoat = 0, clearcoatRoughness = 0.1, opacity = 1, transparent = false, bumpScale = 1,
  } = opts;
  const t = texSet ? texSet[id] : null;
  let mat;
  const hasMap = t && t.diff && useMap;
  if (sheen > 0) {
    mat = new THREE.MeshPhysicalMaterial({
      color, roughness, metalness, normalMap: (t && t.nor) || null, roughnessMap: roughnessMap && t && t.rough ? t.rough : null,
      map: hasMap ? t.diff : null, side, envMapIntensity, sheen, sheenColor, sheenRoughness, clearcoat, clearcoatRoughness,
      transparent, opacity,
    });
  } else if (clearcoat > 0) {
    mat = new THREE.MeshPhysicalMaterial({
      color, roughness, metalness, normalMap: (t && t.nor) || null, roughnessMap: roughnessMap && t && t.rough ? t.rough : null,
      map: hasMap ? t.diff : null, side, envMapIntensity, clearcoat, clearcoatRoughness, transparent, opacity,
    });
  } else {
    mat = new THREE.MeshStandardMaterial({
      color, roughness, metalness, normalMap: (t && t.nor) || null, roughnessMap: roughnessMap && t && t.rough ? t.rough : null,
      map: hasMap ? t.diff : null, side, envMapIntensity, transparent, opacity, emissive, emissiveIntensity,
    });
  }
  if (mat.normalMap) mat.normalScale.set(normalScale, normalScale);
  if (aoMap && t && t.ao) {
    t.ao.channel = 0;
    mat.aoMap = t.ao;
    mat.aoMapIntensity = 0.6;
  }
  mat.userData.uvTile = tile;
  mat.userData.texId = id;
  mat.name = opts.name || id || 'mat';
  return mat;
}

function flat(opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: opts.color ?? 0xffffff, roughness: opts.roughness ?? 0.8, metalness: opts.metalness ?? 0,
    emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent, opacity: opts.opacity ?? 1, side: opts.side ?? THREE.FrontSide,
    envMapIntensity: opts.envMapIntensity ?? 1,
  });
  if (opts.map) m.map = opts.map;
  m.name = opts.name || 'flat';
  return m;
}

// ------------------------------------------------------------------ procedural art -----------------------------------------
function makeArtCanvas(kind) {
  const c = document.createElement('canvas');
  const W = 1024, H = 768;
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  let seed = 17;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

  const grain = (n, alpha = 0.05) => {
    for (let i = 0; i < n; i++) {
      x.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 40},${rnd() > 0.5 ? 240 : 30},${rnd() > 0.5 ? 220 : 20},${alpha * rnd()})`;
      x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2);
    }
  };
  const blob = (cx, cy, r, col, alpha = 1) => {
    x.save(); x.globalAlpha = alpha; x.fillStyle = col;
    x.beginPath();
    const pts = 10;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const rr = r * (0.82 + 0.3 * rnd());
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.8;
      if (i === 0) x.moveTo(px, py); else x.quadraticCurveTo(cx + Math.cos(a - 0.2) * rr * 1.1, cy + Math.sin(a - 0.2) * rr * 0.9, px, py);
    }
    x.closePath(); x.fill(); x.restore();
  };

  if (kind === 'botanical1') {
    x.fillStyle = '#ece2d0'; x.fillRect(0, 0, W, H);
    // arch
    x.fillStyle = '#c8673f';
    x.beginPath(); x.moveTo(260, H - 60); x.lineTo(260, 420); x.arc(512, 420, 252, Math.PI, 0); x.lineTo(764, H - 60); x.closePath(); x.fill();
    x.fillStyle = '#b55833';
    x.beginPath(); x.arc(512, 420, 190, Math.PI, 0); x.lineTo(702, H - 60); x.lineTo(322, H - 60); x.closePath(); x.fill();
    // vase silhouette
    x.fillStyle = '#2f2a25';
    x.beginPath(); x.moveTo(450, H - 60); x.quadraticCurveTo(420, 560, 470, 480); x.lineTo(470, 400); x.lineTo(554, 400); x.lineTo(554, 480); x.quadraticCurveTo(604, 560, 574, H - 60); x.closePath(); x.fill();
    // leaves
    for (let i = 0; i < 7; i++) {
      const a = -1.57 + (i - 3) * 0.36;
      const len = 150 + rnd() * 90;
      const bx = 512 + Math.cos(a) * 30, by = 400 + Math.sin(a) * 20;
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
      x.strokeStyle = '#3d4a33'; x.lineWidth = 5; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo((bx + ex) / 2 + Math.cos(a + 1.57) * 30, (by + ey) / 2 + Math.sin(a + 1.57) * 30, ex, ey); x.stroke();
      x.fillStyle = '#55644a'; x.beginPath(); x.ellipse(ex, ey, 34, 14, a, 0, Math.PI * 2); x.fill();
    }
    grain(9000, 0.07);
  } else if (kind === 'botanical2') {
    x.fillStyle = '#efe7d8'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#3a352e'; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.moveTo(540, H - 40); x.bezierCurveTo(500, 520, 560, 330, 470, 110); x.stroke();
    for (let i = 0; i < 9; i++) {
      const t = 0.15 + i * 0.09;
      const bx = 540 - 70 * t + 40 * Math.sin(t * 6), by = H - 40 - t * (H - 150);
      const side = i % 2 ? 1 : -1;
      x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + side * 90, by - 40, bx + side * 130 + 20, by - 120); x.stroke();
      x.fillStyle = 'rgba(108,122,86,0.85)';
      x.beginPath(); x.ellipse(bx + side * 95, by - 78, 44, 18, side * -0.7, 0, Math.PI * 2); x.fill();
    }
    grain(8000, 0.06);
  } else if (kind === 'dining') {
    // abstract desert dusk horizon
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f1e4cf'); g.addColorStop(0.42, '#eccaa6'); g.addColorStop(0.62, '#d98d5c'); g.addColorStop(1, '#8d4a31');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // sun
    const sg = x.createRadialGradient(700, 330, 10, 700, 330, 190);
    sg.addColorStop(0, 'rgba(255,238,200,0.98)'); sg.addColorStop(0.35, 'rgba(250,214,160,0.65)'); sg.addColorStop(1, 'rgba(250,214,160,0)');
    x.fillStyle = sg; x.fillRect(440, 60, 520, 540);
    x.fillStyle = '#f7e3bd'; x.beginPath(); x.arc(700, 330, 96, 0, Math.PI * 2); x.fill();
    // dunes
    const dune = (y0, amp, col, ph) => {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H); x.lineTo(0, y0);
      for (let i = 0; i <= 20; i++) { const px = (i / 20) * W; const py = y0 + Math.sin(i * 0.55 + ph) * amp + Math.sin(i * 1.3 + ph * 2) * amp * 0.35; x.lineTo(px, py); }
      x.lineTo(W, H); x.closePath(); x.fill();
    };
    dune(470, 42, 'rgba(160,78,46,0.55)', 0.4);
    dune(540, 50, '#92492f', 1.6);
    dune(610, 44, '#6e3726', 2.9);
    dune(680, 36, '#472317', 4.1);
    // brush strokes
    for (let i = 0; i < 380; i++) {
      const yy = 80 + rnd() * (H - 160);
      x.strokeStyle = `rgba(${rnd() > 0.5 ? 255 : 60},${rnd() > 0.5 ? 230 : 40},${rnd() > 0.5 ? 200 : 30},${0.035 + rnd() * 0.05})`;
      x.lineWidth = 2 + rnd() * 9;
      x.beginPath(); const sx = rnd() * W, sy = yy; x.moveTo(sx, sy); x.lineTo(sx + 60 + rnd() * 220, sy + (rnd() - 0.5) * 10); x.stroke();
    }
    // subtle canvas frame
    x.strokeStyle = 'rgba(40,25,18,0.25)'; x.lineWidth = 26; x.strokeRect(0, 0, W, H);
  } else if (kind === 'abstract1') {
    x.fillStyle = '#e7dccb'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#b86a45'; x.beginPath(); x.arc(360, 430, 210, 0.4, Math.PI * 1.75); x.arc(360, 430, 140, Math.PI * 1.75, 0.4, true); x.fill();
    x.fillStyle = '#4e5a43'; x.beginPath(); x.ellipse(660, 280, 170, 120, -0.4, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#d8b98b'; x.beginPath(); x.ellipse(650, 520, 160, 100, 0.3, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#2c261f'; x.lineWidth = 9; x.beginPath(); x.moveTo(180, 610); x.bezierCurveTo(420, 500, 560, 690, 860, 520); x.stroke();
    grain(10000, 0.08);
  } else if (kind === 'abstract2') {
    x.fillStyle = '#e9dfcf'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#7d8a68'; x.fillRect(90, 90, 330, 390);
    x.fillStyle = '#c98a5d'; x.beginPath(); x.arc(560, 260, 150, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#3b342c'; x.fillRect(430, 440, 500, 210);
    x.fillStyle = '#eadfcb'; x.beginPath(); x.arc(640, 520, 62, 0, Math.PI * 2); x.fill();
    grain(9000, 0.08);
  } else {
    // abstract3 — warm arcs
    x.fillStyle = '#eadfce'; x.fillRect(0, 0, W, H);
    const cols = ['#d8b48b', '#c6774b', '#8e9a76', '#4a4034', '#e8cfae'];
    for (let i = 0; i < 5; i++) {
      x.fillStyle = cols[i];
      x.beginPath(); x.arc(180 + i * 170, 560 - i * 60, 240 - i * 30, Math.PI, Math.PI * 2); x.fill();
    }
    grain(9000, 0.08);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ------------------------------------------------------------------ build materials -----------------------------------------
export function createMaterials(tex) {
  const M = {};

  // ---------- architecture ----------
  M.wall = pbr(tex, { id: 'beige_wall_001', tile: 2.2, color: 0xf6efe4, roughness: 0.95, normalScale: 0.35 });
  M.wall.name = 'wall';
  M.wallExt = pbr(tex, { id: 'white_stucco', tile: 0.7, color: 0xe4d4be, roughness: 0.96, normalScale: 1.1 });
  M.wallExt.name = 'wallExt';
  M.wallExtDark = pbr(tex, { id: 'white_stucco', tile: 0.7, color: 0x6b6660, roughness: 0.95, normalScale: 1.1 });
  M.ceiling = flat({ color: 0xf3ede3, roughness: 0.96, name: 'ceiling' });
  M.floorOak = pbr(tex, { id: 'herringbone_parquet', tile: 1.35, color: 0xfff4e4, roughness: 0.62, normalScale: 0.7, clearcoat: 0.22, clearcoatRoughness: 0.35 });
  M.floorOak.name = 'floorOak';
  M.floorOakBed = pbr(tex, { id: 'oak_wood_planks', tile: 2.2, color: 0xffeedd, roughness: 0.62, normalScale: 0.6, clearcoat: 0.18, clearcoatRoughness: 0.4 });
  M.floorStone = pbr(tex, { id: 'marble_01', tile: 1.55, color: 0xf7efe2, roughness: 0.42, normalScale: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.25 });
  M.floorTerrazzo = pbr(tex, { id: 'floor_tiles_04', tile: 1.2, color: 0xf6ecdc, roughness: 0.55, normalScale: 0.5 });
  M.tileWhite = pbr(tex, { id: 'long_white_tiles', tile: 0.95, color: 0xf7f1e6, roughness: 0.5, normalScale: 0.9, clearcoat: 0.3, clearcoatRoughness: 0.2 });
  M.tileRounded = pbr(tex, { id: 'rounded_square_tiled_wall', tile: 0.65, color: 0xe9dcc8, roughness: 0.72, normalScale: 0.9 });
  M.terracottaTile = flat({ color: 0xb46a45, roughness: 0.78, name: 'terracottaTile' });
  M.roof = pbr(tex, { id: 'bitumen', tile: 2.5, color: 0x6a655f, roughness: 0.9 });
  M.roofMetal = pbr(tex, { id: 'corrugated_iron_02', tile: 1.8, color: 0xb9b2a8, roughness: 0.6, metalness: 0.5, normalScale: 1.2 });
  M.grass = pbr(tex, { id: 'leafy_grass', tile: 2.2, color: 0x9dbb78, roughness: 0.96, normalScale: 1.0 });
  M.grassDark = pbr(tex, { id: 'leafy_grass', tile: 2.2, color: 0x6f8a55, roughness: 0.97, normalScale: 1.0 });
  M.stonePath = pbr(tex, { id: 'grey_stone_path', tile: 1.5, color: 0xe8dccb, roughness: 0.9, normalScale: 1.1 });
  M.gravel = pbr(tex, { id: 'grey_stone_path', tile: 0.9, color: 0xd9cdb9, roughness: 0.95, normalScale: 1.3 });

  // ---------- wood ----------
  M.oak = pbr(tex, { id: 'oak_veneer_01', tile: 0.9, color: 0xf3dcb9, roughness: 0.55, normalScale: 0.4, clearcoat: 0.15, clearcoatRoughness: 0.45 });
  M.oak.name = 'oak';
  M.oakCarcass = pbr(tex, { id: 'oak_veneer_01', tile: 0.9, color: 0xe9d0ab, roughness: 0.6, normalScale: 0.3 });
  M.oakDoor = pbr(tex, { id: 'oak_veneer_01', tile: 1.1, color: 0xf1dab8, roughness: 0.5, normalScale: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.4 });
  M.oakDark = pbr(tex, { id: 'oak_veneer_01', tile: 0.9, color: 0x9a7a58, roughness: 0.58, normalScale: 0.4 });
  M.walnut = pbr(tex, { id: 'walnut_veneer', tile: 0.85, color: 0x8a5f43, roughness: 0.52, normalScale: 0.45, clearcoat: 0.15, clearcoatRoughness: 0.4 });
  M.walnut.name = 'walnut';
  M.walnutDoor = pbr(tex, { id: 'walnut_veneer', tile: 1.1, color: 0x7d553c, roughness: 0.5, normalScale: 0.45, clearcoat: 0.2, clearcoatRoughness: 0.4 });
  M.walnutDark = pbr(tex, { id: 'walnut_veneer', tile: 0.85, color: 0x5f4030, roughness: 0.55, normalScale: 0.45 });
  M.plinthDark = flat({ color: 0x2a2520, roughness: 0.7 });
  M.bark = flat({ color: 0x6b5746, roughness: 0.95 });
  M.soil = flat({ color: 0x35291f, roughness: 1 });
  M.slatFelt = flat({ color: 0x1c1916, roughness: 0.98 });

  // ---------- metals & glass ----------
  M.brass = flat({ color: 0xc9a15a, roughness: 0.28, metalness: 1, envMapIntensity: 1.15 });
  M.brass.name = 'brass';
  M.bronzeFrame = flat({ color: 0x2b2622, roughness: 0.42, metalness: 0.85 });
  M.steel = flat({ color: 0xc8c6c0, roughness: 0.22, metalness: 1 });
  M.steelDark = flat({ color: 0x3a3a3c, roughness: 0.35, metalness: 0.9 });
  M.chrome = flat({ color: 0xe6e6e6, roughness: 0.06, metalness: 1 });
  M.gold = flat({ color: 0xd8b26a, roughness: 0.18, metalness: 1 });
  M.black = flat({ color: 0x0c0c0d, roughness: 0.3, metalness: 0.2 });
  M.ovenGlass = flat({ color: 0x08090a, roughness: 0.08, metalness: 0.3 });
  M.tvPanel = flat({ color: 0x050607, roughness: 0.06, metalness: 0.4 });
  M.mirror = flat({ color: 0xdfe4e6, roughness: 0.02, metalness: 1, envMapIntensity: 1.3 });
  M.glass = new THREE.MeshPhysicalMaterial({
    color: 0xe8f0f2, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.14, side: THREE.DoubleSide,
    envMapIntensity: 1.2, depthWrite: false,
  });
  M.glass.name = 'glass';
  M.glassClear = new THREE.MeshPhysicalMaterial({
    color: 0xf2f6f6, roughness: 0.0, metalness: 0, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4,
  });
  M.showerGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdfeaec, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.3,
  });
  M.water = new THREE.MeshStandardMaterial({ color: 0x8fb9c4, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.72, envMapIntensity: 1.4 });
  M.oliveOilGlass = new THREE.MeshPhysicalMaterial({ color: 0x5e4a1e, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.85, envMapIntensity: 1.2 });

  // ---------- stone ----------
  M.travertine = pbr(tex, { id: 'marble_01', tile: 1.1, color: 0xf6ead4, roughness: 0.45, normalScale: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3 });
  M.travertine.name = 'travertine';
  M.travertineMatte = pbr(tex, { id: 'marble_01', tile: 1.1, color: 0xf3e5cd, roughness: 0.75, normalScale: 0.5 });
  M.travertinePot = pbr(tex, { id: 'marble_01', tile: 0.6, color: 0xeee0c8, roughness: 0.8, normalScale: 0.5 });
  M.travertineDark = pbr(tex, { id: 'marble_01', tile: 1.0, color: 0xc9b08c, roughness: 0.5, normalScale: 0.4 });

  // ---------- fabrics ----------
  const fab = (id, tile, color, extra = {}) =>
    pbr(tex, { id, tile, color, roughness: 0.96, normalScale: 1.1, sheen: 0.6, sheenColor: 0xfff4e6, sheenRoughness: 0.7, ...extra });
  M.boucle = fab('curly_teddy_natural', 0.2, 0xf2e6d4);
  M.boucle.name = 'boucle';
  M.boucleDark = fab('curly_teddy_natural', 0.2, 0xd9c3a6);
  M.boucleOlive = fab('curly_teddy_natural', 0.2, 0x8b8b62);
  M.boucleRust = fab('curly_teddy_natural', 0.2, 0xc06a44);
  M.boucleOat = fab('curly_teddy_natural', 0.2, 0xdccab0);
  M.linenSand = fab('terlenka', 0.55, 0xd9c2a0);
  M.linenCream = fab('terlenka', 0.55, 0xefe4d0);
  M.linenDrape = fab('terlenka', 0.5, 0xe9dcc6, { roughness: 1 });
  M.linenSheer = fab('terlenka', 0.5, 0xf4ead8, { transparent: true, opacity: 0.82, roughness: 1 });
  M.sheetWhite = fab('terlenka', 0.5, 0xf6f1e8);
  M.sheetCream = fab('terlenka', 0.5, 0xefe4cf);
  M.duvetWhite = fab('terlenka', 0.62, 0xf3ede2);
  M.duvetSand = fab('terlenka', 0.62, 0xd8c2a1);
  M.pillowOat = fab('terlenka', 0.5, 0xe6d6bc);
  M.pillowWhite = fab('terlenka', 0.5, 0xf4efe6);
  M.throwOlive = fab('caban', 0.36, 0x7c8157);
  M.throwCream = fab('terlenka', 0.5, 0xece0cb);
  M.throwRust = fab('caban', 0.36, 0xb65e38);
  M.cord = pbr(tex, { id: 'hessian_380', tile: 0.16, color: 0xe9d8bb, roughness: 0.95, normalScale: 0.8 });
  M.leatherTan = pbr(tex, { id: 'fabric_leather_02', tile: 0.5, color: 0xc98f5c, roughness: 0.55, normalScale: 0.9 });
  M.leatherCognac = pbr(tex, { id: 'fabric_leather_02', tile: 0.5, color: 0x9a5e34, roughness: 0.5, normalScale: 0.9 });
  M.rugWool = fab('poly_wool_herringbone', 0.9, 0xe6dccd, { normalScale: 1.0 });
  M.rugLiving = fab('poly_wool_herringbone', 1.0, 0xd9cbb6, { normalScale: 1.0 });
  M.rugRunner = fab('poly_wool_herringbone', 0.7, 0xb9a488, { normalScale: 1.0 });
  M.rugJute = pbr(tex, { id: 'hessian_380', tile: 0.7, color: 0xd8c2a0, roughness: 1 });
  M.seagrass = pbr(tex, { id: 'hessian_380', tile: 0.25, color: 0xc9b08a, roughness: 0.95, normalScale: 1.2 });

  // ---------- ceramics & decor ----------
  M.ceramicLamp = flat({ color: 0xe9dcc6, roughness: 0.34 });
  M.ceramicVase = flat({ color: 0xd9c7aa, roughness: 0.42 });
  M.ceramicMatte = flat({ color: 0xe6dbc8, roughness: 0.8 });
  M.ceramicWhite = flat({ color: 0xf2eee6, roughness: 0.3 });
  M.ceramicDark = flat({ color: 0x3a332c, roughness: 0.5 });
  M.ceramicSpeckle = flat({ color: 0xcbb89c, roughness: 0.72 });
  M.terracottaPot = flat({ color: 0xb06b4b, roughness: 0.85 });
  M.seagrass.name = 'seagrass';
  M.lampShade = flat({ color: 0xf1e5cf, roughness: 0.9, emissive: 0xffc880, emissiveIntensity: 0.35, side: THREE.DoubleSide });
  M.lampShadeTop = flat({ color: 0xe8dcc6, roughness: 0.9 });
  M.opalGlow = flat({ color: 0xfff3dd, roughness: 0.35, emissive: 0xffd7a0, emissiveIntensity: 0.95 });
  M.opalGlow.name = 'opalGlow';
  M.bulb = flat({ color: 0xfff2d8, roughness: 0.4, emissive: 0xffd9a0, emissiveIntensity: 1.25 });
  M.coveGlow = flat({ color: 0xfff0d8, roughness: 0.6, emissive: 0xffd9a8, emissiveIntensity: 0.9 });
  M.candleWax = flat({ color: 0xf0e6d2, roughness: 0.6 });
  M.paper = flat({ color: 0xf1eadc, roughness: 0.9 });
  M.bookRust = flat({ color: 0xb0613c, roughness: 0.8 });
  M.bookCream = flat({ color: 0xe2d5bd, roughness: 0.85 });
  M.bookOlive = flat({ color: 0x6d7652, roughness: 0.8 });
  M.bookNavy = flat({ color: 0x2c3a4a, roughness: 0.8 });
  M.bookCharcoal = flat({ color: 0x2e2c2a, roughness: 0.8 });
  M.fruitYellow = flat({ color: 0xe2b84a, roughness: 0.55 });
  M.fruitOrange = flat({ color: 0xd97b3a, roughness: 0.55 });
  M.fruitGreen = flat({ color: 0x9aa852, roughness: 0.55 });
  M.marbleWhite = flat({ color: 0xf0ebe2, roughness: 0.25 });
  M.towelOat = fab('terlenka', 0.3, 0xe4d7bf);
  M.towelOlive = fab('terlenka', 0.3, 0x8a8c66);
  M.soap = flat({ color: 0xd9c7a8, roughness: 0.5 });
  M.shampoo = flat({ color: 0x4d4436, roughness: 0.35 });
  M.shampooLight = flat({ color: 0xe8dcc2, roughness: 0.4 });

  // ---------- foliage ----------
  M.leaf = flat({ color: 0x5f7a3f, roughness: 0.62, side: THREE.DoubleSide });
  M.leafOlive = flat({ color: 0x7f8c68, roughness: 0.7, side: THREE.DoubleSide });
  M.leafFicus = flat({ color: 0x44633a, roughness: 0.55, side: THREE.DoubleSide });
  M.leafHerb = flat({ color: 0x6f8c4c, roughness: 0.6, side: THREE.DoubleSide });
  M.leafDark = flat({ color: 0x3f5a33, roughness: 0.65, side: THREE.DoubleSide });
  M.hedge = flat({ color: 0x3d5733, roughness: 0.85 });
  M.trunk = flat({ color: 0x5b4a3c, roughness: 0.95 });
  M.bush = flat({ color: 0x556b3a, roughness: 0.85 });
  M.foliage = createFoliageMaterials();

  // ---------- art ----------
  M.artBotanical1 = flat({ map: makeArtCanvas('botanical1'), roughness: 0.85 });
  M.artBotanical2 = flat({ map: makeArtCanvas('botanical2'), roughness: 0.85 });
  M.artDining = flat({ map: makeArtCanvas('dining'), color: 0x8a7f73, roughness: 0.9 });
  M.artAbstract1 = flat({ map: makeArtCanvas('abstract1'), roughness: 0.85 });
  M.artAbstract2 = flat({ map: makeArtCanvas('abstract2'), roughness: 0.85 });
  M.artAbstract3 = flat({ map: makeArtCanvas('abstract3'), roughness: 0.85 });

  // ---------- outdoor ----------
  M.planterConcrete = pbr(tex, { id: 'white_stucco', tile: 1.0, color: 0xb8b0a2, roughness: 0.95, normalScale: 0.6 });
  M.facadeWood = pbr(tex, { id: 'walnut_veneer', tile: 0.8, color: 0x7a5a44, roughness: 0.6, normalScale: 0.5 });
  M.foundation = pbr(tex, { id: 'white_stucco', tile: 1.2, color: 0x9c958a, roughness: 0.95, normalScale: 0.6 });
  M.soffitWood = pbr(tex, { id: 'oak_veneer_01', tile: 0.6, color: 0xc79a6b, roughness: 0.7, normalScale: 0.5 });
  M.roofEdge = flat({ color: 0x201d1a, roughness: 0.55, metalness: 0.25, name: 'roofEdge' });
  M.cladWood = pbr(tex, { id: 'walnut_veneer', tile: 1.4, color: 0x7c5940, roughness: 0.62, normalScale: 0.65 });
  M.deckWood = pbr(tex, { id: 'oak_wood_planks', tile: 1.1, color: 0xc19a70, roughness: 0.8, normalScale: 0.7 });
  M.doormat = pbr(tex, { id: 'hessian_380', tile: 0.35, color: 0x4a4137, roughness: 1 });
  M.outdoorFabric = fab('terlenka', 0.5, 0xe6dcc8);
  M.bloomPeach = flat({ color: 0xe9a87f, roughness: 0.7 });
  M.bloomCream = flat({ color: 0xf0e4cc, roughness: 0.7 });
  M.bloomRose = flat({ color: 0xd98a80, roughness: 0.7 });

  return M;
}
