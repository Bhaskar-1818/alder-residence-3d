import { ROOMS } from '../scene/plan.js';

const IC = {
  close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 14.5A8.2 8.2 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5z"/></svg>',
  arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11M9 3.5L13.5 8 9 12.5"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>',
};

// Gallery preview image per room (photoreal renders, copied into /renders at build time)
export const ROOM_IMAGES = {
  bed1: './renders/room-master-bedroom.jpg',
  living: './renders/room-living-room.jpg',
  kitchen: './renders/room-kitchen.jpg',
  dining: './renders/room-dining.jpg',
  bed2: './renders/room-bedroom-2.jpg',
  bed3: './renders/room-bedroom-3.jpg',
  bath1: './renders/room-master-bath.jpg',
  bath2: './renders/room-bath.jpg',
};

const FEATURED = ['bed1', 'living', 'kitchen', 'dining', 'bed2', 'bed3', 'bath1', 'bath2'];

export function formatTime(h) {
  const hh = Math.floor(h) % 24;
  const mm = Math.round((h - Math.floor(h)) * 60);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12}:${String(mm % 60).padStart(2, '0')} ${ampm}`;
}

export function createUI(H) {
  const ui = document.getElementById('ui');
  ui.innerHTML = `
    <header class="top">
      <div class="brand"><b>THE ALDER</b><span>Residence No. 3 · 12 Rosewood Lane</span></div>
      <nav class="pills" id="nav">
        <button data-tab="exterior" class="active">Exterior</button>
        <button data-tab="interior">Interior</button>
        <button data-tab="plan">Plan</button>
        <button data-tab="rooms">Rooms</button>
      </nav>
      <button class="cta" id="cta-book">Book a viewing</button>
    </header>
    <div class="sec-label" id="sec-label"></div>
    <div id="view-chips"></div>
    <div id="hotspots"></div>
    <div id="hs-card" class="hidden"></div>
    <div id="plan-labels"></div>
    <div id="hero" class="hidden">
      <div class="eyebrow">A three-bedroom garden residence · Est. 2026</div>
      <h1>Come home<br/>to <em>golden hour.</em></h1>
      <p>Three bedrooms, two baths and a courtyard built for long evenings — explore every room in 3D, then move the sun to see how it lives.</p>
      <div class="row"><button class="cta" id="hero-explore">Explore the interior</button><button class="ghost" id="hero-rooms">View rooms</button></div>
    </div>
    <div id="timeline">
      <span id="tl-sun">${IC.sun}</span>
      <div id="time-slider"><input id="time-range" type="range" min="6.5" max="23.5" step="0.05" value="18.4" aria-label="Time of day"/><div id="time-pill">6:26 PM</div></div>
      <span id="tl-moon">${IC.moon}</span>
    </div>
    <div class="hint" id="hint">Drag to orbit · scroll to zoom · hover a room number</div>
    <div id="room-card" class="hidden">
      <div class="frame"></div>
      <div class="dial"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="23" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/><path id="dial-arc" d="" fill="none" stroke="#f6e8d2" stroke-width="2.4" stroke-linecap="round"/><circle id="dial-dot" cx="27" cy="4" r="3" fill="#fff6e6"/></svg><div><div class="deg" id="dial-deg">0°</div><div class="sub">of 180° · live view</div></div></div>
      <button class="close" id="room-close" aria-label="Close room view">${IC.close}</button>
      <div class="info"><div class="k" id="room-k">Residence No. 3</div><div class="nm" id="room-nm"></div><div class="bl" id="room-bl"></div><button class="book" id="room-book">${IC.book} Book a viewing</button></div>
      <div class="nav-hint"><i></i> Drag to look around</div>
    </div>
    <div id="gallery" class="hidden"></div>
    <div class="caption">Concept residence · modelled from the floor plan</div>
    <div id="toast" class="hidden"></div>
    <div id="loader"><div class="mk">The <em>Alder</em></div><div class="bar"><i></i></div><div class="st" id="loader-st">Preparing the residence</div></div>
  `;
  return wire(ui, H);
}

function wire(ui, H) {
  const $ = (s) => ui.querySelector(s);
  const api = {};

  // nav
  ui.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', () => H.onNav(b.dataset.tab)));
  $('#cta-book').addEventListener('click', () => H.onBook());
  $('#hero-explore').addEventListener('click', () => H.onNav('interior'));
  $('#hero-rooms').addEventListener('click', () => H.onNav('rooms'));
  $('#room-book').addEventListener('click', () => H.onBook());
  $('#room-close').addEventListener('click', () => H.onRoomClose());

  // timeline
  const range = $('#time-range'), pill = $('#time-pill');
  const syncPill = () => {
    const v = parseFloat(range.value);
    const pct = (v - parseFloat(range.min)) / (parseFloat(range.max) - parseFloat(range.min));
    pill.style.left = `calc(${(pct * 100).toFixed(1)}% + ${(0.5 - pct) * 15}px)`;
    pill.textContent = formatTime(v);
  };
  range.addEventListener('input', () => { syncPill(); H.onTime(parseFloat(range.value)); });
  api.setTime = (v) => { range.value = String(v); syncPill(); };
  syncPill();

  // toast
  let toastT = null;
  api.toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.add('hidden'), 2400);
  };

  // loader
  api.loaderStep = (msg) => { const s = $('#loader-st'); if (s) s.textContent = msg; };
  api.loaderDone = () => {
    const l = $('#loader');
    l.classList.add('hidden');
    setTimeout(() => l.remove(), 900);
  };

  // header visibility & section label
  api.setChrome = ({ header = true, timeline = true, caption = true, hint = false, hero = false } = {}) => {
    ui.querySelector('header.top').classList.toggle('hidden', !header);
    $('#timeline').classList.toggle('hidden', !timeline);
    const cap = ui.querySelector('.caption'); if (cap) cap.classList.toggle('hidden', !caption);
    $('#hint').classList.toggle('hidden', !hint);
    $('#hero').classList.toggle('hidden', !hero);
  };
  api.setActiveNav = (tab) => ui.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  api.setSectionLabel = (title, sub) => {
    const el = $('#sec-label');
    if (!title) { el.innerHTML = ''; return; }
    el.innerHTML = `<b>${title}</b><span>${sub || ''}</span>`;
  };
  api.setChips = (chips, activeId, onPick) => {
    const el = $('#view-chips');
    el.innerHTML = chips.map((c) => `<button class="chip ${c.id === activeId ? 'active' : ''}" data-id="${c.id}">${c.label}</button>`).join('');
    el.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.id)));
    el.classList.toggle('hidden', chips.length === 0);
  };

  // ---------- hotspots ----------
  const hsWrap = $('#hotspots'), card = $('#hs-card');
  const hsEls = {};
  for (const r of ROOMS) {
    const b = document.createElement('button');
    b.className = 'hs dim';
    b.textContent = r.no;
    b.dataset.id = r.id;
    b.addEventListener('pointerenter', () => { api.showCard(r, b); H.onHotspotHover(r.id, true); });
    b.addEventListener('pointerleave', () => { api.hideCard(); H.onHotspotHover(r.id, false); });
    b.addEventListener('click', (e) => { e.stopPropagation(); H.onHotspotClick(r.id); });
    hsWrap.appendChild(b);
    hsEls[r.id] = b;
  }
  api.hotspots = hsEls;
  api.showCard = (r, el) => {
    const rect = el.getBoundingClientRect();
    card.innerHTML = `<div class="no">${r.no} · ${String(r.use).toUpperCase()}</div><div class="nm">${r.name}</div><div class="bl">${r.blurb || 'A quiet corner of the house'}</div><div class="cta2"><span>Click to step inside</span><span>180° view →</span></div>`;
    let left = rect.right + 14, top = rect.top + rect.height / 2;
    const cw = 300, ch = 150;
    if (left + cw > window.innerWidth - 20) { left = rect.left - cw - 14; card.style.transform = 'translate(-100%, -50%)'; }
    else card.style.transform = 'translate(0, -50%)';
    top = Math.max(ch / 2 + 12, Math.min(window.innerHeight - ch / 2 - 12, top));
    card.style.left = left + 'px';
    card.style.top = top + 'px';
    card.classList.remove('hidden');
  };
  api.hideCard = () => card.classList.add('hidden');
  return api;
}

export function wireExtras(api, H) {
  const ui = document.getElementById('ui');
  const $ = (s) => ui.querySelector(s);

  // ---------- room card ----------
  api.showRoomCard = (room) => {
    $('#room-k').textContent = `The Alder · Residence No. 3 · Room ${room.no}`;
    const parts = room.name.split(' ');
    $('#room-nm').innerHTML = parts.length > 1 ? `${parts.slice(0, -1).join(' ')} <em>${parts[parts.length - 1]}</em>` : `<em>${room.name}</em>`;
    $('#room-bl').textContent = room.blurb || '';
    $('#room-card').classList.remove('hidden');
  };
  api.hideRoomCard = () => $('#room-card').classList.add('hidden');
  api.updateDial = (deg) => {
    const a = Math.max(0, Math.min(180, deg));
    const rad = (a - 90) * Math.PI / 180;
    const r = 23, cx = 27, cy = 27;
    const sx = cx, sy = cy - r, ex = cx + Math.cos(rad) * r, ey = cy + Math.sin(rad) * r;
    const large = a > 180 ? 1 : 0;
    $('#dial-arc').setAttribute('d', `M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`);
    $('#dial-dot').setAttribute('cx', ex.toFixed(2));
    $('#dial-dot').setAttribute('cy', ey.toFixed(2));
    $('#dial-deg').textContent = `${Math.round(a)}°`;
  };
  api.updateDial(0);

  // ---------- gallery ----------
  api.openGallery = () => {
    const g = $('#gallery');
    g.innerHTML = `<button class="close-g" aria-label="Close">${IC.close}</button><h2>Every room, rendered.</h2><div class="sub">Photoreal stills from the 3D residence — click one to step inside.</div><div class="grid">${FEATURED.map((id) => {
      const r = ROOMS.find((x) => x.id === id);
      return `<div class="card" data-id="${id}"><img decoding="async" src="${ROOM_IMAGES[id]}" alt="${r.name}" onerror="this.parentElement.classList.add('noimg')"/><div class="no">${r.no}</div><div class="meta"><b>${r.name}</b><span>${r.blurb || ''}</span></div></div>`;
    }).join('')}</div>`;
    g.classList.remove('hidden');
    g.querySelector('.close-g').addEventListener('click', () => { api.closeGallery(); if (H.onGalleryClose) H.onGalleryClose(); });
    g.querySelectorAll('.card').forEach((c) => c.addEventListener('click', () => { api.closeGallery(); H.onGalleryPick(c.dataset.id); }));
  };
  api.closeGallery = () => $('#gallery').classList.add('hidden');

  // ---------- plan labels ----------
  api.setPlanLabels = (visible) => {
    const el = $('#plan-labels');
    el.classList.toggle('hidden', !visible);
    if (visible && !el.children.length) {
      for (const r of ROOMS) {
        const d = document.createElement('div');
        d.className = 'pl';
        d.dataset.id = r.id;
        d.innerHTML = `<b>${r.name}</b><span>${r.no}</span>`;
        el.appendChild(d);
      }
    }
  };
  return api;
}
