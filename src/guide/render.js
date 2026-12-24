// Renders the Island Guide's content sections to static HTML at build time (see vite.config.js), so they show up
// instantly, even on slow connections and before any JS runs. guide-content.js adds the interactivity on top.
// Runs in Node, so no DOM here: icons are built from lucide's icon nodes as strings.
import {
  Landmark, UtensilsCrossed, Mountain, Umbrella, Plane, Droplets, Church, Fish, Ship, TreePalm, Bike, Car, Users, Ticket, Receipt,
  Banknote, Sun, ShieldCheck, CloudRain, Zap, CalendarHeart, Navigation, Star, Clock3, MapPin, ArrowUpRight, Compass, Sunrise, LifeBuoy,
  Pill, Hospital, Siren, Store, ShoppingBag, Fuel, Mail, WashingMachine, Coffee, IceCreamCone, CookingPot, Hamburger, Route, BookOpen,
} from 'lucide';
import { AROUND, SPOTS, KINDS, PLANS, GETTING_HERE, GETTING_AROUND, GOOD_TO_KNOW, SOURCES, CHECKED } from '../data/guide.js';
import { CURATED, CATEGORIES, RLD } from '../data/curated.js';
import OSM from '../data/osm-places.json';
import ROUTES from '../data/routes.json';
import { ISLAND_PATH, ISLAND_VIEW, project } from '../data/island-outline.js';
import { distanceKm, formatKm, directionsUrl } from '../modules/geo.js';

const NODES = {
  landmark: Landmark, 'utensils-crossed': UtensilsCrossed, mountain: Mountain, umbrella: Umbrella, plane: Plane, droplets: Droplets,
  church: Church, fish: Fish, ship: Ship, 'tree-palm': TreePalm, bike: Bike, car: Car, users: Users, ticket: Ticket, receipt: Receipt,
  banknote: Banknote, sun: Sun, 'shield-check': ShieldCheck, 'cloud-rain': CloudRain, zap: Zap, 'calendar-heart': CalendarHeart,
  navigation: Navigation, star: Star, clock: Clock3, 'map-pin': MapPin, 'arrow-up-right': ArrowUpRight, compass: Compass, sunrise: Sunrise,
  'life-buoy': LifeBuoy, pill: Pill, hospital: Hospital, siren: Siren, store: Store, 'shopping-bag': ShoppingBag, fuel: Fuel, mail: Mail,
  'washing-machine': WashingMachine, coffee: Coffee, 'ice-cream-cone': IceCreamCone, 'cooking-pot': CookingPot, hamburger: Hamburger,
  route: Route, 'book-open': BookOpen,
};
const attrs = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
/** A lucide icon, drawn from the page's sprite (see sprite()). */
export const icon = (name) =>
  `<svg class="lucide" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-${name}"/></svg>`;

/** One hidden SVG with every icon and the island outline, so the page doesn't repeat them. */
export const sprite = () =>
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(NODES)
    .map(([name, node]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${node.map(([tag, a]) => `<${tag} ${attrs(a)}/>`).join('')}</symbol>`)
    .join('')}<path id="isl-path" d="${ISLAND_PATH}"/></defs></svg>`;

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ext = (href, text, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
const byId = Object.fromEntries(CURATED.map((p) => [p.id, p]));
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const km = (p) => formatKm(distanceKm(RLD, p));
const googleSearch = (name, town) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${town}, Siquijor`)}`;

/* ---------- Around RLD ---------- */
const TAB_COLORS = { essentials: '#0a3d5e', food: '#c2456b', beaches: '#1d86c4', sights: '#a94a29', arrive: '#23774a' };

/** Every tab's places: hand-picked ones plus the closest map places per category, nearest first. */
const AROUND_ITEMS = AROUND.map((tab) => {
  const items = (tab.items || []).map((it) => ({ ...it }));
  for (const [cat, n] of tab.nearest || []) {
    const word = (n) => n.toLowerCase().replace(/^the /, '').split(/[^a-z]+/)[0];
    // Skip map entries that duplicate a hand-picked place (same spot, same name), and anything already listed.
    const near = OSM.filter((p) => p.cats.includes(cat))
      .filter((p) => !(tab.items || []).some((q) => distanceKm(p, q) < 0.15 && word(p.name) === word(q.name)))
      .filter((p) => !items.some((q) => q.name === p.name && distanceKm(p, q) < 0.05))
      .sort((a, b) => distanceKm(RLD, a) - distanceKm(RLD, b))
      .slice(0, n);
    near.forEach((p) => items.push({ name: p.name, lat: p.lat, lng: p.lng, note: `${CAT[cat].one} · ${p.near ? 'near ' : ''}${p.town}`, cat }));
  }
  items.sort((a, b) => distanceKm(RLD, a) - distanceKm(RLD, b));
  return { ...tab, items };
});

export function aroundTabs() {
  return AROUND_ITEMS.map(
    (t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} data-tab="${t.id}" style="--c:${TAB_COLORS[t.id]}">${icon(t.icon)}<span>${esc(t.label)}</span><em>${t.items.length}</em></button>`,
  ).join('');
}

export function aroundPanels() {
  let n = 0;
  return AROUND_ITEMS.map(
    (t, i) => `<section class="npanel" role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}" data-panel="${t.id}"${i ? ' data-inactive' : ''} style="--c:${TAB_COLORS[t.id]}">
      <p class="npanel__blurb">${esc(t.blurb)}</p>
      <ol class="nlist">${t.items
        .map((it) => {
          const glyph = it.cat ? CAT[it.cat].icon : t.icon;
          return `<li><a class="nplace" href="${esc(directionsUrl(RLD, it))}" target="_blank" rel="noopener" data-n="${n++}">
          <span class="nplace__icon">${icon(glyph)}</span>
          <span class="nplace__body"><strong>${esc(it.name)}</strong><small>${esc(it.note)}</small></span>
          <span class="nplace__km">${km(it)}<i>${it.far ? 'across the sea' : 'away'}</i></span>
        </a></li>`;
        })
        .join('')}</ol>
    </section>`,
  ).join('');
}

/** A radar-style map centred on RLD: the real coastline, rings at 2, 5 and 10 km, and the active tab's places. */
export function radar() {
  const R = 250;
  const KM = 11;
  const [rx, ry] = project(RLD);
  const unitsPerKm = project({ lat: RLD.lat - 1 / 110.574, lng: RLD.lng })[1] - ry;
  const k = R / KM / unitsPerKm;
  const at = (p) => {
    const [x, y] = project(p);
    return [(x - rx) * k, (y - ry) * k];
  };
  const rings = [2, 5, 10]
    .map((d) => `<circle class="radar__ring" r="${((d / KM) * R).toFixed(1)}"/><text class="radar__ringlabel" x="${((d / KM) * R * 0.7071 + 6).toFixed(1)}" y="${(-(d / KM) * R * 0.7071 - 6).toFixed(1)}">${d} km</text>`)
    .join('');
  let n = 0;
  const dots = AROUND_ITEMS.flatMap((t) =>
    t.items.map((it) => {
      const i = n++;
      let [x, y] = at(it);
      const far = Math.hypot(x, y) > R - 14;
      if (far) {
        const a = Math.atan2(y, x);
        [x, y] = [Math.cos(a) * (R - 16), Math.sin(a) * (R - 16)];
      }
      const label = `${it.name} · ${km(it)}`;
      const w = Math.round(label.length * 6.6 + 18);
      const tx = x > 40 ? -w - 14 : 14;
      const ty = y < -R + 40 ? 8 : -12;
      const mark = far ? `<path class="radar__arrow" d="M-6 -5L6 0L-6 5Z" transform="rotate(${((Math.atan2(y, x) * 180) / Math.PI).toFixed(0)})"/>` : '<circle r="6.5"/>';
      return `<g class="radar__dot" data-n="${i}" data-tab="${t.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="--c:${TAB_COLORS[t.id]}">${mark}<g class="radar__tip" transform="translate(${tx} ${ty})"><rect width="${w}" height="24" rx="12"/><text x="${w / 2}" y="16.5">${esc(label)}</text></g></g>`;
    }),
  ).join('');
  const t = `scale(${k.toFixed(4)}) translate(${(-rx).toFixed(1)} ${(-ry).toFixed(1)})`;
  return `<svg viewBox="${-R - 24} ${-R - 24} ${(R + 24) * 2} ${(R + 24) * 2}" role="img" aria-label="Map of the places around RLD Resort, with rings at 2, 5 and 10 kilometres">
    <defs><clipPath id="radar-clip"><circle r="${R}"/></clipPath><clipPath id="radar-logo"><circle r="18"/></clipPath></defs>
    <circle class="radar__sea" r="${R}"/>
    <g clip-path="url(#radar-clip)">
      <use href="#isl-path" class="radar__reef" transform="${t}"/>
      <use href="#isl-path" class="radar__land" transform="${t}"/>
      <path class="radar__road" d="${ROUTES.loop.d}" transform="${t}"/>
    </g>
    ${rings}
    <g class="radar__north" transform="translate(0 ${-R - 6})"><path d="M0 -12L7 4L0 0L-7 4Z"/><text y="22">N</text></g>
    ${dots}
    <g class="radar__home"><circle class="radar__pulse" r="22"/><circle r="22"/><image href="images/thumbs/Resort-main-logo.webp" x="-18" y="-18" width="36" height="36" clip-path="url(#radar-logo)"/></g>
  </svg>`;
}

/* ---------- Top spots ---------- */
export function spotFilters() {
  return [`<button type="button" class="chip" aria-pressed="true" data-kind="">All <span>${SPOTS.length}</span></button>`]
    .concat(KINDS.map((k) => `<button type="button" class="chip" aria-pressed="false" data-kind="${k.id}" style="--c:${k.color}">${icon(k.icon)}${esc(k.label)} <span>${SPOTS.filter((s) => s.kind === k.id).length}</span></button>`))
    .join('');
}

/** Photo credit, shown on the photo itself (like the island photos on the home page). */
export const creditTag = (photo) =>
  `<figcaption class="credit">${photo.caption ? `${esc(photo.caption)} · ` : ''}Photo: ${ext(photo.credit.page, esc(photo.credit.author))}, ${ext(photo.credit.licenseUrl, esc(photo.credit.license))}</figcaption>`;

export function spots() {
  const kinds = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  return SPOTS.map((s) => {
    const k = kinds[s.kind];
    const place = byId[s.map] || s;
    const road = ROUTES.km[s.map];
    const media = s.photo
      ? `<img src="images/guide/${s.photo.src}-480.webp" srcset="images/guide/${s.photo.src}-480.webp 480w, images/guide/${s.photo.src}-800.webp 800w" sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 390px" width="480" height="360" alt="${esc(s.photo.alt)}" loading="lazy" decoding="async" />${creditTag(s.photo)}`
      : `<div class="spot__art" aria-hidden="true">${icon(k.icon)}<span>No free-to-use photo yet</span></div>`;
    const facts = [
      ['ticket', 'Entrance', s.fee],
      ['clock', 'Hours', s.hours],
      ['sunrise', 'Best time', s.best],
    ]
      .filter(([, , v]) => v)
      .map(([ic, label, v]) => `<div><dt>${icon(ic)} ${label}</dt><dd>${esc(v)}</dd></div>`)
      .join('');
    const [stars, count] = s.rating;
    return `<article class="spot" id="spot-${s.id}" data-kind="${s.kind}" style="--c:${k.color}">
      <figure class="spot__media">${media}<span class="spot__kind">${icon(k.icon)} ${esc(k.label)}</span></figure>
      <div class="spot__body">
        <div class="spot__head">
          <h3>${esc(s.name)}</h3>
          ${place.pick ? '<em class="badge">RLD pick</em>' : ''}
        </div>
        <p class="spot__meta">${esc(s.town)} · ${road ? `${road} km by road` : `${km(place)} away`}</p>
        ${ext(googleSearch(s.name, s.town), `${icon('star')}<b>${stars.toFixed(1)}</b><span>${esc(count)} Google reviews</span>`, 'spot__rating')}
        <dl class="spot__facts">${facts}</dl>
        <ul class="spot__tips">${s.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="spot__foot">
          ${ext(directionsUrl(RLD, place), `${icon('navigation')} Directions`, 'btn btn--sea btn--sm')}
          <a class="spot__link" href="#${esc(s.map)}" data-focus="${esc(s.map)}">${icon('map-pin')} On the map</a>
          <span class="spot__reads">${icon('book-open')} ${s.reads.map(([t, u]) => ext(u, esc(t))).join(' · ')}</span>
        </div>
      </div>
    </article>`;
  }).join('');
}

/* ---------- Day plans ---------- */
function planMap(plan) {
  const PAD = 60;
  const { width: W, height: H } = ISLAND_VIEW;
  const marks = plan.stops
    .map(([id], i) => {
      const [x, y] = project(byId[id]);
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="30"/><text y="11">${i + 1}</text></g>`;
    })
    .join('');
  const [hx, hy] = project(RLD);
  return `<svg viewBox="${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2}" aria-hidden="true">
    <use href="#isl-path" class="plan__reef"/><use href="#isl-path" class="plan__land"/>
    <path class="plan__road" d="${ROUTES.loop.d}"/>
    <path class="plan__route" d="${ROUTES.plans[plan.id].d}" pathLength="1"/>
    <g class="plan__marks">${marks}</g>
    <g class="plan__home" transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><circle r="38"/><text y="12">RLD</text></g>
  </svg>`;
}

export function plans() {
  return PLANS.map(
    (p, i) => `<li class="plan" style="--c:${p.color}">
      <figure class="plan__map">${planMap(p)}<figcaption>${icon('route')} About ${Math.round(ROUTES.plans[p.id].km)} km on the road</figcaption></figure>
      <div class="plan__body">
        <p class="plan__day">Day ${i + 1} · ${esc(p.area)}</p>
        <h3>${esc(p.title)}</h3>
        <p class="plan__note">${esc(p.note)}</p>
        <ol class="plan__stops">${p.stops
          .map(([id, time]) => {
            const s = byId[id];
            return `<li><time>${esc(time)}</time><span><b>${esc(s.name)}</b>${s.fee ? `<small>${esc(s.fee)}</small>` : ''}</span></li>`;
          })
          .join('')}<li class="plan__back"><time>Evening</time><span><b>Back at RLD</b><small>Dinner, a swim, or a game on the court</small></span></li></ol>
        <p class="plan__fees">${icon('ticket')} ${esc(p.fees)}</p>
      </div>
    </li>`,
  ).join('');
}

/* ---------- Getting here, around, good to know ---------- */
export function arrive() {
  return GETTING_HERE.map(
    (c) => `<article class="arrive__card">
      <p class="arrive__tag">${esc(c.tag)}</p>
      <h3>${icon(c.icon)} ${esc(c.title)}</h3>
      <ul>${c.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    </article>`,
  ).join('');
}

export function around() {
  return GETTING_AROUND.map((a) => `<li>${icon(a.icon)}<span><b>${esc(a.label)}</b><strong>${esc(a.price)}</strong><small>${esc(a.note)}</small></span></li>`).join('');
}

export function know() {
  return GOOD_TO_KNOW.map((t) => `<li>${icon(t.icon)}<div><h4>${esc(t.title)}</h4><p>${esc(t.text)}</p></div></li>`).join('');
}

export function sources() {
  const photos = SPOTS.filter((s) => s.photo).map(
    (s) => `<li>${esc(s.name)}: ${ext(s.photo.credit.page, esc(s.photo.credit.author))} (${ext(s.photo.credit.licenseUrl, esc(s.photo.credit.license))}, via ${s.photo.via || 'Wikimedia Commons'})</li>`,
  );
  return `<div class="sources__cols">
    <div><h4>Fees, fares, ratings and roads (checked ${CHECKED})</h4><ul>${Object.values(SOURCES)
      .map((s) => `<li>${ext(s.url, esc(s.name))}</li>`)
      .join('')}<li>${esc(ROUTES.source)}</li></ul></div>
    <div><h4>Photos</h4><ul>${photos.join('')}</ul></div>
  </div>`;
}

/** Placeholder name → HTML, injected into the pages at build time. */
export const SECTIONS = {
  sprite, radar, 'around-tabs': aroundTabs, 'around-panels': aroundPanels, 'spot-filters': spotFilters, spots, plans, arrive, around, know, sources,
};

/* ---------- Home page: instant map of RLD's surroundings, shown until Google Maps loads ---------- */
const inlineIcon = (name) =>
  `<svg class="lucide" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NODES[name]
    .map(([tag, a]) => `<${tag} ${attrs(a)}/>`)
    .join('')}</svg>`;

export function locmap() {
  const [rx, ry] = project(RLD);
  const unitsPerKm = project({ lat: RLD.lat - 1 / 110.574, lng: RLD.lng })[1] - ry;
  const w = 12 * unitsPerKm;
  const h = w * 0.8;
  const [x0, y0] = [rx - w * 0.5, ry - h * 0.5];
  const pt = (p) => project(p).map((v) => v.toFixed(1)).join(' ');
  const mark = (p, cls, label, glyph, dx = 14, anchor = 'start') => {
    const [x, y] = project(p);
    return `<g class="locmap__mark ${cls}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="9"/>${glyph ? `<use href="#lm-${glyph}" x="-6" y="-6" width="12" height="12"/>` : ''}<text x="${dx}" y="4" text-anchor="${anchor}">${esc(label)}</text></g>`;
  };
  const sym = (name) => `<symbol id="lm-${name}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${NODES[name].map(([tag, a]) => `<${tag} ${attrs(a)}/>`).join('')}</symbol>`;
  return `<div class="locmap" aria-hidden="true">
    <svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet">
      <defs>${sym('ship')}${sym('plane')}${sym('umbrella')}${sym('church')}<clipPath id="lm-logo"><circle r="13"/></clipPath></defs>
      <rect x="${x0 - w}" y="${y0 - h}" width="${w * 3}" height="${h * 3}" class="locmap__sea"/>
      <path d="${ISLAND_PATH}" class="locmap__reef"/>
      <path d="${ISLAND_PATH}" class="locmap__land"/>
      <path d="${ROUTES.loop.d}" class="locmap__road"/>
      ${mark({ lat: 9.21891, lng: 123.512044 }, 'locmap__mark--port', 'Siquijor Port', 'ship')}
      ${mark({ lat: 9.2151, lng: 123.51395 }, 'locmap__mark--town', 'Siquijor town', 'church', 14)}
      ${mark({ lat: 9.20929, lng: 123.46788 }, 'locmap__mark--air', 'Siquijor Airport', 'plane', -14, 'end')}
      ${mark({ lat: 9.17836, lng: 123.46129 }, 'locmap__mark--beach', 'Paliton Beach', 'umbrella')}
      <g class="locmap__home" transform="translate(${pt(RLD)})"><circle class="locmap__pulse" r="16"/><circle r="16"/><image href="images/thumbs/Resort-main-logo.webp" x="-13" y="-13" width="26" height="26" clip-path="url(#lm-logo)"/><text x="24" y="-6">RLD Resort</text><text x="24" y="11" class="locmap__sub">Polangyuta, Siquijor</text></g>
    </svg>
    <p class="locmap__status">${inlineIcon('map-pin')} Loading Google Maps…</p>
    <p class="locmap__credit">Map data © OpenStreetMap contributors</p>
  </div>`;
}
SECTIONS.locmap = locmap;
