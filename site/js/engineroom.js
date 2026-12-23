// Makine dairesi – şematik genel yerleşim (dökme yük gemisi, kıçta makine dairesi)
// Eksenler: +X kıç (aft), +Y yukarı, +Z sancak (starboard), −Z iskele (port)
// Seviyeler: tank top y=0, alt platform y=5, orta platform y=9.5, üst platform y=14, ana güverte y=20
import * as THREE from '../vendor/three/three.module.min.js';
import { buildEngine } from './engine2t.js';
import * as D from './details.js';

export const Y = { TT: 0, LP: 5.0, MP: 9.5, UP: 14.0, DK: 20.0 };
const XF = -15, XA = 13;            // makine dairesi baş / kıç perdeleri
const ENG_Y = 1.75;                 // ana makine krank ekseni yüksekliği
const OPEN = { x0: -5, x1: 5, z0: -2.9, z1: 4.3 }; // platformlarda ana makine boşluğu

function levelOf(y) { return y < Y.LP - 0.1 ? 0 : y < Y.MP - 0.1 ? 1 : y < Y.UP - 0.1 ? 2 : y < Y.DK - 0.1 ? 3 : 4; }

export function buildEngineRoom() {
  const root = new THREE.Group();
  const items = [];
  const mats = {};
  const spinners = [];

  const M = (key, color, o = {}) => {
    if (!mats[key]) {
      const m = new THREE.MeshStandardMaterial({
        color, metalness: o.metal ?? 0.35, roughness: o.rough ?? 0.55,
        side: o.double ? THREE.DoubleSide : THREE.FrontSide,
        transparent: !!o.transparent, opacity: o.opacity ?? 1,
        emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
      });
      m.userData = { structural: !!o.structural, baseOpacity: o.opacity ?? 1, baseTransparent: !!o.transparent };
      mats[key] = m;
    }
    return mats[key];
  };

  // malzemeler
  const mHull = M('hull', 0x6d7884, { structural: true, double: true, rough: 0.8 });
  const mHullFaint = new THREE.MeshStandardMaterial({ color: 0x6d7884, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false });
  const mDeck = M('deck', 0x56616c, { structural: true, double: true, rough: 0.85 });
  const mDB = M('db', 0x4e5862, { structural: true, double: true, rough: 0.8 });
  const mWall = M('wall', 0x9fb4c4, { structural: true, double: true, transparent: true, opacity: 0.18 });
  const mGlass = M('glass', 0x9fd4ff, { structural: true, double: true, transparent: true, opacity: 0.15, metal: 0.1, rough: 0.1 });
  const mFunnel = M('funnel', 0x8a96a3, { structural: true, double: true, transparent: true, opacity: 0.22 });
  const mPump = M('pump', 0x3f7f9f, { metal: 0.4 });
  const mMotor = M('motor', 0x356f9e, { metal: 0.3, rough: 0.5 });
  const mSkid = M('skid', 0x4a525a, { rough: 0.7 });
  const mFuel = M('fuel', 0x7a4b2a);
  const mFuelTank = M('fuelTank', 0x8a5a32, { structural: true, double: true });
  const mOil = M('oil', 0xc9a227);
  const mOilTank = M('oilTank', 0xb8941f, { structural: true, double: true });
  const mSea = M('sea', 0x2f9e8f);
  const mFW = M('fw', 0x5aa0e6);
  const mAir = M('air', 0x7fc6e8);
  const mSteam = M('steam', 0xd0703c);
  const mEnv = M('env', 0x6aa84f);
  const mFire = M('fire', 0xd04545);
  const mShaft = M('shaft', 0xb08a5a, { metal: 0.8, rough: 0.3 });
  const mBronze = M('bronze', 0xc08a3e, { metal: 0.85, rough: 0.25 });
  const mElec = M('elec', 0x2d4b66, { rough: 0.5 });
  const mScreen = M('screen', 0x66ccff, { emissive: 0x2288cc, ei: 0.7 });
  const mGen = M('gen', 0x4f7a5a);
  const mAlt = M('alt', 0x2f5e8f);
  const mGrey = M('grey', 0x8b96a0);
  const mDark = M('dark', 0x2a2f35);
  const mYellow = M('yellow', 0xe0b020, { metal: 0.3 });
  const mPurple = M('purple', 0x8a6cc0);

  // geometri yardımcıları
  const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  const cyl = (r, h, m, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
  const cylX = (r, h, m, seg = 24) => { const c = cyl(r, h, m, seg); c.geometry.rotateZ(Math.PI / 2); return c; };
  const cylZ = (r, h, m, seg = 24) => { const c = cyl(r, h, m, seg); c.geometry.rotateX(Math.PI / 2); return c; };
  const tube = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 48, r, 8, false), m);

  function P(mesh, part, x, y, z, o = {}) {
    if (x !== undefined) mesh.position.set(x, y, z);
    mesh.userData.part = part;
    if (o.label) mesh.userData.label = o.label;
    const lvl = o.level !== undefined ? o.level : (o.noLevel ? undefined : levelOf(o.baseY ?? mesh.position.y));
    mesh.userData.level = lvl;
    (o.parent || root).add(mesh);
    items.push({ obj: mesh, base: mesh.position.clone(), level: lvl, fixed: !!o.fixed });
    return mesh;
  }
  // dikey pompa: gövde + motor; yb = taban seviyesi
  function pump(part, x, yb, z, o = {}) {
    const s = o.s || 1;
    const lvl = levelOf(yb);
    P(box(0.7 * s, 0.15, 0.7 * s, mSkid), part, x, yb + 0.075, z, { ...o, level: lvl });
    P(cyl(0.28 * s, 0.5 * s, o.mat || mPump), part, x, yb + 0.15 + 0.25 * s, z, { ...o, level: lvl });
    P(cyl(0.22 * s, 0.7 * s, mMotor), part, x, yb + 0.4 + 0.5 * s + 0.35 * s, z, { ...o, level: lvl });
  }
  function tankV(part, x, yb, z, r, h, m, o = {}) {
    P(cyl(r, h, m, 28), part, x, yb + h / 2, z, { ...o, level: levelOf(yb) });
    P(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), m), part, x, yb + h, z, { ...o, level: levelOf(yb) });
  }
  function plate(part, x0, x1, y, z0, z1, m, th = 0.12, o = {}) {
    return P(box(x1 - x0, th, z1 - z0, m), part, (x0 + x1) / 2, y - th / 2, (z0 + z1) / 2, o);
  }
  function room(part, x0, x1, y0, y1, z0, z1, m, o = {}) {
    const h = y1 - y0, yc = (y0 + y1) / 2;
    P(box(x1 - x0, h, 0.05, m), part, (x0 + x1) / 2, yc, z0, { ...o, level: levelOf(y0) });
    P(box(x1 - x0, h, 0.05, m), part, (x0 + x1) / 2, yc, z1, { ...o, level: levelOf(y0) });
    P(box(0.05, h, z1 - z0, m), part, x0, yc, (z0 + z1) / 2, { ...o, level: levelOf(y0) });
    P(box(0.05, h, z1 - z0, m), part, x1, yc, (z0 + z1) / 2, { ...o, level: levelOf(y0) });
  }

  // ───────── TEKNE ─────────
  // iskele kabuğu (görünür), sancak (çok soluk), dip
  const hullProfile = [[-8, -2], [8, -2], [11, 2], [11, 20], [-11, 20], [-11, 2]];
  const shape = new THREE.Shape(hullProfile.map(([z, y]) => new THREE.Vector2(z, y)));
  for (const x of [XF, XA]) {
    const g = new THREE.ShapeGeometry(shape); g.rotateY(-Math.PI / 2);
    const bh = new THREE.Mesh(g, mHull);
    P(bh, 'hull', x, 0, 0, { noLevel: true });
  }
  const L = XA - XF, XC = (XA + XF) / 2;
  P(box(L, 0.1, 16, mHull), 'hull', XC, -2, 0, { noLevel: true });
  const bilge = box(L, 0.1, Math.hypot(3, 4), mHull);
  bilge.rotation.x = Math.atan2(4, 3); P(bilge, 'hull', XC, 0, -9.5, { noLevel: true });
  P(box(L, 18, 0.1, mHull), 'hull', XC, 11, -11, { noLevel: true });
  const sb = box(L, 18, 0.1, mHullFaint); sb.position.set(XC, 11, 11); sb.userData.noPick = true; root.add(sb);
  const bilgeS = box(L, 0.1, 5, mHullFaint); bilgeS.rotation.x = -Math.atan2(4, 3); bilgeS.position.set(XC, 0, 9.5); bilgeS.userData.noPick = true; root.add(bilgeS);

  // ───────── ÇİFT DİP ve TANK TOP ─────────
  plate('double-bottom', XF, XA, 0, -9.4, 9.4, mDB, 0.1, { level: 0 });
  for (let x = XF + 2; x < XA; x += 3) P(box(0.06, 1.9, 15.5, mDB), 'double-bottom', x, -1.0, 0, { level: 0 });
  // tanklar (çift dipte)
  P(box(7, 1.7, 5.5, mFuelTank), 'storage-tanks', -11, -1.0, -4.5, { level: 0, label: 'HFO depolama (iskele)' });
  P(box(7, 1.7, 5.5, mFuelTank), 'storage-tanks', -11, -1.0, 4.5, { level: 0, label: 'HFO depolama (sancak)' });
  P(box(3.5, 1.7, 3.5, M('mgoTank', 0xa07a4a, { structural: true, double: true })), 'storage-tanks', -5.5, -1.0, 6, { level: 0, label: 'MGO depolama' });
  P(box(8, 1.7, 3.4, mOilTank), 'lo-sump', 0.2, -1.0, 0, { level: 0 });
  P(box(2.2, 1.7, 2.2, M('sludgeT', 0x5a4632, { structural: true, double: true })), 'sludge-tank', 6.5, -1.0, 4.5, { level: 0 });
  P(box(2.6, 1.7, 2.6, M('bilgeT', 0x4a6a3f, { structural: true, double: true })), 'bilge-well', 9.5, -1.0, -4.0, { level: 0, label: 'Sintine tutma tankı' });
  for (const z of [-7.5, 7.5]) P(box(1.0, 0.6, 1.0, mDark), 'bilge-well', XA - 0.8, -0.3, z, { level: 0 });

  // ───────── PLATFORMLAR ─────────
  for (const [y, ad] of [[Y.LP, 'Alt platform'], [Y.MP, 'Orta platform'], [Y.UP, 'Üst platform']]) {
    const o = { level: levelOf(y + 0.05), label: ad };
    plate('platform', XF, OPEN.x0, y, -10.9, 10.9, mDeck, 0.12, o);
    plate('platform', OPEN.x1, XA, y, -10.9, 10.9, mDeck, 0.12, o);
    plate('platform', OPEN.x0, OPEN.x1, y, -10.9, OPEN.z0, mDeck, 0.12, o);
    plate('platform', OPEN.x0, OPEN.x1, y, OPEN.z1, 10.9, mDeck, 0.12, o);
    // korkuluk
    for (const [zz] of [[OPEN.z0], [OPEN.z1]]) P(box(OPEN.x1 - OPEN.x0, 0.04, 0.04, mYellow), 'platform', 0, y + 1.0, zz, o);
    for (const xx of [OPEN.x0, OPEN.x1]) P(box(0.04, 0.04, OPEN.z1 - OPEN.z0, mYellow), 'platform', xx, y + 1.0, (OPEN.z0 + OPEN.z1) / 2, o);
  }

  // ───────── ANA MAKİNE ─────────
  const engine = buildEngine({ floor: false });
  engine.root.position.set(0, ENG_Y, 0);
  engine.root.traverse(o => { if (o.isMesh) { o.userData.part = 'main-engine'; o.userData.cyl = undefined; o.userData.level = undefined; } });
  root.add(engine.root);

  // ───────── TANK TOP CİHAZLARI ─────────
  // deniz sandıkları
  P(box(2.0, 0.8, 1.6, mSea), 'sea-chest', -10, -1.55, -6.8, { level: 0, label: 'Alçak deniz sandığı (iskele)' });
  P(box(2.0, 1.6, 0.6, mSea), 'sea-chest', -12, 2.6, -10.7, { level: 0, label: 'Yüksek deniz sandığı (iskele)' });
  P(box(2.0, 0.8, 1.6, mSea), 'sea-chest', -10, -1.55, 6.8, { level: 0, label: 'Alçak deniz sandığı (sancak)' });
  // deniz suyu ana hattı
  P(cylX(0.2, 9, mSea), 'sw-pump', -9.5, 0.45, -9.2, { level: 0, label: 'Deniz suyu ana hattı' });
  P(tube([[-10, -1.1, -6.8], [-10, 0.0, -8.0], [-10.5, 0.45, -9.2]], 0.18, mSea), 'sea-chest', undefined, undefined, undefined, { level: 0 });
  ['No.1', 'No.2', 'No.3'].forEach((n, k) => pump('sw-pump', -12 + k * 1.4, 0, -8.0, { label: `${n} deniz suyu pompası` }));
  pump('fire-pump', -6.6, 0, -8.0, { label: 'No.1 yangın pompası', mat: mFire });
  pump('fire-pump', -5.2, 0, -8.0, { label: 'No.2 yangın / genel servis pompası', mat: mFire });
  P(tube([[-5.9, 1.6, -8.0], [-5.9, 4.6, -9.5], [-5.9, 20, -10.5]], 0.12, mFire), 'fire-pump', undefined, undefined, undefined, { level: 0, label: 'Yangın ana hattı (güverteye)' });
  pump('fo-transfer', -12.8, 0, -4.2, { s: 0.8, mat: mFuel, label: 'Yakıt transfer pompası' });
  pump('ballast-pump', -12.5, 0, 7.0, { s: 1.3, label: 'No.1 balast pompası' });
  pump('ballast-pump', -10.6, 0, 7.0, { s: 1.3, label: 'No.2 balast pompası' });
  // BWTS
  P(cyl(0.45, 1.6, mEnv), 'bwts', -7.8, 0.8, 8.2, { label: 'BWTS filtresi' });
  P(cylX(0.32, 2.0, M('uv', 0x9ad07a)), 'bwts', -6.0, 0.9, 8.2, { label: 'UV reaktörü' });
  P(box(0.8, 1.6, 0.3, mElec), 'bwts', -6.0, 0.8, 9.6, { label: 'BWTS kontrol paneli' });
  // yağ pompaları
  pump('lo-pump', 1.0, 0, -5.4, { mat: mOil, label: 'No.1 ana yağ pompası' });
  pump('lo-pump', 2.4, 0, -5.4, { mat: mOil, label: 'No.2 ana yağ pompası (yedek)' });
  P(tube([[1.7, 0.4, -5.4], [1.7, 0.3, -3.8], [1.0, -0.2, -1.6]], 0.12, mOil), 'lo-pump', undefined, undefined, undefined, { level: 0, label: 'Sump tankı emişi' });
  // hava kompresörleri ve tüpler
  for (const [x, n] of [[7.6, 'No.1'], [9.2, 'No.2']]) {
    P(box(1.2, 0.3, 1.0, mSkid), 'air-compressor', x, 0.15, 7.6, { label: `${n} ana hava kompresörü` });
    P(box(0.8, 0.9, 0.7, mAir), 'air-compressor', x, 0.75, 7.6, { label: `${n} ana hava kompresörü` });
    P(cyl(0.22, 0.7, mAir), 'air-compressor', x - 0.15, 1.5, 7.6, { label: `${n} ana hava kompresörü` });
    P(cylX(0.25, 0.7, mMotor), 'air-compressor', x + 0.35, 0.65, 7.0, { label: `${n} ana hava kompresörü` });
  }
  tankV('air-receiver', 11.2, 0, 8.6, 0.6, 3.0, M('airRec', 0x5aaed4), { label: 'No.1 ana hava tüpü' });
  tankV('air-receiver', 11.2, 0, 6.9, 0.6, 3.0, M('airRec', 0x5aaed4), { label: 'No.2 ana hava tüpü' });
  P(box(0.6, 0.9, 0.5, mAir), 'air-dryer', 9.8, 0.45, 9.6, { label: 'Kontrol havası kurutucu' });
  P(tube([[11.2, 2.5, 7.75], [9, 3.0, 4.0], [-3.8, 4.0, 1.6]], 0.08, mAir), 'air-receiver', undefined, undefined, undefined, { level: 0, label: 'Başlatma havası hattı (ana makineye)' });
  // sintine & OWS
  pump('bilge-pump', 9.0, 0, -6.6, { mat: mEnv, label: 'Sintine pompası' });
  tankV('ows', 10.6, 0, -7.6, 0.45, 1.8, mEnv, { label: 'OWS 1. kademe' });
  tankV('ows', 11.6, 0, -7.6, 0.35, 1.6, mEnv, { label: 'OWS 2. kademe' });
  P(box(0.5, 0.8, 0.25, mElec), 'ows', 11.1, 1.2, -8.6, { label: '15 ppm yağ içerik ölçer (OCM)' });

  // ───────── ŞAFT HATTI ─────────
  const shaftG = new THREE.Group(); shaftG.position.set(0, ENG_Y, 0); root.add(shaftG);
  const sh = cylX(0.3, XA + 4.5 - 7.6, mShaft); sh.position.set((7.6 + XA + 4.5) / 2, 0, 0);
  sh.userData.part = 'int-shaft'; sh.userData.level = 0; shaftG.add(sh);
  for (const x of [9.2, 11.6]) {
    P(box(0.6, 1.1, 1.2, mGrey), 'int-shaft', x, 0.55, 0, { label: 'Ara şaft yatağı' });
    P(cylX(0.42, 0.5, mGrey), 'int-shaft', x, ENG_Y, 0, { label: 'Ara şaft yatağı' });
  }
  P(box(0.3, 0.4, 0.3, mDark), 'int-shaft', 8.3, ENG_Y + 0.45, 0.2, { label: 'Şaft topraklama düzeneği' });
  P(cylX(0.55, 4.5, mGrey), 'stern-tube', XA + 2.25, ENG_Y, 0, { level: 0 });
  P(cylX(0.7, 0.35, mDark), 'stern-tube', XA + 0.2, ENG_Y, 0, { level: 0, label: 'Baş (fwd) conta' });
  P(cylX(0.7, 0.35, mDark), 'stern-tube', XA + 4.6, ENG_Y, 0, { level: 0, label: 'Kıç (aft) conta' });
  P(box(0.6, 0.8, 0.6, mOil), 'stern-tube', XA - 0.5, 8.0, -1.5, { level: 1, label: 'Kıç tüp yağ yer çekimi tankı' });
  // pervane
  const prop = new THREE.Group(); prop.position.set(XA + 5.6, ENG_Y, 0); root.add(prop);
  const hub = cylX(0.6, 1.0, mBronze); prop.add(hub);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 20), mBronze); cone.rotation.z = -Math.PI / 2; cone.position.x = 0.9; prop.add(cone);
  for (let k = 0; k < 4; k++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 1.3), mBronze);
    const g = new THREE.Group(); g.rotation.x = k * Math.PI / 2; b.position.y = 1.85; b.rotation.y = 0.45; g.add(b); prop.add(g);
  }
  prop.traverse(o => { if (o.isMesh) { o.userData.part = 'propeller'; o.userData.level = 0; } });
  // dümen
  P(box(0.5, 6.5, 3.2, mGrey), 'rudder', XA + 8.2, 1.9, 0, { level: 0 });
  P(cyl(0.28, 10.5, mShaft), 'rudder', XA + 8.2, 10.4, 0, { level: 0, label: 'Dümen rodu (rudder stock)' });
  // dümen dairesi
  const SGY = 15.5;
  plate('steering-gear', XA, XA + 11, SGY, -6, 6, mDeck, 0.12, { level: 3, label: 'Dümen dairesi döşemesi' });
  room('steering-gear', XA, XA + 11, SGY, SGY + 3.5, -6, 6, mWall, { level: 3, label: 'Dümen dairesi' });
  P(cyl(1.0, 1.1, mSteam), 'steering-gear', XA + 8.2, SGY + 0.6, 0, { level: 3, label: 'Döner kanatlı aktüatör' });
  for (const z of [-2.5, 2.5]) {
    P(box(1.4, 0.9, 1.0, mPump), 'steering-gear', XA + 5.5, SGY + 0.45, z, { level: 3, label: z < 0 ? 'No.1 hidrolik güç ünitesi' : 'No.2 hidrolik güç ünitesi' });
    P(cylX(0.25, 0.8, mMotor), 'steering-gear', XA + 5.5, SGY + 1.15, z, { level: 3, label: 'Güç ünitesi motoru' });
    P(tube([[XA + 6.2, SGY + 0.5, z], [XA + 7.2, SGY + 0.4, z * 0.5], [XA + 7.6, SGY + 0.4, z * 0.2]], 0.06, mOil), 'steering-gear', undefined, undefined, undefined, { level: 3 });
  }
  pump('emg-fire-pump', XA + 2.5, SGY, -4.2, { mat: mFire, label: 'Acil yangın pompası' });

  // ───────── ALT PLATFORM ─────────
  room('purifier', -14.5, -8, Y.LP, Y.LP + 3, 5, 10.6, mWall, { label: 'Separatör odası' });
  const purNames = ['No.1 HFO separatör', 'No.2 HFO separatör', 'MGO separatör', 'Ana makine yağ separatörü'];
  purNames.forEach((n, k) => {
    const x = -13.6 + k * 1.5, z = 8.8;
    P(box(1.0, 0.7, 1.0, mGrey), 'purifier', x, Y.LP + 0.35, z, { label: n });
    const bowl = P(cyl(0.38, 0.6, k === 3 ? mOil : mFuel, 20), 'purifier', x, Y.LP + 1.0, z, { label: n });
    P(new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mGrey), 'purifier', x, Y.LP + 1.3, z, { label: n, baseY: Y.LP });
    P(cylZ(0.2, 0.5, mMotor), 'purifier', x, Y.LP + 0.4, z - 0.75, { label: n });
    P(cylX(0.15, 0.9, mSteam), 'purifier', x, Y.LP + 0.5, z + 1.1, { label: n + ' ısıtıcısı' });
    spinners.push(bowl);
  });
  // yakıt besleme modülü
  P(box(3.2, 0.2, 1.8, mSkid), 'fuel-module', -8.6, Y.LP + 0.1, -6.2, { label: 'Yakıt besleme modülü' });
  for (const [dx, n] of [[-1.1, 'Besleme pompası'], [-0.4, 'Besleme pompası (yedek)'], [0.4, 'Devir daim pompası'], [1.1, 'Devir daim pompası (yedek)']]) {
    P(cyl(0.16, 0.35, mFuel), 'fuel-module', -8.6 + dx, Y.LP + 0.38, -6.7, { label: n });
    P(cyl(0.13, 0.45, mMotor), 'fuel-module', -8.6 + dx, Y.LP + 0.78, -6.7, { label: n });
  }
  P(cyl(0.25, 1.2, mFuel), 'fuel-module', -9.9, Y.LP + 0.8, -5.6, { label: 'Karışım (venting) tankı' });
  P(cylX(0.18, 1.4, mSteam), 'fuel-module', -8.4, Y.LP + 0.5, -5.6, { label: 'Son ısıtıcılar (buharlı)' });
  P(cylX(0.18, 1.4, mSteam), 'fuel-module', -8.4, Y.LP + 0.95, -5.6, { label: 'Son ısıtıcılar (buharlı)' });
  P(box(0.3, 0.5, 0.3, mElec), 'fuel-module', -7.2, Y.LP + 0.6, -5.5, { label: 'Viskozimetre' });
  P(cyl(0.18, 0.8, mGrey), 'fuel-module', -7.3, Y.LP + 0.6, -6.9, { label: 'Otomatik yakıt filtresi' });
  P(tube([[-7.0, Y.LP + 0.6, -5.6], [-5.5, Y.LP + 0.6, -4.0], [-3.8, Y.LP + 0.8, -2.0]], 0.06, mFuel), 'fuel-module', undefined, undefined, undefined, { level: 1, label: 'Ana makineye yakıt hattı' });
  // merkezi soğutucular
  for (const [x, n] of [[6.6, 'No.1 merkezi soğutucu'], [8.0, 'No.2 merkezi soğutucu']]) {
    P(box(0.5, 2.2, 1.3, mSea), 'central-cooler', x, Y.LP + 1.1, -8.4, { label: n });
    for (let k = 0; k < 6; k++) P(box(0.52, 0.04, 1.32, mDark), 'central-cooler', x, Y.LP + 0.3 + k * 0.35, -8.4, { label: n });
  }
  // yağ soğutucu ve filtre
  P(cylX(0.35, 2.2, mOil), 'lo-cooler', 7.0, Y.LP + 0.8, -5.6);
  P(cyl(0.3, 1.2, mOil), 'lo-filter', 5.6, Y.LP + 0.6, -6.6);
  // tatlı su pompaları ve ön ısıtıcı
  pump('fw-pump', 10.2, Y.LP, -8.2, { mat: mFW, label: 'LT tatlı su pompası' });
  pump('fw-pump', 11.5, Y.LP, -8.2, { mat: mFW, label: 'HT (ceket suyu) pompası' });
  P(cylX(0.3, 1.6, mSteam), 'fw-pump', 10.8, Y.LP + 0.6, -5.8, { label: 'Ceket suyu ön ısıtıcısı' });
  // FWG
  P(box(1.0, 2.0, 1.0, mFW), 'fwg', 7.4, Y.LP + 1.0, 7.4, { label: 'Evaporatör / kondenser' });
  P(cyl(0.35, 1.4, mFW), 'fwg', 8.4, Y.LP + 0.7, 7.4, { label: 'Ayırıcı' });
  P(cyl(0.12, 0.8, mSea), 'fwg', 7.4, Y.LP + 2.4, 7.4, { label: 'Ejektör' });
  P(box(0.4, 0.5, 0.2, mElec), 'fwg', 6.6, Y.LP + 1.2, 8.0, { label: 'Salinometre paneli' });
  // hidrofor ve kalorifer
  P(cylX(0.6, 2.4, mFW), 'hydrophore', -3.8, Y.LP + 0.8, 8.4, { label: 'Hidrofor tankı' });
  P(cyl(0.55, 1.8, mSteam), 'hydrophore', -1.2, Y.LP + 0.9, 8.4, { label: 'Kalorifer (sıcak su tankı)' });
  // pis su arıtma
  P(box(2.0, 1.8, 1.4, mEnv), 'sewage', 11.2, Y.LP + 0.9, 7.8, { label: 'Pis su arıtma tesisi' });
  P(cyl(0.2, 0.5, mMotor), 'sewage', 10.4, Y.LP + 2.05, 7.8, { label: 'Havalandırma blower\'ı' });

  // ───────── ORTA PLATFORM ─────────
  ['DG 1', 'DG 2', 'DG 3'].forEach((n, k) => {
    const x = -13.4 + k * 2.8, z0 = -9.8;
    P(box(1.6, 0.3, 5.0, mSkid), 'genset', x, Y.MP + 0.15, z0 + 2.5, { label: `${n} – şase` });
    P(box(1.1, 1.4, 2.8, mGen), 'genset', x, Y.MP + 1.0, z0 + 1.6, { label: `${n} – dizel motor` });
    P(box(1.2, 0.35, 2.6, mGrey), 'genset', x, Y.MP + 1.85, z0 + 1.6, { label: `${n} – külbütör kapakları` });
    P(cylX(0.3, 0.6, mSteam), 'genset', x, Y.MP + 2.0, z0 + 0.1, { label: `${n} – turboşarj` });
    P(cylZ(0.7, 1.8, mAlt), 'genset', x, Y.MP + 1.0, z0 + 4.0, { label: `${n} – alternatör` });
    P(tube([[x, Y.MP + 2.3, z0 + 0.1], [x, Y.MP + 3.6, z0 + 0.3], [x + 0.5, 20, -7.5]], 0.15, M('exhG', 0x9b8e86)), 'funnel', undefined, undefined, undefined, { level: 2, label: `${n} – egzoz borusu (bacaya)` });
  });
  // ECR
  room('ecr', -14.5, -8, Y.MP, Y.MP + 3.1, 3.5, 10.6, mGlass, { label: 'Makine kontrol odası' });
  for (let k = 0; k < 6; k++) P(box(0.95, 2.2, 0.6, mElec), 'msb', -14.0 + k * 1.0, Y.MP + 1.1, 10.1, { label: ['DG 1 paneli', 'DG 2 paneli', 'DG 3 paneli', 'Senkronizasyon paneli', '440 V besleme', '220 V besleme'][k] });
  P(box(3.0, 0.9, 0.8, mElec), 'ecr', -11.2, Y.MP + 0.45, 6.0, { label: 'Kontrol konsolu' });
  for (let k = 0; k < 3; k++) { const s = box(0.7, 0.45, 0.04, mScreen); s.rotation.x = -0.3; P(s, 'ecr', -12.2 + k * 1.0, Y.MP + 1.15, 5.75, { label: 'Alarm izleme ekranı (AMS)' }); }
  // atölye
  P(box(2.4, 0.9, 0.6, mGrey), 'workshop', 8.6, Y.MP + 0.45, 9.6, { label: 'Torna tezgâhı' });
  P(cylX(0.22, 0.3, mDark), 'workshop', 7.5, Y.MP + 1.1, 9.6, { label: 'Torna aynası' });
  P(cyl(0.12, 1.8, mGrey), 'workshop', 10.6, Y.MP + 0.9, 9.6, { label: 'Sütunlu matkap' });
  P(box(0.6, 0.3, 0.6, mGrey), 'workshop', 10.6, Y.MP + 1.4, 9.4, { label: 'Sütunlu matkap' });
  P(box(2.0, 0.9, 0.8, M('bench', 0x7a6a50)), 'workshop', 8.8, Y.MP + 0.45, 6.4, { label: 'Tezgâh' });
  P(box(0.6, 0.8, 0.5, mYellow), 'workshop', 11.6, Y.MP + 0.4, 6.4, { label: 'Kaynak makinesi' });
  P(box(0.5, 1.0, 0.5, mGrey), 'workshop', 6.6, Y.MP + 0.5, 6.4, { label: 'Valf taşlama / enjektör test' });
  // soğutma / klima
  for (const x of [7.4, 8.6]) { P(box(0.9, 0.8, 0.7, mPurple), 'ref-plant', x, Y.MP + 0.4, -8.6, { label: 'Kumanya soğutma kompresörü' }); }
  P(cylX(0.25, 1.8, mSea), 'ref-plant', 8.0, Y.MP + 1.1, -8.6, { label: 'Kondenser (deniz suyu)' });
  P(box(2.0, 1.8, 1.2, mPurple), 'ref-plant', 11.0, Y.MP + 0.9, -8.0, { label: 'Klima tesisi (AC plant)' });

  // ───────── ÜST PLATFORM ─────────
  const tankDefs = [
    ['settling-tank', -13.4, 'HFO çökeltme tankı', mFuelTank, 2.0],
    ['service-tank', -11.2, 'No.1 HFO servis tankı', mFuelTank, 2.0],
    ['service-tank', -9.0, 'No.2 HFO servis tankı', mFuelTank, 2.0],
    ['service-tank', -7.1, 'MGO servis tankı', M('mgoTank2', 0xa07a4a, { structural: true, double: true }), 1.4],
  ];
  for (const [part, x, n, m, w] of tankDefs) {
    P(box(w, 4.0, 4.2, m), part, x, Y.UP + 2.0, 8.4, { label: n });
    P(box(0.25, 0.25, 0.4, mFire), 'qcv', x, Y.UP + 0.3, 6.15, { label: 'Hızlı kapama valfi – ' + n });
  }
  for (const [x, n] of [[-5.2, 'Silindir yağı depolama'], [-4.0, 'Silindir yağı depolama (farklı BN)']]) tankV('cyl-oil-tank', x, Y.UP, 9.4, 0.45, 1.8, mOil, { label: n });
  P(box(0.7, 1.0, 0.7, mOil), 'cyl-oil-tank', -4.6, Y.UP + 0.5, 7.8, { label: 'Silindir yağı ölçüm tankı' });
  // genleşme tankı
  P(box(1.6, 1.0, 1.0, mFW), 'expansion-tank', -12.0, Y.UP + 3.2, -8.5, { label: 'Ceket suyu genleşme tankı' });
  for (const dx of [-0.6, 0.6]) P(box(0.08, 2.7, 0.08, mGrey), 'expansion-tank', -12.0 + dx, Y.UP + 1.35, -8.5);
  // kazan
  P(cyl(1.35, 4.4, mSteam, 32), 'aux-boiler', 9.3, Y.UP + 2.2, 8.2, { label: 'Yardımcı kazan' });
  P(box(0.9, 0.9, 0.9, mGrey), 'aux-boiler', 9.3, Y.UP + 0.9, 6.4, { label: 'Brülör ve fan' });
  P(cyl(0.05, 0.6, mGlass), 'aux-boiler', 8.0, Y.UP + 3.0, 7.6, { label: 'Su seviye göstergesi' });
  P(tube([[9.3, Y.UP + 4.4, 8.2], [8.5, 18.5, 5.5], [7.2, 24, 4.5]], 0.35, M('boilerFlue', 0x9b8e86)), 'aux-boiler', undefined, undefined, undefined, { level: 3, label: 'Kazan bacası' });
  P(box(1.4, 1.0, 1.0, mSteam), 'hotwell', 6.3, Y.UP + 0.5, 9.6, { label: 'Sıcak kuyu (kaskad tankı)' });
  pump('hotwell', 6.0, Y.UP, 7.8, { s: 0.7, mat: mSteam, label: 'Kazan besleme pompası' });
  // incinerator
  P(cyl(0.9, 2.2, M('inc', 0x7e6b5e), 28), 'incinerator', 10.6, Y.UP + 1.1, -7.6, { label: 'Yakma fırını' });
  P(box(1.0, 1.2, 1.0, mFuel), 'incinerator', 9.0, Y.UP + 0.6, -8.4, { label: 'Sludge servis tankı' });
  // acil kompresör
  P(box(1.0, 0.7, 0.8, mAir), 'emg-compressor', 6.6, Y.UP + 0.35, -8.6, { label: 'Acil hava kompresörü (dizel)' });
  P(cyl(0.3, 1.0, M('airRec', 0x5aaed4)), 'emg-compressor', 7.6, Y.UP + 0.5, -8.6, { label: 'Acil hava tüpü' });
  // köprü vinç
  for (const z of [OPEN.z0 + 0.1, OPEN.z1 - 0.1]) P(box(10.5, 0.3, 0.25, mYellow), 'er-crane', 0, 17.5, z, { label: 'Vinç rayı' });
  P(box(0.5, 0.45, OPEN.z1 - OPEN.z0, mYellow), 'er-crane', -1.0, 17.2, (OPEN.z0 + OPEN.z1) / 2, { label: 'Vinç köprüsü' });
  P(box(0.6, 0.6, 0.6, mDark), 'er-crane', -1.0, 16.7, 0.6, { label: 'Vinç arabası ve zincirli vinç' });
  P(cyl(0.02, 3.5, mDark, 6), 'er-crane', -1.0, 14.6, 0.6, { label: 'Kaldırma zinciri' });
  // havalandırma fanları
  for (const z of [-6.5, 7.5]) {
    P(cyl(0.7, 1.2, mGrey), 'er-fan', -1.5, 19.0, z, { label: 'Makine dairesi besleme fanı' });
    P(box(1.0, 4.5, 1.0, mWall), 'er-fan', -1.5, 16.2, z, { label: 'Havalandırma kanalı' });
  }
  // acil kaçış tüneli
  P(box(1.3, 20, 1.3, mWall), 'escape-trunk', XA - 1.0, 10, -9.6, { noLevel: true });
  // su sisi nozulları
  for (let k = 0; k < 3; k++) {
    P(cylX(0.04, 2.0, mFire, 8), 'water-mist', -13.4 + k * 2.8, Y.MP + 3.2, -7.8, { label: 'Su sisi hattı – jeneratör' });
    for (const dz of [-1, 0, 1]) P(cyl(0.08, 0.1, mFire, 8), 'water-mist', -13.4 + k * 2.8, Y.MP + 3.1, -7.8 + dz, { label: 'Su sisi nozulu' });
  }
  for (let k = 0; k < 4; k++) P(cyl(0.08, 0.1, mFire, 8), 'water-mist', -13.6 + k * 1.5, Y.LP + 2.7, 8.8, { label: 'Su sisi nozulu – separatör' });
  P(cyl(0.08, 0.1, mFire, 8), 'water-mist', 9.3, Y.UP + 4.0, 6.4, { label: 'Su sisi nozulu – kazan önü' });

  // ───────── EGZOZ / BACA / GÜVERTE ─────────
  P(tube([[4.75, ENG_Y + 11.6, 3.1], [4.9, 16, 3.0], [5.5, 20.8, 2.6]], 0.45, M('exhME', 0x8c7a6b)), 'funnel', undefined, undefined, undefined, { level: 3, label: 'Ana makine egzoz borusu' });
  P(box(2.6, 2.2, 2.6, mSteam), 'economizer', 5.5, 22.0, 2.6, { level: 4 });
  for (let k = 0; k < 5; k++) P(box(2.62, 0.05, 2.62, mDark), 'economizer', 5.5, 21.2 + k * 0.4, 2.6, { level: 4 });
  P(cyl(1.0, 3.8, mEnv, 28), 'scrubber', 5.5, 25.2, 2.6, { level: 4 });
  P(cyl(0.45, 3.0, M('exhME', 0x8c7a6b)), 'funnel', 5.5, 28.6, 2.6, { level: 4, label: 'Egzoz çıkışı' });
  room('funnel', 2.2, 9.0, Y.DK, 30.5, -1.5, 6.8, mFunnel, { level: 4, label: 'Baca' });
  // ana güverte parçası + acil jeneratör + CO2 odası
  plate('hull', XF, -2.0, Y.DK, -10.9, -4.2, mDeck, 0.12, { level: 4, label: 'Ana güverte' });
  room('emg-gen', -14.5, -9.5, Y.DK, Y.DK + 3, -10.5, -4.8, mWall, { label: 'Acil jeneratör odası' });
  P(box(1.0, 1.2, 2.2, mGen), 'emg-gen', -12.6, Y.DK + 0.7, -8.4, { label: 'Acil jeneratör (dizel)' });
  P(cylZ(0.5, 1.0, mAlt), 'emg-gen', -12.6, Y.DK + 0.6, -6.8, { label: 'Acil alternatör' });
  P(box(2.0, 2.0, 0.5, mElec), 'emg-gen', -10.6, Y.DK + 1.0, -10.1, { label: 'Acil pano (ESB)' });
  P(box(0.8, 1.0, 0.8, mFuel), 'emg-gen', -13.9, Y.DK + 1.8, -9.9, { label: 'Acil jeneratör yakıt tankı' });
  room('co2-room', -8.5, -3.0, Y.DK, Y.DK + 3, -10.5, -4.8, mWall, { label: 'CO₂ odası' });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) P(cyl(0.14, 1.5, mFire, 12), 'co2-room', -8.0 + i * 0.8, Y.DK + 0.75, -10.0 + j * 0.45, { label: 'CO₂ tüpü' });
  P(box(1.2, 1.6, 0.3, mElec), 'co2-room', -4.0, Y.DK + 1.2, -5.0, { label: 'Serbest bırakma dolabı (alarm)' });
  P(cylX(0.08, 7, mFire), 'co2-room', -6.0, 19.6, -5.5, { label: 'CO₂ dağıtım hattı' });

  // ───────── BORU HATLARI (renk kodlu) VE KABLO KANALLARI ─────────
  {
    const pipeDefs = [ // [ad, renk, yarıçap]
      ['Deniz suyu hattı', 0x2f9e5f, 0.16], ['Tatlı su hattı', 0x3c7fd0, 0.09], ['Yakıt hattı', 0x7a4b2a, 0.07],
      ['Yağlama yağı hattı', 0xd6b300, 0.07], ['Buhar hattı (yalıtımlı)', 0xc8ccd0, 0.1], ['Basınçlı hava hattı', 0x7fc6e8, 0.06], ['Yangın hattı', 0xd04545, 0.1],
    ];
    const mHang = M('hanger', 0x6d7680, { metal: 0.6 });
    const levels = [[Y.LP, 0], [Y.MP, 1], [Y.UP, 2]];
    for (const [ceil, lvl] of levels) {
      const yTop = ceil - 0.35;
      pipeDefs.forEach(([ad, col, r], k) => {
        const z = -10.45 + k * 0.36, y = yTop - (k % 2) * 0.22;
        const g = D.pipeGeo([[XF + 0.6, y, z], [XA - 0.6, y, z]], r, { flanges: 'all', flangeCount: 8 });
        P(new THREE.Mesh(g, M('pipe' + k, col, { metal: 0.35, rough: 0.5 })), 'piping', undefined, undefined, undefined, { level: lvl, label: ad });
      });
      // askılar
      const hang = [];
      for (let x = XF + 1.5; x < XA - 0.5; x += 3) hang.push({ p: [x, yTop - 0.11, -9.4], size: [0.08, 0.5, 2.6] });
      P(new THREE.Mesh(D.ribsGeo(hang), mHang), 'piping', undefined, undefined, undefined, { level: lvl, label: 'Boru askıları' });
      // kablo kanalı (sancak tarafı tavan)
      const tr = [];
      for (const z of [9.6, 10.2]) tr.push({ p: [(XF + XA) / 2, yTop + 0.05, z], size: [XA - XF - 1.2, 0.1, 0.03] });
      for (let x = XF + 1; x < XA - 0.6; x += 0.5) tr.push({ p: [x, yTop + 0.0, 9.9], size: [0.03, 0.02, 0.6] });
      P(new THREE.Mesh(D.ribsGeo(tr), M('tray', 0x9aa3ab, { metal: 0.6 })), 'cable-tray', undefined, undefined, undefined, { level: lvl });
      const cab = [];
      for (let k = 0; k < 6; k++) cab.push([[XF + 0.8, yTop + 0.04, 9.7 + k * 0.08], [XA - 0.8, yTop + 0.04, 9.7 + k * 0.08]]);
      P(new THREE.Mesh(D.mergeAll(cab.map(c => D.pipeGeo(c, 0.025, { flanges: [] }))), M('cable', 0x1c1c1c, { rough: 0.8 })), 'cable-tray', undefined, undefined, undefined, { level: lvl, label: 'Güç ve kontrol kabloları' });
    }
    // dikey inişler: deniz suyu ana hattından pompalara ve soğutuculara
    const mSW = M('pipe0', 0x2f9e5f);
    P(new THREE.Mesh(D.pipeGeo([[-10.5, Y.LP - 0.35, -10.45], [-10.5, 1.6, -10.45], [-10.5, 1.6, -9.2]], 0.16, { flanges: 'all' }), mSW), 'piping', undefined, undefined, undefined, { level: 0, label: 'Deniz suyu ana hattı (pompa çıkışı)' });
    P(new THREE.Mesh(D.pipeGeo([[7.3, Y.LP - 0.35, -10.45], [7.3, Y.LP + 0.9, -10.45], [7.3, Y.LP + 0.9, -9.1]], 0.16, { flanges: 'all' }), mSW), 'piping', undefined, undefined, undefined, { level: 0, label: 'Merkezi soğutucu deniz suyu girişi' });
    P(new THREE.Mesh(D.pipeGeo([[-13.4, Y.UP - 0.35, -9.73], [-13.4, Y.UP - 0.35, 6.3], [-13.4, Y.UP + 0.5, 6.3]], 0.07, { flanges: 'ends' }), M('pipe2', 0x7a4b2a)), 'piping', undefined, undefined, undefined, { level: 2, label: 'Yakıt transfer hattı (çökeltme tankına)' });
    P(new THREE.Mesh(D.pipeGeo([[9.3, Y.UP + 4.4, 8.2], [9.3, Y.UP + 5.2, 8.2], [9.3, Y.UP + 5.2, -9.0], [9.3, Y.UP - 0.35, -9.0]], 0.1, { flanges: 'all' }), M('pipe4', 0xc8ccd0)), 'piping', undefined, undefined, undefined, { level: 3, label: 'Ana buhar hattı (kazandan)' });
  }

  // ───────── YAĞCI / MAKİNİST DONANIMLARI ─────────
  {
    const G = THREE;
    const ni = (g) => (g.index ? g.toNonIndexed() : g);
    const tr = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g = ni(g); g.applyMatrix4(new G.Matrix4().makeRotationFromEuler(new G.Euler(rx, ry, rz))); g.translate(x, y, z); return g; };
    const mk = (geos, key, color, opt) => new G.Mesh(D.mergeAll(geos), M(key, color, opt));
    const PL = (geos, key, color, opt, part, label) => {
      const groups = {};
      for (const g of geos) { g.computeBoundingBox(); const L = levelOf((g.boundingBox.min.y + g.boundingBox.max.y) / 2); (groups[L] ||= []).push(g); }
      for (const L in groups) P(mk(groups[L], key, color, opt), part, undefined, undefined, undefined, { level: +L, label });
    };
    // sondaj boruları
    const sp = [], spCap = [];
    for (const [x, z, h] of [[-12.6, -4.5, 0.9], [-12.6, 4.5, 0.9], [-5.5, 7.9, 0.9], [-4.4, 1.9, 0.9], [6.5, 5.9, 0.9], [9.5, -5.4, 0.9]]) {
      sp.push(tr(new G.CylinderGeometry(0.035, 0.035, h, 12), x, h / 2, z));
      spCap.push(tr(new G.CylinderGeometry(0.05, 0.05, 0.06, 12), x, h + 0.03, z), tr(new G.BoxGeometry(0.03, 0.03, 0.12), x, h + 0.07, z));
      spCap.push(tr(new G.CylinderGeometry(0.015, 0.015, 0.08, 8), x + 0.05, h - 0.18, z, 0, 0, Math.PI / 2));
    }
    P(mk(sp, 'spPipe', 0x6d7680, { metal: 0.6 }), 'sounding-pipe', undefined, undefined, undefined, { level: 0, label: 'Sondaj borusu' });
    P(mk(spCap, 'spCap', 0xc9a227, { metal: 0.8, rough: 0.3 }), 'sounding-pipe', undefined, undefined, undefined, { level: 0, label: 'Kendiliğinden kapanan kapak ve kontrol musluğu' });
    // seviye camları
    const gg = [], ggV = [];
    for (const x of [-13.4, -11.2, -9.0, -7.1]) {
      gg.push(tr(new G.BoxGeometry(0.05, 3.2, 0.03), x + 0.55, Y.UP + 2.0, 6.27));
      for (const y of [Y.UP + 0.35, Y.UP + 3.65]) ggV.push(tr(new G.BoxGeometry(0.1, 0.1, 0.08), x + 0.55, y, 6.26), tr(new G.BoxGeometry(0.14, 0.02, 0.02), x + 0.55, y, 6.2));
    }
    gg.push(tr(new G.BoxGeometry(0.04, 0.7, 0.03), -11.4, Y.UP + 3.2, -7.98));
    P(mk(gg, 'glass', 0x9fd4ff, { transparent: true, opacity: 0.55, metal: 0.1, rough: 0.1 }), 'gauge-glass', undefined, undefined, undefined, { level: 3, label: 'Düz camlı seviye göstergesi' });
    P(mk(ggV, 'ggValve', 0xd04545, { metal: 0.4 }), 'gauge-glass', undefined, undefined, undefined, { level: 3, label: 'Kendiliğinden kapanan gösterge vanası' });
    // manometre / termometre
    const gface = [], grim = [];
    const gauge = (x, y, z, ry = 0) => {
      gface.push(tr(new G.CylinderGeometry(0.065, 0.065, 0.012, 20), x, y, z, Math.PI / 2, ry));
      grim.push(tr(new G.TorusGeometry(0.067, 0.012, 6, 20), x, y, z, 0, ry), tr(new G.CylinderGeometry(0.012, 0.012, 0.12, 8), x, y - 0.1, z - Math.cos(ry) * 0.0, 0, 0, 0));
    };
    for (let k = 0; k < 3; k++) gauge(-12 + k * 1.4, 0.95, -7.68);
    gauge(-6.6, 0.95, -7.68); gauge(-5.2, 0.95, -7.68);
    gauge(1.0, 0.95, -5.08); gauge(2.4, 0.95, -5.08);
    gauge(-12.5, 1.15, 7.42); gauge(-10.6, 1.15, 7.42);
    gauge(10.2, Y.LP + 0.95, -7.88); gauge(11.5, Y.LP + 0.95, -7.88);
    for (const x of [-9.2, -8.6, -8.0]) gauge(x, Y.LP + 1.25, -5.27);
    for (const x of [6.6, 8.0]) { gauge(x - 0.1, Y.LP + 2.35, -7.72); gauge(x + 0.1, Y.LP + 2.35, -7.72); }
    gauge(10.56, 2.4, 8.6, Math.PI / 2); gauge(10.56, 2.4, 6.9, Math.PI / 2);
    gauge(9.3, Y.UP + 3.6, 6.83); gauge(-11.2, Y.MP + 1.6, -5.6);
    PL(gface, 'gFace', 0xf2f2f2, { rough: 0.3 }, 'gauges', 'Gösterge kadranı');
    PL(grim, 'gRim', 0x2a2f35, { metal: 0.6 }, 'gauges', 'Manometre / termometre');
    // el çarklı vanalar
    const vb = [], vw = [];
    const valve = (x, y, z, axis = 'y') => {
      const rot = axis === 'y' ? [0, 0, 0] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2];
      const b = new G.SphereGeometry(0.075, 12, 8); vb.push(tr(b, x, y, z));
      const bonnet = new G.CylinderGeometry(0.03, 0.04, 0.16, 10); bonnet.translate(0, 0.12, 0); vb.push(tr(bonnet, x, y, z, ...rot));
      const wheel = new G.TorusGeometry(0.085, 0.012, 6, 18); wheel.rotateX(Math.PI / 2); wheel.translate(0, 0.21, 0); vw.push(tr(wheel, x, y, z, ...rot));
      for (let k = 0; k < 3; k++) { const sp2 = new G.BoxGeometry(0.17, 0.012, 0.012); sp2.rotateY(k * Math.PI / 3); sp2.translate(0, 0.21, 0); vw.push(tr(sp2, x, y, z, ...rot)); }
    };
    for (let k = 0; k < 3; k++) valve(-12 + k * 1.4, 0.45, -8.75);
    valve(-6.6, 0.45, -8.75); valve(-5.2, 0.45, -8.75);
    valve(-5.9, 2.6, -9.55); valve(11.2, 3.35, 8.6); valve(11.2, 3.35, 6.9);
    valve(-12.5, 0.6, 6.4); valve(-10.6, 0.6, 6.4); valve(1.7, 0.42, -4.6);
    valve(-10.5, 1.6, -9.75, 'z'); valve(7.3, Y.LP + 0.9, -9.75, 'z');
    for (const x of [-13.4, -11.2, -9.0, -7.1]) valve(x - 0.4, Y.UP + 0.3, 6.15);
    PL(vb, 'vBody', 0x4a525a, { metal: 0.6 }, 'valves', 'Vana gövdesi');
    PL(vw, 'vWheel', 0xd04545, { metal: 0.4 }, 'valves', 'Vana çarkı');
    // numune muslukları
    const sc = [];
    for (const [x, y, z] of [[-9.1, Y.LP + 0.75, 8.33], [1.7, 0.9, -5.08], [-7.0, Y.LP + 0.35, -5.42], [7.4, Y.LP + 0.4, 6.88], [6.3, Y.UP + 0.2, 9.08], [6.6, Y.LP + 0.4, -7.72], [12.5, 7.6, -1.18]]) {
      sc.push(tr(new G.CylinderGeometry(0.015, 0.015, 0.12, 8), x, y, z, Math.PI / 2), tr(new G.BoxGeometry(0.08, 0.015, 0.02), x + 0.03, y + 0.03, z + 0.05));
    }
    PL(sc, 'sample', 0xc9a227, { metal: 0.8 }, 'sample-cock', 'Numune musluğu');
    // damlama tavaları
    const tray = (x0, x1, z0, z1, y) => { const r = []; const w = x1 - x0, d = z1 - z0, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2; r.push({ p: [xc, y, zc], size: [w, 0.015, d] }, { p: [xc, y + 0.04, z0], size: [w, 0.08, 0.015] }, { p: [xc, y + 0.04, z1], size: [w, 0.08, 0.015] }, { p: [x0, y + 0.04, zc], size: [0.015, 0.08, d] }, { p: [x1, y + 0.04, zc], size: [0.015, 0.08, d] }); return r; };
    const trayGeos = [tray(-14.3, -8.6, 7.9, 9.8, Y.LP + 0.01), tray(-10.3, -6.9, -7.2, -5.2, Y.LP + 0.01), tray(0.4, 3.0, -6.0, -4.8, 0.01)];
    for (let k = 0; k < 3; k++) trayGeos.push(tray(-13.4 + k * 2.8 - 0.9, -13.4 + k * 2.8 + 0.9, -10.1, -4.6, Y.MP + 0.01));
    for (let i = 0; i < trayGeos.length; i++) trayGeos[i] = D.ribsGeo(trayGeos[i]);
    PL(trayGeos, 'tray', 0x8a7a3a, { metal: 0.4 }, 'drip-tray', 'Damlama tavası');
    // yangın söndürücüler ve EEBD
    const ext = [], extH = [];
    const extg = (x, y, z, big = false) => {
      const r = big ? 0.22 : 0.09, h = big ? 0.85 : 0.5;
      ext.push(tr(new G.CylinderGeometry(r, r, h, 16), x, y + h / 2 + (big ? 0.12 : 0), z));
      extH.push(tr(new G.CylinderGeometry(r * 0.35, r * 0.35, 0.08, 8), x, y + h + (big ? 0.12 : 0) + 0.04, z), tr(new G.TorusGeometry(r * 0.8, 0.012, 6, 14), x + r, y + h * 0.6, z, 0, Math.PI / 2));
      if (big) for (const s2 of [-1, 1]) extH.push(tr(new G.CylinderGeometry(0.12, 0.12, 0.05, 14), x, y + 0.12, z + s2 * 0.25, Math.PI / 2));
    };
    for (const [x, y, z] of [[-3.6, 0, -3.3], [5.6, 0, 5.9], [-5.6, Y.LP, -3.4], [4.6, Y.LP, 4.7], [-3.6, Y.MP, -3.3], [4.8, Y.MP, 4.9], [-4.6, Y.UP, -3.3], [5.2, Y.UP, 4.9]]) extg(x, y, z);
    extg(-5.8, Y.MP, -3.6, true);
    PL(ext, 'ext', 0xd02020, { rough: 0.35 }, 'extinguisher', 'Yangın söndürücü');
    PL(extH, 'extH', 0x1a1a1a, {}, 'extinguisher', 'Söndürücü başlığı / hortum / tekerlek');
    const eb = [];
    for (const y of [0, Y.LP, Y.MP, Y.UP]) eb.push(tr(new G.BoxGeometry(0.35, 0.45, 0.16), -6.8, y + 1.3, -10.85));
    PL(eb, 'eebd', 0xf07a10, { rough: 0.5 }, 'eebd', 'EEBD kutusu');
    // merdivenler (tank top → alt → orta → üst platform)
    const stairGeos = [];
    const stair = (xa, ya, xb, yb, z0, z1) => {
      const st = [];
      const len = Math.hypot(xb - xa, yb - ya), ang = Math.atan2(yb - ya, xb - xa);
      for (const z of [z0, z1]) { const b = new G.BoxGeometry(len, 0.18, 0.04); b.rotateZ(ang); b.translate((xa + xb) / 2, (ya + yb) / 2, z); st.push(b); }
      const n = Math.round((yb - ya) / 0.24);
      for (let k = 1; k < n; k++) { const t = k / n; const b = new G.BoxGeometry(0.2, 0.025, z1 - z0); b.translate(xa + (xb - xa) * t, ya + (yb - ya) * t, (z0 + z1) / 2); st.push(b); }
      st.push(D.railingGeo([[xa, ya, z1 + 0.03], [xb, yb, z1 + 0.03]], 0.9, { r: 0.018, post: 1.0 }));
      st.push(D.railingGeo([[xa, ya, z0 - 0.03], [xb, yb, z0 - 0.03]], 0.9, { r: 0.018, post: 1.0 }));
      stairGeos.push(D.mergeAll(st));
    };
    stair(4.3, 0, 6.9, Y.LP, 4.75, 5.45);
    stair(6.9, Y.LP, 4.3, Y.MP, 5.6, 6.3);
    stair(4.3, Y.MP, 6.9, Y.UP, 4.75, 5.45);
    PL(stairGeos, 'stair', 0xe0b020, { metal: 0.4 }, 'stairs', 'Merdiven');
  }

  // ───────── pickables ─────────
  const pickables = [];
  root.traverse(o => { if (o.isMesh && o.userData.part && !o.userData.noPick) pickables.push(o); });

  let explodeF = 0;
  function setExplode(f) {
    explodeF = f;
    for (const it of items) {
      it.obj.position.copy(it.base);
      if (it.level !== undefined) it.obj.position.y += it.level * 3.2 * f;
    }
    prop.position.y = ENG_Y; shaftG.position.y = ENG_Y;
  }
  function setXray(v) {
    for (const m of Object.values(mats)) {
      const u = m.userData;
      if (!u.structural) continue;
      m.transparent = v || u.baseTransparent;
      m.opacity = v ? Math.min(0.1, u.baseOpacity) : u.baseOpacity;
      m.depthWrite = !m.transparent;
      m.needsUpdate = true;
    }
  }
  const DEG = Math.PI / 180;
  function update(theta, dt) {
    engine.update(theta, dt);
    prop.rotation.x = theta * DEG;
    sh.rotation.x = theta * DEG;
    for (const s of spinners) s.rotation.y += dt * 25;
  }
  return { root, pickables, update, setExplode, setXray };
}
