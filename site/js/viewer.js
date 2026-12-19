// Ortak 3D görüntüleyici: sahne, parça listesi, bilgi kartı, araç çubuğu
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { QUIZ } from './data/quiz.js';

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
          <li><b>Döndür:</b> sol tık + sürükle · <b>Kaydır:</b> sağ tık + sürükle · <b>Yakınlaş:</b> tekerlek</li>
          <li><b>Parçaya tıkla</b> → sağda bilgi kartı açılır; aynı türdeki tüm parçalar vurgulanır.</li>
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdde8f0, 0x30363c, 0.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(8, 30, 10);
  scene.add(sun);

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
  if (cfg.filterParts) {
    const used = new Set(model.pickables.map(m => m.userData.part));
    PARTS = Object.fromEntries(Object.entries(cfg.PARTS).filter(([k]) => used.has(k)));
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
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
    const dist = THREE.MathUtils.clamp(size * 1.4, 3, cfg.maxFocus || 30);
    flyTo(center.clone().addScaledVector(dir, dist), center);
  }
  const isoBtn = document.getElementById('btn-isolate');
  function select(id, focus = false) {
    selected = id;
    isoBtn.disabled = !id;
    if (!id) { isolate = false; isoBtn.classList.remove('on'); info.classList.add('closed'); }
    else { renderInfo(id); if (focus) focusPart(id); }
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
  toggle('btn-xray', v => model.setXray(v));
  toggle('btn-section', v => model.setSection?.(v));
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
    renderer.render(scene, camera);
  }
  buildTree();
  paint();
  resize();
  loop();
  window.__ml = api;
  return api;
}
