import { gsap, ScrollTrigger, SplitText, reducedMotion } from './motion.js';

const once = (trigger, start = 'top 82%') => ({ trigger, start, once: true });

export function initReveals() {
  if (reducedMotion) return;

  // Headings rise line by line out of a mask, like surfacing from the water.
  gsap.utils.toArray('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      linesClass: 'split-line',
      mask: 'lines',
      autoSplit: true,
      aria: 'auto',
      onSplit: (self) =>
        gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: once(el, 'top 86%') }),
    });
  });

  gsap.utils.toArray('.welcome__head .lede, .stay__head .lede, .celebrate .lede, .location .lede, .night .lede, .inquire .lede, .faq .lede, .gallery__meta').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', delay: 0.15, scrollTrigger: once(el, 'top 88%') });
  });

  // Ways: photo washes in from below with a wave-like clip, the outline word slides across.
  gsap.utils.toArray('[data-way]').forEach((way, i) => {
    const tl = gsap.timeline({ scrollTrigger: once(way, 'top 78%') });
    tl.from(way.querySelector('.way__img'), { clipPath: 'inset(100% 0% 0% 0% round 16px)', duration: 1.3, ease: 'expo.out' })
      .from(way.querySelector('.way__img img'), { scale: 1.35, duration: 1.6, ease: 'expo.out' }, 0)
      .from(way.querySelector('.way__word'), { xPercent: i % 2 ? 30 : -30, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.1)
      .from(way.querySelectorAll('h3, .way__body > p:not(.way__word), .link'), { y: 20, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, 0.3);
  });

  gsap.utils.toArray('[data-room]').forEach((room) => {
    gsap.from(room.querySelector('.room__img'), { y: 80, rotate: 8, scale: 0.9, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: once(room) });
    gsap.from(room.querySelectorAll('.room__body > *, .ticks li'), { y: 22, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, delay: 0.2, scrollTrigger: once(room, 'top 70%') });
  });

  pop('.perks li');
  pop('.channels li');
  pop('.qa');
  pop('.footer__links a', 0.03);
  pop('.celebrate .ticks li');

  // Celebration photos fly in like tossed polaroids.
  const photos = document.querySelector('[data-celebrate-photos]');
  if (photos) {
    gsap.from(photos.children, { y: 120, rotate: (i) => (i ? 25 : -25), scale: 0.7, opacity: 0, duration: 1.4, ease: 'back.out(1.4)', stagger: 0.18, scrollTrigger: once(photos) });
    gsap.to('.celebrate__b', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: photos, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  // Map opens like a ripple.
  const map = document.querySelector('[data-map]');
  if (map) gsap.from(map, { clipPath: 'circle(0% at 50% 50%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: once(map, 'top 75%') });
  gsap.from('.location__gate .plate', { rotate: -14, y: 60, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: once('.location__gate') });

  gsap.from('.night__video', { scale: 0.86, opacity: 0, filter: 'blur(12px)', duration: 1.4, ease: 'expo.out', scrollTrigger: once('.night__video') });
  gsap.from('.form', { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: once('.form') });

  // Island layers when not pinned (mobile / tablet).
  gsap.matchMedia().add('(max-width: 960px)', () => {
      gsap.utils.toArray('.layer').forEach((layer, i) => {
        const tl = gsap.timeline({ scrollTrigger: once(layer, 'top 75%') });
        tl.from(layer.querySelector('.layer__word'), { xPercent: i % 2 ? 20 : -20, opacity: 0, duration: 1.1, ease: 'expo.out' })
          .from(layer.querySelectorAll('h3, .layer__text p:last-child'), { y: 20, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, 0.15)
          .from(layer.querySelector('.layer__img'), { y: 60, rotate: i % 2 ? -10 : 10, opacity: 0, duration: 1.2, ease: 'back.out(1.5)' }, 0.2);
      });
  });
}

function pop(selector, each = 0.08) {
  ScrollTrigger.batch(selector, {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.from(els, { y: 40, scale: 0.92, opacity: 0, duration: 0.9, ease: 'back.out(1.7)', stagger: each }),
  });
}
