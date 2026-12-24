import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/figtree';
import './styles/tokens.css';
import './styles/base.css';
import './styles/chrome.css';
import './styles/sections.css';
import './styles/textures.css';

import { ScrollTrigger, createSmoothScroll } from './modules/motion.js';
import { runIntro, canRunTour } from './modules/intro.js';
import { initTextures } from './modules/textures.js';
import { renderIcons } from './modules/icons.js';
import { renderExplorePicks } from './modules/explore.js';
import { createHero } from './modules/hero.js';
import { initReveals } from './modules/reveals.js';
import { initIsland } from './modules/island.js';
import { initGallery } from './modules/gallery.js';
import { createFireflies } from './modules/fireflies.js';
import { initDayCycle } from './modules/daycycle.js';
import { initNav } from './modules/nav.js';
import { initInquiry } from './modules/inquiry.js';
import { initFaq, initNightVideo, initLazyMap, initConfetti } from './modules/extras.js';

const textures = initTextures();
renderExplorePicks();
renderIcons();

document.querySelector('[data-year]').textContent = new Date().getFullYear();

const lenis = createSmoothScroll();
// Start the intro first, so the island tour downloads while the CSS sunrise plays.
const introDone = runIntro(lenis, { textures });
const hero = createHero();
const fireflies = createFireflies(document.querySelector('.sky__fireflies'));

initDayCycle(fireflies);
initIsland(lenis);
initGallery(lenis);
initReveals();
initNav(lenis);
initInquiry();
initFaq();
initNightVideo();
initLazyMap(introDone);
initConfetti();

introDone.then(() => hero.play());

// Replay the island tour on demand.
if (canRunTour()) {
  document.querySelectorAll('[data-replay-tour]').forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener('click', () => runIntro(lenis, { tour: 'force', textures }));
  });
}

document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
