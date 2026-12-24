// One-line chip rows that never show a scrollbar: fading edges and arrow buttons appear only when there is more to
// see, the mouse wheel and dragging scroll sideways, and the selected chip is kept in view.
const ARROW = '<svg class="lucide" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

export function initChipbar(bar) {
  const row = bar?.querySelector('.chips');
  if (!row) return null;
  row.setAttribute('data-lenis-prevent-wheel', '');
  const button = (dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chipbar__btn chipbar__btn--${dir}`;
    b.tabIndex = -1; // keyboard users tab through the chips themselves
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = ARROW;
    b.addEventListener('click', () => row.scrollBy({ left: (dir === 'prev' ? -0.7 : 0.7) * row.clientWidth, behavior: 'smooth' }));
    bar.append(b);
  };
  button('prev');
  button('next');

  const update = () => {
    const max = row.scrollWidth - row.clientWidth;
    bar.classList.toggle('can-prev', row.scrollLeft > 4);
    bar.classList.toggle('can-next', row.scrollLeft < max - 4);
  };
  row.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(row);
  new MutationObserver(() => requestAnimationFrame(update)).observe(row, { childList: true });

  // A vertical wheel scrolls the row sideways, until it reaches an end.
  row.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = row.scrollWidth - row.clientWidth;
      if (max <= 0 || (e.deltaY < 0 && row.scrollLeft <= 0) || (e.deltaY > 0 && row.scrollLeft >= max)) return;
      e.preventDefault();
      row.scrollLeft += e.deltaY;
    },
    { passive: false },
  );

  // Drag to scroll with a mouse (touch scrolls natively). A drag doesn't count as a click on a chip.
  let drag = null;
  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: row.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    if (drag.moved) row.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (drag?.moved) row.addEventListener('click', (e) => (e.stopPropagation(), e.preventDefault()), { capture: true, once: true });
    drag = null;
  });

  row.addEventListener('click', () =>
    requestAnimationFrame(() => {
      const on = row.querySelector('[aria-pressed="true"]');
      if (!on) return;
      const { left, right } = on.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      if (left < box.left + 32) row.scrollBy({ left: left - box.left - 40, behavior: 'smooth' });
      else if (right > box.right - 32) row.scrollBy({ left: right - box.right + 40, behavior: 'smooth' });
    }),
  );
  update();
  return { update };
}
