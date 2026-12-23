// Ortak 3D görüntüleyici: sahne, parça listesi, bilgi kartı, araç çubuğu
import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from '../vendor/three/jsm/environments/RoomEnvironment.js';
import { QUIZ } from './data/quiz.js';
import { RoundedBoxGeometry } from '../vendor/three/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '../vendor/three/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/three/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from '../vendor/three/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from '../vendor/three/jsm/postprocessing/OutputPass.js';

const IS_MOBILE = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;

// ── gerçekçilik yardımcıları ──
function noiseTexture() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), img = g.createImageData(N, N);
  const rnd = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const smooth = (x, y, f, s) => {
    const xi = Math.floor(x / f), yi = Math.floor(y / f), tx = (x / f) - xi, ty = (y / f) - yi, w = N / f;
    const a = rnd(xi % w, yi % w, s), b = rnd((xi + 1) % w, yi % w, s), c2 = rnd(xi % w, (yi + 1) % w, s), d = rnd((xi + 1) % w, (yi + 1) % w, s);
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    return a + (b - a) * sx + (c2 - a) * sy + (a - b - c2 + d) * sx * sy;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = 0.5 * smooth(x, y, 32, 1) + 0.3 * smooth(x, y, 8, 2) + 0.2 * rnd(x, y, 3);
    const k = (y * N + x) * 4, b = Math.round(150 + v * 90);
    img.data[k] = img.data[k + 1] = img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  return t;
}
function enhanceModel(root, quality) {
  const geoCache = new Map(), done = new Set();
  const tex = noiseTexture();
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry;
    if (g.type === 'BoxGeometry') {
      const { width: w, height: h, depth: d } = g.parameters;
      const key = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}`;
      if (!geoCache.has(key)) {
        const r = Math.min(Math.min(w, h, d) * 0.18, Math.max(w, h, d) * 0.05);
        geoCache.set(key, r > 0.0004 ? new RoundedBoxGeometry(w, h, d, 2, r) : g);
      }
      o.geometry = geoCache.get(key);
    }
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) {
      if (!m || done.has(m) || !m.isMeshStandardMaterial) continue;
      done.add(m);
      if (m.emissiveIntensity > 0 && m.emissive && m.emissive.getHex() !== 0) continue;
      if (m.metalness < 0.75 && m.opacity > 0.5) {
        m.bumpMap = tex; m.bumpScale = 0.35;
        m.roughnessMap = tex; m.roughness = Math.min(1, m.roughness + 0.1);
        m.needsUpdate = true;
      } else if (m.metalness >= 0.75) {
        m.roughness = Math.max(0.12, m.roughness * 0.8);
      }
    }
    o.castShadow = quality === 'high' && !(o.material && o.material.transparent);
    o.receiveShadow = quality === 'high';
  });
}

const esc = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const marks = (s) => esc(s).replace(/✔/g, '<span class="mark ok">✔</span>').replace(/(^|[\s(])~(?=[\s\d)]|$)/g, '$1<span class="mark approx">~</span>');

function shell(cfg) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <aside id="sidebar">
      <header class="brand">
        <a class="brand-title" href="index.html">⚙️ Motor Laboratuvarı</a>
        <div class="brand-sub">${esc(cfg.subtitle)}</div>
      </header>
      <div class="search-wrap"><input id="search" type="search" placeholder="Parça ara… (TR veya EN)" autocomplete="off" /></div>
      <div id="tree"></div>
      <footer class="side-foot">
        <button id="btn-about" class="link-btn">ℹ️ Bu model hakkında</button>
        <a class="link-btn" href="index.html">← Ana sayfa</a>
      </footer>
    </aside>
    <main id="stage">
      <canvas id="c"></canvas>
      <button id="btn-menu" class="icon-btn" title="Parça listesi">☰</button>
      <div id="tooltip" class="hidden"></div>
      <div id="orient">${cfg.orient || ''}</div>
      <div id="extra-panel"></div>
      <div id="quiz" class="hidden"></div>
      <div id="tour" class="hidden"></div>
      <div id="loading"><div class="spin"></div><div>3D model hazırlanıyor…</div></div>
      <div id="toolbar">
        <button id="btn-play" class="tb-btn" title="Oynat / Durdur">⏸</button>
        <label class="tb-group" title="${esc(cfg.rpmTitle || 'Animasyon devri')}">
          <span>Devir</span><input id="rpm" type="range" min="0" max="90" step="1" value="${cfg.rpm ?? 12}" /><span id="rpm-val" class="mono">${cfg.rpm ?? 12} rpm</span>
        </label>
        ${cfg.angle !== false ? `<label class="tb-group" title="Krank açısı (durdurunca elle çevir)"><span>Krank</span><input id="angle" type="range" min="0" max="${(cfg.cycle || 360) - 1}" step="1" value="0" /></label>` : ''}
        <label class="tb-group" title="Patlatılmış görünüm"><span>${esc(cfg.explodeLabel || 'Parçala')}</span><input id="explode" type="range" min="0" max="1" step="0.01" value="0" /></label>
        <span id="extra-tools"></span>
        <button id="btn-xray" class="tb-btn toggle" title="Gövdeyi / tekneyi şeffaf yap">👁 Röntgen</button>
        ${cfg.section !== false ? `<button id="btn-section" class="tb-btn toggle" title="Ortadan kes">✂ Kesit</button>` : ''}
        <button id="btn-isolate" class="tb-btn toggle" title="Sadece seçili parçayı göster" disabled>◎ Sadece bu</button>
        <button id="btn-quality" class="tb-btn" title="Görüntü kalitesi (yüksek: gölge ve ortam kararması)">✨ Yüksek</button>
        ${cfg.tour ? `<button id="btn-tour" class="tb-btn" title="${esc(cfg.tour.title)}">🧭 ${esc(cfg.tour.short || cfg.tour.title)}</button>` : ''}
        <button id="btn-quiz" class="tb-btn" title="Bu sayfanın parçalarıyla kendini sına">📝 Sınav</button>
        <button id="btn-reset" class="tb-btn" title="Kamerayı sıfırla">⟲</button>
      </div>
    </main>
    <aside id="info" class="closed">
      <button id="info-close" class="icon-btn" title="Kapat">✕</button>
      <div id="info-body"></div>
    </aside>
    <div id="about" class="modal hidden">
      <div class="modal-card">
        <button class="icon-btn modal-close" data-close>✕</button>
        <h2>${esc(cfg.INFO.ad)}</h2>
        <p>${esc(cfg.INFO.ornek)}</p>
        <p>${esc(cfg.INFO.not)}</p>
        <h3>Nasıl kullanılır?</h3>
        <ul>
          ${IS_MOBILE ? '<li><b>Döndür:</b> tek parmakla sürükle · <b>Yakınlaş / kaydır:</b> iki parmak</li>' : '<li><b>Döndür:</b> sol tık + sürükle · <b>Kaydır:</b> sağ tık + sürükle · <b>Yakınlaş:</b> tekerlek</li>'}
          <li><b>Parçaya tıkla</b> → bilgi kartı açılır; aynı türdeki tüm parçalar vurgulanır.</li>
          ${(cfg.help || []).map(h => `<li>${h}</li>`).join('')}
        </ul>
        <h3>Doğrulama işaretleri</h3>
        <p><span class="mark ok">✔</span> kaynakla teyit edildi · <span class="mark approx">~</span> tipik/yaklaşık değer. Kesin değer her zaman geminin kendi kitaplarındadır.</p>
      </div>
    </div>`;
}

export function startViewer(cfg) {
  shell(cfg);
  let PARTS = cfg.PARTS; const CATEGORIES = cfg.CATEGORIES;

  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  let quality = localStorage.getItem('ml-quality') || (IS_MOBILE ? 'low' : 'high');
  // telefonda yüksek kalite sekmeyi çökerttiyse sonraki açılışta düşük kaliteye dön
  if (IS_MOBILE && quality === 'high') {
    if (localStorage.getItem('ml-trial')) { quality = 'low'; localStorage.setItem('ml-quality', 'low'); localStorage.removeItem('ml-trial'); }
    else { localStorage.setItem('ml-trial', '1'); setTimeout(() => localStorage.removeItem('ml-trial'), 10000); }
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (IS_MOBILE) localStorage.setItem('ml-quality', 'low');
    window.__bootFail?.('3D görüntü durdu', 'Telefonun grafik belleği yetmemiş olabilir. Diğer sekmeleri kapatıp yeniden dene; kalite Düşük olarak ayarlandı.');
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_MOBILE ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdde8f0, 0x30363c, 0.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  scene.add(sun); scene.add(sun.target);
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const fill = new THREE.DirectionalLight(0xbfd6ff, 0.45); fill.position.set(-10, 6, -8); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const HOME = { pos: new THREE.Vector3(...cfg.home.pos), target: new THREE.Vector3(...cfg.home.target) };
  camera.position.copy(HOME.pos);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(HOME.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxDistance = cfg.maxDistance || 60;
  controls.minDistance = 1.5;

  const model = cfg.build();
  scene.add(model.root);
  enhanceModel(model.root, quality);
  const hideLoading = () => { const l = document.getElementById('loading'); if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 400); } };
  // gölge kamerası ve zemin gölgesi: modelin boyutuna göre
  const bb = new THREE.Box3().setFromObject(model.root), bs = bb.getSize(new THREE.Vector3()), bc = bb.getCenter(new THREE.Vector3());
  const ext = Math.max(bs.x, bs.y, bs.z);
  sun.position.set(bc.x + ext * 0.6, bc.y + ext * 1.4, bc.z + ext * 0.8); sun.target.position.copy(bc);
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 0.1, far: ext * 4 });
  sun.shadow.camera.updateProjectionMatrix();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(ext * 4, ext * 4), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(bc.x, bb.min.y - 0.002, bc.z); ground.receiveShadow = true;
  scene.add(ground);
  // son işlem: ortam kararması (GTAO)
  // yalnızca yüksek kalitede ve ilk gerektiğinde kurulur (telefonda grafik belleği ayırmasın)
  let composer = null;
  function getComposer() {
    if (composer) return composer;
    composer = new EffectComposer(renderer);
    composer.renderTarget1.samples = 4; composer.renderTarget2.samples = 4;
    composer.addPass(new RenderPass(scene, camera));
    const gtao = new GTAOPass(scene, camera, 1, 1);
    gtao.output = GTAOPass.OUTPUT.Default;
    gtao.updateGtaoMaterial({ radius: Math.max(0.05, ext * 0.025), distanceExponent: 1.5, thickness: Math.max(0.05, ext * 0.02), scale: 1.2 });
    composer.addPass(gtao);
    composer.addPass(new OutputPass());
    composer.setSize(canvas.clientWidth, canvas.clientHeight);
    return composer;
  }
  const viewState = { xray: false, section: false };
  function applyQuality() {
    sun.castShadow = quality === 'high';
    ground.visible = quality === 'high';
    model.root.traverse(o => { if (o.isMesh) { o.receiveShadow = quality === 'high'; o.castShadow = quality === 'high' && !(o.material && o.material.transparent); } });
    const qb = document.getElementById('btn-quality');
    if (qb) qb.textContent = quality === 'high' ? '✨ Yüksek' : '⚡ Düşük';
  }
  if (cfg.filterParts) {
    const used = new Set(model.pickables.map(m => m.userData.part));
    PARTS = Object.fromEntries(Object.entries(cfg.PARTS).filter(([k]) => used.has(k)));
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer?.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!homeFitted && w > 0 && h > 0) {
      homeFitted = true;
      const k = camera.aspect < 1 ? Math.min(2.4, Math.pow(1 / camera.aspect, 0.9)) : 1;
      const off = HOME.pos.clone().sub(HOME.target).multiplyScalar(k);
      HOME.pos.copy(HOME.target).add(off);
      camera.position.copy(HOME.pos);
      controls.maxDistance = Math.max(controls.maxDistance, HOME.pos.distanceTo(HOME.target) * 1.6);
    }
  }
  let homeFitted = false;
  new ResizeObserver(resize).observe(canvas);

  // vurgulama
  const hlMat = new THREE.MeshStandardMaterial({ color: 0x7fd4ff, emissive: 0x1d6fa8, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.4 });
  const hoverMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x335566, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.4 });
  const meshesByPart = {};
  for (const m of model.pickables) {
    m.userData.origMat = m.material;
    (meshesByPart[m.userData.part] ||= []).push(m);
  }
  let selected = null, hovered = null, isolate = false, quizPart = null;
  const quizMat = new THREE.MeshStandardMaterial({ color: 0xff3df2, emissive: 0xc0109f, emissiveIntensity: 1.0, metalness: 0.2, roughness: 0.4 });
  const Q = { on: false, list: [], i: 0, score: 0, lock: false };
  const catVisible = {};
  const api = { extraVisible: () => true };

  function paint() {
    for (const m of model.pickables) {
      const p = m.userData.part;
      m.material = p === quizPart ? quizMat : p === selected ? hlMat : p === hovered ? hoverMat : m.userData.origMat;
      m.visible = catVisible[PARTS[p]?.cat] !== false && (!isolate || !selected || p === selected) && api.extraVisible(m);
    }
    model.afterPaint?.();
  }

  // sol panel
  const tree = document.getElementById('tree');
  function buildTree(filter = '') {
    const f = filter.trim().toLocaleLowerCase('tr');
    tree.innerHTML = '';
    for (const cat of CATEGORIES) {
      const ids = Object.keys(PARTS).filter(id => PARTS[id].cat === cat.id && (!f || (PARTS[id].tr + ' ' + PARTS[id].en).toLocaleLowerCase('tr').includes(f)));
      if (!ids.length) continue;
      const el = document.createElement('div');
      el.className = 'cat';
      el.innerHTML = `<div class="cat-head"><input type="checkbox" class="cat-vis" title="Göster / gizle" ${catVisible[cat.id] === false ? '' : 'checked'}><span class="cat-dot" style="background:${cat.renk}"></span><span>${esc(cat.ad)}</span><span class="arrow">▾</span></div><div class="cat-items"></div>`;
      const items = el.querySelector('.cat-items');
      for (const id of ids) {
        const it = document.createElement('div');
        it.className = 'item' + (id === selected ? ' active' : '');
        it.dataset.id = id;
        it.innerHTML = `${esc(PARTS[id].tr)}<small>${esc(PARTS[id].en)}</small>`;
        it.onclick = () => { select(id, true); if (IS_MOBILE) document.getElementById('sidebar').classList.add('collapsed'); };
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

  // bilgi kartı
  const info = document.getElementById('info');
  const infoBody = document.getElementById('info-body');
  function renderInfo(id) {
    const p = PARTS[id];
    if (!p) return;
    const cat = CATEGORIES.find(c => c.id === p.cat);
    const n = (meshesByPart[id] || []).length;
    const list = (arr) => `<ul>${arr.map(x => `<li>${marks(x)}</li>`).join('')}</ul>`;
    const sec = (title, body) => body ? `<div class="sec"><h4>${title}</h4>${body}</div>` : '';
    const txt = (v) => v && v !== '—' ? `<p>${marks(v)}</p>` : '';
    infoBody.innerHTML = `
      <span class="chip"><span class="cat-dot" style="background:${cat.renk}"></span>${esc(cat.ad)}</span>
      <div class="info-title">${esc(p.tr)}</div>
      <div class="info-en">${esc(p.en)}</div>
      <div class="info-ozet">${marks(p.ozet)}</div>
      ${p.link ? `<a class="open-link" href="${p.link.href}">${esc(p.link.text)} →</a>` : ''}
      ${sec('Görevi', txt(p.gorev))}
      ${sec('Nerede?', txt(p.konum))}
      ${sec('Malzeme / yapı', txt(p.malzeme))}
      ${sec('Nasıl çalışır?', txt(p.calisma))}
      ${sec('Bakım ve kontrol', p.bakim?.length ? list(p.bakim) : '')}
      ${sec('Tipik arızalar', p.ariza?.length && p.ariza[0] !== '—' ? list(p.ariza) : '')}
      ${sec('İlgili parçalar', (p.iliskili || []).some(r => PARTS[r]) ? `<div class="rel">${p.iliskili.filter(r => PARTS[r]).map(r => `<button data-rel="${r}">${esc(PARTS[r].tr)}</button>`).join('')}</div>` : '')}
      ${p.dogrulama ? `<div class="verify"><b>Doğrulama:</b> ${marks(p.dogrulama)}</div>` : ''}
      <div class="count">Modelde ${n} görsel parça bu başlık altında.</div>`;
    infoBody.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => select(b.dataset.rel, true));
    info.classList.remove('closed');
    info.scrollTop = 0;
  }
  document.getElementById('info-close').onclick = () => select(null);

  // mobilde alt kart açıkken görüntüyü ekranın üst kısmına kaydır
  function sheetOffset(open) {
    const narrow = window.matchMedia('(max-width: 900px)').matches;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (open && narrow && w && h) camera.setViewOffset(w, h, 0, h * 0.27, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  // seçim / kamera
  let camAnim = null;
  function flyTo(toP, toT) { camAnim = { t: 0, fromP: camera.position.clone(), fromT: controls.target.clone(), toP, toT }; }
  function focusPart(id) {
    const box = new THREE.Box3();
    for (const m of meshesByPart[id] || []) if (m.visible) box.expandByObject(m);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const dir = camera.position.clone().sub(controls.target).normalize();
    const maxF = cfg.maxFocus || 30;
    const portrait = camera.aspect < 1 ? Math.min(2.2, Math.pow(1 / camera.aspect, 0.8)) : 1;
    const dist = THREE.MathUtils.clamp(size * 1.4, Math.min(3, maxF * 0.25), maxF) * portrait;
    flyTo(center.clone().addScaledVector(dir, dist), center);
  }
  const isoBtn = document.getElementById('btn-isolate');
  function select(id, focus = false) {
    selected = id;
    isoBtn.disabled = !id;
    if (!id) { isolate = false; isoBtn.classList.remove('on'); info.classList.add('closed'); }
    else { renderInfo(id); if (focus) focusPart(id); }
    sheetOffset(!!id);
    tree.querySelectorAll('.item').forEach(el => el.classList.toggle('active', el.dataset.id === id));
    paint();
    cfg.onSelect?.(id);
  }

  // fare
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const tooltip = document.getElementById('tooltip');
  let downPos = null;
  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hits = ray.intersectObjects(model.pickables.filter(m => m.visible), false);
    for (const h of hits) {
      const mat = h.object.userData.origMat;
      if (mat.clippingPlanes && mat.clippingPlanes.length && mat.clippingPlanes.some(pl => pl.distanceToPoint(h.point) < 0)) continue;
      if (mat.transparent && mat.opacity < 0.3 && h.object.userData.part !== selected) continue;
      return h.object;
    }
    return null;
  }
  canvas.addEventListener('pointerdown', (e) => { downPos = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!downPos || Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > 5) return;
    if (Q.lock) return;
    const o = pick(e);
    if (o) { cfg.onPickMesh?.(o); select(o.userData.part); } else select(null);
  });
  let lastMove = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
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
      const extra = o.userData.label ? ` · ${o.userData.label}` : o.userData.cyl !== undefined ? ` · Silindir ${o.userData.cyl + 1}` : '';
      tooltip.innerHTML = Q.lock ? '? (sınav sürüyor)' : `${esc(PARTS[p]?.tr ?? p)}${esc(extra)}<br><small>${esc(PARTS[p]?.en ?? '')}</small>`;
      tooltip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
    } else { tooltip.classList.add('hidden'); canvas.style.cursor = 'default'; }
  });
  canvas.addEventListener('pointerleave', () => { tooltip.classList.add('hidden'); hovered = null; paint(); });

  // araç çubuğu
  const state = { playing: true, theta: 0 };
  const rpmEl = document.getElementById('rpm'), rpmVal = document.getElementById('rpm-val');
  const angleEl = document.getElementById('angle');
  const playBtn = document.getElementById('btn-play');
  const setPlaying = (v) => { state.playing = v; playBtn.textContent = v ? '⏸' : '▶'; };
  playBtn.onclick = () => setPlaying(!state.playing);
  rpmEl.oninput = () => { rpmVal.textContent = rpmEl.value + ' rpm'; };
  if (angleEl) angleEl.oninput = () => { setPlaying(false); state.theta = +angleEl.value + (cfg.angleOffset?.() || 0); };
  document.getElementById('explode').oninput = (e) => model.setExplode(+e.target.value);
  const toggle = (id, fn) => { const b = document.getElementById(id); if (!b) return; b.onclick = () => { b.classList.toggle('on'); fn(b.classList.contains('on')); paint(); }; };
  toggle('btn-xray', v => { viewState.xray = v; model.setXray(v); });
  toggle('btn-section', v => { viewState.section = v; model.setSection?.(v); });
  document.getElementById('btn-quality').onclick = () => { quality = quality === 'high' ? 'low' : 'high'; localStorage.setItem('ml-quality', quality); applyQuality(); };
  applyQuality();
  isoBtn.onclick = () => { isolate = !isolate; isoBtn.classList.toggle('on', isolate); paint(); };
  document.getElementById('btn-reset').onclick = () => flyTo(HOME.pos.clone(), HOME.target.clone());

  const about = document.getElementById('about');
  document.getElementById('btn-about').onclick = () => about.classList.remove('hidden');
  about.addEventListener('click', (e) => { if (e.target === about || e.target.dataset.close !== undefined) about.classList.add('hidden'); });
  const seenKey = 'ml-seen-' + (cfg.key || 'x');
  if (!localStorage.getItem(seenKey)) { about.classList.remove('hidden'); localStorage.setItem(seenKey, '1'); }

  // ───────── SINAV ─────────
  const quizEl = document.getElementById('quiz');
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bestKey = 'quiz-best-' + (cfg.key || 'x');
  function genQuiz() {
    const ids = Object.keys(PARTS).filter(id => id !== 'hull' && (meshesByPart[id] || []).some(m => api.extraVisible(m)));
    const custom = shuffle(QUIZ.filter(q => q.pages.includes(cfg.key))).slice(0, 4)
      .map(q => ({ type: 'custom', q: q.q, opts: shuffle(q.o.map((t, i) => ({ t, ok: i === q.a }))), e: q.e }));
    const gen = [], used = new Set(), types = ['find', 'func', 'fault'];
    for (let k = 0; gen.length < 10 - custom.length && k < 200; k++) {
      const t = types[k % 3], id = ids[Math.floor(Math.random() * ids.length)];
      if (!id || used.has(id)) continue;
      const p = PARTS[id];
      let q;
      if (t === 'find') q = { type: t, part: id, q: 'Pembe renkle vurgulanan parça hangisi?' };
      else if (t === 'func') q = { type: t, part: id, q: `Tanım: “${p.ozet}” Bu hangi parça?` };
      let clash = () => false;
      if (t === 'func') clash = (x) => PARTS[x].ozet === p.ozet;
      if (t === 'fault') { const ar = (p.ariza || []).filter(a => a && a !== '—'); if (!ar.length) continue; const f = ar[Math.floor(Math.random() * ar.length)]; clash = (x) => (PARTS[x].ariza || []).includes(f); q = { type: t, part: id, q: `“${f}” Bu hangi parçanın tipik arızası / sorunu?` }; }
      const ds = [...shuffle(ids.filter(x => x !== id && PARTS[x].cat === p.cat)), ...shuffle(ids.filter(x => x !== id && PARTS[x].cat !== p.cat))].filter(x => !clash(x))
        .filter((x, i, arr) => arr.findIndex(y => PARTS[y].tr === PARTS[x].tr) === i && PARTS[x].tr !== p.tr).slice(0, 3);
      if (ds.length < 3) continue;
      q.opts = shuffle([id, ...ds].map(x => ({ t: PARTS[x].tr, ok: x === id })));
      q.e = p.ozet;
      used.add(id); gen.push(q);
    }
    return shuffle([...custom, ...gen]);
  }
  function quizStart() {
    Q.on = true; Q.list = genQuiz(); Q.i = 0; Q.score = 0;
    quizEl.classList.remove('hidden'); document.getElementById('btn-quiz').classList.add('on');
    renderQ();
  }
  function quizClose() {
    Q.on = false; Q.lock = false; quizPart = null;
    quizEl.classList.add('hidden'); document.getElementById('btn-quiz').classList.remove('on'); paint();
  }
  function renderQ() {
    const q = Q.list[Q.i];
    quizPart = q.type === 'find' ? q.part : null;
    Q.lock = true;
    if (q.type === 'find') { select(null); focusPart(q.part); }
    paint();
    quizEl.innerHTML = `<div class="qz-head"><b>📝 Sınav</b><span>Soru ${Q.i + 1}/${Q.list.length} · Puan ${Q.score}</span><button class="icon-btn qz-x" title="Kapat">✕</button></div>
      <div class="qz-q">${marks(q.q)}</div>
      <div class="qz-opts">${q.opts.map((o, i) => `<button data-i="${i}">${esc(o.t)}</button>`).join('')}</div><div class="qz-fb"></div>`;
    quizEl.querySelector('.qz-x').onclick = quizClose;
    quizEl.querySelectorAll('.qz-opts button').forEach(b => b.onclick = () => answer(+b.dataset.i));
  }
  function answer(i) {
    const q = Q.list[Q.i];
    if (!Q.lock) return;
    Q.lock = false;
    const ok = q.opts[i].ok;
    if (ok) Q.score++;
    quizEl.querySelectorAll('.qz-opts button').forEach((b, k) => { b.disabled = true; if (q.opts[k].ok) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); });
    const right = q.opts.find(o => o.ok).t;
    quizEl.querySelector('.qz-fb').innerHTML = `<div class="${ok ? 'fb-ok' : 'fb-bad'}">${ok ? '✔ Doğru!' : '✘ Yanlış. Doğrusu: <b>' + esc(right) + '</b>'}</div>
      ${q.e ? `<div class="qz-e">${marks(q.e)}</div>` : ''}
      <div class="qz-actions">${q.part ? '<button class="tb-btn qz-card">Parça kartını aç</button>' : ''}<button class="tb-btn qz-next">${Q.i + 1 < Q.list.length ? 'Sonraki →' : 'Sonucu gör'}</button></div>`;
    quizEl.querySelector('.qz-head span').textContent = `Soru ${Q.i + 1}/${Q.list.length} · Puan ${Q.score}`;
    const card = quizEl.querySelector('.qz-card'); if (card) card.onclick = () => { quizPart = null; select(q.part, true); };
    quizEl.querySelector('.qz-next').onclick = () => { Q.i++; if (Q.i < Q.list.length) renderQ(); else quizEnd(); };
  }
  function quizEnd() {
    quizPart = null; Q.lock = false; paint();
    const best = Math.max(+(localStorage.getItem(bestKey) || 0), Q.score);
    localStorage.setItem(bestKey, best);
    const pct = Math.round(100 * Q.score / Q.list.length);
    const msg = pct >= 90 ? 'Harika! Bu sayfayı çok iyi biliyorsun.' : pct >= 60 ? 'İyi gidiyor. Yanlış yaptığın parçaların kartlarına tekrar bak.' : 'Parçaları tek tek tıklayıp kartları okuduktan sonra tekrar dene.';
    quizEl.innerHTML = `<div class="qz-head"><b>📝 Sınav bitti</b><span></span><button class="icon-btn qz-x">✕</button></div>
      <div class="qz-score">${Q.score} / ${Q.list.length}</div><div class="qz-e">${msg}<br>Bu sayfadaki en iyi puanın: <b>${best}</b></div>
      <div class="qz-actions"><button class="tb-btn qz-again">Yeniden başla (yeni sorular)</button></div>`;
    quizEl.querySelector('.qz-x').onclick = quizClose;
    quizEl.querySelector('.qz-again').onclick = quizStart;
  }
  document.getElementById('btn-quiz').onclick = () => (Q.on ? quizClose() : quizStart());

  // ───────── KONTROL TURU (vardiya turu / kalkış öncesi) ─────────
  if (cfg.tour) {
    const steps = cfg.tour.steps.filter(t => PARTS[t.part] && (meshesByPart[t.part] || []).length);
    const tp = document.getElementById('tour'), tb = document.getElementById('btn-tour');
    let ti = 0;
    const tClose = () => { tp.classList.add('hidden'); tb.classList.remove('on'); };
    const tShow = () => {
      const t = steps[ti];
      cfg.tour.beforeStep?.(api);
      select(t.part, true);
      tp.innerHTML = `<div class="qz-head"><b>🧭 ${esc(cfg.tour.title)}</b><span>Adım ${ti + 1}/${steps.length}</span><button class="icon-btn qz-x" title="Kapat">✕</button></div>
        <div class="qz-q">${esc(t.baslik)}</div>
        <ul class="tour-list">${t.kontrol.map(k => `<li>${marks(k)}</li>`).join('')}</ul>
        ${t.not ? `<div class="qz-e">${marks(t.not)}</div>` : ''}
        <div class="qz-actions"><button class="tb-btn t-prev" ${ti === 0 ? 'disabled' : ''}>← Önceki</button><button class="tb-btn t-next">${ti + 1 < steps.length ? 'Sonraki →' : 'Bitir'}</button></div>
        <div class="tour-foot">${esc(cfg.tour.foot || 'Örnek kontrol listesidir; gerçekte motor kitabı, şirket prosedürü ve sorumlu makinistin talimatları geçerlidir.')}</div>`;
      tp.querySelector('.qz-x').onclick = tClose;
      tp.querySelector('.t-prev').onclick = () => { if (ti > 0) { ti--; tShow(); } };
      tp.querySelector('.t-next').onclick = () => { if (ti + 1 < steps.length) { ti++; tShow(); } else { tClose(); select(null); } };
    };
    tb.onclick = () => { if (!tp.classList.contains('hidden')) return tClose(); if (Q.on) quizClose(); ti = 0; tp.classList.remove('hidden'); tb.classList.add('on'); tShow(); };
  }

  Object.assign(api, { select, paint, flyTo, state, angleEl, model, camera, controls, THREE, quizStart });
  cfg.setup?.(api);

  const clock = new THREE.Clock();
  let tick = 0;
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (state.playing) state.theta = (state.theta + (+rpmEl.value) * 6 * dt) % (cfg.cycle || 360);
    model.update(state.theta, state.playing ? dt * (+rpmEl.value) / 12 : 0);
    if (camAnim) {
      camAnim.t = Math.min(1, camAnim.t + dt * 2);
      const k = 1 - Math.pow(1 - camAnim.t, 3);
      camera.position.lerpVectors(camAnim.fromP, camAnim.toP, k);
      controls.target.lerpVectors(camAnim.fromT, camAnim.toT, k);
      if (camAnim.t >= 1) camAnim = null;
    }
    controls.update();
    if ((tick++ & 3) === 0) cfg.onTick?.(api);
    if (quality === 'high' && !viewState.xray && !viewState.section) getComposer().render();
    else renderer.render(scene, camera);
  }
  if (IS_MOBILE) document.getElementById('sidebar').classList.add('collapsed');
  (renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve()).then(() => setTimeout(hideLoading, 60)).catch(hideLoading);
  setTimeout(hideLoading, 6000);
  buildTree();
  paint();
  resize();
  loop();
  window.__ml = api;
  return api;
}
