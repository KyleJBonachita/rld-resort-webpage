import { gsap, ScrollTrigger, reducedMotion } from './motion.js';
import { initChipbar } from './chipbar.js';

const once = (trigger, start = 'top 82%') => ({ trigger, start, once: true });

/** Interactivity for the pre-rendered guide sections (see src/guide/render.js). */
export function initGuideContent({ explorer } = {}) {
  initSpotFilters();
  initAround();

  // "On the map" links fly the explorer to the place.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-focus]');
    if (!a || !explorer) return;
    e.preventDefault();
    explorer.focus(a.dataset.focus);
  });

  if (reducedMotion) return;
  ScrollTrigger.batch('.spot, .arrive__card, .around li, .know li', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => gsap.from(els, { y: 46, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 }),
  });
  const radar = document.querySelector('[data-radar] svg');
  if (radar) {
    const tl = gsap.timeline({ scrollTrigger: once(radar, 'top 85%') });
    tl.from(radar.querySelectorAll('.radar__ring'), { scale: 0, transformOrigin: '50% 50%', duration: 1.2, ease: 'expo.out', stagger: 0.12 })
      .from(radar.querySelectorAll('.radar__land, .radar__road'), { opacity: 0, duration: 1 }, 0.1)
      .from(radar.querySelector('.radar__home'), { scale: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' }, 0.2);
  }
  document.querySelectorAll('.plan').forEach((plan) => {
    const tl = gsap.timeline({ scrollTrigger: once(plan, 'top 85%') });
    tl.from(plan, { y: 60, rotate: 2, opacity: 0, duration: 1, ease: 'expo.out' })
      .fromTo(plan.querySelector('.plan__route'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power1.inOut' }, 0.2)
      .from(plan.querySelectorAll('.plan__marks g, .plan__home'), { scale: 0, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.14 }, 0.4)
      .from(plan.querySelectorAll('.plan__stops li'), { x: -16, opacity: 0, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, 0.3);
  });
}

function initSpotFilters() {
  const bar = document.querySelector('[data-spot-filters]');
  const cards = [...document.querySelectorAll('.spot')];
  if (!bar || !cards.length) return;
  initChipbar(bar.closest('[data-chipbar]'));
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

/** Tabs for the places around RLD, with the radar showing the active tab and lighting up the hovered place. */
function initAround() {
  const tabs = [...document.querySelectorAll('[data-around-tabs] [role="tab"]')];
  const radar = document.querySelector('[data-radar]');
  const panels = [...document.querySelectorAll('[data-panel]')];
  if (!tabs.length || !radar) return;
  const dots = Object.fromEntries([...radar.querySelectorAll('.radar__dot')].map((d) => [d.dataset.n, d]));
  const items = Object.fromEntries([...document.querySelectorAll('.nplace[data-n]')].map((a) => [a.dataset.n, a]));

  const activate = (tab, focus = false) => {
    const id = tab.dataset.tab;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => p.toggleAttribute('data-inactive', p.dataset.panel !== id));
    radar.dataset.tab = id;
    set(null);
    if (focus) tab.focus();
    if (reducedMotion) return;
    const panel = panels.find((p) => p.dataset.panel === id);
    gsap.fromTo(panel.querySelectorAll('.nlist li'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out', stagger: 0.03 });
    gsap.fromTo(radar.querySelectorAll(`.radar__dot[data-tab="${id}"]`), { scale: 0 }, { scale: 1, duration: 0.45, ease: 'back.out(2.5)', stagger: 0.025 });
  };
  const bar = tabs[0].parentElement;
  bar.addEventListener('click', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t) activate(t);
  });
  bar.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next == null) return;
    e.preventDefault();
    activate(tabs[(next + tabs.length) % tabs.length], true);
  });

  let active = null;
  function set(n) {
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
  }
  const from = (e) => e.target.closest?.('[data-n]')?.dataset.n ?? null;
  const list = document.querySelector('[data-nearby]');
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
