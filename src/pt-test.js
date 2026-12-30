import * as THREE from 'three';
import { WebGLPathTracer } from 'three-gpu-pathtracer';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const params = new URLSearchParams(location.search);
const W = parseInt(params.get('w') || '960');
const H = parseInt(params.get('h') || '540');
const TARGET_SAMPLES = parseInt(params.get('samples') || '64');

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, W / H, 0.05, 200);
camera.position.set(3.2, 1.6, 3.2);
camera.lookAt(0, 1.0, 0);

const hdr = await new HDRLoader().loadAsync('/assets/hdri/evening_road_01_puresky_2k.hdr');
hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.background = hdr;
scene.environment = hdr;
scene.environmentIntensity = 0.6;

// floor
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(8, 0.1, 8),
  new THREE.MeshStandardMaterial({ color: 0x9a7b5a, roughness: 0.45 })
);
floor.position.y = -0.05;
scene.add(floor);

// back + left walls
const wallMat = new THREE.MeshStandardMaterial({ color: 0xece4d6, roughness: 0.92 });
const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 2.8, 0.15), wallMat);
wall.position.set(0, 1.4, -3);
scene.add(wall);
const wall2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.8, 8), wallMat);
wall2.position.set(-3, 1.4, 0);
scene.add(wall2);

// sofa-ish box
const sofa = new THREE.Mesh(
  new RoundedBoxGeometry(2.2, 0.75, 0.9, 6, 0.12),
  new THREE.MeshStandardMaterial({ color: 0xcbb89a, roughness: 0.95 })
);
sofa.position.set(0.2, 0.375, -1.6);
scene.add(sofa);

// metal sphere
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(0.35, 48, 32),
  new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.15 })
);
ball.position.set(-0.8, 1.2, -0.6);
scene.add(ball);

// glass-ish sphere
const glass = new THREE.Mesh(
  new THREE.SphereGeometry(0.25, 48, 32),
  new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 1, thickness: 0.3, ior: 1.5 })
);
glass.position.set(0.9, 1.0, -0.2);
scene.add(glass);

// area light
const rectLight = new THREE.RectAreaLight(0xffd9a8, 12, 2.5, 1.2);
rectLight.position.set(0, 2.6, -0.5);
rectLight.lookAt(0, 0, -0.5);
scene.add(rectLight);

const pt = new WebGLPathTracer(renderer);
const tiles = (params.get('tiles') || '2x2').split('x').map(Number);
pt.tiles.set(tiles[0], tiles[1]);
pt.bounces = parseInt(params.get('bounces') || '6');
pt.filterGlossyFactor = 0.3;
pt.renderScale = 1;
pt.rasterizeScene = false;
pt.fadeDuration = 0;
pt.minSamples = 1;
pt.renderDelay = 0;

window.__ptState = { done: false, samples: 0, ms: 0, times: [] };
const t0 = performance.now();
pt.setScene(scene, camera);
window.__ptState.bvhMs = performance.now() - t0;

let last = performance.now();
function animate() {
  pt.renderSample();
  const now = performance.now();
  const s = pt.samples;
  if (s !== window.__ptState.samples) {
    window.__ptState.samples = s;
    window.__ptState.times.push(Math.round(now - last));
    window.__ptState.ms = Math.round(now - t0);
    last = now;
  }
  if (s >= TARGET_SAMPLES) {
    window.__ptState.done = true;
    window.__ptState.totalMs = Math.round(performance.now() - t0);
    return;
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
