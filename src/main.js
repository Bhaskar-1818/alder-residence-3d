import './styles.css';
import './ui-top.css';
import './ui-dollhouse.css';
import './ui-timeline.css';
import './ui-room.css';
import './ui-overlay.css';
import './ui-load.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createStage } from './viewer/stage.js';
import { VIEWS, ROOM_CAMS, pv, applyView } from './viewer/cameras.js';
import { buildWorld } from './scene/world.js';
import { Atmosphere } from './scene/atmosphere.js';
import { ROOMS, roomById } from './scene/plan.js';
import { createUI, wireExtras } from './app/ui.js';
import { openBooking } from './app/booking.js';

const canvas = document.getElementById('gl');
const stage = createStage(canvas);
const { renderer, scene, camera, composer } = stage;
window.__app = { ready: false, stage };

const S = {
  tab: 'exterior', mode: 'exterior', room: null, time: 19.1,
  tween: null, view: { ...VIEWS.hero },
  yaw: 0, pitch: 0, yaw0: 0, pitch0: 0,
};
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 3.5;
controls.maxDistance = 55;
controls.maxPolarAngle = Math.PI * 0.495;
controls.enablePan = true;
controls.screenSpacePanning = false;
controls.enabled = false;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function flyTo(view, dur = 1.15, onDone) {
  const to = { pos: pv(view.pos), look: pv(view.look), fov: view.fov, up: new THREE.Vector3(...(view.up || [0, 1, 0])) };
  const from = { pos: camera.position.clone(), look: controls.target.clone(), fov: camera.fov, up: camera.up.clone() };
  S.tween = { from, to, t: 0, dur, onDone };
  controls.enabled = false;
}

function setOrbit(enabled) {
  controls.enabled = enabled;
  if (enabled) {
    controls.target.copy(pv(S.view.look));
    controls.update();
  }
}

async function boot() {
  const setLoader = (m) => { const e = document.getElementById('loader-st'); if (e) e.textContent = m; };
  setLoader('Laying oak & stone');
  const world = await buildWorld();
  scene.add(world.root);
  world.shell.ceiling.visible = false;
  world.root.traverse((o) => { if (o.isMesh) { o.frustumCulled = true; } });
  setLoader('Setting the light');
  const atmo = new Atmosphere(scene, renderer);
  await atmo.init();
  atmo.setTime(S.time);
  atmo.setMode('exterior', null);
  window.__app = { ready: true, stage, world, atmo, S };
  startApp(world, atmo);
}

function startApp(world, atmo) {
  const rooms = ROOMS;
  const ui = wireExtras(createUI({
    onNav: (tab) => onNav(tab),
    onBook: () => openBooking(ui),
    onTime: (v) => { S.time = v; atmo.setTime(v); markDirty(); },
    onRoomClose: () => closeRoom(),
    onHotspotHover: () => {},
    onHotspotClick: (id) => openRoom(id),
    onGalleryPick: (id) => openRoom(id, true),
    onGalleryClose: () => ui.setActiveNav(S.mode === 'exterior' ? 'exterior' : S.mode === 'plan' ? 'plan' : 'interior'),
  }), {
    onGalleryPick: (id) => openRoom(id, true),
    onGalleryClose: () => ui.setActiveNav(S.mode === 'exterior' ? 'exterior' : S.mode === 'plan' ? 'plan' : 'interior'),
  });
  window.__ui = ui;

  const DH_CHIPS = [
    { id: 'dollhouse', label: 'South' }, { id: 'dollhouseW', label: 'West' }, { id: 'dollhouseN', label: 'North' }, { id: 'top', label: 'Top' },
  ];
  const EXT_CHIPS = [
    { id: 'hero', label: 'Golden hour' }, { id: 'deck', label: 'Courtyard' }, { id: 'exteriorBack', label: 'Rear garden' },
  ];

  function onNav(tab) {
    if (S.mode === 'room') closeRoom(true);
    if (tab === 'rooms') { ui.setActiveNav('rooms'); ui.openGallery(); return; }
    ui.setActiveNav(tab);
    if (tab === 'exterior') setMode('exterior', 'hero');
    if (tab === 'interior') setMode('dollhouse', 'dollhouse');
    if (tab === 'plan') setMode('plan', 'plan');
  }

  function setHotspots(on) {
    for (const b of Object.values(ui.hotspots)) b.classList.toggle('dim', !on);
    S.hotspots = on;
    if (!on) ui.hideCard();
  }

  // Lift the lid for the cutaway and plan; close it for exterior and interior room views.
  function applyLid() {
    const closed = S.mode === 'exterior' || S.mode === 'room';
    if (world.roof) world.roof.visible = closed;
    if (world.ceiling) world.ceiling.visible = closed;
    renderer.shadowMap.needsUpdate = true;
  }

  function setMode(mode, viewKey) {
    S.mode = mode; S.room = null;
    applyLid();
    ui.hideRoomCard(); ui.hideCard(); ui.setPlanLabels(false); setHotspots(false);
    if (mode === 'exterior') {
      atmo.setMode('exterior');
      ui.setChrome({ header: true, timeline: true, caption: true, hint: false, hero: true });
      ui.setSectionLabel('', '');
      goView(viewKey || 'hero', true);
    } else {
      atmo.setMode('cutaway');
      const plan = mode === 'plan';
      ui.setChrome({ header: true, timeline: true, caption: true, hint: !plan, hero: false });
      ui.setSectionLabel(plan ? 'Floor plan' : 'The residence', plan ? '12 Rosewood Lane · 127 m²' : 'Three bedrooms · two baths · courtyard');
      goView(viewKey || (plan ? 'plan' : 'dollhouse'), true);
    }
    ui.setActiveNav(mode === 'exterior' ? 'exterior' : mode === 'plan' ? 'plan' : 'interior');
  }

  function goView(id, instant) {
    const v = VIEWS[id];
    S.view = v; S.viewKey = id;
    const plan = S.mode === 'plan';
    const flat = id === 'top' || id === 'plan';
    const chips = S.mode === 'exterior' ? EXT_CHIPS : DH_CHIPS;
    ui.setChips(chips, id, (k) => goView(k));
    ui.setPlanLabels(flat && plan);
    setHotspots(!flat && S.mode !== 'exterior');
    // the hero headline belongs to the Golden hour frame only; close-up exterior chips get a clean view
    if (S.mode === 'exterior') {
      const heroEl = document.getElementById('hero');
      if (heroEl) heroEl.classList.toggle('hidden', id !== 'hero');
    }
    controls.enableRotate = !flat;
    controls.enablePan = !flat;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI * 0.492;
    if (instant) {
      S.tween = null;
      applyView(camera, v);
      controls.target.copy(pv(v.look));
      controls.enabled = true;
      controls.update();
    } else {
      flyTo(v, 1.25, () => { setOrbit(true); });
    }
  }

  function openRoom(id) {
    const r = roomById(id);
    const cam = ROOM_CAMS[id];
    if (!r || !cam) return;
    if (S.mode !== 'room') S.roomReturn = { mode: S.mode, view: S.viewKey || (S.mode === 'plan' ? 'plan' : S.mode === 'exterior' ? 'hero' : 'dollhouse') };
    S.mode = 'room'; S.room = id; S.view = cam;
    S.yaw = 0; S.pitch = 0; S.roomBase = null;
    ui.closeGallery(); ui.hideCard(); setHotspots(false); ui.setPlanLabels(false);
    atmo.setMode('room', id);
    ui.setChrome({ header: true, timeline: true, caption: false, hint: false, hero: false });
    ui.setSectionLabel('', '');
    ui.setChips([], '', () => {});
    ui.showRoomCard(r);
    ui.updateDial(0);
    controls.enabled = false;
    flyTo(cam, 1.05, () => { controls.enabled = false; });
  }

  function closeRoom(silent) {
    if (S.mode !== 'room') return;
    ui.hideRoomCard();
    const ret = S.roomReturn || { mode: 'dollhouse', view: 'dollhouse' };
    S.room = null;
    if (silent) { setMode(ret.mode, ret.view); return; }
    setMode(ret.mode, ret.view);
  }

  // ----- room look-around (drag) -----
  let dragging = false, lx = 0, ly = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  canvas.addEventListener('pointerdown', (e) => {
    if (S.mode !== 'room' || S.tween) return;
    dragging = true; lx = e.clientX; ly = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    S.yaw = clamp(S.yaw - (e.clientX - lx) * 0.0042, -1.45, 1.45);
    S.pitch = clamp(S.pitch + (e.clientY - ly) * 0.003, -0.5, 0.55);
    lx = e.clientX; ly = e.clientY;
    ui.updateDial(Math.abs(S.yaw) * 180 / Math.PI);
    markDirty();
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  const _v = new THREE.Vector3();
  function updateHotspots() {
    const w = window.innerWidth, h = window.innerHeight;
    if (S.hotspots) {
      for (const r of rooms) {
        const el = ui.hotspots[r.id];
        _v.set(r.label[0], 0.07, -r.label[1]).project(camera);
        el.style.left = ((_v.x * 0.5 + 0.5) * w).toFixed(1) + 'px';
        el.style.top = ((-_v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
        el.style.display = _v.z < 1 ? '' : 'none';
      }
    }
    if (S.mode === 'plan') {
      document.querySelectorAll('#plan-labels .pl').forEach((el) => {
        const r = roomById(el.dataset.id);
        _v.set(r.label[0], 0.07, -r.label[1]).project(camera);
        el.style.left = ((_v.x * 0.5 + 0.5) * w).toFixed(1) + 'px';
        el.style.top = ((-_v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
      });
    }
  }

  let last = performance.now();
  let needsRender = 6;
  const markDirty = () => { needsRender = Math.max(needsRender, 2); };
  controls.addEventListener('change', markDirty);
  S.markDirty = markDirty;
  const _look = new THREE.Vector3();
  function frame(now) {
    const elapsed = (now - last) / 1000;
    const dt = Math.min(0.05, elapsed);
    last = now;
    if (atmo && atmo.tick) atmo.tick(dt);
    if (S.tween) {
      markDirty();
      const tw = S.tween;
      // real elapsed time (capped) so camera flights still finish on slow machines
      tw.t += Math.min(0.25, elapsed) / tw.dur;
      const k = ease(Math.min(1, tw.t));
      camera.position.lerpVectors(tw.from.pos, tw.to.pos, k);
      _look.lerpVectors(tw.from.look, tw.to.look, k);
      camera.up.copy(tw.from.up).lerp(tw.to.up, k).normalize();
      camera.fov = tw.from.fov + (tw.to.fov - tw.from.fov) * k;
      camera.updateProjectionMatrix();
      camera.lookAt(_look);
      if (tw.t >= 1) { S.tween = null; applyLid(); if (tw.onDone) tw.onDone(); }
    } else if (S.mode === 'room' && S.room) {
      const c0 = ROOM_CAMS[S.room];
      if (!S.roomBase) S.roomBase = { pos: pv(c0.pos), look: pv(c0.look) };
      const dir = S.roomBase.look.clone().sub(S.roomBase.pos);
      const sph = new THREE.Spherical().setFromVector3(dir);
      sph.theta += S.yaw;
      sph.phi = clamp(sph.phi - S.pitch, 0.4, Math.PI - 0.4);
      const tgt = new THREE.Vector3().setFromSpherical(sph).add(S.roomBase.pos);
      camera.position.copy(S.roomBase.pos);
      camera.up.set(0, 1, 0);
      camera.lookAt(tgt);
    } else if (controls.enabled) {
      controls.update();
    }
    updateHotspots();
    if (needsRender > 0) {
      composer.render();
      needsRender--;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__actions = {
    onNav, setMode, goView, openRoom, closeRoom, render: () => { needsRender = 4; },
    setTime: (v) => { S.time = v; atmo.setTime(v); ui.setTime(v); markDirty(); },
  };
  // Escape closes the room card or the gallery (the booking modal handles its own Escape).
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (S.mode === 'room') { closeRoom(); return; }
    const g = document.getElementById('gallery');
    if (g && !g.classList.contains('hidden')) {
      ui.closeGallery();
      ui.setActiveNav(S.mode === 'exterior' ? 'exterior' : S.mode === 'plan' ? 'plan' : 'interior');
    }
  });
  if (ui.setTime) ui.setTime(S.time);
  setMode('exterior', 'hero');
  setTimeout(() => ui.loaderDone(), 300);
}

boot().catch((e) => {
  console.error(e);
  const s = document.getElementById('loader-st');
  if (s) s.textContent = 'Failed to load: ' + (e && e.message ? e.message : e);
});

