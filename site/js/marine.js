// Yat ve tekne motorları – ortak 3D kütüphane (şematik)
// kit(): malzeme, geometri, parça kaydı, patlatma, röntgen, kesit
// engineCore(): sıralı / V, 2 veya 4 zamanlı, dizel veya benzinli çalışan motor çekirdeği
import * as THREE from '../vendor/three/three.module.min.js';
import * as D from './details.js';

const DEG = Math.PI / 180;
export const wrap = (a, m) => ((a % m) + m) % m;

export function kit() {
  const root = new THREE.Group();
  const items = [];
  const mats = {};
  const updaters = [];
  const sectionPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const K = { root, items, mats, updaters, ef: 0 };

  K.M = (key, color, o = {}) => {
    if (!mats[key]) {
      const m = new THREE.MeshStandardMaterial({
        color, metalness: o.metal ?? 0.45, roughness: o.rough ?? 0.5,
        side: o.double ? THREE.DoubleSide : THREE.FrontSide,
        transparent: !!o.transparent, opacity: o.opacity ?? 1,
        emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1,
        depthWrite: !(o.transparent && (o.opacity ?? 1) < 0.5),
      });
      m.userData = { structural: !!o.structural, baseOpacity: o.opacity ?? 1, baseTransparent: !!o.transparent };
      mats[key] = m;
    }
    return mats[key];
  };
  K.box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  K.cyl = (r, h, m, s = 20) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, s), m);
  K.cone = (r0, r1, h, m, s = 20) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, s), m);
  K.cylX = (r, h, m, s = 20) => { const c = K.cyl(r, h, m, s); c.geometry.rotateZ(Math.PI / 2); return c; };
  K.cylZ = (r, h, m, s = 20) => { const c = K.cyl(r, h, m, s); c.geometry.rotateX(Math.PI / 2); return c; };
  K.ringY = (ri, ro, h, m, s = 32) => new THREE.Mesh(new THREE.LatheGeometry([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]].map(p => new THREE.Vector2(...p)), s), m);
  K.ringX = (ri, ro, h, m, s = 32) => { const r = K.ringY(ri, ro, h, m, s); r.geometry.rotateZ(Math.PI / 2); return r; };
  K.lathe = (pts, m, s = 32) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), s), m);
  K.tube = (pts, r, m, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.2), seg, r, 8, false), m);
  K.tag = (obj, part, o = {}) => { obj.traverse(m => { if (m.isMesh) { m.userData.part = part; if (o.label) m.userData.label = o.label; if (o.cyl !== undefined) m.userData.cyl = o.cyl; if (o.variant) m.userData.variant = o.variant; } }); return obj; };

  // parça ekle: ex = patlatma vektörü (ebeveyn koordinatında)
  K.add = (obj, part, ex = [0, 0, 0], o = {}) => {
    if (o.at) obj.position.set(...o.at);
    if (o.rot) obj.rotation.set(...o.rot);
    K.tag(obj, part, o);
    (o.parent || root).add(obj);
    const it = { obj, explode: new THREE.Vector3(...ex), base: obj.position.clone(), anim: !!o.anim };
    items.push(it);
    return it;
  };
  K.place = (it, x, y, z) => it.obj.position.set(x, y, z).addScaledVector(it.explode, K.ef);

  K.finish = (opts = {}) => {
    const pickables = [];
    root.traverse(o => { if (o.isMesh && o.userData.part && !o.userData.noPick) pickables.push(o); });
    const state = { xray: false, section: false };
    const refresh = () => {
      for (const m of Object.values(mats)) {
        const u = m.userData;
        let op = u.baseOpacity, tr = u.baseTransparent;
        if (state.xray && u.structural) { op = Math.min(op, 0.1); tr = true; }
        m.opacity = op; m.transparent = tr; m.depthWrite = op > 0.5;
        m.clippingPlanes = state.section && u.structural ? [sectionPlane] : null;
        m.needsUpdate = true;
      }
    };
    return {
      root, pickables,
      update: (theta, dt) => { for (const f of updaters) f(theta, dt); },
      setExplode: (f) => { K.ef = f; for (const it of items) if (!it.anim) it.obj.position.copy(it.base).addScaledVector(it.explode, f); },
      setXray: (b) => { state.xray = b; refresh(); },
      setSection: (b) => { state.section = b; refresh(); },
      ...opts,
    };
  };
  return K;
}

// ─────────────────────────────────────────────────────────────
// Motor çekirdeği (yerel eksen: krank mili = X, silindirler +Y; V'de bank açısıyla döner)
// o: { n, bore, stroke, pitch, phases[], cycle(360|720), banks:[deg], four, diesel,
//      ports(2T), stator, flywheelEnd(+1), sump, parent, colors }
// ─────────────────────────────────────────────────────────────
export function engineCore(K, o) {
  const g = new THREE.Group();
  (o.parent || K.root).add(g);
  const banks = o.banks || [0];
  const nb = o.n / banks.length;
  const bore = o.bore, rb = bore / 2, R = o.stroke / 2, L = o.stroke * 1.75;
  const P2T = bore * 0.5, PH = bore * 0.85;
  const deck = R + L + P2T + 0.004;
  const headH = bore * 0.62;
  const pitch = o.pitch;
  const cycle = o.cycle || (o.four ? 720 : 360);
  const xOf = (k, b) => (k - (nb - 1) / 2) * pitch + (banks.length > 1 ? (b === 0 ? -1 : 1) * bore * 0.22 : 0);
  const xMin = xOf(0, 0) - pitch / 2 - 0.02, xMax = xOf(nb - 1, banks.length - 1) + pitch / 2 + 0.02;
  const len = xMax - xMin, xc = (xMin + xMax) / 2;
  const fe = o.flywheelEnd ?? 1;
  const C = o.colors || {};

  const mBlock = K.M('eBlock', C.block ?? 0x7b8794, { structural: true, double: true, rough: 0.55 });
  const mHead = K.M('eHead', C.head ?? 0x8f9aa6, { structural: true, double: true, rough: 0.5 });
  const mCover = K.M('eCover', C.cover ?? 0xb03a2e, { structural: true, double: true, rough: 0.4 });
  const mLiner = K.M('eLiner', 0x9aa3ab, { structural: true, double: true, metal: 0.6, rough: 0.35 });
  const mSteel = K.M('steel', 0xb9c0c7, { metal: 0.8, rough: 0.25 });
  const mBright = K.M('bright', 0xdfe5ea, { metal: 0.9, rough: 0.2 });
  const mMoving = K.M('moving', 0xc9a227, { metal: 0.7, rough: 0.3 });
  const mDark = K.M('dark', 0x2a2f35, { rough: 0.6 });
  const mRing = K.M('rings', 0x333333, { metal: 0.8 });

  // ── krank karteri (blok alt kısmı) ──
  const ccH = R + bore * 0.35;
  K.add(K.box(len, ccH + R * 0.6, (R + bore * 0.45) * 2, mBlock), 'block', [0, 0, 0], { at: [xc, (ccH - R * 0.6) / 2, 0], parent: g });
  if (o.sump !== false) K.add(K.box(len * 0.92, bore * 0.9, (R + bore * 0.4) * 2, K.M('eSump', C.sump ?? 0x5e6873, { structural: true, double: true })), o.four ? 'oil-sump' : 'block', [0, -0.25, 0], { at: [xc, -R * 0.6 - bore * 0.45, 0], parent: g });

  // ── bank blokları, kapaklar ──
  const bankGroups = banks.map((bdeg, b) => {
    const bg = new THREE.Group(); bg.rotation.x = bdeg * DEG; g.add(bg);
    const y0 = ccH * 0.6, h = deck - y0;
    K.add(K.box(len, h, bore + 0.03, mBlock), 'block', [0, 0, 0], { at: [xc, y0 + h / 2, 0], parent: bg });
    K.add(K.box(len, headH, bore + 0.05, mHead), 'cyl-head', [0, bore * 2.2, 0], { at: [xc, deck + headH / 2, 0], parent: bg });
    if (o.four) K.add(K.box(len * 0.96, bore * 0.42, bore + 0.03, mCover), 'cyl-head', [0, bore * 4.2, 0], { at: [xc, deck + headH + bore * 0.21, 0], parent: bg, label: 'Külbütör / kam kapağı' });
    return bg;
  });

  // ── krank mili ──
  const crank = new THREE.Group(); g.add(crank);
  const crankIt = { obj: crank, explode: new THREE.Vector3(0, -bore * 2, 0), base: new THREE.Vector3(), anim: true }; K.items.push(crankIt);
  const pinX = []; for (let k = 0; k < nb; k++) pinX.push((k - (nb - 1) / 2) * pitch);
  K.add(K.cylX(bore * 0.26, len + 0.05, mSteel), 'crankshaft', [0, 0, 0], { at: [xc, 0, 0], parent: crank });
  // her krank: pim açısı = ilk silindir fazından
  const cylInfo = [];
  for (let b = 0; b < banks.length; b++) for (let k = 0; k < nb; k++) {
    const i = b * nb + k;
    const ph = o.phases[i];
    cylInfo.push({ i, b, k, bank: banks[b], pin: wrap(ph - banks[b], 360), ph, x: xOf(k, b) });
  }
  for (let k = 0; k < nb; k++) {
    const pinA = cylInfo[k].pin;
    const tg = new THREE.Group(); tg.position.x = pinX[k]; tg.rotation.x = -pinA * DEG; crank.add(tg);
    for (const s of [-1, 1]) {
      K.add(K.box(bore * 0.12, R + bore * 0.55, bore * 0.7, mSteel), 'crankshaft', [0, 0, 0], { at: [s * (pitch * 0.5 - bore * 0.1), R / 2 - bore * 0.05, 0], parent: tg });
      K.add(K.box(bore * 0.12, bore * 0.35, bore * 0.95, mDark), 'crankshaft', [0, 0, 0], { at: [s * (pitch * 0.5 - bore * 0.1), -bore * 0.38, 0], parent: tg, label: 'Karşı ağırlık' });
    }
    K.add(K.cylX(bore * 0.24, pitch * 0.7, mBright), 'crankshaft', [0, 0, 0], { at: [0, R, 0], parent: tg, label: 'Krank muylusu' });
  }
  const fx = fe > 0 ? xMax + 0.03 : xMin - 0.03;
  const flyR = Math.max(R + L * 0.25, bore * 1.25);
  K.add(K.cylX(flyR, bore * 0.3, K.M('fly', 0x8d969f, { metal: 0.8 }), 40), 'flywheel', [fe * bore * 2.5, 0, 0], { at: [fx, 0, 0], parent: crank });
  K.add(K.cylX(flyR + 0.008, bore * 0.18, K.M('teeth', 0x6d7680, { metal: 0.8 }), 60), 'flywheel', [fe * bore * 2.5, 0, 0], { at: [fx, 0, 0], parent: crank, label: 'Marş dişli çemberi' });
  if (o.stator) K.add(K.cylX(flyR * 0.62, bore * 0.25, K.M('stator', 0xb87333, { metal: 0.8 })), 'stator', [fe * bore * 1.6, 0, 0], { at: [fx - fe * bore * 0.3, 0, 0], parent: g });

  // ── silindirler ──
  const refs = [];
  const PORT_EX = deck - o.stroke * 0.62, PORT_TR = deck - o.stroke * 0.78; // 2T port üst kenarları (piston tepesi seviyesi)
  for (const c of cylInfo) {
    const bg = bankGroups[c.b];
    const ref = { ...c };
    const linerBot = deck - o.stroke - PH - 0.01;
    K.add(K.ringY(rb + 0.001, rb + 0.008, deck - linerBot, mLiner), 'block', [0, bore * 0.8, 0], { at: [c.x, (deck + linerBot) / 2, 0], parent: bg, cyl: c.i, label: 'Silindir gömleği' });
    if (!o.four && o.ports) {
      // egzoz portu (+Z), transfer portları (±X yanları)
      K.add(K.box(bore * 0.45, deck - o.stroke * 0.62 - PORT_TR + 0.03, 0.012, K.M('portEx', 0x8c4a2a)), 'ports', [0, bore * 0.8, 0], { at: [c.x, PORT_EX - bore * 0.2, rb + 0.009], parent: bg, cyl: c.i, label: 'Egzoz portu' });
      for (const s of [-1, 1]) K.add(K.box(0.012, bore * 0.28, bore * 0.32, K.M('portTr', 0x3c8fd0)), 'ports', [0, bore * 0.8, 0], { at: [c.x + s * (rb + 0.009), PORT_TR - bore * 0.14, -bore * 0.1], parent: bg, cyl: c.i, label: 'Transfer portu' });
    }
    const pPts = [[0, -PH], [rb - 0.002, -PH], [rb - 0.002, -PH * 0.45], [rb - 0.001, -PH * 0.42], [rb - 0.001, 0], [rb * 0.6, 0.002], [0, -0.003]];
    ref.piston = K.add(K.lathe(pPts, mMoving), 'piston', [0, bore * 3.2, 0], { parent: bg, cyl: c.i, anim: true });
    const rings = new THREE.Group();
    for (let r = 0; r < 3; r++) { const t = new THREE.Mesh(new THREE.TorusGeometry(rb, 0.0022, 5, 28), mRing); t.rotation.x = Math.PI / 2; t.position.y = -0.008 - r * bore * 0.08; rings.add(t); }
    ref.rings = K.add(rings, 'piston', [0, bore * 3.2, 0], { parent: bg, cyl: c.i, anim: true, label: 'Segmanlar' });
    const cr = new THREE.Group();
    const sh = K.box(bore * 0.14, L - bore * 0.5, bore * 0.2, mMoving); sh.position.y = L / 2; cr.add(sh);
    const be = K.box(bore * 0.3, bore * 0.32, bore * 0.62, mMoving); be.position.y = bore * 0.05; cr.add(be);
    const se = K.ringX(bore * 0.1, bore * 0.17, bore * 0.18, mMoving, 16); se.position.y = L; cr.add(se);
    ref.cr = K.add(cr, 'conrod', [0, bore * 1.2, 0], { parent: bg, cyl: c.i, anim: true });
    ref.cr.obj.position.x = c.x + (banks.length > 1 ? 0 : 0);
    // 4 zamanlı valfler + kam milleri
    if (o.four) {
      ref.v = [];
      for (const [dz, kind] of [[-rb * 0.42, 'in'], [rb * 0.42, 'ex']]) {
        const vg = new THREE.Group();
        const hd = K.cyl(bore * 0.17, 0.004, K.M(kind === 'in' ? 'vIn' : 'vEx', kind === 'in' ? 0x4fa3d9 : 0xd0703c, { metal: 0.6 }), 16); vg.add(hd);
        const st = K.cyl(0.0035, headH * 0.95, mBright, 6); st.position.y = headH * 0.47; vg.add(st);
        const sp = K.ringY(0.005, bore * 0.09, headH * 0.35, K.M('spring', 0x7a8a96, { metal: 0.7 }), 10); sp.position.y = headH * 0.8; vg.add(sp);
        const vIt = K.add(vg, 'valves', [0, bore * 3.6, 0], { parent: bg, cyl: c.i, anim: true, label: kind === 'in' ? 'Emme valfi' : 'Egzoz valfi' });
        vIt.base.set(c.x, deck + 0.002, dz);
        ref.v.push({ kind, it: vIt });
      }
    }
    // buji / enjektör
    if (o.diesel) {
      K.add(K.cyl(bore * 0.07, headH + bore * 0.5, K.M('inj', 0x7a4b2a), 10), 'injectors', [0, bore * 3, 0], { at: [c.x, deck + headH * 0.7, o.four ? 0 : 0], parent: bg, cyl: c.i });
      K.add(K.cyl(bore * 0.035, headH * 0.8, K.M('glow', 0xd0b040, { metal: 0.6 }), 8), 'glow-plugs', [0, bore * 3, bore], { at: [c.x + bore * 0.25, deck + headH * 0.55, -rb * 0.8], rot: [0.5, 0, 0], parent: bg, cyl: c.i });
    } else {
      K.add(K.cyl(bore * 0.08, headH * 0.9, K.M('plug', 0xe8e8e8, { rough: 0.3 }), 10), 'spark-plug', [0, bore * 3, 0], { at: [c.x, deck + headH * (o.four ? 1.1 : 0.85), 0], parent: bg, cyl: c.i });
      if (o.four) K.add(K.box(bore * 0.22, bore * 0.4, bore * 0.22, K.M('coil', 0x222222)), 'ignition', [0, bore * 4.6, 0], { at: [c.x, deck + headH + bore * 0.62, 0], parent: bg, cyl: c.i, label: 'Buji üstü bobin' });
      else K.add(K.box(bore * 0.2, bore * 0.2, bore * 0.2, K.M('cap', 0x222222)), 'ignition', [0, bore * 3.6, 0], { at: [c.x, deck + headH + bore * 0.4, 0], parent: bg, cyl: c.i, label: 'Buji başlığı ve kablo' });
    }
    // 2T: dil valf + emme (karter önü, bank -Y tarafı)
    if (!o.four) {
      K.add(K.box(pitch * 0.7, bore * 0.18, bore * 0.6, K.M('reed', 0x3c3c3c)), 'reed-valve', [0, -bore * 1.6, 0], { at: [c.x, -R - bore * 0.55, 0], parent: g, cyl: c.i });
      for (const s of [-1, 1]) K.add(K.box(pitch * 0.6, 0.003, bore * 0.22, K.M('reedPet', 0x8899aa, { metal: 0.6 })), 'reed-valve', [0, -bore * 1.6, 0], { at: [c.x, -R - bore * 0.66, s * bore * 0.15], rot: [s * 0.35, 0, 0], parent: g, cyl: c.i, label: 'Dil plakası' });
    }
    refs.push(ref);
  }
  // ── detaylar: kapak / karter cıvataları, blok nervürleri ──
  {
    const mBolt = K.M('bolt', 0x7d858c, { metal: 0.8, rough: 0.35 });
    const br = Math.max(0.004, bore * 0.06), bh = br * 0.85;
    const nPerSide = nb * 2 + 1;
    bankGroups.forEach((bg) => {
      const hb = [];
      for (const s of [-1, 1]) hb.push(...D.line([xMin + 0.02, deck + headH, s * (bore / 2 + 0.02)], [xMax - 0.02, deck + headH, s * (bore / 2 + 0.02)], nPerSide, [0, 1, 0]));
      K.add(D.bolts(hb, mBolt, br, bh), 'cyl-head', [0, bore * 2.2, 0], { parent: bg, label: 'Silindir kapağı cıvataları' });
      if (o.four) K.add(D.bolts(D.rect([xc, deck + headH + bore * 0.42, 0], [0, 1, 0], [1, 0, 0], len * 0.9, bore * 0.85, Math.max(0.04, len / 8)), mBolt, br * 0.7, bh * 0.7), 'cyl-head', [0, bore * 4.2, 0], { parent: bg, label: 'Kapak cıvataları' });
      const ribs = [];
      for (let k = 0; k <= nb; k++) for (const s of [-1, 1]) ribs.push({ p: [xMin + 0.02 + (len - 0.04) * k / nb, (ccH * 0.6 + deck) / 2, s * (bore / 2 + 0.017)], size: [bore * 0.08, (deck - ccH * 0.6) * 0.8, 0.008] });
      K.add(new THREE.Mesh(D.ribsGeo(ribs), mBlock), 'block', [0, 0, 0], { parent: bg, label: 'Blok nervürleri' });
    });
    if (o.sump !== false) {
      const sb = [];
      const zs = R + bore * 0.4 + 0.002;
      for (const s of [-1, 1]) sb.push(...D.line([xMin + 0.03, -R * 0.6, s * zs], [xMax - 0.03, -R * 0.6, s * zs], nb * 3, [0, 0, s]));
      K.add(D.bolts(sb, mBolt, br * 0.8, bh * 0.8), o.four ? 'oil-sump' : 'block', [0, -0.25, 0], { parent: g, label: 'Karter flanşı cıvataları' });
    }
    // ön kapak (zaman dişlisi / pompa tarafı)
    const fx0 = fe > 0 ? xMin - 0.012 : xMax + 0.012;
    K.add(K.box(0.02, ccH + R * 0.6 + deck * 0.3, (R + bore * 0.45) * 1.7, mBlock), o.four ? 'timing' : 'block', [-fe * bore * 2, 0, 0], { at: [fx0, (ccH - R * 0.6) / 2 + deck * 0.1, 0], parent: g, label: 'Ön kapak (zaman dişlileri)' });
    K.add(D.bolts(D.rect([fx0 - fe * 0.01, (ccH - R * 0.6) / 2 + deck * 0.1, 0], [-fe, 0, 0], [0, 0, 1], (R + bore * 0.45) * 1.55, ccH + R * 0.5 + deck * 0.25, Math.max(0.04, bore * 0.6)), mBolt, br * 0.8, bh * 0.8), o.four ? 'timing' : 'block', [-fe * bore * 2, 0, 0], { parent: g, label: 'Ön kapak cıvataları' });
  }
  // kam milleri (4T, DOHC şematik)
  const camIts = [];
  if (o.four) {
    for (const bg of bankGroups) for (const dz of [-rb * 0.42, rb * 0.42]) {
      const cg = new THREE.Group();
      const sh = K.cylX(bore * 0.08, len * 0.95, mSteel, 10); cg.add(sh);
      for (const c of cylInfo) { const lb = K.box(bore * 0.12, bore * 0.24, bore * 0.12, mBright); lb.position.set(c.x - xc, bore * 0.06, 0); cg.add(lb); }
      const it = K.add(cg, 'camshaft', [0, bore * 4, 0], { parent: bg, anim: true, label: dz < 0 ? 'Emme kam mili' : 'Egzoz kam mili' });
      it.base.set(xc, deck + headH * 0.9, dz);
      camIts.push(it);
    }
  }

  // ── zamanlama ──
  const T4 = { IVO: 340, IVC: 580, EVO: 140, EVC: 380, INJ0: -10, INJ1: 10 }; // tipik (~)
  const lift = (a, op, cl) => { a = wrap(a, 720); let sp = cl - op; if (sp < 0) sp += 720; let t = a - op; if (t < 0) t += 720; return t > sp ? 0 : Math.sin(Math.PI * t / sp) ** 0.7; };
  const kin = (a) => { const r = wrap(a, 360) * DEG; const yp = R * Math.cos(r), zp = R * Math.sin(r); return { yp, zp, yc: yp + Math.sqrt(L * L - zp * zp) }; };

  K.updaters.push((theta) => {
    crank.rotation.x = theta * DEG;
    crank.position.copy(crankIt.explode).multiplyScalar(K.ef);
    for (const it of camIts) { it.obj.rotation.x = -(theta / 2) * DEG; K.place(it, it.base.x, it.base.y, it.base.z); }
    for (const r of refs) {
      const a = theta - r.ph;                      // çevrim açısı
      const { yp, zp, yc } = kin(a);
      const top = yc + P2T;
      K.place(r.piston, r.x, top, 0); K.place(r.rings, r.x, top, 0);
      r.cr.obj.position.set(r.x, yp, zp).addScaledVector(r.cr.explode, K.ef).addScaledVector(crankIt.explode, K.ef);
      r.cr.obj.rotation.x = Math.atan2(-zp, yc - yp);
      if (r.v) for (const v of r.v) {
        const l = (v.kind === 'in' ? lift(a, T4.IVO, T4.IVC) : lift(a, T4.EVO, T4.EVC)) * bore * 0.09;
        K.place(v.it, v.it.base.x, v.it.base.y - l, v.it.base.z);
      }
    }
  });

  function phase(theta, idx = 0) {
    const r = refs[idx]; const a = wrap(theta - r.ph, cycle);
    if (o.four) {
      const iv = lift(a, T4.IVO, T4.IVC) > 0, ev = lift(a, T4.EVO, T4.EVC) > 0;
      const g2 = a > 360 ? a - 720 : a; const ign = g2 >= T4.INJ0 && g2 <= T4.INJ1 + 10;
      let ad = ign ? (o.diesel ? 'Yakıt püskürtme ve yanma' : 'Buji ateşlemesi ve yanma') : (iv && ev) ? 'Valf bindirmesi' : a < T4.EVO ? 'Güç (genişleme)' : ev ? 'Egzoz zamanı' : iv ? 'Emme zamanı' : 'Sıkıştırma';
      return { a, ad, flags: [['Emme valfi', iv], ['Egzoz valfi', ev], [o.diesel ? 'Enjeksiyon' : 'Ateşleme', ign]] };
    }
    const top = kin(a).yc + P2T;
    const ex = top < PORT_EX, tr = top < PORT_TR;
    const reed = a > 200 && a < 340;              // piston yukarı çıkarken karterde vakum (~)
    const ign = a > 350 || a < 15;
    let ad = ign ? 'Ateşleme ve yanma (yukarıda) · karter sıkışıyor' : tr ? 'Süpürme: transfer portları açık, taze karışım silindire geçiyor' : ex ? 'Egzoz portu açık (serbest egzoz)' : a < 180 ? 'Güç zamanı · aşağıda karter sıkışıyor' : 'Sıkıştırma · aşağıda dil valflerden karışım kartere doluyor';
    return { a, ad, flags: [['Egzoz portu', ex], ['Transfer portları', tr], ['Dil valf (karter emişi)', reed]] };
  }

  return { g, deck, headH, R, L, bore, rb, xMin, xMax, xc, len, flyR, fx, cycle, phase, refs, bankGroups, headTop: deck + headH + (o.four ? bore * 0.42 : 0), zHalf: R + bore * 0.45 };
}

// Pervane (X ekseni etrafında döner)
export function propeller(K, { r, hubR, blades = 3, mat, part = 'propeller', label, pitchTwist = 0.5, ex = [0, 0, 0], parent, at, dir = 1 }) {
  const pg = new THREE.Group();
  const hub = K.cylX(hubR, hubR * 2.4, mat, 20); pg.add(hub);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(hubR * 0.95, hubR * 1.4, 16), mat); cone.rotation.z = Math.PI / 2 * -dir; cone.position.x = -dir * hubR * 1.9; pg.add(cone);
  for (let k = 0; k < blades; k++) {
    const holder = new THREE.Group(); holder.rotation.x = k * Math.PI * 2 / blades;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(hubR * 0.5, r - hubR, hubR * 2.6), mat);
    bl.position.y = hubR + (r - hubR) / 2; bl.rotation.y = pitchTwist; holder.add(bl); pg.add(holder);
  }
  const it = K.add(pg, part, ex, { at, parent, anim: true, label });
  return it;
}
