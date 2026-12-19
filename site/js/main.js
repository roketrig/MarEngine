import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildEngine, phaseOf, PHI, N_CYL, valveLift, INJ_START, INJ_END, EVO, EVC, crankKinematics, LR, PORT_TOP } from './engine2t.js';
import { PARTS, CATEGORIES, ENGINE_INFO } from './data/parts-2t.js';

// ───────── sahne ─────────
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xdde8f0, 0x30363c, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(8, 18, 10);
scene.add(sun);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
const HOME = { pos: new THREE.Vector3(-12, 11, 19), target: new THREE.Vector3(0.6, 4.2, 0.4) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxDistance = 60;
controls.minDistance = 1.5;

const engine = buildEngine();
scene.add(engine.root);

// ───────── yeniden boyutlandırma ─────────
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}
new ResizeObserver(resize).observe(canvas);

// ───────── vurgulama ─────────
const hlMat = new THREE.MeshStandardMaterial({ color: 0x7fd4ff, emissive: 0x1d6fa8, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.4 });
const hoverMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x335566, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.4 });
const meshesByPart = {};
for (const m of engine.pickables) {
  m.userData.origMat = m.material;
  (meshesByPart[m.userData.part] ||= []).push(m);
}
let selected = null, hovered = null, isolate = false;

function paint() {
  for (const m of engine.pickables) {
    const p = m.userData.part;
    let mat = m.userData.origMat;
    if (p === selected) mat = hlMat;
    else if (p === hovered) mat = hoverMat;
    m.material = mat;
    m.visible = catVisible[PARTS[p]?.cat] !== false && (!isolate || !selected || p === selected);
  }
}

// ───────── sol panel ─────────
const tree = document.getElementById('tree');
const catVisible = {};
function buildTree(filter = '') {
  const f = filter.trim().toLocaleLowerCase('tr');
  tree.innerHTML = '';
  for (const cat of CATEGORIES) {
    const ids = Object.keys(PARTS).filter(id => PARTS[id].cat === cat.id && (!f || (PARTS[id].tr + ' ' + PARTS[id].en).toLocaleLowerCase('tr').includes(f)));
    if (!ids.length) continue;
    const el = document.createElement('div');
    el.className = 'cat';
    el.innerHTML = `<div class="cat-head"><input type="checkbox" class="cat-vis" title="Göster / gizle" ${catVisible[cat.id] === false ? '' : 'checked'}><span class="cat-dot" style="background:${cat.renk}"></span><span>${cat.ad}</span><span class="arrow">▾</span></div><div class="cat-items"></div>`;
    const items = el.querySelector('.cat-items');
    for (const id of ids) {
      const it = document.createElement('div');
      it.className = 'item' + (id === selected ? ' active' : '');
      it.dataset.id = id;
      it.innerHTML = `${PARTS[id].tr}<small>${PARTS[id].en}</small>`;
      it.onclick = () => select(id, true);
      items.appendChild(it);
    }
    const vis = el.querySelector('.cat-vis');
    vis.onclick = (e) => { e.stopPropagation(); catVisible[cat.id] = vis.checked; paint(); };
    el.querySelector('.cat-head').onclick = () => el.classList.toggle('closed');
    tree.appendChild(el);
  }
}
document.getElementById('search').addEventListener('input', (e) => buildTree(e.target.value));
document.getElementById('btn-menu').onclick = () => document.getElementById('sidebar').classList.toggle('collapsed');

// ───────── bilgi kartı ─────────
const info = document.getElementById('info');
const infoBody = document.getElementById('info-body');
const esc = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const marks = (s) => esc(s).replace(/✔/g, '<span class="mark ok">✔</span>').replace(/(^|[\s(])~(?=[\s\d)]|$)/g, '$1<span class="mark approx">~</span>');

function renderInfo(id) {
  const p = PARTS[id];
  if (!p) return;
  const cat = CATEGORIES.find(c => c.id === p.cat);
  const n = (meshesByPart[id] || []).length;
  const list = (arr) => `<ul>${arr.map(x => `<li>${marks(x)}</li>`).join('')}</ul>`;
  const sec = (title, body) => body && body !== '—' ? `<div class="sec"><h4>${title}</h4>${body}</div>` : '';
  infoBody.innerHTML = `
    <span class="chip"><span class="cat-dot" style="background:${cat.renk}"></span>${cat.ad}</span>
    <div class="info-title">${esc(p.tr)}</div>
    <div class="info-en">${esc(p.en)}</div>
    <div class="info-ozet">${marks(p.ozet)}</div>
    ${sec('Görevi', `<p>${marks(p.gorev)}</p>`)}
    ${sec('Nerede?', `<p>${marks(p.konum)}</p>`)}
    ${sec('Malzeme / yapı', p.malzeme !== '—' ? `<p>${marks(p.malzeme)}</p>` : '')}
    ${sec('Nasıl çalışır?', p.calisma !== '—' ? `<p>${marks(p.calisma)}</p>` : '')}
    ${sec('Bakım ve kontrol', p.bakim?.length ? list(p.bakim) : '')}
    ${sec('Tipik arızalar', p.ariza?.length && p.ariza[0] !== '—' ? list(p.ariza) : '')}
    ${sec('İlgili parçalar', `<div class="rel">${(p.iliskili || []).filter(r => PARTS[r]).map(r => `<button data-rel="${r}">${esc(PARTS[r].tr)}</button>`).join('')}</div>`)}
    ${p.dogrulama ? `<div class="verify"><b>Doğrulama:</b> ${marks(p.dogrulama)}</div>` : ''}
    <div class="count" style="margin-top:12px">Modelde ${n} görsel parça bu başlık altında.</div>`;
  infoBody.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => select(b.dataset.rel, true));
  info.classList.remove('closed');
  info.scrollTop = 0;
}
document.getElementById('info-close').onclick = () => select(null);

// ───────── seçim ve kamera odaklama ─────────
let camAnim = null;
function focusPart(id) {
  const box = new THREE.Box3();
  for (const m of meshesByPart[id] || []) box.expandByObject(m);
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  const dist = THREE.MathUtils.clamp(size * 1.4, 3, 30);
  camAnim = { t: 0, fromP: camera.position.clone(), fromT: controls.target.clone(), toT: center, toP: center.clone().addScaledVector(dir, dist) };
}
const isoBtn = document.getElementById('btn-isolate');
function select(id, focus = false) {
  selected = id;
  isoBtn.disabled = !id;
  if (!id) { isolate = false; isoBtn.classList.remove('on'); info.classList.add('closed'); }
  else { renderInfo(id); if (focus) focusPart(id); }
  tree.querySelectorAll('.item').forEach(el => el.classList.toggle('active', el.dataset.id === id));
  paint();
}

// ───────── fare ─────────
const ray = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const tooltip = document.getElementById('tooltip');
let downPos = null;
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(engine.pickables.filter(m => m.visible), false);
  for (const h of hits) {
    const mat = h.object.userData.origMat;
    // kesit modunda kesilen tarafta kalan noktayı atla
    if (mat.clippingPlanes && mat.clippingPlanes.length && h.point.z > 0.0001) continue;
    // röntgen modunda şeffaf gövdeyi atla (içindekini seçebilmek için)
    if (mat.transparent && mat.opacity < 0.3 && h.object.userData.part !== selected) continue;
    return h.object;
  }
  return null;
}
canvas.addEventListener('pointerdown', (e) => { downPos = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!downPos || Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > 5) return;
  const o = pick(e);
  if (o) {
    if (o.userData.cyl !== undefined) phaseCyl = o.userData.cyl;
    select(o.userData.part);
  } else select(null);
});
let lastMove = 0;
canvas.addEventListener('pointermove', (e) => {
  const now = performance.now();
  if (now - lastMove < 40 || e.buttons) return;
  lastMove = now;
  const o = pick(e);
  const p = o ? o.userData.part : null;
  if (p !== hovered) { hovered = p; paint(); }
  if (p) {
    const r = canvas.getBoundingClientRect();
    tooltip.style.left = (e.clientX - r.left) + 'px';
    tooltip.style.top = (e.clientY - r.top) + 'px';
    const cylTxt = o.userData.cyl !== undefined ? ` · Silindir ${o.userData.cyl + 1}` : '';
    tooltip.innerHTML = `${PARTS[p]?.tr ?? p}${cylTxt}<br><small>${PARTS[p]?.en ?? ''}</small>`;
    tooltip.classList.remove('hidden');
    canvas.style.cursor = 'pointer';
  } else { tooltip.classList.add('hidden'); canvas.style.cursor = 'default'; }
});
canvas.addEventListener('pointerleave', () => { tooltip.classList.add('hidden'); hovered = null; paint(); });

// ───────── araç çubuğu ─────────
let playing = true, theta = 0, phaseCyl = 0;
const rpmEl = document.getElementById('rpm'), rpmVal = document.getElementById('rpm-val');
const angleEl = document.getElementById('angle');
const playBtn = document.getElementById('btn-play');
playBtn.onclick = () => { playing = !playing; playBtn.textContent = playing ? '⏸' : '▶'; };
rpmEl.oninput = () => { rpmVal.textContent = rpmEl.value + ' rpm'; };
angleEl.oninput = () => { playing = false; playBtn.textContent = '▶'; theta = +angleEl.value + PHI[phaseCyl]; };
document.getElementById('explode').oninput = (e) => engine.setExplode(+e.target.value);
const toggle = (id, fn) => { const b = document.getElementById(id); b.onclick = () => { b.classList.toggle('on'); fn(b.classList.contains('on')); paint(); }; };
toggle('btn-xray', v => engine.setXray(v));
toggle('btn-section', v => engine.setSection(v));
isoBtn.onclick = () => { isolate = !isolate; isoBtn.classList.toggle('on', isolate); paint(); };
document.getElementById('btn-reset').onclick = () => {
  camAnim = { t: 0, fromP: camera.position.clone(), fromT: controls.target.clone(), toT: HOME.target.clone(), toP: HOME.pos.clone() };
};

// hakkında
const about = document.getElementById('about');
document.getElementById('about-ornek').textContent = ENGINE_INFO.ornek;
document.getElementById('about-not').textContent = ENGINE_INFO.not;
document.getElementById('btn-about').onclick = () => about.classList.remove('hidden');
about.addEventListener('click', (e) => { if (e.target === about || e.target.dataset.close !== undefined) about.classList.add('hidden'); });
if (!localStorage.getItem('ml-seen')) { about.classList.remove('hidden'); localStorage.setItem('ml-seen', '1'); }

// ───────── faz göstergesi ─────────
const dial = document.getElementById('phase-dial').getContext('2d');
const phName = document.getElementById('ph-name'), phAngle = document.getElementById('ph-angle'), phCyl = document.getElementById('ph-cyl');
const fPorts = document.getElementById('ph-ports'), fValve = document.getElementById('ph-valve'), fInj = document.getElementById('ph-inj');
// port açılma açıları (geometriden)
let portOpenA = 0;
for (let a = 90; a <= 180; a += 0.5) { if (crankKinematics(a).yc + LR < PORT_TOP) { portOpenA = a; break; } }
const arc = (a0, a1, r, color, w) => {
  const toRad = (d) => (d - 90) * Math.PI / 180; // 0° (ÜÖN) yukarıda, saat yönünde
  dial.beginPath(); dial.strokeStyle = color; dial.lineWidth = w;
  dial.arc(60, 60, r, toRad(a0), toRad(a1)); dial.stroke();
};
function drawDial(a) {
  dial.clearRect(0, 0, 120, 120);
  arc(0, 360, 48, '#2b333b', 10);
  arc(INJ_START, INJ_END, 48, '#ff9a3c', 10);
  arc(EVO, EVC, 36, '#d0703c', 8);
  arc(portOpenA, 360 - portOpenA, 26, '#5fb36b', 8);
  dial.fillStyle = '#93a1ad'; dial.font = '9px system-ui'; dial.textAlign = 'center';
  dial.fillText('ÜÖN', 60, 9); dial.fillText('AÖN', 60, 118);
  const r = (a - 90) * Math.PI / 180;
  dial.strokeStyle = '#fff'; dial.lineWidth = 2; dial.beginPath(); dial.moveTo(60, 60); dial.lineTo(60 + Math.cos(r) * 54, 60 + Math.sin(r) * 54); dial.stroke();
  dial.fillStyle = '#fff'; dial.beginPath(); dial.arc(60, 60, 3, 0, Math.PI * 2); dial.fill();
}
document.getElementById('phase').title = 'Turuncu: enjeksiyon · Kırmızımsı: egzoz valfi açık · Yeşil: süpürme portları açık';

// ───────── döngü ─────────
const clock = new THREE.Clock();
let uiTick = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (playing) theta = (theta + (+rpmEl.value) * 6 * dt) % 360; // rpm → °/s
  engine.update(theta, playing ? dt * (+rpmEl.value) / 12 : 0);

  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt * 2);
    const k = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.fromP, camAnim.toP, k);
    controls.target.lerpVectors(camAnim.fromT, camAnim.toT, k);
    if (camAnim.t >= 1) camAnim = null;
  }
  controls.update();

  if ((uiTick++ & 3) === 0) {
    const a = (((theta - PHI[phaseCyl]) % 360) + 360) % 360;
    const ph = phaseOf(a);
    phCyl.textContent = phaseCyl + 1;
    phAngle.textContent = Math.round(a) + '°';
    phName.textContent = ph.ad;
    fPorts.classList.toggle('on', ph.portsOpen);
    fValve.classList.toggle('on', valveLift(a) > 0);
    const sg = a > 180 ? a - 360 : a;
    fInj.classList.toggle('on', sg >= INJ_START && sg <= INJ_END);
    if (playing) angleEl.value = Math.round(a);
    drawDial(a);
  }
  renderer.render(scene, camera);
}

buildTree();
paint();
resize();
loop();
window.__ml = { engine, select, camera, controls };
