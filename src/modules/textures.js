// Tileable, Canva-style textures painted once at load and exposed as CSS variables.
function rng(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  // A short blob: URL keeps the custom properties tiny. Inherited data: URLs made every root-level style change cost ~50ms.
  const bin = atob(canvas.toDataURL('image/png').split(',')[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
}

const grain = (g, w, h) => {
  const img = g.createImageData(w, h);
  const r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() > 0.5 ? 255 : 0;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = r() * 34;
  }
  g.putImageData(img, 0, 0);
};

const sand = (g, w, h) => {
  const r = rng(11);
  const colors = ['rgba(150,106,52,0.5)', 'rgba(255,250,235,0.75)', 'rgba(185,138,80,0.45)', 'rgba(120,84,40,0.35)'];
  for (let i = 0; i < 950; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    g.beginPath();
    g.arc(r() * w, r() * h, 0.5 + r() * 1.3, 0, Math.PI * 2);
    g.fill();
  }
  // a few tiny shells
  for (let i = 0; i < 5; i++) {
    const x = r() * w, y = r() * h;
    g.strokeStyle = 'rgba(255,250,235,0.7)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(x, y, 3 + r() * 2, Math.PI, 0);
    g.stroke();
  }
};

const water = (g, w, h) => {
  const r = rng(23);
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = r() * h, len = 12 + r() * 22;
    g.strokeStyle = `rgba(255,255,255,${0.16 + r() * 0.22})`;
    g.lineWidth = 1.6 + r() * 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 4, y - 4, x + len / 2, y);
    g.quadraticCurveTo(x + (len * 3) / 4, y + 4, x + len, y);
    g.stroke();
  }
  for (let i = 0; i < 18; i++) {
    const x = r() * w, y = r() * h, s = 1.5 + r() * 2.5;
    g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.35})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - s, y);
    g.lineTo(x + s, y);
    g.moveTo(x, y - s);
    g.lineTo(x, y + s);
    g.stroke();
  }
};

const fronds = (g, w, h) => {
  const r = rng(31);
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = r() * w, y = r() * h, len = 40 + r() * 40, a = r() * Math.PI * 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dx * len, y + dy * len);
    g.stroke();
    for (let k = 1; k < 9; k++) {
      const px = x + dx * len * (k / 9), py = y + dy * len * (k / 9);
      const leaf = 12 * (1 - k / 11);
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + (dx * 0.5 - dy * s) * leaf, py + (dy * 0.5 + dx * s) * leaf);
        g.stroke();
      }
    }
  }
};

/** Paints the textures, exposes them as CSS variables, and returns the data URLs (for SVG patterns). */
export function initTextures() {
  const urls = { grain: paint(160, 160, grain), sand: paint(220, 220, sand), water: paint(320, 200, water), fronds: paint(240, 240, fronds) };
  const root = document.documentElement.style;
  Object.entries(urls).forEach(([k, v]) => root.setProperty(`--tex-${k}`, `url(${v})`));
  document.documentElement.classList.add('has-textures');
  return urls;
}
