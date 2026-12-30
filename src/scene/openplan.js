import * as THREE from 'three';
import { pbox, pcyl, plathe, pgroup, cbox, rbox, RoundedBox, addMesh, seed, rr, rand } from './util.js';
import {
  rotFor, tableLamp, wallSconce, pendantGlobe, flushDisc, ceilingTrackSpot,
  wishboneChair, loungeChair, sofa, roundTable, cabinet, vase, branches, bookStack, bowl, candle,
  artFrame, curtainPanel, pottedTree, tray,
} from './props.js';
import { KITCHEN } from './plan.js';

const H = 2.7;

// ---------- small helpers ----------
function frontAxis(face) {
  return face === 'N' || face === 'S' ? 'x' : 'y';
}
function frontCoord(rect, face) {
  const [x0, y0, x1, y1] = rect;
  return face === 'N' ? y1 : face === 'S' ? y0 : face === 'E' ? x1 : x0;
}
function outSign(face) {
  return face === 'N' || face === 'E' ? 1 : -1;
}

// slab lying on a front plane. axis 'x': panel spans x s0..s1 at y=coord±t/2; axis 'y': spans y s0..s1 at x=coord±t/2
function faceSlab(g, material, axis, coord, s0, s1, z0, z1, t = 0.02) {
  if (axis === 'x') return pbox(g, material, s0, coord - t / 2, s1, coord + t / 2, z0, z1);
  return pbox(g, material, coord - t / 2, s0, coord + t / 2, s1, z0, z1);
}

// slim brass bar pull. horizontal=true → bar runs along the panel's long direction
function barPull(g, mat, axis, coord, s, z, len, horizontal, sign) {
  const off = 0.03;
  const r = 0.007;
  if (horizontal) {
    if (axis === 'x') {
      pbox(g, mat.brass, s - len / 2, coord + sign * off - r, s + len / 2, coord + sign * off + r, z - r, z + r);
      for (const e of [-1, 1]) pcyl(g, mat.brass, s + e * (len / 2 - 0.02), coord + sign * (off / 2), z, z + r, 0.005, { seg: 10 });
      // posts need to run perpendicular: use thin boxes
      g.children.splice(g.children.length - 2, 2);
      for (const e of [-1, 1]) pbox(g, mat.brass, s + e * (len / 2 - 0.02) - 0.005, Math.min(coord, coord + sign * off), s + e * (len / 2 - 0.02) + 0.005, Math.max(coord, coord + sign * off), z - 0.005, z + 0.005);
    } else {
      pbox(g, mat.brass, coord + sign * off - r, s - len / 2, coord + sign * off + r, s + len / 2, z - r, z + r);
      for (const e of [-1, 1]) pbox(g, mat.brass, Math.min(coord, coord + sign * off), s + e * (len / 2 - 0.02) - 0.005, Math.max(coord, coord + sign * off), s + e * (len / 2 - 0.02) + 0.005, z - 0.005, z + 0.005);
    }
  } else {
    // vertical bar
    if (axis === 'x') {
      pbox(g, mat.brass, s - r, coord + sign * off - r, s + r, coord + sign * off + r, z - len / 2, z + len / 2);
      for (const e of [-1, 1]) pbox(g, mat.brass, s - 0.005, Math.min(coord, coord + sign * off), s + 0.005, Math.max(coord, coord + sign * off), z + e * (len / 2 - 0.02) - 0.005, z + e * (len / 2 - 0.02) + 0.005);
    } else {
      pbox(g, mat.brass, coord + sign * off - r, s - r, coord + sign * off + r, s + r, z - len / 2, z + len / 2);
      for (const e of [-1, 1]) pbox(g, mat.brass, Math.min(coord, coord + sign * off), s - 0.005, Math.max(coord, coord + sign * off), s + 0.005, z + e * (len / 2 - 0.02) - 0.005, z + e * (len / 2 - 0.02) + 0.005);
    }
  }
}

// ------------------------------------------------------------------ KITCHEN ------------------------------------------------
function buildKitchen(root, mat) {
  const g = new THREE.Group();
  g.name = 'kitchen';
  root.add(g);
  const { runs, fridge, cooktop } = KITCHEN;
  const zBase = 0.09, zTop = 0.9, zCounter = 0.94;

  // ----- carcasses + plinths + fronts -----
  for (const run of runs) {
    const [x0, y0, x1, y1] = run.rect;
    const face = run.face;
    const axis = frontAxis(face);
    const sign = outSign(face);
    const fc = frontCoord(run.rect, face);
    // carcass (recessed 0.02 from front line)
    const inset = 0.02;
    let cx0 = x0, cx1 = x1, cy0 = y0, cy1 = y1;
    if (face === 'S') cy0 += inset;
    if (face === 'N') cy1 -= inset;
    if (face === 'W') cx0 += inset;
    if (face === 'E') cx1 -= inset;
    pbox(g, mat.oakCarcass, cx0, cy0, cx1, cy1, zBase, zTop);
    // plinth (recessed 0.06)
    let px0 = cx0, px1 = cx1, py0 = cy0, py1 = cy1;
    const pi = 0.05;
    if (face === 'S') py0 += pi; if (face === 'N') py1 -= pi; if (face === 'W') px0 += pi; if (face === 'E') px1 -= pi;
    pbox(g, mat.plinthDark, px0, py0, px1, py1, 0, zBase + 0.02);
  }

  const front = (face, rect) => {
    const fc = frontCoord(rect, face);
    const sg = outSign(face);
    return { axis: frontAxis(face), fc: fc + sg * 0.011, sg };
  };
  const panel = (material, axis, fc, s0, s1, z0, z1) => faceSlab(g, material, axis, fc, s0, s1, z0, z1, 0.02);

  // north run fronts (face S)
  {
    const axis = 'x', fc = 7.07 - 0.011, sg = -1;
    // narrow pull-out
    panel(mat.oak, axis, fc, 4.565, 4.705, 0.1, 0.895);
    barPull(g, mat, axis, fc, 4.635, 0.78, 0.12, false, sg);
    // sink cabinet two doors
    panel(mat.oak, axis, fc, 4.71, 5.1, 0.1, 0.895);
    panel(mat.oak, axis, fc, 5.105, 5.495, 0.1, 0.895);
    barPull(g, mat, axis, fc, 5.055, 0.78, 0.14, false, sg);
    barPull(g, mat, axis, fc, 5.15, 0.78, 0.14, false, sg);
    // drawer stack
    for (const [a, b] of [[0.1, 0.36], [0.365, 0.63], [0.635, 0.895]]) panel(mat.oak, axis, fc, 5.5, 5.985, a, b);
    for (const cz of [0.31, 0.58, 0.845]) barPull(g, mat, axis, fc, 5.7425, cz, 0.2, true, sg);
  }
  // west run fronts (face E)
  {
    const axis = 'y', fc = 4.54 + 0.011, sg = 1;
    panel(mat.oak, axis, fc, 5.82, 6.04, 0.1, 0.895);
    barPull(g, mat, axis, fc, 5.93, 0.78, 0.12, false, sg);
    // oven stack: drawer below + oven above
    panel(mat.oak, axis, fc, 6.045, 6.655, 0.1, 0.35);
    barPull(g, mat, axis, fc, 6.35, 0.31, 0.2, true, sg);
    // oven front: bronze frame + black glass + brass handle
    faceSlab(g, mat.bronzeFrame, axis, fc, 6.045, 6.655, 0.355, 0.895, 0.022);
    faceSlab(g, mat.ovenGlass, axis, fc + 0.012, 6.085, 6.615, 0.4, 0.8, 0.006);
    barPull(g, mat, axis, fc + 0.012, 6.35, 0.84, 0.44, true, sg);
    panel(mat.oak, axis, fc, 6.66, 7.06, 0.1, 0.895);
    barPull(g, mat, axis, fc, 6.75, 0.78, 0.14, false, sg);
  }
  // peninsula fronts (face N) + slatted dining side
  {
    const axis = 'x', fc = 5.8 + 0.011, sg = 1;
    for (const [a, b] of [[4.56, 5.25], [5.255, 5.95]]) {
      panel(mat.oak, axis, fc, a, b, 0.1, 0.44);
      panel(mat.oak, axis, fc, a, b, 0.445, 0.895);
      barPull(g, mat, axis, fc, (a + b) / 2, 0.39, 0.2, true, sg);
      barPull(g, mat, axis, fc, (a + b) / 2, 0.845, 0.2, true, sg);
    }
    // dining-side slatted panel (south face y=5.2)
    pbox(g, mat.oakDark, 4.56, 5.185, 5.94, 5.2, 0.1, 0.9);
    const n = 26;
    for (let i = 0; i < n; i++) {
      const x = 4.585 + ((5.915 - 4.585) * i) / (n - 1);
      const rib = new THREE.Mesh(RoundedBox(0.03, 0.78, 0.02, 0.008, 3), mat.oak);
      rib.position.set(x, 0.5, -(5.185 - 0.008));
      g.add(rib);
    }
  }

  // ----- countertops (travertine) -----
  pbox(g, mat.travertine, 3.96, 7.05, 6.0, 7.645, zTop, zCounter);
  pbox(g, mat.travertine, 3.96, 5.82, 4.56, 7.05, zTop, zCounter);
  pbox(g, mat.travertine, 4.54, 4.93, 5.985, 5.82, zTop, zCounter);
  // waterfall end on peninsula east end
  pbox(g, mat.travertine, 5.945, 4.93, 5.985, 5.2, 0, zTop);

  // ----- backsplash -----
  pbox(g, mat.travertine, 3.96, 7.62, 6.0, 7.645, zCounter, 1.55);
  pbox(g, mat.travertine, 3.965, 5.1, 4.0, 7.62, zCounter, 1.55);

  // ----- sink + faucet -----
  {
    const s = KITCHEN.sink;
    // basin interior (recessed steel)
    pbox(g, mat.steel, s.x0, s.y0, s.x1, s.y1, 0.79, 0.925);
    pbox(g, mat.steelDark, s.x0 + 0.02, s.y0 + 0.02, s.x1 - 0.02, s.y1 - 0.02, 0.8, 0.928);
    // rim
    pbox(g, mat.steel, s.x0 - 0.012, s.y0 - 0.012, s.x1 + 0.012, s.y0, zCounter, zCounter + 0.004);
    pbox(g, mat.steel, s.x0 - 0.012, s.y1, s.x1 + 0.012, s.y1 + 0.012, zCounter, zCounter + 0.004);
    pbox(g, mat.steel, s.x0 - 0.012, s.y0, s.x0, s.y1, zCounter, zCounter + 0.004);
    pbox(g, mat.steel, s.x1, s.y0, s.x1 + 0.012, s.y1, zCounter, zCounter + 0.004);
    // gooseneck tap
    const fx = (s.x0 + s.x1) / 2;
    pcyl(g, mat.brass, fx, 7.6, zCounter, zCounter + 0.03, 0.026, { seg: 24 });
    pcyl(g, mat.brass, fx, 7.6, zCounter + 0.03, zCounter + 0.33, 0.014, { seg: 16 });
    const pts = [
      new THREE.Vector3(fx, zCounter + 0.32, -7.6),
      new THREE.Vector3(fx, zCounter + 0.41, -7.59),
      new THREE.Vector3(fx, zCounter + 0.45, -7.53),
      new THREE.Vector3(fx, zCounter + 0.43, -7.46),
      new THREE.Vector3(fx, zCounter + 0.36, -7.42),
      new THREE.Vector3(fx, zCounter + 0.30, -7.42),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.013, 12, false), mat.brass);
    g.add(spout);
    // lever
    pcyl(g, mat.brass, fx + 0.07, 7.6, zCounter, zCounter + 0.02, 0.012, { seg: 12 });
    const lever = new THREE.Mesh(RoundedBox(0.02, 0.02, 0.09, 0.008, 2), mat.brass);
    lever.position.set(fx + 0.07, zCounter + 0.06, -7.57);
    lever.rotation.x = 0.5;
    g.add(lever);
    // soap pump
    pcyl(g, mat.ceramicMatte, s.x1 + 0.11, 7.55, zCounter, zCounter + 0.12, 0.028, { seg: 20 });
    pcyl(g, mat.brass, s.x1 + 0.11, 7.55, zCounter + 0.12, zCounter + 0.17, 0.008, { seg: 10 });
  }

  // ----- induction hob + kettle -----
  {
    const c = KITCHEN.cooktop;
    pbox(g, mat.ovenGlass, c.x0, c.y0, c.x1, c.y1, zCounter, zCounter + 0.006);
    for (const cy of [c.y0 + 0.17, c.y0 + 0.43]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.004, 8, 40), mat.steelDark);
      ring.rotation.x = Math.PI / 2;
      ring.position.set((c.x0 + c.x1) / 2, zCounter + 0.009, -cy);
      g.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.003, 8, 36), mat.steelDark);
      ring2.rotation.x = Math.PI / 2;
      ring2.position.set((c.x0 + c.x1) / 2, zCounter + 0.009, -cy);
      g.add(ring2);
    }
    // brass kettle on rear ring
    const kx = (c.x0 + c.x1) / 2, ky = c.y0 + 0.43;
    plathe(g, mat.brass, [[0, 0], [0.1, 0], [0.115, 0.02], [0.11, 0.08], [0.08, 0.14], [0.045, 0.165], [0.03, 0.17], [0.03, 0.18], [0.012, 0.19], [0.014, 0.2], [0, 0.2]], kx, ky, zCounter + 0.008, { seg: 36 });
    // spout
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.13, 12), mat.brass);
    sp.position.set(kx - 0.11, zCounter + 0.14, -ky);
    sp.rotation.z = -0.9;
    g.add(sp);
    // handle
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.011, 10, 28, Math.PI), mat.oakDark);
    hd.position.set(kx, zCounter + 0.19, -ky);
    hd.rotation.y = Math.PI / 2;
    hd.rotation.z = 0;
    g.add(hd);
  }

  // ----- shelf above sink + items -----
  {
    pbox(g, mat.oak, 4.62, 7.47, 5.96, 7.63, 1.66, 1.7);
    for (const bx of [4.74, 5.84]) pbox(g, mat.brass, bx - 0.008, 7.5, bx + 0.008, 7.63, 1.62, 1.66);
    // stacked bowls
    for (let i = 0; i < 3; i++) {
      plathe(g, mat.ceramicWhite, [[0, 0], [0.05, 0], [0.06, 0.015], [0.095, 0.05], [0.1, 0.068], [0.092, 0.066], [0.055, 0.03], [0, 0.02]], 4.86, 7.55, 1.7 + i * 0.026, { seg: 28 });
    }
    // mugs
    for (const [mx, my] of [[5.08, 7.55], [5.2, 7.57]]) {
      pcyl(g, mat.ceramicMatte, mx, my, 1.7, 1.79, 0.038, { seg: 22 });
      const hm = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 18, Math.PI * 1.3), mat.ceramicMatte);
      hm.position.set(mx + 0.04, 1.745, -my);
      g.add(hm);
    }
    // small vase + sprigs
    vase(g, mat, 5.5, 7.55, 1.7, { kind: 'gourd', mat: mat.ceramicVase, scale: 0.8 });
    branches(g, mat, 5.5, 7.55, 1.9, { h: 0.3, n: 4, seed: 9 });
    // little potted herb
    pcyl(g, mat.terracottaPot, 5.78, 7.55, 1.7, 1.8, 0.045, { rTop: 0.055, seg: 20 });
    seed(4);
    for (let i = 0; i < 12; i++) {
      const lg = new THREE.SphereGeometry(1, 6, 4);
      lg.scale(rr(0.012, 0.02), 0.003, rr(0.04, 0.065));
      lg.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-0.8, 0.8), rand() * Math.PI, rr(-0.6, 0.6))));
      lg.translate(5.78 + rr(-0.06, 0.06), 1.84 + rr(0, 0.08), -7.55 + rr(-0.04, 0.04));
      const lf = new THREE.Mesh(lg, mat.leafHerb);
      g.add(lf);
    }
  }

  // ----- counter decor -----
  // cutting board leaning on north backsplash
  {
    const cb = new THREE.Mesh(RoundedBox(0.38, 0.26, 0.024, 0.012, 3), mat.walnut);
    cb.position.set(5.74, zCounter + 0.125, -7.57);
    cb.rotation.x = -0.24;
    g.add(cb);
    // handle hole ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.007, 8, 20), mat.oakDark);
    ring.position.set(5.74, zCounter + 0.225, -7.600);
    ring.rotation.x = -0.24;
    g.add(ring);
  }
  // fruit bowl on peninsula
  bowl(g, mat, 5.22, 5.38, zCounter, { r: 0.15, mat: mat.ceramicMatte, fruit: 4 });
  // canisters near cooktop
  [
    [4.22, 6.86, 0.16, 0.06],
    [4.22, 6.99, 0.125, 0.055],
    [4.22, 7.1, 0.1, 0.05],
  ].forEach(([cx, cy, hh, r]) => {
    pcyl(g, mat.ceramicWhite, cx, cy, zCounter, zCounter + hh, r, { seg: 26 });
    pcyl(g, mat.oakDark, cx, cy, zCounter + hh, zCounter + hh + 0.018, r + 0.004, { seg: 26 });
    pcyl(g, mat.brass, cx, cy, zCounter + hh + 0.018, zCounter + hh + 0.034, 0.012, { seg: 12 });
  });
  // olive oil bottle
  plathe(g, mat.oliveOilGlass, [[0, 0], [0.03, 0], [0.032, 0.14], [0.014, 0.2], [0.013, 0.25], [0, 0.25]], 4.25, 6.74, zCounter, { seg: 20 });

  // ----- integrated fridge -----
  {
    const [fx0, fy0, fx1, fy1] = fridge;
    pbox(g, mat.walnut, fx0, fy0 + 0.03, fx1, fy1, 0.02, 2.28);
    pbox(g, mat.plinthDark, fx0 + 0.02, fy0 + 0.06, fx1, fy1, 0, 0.1);
    // two door panels on the south face
    const fy = fy0 + 0.03 - 0.011;
    faceSlab(g, mat.walnut, 'x', fy, fx0 + 0.006, fx1 - 0.006, 0.11, 0.86, 0.022);
    faceSlab(g, mat.walnut, 'x', fy, fx0 + 0.006, fx1 - 0.006, 0.87, 2.26, 0.022);
    barPull(g, mat, 'x', fy - 0.011, fx0 + 0.09, 0.72, 0.34, false, -1);
    barPull(g, mat, 'x', fy - 0.011, fx0 + 0.09, 1.2, 0.5, false, -1);
  }

  // ----- pendants above peninsula -----
  {
    // brass bar + 3 opal globes
    const y = 5.42, zBar = 2.08;
    pbox(g, mat.brass, 4.78, y - 0.012, 5.72, y + 0.012, zBar - 0.012, zBar + 0.012);
    for (const rx of [4.86, 5.64]) pcyl(g, mat.brass, rx, y, zBar + 0.012, H, 0.005, { seg: 10 });
    for (const gx of [4.86, 5.25, 5.64]) {
      pcyl(g, mat.brass, gx, y, zBar - 0.09, zBar, 0.007, { seg: 10 });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 18), mat.opalGlow);
      globe.position.set(gx, zBar - 0.155, -y);
      globe.castShadow = false;
      g.add(globe);
      pcyl(g, mat.brass, gx, y, zBar - 0.08, zBar - 0.06, 0.018, { seg: 14 });
    }
  }

  // ----- bar stools (dining side of the peninsula) -----
  for (const sx of [4.98, 5.5]) {
    const st = pgroup(g, sx, 4.82, 0, Math.PI); // facing north toward the peninsula
    // seat
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 32), mat.oak);
    seat.position.set(0, 0.66, 0);
    st.add(seat);
    const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 32), mat.leatherTan);
    cush.position.set(0, 0.695, 0);
    st.add(cush);
    // four splayed legs + footrest ring
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.013, 0.66, 10), mat.oakDark);
      leg.position.set(Math.cos(a) * 0.14, 0.33, Math.sin(a) * 0.14);
      leg.rotation.z = Math.cos(a) * 0.1;
      leg.rotation.x = -Math.sin(a) * 0.1;
      st.add(leg);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 8, 32), mat.brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.22, 0);
    st.add(ring);
  }
  return g;
}

// ------------------------------------------------------------------ DINING ------------------------------------------------
function buildDining(root, mat) {
  const g = new THREE.Group();
  g.name = 'dining';
  root.add(g);
  // rug runner (hand-woven, dark border)
  pbox(g, mat.rugRunner, 6.82, 4.98, 8.68, 7.32, 0.004, 0.016, { castShadow: false });

  // table: travertine racetrack top on twin fluted columns
  const tx = 7.75, ty = 6.12, tw = 1.02, tl = 1.98, topZ = 0.75;
  {
    const top = new THREE.Mesh(RoundedBox(tw, 0.055, tl, 0.26, 6), mat.travertine);
    top.position.set(tx, topZ - 0.0275, -ty);
    g.add(top);
    // two fluted travertine columns
    for (const dy of [-0.56, 0.56]) {
      const cx = tx, cy = ty + dy;
      const prof = [[0, 0], [0.24, 0], [0.24, 0.025], [0.19, 0.06], [0.165, 0.2], [0.17, 0.42], [0.215, topZ - 0.1], [0.24, topZ - 0.055], [0, topZ - 0.055]];
      plathe(g, mat.travertine, prof, cx, cy, 0, { seg: 40 });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, topZ - 0.2, 10), mat.travertine);
        rib.position.set(cx + Math.cos(a) * 0.185, 0.08 + (topZ - 0.2) / 2, -(cy + Math.sin(a) * 0.185));
        g.add(rib);
      }
    }
    // table decor: centrepiece vase + branches, candlesticks, fruit bowl
    vase(g, mat, tx, ty + 0.12, topZ, { kind: 'round', mat: mat.ceramicMatte, scale: 1.25 });
    branches(g, mat, tx, ty + 0.12, topZ + 0.3, { h: 0.62, n: 6, seed: 42, leafMat: mat.leafOlive });
    for (const [dx, dy, hh] of [[-0.24, -0.36, 0.3], [0.25, -0.24, 0.22], [-0.2, 0.55, 0.24]]) {
      pcyl(g, mat.brass, tx + dx, ty + dy, topZ, topZ + 0.02, 0.045, { seg: 24 });
      pcyl(g, mat.brass, tx + dx, ty + dy, topZ + 0.02, topZ + hh, 0.012, { seg: 14 });
      pcyl(g, mat.candleWax, tx + dx, ty + dy, topZ + hh, topZ + hh + 0.14, 0.012, { seg: 12 });
    }
    bowl(g, mat, tx + 0.02, ty + 0.62, topZ, { r: 0.13, mat: mat.ceramicMatte, fruit: 3 });
    // wishbone chairs
    const chairSpots = [
      [6.985, 5.76, rotFor.E], [6.985, 6.48, rotFor.E],
      [8.515, 5.76, rotFor.W], [8.515, 6.48, rotFor.W],
      [tx, 5.06, rotFor.N], [tx, 7.18, rotFor.S],
    ];
    for (const [cx, cy, rot] of chairSpots) wishboneChair(g, mat, cx, cy, rot);
  }

  // linear pendant with opal globes
  {
    const zBar = 1.86;
    pbox(g, mat.brass, tx - 0.012, ty - 0.68, tx + 0.012, ty + 0.68, zBar - 0.012, zBar + 0.012);
    for (const ry of [ty - 0.5, ty + 0.5]) pcyl(g, mat.brass, tx, ry, zBar + 0.012, H, 0.005, { seg: 10 });
    for (const gy of [-0.5, -0.25, 0, 0.25, 0.5]) {
      const gyw = ty + gy;
      pcyl(g, mat.brass, tx, gyw, zBar - 0.08, zBar, 0.007, { seg: 10 });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.052, 24, 16), mat.opalGlow);
      globe.position.set(tx, zBar - 0.125, -gyw);
      globe.castShadow = false;
      g.add(globe);
      pcyl(g, mat.brass, tx, gyw, zBar - 0.058, zBar - 0.078, 0.016, { seg: 14 });
    }
  }

  // sideboard on south wall (wall E6, interior face y=4.1)
  {
    cabinet(g, mat, 6.95, 4.145, 8.45, 4.56, 0.24, 0.82, { doors: 3, face: 'N', legs: 0.24, handleH: 0.14, handleZ: 0.68, body: mat.walnut });
    // lamp mushroom + books + vase on top
    tableLamp(g, mat, 7.08, 4.34, 0.82, { style: 'mushroom' });
    bookStack(g, mat, 7.95, 4.34, 0.82, { n: 3 });
    bowl(g, mat, 8.3, 4.3, 0.82, { r: 0.1, mat: mat.brass });
    vase(g, mat, 7.55, 4.38, 0.82, { kind: 'gourd', mat: mat.ceramicVase, scale: 1.0 });
    branches(g, mat, 7.55, 4.38, 1.08, { h: 0.4, n: 4, seed: 17 });
    // big artwork centre above sideboard
    artFrame(g, mat, 7.7, 4.105, 1.72, 1.24, 0.86, 'N', mat.artDining, { frameMat: mat.oakDark, frameW: 0.03 });
  }
  // olive tree in the north-east corner of the dining zone (clear of the room-view camera)
  pottedTree(g, mat, 8.42, 7.2, { h: 1.68, kind: 'olive', potR: 0.2, potH: 0.38, potMat: mat.travertinePot });
  // curtain north window
  curtainPanel(g, mat.linenDrape, 6.95, 7.56, 'x', 0.42, 0.02, 2.64, { folds: 4, depth: 0.04 });
  curtainPanel(g, mat.linenDrape, 8.5, 7.56, 'x', 0.42, 0.02, 2.64, { folds: 4, depth: 0.04 });
  pbox(g, mat.bronzeFrame, 6.9, 7.52, 8.96, 7.56, 2.64, 2.68);

  // flush mount above the table area
  flushDisc(g, mat, 7.78, 5.5, 0.16);
  ceilingTrackSpot(g, mat, 6.98, 4.65);
  ceilingTrackSpot(g, mat, 8.52, 4.65);
  ceilingTrackSpot(g, mat, 6.98, 7.2);
  ceilingTrackSpot(g, mat, 8.52, 7.2);
  return g;
}

// ------------------------------------------------------------------ LIVING ------------------------------------------------
function buildLiving(root, mat) {
  const g = new THREE.Group();
  g.name = 'living';
  root.add(g);

  // rug
  pbox(g, mat.rugLiving, 8.98, 4.92, 11.55, 7.42, 0.004, 0.018, { castShadow: false });

  // sofa (back to east wall, facing west)
  sofa(g, mat, 11.12, 6.28, rotFor.W, {
    len: 2.52, depth: 0.92, seats: 3, fabric: mat.boucle, fabric2: mat.boucleDark,
    pillows: [
      { mat: mat.boucleRust, x: -0.84, rot: 0.08 },
      { mat: mat.linenSand, x: -0.42, rot: -0.05 },
      { mat: mat.boucleOlive, x: 0.72, rot: -0.1 },
      { mat: mat.boucleRust, x: 0.9, rot: 0.12 },
    ],
  });
  // throw blanket draped over sofa arm
  {
    const th = new THREE.Mesh(RoundedBox(0.2, 0.9, 0.05, 0.025, 4), mat.throwOlive);
    th.position.set(11.14, 0.84, -7.42);
    th.rotation.z = 0.04;
    g.add(th);
  }

  // coffee table: round travertine, fluted column
  roundTable(g, mat, 10.26, 6.12, 0.56, 0.37, { topMat: mat.travertine, base: 'column', baseMat: mat.travertine, topT: 0.05 });
  bookStack(g, mat, 10.1, 5.98, 0.37, { n: 3, rot: 0.3, color0: 1 });
  bowl(g, mat, 10.45, 6.28, 0.37, { r: 0.12, mat: mat.brass, fruit: 0 });
  vase(g, mat, 10.36, 5.9, 0.37, { kind: 'tall', mat: mat.ceramicMatte, scale: 0.9 });
  branches(g, mat, 10.36, 5.9, 0.78, { h: 0.42, n: 4, seed: 12 });
  candle(g, mat, 10.14, 6.3, 0.37, 0.1);

  // lounge chairs facing the sofa
  loungeChair(g, mat, 9.16, 5.62, rotFor.E, { fabric: mat.boucleOlive, cushion: mat.boucleRust });
  loungeChair(g, mat, 9.16, 6.68, rotFor.E, { fabric: mat.boucleOlive, cushion: mat.linenSand });

  // walnut slat feature wall behind TV (north wall face y=7.64)
  {
    const x0 = 8.98, x1 = 11.42;
    pbox(g, mat.slatFelt, x0, 7.6, x1, 7.64, 0, 2.7);
    const n = Math.floor((x1 - x0) / 0.056);
    for (let i = 0; i < n; i++) {
      const x = x0 + 0.028 + ((x1 - x0 - 0.056) * i) / (n - 1);
      const rib = new THREE.Mesh(RoundedBox(0.036, 2.7, 0.035, 0.01, 3), mat.walnut);
      rib.position.set(x, 1.35, -(7.585 - 0.01));
      rib.castShadow = true;
      g.add(rib);
    }
    // floating media console
    cabinet(g, mat, 9.3, 7.14, 10.82, 7.56, 0.32, 0.56, { doors: 3, face: 'S', handleH: 0.01, handleZ: 0.52, body: mat.walnut });
    // TV
    pbox(g, mat.tvPanel, 9.42, 7.555, 10.72, 7.575, 0.98, 1.7);
    pbox(g, mat.black, 9.44, 7.55, 10.7, 7.557, 1.0, 1.68);
    // soundbar
    const sb = new THREE.Mesh(RoundedBox(0.86, 0.065, 0.09, 0.025, 3), mat.walnut);
    sb.position.set(10.06, 0.6, -7.46);
    g.add(sb);
    const sbg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.005), mat.slatFelt);
    sbg.position.set(10.06, 0.6, -7.412);
    g.add(sbg);
    // decor on console
    vase(g, mat, 9.46, 7.36, 0.56, { kind: 'gourd', mat: mat.ceramicMatte, scale: 1.1 });
    bookStack(g, mat, 10.56, 7.36, 0.56, { n: 2, color0: 2 });
    bowl(g, mat, 9.82, 7.35, 0.56, { r: 0.09, mat: mat.brass });
  }

  // entry door side: slim console + mirror on the south wall near entry
  {
    cabinet(g, mat, 10.36, 4.14, 11.3, 4.38, 0.78, 0.84, { doors: 2, face: 'N', handleH: 0.01, handleZ: 0.82 });
    for (const lx of [10.42, 11.24]) pbox(g, mat.brass, lx - 0.008, 4.24, lx + 0.008, 4.256, 0.0, 0.78);
    vase(g, mat, 10.6, 4.26, 0.84, { kind: 'round', mat: mat.ceramicVase, scale: 0.9 });
    branches(g, mat, 10.6, 4.26, 0.84 + 0.2, { h: 0.36, n: 4, seed: 3 });
    bowl(g, mat, 11.08, 4.25, 0.84, { r: 0.08, mat: mat.ceramicMatte });
  }

  // floor lamp: brass arc over the sofa north end
  {
    const lx = 11.3, ly = 7.38;
    pcyl(g, mat.brass, lx, ly, 0, 0.035, 0.16, { seg: 36 });
    pcyl(g, mat.brass, lx, ly, 0.035, 0.06, 0.03, { seg: 18 });
    // stem
    const pts = [
      new THREE.Vector3(lx, 0.05, -ly),
      new THREE.Vector3(lx - 0.01, 1.5, -ly),
      new THREE.Vector3(lx - 0.08, 1.95, -ly + 0.02),
      new THREE.Vector3(lx - 0.38, 2.02, -ly + 0.0),
      new THREE.Vector3(lx - 0.62, 1.86, -ly),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.014, 10, false), mat.brass);
    g.add(stem);
    // shade: opal globe
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 20), mat.opalGlow);
    globe.position.set(lx - 0.64, 1.7, -ly);
    globe.castShadow = false;
    g.add(globe);
    pcyl(g, mat.brass, lx - 0.64, ly, 1.82, 1.86, 0.05, { seg: 20 });
  }

  // plants
  pottedTree(g, mat, 8.76, 7.34, { h: 1.45, kind: 'ficus', potR: 0.18, potH: 0.34, potMat: mat.ceramicVase });

  // curtains east window (y 5.33..7.15 on x=11.61)
  curtainPanel(g, mat.linenSheer, 11.47, 5.2, 'y', 0.34, 0.02, 2.64, { folds: 4, depth: 0.03 });
  curtainPanel(g, mat.linenSheer, 11.47, 7.12, 'y', 0.34, 0.02, 2.64, { folds: 4, depth: 0.03 });
  pbox(g, mat.bronzeFrame, 11.44, 5.1, 11.48, 7.5, 2.64, 2.68);

  // ceiling: cove strip along the north wall + ring
  pbox(g, mat.coveGlow, 9.0, 7.58, 11.4, 7.6, 2.6, 2.63, { castShadow: false });
  flushDisc(g, mat, 10.2, 6.1, 0.24, H);
  ceilingTrackSpot(g, mat, 9.1, 4.9);
  ceilingTrackSpot(g, mat, 9.1, 7.25);
  ceilingTrackSpot(g, mat, 10.95, 4.9);
  return g;
}

export function buildOpenPlan(root, mat) {
  const g = new THREE.Group();
  g.name = 'openplan';
  root.add(g);
  buildKitchen(g, mat);
  buildDining(g, mat);
  buildLiving(g, mat);
  return g;
}
