import { reducedMotion } from './motion.js';

/** Canvas fireflies for the Island of Fire. Only animates while visible. */
export function createFireflies(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let flies = [];
  let raf = 0;
  let running = false;

  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const sctx = sprite.getContext('2d');
  const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 250, 200, 1)');
  g.addColorStop(0.18, 'rgba(248, 229, 124, 0.9)');
  g.addColorStop(0.45, 'rgba(248, 229, 124, 0.25)');
  g.addColorStop(1, 'rgba(248, 229, 124, 0)');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 64, 64);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 700 ? 26 : 58;
    flies = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: h * 0.25 + Math.random() * h * 0.75,
      a: Math.random() * Math.PI * 2,
      speed: 0.15 + Math.random() * 0.35,
      turn: (Math.random() - 0.5) * 0.02,
      phase: Math.random() * Math.PI * 2,
      blink: 0.6 + Math.random() * 1.4,
      size: 10 + Math.random() * 16,
    }));
    if (!running) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flies) {
      if (running) {
        f.a += f.turn + Math.sin(t * 0.0005 + f.phase) * 0.01;
        f.x += Math.cos(f.a) * f.speed;
        f.y += Math.sin(f.a) * f.speed * 0.7;
        if (f.x < -20) f.x = w + 20;
        if (f.x > w + 20) f.x = -20;
        if (f.y < h * 0.15) f.a = Math.abs(f.a);
        if (f.y > h + 20) f.y = h * 0.3;
      }
      const glow = 0.25 + 0.75 * Math.max(0, Math.sin(t * 0.001 * f.blink + f.phase));
      ctx.globalAlpha = glow;
      ctx.drawImage(sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    ctx.globalAlpha = 1;
  }

  function loop(t) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    canvas,
    start() {
      if (running || reducedMotion) return;
      running = true;
      raf = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}
