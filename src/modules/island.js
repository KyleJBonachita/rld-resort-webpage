import { gsap, DESKTOP, scrollToTarget } from './motion.js';

/** Desktop: the island's layers stack up one wave at a time while the section is pinned. */
export function initIsland(lenis) {
  const island = document.querySelector('.island');
  if (!island) return;
  const layers = gsap.utils.toArray('.layer', island);
  const progress = island.querySelector('.island__progress');

  gsap.matchMedia().add(DESKTOP, () => {
    island.classList.add('is-pinned');
    progress.innerHTML = '';
    const buttons = layers.map((layer, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = layer.querySelector('.layer__word').textContent;
      b.addEventListener('click', () => jump(i));
      progress.append(b);
      return b;
    });

    gsap.set(layers.slice(1), { yPercent: 102 });
    const tl = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        trigger: island,
        pin: '.island__pin',
        start: 'top top',
        end: () => `+=${window.innerHeight * (layers.length - 1)}`,
        scrub: 0.8,
        snap: { snapTo: 'labelsDirectional', duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' },
        invalidateOnRefresh: true,
        onUpdate: (self) => setActive(Math.round(self.progress * (layers.length - 1))),
      },
    });
    tl.addLabel('l0');
    layers.slice(1).forEach((layer, n) => {
      const prev = layers[n];
      tl.to(layer, { yPercent: 0 })
        .from(layer.querySelector('.layer__img'), { y: 220, rotate: n % 2 ? 14 : -14 }, '<')
        .from(layer.querySelector('.layer__word'), { clipPath: 'inset(0% 100% 0% 0%)' }, '<0.35')
        .to(prev.querySelectorAll('.layer__text, .layer__img'), { y: -90, scale: 0.92, opacity: 0.35 }, '<')
        .addLabel(`l${n + 1}`);
    });

    function setActive(i) {
      buttons.forEach((b, j) => {
        b.classList.toggle('is-active', i === j);
        b.setAttribute('aria-current', i === j ? 'step' : 'false');
      });
    }
    function jump(i) {
      const st = tl.scrollTrigger;
      const y = st.start + (st.end - st.start) * (tl.labels[`l${i}`] / tl.duration());
      if (lenis) lenis.scrollTo(y, { duration: 1.2 });
      else scrollToTarget(null, y);
    }
    setActive(0);

    return () => {
      island.classList.remove('is-pinned');
      progress.innerHTML = '';
    };
  });
}
