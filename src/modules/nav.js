import { gsap, ScrollTrigger, reducedMotion, scrollToTarget } from './motion.js';

export function initNav(lenis) {
  const nav = document.querySelector('[data-nav]');
  const toggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('menu');
  const dock = document.querySelector('[data-dock]');
  let menuOpen = false;

  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-solid', y > 30);
      nav.classList.toggle('is-hidden', !menuOpen && y > 500 && self.direction === 1);
    },
  });

  // Active section dot
  const links = [...nav.querySelectorAll('.nav__links a')];
  links.forEach((link) => {
    const href = link.getAttribute('href');
    const section = href.startsWith('#') && document.querySelector(href);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => link.classList.toggle('is-active', self.isActive),
    });
  });

  // Mobile action dock: after the hero, hidden while the form is on screen.
  if (dock && document.querySelector('.hero') && document.querySelector('#inquire')) {
    let pastHero = false;
    let atForm = false;
    const sync = () => dock.classList.toggle('is-shown', pastHero && !atForm && !menuOpen);
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom 40%', onEnter: () => ((pastHero = true), sync()), onLeaveBack: () => ((pastHero = false), sync()) });
    ScrollTrigger.create({ trigger: '#inquire', start: 'top 80%', end: 'bottom 20%', onToggle: (s) => ((atForm = s.isActive), sync()) });
    nav.syncDock = sync;
  }

  // Mobile menu: the tide rolls up and the links bob in.
  const tide = menu.querySelector('.menu__tide');
  const items = menu.querySelectorAll('.menu__links a, .menu__contact a');

  function open() {
    menuOpen = true;
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    nav.classList.remove('is-hidden');
    lenis?.stop();
    document.body.classList.add('is-locked');
    nav.syncDock?.();
    if (!reducedMotion) {
      gsap.fromTo(tide, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out' });
      gsap.fromTo(items, { y: 50, opacity: 0, rotate: 4 }, { y: 0, opacity: 1, rotate: 0, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.05, delay: 0.15 });
    }
    items[0].focus({ preventScroll: true });
  }

  function close(target) {
    menuOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    lenis?.start();
    document.body.classList.remove('is-locked');
    nav.syncDock?.();
    const done = () => {
      menu.hidden = true;
      if (target) scrollToTarget(lenis, target);
    };
    if (reducedMotion) return done();
    gsap.to(items, { opacity: 0, y: -20, duration: 0.25, stagger: 0.02 });
    gsap.to(tide, { yPercent: 110, duration: 0.6, ease: 'power3.in', onComplete: done });
  }

  toggle.addEventListener('click', () => (menuOpen ? close() : open()));
  menu.querySelectorAll('.menu__links a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      close(a.getAttribute('href'));
    }),
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) {
      close();
      toggle.focus();
    }
  });
}
