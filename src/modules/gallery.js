import { gsap, DESKTOP, reducedMotion } from './motion.js';

export function initGallery(lenis) {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;
  const track = gallery.querySelector('[data-gallery]');
  const shots = [...track.querySelectorAll('.shot')];
  gallery.querySelector('[data-gallery-count]').textContent = shots.length;

  // Fetch and decode the thumbnails before the visitor reaches the carousel, so nothing decodes mid-scroll.
  const imgs = shots.map((s) => s.querySelector('img'));
  new IntersectionObserver(
    ([entry], obs) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      imgs.forEach((img) => {
        img.loading = 'eager';
        img.decode?.().catch(() => {});
      });
    },
    { rootMargin: '1500px 0px' },
  ).observe(gallery);

  // Desktop: vertical scroll drives a horizontal walk along the photos.
  gsap.matchMedia().add(DESKTOP, () => {
    gallery.classList.add('is-pinned');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const move = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      // Lenis already smooths the scroll; scrub: true follows it directly instead of adding a second delay.
      scrollTrigger: { trigger: gallery, pin: '.gallery__pin', start: 'top top', end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
    });
    shots.forEach((shot) => {
      gsap.from(shot.querySelector('button'), {
        rotate: gsap.utils.random(-9, 9), scale: 0.88, ease: 'none',
        scrollTrigger: { trigger: shot, containerAnimation: move, start: 'left 102%', end: 'left 72%', scrub: true },
      });
    });
    return () => gallery.classList.remove('is-pinned');
  });

  initLightbox(shots, lenis);
}

function initLightbox(shots, lenis) {
  const dialog = document.querySelector('[data-lightbox]');
  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('[data-lb-caption]');
  const count = dialog.querySelector('[data-lb-count]');
  const items = shots.map((s) => {
    const img = s.querySelector('img');
    return { src: img.dataset.full || img.src, alt: img.alt, label: s.querySelector('span').textContent };
  });
  let index = 0;
  let opener = null;

  function show(i, dir = 0) {
    index = (i + items.length) % items.length;
    const item = items[index];
    img.src = item.src;
    img.alt = item.alt;
    caption.textContent = item.label;
    count.textContent = `${index + 1} / ${items.length}`;
    if (!reducedMotion) gsap.fromTo(img, { x: dir * 60, opacity: 0, scale: 0.96 }, { x: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' });
  }

  shots.forEach((shot, i) =>
    shot.querySelector('button').addEventListener('click', (e) => {
      opener = e.currentTarget;
      show(i);
      dialog.showModal();
      lenis?.stop();
    }),
  );

  dialog.addEventListener('close', () => {
    lenis?.start();
    opener?.focus();
  });
  dialog.querySelector('[data-lb-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-lb-prev]').addEventListener('click', () => show(index - 1, -1));
  dialog.querySelector('[data-lb-next]').addEventListener('click', () => show(index + 1, 1));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.tagName === 'FIGURE') dialog.close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(index + 1, 1);
    if (e.key === 'ArrowLeft') show(index - 1, -1);
  });

  let startX = null;
  img.addEventListener('pointerdown', (e) => (startX = e.clientX));
  img.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) dx < 0 ? show(index + 1, 1) : show(index - 1, -1);
  });
}
