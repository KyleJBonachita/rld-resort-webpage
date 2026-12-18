import { gsap, ScrollTrigger, reducedMotion } from './motion.js';

const SKIES = {
  noon: { top: '#4fb0e6', bottom: '#c4e9f8', sun: [78, 16], moon: 0, stars: 0, clouds: 1, flies: 0, theme: '#5fb8e8' },
  afternoon: { top: '#3f9fd8', bottom: '#dff1ea', sun: [84, 26], moon: 0, stars: 0, clouds: 1, flies: 0, theme: '#3f9fd8' },
  golden: { top: '#4f88c2', bottom: '#ffd99e', sun: [86, 50], moon: 0, stars: 0, clouds: 0.8, flies: 0, theme: '#4f88c2' },
  sunset: { top: '#3b4f8f', bottom: '#f39a5b', sun: [80, 78], moon: 0, stars: 0.15, clouds: 0.5, flies: 0, theme: '#a94a29' },
  dusk: { top: '#1b2c4f', bottom: '#7a4b6a', sun: [76, 112], moon: 0.6, stars: 0.5, clouds: 0.25, flies: 0.3, theme: '#1b2c4f' },
  night: { top: '#071a2b', bottom: '#0f3049', sun: [76, 130], moon: 1, stars: 1, clouds: 0.08, flies: 1, theme: '#071a2b' },
};

/** The page is one day on Siquijor: each section sets the time, the fixed sky follows. */
export function initDayCycle(fireflies) {
  const sky = document.querySelector('.sky');
  const sun = sky.querySelector('.sky__sun');
  const moon = sky.querySelector('.sky__moon');
  const stars = sky.querySelector('.sky__stars');
  const clouds = sky.querySelectorAll('.sky__cloud');
  const nav = document.querySelector('[data-nav]');
  const theme = document.querySelector('meta[name="theme-color"]');

  const frag = document.createDocumentFragment();
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('i');
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 75}%`;
    s.style.animationDelay = `${-Math.random() * 3}s`;
    if (Math.random() > 0.85) s.style.width = s.style.height = '3px';
    frag.append(s);
  }
  stars.append(frag);

  let current = null;
  const duration = reducedMotion ? 0 : 1.6;

  function setSky(name) {
    if (name === current || !SKIES[name]) return;
    current = name;
    const s = SKIES[name];
    const ease = 'power2.inOut';
    gsap.to(sky, { '--sky-top': s.top, '--sky-bottom': s.bottom, duration, ease, overwrite: 'auto' });
    gsap.to(sun, { '--x': `${s.sun[0]}vw`, '--y': `${s.sun[1]}vh`, duration: duration * 1.2, ease, overwrite: 'auto' });
    gsap.to(moon, { opacity: s.moon, '--y': s.moon ? (window.innerWidth < 961 ? '5vh' : '15vh') : '-20vh', duration: duration * 1.2, ease, overwrite: 'auto' });
    gsap.to(stars, { opacity: s.stars, duration, overwrite: 'auto' });
    sky.classList.toggle('has-stars', s.stars > 0);
    gsap.to(clouds, { opacity: s.clouds, duration, overwrite: 'auto' });
    gsap.to(fireflies.canvas, { opacity: s.flies, duration, overwrite: 'auto', onStart: () => s.flies && fireflies.start(), onComplete: () => !s.flies && fireflies.stop() });
    nav.classList.toggle('is-night', s.moon > 0.5);
    theme.setAttribute('content', s.theme);
  }

  document.querySelectorAll('[data-sky]').forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && setSky(el.dataset.sky),
    });
  });
  setSky('noon');
}
