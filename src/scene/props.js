import * as THREE from 'three';
import { pbox, pcyl, plathe, pgroup, cbox, rbox, RoundedBox, addMesh, seed, rand, rr } from './util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const H = 2.7;

export const rotFor = { N: 0, W: Math.PI / 2, S: Math.PI, E: -Math.PI / 2 };

// ------------------------------------------------------------------ lights (fixtures) --------------------------------
export function tableLamp(parent, mat, x, y, z, opts = {}) {
  const g = pgroup(parent, x, y, z, opts.rot || 0);
  const style = opts.style || 'ceramic';
  if (style === 'ceramic') {
    // ribbed gourd base
    const prof = [[0.0, 0], [0.065, 0.0], [0.085, 0.03], [0.11, 0.12], [0.1, 0.2], [0.06, 0.27], [0.032, 0.3], [0.03, 0.34], [0.0, 0.34]];
    plathe(g, mat.ceramicLamp, prof, 0, 0, 0, { seg: 32 });
    pcyl(g, mat.brass, 0, 0, 0.33, 0.42, 0.008, { seg: 12 });
    // linen drum shade
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.24, 36, 1, true), mat.lampShade);
    shade.position.set(0, 0.5, 0);
    shade.castShadow = false;
    g.add(shade);
    const topPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.004, 36), mat.lampShadeTop);
    topPlate.position.set(0, 0.622, 0);
    g.add(topPlate);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat.bulb);
    bulb.position.set(0, 0.5, 0);
    g.add(bulb);
  } else if (style === 'mushroom') {
    // brass stem + opal dome
    pcyl(g, mat.brass, 0, 0, 0, 0.03, 0.07, { seg: 28 });
    pcyl(g, mat.brass, 0, 0, 0.03, 0.24, 0.014, { seg: 16 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat.opalGlow);
    dome.position.set(0, 0.215, 0);
    dome.scale.set(1, 0.72, 1);
    dome.castShadow = false;
    g.add(dome);
    pcyl(g, mat.brass, 0, 0, 0.215, 0.235, 0.14, { seg: 32 });
  } else {
    // tall brass column + opal globe
    pcyl(g, mat.brass, 0, 0, 0, 0.03, 0.06, { seg: 24 });
    pcyl(g, mat.brass, 0, 0, 0.03, 0.3, 0.011, { seg: 12 });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), mat.opalGlow);
    globe.position.set(0, 0.37, 0);
    globe.castShadow = false;
    g.add(globe);
  }
  return g;
}

export function wallSconce(parent, mat, x, y, z, dir) {
  // dir: direction the sconce faces (into the room): 'N','S','E','W' (unit plan vector pointing away from wall)
  const d = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[dir];
  const rot = Math.atan2(d[1], d[0]); // angle in plan
  const g = pgroup(parent, x, y, 0, 0);
  // local +X points into room
  g.rotation.y = rot;
  // backplate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 24), mat.brass);
  plate.rotation.z = Math.PI / 2;
  plate.position.set(0.006, z, 0);
  g.add(plate);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 12), mat.brass);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.05, z, 0);
  g.add(arm);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.062, 24, 16), mat.opalGlow);
  globe.position.set(0.11, z, 0);
  g.add(globe);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.03, 20), mat.brass);
  cup.rotation.z = Math.PI / 2;
  cup.position.set(0.075, z, 0);
  g.add(cup);
  return g;
}

export function pendantGlobe(parent, mat, x, y, zGlobe, opts = {}) {
  const r = opts.r ?? 0.11;
  const rod = opts.rodMat || mat.brass;
  const top = opts.ceiling ?? H;
  pcyl(parent, mat.brass, x, y, top - 0.03, top, 0.05, { seg: 20 });
  pcyl(parent, rod, x, y, zGlobe + r * 0.8, top - 0.03, 0.006, { seg: 10 });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), opts.glowMat || mat.opalGlow);
  globe.position.set(x, zGlobe, -y);
  globe.castShadow = false;
  parent.add(globe);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.05, 16), mat.brass);
  cap.position.set(x, zGlobe + r * 0.92, -y);
  parent.add(cap);
  return globe;
}

export function flushDisc(parent, mat, x, y, r = 0.17, z = H) {
  pcyl(parent, mat.brass, x, y, z - 0.025, z, r + 0.012, { seg: 40 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 40), mat.opalGlow);
  disc.position.set(x, z - 0.04, -y);
  disc.castShadow = false;
  parent.add(disc);
  return disc;
}

export function ceilingTrackSpot(parent, mat, x, y, z = H, dir = 'S') {
  // small brass cylinder downlight
  pcyl(parent, mat.brass, x, y, z - 0.06, z, 0.032, { seg: 20 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 20), mat.opalGlow);
  lens.position.set(x, z - 0.064, -y);
  parent.add(lens);
}

// ------------------------------------------------------------------ seating ------------------------------------------------
// Wishbone-style oak chair. Local: seat centre at origin, chair faces +Y (front edge of seat is +Y side).
export function wishboneChair(parent, mat, x, y, rot, opts = {}) {
  const g = pgroup(parent, x, y, 0, rot);
  const wood = opts.wood || mat.oak;
  const sw = 0.44, sd = 0.42, sh = 0.45;
  // legs (round tapered cylinders, slightly splayed)
  const leg = (lx, ly, h, tiltX, tiltY, rTop = 0.017, rBot = 0.013) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 12), wood);
    m.position.set(lx, h / 2, ly);
    m.rotation.x = tiltX;
    m.rotation.z = tiltY;
    g.add(m);
  };
  // local plan: x right, y forward (world -z)
  leg(-0.19, 0.19, 0.58, -0.07, 0.06); // front-left (taller for arm support)
  leg(0.19, 0.19, 0.58, -0.07, -0.06);
  leg(-0.19, -0.19, 0.9, 0.08, 0.08); // rear-left extends up to hoop
  leg(0.19, -0.19, 0.9, 0.08, -0.08);
  // seat frame + woven cord seat
  const frame = new THREE.Mesh(RoundedBox(sw, 0.035, sd, 0.012, 2), wood);
  frame.position.set(0, sh - 0.0175, 0);
  g.add(frame);
  const cord = new THREE.Mesh(RoundedBox(sw - 0.05, 0.02, sd - 0.05, 0.008, 2), mat.cord);
  cord.position.set(0, sh + 0.008, 0);
  g.add(cord);
  // stretchers
  for (const yy of [-0.19, 0.19]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.38, 10), wood);
    st.rotation.z = Math.PI / 2;
    st.position.set(0, 0.2, yy);
    g.add(st);
  }
  // curved back hoop (half torus) connecting rear uprights
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.018, 12, 32, Math.PI), wood);
  hoop.position.set(0, 0.78, -0.205);
  hoop.rotation.set(0, 0, 0);
  // torus lies in XY plane by default: arc from angle 0..PI is upper half circle. We want it horizontal (XZ) → rotate x by -PI/2
  hoop.rotation.x = Math.PI / 2;
  g.add(hoop);
  // arm rails from front legs to hoop ends
  for (const sx of [-0.2, 0.2]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), wood);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(sx, 0.575, 0.0);
    g.add(arm);
  }
  // Y splat
  const splat = new THREE.Mesh(RoundedBox(0.075, 0.3, 0.014, 0.006, 2), wood);
  splat.position.set(0, 0.64, -0.218);
  splat.rotation.x = 0.12;
  g.add(splat);
  return g;
}

// Lounge chair: sculptural curved boucle shell. Local: faces +Y (front at +Y), back at -Y.
export function loungeChair(parent, mat, x, y, rot, opts = {}) {
  const g = pgroup(parent, x, y, 0, rot);
  const fabric = opts.fabric || mat.boucle;
  const wood = mat.oak;
  const sw = 0.62, sd = 0.6;
  // shell back: partial hollow cylinder (open toward +Y front)
  const backR = 0.33;
  const shellGeo = new THREE.CylinderGeometry(backR, backR * 0.94, 0.62, 40, 1, true, Math.PI * 0.12, Math.PI * 0.76);
  // CylinderGeometry theta measured around Y from +Z? rotate so opening faces +Y (front). We'll rotate about Y after.
  const shellMat = fabric.clone();
  shellMat.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.set(0, 0.52, 0.02);
  shell.rotation.y = Math.PI; // opening toward +Y (front)
  shell.castShadow = true;
  g.add(shell);
  // seat cushion
  const seat = new THREE.Mesh(RoundedBox(sw - 0.06, 0.16, sd - 0.04, 0.06, 4), fabric);
  seat.position.set(0, 0.38, 0.03);
  g.add(seat);
  // seat base (oak plinth ring)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(backR * 0.96, backR * 0.9, 0.06, 40), mat.oakDark);
  base.position.set(0, 0.27, 0.02);
  g.add(base);
  // 4 splayed oak legs
  for (const [lx, ly, tx, tz] of [[-0.22, 0.22, 0.18, 0.18], [0.22, 0.22, 0.18, -0.18], [-0.22, -0.18, -0.18, 0.18], [0.22, -0.18, -0.18, -0.18]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, 0.28, 12), wood);
    leg.position.set(lx, 0.14, ly);
    leg.rotation.x = -tz * 0.6;
    leg.rotation.z = tx * 0.6;
    g.add(leg);
  }
  // optional accent cushion
  if (opts.cushion) {
    const cu = new THREE.Mesh(RoundedBox(0.4, 0.36, 0.13, 0.06, 4), opts.cushion);
    cu.position.set(0, 0.62, -0.13);
    cu.rotation.x = -0.25;
    g.add(cu);
  }
  return g;
}

// Sofa — local: back at -Y, front at +Y (faces +Y). Origin at centre of footprint on floor.
export function sofa(parent, mat, x, y, rot, opts = {}) {
  const g = pgroup(parent, x, y, 0, rot);
  const L = opts.len ?? 2.2; // length along X
  const D = opts.depth ?? 0.86;
  const fab = opts.fabric || mat.boucle;
  const fabDark = opts.fabric2 || mat.boucleDark;
  const armW = 0.2, armH = 0.6, backD = 0.2, backH = 0.74, seatH = 0.42;
  // plinth base (recessed dark oak)
  const plinth = new THREE.Mesh(RoundedBox(L - 0.04, 0.12, D - 0.06, 0.02, 2), mat.oakDark);
  plinth.position.set(0, 0.09, 0);
  g.add(plinth);
  // seat base block
  const base = new THREE.Mesh(RoundedBox(L, seatH - 0.14, D, 0.05, 4), fab);
  base.position.set(0, 0.14 + (seatH - 0.14) / 2, 0);
  g.add(base);
  // back panel
  const back = new THREE.Mesh(RoundedBox(L, backH, backD, 0.07, 5), fab);
  back.position.set(0, 0.14 + backH / 2, -D / 2 + backD / 2);
  g.add(back);
  // arms
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(RoundedBox(armW, armH, D, 0.075, 5), fab);
    arm.position.set(s * (L / 2 - armW / 2), 0.14 + armH / 2, 0.03);
    g.add(arm);
  }
  // seat cushions (2)
  const innerW = L - armW * 2;
  const nSeat = opts.seats ?? 2;
  const cw = innerW / nSeat;
  for (let i = 0; i < nSeat; i++) {
    const c = new THREE.Mesh(RoundedBox(cw - 0.015, 0.17, D - backD - 0.02, 0.06, 5), fab);
    c.position.set(-innerW / 2 + cw * (i + 0.5), seatH + 0.045, backD / 2 + 0.0);
    g.add(c);
  }
  // back cushions
  for (let i = 0; i < nSeat; i++) {
    const c = new THREE.Mesh(RoundedBox(cw - 0.02, 0.44, 0.17, 0.07, 5), fab);
    c.position.set(-innerW / 2 + cw * (i + 0.5), seatH + 0.33, -D / 2 + backD + 0.07);
    c.rotation.x = -0.14;
    g.add(c);
  }
  // throw pillows
  const pillows = opts.pillows || [];
  pillows.forEach((p) => {
    const pil = new THREE.Mesh(RoundedBox(0.46, 0.44, 0.15, 0.07, 5), p.mat);
    pil.position.set(p.x, seatH + 0.4, -D / 2 + backD + 0.21);
    pil.rotation.x = -0.32;
    pil.rotation.z = p.rot || 0;
    g.add(pil);
  });
  return g;
}

// ------------------------------------------------------------------ tables ------------------------------------------------
export function roundTable(parent, mat, x, y, radius, topZ, opts = {}) {
  // top disc (travertine / marble / walnut) + base
  const topT = opts.topT ?? 0.045;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, topT, 64), opts.topMat || mat.travertine);
  top.position.set(x, topZ - topT / 2, -y);
  parent.add(top);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.012, 0.016, 10, 64), opts.topMat || mat.travertine);
  edge.rotation.x = Math.PI / 2;
  edge.position.set(x, topZ - topT / 2, -y);
  parent.add(edge);
  const kind = opts.base || 'column';
  if (kind === 'column') {
    // fluted chunky travertine column
    const prof = [
      [0.0, 0], [radius * 0.62, 0], [radius * 0.62, 0.03], [radius * 0.46, 0.08], [radius * 0.42, topZ * 0.5],
      [radius * 0.5, topZ - topT - 0.06], [radius * 0.56, topZ - topT], [0.0, topZ - topT],
    ];
    plathe(parent, opts.baseMat || mat.travertine, prof, x, y, 0, { seg: 48 });
    // fluting: radial ribs
    const flutes = 20;
    for (let i = 0; i < flutes; i++) {
      const a = (i / flutes) * Math.PI * 2;
      const fx = x + Math.cos(a) * radius * 0.43;
      const fy = y + Math.sin(a) * radius * 0.43;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, topZ - topT - 0.14, 10), opts.baseMat || mat.travertine);
      rib.position.set(fx, 0.06 + (topZ - topT - 0.1) / 2, -fy);
      parent.add(rib);
    }
  } else if (kind === 'pedestal') {
    // three oak legs
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const lx = Math.cos(a) * radius * 0.52, ly = Math.sin(a) * radius * 0.52;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.026, topZ - topT, 16), opts.baseMat || mat.oak);
      leg.position.set(x + lx, (topZ - topT) / 2, -(y + ly));
      leg.rotation.z = -lx * 0.35;
      leg.rotation.x = ly * 0.35;
      parent.add(leg);
    }
  } else if (kind === 'drum') {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.56, topZ - topT, 48), opts.baseMat || mat.brass);
    drum.position.set(x, (topZ - topT) / 2, -y);
    parent.add(drum);
  }
  return top;
}

// Generic cabinet / dresser / console body: plan rect, with front face and optional legs/plinth
export function cabinet(parent, mat, x0, y0, x1, y1, z0, z1, opts = {}) {
  const g = new THREE.Group();
  parent.add(g);
  const bodyMat = opts.body || mat.walnut;
  const face = opts.face || 'S';
  const r = Math.min(0.02, (z1 - z0) * 0.1);
  // body (rounded box placed in plan coords)
  const w = x1 - x0, d = y1 - y0, h = z1 - z0;
  const body = new THREE.Mesh(RoundedBox(w, h, d, r, 3), bodyMat);
  body.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2);
  g.add(body);
  const doors = opts.doors ?? 2;
  const gap = 0.006;
  const pull = opts.pull || 'brass';
  // front direction unit (plan) and its tangent
  const fdir = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[face];
  const along = fdir[0] === 0 ? 'x' : 'y';
  const a0 = along === 'x' ? x0 : y0;
  const a1 = along === 'x' ? x1 : y1;
  const frontCoord = along === 'x' ? (face === 'N' ? y1 : y0) : (face === 'E' ? x1 : x0);
  const panelT = 0.016;
  for (let i = 0; i < doors; i++) {
    const s0 = a0 + ((a1 - a0) * i) / doors + gap;
    const s1 = a0 + ((a1 - a0) * (i + 1)) / doors - gap;
    const fr = opts.frontMat || bodyMat;
    if (along === 'x') {
      const yy = frontCoord + fdir[1] * (panelT / 2 + 0.001);
      pbox(g, fr, s0, yy - panelT / 2, s1, yy + panelT / 2, z0 + gap, z1 - gap);
    } else {
      const xx = frontCoord + fdir[0] * (panelT / 2 + 0.001);
      pbox(g, fr, xx - panelT / 2, s0, xx + panelT / 2, s1, z0 + gap, z1 - gap);
    }
    // handle
    if (pull !== 'none') {
      const dl = along === 'x' ? a1 - a0 : a1 - a0;
      const cs = s0 + (s1 - s0) * (opts.handlePos ?? 0.5);
      const hh = opts.handleH ?? 0.16;
      const hy = opts.handleZ ?? z1 - 0.09;
      const off = 0.02;
      const hm = mat[pull === 'brass' ? 'brass' : 'bronzeFrame'];
      if (along === 'x') {
        const yy = frontCoord + fdir[1] * (panelT + off);
        pbox(g, hm, cs - 0.008, yy - 0.008, cs + 0.008, yy + 0.008, hy - hh / 2, hy + hh / 2);
        for (const zz of [hy - hh / 2 + 0.02, hy + hh / 2 - 0.02]) pbox(g, hm, cs - 0.006, Math.min(frontCoord + fdir[1] * panelT, yy + fdir[1] * 0.008), cs + 0.006, Math.max(frontCoord + fdir[1] * panelT, yy + fdir[1] * 0.008), zz - 0.006, zz + 0.006);
      } else {
        const xx = frontCoord + fdir[0] * (panelT + off);
        pbox(g, hm, xx - 0.008, cs - 0.008, xx + 0.008, cs + 0.008, hy - hh / 2, hy + hh / 2);
      }
    }
  }
  // legs
  if (opts.legs) {
    const legH = opts.legs;
    const inset = 0.06;
    for (const [lx, ly] of [[x0 + inset, y0 + inset], [x1 - inset, y0 + inset], [x0 + inset, y1 - inset], [x1 - inset, y1 - inset]]) {
      pcyl(g, opts.legMat || mat.oakDark, lx, ly, 0, z0, 0.018, { rTop: 0.024, seg: 12 });
    }
  }
  return g;
}

// ------------------------------------------------------------------ decor ------------------------------------------------
export function vase(parent, mat, x, y, z, opts = {}) {
  const kind = opts.kind || 'gourd';
  const sc = opts.scale || 1;
  const m = opts.mat || mat.ceramicVase;
  let prof;
  if (kind === 'gourd') prof = [[0, 0], [0.06, 0], [0.09, 0.05], [0.1, 0.12], [0.07, 0.2], [0.035, 0.25], [0.04, 0.29], [0.048, 0.3], [0.036, 0.3], [0.03, 0.25], [0, 0.25]];
  else if (kind === 'tall') prof = [[0, 0], [0.055, 0], [0.07, 0.04], [0.065, 0.2], [0.04, 0.34], [0.035, 0.42], [0.045, 0.44], [0.036, 0.44], [0.03, 0.36], [0, 0.36]];
  else if (kind === 'round') prof = [[0, 0], [0.07, 0], [0.12, 0.06], [0.13, 0.12], [0.1, 0.18], [0.05, 0.21], [0.045, 0.23], [0.052, 0.24], [0.04, 0.24], [0, 0.22]];
  else prof = [[0, 0], [0.04, 0], [0.045, 0.1], [0.03, 0.15], [0.03, 0.16], [0, 0.15]];
  const pts = prof.map(([a, b]) => [a * sc, b * sc]);
  const g = plathe(parent, m, pts, x, y, z, { seg: 36 });
  return g;
}

export function branches(parent, mat, x, y, z, opts = {}) {
  // a few sparse twigs with tiny leaves
  seed(opts.seed || 7);
  const n = opts.n || 5;
  const h = opts.h || 0.55;
  const geos = [];
  const leafMat = opts.leafMat || mat.leafOlive;
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const lean = rr(0.08, 0.3) * h;
    const len = rr(0.6, 1.0) * h;
    const pts = [];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      pts.push(new THREE.Vector3(Math.cos(a) * lean * t * t, z + len * t, Math.sin(a) * lean * t * t - 0.0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tg = new THREE.TubeGeometry(curve, 10, 0.004, 5, false);
    // taper not available; fine
    const tm = new THREE.Mesh(tg, opts.stemMat || mat.walnut);
    tm.position.set(x, 0, -y);
    parent.add(tm);
    // leaves along the twig
    for (let k = 2; k <= 6; k++) {
      const p = curve.getPoint(k / 6.5);
      for (let s = 0; s < 2; s++) {
        const lg = new THREE.SphereGeometry(1, 6, 4);
        lg.scale(rr(0.012, 0.02), rr(0.003, 0.005), rr(0.045, 0.07));
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-0.6, 0.6), rand() * Math.PI, rr(-0.5, 0.5)));
        lg.applyQuaternion(q);
        lg.translate(x + p.x + rr(-0.02, 0.02), p.y, -y - p.z + rr(-0.02, 0.02));
        geos.push(lg);
      }
    }
  }
  if (geos.length) {
    const merged = mergeGeometries(geos, false);
    const leaves = new THREE.Mesh(merged, leafMat);
    parent.add(leaves);
  }
}

export function bookStack(parent, mat, x, y, z, opts = {}) {
  const rot = opts.rot || 0;
  const g = pgroup(parent, x, y, z, rot);
  const cols = [mat.bookRust, mat.bookCream, mat.bookOlive, mat.bookNavy];
  const n = opts.n || 3;
  let zz = 0;
  for (let i = 0; i < n; i++) {
    const w = rr(0.2, 0.26), d = rr(0.15, 0.19), t = rr(0.022, 0.038);
    const b = new THREE.Mesh(RoundedBox(w, t, d, 0.006, 2), cols[(i + (opts.color0 || 0)) % cols.length]);
    b.position.set(rr(-0.015, 0.015), zz + t / 2, rr(-0.012, 0.012));
    b.rotation.y = rr(-0.12, 0.12);
    g.add(b);
    // pages
    const pg = new THREE.Mesh(new THREE.BoxGeometry(w - 0.012, t - 0.008, d - 0.012), mat.paper);
    pg.position.copy(b.position);
    pg.rotation.copy(b.rotation);
    pg.position.x += 0.004;
    g.add(pg);
    zz += t;
  }
  return g;
}

export function bowl(parent, mat, x, y, z, opts = {}) {
  const r = opts.r || 0.14;
  const m = opts.mat || mat.ceramicMatte;
  const prof = [[0, 0], [r * 0.42, 0], [r * 0.48, r * 0.06], [r * 0.86, r * 0.38], [r, r * 0.62], [r * 0.985, r * 0.64], [r * 0.92, r * 0.6], [r * 0.78, r * 0.4], [r * 0.4, r * 0.1], [0, r * 0.08]];
  plathe(parent, m, prof.map(([a, b]) => [a, b]), x, y, z, { seg: 36 });
  if (opts.fruit) {
    const cols = [mat.fruitYellow, mat.fruitOrange, mat.fruitGreen];
    const n = opts.fruit;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const rad = i === 0 ? 0 : r * 0.36;
      const fr = new THREE.Mesh(new THREE.SphereGeometry(rr(0.038, 0.048), 20, 14), cols[i % cols.length]);
      fr.position.set(x + Math.cos(a) * rad, z + r * 0.36 + (i === 0 ? 0.035 : 0.0) + rr(-0.005, 0.01), -y - Math.sin(a) * rad);
      parent.add(fr);
    }
  }
}

export function candle(parent, mat, x, y, z, h = 0.1) {
  pcyl(parent, mat.candleWax, x, y, z, z + h, 0.028, { seg: 20 });
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), mat.bulb);
  fl.position.set(x, z + h + 0.02, -y);
  fl.scale.set(1, 2.2, 1);
  parent.add(fl);
}

export function tray(parent, mat, x, y, z, w, d, rot = 0) {
  const g = pgroup(parent, x, y, z, rot);
  const b = new THREE.Mesh(RoundedBox(w, 0.02, d, 0.008, 2), mat.oakDark);
  b.position.set(0, 0.01, 0);
  g.add(b);
  return g;
}

// Framed art on a wall. faceDir: the plan direction the art faces (into room). origin on wall face (x,y), z centre.
export function artFrame(parent, mat, x, y, z, w, h, faceDir, artMat, opts = {}) {
  const d = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[faceDir];
  const rot = Math.atan2(d[1], d[0]) - Math.PI / 2; // local +Z faces into room
  // group local: X along wall, Y up, Z out of wall
  const g = pgroup(parent, x, y, z, 0);
  g.rotation.y = rot * 1;
  // Simpler: compute orientation matrix directly
  g.rotation.set(0, 0, 0);
  const zAxis = new THREE.Vector3(d[0], 0, -d[1]); // out of wall
  const yAxis = new THREE.Vector3(0, 1, 0);
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
  const m = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  g.quaternion.setFromRotationMatrix(m);
  const fw = opts.frameW ?? 0.022;
  const fd = 0.03;
  const frameMat = opts.frameMat || mat.oakDark;
  // canvas
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w - fw * 2, h - fw * 2), artMat);
  canvas.position.set(0, 0, 0.0135); // just proud of the 12 mm backing board so the artwork is not covered
  g.add(canvas);
  // backing
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), mat.paper);
  back.position.set(0, 0, 0.006);
  g.add(back);
  // frame bars
  const bar = (bw, bh, bx, by) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, fd), frameMat);
    b.position.set(bx, by, fd / 2);
    g.add(b);
  };
  bar(w, fw, 0, h / 2 - fw / 2);
  bar(w, fw, 0, -h / 2 + fw / 2);
  bar(fw, h - fw * 2, -w / 2 + fw / 2, 0);
  bar(fw, h - fw * 2, w / 2 - fw / 2, 0);
  // shadow gap / float
  g.position.set(x + d[0] * 0.012, z, -y - d[1] * 0.012);
  return g;
}

export function mirrorRound(parent, mat, x, y, z, r, faceDir, opts = {}) {
  const d = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }[faceDir];
  const g = pgroup(parent, x, y, z, 0);
  const zAxis = new THREE.Vector3(d[0], 0, -d[1]);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis));
  g.position.set(x + d[0] * 0.02, z, -y - d[1] * 0.02);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, opts.ring ?? 0.022, 14, 64), opts.frameMat || mat.brass);
  g.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r - (opts.ring ?? 0.022) * 0.4, 64), mat.mirror);
  glass.position.z = -0.004;
  g.add(glass);
  return g;
}

// Pleated drape. axis 'x' or 'y': direction the curtain runs (plan). origin at start. Always hangs from z1 to z0.
export function curtainPanel(parent, mat, ox, oy, axis, length, z0, z1, opts = {}) {
  const folds = opts.folds ?? 7;
  const depth = opts.depth ?? 0.045;
  const base = opts.base ?? 0.05; // offset perpendicular (toward room) — signed handled by caller passing axis & origin
  const segU = folds * 8, segV = 2;
  const positions = [], normals = [], uvs = [], indices = [];
  for (let j = 0; j <= segV; j++) {
    const tv = j / segV;
    const zz = z0 + (z1 - z0) * tv;
    for (let i = 0; i <= segU; i++) {
      const tu = i / segU;
      const s = tu * length;
      const off = base + depth * Math.sin(tu * folds * Math.PI * 2) + (opts.wave || 0) * Math.sin(tu * 3.1 + 1.3);
      // taper: slightly narrower hem at bottom
      let px, py;
      if (axis === 'x') { px = ox + s; py = oy + off; }
      else { px = ox + off; py = oy + s; }
      positions.push(px, zz, -py);
      uvs.push(tu, tv);
    }
  }
  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i, b = a + 1, c = a + segU + 1, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  // hem weight
  return m;
}

// Plant: olive tree in a pot
export function pottedTree(parent, mat, x, y, opts = {}) {
  seed(opts.seed || 11);
  const g = pgroup(parent, x, y, 0, 0);
  const potR = opts.potR ?? 0.24, potH = opts.potH ?? 0.46;
  const potMat = opts.potMat || mat.terracottaPot;
  // tapered pot with rim
  const prof = [[0, 0], [potR * 0.72, 0], [potR * 0.82, potH * 0.08], [potR, potH * 0.96], [potR * 1.04, potH], [potR * 1.04, potH + 0.025], [potR * 0.95, potH + 0.025], [potR * 0.93, potH * 0.78], [0, potH * 0.78]];
  plathe(g, potMat, prof, 0, 0, 0, { seg: 40 });
  // soil
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(potR * 0.91, potR * 0.9, 0.02, 32), mat.soil);
  soil.position.set(0, potH * 0.86, 0);
  g.add(soil);
  const treeH = opts.h ?? 1.7;
  const kind = opts.kind || 'olive';
  // trunk + branches as tubes
  const trunkPts = [];
  const leanX = rr(-0.12, 0.12), leanY = rr(-0.12, 0.12);
  for (let k = 0; k <= 5; k++) {
    const t = k / 5;
    trunkPts.push(new THREE.Vector3(leanX * t * t + Math.sin(t * 5 + 1) * 0.03, potH * 0.84 + (treeH * 0.52) * t, leanY * t * t + Math.cos(t * 4) * 0.03));
  }
  const trunkCurve = new THREE.CatmullRomCurve3(trunkPts);
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, 14, 0.045, 9, false);
  // taper radius manually
  {
    const pos = trunkGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // approximate: scale toward curve centre by height
      const yy = pos.getY(i);
      const t = Math.min(1, Math.max(0, (yy - potH * 0.84) / (treeH * 0.52)));
      const c = trunkCurve.getPoint(t);
      const k = 1.0 - 0.45 * t;
      pos.setX(i, c.x + (pos.getX(i) - c.x) * k + 0 * 0);
      pos.setZ(i, c.z + (pos.getZ(i) - c.z) * k);
    }
    trunkGeo.computeVertexNormals();
  }
  const trunk = new THREE.Mesh(trunkGeo, mat.bark);
  g.add(trunk);
  const leafMat = kind === 'olive' ? mat.leafOlive : kind === 'ficus' ? mat.leafFicus : mat.leaf;
  const leafGeos = [];
  const topP = trunkCurve.getPoint(1);
  const nBranch = kind === 'olive' ? 7 : 6;
  for (let b = 0; b < nBranch; b++) {
    const a = (b / nBranch) * Math.PI * 2 + rr(-0.3, 0.3);
    const startT = rr(0.62, 0.98);
    const sp = trunkCurve.getPoint(startT);
    const spread = kind === 'olive' ? rr(0.35, 0.6) : rr(0.28, 0.45);
    const rise = rr(0.3, 0.55) * (kind === 'olive' ? 0.8 : 1);
    const end = new THREE.Vector3(sp.x + Math.cos(a) * spread, sp.y + rise, sp.z + Math.sin(a) * spread);
    const mid = new THREE.Vector3((sp.x + end.x) / 2 + rr(-0.06, 0.06), (sp.y + end.y) / 2 + 0.08, (sp.z + end.z) / 2 + rr(-0.06, 0.06));
    const bc = new THREE.CatmullRomCurve3([sp, mid, end]);
    const bt = new THREE.Mesh(new THREE.TubeGeometry(bc, 8, 0.014, 6, false), mat.bark);
    g.add(bt);
    // sub-twigs + leaves
    const nLeaf = kind === 'olive' ? 46 : 12;
    for (let l = 0; l < nLeaf; l++) {
      const t = rr(0.25, 1.0);
      const p = bc.getPoint(t);
      // leaves cluster around the outer part of the branch
      const rr2 = kind === 'olive' ? rr(0.03, 0.22) : rr(0.04, 0.16);
      const la = rand() * Math.PI * 2, lb = rr(-0.5, 0.9);
      const lp = new THREE.Vector3(p.x + Math.cos(la) * rr2, p.y + lb * rr2 * 0.8 + 0.02, p.z + Math.sin(la) * rr2);
      const lg = new THREE.SphereGeometry(1, kind === 'olive' ? 5 : 8, 4);
      const L = kind === 'olive' ? rr(0.05, 0.085) : rr(0.1, 0.15);
      const W = kind === 'olive' ? rr(0.012, 0.02) : rr(0.055, 0.085);
      lg.scale(W, 0.0035, L);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-0.9, 0.9), rand() * Math.PI * 2, rr(-0.8, 0.8)));
      lg.applyQuaternion(q);
      lg.translate(lp.x, lp.y, lp.z);
      leafGeos.push(lg);
    }
  }
  if (leafGeos.length) {
    const merged = mergeGeometries(leafGeos, false);
    const leaves = new THREE.Mesh(merged, leafMat);
    leaves.castShadow = true;
    g.add(leaves);
  }
  return g;
}
