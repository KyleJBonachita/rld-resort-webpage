import { createElement, Play, Pause } from 'lucide';
import { gsap, reducedMotion } from './motion.js';

export function initFaq() {
  document.querySelectorAll('[data-faq] .qa').forEach((qa, i) => {
    const btn = qa.querySelector('button');
    const panel = qa.querySelector('.qa__a');
    panel.id = `faq-${i}`;
    panel.setAttribute('role', 'region');
    btn.setAttribute('aria-controls', panel.id);
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      qa.classList.toggle('is-open', open);
    });
  });
}

export function initNightVideo() {
  const video = document.querySelector('[data-night-video]');
  const btn = document.querySelector('[data-video-toggle]');
  if (!video || !btn) return;
  let userPaused = false;

  const render = () => {
    const playing = !video.paused;
    btn.replaceChildren(createElement(playing ? Pause : Play));
    btn.setAttribute('aria-label', playing ? 'Pause nighttime tour' : 'Play nighttime tour');
    btn.classList.toggle('is-playing', playing);
  };
  video.addEventListener('play', render);
  video.addEventListener('pause', render);
  btn.addEventListener('click', () => {
    userPaused = !video.paused;
    video.paused ? video.play() : video.pause();
  });

  if (reducedMotion) return;
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !userPaused) video.play().catch(() => {});
      else if (!entry.isIntersecting) video.pause();
    },
    { threshold: 0.5 },
  ).observe(video);
}

/** Google Maps loads well before it scrolls into view (and in the background after the intro on fast connections);
 * until then the page shows its own lightweight map of the area. */
export function initLazyMap(afterIntro = Promise.resolve()) {
  const frame = document.querySelector('[data-map] iframe');
  if (!frame) return;
  const box = frame.closest('[data-map]');
  frame.addEventListener('load', () => frame.src && box.classList.add('is-loaded'));
  const load = () => {
    if (!frame.src) frame.src = frame.dataset.src;
  };
  new IntersectionObserver(
    ([entry], obs) => {
      if (!entry.isIntersecting) return;
      load();
      obs.disconnect();
    },
    { rootMargin: '150% 0px' },
  ).observe(frame);
  const net = navigator.connection;
  if (net?.saveData || /2g|3g/.test(net?.effectiveType || '')) return;
  afterIntro.then(() => setTimeout(() => (window.requestIdleCallback || setTimeout)(load), 2500));
}

const CONFETTI = ['#ffc93c', '#5fb8e8', '#23774a', '#fff7e8', '#ecd6ae', '#8fd19e'];

export function initConfetti() {
  if (reducedMotion) return;
  document.querySelectorAll('[data-confetti]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const r = btn.getBoundingClientRect();
      for (let i = 0; i < 36; i++) {
        const bit = document.createElement('span');
        bit.className = 'confetti';
        bit.style.background = CONFETTI[i % CONFETTI.length];
        bit.style.left = `${r.left + r.width / 2}px`;
        bit.style.top = `${r.top + r.height / 2}px`;
        if (i % 3 === 0) bit.style.borderRadius = '50%';
        document.body.append(bit);
        gsap
          .timeline({ onComplete: () => bit.remove() })
          .to(bit, { x: gsap.utils.random(-240, 240), y: gsap.utils.random(-280, -80), rotate: gsap.utils.random(-360, 360), duration: 0.7, ease: 'expo.out' })
          .to(bit, { y: '+=320', opacity: 0, rotate: '+=180', duration: 1.1, ease: 'power1.in' });
      }
    }),
  );
}
