import { gsap, reducedMotion } from './motion.js';

const SEEN = 'rld:trip-seen';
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

export function canRunTrip() {
  if (reducedMotion || navigator.connection?.saveData) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Sun + wordmark, then (first visit per session) the 3D boat trip to RLD, then the tide reveals the page.
 * Resolves when the page should start its own entrance.
 * @param {{ trip?: 'auto' | 'force' | 'never' }} options
 */
export function runIntro(lenis, { trip = 'auto' } = {}) {
  let el = document.querySelector('.intro');
  if (!el && pristine) {
    el = pristine.cloneNode(true);
    document.body.prepend(el);
  }
  if (!el) return Promise.resolve();
  if (reducedMotion) {
    el.remove();
    return Promise.resolve();
  }

  const wantTrip = trip !== 'never' && canRunTrip() && (trip === 'force' || !storage.get(SEEN));
  const tripReady = wantTrip
    ? import('../trip/index.js')
        .then((m) => m.createTrip(el))
        .catch((err) => {
          console.warn('Island trip unavailable, using the short intro.', err);
          return null;
        })
    : Promise.resolve(null);

  lenis?.stop();
  document.body.classList.add('is-locked');
  const q = (s) => el.querySelector(s);
  const skip = q('.intro__skip');
  const status = q('.intro__status');

  return new Promise((resolve) => {
    let released = false;
    let finished = false;
    let tripInstance = null;
    let current = null;

    const release = () => {
      if (released) return;
      released = true;
      resolve();
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      release();
      current?.kill();
      tripInstance?.dispose();
      tripReady.then((t) => t?.dispose());
      el.remove();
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
      const letters = el.querySelectorAll('.intro__word span');
      const tide = q('.intro__tide');
      const foam = q('.intro__foam');
      gsap.set([tide, foam], { y: 0, yPercent: 110 });

      // 1. The sun rises over RLD Resort.
      current = gsap.timeline();
      current
        .from('.intro__sun', { yPercent: 90, scale: 0.55, duration: 1.2, ease: 'expo.out' })
        .from('.intro__rays', { scale: 0.4, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.1)
        .from(letters, { yPercent: -160, rotate: (i) => [-14, 9, -7][i], opacity: 0, duration: 0.95, ease: 'back.out(2.2)', stagger: 0.09 }, 0.25)
        .from('.intro__resort', { y: 24, opacity: 0, letterSpacing: '0.8em', duration: 0.9, ease: 'expo.out' }, 0.65)
        .from('.intro__sub', { y: 18, opacity: 0, duration: 0.6, ease: 'expo.out' }, 0.9)
        .from(skip, { opacity: 0, duration: 0.4 }, 0.6)
        .to(letters, { y: -12, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: 0.07 }, 1.3)
        .to({}, { duration: 0.5 });
      await current;
      if (finished) return;

      // 2. The island trip, when it is ready in time.
      if (wantTrip) {
        const slowNote = setTimeout(() => gsap.to(status, { opacity: 1, duration: 0.4 }), 400);
        const bob = gsap.to(letters, { y: -10, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.1 });
        tripInstance = await Promise.race([tripReady, wait(7000).then(() => null)]);
        clearTimeout(slowNote);
        bob.kill();
        if (finished) return;
        if (tripInstance) {
          current = gsap.timeline();
          current
            .to(status, { opacity: 0, duration: 0.2 }, 0)
            .to('.intro__word, .intro__resort, .intro__sub', { y: -60, opacity: 0, duration: 0.5, ease: 'power2.in', stagger: 0.04 }, 0)
            .to('.intro__sun', { scale: 9, duration: 1, ease: 'power3.in' }, 0.1)
            .to('.intro__rays', { scale: 3, opacity: 0, duration: 0.9, ease: 'power2.in' }, 0.1)
            .fromTo(tripInstance.el, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power1.out' }, 0.8)
            .set('.intro__sky', { autoAlpha: 0 });
          const arrived = new Promise((r) => current.call(() => tripInstance.play().then(r), null, 0.75));
          await arrived;
          storage.set(SEEN, '1');
        }
      }
      if (finished) return;

      // 3. The tide washes over, then pulls back to reveal the page.
      current = gsap.timeline();
      current
        .to(foam, { yPercent: -4, duration: 1, ease: 'power2.inOut' }, 0)
        .to(tide, { yPercent: -10, duration: 1, ease: 'power2.inOut' }, 0.08)
        .to('.intro__word, .intro__resort, .intro__sub', { y: -70, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.2)
        .add(() => {
          tripInstance?.dispose();
          tripInstance = null;
          gsap.set('.intro__sky, .intro__skip', { autoAlpha: 0 });
        }, 1.1)
        .add(release, 1.1)
        .to(tide, { yPercent: 118, duration: 1.15, ease: 'power3.inOut' }, 1.1)
        .to(foam, { yPercent: 118, duration: 1.15, ease: 'power3.inOut' }, 1.23);
      await current;
      finish();
    })();
  });
}
