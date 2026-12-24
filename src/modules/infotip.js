// A small "i" button with a tip bubble. The tip shows by itself the first time its section scrolls into view, fades
// after a few seconds, and comes back on hover, focus or tap.
export function initInfotip(root, { autoShowOn } = {}) {
  const btn = root?.querySelector('[data-infotip-btn]');
  if (!btn) return { show() {}, hide() {}, flash() {} };
  let timer;
  const hide = () => {
    clearTimeout(timer);
    root.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
  };
  const show = (ms) => {
    if (root.hidden) return;
    clearTimeout(timer);
    root.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    if (ms) timer = setTimeout(hide, ms);
  };
  btn.addEventListener('click', () => (root.classList.contains('is-open') ? hide() : show(7000)));
  root.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && show());
  root.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && hide());
  btn.addEventListener('focus', () => show());
  btn.addEventListener('blur', hide);
  document.addEventListener('keydown', (e) => e.key === 'Escape' && hide());
  if (autoShowOn) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        setTimeout(() => show(5000), 700);
      },
      { threshold: 0.35 },
    );
    io.observe(autoShowOn);
  }
  return { show, hide, flash: () => show(3500) };
}
