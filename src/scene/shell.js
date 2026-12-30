import * as THREE from 'three';
import { PLAN, WALLS, WINDOWS, DOORS, SLIDERS, ROOMS } from './plan.js';
import { pbox, pgroup, addMesh, RoundedBox, worldUV, slab, seed } from './util.js';

const H = PLAN.H;

function wallOrientation(rect) {
  const [x0, y0, x1, y1] = rect;
  return x1 - x0 >= y1 - y0 ? 'x' : 'y';
}

// openings (windows, doors, sliders) belonging to a wall
function wallOpenings(wall) {
  const [x0, y0, x1, y1] = wall.rect;
  const ox = (x0 + x1) / 2;
  const oy = (y0 + y1) / 2;
  const out = [];
  const inside = (r) => {
    const cx = (r[0] + r[2]) / 2;
    const cy = (r[1] + r[3]) / 2;
    return cx > x0 - 0.02 && cx < x1 + 0.02 && cy > y0 - 0.02 && cy < y1 + 0.02;
  };
  for (const w of WINDOWS) {
    if (inside(w.at)) out.push({ kind: 'window', ref: w, r: w.at, z0: w.sill, z1: w.head });
  }
  for (const d of DOORS) {
    if (inside(d.rect)) out.push({ kind: 'door', ref: d, r: d.rect, z0: 0, z1: d.entry ? 2.2 : 2.1 });
  }
  for (const s of SLIDERS) {
    if (inside(s.rect)) {
      const z0 = s.sill ?? 0;
      const z1 = s.head ?? (s.style === 'glass' ? 2.32 : s.style === 'wardrobe' ? 2.32 : 2.15);
      out.push({ kind: 'slider', ref: s, r: s.rect, z0, z1 });
    }
  }
  return out;
}

function buildWall(shell, mat, wall) {
  const [x0, y0, x1, y1] = wall.rect;
  const axis = wallOrientation(wall.rect);
  const a0 = axis === 'x' ? x0 : y0;
  const a1 = axis === 'x' ? x1 : y1;
  const m = axis === 'x' ? mat.wall : mat.wall;
  const ops = wallOpenings(wall).sort((p, q) => (p.r[axis === 'x' ? 0 : 1] - q.r[axis === 'x' ? 0 : 1]));

  const seg = (s0, s1, z0, z1, material = m) => {
    if (s1 - s0 < 0.002 || z1 - z0 < 0.002) return;
    if (axis === 'x') pbox(shell, material, s0, y0, s1, y1, z0, z1);
    else pbox(shell, material, x0, s0, x1, s1, z0, z1);
  };

  let cursor = a0;
  for (const o of ops) {
    const o0 = Math.max(a0, o.r[axis === 'x' ? 0 : 1]);
    const o1 = Math.min(a1, o.r[axis === 'x' ? 2 : 3]);
    if (o0 > cursor) seg(cursor, o0, 0, H);
    // below + above opening
    if (o.z0 > 0) seg(o0, o1, 0, o.z0);
    if (o.z1 < H) seg(o0, o1, o.z1, H);
    // reveal liners (wall thickness inside the opening) for windows: top/bottom/left/right thin strips are just the sill/lintel; fine
    cursor = Math.max(cursor, o1);
  }
  if (cursor < a1) seg(cursor, a1, 0, H);
}

// ---------------- windows ----------------
function buildWindow(shell, mat, w) {
  const axis = w.axis;
  const [x0, y0, x1, y1] = w.at;
  const z0 = w.sill;
  const z1 = w.head;
  const mid = axis === 'x' ? (y0 + y1) / 2 : (x0 + x1) / 2; // wall centre line (plan)
  const a0 = axis === 'x' ? x0 : y0;
  const a1 = axis === 'x' ? x1 : y1;
  const len = a1 - a0;
  const fd = 0.045; // frame profile
  const fw = 0.06; // frame depth
  const frameMat = mat.bronzeFrame;

  const bar = (s0, s1, h0, h1) => {
    if (axis === 'x') pbox(shell, frameMat, s0, mid - fw / 2, s1, mid + fw / 2, h0, h1);
    else pbox(shell, frameMat, mid - fw / 2, s0, mid + fw / 2, s1, h0, h1);
  };
  // outer frame
  bar(a0, a0 + fd, z0, z1);
  bar(a1 - fd, a1, z0, z1);
  bar(a0, a1, z0, z0 + fd);
  bar(a0, a1, z1 - fd, z1);
  // mullions
  const n = len > 1.9 ? 3 : len > 1.05 ? 2 : 1;
  for (let i = 1; i < n; i++) {
    const c = a0 + (len * i) / n;
    bar(c - 0.022, c + 0.022, z0, z1);
  }
  // glass
  const glassMat = mat.glass;
  const cxm = (x0 + x1) / 2;
  const cym = (y0 + y1) / 2;
  const gw = axis === 'x' ? len - fd * 2 : 0.012;
  const gd = axis === 'x' ? 0.012 : len - fd * 2;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(gw, z1 - z0 - fd * 2, gd), glassMat);
  glass.position.set(cxm, (z0 + z1) / 2, -cym);
  glass.userData.noPT = true;
  glass.castShadow = false;
  glass.name = 'glass';
  shell.add(glass);
  // interior stone sill (protrudes inside)
  const inside = inwardDirForWindow(w);
  if (axis === 'x') {
    pbox(shell, mat.travertine, a0 - 0.02, mid - 0.02 + inside * 0.075, a1 + 0.02, mid + 0.02 + inside * 0.11, z0 - 0.03, z0);
  } else {
    pbox(shell, mat.travertine, mid - 0.02 + inside * 0.075, a0 - 0.02, mid + 0.02 + inside * 0.11, a1 + 0.02, z0 - 0.03, z0);
  }
}

function inwardDirForWindow(w) {
  // returns +1 if interior is +axis side, -1 otherwise
  const inward = {
    w_bed1: 1, w_bath1: 1, w_bed2: 1, // E1: interior x > 0.15
    w_kitchen: -1, w_dining: -1, // E4: interior y < 7.64
    w_living: -1, // E5: interior x < 11.61
    w_bath2: 1, w_bed3: 1, // E7: interior y > 0.15
  };
  return inward[w.id] ?? -1;
}

// ---------------- hinged doors ----------------
function buildDoor(root, mat, d) {
  const [x0, y0, x1, y1] = d.rect;
  const axis = wallOrientation(d.rect);
  const h = d.entry ? 2.2 : 2.1;
  const t = 0.04;
  const jamb = 0.035;
  const frameMat = d.entry ? mat.bronzeFrame : mat.oak;
  // jamb lining inside the rough opening (fills wall thickness)
  const wa = axis === 'x' ? y0 : x0; // wall start (thickness dir)
  const wb = axis === 'x' ? y1 : x1;
  const lin = (s0, s1, hh0, hh1) => {
    if (axis === 'x') pbox(root, frameMat, s0, wa, s1, wb, hh0, hh1);
    else pbox(root, frameMat, wa, s0, wb, s1, hh0, hh1);
  };
  lin(x0, x0 + jamb, 0, h + jamb);
  lin(x1 - jamb, x1, 0, h + jamb);
  lin(x0, x1, h, h + jamb);

  // leaf group at hinge
  const leafLen = (axis === 'x' ? x1 - x0 : y1 - y0) - jamb * 2 - 0.012;
  const g = pgroup(root, d.hinge[0], d.hinge[1], 0, 0);
  const closedAngle = Math.atan2(-d.closedDir[1], d.closedDir[0]); // world XZ angle (around Y) from plan dir
  // rotation about Y: dir (dx,dy) plan -> world (dx, -dy); angle = atan2(-dz, dx) with z=-dy => atan2(dy, dx)... compute directly:
  const baseRot = Math.atan2(-(-d.closedDir[1]), d.closedDir[0]); // atan2(dy, dx)
  g.rotation.y = baseRot + d.openAngle;

  const leafMat = d.entry ? mat.walnutDoor : mat.oakDoor;
  const leaf = new THREE.Mesh(RoundedBox(leafLen, h - 0.02, t, 0.012, 2), leafMat);
  leaf.position.set(leafLen / 2 + 0.006, (h - 0.02) / 2 + 0.006, 0);
  leaf.castShadow = leaf.receiveShadow = true;
  g.add(leaf);

  if (d.entry) {
    // vertical fluted ribs on the entry door + long brass pull
    const ribs = 9;
    for (let i = 0; i < ribs; i++) {
      const rx = 0.05 + ((leafLen - 0.1) * i) / (ribs - 1);
      const rib = new THREE.Mesh(RoundedBox(0.022, h - 0.18, 0.014, 0.006, 2), mat.walnut);
      rib.position.set(rx, h / 2, 0.024);
      g.add(rib);
    }
    // pull bar (both sides)
    for (const s of [1, -1]) {
      const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 16), mat.brass);
      pull.position.set(leafLen - 0.11, 1.12, s * 0.055);
      g.add(pull);
      for (const yy of [0.85, 1.39]) {
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 12), mat.brass);
        stand.rotation.x = Math.PI / 2;
        stand.position.set(leafLen - 0.11, yy, s * 0.035);
        g.add(stand);
      }
    }
  } else {
    // slim vertical reeding groove detail: three shallow vertical strips on both faces
    for (const s of [1, -1]) {
      for (const fx of [0.28, 0.5, 0.72]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.012, h - 0.36, 0.006), mat.oakDark);
        strip.position.set(leafLen * fx, h / 2, s * (t / 2 + 0.001));
        g.add(strip);
      }
    }
    // lever handle on both faces near free edge
    const hx = leafLen - 0.08;
    for (const s of [1, -1]) {
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 20), mat.brass);
      rose.rotation.x = Math.PI / 2;
      rose.position.set(hx, 1.02, s * (t / 2 + 0.004));
      g.add(rose);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 12), mat.brass);
      neck.rotation.x = Math.PI / 2;
      neck.position.set(hx, 1.02, s * (t / 2 + 0.02));
      g.add(neck);
      const lever = new THREE.Mesh(RoundedBox(0.12, 0.018, 0.014, 0.006, 2), mat.brass);
      lever.position.set(hx - 0.05, 1.02, s * (t / 2 + 0.048));
      g.add(lever);
    }
  }
  return g;
}

// ---------------- sliding openings ----------------
function buildSlider(root, mat, s) {
  const [x0, y0, x1, y1] = s.rect;
  const axis = s.axis;
  const a0 = axis === 'x' ? x0 : y0;
  const a1 = axis === 'x' ? x1 : y1;
  const len = a1 - a0;
  const mid = axis === 'x' ? (y0 + y1) / 2 : (x0 + x1) / 2;
  const z0 = s.sill ?? 0;
  const z1 = s.head ?? (s.style === 'glass' ? 2.32 : s.style === 'wardrobe' ? 2.32 : 2.15);
  const n = s.panels || 2;
  const pw = len / n + (s.style === 'glass' ? 0.035 : 0.02);
  const th = s.style === 'glass' ? 0.045 : 0.035;

  const pboxRoot = (s0, s1, d0, d1, h0, h1, m) => {
    // s along axis, d across wall centre (plan)
    if (axis === 'x') pbox(root, m, s0, mid + d0, s1, mid + d1, h0, h1);
    else pbox(root, m, mid + d0, s0, mid + d1, s1, h0, h1);
  };

  // top track + bottom track
  pboxRoot(a0, a1, -0.045, 0.045, z1 - 0.035, z1 + 0.01, s.style === 'glass' ? mat.bronzeFrame : mat.oakDark);
  if (s.style !== 'glass') pboxRoot(a0, a1, -0.045, 0.045, z0, z0 + 0.012, mat.oakDark);

  for (let i = 0; i < n; i++) {
    const off = i % 2 === 0 ? -0.024 : 0.024;
    const c = a0 + (len * (i + 0.5)) / n;
    const p0 = Math.max(a0, c - pw / 2);
    const p1 = Math.min(a1, c + pw / 2);
    if (s.style === 'glass') {
      // bronze stile frame + glass
      const st = 0.035;
      pboxRoot(p0, p0 + st, off - th / 2, off + th / 2, z0 + 0.02, z1 - 0.03, mat.bronzeFrame);
      pboxRoot(p1 - st, p1, off - th / 2, off + th / 2, z0 + 0.02, z1 - 0.03, mat.bronzeFrame);
      pboxRoot(p0, p1, off - th / 2, off + th / 2, z0 + 0.02, z0 + 0.11, mat.bronzeFrame);
      pboxRoot(p0, p1, off - th / 2, off + th / 2, z1 - 0.11, z1 - 0.03, mat.bronzeFrame);
      const gw = p1 - p0 - st * 2;
      const gh = z1 - z0 - 0.03 - 0.02 - 0.22;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? gw : 0.012, gh, axis === 'x' ? 0.012 : gw), mat.glass);
      glass.position.set(axis === 'x' ? (p0 + p1) / 2 : mid + off, z1 - 0.03 - 0.11 - gh / 2, axis === 'x' ? -(mid + off) : -(p0 + p1) / 2);
      glass.userData.noPT = true;
      glass.castShadow = false;
      root.add(glass);
    } else if (s.style === 'slatted') {
      // walnut slat screen
      pboxRoot(p0 + 0.02, p0 + 0.05, off - 0.012, off + 0.012, z0 + 0.02, z1 - 0.03, mat.walnut);
      pboxRoot(p1 - 0.05, p1 - 0.02, off - 0.012, off + 0.012, z0 + 0.02, z1 - 0.03, mat.walnut);
      const count = Math.floor((p1 - p0 - 0.1) / 0.055);
      for (let k = 0; k <= count; k++) {
        const sx = p0 + 0.05 + ((p1 - p0 - 0.1) * k) / count;
        pboxRoot(sx - 0.014, sx + 0.014, off - 0.02, off + 0.02, z0 + 0.02, z1 - 0.03, mat.walnut);
      }
    } else {
      // wardrobe: oak panel with fluted central band + bronze edge pull
      pboxRoot(p0, p1, off - 0.016, off + 0.016, z0 + 0.015, z1 - 0.03, mat.oakDoor);
      const mid2 = (p0 + p1) / 2;
      const ribs = 5;
      for (let k = 0; k < ribs; k++) {
        const rx = mid2 - 0.09 + (0.18 * k) / (ribs - 1);
        pboxRoot(rx - 0.009, rx + 0.009, off + 0.016, off + 0.028, z0 + 0.12, z1 - 0.12, mat.oak);
        pboxRoot(rx - 0.009, rx + 0.009, off - 0.028, off - 0.016, z0 + 0.12, z1 - 0.12, mat.oak);
      }
      // pull
      pboxRoot(i % 2 === 0 ? p1 - 0.07 : p0 + 0.045, i % 2 === 0 ? p1 - 0.045 : p0 + 0.07, off + 0.016, off + 0.036, z0 + 0.85, z0 + 1.25, mat.bronzeFrame);
    }
  }
}

// ---------------- build all ----------------
export function buildShell(root, mat) {
  const shell = new THREE.Group();
  shell.name = 'shell';
  root.add(shell);
  const ceiling = new THREE.Group();
  ceiling.name = 'ceilings';
  root.add(ceiling);
  const openingsGroup = new THREE.Group();
  openingsGroup.name = 'openings';
  root.add(openingsGroup);
  const floors = new THREE.Group();
  floors.name = 'floors';
  root.add(floors);

  for (const w of WALLS) buildWall(shell, mat, w);
  for (const w of WINDOWS) buildWindow(openingsGroup, mat, w);
  for (const d of DOORS) buildDoor(openingsGroup, mat, d);
  for (const s of SLIDERS) buildSlider(openingsGroup, mat, s);

  // Floors
  const tileFor = { oak: 1.9, stone: 1.2, terrazzo: 1.0 };
  const matFor = { oak: mat.floorOak, stone: mat.floorStone, terrazzo: mat.floorTerrazzo };
  for (const r of ROOMS) {
    const tile = tileFor[r.floor] ?? 1.5;
    slab(floors, matFor[r.floor], r.rect, 0.0, 0.08, tile, { castShadow: false, name: 'floor_' + r.id });
    for (const e of r.extra || []) slab(floors, matFor[r.floor], e, 0.0, 0.08, tile, { castShadow: false, name: 'floor_' + r.id });
  }

  // Ceilings
  for (const r of ROOMS) {
    const rects = [r.rect, ...(r.extra || [])];
    for (const rc of rects) {
      const [x0, y0, x1, y1] = rc;
      const geo = new THREE.BoxGeometry(x1 - x0, 0.06, y1 - y0);
      const m = new THREE.Mesh(geo, mat.ceiling);
      m.position.set((x0 + x1) / 2, H + 0.03, -(y0 + y1) / 2);
      m.castShadow = false;
      m.receiveShadow = true;
      m.name = 'ceil_' + r.id;
      ceiling.add(m);
    }
  }

  return { shell, ceiling, openings: openingsGroup, floors };
}
