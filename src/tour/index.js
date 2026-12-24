// The island tour: plays once per session after the sunrise intro, then the tide reveals the page.
// Built from the real Siquijor coastline and the guide's own coordinates. Animates transforms, opacity and a few
// SVG strokes only, so it stays light (no WebGL, no video) and smooth on phones and slow connections.
import { gsap } from '../modules/motion.js';
import {
  createElement, Droplets, Church, TreeDeciduous, Umbrella, Sunset, Mountain, Fish, Waves, Ship, Plane, BedDouble, PartyPopper,
  Volleyball,
} from 'lucide';
import { ISLAND_VIEW, ISLAND_PATH, project } from '../data/island-outline.js';
import { CURATED, RLD } from '../data/curated.js';
import { distanceKm, formatKm } from '../modules/geo.js';
import './tour.css';

const BASE = import.meta.env.BASE_URL;
const { width: W, height: H } = ISLAND_VIEW;
const PAD = 70;
const VB = { x: -PAD, y: -PAD, w: W + PAD * 2, h: H + PAD * 2 };
const VIEWBOX = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;
const pct = ([x, y]) => [((x - VB.x) / VB.w) * 100, ((y - VB.y) / VB.h) * 100];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const icon = (node, size = 20) => {
  const el = createElement(node);
  el.setAttribute('width', size);
  el.setAttribute('height', size);
  el.setAttribute('aria-hidden', 'true');
  return el.outerHTML;
};
const lines = (arr) => arr.map((t) => `<span class="tline"><span>${t}</span></span>`).join('');

// [curated id, short label, icon, colour, label side]
const SPOTS = [
  ['cambugahay', 'Cambugahay Falls', Droplets, '#1d86c4', 'n'],
  ['lazi-church', 'Lazi Church', Church, '#a94a29', 'e'],
  ['balete', 'Old Balete Tree', TreeDeciduous, '#23774a', 's'],
  ['salagdoong', 'Salagdoong Beach', Umbrella, '#1d86c4', 'n'],
  ['bandilaan', 'Mt. Bandilaan', Mountain, '#23774a', 'n'],
  ['paliton', 'Paliton sunsets', Sunset, '#e07b12', 'n'],
  ['capilay', 'Capilay Spring', Waves, '#1d86c4', 'w'],
  ['tubod', 'Tubod reef', Fish, '#0d5a8c', 'e'],
]
  .map(([id, name, glyph, color, side]) => {
    const p = CURATED.find((c) => c.id === id);
    return p && { id, name, glyph, color, side, lat: p.lat, lng: p.lng, km: formatKm(distanceKm(RLD, p)) };
  })
  .filter(Boolean);

const PORT = { lat: 9.21891, lng: 123.512044 };
const AIRPORT = { lat: 9.20929, lng: 123.46788 };

const CHAPTERS = ['The island', 'Highlights', 'Your base', 'Stay & play'];
const COPY = [
  { kicker: 'Welcome to', title: ['Siquijor'], sub: 'The Island of Fire. About an hour by ferry from Dumaguete, or a short flight from Cebu.' },
  { kicker: 'Island highlights', title: ['Falls, reefs', '&amp; sunsets'], sub: 'All along one coastal road that loops the island in about 72 km.' },
  { kicker: 'Your island base', title: ['All roads', 'start at RLD'], sub: 'RLD Resort is in Polangyuta, minutes from Siquijor Port. Every highlight is an easy day trip.' },
];
const CARDS = [
  ['pool', 'Pool days', Waves],
  ['rooms', 'Garden rooms', BedDouble],
  ['pickleball', 'Pickleball court', Volleyball],
  ['events', 'Celebrations', PartyPopper],
];

/** A gentle arc from a to b, bowing to one side. */
function arc([x1, y1], [x2, y2], bend) {
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const court = `
  <svg class="tcourt__svg" viewBox="0 0 240 132" aria-hidden="true">
    <rect width="240" height="132" rx="16" fill="#2f8f5b"/>
    <rect x="18" y="18" width="204" height="96" fill="#1f86c8"/>
    <rect x="88" y="18" width="64" height="96" fill="#3aa3df"/>
    <path d="M18 18H222V114H18ZM88 18V114M152 18V114M18 66H88M152 66H222" fill="none" stroke="#fff" stroke-width="2.5"/>
    <path d="M120 9V123" stroke="#f4fbff" stroke-width="3.5"/>
    <circle cx="120" cy="9" r="3.5" fill="#14303a"/><circle cx="120" cy="123" r="3.5" fill="#14303a"/>
    <g class="tcourt__paddle tcourt__paddle--a"><rect x="-7" y="-12" width="14" height="17" rx="6" fill="#ffc93c"/><rect x="-1.8" y="4" width="3.6" height="9" rx="1.6" fill="#14303a"/></g>
    <g class="tcourt__paddle tcourt__paddle--b"><rect x="-7" y="-12" width="14" height="17" rx="6" fill="#ff7a59"/><rect x="-1.8" y="4" width="3.6" height="9" rx="1.6" fill="#14303a"/></g>
    <g class="tcourt__ball"><ellipse class="tcourt__shadow" rx="5" ry="2.2" fill="rgb(0 0 0 / 0.28)"/><circle class="tcourt__dot" r="4.4" fill="#dcf43a" stroke="#9db51d" stroke-width="1"/></g>
  </svg>`;

function template(textures) {
  const rld = project(RLD);
  const [rx, ry] = pct(rld);
  const port = project(PORT);
  const airport = project(AIRPORT);
  const pin = (p, cls, inner, label, style = '', id = '') => {
    const [x, y] = pct(project(p));
    return `<div class="tpin ${cls}"${id ? ` data-id="${id}"` : ''} style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;${style}">${inner}${label}</div>`;
  };
  const spotPins = SPOTS.map((s) =>
    pin(s, `tpin--spot tpin--${s.side}`, `<span class="tpin__dot">${icon(s.glyph, 18)}</span>`, `<span class="tpin__label"><b>${s.name}</b><small>${s.km}<i> from RLD</i></small></span>`, `--c:${s.color}`, s.id),
  ).join('');
  const routes = SPOTS.map((s, i) => `<path class="t-route" pathLength="1" d="${arc(rld, project(s), i % 2 ? 0.16 : -0.16)}"/>`).join('');
  const cx = W / 2;
  const cy = H / 2;
  const road = `translate(${cx} ${cy}) scale(0.93) translate(${-cx} ${-cy})`;
  const land = textures?.fronds
    ? `<image href="${textures.fronds}" width="240" height="240"/>${textures.grain ? `<image href="${textures.grain}" width="160" height="160"/>` : ''}`
    : '';

  return `
    <div class="tour__clip">
      <div class="tour__sea"></div>
      <div class="tour__stage">
        <div class="tour__map" style="--rx:${rx.toFixed(2)}%;--ry:${ry.toFixed(2)}%">
          <svg class="tour__land" viewBox="${VIEWBOX}" aria-hidden="true">
            <defs><pattern id="tour-land" patternUnits="userSpaceOnUse" width="240" height="240"><rect width="240" height="240" fill="#4f9a45"/>${land}</pattern></defs>
            <path class="t-reef" d="${ISLAND_PATH}"/>
            <path class="t-beach" d="${ISLAND_PATH}"/>
            <path class="t-land" d="${ISLAND_PATH}" fill="url(#tour-land)"/>
          </svg>
          <div class="tour__flies"></div>
          <svg class="tour__ink" viewBox="${VIEWBOX}" aria-hidden="true">
            <defs><mask id="tour-road" maskUnits="userSpaceOnUse" x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}"><path class="t-road-reveal" pathLength="1" d="${ISLAND_PATH}" transform="${road}"/></mask></defs>
            <path class="t-foam" pathLength="1" d="${ISLAND_PATH}"/>
            <path class="t-road" d="${ISLAND_PATH}" transform="${road}" mask="url(#tour-road)"/>
            <path class="t-trail t-trail--ferry" d="M-70 190C40 196 150 262 ${port[0].toFixed(1)} ${(port[1] - 8).toFixed(1)}"/>
            <path class="t-trail t-trail--flight" d="M-40 -70C30 60 40 230 ${airport[0].toFixed(1)} ${(airport[1] - 6).toFixed(1)}"/>
            <g class="t-routes">${routes}</g>
          </svg>
          <div class="tour__pins">
            <span class="ttag ttag--ferry" style="left:${pct([-40, 190])[0]}%;top:${pct([-40, 190])[1]}%">${icon(Ship, 14)} Ferries from Dumaguete</span>
            <span class="ttag ttag--flight" style="left:${pct([10, -30])[0]}%;top:${pct([10, -30])[1]}%">${icon(Plane, 14)} Flights from Cebu</span>
            ${pin(PORT, 'tpin--mini tpin--n tpin--port', `<span class="tpin__dot">${icon(Ship, 14)}</span>`, '<span class="tpin__label"><b>Siquijor Port</b></span>')}
            ${pin(AIRPORT, 'tpin--mini tpin--n tpin--airport', `<span class="tpin__dot">${icon(Plane, 14)}</span>`, '<span class="tpin__label"><b>Airport</b></span>')}
            ${spotPins}
            <span class="tbadge" style="left:${pct([170, 800])[0]}%;top:${pct([170, 800])[1]}%">≈ 72 km coastal loop</span>
            <div class="tpin tpin--home" style="left:${rx.toFixed(2)}%;top:${ry.toFixed(2)}%">
              <span class="tpin__ring"></span><span class="tpin__ring"></span>
              <span class="tpin__logo"><img src="${BASE}images/thumbs/Resort-main-logo.webp" alt="" width="72" height="72" /></span>
              <span class="tpin__label"><b>RLD Resort</b><small>Polangyuta</small></span>
            </div>
          </div>
          <span class="tmover tmover--boat">${icon(Ship, 16)}</span>
          <span class="tmover tmover--plane">${icon(Plane, 16)}</span>
        </div>
      </div>
      <div class="tour__copy">
        ${COPY.map((c, i) => `<div class="tcap" data-cap="${i}"><p class="tcap__kicker">${lines([c.kicker])}</p><p class="tcap__title">${lines(c.title)}</p><p class="tcap__sub">${lines([c.sub])}</p></div>`).join('')}
      </div>
      <div class="tour__burst"></div>
      <div class="tour__resort">
        <div class="tres__copy">
          <p class="tcap__kicker">${lines(['RLD Resort · Polangyuta'])}</p>
          <p class="tcap__title">${lines(['Stay, swim', '&amp; play'])}</p>
          <p class="tcap__sub">${lines(['Pool days, air-conditioned rooms, silog meals, and our own pickleball court.'])}</p>
        </div>
        <div class="tres__cards">
          ${CARDS.map(([k, label, glyph], i) => `<figure class="tcard tcard--${k}" style="--i:${i}"><div class="tcard__img">${icon(glyph, 40)}<img src="${BASE}images/tour/${k}.webp" alt="" width="400" height="500" decoding="async" /></div><figcaption>${icon(glyph, 16)}${label}</figcaption></figure>`).join('')}
          <div class="tcourt">${court}<p>${icon(Volleyball, 14)} Rally on our own court</p></div>
          <div class="tstamp">
            <svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="tstamp-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs><text><textPath href="#tstamp-ring" textLength="486" lengthAdjust="spacing">WELCOME TO RLD RESORT • POLANGYUTA • SIQUIJOR •</textPath></text></svg>
            <img src="${BASE}images/thumbs/Resort-main-logo.webp" alt="" width="160" height="160" />
          </div>
        </div>
      </div>
    </div>
    <div class="tour__hud">
      <ol class="tour__chapters">${CHAPTERS.map((c, i) => `<li><span>${i + 1}</span><em>${c}</em></li>`).join('')}</ol>
    </div>
    <div class="tour__bar"><span></span></div>`;
}

/** Scatters fireflies over the land, using the real outline to keep them on the island. */
function scatterFlies(host, landPath, count = 16) {
  const svg = landPath.ownerSVGElement;
  const pt = svg.createSVGPoint();
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const out = [];
  for (let tries = 0; out.length < count && tries < 400; tries++) {
    pt.x = 120 + rand() * (W - 240);
    pt.y = 120 + rand() * (H - 240);
    if (landPath.isPointInFill(pt)) out.push(pct([pt.x, pt.y]));
  }
  host.innerHTML = out.map(([x, y], i) => `<i style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--d:${(-rand() * 3).toFixed(2)}s;--s:${(0.6 + rand() * 0.8).toFixed(2)}"></i>`).join('');
}

/** Builds the tour inside the intro and resolves when it is ready to play. */
export async function createTour(host, { textures } = {}) {
  const el = document.createElement('div');
  el.className = 'tour';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = template(textures);
  host.insertBefore(el, host.querySelector('.intro__foam'));
  // Parked below the horizon until the handoff (set in the same task as the insert, so it never flashes in).
  gsap.set(el, { yPercent: 100 });

  const $ = (s) => el.querySelector(s);
  const $$ = (s) => [...el.querySelectorAll(s)];
  el.querySelectorAll('img').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) done();
    else img.addEventListener('load', done, { once: true });
  });
  try {
    scatterFlies($('.tour__flies'), $('.t-land'));
  } catch {}

  // Headlines use the display font: give it a moment so the words never swap mid-animation.
  await Promise.race([document.fonts?.load('800 1em "Bricolage Grotesque Variable"'), wait(2500)]).catch(() => {});

  const map = $('.tour__map');
  const ferry = $('.t-trail--ferry');
  const flight = $('.t-trail--flight');
  const boat = $('.tmover--boat');
  const plane = $('.tmover--plane');
  const chapters = $$('.tour__chapters li');
  let scale = 1;
  const measure = () => (scale = map.clientWidth / VB.w);
  measure();
  window.addEventListener('resize', measure);

  const toPx = ({ x, y }) => [(x - VB.x) * scale, (y - VB.y) * scale];
  const lengths = new Map([ferry, flight].map((p) => [p, p.getTotalLength()]));
  function follow(path, mover, progress, turn) {
    const len = lengths.get(path);
    const a = path.getPointAtLength(len * progress);
    const b = path.getPointAtLength(Math.min(len, len * progress + 1));
    const [x, y] = toPx(a);
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    gsap.set(mover, { x, y, rotate: turn ? angle + 45 : 0 });
  }
  [ferry, flight].forEach((p) => {
    const len = lengths.get(p);
    p.style.strokeDasharray = `${len} ${len}`;
    p.style.strokeDashoffset = len;
  });

  const setChapter = (i) => chapters.forEach((li, j) => li.classList.toggle('is-on', i === j));
  const capIn = (cap, at, tl) => tl.fromTo(cap.querySelectorAll('.tline > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 }, at);
  const capOut = (cap, at, tl) => tl.to(cap.querySelectorAll('.tline > span'), { yPercent: -115, duration: 0.45, ease: 'power2.in', stagger: 0.03 }, at);

  const intro = { mark: host.querySelector('.intro__mark'), sun: host.querySelector('.intro__sun'), rays: host.querySelector('.intro__rays'), sky: host.querySelector('.intro__sky') };
  const caps = $$('.tcap');
  const pins = $$('.tpin--spot');
  const resort = $('.tour__resort');
  const END = 12.8;

  gsap.set($$('.tcap .tline > span, .tres__copy .tline > span'), { yPercent: 115 });
  gsap.set([...pins, $('.tpin--home'), $('.tpin--port'), $('.tpin--airport'), $('.tbadge')], { scale: 0 });
  gsap.set([$('.ttag--ferry'), $('.ttag--flight'), boat, plane, $('.tour__flies')], { autoAlpha: 0 });
  gsap.set(map, { autoAlpha: 0, scale: 0.86, rotate: -3 });
  gsap.set($$('.tcard'), { yPercent: 140, rotate: (i) => (i % 2 ? 24 : -24), autoAlpha: 0 });
  gsap.set($('.tcourt'), { scale: 0, rotate: -20 });
  gsap.set($('.tstamp'), { scale: 2.2, rotate: -40, autoAlpha: 0 });

  const tl = gsap.timeline({ paused: true });

  // Handoff: the sea rises over the sunrise, the wordmark lifts away.
  tl.add(() => el.classList.add('is-rising'), 0)
    .to(el, { yPercent: 0, duration: 1.05, ease: 'power3.inOut' }, 0)
    .to(intro.mark, { y: -90, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0)
    .to([intro.sun, intro.rays], { y: '-22vh', scale: 0.7, duration: 1.05, ease: 'power3.inOut' }, 0)
    .set(intro.sky, { autoAlpha: 0 }, 1.1);

  // 1. The island draws itself; boats and planes come in.
  tl.call(setChapter, [0], 0.55)
    .to(map, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.4, ease: 'expo.out' }, 0.5)
    .fromTo($('.t-foam'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.6)
    .from($('.t-reef'), { opacity: 0, duration: 1.2 }, 0.7)
    .from($$('.t-beach, .t-land'), { opacity: 0, duration: 0.9, ease: 'power1.out' }, 0.9)
    .to($('.tour__flies'), { autoAlpha: 1, duration: 1.2 }, 1.6);
  capIn(caps[0], 0.85, tl);
  tl.to(ferry, { strokeDashoffset: 0, duration: 1.3, ease: 'power1.inOut' }, 1.35)
    .to($('.ttag--ferry'), { autoAlpha: 1, duration: 0.4 }, 1.4)
    .to(boat, { autoAlpha: 1, duration: 0.3 }, 1.4)
    .to({ p: 0 }, { p: 1, duration: 1.6, ease: 'power1.inOut', onUpdate() { follow(ferry, boat, this.targets()[0].p, false); } }, 1.35)
    .to(flight, { strokeDashoffset: 0, duration: 1.1, ease: 'power1.inOut' }, 1.75)
    .to($('.ttag--flight'), { autoAlpha: 1, duration: 0.4 }, 1.8)
    .to(plane, { autoAlpha: 1, duration: 0.3 }, 1.8)
    .to({ p: 0 }, { p: 1, duration: 1.3, ease: 'power2.out', onUpdate() { follow(flight, plane, this.targets()[0].p, true); } }, 1.75)
    .to($('.tpin--port'), { scale: 1, duration: 0.6, ease: 'back.out(2.4)' }, 2.6)
    .to($('.tpin--airport'), { scale: 1, duration: 0.6, ease: 'back.out(2.4)' }, 2.85);

  // 2. Highlights pop up around the coastal loop.
  capOut(caps[0], 3.55, tl);
  tl.call(setChapter, [1], 3.6)
    .to([$('.ttag--ferry'), $('.ttag--flight'), boat, plane, ferry, flight], { autoAlpha: 0, duration: 0.4 }, 3.55)
    .fromTo($('.t-road-reveal'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut' }, 3.7)
    .to(pins, { scale: 1, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.17 }, 3.85)
    .to($('.tbadge'), { scale: 1, duration: 0.6, ease: 'back.out(2)' }, 5.2);
  capIn(caps[1], 3.85, tl);

  // 3. RLD Resort lights up as the base, with a route out to every highlight.
  capOut(caps[1], 6.55, tl);
  tl.call(setChapter, [2], 6.6)
    .to([$('.t-road'), $('.tpin--airport')], { opacity: 0.35, duration: 0.5 }, 6.55)
    .to($('.tbadge'), { autoAlpha: 0, duration: 0.4 }, 6.55)
    .to($('.tpin--home'), { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.55)' }, 6.7)
    .add(() => el.classList.add('is-base'), 6.9)
    .fromTo($$('.t-route'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out', stagger: 0.1 }, 6.95)
    .fromTo(pins, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', stagger: 0.1, immediateRender: false }, 7.1);
  capIn(caps[2], 6.85, tl);

  // Dive into RLD: zoom on the pin, then a burst of sun opens the resort.
  const burst = $('.tour__burst');
  tl.add(() => {
    const r = $('.tpin--home .tpin__logo').getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    gsap.set(burst, { x, y, scale: 0 });
    gsap.to(burst, { scale: (reach * 2.1) / 80, duration: 0.8, ease: 'power2.in' });
  }, 9.25);
  capOut(caps[2], 9.0, tl);
  tl.to($$('.tour__ink, .tpin--spot, .tpin--mini, .tbadge, .tour__flies'), { autoAlpha: 0, duration: 0.35 }, 9.05)
    .to(map, { scale: 3.4, transformOrigin: `${map.style.getPropertyValue('--rx')} ${map.style.getPropertyValue('--ry')}`, duration: 0.95, ease: 'power3.in' }, 9.15)
    .call(setChapter, [3], 9.9)
    .add(() => el.classList.add('is-resort'), 9.9)
    .to(resort, { autoAlpha: 1, duration: 0.45, ease: 'power1.out' }, 9.95)
    .set([$('.tour__stage'), burst], { autoAlpha: 0 }, 10.45);

  // 4. Stay & play: polaroids fan in, the court rallies, the welcome stamp lands.
  capIn(resort, 10.1, tl);
  tl.to($$('.tcard'), { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 1, ease: 'back.out(1.3)', stagger: 0.12 }, 10.2)
    .to($('.tcourt'), { scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(2)' }, 10.85)
    .to($('.tstamp'), { scale: 1, rotate: -8, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.7)' }, 11.75)
    .fromTo($('.tres__cards'), { scale: 1 }, { scale: 0.97, duration: 0.3, ease: 'power2.out', yoyo: true, repeat: 1 }, 11.95);

  tl.fromTo($('.tour__bar span'), { scaleX: 0 }, { scaleX: 1, duration: END, ease: 'none' }, 0);

  let disposed = false;
  const api = {
    el,
    duration: END,
    /** Plays the tour. Resolves as the last scene settles, so the tide can roll in over it. */
    play() {
      return new Promise((resolve) => {
        tl.call(resolve, null, END);
        tl.play(0);
      });
    },
    seek(t) {
      tl.pause();
      tl.seek(t, false);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      tl.kill();
      gsap.killTweensOf(burst);
      window.removeEventListener('resize', measure);
      el.remove();
    },
  };
  if (import.meta.env.DEV) window.__tour = api;
  return api;
}
