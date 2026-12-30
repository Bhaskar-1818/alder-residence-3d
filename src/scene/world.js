import * as THREE from 'three';
import { loadTextures, createMaterials } from './materials.js';
import { buildShell } from './shell.js';
import { buildBedrooms } from './bedrooms.js';
import { buildOpenPlan } from './openplan.js';
import { buildBathrooms } from './bathrooms.js';
import { buildExterior } from './exterior.js';
import { mergeStatic } from './merge.js';
import { loadGltfProps, placeModel } from './gltfprops.js';

export async function buildWorld() {
  const textures = await loadTextures();
  const mat = createMaterials(textures);
  const root = new THREE.Group();
  root.name = 'world';
  const shell = buildShell(root, mat);
  const bedrooms = buildBedrooms(root, mat);
  const openplan = buildOpenPlan(root, mat);
  const wet = buildBathrooms(root, mat);
  const exterior = buildExterior(root, mat);
  // CC0 Poly Haven props (plants, vases)
  const gl = await loadGltfProps();
  const extras = new THREE.Group(); extras.name = 'extras'; root.add(extras);
  placeModel(extras, gl.calathea, 11.28, 4.62, 0.0, 0.95, 0.6);
  placeModel(extras, gl.fern, 6.55, 3.5, 0.52, 0.42, 0.3);
  placeModel(extras, gl.anthurium, 8.3, 4.33, 0.82, 0.34, 1.2);
  placeModel(extras, gl.vase1, 2.55, 4.34, 0.82, 0.34, 0.4);
  placeModel(extras, gl.vase2, 0.86, 4.34, 0.82, 0.26, 0.0);
  placeModel(extras, gl.vase2, 10.5, 6.4, 0.37, 0.22, 1.7);
  // merge static meshes per material inside each top-level group (keeps ceilings toggleable)
  const stats = [];
  for (const child of [...root.children]) {
    const r = mergeStatic(child);
    child.add(r.merged);
    stats.push([child.name, r.sources, r.groups]);
  }
  const ceiling = root.getObjectByName('ceilings');
  const roof = root.getObjectByName('roof');
  shell.ceiling = ceiling;
  shell.roof = roof;
  console.log('[merge]', JSON.stringify(stats));
  return { root, textures, mat, shell, bedrooms, openplan, wet, exterior, ceiling, roof };
}
