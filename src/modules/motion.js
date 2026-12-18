import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DESKTOP = '(min-width: 961px) and (prefers-reduced-motion: no-preference)';

export const navOffset = () => -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76) - 8;

export function createSmoothScroll() {
  if (reducedMotion) return null;
  const lenis = new Lenis({ lerp: 0.11, anchors: { offset: navOffset() }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollToTarget(lenis, target) {
  if (lenis) lenis.scrollTo(target, { offset: navOffset(), duration: 1.4 });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    const y = typeof target === 'number' ? target : el.getBoundingClientRect().top + window.scrollY + navOffset();
    window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
  }
}

export { gsap, ScrollTrigger, SplitText };
