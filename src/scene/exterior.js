import * as THREE from 'three';
import { pbox, pcyl, plathe, pgroup, cbox, rbox, RoundedBox, addMesh, seed, rr, rand, triplanarUV } from './util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLAN } from './plan.js';
import { rotFor, pottedTree, tableLamp, sofa, roundTable, loungeChair, bowl } from './props.js';
import { bigTree, shrub, hedgeBlob } from './foliage.js';

const H = PLAN.H;

const OUTLINE = [
  [0.0, 0.77], [3.96, 0.77], [3.96, 3.96], [6.96, 3.96], [6.96, 0.0], [12.23, 0.0],
  [12.23, 4.1], [11.76, 4.1], [11.76, 7.79], [3.96, 7.79], [3.96, 8.97], [0.0, 8.97],
];

function offsetPoly(pts, d) {
  // offset CCW rectilinear polygon outward by d
  const n = pts.length;
  const lines = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const nx = dy / len, ny = -dx / len; // outward normal for CCW
    lines.push({ a: [a[0] + nx * d, a[1] + ny * d], b: [b[0] + nx * d, b[1] + ny * d], horiz: Math.abs(dx) > Math.abs(dy) });
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    const l0 = lines[(i - 1 + n) % n], l1 = lines[i];
    if (l0.horiz && !l1.horiz) out.push([l1.a[0], l0.a[1]]);
    else if (!l0.horiz && l1.horiz) out.push([l0.a[0], l1.a[1]]);
    else out.push(l1.a);
  }
  return out;
}

function extrudePoly(pts, y0, thickness, hole = null) {
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  if (hole) {
    const h = new THREE.Path();
    [...hole].reverse().forEach(([x, y], i) => (i === 0 ? h.moveTo(x, y) : h.lineTo(x, y)));
    h.closePath();
    shape.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y0, 0);
  // fix winding: rotateX(-PI/2) maps +Z extrude to +Y correctly
  geo.computeVertexNormals();
  return geo;
}

// ------------------------------------------------------------------ exterior -----------------------------------------------
// Irregular rounded slabs laid on the lawn as a stepping-stone path.
function steppingStones(parent, material, pts, size = 0.7) {
  for (const [x, y, rot] of pts) {
    const s = size * rr(0.86, 1.08);
    rbox(parent, material, x, 0.012, -y, s * rr(0.82, 1.0), 0.055, s * rr(0.8, 0.98), 0.08, 3);
  }
}

// Ornamental grass clump: arching ribbon blades fanning from one crown.
function grassyClump(parent, mat, x, y, r = 0.4, h = 0.7, seedN = 1) {
  seed(seedN * 53 + 9);
  const grp = new THREE.Group();
  grp.position.set(x, 0, -y);
  parent.add(grp);
  const matLeaf = mat.leafHerb || mat.leafOlive;
  for (let i = 0; i < 22; i++) {
    const a = rr(0, Math.PI * 2), lean = rr(0.25, 0.85) * r;
    const tip = new THREE.Vector3(Math.cos(a) * lean, h * rr(0.75, 1.05), Math.sin(a) * lean);
    const mid = new THREE.Vector3(Math.cos(a) * lean * 0.35, h * rr(0.5, 0.7), Math.sin(a) * lean * 0.35);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04), mid, tip]);
    const geo = new THREE.TubeGeometry(curve, 5, rr(0.008, 0.014), 3, false);
    const m = new THREE.Mesh(geo, matLeaf);
    m.castShadow = true;
    grp.add(m);
  }
}

export function buildExterior(root, mat) {
  const g = new THREE.Group();
  g.name = 'exterior';
  root.add(g);

  // Roof pieces live in their own group so the cutaway and plan modes can lift the lid without
  // touching the garden, porch or walls.
  const roofG = new THREE.Group();
  roofG.name = 'roof';
  root.add(roofG);

  // ---------- ground ----------
  {
    const geo = new THREE.PlaneGeometry(90, 90, 1, 1);
    geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 48, uv.getY(i) * 48);
    const lawn = new THREE.Mesh(geo, mat.grass);
    lawn.position.set(4, -0.02, -3);
    lawn.receiveShadow = true;
    lawn.name = 'lawn';
    g.add(lawn);
  }

  // ---------- foundation plinth ----------
  // A perimeter ring only: a solid slab would sit 5 cm above the interior floor slabs and hide
  // every timber, stone and terrazzo finish inside the house.
  {
    const geo = extrudePoly(offsetPoly(OUTLINE, 0.06), -0.25, 0.3, offsetPoly(OUTLINE, -0.02));
    triplanarUV(geo, 1.5);
    const plinth = new THREE.Mesh(geo, mat.foundation);
    plinth.receiveShadow = true;
    g.add(plinth);
  }

  // ---------- exterior wall skins (stucco with pilaster trim) ----------
  // The shell walls use interior material; add thin exterior skins so outside reads as warm stucco.
  const skins = new THREE.Group();
  g.add(skins);
  // south face of right wing y=0.0 (leave window openings: bath2 7.12..7.55, bed3 8.17..11.24, sill 0.9 head 2.15)
  const wy0 = 0.0, s0 = 0.9, s1 = 2.15;
  for (const [a, b] of [[6.96, 7.11], [7.55, 8.17]]) pbox(skins, mat.wallExt, a, wy0 - 0.02, b, wy0 + 0.02, 0.0, H);
  // right-hand pier beside the bedroom window: warm timber boards instead of blank render
  pbox(skins, mat.cladWood, 11.24, wy0 - 0.045, 12.09, wy0 - 0.005, 0.0, H);
  for (let xx = 11.3; xx < 12.05; xx += 0.145) pbox(skins, mat.bronzeFrame, xx, wy0 - 0.06, xx + 0.018, wy0 - 0.04, 0.0, H);
  for (const [a, b] of [[7.11, 7.55], [8.17, 11.24]]) {
    pbox(skins, mat.wallExt, a, wy0 - 0.02, b, wy0 + 0.02, 0.0, s0);
    pbox(skins, mat.wallExt, a, wy0 - 0.02, b, wy0 + 0.02, s1, H);
  }
  // east face right wing x=12.23 — a screen of vertical cedar battens set proud of the render
  pbox(skins, mat.wallExt, 12.23, 0.0, 12.25, 3.96, 0.0, H);
  {
    const bx = 12.255, t = 0.06;
    for (let yy = 0.16; yy < 3.82; yy += 0.115) {
      pbox(skins, mat.cladWood, bx, yy, bx + t, yy + 0.055, 0.04, H - 0.07);
    }
  }
  // west face right wing x=6.96 (courtyard side) from y 0..3.96
  pbox(skins, mat.wallExt, 6.94, 0.0, 6.96, 3.96, 0.0, H);
  // south face central y=3.96: glass slider 4.14..6.77 (head 2.32), laundry 7.15..8.6 (head 2.15), bed3 door 8.83..9.64 (2.1)
  pbox(skins, mat.wallExt, 3.81, 3.94, 4.14, 3.96, 0.0, H);
  pbox(skins, mat.wallExt, 4.14, 3.94, 6.77, 3.96, 2.32, H);
  pbox(skins, mat.wallExt, 6.77, 3.94, 7.15, 3.96, 0.0, H);
  pbox(skins, mat.wallExt, 7.15, 3.94, 8.6, 3.96, 2.15, H);
  pbox(skins, mat.wallExt, 8.6, 3.94, 8.83, 3.96, 0.0, H);
  pbox(skins, mat.wallExt, 8.83, 3.94, 9.64, 3.96, 2.1, H);
  pbox(skins, mat.wallExt, 9.64, 3.94, 11.76, 3.96, 0.0, H);
  // cedar cladding beside the entry recess (south face of the central volume)
  pbox(skins, mat.cladWood, 10.78, 3.92, 11.76, 3.955, 0.0, H);
  for (let xx = 10.84; xx < 11.74; xx += 0.145) pbox(skins, mat.bronzeFrame, xx, 3.905, xx + 0.018, 3.935, 0.0, H);
  // left wing: south face y=0.77, west x=0, east x=3.96 (lower y 0.77..3.96), north y=8.97 west part, east x=3.96 (upper y 7.79..8.97)
  pbox(skins, mat.wallExt, 0.0, 0.75, 3.96, 0.77, 0.0, H);
  // west face x=0 with three window openings (bed2 1.55..3.37, bath1 4.59..5.32, bed1 6.37..8.22)
  for (const [a, b] of [[0.77, 1.55], [3.37, 4.59], [5.32, 6.37], [8.22, 8.97]]) pbox(skins, mat.wallExt, -0.02, a, 0.0, b, 0.0, H);
  for (const [a, b] of [[1.55, 3.37], [4.59, 5.32], [6.37, 8.22]]) {
    pbox(skins, mat.wallExt, -0.02, a, 0.0, b, 0.0, 0.9);
    pbox(skins, mat.wallExt, -0.02, a, 0.0, b, 2.15, H);
  }
  pbox(skins, mat.wallExt, 3.96, 0.77, 3.98, 3.96, 0.0, H);
  pbox(skins, mat.wallExt, 0.0, 8.97, 3.96, 8.99, 0.0, H);
  pbox(skins, mat.wallExt, 3.96, 7.79, 3.98, 8.97, 0.0, H);
  // central north face y=7.79 with kitchen (4.79..5.69) + dining (6.97..8.78) windows
  for (const [a, b] of [[3.96, 4.79], [5.69, 6.97], [8.78, 11.76]]) pbox(skins, mat.wallExt, a, 7.79, b, 7.81, 0.0, H);
  for (const [a, b] of [[4.79, 5.69], [6.97, 8.78]]) {
    pbox(skins, mat.wallExt, a, 7.79, b, 7.81, 0.0, 0.9);
    pbox(skins, mat.wallExt, a, 7.79, b, 7.81, 2.15, H);
  }
  // east face central x=11.76 is the main entry wall — keep the shell's own wall (it has the door + living window)
  // walnut cladding pier between the entry door and living-room window
  pbox(skins, mat.walnut, 11.76, 5.08, 11.79, 5.33, 0.0, H);
  for (let i = 0; i < 2; i++) pbox(skins, mat.walnutDark, 11.79, 5.1 + i * 0.11, 11.805, 5.16 + i * 0.11, 0.0, H);

  // ---------- roof with overhang ----------
  {
    const outer = offsetPoly(OUTLINE, 0.55);
    const roofGeo = extrudePoly(outer, H + 0.06, 0.34);
    // top material index: ExtrudeGeometry has 2 material groups (0 caps, 1 sides) → use array [topMat?] not supported; so apply roof membrane as separate thin slab on top
    const roof = new THREE.Mesh(roofGeo, mat.roofEdge);
    roof.castShadow = true;
    roof.receiveShadow = true;
    roof.name = 'roofSlab';
    roofG.add(roof);
    // roof membrane top
    const topGeo = extrudePoly(outer, H + 0.06 + 0.34, 0.02);
    const top = new THREE.Mesh(topGeo, mat.roof);
    top.receiveShadow = true;
    roofG.add(top);
    // warm timber soffit below the overhang
    const soffitGeo = extrudePoly(offsetPoly(OUTLINE, 0.54), H + 0.035, 0.03);
    const soffit = new THREE.Mesh(soffitGeo, mat.soffitWood);
    soffit.receiveShadow = true;
    roofG.add(soffit);
    // continuous warm LED line tucked under the eaves
    const eY = H + 0.028;
    pbox(roofG, mat.opalGlow, 6.7, -0.5, 12.62, -0.47, eY, eY + 0.02, { castShadow: false });
    pbox(roofG, mat.opalGlow, 3.9, 3.42, 12.15, 3.45, eY, eY + 0.02, { castShadow: false });
    pbox(roofG, mat.opalGlow, 12.58, -0.5, 12.61, 3.6, eY, eY + 0.02, { castShadow: false });
    pbox(roofG, mat.opalGlow, -0.5, 0.45, -0.47, 9.4, eY, eY + 0.02, { castShadow: false });
  }

  // wall-washing garden uplights along the south and east elevations
  for (const [ux, uy] of [[7.0, -0.32], [7.95, -0.32], [11.55, -0.32], [12.55, 0.5], [12.55, 2.1], [12.55, 3.5], [6.5, 4.4], [8.7, 4.4], [10.3, 4.4]]) {
    pcyl(g, mat.bronzeFrame, ux, uy, 0.0, 0.24, 0.05, { seg: 12 });
    pcyl(g, mat.opalGlow, ux, uy, 0.2, 0.27, 0.035, { seg: 12, castShadow: false });
  }
  // slim up/down sconces on the bedroom wing
  for (const sx of [7.82, 11.55]) {
    pbox(g, mat.bronzeFrame, sx - 0.03, -0.115, sx + 0.03, -0.055, 1.72, 2.16);
    pbox(g, mat.opalGlow, sx - 0.022, -0.125, sx + 0.022, -0.105, 1.74, 2.14, { castShadow: false });
  }

  // ---------- skylights on the roof (visual detail from dollhouse view) ----------
  for (const [sx0, sy0, sx1, sy1] of [[7.4, 5.4, 8.6, 6.0], [9.6, 5.4, 10.6, 6.0]]) {
    pbox(roofG, mat.bronzeFrame, sx0, sy0, sx1, sy1, H + 0.4, H + 0.47);
    pbox(roofG, mat.glass, sx0 + 0.06, sy0 + 0.06, sx1 - 0.06, sy1 - 0.06, H + 0.47, H + 0.475, { castShadow: false });
  }

  // ---------- front porch + steps + path (entrance at x=11.76..11.78, y=4.63) ----------
  {
    // landing
    pbox(g, mat.travertine, 11.78, 3.55, 13.5, 5.75, -0.05, 0.02);
    // steps down to garden (2 steps)
    pbox(g, mat.travertine, 13.5, 3.75, 13.95, 5.55, -0.18, -0.07);
    pbox(g, mat.travertine, 13.95, 3.95, 14.3, 5.35, -0.3, -0.2);
    // stepping stone path heading east
    steppingStones(g, mat.stonePath, [
      [14.85, 4.65, 0.06], [15.65, 4.72, -0.08], [16.45, 4.6, 0.1], [17.25, 4.68, -0.05], [18.05, 4.62, 0.07], [18.85, 4.7, -0.04],
    ], 0.78);
    // path branch to the south garden / patio side
    steppingStones(g, mat.stonePath, [
      [13.3, 6.6, 0.2], [12.4, 7.3, 0.5], [11.3, 7.9, 0.3], [10.2, 8.5, 0.15], [9.2, 9.2, -0.2], [8.3, 10.0, 0.4],
    ], 0.6);
    // doormat
    pbox(g, mat.doormat, 11.82, 4.25, 12.35, 5.02, 0.02, 0.035, { castShadow: false });
    // porch ceiling light + two wall sconces beside the door
    pcyl(g, mat.brass, 12.5, 4.63, H - 0.06, H - 0.02, 0.14, { seg: 28 });
    const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 28), mat.opalGlow);
    pd.position.set(12.5, H - 0.085, -4.63);
    pd.castShadow = false;
    g.add(pd);
    for (const wy of [4.05, 5.22]) {
      const gsu = pgroup(g, 11.8, wy, 0, 0);
      // local +X points east (out of wall)
      pbox(gsu, mat.bronzeFrame, 0.0, -0.022, 0.012, 0.022, 1.75, 2.3);
      pcyl(gsu, mat.opalGlow, 0.06, 0, 1.98, 2.12, 0.045, { seg: 18, castShadow: false });
      pbox(gsu, mat.bronzeFrame, 0.0, -0.012, 0.05, 0.012, 2.115, 2.13);
      pbox(gsu, mat.bronzeFrame, 0.0, -0.012, 0.05, 0.012, 1.97, 1.985);
    }
    // house number plaque + mailbox on the wall
    pbox(g, mat.brass, 11.795, 5.34, 11.81, 5.62, 1.5, 1.68);
    pbox(g, mat.bronzeFrame, 11.81, 5.4, 11.815, 5.56, 1.54, 1.64);
    pbox(g, mat.bronzeFrame, 11.78, 3.66, 11.95, 3.86, 1.1, 1.42);
  }

  // ---------- courtyard timber deck + pergola (south of sliding glass, x 4.14..6.77) ----------
  {
    const deckG = new THREE.Group();
    deckG.name = 'deck';
    g.add(deckG);
    // deck boards: individual planks along x
    const dx0 = 4.05, dx1 = 6.9, dy0 = 1.55, dy1 = 3.96;
    const boards = 16;
    for (let i = 0; i < boards; i++) {
      const y0 = dy0 + ((dy1 - dy0) * i) / boards + 0.008;
      const y1 = dy0 + ((dy1 - dy0) * (i + 1)) / boards - 0.008;
      pbox(deckG, mat.deckWood, dx0, y0, dx1, y1, -0.02, 0.035);
    }
    // step down to lawn on the south side
    pbox(deckG, mat.deckWood, 4.8, 1.05, 6.15, 1.55, -0.12, 0.035);
    // pergola: posts + beams + slats
    const px = [4.2, 6.72], py = [1.7, 3.82];
    for (const xx of px) for (const yy of py) pbox(deckG, mat.walnut, xx - 0.07, yy - 0.07, xx + 0.07, yy + 0.07, 0, 2.62);
    for (const xx of px) pbox(deckG, mat.walnut, xx - 0.06, 1.55, xx + 0.06, 3.96, 2.56, 2.72);
    // slats across
    const nS = 15;
    for (let i = 0; i < nS; i++) {
      const yy = 1.62 + (2.36 * i) / (nS - 1);
      pbox(deckG, mat.walnut, 4.05, yy - 0.03, 6.9, yy + 0.03, 2.72, 2.82);
    }
    // outdoor sofa under pergola facing south? place along east side facing west (back toward x=6.72 post)
    sofa(deckG, mat, 6.35, 2.55, rotFor.W, { len: 1.9, depth: 0.82, seats: 2, fabric: mat.outdoorFabric, pillows: [{ mat: mat.boucleRust, x: -0.5, rot: 0.08 }, { mat: mat.throwOlive, x: 0.45, rot: -0.1 }] });
    // low travertine coffee table
    roundTable(deckG, mat, 5.55, 2.55, 0.42, 0.32, { topMat: mat.travertineMatte, base: 'drum', baseMat: mat.travertineMatte, topT: 0.06 });
    bowl(deckG, mat, 5.55, 2.55, 0.32, { r: 0.12, mat: mat.ceramicMatte, fruit: 3 });
    // lounge chairs opposite
    loungeChair(deckG, mat, 4.85, 2.15, rotFor.E, { fabric: mat.outdoorFabric, cushion: mat.boucleOlive });
    loungeChair(deckG, mat, 4.85, 3.0, rotFor.E, { fabric: mat.outdoorFabric, cushion: mat.boucleRust });
    // rug
    pbox(deckG, mat.rugLiving, 4.95, 1.85, 6.15, 3.3, 0.036, 0.05, { castShadow: false });
    // planters flanking the glass door
    for (const [bx, by, r, h] of [[4.32, 3.66, 0.2, 0.46], [6.58, 3.66, 0.2, 0.46]]) {
      pcyl(deckG, mat.planterConcrete, bx, by, 0.035, h + 0.035, r * 0.82, { rTop: r, seg: 32 });
      pottedTree(deckG, mat, bx, by, { h: 1.7, kind: 'olive', potR: 0.01, potH: 0.01, seed: Math.round(bx * 10) });
    }
    // lantern on deck
    pcyl(deckG, mat.bronzeFrame, 5.5, 1.25, 0.0, 0.42, 0.09, { seg: 8 });
    pcyl(deckG, mat.opalGlow, 5.5, 1.25, 0.34, 0.46, 0.06, { seg: 12, castShadow: false });
    pcyl(deckG, mat.bronzeFrame, 5.5, 1.25, 0.46, 0.5, 0.1, { seg: 8 });
  }

  // ---------- garden planting ----------
  {
    const gd = new THREE.Group();
    gd.name = 'garden';
    g.add(gd);
    // big boundary hedge along the north (back) and west
    for (let i = 0; i < 12; i++) {
      const x = -3.2 + i * 1.75;
      const hh = rr(1.7, 2.05);
      hedgeBlob(gd, mat, x, 13.6 + Math.sin(i * 0.7) * 0.15, 1.95, hh, 0.95, i + 1);
    }
    // a leafy screen along the west boundary
    for (let i = 0; i < 6; i++) {
      const yy = 1.2 + i * 2.1;
      hedgeBlob(gd, mat, -4.0, yy, 2.2, rr(1.5, 1.9), 0.95, 40 + i);
    }
    // trees (positions chosen to frame the house, not collide with roof)
    bigTree(gd, mat, -2.6, 9.8, 6.4, 2.6, 'oak', 1);
    bigTree(gd, mat, -2.4, 13.0, 6.8, 2.6, 'dark', 2);
    bigTree(gd, mat, 16.6, 12.4, 6.3, 2.5, 'oak', 3);
    bigTree(gd, mat, 15.2, 9.6, 6.6, 2.7, 'dark', 4);
    bigTree(gd, mat, 16.2, 1.2, 6.2, 2.5, 'oak', 5);
    bigTree(gd, mat, -3.3, 0.7, 5.8, 2.3, 'olive', 6);
    bigTree(gd, mat, -2.8, 3.2, 5.2, 2.2, 'dark', 7);
    bigTree(gd, mat, 2.6, 15.8, 7.0, 2.8, 'oak', 8);
    bigTree(gd, mat, 16.8, 16.2, 6.8, 2.6, 'olive', 9);
    // smaller ornamental trees near entry
    bigTree(gd, mat, 14.9, 6.6, 3.9, 1.5, 'olive', 20);
    bigTree(gd, mat, 14.6, 2.5, 4.1, 1.6, 'olive', 21);
    // mature tree belt on the horizon: softens the lawn edge behind the garden
    for (let i = 0; i < 18; i++) {
      const a = (-118 + i * 21.5) * Math.PI / 180;
      const rad = rr(34, 42);
      bigTree(gd, mat, 6 + Math.cos(a) * rad, 4 + Math.sin(a) * rad, rr(9.5, 13), rr(4.0, 5.2), i % 3 === 0 ? 'dark' : 'oak', 60 + i);
    }
    // shrubs along the front and around patio
    const shrubs = [
      [13.1, 3.1, 0.55, 0.6, 1], [13.9, 2.8, 0.5, 0.55, 2], [15.2, 5.6, 0.5, 0.55, 3], [12.7, 6.4, 0.5, 0.6, 4],
      [7.3, 1.2, 0.5, 0.55, 5], [3.9, 1.2, 0.48, 0.55, 6], [3.5, 4.6, 0.45, 0.5, 7], [7.4, 4.8, 0.4, 0.45, 8],
      [10.4, 8.6, 0.55, 0.6, 9], [11.8, 8.3, 0.5, 0.55, 10], [2.2, 9.6, 0.5, 0.55, 11], [13.6, 8.9, 0.5, 0.55, 12],
      [4.6, 9.9, 0.5, 0.55, 13], [8.7, 9.3, 0.45, 0.5, 14],
    ];
    for (const [sx, sy, r, hh, sd] of shrubs) shrub(gd, mat, sx, sy, r, hh, sd);
    // ornamental grasses near patio + path
    const clumps = [[3.55, 3.3, 0.4, 0.75, 1], [3.6, 2.2, 0.4, 0.7, 2], [7.35, 2.9, 0.4, 0.7, 3], [7.3, 1.9, 0.35, 0.65, 4], [13.6, 5.9, 0.38, 0.65, 5], [14.2, 4.1, 0.32, 0.55, 6]];
    for (const [cx, cy, r, hh, sd] of clumps) grassyClump(gd, mat, cx, cy, r, hh, sd);

    // south garden: beds along the west wing and across the front lawn (fills the hero foreground)
    const southShrubs = [
      [0.7, 0.05, 0.5, 0.55, 31], [1.85, -0.2, 0.55, 0.62, 32], [3.05, 0.05, 0.48, 0.56, 33], [3.62, 0.42, 0.38, 0.42, 34],
      [9.65, -6.2, 0.55, 0.6, 35], [10.95, -6.6, 0.45, 0.5, 36], [16.9, -5.7, 0.55, 0.6, 37], [15.55, -6.95, 0.42, 0.48, 38],
    ];
    for (const [sx, sy, r, hh, sd] of southShrubs) shrub(gd, mat, sx, sy, r, hh, sd);
    const southClumps = [
      [0.35, -0.45, 0.36, 0.62, 31], [1.3, -0.72, 0.4, 0.72, 32], [2.4, -0.8, 0.42, 0.78, 33], [3.35, -0.5, 0.36, 0.64, 34],
      [8.55, -6.75, 0.45, 0.8, 35], [9.3, -5.7, 0.4, 0.7, 36], [11.35, -5.9, 0.42, 0.72, 37], [12.0, -6.85, 0.36, 0.62, 38],
      [14.6, -6.35, 0.42, 0.72, 39], [17.35, -6.7, 0.4, 0.68, 40], [18.0, -5.2, 0.4, 0.68, 41],
    ];
    for (const [cx, cy, r, hh, sd] of southClumps) grassyClump(gd, mat, cx, cy, r, hh, sd);
    // stepping-stone path from the courtyard step, arcing across the front lawn toward the viewer
    steppingStones(gd, mat.stonePath, [
      [5.75, 0.45, 0], [6.5, -0.55, 0], [7.4, -1.55, 0], [8.5, -2.4, 0], [9.7, -3.2, 0], [11.0, -4.0, 0],
      [12.3, -4.9, 0], [13.3, -6.0, 0], [14.0, -7.3, 0], [14.4, -8.6, 0],
    ], 0.72);

    // flower beds: soft peach/cream blooms sprinkled around shrubs near entry + patio
    seed(88);
    const bloomCols = [mat.bloomPeach, mat.bloomCream, mat.bloomRose];
    const bloomGeos = [[], [], []];
    const beds = [
      [13.1, 3.1, 0.75], [13.9, 2.8, 0.6], [14.9, 6.8, 0.7], [7.3, 1.2, 0.55], [3.9, 1.2, 0.55], [10.4, 8.6, 0.7], [15.2, 5.6, 0.55], [12.8, 6.5, 0.55],
      [1.7, 0.1, 0.8], [3.0, 0.25, 0.55], [9.6, -6.1, 0.85], [11.0, -6.4, 0.6], [16.5, -6.0, 0.85], [15.7, -6.1, 0.5],
    ];
    for (const [bx, by, br] of beds) {
      for (let i = 0; i < 16; i++) {
        const a = rand() * Math.PI * 2, rd = Math.sqrt(rand()) * br;
        const pg = new THREE.SphereGeometry(rr(0.03, 0.055), 6, 5);
        pg.translate(bx + Math.cos(a) * rd, rr(0.14, 0.34), -by - Math.sin(a) * rd);
        bloomGeos[i % 3].push(pg);
      }
    }
    bloomGeos.forEach((arr, i) => {
      if (!arr.length) return;
      const m = new THREE.Mesh(mergeGeometries(arr, false), bloomCols[i]);
      gd.add(m);
    });

    // garden path lights (short brass bollards) along the path
    for (const [lx, ly] of [[14.5, 5.05], [15.6, 4.32], [16.8, 5.05], [17.9, 4.3], [9.6, 8.15], [7.8, 9.6]]) {
      pcyl(gd, mat.bronzeFrame, lx, ly, 0, 0.42, 0.045, { seg: 14 });
      pcyl(gd, mat.opalGlow, lx, ly, 0.42, 0.5, 0.04, { seg: 14, castShadow: false });
    }
  }
  return g;
}
