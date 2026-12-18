import { gsap, SplitText, reducedMotion } from './motion.js';

/** Builds the hero entrance paused, so it is staged under the intro. Call .play() when the tide recedes. */
export function createHero() {
  if (reducedMotion) return { play() {} };

  const split = SplitText.create('[data-hero-title]', { type: 'chars', charsClass: 'char', aria: 'auto' });
  const chars = split.chars;

  const tl = gsap.timeline({ paused: true, onComplete: bob });
  tl.from(chars, { yPercent: 130, rotate: () => gsap.utils.random(-16, 16), opacity: 0, duration: 1.05, ease: 'back.out(1.9)', stagger: 0.045 })
    .from('[data-hero-plate] .plate', { scale: 0.78, rotate: 10, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.1)
    .from('[data-hero-fade]', { y: 28, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1 }, 0.35)
    .from('.sticker', { scale: 0, rotate: -120, duration: 1.1, ease: 'back.out(2)' }, 0.6)
    .from('.hero__caption', { y: 24, opacity: 0, duration: 0.7, ease: 'back.out(2)' }, 0.85);

  function bob() {
    gsap.to(chars, { y: -7, duration: 1.7, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.13, from: 'start' } });
  }

  const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero__plate', { yPercent: -14, rotate: -3, ease: 'none', scrollTrigger: st });
  gsap.to('.hero__copy', { y: 80, opacity: 0.2, ease: 'none', scrollTrigger: st });

  return tl;
}
