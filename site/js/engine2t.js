// 2 zamanlı kroshed ana makine – kodla üretilen şematik 3D model
// Birim: 1 = 1 metre (MAN B&W S60ME-C ölçeğine yakın, şematik)
// Eksenler: X = motor boyu (+X kıç/aft), Y = yukarı, +Z = egzoz tarafı, -Z = manevra tarafı
import * as THREE from '../vendor/three/three.module.min.js';
import * as D from './details.js';

export const N_CYL = 6;
export const PITCH = 1.05;      // silindir aralığı
export const R = 1.2;           // krank yarıçapı (strok = 2.4 m)
export const L = 2.9;           // biyel boyu
export const LR = 3.6;          // kroshed pimi merkezinden piston tepesine
export const FIRING = [1, 5, 3, 4, 2, 6]; // ateşleme sırası (~)
export const PORT_BOTTOM = 5.3, PORT_TOP = 5.55;
export const EVO = 110, EVC = 255;        // egzoz valfi açılma/kapanma (° ATDC, ~ tipik)
export const INJ_START = -2, INJ_END = 18; // enjeksiyon (~ tipik)

const DEG = Math.PI / 180;
const cylX = (i) => (i - (N_CYL - 1) / 2) * PITCH;
const bearingX = (j) => cylX(0) - PITCH / 2 + j * PITCH;

// faz açısı: silindir (0 tabanlı) i için φ
export const PHI = (() => {
  const phi = new Array(N_CYL);
  FIRING.forEach((cyl, k) => { phi[cyl - 1] = k * (360 / N_CYL); });
  return phi;
})();

export function crankKinematics(alphaDeg) {
  const a = alphaDeg * DEG;
  const yp = R * Math.cos(a), zp = R * Math.sin(a);
  const yc = yp + Math.sqrt(L * L - zp * zp);
  return { yp, zp, yc };
}

export function valveLift(alphaDeg) {
  const a = ((alphaDeg % 360) + 360) % 360;
  if (a <= EVO || a >= EVC) return 0;
  const t = (a - EVO) / (EVC - EVO);
  return Math.sin(Math.PI * t) ** 0.6; // 0..1
}

export function phaseOf(alphaDeg) {
  const a = ((alphaDeg % 360) + 360) % 360;
  const { yc } = crankKinematics(a);
  const top = yc + LR;
  const portsOpen = top < PORT_TOP;
  const valveOpen = valveLift(a) > 0;
  const signed = a > 180 ? a - 360 : a;
  if (signed >= INJ_START && signed <= INJ_END) return { ad: 'Yakıt enjeksiyonu ve yanma', kod: 'yanma', portsOpen, valveOpen };
  if (a > INJ_END && a < EVO) return { ad: 'Genişleme (güç zamanı)', kod: 'guc', portsOpen, valveOpen };
  if (valveOpen && !portsOpen && a < 180) return { ad: 'Serbest egzoz (egzoz valfi açıldı, portlar kapalı)', kod: 'egzoz', portsOpen, valveOpen };
  if (portsOpen) return { ad: 'Süpürme (portlar açık, egzoz valfi açık)', kod: 'supurme', portsOpen, valveOpen };
  if (valveOpen) return { ad: 'Portlar kapandı, egzoz valfi kapanıyor', kod: 'egzoz2', portsOpen, valveOpen };
  return { ad: 'Sıkıştırma', kod: 'sikistirma', portsOpen, valveOpen };
}

// ───────── malzemeler ─────────
function makeMat(color, o = {}) {
  return new THREE.MeshStandardMaterial({
    color, metalness: o.metal ?? 0.45, roughness: o.rough ?? 0.5,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
    transparent: !!o.transparent, opacity: o.opacity ?? 1,
  });
}

export function buildEngine(opts = {}) {
  const root = new THREE.Group();
  const items = [];          // {obj, part, explode:Vector3, base:Vector3, kind}
  const sectionPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); // +Z yarısını keser
  const mats = {};
  const M = (key, color, o = {}) => {
    if (!mats[key]) {
      mats[key] = makeMat(color, o);
      mats[key].userData = { structural: !!o.structural, exhaustSide: !!o.exhaustSide, baseOpacity: o.opacity ?? 1, baseTransparent: !!o.transparent };
    }
    return mats[key];
  };

  const C = {
    struct: 0x7d8a96, structDark: 0x5c6773, block: 0x8b96a0, liner: 0x9aa3ab,
    steel: 0xb9c0c7, moving: 0xc9a227, bright: 0xdfe5ea, cover: 0xa0705a,
    valve: 0xd0703c, hydraulic: 0x3c8fd0, air: 0x5fb36b, exhaust: 0x8c7a6b,
    hot: 0x9b8e86, safety: 0xd04545, pipeOil: 0xd6b300, pipeWater: 0x3c7fd0,
    pipeFuel: 0x7a4b2a, pipeAir: 0x7fc6e8, shaft: 0xb08a5a, bronze: 0xb0793c,
  };

  // yardımcılar
  function add(mesh, part, explode = [0, 0, 0], extra = {}) {
    mesh.userData.part = part;
    Object.assign(mesh.userData, extra);
    mesh.castShadow = false;
    const parent = extra.parent || root;
    parent.add(mesh);
    items.push({ obj: mesh, part, explode: new THREE.Vector3(...explode), base: mesh.position.clone(), anim: !!extra.anim });
    return mesh;
  }
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const cyl = (rt, rb, h, mat, seg = 32) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  // X eksenine yatık silindir
  const cylX_ = (r, len, mat, seg = 32) => { const m = cyl(r, r, len, mat, seg); m.geometry.rotateZ(Math.PI / 2); return m; };
  const cylZ_ = (r, len, mat, seg = 24) => { const m = cyl(r, r, len, mat, seg); m.geometry.rotateX(Math.PI / 2); return m; };
  // içi boş halka (Y ekseni etrafında)
  const ringY = (rin, rout, h, mat, seg = 48) => {
    const pts = [new THREE.Vector2(rin, -h / 2), new THREE.Vector2(rout, -h / 2), new THREE.Vector2(rout, h / 2), new THREE.Vector2(rin, h / 2), new THREE.Vector2(rin, -h / 2)];
    return new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat);
  };
  const ringX = (rin, rout, h, mat, seg = 48) => { const m = ringY(rin, rout, h, mat, seg); m.geometry.rotateZ(Math.PI / 2); return m; };
  const tube = (points, r, mat, seg = 64) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.1);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 10, false), mat);
  };

  const mStruct = M('struct', C.struct, { structural: true, double: true, metal: 0.3, rough: 0.7 });
  const mStructDark = M('structDark', C.structDark, { structural: true, double: true, metal: 0.3, rough: 0.7 });
  const mBlock = M('block', C.block, { structural: true, double: true, metal: 0.3, rough: 0.65 });
  const mLiner = M('liner', C.liner, { structural: true, double: true, metal: 0.6, rough: 0.35 });
  const mCover = M('cover', C.cover, { structural: true, double: true, metal: 0.5, rough: 0.45 });
  const mValveH = M('valveH', C.valve, { structural: true, double: true, metal: 0.5, rough: 0.45 });
  const mMoving = M('moving', C.moving, { metal: 0.7, rough: 0.3 });
  const mSteel = M('steel', C.steel, { metal: 0.8, rough: 0.25 });
  const mBright = M('bright', C.bright, { metal: 0.9, rough: 0.2 });
  const mBronze = M('bronze', C.bronze, { metal: 0.8, rough: 0.3 });
  const mValve = M('valve', C.valve, { metal: 0.6, rough: 0.35 });
  const mHyd = M('hyd', C.hydraulic, { metal: 0.4, rough: 0.4 });
  const mAir = M('air', C.air, { exhaustSide: true, double: true, metal: 0.4, rough: 0.5 });
  const mExh = M('exh', C.exhaust, { exhaustSide: true, double: true, metal: 0.3, rough: 0.7 });
  const mHot = M('hot', C.hot, { exhaustSide: true, double: true, metal: 0.5, rough: 0.5 });
  const mSafety = M('safety', C.safety, { metal: 0.3, rough: 0.5 });
  const mPipeOil = M('pipeOil', C.pipeOil, { metal: 0.4, rough: 0.4 });
  const mPipeW = M('pipeW', C.pipeWater, { metal: 0.4, rough: 0.4 });
  const mPipeF = M('pipeF', C.pipeFuel, { metal: 0.4, rough: 0.5 });
  const mPipeA = M('pipeA', C.pipeAir, { metal: 0.4, rough: 0.4 });
  const mShaft = M('shaft', C.shaft, { metal: 0.8, rough: 0.3 });
  const mDark = M('dark', 0x2a2f35, { metal: 0.3, rough: 0.6 });
  const mPanel = M('panel', 0x2d4b66, { metal: 0.2, rough: 0.5 });
  const mScreen = M('screen', 0x66ccff, { emissive: 0x2288cc, ei: 0.8 });
  const mFloor = new THREE.MeshStandardMaterial({ color: 0x3a4148, metalness: 0.2, roughness: 0.9 });
  const mFlame = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.0, depthWrite: false });

  const X0 = cylX(0) - PITCH / 2, X1 = cylX(N_CYL - 1) + PITCH / 2; // -3.15 .. 3.15
  const LEN = X1 - X0;

  // ───────── ZEMİN ─────────
  if (opts.floor !== false) {
    const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.1, 10), mFloor);
    floor.position.set(1, -1.8, 0.5);
    floor.userData.noPick = true;
    root.add(floor);
    const grid = new THREE.GridHelper(18, 36, 0x55606a, 0x454d55);
    grid.position.set(1, -1.74, 0.5);
    root.add(grid);
  }

  // ───────── BEDPLATE ─────────
  const bpX0 = X0 - 0.7, bpX1 = X1 + 0.6;
  const bpLen = bpX1 - bpX0, bpCx = (bpX0 + bpX1) / 2;
  for (const s of [-1, 1]) {
    add(at(box(bpLen, 1.95, 0.16, mStruct), bpCx, -0.53, s * 1.27), 'bedplate', [0, -2, 0]);
    add(at(box(bpLen, 0.1, 0.5, mStruct), bpCx, 0.4, s * 1.1), 'bedplate', [0, -2, 0]);   // üst flanş
    add(at(box(bpLen, 0.12, 0.55, mStruct), bpCx, -1.44, s * 1.45), 'bedplate', [0, -2, 0]); // alt flanş
  }
  add(at(box(bpLen, 0.12, 2.4, mStructDark), bpCx, -1.44, 0), 'bedplate', [0, -2, 0]); // yağ teknesi tabanı
  for (const sx of [bpX0, bpX1]) add(at(box(0.12, 1.95, 2.55, mStruct), sx, -0.53, 0), 'bedplate', [0, -2, 0]);
  for (let j = 0; j <= N_CYL; j++) {
    const x = bearingX(j);
    add(at(box(0.3, 0.95, 2.4, mStruct), x, -0.85, 0), 'bedplate', [0, -2, 0]); // enine kiriş
  }
  // chock'lar ve temel cıvataları
  for (let x = bpX0 + 0.25; x < bpX1; x += 0.55) {
    for (const s of [-1, 1]) {
      add(at(box(0.32, 0.22, 0.42, M('chock', 0x6e5a3a, { metal: 0.1, rough: 0.9 })), x, -1.61, s * 1.45), 'chocks', [0, -2.4, 0]);
      add(at(cyl(0.035, 0.035, 0.6, mSteel, 10), x, -1.25, s * 1.6), 'chocks', [0, -2.4, 0]);
      add(at(cyl(0.07, 0.07, 0.07, mSteel, 6), x, -1.33, s * 1.6), 'chocks', [0, -2.4, 0]);
    }
  }

  // ───────── ANA YATAKLAR ─────────
  for (let j = 0; j <= N_CYL; j++) {
    const x = bearingX(j);
    add(at(ringX(0.355, 0.5, 0.26, mBronze), x, 0, 0), 'main-bearing', [0, -1.6, 0]);
    add(at(box(0.28, 0.25, 1.05, mStructDark), x, 0.62, 0), 'main-bearing', [0, -1.0, 0]); // yatak kapağı
  }

  // ───────── KRANK MİLİ ─────────
  const crank = new THREE.Group();
  root.add(crank);
  const crankItem = { obj: crank, part: 'crankshaft', explode: new THREE.Vector3(0, -1.3, 0), base: new THREE.Vector3(), group: true };
  items.push(crankItem);
  const crankAdd = (m, part, ex = [0, 0, 0]) => add(m, part, ex, { parent: crank });
  // muylular
  for (let j = 0; j <= N_CYL; j++) {
    const x0 = j === 0 ? bearingX(0) - 0.2 : cylX(j - 1) + 0.38;
    const x1 = j === N_CYL ? bearingX(N_CYL) + 0.2 : cylX(j) - 0.38;
    crankAdd(at(cylX_(0.34, x1 - x0, mSteel), (x0 + x1) / 2, 0, 0), 'crankshaft');
  }
  // kranklar
  for (let i = 0; i < N_CYL; i++) {
    const throwG = new THREE.Group();
    throwG.position.x = cylX(i);
    throwG.rotation.x = -PHI[i] * DEG;
    crank.add(throwG);
    for (const s of [-1, 1]) {
      const web = box(0.16, R + 0.85, 0.92, mSteel);
      web.position.set(s * 0.3, (R - 0.85) / 2 + 0.02, 0);
      add(web, 'crankshaft', [0, 0, 0], { parent: throwG });
      const cw = box(0.16, 0.42, 1.35, mStructDark);
      cw.position.set(s * 0.3, -0.72, 0);
      add(cw, 'crankshaft', [0, 0, 0], { parent: throwG });
    }
    const pin = cylX_(0.31, 0.46, mBright);
    pin.position.set(0, R, 0);
    add(pin, 'crankshaft', [0, 0, 0], { parent: throwG, cyl: i });
  }
  // uç donanımları (krank ile döner)
  crankAdd(at(cylX_(0.85, 0.18, mBright, 48), X1 + 0.3, 0, 0), 'thrust-bearing', [0.6, 0, 0]); // baskı yakası
  crankAdd(at(cylX_(0.3, 0.6, mSteel), X1 + 0.55, 0, 0), 'crankshaft');
  const wheel = cylX_(1.0, 0.14, mSteel, 64); wheel.position.set(X1 + 0.8, 0, 0);
  crankAdd(wheel, 'turning-wheel', [1.2, 0, 0]);
  const teeth = cylX_(1.07, 0.1, M('teeth', 0x7d8790, { metal: 0.8, rough: 0.4 }), 90);
  teeth.position.set(X1 + 0.8, 0, 0);
  crankAdd(teeth, 'turning-wheel', [1.2, 0, 0]);
  for (let k = 0; k < 12; k++) { // volan üzerindeki işaret çizgileri
    const mk = box(0.15, 0.02, 0.12, mDark); const a = k * 30 * DEG;
    mk.position.set(X1 + 0.8, Math.cos(a) * 0.9, Math.sin(a) * 0.9); mk.rotation.x = a;
    crankAdd(mk, 'turning-wheel', [1.2, 0, 0]);
  }
  crankAdd(at(cylX_(0.55, 0.12, mShaft), X1 + 1.0, 0, 0), 'inter-shaft', [2.4, 0, 0]);
  crankAdd(at(cylX_(0.3, 3.4, mShaft), X1 + 2.75, 0, 0), 'inter-shaft', [2.4, 0, 0]);
  crankAdd(at(cylX_(0.3, 0.5, mSteel), X0 - 0.35, 0, 0), 'crankshaft');
  crankAdd(at(cylX_(0.48, 0.14, mBright), X0 - 0.45, 0, 0), 'axial-damper', [-1.2, 0, 0]);
  crankAdd(at(cylX_(0.12, 0.4, mSteel, 16), X0 - 0.85, 0, 0), 'tacho', [-1.6, 0, 0]);

  // sabit uç gövdeleri
  add(at(box(0.5, 2.25, 2.4, mStruct), X1 + 0.3, -0.25, 0), 'thrust-bearing', [0.6, -2, 0]);
  for (const s of [-1, 1]) add(at(box(0.08, 0.7, 0.5, mBronze), X1 + 0.3 + s * 0.13, 0.55, 0), 'thrust-bearing', [0.6, -2, 0]);
  add(at(ringX(0.5, 0.78, 0.3, mStructDark), X0 - 0.45, 0, 0), 'axial-damper', [-1.2, -0.5, 0]);
  add(at(box(0.22, 0.25, 0.25, mDark), X0 - 1.1, 0, 0), 'tacho', [-1.6, 0, 0]);
  add(at(box(0.5, 0.7, 1.2, M('mc', 0x6d7b5d, { metal: 0.4, rough: 0.6 })), X0 - 0.45, 1.15, 0), 'moment-comp', [-1.4, 1, 0]);
  // virador
  add(at(box(0.5, 0.45, 0.5, mDark), X1 + 1.05, -0.75, 1.0), 'turning-gear', [1.4, -0.8, 1.2]);
  add(at(cylX_(0.2, 0.55, M('motorBlue', 0x356f9e, { metal: 0.3, rough: 0.5 })), X1 + 1.55, -0.75, 1.0), 'turning-gear', [1.4, -0.8, 1.2]);
  add(at(cylX_(0.1, 0.25, mSteel, 16), X1 + 0.85, -0.82, 0.92), 'turning-gear', [1.4, -0.8, 1.2]);

  // ───────── FRAME BOX (A-çerçeve) ─────────
  const FB0 = 0.45, FB1 = 4.45, fbH = FB1 - FB0, fbC = (FB0 + FB1) / 2;
  for (const s of [-1, 1]) {
    // kapı açıklıkları arasında kalan duvar şeritleri
    add(at(box(LEN + 0.3, 0.75, 0.08, mStruct), 0, FB0 + 0.37, s * 1.15), 'frame-box', [0, 0, s * 0.6]);
    add(at(box(LEN + 0.3, 1.75, 0.08, mStruct), 0, FB1 - 0.87, s * 1.15), 'frame-box', [0, 0, s * 0.6]);
    for (let j = 0; j <= N_CYL; j++) {
      add(at(box(0.42, 1.55, 0.08, mStruct), bearingX(j), FB0 + 1.5, s * 1.15), 'frame-box', [0, 0, s * 0.6]);
      // A-çerçeve kolonları
      add(at(box(0.16, fbH, 0.3, mStructDark), bearingX(j), fbC, s * 0.98), 'frame-box', [0, 0, s * 0.6]);
    }
  }
  for (const ex of [X0 - 0.15, X1 + 0.15]) add(at(box(0.08, fbH, 2.3, mStruct), ex, fbC, 0), 'frame-box', [0, 0, 0]);
  // kroshed kızakları
  for (let i = 0; i < N_CYL; i++) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      add(at(box(0.07, 3.2, 0.06, mSteel), cylX(i) + sx * 0.53, 2.95, sz * 0.26), 'guides', [sx * 0.15, 0, sz * 0.4]);
    }
  }
  // karter kapıları + emniyet valfleri
  for (let i = 0; i < N_CYL; i++) {
    for (const s of [-1, 1]) {
      add(at(box(0.62, 1.5, 0.06, M('door', 0x6f7c88, { structural: true, double: true, metal: 0.3, rough: 0.6 })), cylX(i), FB0 + 1.5, s * 1.2), 'crankcase-door', [0, 0, s * 1.4]);
      const rv = cylZ_(0.17, 0.12, mSafety); rv.position.set(cylX(i), FB0 + 1.65, s * 1.29);
      add(rv, 'relief-valve', [0, 0, s * 1.9]);
      const rvc = cylZ_(0.2, 0.05, M('rvCap', 0x8a2f2f, { metal: 0.3, rough: 0.5 })); rvc.position.set(cylX(i), FB0 + 1.65, s * 1.37);
      add(rvc, 'relief-valve', [0, 0, s * 1.9]);
    }
  }

  // ───────── TIE ROD ─────────
  for (let j = 0; j <= N_CYL; j++) {
    for (const s of [-1, 1]) {
      add(at(cyl(0.05, 0.05, 8.1, mSteel, 12), bearingX(j), 3.6, s * 0.72), 'tie-rod', [0, 0, s * 2.2]);
      add(at(cyl(0.09, 0.09, 0.12, mSteel, 6), bearingX(j), 7.68, s * 0.72), 'tie-rod', [0, 0, s * 2.2]);
    }
  }

  // ───────── SİLİNDİR BLOĞU ─────────
  const CB0 = 4.45, CB1 = 7.6, cbC = (CB0 + CB1) / 2, cbH = CB1 - CB0;
  for (const s of [-1, 1]) add(at(box(LEN + 0.3, cbH, 0.1, mBlock), 0, cbC, s * 0.92), 'cyl-frame', [0, 2.0, s * 0.4]);
  for (const ex of [X0 - 0.15, X1 + 0.15]) add(at(box(0.1, cbH, 1.94, mBlock), ex, cbC, 0), 'cyl-frame', [0, 2.0, 0]);
  add(at(box(LEN + 0.3, 0.1, 1.94, mBlock), 0, CB0 + 0.05, 0), 'cyl-frame', [0, 2.0, 0]);
  add(at(box(LEN + 0.3, 0.12, 1.94, mBlock), 0, CB1 - 0.06, 0), 'cyl-frame', [0, 2.0, 0]);
  add(at(box(LEN + 0.3, 0.1, 1.94, mBlock), 0, 5.95, 0), 'cyl-frame', [0, 2.0, 0]); // süpürme boşluğu üst bölmesi
  // süpürme muayene kapakları (manevra tarafı)
  for (let i = 0; i < N_CYL; i++) {
    const sc = box(0.5, 0.42, 0.06, M('scavCover', 0x6c7a86, { structural: true, metal: 0.3, rough: 0.6 }));
    add(at(sc, cylX(i), 5.42, -0.99), 'scav-cover', [0, 2.0, -1.2]);
    for (const dx of [-0.2, 0.2]) for (const dy of [-0.16, 0.16]) add(at(cylZ_(0.025, 0.06, mSteel, 6), cylX(i) + dx, 5.42 + dy, -1.03), 'scav-cover', [0, 2.0, -1.2]);
  }

  // ───────── HER SİLİNDİR: hareketli + silindir ünitesi ─────────
  const cylParts = []; // animasyon referansları
  for (let i = 0; i < N_CYL; i++) {
    const x = cylX(i);
    const ref = { i, x };

    // gömlek: alt kısım + port çubukları + üst kısım + yaka
    add(at(ringY(0.3, 0.36, PORT_BOTTOM - 4.9, mLiner), x, (4.9 + PORT_BOTTOM) / 2, 0), 'liner', [0, 4.2, 0]);
    add(at(ringY(0.3, 0.37, CB1 - PORT_TOP, mLiner), x, (PORT_TOP + CB1) / 2, 0), 'liner', [0, 4.2, 0]);
    add(at(ringY(0.3, 0.48, 0.3, mLiner), x, CB1 + 0.15, 0), 'liner', [0, 4.2, 0]);
    add(at(ringY(0.29, 0.305, 0.06, mDark), x, CB1 + 0.25, 0), 'liner', [0, 4.2, 0]); // anti-polishing ring
    const nPorts = 14;
    for (let k = 0; k < nPorts; k++) {
      const a = (k / nPorts) * Math.PI * 2;
      const bar = box(0.05, PORT_TOP - PORT_BOTTOM, 0.06, mLiner);
      bar.position.set(x + Math.cos(a) * 0.33, (PORT_BOTTOM + PORT_TOP) / 2, Math.sin(a) * 0.33);
      bar.rotation.y = -a + 0.5; // teğetsel açı (girdap)
      add(bar, 'scav-ports', [0, 4.2, 0]);
    }
    // silindir yağlama quill'leri ve lubricator
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2;
      const q = cyl(0.025, 0.025, 0.14, mPipeOil, 8);
      q.geometry.rotateZ(Math.PI / 2);
      q.position.set(x + Math.cos(a) * 0.43, 6.55, Math.sin(a) * 0.43);
      q.rotation.y = -a;
      add(q, 'cyl-lub', [0, 4.2, 0]);
    }
    add(at(box(0.34, 0.3, 0.2, M('lub', 0x9a8a2a, { metal: 0.4, rough: 0.5 })), x + 0.25, 6.55, -1.08), 'cyl-lub', [0, 2.0, -1.0]);
    add(at(tube([[x + 0.25, 6.55, -0.98], [x + 0.25, 6.55, -0.6], [x + 0.1, 6.55, -0.45]], 0.015, mPipeOil, 12), 0, 0, 0), 'cyl-lub', [0, 2.0, -1.0]);

    // stuffing box
    add(at(cyl(0.2, 0.2, 0.32, mBronze), x, 4.42, 0), 'stuffing-box', [0, 3.2, 0]);

    // silindir kapağı
    const coverPts = [[0, 7.9], [0.5, 7.9], [0.56, 7.98], [0.56, 8.3], [0.45, 8.42], [0, 8.42]].map(p => new THREE.Vector2(p[0], p[1]));
    const cover = new THREE.Mesh(new THREE.LatheGeometry(coverPts, 48), mCover);
    add(at(cover, x, 0, 0), 'cyl-cover', [0, 6.2, 0]);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      add(at(cyl(0.03, 0.03, 0.95, mSteel, 8), x + Math.cos(a) * 0.5, 8.05, Math.sin(a) * 0.5), 'cyl-cover', [0, 6.2, 0]);
      add(at(cyl(0.06, 0.06, 0.1, mSteel, 6), x + Math.cos(a) * 0.5, 8.5, Math.sin(a) * 0.5), 'cyl-cover', [0, 6.2, 0]);
    }
    // egzoz valfi kafesi, hava yayı, aktüatör
    add(at(cyl(0.27, 0.3, 0.9, mValveH, 32), x, 8.87, 0), 'exh-valve', [0, 8.0, 0]);
    add(at(cyl(0.21, 0.21, 0.25, M('airSpring', 0x5d8fa8, { metal: 0.5, rough: 0.4 })), x, 9.45, 0), 'air-spring', [0, 8.7, 0]);
    add(at(cyl(0.13, 0.13, 0.4, mHyd), x, 9.78, 0), 'exh-actuator', [0, 9.3, 0]);
    // valf mili (hareketli)
    const spindle = new THREE.Group();
    const stem = cyl(0.045, 0.045, 1.45, mBright, 12); stem.position.y = 0.725;
    const head = cyl(0.17, 0.2, 0.06, mBright, 32); head.position.y = 0.0;
    spindle.add(stem); spindle.add(head);
    spindle.position.set(x, 7.93, 0);
    stem.userData.part = head.userData.part = 'exh-valve';
    root.add(spindle);
    const spItem = { obj: spindle, part: 'exh-valve', explode: new THREE.Vector3(0, 8.0, 0), base: spindle.position.clone(), anim: true };
    items.push(spItem); ref.spindle = spItem;
    // egzoz çıkış dirseği → egzoz haznesi
    add(at(cylZ_(0.18, 1.05, mHot), x, 8.95, 0.75), 'exh-receiver', [0, 2.0, 2.2]);

    // yakıt valfleri (2), başlatma, emniyet, indikatör
    for (const dx of [-0.34, 0.34]) {
      const fv = cyl(0.05, 0.05, 0.6, mValve, 12);
      fv.position.set(x + dx, 8.4, -0.2); fv.rotation.x = -0.25; fv.rotation.z = dx > 0 ? -0.2 : 0.2;
      add(fv, 'fuel-valve', [0, 7.0, 0]);
      add(at(cyl(0.08, 0.08, 0.1, mValve, 12), x + dx * 1.15, 8.7, -0.27), 'fuel-valve', [0, 7.0, 0]);
    }
    add(at(cyl(0.08, 0.08, 0.42, M('sav', 0x5fa3c9, { metal: 0.5, rough: 0.4 }), 16), x, 8.55, -0.42), 'start-air-valve', [0, 6.9, -0.4]);
    add(at(cyl(0.06, 0.06, 0.3, mSafety, 12), x + 0.3, 8.55, 0.3), 'safety-valve', [0, 6.9, 0.3]);
    const ic = cyl(0.035, 0.035, 0.35, mSteel, 8); ic.position.set(x - 0.32, 8.5, 0.3);
    add(ic, 'indicator-cock', [0, 6.9, 0.3]);
    add(at(box(0.08, 0.06, 0.08, mDark), x - 0.32, 8.7, 0.3), 'indicator-cock', [0, 6.9, 0.3]);

    // HCU
    add(at(box(0.55, 0.85, 0.42, mHyd), x, 7.15, -1.32), 'hcu', [0, 1.0, -2.2]);
    for (const dx of [-0.17, 0, 0.17]) add(at(cyl(0.065, 0.065, 0.32, M('acc', 0x2a6a9c, { metal: 0.5, rough: 0.35 }), 16), x + dx, 7.73, -1.32), 'hcu', [0, 1.0, -2.2]);
    add(at(box(0.3, 0.25, 0.3, M('fiva', 0x1d4f78, { metal: 0.4, rough: 0.4 })), x + 0.12, 6.62, -1.32), 'hcu', [0, 1.0, -2.2]);
    // HCU → yakıt valfleri yüksek basınç borusu
    add(tube([[x - 0.1, 7.55, -1.12], [x - 0.1, 8.1, -0.95], [x - 0.2, 8.75, -0.5], [x - 0.39, 8.72, -0.27]], 0.022, mPipeF, 24), 'fuel-pipes', [0, 4.0, -1.5]);
    add(tube([[x - 0.1, 8.75, -0.5], [x + 0.1, 8.8, -0.45], [x + 0.39, 8.72, -0.27]], 0.022, mPipeF, 16), 'fuel-pipes', [0, 4.0, -1.5]);
    // HCU → egzoz aktüatörü hidrolik boru
    add(tube([[x + 0.18, 7.55, -1.12], [x + 0.18, 9.2, -1.0], [x + 0.1, 9.85, -0.4], [x, 9.85, -0.13]], 0.025, mHyd, 24), 'exh-actuator', [0, 4.5, -1.5]);

    // hareketli: piston, segmanlar, piston kolu, kroshed, pabuçlar, biyel, telescopik
    const pistonPts = [[0, -0.52], [0.28, -0.52], [0.28, -0.3], [0.295, -0.29], [0.295, 0], [0.2, 0.015], [0.08, -0.03], [0, -0.035]].map(p => new THREE.Vector2(p[0], p[1]));
    const piston = new THREE.Mesh(new THREE.LatheGeometry(pistonPts, 40), mMoving);
    ref.piston = add(at(piston, x, 0, 0), 'piston', [0, 5.6, 0], { anim: true, cyl: i });
    const rings = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.296, 0.011, 6, 40), M('rings', 0x3a3a3a, { metal: 0.8, rough: 0.3 }));
      t.rotation.x = Math.PI / 2; t.position.y = -0.05 - k * 0.055; t.userData.part = 'piston-rings'; t.userData.cyl = i;
      rings.add(t);
    }
    root.add(rings);
    ref.rings = { obj: rings, part: 'piston-rings', explode: new THREE.Vector3(0, 6.1, 0), base: new THREE.Vector3(x, 0, 0), anim: true };
    items.push(ref.rings);
    const rod = cyl(0.1, 0.1, LR - 0.52, mBright, 20);
    ref.rod = add(at(rod, x, 0, 0), 'piston-rod', [0, 4.6, 0], { anim: true, cyl: i });
    const ch = new THREE.Group();
    const chPin = cylX_(0.2, 0.86, mSteel); ch.add(chPin); chPin.userData.part = 'crosshead';
    const chBlock = box(0.5, 0.45, 0.5, mMoving); ch.add(chBlock); chBlock.userData.part = 'crosshead';
    root.add(ch);
    ref.ch = { obj: ch, part: 'crosshead', explode: new THREE.Vector3(0, 2.6, 0), base: new THREE.Vector3(x, 0, 0), anim: true };
    items.push(ref.ch);
    chPin.userData.cyl = chBlock.userData.cyl = i;
    const shoes = new THREE.Group();
    for (const sx of [-1, 1]) { const sh = box(0.11, 0.55, 0.42, mBronze); sh.position.x = sx * 0.49; sh.userData.part = 'guide-shoe'; sh.userData.cyl = i; shoes.add(sh); }
    root.add(shoes);
    ref.shoes = { obj: shoes, part: 'guide-shoe', explode: new THREE.Vector3(0, 2.6, 0), base: new THREE.Vector3(x, 0, 0), anim: true };
    items.push(ref.shoes);
    // biyel
    const cr = new THREE.Group();
    const shank = box(0.26, L - 0.7, 0.3, mMoving); shank.position.y = L / 2; shank.userData.part = 'conrod';
    const bigEnd = box(0.4, 0.55, 0.95, mMoving); bigEnd.position.y = 0.05; bigEnd.userData.part = 'conrod';
    const topEnd = box(0.55, 0.42, 0.5, mMoving); topEnd.position.y = L - 0.05; topEnd.userData.part = 'conrod';
    const cpb = ringX(0.315, 0.38, 0.42, mBronze); cpb.userData.part = 'crankpin-bearing';
    for (const m of [shank, bigEnd, topEnd, cpb]) { m.userData.cyl = i; cr.add(m); }
    // big end içini boşalt: yatak halkası görünsün diye big end iki yarım kutu
    bigEnd.scale.set(1, 1, 1);
    root.add(cr);
    ref.cr = { obj: cr, part: 'conrod', explode: new THREE.Vector3(0, 0.6, 0), base: new THREE.Vector3(x, 0, 0), anim: true };
    items.push(ref.cr);
    // teleskobik boru: sabit dış boru + kroshed ile hareket eden iç boru
    add(at(cyl(0.06, 0.06, 2.3, mPipeOil, 12), x + 0.42, 2.05, -0.72), 'telescopic-pipe', [0, 0, -1.6]);
    const tIn = new THREE.Group();
    const tInPipe = cyl(0.04, 0.04, 1.9, mPipeOil, 12); tInPipe.position.set(0, -0.95, 0); tInPipe.userData.part = 'telescopic-pipe';
    const tArm = box(0.12, 0.08, 0.55, mPipeOil); tArm.position.set(0, 0, 0.28); tArm.userData.part = 'telescopic-pipe';
    tIn.add(tInPipe); tIn.add(tArm);
    root.add(tIn);
    ref.tIn = { obj: tIn, part: 'telescopic-pipe', explode: new THREE.Vector3(0, 0, -1.6), base: new THREE.Vector3(x + 0.42, 0, -0.72), anim: true };
    items.push(ref.tIn);

    // yanma alevi (görsel)
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 12), mFlame.clone());
    flame.scale.y = 0.35; flame.position.set(x, 7.8, 0); flame.userData.noPick = true;
    root.add(flame); ref.flame = flame;

    cylParts.push(ref);
  }

  // ───────── SÜPÜRME HAVASI ─────────
  add(at(cylX_(0.62, LEN + 0.2, mAir), 0, 6.2, 1.6), 'scav-receiver', [0, 0, 2.0]);
  for (let i = 0; i < N_CYL; i++) add(at(box(0.6, 0.5, 0.35, mAir), cylX(i), 5.55, 1.08), 'scav-receiver', [0, 0, 2.0]);
  add(at(box(1.2, 1.9, 1.0, M('cooler', 0x4c9a74, { exhaustSide: true, metal: 0.4, rough: 0.5 })), X1 - 1.0, 6.6, 3.15), 'air-cooler', [0, 0, 3.4]);
  for (let k = 0; k < 7; k++) add(at(box(1.22, 0.03, 1.02, mDark), X1 - 1.0, 5.85 + k * 0.25, 3.15), 'air-cooler', [0, 0, 3.4]);
  add(at(box(1.2, 1.5, 0.25, M('mist', 0x7cc49a, { exhaustSide: true, metal: 0.3, rough: 0.5 })), X1 - 1.0, 6.45, 2.5), 'mist-catcher', [0, 0, 2.7]);
  add(at(box(1.0, 1.0, 0.35, mAir), X1 - 1.0, 6.25, 2.2), 'scav-receiver', [0, 0, 2.0]);
  add(at(cyl(0.04, 0.04, 0.9, mPipeW, 8), X1 - 1.0, 5.2, 2.5), 'mist-catcher', [0, 0, 2.7]); // drenaj
  // yardımcı fanlar
  for (const [z, y] of [[1.6, 6.2], [2.75, 6.2]]) {
    add(at(cylX_(0.42, 0.45, M('blower', 0x3f8f58, { exhaustSide: true, metal: 0.4, rough: 0.5 })), X0 - 0.55, y, z), 'aux-blower', [-1.8, 0, 2.0]);
    add(at(cylX_(0.28, 0.6, M('motorBlue', 0x356f9e, { metal: 0.3, rough: 0.5 })), X0 - 1.05, y, z), 'aux-blower', [-1.8, 0, 2.0]);
  }
  add(at(box(0.4, 0.5, 1.2, mAir), X0 - 0.3, 6.2, 2.15), 'aux-blower', [-1.8, 0, 2.0]);

  // ───────── EGZOZ HAZNESİ ─────────
  add(at(cylX_(0.55, LEN + 0.1, mExh), 0, 9.0, 1.45), 'exh-receiver', [0, 2.0, 2.2]);
  for (let i = 0; i <= N_CYL; i++) add(at(ringX(0.55, 0.6, 0.06, mHot), bearingX(i), 9.0, 1.45), 'exh-receiver', [0, 2.0, 2.2]);
  add(tube([[X1 - 0.2, 9.0, 1.45], [X1 + 0.3, 9.0, 2.0], [X1 + 0.3, 9.0, 2.6]], 0.42, mExh, 24), 'exh-receiver', [0, 2.0, 2.2]);

  // ───────── TURBOŞARJ ─────────
  const tcZ = 3.1, tcY = 9.0;
  add(at(cylX_(0.72, 0.6, M('silencer', 0x9aa79c, { exhaustSide: true, metal: 0.3, rough: 0.7 })), X1 - 1.75, tcY, tcZ), 'tc-silencer', [-2.4, 2.6, 3.4]);
  for (let k = 0; k < 5; k++) add(at(ringX(0.72, 0.75, 0.04, mDark), X1 - 2.0 + k * 0.12, tcY, tcZ), 'tc-silencer', [-2.4, 2.6, 3.4]);
  // kompresör salyangozu
  const comp = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.25, 16, 40), M('comp', 0x6fae7f, { exhaustSide: true, double: true, metal: 0.5, rough: 0.4 }));
  comp.geometry.rotateY(Math.PI / 2); comp.position.set(X1 - 1.15, tcY, tcZ);
  add(comp, 'tc-compressor', [-1.2, 2.6, 3.4]);
  add(at(cylX_(0.5, 0.3, M('comp', 0x6fae7f, { exhaustSide: true, double: true })), X1 - 1.15, tcY, tcZ), 'tc-compressor', [-1.2, 2.6, 3.4]);
  // kompresör çıkışı → hava soğutucu
  add(tube([[X1 - 1.15, tcY - 0.5, tcZ + 0.1], [X1 - 1.05, 8.1, tcZ + 0.05], [X1 - 1.0, 7.6, 3.15]], 0.24, mAir, 24), 'tc-compressor', [-0.6, 1.6, 3.4]);
  add(at(cylX_(0.33, 0.6, mHot), X1 - 0.6, tcY, tcZ), 'tc-rotor', [0, 3.6, 3.4]); // yatak gövdesi
  const turb = cylX_(0.62, 0.6, M('turb', 0x8a6d5a, { exhaustSide: true, double: true, metal: 0.5, rough: 0.5 }), 40);
  turb.position.set(X1 - 0.0, tcY, tcZ);
  add(turb, 'tc-turbine', [1.0, 2.6, 3.4]);
  add(tube([[X1 + 0.3, 9.0, 2.6], [X1 + 0.3, 9.0, 2.9], [X1 + 0.1, 9.0, 3.1]], 0.4, mExh, 12), 'tc-turbine', [1.0, 2.6, 3.4]);
  // egzoz çıkışı → baca
  add(tube([[X1 + 0.35, tcY, tcZ], [X1 + 0.6, tcY + 0.3, tcZ], [X1 + 0.6, tcY + 1.2, tcZ], [X1 + 0.6, tcY + 2.6, tcZ]], 0.45, mHot, 24), 'exh-outlet', [1.6, 4.6, 3.4]);
  // rotor (döner)
  const rotor = new THREE.Group();
  const shaftR = cylX_(0.07, 1.5, mBright, 12); rotor.add(shaftR);
  const impPts = [[0.02, -0.15], [0.42, 0.12], [0.42, 0.15], [0.02, 0.15]].map(p => new THREE.Vector2(p[0], p[1]));
  const imp = new THREE.Mesh(new THREE.LatheGeometry(impPts, 24), mBright); imp.geometry.rotateZ(Math.PI / 2); imp.position.x = -0.55; rotor.add(imp);
  const tdisk = cylX_(0.35, 0.08, mBright, 24); tdisk.position.x = 0.6; rotor.add(tdisk);
  for (let k = 0; k < 28; k++) {
    const b = box(0.07, 0.17, 0.03, M('blade', 0xc8a77a, { metal: 0.8, rough: 0.3 }));
    const a = (k / 28) * Math.PI * 2; b.position.set(0.6, Math.cos(a) * 0.43, Math.sin(a) * 0.43); b.rotation.x = a; b.rotation.y = 0.4;
    rotor.add(b);
  }
  for (let k = 0; k < 10; k++) {
    const b = box(0.28, 0.02, 0.22, mBright); const a = (k / 10) * Math.PI * 2;
    b.position.set(-0.5, Math.cos(a) * 0.22, Math.sin(a) * 0.22); b.rotation.x = a; rotor.add(b);
  }
  rotor.traverse(o => { if (o.isMesh) o.userData.part = 'tc-rotor'; });
  rotor.position.set(X1 - 0.6, tcY, tcZ);
  root.add(rotor);
  const rotorItem = { obj: rotor, part: 'tc-rotor', explode: new THREE.Vector3(0, 3.6, 3.4), base: rotor.position.clone() };
  items.push(rotorItem);

  // ───────── MANEVRA TARAFI: HPS, borular, ECS ─────────
  const hpsX = X1 + 1.6;
  add(at(box(1.0, 1.2, 0.9, mHyd), hpsX, 0.9, -1.45), 'hps', [2.0, 0, -2.2]);
  for (const dz of [-0.2, 0.2]) add(at(cylX_(0.16, 0.6, M('motorBlue', 0x356f9e, { metal: 0.3, rough: 0.5 })), hpsX + 0.75, 0.75, -1.45 + dz), 'hps', [2.0, 0, -2.2]);
  add(at(cyl(0.12, 0.12, 0.5, mSteel, 16), hpsX - 0.3, 1.75, -1.45), 'hps', [2.0, 0, -2.2]); // filtre
  add(tube([[hpsX - 0.3, 2.0, -1.45], [hpsX - 0.6, 4.0, -1.5], [X1 + 0.2, 6.7, -1.55], [X1 - 0.3, 6.72, -1.6]], 0.05, mHyd, 40), 'hp-pipes', [1.0, 0.5, -2.8]);
  add(at(cylX_(0.05, LEN, mHyd, 12), 0, 6.72, -1.6), 'hp-pipes', [0, 0.5, -2.8]);
  add(at(cylX_(0.085, LEN, M('hpOuter', 0x2d6ea8, { metal: 0.3, rough: 0.5, transparent: true, opacity: 0.35 }), 12), 0, 6.72, -1.6), 'hp-pipes', [0, 0.5, -2.8]);
  for (let i = 0; i < N_CYL; i++) add(at(cyl(0.04, 0.04, 0.2, mHyd, 8), cylX(i), 6.72, -1.48), 'hp-pipes', [0, 0.5, -2.8]);
  // yakıt giriş / dönüş
  add(at(cylX_(0.06, LEN + 0.4, mPipeF, 12), 0, 6.45, -1.75), 'fuel-pipes', [0, 0, -3.2]);
  add(at(cylX_(0.05, LEN + 0.4, mPipeF, 12), 0, 6.3, -1.75), 'fuel-pipes', [0, 0, -3.2]);
  for (let i = 0; i < N_CYL; i++) add(tube([[cylX(i) + 0.12, 6.45, -1.75], [cylX(i) + 0.12, 6.55, -1.5], [cylX(i) + 0.12, 6.62, -1.48]], 0.025, mPipeF, 10), 'fuel-pipes', [0, 0, -3.2]);
  // ana yağ giriş borusu
  add(at(cylX_(0.12, LEN + 0.6, mPipeOil, 16), 0, 0.75, -1.4), 'lo-inlet', [0, -0.4, -2.6]);
  for (let j = 0; j <= N_CYL; j++) add(at(cylZ_(0.05, 0.3, mPipeOil, 10), bearingX(j), 0.75, -1.2), 'lo-inlet', [0, -0.4, -2.6]);
  add(tube([[X1 + 0.3, 0.75, -1.4], [hpsX - 0.4, 0.75, -1.45], [hpsX - 0.5, 0.8, -1.45]], 0.08, mPipeOil, 12), 'lo-inlet', [0, -0.4, -2.6]);
  // ceket suyu
  add(at(cylX_(0.1, LEN + 0.4, mPipeW, 16), 0, 4.75, -1.05), 'jcw-pipes', [0, 1.5, -2.0]);
  add(at(cylX_(0.1, LEN + 0.4, mPipeW, 16), 0, 8.62, -0.95), 'jcw-pipes', [0, 6.4, -1.4]);
  for (let i = 0; i < N_CYL; i++) {
    add(tube([[cylX(i) - 0.25, 8.62, -0.95], [cylX(i) - 0.25, 8.45, -0.7], [cylX(i) - 0.2, 8.3, -0.52]], 0.04, mPipeW, 10), 'jcw-pipes', [0, 6.4, -1.4]);
    add(at(cylZ_(0.04, 0.12, mPipeW, 8), cylX(i) - 0.25, 4.75, -0.93), 'jcw-pipes', [0, 1.5, -2.0]);
  }
  // başlatma havası
  add(at(cylX_(0.09, LEN + 0.3, mPipeA, 16), 0, 9.1, -0.62), 'start-air-pipe', [0, 7.2, -1.2]);
  for (let i = 0; i < N_CYL; i++) add(tube([[cylX(i), 9.1, -0.62], [cylX(i), 8.95, -0.48], [cylX(i), 8.78, -0.42]], 0.035, mPipeA, 10), 'start-air-pipe', [0, 7.2, -1.2]);
  add(tube([[X0 - 0.15, 9.1, -0.62], [X0 - 0.7, 9.1, -0.9], [X0 - 0.9, 7.0, -1.4], [X0 - 0.9, 2.0, -1.8]], 0.09, mPipeA, 30), 'start-air-pipe', [-0.6, 7.2, -1.2]);
  add(at(cyl(0.22, 0.22, 0.4, M('msv', 0x4a9fc9, { metal: 0.5, rough: 0.4 }), 20), X0 - 0.9, 1.8, -1.8), 'start-air-pipe', [-0.6, 0, -1.2]);
  // OMD
  add(at(box(0.6, 0.5, 0.25, M('omd', 0xb03535, { metal: 0.3, rough: 0.5 })), 0, 3.3, -1.42), 'omd', [0, 0, -2.6]);
  for (let i = 0; i < N_CYL; i++) add(tube([[0, 3.3, -1.42], [cylX(i) * 0.6, 3.05, -1.3], [cylX(i), 2.75, -1.21]], 0.018, M('omdPipe', 0xcc6666), 16), 'omd', [0, 0, -2.6]);
  // lokal kontrol yeri
  add(at(box(0.9, 1.3, 0.35, mPanel), -0.6, 3.9, -2.25), 'local-stand', [0, 0, -2.4]);
  const lcd = box(0.7, 0.45, 0.02, mScreen); lcd.position.set(-0.6, 4.25, -2.44); add(lcd, 'local-stand', [0, 0, -2.4]);
  add(at(box(0.9, 0.08, 1.0, mDark), -0.6, 3.22, -2.1), 'local-stand', [0, 0, -2.4]);
  // ECS kabinleri ve MOP
  add(at(box(0.8, 2.0, 0.6, mPanel), X0 - 1.5, -0.75, -2.0), 'ecs', [-1.4, 0, -1.8]);
  add(at(box(0.8, 2.0, 0.6, mPanel), X0 - 2.35, -0.75, -2.0), 'ecs', [-1.4, 0, -1.8]);
  const mop = box(0.6, 0.4, 0.02, mScreen); mop.position.set(X0 - 1.5, -0.2, -1.69); add(mop, 'ecs', [-1.4, 0, -1.8]);

  // ───────── DETAYLAR: cıvatalar, flanşlar, borular, platform ─────────
  {
    const mBolt = M('bolt', 0x7d858c, { metal: 0.8, rough: 0.35 });
    const mBoltS = M('boltS', 0x7d858c, { structural: true, metal: 0.8, rough: 0.35 });
    const bset = [];
    // bedplate üst flanşı (kolon bağlantısı)
    for (const s of [-1, 1]) bset.push(...D.line([bpX0 + 0.25, 0.455, s * 1.26], [bpX1 - 0.25, 0.455, s * 1.26], 34, [0, 1, 0]));
    add(D.bolts(bset, mBoltS, 0.035, 0.03), 'bedplate', [0, -2, 0]);
    // kolon–silindir bloğu birleşim flanşı
    for (const s of [-1, 1]) add(at(box(LEN + 0.3, 0.09, 0.14, mStructDark), 0, FB1 + 0.02, s * 1.2), 'frame-box', [0, 0, s * 0.6]);
    const fset = [];
    for (const s of [-1, 1]) fset.push(...D.line([X0, FB1 + 0.065, s * 1.22], [X1, FB1 + 0.065, s * 1.22], 30, [0, 1, 0]));
    add(D.bolts(fset, mBoltS, 0.03, 0.025), 'frame-box', [0, 0, 0]);
    // kolon nervürleri (kaynaklı gövde)
    const ribs = [];
    for (let j = 0; j <= N_CYL; j++) for (const s of [-1, 1]) ribs.push({ p: [bearingX(j), 0.9, s * 1.21], size: [0.05, 0.55, 0.06] });
    add(new THREE.Mesh(D.ribsGeo(ribs), mStruct), 'frame-box', [0, 0, 0]);
    // karter kapısı cıvataları + tutamaklar
    for (let i = 0; i < N_CYL; i++) for (const s of [-1, 1]) {
      const c = [cylX(i), FB0 + 1.5, s * 1.235];
      add(D.bolts(D.rect(c, [0, 0, s], [1, 0, 0], 0.54, 1.38, 0.23), mBolt, 0.018, 0.015), 'crankcase-door', [0, 0, s * 1.4]);
      const hd = new THREE.Mesh(D.pipeGeo([[cylX(i) - 0.12, FB0 + 1.15, s * 1.24], [cylX(i) - 0.12, FB0 + 1.15, s * 1.31], [cylX(i) + 0.12, FB0 + 1.15, s * 1.31], [cylX(i) + 0.12, FB0 + 1.15, s * 1.24]], 0.012, { flanges: [], bend: 0.02 }), mBolt);
      add(hd, 'crankcase-door', [0, 0, s * 1.4]);
    }
    // süpürme hava haznesi uç kapakları
    for (const sx of [-1, 1]) {
      const cx = sx * (LEN + 0.2) / 2;
      add(new THREE.Mesh(D.flangeGeo([cx, 6.2, 1.6], [sx, 0, 0], 0.62, { rF: 0.7, th: 0.06, count: 20, boltR: 0.022 }), M('airFl', C.air, { exhaustSide: true, metal: 0.4 })), 'scav-receiver', [0, 0, 2.0]);
    }
    // egzoz haznesi uç flanşları ve dal flanşları
    for (const sx of [-1, 1]) add(new THREE.Mesh(D.flangeGeo([sx * (LEN + 0.1) / 2, 9.0, 1.45], [sx, 0, 0], 0.55, { rF: 0.63, th: 0.05, count: 18, boltR: 0.02 }), mHot), 'exh-receiver', [0, 2.0, 2.2]);
    for (let i = 0; i < N_CYL; i++) {
      add(new THREE.Mesh(D.flangeGeo([cylX(i), 8.95, 0.3], [0, 0, 1], 0.18, { rF: 0.25, th: 0.04, count: 8, boltR: 0.014 }), mHot), 'exh-receiver', [0, 2.0, 2.2]);
      add(new THREE.Mesh(D.flangeGeo([cylX(i), 8.95, 1.0], [0, 0, 1], 0.18, { rF: 0.25, th: 0.04, count: 8, boltR: 0.014 }), mHot), 'exh-receiver', [0, 2.0, 2.2]);
      // egzoz valfi kafesi üst flanşı
      add(D.bolts(D.circle([cylX(i), 9.32, 0], [0, 1, 0], 0.235, 8), mBolt, 0.018, 0.016), 'exh-valve', [0, 8.0, 0]);
      // HCU ön yüz cıvataları
      add(D.bolts(D.rect([cylX(i), 7.15, -1.53], [0, 0, -1], [1, 0, 0], 0.46, 0.74, 0.23), mBolt, 0.012, 0.01), 'hcu', [0, 1.0, -2.2]);
      // ceket suyu giriş boruları (manifold → gömlek)
      add(new THREE.Mesh(D.pipeGeo([[cylX(i) + 0.3, 4.75, -1.05], [cylX(i) + 0.3, 5.0, -1.05], [cylX(i) + 0.3, 5.0, -0.96]], 0.035, { flanges: 'ends', flangeCount: 4 }), mPipeW), 'jcw-pipes', [0, 1.5, -2.0]);
      // piston soğutma / kroshed yağ boruları (ana hat → kolon)
      add(new THREE.Mesh(D.pipeGeo([[cylX(i) - 0.3, 0.75, -1.4], [cylX(i) - 0.3, 1.6, -1.4], [cylX(i) - 0.3, 1.6, -1.2]], 0.04, { flanges: 'ends', flangeCount: 4 }), mPipeOil), 'lo-inlet', [0, -0.4, -2.6]);
    }
    // turbo gövde birleşim flanşları
    for (const [x, r] of [[X1 - 1.45, 0.72], [X1 - 0.9, 0.4], [X1 - 0.31, 0.5]]) add(new THREE.Mesh(D.flangeGeo([x, tcY, tcZ], [1, 0, 0], r * 0.9, { rF: r + 0.05, th: 0.05, count: 16, boltR: 0.02 }), mHot), 'tc-rotor', [0, 3.6, 3.4]);
    // başlatma havası ana borusu flanşları ve kelepçeler
    add(new THREE.Mesh(D.pipeGeo([[X0, 9.1, -0.62], [X1, 9.1, -0.62]], 0.09, { flanges: 'all', flangeCount: 8 }), mPipeA), 'start-air-pipe', [0, 7.2, -1.2]);
    // kontrol havası (hava yayları) ve sızıntı yakıt drenaj hatları
    add(new THREE.Mesh(D.pipeGeo([[X0 - 0.2, 9.62, -0.35], [X1 + 0.1, 9.62, -0.35]], 0.025, { flanges: 'ends' }), M('ctrlAir', 0x9fd0ea, { metal: 0.4 })), 'air-spring', [0, 8.7, 0]);
    for (let i = 0; i < N_CYL; i++) add(new THREE.Mesh(D.pipeGeo([[cylX(i), 9.62, -0.35], [cylX(i), 9.62, -0.2], [cylX(i), 9.45, -0.2]], 0.012, { flanges: [], bend: 0.04 }), M('ctrlAir', 0x9fd0ea)), 'air-spring', [0, 8.7, 0]);
    add(new THREE.Mesh(D.pipeGeo([[X0 - 0.1, 6.05, -1.1], [X1 + 0.3, 6.05, -1.1], [X1 + 0.5, 5.5, -1.2], [X1 + 0.5, 1.0, -1.3]], 0.05, { flanges: 'all', flangeCount: 6 }), mPipeF), 'fuel-pipes', [0, 0, -3.2]);
    // boru kelepçeleri (yakıt ve hidrolik hattı)
    const cl = [];
    for (let x = X0 + 0.4; x < X1; x += 0.9) { cl.push({ p: [x, 6.45, -1.75], d: [1, 0, 0] }); cl.push({ p: [x, 6.72, -1.6], d: [1, 0, 0] }); }
    add(new THREE.Mesh(D.clampsGeo(cl, 0.07), mBolt), 'fuel-pipes', [0, 0, -3.2]);
    // manevra tarafı üst platform (silindir kapağı seviyesi) + korkuluk
    const PY = 8.42;
    add(new THREE.Mesh(D.gratingGeo(X0 - 0.3, X1 + 0.3, -2.2, -1.05, PY), M('grate', 0x9a9f72, { structural: true, metal: 0.5, rough: 0.5 })), 'engine-platform', [0, 3.0, -2.5]);
    add(new THREE.Mesh(D.railingGeo([[X0 - 0.3, PY, -1.06], [X0 - 0.3, PY, -2.2], [X1 + 0.3, PY, -2.2], [X1 + 0.3, PY, -1.06]], 1.0, { r: 0.025, post: 1.0 }), M('rail', 0xe0b020, { metal: 0.3 })), 'engine-platform', [0, 3.0, -2.5]);
    for (const x of [X0 - 0.2, X1 + 0.2]) add(at(box(0.08, PY - 4.6, 0.08, M('rail', 0xe0b020)), x, (PY + 4.6) / 2, -2.15), 'engine-platform', [0, 3.0, -2.5]);
  }

  // ───────── YAĞCI / MAKİNİST DONANIMLARI ─────────
  {
    const G = THREE;
    const ni = (g) => (g.index ? g.toNonIndexed() : g);
    const tr = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g = ni(g); g.applyMatrix4(new G.Matrix4().makeRotationFromEuler(new G.Euler(rx, ry, rz))); g.translate(x, y, z); return g; };
    const mesh = (geos, m) => new G.Mesh(D.mergeAll(geos), m);
    const mFace = M('gFace', 0xf2f2f2, { rough: 0.3 }), mRim = M('gRim', 0x2a2f35, { metal: 0.6 });
    const dial = (face, rim, x, y, z, nAxis = 'z', s = 1, r = 0.06) => {
      const rot = nAxis === 'z' ? [Math.PI / 2, 0, 0] : nAxis === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0];
      face.push(tr(new G.CylinderGeometry(r, r, 0.012, 20), x, y, z, ...rot));
      rim.push(tr(new G.TorusGeometry(r * 1.02, r * 0.17, 6, 20), x, y, z, nAxis === 'y' ? Math.PI / 2 : 0, nAxis === 'x' ? Math.PI / 2 : 0, 0));
    };
    // egzoz termometreleri (her silindir çıkışı) ve ceket suyu çıkış termometreleri
    const ef = [], er = [];
    for (let i = 0; i < N_CYL; i++) {
      er.push(tr(new G.CylinderGeometry(0.012, 0.012, 0.22, 8), cylX(i) + 0.12, 9.22, 0.6));
      dial(ef, er, cylX(i) + 0.12, 9.36, 0.6, 'z', 1, 0.055);
      er.push(tr(new G.CylinderGeometry(0.01, 0.01, 0.16, 8), cylX(i) - 0.25, 8.58, -0.62));
      dial(ef, er, cylX(i) - 0.25, 8.68, -0.66, 'z', 1, 0.045);
    }
    add(mesh(ef, mFace), 'exh-receiver', [0, 2.0, 2.2], { label: 'Egzoz sıcaklık termometresi (silindir çıkışı)' });
    add(mesh(er, mRim), 'exh-receiver', [0, 2.0, 2.2], { label: 'Termometre cebi ve gövdesi' });
    // süpürme drenajları: her silindirden toplama borusuna, test muslukları
    const dr = [], dv = [];
    for (let i = 0; i < N_CYL; i++) {
      dr.push(D.pipeGeo([[cylX(i) + 0.15, 4.62, -0.98], [cylX(i) + 0.15, 4.62, -1.12], [cylX(i) + 0.15, 4.22, -1.12]], 0.025, { flanges: [], bend: 0.05 }));
      dv.push(tr(new G.SphereGeometry(0.04, 10, 8), cylX(i) + 0.15, 4.42, -1.12), tr(new G.BoxGeometry(0.12, 0.015, 0.02), cylX(i) + 0.2, 4.42, -1.16));
    }
    dr.push(D.pipeGeo([[X0 - 0.05, 4.2, -1.12], [X1 + 0.2, 4.2, -1.12], [X1 + 0.35, 3.6, -1.12]], 0.04, { flanges: 'ends' }));
    add(mesh(dr, M('drain', 0x5a4632, { metal: 0.4 })), 'scav-drain', [0, 2.0, -1.2], { label: 'Süpürme drenaj borusu' });
    add(mesh(dv, M('vWheel', 0xd04545, { metal: 0.4 })), 'scav-drain', [0, 2.0, -1.2], { label: 'Drenaj test musluğu' });
    // piston soğutma yağı çıkış kontrolü: gözetleme camı + termometre (her silindir)
    const pg = [], pf = [], prim = [];
    for (let i = 0; i < N_CYL; i++) {
      const x = cylX(i) + 0.3, y = 3.15, z = -1.21;
      pg.push(tr(new G.CylinderGeometry(0.055, 0.055, 0.02, 16), x, y, z, Math.PI / 2));
      prim.push(tr(new G.TorusGeometry(0.06, 0.012, 6, 16), x, y, z));
      dial(pf, prim, x, y + 0.2, z - 0.01, 'z', 1, 0.04);
    }
    add(mesh(pg, M('sight', 0xd6b300, { transparent: true, opacity: 0.7, metal: 0.1, rough: 0.1 })), 'piston-cool-check', [0, 0, -1.6], { label: 'Akış gözetleme camı' });
    add(mesh(pf, mFace), 'piston-cool-check', [0, 0, -1.6], { label: 'Çıkış yağı termometresi' });
    add(mesh(prim, mRim), 'piston-cool-check', [0, 0, -1.6], { label: 'Gözetleme camı çerçevesi' });
    // salmastra kutusu drenaj boruları
    const sd = [];
    for (let i = 0; i < N_CYL; i++) sd.push(D.pipeGeo([[cylX(i) - 0.1, 4.38, -0.18], [cylX(i) - 0.1, 4.38, -1.0], [cylX(i) - 0.1, 3.9, -1.1]], 0.018, { flanges: [], bend: 0.05 }));
    add(mesh(sd, M('sdrain', 0x7a6a40, { metal: 0.4 })), 'stuffing-box', [0, 3.2, -0.5], { label: 'Salmastra drenaj borusu' });
    // yerel gösterge panosu
    add(at(box(0.9, 0.85, 0.08, M('gboard', 0x2d4b66, { rough: 0.5 })), 0.45, 4.05, -2.25), 'gauge-board', [0, 0, -2.4]);
    add(at(box(0.05, 1.1, 0.05, mDark), 0.45, 3.15, -2.25), 'gauge-board', [0, 0, -2.4], { label: 'Pano ayağı' });
    const bf = [], br2 = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) dial(bf, br2, 0.15 + c * 0.2, 4.25 - r * 0.38, -2.3, 'z', 1, 0.075);
    add(mesh(bf, mFace), 'gauge-board', [0, 0, -2.4], { label: 'Manometre (yağ, soğutma suyu, yakıt, başlatma havası, kontrol havası, süpürme havası…)' });
    add(mesh(br2, mRim), 'gauge-board', [0, 0, -2.4], { label: 'Gösterge çerçevesi' });
  }

  // ───────── malzeme listesi / pickables ─────────
  const pickables = [];
  root.traverse(o => { if (o.isMesh && o.userData.part && !o.userData.noPick) pickables.push(o); });

  // ───────── güncelleme ─────────
  let explodeF = 0;
  const tmp = new THREE.Vector3();
  function applyExplode(item, pos) {
    item.obj.position.copy(pos).addScaledVector(item.explode, explodeF);
  }
  function update(thetaDeg, dt = 0) {
    crank.rotation.x = thetaDeg * DEG;
    applyExplode(crankItem, crankItem.base);
    for (const ref of cylParts) {
      const a = thetaDeg - PHI[ref.i];
      const { yp, zp, yc } = crankKinematics(a);
      const top = yc + LR;
      // piston
      tmp.set(ref.x, top, 0); applyExplode(ref.piston.userData._item || (ref.piston.userData._item = items.find(t => t.obj === ref.piston)), tmp);
      tmp.set(ref.x, top, 0); applyExplode(ref.rings, tmp);
      const rodItem = ref.rod.userData._item || (ref.rod.userData._item = items.find(t => t.obj === ref.rod));
      tmp.set(ref.x, yc + (LR - 0.52) / 2, 0); applyExplode(rodItem, tmp);
      tmp.set(ref.x, yc, 0); applyExplode(ref.ch, tmp); applyExplode(ref.shoes, tmp);
      tmp.set(ref.x + 0.42, yc, -0.72); applyExplode(ref.tIn, tmp);
      // biyel
      tmp.set(ref.x, yp, zp).addScaledVector(crankItem.explode, explodeF);
      ref.cr.obj.position.copy(tmp).addScaledVector(ref.cr.explode, explodeF);
      ref.cr.obj.rotation.x = Math.atan2(-zp, yc - yp);
      // egzoz valfi
      const lift = valveLift(a) * 0.12;
      tmp.set(ref.x, 7.93 - lift, 0); applyExplode(ref.spindle, tmp);
      // alev
      const s = ((a % 360) + 360) % 360; const sg = s > 180 ? s - 360 : s;
      const f = (sg >= INJ_START && sg <= INJ_END + 15) ? Math.sin(Math.PI * (sg - INJ_START) / (INJ_END + 15 - INJ_START)) : 0;
      ref.flame.material.opacity = flameVisible ? f * 0.85 : 0;
      ref.flame.scale.set(0.6 + f * 0.4, 0.25 + f * 0.25, 0.6 + f * 0.4);
      ref.flame.position.set(ref.x, top + 0.12 + explodeF * 5.6, 0);
    }
    rotor.rotation.x += dt * 40;
    applyExplode(rotorItem, rotorItem.base);
  }
  let flameVisible = false;

  function setExplode(f) {
    explodeF = f;
    for (const it of items) if (!it.anim && !it.group) applyExplode(it, it.base);
  }

  // görünüm modları
  const state = { xray: false, section: false };
  function refreshMaterials() {
    for (const m of Object.values(mats)) {
      const u = m.userData;
      let opacity = u.baseOpacity, transparent = u.baseTransparent;
      if (state.xray && u.structural) { opacity = 0.12; transparent = true; }
      if (state.section && u.exhaustSide) { opacity = Math.min(opacity, 0.18); transparent = true; }
      m.opacity = opacity; m.transparent = transparent; m.depthWrite = opacity > 0.5;
      m.clippingPlanes = state.section && u.structural ? [sectionPlane] : null;
      m.needsUpdate = true;
    }
    flameVisible = state.xray || state.section;
  }
  function setXray(v) { state.xray = v; refreshMaterials(); }
  function setSection(v) { state.section = v; refreshMaterials(); }

  return { root, pickables, items, update, setExplode, setXray, setSection, cylParts, mats };
}
