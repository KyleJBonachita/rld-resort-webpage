import { gsap, ScrollTrigger, reducedMotion } from './motion.js';

const once = (trigger, start = 'top 82%') => ({ trigger, start, once: true });

/** Interactivity for the pre-rendered guide sections (see src/guide/render.js). */
export function initGuideContent({ explorer } = {}) {
  initSpotFilters();
  initRadar();

  // "On the map" links fly the explorer to the place.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-focus]');
    if (!a || !explorer) return;
    e.preventDefault();
    explorer.focus(a.dataset.focus);
  });

  if (reducedMotion) return;
  ScrollTrigger.batch('.ngroup, .spot, .arrive__card, .around li, .know li', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => gsap.from(els, { y: 46, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 }),
  });
  const radar = document.querySelector('[data-radar] svg');
  if (radar) {
    const tl = gsap.timeline({ scrollTrigger: once(radar, 'top 80%') });
    tl.from(radar.querySelectorAll('.radar__ring'), { scale: 0, transformOrigin: '50% 50%', duration: 1.2, ease: 'expo.out', stagger: 0.12 })
      .from(radar.querySelector('.radar__land'), { opacity: 0, duration: 1 }, 0.1)
      .from(radar.querySelectorAll('.radar__dot'), { scale: 0, duration: 0.5, ease: 'back.out(2.5)', stagger: 0.03 }, 0.4)
      .from(radar.querySelector('.radar__home'), { scale: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' }, 0.2);
  }
  document.querySelectorAll('.plan').forEach((plan) => {
    const tl = gsap.timeline({ scrollTrigger: once(plan, 'top 80%') });
    tl.from(plan, { y: 60, rotate: 2, opacity: 0, duration: 1, ease: 'expo.out' })
      .fromTo(plan.querySelector('.plan__route'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.2)
      .from(plan.querySelectorAll('.plan__marks g, .plan__home'), { scale: 0, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.12 }, 0.4)
      .from(plan.querySelectorAll('.plan__stops li'), { x: -16, opacity: 0, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, 0.3);
  });
}

function initSpotFilters() {
  const bar = document.querySelector('[data-spot-filters]');
  const cards = [...document.querySelectorAll('.spot')];
  if (!bar || !cards.length) return;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kind]');
    if (!b) return;
    bar.querySelectorAll('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const kind = b.dataset.kind;
    const shown = cards.filter((c) => {
      const on = !kind || c.dataset.kind === kind;
      c.hidden = !on;
      return on;
    });
    ScrollTrigger.refresh();
    if (!reducedMotion) gsap.fromTo(shown, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05 });
  });
}

/** Hovering or focusing a place in the list lights it up on the radar, and the other way round. */
function initRadar() {
  const radar = document.querySelector('[data-radar]');
  const list = document.querySelector('[data-nearby]');
  if (!radar || !list) return;
  const dots = Object.fromEntries([...radar.querySelectorAll('.radar__dot')].map((d) => [d.dataset.n, d]));
  const items = Object.fromEntries([...list.querySelectorAll('[data-n]')].map((a) => [a.dataset.n, a]));
  let active = null;
  const set = (n) => {
    if (active === n) return;
    if (active != null) {
      dots[active]?.classList.remove('is-on');
      items[active]?.classList.remove('is-on');
    }
    active = n;
    if (n == null) return;
    dots[n]?.classList.add('is-on');
    dots[n]?.parentNode.appendChild(dots[n]); // bring to front
    items[n]?.classList.add('is-on');
  };
  const from = (e) => e.target.closest?.('[data-n]')?.dataset.n ?? null;
  list.addEventListener('pointerover', (e) => set(from(e)));
  list.addEventListener('focusin', (e) => set(from(e)));
  list.addEventListener('pointerleave', () => set(null));
  radar.addEventListener('pointerover', (e) => set(from(e)));
  radar.addEventListener('pointerleave', () => set(null));
  radar.addEventListener('click', (e) => {
    const n = from(e);
    if (n == null) return;
    set(n);
    items[n]?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}
