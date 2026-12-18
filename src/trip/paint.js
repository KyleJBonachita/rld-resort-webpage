import * as THREE from 'three';

// Deterministic randomness so the island looks the same on every visit.
export function rng(seed = 1) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function texture(w, h, draw, { repeat = 1, srgb = true, wrap = true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  if (wrap) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function speckle(g, w, h, colors, count, [min, max], seed) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    g.globalAlpha = 0.35 + r() * 0.5;
    g.beginPath();
    g.arc(r() * w, r() * h, min + r() * (max - min), 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Repeat value: texture UVs are in meters, so 1/size tiles every `size` meters. */
export const perMeters = (size) => 1 / size;

export const grass = () =>
  texture(256, 256, (g, w, h) => {
    g.fillStyle = '#5f9f3e';
    g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 1600; i++) {
      g.strokeStyle = ['#4c8a31', '#78b34e', '#8cc45c', '#3f7a2a'][Math.floor(r() * 4)];
      g.globalAlpha = 0.5 + r() * 0.4;
      g.lineWidth = 1 + r();
      const x = r() * w, y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 5);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: perMeters(5) });

export const sand = () =>
  texture(256, 256, (g, w, h) => {
    g.fillStyle = '#ead4a6';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, ['#c9a26b', '#fff6e0', '#b88b55', '#f3e2bd'], 2600, [0.4, 1.4], 5);
  }, { repeat: perMeters(4) });

export const dirt = () =>
  texture(256, 256, (g, w, h) => {
    g.fillStyle = '#b89467';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, ['#8f6d45', '#d4b78c', '#7a5a36'], 2000, [0.5, 2], 9);
  }, { repeat: perMeters(4) });

export const concrete = () =>
  texture(256, 256, (g, w, h) => {
    g.fillStyle = '#bdb9b0';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, ['#a7a39a', '#d3d0c8', '#9c978d'], 2200, [0.4, 1.3], 11);
    g.strokeStyle = 'rgba(80,76,70,0.45)';
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
  }, { repeat: perMeters(4.5) });

export const stone = () =>
  texture(512, 512, (g, w, h) => {
    g.fillStyle = '#9da2a0';
    g.fillRect(0, 0, w, h);
    const r = rng(21);
    let y = 0;
    while (y < h) {
      const rowH = 26 + r() * 18;
      let x = -r() * 40;
      while (x < w) {
        const bw = 40 + r() * 60;
        const shade = 140 + Math.floor(r() * 40);
        g.fillStyle = `rgb(${shade},${shade + 4},${shade + 2})`;
        g.fillRect(x + 2, y + 2, bw - 4, rowH - 4);
        x += bw;
      }
      y += rowH;
    }
    speckle(g, w, h, ['#6f7472', '#c7cbc8', '#5d6260'], 3000, [0.5, 1.6], 22);
  }, { repeat: perMeters(5) });

export const wood = () =>
  texture(256, 256, (g, w, h) => {
    const r = rng(31);
    for (let y = 0; y < h; y += 32) {
      const c = 130 + Math.floor(r() * 30);
      g.fillStyle = `rgb(${c + 25},${Math.floor(c * 0.68)},${Math.floor(c * 0.38)})`;
      g.fillRect(0, y, w, 32);
      g.fillStyle = 'rgba(60,32,14,0.55)';
      g.fillRect(0, y + 30, w, 2);
      for (let i = 0; i < 8; i++) {
        g.strokeStyle = 'rgba(70,40,18,0.25)';
        g.beginPath();
        const yy = y + 4 + r() * 24;
        g.moveTo(0, yy);
        g.bezierCurveTo(w * 0.3, yy + (r() - 0.5) * 6, w * 0.6, yy + (r() - 0.5) * 6, w, yy);
        g.stroke();
      }
    }
  }, { repeat: perMeters(3) });

export const corrugated = () =>
  texture(64, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 8) {
      g.fillStyle = '#1e5a43';
      g.fillRect(x, 0, 4, h);
      g.fillStyle = '#2f7a5c';
      g.fillRect(x + 4, 0, 3, h);
      g.fillStyle = '#4e9c7a';
      g.fillRect(x + 7, 0, 1, h);
    }
  }, { repeat: 1 });

export const stripes = (a = '#1d86c4', b = '#fff7e8') =>
  texture(64, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = a;
      g.fillRect(x, 0, 8, h);
      g.fillStyle = b;
      g.fillRect(x + 8, 0, 8, h);
    }
  }, { repeat: 1 });

export const court = () =>
  texture(256, 560, (g, w, h) => {
    const px = w / 6.1;
    g.fillStyle = '#1f7fd6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#a8d99a';
    g.fillRect(0, h / 2 - 2.13 * px, w, 4.26 * px);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 4;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.beginPath();
    g.moveTo(w / 2, 0);
    g.lineTo(w / 2, h / 2 - 2.13 * px);
    g.moveTo(w / 2, h / 2 + 2.13 * px);
    g.lineTo(w / 2, h);
    g.moveTo(0, h / 2 - 2.13 * px);
    g.lineTo(w, h / 2 - 2.13 * px);
    g.moveTo(0, h / 2 + 2.13 * px);
    g.lineTo(w, h / 2 + 2.13 * px);
    g.stroke();
  }, { wrap: false });

export const wake = () =>
  texture(256, 512, (g, w, h) => {
    const r = rng(41);
    g.lineCap = 'round';
    for (let i = 0; i < 160; i++) {
      const t = r();
      const side = r() > 0.5 ? 1 : -1;
      const x = w / 2 + side * (8 + t * w * 0.42) + (r() - 0.5) * 18;
      const y = t * h;
      g.strokeStyle = `rgba(255,255,255,${(1 - t) * (0.35 + r() * 0.4)})`;
      g.lineWidth = 2 + r() * 5 * (1 - t);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + side * (4 + r() * 10), y + 6 + r() * 14);
      g.stroke();
    }
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,255,255,0.3)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(w / 2 - 14, 0);
    g.lineTo(w / 2 + 14, 0);
    g.lineTo(w / 2 + 40, h);
    g.lineTo(w / 2 - 40, h);
    g.fill();
  }, { wrap: false });

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

const DISPLAY = '"Bricolage Grotesque Variable", "Trebuchet MS", sans-serif';

export function banner(logo) {
  return texture(1024, 300, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    roundRect(g, 6, 40, w - 12, h - 52, 36);
    g.fillStyle = '#fff7e8';
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = '#a94a29';
    g.stroke();
    // bunting
    const colors = ['#ffc93c', '#1d86c4', '#23774a', '#a94a29', '#c2456b'];
    for (let i = 0; i < 14; i++) {
      const x = 30 + i * 70;
      g.fillStyle = colors[i % colors.length];
      g.beginPath();
      g.moveTo(x, 6);
      g.lineTo(x + 56, 6);
      g.lineTo(x + 28, 52);
      g.fill();
    }
    g.strokeStyle = '#7d3218';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(10, 6);
    g.lineTo(w - 10, 6);
    g.stroke();
    if (logo) {
      g.save();
      g.beginPath();
      g.arc(150, 170, 92, 0, Math.PI * 2);
      g.clip();
      g.drawImage(logo, 58, 78, 184, 184);
      g.restore();
    }
    g.fillStyle = '#0a3d5e';
    g.font = `800 54px ${DISPLAY}`;
    g.textBaseline = 'alphabetic';
    g.fillText('WELCOME TO', 270, 140);
    g.fillStyle = '#a94a29';
    g.font = `800 112px ${DISPLAY}`;
    g.fillText('RLD RESORT', 262, 246);
  }, { wrap: false });
}

export function board(text, { bg = '#ffffff', fg = '#1d5fa8', w = 512, h = 128, size = 64 } = {}) {
  return texture(w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.font = `800 ${size}px ${DISPLAY}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4);
  }, { wrap: false });
}

export function handSign(text) {
  return texture(256, 128, (g, w, h) => {
    roundRect(g, 4, 4, w - 8, h - 8, 18);
    g.fillStyle = '#ffc93c';
    g.fill();
    g.fillStyle = '#0a3d5e';
    g.font = `800 52px ${DISPLAY}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 3);
  }, { wrap: false });
}
