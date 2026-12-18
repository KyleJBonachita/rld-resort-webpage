import { CURATED, CATEGORIES, RLD } from '../data/curated.js';
import { distanceKm, formatKm } from './geo.js';

const PICKS = ['cambugahay', 'balete', 'paliton', 'boulevard'];

export function renderExplorePicks() {
  const list = document.querySelector('[data-explore-picks]');
  if (!list) return;
  list.innerHTML = PICKS.map((id) => {
    const p = CURATED.find((x) => x.id === id);
    const cat = CATEGORIES.find((c) => c.id === p.cats[0]);
    return `<li><a href="guide.html#${p.id}">
      <span class="explore__icon" style="--c:${cat.color}"><i data-lucide="${cat.icon}"></i></span>
      <span><strong>${p.name}</strong><small>${p.town} · ${formatKm(distanceKm(RLD, p))} from RLD</small></span>
      <span class="explore__go"><i data-lucide="arrow-right"></i></span>
    </a></li>`;
  }).join('');
}
