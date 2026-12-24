import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  createElement, Landmark, Umbrella, Mountain, CalendarHeart, UtensilsCrossed, Coffee, IceCreamCone, CookingPot, Store, Pill, Banknote,
  Ship, Hamburger, ShoppingBag, Hospital, Fuel, Clock3, Navigation, Star, LoaderCircle, LocateFixed, Phone, Ticket, Siren, Mail, WashingMachine,
} from 'lucide';
import { CURATED, CATEGORIES, GROUPS, RLD } from '../data/curated.js';
import OSM from '../data/osm-places.json';
import { distanceKm, formatKm, directionsUrl, placeUrl } from './geo.js';
import { gsap, reducedMotion, scrollToTarget } from './motion.js';
import { SPOTS } from '../data/guide.js';
import { initChipbar } from './chipbar.js';
import { initInfotip } from './infotip.js';

const NODES = {
  landmark: Landmark, umbrella: Umbrella, mountain: Mountain, 'calendar-heart': CalendarHeart, 'utensils-crossed': UtensilsCrossed,
  coffee: Coffee, 'ice-cream-cone': IceCreamCone, 'cooking-pot': CookingPot, store: Store, pill: Pill, banknote: Banknote, ship: Ship,
  hamburger: Hamburger, 'shopping-bag': ShoppingBag, hospital: Hospital, fuel: Fuel, clock: Clock3, navigation: Navigation, star: Star,
  loader: LoaderCircle, locate: LocateFixed, phone: Phone, ticket: Ticket, siren: Siren, mail: Mail, 'washing-machine': WashingMachine,
};
const svgCache = {};
const svg = (name) => {
  if (!svgCache[name]) {
    const el = createElement(NODES[name]);
    el.setAttribute('aria-hidden', 'true');
    svgCache[name] = el.outerHTML;
  }
  return svgCache[name];
};
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ISLAND = [[9.105, 123.44], [9.312, 123.73]];
const FAR_KM = 50;
const NOTES = {
  explore: 'Places marked RLD pick are the team’s favorites.',
  eat: 'Food listings come from OpenStreetMap. RLD’s own food picks are coming soon.',
  essentials: 'Siquijor has no big malls. These are the larger stores, plus banks, pharmacies, clinics, ports, and gas stations.',
};

const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const curatedKeys = CURATED.map((p) => norm(p.name));
export const PLACES = [
  ...CURATED.map((p) => ({ ...p, source: 'rld' })),
  ...OSM.filter((p) => !curatedKeys.some((k) => k.includes(norm(p.name)) || norm(p.name).includes(k))).map((p) => ({ ...p, source: 'osm' })),
];
const BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
const PHOTOS = Object.fromEntries(SPOTS.filter((s) => s.photo).map((s) => [s.map, s.photo]));
const groupOf = (p) => CAT[p.cats[0]].group;

export function initExplorer(lenis) {
  const root = document.querySelector('.explorer');
  if (!root) return null;
  const $ = (s) => root.querySelector(s);
  const groupsEl = $('[data-groups]');
  const chipsEl = $('[data-chips]');
  const searchEl = $('[data-search]');
  const listEl = $('[data-places]');
  const countEl = $('[data-count]');
  const noteEl = $('[data-note]');
  const tipEl = $('[data-infotip]');
  const tip = initInfotip(tipEl, { autoShowOn: root });
  const statusEl = $('[data-origin-status]');
  const originBtns = [...root.querySelectorAll('[data-origin]')];
  const hintEl = $('[data-map-hint]');
  const pickHint = $('[data-pick-hint]');
  const mobile = window.matchMedia('(max-width: 960px)');

  const state = { group: 'explore', cat: null, query: '', origin: { ...RLD, kind: 'rld' }, selected: null };

  /* ---------- Map ---------- */
  const map = L.map($('#map'), { zoomControl: false, scrollWheelZoom: false, minZoom: 10, maxZoom: 18, zoomSnap: 0.25, maxBounds: [[8.95, 123.25], [9.48, 123.92]] });
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  map.fitBounds(ISLAND, { padding: [16, 16] });
  map.on('click focus', () => {
    map.scrollWheelZoom.enable();
    hintEl.hidden = true;
  });
  map.on('mouseout', () => map.scrollWheelZoom.disable());
  if (window.matchMedia('(pointer: coarse)').matches) hintEl.hidden = true;
  root.querySelector('[data-map-reset]').addEventListener('click', () => {
    map.closePopup();
    map.flyToBounds(ISLAND, { padding: [16, 16], duration: reducedMotion ? 0 : 0.9 });
  });

  const home = L.marker([RLD.lat, RLD.lng], {
    zIndexOffset: 1000,
    keyboard: true,
    title: 'RLD Resort',
    icon: L.divIcon({ className: 'pin-home', html: '<span class="pin-home__ring"></span><img src="images/Resort-main-logo.jpg" alt="" />', iconSize: [48, 48], iconAnchor: [24, 24] }),
  })
    .addTo(map)
    .bindPopup('<div class="pop"><h3>RLD Resort</h3><p class="pop__meta">Your home base in Polangyuta, Siquijor</p><div class="pop__actions"><a class="btn btn--sea btn--sm" href="index.html#inquire">Check availability</a></div></div>');

  let meMarker = null;
  const markers = {};
  PLACES.forEach((p) => {
    if (p.lat == null) return;
    const c = CAT[p.cats[0]];
    const m = L.marker([p.lat, p.lng], {
      title: p.name,
      riseOnHover: true,
      icon: L.divIcon({
        className: `pin${p.pick ? ' pin--pick' : ''}`,
        html: `<span class="pin__dot" style="--c:${c.color}">${svg(c.icon)}</span>${p.pick ? `<span class="pin__star">${svg('star')}</span>` : ''}`,
        iconSize: p.pick ? [40, 40] : [32, 32],
        iconAnchor: p.pick ? [20, 20] : [16, 16],
        popupAnchor: [0, -14],
      }),
    });
    m.bindPopup(() => popupHtml(p), { minWidth: 230, maxWidth: 280, autoPanPaddingTopLeft: [20, 70], autoPanPaddingBottomRight: [20, 40] });
    m.on('popupopen', (ev) => {
      mark(p.id);
      // Re-fit once the photo is in, so the whole popup pans into view.
      const img = ev.popup.getElement()?.querySelector('.pop__photo img');
      if (img && !img.complete) img.addEventListener('load', () => ev.popup.isOpen() && ev.popup.update(), { once: true });
      else requestAnimationFrame(() => ev.popup.isOpen() && ev.popup.update());
    });
    m.on('popupclose', () => state.selected === p.id && clearSelection());
    markers[p.id] = m;
  });

  /* ---------- Helpers ---------- */
  const fromLabel = () => (state.origin.kind === 'me' ? 'you' : 'RLD');
  const dist = (p) => (p.lat == null ? Infinity : distanceKm(state.origin, p));
  const metaLine = (p) => {
    const d = dist(p);
    const town = p.near ? `near ${p.town}` : p.town;
    return [CAT[p.cats[0]].one, town, Number.isFinite(d) ? `${formatKm(d)} from ${fromLabel()}` : null].filter(Boolean).join(' · ');
  };

  function popupHtml(p) {
    const actions = p.lat == null ? '' : `<div class="pop__actions">
      <a class="btn btn--sea btn--sm" href="${directionsUrl(state.origin, p)}" target="_blank" rel="noopener">${svg('navigation')} Directions</a>
      <a class="pop__link" href="${placeUrl(p)}" target="_blank" rel="noopener">Open in Google Maps</a></div>`;
    const ph = PHOTOS[p.id];
    const photo = ph
      ? `<figure class="pop__photo"><img src="images/guide/${ph.src}-480.webp" alt="${esc(ph.alt)}" width="480" height="360" decoding="async" /><figcaption>Photo: <a href="${ph.credit.page}" target="_blank" rel="noopener">${esc(ph.credit.author)}</a>, ${esc(ph.credit.license)}</figcaption></figure>`
      : '';
    return `<div class="pop${ph ? ' pop--photo' : ''}">${photo}
      <h3>${esc(p.name)}${p.pick ? ' <em class="badge">RLD pick</em>' : ''}</h3>
      <p class="pop__meta">${esc(metaLine(p))}</p>
      ${p.desc ? `<p class="pop__desc">${esc(p.desc)}</p>` : ''}
      ${p.time ? `<p class="pop__time">${svg('clock')} Best: ${esc(p.time)}</p>` : ''}
      ${p.fee ? `<p class="pop__time">${svg('ticket')} Entrance: ${esc(p.fee)}</p>` : ''}
      ${p.phone ? `<p class="pop__time">${svg('phone')} <a href="tel:${esc(p.phone.replace(/\s/g, ''))}">${esc(p.phone)}</a></p>` : ''}
      ${actions}</div>`;
  }

  function visible() {
    const q = norm(state.query);
    return PLACES.filter((p) => {
      const inScope = state.cat ? p.cats.includes(state.cat) : p.cats.some((c) => CAT[c].group === state.group);
      if (!inScope) return false;
      return !q || norm(`${p.name} ${p.town} ${p.desc || ''}`).includes(q);
    }).sort((a, b) => dist(a) - dist(b) || (b.pick ? 1 : 0) - (a.pick ? 1 : 0));
  }

  /* ---------- Rendering ---------- */
  function renderGroups() {
    groupsEl.innerHTML = GROUPS.map((g) => `<button type="button" role="tab" aria-selected="${g.id === state.group}" data-group="${g.id}">${g.label}</button>`).join('');
  }

  function renderChips() {
    const cats = CATEGORIES.filter((c) => c.group === state.group);
    const count = (id) => PLACES.filter((p) => p.cats.includes(id)).length;
    chipsEl.innerHTML = [`<button type="button" class="chip" aria-pressed="${!state.cat}" data-cat="">All</button>`]
      .concat(cats.map((c) => `<button type="button" class="chip" aria-pressed="${state.cat === c.id}" data-cat="${c.id}" style="--c:${c.color}">${svg(c.icon)}${c.label}<span>${count(c.id)}</span></button>`))
      .join('');
  }

  let shown = [];
  function renderList() {
    shown = visible();
    const label = state.cat ? CAT[state.cat].label : GROUPS.find((g) => g.id === state.group).label;
    countEl.textContent = shown.length ? `${shown.length} ${shown.length === 1 ? 'place' : 'places'} in ${label}, nearest to ${state.origin.kind === 'me' ? 'you' : 'RLD Resort'} first` : '';
    noteEl.textContent = NOTES[state.group] || '';
    tipEl.hidden = !NOTES[state.group];
    if (!shown.length) {
      listEl.innerHTML = `<li class="places__empty"><strong>No places match “${esc(state.query)}”.</strong><span>Try another word, or switch categories above.</span></li>`;
    } else {
      listEl.innerHTML = shown
        .map((p) => {
          const c = CAT[p.cats[0]];
          return `<li class="place${state.selected === p.id ? ' is-active' : ''}" data-id="${p.id}" style="--c:${c.color}">
          <button class="place__main" type="button" data-select="${p.id}" aria-label="${esc(p.name)}, show on map">
            <span class="place__icon">${svg(c.icon)}</span>
            <span class="place__body">
              <span class="place__name">${esc(p.name)}${p.pick ? '<em class="badge">RLD pick</em>' : ''}</span>
              <span class="place__meta">${esc(metaLine(p))}</span>
              ${p.desc ? `<span class="place__desc">${esc(p.desc)}</span>` : ''}
              ${p.time || p.fee ? `<span class="place__tags">${p.time ? `<span class="place__time">${svg('clock')} ${esc(p.time)}</span>` : ''}${p.fee ? `<span class="place__time place__fee">${svg('ticket')} ${esc(p.fee)}</span>` : ''}</span>` : ''}
            </span>
          </button>
          ${p.lat != null ? `<a class="place__go" href="${directionsUrl(state.origin, p)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(p.name)} in Google Maps">${svg('navigation')}<span>Directions</span></a>` : ''}
        </li>`;
        })
        .join('');
    }
    // Sync markers with the list.
    const ids = new Set(shown.map((p) => p.id));
    Object.entries(markers).forEach(([id, m]) => {
      const on = ids.has(id) || id === state.selected;
      if (on && !map.hasLayer(m)) m.addTo(map);
      if (!on && map.hasLayer(m)) m.remove();
    });
    if (!reducedMotion) gsap.fromTo(listEl.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out', stagger: { each: 0.025, amount: 0.35 } });
  }

  function render() {
    renderGroups();
    renderChips();
    renderList();
  }

  function mark(id) {
    state.selected = id;
    listEl.querySelectorAll('.place').forEach((li) => li.classList.toggle('is-active', li.dataset.id === id));
    Object.entries(markers).forEach(([mid, m]) => {
      m.getElement()?.classList.toggle('is-active', mid === id);
      m.setZIndexOffset(mid === id ? 2000 : 0);
    });
    history.replaceState(null, '', `#${id}`);
  }

  function clearSelection() {
    if (!state.selected) return;
    const m = markers[state.selected];
    state.selected = null;
    listEl.querySelectorAll('.place.is-active').forEach((li) => li.classList.remove('is-active'));
    Object.values(markers).forEach((mk) => {
      mk.getElement()?.classList.remove('is-active');
      mk.setZIndexOffset(0);
    });
    if (m?.isPopupOpen()) m.closePopup();
    history.replaceState(null, '', location.pathname + location.search);
  }

  function select(id, { fly = true, revealMap = false } = {}) {
    const p = BY_ID[id];
    if (!p) return;
    if (!shown.includes(p)) {
      state.group = groupOf(p);
      state.cat = null;
      state.query = '';
      searchEl.value = '';
      render();
    }
    mark(id);
    const li = listEl.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (li && !mobile.matches) li.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    if (p.lat == null) return;
    if (revealMap && mobile.matches) scrollToTarget(lenis, '.explorer__map');
    const m = markers[id];
    if (!map.hasLayer(m)) m.addTo(map);
    if (fly) map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 15), { duration: reducedMotion ? 0 : 0.8 });
    setTimeout(() => m.openPopup(), fly && !reducedMotion ? 820 : 0);
  }

  /* ---------- Origin: RLD or the visitor's location ---------- */
  function setOrigin(origin, message = '') {
    state.origin = origin;
    originBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.origin === origin.kind)));
    statusEl.innerHTML = message;
    renderList();
    const open = state.selected && markers[state.selected];
    if (open?.isPopupOpen()) open.setPopupContent(popupHtml(BY_ID[state.selected]));
  }

  function locate({ quiet = false } = {}) {
    if (!('geolocation' in navigator) || !window.isSecureContext) {
      if (!quiet) setOrigin({ ...RLD, kind: 'rld' }, 'Your browser can’t share location here, so directions start from RLD Resort.');
      return;
    }
    if (!quiet) statusEl.innerHTML = `${svg('loader')} Finding you…`;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const me = { lat: pos.coords.latitude, lng: pos.coords.longitude, kind: 'me' };
        const far = distanceKm(RLD, me) > FAR_KM;
        if (!meMarker) {
          meMarker = L.marker([me.lat, me.lng], { zIndexOffset: 900, title: 'You are here', icon: L.divIcon({ className: 'pin-me', html: '<span></span>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
        } else meMarker.setLatLng([me.lat, me.lng]);
        setOrigin(me, far ? 'You’re not on Siquijor yet, so distances are long. Directions will start from where you are.' : 'Using your location. Distances and directions start from where you are.');
        if (!far && !quiet) map.flyTo([me.lat, me.lng], 14, { duration: reducedMotion ? 0 : 0.8 });
      },
      (err) => {
        const msg = err.code === err.PERMISSION_DENIED ? 'Location is blocked in your browser settings, so directions start from RLD Resort.' : 'We couldn’t get your location, so directions start from RLD Resort.';
        if (!quiet) setOrigin({ ...RLD, kind: 'rld' }, msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  originBtns.forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.origin === 'me') locate();
      else setOrigin({ ...RLD, kind: 'rld' }, 'Directions start from RLD Resort.');
    }),
  );
  navigator.permissions?.query({ name: 'geolocation' }).then((p) => p.state === 'granted' && locate({ quiet: true })).catch(() => {});

  /* ---------- Events ---------- */
  groupsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-group]');
    if (!b || b.dataset.group === state.group) return;
    clearSelection();
    state.group = b.dataset.group;
    state.cat = null;
    render();
    tip.flash();
  });
  groupsEl.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = GROUPS.findIndex((g) => g.id === state.group);
    clearSelection();
    state.group = GROUPS[(i + (e.key === 'ArrowRight' ? 1 : GROUPS.length - 1)) % GROUPS.length].id;
    state.cat = null;
    render();
    tip.flash();
    groupsEl.querySelector('[aria-selected="true"]').focus();
  });
  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    clearSelection();
    state.cat = b.dataset.cat || null;
    renderChips();
    renderList();
  });
  let t;
  searchEl.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      state.query = searchEl.value.trim();
      clearSelection();
      renderList();
    }, 120);
  });
  listEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-select]');
    if (!b) return;
    if (b.dataset.select === state.selected) clearSelection();
    else select(b.dataset.select, { revealMap: true });
  });

  render();
  initChipbar(chipsEl.closest('[data-chipbar]'));
  requestAnimationFrame(() => map.invalidateSize());
  const fromHash = decodeURIComponent(location.hash.slice(1));
  if (BY_ID[fromHash]) {
    setTimeout(() => {
      scrollToTarget(lenis, '#explorer');
      select(fromHash);
    }, 300);
  }

  /* ---------- Pin picking for suggestions ---------- */
  let pickPin = null;
  function startPick(onPick) {
    pickHint.hidden = false;
    root.classList.add('is-picking');
    scrollToTarget(lenis, mobile.matches ? '.explorer__map' : '#explorer');
    map.once('click', (e) => {
      pickHint.hidden = true;
      root.classList.remove('is-picking');
      const icon = L.divIcon({ className: 'pin-new', html: '<span></span>', iconSize: [28, 28], iconAnchor: [14, 28] });
      if (pickPin) pickPin.setLatLng(e.latlng);
      else {
        pickPin = L.marker(e.latlng, { draggable: true, icon, title: 'Your suggested spot' }).addTo(map);
        pickPin.on('dragend', () => onPick(pickPin.getLatLng()));
      }
      onPick(e.latlng);
    });
  }
  function clearPick() {
    pickPin?.remove();
    pickPin = null;
  }

  const focus = (id) => {
    scrollToTarget(lenis, '#explorer');
    setTimeout(() => select(id), reducedMotion ? 0 : 500);
  };

  return { map, startPick, clearPick, focus, counts: { picks: CURATED.filter((p) => p.pick).length, all: PLACES.length } };
}
