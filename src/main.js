import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/figtree';
import './styles/tokens.css';
import './styles/base.css';
import './styles/chrome.css';
import './styles/sections.css';
import './styles/textures.css';

import { ScrollTrigger, createSmoothScroll } from './modules/motion.js';
import { runIntro, canRunTrip } from './modules/intro.js';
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

initTextures();
renderExplorePicks();
renderIcons();

document.querySelector('[data-year]').textContent = new Date().getFullYear();

const lenis = createSmoothScroll();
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
initLazyMap();
initConfetti();

runIntro(lenis).then(() => hero.play());

// Replay the boat trip on demand.
if (canRunTrip()) {
  document.querySelectorAll('[data-replay-trip]').forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener('click', () => runIntro(lenis, { trip: 'force' }));
  });
}

document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
