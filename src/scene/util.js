import * as THREE from 'three';

// Plan space: x east, y north (metres). World: X = x, Z = -y, Y = up.
export const W = (x, y, z = 0) => new THREE.Vector3(x, z, -y);

let _seed = 1337;
export function rand() {
  _seed = (_seed * 1664525 + 1013904223) % 4294967296;
  return _seed / 4294967296;
}
export function seed(s) {
  _seed = s >>> 0;
}
export function rr(a, b) {
  return a + (b - a) * rand();
}

// Triplanar-style UVs derived from local positions/normals so textures tile in metres.
export function triplanarUV(geo, tile = 1, ox = 0, oy = 0, oz = 0) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  let uv = geo.attributes.uv;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute('uv', uv);
  }
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) {
      u = (pos.getX(i) + ox) / tile;
      v = (pos.getZ(i) + oz) / tile;
    } else if (nx >= nz) {
      u = (pos.getZ(i) + oz) / tile;
      v = (pos.getY(i) + oy) / tile;
    } else {
      u = (pos.getX(i) + ox) / tile;
      v = (pos.getY(i) + oy) / tile;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

export function addMesh(parent, geo, mat, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (opts.uv !== false && mat && mat.userData && mat.userData.uvTile && !geo.userData.triplanarDone) {
    triplanarUV(geo, mat.userData.uvTile, opts.uvOx || 0, opts.uvOy || 0, opts.uvOz || 0);
    geo.userData.triplanarDone = true;
  }
  if (opts.pos) m.position.copy(opts.pos);
  if (opts.rot) m.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  if (opts.scale) {
    if (typeof opts.scale === 'number') m.scale.setScalar(opts.scale);
    else m.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
  }
  m.castShadow = opts.castShadow !== false;
  m.receiveShadow = opts.receiveShadow !== false;
  if (opts.name) m.name = opts.name;
  if (opts.noPT) m.userData.noPT = true;
  if (opts.noShadow) m.castShadow = false;
  parent.add(m);
  return m;
}

// Box by centre (world coords)
export function cbox(parent, mat, cx, cy, cz, sx, sy, sz, opts = {}) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  return addMesh(parent, geo, mat, { ...opts, pos: new THREE.Vector3(cx, cy, cz) });
}

// Rounded box by centre
export function rbox(parent, mat, cx, cy, cz, sx, sy, sz, r = 0.03, seg = 4, opts = {}) {
  const geo = new RoundedBox( sx, sy, sz, r, seg );
  return addMesh(parent, geo, mat, { ...opts, pos: new THREE.Vector3(cx, cy, cz) });
}

// Rounded box geometry (simple bevel using ExtrudeGeometry-free approach: three's RoundedBoxGeometry via addons)
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export function RoundedBox(w, h, d, r = 0.03, seg = 3) {
  // clamp radius to half of smallest dimension
  const rr2 = Math.min(r, Math.min(w, h, d) * 0.499);
  return new RoundedBoxGeometry(w, h, d, seg, rr2);
}

// Plan-space axis aligned box: x0..x1 east, y0..y1 north, z0..z1 heights
export function pbox(parent, mat, x0, y0, x1, y1, z0, z1, opts = {}) {
  const sx = Math.abs(x1 - x0);
  const sy = Math.abs(z1 - z0);
  const sz = Math.abs(y1 - y0);
  const cx = (x0 + x1) / 2;
  const cy = (z0 + z1) / 2;
  const cz = -(y0 + y1) / 2;
  return cbox(parent, mat, cx, cy, cz, sx, sy, sz, opts);
}

// Cylinder: radius r (top rTop), height h, base at y0, centre plan (x, y)
export function pcyl(parent, mat, x, y, z0, z1, r, opts = {}) {
  const rTop = opts.rTop ?? r;
  const seg = opts.seg ?? 32;
  const geo = new THREE.CylinderGeometry(rTop, r, Math.abs(z1 - z0), seg, 1, !!opts.open);
  const m = addMesh(parent, geo, mat, { ...opts, pos: new THREE.Vector3(x, (z0 + z1) / 2, -y) });
  return m;
}

// Lathe from profile points [ [r, y], ... ] (y from base 0), placed at plan (x, y), base z0
export function plathe(parent, mat, profile, x, y, z0, opts = {}) {
  const pts = profile.map(([r, h]) => new THREE.Vector2(r, h));
  const geo = new THREE.LatheGeometry(pts, opts.seg ?? 40);
  const m = addMesh(parent, geo, mat, { ...opts, pos: new THREE.Vector3(x, z0, -y) });
  if (opts.rotY) m.rotation.y = opts.rotY;
  return m;
}

// Group positioned at plan (x, y, z) with rotation about vertical (rad, CCW seen from above)
export function pgroup(parent, x = 0, y = 0, z = 0, rot = 0, opts = {}) {
  const g = new THREE.Group();
  g.position.set(x, z, -y);
  g.rotation.y = rot;
  if (opts.name) g.name = opts.name;
  parent.add(g);
  return g;
}

// Patch a plan-space floor rect with a textured material using world-space UVs (metres / tile)
export function worldUV(geo, tile = 1, ox = 0, oz = 0) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    let u, v;
    if (ny > 0.5) {
      u = (pos.getX(i) + ox) / tile;
      v = (pos.getZ(i) + oz) / tile;
    } else if (nx > 0.5) {
      u = (pos.getZ(i) + oz) / tile;
      v = (pos.getY(i)) / tile;
    } else {
      u = (pos.getX(i) + ox) / tile;
      v = (pos.getY(i)) / tile;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

// Create a horizontal slab (floor patch) for a plan rect at height yTop, thickness t
export function slab(parent, mat, rect, yTop = 0, t = 0.1, tile = 1, opts = {}) {
  const [x0, y0, x1, y1] = rect;
  const geo = new THREE.BoxGeometry(x1 - x0, t, y1 - y0);
  geo.translate((x0 + x1) / 2, yTop - t / 2, -(y0 + y1) / 2);
  worldUV(geo, tile);
  return addMesh(parent, geo, mat, opts);
}

// soft gradient canvas helper (returns CanvasTexture)
export function canvasTexture(w, h, draw, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

// sample a color from multi-stop gradient (array of [t, [r,g,b]])
export function sampleGradient(stops, t) {
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const k = (t - t0) / (t1 - t0 || 1);
      return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k];
    }
  }
  return stops[stops.length - 1][1];
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
export function smooth(t) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}

// dispose helper
export function disposeObject(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
  });
}
