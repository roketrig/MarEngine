import { startViewer } from './viewer.js';
import { buildLngRoom } from './lngroom.js';
import { PARTS, CATEGORIES, LNG_INFO, LEVELS } from './data/parts-lng.js';
import { TOUR_LNG } from './data/tours.js';

let levelSel = 'all';

startViewer({
  key: 'lng',
  subtitle: 'LNG gemisi – buhar türbinli makine dairesi',
  orient: '<div><b>+X</b> kıç – türbinler, dişli, şaft</div><div><b>−X</b> baş tarafı güvertede kargo kompresör dairesi</div>',
  PARTS, CATEGORIES, INFO: LNG_INFO,
  home: { pos: [22, 30, 50], target: [-3, 8, 0] },
  maxDistance: 150, maxFocus: 40,
  section: false,
  angle: false,
  explodeLabel: 'Katları ayır',
  rpm: 8,
  build: () => buildLngRoom(),
  tour: { ...TOUR_LNG, beforeStep: () => { if (levelSel !== 'all') { levelSel = 'all'; const s = document.getElementById('level-sel'); if (s) s.value = 'all'; } } },
  help: [
    'Buhar çevrimini takip et: <b>kazan</b> → kızdırıcı → <b>HP türbin</b> → LP türbin → <b>ana kondenser</b> → kondens pompası → conta buharı kondenseri → <b>deaeratör</b> → besleme pompası → kazan.',
    'Gaz yolunu takip et: kargo tankı → <b>LD kompresör</b> → gaz ısıtıcı → çift cidarlı boru → <b>ana gaz valfi</b> → gaz valf ünitesi → brülörler; fazlası <b>GCU</b>\'da yakılır.',
    '<b>Kat</b> seçici ve <b>Katları ayır</b> ile katları ayrı incele.',
  ],
  setup: (api) => {
    document.getElementById('extra-tools').innerHTML = `<label id="levels" class="tb-group" title="Sadece bir katı göster"><span>Kat</span>
      <select id="level-sel"><option value="all">Tüm katlar</option>${LEVELS.map(l => `<option value="${l.id}">${l.ad}</option>`).join('')}</select></label>`;
    document.getElementById('level-sel').onchange = (e) => { levelSel = e.target.value; api.paint(); };
    api.extraVisible = (m) => levelSel === 'all' || m.userData.level === undefined || m.userData.level === +levelSel;
  },
});
