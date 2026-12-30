import * as THREE from 'three';
import { pbox, pcyl, plathe, pgroup, cbox, rbox, RoundedBox, addMesh, seed, rr, rand } from './util.js';
import {
  rotFor, tableLamp, wallSconce, pendantGlobe, flushDisc, ceilingTrackSpot,
  cabinet, vase, branches, bookStack, bowl, candle, artFrame, mirrorRound, curtainPanel,
  pottedTree, tray, roundTable,
} from './props.js';

const H = 2.7;

// ------------------------------------------------------------------ bed ------------------------------------------------
// Local group: origin at bed centre on floor, +Y (plan) points toward the headboard.
function makeBed(parent, mat, cx, cy, w, l, headDir, P) {
  const g = pgroup(parent, cx, cy, 0, rotFor[headDir]);
  const hl = l / 2; // half length, head at +hl
  // recessed plinth
  const plinth = new THREE.Mesh(RoundedBox(w - 0.18, 0.2, l - 0.22, 0.02, 2), mat.oakDark);
  plinth.position.set(0, 0.11, 0.02);
  g.add(plinth);
  // upholstered base
  const base = new THREE.Mesh(RoundedBox(w, 0.24, l, 0.05, 4), P.base);
  base.position.set(0, 0.34, 0);
  g.add(base);
  // mattress
  const mat_t = new THREE.Mesh(RoundedBox(w - 0.06, 0.25, l - 0.08, 0.08, 5), mat.sheetWhite);
  mat_t.position.set(0, 0.585, 0.0);
  g.add(mat_t);
  // duvet
  const duvMat = P.duvet;
  const duvLen = l - 0.5;
  const duvet = new THREE.Mesh(RoundedBox(w + 0.08, 0.13, duvLen, 0.065, 5), duvMat);
  duvet.position.set(0, 0.72, -l / 2 + duvLen / 2 + 0.02);
  g.add(duvet);
  // folded cuff at the head edge of the duvet
  const cuff = new THREE.Mesh(RoundedBox(w + 0.1, 0.07, 0.26, 0.035, 5), P.cuff || mat.sheetCream);
  cuff.position.set(0, 0.785, hl - 0.42);
  g.add(cuff);
  // side drapes: thin rounded slabs hanging over both sides
  for (const s of [-1, 1]) {
    const drape = new THREE.Mesh(RoundedBox(0.07, 0.3, duvLen - 0.1, 0.035, 4), duvMat);
    drape.position.set(s * (w / 2 + 0.055), 0.56, -l / 2 + duvLen / 2 + 0.02);
    g.add(drape);
  }
  // sleeping pillows
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(RoundedBox(w * 0.4, 0.16, 0.44, 0.075, 6), P.pillow || mat.pillowOat);
    p.position.set(s * w * 0.215, 0.76, hl - 0.33);
    p.rotation.x = 0.12;
    p.rotation.y = s * 0.04;
    g.add(p);
  }
  // euro shams leaning on the headboard
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(RoundedBox(w * 0.36, 0.56, 0.17, 0.075, 6), P.sham || mat.sheetCream);
    p.position.set(s * w * 0.22, 0.99, hl - 0.15);
    p.rotation.x = 0.2;
    g.add(p);
  }
  // lumbar accent cushion
  if (P.accent) {
    const p = new THREE.Mesh(RoundedBox(w * 0.42, 0.3, 0.13, 0.06, 6), P.accent);
    p.position.set(0, 0.86, hl - 0.47);
    p.rotation.x = 0.35;
    g.add(p);
  }
  // throw across the foot corner
  if (P.throw) {
    const t = new THREE.Mesh(RoundedBox(w * 0.44, 0.045, 0.52, 0.022, 4), P.throw);
    t.position.set(w * 0.23, 0.795, -hl + 0.42);
    g.add(t);
    const t2 = new THREE.Mesh(RoundedBox(0.045, 0.3, 0.5, 0.022, 4), P.throw);
    t2.position.set(w / 2 + 0.07, 0.62, -hl + 0.42);
    g.add(t2);
  }
  // headboard
  const hbMat = P.headboard || mat.boucle;
  const hz0 = 0.26;
  const hz1 = P.headH || 1.18;
  if (P.headStyle === 'fluted') {
    // walnut fluted panel + oak backing
    const back = new THREE.Mesh(RoundedBox(w + 0.3, 0.07, hz1 - hz0 + 0.08, 0.02, 2), mat.walnut);
    back.position.set(0, (hz0 + hz1) / 2, hl + 0.065);
    g.add(back);
    const n = Math.floor((w + 0.26) / 0.055);
    for (let i = 0; i < n; i++) {
      const x = -(w + 0.26) / 2 + 0.03 + (i * (w + 0.26 - 0.06)) / (n - 1);
      const rib = new THREE.Mesh(RoundedBox(0.03, hz1 - hz0, 0.06, 0.014, 4), mat.walnut);
      rib.position.set(x, (hz0 + hz1) / 2, hl + 0.012);
      g.add(rib);
    }
  } else {
    // oak frame behind the upholstered channel panel
    const frame = new THREE.Mesh(RoundedBox(w + 0.32, 0.07, 0.09, 0.02, 2), mat.oakDark);
    frame.position.set(0, (hz0 + hz1) / 2, hl + 0.055);
    g.add(frame);
    // channel tufts
    const n = Math.round((w + 0.28) / 0.135);
    const cw = (w + 0.28) / n;
    for (let i = 0; i < n; i++) {
      const x = -(w + 0.28) / 2 + cw * (i + 0.5);
      const ch = new THREE.Mesh(RoundedBox(cw - 0.004, hz1 - hz0, 0.1, 0.028, 5), hbMat);
      ch.position.set(x, (hz0 + hz1) / 2, hl + 0.015);
      g.add(ch);
    }
  }
  return g;
}

function nightstand(parent, mat, x0, y0, x1, y1, zTop = 0.5, face = 'S') {
  // floating walnut box with a drawer front + small brass pull
  const g = cabinet(parent, mat, x0, y0, x1, y1, zTop - 0.17, zTop, { doors: 1, face, handlePos: 0.5, handleH: 0.012, handleZ: zTop - 0.045, pull: 'brass', handleTop: true });
  return g;
}

export function buildBedrooms(root, mat) {
  const g = new THREE.Group();
  g.name = 'bedrooms';
  root.add(g);

  // ============================================================ BEDROOM 1 (master) =====================================
  {
    const P = {
      base: mat.linenSand, duvet: mat.duvetWhite, cuff: mat.sheetCream, pillow: mat.pillowOat, sham: mat.duvetWhite,
      accent: mat.boucleRust, throw: mat.throwOlive, headboard: mat.boucle, headH: 1.22, headStyle: 'channels',
    };
    makeBed(g, mat, 1.61, 7.72, 1.9, 2.08, 'N', P);

    // rug
    pbox(g, mat.rugWool, 0.32, 6.42, 2.9, 8.3, 0.004, 0.016, { castShadow: false });
    // bench at foot of bed
    const bench = pgroup(g, 1.61, 6.36, 0, 0);
    const bf = new THREE.Mesh(RoundedBox(1.24, 0.06, 0.38, 0.02, 2), mat.oak);
    bf.position.set(0, 0.39, 0);
    bench.add(bf);
    const bc = new THREE.Mesh(RoundedBox(1.22, 0.1, 0.36, 0.045, 4), mat.boucleOlive);
    bc.position.set(0, 0.47, 0);
    bench.add(bc);
    for (const sx of [-0.52, 0.52]) for (const sy of [-0.13, 0.13]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.36, 12), mat.oak);
      leg.position.set(sx, 0.18, sy);
      bench.add(leg);
    }
    // dresser along the south wall
    cabinet(g, mat, 0.52, 5.82, 2.18, 6.2, 0.18, 0.78, { doors: 3, face: 'N', legs: 0.18, handlePos: 0.5, handleH: 0.14, handleZ: 0.64, body: mat.walnut });
    // decor on dresser
    vase(g, mat, 0.82, 5.99, 0.78, { kind: 'gourd', mat: mat.ceramicMatte, scale: 1.15 });
    branches(g, mat, 0.82, 5.99, 1.06, { h: 0.5, seed: 21 });
    bookStack(g, mat, 1.3, 6.02, 0.78, { n: 3 });
    bowl(g, mat, 1.85, 6.0, 0.78, { r: 0.12, mat: mat.brass, });
    // art above dresser
    artFrame(g, mat, 1.35, 5.79, 1.62, 0.72, 0.5, 'N', mat.artBotanical1, { frameMat: mat.oakDark });
    artFrame(g, mat, 1.78, 5.79, 1.36, 0.36, 0.46, 'N', mat.artBotanical2, { frameMat: mat.oakDark });

    // nightstands + lamps + sconces (head north)
    nightstand(g, mat, 0.2, 8.34, 0.56, 8.78, 0.5, 'S');
    nightstand(g, mat, 2.66, 8.34, 3.02, 8.78, 0.5, 'S');
    tableLamp(g, mat, 0.38, 8.55, 0.5, { style: 'ceramic' });
    tableLamp(g, mat, 2.84, 8.55, 0.5, { style: 'mushroom' });
    wallSconce(g, mat, 0.38, 8.815, 1.48, 'S');
    wallSconce(g, mat, 2.84, 8.815, 1.48, 'S');

    // curtains west window (y 6.37..8.22 on x=0.15)
    curtainPanel(g, mat.linenDrape, 0.3, 8.34, 'y', 0.46, 0.02, 2.64, { folds: 4, depth: 0.04 });
    curtainPanel(g, mat.linenDrape, 0.3, 6.24, 'y', 0.44, 0.02, 2.64, { folds: 4, depth: 0.04 });
    // curtain track
    pbox(g, mat.bronzeFrame, 0.24, 6.1, 0.28, 8.5, 2.64, 2.68);
    // flush ceiling light
    flushDisc(g, mat, 1.6, 7.3, 0.2);
    // plant on the nook
    pottedTree(g, mat, 3.35, 6.35, { h: 1.5, kind: 'ficus', potR: 0.2, potH: 0.36, potMat: mat.terracottaPot });
    // sheer linen armchair in the corner nook
    // (simple slipper chair)
    const chair = pgroup(g, 3.42, 6.0, 0, -0.5);
    const cs = new THREE.Mesh(RoundedBox(0.6, 0.3, 0.62, 0.07, 5), mat.boucle);
    cs.position.set(0, 0.3, 0);
    chair.add(cs);
    const cb = new THREE.Mesh(RoundedBox(0.6, 0.52, 0.16, 0.07, 5), mat.boucle);
    cb.position.set(0, 0.58, -0.24);
    cb.rotation.x = -0.15;
    chair.add(cb);
    const cp = new THREE.Mesh(RoundedBox(0.34, 0.3, 0.1, 0.05, 4), mat.boucleRust);
    cp.position.set(0, 0.56, -0.1);
    cp.rotation.x = -0.25;
    chair.add(cp);
  }

  // ============================================================ BEDROOM 2 ===============================================
  {
    const P = {
      base: mat.boucleOlive, duvet: mat.duvetSand, cuff: mat.sheetCream, pillow: mat.pillowWhite, sham: mat.duvetWhite,
      accent: mat.boucleRust, throw: mat.throwCream, headboard: mat.boucleOlive, headH: 1.12, headStyle: 'channels',
    };
    makeBed(g, mat, 1.61, 2.06, 1.62, 2.06, 'S', P);
    // rug
    pbox(g, mat.rugJute, 0.42, 1.55, 2.86, 3.35, 0.004, 0.016, { castShadow: false });
    // console / dresser on north wall (y=3.96)
    cabinet(g, mat, 0.6, 3.54, 2.1, 3.94, 0.16, 0.8, { doors: 3, face: 'S', legs: 0.16, handleH: 0.14, handleZ: 0.66, body: mat.oak });
    mirrorRound(g, mat, 1.35, 3.955, 1.66, 0.4, 'S', { ring: 0.02 });
    tableLamp(g, mat, 0.82, 3.76, 0.8, { style: 'brass' });
    vase(g, mat, 1.78, 3.74, 0.8, { kind: 'round', mat: mat.ceramicVase });
    branches(g, mat, 1.78, 3.74, 1.03, { h: 0.42, seed: 33, n: 4 });
    bookStack(g, mat, 1.25, 3.72, 0.8, { n: 2, rot: 0.3 });
    // art on west wall? window there. Add art above bed on wall I5 north side? no.
    // nightstands + lamps + sconces (head south: nightstands at south end)
    nightstand(g, mat, 0.2, 0.95, 0.56, 1.4, 0.5, 'N');
    nightstand(g, mat, 2.66, 0.95, 3.02, 1.4, 0.5, 'N');
    tableLamp(g, mat, 0.38, 1.16, 0.5, { style: 'mushroom' });
    tableLamp(g, mat, 2.84, 1.16, 0.5, { style: 'ceramic' });
    wallSconce(g, mat, 0.38, 0.915, 1.45, 'N');
    wallSconce(g, mat, 2.84, 0.915, 1.45, 'N');
    // curtain west window (y 1.55..3.37)
    curtainPanel(g, mat.linenDrape, 0.3, 1.44, 'y', 0.42, 0.02, 2.64, { folds: 4, depth: 0.04 });
    curtainPanel(g, mat.linenDrape, 0.3, 3.34, 'y', 0.42, 0.02, 2.64, { folds: 4, depth: 0.04 });
    pbox(g, mat.bronzeFrame, 0.24, 1.32, 0.28, 3.5, 2.64, 2.68);
    flushDisc(g, mat, 1.6, 2.2, 0.18);
    // plant
    pottedTree(g, mat, 3.5, 3.66, { h: 1.35, kind: 'ficus', potR: 0.17, potH: 0.32, potMat: mat.ceramicVase });
    // linen laundry basket
    const basket = pgroup(g, 2.84, 3.72, 0, 0);
    plathe(basket, mat.seagrass, [[0, 0], [0.17, 0], [0.2, 0.42], [0.19, 0.44], [0.17, 0.42], [0.15, 0.02], [0, 0.02]], 0, 0, 0, { seg: 28 });
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), mat.duvetWhite);
    bl.scale.set(1, 0.5, 1);
    bl.position.set(0, 0.42, 0);
    basket.add(bl);
  }

  // ============================================================ BEDROOM 3 ===============================================
  {
    const P = {
      base: mat.linenSand, duvet: mat.duvetSand, cuff: mat.sheetCream, pillow: mat.pillowOat, sham: mat.sheetCream,
      accent: mat.boucleOlive, throw: mat.throwRust, headboard: mat.walnut, headH: 1.24, headStyle: 'fluted',
    };
    makeBed(g, mat, 10.95, 1.395, 1.9, 1.92, 'E', P);
    // rug
    pbox(g, mat.rugWool, 9.62, 0.5, 11.92, 2.86, 0.004, 0.016, { castShadow: false });
    // bench at foot (west side of bed)
    const bench = pgroup(g, 9.74, 1.35, 0, -Math.PI / 2);
    const bf = new THREE.Mesh(RoundedBox(1.2, 0.06, 0.38, 0.02, 2), mat.oak);
    bf.position.set(0, 0.37, 0);
    bench.add(bf);
    const bc = new THREE.Mesh(RoundedBox(1.18, 0.1, 0.36, 0.045, 4), mat.leatherTan);
    bc.position.set(0, 0.45, 0);
    bench.add(bc);
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.13, 0.13]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.34, 12), mat.oak);
      leg.position.set(sx, 0.17, sy);
      bench.add(leg);
    }
    // nightstands (north & south of bed head)
    nightstand(g, mat, 11.5, 0.2, 12.04, 0.44, 0.5, 'W');
    nightstand(g, mat, 11.5, 2.26, 12.04, 2.5, 0.5, 'W');
    tableLamp(g, mat, 11.82, 0.32, 0.5, { style: 'mushroom' });
    tableLamp(g, mat, 11.82, 2.38, 0.5, { style: 'ceramic' });
    wallSconce(g, mat, 12.085, 0.32, 1.5, 'W');
    wallSconce(g, mat, 12.085, 2.38, 1.5, 'W');
    // dresser on the west wall (bath wall x=8.78) facing east
    cabinet(g, mat, 8.8, 0.75, 9.2, 2.15, 0.16, 0.78, { doors: 3, face: 'E', legs: 0.16, handleH: 0.14, handleZ: 0.64, body: mat.walnut });
    mirrorRound(g, mat, 8.785, 1.45, 1.7, 0.42, 'E', { ring: 0.02 });
    vase(g, mat, 9.0, 1.0, 0.78, { kind: 'tall', mat: mat.ceramicMatte, scale: 1.05 });
    branches(g, mat, 9.0, 1.0, 1.26, { h: 0.55, seed: 5, n: 5 });
    bookStack(g, mat, 9.0, 1.35, 0.78, { n: 2, rot: 0.15 });
    candle(g, mat, 9.0, 1.72, 0.78, 0.11);
    candle(g, mat, 9.0, 1.84, 0.78, 0.07);
    // basket
    const basket = pgroup(g, 9.12, 2.78, 0, 0);
    plathe(basket, mat.seagrass, [[0, 0], [0.17, 0], [0.2, 0.4], [0.19, 0.42], [0.17, 0.4], [0.15, 0.02], [0, 0.02]], 0, 0, 0, { seg: 28 });
    // curtains south window (x 8.17..11.24 at y=0.15)
    curtainPanel(g, mat.linenDrape, 8.02, 0.3, 'x', 0.5, 0.02, 2.64, { folds: 4, depth: 0.04 });
    curtainPanel(g, mat.linenDrape, 10.9, 0.3, 'x', 0.5, 0.02, 2.64, { folds: 4, depth: 0.04 });
    pbox(g, mat.bronzeFrame, 7.9, 0.24, 11.4, 0.28, 2.64, 2.68);
    flushDisc(g, mat, 10.4, 1.6, 0.19);
    pottedTree(g, mat, 11.88, 2.96, { h: 1.3, kind: 'ficus', potR: 0.17, potH: 0.32, potMat: mat.terracottaPot });
  }
  return g;
}
