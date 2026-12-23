// Yat ve tekne motoru modelleri (şematik). Birim: metre.
// Dıştan takma: +X tekne (pruva) tarafı, pervane −X'te. İçten takma: −X pruva, +X kıç (ayna).
import * as THREE from '../vendor/three/three.module.min.js';
import { kit, engineCore, propeller, wrap } from './marine.js';

const DEG = Math.PI / 180;
const closedTube = (K, pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), true), 60, r, 6, true), m);

function hullBox(K, { x0, x1, bottomY, halfW, topY, transom = true, label = 'Tekne kesiti' }) {
  const m = K.M('hull', 0xd8dde2, { structural: true, double: true, transparent: true, opacity: 0.22, rough: 0.7 });
  K.add(K.box(x1 - x0, 0.03, halfW * 2, m), 'hull', [0, -0.3, 0], { at: [(x0 + x1) / 2, bottomY, 0], label: 'Tekne dibi' });
  K.add(K.box(x1 - x0, topY - bottomY, 0.03, m), 'hull', [0, 0, -0.3], { at: [(x0 + x1) / 2, (topY + bottomY) / 2, -halfW], label: 'İskele bordası' });
  if (transom) K.add(K.box(0.04, topY - bottomY, halfW * 2, m), 'hull', [0.3, 0, 0], { at: [x1, (topY + bottomY) / 2, 0], label: 'Ayna (transom)' });
  return m;
}

// ═════════════════════════════════════════════════════════════
// DIŞTAN TAKMA (2T / 4T)
// ═════════════════════════════════════════════════════════════
export function buildOutboard(four) {
  const K = kit();
  const mAlu = K.M('alu', 0x2b2f33, { structural: true, double: true, metal: 0.5, rough: 0.45 });
  const mAluL = K.M('aluL', 0x3a4046, { structural: true, double: true, metal: 0.5, rough: 0.45 });
  const mCowl = K.M('cowl', 0x1d2228, { structural: true, double: true, transparent: true, opacity: 0.28, rough: 0.3 });
  const mSteel = K.M('steel', 0xb9c0c7, { metal: 0.8, rough: 0.25 });
  const mBright = K.M('bright', 0xdfe5ea, { metal: 0.9, rough: 0.2 });
  const mGear = K.M('gear', 0xc9b27a, { metal: 0.8, rough: 0.3 });
  const mProp = K.M('prop', 0xc7ccd1, { metal: 0.95, rough: 0.15 });
  const mWater = K.M('water', 0x3c8fd0);
  const mOil = K.M('oil', 0xd6b300);
  const mFuel = K.M('fuel', 0x8a5a32);
  const mDark = K.M('dark', 0x2a2f35, { rough: 0.6 });
  const mRubber = K.M('rubber', 0x111111, { rough: 0.9 });
  const mAnode = K.M('anode', 0x9aa0a6, { metal: 0.3, rough: 0.8 });
  const mElec = K.M('elec', 0x2d4b66);

  // motor çekirdeği: krank dikey, silindirler arkaya (−X)
  const EY = 1.32, EX = 0.02;
  const eg = new THREE.Group(); eg.rotation.z = Math.PI / 2; eg.position.set(EX, EY, 0); K.root.add(eg);
  const core = engineCore(K, {
    parent: eg, n: 3, bore: 0.085, stroke: 0.08, pitch: 0.105, four, diesel: false, sump: false, stator: true, ports: !four,
    phases: four ? [0, 240, 480] : [0, 240, 120], colors: { block: 0x5b636b, head: 0x6d757d, cover: 0x2a2a2a },
  });
  // kaput
  K.add(K.box(0.6, 0.7, 0.4, mCowl), 'cowling', [0, 0.6, 0], { at: [-0.1, 1.37, 0], label: 'Kaput (üst)' });
  K.add(K.box(0.64, 0.12, 0.42, K.M('cowlLow', 0x1d2228, { structural: true, double: true })), 'cowling', [0, 0.2, 0], { at: [-0.1, 0.99, 0], label: 'Alt kaput' });

  // orta gövde, tahrik mili, su pompası
  K.add(K.box(0.22, 0.5, 0.18, mAluL), 'midsection', [0, 0, 0], { at: [0.01, 0.72, 0] });
  if (four) K.add(K.box(0.18, 0.14, 0.15, K.M('pan', 0x8a7a2a, { structural: true, double: true })), 'oil-sump', [0.25, 0, 0], { at: [0.01, 0.88, 0], label: 'Yağ karteri (orta gövdede)' });
  const ds = K.add(K.cyl(0.011, 1.0, mSteel, 10), 'driveshaft', [0, 0, 0.35], { at: [EX, 0.67, 0], anim: true });
  K.add(K.cyl(0.006, 0.55, mWater, 6), 'midsection', [0, 0, 0], { at: [0.08, 0.72, 0], label: 'Su borusu' });
  K.add(K.ringY(0.03, 0.055, 0.045, K.M('pumpH', 0x4a5560, { structural: true, double: true })), 'water-pump-ob', [0, 0, 0.3], { at: [EX, 0.47, 0], label: 'Su pompası gövdesi' });
  const imp = new THREE.Group();
  for (let k = 0; k < 6; k++) { const b = K.box(0.035, 0.035, 0.006, K.M('imp', 0x111111, { rough: 0.9 })); b.position.x = 0.03; const h = new THREE.Group(); h.rotation.y = k * Math.PI / 3; h.add(b); imp.add(h); }
  const impIt = K.add(imp, 'water-pump-ob', [0, 0, 0.3], { at: [EX, 0.47, 0], anim: true, label: 'Kauçuk impeller' });

  // alt ünite
  const torp = K.lathe([[0, -0.22], [0.04, -0.2], [0.058, -0.1], [0.062, 0.1], [0.045, 0.19], [0, 0.22]], mAlu, 24);
  torp.geometry.rotateZ(Math.PI / 2);
  K.add(torp, 'gearcase', [0, -0.25, 0], { at: [-0.02, 0.16, 0], label: 'Alt ünite gövdesi (dişli yağı dolu)' });
  K.add(K.box(0.14, 0.28, 0.06, mAlu), 'gearcase', [0, -0.25, 0], { at: [0.03, 0.34, 0], label: 'Alt ünite gövdesi' });
  K.add(K.box(0.41, 0.01, 0.26, mAluL), 'av-plate', [0, -0.15, 0], { at: [-0.065, 0.47, 0], label: 'Kavitasyon (anti-ventilasyon) plakası' });
  K.add(K.box(0.12, 0.1, 0.012, mAlu), 'av-plate', [0, -0.35, 0], { at: [0.05, 0.06, 0], label: 'Skeg' });
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) K.add(K.box(0.008, 0.035, 0.002, mDark), 'water-intake', [0, -0.25, 0], { at: [0.0 + k * 0.022, 0.3, s * 0.031] });
  K.add(K.box(0.05, 0.012, 0.04, mAnode), 'anode', [0, -0.15, 0], { at: [-0.18, 0.457, 0], label: 'Trim tab anodu' });
  K.add(K.box(0.06, 0.02, 0.03, mAnode), 'anode', [0, -0.25, 0], { at: [0.1, 0.43, 0], label: 'Anot' });
  // dişliler
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.025, 14), mGear); pin.rotation.x = Math.PI;
  const pinIt = K.add(pin, 'gears', [0, -0.6, 0.2], { at: [EX, 0.205, 0], anim: true, label: 'Pinyon dişli' });
  const fwd = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.022, 18), mGear); fwd.geometry.rotateZ(-Math.PI / 2);
  const fwdIt = K.add(fwd, 'gears', [0.12, -0.6, 0.2], { at: [EX + 0.04, 0.16, 0], anim: true, label: 'İleri dişlisi' });
  const rev = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.022, 18), mGear); rev.geometry.rotateZ(Math.PI / 2);
  const revIt = K.add(rev, 'gears', [-0.12, -0.6, 0.2], { at: [EX - 0.04, 0.16, 0], anim: true, label: 'Geri dişlisi' });
  K.add(K.cylX(0.016, 0.03, K.M('clutch', 0xd04545, { metal: 0.6 })), 'dog-clutch', [0, -0.6, 0.35], { at: [EX + 0.012, 0.16, 0], label: 'Köpek kavrama (ileri viteste)' });
  K.add(K.cyl(0.004, 0.8, mSteel, 6), 'dog-clutch', [0, -0.3, 0.35], { at: [-0.04, 0.58, 0], label: 'Vites mili' });
  const ps = K.add(K.cylX(0.011, 0.4, mSteel, 10), 'prop-shaft', [0, -0.6, 0.35], { at: [-0.1, 0.16, 0], anim: true });
  const prop = propeller(K, { r: 0.17, hubR: 0.035, blades: 3, mat: mProp, at: [-0.29, 0.16, 0], ex: [-0.4, -0.3, 0], dir: 1 });
  K.add(K.ringX(0.018, 0.026, 0.02, mDark), 'exhaust-ob', [-0.45, -0.3, 0], { at: [-0.345, 0.16, 0], label: 'Göbekten egzoz çıkışı' });

  // ayna, braket, trim
  hullBox(K, { x0: 0.25, x1: 1.4, bottomY: 0.55, halfW: 0.55, topY: 1.25, transom: false });
  K.add(K.box(0.05, 0.7, 1.1, K.M('hull', 0xd8dde2, { structural: true, double: true, transparent: true, opacity: 0.22 })), 'hull', [0.3, 0, 0], { at: [0.25, 0.9, 0], label: 'Ayna (transom)' });
  for (const s of [-1, 1]) K.add(K.box(0.06, 0.24, 0.03, mAlu), 'clamp', [0.15, 0, 0], { at: [0.2, 1.1, s * 0.1], label: 'Ayna braketi (clamp bracket)' });
  K.add(K.cyl(0.02, 0.32, mAluL), 'clamp', [0.1, 0, 0], { at: [0.135, 0.92, 0], label: 'Döner braket / direksiyon tüpü' });
  K.add(K.cylX(0.012, 0.24, mSteel), 'clamp', [0.15, 0, 0], { at: [0.2, 1.17, 0], label: 'Tilt pimi' });
  K.add(K.cyl(0.022, 0.2, K.M('trimC', 0x9aa79c, { metal: 0.6 })), 'trim-tilt', [0.2, 0, 0], { at: [0.19, 0.84, 0.05], rot: [0, 0, 0.35], label: 'Trim / tilt silindiri' });
  K.add(K.cyl(0.022, 0.2, K.M('trimC', 0x9aa79c)), 'trim-tilt', [0.2, 0, 0], { at: [0.19, 0.84, -0.05], rot: [0, 0, 0.35], label: 'Trim / tilt silindiri' });
  K.add(K.cyl(0.025, 0.08, K.M('trimM', 0x356f9e)), 'trim-tilt', [0.2, 0, 0], { at: [0.2, 0.7, 0], label: 'Trim motoru ve pompası' });
  // kontrol suyu (tell-tale)
  K.add(K.cylZ(0.006, 0.03, mBright, 8), 'telltale', [0, 0, 0.3], { at: [-0.04, 1.06, 0.205], label: 'Kontrol suyu nozulu' });
  K.add(K.tube([[-0.04, 1.06, 0.22], [-0.06, 1.07, 0.3], [-0.09, 1.0, 0.36], [-0.11, 0.85, 0.38]], 0.004, K.M('jet', 0x8fd0ff, { transparent: true, opacity: 0.7 })), 'telltale', [0, 0, 0.3], { label: 'Su fışkırması (pompa çalışıyor)' });

  // motor üstü yardımcılar
  if (four) {
    const ty = 1.505;
    K.add(closedTube(K, [[EX + 0.03, ty, 0], [EX, ty, 0.04], [-0.27, ty, 0.05], [-0.3, ty, 0], [-0.27, ty, -0.05], [EX, ty, -0.04]], 0.006, K.M('belt', 0x111111)), 'timing', [0, 0.2, 0], { label: 'Triger kayışı' });
    for (const z of [-0.02, 0.02]) K.add(K.cyl(0.028, 0.02, mSteel, 18), 'timing', [0, 0.2, 0], { at: [-0.265, ty, z * 1.3], label: 'Kam mili dişlisi' });
    K.add(K.box(0.05, 0.3, 0.05, mFuel), 'efi', [0, 0, -0.3], { at: [-0.12, 1.32, -0.11], label: 'Emme manifoldu ve yakıt rampası' });
    for (let k = 0; k < 3; k++) K.add(K.cylZ(0.008, 0.04, K.M('injB', 0x7a4b2a), 8), 'efi', [0, 0, -0.3], { at: [-0.16, 1.22 + k * 0.105, -0.085], label: 'Enjektör' });
    K.add(K.cylZ(0.03, 0.05, K.M('tb', 0x9aa3ab, { metal: 0.6 })), 'throttle', [0, 0, -0.35], { at: [-0.05, 1.32, -0.15] });
    K.add(K.cyl(0.03, 0.08, mFuel), 'efi', [0, 0, -0.3], { at: [0.09, 1.12, -0.12], label: 'Buhar ayırıcı tank (VST) ve yüksek basınç pompası' });
    K.add(K.box(0.07, 0.05, 0.03, mElec), 'ecm', [0, 0, 0.3], { at: [0.11, 1.42, 0.13] });
    K.add(K.cylZ(0.025, 0.05, mOil), 'oil-filter', [0, 0, 0.3], { at: [0.07, 1.2, 0.12] });
    K.add(K.cyl(0.015, 0.04, mWater), 'thermostat', [0, 0.25, 0], { at: [-0.3, 1.47, 0], label: 'Termostat yuvası' });
  } else {
    for (let k = 0; k < 3; k++) K.add(K.box(0.05, 0.06, 0.07, mFuel), 'fuel-2t', [0.3, 0, 0], { at: [0.16, 1.215 + k * 0.105, 0], label: 'Karbüratör / emme' });
    K.add(K.box(0.04, 0.32, 0.14, K.M('silencer', 0x444444)), 'fuel-2t', [0.35, 0, 0], { at: [0.205, 1.32, 0], label: 'Hava susturucusu' });
    K.add(K.box(0.08, 0.08, 0.08, mOil), 'oil-injection', [0.2, 0.2, 0], { at: [0.08, 1.62, 0.11], label: 'Yağ tankı' });
    K.add(K.cyl(0.018, 0.05, K.M('oilP', 0x8a7a2a)), 'oil-injection', [0.2, 0, -0.2], { at: [0.11, 1.18, -0.1], label: 'Yağ enjeksiyon pompası' });
    K.add(K.tube([[0.11, 1.2, -0.1], [0.14, 1.25, -0.05], [0.15, 1.3, 0]], 0.003, mOil), 'oil-injection', [0.2, 0, 0], { label: 'Yağ hattı' });
    K.add(K.box(0.07, 0.05, 0.03, mElec), 'ignition', [0, 0, 0.3], { at: [0.11, 1.42, 0.13], label: 'CDI ateşleme ünitesi' });
  }
  K.add(K.cyl(0.03, 0.1, K.M('starter', 0x4a5560, { metal: 0.6 })), 'starter', [0, 0.25, -0.2], { at: [0.1, 1.44, -0.1] });

  // tekne içi: yakıt, akü, kumanda
  K.add(K.box(0.3, 0.18, 0.25, K.M('tank', 0xc0392b)), 'fuel-line', [0, 0.2, 0], { at: [0.75, 0.66, 0.25], label: 'Yakıt tankı' });
  K.add(K.tube([[0.75, 0.76, 0.25], [0.5, 0.8, 0.2], [0.3, 0.95, 0.1], [0.15, 1.05, -0.05]], 0.008, K.M('hose', 0x111111)), 'fuel-line', [0, 0.1, 0], { label: 'Yakıt hortumu' });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 10), K.M('bulb', 0x111111)); bulb.scale.set(1.6, 1, 1);
  K.add(bulb, 'fuel-line', [0, 0.1, 0], { at: [0.45, 0.82, 0.18], label: 'Primer balonu' });
  K.add(K.box(0.18, 0.15, 0.14, K.M('bat', 0x222222)), 'battery', [0, 0.2, 0], { at: [0.7, 0.64, -0.3] });
  K.add(K.box(0.2, 0.45, 0.25, K.M('console', 0xe4e7ea, { structural: true })), 'controls', [0, 0, 0], { at: [1.15, 0.8, -0.3], label: 'Dümen konsolu' });
  K.add(K.box(0.03, 0.14, 0.03, mDark), 'controls', [0, 0.15, 0], { at: [1.08, 1.08, -0.2], rot: [0, 0, 0.4], label: 'Gaz / vites kolu' });
  K.add(K.cylX(0.012, 0.03, K.M('kill', 0xd04545)), 'kill-switch', [0, 0.15, 0], { at: [1.04, 0.98, -0.3], label: 'Acil stop klipsi' });
  K.add(K.tube([[1.04, 0.98, -0.3], [0.95, 0.9, -0.25], [0.9, 0.95, -0.15]], 0.003, K.M('lany', 0xd04545)), 'kill-switch', [0, 0.15, 0], { label: 'Acil stop ipi (bileğe takılır)' });

  K.updaters.push((theta, dt) => {
    ds.obj.rotation.y = theta * DEG; K.place(ds, EX, 0.67, 0);
    impIt.obj.rotation.y = theta * DEG; K.place(impIt, EX, 0.47, 0);
    pinIt.obj.rotation.y = theta * DEG; K.place(pinIt, EX, 0.205, 0);
    fwdIt.obj.rotation.x = theta * 0.5 * DEG; K.place(fwdIt, EX + 0.04, 0.16, 0);
    revIt.obj.rotation.x = -theta * 0.5 * DEG; K.place(revIt, EX - 0.04, 0.16, 0);
    ps.obj.rotation.x = theta * 0.5 * DEG; K.place(ps, -0.1, 0.16, 0);
    prop.obj.rotation.x = theta * 0.5 * DEG; K.place(prop, -0.29, 0.16, 0);
  });
  return K.finish({ phase: core.phase });
}

// ═════════════════════════════════════════════════════════════
// İÇTEN TAKMA ortak parçalar (dizel sistemleri)
// ═════════════════════════════════════════════════════════════
function dieselSystems(K, core, o) {
  const { xMin, xMax, headTop } = core;
  const zE = core.zHalf + 0.03;     // egzoz (+Z) ve yakıt (−Z) tarafı yüzeyi
  const mW = K.M('raw', 0x2f9e8f), mFW = K.M('fwc', 0x3c7fd0), mF = K.M('fuel', 0x8a5a32), mHose = K.M('hose', 0x1a1a1a, { rough: 0.9 });
  const mExh = K.M('exhP', 0x9b8e86, { metal: 0.4 }), mOil = K.M('oil', 0xd6b300), mElec = K.M('elec', 0x2d4b66);
  const fy = o.floorY;
  const x0 = xMin - 0.04;
  // deniz suyu devresi
  if (o.seacock !== false) {
    K.add(K.cyl(0.025, 0.06, K.M('bronze', 0xb0793c, { metal: 0.8 })), 'seacock', [0, -0.1, -0.2], { at: [x0 - 0.05, fy + 0.03, -0.32] });
    K.add(K.box(0.06, 0.01, 0.01, K.M('handle', 0xd04545)), 'seacock', [0, -0.1, -0.2], { at: [x0 - 0.05, fy + 0.07, -0.29], label: 'Seacock kolu' });
  }
  K.add(K.cyl(0.04, 0.1, K.M('strain', 0x9fd4ff, { transparent: true, opacity: 0.6 })), 'strainer', [0, 0, -0.25], { at: [x0 - 0.05, fy + 0.22, -0.32] });
  K.add(K.cyl(0.043, 0.02, K.M('strainC', 0x333333)), 'strainer', [0, 0, -0.25], { at: [x0 - 0.05, fy + 0.28, -0.32], label: 'Süzgeç kapağı' });
  K.add(K.tube([o.rawFrom || [x0 - 0.05, fy + 0.06, -0.32], [x0 - 0.05, fy + 0.12, -0.32], [x0 - 0.05, fy + 0.17, -0.32]], 0.012, mHose), 'strainer', [0, 0, -0.25], { label: 'Deniz suyu emiş hortumu' });
  K.add(K.cylX(0.045, 0.05, mW), 'raw-pump', [-0.25, 0, 0], { at: [x0 - 0.03, 0.02, -0.1] });
  const imp = new THREE.Group(); for (let k = 0; k < 6; k++) { const b = K.box(0.004, 0.03, 0.03, K.M('imp', 0x111111)); const h = new THREE.Group(); h.rotation.x = k * Math.PI / 3; b.position.y = 0.022; h.add(b); imp.add(h); }
  const impIt = K.add(imp, 'raw-pump', [-0.25, 0, 0], { at: [x0 - 0.06, 0.02, -0.1], anim: true, label: 'Kauçuk impeller' });
  K.add(K.tube([[x0 - 0.05, fy + 0.27, -0.32], [x0 - 0.1, 0.0, -0.25], [x0 - 0.06, 0.02, -0.14]], 0.012, mHose), 'raw-pump', [-0.25, 0, -0.1], { label: 'Pompa giriş hortumu' });
  // ısı eşanjörü + genleşme tankı (egzoz tarafı üst)
  const hxY = headTop - 0.02, hxZ = zE + 0.02;
  K.add(K.cylX(0.045, (xMax - xMin) * 0.7, mFW), 'heat-exchanger', [0, 0.2, 0.3], { at: [(xMin + xMax) / 2, hxY, hxZ] });
  K.add(K.box(0.1, 0.1, 0.09, mFW), 'heat-exchanger', [0, 0.25, 0.3], { at: [xMin + 0.05, hxY + 0.06, hxZ], label: 'Genleşme (header) tankı' });
  K.add(K.cyl(0.02, 0.02, K.M('cap', 0xd0d0d0, { metal: 0.6 })), 'heat-exchanger', [0, 0.3, 0.3], { at: [xMin + 0.05, hxY + 0.12, hxZ], label: 'Basınç kapağı' });
  K.add(K.cylX(0.008, 0.06, K.M('zinc', 0x9aa0a6)), 'heat-exchanger', [0, 0.2, 0.3], { at: [xMax - 0.05, hxY, hxZ + 0.045], label: 'Kalem çinko anot' });
  // egzoz manifoldu (su ceketli)
  K.add(K.box((xMax - xMin) * 0.85, 0.06, 0.05, mExh), 'exh-manifold', [0, 0.1, 0.3], { at: [(xMin + xMax) / 2, headTop - 0.1, zE - 0.01] });
  // devridaim pompası, termostat, alternatör, kayış
  K.add(K.cylX(0.04, 0.05, mFW), 'circ-pump', [-0.3, 0, 0], { at: [x0 - 0.02, 0.17, 0.06] });
  K.add(K.cyl(0.02, 0.04, mFW), 'thermostat', [-0.2, 0.2, 0], { at: [xMin + 0.02, headTop + 0.02, 0.06], label: 'Termostat yuvası' });
  K.add(K.cylX(0.05, 0.08, K.M('alt', 0x9aa3ab, { metal: 0.6 })), 'alternator', [-0.3, 0, 0], { at: [x0 - 0.02, 0.2, -0.13] });
  K.add(closedTube(K, [[x0 - 0.07, 0.0, 0.05], [x0 - 0.07, 0.21, 0.1], [x0 - 0.07, 0.24, -0.16], [x0 - 0.07, -0.03, -0.04]], 0.006, K.M('belt', 0x111111)), 'alternator', [-0.3, 0, 0], { label: 'V kayışı' });
  K.add(K.cylX(0.055, 0.03, K.M('pulley', 0x555555, { metal: 0.6 })), 'alternator', [-0.3, 0, 0], { at: [x0 - 0.06, 0, 0], label: 'Krank kasnağı' });
  // yakıt
  K.add(K.cyl(0.035, 0.12, K.M('racor', 0x9fd4ff, { transparent: true, opacity: 0.7 })), 'racor', [0, 0, -0.25], { at: [xMax - 0.1, fy + 0.3, -0.62] });
  K.add(K.cyl(0.04, 0.05, K.M('racorT', 0x333333)), 'racor', [0, 0, -0.25], { at: [xMax - 0.1, fy + 0.38, -0.62], label: 'Filtre başlığı' });
  K.add(K.box(0.04, 0.05, 0.04, mF), 'lift-pump', [0, 0, -0.3], { at: [(xMin + xMax) / 2 + 0.1, 0.05, -zE] });
  K.add(K.cyl(0.03, 0.09, mF), 'fuel-filter2', [0, 0, -0.3], { at: [xMin + 0.08, 0.2, -zE - 0.01] });
  K.add(K.box((xMax - xMin) * 0.5, 0.07, 0.05, mF), 'injection-pump', [0, 0, -0.3], { at: [(xMin + xMax) / 2 - 0.05, 0.13, -zE] });
  for (const r of core.refs) K.add(K.tube([[r.x - 0.02, 0.17, -zE], [r.x, headTop - 0.05, -zE + 0.02], [r.x, headTop + 0.01, -0.04], [r.x, core.deck + core.headH * 0.95, 0]], 0.0035, K.M('hp', 0x5a3a20)), 'injectors', [0, 0.25, -0.2], { label: 'Yüksek basınç borusu' });
  K.add(K.tube([[xMax - 0.1, fy + 0.25, -0.62], [xMax - 0.05, 0.0, -0.4], [(xMin + xMax) / 2 + 0.1, 0.05, -zE - 0.02]], 0.006, mHose), 'racor', [0, 0, -0.25], { label: 'Yakıt hortumu' });
  K.add(K.box(0.4, 0.22, 0.28, K.M('tank', 0x8a8f94, { structural: true })), 'racor', [0, 0, -0.3], { at: [xMax + 0.6, fy + 0.13, -0.5], label: 'Yakıt tankı' });
  // yağ
  K.add(K.cylZ(0.035, 0.07, mOil), 'oil-filter', [0, 0, 0.3], { at: [(xMin + xMax) / 2, 0.02, zE + 0.02] });
  K.add(K.cyl(0.004, 0.35, K.M('dip', 0xd6b300), 6), 'oil-sump', [0, 0.3, 0], { at: [xMin + 0.12, 0.12, zE - 0.02], label: 'Yağ seviye çubuğu' });
  // marş, akü, panel
  K.add(K.cylX(0.04, 0.12, K.M('starter', 0x4a5560, { metal: 0.6 })), 'starter', [0.2, 0, -0.2], { at: [xMax + 0.02, -0.06, -0.14] });
  K.add(K.box(0.3, 0.2, 0.18, K.M('bat', 0x222222)), 'battery', [0, 0.2, 0.2], { at: [xMax + 0.45, fy + 0.11, 0.45] });
  if (o.panelAt) {
    K.add(K.box(0.3, 0.2, 0.04, mElec), 'panel', [0, 0.2, 0], { at: o.panelAt });
    K.add(K.box(0.2, 0.1, 0.01, K.M('screen', 0x66ccff, { emissive: 0x2288cc, ei: 0.7 })), 'panel', [0, 0.2, 0], { at: [o.panelAt[0], o.panelAt[1] + 0.02, o.panelAt[2] + 0.025], label: 'Gösterge ekranı' });
    K.add(K.box(0.05, 0.03, 0.01, K.M('hourm', 0x222222)), 'panel', [0, 0.2, 0], { at: [o.panelAt[0] - 0.1, o.panelAt[1] - 0.06, o.panelAt[2] + 0.025], label: 'Çalışma saati sayacı (bakım aralıkları buna göre)' });
    K.add(K.box(0.03, 0.14, 0.03, K.M('lever', 0x2a2f35)), 'controls', [0, 0.2, 0], { at: [o.panelAt[0] + 0.25, o.panelAt[1] - 0.02, o.panelAt[2]], rot: [0, 0, 0.4], label: 'Gaz / vites kolu' });
  }
  // sintine pompası + şamandıra, yakıt tankı kesme vanası
  K.add(K.cyl(0.04, 0.1, K.M('bpump', 0x2d6ea8)), 'bilge-pump-yat', [0, -0.15, 0], { at: [xMax + 0.25, fy + 0.07, -0.25], label: 'Elektrikli sintine pompası' });
  K.add(K.box(0.05, 0.02, 0.03, K.M('float', 0xe0b020)), 'bilge-pump-yat', [0, -0.15, 0], { at: [xMax + 0.36, fy + 0.04, -0.25], label: 'Şamandıra şalteri' });
  K.add(K.tube([[xMax + 0.25, fy + 0.12, -0.25], [xMax + 0.3, 0.3, -0.5], [xMax + 0.4, 0.5, -0.68]], 0.012, K.M('hose', 0x1a1a1a)), 'bilge-pump-yat', [0, -0.15, 0], { label: 'Sintine pompası çıkış hortumu (borda üstüne)' });
  K.add(K.sph ? K.sph : K.cyl(0.025, 0.05, K.M('fv', 0xd04545)), 'fuel-shutoff', [0, 0, -0.3], { at: [xMax + 0.38, fy + 0.27, -0.5], label: 'Tank çıkış kesme vanası' });
  // takozlar
  for (const x of [xMin + 0.05, xMax - 0.05]) for (const s of [-1, 1]) {
    K.add(K.box(0.06, 0.05, 0.05, K.M('mount', 0x111111, { rough: 0.9 })), 'mounts', [0, -0.15, 0], { at: [x, fy + 0.1, s * (core.zHalf + 0.03)] });
    K.add(K.box(0.03, 0.1, 0.06, K.M('foot', 0x5e6873)), 'mounts', [0, -0.15, 0], { at: [x, fy + 0.17, s * (core.zHalf + 0.03)], label: 'Motor ayağı' });
  }
  K.add(K.box((xMax - xMin) + 0.6, 0.07, 0.05, K.M('bed', 0x8a7a5a, { structural: true })), 'hull', [0, -0.2, 0], { at: [(xMin + xMax) / 2 + 0.2, fy + 0.04, core.zHalf + 0.03], label: 'Motor kirişi (yatak)' });
  K.add(K.box((xMax - xMin) + 0.6, 0.07, 0.05, K.M('bed', 0x8a7a5a, { structural: true })), 'hull', [0, -0.2, 0], { at: [(xMin + xMax) / 2 + 0.2, fy + 0.04, -core.zHalf - 0.03], label: 'Motor kirişi (yatak)' });
  K.updaters.push((theta) => { impIt.obj.rotation.x = theta * DEG; K.place(impIt, x0 - 0.06, 0.02, -0.1); });
  return { hxOut: [xMax - 0.02, hxY, hxZ], exhOut: [xMax - 0.02, headTop - 0.1, zE] };
}

// ıslak egzoz: dirsek → su kilidi → çıkış ve anti-sifon
function wetExhaust(K, from, { lockAt, outAt, siphonFrom, siphonTop }) {
  const mHose = K.M('hose', 0x1a1a1a, { rough: 0.9 }), mE = K.M('elbow', 0xb0b4b8, { metal: 0.7 });
  K.add(K.tube([from, [from[0] + 0.06, from[1] + 0.08, from[2] + 0.03], [from[0] + 0.14, from[1] + 0.02, from[2] + 0.06]], 0.03, mE), 'mixing-elbow', [0.1, 0.2, 0.2]);
  K.add(K.tube([[from[0] + 0.14, from[1] + 0.02, from[2] + 0.06], [lockAt[0] - 0.05, lockAt[1] + 0.2, lockAt[2]], [lockAt[0], lockAt[1] + 0.09, lockAt[2]]], 0.028, mHose), 'waterlock', [0.1, 0, 0.2], { label: 'Islak egzoz hortumu' });
  K.add(K.box(0.18, 0.16, 0.16, K.M('wlock', 0x303438)), 'waterlock', [0.1, 0, 0.2], { at: lockAt });
  K.add(K.tube([[lockAt[0] + 0.05, lockAt[1] + 0.08, lockAt[2]], [lockAt[0] + 0.15, lockAt[1] + 0.45, lockAt[2] + 0.05], [outAt[0] - 0.2, outAt[1] + 0.12, outAt[2]], outAt], 0.028, mHose), 'exhaust-thru', [0.2, 0, 0.2], { label: 'Egzoz hortumu (yükselen kavis)' });
  K.add(K.cylX(0.04, 0.05, K.M('thru', 0xb0793c, { metal: 0.8 })), 'exhaust-thru', [0.2, 0, 0.2], { at: outAt });
  if (siphonFrom) {
    K.add(K.tube([siphonFrom, [siphonFrom[0] + 0.05, siphonTop[1] - 0.05, siphonFrom[2]], siphonTop, [from[0] + 0.07, siphonTop[1] - 0.06, from[2] + 0.04], [from[0] + 0.07, from[1] + 0.07, from[2] + 0.03]], 0.01, K.M('hoseW', 0x1f4f6f)), 'anti-siphon', [0, 0.25, 0.1], { label: 'Su hattı (yükseltilmiş kavis)' });
    K.add(K.cyl(0.025, 0.05, K.M('asv', 0xe0e0e0)), 'anti-siphon', [0, 0.25, 0.1], { at: [siphonTop[0], siphonTop[1] + 0.03, siphonTop[2]], label: 'Anti-sifon valfi' });
  }
}

function shaftLine(K, { start, angle, length, propT, strutT, exitT, propR, hubR, floorY, bladeN = 3 }) {
  const sg = new THREE.Group(); sg.position.set(...start); sg.rotation.z = -angle * DEG; K.root.add(sg);
  const mShaft = K.M('shaftS', 0xc8ced4, { metal: 0.9, rough: 0.2 });
  const sh = K.add(K.cylX(0.016, length, mShaft, 12), 'shaft', [0, -0.15, 0], { at: [length / 2, 0, 0], parent: sg, anim: true });
  K.add(K.cylX(0.04, 0.06, K.M('seal', 0x303438)), 'shaft-seal', [0, -0.15, 0.2], { at: [exitT - 0.08, 0, 0], parent: sg, label: 'Salmastra / kuru conta' });
  K.add(K.cylX(0.026, 0.12, K.M('tubeS', 0x6d7884, { structural: true })), 'shaft-seal', [0, -0.15, 0.2], { at: [exitT, 0, 0], parent: sg, label: 'Kıç tüp (şaft tüpü)' });
  K.add(K.cylX(0.03, 0.08, K.M('cutless', 0xb0793c, { metal: 0.8 })), 'cutless', [0, -0.2, 0], { at: [strutT, 0, 0], parent: sg });
  // P-braket kolları (dünya koordinatında)
  const sx = start[0] + Math.cos(angle * DEG) * strutT, sy = start[1] - Math.sin(angle * DEG) * strutT;
  for (const s of [-1, 1]) K.add(K.tube([[sx, sy, 0], [sx - 0.04, (sy + floorY) / 2, s * 0.06], [sx - 0.08, floorY, s * 0.1]], 0.012, K.M('strut', 0xb0793c, { metal: 0.8 })), 'cutless', [0, -0.2, 0], { label: 'P-braket (strut)' });
  const prop = propeller(K, { r: propR, hubR, blades: bladeN, mat: K.M('bronzeP', 0xc08a3e, { metal: 0.9, rough: 0.2 }), at: [propT, 0, 0], parent: sg, ex: [0.3, -0.2, 0], dir: -1 });
  K.updaters.push((theta) => { sh.obj.rotation.x = theta * 0.5 * DEG; K.place(sh, length / 2, 0, 0); prop.obj.rotation.x = theta * 0.5 * DEG; K.place(prop, propT, 0, 0); });
}

// ═════════════════════════════════════════════════════════════
// İÇTEN TAKMA DİZEL (şaftlı) – turbo / atmosferik varyant
// ═════════════════════════════════════════════════════════════
export function buildInboardDiesel() {
  const K = kit();
  const fy = -0.28;
  const core = engineCore(K, { n: 4, bore: 0.094, stroke: 0.1, pitch: 0.118, four: true, diesel: true, phases: [0, 540, 180, 360], colors: { block: 0x4f6f8f, head: 0x5f7f9f, cover: 0x2f4f6f, sump: 0x3f5f7f } });
  const { xMax, headTop } = core;
  hullBox(K, { x0: -0.9, x1: 2.4, bottomY: fy, halfW: 0.7, topY: 0.6 });
  // volan muhafazası, damper, şanzıman
  K.add(K.cylX(0.14, 0.09, K.M('bell', 0x4f6f8f, { structural: true, double: true })), 'flywheel', [0.2, 0, 0], { at: [xMax + 0.04, 0, 0], label: 'Volan muhafazası (bell housing)' });
  K.add(K.cylX(0.09, 0.015, K.M('damper', 0x8a6f1a, { metal: 0.6 })), 'damper-plate', [0.35, 0, 0], { at: [xMax + 0.075, 0, 0] });
  K.add(K.box(0.18, 0.22, 0.2, K.M('gbox', 0x2f2f2f, { metal: 0.5 })), 'gearbox', [0.45, 0, 0], { at: [xMax + 0.18, -0.02, 0], label: 'Şanzıman (ör. ZF)' });
  K.add(K.cylX(0.025, 0.08, K.M('gcool', 0x2f9e8f)), 'gearbox', [0.45, 0, 0.2], { at: [xMax + 0.18, 0.12, 0.08], label: 'Şanzıman yağ soğutucusu' });
  K.add(K.box(0.04, 0.12, 0.02, K.M('lever', 0x999999)), 'gearbox', [0.45, 0, 0], { at: [xMax + 0.2, 0.1, -0.11], label: 'Vites kolu (kumanda kablosu bağlantısı)' });
  K.add(K.cylX(0.06, 0.025, K.M('cplg', 0x6d7680, { metal: 0.7 })), 'coupling-shaft', [0.55, 0, 0], { at: [xMax + 0.285, -0.06, 0] });
  shaftLine(K, { start: [xMax + 0.3, -0.06, 0], angle: 15, length: 1.95, propT: 1.95, strutT: 1.72, exitT: 0.86, propR: 0.19, hubR: 0.04, floorY: fy });
  const sys = dieselSystems(K, core, { floorY: fy, panelAt: [2.1, 0.45, -0.6] });
  // turbo varyant
  const vT = { variant: 'turbo' }, vN = { variant: 'na' };
  K.add(K.cylZ(0.06, 0.07, K.M('turbo', 0x8a6d5a, { metal: 0.5 })), 'turbo', [0.1, 0.3, 0.25], { at: [xMax - 0.06, headTop + 0.03, core.zHalf + 0.04], ...vT, label: 'Turbo (su soğutmalı türbin gövdesi)' });
  K.add(K.cylZ(0.05, 0.06, K.M('comp', 0x6fae7f, { metal: 0.5 })), 'turbo', [0.1, 0.3, 0.25], { at: [xMax - 0.06, headTop + 0.03, core.zHalf - 0.03], ...vT, label: 'Kompresör tarafı' });
  K.add(K.cyl(0.045, 0.08, K.M('airF', 0x444444)), 'air-intake', [0.1, 0.4, 0], { at: [xMax - 0.06, headTop + 0.12, 0.05], ...vT, label: 'Turbo hava filtresi' });
  K.add(K.box(0.22, 0.08, 0.07, K.M('ac', 0x4c9a74)), 'aftercooler', [0, 0.3, -0.3], { at: [(core.xMin + xMax) / 2, headTop - 0.03, -core.zHalf - 0.03], ...vT });
  K.add(K.tube([[xMax - 0.06, headTop + 0.03, core.zHalf - 0.06], [xMax - 0.05, headTop + 0.08, 0], [xMax - 0.1, headTop + 0.02, -core.zHalf - 0.03]], 0.02, K.M('acp', 0x4c9a74)), 'aftercooler', [0, 0.3, -0.3], { ...vT, label: 'Şarj havası borusu' });
  K.add(K.box(0.16, 0.08, 0.08, K.M('sil', 0x444444)), 'air-intake', [0, 0.3, -0.3], { at: [(core.xMin + xMax) / 2, headTop - 0.02, -core.zHalf - 0.03], ...vN, label: 'Emme susturucusu (atmosferik)' });
  // ıslak egzoz
  const exA = [xMax + 0.0, headTop + 0.04, core.zHalf + 0.06];
  wetExhaust(K, exA, { lockAt: [xMax + 0.55, fy + 0.1, 0.35], outAt: [2.38, 0.05, 0.35], siphonFrom: sys.hxOut, siphonTop: [xMax + 0.15, 0.62, 0.2] });
  K.add(K.tube([sys.exhOut, [xMax, headTop - 0.05, core.zHalf + 0.06], exA], 0.025, K.M('exhP', 0x9b8e86)), 'exh-manifold', [0.1, 0.1, 0.3], { label: 'Manifold çıkışı' });
  return K.finish();
}

// ═════════════════════════════════════════════════════════════
// KIÇTAN SÜRÜŞ (benzinli V8 + ayak)
// ═════════════════════════════════════════════════════════════
export function buildSterndrive() {
  const K = kit();
  const fy = -0.3;
  const pinsL = [0, 90, 270, 180];
  const ph = [];
  pinsL.forEach((p, k) => ph.push(wrap(p - 45, 360) + ([0, 1, 0, 1][k]) * 360));
  pinsL.forEach((p, k) => ph.push(wrap(p + 45, 360) + ([1, 0, 1, 0][k]) * 360));
  const core = engineCore(K, { n: 8, bore: 0.1, stroke: 0.088, pitch: 0.115, banks: [-45, 45], four: true, diesel: false, phases: ph, colors: { block: 0x3f6fa8, head: 0x4f7fb8, cover: 0xc0c4c8, sump: 0x2f5f98 } });
  const { xMax, xMin } = core;
  const TX = xMax + 0.2;           // ayna
  hullBox(K, { x0: -0.9, x1: TX, bottomY: fy, halfW: 0.75, topY: 0.6 });
  // emme: alev tutucu, gaz kelebeği, manifold
  K.add(K.box(xMax - xMin - 0.05, 0.08, 0.14, K.M('intake', 0x9aa3ab, { metal: 0.6 })), 'efi', [0, 0.25, 0], { at: [(xMin + xMax) / 2, 0.32, 0], label: 'Emme manifoldu ve enjektörler' });
  K.add(K.cyl(0.04, 0.06, K.M('tb', 0x9aa3ab, { metal: 0.6 })), 'throttle', [0, 0.4, 0], { at: [(xMin + xMax) / 2, 0.39, 0] });
  K.add(K.cyl(0.09, 0.06, K.M('arrest', 0x2a2a2a)), 'flame-arrestor', [0, 0.6, 0], { at: [(xMin + xMax) / 2, 0.45, 0] });
  K.add(K.cyl(0.07, 0.065, K.M('arrestM', 0x9aa3ab, { metal: 0.7 })), 'flame-arrestor', [0, 0.6, 0], { at: [(xMin + xMax) / 2, 0.45, 0], label: 'Alev tutucu levhaları' });
  // egzoz manifoldları ve riser'lar
  for (const s of [-1, 1]) {
    K.add(K.box(xMax - xMin - 0.08, 0.05, 0.05, K.M('exM', 0x8a8f94, { metal: 0.5 })), 'risers', [0, 0.1, s * 0.3], { at: [(xMin + xMax) / 2, 0.18, s * 0.27], label: 'Su ceketli egzoz manifoldu' });
    K.add(K.tube([[xMax - 0.06, 0.2, s * 0.27], [xMax, 0.34, s * 0.27], [xMax + 0.1, 0.32, s * 0.22], [TX - 0.02, 0.1, s * 0.12]], 0.028, K.M('riser', 0x8a8f94, { metal: 0.5 })), 'risers', [0.1, 0.1, s * 0.3], { label: 'Riser ve egzoz hortumu (ayna ünitesine)' });
  }
  // ön: deniz suyu pompası, termostat, alternatör
  const x0 = xMin - 0.05;
  K.add(K.cylX(0.04, 0.05, K.M('raw', 0x2f9e8f)), 'raw-pump', [-0.3, 0, 0], { at: [x0, -0.02, -0.12] });
  K.add(K.tube([[x0, -0.02, -0.14], [x0 - 0.05, -0.15, -0.25], [TX - 0.1, -0.12, -0.3], [TX - 0.02, 0.0, -0.1]], 0.012, K.M('hose', 0x1a1a1a)), 'raw-pump', [-0.1, 0, -0.1], { label: 'Soğutma suyu hortumu (ayak girişinden gelir)' });
  K.add(K.cyl(0.03, 0.05, K.M('thermo', 0x3c7fd0)), 'thermostat', [-0.2, 0.2, 0], { at: [xMin + 0.03, 0.36, 0], label: 'Termostat yuvası' });
  K.add(K.cylX(0.045, 0.06, K.M('circ', 0x3c7fd0)), 'circ-pump', [-0.3, 0, 0], { at: [x0, 0.12, 0.0] });
  K.add(K.cylX(0.05, 0.08, K.M('alt', 0x9aa3ab, { metal: 0.6 })), 'alternator', [-0.3, 0, 0], { at: [x0, 0.24, 0.17] });
  K.add(closedTube(K, [[x0 - 0.05, 0.0, 0.0], [x0 - 0.05, 0.12, 0.05], [x0 - 0.05, 0.26, 0.2], [x0 - 0.05, -0.04, -0.14]], 0.006, K.M('belt', 0x111111)), 'alternator', [-0.3, 0, 0], { label: 'Serpantin kayış' });
  K.add(K.cylX(0.04, 0.12, K.M('starter', 0x4a5560, { metal: 0.6 })), 'starter', [0.2, 0, -0.2], { at: [xMax - 0.03, -0.08, -0.16] });
  K.add(K.cylZ(0.035, 0.07, K.M('oil', 0xd6b300)), 'oil-filter', [0, 0, 0.3], { at: [xMin + 0.15, -0.06, 0.2] });
  // blower, akü, panel
  K.add(K.cylZ(0.06, 0.08, K.M('blower', 0x4a5560)), 'bilge-blower', [0, 0.2, -0.2], { at: [0.1, 0.45, -0.7] });
  K.add(K.tube([[0.1, 0.42, -0.66], [0.05, 0.1, -0.6], [0.0, fy + 0.05, -0.55]], 0.03, K.M('bhose', 0x222222)), 'bilge-blower', [0, 0.2, -0.2], { label: 'Blower hortumu (sintineden emer)' });
  K.add(K.box(0.3, 0.2, 0.18, K.M('bat', 0x222222)), 'battery', [0, 0.2, 0.2], { at: [-0.5, fy + 0.11, 0.5] });
  for (const x of [xMin + 0.08, xMax - 0.08]) for (const s of [-1, 1]) K.add(K.box(0.07, 0.15, 0.05, K.M('mount', 0x111111)), 'mounts', [0, -0.15, 0], { at: [x, fy + 0.1, s * 0.25] });
  // ayna ünitesi ve ayak
  K.add(K.cylX(0.17, 0.12, K.M('bell', 0x3f6fa8, { structural: true, double: true })), 'flywheel', [0.15, 0, 0], { at: [xMax + 0.06, 0, 0], label: 'Volan muhafazası' });
  K.add(K.box(0.08, 0.36, 0.34, K.M('transA', 0x2b2f33, { structural: true, double: true })), 'transom-assy', [0.35, 0, 0], { at: [TX + 0.02, 0.0, 0] });
  K.add(K.ringX(0.05, 0.12, 0.05, K.M('gimbal', 0x555a60, { metal: 0.6 })), 'gimbal-bearing', [0.35, 0, 0], { at: [TX - 0.04, 0.0, 0], label: 'Gimbal yatağı ve yüzüğü' });
  const shaftIn = K.add(K.cylX(0.022, 0.3, K.M('steel', 0xb9c0c7, { metal: 0.8 })), 'ujoints', [0.5, 0, 0], { at: [TX + 0.06, 0, 0], anim: true, label: 'Giriş mili ve kardan mafsalları' });
  for (let k = 0; k < 5; k++) K.add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24), K.M('bellows', 0x111111, { rough: 0.9 })), 'bellows', [0.55, 0, 0], { at: [TX + 0.08 + k * 0.022, 0.0, 0], rot: [0, Math.PI / 2, 0], label: 'Kardan körüğü' });
  K.add(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 18), K.M('bellows', 0x111111)), 'bellows', [0.55, 0, 0], { at: [TX + 0.1, 0.16, 0], rot: [0, Math.PI / 2, 0], label: 'Egzoz körüğü' });
  const LX = TX + 0.26;
  K.add(K.box(0.2, 0.2, 0.18, K.M('drive', 0x1d2228, { structural: true, double: true })), 'upper-gear', [0.7, 0, 0], { at: [LX, 0.02, 0] });
  K.add(K.box(0.12, 0.6, 0.07, K.M('drive', 0x1d2228)), 'gearcase', [0.7, -0.15, 0], { at: [LX + 0.02, -0.36, 0], label: 'Ayak gövdesi' });
  K.add(K.box(0.4, 0.01, 0.26, K.M('drive', 0x1d2228)), 'av-plate', [0.7, -0.15, 0], { at: [LX + 0.05, -0.38, 0] });
  const torp = K.lathe([[0, -0.2], [0.04, -0.18], [0.055, -0.08], [0.058, 0.1], [0.04, 0.18], [0, 0.2]], K.M('drive', 0x1d2228), 20); torp.geometry.rotateZ(Math.PI / 2);
  K.add(torp, 'gearcase', [0.7, -0.15, 0], { at: [LX, -0.68, 0], label: 'Alt dişli kutusu' });
  K.add(K.box(0.012, 0.1, 0.1, K.M('drive', 0x1d2228)), 'av-plate', [0.7, -0.25, 0], { at: [LX + 0.05, -0.78, 0], label: 'Skeg' });
  K.add(K.box(0.05, 0.02, 0.04, K.M('anode', 0x9aa0a6)), 'anode', [0.7, -0.15, 0], { at: [LX - 0.1, -0.37, 0] });
  const p1 = propeller(K, { r: 0.15, hubR: 0.035, blades: 3, mat: K.M('ss', 0xc7ccd1, { metal: 0.95, rough: 0.15 }), at: [LX + 0.24, -0.68, 0], ex: [1.0, -0.15, 0], dir: -1, part: 'duoprop', label: 'Ön pervane' });
  const p2 = propeller(K, { r: 0.14, hubR: 0.03, blades: 3, mat: K.M('ss', 0xc7ccd1), at: [LX + 0.33, -0.68, 0], ex: [1.2, -0.15, 0], dir: -1, part: 'duoprop', label: 'Arka pervane (ters dönüş)', pitchTwist: -0.5 });
  for (const s of [-1, 1]) K.add(K.tube([[TX + 0.04, 0.12, s * 0.15], [TX + 0.15, -0.05, s * 0.14], [LX, -0.2, s * 0.06]], 0.018, K.M('trimC', 0x9aa79c, { metal: 0.6 })), 'trim-tilt', [0.5, 0, s * 0.1], { label: 'Trim silindiri' });
  K.updaters.push((theta) => {
    shaftIn.obj.rotation.x = theta * DEG; K.place(shaftIn, TX + 0.06, 0, 0);
    p1.obj.rotation.x = theta * 0.5 * DEG; K.place(p1, LX + 0.24, -0.68, 0);
    p2.obj.rotation.x = -theta * 0.5 * DEG; K.place(p2, LX + 0.33, -0.68, 0);
  });
  return K.finish();
}

// ═════════════════════════════════════════════════════════════
// SAILDRIVE (yelkenli, 3 silindir dizel)
// ═════════════════════════════════════════════════════════════
export function buildSaildrive() {
  const K = kit();
  const fy = -0.28;
  const core = engineCore(K, { n: 3, bore: 0.076, stroke: 0.084, pitch: 0.095, four: true, diesel: true, phases: [0, 480, 240], colors: { block: 0xb03a2e, head: 0xc04a3e, cover: 0x8a2a20, sump: 0x902a20 } });
  const { xMax, headTop } = core;
  hullBox(K, { x0: -0.8, x1: 1.8, bottomY: fy, halfW: 0.65, topY: 0.55 });
  K.add(K.cylX(0.12, 0.07, K.M('bell', 0xb03a2e, { structural: true, double: true })), 'flywheel', [0.2, 0, 0], { at: [xMax + 0.03, 0, 0], label: 'Volan muhafazası' });
  const LX = xMax + 0.14;
  const mLeg = K.M('leg', 0x9aa3ab, { structural: true, double: true, metal: 0.4 });
  K.add(K.box(0.16, 0.14, 0.16, mLeg), 'sd-leg', [0.3, 0, 0], { at: [LX, -0.02, 0], label: 'Ayak üst gövdesi (kavrama ve dişliler)' });
  K.add(K.box(0.12, 0.62, 0.07, mLeg), 'sd-leg', [0.3, -0.2, 0], { at: [LX, -0.38, 0], label: 'Saildrive ayağı' });
  const torp = K.lathe([[0, -0.16], [0.035, -0.14], [0.048, -0.05], [0.05, 0.08], [0.035, 0.15], [0, 0.16]], mLeg, 20); torp.geometry.rotateZ(Math.PI / 2);
  K.add(torp, 'sd-leg', [0.3, -0.3, 0], { at: [LX + 0.02, -0.68, 0], label: 'Alt dişli kutusu' });
  const ds = K.add(K.cyl(0.012, 0.6, K.M('steel', 0xb9c0c7, { metal: 0.8 }), 10), 'sd-leg', [0.3, -0.2, 0.2], { at: [LX, -0.36, 0], anim: true, label: 'Dikey tahrik mili' });
  K.add(K.ringY(0.07, 0.16, 0.02, K.M('diaph', 0x111111, { rough: 0.9 }), 24), 'sd-diaphragm', [0.3, -0.15, 0], { at: [LX, fy - 0.005, 0], label: 'Diyafram conta (gövde geçişi)' });
  K.add(K.box(0.04, 0.03, 0.03, K.M('sensor', 0x3c8fd0)), 'sd-diaphragm', [0.3, 0.05, 0], { at: [LX + 0.12, fy + 0.03, 0.06], label: 'Diyafram su sensörü' });
  for (let k = 0; k < 3; k++) K.add(K.box(0.004, 0.025, 0.002, K.M('dark', 0x2a2f35)), 'sd-leg', [0.3, -0.2, 0], { at: [LX - 0.061, -0.42 - k * 0.03, 0], label: 'Soğutma suyu girişi (ayaktan)' });
  K.add(K.ringX(0.04, 0.055, 0.02, K.M('anode', 0x9aa0a6)), 'anode', [0.6, -0.3, 0], { at: [LX + 0.2, -0.68, 0], label: 'Pervane anodu' });
  const fp = new THREE.Group();
  const hub = K.cylX(0.03, 0.06, K.M('bronzeP', 0xc08a3e, { metal: 0.9 })); fp.add(hub);
  for (const s of [-1, 1]) { const b = K.box(0.03, 0.17, 0.05, K.M('bronzeP', 0xc08a3e)); b.position.set(0.04, s * 0.1, 0); b.rotation.z = s * -0.25; b.rotation.y = 0.4; fp.add(b); }
  const fpIt = K.add(fp, 'folding-prop', [0.7, -0.3, 0], { at: [LX + 0.24, -0.68, 0], anim: true });
  const sys = dieselSystems(K, core, { floorY: fy, panelAt: [1.5, 0.4, -0.55], rawFrom: [LX, -0.1, 0] });
  K.add(K.tube([[LX - 0.06, -0.08, 0], [LX - 0.2, fy + 0.15, -0.2], [core.xMin - 0.09, fy + 0.06, -0.32]], 0.012, K.M('hose', 0x1a1a1a)), 'strainer', [0, 0, -0.25], { label: 'Ayaktan gelen soğutma suyu hortumu' });
  K.add(K.box(0.14, 0.07, 0.07, K.M('sil', 0x444444)), 'air-intake', [0, 0.3, -0.3], { at: [(core.xMin + xMax) / 2, headTop - 0.02, -core.zHalf - 0.03], label: 'Emme susturucusu (atmosferik)' });
  const exA = [xMax - 0.02, headTop + 0.03, core.zHalf + 0.05];
  K.add(K.tube([sys.exhOut, exA], 0.022, K.M('exhP', 0x9b8e86)), 'exh-manifold', [0.1, 0.1, 0.3], { label: 'Manifold çıkışı' });
  wetExhaust(K, exA, { lockAt: [xMax + 0.45, fy + 0.1, 0.3], outAt: [1.78, 0.1, 0.3], siphonFrom: sys.hxOut, siphonTop: [xMax + 0.1, 0.58, 0.15] });
  K.updaters.push((theta) => { ds.obj.rotation.y = theta * DEG; K.place(ds, LX, -0.36, 0); fpIt.obj.rotation.x = theta * 0.45 * DEG; K.place(fpIt, LX + 0.24, -0.68, 0); });
  return K.finish();
}

// ═════════════════════════════════════════════════════════════
// IPS POD (6 silindir turbo dizel)
// ═════════════════════════════════════════════════════════════
export function buildIPS() {
  const K = kit();
  const fy = -0.42;
  const core = engineCore(K, { n: 6, bore: 0.12, stroke: 0.14, pitch: 0.15, four: true, diesel: true, phases: [0, 480, 240, 600, 120, 360], colors: { block: 0x2f4f6f, head: 0x3f5f7f, cover: 0x1f3f5f, sump: 0x2a3a4a } });
  const { xMax, headTop, xMin } = core;
  hullBox(K, { x0: -0.7, x1: 1.7, bottomY: fy, halfW: 0.9, topY: 0.85 });
  K.add(K.cylX(0.2, 0.1, K.M('bell', 0x2f4f6f, { structural: true, double: true })), 'flywheel', [0.2, 0, 0], { at: [xMax + 0.05, 0, 0], label: 'Volan muhafazası' });
  const PX = xMax + 0.3;
  const mPod = K.M('pod', 0x3a3f45, { structural: true, double: true, metal: 0.4 });
  K.add(K.cylX(0.03, 0.2, K.M('steel', 0xb9c0c7, { metal: 0.8 })), 'ips-pod', [0.3, 0, 0], { at: [xMax + 0.18, -0.05, 0], label: 'Ara mil' });
  K.add(K.box(0.22, 0.3, 0.24, mPod), 'ips-pod', [0.35, 0, 0], { at: [PX, -0.22, 0], label: 'Pod üst ünitesi (dişliler, kavrama)' });
  K.add(K.box(0.18, 0.5, 0.09, mPod), 'ips-pod', [0.35, -0.3, 0], { at: [PX, -0.67, 0], label: 'Pod gövdesi (gövde altı)' });
  const torp = K.lathe([[0, -0.3], [0.05, -0.27], [0.075, -0.1], [0.075, 0.15], [0.05, 0.28], [0, 0.3]], mPod, 24); torp.geometry.rotateZ(Math.PI / 2);
  K.add(torp, 'ips-pod', [0.35, -0.45, 0], { at: [PX + 0.02, -0.98, 0], label: 'Pod alt gövdesi' });
  K.add(K.ringY(0.1, 0.2, 0.025, K.M('podSeal', 0x111111), 24), 'ips-pod', [0.35, -0.2, 0], { at: [PX, fy - 0.01, 0], label: 'Gövde conta halkası' });
  const pa = propeller(K, { r: 0.2, hubR: 0.045, blades: 4, mat: K.M('nab', 0xc08a3e, { metal: 0.9, rough: 0.2 }), at: [PX - 0.38, -0.98, 0], ex: [-0.6, -0.45, 0], dir: 1, part: 'ips-props', label: 'Ön pervane' });
  const pb = propeller(K, { r: 0.19, hubR: 0.04, blades: 3, mat: K.M('nab', 0xc08a3e), at: [PX - 0.28, -0.98, 0], ex: [-0.45, -0.45, 0], dir: 1, part: 'ips-props', label: 'Arka pervane (ters dönüş)', pitchTwist: -0.5 });
  K.add(K.ringX(0.025, 0.04, 0.03, K.M('dark', 0x2a2f35)), 'ips-exhaust', [0.5, -0.45, 0], { at: [PX + 0.33, -0.98, 0], label: 'Pod arkasından egzoz çıkışı' });
  K.add(K.box(0.2, 0.12, 0.12, K.M('act', 0x356f9e)), 'ips-steering', [0.35, 0.3, 0.3], { at: [PX, -0.01, 0.22] });
  K.add(K.tube([[xMax - 0.05, headTop + 0.03, core.zHalf + 0.06], [xMax + 0.1, 0.1, 0.2], [PX + 0.1, -0.25, 0.1]], 0.04, K.M('exhP', 0x9b8e86)), 'ips-exhaust', [0.2, 0, 0.2], { label: 'Egzoz hattı (pod\'a)' });
  K.add(K.cylZ(0.08, 0.09, K.M('turbo', 0x8a6d5a, { metal: 0.5 })), 'turbo', [0.1, 0.3, 0.25], { at: [xMax - 0.08, headTop + 0.03, core.zHalf + 0.05] });
  K.add(K.box(0.4, 0.1, 0.08, K.M('ac', 0x4c9a74)), 'aftercooler', [0, 0.3, -0.3], { at: [(xMin + xMax) / 2, headTop - 0.04, -core.zHalf - 0.04] });
  dieselSystems(K, core, { floorY: fy });
  // dümen yeri: joystick
  K.add(K.box(0.4, 0.5, 0.35, K.M('helm', 0xe4e7ea, { structural: true })), 'joystick', [0, 0.2, 0], { at: [1.4, 0.6, -0.5], label: 'Dümen konsolu' });
  K.add(K.cyl(0.015, 0.12, K.M('joy', 0x222222)), 'joystick', [0, 0.3, 0], { at: [1.35, 0.91, -0.45], label: 'Joystick' });
  K.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), K.M('joy', 0x222222)), 'joystick', [0, 0.3, 0], { at: [1.35, 0.98, -0.45], label: 'Joystick' });
  for (const z of [-0.6, -0.4]) K.add(K.box(0.03, 0.12, 0.03, K.M('lever', 0x2a2f35)), 'joystick', [0, 0.3, 0], { at: [1.48, 0.9, z], rot: [0, 0, 0.4], label: 'Elektronik gaz / vites kolları' });
  K.add(K.box(0.25, 0.15, 0.02, K.M('screen', 0x66ccff, { emissive: 0x2288cc, ei: 0.7 })), 'panel', [0, 0.3, 0], { at: [1.4, 0.92, -0.67], label: 'Gösterge ekranı' });
  K.updaters.push((theta) => {
    pa.obj.rotation.x = theta * 0.5 * DEG; K.place(pa, PX - 0.38, -0.98, 0);
    pb.obj.rotation.x = -theta * 0.5 * DEG; K.place(pb, PX - 0.28, -0.98, 0);
  });
  return K.finish();
}

// ═════════════════════════════════════════════════════════════
// SU JETİ – JET SKİ (PWC): 3 silindir 4 zamanlı süperşarjlı motor + jet pompası
// −X pruva, +X kıç
// ═════════════════════════════════════════════════════════════
export function buildWaterjet() {
  const K = kit();
  const mHull = K.M('pwcHull', 0xe8ecef, { structural: true, double: true, transparent: true, opacity: 0.25, rough: 0.4 });
  const mDeck = K.M('pwcDeck', 0x1f6fb2, { structural: true, double: true, transparent: true, opacity: 0.3, rough: 0.4 });
  const mPump = K.M('pump', 0x9aa3ab, { structural: true, double: true, metal: 0.6, rough: 0.35 });
  const mSteel = K.M('steel', 0xb9c0c7, { metal: 0.85, rough: 0.2 });
  const mImp = K.M('impSS', 0xd8dde2, { metal: 0.95, rough: 0.15 });
  const mDark = K.M('dark', 0x2a2f35, { rough: 0.6 });
  const mHose = K.M('hose', 0x1a1a1a, { rough: 0.9 });

  // gövde (V dip, iskele tarafı + güverte)
  const L0 = -1.6, L1 = 1.45;
  for (const s of [-1, 1]) {
    const b = K.box(L1 - L0, 0.02, 0.48, s < 0 ? mHull : K.M('pwcHullS', 0xe8ecef, { structural: true, double: true, transparent: true, opacity: 0.1 }));
    b.rotation.x = s * 0.38;
    K.add(b, 'hull', [0, -0.3, 0], { at: [(L0 + L1) / 2, -0.09, s * 0.22], label: 'V gövde dibi' });
  }
  K.add(K.box(L1 - L0, 0.34, 0.02, mHull), 'hull', [0, 0, -0.3], { at: [(L0 + L1) / 2, 0.16, -0.48], label: 'İskele bordası' });
  K.add(K.box(0.02, 0.4, 0.96, mHull), 'hull', [0.3, 0, 0], { at: [L1, 0.12, 0], label: 'Kıç (ayna)' });
  K.add(K.box(1.1, 0.12, 0.34, mDeck), 'hull', [0, 0.4, 0], { at: [0.25, 0.42, 0], label: 'Sele (oturak)' });
  K.add(K.box(1.0, 0.03, 0.9, mDeck), 'hull', [0, 0.35, 0], { at: [-0.95, 0.33, 0], label: 'Ön güverte (kaput)' });

  // motor (krank boyuna, volan / kaplin kıça doğru)
  const core = engineCore(K, { n: 3, bore: 0.1, stroke: 0.069, pitch: 0.12, four: true, diesel: false, phases: [0, 240, 480], colors: { block: 0x444a50, head: 0x5a6168, cover: 0x2a2a2a, sump: 0x3a3f44 } });
  core.g.position.set(-0.25, 0.06, 0);
  const ex = (x) => x - 0.25;
  K.add(K.cylX(0.07, 0.12, K.M('sc', 0x9aa3ab, { metal: 0.7 })), 'supercharger', [0, 0.3, -0.2], { at: [ex(-0.25), 0.36, -0.12], label: 'Süperşarj' });
  K.add(K.box(0.2, 0.08, 0.12, K.M('ic', 0x4c9a74)), 'supercharger', [0, 0.35, 0], { at: [ex(0.0), 0.44, -0.08], label: 'Intercooler' });
  K.add(K.tube([[ex(-0.18), 0.36, -0.12], [ex(-0.12), 0.43, -0.1], [ex(-0.1), 0.44, -0.08]], 0.025, K.M('ic', 0x4c9a74)), 'supercharger', [0, 0.3, -0.1], { label: 'Basınçlı hava hattı' });
  K.add(K.cylZ(0.03, 0.05, K.M('tb', 0x9aa3ab, { metal: 0.6 })), 'throttle', [0, 0.3, -0.25], { at: [ex(-0.3), 0.3, -0.16] });
  K.add(K.cylZ(0.035, 0.07, K.M('oil', 0xd6b300)), 'oil-filter', [0, 0, 0.3], { at: [ex(0.05), 0.0, 0.12] });
  // egzoz (su soğutmalı) → susturucu → kıç
  K.add(K.tube([[ex(0.05), 0.26, 0.1], [ex(0.25), 0.26, 0.2], [0.45, 0.25, 0.28], [0.75, 0.25, 0.3]], 0.035, K.M('exhP', 0x8a8f94, { metal: 0.5 })), 'exh-manifold', [0.2, 0.2, 0.3], { label: 'Su soğutmalı egzoz' });
  K.add(K.cylX(0.07, 0.25, K.M('muff', 0x303438)), 'waterlock', [0.3, 0.1, 0.3], { at: [0.9, 0.25, 0.3], label: 'Egzoz susturucusu / su kutusu' });
  K.add(K.tube([[1.02, 0.25, 0.3], [1.25, 0.24, 0.33], [L1, 0.22, 0.33]], 0.03, mHose), 'exhaust-thru', [0.3, 0, 0.3], { label: 'Egzoz çıkışı (kıçtan)' });

  // tahrik mili ve pompa
  const SX0 = core.fx + ex(0) + 0.05, PY = 0.0;
  K.add(K.cylX(0.05, 0.04, K.M('cplg', 0x6d7680, { metal: 0.7 })), 'jet-shaft', [0.3, 0, 0], { at: [SX0, 0.06, 0], label: 'Motor kaplini' });
  const shaftLen = 1.05 - SX0;
  const sh = K.add(K.cylX(0.016, shaftLen, mSteel, 12), 'jet-shaft', [0.4, -0.1, 0.25], { at: [SX0 + shaftLen / 2, 0.03, 0], anim: true });
  K.add(K.cylX(0.035, 0.05, K.M('pto', 0x303438)), 'jet-shaft', [0.4, -0.1, 0.25], { at: [0.75, 0.03, 0], label: 'PTO yatağı ve gövde contası' });
  // emiş kanalı ve ızgara
  K.add(K.tube([[0.72, -0.16, 0], [0.92, -0.1, 0], [1.05, PY, 0]], 0.085, K.M('duct', 0x8a929a, { structural: true, double: true, transparent: true, opacity: 0.35 })), 'jet-intake', [0, -0.4, 0], { label: 'Emiş kanalı' });
  for (let k = 0; k < 6; k++) K.add(K.box(0.012, 0.012, 0.16, mDark), 'jet-intake', [0, -0.5, 0], { at: [0.66 + k * 0.045, -0.175, 0], label: 'Emiş ızgarası' });
  // pompa gövdesi, aşınma halkası, çark, stator, nozul
  K.add(K.ringX(0.085, 0.1, 0.12, mPump), 'wear-ring', [0.5, -0.3, 0], { at: [1.12, PY, 0] });
  const imp = new THREE.Group();
  imp.add(K.cylX(0.03, 0.1, mImp));
  for (let k = 0; k < 3; k++) { const h = new THREE.Group(); h.rotation.x = k * Math.PI * 2 / 3; const b = K.box(0.07, 0.055, 0.008, mImp); b.position.y = 0.055; b.rotation.y = 0.7; h.add(b); imp.add(h); }
  const impIt = K.add(imp, 'jet-impeller', [0.9, -0.3, 0], { at: [1.12, PY, 0], anim: true });
  K.add(K.cylX(0.1, 0.1, mPump, 24), 'jet-stator', [1.2, -0.3, 0], { at: [1.23, PY, 0], label: 'Stator gövdesi' });
  for (let k = 0; k < 7; k++) { const h = new THREE.Group(); h.rotation.x = k * Math.PI * 2 / 7; const v = K.box(0.08, 0.06, 0.006, K.M('statorV', 0x6d7680, { metal: 0.6 })); v.position.y = 0.06; v.rotation.y = 0.25; h.add(v); K.add(h, 'jet-stator', [1.2, -0.3, 0], { at: [1.23, PY, 0], label: 'Stator kanadı (7 adet)' }); }
  const nz = K.cone(0.1, 0.062, 0.14, mPump, 24); nz.geometry.rotateZ(-Math.PI / 2);
  K.add(nz, 'jet-nozzle', [1.5, -0.3, 0], { at: [1.35, PY, 0], label: 'Nozul (venturi)' });
  const steer = new THREE.Group();
  const sn = K.cone(0.064, 0.05, 0.09, K.M('steerN', 0x5a6168, { metal: 0.6 }), 20); sn.geometry.rotateZ(-Math.PI / 2); sn.position.x = 0.045; steer.add(sn);
  const steerIt = K.add(steer, 'jet-nozzle', [1.7, -0.3, 0], { at: [1.42, PY, 0], anim: true, label: 'Dümen nozulu' });
  const bucket = K.box(0.03, 0.18, 0.2, K.M('bucket', 0x2a2a2a)); bucket.position.set(0.14, -0.04, 0);
  const bg = new THREE.Group(); bg.add(bucket);
  const bucketIt = K.add(bg, 'reverse-bucket', [1.9, 0.1, 0], { at: [1.42, PY + 0.1, 0], anim: true });
  K.add(K.box(0.5, 0.012, 0.28, K.M('ride', 0xb9c0c7, { metal: 0.7 })), 'ride-plate', [0.5, -0.6, 0], { at: [1.15, -0.11, 0] });
  // jet akışı (görsel)
  const jet = K.cone(0.045, 0.09, 0.5, K.M('jetW', 0x8fd0ff, { transparent: true, opacity: 0.35 }), 16); jet.geometry.rotateZ(-Math.PI / 2);
  jet.position.set(1.78, PY, 0); jet.userData.noPick = true; K.root.add(jet);

  // soğutma: gövde altı eşanjör + hortumlar + yıkama bağlantısı
  K.add(K.box(0.6, 0.01, 0.2, K.M('clcs', 0x3c7fd0, { metal: 0.6 })), 'pwc-cooling', [0, -0.5, 0], { at: [-0.05, -0.2, -0.16], rot: [-0.38, 0, 0], label: 'Gövde altı soğutma eşanjörü (kapalı devre)' });
  K.add(K.tube([[ex(-0.3), 0.15, 0.14], [-0.4, -0.05, 0.1], [-0.2, -0.14, -0.1]], 0.012, K.M('cool', 0x3c7fd0)), 'pwc-cooling', [0, -0.2, 0], { label: 'Soğutma hortumu' });
  K.add(K.tube([[0.25, -0.14, -0.12], [0.3, 0.05, 0.05], [ex(0.2), 0.2, 0.1]], 0.012, K.M('cool', 0x3c7fd0)), 'pwc-cooling', [0, -0.2, 0], { label: 'Soğutma dönüş hortumu' });
  K.add(K.cylX(0.02, 0.05, K.M('flush', 0xe0b020)), 'flush-port', [0.3, 0, 0], { at: [L1 - 0.02, 0.28, -0.3] });
  // yakıt, akü, gidon
  K.add(K.box(0.4, 0.2, 0.36, K.M('tankP', 0x8a8f94, { structural: true })), 'fuel-line', [0, 0.2, 0], { at: [-1.0, 0.12, 0], label: 'Yakıt tankı' });
  K.add(K.box(0.17, 0.15, 0.12, K.M('bat', 0x222222)), 'battery', [0, 0.25, 0], { at: [-0.55, 0.05, 0.2] });
  K.add(K.cyl(0.025, 0.4, mDark), 'pwc-steering', [0, 0.35, 0], { at: [-0.55, 0.55, 0], rot: [0, 0, 0.35], label: 'Gidon kolonu' });
  K.add(K.cylZ(0.015, 0.6, mDark), 'pwc-steering', [0, 0.35, 0], { at: [-0.62, 0.74, 0], label: 'Gidon' });
  K.add(K.box(0.04, 0.03, 0.06, K.M('trig', 0xd04545)), 'pwc-steering', [0, 0.35, 0], { at: [-0.6, 0.72, 0.26], label: 'Gaz tetiği' });
  K.add(K.tube([[-0.58, 0.55, 0.0], [-0.2, 0.25, -0.3], [0.8, 0.2, -0.3], [1.4, 0.06, -0.08]], 0.005, mDark), 'pwc-steering', [0, 0.2, 0], { label: 'Direksiyon kablosu (dümen nozuluna)' });
  K.add(K.cylX(0.012, 0.03, K.M('kill', 0xd04545)), 'kill-switch', [0, 0.35, 0], { at: [-0.64, 0.7, -0.1], label: 'Acil stop klipsi' });

  K.updaters.push((theta, dt) => {
    sh.obj.rotation.x = theta * DEG; K.place(sh, SX0 + shaftLen / 2, 0.03, 0);
    impIt.obj.rotation.x = theta * DEG; K.place(impIt, 1.12, PY, 0);
    steerIt.obj.rotation.y = Math.sin(theta * DEG * 0.25) * 0.35; K.place(steerIt, 1.42, PY, 0);
    K.place(bucketIt, 1.42, PY + 0.1, 0);
    jet.scale.set(1, 0.95 + 0.05 * Math.sin(theta * 0.3), 0.95 + 0.05 * Math.sin(theta * 0.3));
  });
  return K.finish();
}
