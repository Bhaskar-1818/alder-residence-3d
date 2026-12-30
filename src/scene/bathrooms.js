import * as THREE from 'three';
import { pbox, pcyl, plathe, pgroup, cbox, rbox, RoundedBox, addMesh, seed, rr, rand } from './util.js';
import {
  rotFor, wallSconce, pendantGlobe, flushDisc, ceilingTrackSpot, vase, branches, bookStack, bowl, candle,
  artFrame, mirrorRound, pottedTree, tray, cabinet, curtainPanel,
} from './props.js';

const H = 2.7;

// ------------------------------------------------------------------ fixtures ------------------------------------------------
function vesselBasin(parent, mat, x, y, z, w, d, opts = {}) {
  // oval vessel basin built from a scaled lathe bowl
  const r = Math.min(w, d) / 2;
  const sx = w / (2 * r), sz = d / (2 * r);
  const prof = [[0, 0], [r * 0.5, 0], [r * 0.56, 0.01], [r * 0.92, 0.08], [r, 0.13], [r * 0.985, 0.14], [r * 0.9, 0.12], [r * 0.6, 0.05], [r * 0.3, 0.03], [0, 0.028]];
  const m = plathe(parent, mat.ceramicWhite, prof, x, y, z, { seg: 40 });
  m.scale.set(sx, 1, sz);
  return m;
}

function wallTap(parent, mat, x, y, z, faceDir) {
  // spout from wall
  const d = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[faceDir];
  const g = pgroup(parent, x, y, 0, 0);
  g.rotation.y = Math.atan2(d[1], d[0]);
  const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 20), mat.brass);
  r1.rotation.z = Math.PI / 2;
  r1.position.set(0.01, z, 0);
  g.add(r1);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.17, 16), mat.brass);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.085, z, 0);
  g.add(arm);
  const down = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.06, 16), mat.brass);
  down.position.set(0.17, z - 0.03, 0);
  g.add(down);
  // handle
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 12), mat.brass);
  hd.rotation.z = Math.PI / 2;
  hd.position.set(0.035, z + 0.07, 0);
  g.add(hd);
}

function toilet(parent, mat, x, y, dir) {
  // dir: the way the bowl faces (away from the wall)
  const g = pgroup(parent, x, y, 0, rotFor[dir]);
  // local: +Y is up, +Z is forward (away from wall); wall face at z = -0.24
  const backWall = -0.32;
  // concealed cistern cabinet, floor to ledge
  const cist = new THREE.Mesh(RoundedBox(0.46, 0.62, 0.16, 0.02, 2), mat.ceramicWhite);
  cist.position.set(0, 0.83, backWall + 0.03);
  g.add(cist);
  // slim stone ledge on top of the cistern
  const ledge = new THREE.Mesh(RoundedBox(0.5, 0.035, 0.2, 0.012, 2), mat.travertine);
  ledge.position.set(0, 1.157, backWall + 0.035);
  g.add(ledge);
  // brass dual-flush plate on the cistern face
  const fp = new THREE.Mesh(RoundedBox(0.17, 0.115, 0.016, 0.012, 3), mat.brass);
  fp.position.set(0, 0.99, backWall + 0.115);
  g.add(fp);
  const fp2 = new THREE.Mesh(RoundedBox(0.07, 0.011, 0.02, 0.004, 2), mat.bronzeFrame);
  fp2.position.set(-0.035, 1.02, backWall + 0.124);
  g.add(fp2);
  const fp3 = new THREE.Mesh(RoundedBox(0.07, 0.011, 0.02, 0.004, 2), mat.bronzeFrame);
  fp3.position.set(0.035, 1.02, backWall + 0.124);
  g.add(fp3);
  // wall-hung ceramic bowl: ellipsoid body tapering into the wall + moulded collar
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat.ceramicWhite);
  bowl.scale.set(0.185, 0.135, 0.27);
  bowl.position.set(0, 0.36, 0.0);
  g.add(bowl);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.14, 0.16, 24), mat.ceramicWhite);
  neck.rotation.x = Math.PI / 2;
  neck.scale.set(1.25, 1, 0.82);
  neck.position.set(0, 0.4, -0.2);
  g.add(neck);
  // seat ring and closed lid
  const seat = new THREE.Mesh(RoundedBox(0.385, 0.03, 0.53, 0.03, 5), mat.ceramicWhite);
  seat.position.set(0, 0.5, 0.01);
  g.add(seat);
  const lid = new THREE.Mesh(RoundedBox(0.37, 0.032, 0.495, 0.03, 5), mat.ceramicWhite);
  lid.position.set(0, 0.528, 0.012);
  g.add(lid);
  return g;
}

function towelRail(parent, mat, x, y, z, len, faceDir, towelMat, opts = {}) {
  const d = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[faceDir];
  const g = pgroup(parent, x, y, 0, 0);
  g.rotation.y = Math.atan2(d[1], d[0]);
  // local +X out from wall, vertical bar at local x=0.07
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 12), mat.brass);
    post.rotation.z = Math.PI / 2;
    post.position.set(0.03, z, s * (len / 2));
    g.add(post);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, len, 16), mat.brass);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0.065, z, 0);
  g.add(bar);
  if (towelMat) {
    // hanging towel: folded cloth over the bar
    const tw = opts.towelW ?? len * 0.62;
    const th = opts.towelH ?? 0.62;
    const t1 = new THREE.Mesh(RoundedBox(0.05, th, tw, 0.024, 4), towelMat);
    t1.position.set(0.1, z - th / 2 + 0.02, 0);
    g.add(t1);
    const t2 = new THREE.Mesh(RoundedBox(0.05, th * 0.55, tw, 0.024, 4), towelMat);
    t2.position.set(0.055, z - th * 0.27 + 0.02, 0);
    g.add(t2);
    const cap = new THREE.Mesh(RoundedBox(0.1, 0.05, tw, 0.024, 4), towelMat);
    cap.position.set(0.078, z + 0.025, 0);
    g.add(cap);
  }
  return g;
}

function showerSet(parent, mat, x, y, z, faceDir) {
  // wall-mounted rain shower arm + head + mixer
  const d = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[faceDir];
  const g = pgroup(parent, x, y, 0, 0);
  g.rotation.y = Math.atan2(d[1], d[0]);
  // arm
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 16), mat.brass);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.17, z, 0);
  g.add(arm);
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.014, 48), mat.brass);
  rose.position.set(0.34, z - 0.02, 0);
  g.add(rose);
  const roseB = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 48), mat.steelDark);
  roseB.position.set(0.34, z - 0.03, 0);
  g.add(roseB);
  // mixer
  const mix = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 28), mat.brass);
  mix.rotation.z = Math.PI / 2;
  mix.position.set(0.02, z - 1.05, 0);
  g.add(mix);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 14), mat.brass);
  knob.rotation.z = Math.PI / 3;
  knob.position.set(0.07, z - 1.05, 0);
  g.add(knob);
  return g;
}

// ------------------------------------------------------------------ bathroom 1 (master) --------------------------------
function buildBath1(g, mat) {
  const b = new THREE.Group();
  b.name = 'bath1';
  g.add(b);
  // --- shower zone: x 0.15..1.01, y 4.51..5.56 ---
  // tiled shower floor (slightly raised, inner lip)
  pbox(b, mat.floorTerrazzo, 0.15, 4.51, 1.01, 5.56, 0.0, 0.03);
  // wall tiles: west wall x=0.15 face E (shower), north wall behind vanity & shower (y=5.64 face S)
  pbox(b, mat.tileWhite, 0.15, 4.51, 0.165, 5.64, 0.0, 2.5); // west thin tile skin
  pbox(b, mat.tileWhite, 0.15, 5.625, 2.73, 5.64, 0.0, 2.5); // full north feature wall
  pbox(b, mat.tileWhite, 0.15, 4.1, 0.165, 4.51, 0.0, 2.5); // west lower
  // tiled skirting on other walls
  pbox(b, mat.travertine, 2.715, 4.1, 2.73, 5.64, 0.0, 0.1);
  // shower glass screen at x=1.01 (from y 4.62 to 5.56) + return
  pbox(b, mat.brass, 0.99, 4.6, 1.03, 4.64, 0.0, 2.15);
  pbox(b, mat.brass, 0.99, 5.52, 1.03, 5.56, 0.0, 2.15);
  pbox(b, mat.brass, 0.99, 4.6, 1.03, 5.56, 2.12, 2.16);
  pbox(b, mat.brass, 0.99, 4.6, 1.03, 5.56, 0.03, 0.05);
  {
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.012, 2.07, 0.88), mat.showerGlass);
    gl.position.set(1.01, 1.085, -5.08);
    gl.castShadow = false;
    gl.userData.noPT = true;
    b.add(gl);
  }
  // hero shower set on the north wall inside the shower
  showerSet(b, mat, 0.58, 5.625, 2.2, 'S');
  // hand shower rail on west wall
  {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 12), mat.brass);
    rail.position.set(0.18, 1.35, -4.78);
    b.add(rail);
    const hh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.2, 14), mat.brass);
    hh.position.set(0.2, 1.42, -4.78);
    hh.rotation.z = 0.2;
    b.add(hh);
  }
  // niche with bottles on the west wall
  {
    pbox(b, mat.travertine, 0.15, 4.66, 0.17, 5.0, 0.96, 1.3);
    pbox(b, mat.slatFelt, 0.165, 4.69, 0.172, 4.97, 0.99, 1.27);
    for (const [yy, hh, r] of [[4.76, 0.2, 0.028], [4.83, 0.16, 0.024], [4.9, 0.22, 0.026]]) {
      pcyl(b, hh > 0.18 ? mat.shampoo : mat.shampooLight, 0.205, yy, 1.0, 1.0 + hh, r, { seg: 18 });
    }
  }
  // shower floor drain
  pbox(b, mat.steelDark, 0.42, 4.86, 0.46, 5.12, 0.03, 0.032);

  // --- vanity ---
  cabinet(b, mat, 1.64, 5.14, 2.5, 5.62, 0.48, 0.84, { doors: 2, face: 'S', handleH: 0.01, handleZ: 0.56, body: mat.oak });
  pbox(b, mat.travertine, 1.62, 5.12, 2.52, 5.63, 0.84, 0.885);
  vesselBasin(b, mat, 2.07, 5.36, 0.885, 0.52, 0.38);
  wallTap(b, mat, 2.07, 5.62, 1.04, 'S');
  // mirror + sconces on the north tiled wall
  mirrorRound(b, mat, 2.07, 5.635, 1.6, 0.36, 'S', { ring: 0.018 });
  wallSconce(b, mat, 1.58, 5.63, 1.62, 'S');
  wallSconce(b, mat, 2.56, 5.63, 1.62, 'S');
  // vanity decor
  pcyl(b, mat.ceramicVase, 1.74, 5.44, 0.885, 0.99, 0.032, { seg: 18 });
  pcyl(b, mat.brass, 1.74, 5.44, 0.99, 1.1, 0.006, { seg: 8 });
  vase(b, mat, 2.4, 5.42, 0.885, { kind: 'gourd', mat: mat.ceramicMatte, scale: 0.6 });
  // hand towel on rail beside vanity (east wall x=2.73 face W)
  towelRail(b, mat, 2.715, 4.92, 1.15, 0.36, 'W', mat.towelOat, { towelW: 0.24, towelH: 0.5 });

  // --- WC: wall-hung on north wall at x=1.36 ---
  toilet(b, mat, 1.36, 5.36, 'S');
  // toilet roll holder on east wall
  pcyl(b, mat.brass, 2.67, 4.68, 0.72, 0.86, 0.012, { seg: 12 });
  pcyl(b, mat.towelOat, 2.7, 4.68, 0.74, 0.84, 0.05, { seg: 20 });
  // bath mat
  pbox(b, mat.towelOat, 1.12, 4.5, 1.62, 5.0, 0.004, 0.026, { castShadow: false });
  // flush ceiling light
  flushDisc(b, mat, 1.5, 4.85, 0.15);
  // small plant on vanity corner? (keep uncluttered)
}

// ------------------------------------------------------------------ bathroom 2 ------------------------------------------------
function buildBath2(g, mat) {
  const b = new THREE.Group();
  b.name = 'bath2';
  g.add(b);

  // feature tile wall on the west side (x=7.11 face E) from y 1.2..2.9 & south wall behind tub (y=0.15 face N)
  pbox(b, mat.tileWhite, 7.11, 1.12, 7.125, 2.9, 0.0, 2.5);
  pbox(b, mat.tileWhite, 7.125, 0.15, 8.64, 0.165, 0.6, 2.2);
  // terracotta accent strip behind vanity
  pbox(b, mat.terracottaTile, 7.11, 1.12, 7.127, 2.9, 0.0, 0.12);

  // --- bathtub: deck x 7.16..8.6, y 0.18..1.12, z 0..0.56 ---
  {
    const x0 = 7.16, x1 = 8.6, y0 = 0.17, y1 = 1.12, zT = 0.56;
    // stone deck: four rails around the basin opening (opening x 7.33..8.43, y 0.27..1.0)
    const ox0 = 7.35, ox1 = 8.28, oy0 = 0.29, oy1 = 1.0;
    pbox(b, mat.travertine, x0, y0, x1, oy0, 0, zT);
    pbox(b, mat.travertine, x0, oy1, x1, y1, 0, zT);
    pbox(b, mat.travertine, x0, oy0, ox0, oy1, 0, zT);
    pbox(b, mat.travertine, ox1, oy0, x1, oy1, 0, zT);
    // inner basin walls (ceramic) — four walls from z 0.14..0.56
    pbox(b, mat.ceramicWhite, ox0, oy0, ox1, oy0 + 0.03, 0.12, zT - 0.04);
    pbox(b, mat.ceramicWhite, ox0, oy1 - 0.03, ox1, oy1, 0.12, zT - 0.04);
    pbox(b, mat.ceramicWhite, ox0, oy0 + 0.03, ox0 + 0.03, oy1 - 0.03, 0.12, zT - 0.04);
    pbox(b, mat.ceramicWhite, ox1 - 0.03, oy0 + 0.03, ox1, oy1 - 0.03, 0.12, zT - 0.04);
    // basin floor
    pbox(b, mat.ceramicWhite, ox0 + 0.03, oy0 + 0.03, ox1 - 0.03, oy1 - 0.03, 0.12, 0.18);
    // water surface
    pbox(b, mat.water, ox0 + 0.03, oy0 + 0.03, ox1 - 0.03, oy1 - 0.03, 0.44, 0.455);
    // overflow + drain
    pcyl(b, mat.chrome, (ox0 + ox1) / 2 - 0.35, (oy0 + oy1) / 2, 0.16, 0.185, 0.03, { seg: 20 });
    // floor-mounted bath filler at the east end
    const fx = 8.48, fy = 0.66;
    pcyl(b, mat.brass, fx, fy, 0, 0.92, 0.012, { seg: 14 });
    const sp = new THREE.CatmullRomCurve3([
      new THREE.Vector3(fx, 0.92, -fy), new THREE.Vector3(fx, 1.0, -fy + 0.02), new THREE.Vector3(fx - 0.03, 1.03, -fy + 0.12), new THREE.Vector3(fx - 0.06, 0.99, -fy + 0.2), new THREE.Vector3(fx - 0.07, 0.93, -fy + 0.22),
    ]);
    b.add(new THREE.Mesh(new THREE.TubeGeometry(sp, 20, 0.013, 10, false), mat.brass));
    pcyl(b, mat.brass, fx, fy, 1.02, 1.07, 0.022, { seg: 14 });
    pcyl(b, mat.brass, fx + 0.09, fy + 0.04, 0.62, 0.7, 0.012, { seg: 10 });
  }
  // bath tray with candle + soap
  {
    const trayG = pgroup(b, 7.85, 0.64, 0.56, 0.0);
    const tb = new THREE.Mesh(RoundedBox(0.78, 0.022, 0.2, 0.01, 2), mat.oak);
    tb.position.set(0, 0.011, 0);
    trayG.add(tb);
    candle(trayG, mat, -0.22, 0.0, 0.022, 0.09);
    bowl(trayG, mat, 0.18, 0.0, 0.022, { r: 0.055, mat: mat.ceramicMatte });
  }
  // curtain on the small south window
  curtainPanel(b, mat.linenSheer, 7.02, 0.3, 'x', 0.22, 1.05, 2.2, { folds: 3, depth: 0.025 });

  // --- vanity on the west wall: y 2.15..2.74 ---
  cabinet(b, mat, 7.125, 2.12, 7.6, 2.78, 0.48, 0.84, { doors: 2, face: 'E', handleH: 0.01, handleZ: 0.56, body: mat.oak });
  pbox(b, mat.travertine, 7.125, 2.1, 7.62, 2.8, 0.84, 0.885);
  vesselBasin(b, mat, 7.36, 2.45, 0.885, 0.36, 0.5);
  wallTap(b, mat, 7.125, 2.45, 1.04, 'E');
  mirrorRound(b, mat, 7.12, 2.45, 1.6, 0.33, 'E', { ring: 0.018 });
  wallSconce(b, mat, 7.12, 2.0, 1.63, 'E');
  wallSconce(b, mat, 7.12, 2.9, 1.63, 'E');
  // vanity decor
  vase(b, mat, 7.5, 2.68, 0.885, { kind: 'tall', mat: mat.ceramicMatte, scale: 0.55 });
  pcyl(b, mat.ceramicWhite, 7.48, 2.22, 0.885, 0.96, 0.03, { seg: 18 });

  // --- WC on west wall y=1.85 facing east ---
  toilet(b, mat, 7.33, 1.72, 'E');
  // towel on east wall (x=8.64 face W)
  towelRail(b, mat, 8.635, 1.95, 1.15, 0.4, 'W', mat.towelOlive, { towelW: 0.28, towelH: 0.55 });
  // bath mat
  pbox(b, mat.towelOlive, 7.5, 1.08, 8.2, 1.58, 0.0, 0.022, { castShadow: false });
  // plant
  pottedTree(b, mat, 8.38, 2.62, { h: 1.05, kind: 'ficus', potR: 0.13, potH: 0.26, potMat: mat.terracottaPot });
  flushDisc(b, mat, 7.88, 1.6, 0.14);
}

// ------------------------------------------------------------------ laundry --------------------------------------------------
function buildLaundry(g, mat) {
  const l = new THREE.Group();
  l.name = 'laundry';
  g.add(l);
  // tall slatted cupboard x 7.15..7.86 full height
  pbox(l, mat.oak, 7.15, 3.1, 7.86, 3.95, 0.02, 2.36);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const x = 7.18 + ((7.83 - 7.18) * i) / (n - 1);
    pbox(l, mat.oakDark, x - 0.012, 3.09, x + 0.012, 3.1, 0.06, 2.32);
  }
  // washer + dryer on the east side facing south (y=3.96 doorway, open front at y≈3.3)
  const units = [[7.9, 8.24], [8.27, 8.61]];
  for (const [ux0, ux1] of units) {
    pbox(l, mat.ceramicWhite, ux0, 3.12, ux1, 3.92, 0.0, 0.86);
    pbox(l, mat.steelDark, ux0, 3.105, ux1, 3.12, 0.0, 0.86);
    // door ring + glass
    const cx = (ux0 + ux1) / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 12, 40), mat.steel);
    ring.position.set(cx, 0.47, -3.1);
    l.add(ring);
    const dglass = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), mat.ovenGlass);
    dglass.position.set(cx, 0.47, -3.107);
    l.add(dglass);
    // control strip: small knob + display
    pbox(l, mat.steelDark, ux0 + 0.02, 3.1, ux1 - 0.02, 3.12, 0.74, 0.83);
    pcyl(l, mat.steel, cx + 0.09, 3.1, 0.765, 0.795, 0.022, { seg: 18, rot: [Math.PI / 2, 0, 0] });
  }
  // counter over the units + upper cabinet
  pbox(l, mat.travertine, 7.88, 3.1, 8.64, 3.95, 0.86, 0.9);
  pbox(l, mat.oak, 7.9, 3.15, 8.63, 3.95, 1.75, 2.36);
  // front detail of upper cabinet
  for (const [a, b] of [[7.9, 8.26], [8.27, 8.63]]) {
    pbox(l, mat.oakDoor, a, 3.14, b, 3.15, 1.77, 2.33);
    pbox(l, mat.brass, (a + b) / 2 - 0.005, 3.128, (a + b) / 2 + 0.005, 3.14, 2.02, 2.2);
  }
  // decor on counter: basket + detergent bottles + folded towels
  plathe(l, mat.seagrass, [[0, 0], [0.14, 0], [0.17, 0.22], [0.16, 0.23], [0.14, 0.22], [0.12, 0.02], [0, 0.02]], 8.1, 3.5, 0.9, { seg: 26 });
  pcyl(l, mat.shampoo, 8.36, 3.78, 0.9, 1.14, 0.035, { seg: 16 });
  pcyl(l, mat.brass, 8.36, 3.78, 1.14, 1.18, 0.018, { seg: 12 });
  pcyl(l, mat.shampooLight, 8.46, 3.78, 0.9, 1.1, 0.032, { seg: 16 });
  // folded towels
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(RoundedBox(0.3, 0.06, 0.22, 0.025, 3), i === 1 ? mat.towelOlive : mat.towelOat);
    t.position.set(8.36, 0.93 + i * 0.062, -3.38);
    l.add(t);
  }
  // drying rail with hanging clothes inside opening? skip
  flushDisc(l, mat, 7.88, 3.5, 0.13);
}

// ------------------------------------------------------------------ wardrobes / closets ---------------------------------------
function wardrobeRail(parent, mat, x0, y0, x1, y1, back) {
  // back: which wall the rail is mounted along: 'E' means rail along the east wall (runs N-S), 'W' along west, 'N' north (runs E-W), 'S'
  const g = parent;
  const alongY = back === 'E' || back === 'W';
  const zRail = 1.78, zShelf = 2.0, shelfD = 0.56;
  let a0, a1, c; // c = rail coordinate across
  if (alongY) { a0 = y0 + 0.04; a1 = y1 - 0.04; c = back === 'E' ? x1 - 0.3 : x0 + 0.3; }
  else { a0 = x0 + 0.04; a1 = x1 - 0.04; c = back === 'N' ? y1 - 0.3 : y0 + 0.3; }

  // shelf + upper storage along back wall
  if (back === 'E') pbox(g, mat.oak, x1 - shelfD, y0, x1, y1, zShelf, zShelf + 0.035);
  if (back === 'W') pbox(g, mat.oak, x0, y0, x0 + shelfD, y1, zShelf, zShelf + 0.035);
  if (back === 'N') pbox(g, mat.oak, x0, y1 - shelfD, x1, y1, zShelf, zShelf + 0.035);
  if (back === 'S') pbox(g, mat.oak, x0, y0, x1, y0 + shelfD, zShelf, zShelf + 0.035);
  // second higher shelf for boxes
  const zTop = 2.36;
  if (back === 'E') pbox(g, mat.oak, x1 - shelfD + 0.08, y0, x1, y1, zTop, zTop + 0.03);
  if (back === 'W') pbox(g, mat.oak, x0, y0, x0 + shelfD - 0.08, y1, zTop, zTop + 0.03);
  if (back === 'N') pbox(g, mat.oak, x0, y1 - shelfD + 0.08, x1, y1, zTop, zTop + 0.03);
  if (back === 'S') pbox(g, mat.oak, x0, y0, x1, y0 + shelfD - 0.08, zTop, zTop + 0.03);

  // rail
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, a1 - a0, 12), mat.brass);
  if (alongY) {
    rail.rotation.x = Math.PI / 2;
    rail.position.set(c, zRail, -(a0 + a1) / 2);
  } else {
    rail.rotation.z = Math.PI / 2;
    rail.position.set((a0 + a1) / 2, zRail, -c);
  }
  g.add(rail);
  // rail supports
  for (const t of [0.08, 0.92]) {
    const s = a0 + (a1 - a0) * t;
    if (alongY) {
      const bx = back === 'E' ? x1 : x0;
      pbox(g, mat.brass, Math.min(bx, c) - 0.006, s - 0.006, Math.max(bx, c) + 0.006, s + 0.006, zRail - 0.006, zRail + 0.006);
    } else {
      const by = back === 'N' ? y1 : y0;
      pbox(g, mat.brass, s - 0.006, Math.min(by, c) - 0.006, s + 0.006, Math.max(by, c) + 0.006, zRail - 0.006, zRail + 0.006);
    }
  }

  // garments
  seed(23 + Math.round((x0 + y0) * 100));
  const cols = [mat.sheetCream, mat.linenSand, mat.boucleOlive, mat.throwRust, mat.boucleRust, mat.bookCharcoal, mat.linenCream, mat.duvetSand, mat.throwOlive, mat.leatherTan, mat.bookNavy, mat.pillowWhite];
  const len = a1 - a0;
  let pos = a0 + 0.1;
  let ci = 0;
  while (pos < a1 - 0.14) {
    const gw = rr(0.035, 0.06);
    const gl = rr(0.62, 1.12); // garment length
    const gm = cols[ci % cols.length]; ci++;
    const thick = rr(0.055, 0.09);
    const geo = RoundedBox(thick, gl, 0.44, 0.026, 3);
    const m = new THREE.Mesh(geo, gm);
    if (alongY) m.position.set(c, zRail - 0.03 - gl / 2, -pos);
    else m.position.set(pos, zRail - 0.03 - gl / 2, -c);
    m.rotation.y = rr(-0.12, 0.12);
    g.add(m);
    pos += gw + rr(0.012, 0.035);
  }
  // folded stacks + boxes on shelf
  const nStacks = Math.max(1, Math.floor(len / 0.75));
  for (let s = 0; s < nStacks; s++) {
    const t = (s + 0.5) / nStacks;
    const sp = a0 + 0.08 + (len - 0.16) * t;
    const nf = 2 + Math.floor(rand() * 2);
    for (let k = 0; k < nf; k++) {
      const fm = cols[(ci + k + s) % cols.length];
      const f = new THREE.Mesh(RoundedBox(0.34, 0.05, 0.4, 0.02, 3), fm);
      if (alongY) f.position.set(c, zShelf + 0.035 + 0.03 + k * 0.054, -sp);
      else f.position.set(sp, zShelf + 0.035 + 0.03 + k * 0.054, -c);
      g.add(f);
    }
  }
  // storage boxes on top shelf
  const nBox = Math.max(1, Math.floor(len / 0.7));
  for (let s = 0; s < nBox; s++) {
    const sp = a0 + 0.18 + (len - 0.36) * ((s + 0.5) / nBox);
    const bx = new THREE.Mesh(RoundedBox(0.44, 0.24, 0.34, 0.02, 2), s % 2 ? mat.seagrass : mat.linenCream);
    if (alongY) bx.position.set(c - (back === 'E' ? 0.02 : -0.02), zTop + 0.03 + 0.12, -sp);
    else bx.position.set(sp, zTop + 0.03 + 0.12, -(c - (back === 'N' ? 0.02 : -0.02)));
    g.add(bx);
  }
  // drawers at the bottom near the aisle
  if (opts0(back)) {
    // (reserved)
  }
}
function opts0() { return false; }

function buildCloset(g, mat, id) {
  const c = new THREE.Group();
  c.name = id;
  g.add(c);
  if (id === 'closet1') {
    // x 3.19..3.81, y 6.9..8.82 ; wardrobe slider on west wall (x=3.19) — rail on east wall x=3.81
    wardrobeRail(c, mat, 3.19, 6.9, 3.81, 8.82, 'E');
    flushDisc(c, mat, 3.5, 7.9, 0.1);
  } else if (id === 'closet2') {
    // x 3.19..3.81, y 0.91..2.9; slider on west x=3.19 — rail on east wall
    wardrobeRail(c, mat, 3.19, 0.91, 3.81, 2.9, 'E');
    flushDisc(c, mat, 3.5, 1.9, 0.1);
  } else if (id === 'closet3') {
    // x 9.85..12.09, y 3.35..3.96; slider on south (y=3.35) — rail on north wall
    wardrobeRail(c, mat, 9.85, 3.35, 12.09, 3.96, 'N');
    flushDisc(c, mat, 10.95, 3.66, 0.1);
  }
}

// ------------------------------------------------------------------ hallway decor ----------------------------------------------
function buildHall(g, mat) {
  const h = new THREE.Group();
  h.name = 'hallDecor';
  g.add(h);
  // runner rug
  pbox(h, mat.rugRunner, 2.96, 4.3, 3.74, 5.55, 0.004, 0.016, { castShadow: false });
  // gallery frames on the west wall (x=2.87 face E), above the bathroom door zone (y 5.0..5.6)
  artFrame(h, mat, 2.875, 5.32, 1.62, 0.3, 0.4, 'E', mat.artAbstract2, { frameMat: mat.oakDark });
  // pendant globe
  pendantGlobe(h, mat, 3.35, 4.85, 2.05, { r: 0.12 });
  // slim console on the east wall (x=3.81 face W) at y 5.2..5.55? wall I10 spans y 5.03..7.64; inside hallway face is x=3.81
  cabinet(h, mat, 3.62, 5.15, 3.81, 5.58, 0.74, 0.8, { doors: 1, face: 'W', handleH: 0.01, handleZ: 0.78 });
  vase(h, mat, 3.72, 5.36, 0.8, { kind: 'round', mat: mat.ceramicVase, scale: 0.62 });
  branches(h, mat, 3.72, 5.36, 0.8 + 0.14, { h: 0.3, n: 4, seed: 31 });
}

export function buildBathrooms(root, mat) {
  const g = new THREE.Group();
  g.name = 'wet-and-storage';
  root.add(g);
  buildBath1(g, mat);
  buildBath2(g, mat);
  buildLaundry(g, mat);
  buildCloset(g, mat, 'closet1');
  buildCloset(g, mat, 'closet2');
  buildCloset(g, mat, 'closet3');
  buildHall(g, mat);
  return g;
}
