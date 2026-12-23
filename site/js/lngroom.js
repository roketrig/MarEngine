// LNG gemisi – buhar türbinli makine dairesi (şematik). Birim: metre.
// Eksenler: +X kıç, −X baş; −Z iskele, +Z sancak. Seviyeler: 0 tank top, 5 alt, 9.5 orta, 14 üst, 20 güverte
import * as THREE from '../vendor/three/three.module.min.js';
import { kit, propeller } from './marine.js';
import * as D from './details.js';

const Y = { TT: 0, LP: 5, MP: 9.5, UP: 14, DK: 20 };
const levelOf = (y) => (y < 4.9 ? 0 : y < 9.4 ? 1 : y < 13.9 ? 2 : y < 19.9 ? 3 : 4);

export function buildLngRoom() {
  const K = kit();
  const DEG = Math.PI / 180;
  // seviye bilgili ekleme
  const A = (obj, part, at, label, lvl) => {
    const L = lvl ?? levelOf(at ? at[1] : 0);
    const it = K.add(obj, part, [0, L * 3, 0], { at, label });
    obj.traverse(m => { if (m.isMesh) m.userData.level = L; });
    return it;
  };
  const M = K.M;
  const mHull = M('hull', 0x6d7884, { structural: true, double: true, rough: 0.8 });
  const mDeck = M('deck', 0x56616c, { structural: true, double: true, rough: 0.85 });
  const mBoiler = M('boiler', 0xc9ccd0, { structural: true, double: true, metal: 0.3, rough: 0.6 });
  const mCasing = M('casing', 0xd0703c, { metal: 0.4 });
  const mTurb = M('turb', 0x3f6e8f, { metal: 0.5, rough: 0.4 });
  const mGear = M('gear', 0x2f5470, { metal: 0.5 });
  const mCond = M('cond', 0x3c7fd0, { metal: 0.4 });
  const mPump = M('pump', 0x3f7f9f, { metal: 0.4 });
  const mMotor = M('motor', 0x356f9e);
  const mGas = M('gas', 0x5fb36b, { metal: 0.4 });
  const mGasD = M('gasD', 0x3d8a4a, { metal: 0.4 });
  const mCargo = M('cargo', 0x8a6cc0, { metal: 0.4 });
  const mSteam = M('steamP', 0xc8ccd0, { metal: 0.5, rough: 0.4 });
  const mFeed = M('feed', 0x2f6fb0, { metal: 0.4 });
  const mSea = M('sea', 0x2f9e5f, { metal: 0.35 });
  const mShaft = M('shaftM', 0xb08a5a, { metal: 0.85, rough: 0.25 });
  const mBronze = M('bronze', 0xc08a3e, { metal: 0.9, rough: 0.2 });
  const mElec = M('elec', 0x2d4b66);
  const mScreen = M('screen', 0x66ccff, { emissive: 0x2288cc, ei: 0.7 });
  const mRed = M('red', 0xd04545);
  const mFunnel = M('funnelM', 0x8a96a3, { structural: true, double: true, transparent: true, opacity: 0.22 });
  const mWall = M('wall', 0x9fb4c4, { structural: true, double: true, transparent: true, opacity: 0.16 });
  const { box, cyl, cylX, cylZ } = K;
  const XF = -15, XA = 14;

  // ── tekne ve platformlar ──
  A(box(XA - XF, 0.1, 21, mHull), 'hull-lng', [(XF + XA) / 2, -0.05, 0], 'Tank top', 0);
  A(box(XA - XF, 20, 0.1, mHull), 'hull-lng', [(XF + XA) / 2, 10, -10.5], 'İskele bordası', 0);
  for (const x of [XF, XA]) A(box(0.1, 20, 21, M('bh', 0x6d7884, { structural: true, double: true, transparent: true, opacity: 0.35 })), 'hull-lng', [x, 10, 0], 'Perde', 0);
  for (const y of [Y.LP, Y.MP, Y.UP]) {
    for (const [x0, x1, z0, z1] of [[XF, -9, -10.4, -4.5], [-3, XA, -10.4, -4.5], [XF, -9, 4.5, 10.4], [-3, XA, 4.5, 10.4], [-9, -3, -10.4, -9.3], [-9, -3, 9.3, 10.4], [XF, -9, -4.5, 4.5], [6, XA, -4.5, 4.5]])
      A(box(x1 - x0, 0.12, z1 - z0, mDeck), 'hull-lng', [(x0 + x1) / 2, y - 0.06, (z0 + z1) / 2], 'Platform');
    A(new THREE.Mesh(D.railingGeo([[-9, y, -4.5], [6, y, -4.5]], 1.0, { r: 0.03 }), M('rail', 0xe0b020)), 'hull-lng', [0, 0, 0], 'Korkuluk', levelOf(y));
    A(new THREE.Mesh(D.railingGeo([[-9, y, 4.5], [6, y, 4.5]], 1.0, { r: 0.03 }), M('rail', 0xe0b020)), 'hull-lng', [0, 0, 0], 'Korkuluk', levelOf(y));
  }

  // ── ana kazanlar (iskele ve sancak) ──
  for (const s of [-1, 1]) {
    const z = s * 6.8, x = -6;
    A(box(5.5, 11, 4.8, mBoiler), 'main-boiler', [x, Y.LP + 5.5, z], s < 0 ? 'No.1 ana kazan (iskele)' : 'No.2 ana kazan (sancak)', 1);
    A(cylX(0.75, 6.2, mCasing), 'main-boiler', [x, Y.LP + 10.4, z], 'Buhar dramı', 3);
    A(cylX(0.55, 6.0, mCasing), 'main-boiler', [x, Y.LP + 0.9, z], 'Su dramı', 1);
    for (let k = 0; k < 3; k++) A(cyl(0.18, 0.5, M('gauge', 0x9fd4ff, { transparent: true, opacity: 0.6 })), 'main-boiler', [x - 3.1, Y.LP + 9.8 + k * 0.01, z + (k - 1) * 0.6], 'Su seviye göstergesi', 3);
    // kızdırıcı başlıkları
    A(cylZ(0.3, 4.0, M('sh', 0xa0522d, { metal: 0.6 })), 'superheater', [x + 2.9, Y.LP + 8.5, z], 'Kızdırıcı çıkış başlığı', 2);
    // brülörler (kazan önü, baş tarafa bakar)
    for (let k = 0; k < 3; k++) {
      A(cylX(0.32, 0.8, M('burner', 0x5a6168, { metal: 0.6 })), 'burner', [x - 3.15, Y.MP + 1.2, z + (k - 1) * 1.3], 'Brülör', 2);
      A(cylX(0.12, 0.6, mGas), 'burner', [x - 3.75, Y.MP + 1.2, z + (k - 1) * 1.3], 'Gaz meme bağlantısı', 2);
    }
    // FD fan
    A(cyl(1.1, 1.3, M('fan', 0x4a5560, { metal: 0.5 })), 'fd-fan', [x - 5.5, Y.UP + 0.7, z], 'Cebri hava fanı', 3);
    A(cylX(0.5, 1.0, mMotor), 'fd-fan', [x - 4.4, Y.UP + 0.7, z], 'Fan motoru', 3);
    A(new THREE.Mesh(D.pipeGeo([[x - 5.5, Y.UP + 1.4, z], [x - 5.5, Y.UP + 2.4, z], [x - 3.3, Y.UP + 2.4, z]], 0.45, { flanges: 'ends', flangeCount: 12 }), M('duct', 0x8a96a3, { metal: 0.4 })), 'fd-fan', [0, 0, 0], 'Hava kanalı', 3);
    // kazan bacası
    A(new THREE.Mesh(D.pipeGeo([[x, Y.LP + 11.2, z], [x, Y.DK + 1, z], [-1, Y.DK + 3, s * 2.2], [-1, Y.DK + 9, s * 2.2]], 0.7, { flanges: [] }), M('uptake', 0x9b8e86, { metal: 0.4 })), 'funnel-lng', [0, 0, 0], 'Kazan bacası (uptake)', 4);
  }

  // ── türbinler, redüksiyon dişlisi, kondenser ──
  A(box(3.2, 2.0, 2.0, mTurb), 'hp-turbine', [1.2, 2.4, -2.2], undefined, 0);
  A(cylX(0.95, 3.4, mTurb), 'hp-turbine', [1.2, 2.4, -2.2], 'HP türbin gövdesi', 0);
  A(cylX(1.5, 3.6, mTurb), 'lp-turbine', [1.2, 3.0, 2.0], undefined, 0);
  A(box(3.4, 1.0, 3.0, mTurb), 'lp-turbine', [1.2, 2.0, 2.0], 'LP egzoz gövdesi', 0);
  A(box(3.2, 4.2, 4.4, mGear), 'reduction-gear', [5.0, 2.4, 0], undefined, 0);
  A(cylX(0.4, 1.2, mTurb), 'turning-gear-lng', [5.2, 4.9, -1.2], undefined, 0);
  A(box(0.9, 0.5, 0.5, mMotor), 'turning-gear-lng', [5.2, 4.9, -0.5], 'Virador motoru', 0);
  A(new THREE.Mesh(D.pipeGeo([[2.9, 2.4, -2.2], [3.4, 2.4, -2.2], [3.4, 2.4, -1.2]], 0.3, { flanges: 'ends', flangeCount: 10 }), mSteam), 'hp-turbine', [0, 0, 0], 'Çapraz geçiş borusu (HP → LP)', 0);
  A(box(4.0, 1.6, 4.0, mCond), 'main-condenser', [1.2, 0.8, 2.0], undefined, 0);
  A(cylX(0.5, 0.6, mCond), 'main-condenser', [-1.1, 0.6, 2.0], 'Su kutusu', 0);
  A(new THREE.Mesh(D.pipeGeo([[-1.4, 0.6, 2.0], [-3.0, 0.6, 2.0], [-3.0, 0.6, 9.8]], 0.4, { flanges: 'all', flangeCount: 12 }), mSea), 'circ-pump-lng', [0, 0, 0], 'Deniz suyu sirkülasyon hattı', 0);
  A(cyl(0.7, 1.4, mPump), 'circ-pump-lng', [-3.0, 0.7, 8.2], 'Ana sirkülasyon pompası', 0);
  A(cyl(0.5, 1.2, mMotor), 'circ-pump-lng', [-3.0, 2.0, 8.2], 'Pompa motoru', 0);
  for (const [z, lb] of [[4.8, 'Ana kondens pompası'], [5.8, 'Yardımcı kondens pompası']]) {
    A(cyl(0.3, 1.0, mFeed), 'condensate-pump', [3.6, 0.5, z], lb, 0);
    A(cyl(0.25, 0.9, mMotor), 'condensate-pump', [3.6, 1.45, z], lb + ' motoru', 0);
  }
  A(cylX(0.4, 1.6, mFeed), 'gland-condenser', [4.0, Y.LP + 0.9, 6.0], undefined, 1);
  A(cyl(0.25, 0.4, mMotor), 'gland-condenser', [4.6, Y.LP + 1.5, 6.0], 'Conta buharı egzoz fanı', 1);
  // şaft ve pervane
  const sh = A(cylX(0.35, XA + 4 - 6.6, mShaft), 'shaft', [6.6 + (XA + 4 - 6.6) / 2, 2.4, 0], 'Ara şaft', 0);
  for (const x of [9, 12]) A(box(0.6, 1.8, 1.2, M('brg', 0x6d7680)), 'shaft', [x, 1.0, 0], 'Ara şaft yatağı', 0);
  const prop = propeller(K, { r: 3.2, hubR: 0.6, blades: 4, mat: mBronze, at: [XA + 5, 2.4, 0], ex: [2, 0, 0], dir: -1 });
  prop.obj.traverse(m => { if (m.isMesh) m.userData.level = 0; });

  // ── deaeratör ve besleme pompaları ──
  A(cylX(1.1, 5.5, M('dea', 0x5a8fc0, { metal: 0.4 })), 'deaerator', [3.0, Y.UP + 2.5, -7.5], undefined, 3);
  for (const x of [1.0, 5.0]) A(box(0.4, 1.8, 0.4, M('stand', 0x6d7680)), 'deaerator', [x, Y.UP + 0.9, -7.5], 'Deaeratör ayağı', 3);
  for (const [x, lb] of [[-1.5, 'No.1 türbinli ana besleme pompası'], [1.2, 'No.2 türbinli ana besleme pompası']]) {
    A(cylX(0.45, 1.4, mFeed), 'main-feed-pump', [x, 0.7, -7.2], lb, 0);
    A(cylX(0.6, 1.0, M('fpt', 0x3f6e8f, { metal: 0.5 })), 'main-feed-pump', [x + 1.2, 0.8, -7.2], 'Pompa tahrik türbini (Curtis)', 0);
  }
  A(new THREE.Mesh(D.pipeGeo([[3.0, Y.UP + 1.4, -7.5], [3.0, 1.6, -7.5], [-1.5, 1.6, -7.5], [-1.5, 1.2, -7.2]], 0.18, { flanges: 'all' }), mFeed), 'main-feed-pump', [0, 0, 0], 'Besleme pompası emiş hattı (deaeratörden)', 0);
  A(new THREE.Mesh(D.pipeGeo([[-2.2, 0.7, -7.2], [-4.0, 0.7, -7.2], [-4.0, Y.LP + 1.5, -6.5]], 0.15, { flanges: 'all' }), mFeed), 'main-feed-pump', [0, 0, 0], 'Besleme suyu basma hattı (kazana)', 0);
  A(new THREE.Mesh(D.pipeGeo([[3.6, 1.0, 4.8], [3.6, Y.LP + 0.9, 5.0], [3.2, Y.LP + 0.9, 6.0]], 0.12, { flanges: 'ends' }), mFeed), 'condensate-pump', [0, 0, 0], 'Kondens hattı', 0);
  A(new THREE.Mesh(D.pipeGeo([[4.8, Y.LP + 0.9, 6.0], [6.5, Y.LP + 0.9, 6.0], [6.5, Y.UP + 2.5, 6.0], [6.5, Y.UP + 2.5, -7.5], [5.75, Y.UP + 2.5, -7.5]], 0.12, { flanges: 'all' }), mFeed), 'condensate-pump', [0, 0, 0], 'Kondens hattı (deaeratöre)', 1);
  // ana buhar hattı: kızdırıcılardan HP türbine
  A(new THREE.Mesh(D.pipeGeo([[-3.1, Y.LP + 8.5, -6.8], [-1.5, Y.LP + 8.5, -6.8], [-1.5, Y.LP + 8.5, 0], [-1.5, 3.8, 0], [-0.4, 3.8, -2.2], [-0.4, 2.4, -2.2]], 0.28, { flanges: 'all', flangeCount: 10 }), mSteam), 'superheater', [0, 0, 0], 'Ana buhar hattı (HP türbine)', 2);
  A(new THREE.Mesh(D.pipeGeo([[-3.1, Y.LP + 8.5, 6.8], [-1.5, Y.LP + 8.5, 6.8], [-1.5, Y.LP + 8.5, 0]], 0.28, { flanges: 'all', flangeCount: 10 }), mSteam), 'superheater', [0, 0, 0], 'Ana buhar hattı (sancak kazan)', 2);
  A(box(0.7, 0.7, 0.7, mRed), 'hp-turbine', [-0.4, 3.4, -2.2], 'Manevra valfleri (ileri / geri)', 0);

  // ── türbo jeneratörler, dizel jeneratör, ECR ──
  for (const [x, lb] of [[8.5, 'No.1 türbo jeneratör'], [8.5, 'No.2 türbo jeneratör']].map((v, i) => [v[0], v[1], i])) {}
  [[8.0, -7.6, 'No.1 türbo jeneratör'], [8.0, -5.0, 'No.2 türbo jeneratör']].forEach(([x, z, lb]) => {
    A(box(4.0, 0.3, 1.8, M('skid', 0x4a525a)), 'turbo-gen', [x, Y.MP + 0.15, z], lb + ' – şase', 2);
    A(cylX(0.8, 1.6, mTurb), 'turbo-gen', [x - 1.0, Y.MP + 1.1, z], lb + ' – türbin', 2);
    A(cylX(0.9, 1.8, M('alt', 0x5a4f8a, { metal: 0.4 })), 'turbo-gen', [x + 1.0, Y.MP + 1.15, z], lb + ' – alternatör', 2);
  });
  A(box(4.0, 1.4, 1.4, M('dg', 0x6f8a78)), 'diesel-gen-lng', [8.0, Y.MP + 1.0, 7.0], 'Dizel motor', 2);
  A(cylX(0.75, 1.6, M('alt', 0x5a4f8a)), 'diesel-gen-lng', [10.8, Y.MP + 1.0, 7.0], 'Alternatör', 2);
  // ECR
  for (const z of [4.8, 10.3]) A(box(6, 3, 0.05, mWall), 'ecr-lng', [-12, Y.MP + 1.5, z], 'Kontrol odası duvarı', 2);
  A(box(0.05, 3, 5.5, mWall), 'ecr-lng', [-9, Y.MP + 1.5, 7.55], 'Kontrol odası duvarı', 2);
  A(box(3.0, 0.9, 0.8, mElec), 'ecr-lng', [-12, Y.MP + 0.45, 6.5], 'Kontrol konsolu', 2);
  for (let k = 0; k < 3; k++) A(box(0.7, 0.45, 0.04, mScreen), 'ecr-lng', [-13 + k, Y.MP + 1.15, 6.15], 'İzleme ekranı (kazan / türbin / gaz)', 2);
  A(box(0.9, 1.2, 0.1, M('info', 0xe0b020)), 'propulsion-options', [-12, Y.MP + 1.6, 10.2], 'Tahrik seçenekleri panosu', 2);
  for (let k = 0; k < 5; k++) A(box(0.9, 2.2, 0.6, mElec), 'ecr-lng', [-14.2 + k * 1.0, Y.MP + 1.1, 9.8], 'Ana pano', 2);

  // ── BOG hattı ve gaz sistemi ──
  const gasPath = [[-14, Y.DK + 1.2, -2], [-10, Y.DK + 1.2, -2], [-10, Y.UP + 4.5, -2], [-10, Y.UP + 4.5, -3.8], [-10, Y.MP + 1.2, -3.8], [-9.8, Y.MP + 1.2, -6.8]];
  A(new THREE.Mesh(D.pipeGeo(gasPath, 0.22, { flanges: 'all' }), M('gasOuter', 0x5fb36b, { transparent: true, opacity: 0.45, metal: 0.3 })), 'bog-supply', [0, 0, 0], 'Çift cidarlı gaz borusu (dış cidar, havalandırmalı)', 2);
  A(new THREE.Mesh(D.pipeGeo(gasPath, 0.09, { flanges: [] }), mGasD), 'bog-supply', [0, 0, 0], 'İç gaz borusu', 2);
  A(new THREE.Mesh(D.pipeGeo([[-9.8, Y.MP + 1.2, -6.8], [-9.8, Y.MP + 1.2, 6.8]], 0.09, { flanges: [] }), mGasD), 'bog-supply', [0, 0, 0], 'Kazan gaz dağıtım hattı', 2);
  A(box(1.2, 1.0, 1.0, mGas), 'master-gas-valve', [-10, Y.UP + 4.5, -2.0], 'Ana gaz valfi (makine dairesi girişi)', 3);
  for (const s of [-1, 1]) {
    A(box(1.4, 1.6, 1.2, M('gvu', 0x3d8a4a, { metal: 0.4 })), 'master-gas-valve', [-10.6, Y.MP + 0.8, s * 6.8], 'Gaz valf ünitesi (çift blok + tahliye)', 2);
    A(cyl(0.06, 3.0, mGas), 'master-gas-valve', [-10.6, Y.MP + 3.1, s * 6.8], 'Tahliye (vent) borusu – güverteye', 2);
  }
  // gaz dedektörleri
  for (const [x, y, z] of [[-9, Y.MP + 3.4, -6.8], [-9, Y.MP + 3.4, 6.8], [-10.6, Y.MP + 1.8, -6.8], [-10.6, Y.MP + 1.8, 6.8], [-10, Y.UP + 5.2, -2.6], [0, Y.UP + 5.5, 0]]) A(box(0.25, 0.25, 0.15, M('gd', 0xe0b020)), 'gas-detector', [x, y, z], 'Gaz dedektörü', levelOf(y));

  // ── güverte: kargo kompresör dairesi ──
  A(box(12, 0.15, 7, mDeck), 'hull-lng', [-20, Y.DK, 0], 'Güverte', 4);
  for (const [w, h, d, x, z] of [[10, 4, 0.08, -20, -3.4], [10, 4, 0.08, -20, 3.4], [0.08, 4, 6.8, -25, 0], [0.08, 4, 6.8, -15, 0]]) A(box(w, h, d, mWall), 'hd-compressor', [x, Y.DK + 2, z], 'Kargo kompresör dairesi', 4);
  for (const [x, z, lb] of [[-23, -1.8, 'HD kompresör (yükleme buharı)'], [-23, 1.8, 'HD kompresör'], [-19.5, -1.8, 'LD kompresör (yakıt gazı)'], [-19.5, 1.8, 'LD kompresör']]) {
    A(cyl(0.8, 1.2, mCargo), 'hd-compressor', [x, Y.DK + 0.75, z], lb, 4);
    A(box(1.0, 0.8, 1.0, M('cbox', 0x6a4f9e)), 'hd-compressor', [x, Y.DK + 0.5, z + (z < 0 ? -0.9 : 0.9)], 'Dişli kutusu', 4);
  }
  A(cylX(0.5, 2.6, mSteam), 'gas-heater', [-16.8, Y.DK + 1.0, -1.8], 'Gaz ısıtıcı', 4);
  A(cylX(0.45, 2.4, M('vap', 0x9a7ad0, { metal: 0.4 })), 'vaporizer', [-16.8, Y.DK + 1.0, 1.8], 'Zorla buharlaştırıcı', 4);
  A(new THREE.Mesh(D.pipeGeo([[-19.5, Y.DK + 1.4, -1.8], [-17.5, Y.DK + 2.6, -1.8], [-15.5, Y.DK + 2.6, -2], [-14, Y.DK + 1.2, -2]], 0.18, { flanges: 'all' }), mGas), 'bog-supply', [0, 0, 0], 'Yakıt gazı hattı (makine dairesine)', 4);
  // baca ve GCU
  A(box(7, 12, 8, mFunnel), 'funnel-lng', [-1, Y.DK + 6, 0], 'Baca', 4);
  A(cyl(1.3, 5, M('gcu', 0x8a5a32, { metal: 0.4 })), 'gcu', [1.0, Y.DK + 4.5, 0], undefined, 4);
  A(cyl(0.35, 4, M('gcuS', 0x9b8e86)), 'gcu', [1.0, Y.DK + 9.0, 0], 'GCU egzoz çıkışı', 4);

  K.updaters.push((theta) => {
    sh.obj.rotation.x = theta * DEG; K.place(sh, sh.base.x, sh.base.y, sh.base.z);
    prop.obj.rotation.x = theta * DEG; K.place(prop, XA + 5, 2.4, 0);
  });
  return K.finish();
}
