import * as THREE from 'three';

// Camera positions in plan coords: [x (east), y (north), z (height)]
export const VIEWS = {
  hero: { pos: [18.1, -10.8, 2.7], look: [5.8, 4.8, 1.1], fov: 29 },
  heroDusk: { pos: [21.5, -6.4, 2.1], look: [7.2, 4.2, 1.55], fov: 30 },
  exteriorBack: { pos: [-6.4, 13.2, 3.1], look: [6.0, 5.6, 1.2], fov: 38 },
  deck: { pos: [5.6, -0.2, 1.55], look: [5.6, 3.6, 1.2], fov: 48 },
  dollhouse: { pos: [10.9, -11.6, 14.2], look: [6.15, 4.4, 0.35], fov: 27 },
  dollhouseW: { pos: [-3.2, -10.8, 12.4], look: [6.1, 4.5, 0.3], fov: 27 },
  dollhouseN: { pos: [10.4, 17.2, 12.6], look: [6.1, 4.4, 0.3], fov: 27 },
  top: { pos: [6.1, 4.45, 26.2], look: [6.1, 4.46, 0], fov: 24, up: [0, 0, -1] },
  plan: { pos: [6.1, 4.45, 31.0], look: [6.1, 4.46, 0], fov: 20, up: [0, 0, -1] },
};

// Room cameras: [x, y, height]
export const ROOM_CAMS = {
  living: { pos: [9.12, 4.36, 1.56], look: [10.4, 6.55, 1.06], fov: 58 },
  kitchen: { pos: [6.3, 4.32, 1.58], look: [4.8, 6.5, 1.02], fov: 58 },
  dining: { pos: [7.04, 7.4, 1.52], look: [8.05, 5.25, 1.05], fov: 64 },
  bed1: { pos: [2.74, 6.62, 1.44], look: [1.2, 7.82, 0.96], fov: 64 },
  bed2: { pos: [2.78, 3.32, 1.44], look: [1.1, 1.6, 0.86], fov: 62 },
  bed3: { pos: [9.5, 3.0, 1.48], look: [11.45, 1.55, 0.9], fov: 66 },
  bath1: { pos: [1.95, 4.32, 1.42], look: [1.08, 5.42, 1.02], fov: 76 },
  bath2: { pos: [8.38, 1.3, 1.52], look: [7.34, 2.42, 0.98], fov: 76 },
  laundry: { pos: [8.2, 4.3, 1.5], look: [8.15, 3.25, 0.95], fov: 64 },
  hall: { pos: [3.34, 4.2, 1.5], look: [3.3, 6.4, 1.2], fov: 62 },
  closet1: { pos: [3.3, 6.98, 1.45], look: [3.7, 8.4, 1.3], fov: 68 },
  closet2: { pos: [3.3, 0.98, 1.45], look: [3.7, 2.5, 1.3], fov: 68 },
  closet3: { pos: [11.9, 3.45, 1.45], look: [10.2, 3.8, 1.3], fov: 68 },
};

export const pv = (a) => new THREE.Vector3(a[0], a[2], -a[1]);

export function applyView(camera, v) {
  camera.position.copy(pv(v.pos));
  camera.up.set(...(v.up || [0, 1, 0]));
  camera.fov = v.fov;
  camera.near = 0.05;
  camera.far = 900;
  camera.updateProjectionMatrix();
  camera.lookAt(pv(v.look));
  camera.updateMatrixWorld();
}
