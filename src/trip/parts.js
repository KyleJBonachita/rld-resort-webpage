import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './paint.js';

const tmp = new THREE.Color();

/** Bakes a color (or a function of vertex position) into a geometry's vertex colors. */
export function paint(geo, color) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position;
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    tmp.set(typeof color === 'function' ? color(pos.getX(i), pos.getY(i), pos.getZ(i)) : color);
    out[i * 3] = tmp.r;
    out[i * 3 + 1] = tmp.g;
    out[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}

export const merge = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));
export const vcMat = (opts = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true, ...opts });
export const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });

const lerpColor = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));

/* ---------------- Vegetation ---------------- */

export function palmGeometry(seed = 1) {
  const r = rng(seed);
  const h = 7.5;
  const lean = 1.1;
  const trunk = new THREE.CylinderGeometry(0.16, 0.3, h, 7, 10, true);
  trunk.translate(0, h / 2, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const k = tp.getY(i) / h;
    tp.setX(i, tp.getX(i) + lean * k * k);
  }
  const parts = [paint(trunk, (x, y) => (Math.floor(y * 2.2) % 2 ? '#8a6a46' : '#7a5b3a'))];
  const top = new THREE.Vector3(lean, h, 0);
  const fronds = 9;
  for (let f = 0; f < fronds; f++) {
    const len = 4 + r() * 0.9;
    const leaf = new THREE.PlaneGeometry(1.15, len, 2, 8);
    leaf.translate(0, len / 2, 0);
    const lp = leaf.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const t = lp.getY(i) / len;
      const x = lp.getX(i) * (1 - t * 0.8) * (0.55 + Math.sin(t * Math.PI) * 0.75);
      lp.setX(i, x);
      lp.setZ(i, -1.7 * t * t + Math.abs(x) * 0.45);
    }
    leaf.rotateX(-Math.PI / 2 + 0.3 + r() * 0.3);
    leaf.rotateY((f / fronds) * Math.PI * 2 + r() * 0.35);
    leaf.translate(top.x, top.y, top.z);
    leaf.computeVertexNormals();
    const tint = r();
    parts.push(paint(leaf, (x, y) => lerpColor(tint > 0.5 ? '#2f6f2a' : '#2c6627', tint > 0.5 ? '#6fb043' : '#5ea83b', (top.y - y + 2) / 3.5)));
  }
  for (let c = 0; c < 4; c++) {
    const nut = new THREE.IcosahedronGeometry(0.2, 0);
    const a = (c / 4) * Math.PI * 2;
    nut.translate(top.x + Math.cos(a) * 0.25, top.y - 0.25, Math.sin(a) * 0.25);
    parts.push(paint(nut, '#6b5326'));
  }
  return merge(parts);
}

export function treeGeometry(seed = 2) {
  const r = rng(seed);
  const trunk = new THREE.CylinderGeometry(0.22, 0.35, 3.2, 6);
  trunk.translate(0, 1.6, 0);
  const parts = [paint(trunk, '#6e5236')];
  const greens = ['#3d7f35', '#4a9140', '#356f2e', '#5aa24a'];
  for (let i = 0; i < 4; i++) {
    const blob = new THREE.IcosahedronGeometry(1.8 + r() * 1.1, 0);
    blob.translate((r() - 0.5) * 2.4, 4 + r() * 1.6, (r() - 0.5) * 2.4);
    parts.push(paint(blob, greens[i % greens.length]));
  }
  return merge(parts);
}

export function canopyGeometry() {
  const trunk = new THREE.CylinderGeometry(0.25, 0.35, 2.4, 5);
  trunk.translate(0, 1.2, 0);
  const a = new THREE.IcosahedronGeometry(2.4, 0);
  a.translate(0, 3.6, 0);
  const b = new THREE.IcosahedronGeometry(1.7, 0);
  b.translate(1.3, 4.4, 0.6);
  return merge([paint(trunk, '#5f4630'), paint(a, '#2f6a2c'), paint(b, '#3f8236')]);
}

export function shrubGeometry(seed = 3) {
  const r = rng(seed);
  const parts = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.IcosahedronGeometry(0.55 + r() * 0.35, 0);
    b.translate((r() - 0.5) * 0.9, 0.45 + r() * 0.2, (r() - 0.5) * 0.6);
    parts.push(paint(b, ['#3f8a3a', '#2f6f2e', '#56a04a'][i]));
  }
  return merge(parts);
}

export function cordylineGeometry(seed = 4) {
  const r = rng(seed);
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.ConeGeometry(0.1, 0.8 + r() * 0.3, 4);
    leaf.translate(0, 0.45, 0);
    leaf.rotateZ((r() - 0.5) * 1.1);
    leaf.rotateY(r() * Math.PI * 2);
    parts.push(paint(leaf, r() > 0.4 ? '#b3263a' : '#d4475a'));
  }
  return merge(parts);
}

export function hedgeGeometry(length, height = 1.5, seed = 5) {
  const r = rng(seed);
  const parts = [];
  const n = Math.ceil(length / 0.9);
  for (let i = 0; i < n; i++) {
    for (let row = 0; row < 2; row++) {
      const b = new THREE.IcosahedronGeometry(0.75 + r() * 0.2, 1);
      b.scale(1, height / 1.5, 1);
      b.translate(-length / 2 + (i + 0.5) * (length / n), 0.6 + row * 0.55, (r() - 0.5) * 0.25);
      parts.push(paint(b, ['#2f6b2c', '#3b7f35', '#2a6127'][Math.floor(r() * 3)]));
    }
  }
  return merge(parts);
}

export function cloudGeometry(seed = 6) {
  const r = rng(seed);
  const parts = [];
  const n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const s = 14 + r() * 16;
    const b = new THREE.IcosahedronGeometry(s, 1);
    b.translate((i - n / 2) * 15 + (r() - 0.5) * 8, (r() - 0.3) * 8, (r() - 0.5) * 14);
    parts.push(paint(b, (x, y) => lerpColor('#d7e8f6', '#ffffff', (y + 10) / 26)));
  }
  const g = merge(parts);
  g.scale(1, 0.6, 1);
  return g;
}

/* ---------------- Buildings ---------------- */

export function prism(w, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
}

export function house({ w = 6, h = 3, d = 5, wall = '#f2e6c9', roof = '#c44536' }) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(wall));
  body.position.y = h / 2;
  const top = new THREE.Mesh(prism(w + 0.8, 1.6, d + 0.8), mat(roof, { flatShading: true }));
  top.position.y = h;
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), mat('#5a3b22'));
  door.position.set(-w * 0.2, 0.95, d / 2 + 0.01);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), mat('#2b4a5e', { roughness: 0.3 }));
  win.position.set(w * 0.22, 1.7, d / 2 + 0.01);
  g.add(body, top, door, win);
  return g;
}

export function church(stoneTex) {
  const g = new THREE.Group();
  const w = 13, wallH = 9, peak = 13.5, d = 24;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, wallH);
  s.lineTo(0, peak);
  s.lineTo(-w / 2, wallH);
  s.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  bodyGeo.translate(0, 0, -d);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 });
  g.add(new THREE.Mesh(bodyGeo, stoneMat));
  const roofMat = mat('#b8322a', { flatShading: true });
  const slope = Math.hypot(w / 2, peak - wallH) + 0.8;
  for (const side of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.35, d + 0.6), roofMat);
    slab.position.set((side * w) / 4, (wallH + peak) / 2 + 0.2, -d / 2);
    slab.rotation.z = -side * Math.atan2(peak - wallH, w / 2);
    g.add(slab);
  }
  const dark = mat('#2a2622', { roughness: 1 });
  const arch = (aw, ah) => {
    const a = new THREE.Shape();
    a.moveTo(-aw / 2, 0);
    a.lineTo(aw / 2, 0);
    a.lineTo(aw / 2, ah - aw / 2);
    a.absarc(0, ah - aw / 2, aw / 2, 0, Math.PI, false);
    a.closePath();
    return new THREE.ShapeGeometry(a, 12);
  };
  const door = new THREE.Mesh(arch(2.6, 4.2), dark);
  door.position.set(0, 0, 0.03);
  g.add(door);
  for (const x of [-3.4, 3.4]) {
    const win = new THREE.Mesh(arch(1.3, 2.4), dark);
    win.position.set(x, 5.2, 0.03);
    g.add(win);
  }
  const rose = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), dark);
  rose.position.set(0, 10.4, 0.03);
  g.add(rose);
  const crossMat = mat('#e9e4da');
  const v = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2, 0.25), crossMat);
  v.position.set(0, peak + 1, 0);
  const hbar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 0.25), crossMat);
  hbar.position.set(0, peak + 1.4, 0);
  g.add(v, hbar);
  return g;
}

export function hall({ w = 28, h = 6, d = 14, wall = '#efe6d2', roof = '#c0392b' }) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(wall));
  body.position.y = h / 2;
  const roofGeo = new THREE.ConeGeometry(1, 1, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  roofGeo.scale((w + 2) / Math.SQRT2, 4, (d + 2) / Math.SQRT2);
  const top = new THREE.Mesh(roofGeo, mat(roof, { flatShading: true }));
  top.position.y = h + 2;
  g.add(body, top);
  for (let i = 0; i < 6; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), mat('#2b4a5e', { roughness: 0.3 }));
    win.position.set(-w / 2 + 3 + i * ((w - 6) / 5), h * 0.55, d / 2 + 0.02);
    g.add(win);
  }
  return g;
}

/* ---------------- People ---------------- */

export function person({ shirt = '#ffc93c', skin = '#c68642', hair = '#1b1410', shorts = '#2b3a55', scale = 1, sign = null, seed = 1 } = {}) {
  const g = new THREE.Group();
  const legGeo = new THREE.CapsuleGeometry(0.1, 0.55, 3, 8);
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, mat(shorts));
    leg.position.set(s * 0.11, 0.38, 0);
    g.add(leg);
  }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.42, 4, 12), mat(shirt));
  torso.position.y = 1.0;
  torso.scale.z = 0.78;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat(skin));
  head.position.y = 1.52;
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.182, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(hair));
  hairCap.position.y = 1.535;
  hairCap.rotation.x = -0.3;
  g.add(torso, head, hairCap);
  const eyeGeo = new THREE.SphereGeometry(0.022, 6, 6);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, mat('#111111'));
    eye.position.set(s * 0.06, 1.54, 0.158);
    g.add(eye);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 4, 10, Math.PI), mat('#5b2a1c'));
  smile.position.set(0, 1.47, 0.16);
  smile.rotation.z = Math.PI;
  g.add(smile);
  const arms = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.29, 1.24, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.46, 3, 8), mat(skin));
    arm.position.y = -0.3;
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.1, 3, 8), mat(shirt));
    sleeve.position.y = -0.05;
    pivot.add(arm, sleeve);
    pivot.rotation.z = s * 0.12;
    g.add(pivot);
    arms.push(pivot);
  }
  if (sign) {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.9, side: THREE.DoubleSide }));
    board.position.set(0, 1.98, 0.22);
    g.add(board);
  }
  g.userData = { arms, phase: seed * 1.71, holding: !!sign, base: 0 };
  g.scale.setScalar(scale);
  return g;
}

export function animatePerson(p, t) {
  const { arms, phase, holding, base } = p.userData;
  if (holding) {
    arms[0].rotation.z = -2.72 + Math.sin(t * 3 + phase) * 0.06;
    arms[1].rotation.z = 2.72 - Math.sin(t * 3 + phase) * 0.06;
  } else {
    arms[1].rotation.z = 2.45 + Math.sin(t * 9 + phase) * 0.45;
    arms[0].rotation.z = -0.18 - Math.max(0, Math.sin(t * 2.2 + phase)) * 0.35;
  }
  p.position.y = base + Math.abs(Math.sin(t * 4.6 + phase)) * 0.07;
}

/* ---------------- Boat (bangka) ---------------- */

export function bangka(canopyTex) {
  const g = new THREE.Group();
  const hullGeo = new THREE.BoxGeometry(1.8, 1.1, 12, 4, 4, 20);
  const hp = hullGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    const t = z / 6;
    const yN = (y + 0.55) / 1.1;
    const taper = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 3.2)));
    hp.setX(i, x * taper * (0.35 + 0.65 * yN));
    hp.setY(i, y + 0.85 * Math.pow(Math.abs(t), 5));
  }
  hullGeo.computeVertexNormals();
  const hull = new THREE.Mesh(
    paint(hullGeo, (x, y) => {
      const yN = (y + 0.55) / 1.1;
      if (yN > 0.95) return '#f4f2ea';
      if (yN > 0.66) return '#1d5fa8';
      if (yN < 0.18) return '#a33b2b';
      return '#f7f5ee';
    }),
    vcMat({ flatShading: false, roughness: 0.6 }),
  );
  g.add(hull);
  const bamboo = mat('#e6dcc2');
  for (const s of [-1, 1]) {
    const floatGeo = new THREE.CapsuleGeometry(0.15, 10, 4, 8);
    floatGeo.rotateX(Math.PI / 2);
    const float = new THREE.Mesh(floatGeo, bamboo);
    float.position.set(s * 4.3, -0.2, 0);
    g.add(float);
    for (const z of [-3.4, 0, 3.4]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 5), bamboo);
      strut.position.set(s * 4.3, 0.27, z);
      g.add(strut);
    }
  }
  for (const z of [-3.4, 0, 3.4]) {
    const armGeo = new THREE.CylinderGeometry(0.07, 0.07, 8.9, 6);
    armGeo.rotateZ(Math.PI / 2);
    const arm = new THREE.Mesh(armGeo, bamboo);
    arm.position.set(0, 0.75, z);
    g.add(arm);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 5.6), new THREE.MeshStandardMaterial({ map: canopyTex, roughness: 0.8 }));
  roof.position.set(0, 2.15, 0.6);
  g.add(roof);
  for (const x of [-0.85, 0.85]) {
    for (const z of [-1.9, 3.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 5), mat('#ffffff'));
      post.position.set(x, 1.35, z);
      g.add(post);
    }
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), mat('#ffffff'));
  pole.position.set(0, 1.4, 5.4);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), mat('#a94a29', { side: THREE.DoubleSide }));
  flag.position.set(0.36, 2.0, 5.4);
  g.add(pole, flag);
  return g;
}

/* ---------------- Tricycle ---------------- */

export function tricycle(color = '#1d5fa8') {
  const g = new THREE.Group();
  const body = mat(color, { roughness: 0.5 });
  const car = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.7), body);
  car.position.set(0.55, 0.9, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.9), mat('#f4f2ea'));
  roof.position.set(0.2, 1.75, 0);
  const bike = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 1.6), mat('#222222', { roughness: 0.4 }));
  bike.position.set(-0.55, 0.6, 0);
  g.add(car, roof, bike);
  const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.15, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [x, z] of [[-0.55, 0.7], [-0.55, -0.7], [0.9, 0.2]]) {
    const w = new THREE.Mesh(wheelGeo, mat('#151515'));
    w.position.set(x, 0.3, z);
    g.add(w);
  }
  const driver = person({ shirt: '#e9e4da', skin: '#a8703c', shorts: '#333333', scale: 0.85, seed: 9 });
  driver.position.set(-0.55, 0.35, -0.15);
  g.add(driver);
  return g;
}

/* ---------------- Flags ---------------- */

export function flag(color, poleH = 6) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, poleH, 6), mat('#dddddd'));
  pole.position.y = poleH / 2;
  const clothGeo = new THREE.PlaneGeometry(1.6, 1, 12, 4);
  clothGeo.translate(0.8, 0, 0);
  const cloth = new THREE.Mesh(clothGeo, mat(color, { side: THREE.DoubleSide, roughness: 0.9 }));
  cloth.position.y = poleH - 0.6;
  cloth.userData.base = clothGeo.attributes.position.array.slice();
  g.add(pole, cloth);
  g.userData.cloth = cloth;
  return g;
}

export function waveFlag(f, t) {
  const cloth = f.userData.cloth;
  const pos = cloth.geometry.attributes.position;
  const base = cloth.userData.base;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    pos.array[i * 3 + 2] = Math.sin(x * 2.6 - t * 6) * 0.14 * x;
  }
  pos.needsUpdate = true;
}
