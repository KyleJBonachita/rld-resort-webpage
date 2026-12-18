import { createElement, Landmark, Umbrella, Mountain, CalendarHeart } from 'lucide';
import { ISLAND_VIEW, ISLAND_PATH, project } from '../data/island-outline.js';
import { CURATED, CATEGORIES, RLD } from '../data/curated.js';
import { gsap, reducedMotion } from './motion.js';

const ICONS = { landmark: Landmark, umbrella: Umbrella, mountain: Mountain, 'calendar-heart': CalendarHeart };
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const PAD = 60;

/** Draws the real Siquijor outline with RLD picks; markers jump to the place in the explorer. */
export function renderIslandMap(host, textures, onSelect) {
  if (!host) return;
  const { width: W, height: H } = ISLAND_VIEW;
  const picks = CURATED.filter((p) => p.pick && p.lat != null);
  const [rx, ry] = project(RLD);

  const markers = picks
    .map((p) => {
      const [x, y] = project(p);
      const c = CAT[p.cats[0]];
      const icon = createElement(ICONS[c.icon] || Landmark);
      icon.setAttribute('width', 26);
      icon.setAttribute('height', 26);
      icon.setAttribute('x', -13);
      icon.setAttribute('y', -13);
      icon.setAttribute('aria-hidden', 'true');
      const flip = x > W * 0.62;
      return `<a class="imark" href="#${p.id}" data-place="${p.id}" aria-label="${p.name}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="--c:${c.color}">
        <g class="imark__pin"><circle r="24" />${icon.outerHTML}</g>
        <g class="imark__label" transform="translate(${flip ? -34 : 34} 0)"><text text-anchor="${flip ? 'end' : 'start'}" dominant-baseline="middle">${p.name}</text></g>
      </a>`;
    })
    .join('');

  host.innerHTML = `
    <svg viewBox="${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2}" role="group" aria-label="Map of Siquijor with RLD Resort's favorite spots">
      <defs>
        <pattern id="isl-land" patternUnits="userSpaceOnUse" width="240" height="240"><rect width="240" height="240" fill="#4f9a45"/><image href="${textures.fronds}" width="240" height="240"/><image href="${textures.grain}" width="160" height="160"/></pattern>
        <clipPath id="isl-logo"><circle r="30"/></clipPath>
      </defs>
      <path class="island__reef" d="${ISLAND_PATH}" />
      <path class="island__beach" d="${ISLAND_PATH}" />
      <path class="island__land" d="${ISLAND_PATH}" fill="url(#isl-land)" />
      <path class="island__foam" d="${ISLAND_PATH}" pathLength="1" />
      <text class="island__name" x="${W * 0.5}" y="${H * 0.47}" text-anchor="middle">Siquijor</text>
      <g class="island__markers">${markers}</g>
      <a class="imark imark--home" href="index.html" aria-label="RLD Resort, back to the main page" transform="translate(${rx.toFixed(1)} ${ry.toFixed(1)})">
        <circle class="imark__ring" r="40" />
        <circle r="34" fill="#fff" />
        <image href="images/Resort-main-logo.jpg" x="-30" y="-30" width="60" height="60" clip-path="url(#isl-logo)" />
        <g class="imark__label imark__label--on" transform="translate(-48 0)"><text text-anchor="end" dominant-baseline="middle">RLD Resort</text></g>
      </a>
    </svg>`;

  host.querySelectorAll('[data-place]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onSelect?.(a.dataset.place);
    }),
  );

  if (reducedMotion) return;
  const tl = gsap.timeline({ delay: 0.3 });
  tl.from(host.querySelector('.island__reef'), { opacity: 0, scale: 0.9, transformOrigin: '50% 50%', duration: 1.2, ease: 'expo.out' })
    .fromTo(host.querySelector('.island__foam'), { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, 0.1)
    .from(host.querySelectorAll('.island__beach, .island__land'), { opacity: 0, duration: 0.9, ease: 'power1.out' }, 0.6)
    .from(host.querySelector('.island__name'), { opacity: 0, y: 20, duration: 0.8, ease: 'expo.out' }, 1)
    .from(host.querySelectorAll('.imark'), { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2.4)', stagger: 0.07 }, 1.1);
}
