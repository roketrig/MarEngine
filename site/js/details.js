// Detay kütüphanesi: cıvata, flanş, boru, korkuluk, ızgara.
// Tüm detaylar tek bir birleştirilmiş geometri olarak üretilir (performans için).
import * as THREE from '../vendor/three/three.module.min.js';
import { mergeGeometries } from '../vendor/three/jsm/utils/BufferGeometryUtils.js';

const UP = new THREE.Vector3(0, 1, 0);
const V = (a) => (a.isVector3 ? a : new THREE.Vector3(...a));

function place(geo, p, n, rotY = 0) {
  const g = geo.clone();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, V(n).clone().normalize());
  if (rotY) q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rotY));
  g.applyMatrix4(new THREE.Matrix4().compose(V(p), q, new THREE.Vector3(1, 1, 1)));
  return g;
}
const ni = (g) => (g.index ? g.toNonIndexed() : g);
const merge = (geos) => {
  const clean = geos.filter(Boolean).map(ni).map(x => { if (!x.attributes.uv) x.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2)); return x; });
  return clean.length ? mergeGeometries(clean, false) : new THREE.BufferGeometry();
};

// ── nokta üreticileri ──
function basis(n) {
  const N = V(n).clone().normalize();
  const a = Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(N, a).normalize();
  const v = new THREE.Vector3().crossVectors(N, u).normalize();
  return { N, u, v };
}
export function circle(c, n, R, count, phase = Math.PI / count) {
  const { u, v } = basis(n);
  return Array.from({ length: count }, (_, i) => {
    const t = phase + i / count * Math.PI * 2;
    return { p: V(c).clone().addScaledVector(u, Math.cos(t) * R).addScaledVector(v, Math.sin(t) * R), n };
  });
}
export function line(a, b, count, n) {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    return { p: V(a).clone().lerp(V(b), t), n };
  });
}
// dikdörtgen çevresi: c merkez, n yüzey normali, uAxis genişlik yönü, w × h, adım
export function rect(c, n, uAxis, w, h, step) {
  const N = V(n).clone().normalize(), U = V(uAxis).clone().normalize(), W = new THREE.Vector3().crossVectors(N, U).normalize();
  const pts = [];
  const nu = Math.max(2, Math.round(w / step) + 1), nv = Math.max(2, Math.round(h / step) + 1);
  for (let i = 0; i < nu; i++) for (const s of [-1, 1]) pts.push(V(c).clone().addScaledVector(U, -w / 2 + w * i / (nu - 1)).addScaledVector(W, s * h / 2));
  for (let j = 1; j < nv - 1; j++) for (const s of [-1, 1]) pts.push(V(c).clone().addScaledVector(W, -h / 2 + h * j / (nv - 1)).addScaledVector(U, s * w / 2));
  return pts.map(p => ({ p, n }));
}

// ── cıvata / somun ──
const cache = new Map();
function boltParts(r, h) {
  const key = r.toFixed(4) + '|' + h.toFixed(4);
  if (!cache.has(key)) {
    const hex = new THREE.CylinderGeometry(r, r, h, 6); hex.translate(0, h / 2, 0);
    const wsh = new THREE.CylinderGeometry(r * 1.3, r * 1.3, h * 0.22, 10); wsh.translate(0, h * 0.11, 0);
    const stud = new THREE.CylinderGeometry(r * 0.48, r * 0.48, h * 0.7, 6); stud.translate(0, h * 1.35, 0);
    cache.set(key, [hex, wsh, stud].map(g => g.toNonIndexed()));
  }
  return cache.get(key);
}
export function boltsGeo(list, r = 0.02, h = 0.016, { stud = true, washer = true } = {}) {
  const [hex, wsh, st] = boltParts(r, h);
  const geos = [];
  list.forEach((b, i) => {
    const ry = (i * 0.37) % (Math.PI / 3);
    geos.push(place(hex, b.p, b.n, ry));
    if (washer) geos.push(place(wsh, b.p, b.n));
    if (stud) geos.push(place(st, b.p, b.n));
  });
  return merge(geos);
}
export function bolts(list, mat, r, h, o) { return new THREE.Mesh(boltsGeo(list, r, h, o), mat); }

// ── flanş (halka + cıvata) ──
export function flangeGeo(c, n, rPipe, { rF = rPipe * 1.7, th = rPipe * 0.35, count = 8, boltR } = {}) {
  const ring = new THREE.CylinderGeometry(rF, rF, th, 24).toNonIndexed();
  const g = [place(ring, c, n)];
  const br = boltR || Math.max(0.004, rPipe * 0.16);
  const N = V(n).clone().normalize();
  const face = V(c).clone().addScaledVector(N, th / 2);
  g.push(boltsGeo(circle(face, n, (rF + rPipe) / 2, count), br, br * 0.8, { washer: false }));
  return merge(g);
}

// ── boru: düğümlerde dirsek, uçlarda / aralarda flanş ──
// pts: köşe noktaları; r: yarıçap; flanges: 'ends' | 'all' | dizi (segment indeksleri)
export function pipeGeo(pts, r, { bend = r * 3, flanges = 'ends', flangeCount = 6, segs = 10 } = {}) {
  const P = pts.map(V);
  const path = new THREE.CurvePath();
  let cur = P[0].clone();
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1];
    if (c) {
      const d1 = b.clone().sub(a).normalize(), d2 = c.clone().sub(b).normalize();
      const k = Math.min(bend, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
      const e = b.clone().addScaledVector(d1, -k), s = b.clone().addScaledVector(d2, k);
      if (cur.distanceTo(e) > 1e-5) path.add(new THREE.LineCurve3(cur.clone(), e));
      path.add(new THREE.QuadraticBezierCurve3(e, b.clone(), s));
      cur = s;
    } else if (cur.distanceTo(b) > 1e-5) path.add(new THREE.LineCurve3(cur.clone(), b.clone()));
  }
  const len = path.getLength();
  const tube = new THREE.TubeGeometry(path, Math.max(8, Math.round(len / (r * 2)) + P.length * 6), r, segs, false).toNonIndexed();
  const geos = [tube];
  const fl = [];
  if (flanges === 'ends' || flanges === 'all') { fl.push([P[0], P[1].clone().sub(P[0])]); fl.push([P[P.length - 1], P[P.length - 1].clone().sub(P[P.length - 2])]); }
  if (flanges === 'all') for (let i = 0; i < P.length - 1; i++) { const m = P[i].clone().lerp(P[i + 1], 0.5); if (P[i].distanceTo(P[i + 1]) > r * 10) fl.push([m, P[i + 1].clone().sub(P[i])]); }
  if (Array.isArray(flanges)) for (const i of flanges) { const m = P[i].clone().lerp(P[i + 1], 0.5); fl.push([m, P[i + 1].clone().sub(P[i])]); }
  for (const [p, d] of fl) geos.push(flangeGeo(p, d, r, { count: flangeCount }));
  return merge(geos);
}
export function pipe(pts, r, mat, o) { return new THREE.Mesh(pipeGeo(pts, r, o), mat); }

// ── boru kelepçeleri / destekleri ──
export function clampsGeo(list, r) {
  const band = new THREE.TorusGeometry(r * 1.15, r * 0.22, 6, 16).toNonIndexed();
  const foot = new THREE.BoxGeometry(r * 0.6, r * 2.2, r * 0.6).toNonIndexed(); foot.translate(0, -r * 2, 0);
  const geos = [];
  for (const c of list) {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(c.d).clone().normalize());
    const m = new THREE.Matrix4().compose(V(c.p), q, new THREE.Vector3(1, 1, 1));
    const b = band.clone(); b.applyMatrix4(m); geos.push(b);
    const f = foot.clone(); f.applyMatrix4(new THREE.Matrix4().makeTranslation(V(c.p).x, V(c.p).y, V(c.p).z)); geos.push(f);
  }
  return merge(geos);
}

// ── korkuluk: yol boyunca dikmeler ve iki sıra boru ──
export function railingGeo(pts, height = 1.0, { r = 0.02, post = 1.2 } = {}) {
  const P = pts.map(V);
  const geos = [];
  for (const hgt of [height, height * 0.5]) {
    const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => p.clone().add(new THREE.Vector3(0, hgt, 0))), false, 'catmullrom', 0), P.length * 8, r, 6, false).toNonIndexed();
    geos.push(t);
  }
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], n = Math.max(1, Math.round(a.distanceTo(b) / post));
    for (let k = 0; k <= n; k++) {
      if (i > 0 && k === 0) continue;
      const p = a.clone().lerp(b, k / n);
      const c = new THREE.CylinderGeometry(r, r, height, 6).toNonIndexed(); c.translate(p.x, p.y + height / 2, p.z); geos.push(c);
    }
  }
  return merge(geos);
}

// ── ızgara (grating) platform: çerçeve + çubuklar ──
export function gratingGeo(x0, x1, z0, z1, y, { bar = 0.035, step = 0.12, th = 0.03 } = {}) {
  const geos = [];
  const fr = (w, d, x, z) => { const b = new THREE.BoxGeometry(w, th * 1.6, d).toNonIndexed(); b.translate(x, y, z); geos.push(b); };
  fr(x1 - x0, 0.05, (x0 + x1) / 2, z0); fr(x1 - x0, 0.05, (x0 + x1) / 2, z1);
  fr(0.05, z1 - z0, x0, (z0 + z1) / 2); fr(0.05, z1 - z0, x1, (z0 + z1) / 2);
  for (let z = z0 + step; z < z1 - step / 2; z += step) { const b = new THREE.BoxGeometry(x1 - x0, th, bar * 0.35).toNonIndexed(); b.translate((x0 + x1) / 2, y, z); geos.push(b); }
  for (let x = x0 + step * 4; x < x1; x += step * 4) { const b = new THREE.BoxGeometry(bar * 0.35, th, z1 - z0).toNonIndexed(); b.translate(x, y, (z0 + z1) / 2); geos.push(b); }
  return merge(geos);
}

// ── nervür (kaburga) plakaları: döküm/kaynak gövde görünümü ──
export function ribsGeo(list) {
  const geos = [];
  for (const r of list) {
    const b = new THREE.BoxGeometry(...r.size).toNonIndexed();
    if (r.rot) b.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r.rot)));
    b.translate(...r.p); geos.push(b);
  }
  return merge(geos);
}

export const mergeAll = merge;
