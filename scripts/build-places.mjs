// Refreshes src/data/osm-places.json from OpenStreetMap (Overpass API).
// Usage: npm run places            (fetch live)
//        npm run places -- file.json  (use a saved Overpass response)
import { readFile, writeFile } from 'node:fs/promises';

const BBOX = '9.08,123.43,9.33,123.76';
const QUERY = `[out:json][timeout:90];(
nwr["amenity"~"^(restaurant|cafe|fast_food|ice_cream|bar|marketplace|pharmacy|atm|bank|hospital|clinic|fuel|ferry_terminal|police|post_office)$"](${BBOX});
nwr["shop"~"^(bakery|pastry|confectionery|coffee|mall|supermarket|department_store|chemist|laundry|dry_cleaning)$"](${BBOX});
);out center tags;`;
const MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];

const TOWNS = {
  Siquijor: [9.21402, 123.51392], Larena: [9.24829, 123.59131], 'Enrique Villanueva': [9.2766, 123.64695],
  Maria: [9.19596, 123.65481], Lazi: [9.1286, 123.63377], 'San Juan': [9.15833, 123.49358],
};

const CHAINS = /jollibee|mcdonald|chowking|mang inasal|greenwich|7-eleven|kfc/i;
const LOCAL = [
  [/native delicac/i, 'Native delicacies, the sweet rice cakes Filipinos call kakanin.'],
  [/bibingka/i, 'Bibingka, the classic Filipino rice cake.'],
  [/lechon manok/i, 'Lechon manok: Filipino-style spit-roasted chicken.'],
  [/sutukil/i, 'Sutukil: fresh seafood grilled, in soup, or as kinilaw.'],
  [/fish ?landing|fish ?market/i, 'Fresh catch straight from local boats.'],
];

function categorize(t) {
  const name = t.name || '';
  const a = t.amenity, s = t.shop;
  const cats = [];
  if (LOCAL.some(([re]) => re.test(name))) cats.push('local');
  if (a === 'fast_food' && CHAINS.test(name)) cats.push('fastfood');
  else if (a === 'restaurant' || a === 'bar' || a === 'fast_food') cats.push('food');
  if (a === 'cafe' || s === 'coffee') cats.push('coffee');
  if (a === 'ice_cream' || ['bakery', 'pastry', 'confectionery'].includes(s) || /bibingka/i.test(name)) cats.push('desserts');
  if (a === 'marketplace') cats.push(/fish/i.test(name) ? 'local' : 'markets');
  if (a === 'pharmacy' || s === 'chemist') cats.push('pharmacy');
  if (a === 'atm' || a === 'bank') cats.push('atm');
  if (a === 'hospital' || a === 'clinic') cats.push('health');
  if (a === 'fuel') cats.push('gas');
  if (a === 'ferry_terminal') cats.push('ports');
  if (['mall', 'supermarket', 'department_store'].includes(s)) cats.push('stores');
  if (a === 'police') cats.push('police');
  if (a === 'post_office') cats.push('post');
  if (s === 'laundry' || s === 'dry_cleaning') cats.push('laundry');
  return [...new Set(cats)];
}

function nameFor(t) {
  if (t.name) return t.name.replace(/\s*\(\d+\s*PHP\)/i, '').trim();
  if (t.amenity === 'atm') return t.operator ? `${t.operator} ATM` : null;
  return null;
}

const dist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180));

function townFor(t, lat, lng) {
  const city = t['addr:city'] || t['addr:municipality'];
  if (city && TOWNS[city]) return { town: city, near: false };
  const [town] = Object.entries(TOWNS).sort((x, y) => dist([lat, lng], x[1]) - dist([lat, lng], y[1]))[0];
  return { town, near: true };
}

function describe(t, cats) {
  const local = LOCAL.find(([re]) => re.test(t.name || ''));
  if (local) return local[1];
  if (cats.includes('ports')) return 'Ferry port. Tricycles usually wait outside for rides around the island.';
  if (cats.includes('fastfood')) return 'Fast-food chain.';
  if (cats.includes('police')) return 'Police station.';
  if (cats.includes('post')) return 'Post office.';
  if (cats.includes('laundry')) return 'Laundry service.';
  if (t.cuisine) return `Cuisine: ${t.cuisine.replace(/_/g, ' ').replace(/;/g, ', ')}.`;
  return '';
}

async function fetchOverpass() {
  for (const url of MIRRORS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'rld-resort-site/1.0 (rldresort2024@gmail.com)' },
        body: new URLSearchParams({ data: QUERY }),
      });
      if (res.ok) return res.json();
      console.warn(`${url} -> ${res.status}`);
    } catch (e) {
      console.warn(`${url} -> ${e.message}`);
    }
  }
  throw new Error('All Overpass mirrors failed.');
}

const input = process.argv[2];
const data = input ? JSON.parse(await readFile(input, 'utf8')) : await fetchOverpass();
const seen = new Set();
const places = [];
const weight = new Map();
// Same place mapped twice (same name or ref, or two ports close together): keep the richer record.
const twin = (p, cats, t, lat, lng) =>
  places.findIndex((q) => {
    const d = dist([lat, lng], [q.lat, q.lng]) * 111;
    if (cats.includes('ports') && q.cats.includes('ports')) return d < 0.6;
    return (q.name === p || (t.ref && q.ref === t.ref)) && q.cats[0] === cats[0] && d < 5;
  });
for (const e of data.elements) {
  const t = e.tags || {};
  const lat = e.lat ?? e.center?.lat;
  const lng = e.lon ?? e.center?.lon;
  const name = nameFor(t);
  const cats = categorize(t);
  if (!name || !cats.length || lat == null) continue;
  const key = `${name.toLowerCase()}|${lat.toFixed(3)}|${lng.toFixed(3)}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const record = {
    id: `osm-${e.type[0]}${e.id}`,
    name: name === 'Siquijor' && cats.includes('ports') ? 'Siquijor Port' : cats.includes('ports') && !/port|terminal/i.test(name) ? `${name} Port` : name,
    cats,
    lat: +lat.toFixed(6),
    lng: +lng.toFixed(6),
    ...townFor(t, lat, lng),
    desc: describe(t, cats),
    hours: t.opening_hours || undefined,
    phone: t.phone || t['contact:phone'] || undefined,
    ref: t.ref || undefined,
  };
  const i = twin(record.name, cats, t, lat, lng);
  const w = Object.keys(t).length;
  if (i === -1) {
    places.push(record);
    weight.set(record.id, w);
  } else if (w > weight.get(places[i].id)) {
    places[i] = record;
    weight.set(record.id, w);
  }
}
places.forEach((p) => delete p.ref);
places.sort((a, b) => a.name.localeCompare(b.name));
await writeFile(new URL('../src/data/osm-places.json', import.meta.url), JSON.stringify(places, null, 1));
console.log(`Wrote ${places.length} places.`);
