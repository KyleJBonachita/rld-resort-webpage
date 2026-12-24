// Renders the Island Guide's content sections to static HTML at build time (see vite.config.js), so they show up
// instantly, even on slow connections and before any JS runs. guide.js only adds the interactivity on top.
// Runs in Node, so no DOM here: icons are built from lucide's icon nodes as strings.
import {
  Landmark, UtensilsCrossed, Mountain, Umbrella, Plane, Droplets, Church, Fish, Ship, TreePalm, Bike, Car, Users, Ticket, Receipt,
  Banknote, Sun, ShieldCheck, CloudRain, Zap, CalendarHeart, Navigation, Star, Clock3, MapPin, ArrowUpRight, Compass, Sunrise,
} from 'lucide';
import { NEARBY, SPOTS, KINDS, PLANS, GETTING_HERE, GETTING_AROUND, GOOD_TO_KNOW, SOURCES, CHECKED } from '../data/guide.js';
import { CURATED, RLD } from '../data/curated.js';
import { ISLAND_PATH, ISLAND_VIEW, project } from '../data/island-outline.js';
import { distanceKm, formatKm, directionsUrl } from '../modules/geo.js';

const NODES = {
  landmark: Landmark, 'utensils-crossed': UtensilsCrossed, mountain: Mountain, umbrella: Umbrella, plane: Plane, droplets: Droplets,
  church: Church, fish: Fish, ship: Ship, 'tree-palm': TreePalm, bike: Bike, car: Car, users: Users, ticket: Ticket, receipt: Receipt,
  banknote: Banknote, sun: Sun, 'shield-check': ShieldCheck, 'cloud-rain': CloudRain, zap: Zap, 'calendar-heart': CalendarHeart,
  navigation: Navigation, star: Star, clock: Clock3, 'map-pin': MapPin, 'arrow-up-right': ArrowUpRight, compass: Compass, sunrise: Sunrise,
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
const km = (p) => formatKm(distanceKm(RLD, p));
const googleSearch = (name, town) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${town}, Siquijor`)}`;

/* ---------- Around RLD ---------- */
const GROUP_COLORS = { nearby: '#a94a29', food: '#c2456b', nature: '#23774a', beaches: '#1d86c4', arrive: '#0a3d5e' };
const nearbyItems = NEARBY.flatMap((g) => g.items.map((it) => ({ ...it, group: g.id })));

export function nearbyLists() {
  let n = 0;
  return NEARBY.map(
    (g) => `<section class="ngroup" style="--c:${GROUP_COLORS[g.id]}">
      <h3>${icon(g.icon)} ${esc(g.title)}</h3>
      <ol>${g.items
        .map((it) => {
          const i = n++;
          return `<li><a class="nplace" href="${esc(directionsUrl(RLD, it))}" target="_blank" rel="noopener" data-n="${i}">
          <span class="nplace__body"><strong>${esc(it.name)}</strong><small>${esc(it.note)}</small></span>
          <span class="nplace__km">${km(it)}<i>${it.far ? 'across the sea' : 'from RLD'}</i></span>
        </a></li>`;
        })
        .join('')}</ol>
    </section>`,
  ).join('');
}

/** A radar-style map centred on RLD: the real coastline, rings at 2, 5 and 10 km, and every nearby place. */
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
    .map((d) => `<circle class="radar__ring" r="${((d / KM) * R).toFixed(1)}"/><text class="radar__ringlabel" x="${(((d / KM) * R) * 0.7071 + 6).toFixed(1)}" y="${(-((d / KM) * R) * 0.7071 - 6).toFixed(1)}">${d} km</text>`)
    .join('');
  const dots = nearbyItems
    .map((it, i) => {
      let [x, y] = at(it);
      const far = Math.hypot(x, y) > R - 14;
      if (far) {
        const a = Math.atan2(y, x);
        [x, y] = [Math.cos(a) * (R - 16), Math.sin(a) * (R - 16)];
      }
      const label = `${it.name} · ${km(it)}`;
      const w = Math.round(label.length * 6.6 + 18);
      const flip = x > 40;
      const tx = flip ? -w - 14 : 14;
      const ty = y < -R + 40 ? 8 : -12;
      const arrow = far ? `<path class="radar__arrow" d="M-6 -5L6 0L-6 5Z" transform="rotate(${((Math.atan2(y, x) * 180) / Math.PI).toFixed(0)})"/>` : '<circle r="6.5"/>';
      return `<g class="radar__dot${far ? ' radar__dot--far' : ''}" data-n="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="--c:${GROUP_COLORS[it.group]}">${arrow}<g class="radar__tip" transform="translate(${tx} ${ty})"><rect width="${w}" height="24" rx="12"/><text x="${w / 2}" y="16.5">${esc(label)}</text></g></g>`;
    })
    .join('');
  return `<svg viewBox="${-R - 24} ${-R - 24} ${(R + 24) * 2} ${(R + 24) * 2}" role="img" aria-label="Map of the places around RLD Resort, with rings at 2, 5 and 10 kilometres">
    <defs><clipPath id="radar-clip"><circle r="${R}"/></clipPath><clipPath id="radar-logo"><circle r="18"/></clipPath></defs>
    <circle class="radar__sea" r="${R}"/>
    <g clip-path="url(#radar-clip)">
      <use href="#isl-path" class="radar__reef" transform="scale(${k.toFixed(4)}) translate(${(-rx).toFixed(1)} ${(-ry).toFixed(1)})"/>
      <use href="#isl-path" class="radar__land" transform="scale(${k.toFixed(4)}) translate(${(-rx).toFixed(1)} ${(-ry).toFixed(1)})"/>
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

export function spots() {
  const kinds = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  return SPOTS.map((s) => {
    const k = kinds[s.kind];
    const place = byId[s.map] || s;
    const media = s.photo
      ? `<img src="images/guide/${s.photo.src}-480.webp" srcset="images/guide/${s.photo.src}-480.webp 480w, images/guide/${s.photo.src}-800.webp 800w" sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 390px" width="480" height="360" alt="${esc(s.photo.alt)}" loading="lazy" decoding="async" />`
      : `<div class="spot__art" aria-hidden="true">${icon(k.icon)}</div>`;
    const facts = [
      ['ticket', 'Entrance', s.fee],
      ['clock', 'Hours', s.hours],
      ['sunrise', 'Best time', s.best],
    ]
      .filter(([, , v]) => v)
      .map(([ic, label, v]) => `<div><dt>${icon(ic)} ${label}</dt><dd>${esc(v)}</dd></div>`)
      .join('');
    const reviews = [ext(googleSearch(s.name, s.town), `${icon('star')} Google reviews`, 'spot__link')];
    if (s.reviews) reviews.push(ext(s.reviews, `${icon('star')} Tripadvisor`, 'spot__link'));
    const credit = s.photo
      ? `<p class="spot__credit">Photo: ${ext(s.photo.credit.page, esc(s.photo.credit.author))}, ${ext(s.photo.credit.licenseUrl, esc(s.photo.credit.license))}, via Wikimedia Commons</p>`
      : '';
    return `<article class="spot" id="spot-${s.id}" data-kind="${s.kind}" style="--c:${k.color}">
      <figure class="spot__media">${media}
        <figcaption><span class="spot__kind">${icon(k.icon)} ${esc(k.label)}</span><span class="spot__km">${icon('map-pin')} ${km(place)} from RLD</span></figcaption>
      </figure>
      <div class="spot__body">
        <h3>${esc(s.name)}${place.pick ? ' <em class="badge">RLD pick</em>' : ''}</h3>
        <p class="spot__town">${esc(s.town)}, Siquijor</p>
        <dl class="spot__facts">${facts}</dl>
        <ul class="spot__tips">${s.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="spot__actions">
          ${ext(directionsUrl(RLD, place), `${icon('navigation')} Directions`, 'btn btn--sea btn--sm')}
          <a class="spot__link" href="#${esc(s.map)}" data-focus="${esc(s.map)}">${icon('map-pin')} On the map</a>
          ${reviews.join('')}
        </div>
        <p class="spot__reads">Read more: ${s.reads.map(([t, u]) => ext(u, esc(t))).join(' · ')}</p>
        ${credit}
      </div>
    </article>`;
  }).join('');
}

/* ---------- Day plans ---------- */
function planMap(plan) {
  const PAD = 60;
  const { width: W, height: H } = ISLAND_VIEW;
  const pts = [RLD, ...plan.stops.map(([id]) => byId[id]), RLD].map(project);
  const route = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const marks = plan.stops
    .map(([id], i) => {
      const [x, y] = project(byId[id]);
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="30"/><text y="11">${i + 1}</text></g>`;
    })
    .join('');
  const [hx, hy] = project(RLD);
  return `<svg viewBox="${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2}" aria-hidden="true">
    <use href="#isl-path" class="plan__reef"/><use href="#isl-path" class="plan__land"/>
    <path class="plan__route" d="${route}" pathLength="1"/>
    <g class="plan__marks">${marks}</g>
    <g class="plan__home" transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><circle r="38"/><text y="12">RLD</text></g>
  </svg>`;
}

export function plans() {
  return PLANS.map(
    (p, i) => `<li class="plan" style="--c:${p.color}">
      <figure class="plan__map">${planMap(p)}</figure>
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
const cite = (keys) => `<p class="cite">Source: ${[].concat(keys).map((k) => ext(SOURCES[k].url, esc(SOURCES[k].name.split(':')[0]))).join(', ')}</p>`;

export function arrive() {
  return GETTING_HERE.map(
    (c) => `<article class="arrive__card">
      <p class="arrive__tag">${esc(c.tag)}</p>
      <h3>${icon(c.icon)} ${esc(c.title)}</h3>
      <ul>${c.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      ${cite(c.sources)}
    </article>`,
  ).join('');
}

export function around() {
  return GETTING_AROUND.map((a) => `<li>${icon(a.icon)}<span><b>${esc(a.label)}</b><strong>${esc(a.price)}</strong><small>${esc(a.note)}</small></span></li>`).join('');
}

export function know() {
  return GOOD_TO_KNOW.map((t) => `<li>${icon(t.icon)}<div><h4>${esc(t.title)}</h4><p>${esc(t.text)}</p>${cite(t.source)}</div></li>`).join('');
}

export function sources() {
  const photos = SPOTS.filter((s) => s.photo).map(
    (s) => `<li>${esc(s.name)}: ${ext(s.photo.credit.page, esc(s.photo.credit.author))} (${ext(s.photo.credit.licenseUrl, esc(s.photo.credit.license))})</li>`,
  );
  return `<div class="sources__cols">
    <div><h4>Fees, fares and tips (checked ${CHECKED})</h4><ul>${Object.values(SOURCES)
      .map((s) => `<li>${ext(s.url, esc(s.name))}</li>`)
      .join('')}</ul></div>
    <div><h4>Photos via Wikimedia Commons</h4><ul>${photos.join('')}</ul></div>
  </div>`;
}

/** Placeholder name → HTML, injected into guide.html at build time. */
export const SECTIONS = { sprite, radar, nearby: nearbyLists, 'spot-filters': spotFilters, spots, plans, arrive, around, know, sources };
