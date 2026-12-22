import { startViewer } from './viewer.js';
import { buildEngineRoom } from './engineroom.js';
import { PARTS, CATEGORIES, ER_INFO, LEVELS } from './data/parts-er.js';
import { TOUR } from './data/tour-er.js';

let levelSel = 'all';
const esc = (s) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const marks = (s) => esc(s).replace(/✔/g, '<span class="mark ok">✔</span>').replace(/(^|[\s(])~(?=[\s\d)]|$)/g, '$1<span class="mark approx">~</span>');

startViewer({
  key: 'er',
  subtitle: 'Makine dairesi – genel yerleşim (dökme yük gemisi)',
  orient: '<div><b>+X</b> kıç (aft) – şaft, pervane, dümen</div><div><b>−Z</b> iskele (port) · <b>+Z</b> sancak (starboard, açık bırakıldı)</div>',
  PARTS, CATEGORIES, INFO: ER_INFO,
  home: { pos: [16, 28, 56], target: [0, 7, 0] },
  maxDistance: 140, maxFocus: 45,
  section: false,
  angle: false,
  explodeLabel: 'Katları ayır',
  build: () => buildEngineRoom(),
  help: [
    '<b>Kat</b> seçici ile sadece bir katı (tank top, alt / orta / üst platform, güverte) gösterebilirsin.',
    '<b>Katları ayır</b> kaydırıcısı platformları birbirinden uzaklaştırır.',
    '<b>🧭 Vardiya turu</b> bir yağcının / makinistin makine dairesi turunu adım adım gezdirir: her noktada neye bakılacağı yazar.',
    '<b>Röntgen</b> tekne, platform ve tankları şeffaf yapar.',
    'Ana makineye tıklayınca bilgi kartındaki bağlantıdan ayrıntılı 3D ana makine modeline geçebilirsin.',
  ],
  setup: (api) => {
    const tools = document.getElementById('extra-tools');
    tools.innerHTML = `<label id="levels" class="tb-group" title="Sadece bir katı göster"><span>Kat</span>
      <select id="level-sel"><option value="all">Tüm katlar</option>${LEVELS.map(l => `<option value="${l.id}">${l.ad}</option>`).join('')}</select></label>
      <button id="btn-tour" class="tb-btn" title="Yağcı / makinist vardiya turu">🧭 Vardiya turu</button>`;
    const sel = document.getElementById('level-sel');
    sel.onchange = (e) => { levelSel = e.target.value; api.paint(); };
    api.extraVisible = (m) => levelSel === 'all' || m.userData.level === undefined || m.userData.level === +levelSel;

    // ── vardiya turu ──
    const panel = document.createElement('div');
    panel.id = 'tour'; panel.className = 'hidden';
    document.getElementById('stage').appendChild(panel);
    let i = 0;
    const btn = document.getElementById('btn-tour');
    const close = () => { panel.classList.add('hidden'); btn.classList.remove('on'); };
    const show = () => {
      const t = TOUR[i];
      if (levelSel !== 'all') { levelSel = 'all'; sel.value = 'all'; }
      api.select(t.part, true);
      panel.innerHTML = `<div class="qz-head"><b>🧭 Vardiya turu</b><span>Nokta ${i + 1}/${TOUR.length}</span><button class="icon-btn qz-x" title="Kapat">✕</button></div>
        <div class="qz-q">${esc(t.baslik)}</div>
        <ul class="tour-list">${t.kontrol.map(k => `<li>${marks(k)}</li>`).join('')}</ul>
        ${t.not ? `<div class="qz-e">${marks(t.not)}</div>` : ''}
        <div class="qz-actions"><button class="tb-btn t-prev" ${i === 0 ? 'disabled' : ''}>← Önceki</button><button class="tb-btn t-next">${i + 1 < TOUR.length ? 'Sonraki nokta →' : 'Turu bitir'}</button></div>
        <div class="tour-foot">Örnek tur listesidir; gerçek gemide şirketin SMS prosedürü ve baş makinistin talimatları geçerlidir.</div>`;
      panel.querySelector('.qz-x').onclick = close;
      panel.querySelector('.t-prev').onclick = () => { if (i > 0) { i--; show(); } };
      panel.querySelector('.t-next').onclick = () => { if (i + 1 < TOUR.length) { i++; show(); } else { close(); api.select(null); } };
    };
    btn.onclick = () => {
      if (!panel.classList.contains('hidden')) return close();
      i = 0; panel.classList.remove('hidden'); btn.classList.add('on'); show();
    };
  },
});
