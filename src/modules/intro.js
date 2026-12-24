import { gsap, reducedMotion } from './motion.js';

const SEEN = 'rld:tour-seen';
// The CSS sunrise (chrome.css) lands the wordmark at about this point.
const ENTRANCE_MS = 2100;
const pristine = document.querySelector('.intro')?.cloneNode(true);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const storage = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {}
  },
};

/** The island tour is skipped for reduced motion, Data Saver, and 2G connections. */
export function canRunTour() {
  const c = navigator.connection;
  return !reducedMotion && !c?.saveData && !/2g$/.test(c?.effectiveType || '');
}

let tourModule;
const loadTour = () => (tourModule ??= import('../tour/index.js'));

/** How long the CSS intro has been playing, so JS picks up exactly where the CSS is. */
function elapsed(el) {
  const t = el.querySelector('.intro__sun')?.getAnimations?.()[0]?.currentTime;
  return typeof t === 'number' ? t : performance.now();
}

/**
 * Sun + wordmark (pure CSS), then on the first visit per session the island tour, then the tide reveals the page.
 * Resolves when the page should start its own entrance.
 * @param {{ tour?: 'auto' | 'force' | 'never', textures?: Record<string, string> }} options
 */
export function runIntro(lenis, { tour = 'auto', textures } = {}) {
  let el = document.querySelector('.intro');
  if (!el && pristine) {
    el = pristine.cloneNode(true);
    document.body.prepend(el);
  }
  if (!el || el.classList.contains('is-live')) return Promise.resolve(); // missing, or already playing
  el.classList.add('is-live');
  if (reducedMotion) {
    el.remove();
    return Promise.resolve();
  }

  const wantTour = tour !== 'never' && canRunTour() && (tour === 'force' || !storage.get(SEEN));
  const tourReady = wantTour
    ? loadTour()
        .then((m) => m.createTour(el, { textures }))
        .catch((err) => {
          console.warn('Island tour unavailable, using the short intro.', err);
          return null;
        })
    : Promise.resolve(null);

  lenis?.stop();
  document.body.classList.add('is-locked');
  // The page behind can't take focus or clicks while the intro plays (so Space can't press a button back there).
  const behind = [...document.body.children].filter((n) => n !== el && !n.inert);
  behind.forEach((n) => (n.inert = true));
  const q = (s) => el.querySelector(s);
  const skip = q('.intro__skip');

  return new Promise((resolve) => {
    let released = false;
    let finished = false;
    let tourInstance = null;
    let current = null;

    const release = () => {
      if (released) return;
      released = true;
      resolve();
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      if (wantTour) storage.set(SEEN, '1');
      release();
      current?.kill();
      tourInstance?.dispose();
      tourReady.then((t) => t?.dispose());
      el.remove();
      behind.forEach((n) => (n.inert = false));
      document.body.classList.remove('is-locked');
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
    function onKey(e) {
      if (e.key === 'Escape') finish();
    }
    skip.tabIndex = 0;
    skip.addEventListener('click', finish);
    window.addEventListener('keydown', onKey);

    (async () => {
      const tide = q('.intro__tide');
      const foam = q('.intro__foam');
      gsap.set([tide, foam], { y: 0, yPercent: 110 });

      // 1. The CSS sunrise is already playing (it started with the first paint). Let the wordmark land.
      await wait(Math.max(0, ENTRANCE_MS - elapsed(el)));
      if (finished) return;

      // 2. The island tour, when it is ready in time. A slow connection gets a short note, then the plain intro.
      if (wantTour) {
        const slowNote = setTimeout(() => el.classList.add('is-waiting'), 900);
        tourInstance = await Promise.race([tourReady, wait(6000).then(() => null)]);
        clearTimeout(slowNote);
        el.classList.remove('is-waiting');
        if (finished) return;
        if (tourInstance) {
          // Seen once it starts, so skipping it also keeps it from replaying on the next page this session.
          storage.set(SEEN, '1');
          await tourInstance.play();
        }
      }
      if (finished) return;

      // 3. The tide washes over, then pulls back to reveal the page.
      current = gsap.timeline();
      current
        .to(foam, { yPercent: -4, duration: 1, ease: 'power2.inOut' }, 0)
        .to(tide, { yPercent: -10, duration: 1, ease: 'power2.inOut' }, 0.08)
        .to(q('.intro__mark'), { y: -70, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.2)
        .add(() => {
          tourInstance?.dispose();
          tourInstance = null;
          gsap.set([q('.intro__sky'), skip], { autoAlpha: 0 });
        }, 1.1)
        .add(release, 1.1)
        .to(tide, { yPercent: 118, duration: 1.15, ease: 'power3.inOut' }, 1.1)
        .to(foam, { yPercent: 118, duration: 1.15, ease: 'power3.inOut' }, 1.23);
      await current;
      finish();
    })();
  });
}
