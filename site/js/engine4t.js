// 4 zamanlı orta devirli dizel jeneratör seti – kodla üretilen şematik 3D model
// Birim: metre. Eksenler: +X alternatör tarafı (çıkış ucu), −X serbest uç (turbo, pompalar)
// +Y yukarı, +Z egzoz tarafı, −Z kam mili / yakıt pompası / şarj havası tarafı
import * as THREE from '../vendor/three/three.module.min.js';
import * as D from './details.js';

export const N_CYL = 6;
export const PITCH = 0.40;
export const R = 0.16;              // krank yarıçapı (strok 0.32 m)
export const L = 0.62;              // biyel boyu
export const PIN2TOP = 0.20;        // piston pimi → piston tepesi
export const FIRING = [1, 5, 3, 6, 2, 4]; // ✔ sıralı altı silindir
// Valf / enjeksiyon zamanlaması (çevrim açısı 0–720°, 0 = ateşleme ÜÖN) – tipik (~)
export const T = { IVO: 310, IVC: 575, EVO: 130, EVC: 410, INJ0: -8, INJ1: 12 };

const DEG = Math.PI / 180;
const cylX = (i) => (i - (N_CYL - 1) / 2) * PITCH;
const bearingX = (j) => cylX(0) - PITCH / 2 + j * PITCH;

// her silindirin çevrim faz açısı (0..720)
export const PHI = (() => {
  const p = new Array(N_CYL);
  FIRING.forEach((c, k) => { p[c - 1] = k * 720 / N_CYL; });
  return p;
})();

const wrap = (a, m) => ((a % m) + m) % m;

export function kin(cycleA) {
  const a = wrap(cycleA, 360) * DEG;
  const yp = R * Math.cos(a), zp = R * Math.sin(a);
  return { yp, zp, yc: yp + Math.sqrt(L * L - zp * zp) };
}
function lift(a, open, close) {
  a = wrap(a, 720);
  let span = close - open; if (span < 0) span += 720;
  let t = a - open; if (t < 0) t += 720;
  if (t > span) return 0;
  return Math.sin(Math.PI * t / span) ** 0.7;
}
export const inletLift = (a) => lift(a, T.IVO, T.IVC);
export const exhaustLift = (a) => lift(a, T.EVO, T.EVC);
export function injecting(a) { const s = wrap(a, 720); const g = s > 360 ? s - 720 : s; return g >= T.INJ0 && g <= T.INJ1; }

export function phaseOf(cycleA) {
  const a = wrap(cycleA, 720);
  const iv = inletLift(a) > 0, ev = exhaustLift(a) > 0, inj = injecting(a);
  let ad;
  if (inj) ad = 'Yakıt enjeksiyonu ve yanma';
  else if (iv && ev) ad = 'Valf bindirmesi (emme + egzoz açık, süpürme)';
  else if (a < T.EVO) ad = 'Güç (genişleme) zamanı';
  else if (ev) ad = a < 180 ? 'Egzoz valfi açıldı (serbest egzoz)' : 'Egzoz zamanı (piston gazı dışarı itiyor)';
  else if (iv) ad = a < 540 ? 'Emme zamanı' : 'Emme valfi kapanıyor (sıkıştırma başlıyor)';
  else ad = 'Sıkıştırma zamanı';
  return { ad, iv, ev, inj };
}

function makeMat(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, metalness: o.metal ?? 0.45, roughness: o.rough ?? 0.5,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    transparent: !!o.transparent, opacity: o.opacity ?? 1,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
  });
  m.userData = { structural: !!o.structural, exhaustSide: !!o.exhaustSide, baseOpacity: o.opacity ?? 1, baseTransparent: !!o.transparent };
  return m;
}

export function buildGenset() {
  const root = new THREE.Group();
  const items = [];
  const mats = {};
  const sectionPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const M = (k, c, o) => (mats[k] ||= makeMat(c, o));

  const mBlock = M('block', 0x6f8a78, { structural: true, double: true, rough: 0.6 });
  const mBlockD = M('blockD', 0x587062, { structural: true, double: true, rough: 0.6 });
  const mHead = M('head', 0x7d9686, { structural: true, double: true, rough: 0.55 });
  const mCover = M('cover', 0x8fa89a, { structural: true, double: true, rough: 0.5 });
  const mLiner = M('liner', 0x9aa3ab, { structural: true, double: true, metal: 0.6, rough: 0.35 });
  const mBase = M('base', 0x4a525a, { rough: 0.7 });
  const mMount = M('mount', 0x222222, { rough: 0.9 });
  const mSteel = M('steel', 0xb9c0c7, { metal: 0.8, rough: 0.25 });
  const mBright = M('bright', 0xdfe5ea, { metal: 0.9, rough: 0.2 });
  const mMoving = M('moving', 0xc9a227, { metal: 0.7, rough: 0.3 });
  const mBronze = M('bronze', 0xb0793c, { metal: 0.8, rough: 0.3 });
  const mValve = M('valve', 0xd0703c, { metal: 0.6, rough: 0.35 });
  const mInlet = M('inlet', 0x4fa3d9, { metal: 0.6, rough: 0.35 });
  const mFuel = M('fuel', 0x7a4b2a, { metal: 0.4 });
  const mOil = M('oil', 0xd6b300, { metal: 0.4 });
  const mWater = M('water', 0x3c7fd0, { metal: 0.4 });
  const mAir = M('air', 0x5fb36b, { metal: 0.4 });
  const mExh = M('exh', 0x9b8e86, { exhaustSide: true, double: true, metal: 0.4, rough: 0.6 });
  const mTC = M('tc', 0x8a6d5a, { exhaustSide: true, double: true, metal: 0.5 });
  const mComp = M('comp', 0x6fae7f, { double: true, metal: 0.5 });
  const mRed = M('red', 0xd04545, { rough: 0.5 });
  const mDark = M('dark', 0x2a2f35, { rough: 0.6 });
  const mPanel = M('panel', 0x2d4b66, { rough: 0.5 });
  const mScreen = M('screen', 0x66ccff, { emissive: 0x2288cc, ei: 0.8 });
  const mAltH = M('altH', 0x5a4f8a, { structural: true, double: true, metal: 0.4, rough: 0.5 });
  const mStator = M('stator', 0x7a7f86, { metal: 0.7, rough: 0.4 });
  const mCopper = M('copper', 0xb87333, { metal: 0.85, rough: 0.3 });
  const mPole = M('pole', 0x8d6cc0, { metal: 0.5, rough: 0.4 });
  const mMotor = M('motor', 0x356f9e, { rough: 0.5 });
  const mFlame = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0, depthWrite: false });

  const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  const cyl = (r, h, m, s = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, s), m);
  const cylX_ = (r, h, m, s = 24) => { const c = cyl(r, h, m, s); c.geometry.rotateZ(Math.PI / 2); return c; };
  const cylZ_ = (r, h, m, s = 20) => { const c = cyl(r, h, m, s); c.geometry.rotateX(Math.PI / 2); return c; };
  const ringY = (ri, ro, h, m, s = 40) => new THREE.Mesh(new THREE.LatheGeometry([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]].map(p => new THREE.Vector2(...p)), s), m);
  const ringX = (ri, ro, h, m, s = 40) => { const r = ringY(ri, ro, h, m, s); r.geometry.rotateZ(Math.PI / 2); return r; };
  const tube = (pts, r, m, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.2), seg, r, 8, false), m);

  function add(mesh, part, ex = [0, 0, 0], o = {}) {
    if (o.at) mesh.position.set(...o.at);
    mesh.userData.part = part;
    if (o.label) mesh.userData.label = o.label;
    if (o.cyl !== undefined) mesh.userData.cyl = o.cyl;
    (o.parent || root).add(mesh);
    const it = { obj: mesh, explode: new THREE.Vector3(...ex), base: mesh.position.clone(), anim: !!o.anim };
    items.push(it);
    return it;
  }
  const grp = (part, ex, o = {}) => { const g = new THREE.Group(); (o.parent || root).add(g); const it = { obj: g, explode: new THREE.Vector3(...ex), base: new THREE.Vector3(...(o.base || [0, 0, 0])), anim: !!o.anim }; items.push(it); g.userData.part = part; return it; };
  const tag = (g, part, o = {}) => g.traverse(m => { if (m.isMesh) { m.userData.part = part; if (o.cyl !== undefined) m.userData.cyl = o.cyl; if (o.label) m.userData.label = o.label; } });

  const X0 = cylX(0) - PITCH / 2 - 0.05, X1 = cylX(N_CYL - 1) + PITCH / 2 + 0.05; // blok uçları
  const BL = X1 - X0;

  // ───────── ZEMİN ─────────
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7, 0.04, 3), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.9 }));
  floor.position.set(0.7, -0.87, 0); root.add(floor);
  const grid = new THREE.GridHelper(7, 28, 0x55606a, 0x454d55); grid.position.set(0.7, -0.845, 0); root.add(grid);

  // ───────── ŞASE ve TAKOZLAR ─────────
  const BF0 = -1.75, BF1 = 3.25;
  for (const z of [-0.42, 0.42]) add(box(BF1 - BF0, 0.25, 0.14, mBase), 'base-frame', [0, -0.6, 0], { at: [(BF0 + BF1) / 2, -0.625, z] });
  for (let x = BF0 + 0.1; x <= BF1; x += 0.6) add(box(0.08, 0.2, 0.84, mBase), 'base-frame', [0, -0.6, 0], { at: [x, -0.65, 0] });
  for (const x of [-1.5, -0.3, 0.9, 2.1, 3.0]) for (const z of [-0.42, 0.42]) {
    add(box(0.22, 0.1, 0.22, mMount), 'flex-mounts', [0, -0.9, 0], { at: [x, -0.80, z] });
  }
  // motor ayakları
  for (const x of [X0 + 0.15, 0, X1 - 0.15]) for (const s of [-1, 1]) add(box(0.18, 0.42, 0.1, mBlockD), 'engine-block', [0, -0.2, 0], { at: [x, -0.29, s * 0.36] });

  // ───────── BLOK ─────────
  const BY0 = -0.10, BY1 = 1.0, byc = (BY0 + BY1) / 2, bh = BY1 - BY0;
  for (const s of [-1, 1]) {
    add(box(BL, 0.62, 0.03, mBlock), 'engine-block', [0, 0, s * 0.25], { at: [0, BY1 - 0.31, s * 0.30] });
    add(box(BL, 0.13, 0.03, mBlock), 'engine-block', [0, 0, s * 0.25], { at: [0, BY0 + 0.065, s * 0.30] });
    for (let j = 0; j <= N_CYL; j++) add(box(0.12, 0.25, 0.03, mBlock), 'engine-block', [0, 0, s * 0.25], { at: [bearingX(j), 0.155, s * 0.30] });
  }
  for (const x of [X0, X1]) add(box(0.03, bh, 0.6, mBlock), 'engine-block', [0, 0, 0], { at: [x, byc, 0] });
  add(box(BL, 0.03, 0.6, mBlock), 'engine-block', [0, 0.3, 0], { at: [0, BY1 - 0.015, 0] });
  // kam mili tarafı çıkıntısı
  add(box(BL, 0.42, 0.14, mBlockD), 'engine-block', [0, 0, -0.35], { at: [0, 0.54, -0.37] });
  // karter kapakları + emniyet valfleri
  for (let i = 0; i < N_CYL; i++) for (const s of [-1, 1]) {
    add(box(0.26, 0.24, 0.025, M('door', 0x6b8475, { structural: true, double: true })), 'crankcase-door', [0, 0, s * 0.55], { at: [cylX(i), 0.1, s * 0.318], cyl: i });
    if (s > 0 || i % 2 === 0) add(cylZ_(0.05, 0.04, mRed), 'relief-valve', [0, 0, s * 0.75], { at: [cylX(i), 0.1, s * 0.345], cyl: i });
  }
  // yağ teknesi
  add(box(BL - 0.05, 0.36, 0.6, M('sump', 0x52665a, { structural: true, double: true })), 'oil-sump', [0, -0.55, 0], { at: [0, -0.28, 0] });
  add(cyl(0.012, 0.25, mOil, 8), 'oil-sump', [0, -0.55, 0], { at: [X1 - 0.2, -0.05, 0.33], label: 'Yağ seviye çubuğu' });

  // ───────── KRANK MİLİ ─────────
  const crank = new THREE.Group(); root.add(crank);
  const crankIt = { obj: crank, explode: new THREE.Vector3(0, -0.5, 0), base: new THREE.Vector3(), group: true }; items.push(crankIt);
  for (let j = 0; j <= N_CYL; j++) {
    const xa = j === 0 ? X0 - 0.25 : cylX(j - 1) + 0.13, xb = j === N_CYL ? X1 + 0.12 : cylX(j) - 0.13;
    add(cylX_(0.09, xb - xa, mSteel), 'crankshaft', [0, 0, 0], { at: [(xa + xb) / 2, 0, 0], parent: crank });
  }
  for (let i = 0; i < N_CYL; i++) {
    const tg = new THREE.Group(); tg.position.x = cylX(i); tg.rotation.x = -wrap(PHI[i], 360) * DEG; crank.add(tg);
    for (const s of [-1, 1]) {
      add(box(0.05, R + 0.22, 0.22, mSteel), 'crankshaft', [0, 0, 0], { at: [s * 0.11, (R - 0.13 + 0.09) / 2 - 0.02, 0], parent: tg, cyl: i });
      add(box(0.05, 0.12, 0.3, mBlockD), 'crankshaft', [0, 0, 0], { at: [s * 0.11, -0.17, 0], parent: tg, cyl: i, label: 'Karşı ağırlık' });
    }
    add(cylX_(0.085, 0.17, mBright), 'crankshaft', [0, 0, 0], { at: [0, R, 0], parent: tg, cyl: i, label: 'Krank muylusu' });
  }
  add(cylX_(0.17, 0.07, mBright), 'vib-damper', [-0.5, 0, 0], { at: [X0 - 0.22, 0, 0], parent: crank });
  add(cylX_(0.36, 0.08, mSteel, 48), 'flywheel', [0.5, 0, 0], { at: [X1 + 0.1, 0, 0], parent: crank });
  add(cylX_(0.375, 0.05, M('teeth', 0x7d8790, { metal: 0.8 }), 72), 'flywheel', [0.5, 0, 0], { at: [X1 + 0.1, 0, 0], parent: crank });
  add(cylX_(0.26, 0.06, mDark), 'coupling', [0.85, 0, 0], { at: [X1 + 0.2, 0, 0], parent: crank });
  add(cylX_(0.2, 0.06, M('cplRub', 0x2b2b2b)), 'coupling', [0.85, 0, 0], { at: [X1 + 0.26, 0, 0], parent: crank });

  // ana yataklar (asılı)
  for (let j = 0; j <= N_CYL; j++) {
    add(ringX(0.09, 0.115, 0.07, mBronze), 'main-bearing', [0, -0.35, 0], { at: [bearingX(j), 0, 0] });
    add(box(0.08, 0.1, 0.34, mBlockD), 'main-bearing', [0, -0.45, 0], { at: [bearingX(j), -0.16, 0], label: 'Yatak kapağı (alttan asılı)' });
    for (const s of [-1, 1]) add(cyl(0.012, 0.22, mSteel, 6), 'main-bearing', [0, -0.45, 0], { at: [bearingX(j), -0.08, s * 0.13], label: 'Yatak saplaması' });
  }

  // ───────── KAM MİLİ ─────────
  const CAM_Y = 0.48, CAM_Z = -0.32;
  const cam = new THREE.Group(); cam.position.set(0, CAM_Y, CAM_Z); root.add(cam);
  const camIt = { obj: cam, explode: new THREE.Vector3(0, 0, -0.7), base: cam.position.clone(), group: true }; items.push(camIt);
  add(cylX_(0.03, BL + 0.3, mSteel, 12), 'camshaft', [0, 0, 0], { at: [0.0, 0, 0], parent: cam });
  for (let i = 0; i < N_CYL; i++) {
    const offs = [[-0.06, T.IVO, T.IVC, 'Emme kamı'], [0.06, T.EVO, T.EVC, 'Egzoz kamı'], [0.15, 712, 732, 'Yakıt kamı']];
    for (const [dx, o, c, lb] of offs) {
      const mid = (o + ((c - o + 720) % 720) / 2) - PHI[i];   // kam tepe açısı (çevrim)
      const lobe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 20), mBright);
      lobe.geometry.rotateZ(Math.PI / 2);
      const nose = box(0.035, 0.03, 0.03, mBright); nose.position.y = 0.045;
      const g = new THREE.Group(); g.add(lobe); g.add(nose); g.position.x = cylX(i) + dx;
      g.rotation.x = -(mid / 2) * DEG; // kam mili yarı devirde döner
      cam.add(g); tag(g, 'camshaft', { cyl: i, label: lb });
    }
  }
  // zaman dişlileri kapağı (serbest uç)
  add(box(0.08, 0.95, 0.66, M('gearC', 0x5f7a6a, { structural: true, double: true })), 'gear-train', [-0.4, 0, 0], { at: [X0 - 0.06, 0.28, -0.04] });
  add(cylX_(0.14, 0.03, mBright, 40), 'gear-train', [-0.25, 0, 0], { at: [X0 - 0.03, 0, 0], label: 'Krank dişlisi' });
  add(cylX_(0.2, 0.03, mBright, 48), 'gear-train', [-0.25, 0, 0], { at: [X0 - 0.03, CAM_Y, CAM_Z + 0.02], label: 'Kam mili dişlisi (2:1)' });
  add(cylX_(0.1, 0.03, mBright, 30), 'gear-train', [-0.25, 0, 0], { at: [X0 - 0.03, 0.24, -0.2], label: 'Ara dişli' });

  // ───────── SİLİNDİR ÜNİTELERİ ─────────
  const HY0 = 1.0, HY1 = 1.24;
  const cylRefs = [];
  for (let i = 0; i < N_CYL; i++) {
    const x = cylX(i), ref = { i, x };
    add(ringY(0.128, 0.152, 0.6, mLiner), 'liner', [0, 0.55, 0], { at: [x, 0.70, 0], cyl: i });
    add(ringY(0.128, 0.17, 0.04, mLiner), 'liner', [0, 0.55, 0], { at: [x, 0.98, 0], cyl: i });
    // kapak
    add(box(0.36, HY1 - HY0, 0.46, mHead), 'cyl-head', [0, 0.95, 0], { at: [x, (HY0 + HY1) / 2, 0], cyl: i });
    for (const [dx, dz] of [[-0.15, -0.19], [0.15, -0.19], [-0.15, 0.19], [0.15, 0.19]]) add(cyl(0.015, 0.34, mSteel, 6), 'cyl-head', [0, 0.95, 0], { at: [x + dx, 1.12, dz], cyl: i, label: 'Kapak saplaması' });
    add(box(0.34, 0.17, 0.4, mCover), 'cyl-head', [0, 1.9, 0], { at: [x, 1.405, -0.02], cyl: i, label: 'Kulbütör kapağı' });
    // valfler
    ref.valves = [];
    for (const [dx, kind] of [[-0.06, 'in'], [0.06, 'ex']]) {
      const vg = new THREE.Group(); root.add(vg);
      for (const dz of [-0.055, 0.055]) {
        const head = cyl(0.03, 0.012, kind === 'in' ? mInlet : mValve, 20); head.position.set(0, 0, dz);
        const stem = cyl(0.008, 0.33, mBright, 8); stem.position.set(0, 0.165, dz);
        vg.add(head); vg.add(stem);
      }
      tag(vg, kind === 'in' ? 'inlet-valve' : 'exhaust-valve', { cyl: i });
      const vIt = { obj: vg, explode: new THREE.Vector3(0, 1.3, 0), base: new THREE.Vector3(x + dx, 1.006, 0), anim: true }; items.push(vIt);
      // yaylar (sabit)
      for (const dz of [-0.055, 0.055]) {
        add(ringY(0.012, 0.022, 0.08, M('spring', 0x7a8a96, { metal: 0.7 }), 12), 'valve-springs', [0, 1.45, 0], { at: [x + dx, 1.285, dz], cyl: i });
        add(cyl(0.026, 0.012, mDark, 16), 'valve-springs', [0, 1.45, 0], { at: [x + dx, 1.33, dz], cyl: i, label: kind === 'ex' ? 'Valf döndürücü (rotocap)' : 'Yay tablası' });
      }
      // köprü (valflerle aşağı iner)
      const br = new THREE.Group(); root.add(br);
      const bb = box(0.04, 0.025, 0.16, mSteel); br.add(bb); tag(br, 'valve-bridge', { cyl: i });
      const bIt = { obj: br, explode: new THREE.Vector3(0, 1.55, 0), base: new THREE.Vector3(x + dx, 1.352, 0), anim: true }; items.push(bIt);
      // kulbütör (mil: z=-0.10, y=1.40)
      const rk = new THREE.Group(); root.add(rk);
      const arm = box(0.035, 0.03, 0.24, M('rocker', 0x9aa79c, { metal: 0.6 })); arm.position.z = 0.0; rk.add(arm);
      const tip = box(0.03, 0.03, 0.03, mSteel); tip.position.set(0, -0.025, 0.1); rk.add(tip);
      tag(rk, 'rocker-arm', { cyl: i, label: kind === 'in' ? 'Emme kulbütörü' : 'Egzoz kulbütörü' });
      const rIt = { obj: rk, explode: new THREE.Vector3(0, 1.7, 0), base: new THREE.Vector3(x + dx, 1.395, -0.10), anim: true }; items.push(rIt);
      // itici çubuk + takipçi
      const pr = new THREE.Group(); root.add(pr);
      const p0 = new THREE.Vector3(0, CAM_Y + 0.07, CAM_Z), p1 = new THREE.Vector3(0, 1.385, -0.22);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, p0.distanceTo(p1), 8), mSteel);
      rod.position.copy(p0.clone().add(p1).multiplyScalar(0.5));
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      pr.add(rod);
      const tap = cyl(0.025, 0.06, mBright, 12); tap.position.copy(p0); pr.add(tap);
      tag(pr, 'pushrod', { cyl: i });
      const pIt = { obj: pr, explode: new THREE.Vector3(0, 0.3, -0.7), base: new THREE.Vector3(x + dx, 0, 0), anim: true }; items.push(pIt);
      ref.valves.push({ kind, vIt, bIt, rIt, pIt });
    }
    add(cylX_(0.014, 0.3, mSteel, 8), 'rocker-arm', [0, 1.7, 0], { at: [x, 1.395, -0.10], cyl: i, label: 'Kulbütör mili' });
    // enjektör
    add(cyl(0.022, 0.26, mFuel, 12), 'injector', [0, 1.2, 0], { at: [x, 1.14, 0], cyl: i });
    add(cyl(0.012, 0.04, mFuel, 8), 'injector', [0, 1.2, 0], { at: [x, 1.0, 0], cyl: i, label: 'Enjektör nozulu' });
    // indikatör musluğu
    add(cylZ_(0.012, 0.08, mSteel, 8), 'indicator-cock', [0, 0.95, 0.3], { at: [x + 0.12, 1.12, 0.26], cyl: i });
    add(cylZ_(0.02, 0.03, mRed, 10), 'indicator-cock', [0, 0.95, 0.3], { at: [x - 0.12, 1.12, 0.245], cyl: i, label: 'Silindir emniyet valfi' });
    // yakıt pompası
    const fx = x + 0.15;
    add(box(0.09, 0.2, 0.09, mFuel), 'fuel-pump', [0, 0.25, -0.6], { at: [fx, 0.86, -0.37], cyl: i });
    add(cyl(0.025, 0.06, mBright, 10), 'fuel-pump', [0, 0.25, -0.6], { at: [fx, 0.73, -0.37], cyl: i, label: 'Pompa takipçisi (roller tappet)' });
    // yüksek basınç borusu
    add(tube([[fx, 0.96, -0.37], [fx, 1.08, -0.46], [fx, 1.25, -0.42], [x + 0.03, 1.27, -0.2], [x + 0.02, 1.22, -0.03]], 0.009, M('hp', 0x5a3a20)), 'hp-pipe', [0, 0.5, -0.6], { cyl: i });
    // egzoz çıkışı
    add(cylZ_(0.05, 0.12, mExh), 'exhaust-manifold', [0, 0.6, 0.45], { at: [x, 1.12, 0.28], cyl: i, label: 'Egzoz kanalı çıkışı' });
    // şarj havası girişi
    add(cylZ_(0.045, 0.1, mAir), 'charge-air-receiver', [0, 0.6, -0.55], { at: [x - 0.02, 1.1, -0.27], cyl: i, label: 'Emme kanalı girişi' });

    // hareketli
    const pistonPts = [[0, -0.32], [0.124, -0.32], [0.124, -0.16], [0.126, -0.15], [0.126, 0], [0.08, 0.004], [0.03, -0.02], [0, -0.02]].map(p => new THREE.Vector2(...p));
    const piston = new THREE.Mesh(new THREE.LatheGeometry(pistonPts, 32), mMoving);
    ref.piston = add(piston, 'piston', [0, 1.1, 0], { cyl: i, anim: true });
    const rings = new THREE.Group(); root.add(rings);
    for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1265, 0.005, 6, 32), M('rings', 0x333333, { metal: 0.8 })); t.rotation.x = Math.PI / 2; t.position.y = -0.025 - k * 0.025; rings.add(t); }
    tag(rings, 'piston-rings', { cyl: i });
    ref.rings = { obj: rings, explode: new THREE.Vector3(0, 1.15, 0), base: new THREE.Vector3(x, 0, 0), anim: true }; items.push(ref.rings);
    const pin = cylX_(0.035, 0.2, mBright, 16);
    ref.pin = add(pin, 'piston-pin', [0, 1.0, 0], { cyl: i, anim: true });
    const cr = new THREE.Group(); root.add(cr);
    const shank = box(0.06, L - 0.2, 0.08, mMoving); shank.position.y = L / 2; cr.add(shank);
    const big = box(0.12, 0.1, 0.22, mMoving); big.position.y = 0.06; cr.add(big);
    const split = box(0.13, 0.025, 0.2, M('mh', 0x8a6f1a, { metal: 0.6 })); split.position.y = 0.12; cr.add(split);
    const small = ringX(0.036, 0.06, 0.07, mMoving, 20); small.position.y = L; cr.add(small);
    tag(cr, 'conrod', { cyl: i });
    const ben = ringX(0.086, 0.105, 0.11, mBronze, 24); cr.add(ben); ben.userData.part = 'big-end-bearing'; ben.userData.cyl = i;
    ref.cr = { obj: cr, explode: new THREE.Vector3(0, 0.25, 0), base: new THREE.Vector3(x, 0, 0), anim: true }; items.push(ref.cr);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), mFlame.clone());
    flame.scale.y = 0.3; flame.userData.noPick = true; root.add(flame); ref.flame = flame;
    cylRefs.push(ref);
  }

  // ───────── YAKIT KREMAYERİ, REGÜLATÖR, FİLTRE ─────────
  add(cylX_(0.01, BL + 0.1, mSteel, 6), 'fuel-rack', [0, 0.25, -0.75], { at: [0, 0.92, -0.43] });
  for (let i = 0; i < N_CYL; i++) add(box(0.02, 0.05, 0.06, mSteel), 'fuel-rack', [0, 0.25, -0.75], { at: [cylX(i) + 0.15, 0.92, -0.405], cyl: i, label: 'Kremayer kolu' });
  add(box(0.16, 0.24, 0.16, M('gov', 0x2f4f6f)), 'governor', [-0.6, 0.3, -0.5], { at: [X0 - 0.12, 0.88, -0.44] });
  add(cyl(0.05, 0.12, M('gov', 0x2f4f6f)), 'governor', [-0.6, 0.3, -0.5], { at: [X0 - 0.12, 1.06, -0.44], label: 'Aktüatör' });
  add(box(0.1, 0.1, 0.1, mRed), 'overspeed', [-0.6, 0, -0.5], { at: [X0 - 0.12, 0.66, -0.44] });
  for (const [dz, lb] of [[0, 'Yakıt giriş borusu'], [-0.05, 'Yakıt dönüş borusu']]) add(cylX_(0.015, BL, mFuel, 8), 'fuel-filter', [0, 0, -0.75], { at: [0, 0.74, -0.47 + dz], label: lb });
  add(cyl(0.05, 0.3, mFuel), 'fuel-filter', [0, 0, -0.75], { at: [X1 - 0.2, 0.45, -0.58], label: 'Çift yakıt filtresi' });
  add(cyl(0.05, 0.3, mFuel), 'fuel-filter', [0, 0, -0.75], { at: [X1 - 0.32, 0.45, -0.58], label: 'Çift yakıt filtresi' });

  // ───────── HAVA / EGZOZ / TURBO ─────────
  add(cylX_(0.07, BL - 0.1, mExh), 'exhaust-manifold', [0, 0.6, 0.45], { at: [0.02, 1.12, 0.36] });
  for (let j = 0; j <= N_CYL; j++) add(ringX(0.07, 0.08, 0.03, mDark), 'exhaust-manifold', [0, 0.6, 0.45], { at: [bearingX(j), 1.12, 0.36], label: 'Genleşme körüğü' });
  add(tube([[X0 + 0.05, 1.12, 0.36], [X0 - 0.15, 1.2, 0.3], [X0 - 0.3, 1.3, 0.12]], 0.07, mExh), 'exhaust-manifold', [-0.2, 0.6, 0.45]);
  add(cylX_(0.07, BL - 0.1, mAir), 'charge-air-receiver', [0, 0.6, -0.55], { at: [0, 1.1, -0.33] });
  const TCY = 1.32, TCZ = 0.05;
  add(cylX_(0.17, 0.16, mTC, 32), 'turbocharger', [-0.9, 0.7, 0.3], { at: [X0 - 0.32, TCY, TCZ], label: 'Türbin kasası' });
  add(cylX_(0.09, 0.14, mExh), 'turbocharger', [-0.9, 0.7, 0.3], { at: [X0 - 0.47, TCY, TCZ], label: 'Yatak gövdesi' });
  const vol = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.06, 12, 32), mComp); vol.geometry.rotateY(Math.PI / 2);
  add(vol, 'turbocharger', [-0.9, 0.7, 0.3], { at: [X0 - 0.6, TCY, TCZ], label: 'Kompresör salyangozu' });
  add(cylX_(0.19, 0.18, M('sil', 0x9aa79c, { rough: 0.7 }), 32), 'turbocharger', [-1.2, 0.7, 0.3], { at: [X0 - 0.78, TCY, TCZ], label: 'Hava filtresi / susturucu' });
  add(tube([[X0 - 0.3, TCY + 0.15, TCZ], [X0 - 0.3, 1.7, TCZ], [X0 - 0.3, 2.1, TCZ]], 0.09, mExh), 'turbocharger', [-0.9, 1.0, 0.3], { label: 'Egzoz çıkışı (körük → baca)' });
  const rotor = new THREE.Group();
  const rs = cylX_(0.015, 0.36, mBright, 8); rotor.add(rs);
  const imp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.07, 16), mBright); imp.rotation.z = Math.PI / 2; imp.position.x = -0.13; rotor.add(imp);
  const tw = cylX_(0.11, 0.03, M('blade', 0xc8a77a, { metal: 0.8 }), 20); tw.position.x = 0.15; rotor.add(tw);
  for (let k = 0; k < 14; k++) { const b = box(0.03, 0.05, 0.012, mBright); const a = k / 14 * Math.PI * 2; b.position.set(0.15, Math.cos(a) * 0.12, Math.sin(a) * 0.12); b.rotation.x = a; b.rotation.y = 0.5; rotor.add(b); }
  tag(rotor, 'tc-rotor'); root.add(rotor);
  const rotorIt = { obj: rotor, explode: new THREE.Vector3(-0.9, 1.1, 0.3), base: new THREE.Vector3(X0 - 0.47, TCY, TCZ) }; items.push(rotorIt);
  // şarj havası soğutucu
  add(tube([[X0 - 0.6, TCY - 0.18, TCZ], [X0 - 0.55, 1.0, TCZ - 0.05], [X0 - 0.4, 0.92, -0.1]], 0.06, mComp), 'charge-air-cooler', [-0.6, 0.2, 0]);
  add(box(0.24, 0.34, 0.42, M('cac', 0x4c9a74)), 'charge-air-cooler', [-0.6, 0.2, 0], { at: [X0 - 0.3, 0.8, -0.12] });
  for (let k = 0; k < 5; k++) add(box(0.25, 0.012, 0.43, mDark), 'charge-air-cooler', [-0.6, 0.2, 0], { at: [X0 - 0.3, 0.66 + k * 0.07, -0.12] });
  add(tube([[X0 - 0.3, 0.97, -0.25], [X0 - 0.15, 1.08, -0.33], [X0 + 0.1, 1.1, -0.33]], 0.06, mAir), 'charge-air-receiver', [-0.3, 0.4, -0.55]);

  // ───────── YAĞ / SU ─────────
  add(cylX_(0.06, 0.14, mOil), 'lo-pump', [-0.6, 0, 0], { at: [X0 - 0.17, -0.05, -0.27] });
  add(cylX_(0.07, 0.14, mWater), 'water-pumps', [-0.6, 0, 0], { at: [X0 - 0.17, 0.3, 0.18], label: 'HT su pompası' });
  add(cylX_(0.07, 0.14, M('lt', 0x2f9e8f)), 'water-pumps', [-0.6, 0, 0], { at: [X0 - 0.17, 0.3, -0.12], label: 'LT su pompası' });
  add(cylX_(0.025, BL, mWater, 8), 'water-pumps', [0, 0.9, 0.3], { at: [0, 1.27, 0.2], label: 'HT su çıkış borusu' });
  add(box(0.42, 0.36, 0.08, mOil), 'lo-cooler', [0, 0, 0.6], { at: [-0.55, 0.3, 0.37], label: 'Yağ soğutucu (plakalı)' });
  add(cyl(0.04, 0.1, mWater, 12), 'lo-cooler', [0, 0, 0.6], { at: [-0.85, 0.58, 0.37], label: 'Termostatik valf' });
  add(cyl(0.06, 0.32, mOil), 'lo-filter', [0, 0, 0.6], { at: [0.3, 0.45, 0.38] });
  add(cyl(0.06, 0.32, mOil), 'lo-filter', [0, 0, 0.6], { at: [0.45, 0.45, 0.38] });
  add(cyl(0.07, 0.16, mOil), 'prelube-pump', [0, -0.4, 0.5], { at: [0.9, -0.42, 0.33] });
  add(cylX_(0.05, 0.18, mMotor), 'prelube-pump', [0, -0.4, 0.5], { at: [1.04, -0.42, 0.33], label: 'Ön yağlama pompası motoru' });

  // ───────── EMNİYET / KONTROL ─────────
  add(box(0.16, 0.12, 0.08, M('omd', 0xb03535)), 'omd', [0, 0, -0.7], { at: [0, 0.2, -0.37] });
  for (let i = 0; i < N_CYL; i++) add(tube([[0, 0.2, -0.37], [cylX(i) * 0.6, 0.18, -0.35], [cylX(i) + 0.08, 0.15, -0.33]], 0.006, M('omdP', 0xcc6666), 12), 'omd', [0, 0, -0.7]);
  add(cylX_(0.06, 0.22, M('starter', 0x4a9fc9)), 'start-motor', [0.4, -0.2, -0.5], { at: [X1 + 0.02, -0.25, -0.3] });
  add(box(0.04, 0.85, 0.04, mDark), 'local-panel', [0, 0, -0.6], { at: [0.3, -0.42, -0.78] });
  add(box(0.5, 0.55, 0.12, mPanel), 'local-panel', [0, 0, -0.6], { at: [0.3, 0.28, -0.78] });
  const scr = box(0.32, 0.2, 0.01, mScreen); add(scr, 'local-panel', [0, 0, -0.6], { at: [0.3, 0.36, -0.715] });
  add(cylZ_(0.035, 0.02, mRed, 16), 'local-panel', [0, 0, -0.6], { at: [0.45, 0.13, -0.715], label: 'Acil durdurma butonu' });

  // ───────── ALTERNATÖR ─────────
  const AX0 = X1 + 0.32, AX1 = AX0 + 1.5, AR = 0.5;
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(AR, AR, AX1 - AX0, 48, 1, true), mAltH);
  housing.geometry.rotateZ(Math.PI / 2);
  add(housing, 'alt-housing', [1.3, 0, 0], { at: [(AX0 + AX1) / 2, 0, 0] });
  add(ringX(0.08, AR, 0.03, mAltH, 48), 'alt-housing', [1.3, 0, 0], { at: [AX0, 0, 0], label: 'Tahrik tarafı kapağı' });
  add(ringX(0.08, AR, 0.03, mAltH, 48), 'alt-housing', [1.3, 0, 0], { at: [AX1, 0, 0], label: 'Arka kapak' });
  for (const s of [-1, 1]) add(box(1.3, 0.1, 0.12, mAltH), 'alt-housing', [1.3, 0, 0], { at: [(AX0 + AX1) / 2, -0.45, s * 0.38], label: 'Alternatör ayakları' });
  for (let k = 0; k < 6; k++) add(box(0.08, 0.3, 0.02, mDark), 'alt-housing', [1.3, 0, 0], { at: [AX0 + 0.25 + k * 0.1, 0.05, 0.505], label: 'Hava çıkış panjuru' });
  add(ringX(0.33, 0.46, 0.9, mStator, 48), 'alt-stator', [0.6, 0, 0], { at: [AX0 + 0.62, 0, 0] });
  for (const dx of [-0.48, 0.48]) {
    const ew = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.045, 10, 40), mCopper); ew.geometry.rotateY(Math.PI / 2);
    add(ew, 'alt-stator', [0.6, 0, 0], { at: [AX0 + 0.62 + dx, 0, 0], label: 'Sargı başları (bakır)' });
  }
  // dönen kısım
  const rot = new THREE.Group(); root.add(rot);
  const rotIt = { obj: rot, explode: new THREE.Vector3(2.3, 0, 0), base: new THREE.Vector3(), group: true }; items.push(rotIt);
  const shaftA = cylX_(0.07, AX1 - AX0 + 0.25, mSteel); shaftA.position.x = (AX0 + AX1) / 2 + 0.05; rot.add(shaftA); shaftA.userData.part = 'alt-rotor';
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * Math.PI * 2;
    const p = box(0.85, 0.14, 0.14, mPole); p.position.set(AX0 + 0.62, Math.cos(a) * 0.24, Math.sin(a) * 0.24); p.rotation.x = a;
    const shoe = box(0.86, 0.03, 0.18, mCopper); shoe.position.set(AX0 + 0.62, Math.cos(a) * 0.315, Math.sin(a) * 0.315); shoe.rotation.x = a;
    rot.add(p); rot.add(shoe); p.userData.part = 'alt-rotor'; shoe.userData.part = 'alt-rotor';
  }
  const fan = new THREE.Group(); fan.position.x = AX0 + 0.1;
  for (let k = 0; k < 10; k++) { const b = box(0.06, 0.2, 0.02, mBright); const a = k / 10 * Math.PI * 2; b.position.set(0, Math.cos(a) * 0.2, Math.sin(a) * 0.2); b.rotation.x = a; fan.add(b); }
  rot.add(fan); tag(fan, 'alt-fan');
  const exr = cylX_(0.15, 0.08, mCopper); exr.position.x = AX1 - 0.18; rot.add(exr); exr.userData.part = 'exciter'; exr.userData.label = 'Uyarıcı rotoru (armatür)';
  const dio = cylX_(0.12, 0.03, mDark); dio.position.x = AX1 - 0.32; rot.add(dio); dio.userData.part = 'rot-diodes';
  for (let k = 0; k < 6; k++) { const d = box(0.03, 0.03, 0.03, M('diode', 0x88aaff)); const a = k / 6 * Math.PI * 2; d.position.set(AX1 - 0.3, Math.cos(a) * 0.09, Math.sin(a) * 0.09); rot.add(d); d.userData.part = 'rot-diodes'; }
  add(ringX(0.165, 0.22, 0.1, M('exSt', 0x6a6f86, { metal: 0.6 })), 'exciter', [2.0, 0, 0], { at: [AX1 - 0.18, 0, 0], label: 'Uyarıcı statoru (DC alan sargısı)' });
  add(box(0.18, 0.32, 0.36, mAltH), 'alt-bearing', [2.6, 0, 0], { at: [AX1 + 0.12, -0.22, 0], label: 'Arka yatak gövdesi (NDE)' });
  add(ringX(0.07, 0.11, 0.08, mBronze), 'alt-bearing', [2.6, 0, 0], { at: [AX1 + 0.12, 0, 0] });
  add(box(0.5, 0.3, 0.42, M('tbox', 0x4f467a, { structural: true, double: true })), 'terminal-box', [0, 0.9, 0], { at: [AX0 + 0.8, AR + 0.12, 0] });
  for (let k = 0; k < 3; k++) add(cyl(0.02, 0.18, mCopper, 8), 'terminal-box', [0, 0.9, 0], { at: [AX0 + 0.68 + k * 0.12, AR + 0.12, 0.1], label: 'Faz barası (U, V, W)' });
  add(box(0.16, 0.1, 0.12, M('avr', 0x2266aa)), 'avr', [0, 1.2, 0], { at: [AX0 + 0.9, AR + 0.08, -0.1] });
  add(cylZ_(0.04, 0.3, mDark), 'terminal-box', [0, 0.9, 0], { at: [AX0 + 0.8, AR + 0.12, 0.36], label: 'Ana kablo girişi' });

  // ───────── DETAYLAR ─────────
  {
    const mBolt = M('bolt', 0x7d858c, { metal: 0.8, rough: 0.35 });
    const mesh = (g, m) => new THREE.Mesh(g, m);
    for (let i = 0; i < N_CYL; i++) {
      const x = cylX(i);
      add(D.bolts(D.rect([x, 1.49, -0.02], [0, 1, 0], [1, 0, 0], 0.28, 0.34, 0.14), mBolt, 0.009, 0.008), 'cyl-head', [0, 1.9, 0], { cyl: i, label: 'Kulbütör kapağı cıvataları' });
      for (const s of [-1, 1]) add(D.bolts(D.rect([x, 0.1, s * 0.331], [0, 0, s], [1, 0, 0], 0.22, 0.2, 0.1), mBolt, 0.008, 0.007), 'crankcase-door', [0, 0, s * 0.55], { cyl: i });
      add(mesh(D.flangeGeo([x, 1.12, 0.235], [0, 0, 1], 0.05, { rF: 0.075, th: 0.015, count: 4, boltR: 0.008 }), mExh), 'exhaust-manifold', [0, 0.6, 0.45], { cyl: i, label: 'Egzoz flanşı' });
      add(mesh(D.flangeGeo([x - 0.02, 1.1, -0.225], [0, 0, -1], 0.045, { rF: 0.068, th: 0.014, count: 4, boltR: 0.007 }), mAir), 'charge-air-receiver', [0, 0.6, -0.55], { cyl: i, label: 'Emme flanşı' });
    }
    // blok nervürleri ve yağ teknesi flanş cıvataları
    const ribs = [];
    for (let j = 0; j <= N_CYL; j++) for (const s of [-1, 1]) ribs.push({ p: [bearingX(j), 0.62, s * 0.322], size: [0.03, 0.5, 0.02] });
    add(mesh(D.ribsGeo(ribs), mBlock), 'engine-block', [0, 0, 0]);
    const sb = [];
    for (const s of [-1, 1]) sb.push(...D.line([X0 + 0.05, -0.1, s * 0.302], [X1 - 0.05, -0.1, s * 0.302], 22, [0, 0, s]));
    add(D.bolts(sb, mBolt, 0.008, 0.007), 'oil-sump', [0, -0.55, 0], { label: 'Karter flanşı cıvataları' });
    // şase ve takoz cıvataları
    const fb = [];
    for (const x of [X0 + 0.15, 0, X1 - 0.15, AX0 + 0.2, AX1 - 0.2]) for (const s of [-1, 1]) fb.push({ p: [x, -0.5, s * 0.42], n: [0, 1, 0] });
    add(D.bolts(fb, mBolt, 0.016, 0.014), 'base-frame', [0, -0.6, 0], { label: 'Ayak bağlantı cıvataları' });
    // alternatör uç kalkanı cıvataları, kaldırma halkaları
    for (const [x, n] of [[AX0, -1], [AX1, 1]]) add(D.bolts(D.circle([x + n * 0.016, 0, 0], [n, 0, 0], AR - 0.04, 16), mBolt, 0.012, 0.01), 'alt-housing', [1.3, 0, 0], { label: 'Uç kalkanı cıvataları' });
    for (const x of [AX0 + 0.25, AX1 - 0.25]) add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 16), mBolt), 'alt-housing', [1.3, 0, 0], { at: [x, AR + 0.04, 0], label: 'Kaldırma halkası' });
    add(D.bolts(D.rect([AX0 + 0.8, AR + 0.272, 0], [0, 1, 0], [1, 0, 0], 0.44, 0.36, 0.11), mBolt, 0.008, 0.007), 'terminal-box', [0, 0.9, 0], { label: 'Terminal kutusu kapak cıvataları' });
    add(mesh(D.pipeGeo([[AX0 + 0.8, AR + 0.12, 0.38], [AX0 + 0.8, AR + 0.12, 0.6], [AX0 + 0.8, -0.85, 0.6]], 0.035, { flanges: [], bend: 0.12 }), mDark), 'terminal-box', [0, 0.9, 0], { label: 'Kablo kanalı (ana panoya)' });
    // turbo birleşim flanşları
    for (const x of [X0 - 0.4, X0 - 0.54]) add(mesh(D.flangeGeo([x, TCY, TCZ], [1, 0, 0], 0.12, { rF: 0.18, th: 0.02, count: 10, boltR: 0.009 }), mExh), 'turbocharger', [-0.9, 0.7, 0.3], { label: 'Gövde birleşim flanşı' });
    // su ve yağ boruları
    add(mesh(D.pipeGeo([[X0 - 0.24, 0.3, 0.18], [X0 - 0.3, 0.3, 0.18], [X0 - 0.3, 0.45, 0.18], [X0 - 0.3, 0.45, 0.34], [X0 + 0.08, 0.45, 0.34]], 0.028, { flanges: 'ends', flangeCount: 4 }), mWater), 'water-pumps', [-0.6, 0, 0.3], { label: 'HT su giriş borusu (bloğa)' });
    add(mesh(D.pipeGeo([[X0 - 0.24, 0.3, -0.12], [X0 - 0.33, 0.3, -0.12], [X0 - 0.33, 0.66, -0.12], [X0 - 0.42, 0.66, -0.12]], 0.025, { flanges: 'ends', flangeCount: 4 }), M('lt', 0x2f9e8f)), 'water-pumps', [-0.6, 0, 0], { label: 'LT su borusu (şarj havası soğutucuya)' });
    add(mesh(D.pipeGeo([[X1 - 0.05, 1.27, 0.2], [X1 + 0.02, 1.27, 0.2], [X1 + 0.02, 1.27, 0.42], [-0.85, 1.27, 0.42], [-0.85, 0.64, 0.42], [-0.85, 0.64, 0.38]], 0.025, { flanges: 'ends', flangeCount: 4 }), mWater), 'lo-cooler', [0, 0, 0.6], { label: 'HT su dönüşü (termostatik valfe)' });
    add(mesh(D.pipeGeo([[X0 - 0.17, -0.05, -0.34], [X0 - 0.17, -0.05, -0.42], [0.3, -0.05, -0.42], [0.3, -0.05, 0.5], [0.3, 0.29, 0.5], [0.3, 0.29, 0.44]], 0.02, { flanges: 'ends', flangeCount: 4 }), mOil), 'lo-filter', [0, 0, 0.6], { label: 'Yağ borusu (pompa → filtre)' });
    const cl = [];
    for (let x = X0 + 0.2; x < X1; x += 0.5) { cl.push({ p: [x, 0.74, -0.47], d: [1, 0, 0] }); cl.push({ p: [x, 1.27, 0.42], d: [1, 0, 0] }); }
    add(mesh(D.clampsGeo(cl, 0.03), mBolt), 'fuel-filter', [0, 0, -0.75], { label: 'Boru kelepçeleri' });
  }

  // ───────── YAĞCI / MAKİNİST DONANIMLARI ─────────
  {
    const G = THREE;
    const ni = (g) => (g.index ? g.toNonIndexed() : g);
    const tr = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g = ni(g); g.applyMatrix4(new G.Matrix4().makeRotationFromEuler(new G.Euler(rx, ry, rz))); g.translate(x, y, z); return g; };
    const mesh = (geos, m) => new G.Mesh(D.mergeAll(geos), m);
    const mFace = M('gFace', 0xf2f2f2, { rough: 0.3 }), mRim = M('gRim', 0x2a2f35, { metal: 0.6 });
    const f = [], r = [];
    const dial = (x, y, z, rad = 0.025) => { f.push(tr(new G.CylinderGeometry(rad, rad, 0.006, 16), x, y, z, Math.PI / 2)); r.push(tr(new G.TorusGeometry(rad * 1.05, rad * 0.18, 6, 16), x, y, z)); };
    for (let i = 0; i < N_CYL; i++) { r.push(tr(new G.CylinderGeometry(0.006, 0.006, 0.09, 6), cylX(i) + 0.08, 1.21, 0.3)); dial(cylX(i) + 0.08, 1.27, 0.32); }
    dial(X0 + 0.08, 0.52, 0.37); dial(X1 + 0.0, 1.32, 0.45); dial(X0 - 0.3, 0.75, -0.36);
    dial(0.375, 0.68, 0.445, 0.03);
    add(mesh(f, mFace), 'gen-gauges', [0, 0.6, 0.45], { label: 'Gösterge kadranı' });
    add(mesh(r, mRim), 'gen-gauges', [0, 0.6, 0.45], { label: 'Termometre / fark basınç göstergesi' });
    // yağ numune musluğu
    add(mesh([tr(new G.CylinderGeometry(0.008, 0.008, 0.06, 8), 0.3, 0.22, 0.44, Math.PI / 2), tr(new G.BoxGeometry(0.04, 0.008, 0.01), 0.315, 0.235, 0.47)], M('sample', 0xc9a227, { metal: 0.8 })), 'lo-filter', [0, 0, 0.6], { label: 'Yağ numune musluğu' });
    // karter havalandırma borusu
    add(new G.Mesh(D.pipeGeo([[0.8, 0.98, 0.25], [0.8, 1.6, 0.25], [0.8, 1.6, 0.55], [1.15, 1.6, 0.55], [1.15, 2.0, 0.55]], 0.025, { flanges: 'ends', flangeCount: 4 }), M('breath', 0x7d8790, { metal: 0.5 })), 'breather', [0, 0.6, 0.4]);
    add(cyl(0.05, 0.14, M('breathSep', 0x5a6168, { metal: 0.5 })), 'breather', [0, 0.6, 0.4], { at: [1.15, 1.75, 0.55], label: 'Yağ buharı ayırıcı' });
  }

  // ───────── pickables & güncelleme ─────────
  const pickables = [];
  root.traverse(o => { if (o.isMesh && o.userData.part && !o.userData.noPick) pickables.push(o); });

  let ef = 0, flameVisible = false;
  const v = new THREE.Vector3();
  const place = (it, x, y, z) => it.obj.position.set(x, y, z).addScaledVector(it.explode, ef);
  function update(theta, dt = 0) {
    crank.rotation.x = theta * DEG;
    crank.position.copy(crankIt.explode).multiplyScalar(ef);
    cam.rotation.x = -(theta / 2) * DEG;
    cam.position.copy(camIt.base).addScaledVector(camIt.explode, ef);
    rot.rotation.x = theta * DEG;
    rot.position.copy(rotIt.explode).multiplyScalar(ef);
    rotor.rotation.x += dt * 60;
    rotor.position.copy(rotorIt.base).addScaledVector(rotorIt.explode, ef);
    for (const r of cylRefs) {
      const a = theta - PHI[r.i];
      const { yp, zp, yc } = kin(a);
      const top = yc + PIN2TOP;
      place(r.piston, r.x, top, 0);
      place(r.rings, r.x, top, 0);
      place(r.pin, r.x, yc, 0);
      v.set(r.x, yp, zp).addScaledVector(crankIt.explode, ef);
      r.cr.obj.position.copy(v).addScaledVector(r.cr.explode, ef);
      r.cr.obj.rotation.x = Math.atan2(-zp, yc - yp);
      for (const vv of r.valves) {
        const d = (vv.kind === 'in' ? inletLift(a) : exhaustLift(a)) * 0.022;
        const down = d * 0.10 / 0.12;
        place(vv.pIt, vv.pIt.base.x, d, 0);
        place(vv.rIt, vv.rIt.base.x, 1.395, -0.10);
        vv.rIt.obj.rotation.x = Math.asin(Math.min(1, d / 0.12));
        place(vv.bIt, vv.bIt.base.x, 1.352 - down, 0);
        place(vv.vIt, vv.vIt.base.x, 1.006 - down, 0);
      }
      const s = wrap(a, 720), g = s > 360 ? s - 720 : s;
      const f = (g >= T.INJ0 && g <= T.INJ1 + 25) ? Math.sin(Math.PI * (g - T.INJ0) / (T.INJ1 + 25 - T.INJ0)) : 0;
      r.flame.material.opacity = flameVisible ? f * 0.85 : 0;
      r.flame.position.set(r.x, top + 0.02 + ef * 1.1, 0);
      r.flame.scale.set(0.7 + f * 0.3, 0.2 + f * 0.25, 0.7 + f * 0.3);
    }
  }
  function setExplode(f) {
    ef = f;
    for (const it of items) if (!it.anim && !it.group) it.obj.position.copy(it.base).addScaledVector(it.explode, f);
  }
  const state = { xray: false, section: false };
  function refresh() {
    for (const m of Object.values(mats)) {
      const u = m.userData;
      let op = u.baseOpacity, tr = u.baseTransparent;
      if (state.xray && u.structural) { op = 0.12; tr = true; }
      if (state.section && u.exhaustSide) { op = Math.min(op, 0.2); tr = true; }
      m.opacity = op; m.transparent = tr; m.depthWrite = op > 0.5;
      m.clippingPlanes = state.section && u.structural ? [sectionPlane] : null;
      m.needsUpdate = true;
    }
    flameVisible = state.xray || state.section;
  }
  return {
    root, pickables, update, setExplode,
    setXray: (b) => { state.xray = b; refresh(); },
    setSection: (b) => { state.section = b; refresh(); },
  };
}
