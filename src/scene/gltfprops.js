import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scan models dir for .gltf files listed here (downloaded from Poly Haven, CC0)
const FILES = {
  calathea: 'assets/models/calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf',
  anthurium: 'assets/models/anthurium_botany_01/anthurium_botany_01_1k.gltf',
  vase1: 'assets/models/ceramic_vase_01/ceramic_vase_01_1k.gltf',
  vase2: 'assets/models/ceramic_vase_02/ceramic_vase_02_1k.gltf',
  frame: 'assets/models/hanging_picture_frame_01/hanging_picture_frame_01_1k.gltf',
  ceilingLamp: 'assets/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf',
  fern: 'assets/models/fern_02/fern_02_1k.gltf',
};

export async function loadGltfProps() {
  const loader = new GLTFLoader();
  const out = {};
  await Promise.all(
    Object.entries(FILES).map(async ([k, url]) => {
      try {
        const gltf = await loader.loadAsync(url);
        const root = gltf.scene;
        root.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            if (o.material && o.material.map) o.material.map.anisotropy = 8;
          }
        });
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const centre = box.getCenter(new THREE.Vector3());
        out[k] = { root, size, centre, min: box.min.clone() };
      } catch (e) {
        console.warn('[gltf] missing', k, url);
      }
    })
  );
  return out;
}

// Place a loaded model: targetH sets scaled height; grounded at z (bottom at z). plan coords x,y. rotY optional.
export function placeModel(parent, model, x, y, z, targetH, rotY = 0, opts = {}) {
  if (!model) return null;
  const g = new THREE.Group();
  const s = targetH ? targetH / model.size.y : 1;
  const m = model.root.clone(true);
  m.scale.setScalar(s);
  m.position.set(-model.centre.x * s, -model.min.y * s, -model.centre.z * s);
  g.add(m);
  g.position.set(x, z, -y);
  g.rotation.y = rotY;
  if (opts.noShadow) m.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  parent.add(g);
  return g;
}
