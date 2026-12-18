import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/figtree';
import './styles/tokens.css';
import './styles/base.css';
import './styles/chrome.css';
import './styles/sections.css';
import './styles/textures.css';
import './styles/guide.css';

import { gsap, SplitText, ScrollTrigger, reducedMotion, createSmoothScroll } from './modules/motion.js';
import { initTextures } from './modules/textures.js';
import { renderIcons } from './modules/icons.js';
import { initNav } from './modules/nav.js';
import { initExplorer } from './modules/explorer.js';
import { initSuggest } from './modules/suggest.js';
import { renderIslandMap } from './modules/island-map.js';

const textures = initTextures();
renderIcons();
document.querySelector('[data-year]').textContent = new Date().getFullYear();

const lenis = createSmoothScroll();
initNav(lenis);
const explorer = initExplorer(lenis);
initSuggest(explorer);
renderIslandMap(document.querySelector('[data-island-map]'), textures, (id) => explorer?.focus(id));

// Hero stats count up from the real data.
document.querySelectorAll('[data-stat]').forEach((el) => {
  const target = explorer?.counts[el.dataset.stat] ?? Number(el.textContent);
  if (reducedMotion) {
    el.textContent = target;
    return;
  }
  const n = { v: 0 };
  gsap.to(n, { v: target, duration: 1.6, ease: 'expo.out', delay: 0.5, onUpdate: () => (el.textContent = Math.round(n.v)) });
});

if (!reducedMotion) {
  gsap.from('[data-ghero]', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.1 });
  gsap.from('.explorer__map', { clipPath: 'circle(0% at 70% 50%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.explorer', start: 'top 75%', once: true } });
  gsap.utils.toArray('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      aria: 'auto',
      onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 86%', once: true } }),
    });
  });
  ScrollTrigger.batch('.tips__list li', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.from(els, { y: 40, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.08 }),
  });
  gsap.from('.suggest__form', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.suggest__form', start: 'top 85%', once: true } });
}

document.fonts.ready.then(() => ScrollTrigger.refresh());
