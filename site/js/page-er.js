import { startViewer } from './viewer.js';
import { buildEngineRoom } from './engineroom.js';
import { PARTS, CATEGORIES, ER_INFO, LEVELS } from './data/parts-er.js';
import { TOUR } from './data/tour-er.js';

let levelSel = 'all';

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
  tour: { title: 'Vardiya turu', steps: TOUR, foot: 'Örnek tur listesidir; gerçek gemide şirketin SMS prosedürü ve baş makinistin talimatları geçerlidir.', beforeStep: () => { if (levelSel !== 'all') { levelSel = 'all'; const s = document.getElementById('level-sel'); if (s) s.value = 'all'; } } },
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
      <select id="level-sel"><option value="all">Tüm katlar</option>${LEVELS.map(l => `<option value="${l.id}">${l.ad}</option>`).join('')}</select></label>`;
    const sel = document.getElementById('level-sel');
    sel.onchange = (e) => { levelSel = e.target.value; api.paint(); };
    api.extraVisible = (m) => levelSel === 'all' || m.userData.level === undefined || m.userData.level === +levelSel;

  },
});
