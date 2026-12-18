import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import gsap from 'gsap';
import { createElement, Sailboat, MapPin, Route, Heart, Waves } from 'lucide';
import { buildWorld, BERTH, GATE } from './world.js';

const BASE = import.meta.env.BASE_URL;

/* ---------- Timing: keyframe times (s) ---------- */
const TIMES = [0, 1.6, 3.0, 4.2, 5.2, 6.3, 7.5, 8.2, 9.4, 10.3, 11.8, 12.6, 13.3, 14.8];
const DURATION = TIMES[TIMES.length - 1];
const DOCK_AT = 4.0;
const CAPTIONS = [
  [0.6, Sailboat, 'Sailing to Siquijor'],
  [4.5, MapPin, 'Siquijor Port'],
  [8.1, Route, 'Off to Polangyuta'],
  [10.5, Heart, 'Welcome to RLD Resort!'],
  [12.9, Waves, 'Dive in'],
];

const v = (x, y, z) => new THREE.Vector3(x, y, z);

function boatAt(t, out = new THREE.Vector3()) {
  const p = Math.sin((Math.min(1, Math.max(0, t / DOCK_AT)) * Math.PI) / 2);
  return out.set(THREE.MathUtils.lerp(17, BERTH.x, p), 0, THREE.MathUtils.lerp(62, BERTH.z, p));
}

function keyframes(portrait) {
  const b1 = boatAt(TIMES[1]);
  const b2 = boatAt(TIMES[2]);
  const back = portrait ? 1 : 0;
  const pos = [
    v(-80, 95, 230),
    v(b1.x + 7, 12, b1.z + 48),
    v(b2.x + 13, 5.5, b2.z + 22),
    v(17.5, 4.4, -20 + back * 8),
    v(2.5, 3.6, -62),
    v(0, 3.4, portrait ? -110 : -130),
    v(0, 3.1, portrait ? -117 : -142),
    v(6, 3.3, -150),
    v(220, 3.4, -151),
    v(418, 3.4, -150.5),
    v(GATE.x, 2.7, portrait ? -144 : -152.5),
    v(GATE.x, 2.6, -178),
    v(GATE.x, 2.8, -196),
    v(GATE.x, 2.3, -206.6),
  ];
  const look = [
    v(150, 0, -380),
    v(b1.x, 1.5, b1.z - 6),
    v(b2.x, 1.6, b2.z - 10),
    v(2, 2.8, -66),
    v(0, 3.0, -120),
    v(0, 2.6, -168),
    v(0, 2.8, -168),
    v(70, 2.8, -152),
    v(300, 2.8, -152),
    v(GATE.x, 2.6, -161),
    v(GATE.x, 2.2, -170),
    v(GATE.x, 1.6, -205),
    v(GATE.x, 0.9, -205),
    v(GATE.x, 0.6, -206.3),
  ];
  return { pos, look };
}

/** Fritsch-Carlson monotone cubic: smooth, overshoot-free mapping from time to distance. */
function monotone(xs, ys) {
  const n = xs.length;
  const d = [];
  const m = new Array(n);
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      m[i] = tau * a * d[i];
      m[i + 1] = tau * b * d[i];
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/** Arc-length parameterized path that passes each keyframe at its time. */
function timedPath(points) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const per = 60;
  curve.arcLengthDivisions = (points.length - 1) * per;
  const lengths = curve.getLengths();
  const total = curve.getLength();
  const dist = monotone(TIMES, points.map((_, i) => lengths[i * per]));
  return (t, out) => out.copy(curve.getPointAt(Math.min(1, Math.max(0, dist(t) / total))));
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadAssets() {
  const [normals, fontJson, logo] = await Promise.all([
    new THREE.TextureLoader().loadAsync(`${BASE}textures/waternormals.jpg`),
    fetch(`${BASE}fonts/helvetiker_bold.typeface.json`).then((r) => r.json()),
    loadImage(`${BASE}images/Resort-main-logo.jpg`),
  ]);
  await document.fonts.load('800 64px "Bricolage Grotesque Variable"').catch(() => {});
  return { normals, logo, font: new FontLoader().parse(fontJson) };
}

export async function createTrip(host) {
  const assets = await loadAssets();
  const small = Math.min(window.innerWidth, window.innerHeight) < 700 || window.matchMedia('(pointer: coarse)').matches;
  const quality = { reflection: small ? 256 : 512, forest: small ? 1100 : 2200, canopy: small ? 2200 : 5000, pixelRatio: Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75) };

  const el = document.createElement('div');
  el.className = 'trip';
  el.innerHTML = `
    <p class="trip__caption" aria-live="polite"><span class="trip__icon"></span><span class="trip__text"></span></p>
    <div class="trip__bar" aria-hidden="true"><span></span></div>`;
  host.insertBefore(el, host.querySelector('.intro__foam'));

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(quality.pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.5;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 20000);
  const world = buildWorld({ renderer, assets, quality });

  let portrait = false;
  let camPath, lookPath;
  function layout() {
    const w = window.innerWidth, h = window.innerHeight;
    portrait = h > w;
    camera.aspect = w / h;
    camera.fov = portrait ? 64 : 50;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const k = keyframes(portrait);
    camPath = timedPath(k.pos);
    lookPath = timedPath(k.look);
  }
  layout();

  const boatPos = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const target = new THREE.Vector3();
  const boatLook = new THREE.Vector3();
  const bar = el.querySelector('.trip__bar span');
  const state = { t: 0 };

  function apply(t) {
    boatAt(t, boatPos);
    world.boat.position.x = boatPos.x;
    world.boat.position.z = boatPos.z;
    const speed = Math.cos((Math.min(1, t / DOCK_AT) * Math.PI) / 2);
    world.wake.position.set(boatPos.x, 0.09, boatPos.z + 6 + 17);
    world.wake.material.opacity = 0.9 * speed;
    world.wake.visible = speed > 0.02;

    camPath(t, camPos);
    lookPath(t, target);
    // Keep the bangka framed while sailing.
    const follow = smooth(0.9, 1.7, t) * (1 - smooth(3.4, 4.4, t));
    if (follow > 0) target.lerp(boatLook.copy(boatPos).add(new THREE.Vector3(0, 1.6, -8)), follow);
    camera.position.copy(camPos);
    camera.lookAt(target);

    world.trike.position.set(THREE.MathUtils.lerp(400, 100, smooth(8, 10.4, t)), 1, -154.4);
    world.trike.visible = t > 7.6 && t < 10.6;
    world.boat.visible = t < 7.6;
    const inResort = t >= TIMES[9];
    world.sea.visible = !inResort;
    world.pool.visible = inResort;
    bar.style.transform = `scaleX(${t / DURATION})`;
  }

  /* Captions */
  const caption = el.querySelector('.trip__caption');
  const icon = el.querySelector('.trip__icon');
  const text = el.querySelector('.trip__text');
  function showCaption(Icon, label) {
    gsap.timeline()
      .to(caption, { y: -12, opacity: 0, duration: 0.25, ease: 'power2.in' })
      .add(() => {
        icon.replaceChildren(createElement(Icon));
        text.textContent = label;
      })
      .fromTo(caption, { y: 18, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out' });
  }

  /* Timeline */
  const tl = gsap.timeline({ paused: true });
  tl.to(state, { t: DURATION, duration: DURATION, ease: 'none', onUpdate: () => apply(state.t) }, 0);
  CAPTIONS.forEach(([at, Icon, label]) => tl.call(showCaption, [Icon, label], at));
  tl.to(world.leaves[0].rotation, { y: 1.75, duration: 1.4, ease: 'power2.inOut' }, 10.4);
  tl.to(world.leaves[1].rotation, { y: -1.75, duration: 1.4, ease: 'power2.inOut' }, 10.4);
  tl.to(caption, { opacity: 0, duration: 0.4 }, DURATION - 0.3);

  /* Render loop with adaptive resolution */
  const timer = new THREE.Timer();
  let elapsed = 0;
  let frames = 0;
  let slow = 0;
  let ratio = quality.pixelRatio;
  function frame(now) {
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.1);
    elapsed += dt;
    world.boat.position.y = 0.06 + Math.sin(elapsed * 1.6) * 0.16;
    world.boat.rotation.z = Math.sin(elapsed * 1.2) * 0.045;
    world.boat.rotation.x = Math.sin(elapsed * 0.9) * 0.025;
    world.update(dt, elapsed);
    renderer.render(world.scene, camera);
    if (++frames > 20 && frames < 200) {
      slow = dt > 1 / 28 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12 && ratio > 0.75) {
        ratio = Math.max(0.75, ratio - 0.35);
        renderer.setPixelRatio(ratio);
        slow = 0;
      }
    }
  }

  const onResize = () => {
    layout();
    apply(state.t);
  };
  window.addEventListener('resize', onResize);

  apply(0);
  renderer.compile(world.scene, camera);
  renderer.render(world.scene, camera);

  let disposed = false;
  const api = {
    el,
    duration: DURATION,
    /** Resolves shortly before the camera reaches the water, so the tide can rise over the last moment. */
    play() {
      return new Promise((resolve) => {
        timer.reset();
        renderer.setAnimationLoop(frame);
        tl.call(resolve, null, DURATION - 0.6);
        tl.play(0);
      });
    },
    seek(t) {
      tl.pause();
      tl.seek(t, false);
      apply(t);
      world.update(0, t);
      renderer.render(world.scene, camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      tl.kill();
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', onResize);
      world.dispose();
      assets.normals.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
    },
  };
  if (import.meta.env.DEV) window.__trip = api;
  return api;
}
