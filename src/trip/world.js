import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import * as paintTex from './paint.js';
import {
  paint, merge, vcMat, mat, palmGeometry, treeGeometry, shrubGeometry, cordylineGeometry, hedgeGeometry, cloudGeometry,
  canopyGeometry, prism, house, church, hall, person, animatePerson, bangka, tricycle, flag, waveFlag,
} from './parts.js';

// World layout (meters). The sea is +z, the island rises at z = SHORE and runs inland toward -z.
export const SHORE = -120;
export const ROAD_Z = -152;
export const GROUND = 1;
export const BERTH = new THREE.Vector3(9.6, 0, -40);
export const SIGN = new THREE.Vector3(0, GROUND, -168.5);
export const GATE = new THREE.Vector3(450, GROUND, -163);
export const POOL = new THREE.Vector3(450, GROUND, -206);
export const SUN_DIR = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 30), THREE.MathUtils.degToRad(35));

const OUTLINE = [
  [-900, -330], [-520, -170], [-220, -126], [0, SHORE], [300, SHORE], [600, -126], [900, -165], [1300, -300], [1520, -700],
  [1420, -1500], [920, -2000], [0, -2120], [-720, -1720], [-1020, -900],
];
const CENTER = [300, -1050];

function inside([x, z]) {
  let hit = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, zi] = OUTLINE[i];
    const [xj, zj] = OUTLINE[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

const KEEP_CLEAR = [
  [-120, 1100, -162, -140], // coastal road corridor
  [-60, 20, -150, -100], // pier root and port
  [-40, 45, -225, -140], // plaza, church, hall
  [415, 490, -255, -140], // RLD Resort
];
const clear = ([x, z]) => z < SHORE - 10 && !KEEP_CLEAR.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

function islandShape(scale = 1) {
  const s = new THREE.Shape();
  OUTLINE.forEach(([x, z], i) => {
    const px = CENTER[0] + (x - CENTER[0]) * scale;
    const pz = CENTER[1] + (z - CENTER[1]) * scale;
    i ? s.lineTo(px, -pz) : s.moveTo(px, -pz);
  });
  s.closePath();
  return s;
}

function instanced(geo, material, transforms) {
  const mesh = new THREE.InstancedMesh(geo, material, transforms.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  transforms.forEach(([x, y, z, rot, s], i) => {
    q.setFromAxisAngle(up, rot);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s));
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function buildWorld({ renderer, assets, quality }) {
  const scene = new THREE.Scene();
  const r = paintTex.rng(77);
  const animated = { people: [], flags: [] };

  /* Sky + image-based light */
  const sky = new Sky();
  sky.scale.setScalar(10000);
  const su = sky.material.uniforms;
  su.turbidity.value = 3.2;
  su.rayleigh.value = 2.1;
  su.mieCoefficient.value = 0.003;
  su.mieDirectionalG.value = 0.8;
  su.sunPosition.value.copy(SUN_DIR);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(sky);
  const env = pmrem.fromScene(envScene);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  scene.add(sky);

  scene.add(new THREE.HemisphereLight(0xd6ecff, 0x6a8a45, 1.15));
  const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.3);
  sunLight.position.copy(SUN_DIR).multiplyScalar(600);
  scene.add(sunLight);

  /* Sea */
  assets.normals.wrapS = assets.normals.wrapT = THREE.RepeatWrapping;
  const sea = new Water(new THREE.PlaneGeometry(12000, 12000), {
    textureWidth: quality.reflection,
    textureHeight: quality.reflection,
    waterNormals: assets.normals,
    sunDirection: SUN_DIR.clone(),
    sunColor: 0xfff4e0,
    waterColor: 0x0a5f8c,
    distortionScale: 3.4,
    fog: false,
  });
  sea.rotation.x = -Math.PI / 2;
  sea.material.uniforms.size.value = 1.6;
  scene.add(sea);

  // Turquoise shallows around the coast.
  [[1.035, 0.34], [1.075, 0.2], [1.13, 0.1]].forEach(([s, o], i) => {
    const ring = new THREE.Mesh(
      new THREE.ShapeGeometry(islandShape(s), 24),
      new THREE.MeshBasicMaterial({ color: 0x3fe0dc, transparent: true, opacity: o, depthWrite: false, toneMapped: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.2 + i * 0.03;
    ring.renderOrder = 1;
    scene.add(ring);
  });

  /* Island */
  const grassTex = paintTex.grass();
  const sandTex = paintTex.sand();
  const islandGeo = new THREE.ExtrudeGeometry(islandShape(), { depth: 2.2, bevelEnabled: true, bevelThickness: 1, bevelSize: 18, bevelSegments: 3, curveSegments: 8 });
  const island = new THREE.Mesh(islandGeo, [
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }),
    new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 }),
  ]);
  island.rotation.x = -Math.PI / 2;
  island.position.y = GROUND - 3.2;
  scene.add(island);

  // Hills: the island's green interior, Mt. Bandilaan the tallest.
  [[260, -1350, 640, 150], [820, -1550, 660, 190], [-320, -1380, 520, 120], [1120, -1050, 430, 105], [-700, -950, 330, 75], [160, -1850, 620, 175], [560, -1150, 380, 85]].forEach(([x, z, rad, h], k) => {
    const geo = new THREE.IcosahedronGeometry(1, 4);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const n = 1 + Math.sin(vx * 4.1 + k) * Math.cos(vz * 3.3 - k) * 0.12 + Math.sin(vy * 7.7 + vx * 2) * 0.05;
      vx *= n; vz *= n; vy = Math.max(0, vy) * n;
      p.setXYZ(i, vx * rad, vy * h + 0.5, vz * rad);
    }
    geo.computeVertexNormals();
    const hill = new THREE.Mesh(paint(geo, (vx, vy) => new THREE.Color('#24552a').lerp(new THREE.Color('#4f8d37'), Math.min(1, vy / h + Math.sin(vx * 0.02) * 0.15))), vcMat());
    hill.position.set(x, GROUND - 1, z);
    scene.add(hill);
  });

  /* Vegetation (instanced) */
  const palmMat = vcMat({ side: THREE.DoubleSide });
  const palmGeos = [palmGeometry(1), palmGeometry(2), palmGeometry(3)];
  const treeGeos = [treeGeometry(4), treeGeometry(5)];
  const palms = [[], [], []];
  const trees = [[], []];
  const addPalm = (x, z, s = 0.8 + r() * 0.45) => palms[Math.floor(r() * 3)].push([x, GROUND, z, r() * Math.PI * 2, s]);
  const addTree = (x, z, s = 0.8 + r() * 0.5) => trees[Math.floor(r() * 2)].push([x, GROUND, z, r() * Math.PI * 2, s]);

  for (let i = 0; i < quality.forest; i++) {
    const p = [-900 + r() * 2400, SHORE - 10 - r() * 1900];
    if (!inside(p) || !clear(p)) continue;
    // Denser near the coast and the camera route, sparser inland.
    if (p[1] < -500 && r() > 0.35) continue;
    r() > 0.38 ? addPalm(p[0], p[1]) : addTree(p[0], p[1]);
  }
  // Coast line palms (leaning toward the sea).
  for (let x = -600; x < 900; x += 9 + r() * 10) {
    if (x > -60 && x < 20) continue;
    addPalm(x, SHORE - 3 - r() * 7, 0.9 + r() * 0.4);
  }
  // Along the coastal road.
  for (let x = 24; x < 440; x += 13 + r() * 9) addPalm(x, ROAD_Z + 8 + r() * 2.5);
  const HOUSES = [[62, 7, '#f6d7b0', '#c44536'], [118, 6, '#cfe9e4', '#2a9d8f'], [176, 8, '#f3e6c4', '#3d6fb6'], [238, 6, '#fde2e4', '#c44536'], [300, 7, '#e3f1d4', '#2a9d8f'], [364, 6, '#fff1c9', '#3d6fb6']];
  HOUSES.forEach(([x, w, wall, roof]) => {
    const h = house({ w, h: 3, d: 5, wall, roof });
    h.position.set(x, GROUND, ROAD_Z - 12);
    scene.add(h);
  });
  for (let x = 30; x < 425; x += 11 + r() * 8) {
    if (HOUSES.some(([hx, w]) => Math.abs(hx - x) < w / 2 + 3)) continue;
    r() > 0.45 ? addPalm(x, ROAD_Z - 10 - r() * 4) : addTree(x, ROAD_Z - 12 - r() * 4);
  }
  // Plaza + resort greenery.
  [[-24, -160], [22, -160], [-26, -176], [30, -172], [-34, -150], [38, -150]].forEach(([x, z]) => addPalm(x, z, 1.05));
  [[425, -175], [476, -176], [424, -214], [478, -212], [432, -240], [470, -242], [418, -195], [484, -197]].forEach(([x, z]) => addPalm(x, z, 1));
  addTree(436, -228, 1.4);
  addTree(-40, -205, 1.3);

  // Inland canopy: many cheap tree blobs so the island reads as forested from the sea.
  const canopy = [];
  for (let i = 0; i < quality.canopy; i++) {
    const p = [-950 + r() * 2450, SHORE - 60 - r() * 1950];
    if (!inside(p) || !clear(p)) continue;
    canopy.push([p[0], GROUND - 0.5, p[1], r() * Math.PI * 2, 1.6 + r() * 1.8]);
  }
  if (canopy.length) scene.add(instanced(canopyGeometry(), vcMat(), canopy));

  palms.forEach((list, i) => list.length && scene.add(instanced(palmGeos[i], palmMat, list)));
  trees.forEach((list, i) => list.length && scene.add(instanced(treeGeos[i], vcMat(), list)));

  /* Port: pier, terminal */
  const concreteMat = mat('#c8c3b8', { roughness: 0.95 });
  const pierLen = 98;
  const pier = new THREE.Mesh(new THREE.BoxGeometry(8, 0.5, pierLen), concreteMat);
  pier.position.set(0, 1.15, SHORE + pierLen / 2 - 2);
  scene.add(pier);
  const curb = mat('#e8b923');
  for (const x of [-3.9, 3.9]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.28, pierLen), curb);
    c.position.set(x, 1.52, pier.position.z);
    scene.add(c);
  }
  const pileGeo = new THREE.CylinderGeometry(0.32, 0.32, 4, 8);
  for (let z = SHORE + 6; z < SHORE + pierLen - 2; z += 8) {
    for (const x of [-3.6, 3.6]) {
      const pile = new THREE.Mesh(pileGeo, concreteMat);
      pile.position.set(x, -1, z);
      scene.add(pile);
    }
  }
  for (let z = SHORE + 12; z < SHORE + pierLen; z += 22) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.5, 6), mat('#e9e7e1'));
    post.position.set(-3.5, 3.6, z);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.3), mat('#e9e7e1'));
    lamp.position.set(-3.2, 5.8, z);
    scene.add(post, lamp);
  }
  const terminal = new THREE.Group();
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(30, 6, 12), mat('#f3f1ea'));
  tBody.position.y = 3;
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(32, 0.7, 14), mat('#2f6db3'));
  tRoof.position.y = 6.3;
  const tGlass = new THREE.Mesh(new THREE.PlaneGeometry(24, 2.2), mat('#2b4a5e', { roughness: 0.25 }));
  tGlass.position.set(0, 2.6, 6.02);
  const tSign = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshStandardMaterial({ map: paintTex.board('SIQUIJOR PORT'), roughness: 0.7 }));
  tSign.position.set(0, 5, 6.03);
  terminal.add(tBody, tRoof, tGlass, tSign);
  terminal.position.set(-36, GROUND, -136);
  scene.add(terminal);

  /* Roads */
  const roadTex = paintTex.concrete();
  roadTex.repeat.set(1600 / 4.5, 2);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1600, 9), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2;
  road.position.set(300, GROUND + 0.02, ROAD_Z);
  scene.add(road);
  const linkTex = paintTex.concrete();
  linkTex.repeat.set(2, 7);
  const link = new THREE.Mesh(new THREE.PlaneGeometry(8, 30), new THREE.MeshStandardMaterial({ map: linkTex, roughness: 0.95 }));
  link.rotation.x = -Math.PI / 2;
  link.position.set(0, GROUND + 0.021, -134);
  scene.add(link);

  // Power poles and sagging lines along the road.
  const poleMat = mat('#9a958c');
  const tops = [];
  for (let x = 12; x < 470; x += 30) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 8.5, 6), poleMat);
    pole.position.set(x, GROUND + 4.25, ROAD_Z + 5.4);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.6), poleMat);
    bar.position.set(x, GROUND + 8, ROAD_Z + 5.4);
    scene.add(pole, bar);
    tops.push(x);
  }
  const wirePts = [];
  for (const dz of [-0.7, 0.7]) {
    for (let i = 0; i < tops.length - 1; i++) {
      for (let s = 0; s < 8; s++) {
        const a = s / 8, b = (s + 1) / 8;
        const sag = (t) => -1.1 * 4 * t * (1 - t);
        wirePts.push(new THREE.Vector3(tops[i] + 30 * a, GROUND + 8 + sag(a), ROAD_Z + 5.4 + dz));
        wirePts.push(new THREE.Vector3(tops[i] + 30 * b, GROUND + 8 + sag(b), ROAD_Z + 5.4 + dz));
      }
    }
  }
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePts), new THREE.LineBasicMaterial({ color: 0x2a2a2a })));

  /* Plaza: Welcome to Siquijor */
  const plaza = new THREE.Group();
  plaza.position.copy(SIGN);
  scene.add(plaza);
  const letters = new TextGeometry('WELCOME TO SIQUIJOR', { font: assets.font, size: 1, depth: 0.32, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
  letters.computeBoundingBox();
  const bb = letters.boundingBox;
  const fit = 17 / (bb.max.x - bb.min.x);
  letters.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -(bb.max.z + bb.min.z) / 2);
  const sign = new THREE.Mesh(letters, new THREE.MeshStandardMaterial({ color: 0x5cb6e6, roughness: 0.35 }));
  sign.scale.setScalar(fit);
  sign.position.set(0, 0.55, 0.3);
  plaza.add(sign);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.5, 1.4), mat('#f1ede4'));
  plinth.position.set(0, 0.25, 0.3);
  plaza.add(plinth);
  const hedge = new THREE.Mesh(hedgeGeometry(18, 1.6), vcMat());
  hedge.position.set(0, 0, -1.3);
  plaza.add(hedge);
  const brick = mat('#b4503a');
  [[0, 2.6, 26, 0.6], [0, -9.5, 26, 0.6], [-13, -3.45, 0.6, 12.7], [13, -3.45, 0.6, 12.7]].forEach(([x, z, w, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), brick);
    b.position.set(x, 0.2, z);
    plaza.add(b);
  });
  const domeGeo = new THREE.SphereGeometry(0.45, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  [-12, -10.2, 10.2, 12].forEach((x) => {
    const d = new THREE.Mesh(domeGeo, mat('#3d9fd8', { roughness: 0.4 }));
    d.position.set(x, 0.4, 1.9);
    plaza.add(d);
  });
  const shrubGeo = shrubGeometry(8);
  [[-11, 0], [11, 0.2], [-12, -2.4], [12, -2.6], [-9.8, -6], [9.6, -6.5]].forEach(([x, z]) => {
    const s = new THREE.Mesh(shrubGeo, vcMat());
    s.position.set(x, 0, z);
    plaza.add(s);
  });
  [['#f7c600', 10], ['#c8102e', 11.6], ['#0038a8', 13.2]].forEach(([c, x]) => {
    const f = flag(c, 6.5);
    f.position.set(x, 0, -4);
    plaza.add(f);
    animated.flags.push(f);
  });
  const ch = church(paintTex.stone());
  ch.position.set(-14, GROUND, -186);
  scene.add(ch);
  const hl = hall({ w: 26, h: 6, d: 14 });
  hl.position.set(15, GROUND, -195);
  scene.add(hl);

  /* RLD Resort gate */
  const gate = new THREE.Group();
  gate.position.copy(GATE);
  scene.add(gate);
  const postMat = mat('#cbc8c0');
  const capMat = mat('#f5f5f2');
  const sheetTex = paintTex.corrugated();
  sheetTex.colorSpace = THREE.SRGBColorSpace;
  const sheetMat = new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.6, metalness: 0.1 });
  const postXs = [];
  for (let k = 0; k < 7; k++) postXs.push(-2.75 - k * 4, 2.75 + k * 4);
  postXs.forEach((x) => {
    const big = Math.abs(x) < 3;
    const post = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.7 : 0.55, 2.2, big ? 0.7 : 0.55), postMat);
    post.position.set(x, 1.1, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.85 : 0.7, 0.18, big ? 0.85 : 0.7), capMat);
    cap.position.set(x, 2.28, 0);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.32), capMat);
    lamp.position.set(x, 2.56, 0);
    gate.add(post, cap, lamp);
  });
  for (let k = 0; k < 6; k++) {
    for (const s of [-1, 1]) {
      const cx = s * (2.75 + k * 4 + 2);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.55, 0.35), postMat);
      wall.position.set(cx, 0.28, 0);
      const tex = sheetTex.clone();
      tex.needsUpdate = true;
      tex.repeat.set(3.45 / 0.5, 1);
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(3.45, 1.4, 0.06), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
      sheet.position.set(cx, 1.25, 0);
      gate.add(wall, sheet);
    }
  }
  sheetMat.dispose();
  const iron = mat('#1f1f1f', { roughness: 0.5, metalness: 0.4 });
  const leaves = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 2.4, 0, 0);
    const dir = -s;
    for (let i = 0; i <= 12; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.9, 0.05), iron);
      bar.position.set(dir * (0.1 + i * 0.19), 1.15, 0);
      pivot.add(bar);
    }
    for (const y of [0.25, 1.1, 2.08]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.07), iron);
      rail.position.set(dir * 1.2, y, 0);
      pivot.add(rail);
    }
    gate.add(pivot);
    return pivot;
  });
  // Arch with the welcome banner.
  const bambooMat = mat('#c9a35c');
  for (const s of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 5.4, 8), bambooMat);
    pole.position.set(s * 3.7, 2.7, 0.6);
    gate.add(pole);
  }
  const bannerTex = paintTex.banner(assets.logo);
  const bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.17), new THREE.MeshStandardMaterial({ map: bannerTex, transparent: true, roughness: 0.8, side: THREE.DoubleSide }));
  bannerMesh.position.set(0, 4.45, 0.62);
  gate.add(bannerMesh);
  // Logo sign on the fence, like the real entrance.
  const logoTex = new THREE.Texture(assets.logo);
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.needsUpdate = true;
  const signPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 0.12), mat('#555555'));
  signPost.position.set(-14.2, 1.4, 0.5);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.06), mat('#ffffff'));
  signBoard.position.set(-14.2, 2.9, 0.5);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.7 }));
  signFace.position.set(-14.2, 2.9, 0.54);
  gate.add(signPost, signBoard, signFace);
  [['#ffffff', -8, -3], ['#f7c600', 9, -4], ['#1d86c4', 15, -3], ['#ffffff', 21, -5]].forEach(([c, x, z]) => {
    const f = flag(c, 6);
    f.position.set(x, 0, z);
    gate.add(f);
    animated.flags.push(f);
  });
  const cordGeo = cordylineGeometry(12);
  const plantSpots = [];
  for (let x = -26; x <= 26; x += 1.6) if (Math.abs(x) > 3.4) plantSpots.push([x + (r() - 0.5) * 0.4, GROUND, 0.75 + r() * 0.3, r() * 6, 0.9 + r() * 0.4]);
  const plants = instanced(cordGeo, vcMat(), plantSpots.map(([x, y, z, ro, s]) => [x, 0, z, ro, s]));
  gate.add(plants);

  // The welcome party.
  const SHIRTS = ['#ffc93c', '#a94a29', '#1d86c4', '#23774a', '#ffffff', '#c2456b', '#5fb8e8', '#f08a4b'];
  const SKIN = ['#8d5524', '#c68642', '#a8703c', '#e0ac69', '#b57a45'];
  const crew = [
    [-7.4, 1, null], [-6.1, 0.72, null], [-4.8, 1, 'Mabuhay!'], [-3.6, 0.95, null],
    [3.6, 1, null], [4.8, 0.7, null], [6.1, 1, 'Welcome!'], [7.4, 0.95, null],
  ];
  crew.forEach(([x, s, text], i) => {
    const p = person({ shirt: SHIRTS[i], skin: SKIN[i % SKIN.length], scale: s, seed: i + 2, sign: text ? paintTex.handSign(text) : null });
    p.position.set(x, 0, 2.4 + (i % 2) * 0.7);
    p.rotation.y = -x * 0.03;
    p.userData.base = 0;
    gate.add(p);
    animated.people.push(p);
  });

  /* Inside RLD */
  const dirtTex = paintTex.dirt();
  dirtTex.repeat.set(1, 9);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 38), new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 1 }));
  path.rotation.x = -Math.PI / 2;
  path.position.set(GATE.x, GROUND + 0.025, GATE.z - 19);
  scene.add(path);
  const copingMat = mat('#eadfc8');
  [[0, 7.3, 8.2, 0.6], [0, -7.3, 8.2, 0.6], [-3.8, 0, 0.6, 14], [3.8, 0, 0.6, 14]].forEach(([x, z, w, d]) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), copingMat);
    c.position.set(POOL.x + x, GROUND + 0.15, POOL.z + z);
    scene.add(c);
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 19), mat('#d9c7a5'));
  deck.position.set(POOL.x, GROUND + 0.04, POOL.z);
  scene.add(deck);
  const pool = new Water(new THREE.PlaneGeometry(7, 14), {
    textureWidth: quality.reflection,
    textureHeight: quality.reflection,
    waterNormals: assets.normals,
    sunDirection: SUN_DIR.clone(),
    sunColor: 0xffffff,
    waterColor: 0x1aa6cf,
    distortionScale: 0.55,
    fog: false,
  });
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(POOL.x, GROUND + 0.22, POOL.z);
  pool.material.uniforms.size.value = 3.5;
  pool.visible = false;
  scene.add(pool);

  // Pickleball court beside the path.
  const surround = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 16), mat('#a8d99a'));
  surround.rotation.x = -Math.PI / 2;
  surround.position.set(GATE.x + 11.5, GROUND + 0.03, -189);
  const courtMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.1, 13.4), new THREE.MeshStandardMaterial({ map: paintTex.court(), roughness: 0.7 }));
  courtMesh.rotation.x = -Math.PI / 2;
  courtMesh.position.set(GATE.x + 11.5, GROUND + 0.035, -189);
  const net = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.86, 0.03), new THREE.MeshStandardMaterial({ color: 0x222222, transparent: true, opacity: 0.75 }));
  net.position.set(GATE.x + 11.5, GROUND + 0.45, -189);
  scene.add(surround, courtMesh, net);

  // Main wooden building with porch and soft green roof.
  const woodTex = paintTex.wood();
  woodTex.repeat.set(26 / 3, 4.2 / 3);
  const lodge = new THREE.Group();
  const found = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, 9), concreteMat);
  found.position.y = 0.4;
  const body = new THREE.Mesh(new THREE.BoxGeometry(26, 4.2, 9), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 }));
  body.position.y = 0.8 + 2.1;
  const roofM = new THREE.Mesh(prism(28.4, 2.6, 11.6), mat('#6fa37c', { flatShading: true }));
  roofM.position.y = 5;
  const porch = new THREE.Mesh(new THREE.BoxGeometry(26, 0.3, 3), mat('#8a5a32'));
  porch.position.set(0, 0.95, 6);
  lodge.add(found, body, roofM, porch);
  for (let i = 0; i < 6; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), mat('#284454', { roughness: 0.2, metalness: 0.2 }));
    win.position.set(-10.5 + i * 4.2, 3.2, 4.52);
    lodge.add(win);
  }
  for (let x = -12.5; x <= 12.5; x += 1.25) {
    if (Math.abs(x) < 1.4) continue;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), mat('#7a4c28'));
    rail.position.set(x, 1.55, 7.4);
    lodge.add(rail);
  }
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 0.4), mat('#8a5a32'));
    step.position.set(0, 0.1 + s * 0.22, 9.1 - s * 0.4);
    lodge.add(step);
  }
  lodge.position.set(GATE.x, GROUND, -238);
  scene.add(lodge);
  [[-17, -224, 8], [17, -222, 7]].forEach(([dx, z, w]) => {
    const c = house({ w, h: 3, d: 6, wall: '#a8774b', roof: '#9ccaa4' });
    c.position.set(GATE.x + dx, GROUND, z);
    scene.add(c);
  });

  /* Boat, wake, tricycle, clouds */
  const boat = bangka(paintTex.stripes());
  scene.add(boat);
  const passengers = [person({ shirt: '#ffc93c', scale: 0.8, seed: 21 }), person({ shirt: '#1d86c4', skin: '#e0ac69', scale: 0.8, seed: 22 })];
  passengers.forEach((p, i) => {
    p.position.set(i ? 0.35 : -0.35, -0.15, 1.2 + i * 1.2);
    boat.add(p);
    animated.people.push(p);
  });
  const wake = new THREE.Mesh(new THREE.PlaneGeometry(18, 34), new THREE.MeshBasicMaterial({ map: paintTex.wake(), transparent: true, depthWrite: false, opacity: 0.9, toneMapped: false }));
  wake.rotation.x = -Math.PI / 2;
  scene.add(wake);

  const trike = tricycle('#1d5fa8');
  scene.add(trike);

  const cloudGeos = [cloudGeometry(1), cloudGeometry(2), cloudGeometry(3)];
  const cloudMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0.18 });
  const clouds = [];
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(cloudGeos[i % 3], cloudMat);
    c.position.set(-1600 + r() * 3600, 170 + r() * 170, -300 - r() * 2800);
    c.scale.setScalar(0.8 + r() * 0.9);
    c.rotation.y = r() * Math.PI;
    scene.add(c);
    clouds.push(c);
  }

  return {
    scene,
    sea,
    pool,
    boat,
    wake,
    trike,
    leaves,
    clouds,
    update(dt, t) {
      sea.material.uniforms.time.value += dt * 0.55;
      pool.material.uniforms.time.value += dt * 0.35;
      animated.people.forEach((p) => animatePerson(p, t));
      animated.flags.forEach((f) => waveFlag(f, t));
      clouds.forEach((c, i) => (c.position.x += dt * (1.5 + (i % 3))));
    },
    dispose() {
      env.dispose();
      pmrem.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        mats.forEach((m) => {
          Object.values(m).forEach((v) => v?.isTexture && v.dispose());
          m.dispose();
        });
      });
    },
  };
}
