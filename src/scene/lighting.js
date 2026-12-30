import * as THREE from 'three';

// ------------------------------------------------------------------ cinematic procedural sky + mood keys --------------------
// Colours are linear RGB fed straight to the sky shader and PMREM environment.
const K = {
  day: {
    sky: { top: [0.07, 0.2, 0.52], mid: [0.3, 0.5, 0.82], hor: [0.72, 0.83, 0.95], sun: [1.5, 1.25, 0.9], glow: 0.55, cloud: 0.38, stars: 0.0 },
    envI: 0.82, az: 300, el: 30, sunC: [1.0, 0.93, 0.84], sunI: 3.0, lamp: 0.05, exp: 0.98, fog: [0.62, 0.74, 0.9], fogD: 0.0065,
  },
  golden: {
    sky: { top: [0.045, 0.11, 0.34], mid: [0.42, 0.36, 0.58], hor: [1.25, 0.62, 0.32], sun: [2.1, 1.05, 0.48], glow: 1.0, cloud: 0.5, stars: 0.0 },
    envI: 0.62, az: 232, el: 12, sunC: [1.0, 0.63, 0.36], sunI: 4.6, lamp: 0.78, exp: 1.02, fog: [0.86, 0.56, 0.42], fogD: 0.011,
  },
  sunset: {
    sky: { top: [0.028, 0.055, 0.2], mid: [0.32, 0.22, 0.42], hor: [1.3, 0.42, 0.18], sun: [2.2, 0.8, 0.32], glow: 1.0, cloud: 0.46, stars: 0.04 },
    envI: 0.46, az: 222, el: 6, sunC: [1.0, 0.48, 0.24], sunI: 2.6, lamp: 1.0, exp: 1.04, fog: [0.62, 0.36, 0.32], fogD: 0.011,
  },
  dusk: {
    sky: { top: [0.012, 0.02, 0.075], mid: [0.085, 0.09, 0.21], hor: [0.5, 0.25, 0.25], sun: [0.9, 0.36, 0.22], glow: 0.65, cloud: 0.28, stars: 0.45 },
    envI: 0.36, az: 214, el: 1, sunC: [1.0, 0.45, 0.3], sunI: 0.2, lamp: 1.0, exp: 1.06, fog: [0.18, 0.15, 0.22], fogD: 0.011,
  },
  night: {
    sky: { top: [0.003, 0.006, 0.018], mid: [0.014, 0.025, 0.065], hor: [0.055, 0.075, 0.14], sun: [0.25, 0.35, 0.6], glow: 0.25, cloud: 0.12, stars: 1.0 },
    envI: 0.3, az: 205, el: 20, sunC: [0.55, 0.68, 1.0], sunI: 0.35, lamp: 1.0, exp: 1.08, fog: [0.035, 0.05, 0.09], fogD: 0.01,
  },
};

export const ENV_KEYS = Object.keys(K);
export const MOOD_KEYS = K;

// hour -> which mood key drives the sky / environment + scalar interpolants
const KEYS = [
  { h: 6.8, k: 'day', envI: 0.78, lamp: 0.22, sunI: 1.6, exp: 0.98 },
  { h: 9.0, k: 'day', envI: 0.82, lamp: 0.04, sunI: 3.0, exp: 0.98 },
  { h: 13.0, k: 'day', envI: 0.86, lamp: 0.0, sunI: 3.3, exp: 0.94 },
  { h: 16.2, k: 'golden', envI: 0.66, lamp: 0.12, sunI: 3.8, exp: 0.99 },
  { h: 18.3, k: 'golden', envI: 0.62, lamp: 0.72, sunI: 4.6, exp: 1.02 },
  { h: 19.3, k: 'sunset', envI: 0.48, lamp: 1.0, sunI: 2.8, exp: 1.04 },
  { h: 20.3, k: 'dusk', envI: 0.36, lamp: 1.0, sunI: 0.22, exp: 1.06 },
  { h: 21.6, k: 'night', envI: 0.3, lamp: 1.0, sunI: 0.35, exp: 1.08 },
  { h: 24.0, k: 'night', envI: 0.28, lamp: 1.0, sunI: 0.35, exp: 1.06 },
];

function lerp(a, b, t) { return a + (b - a) * t; }
function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function smooth(t) { return t * t * (3 - 2 * t); }

export function moodAt(hours) {
  const h = Math.max(KEYS[0].h, Math.min(23.99, hours));
  let i = 0;
  while (i < KEYS.length - 2 && h > KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = smooth(Math.max(0, Math.min(1, (h - a.h) / (b.h - a.h))));
  const A = K[a.k], B = K[b.k];
  // environment switches at the midpoint between keys so light does not lerp through invalid HDRIs
  const envK = t < 0.5 ? a.k : b.k;
  const E = K[envK];
  // sun position: interpolate the key angles when the adjacent keys differ, else use env key's angles
  let az, el;
  if (a.k === b.k) { az = A.az; el = A.el; }
  else { az = lerp(A.az, B.az, t); el = lerp(A.el, B.el, t); }
  return {
    env: envK,
    envI: lerp(a.envI, b.envI, t),
    lamp: lerp(a.lamp, b.lamp, t),
    sunI: lerp(a.sunI, b.sunI, t),
    exp: lerp(a.exp, b.exp, t),
    sunC: lerp3(A.sunC, B.sunC, t),
    az, el,
    sky: {
      top: lerp3(A.sky.top, B.sky.top, t),
      mid: lerp3(A.sky.mid, B.sky.mid, t),
      hor: lerp3(A.sky.hor, B.sky.hor, t),
      sun: lerp3(A.sky.sun, B.sky.sun, t),
      glow: lerp(A.sky.glow, B.sky.glow, t),
      cloud: lerp(A.sky.cloud, B.sky.cloud, t),
      stars: lerp(A.sky.stars, B.sky.stars, t),
      fog: lerp3(A.fog, B.fog, t),
      fogD: lerp(A.fogD, B.fogD, t),
      envI: E.envI,
    },
  };
}

// World-space direction TOWARD the sun from plan azimuth/elevation (az CCW from east, plan y = north).
export function sunDir(azDeg, elDeg) {
  const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az)).normalize();
}

// ------------------------------------------------------------------ procedural sky dome ------------------------------------
const SKY_VS = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = wp.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const SKY_FS = /* glsl */ `
precision highp float;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uHor;
uniform vec3 uSunCol;
uniform vec3 uSunPos;
uniform float uGlow;
uniform float uCloud;
uniform float uStars;
uniform float uTime;
varying vec3 vDir;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(11.3, 7.7); a *= 0.5; }
  return s;
}

void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  // vertical gradient: horizon -> mid -> zenith
  vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.16, h));
  col = mix(col, uTop, smoothstep(0.1, 0.62, h));
  // warm scatter around the sun azimuth, hugging the horizon
  float sunAmt = max(dot(d, normalize(uSunPos)), 0.0);
  float lowBand = 1.0 - smoothstep(0.0, 0.42, h);
  col += uSunCol * (pow(sunAmt, 3.0) * 0.22 + pow(sunAmt, 12.0) * 0.35) * lowBand * uGlow;
  // sun disc + tight bloom
  col += uSunCol * (pow(sunAmt, 160.0) * 0.9 + pow(sunAmt, 1800.0) * 9.0) * uGlow;
  // soft layered cloud bands
  if (d.y > -0.02) {
    vec2 cuv = d.xz / (d.y + 0.24);
    cuv = cuv * 1.35 + vec2(uTime * 0.01, 0.0);
    float n = fbm(cuv * 1.15 + vec2(3.1, 1.7));
    float n2 = fbm(cuv * 2.6 + vec2(7.4, 2.2));
    float cl = smoothstep(0.34, 0.62, n * 0.68 + n2 * 0.32);
    float horizonFade = smoothstep(0.015, 0.12, d.y) * (1.0 - smoothstep(0.6, 0.98, d.y) * 0.5);
    vec3 lit = mix(uHor * 0.9 + uMid * 0.4, uSunCol * 0.9 + uHor * 0.4, clamp(pow(sunAmt, 1.8) * 0.9 + 0.1, 0.0, 1.0));
    float shade = smoothstep(0.35, 0.8, n2);
    lit *= mix(0.72, 1.08, shade);
    col = mix(col, lit, cl * uCloud * horizonFade);
  }
  // stars only at night, fading near the horizon
  if (uStars > 0.01 && d.y > 0.03) {
    vec3 q = floor(d * 260.0);
    float s = hash31(q);
    float tw = 0.65 + 0.35 * sin(uTime * 1.3 + s * 90.0);
    float star = smoothstep(0.9972, 0.9995, s) * tw;
    col += vec3(0.75, 0.85, 1.0) * star * uStars * smoothstep(0.03, 0.35, d.y) * 1.6;
  }
  // below the horizon: settle into a dark ground haze
  col = mix(col, uHor * 0.42 + vec3(0.015, 0.02, 0.02), smoothstep(0.0, -0.12, d.y));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

function makeUniforms() {
  return {
    uTop: { value: new THREE.Color(0.05, 0.1, 0.3) },
    uMid: { value: new THREE.Color(0.4, 0.4, 0.6) },
    uHor: { value: new THREE.Color(1.1, 0.6, 0.35) },
    uSunCol: { value: new THREE.Color(2.0, 1.0, 0.5) },
    uSunPos: { value: new THREE.Vector3(0.5, 0.2, 0.5) },
    uGlow: { value: 1 },
    uCloud: { value: 0.4 },
    uStars: { value: 0 },
    uTime: { value: 0 },
  };
}

function applySkyParams(u, p) {
  u.uTop.value.setRGB(p.top[0], p.top[1], p.top[2]);
  u.uMid.value.setRGB(p.mid[0], p.mid[1], p.mid[2]);
  u.uHor.value.setRGB(p.hor[0], p.hor[1], p.hor[2]);
  u.uSunCol.value.setRGB(p.sun[0], p.sun[1], p.sun[2]);
  u.uGlow.value = p.glow;
  u.uCloud.value = p.cloud;
  u.uStars.value = p.stars;
}

export function createSky(scene, envRenderer) {
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VS, fragmentShader: SKY_FS, uniforms: makeUniforms(),
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), skyMat);
  dome.scale.setScalar(420);
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  dome.name = 'skyDome';
  scene.add(dome);

  // Environment scenes: one sky dome per mood key rendered to PMREM cubemaps for image-based lighting.
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 24), skyMat);
  envDome.frustumCulled = false;
  envScene.add(envDome);

  const pmrem = new THREE.PMREMGenerator(envRenderer);
  const envCache = {};
  for (const key of ENV_KEYS) {
    const k = K[key];
    applySkyParams(skyMat.uniforms, k.sky);
    const sd = sunDir(k.az, k.el);
    skyMat.uniforms.uSunPos.value.copy(sd);
    // lower the sun disc in the env map a touch so PMREM does not create a tiny overly bright spot
    envCache[key] = pmrem.fromScene(envScene, 0.04, 0.1, 100).texture;
  }
  pmrem.dispose();

  return {
    dome,
    uniforms: skyMat.uniforms,
    envCache,
    setSky(m) {
      const u = skyMat.uniforms;
      applySkyParams(u, m.sky);
      u.uSunPos.value.copy(sunDir(m.az, m.el));
      u.uTime.value = m.time || 0;
    },
    setEnv(key, u) { applySkyParams(u, K[key].sky); u.uSunPos.value.copy(sunDir(K[key].az, K[key].el)); },
  };
}
