// Refreshes src/data/routes.json: real road routes (OpenStreetMap roads, via the public OSRM router) from RLD Resort to
// the island highlights, the coastal loop, and the guide's day plans. Paths are stored in the island outline's SVG
// coordinates, simplified for drawing, with the road distance in km.
// Usage: npm run routes
import { writeFile } from 'node:fs/promises';
import { CURATED, RLD } from '../src/data/curated.js';
import { PLANS, SPOTS } from '../src/data/guide.js';
import { project } from '../src/data/island-outline.js';

const OSRM = 'https://router.project-osrm.org/route/v1/driving/';
const UA = 'rld-resort-site/1.0 (rldresort2024@gmail.com)';
const byId = Object.fromEntries(CURATED.map((p) => [p.id, p]));
const TOUR = ['cambugahay', 'lazi-church', 'balete', 'salagdoong', 'bandilaan', 'paliton', 'capilay', 'tubod'];
// The coastal ring road: routed through every town in order, so the router stays on the coast.
const LOOP = [
  { lat: 9.21402, lng: 123.51392 }, { lat: 9.24829, lng: 123.59131 }, { lat: 9.2766, lng: 123.64695 }, { lat: 9.19596, lng: 123.65481 },
  { lat: 9.1286, lng: 123.63377 }, { lat: 9.12094, lng: 123.57549 }, { lat: 9.15833, lng: 123.49358 }, { lat: 9.21402, lng: 123.51392 },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function route(points) {
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(';');
  const res = await fetch(`${OSRM}${coords}?overview=full&geometries=geojson`, { headers: { 'User-Agent': UA } });
  const data = await res.json();
  if (data.code !== 'Ok') throw new Error(`OSRM: ${data.code} ${data.message || ''}`);
  await sleep(1100); // be gentle with the public demo server
  const r = data.routes[0];
  return { km: +(r.distance / 1000).toFixed(1), line: r.geometry.coordinates.map(([lng, lat]) => project({ lat, lng })) };
}

/** Douglas–Peucker simplification in SVG units. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  const len = Math.hypot(bx - ax, by - ay);
  let max = 0;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    // Loops start and end at the same point, so measure from that point instead of from a line.
    const d = len ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len : Math.hypot(px - ax, py - ay);
    if (d > max) [max, at] = [d, i];
  }
  if (max <= tol) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}
const toPath = (line, tol = 1.2) => simplify(line, tol).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

const out = { source: 'Road data © OpenStreetMap contributors, routed with OSRM', km: {}, tour: {}, plans: {} };
for (const id of new Set([...TOUR, ...SPOTS.map((s) => s.map)])) {
  const r = await route([RLD, byId[id]]);
  out.km[id] = r.km;
  if (TOUR.includes(id)) out.tour[id] = { km: r.km, d: toPath(r.line) };
  console.log(`${id}: ${r.km} km`);
}
const loop = await route(LOOP);
out.loop = { km: loop.km, d: toPath(loop.line) };
console.log(`loop: ${loop.km} km`);
for (const plan of PLANS) {
  const r = await route([RLD, ...plan.stops.map(([id]) => byId[id]), RLD]);
  out.plans[plan.id] = { km: r.km, d: toPath(r.line, 1.5) };
  console.log(`plan ${plan.id}: ${r.km} km`);
}
await writeFile(new URL('../src/data/routes.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log('Wrote src/data/routes.json');
