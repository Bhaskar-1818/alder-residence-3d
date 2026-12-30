import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { moodAt, sunDir, createSky, MOOD_KEYS } from './lighting.js';
import { PRACTICALS } from './practicals.js';

const MAX_POOL = 14;
const CENTER = new THREE.Vector3(6.1, 0, -4.5);

// Window fill lights (rect area lights shining into rooms from openings)
const WINDOWS_FILL = [
  { r: 'living', x: 11.45, y: 6.2, z: 1.55, w: 1.8, h: 1.3, rotY: -Math.PI / 2, i: 3.2 },
  { r: 'dining', x: 7.8, y: 7.4, z: 1.55, w: 1.8, h: 1.3, rotY: Math.PI, i: 2.6 },
  { r: 'kitchen', x: 5.2, y: 7.42, z: 1.55, w: 0.95, h: 1.3, rotY: Math.PI, i: 1.6 },
  { r: 'bed1', x: 0.32, y: 7.3, z: 1.55, w: 1.7, h: 1.3, rotY: Math.PI / 2, i: 2.4 },
  { r: 'bed2', x: 0.32, y: 2.45, z: 1.55, w: 1.6, h: 1.3, rotY: Math.PI / 2, i: 2.4 },
  { r: 'bed3', x: 9.7, y: 0.32, z: 1.55, w: 2.6, h: 1.3, rotY: 0, i: 2.6 },
  { r: 'bath1', x: 0.32, y: 4.95, z: 1.55, w: 0.7, h: 1.2, rotY: Math.PI / 2, i: 1.2 },
  { r: 'bath2', x: 7.3, y: 0.32, z: 1.55, w: 0.5, h: 1.1, rotY: 0, i: 0.8 },
  { r: 'open', x: 5.45, y: 4.1, z: 1.25, w: 2.6, h: 2.2, rotY: 0, i: 2.2 }, // sliding glass -> deck
];

export class Atmosphere {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.time = 18.4;
    this.lamp = 1;
    this.mode = 'cutaway';
    this.room = null;
    this.clock = 0;

    // sun
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 80;
    this.sun.shadow.bias = -0.00035;
    this.sun.shadow.normalBias = 0.035;
    this.sun.shadow.radius = 2.5;
    this._sunTarget = new THREE.Object3D();
    this._sunTarget.position.copy(CENTER);
    scene.add(this._sunTarget);
    this.sun.target = this._sunTarget;
    scene.add(this.sun);

    RectAreaLightUniformsLib.init();
    this.rects = WINDOWS_FILL.map((d) => {
      const l = new THREE.RectAreaLight(0xffffff, 0.0, d.w, d.h);
      l.position.set(d.x, d.z, -d.y);
      l.rotation.set(0, d.rotY, 0);
      scene.add(l);
      return { light: l, def: d };
    });

    this.pool = [];
    for (let i = 0; i < MAX_POOL; i++) {
      const l = new THREE.PointLight(0xffd9a8, 0, 9, 2);
      l.position.set(0, -50, 0);
      scene.add(l);
      this.pool.push(l);
    }
    this.hemi = new THREE.HemisphereLight(0xcfdcff, 0x6a5a48, 0.0);
    scene.add(this.hemi);
    this.fog = new THREE.FogExp2(0x8a6a55, 0.0001);
    scene.fog = this.fog;
  }

  async init() {
    this.sky = createSky(this.scene, this.renderer);
    this.scene.background = null;
    this._apply();
  }

  _poolFor() {
    const P = PRACTICALS;
    if (this.mode === 'room' && this.room) {
      const r = this.room;
      if (['living', 'dining', 'kitchen', 'hall'].includes(r)) return P.filter((p) => ['living', 'dining', 'kitchen'].includes(p.r)).slice(0, MAX_POOL);
      if (r === 'closet1') return P.filter((p) => p.r === 'bed1' || p.r === 'closet1').slice(0, MAX_POOL);
      if (r === 'closet2') return P.filter((p) => p.r === 'bed2').slice(0, MAX_POOL);
      if (r === 'closet3') return P.filter((p) => p.r === 'bed3').slice(0, MAX_POOL);
      return P.filter((p) => p.r === r).slice(0, MAX_POOL);
    }
    if (this.mode === 'exterior') {
      // porch, sconces, deck and path lights + warm pools spilling from the main glazed rooms
      const ext = P.filter((p) => p.r === 'exterior').slice(0, 6);
      const pick = (r, n) => P.filter((p) => p.r === r).slice(0, n);
      return [...ext, ...pick('living', 3), ...pick('dining', 2), ...pick('bed1', 1), ...pick('bed3', 1), ...pick('kitchen', 1)].slice(0, MAX_POOL);
    }
    const pick = [];
    const per = { living: 2, dining: 2, kitchen: 2, bed1: 2, bed2: 2, bed3: 2, bath1: 1, bath2: 1 };
    for (const [r, n] of Object.entries(per)) {
      const list = P.filter((p) => p.r === r);
      const step = Math.max(1, Math.floor(list.length / n));
      for (let i = 0; i < list.length && pick.length < MAX_POOL; i += step) pick.push(list[i]);
    }
    return pick.slice(0, MAX_POOL);
  }

  setTime(h) { this.time = h; this._apply(); }
  setMode(mode, room = null) { this.mode = mode; this.room = room; this._apply(); }
  setLamp(v) { this.lamp = v; this._apply(); }

  _apply() {
    const m = moodAt(this.time);
    m.time = this.clock;
    const R = this.renderer;
    const roomMode = this.mode === 'room';
    const extMode = this.mode === 'exterior';
    const flatMode = !roomMode && !extMode;

    // --- sky + environment ---
    this.sky.setSky(m);
    this.scene.environment = this.sky.envCache[m.env];
    this.scene.environmentIntensity = m.sky.envI * (roomMode ? 0.82 : flatMode ? 0.78 : 1.0);
    R.toneMappingExposure = m.exp * (roomMode ? 0.84 : flatMode ? 0.9 : 1.0);

    // --- distance haze matches the horizon ---
    this.fog.color.setRGB(m.sky.fog[0], m.sky.fog[1], m.sky.fog[2]);
    this.fog.density = roomMode ? 0.0001 : extMode ? m.sky.fogD : m.sky.fogD * 0.45;

    // --- sun ---
    const sd = sunDir(m.az, m.el);
    const sunI = m.sunI * (roomMode ? 1.15 : 1.0);
    this.sun.color.setRGB(m.sunC[0], m.sunC[1], m.sunC[2]);
    this.sun.intensity = sunI;
    this.sun.position.copy(CENTER).addScaledVector(sd, 40);
    this.sun.castShadow = sunI > 0.08;
    const sunKey = this.sun.position.x.toFixed(2) + this.sun.position.y.toFixed(2) + this.sun.position.z.toFixed(2) + sunI.toFixed(2);
    if (this._lastSunKey !== sunKey) {
      this._lastSunKey = sunKey;
      R.shadowMap.needsUpdate = true;
    }

    // --- window fills ---
    const fillK = m.sky.envI * (extMode ? 0.0 : 1.0);
    for (const { light, def } of this.rects) {
      let k = def.i * fillK;
      if (roomMode) {
        const open = ['living', 'dining', 'kitchen', 'hall'];
        const match = def.r === this.room || (def.r === 'open' && ['living', 'dining', 'kitchen'].includes(this.room)) || (open.includes(def.r) && open.includes(this.room));
        k = match ? def.i * m.sky.envI * 0.38 : 0;
      } else if (flatMode) {
        k = def.i * m.sky.envI * 0.2;
        if (!['living', 'dining', 'bed1', 'bed3', 'open'].includes(def.r)) k = 0;
      }
      light.intensity = k;
      light.color.setRGB(0.84, 0.9, 1.0);
      light.visible = k > 0.001;
    }

    // --- practicals pool ---
    const list = this._poolFor();
    const lampK = Math.max(0.0, m.lamp) * this.lamp;
    for (let i = 0; i < this.pool.length; i++) {
      const l = this.pool[i];
      const d = list[i];
      if (!d) { l.intensity = 0; l.visible = false; continue; }
      l.visible = true;
      l.position.set(d.x, d.z, -d.y);
      l.color.setRGB(d.c[0], d.c[1], d.c[2]);
      const outsideRoom = extMode && d.r !== 'exterior';
      const boost = outsideRoom ? 2.3 : roomMode ? 0.32 : 0.44;
      l.intensity = d.i * lampK * boost;
      l.distance = d.d * (outsideRoom ? 1.55 : 1.0);
    }
    this.hemi.intensity = flatMode ? 0.26 * m.sky.envI : extMode ? 0.44 * Math.max(0.5, m.sky.envI * 1.4) : 0.0;
    this.hemi.color.setRGB(0.55, 0.66, 1.0);
    this.hemi.groundColor.setRGB(0.34, 0.29, 0.24);
  }

  tick(dt) {
    this.clock += dt;
    this.sky.uniforms.uTime.value = this.clock;
  }
}
