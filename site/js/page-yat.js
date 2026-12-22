// Yat / tekne motoru sayfaları – <body data-model="..."> ile seçilir
import { startViewer } from './viewer.js';
import { buildOutboard, buildInboardDiesel, buildSterndrive, buildSaildrive, buildIPS, buildWaterjet } from './yatmodels.js';
import { PARTS, CATEGORIES } from './data/parts-yat.js';
import { TOUR_YAT } from './data/tours.js';

const NOT = 'Eğitim amaçlı şematik bir modeldir; ölçüler ve parça yerleri gerçeğe yakındır ama birebir değildir. Kesin değerler her zaman o motorun kullanım ve servis kitabındadır.';

const PAGES = {
  'dt-2t': {
    subtitle: 'Dıştan takma – 2 zamanlı benzinli',
    INFO: { ad: 'Dıştan takma motor – 2 zamanlı', ornek: 'Model: 3 silindirli, karter süpürmeli (crankcase scavenged) 2 zamanlı dıştan takma motor. Dikey krank mili, dil (reed) valfler, transfer ve egzoz portları, yağ enjeksiyonu, karbüratör.', not: NOT },
    build: () => buildOutboard(false), cycle: 360, home: { pos: [-1.5, 1.35, 1.7], target: [0, 0.85, 0] }, phase: true,
    help: ['Faz göstergesi 1 numaralı silindirin o anki zamanını ve portların / dil valflerin açık olup olmadığını gösterir.', '<b>Kesit</b> ile silindirlerin içini, <b>Röntgen</b> ile kaputun ve alt ünitenin içini gör.'],
  },
  'dt-4t': {
    subtitle: 'Dıştan takma – 4 zamanlı benzinli',
    INFO: { ad: 'Dıştan takma motor – 4 zamanlı', ornek: 'Model: 3 silindirli, DOHC, EFI\'li 4 zamanlı dıştan takma motor. Dikey krank mili, triger kayışı, emme ve egzoz valfleri, orta gövdede yağ karteri, su pompası, alt ünite dişlileri.', not: NOT },
    build: () => buildOutboard(true), cycle: 720, home: { pos: [-1.5, 1.35, 1.7], target: [0, 0.85, 0] }, phase: true,
    help: ['Bir çevrim 720° (iki krank turu). Faz göstergesi 1 numaralı silindirin zamanını gösterir.', '<b>Kesit</b> ile silindirlerin içini, <b>Röntgen</b> ile kaputun ve alt ünitenin içini gör.'],
  },
  'ic-dizel': {
    subtitle: 'İçten takma dizel (şaftlı) – turbolu / atmosferik',
    INFO: { ad: 'İçten takma deniz dizeli (şaftlı)', ornek: 'Model: 4 silindirli deniz dizeli, şanzıman, eğik şaft, P-braket ve pervane. Kapalı devre (ısı eşanjörlü) soğutma, ıslak egzoz, anti-sifon valfi. "Turbo / Atmosferik" seçiciyle iki versiyonu karşılaştır.', not: NOT },
    build: () => buildInboardDiesel(), cycle: 720, home: { pos: [1.6, 1.4, 2.6], target: [0.6, 0.0, 0] }, variant: true,
    help: ['<b>Hava</b> seçicisiyle turbolu ve atmosferik (turbosuz) versiyonu karşılaştır.', 'Deniz suyu yolunu takip et: seacock → süzgeç → pompa → (aftercooler) → ısı eşanjörü → anti-sifon → egzoz dirseği → su kilidi → egzoz çıkışı.'],
  },
  sterndrive: {
    subtitle: 'Kıçtan sürüş (sterndrive) – benzinli V8',
    INFO: { ad: 'Kıçtan sürüş (sterndrive / I-O)', ornek: 'Model: tekne içinde benzinli V8 motor, aynadan geçen ayna ünitesi, körükler, kardan, üst ve alt dişli ünitesi, çift karşı dönüşlü pervane. Alev tutucu ve sintine fanı gibi benzinli tekne emniyet donanımları dahil. Ateşleme sırası şematiktir (~).', not: NOT },
    build: () => buildSterndrive(), cycle: 720, home: { pos: [1.7, 1.2, 2.4], target: [0.4, -0.1, 0] },
    help: ['Ayna ünitesi, gimbal yatağı ve körükleri yakından incele: kıçtan sürüşte en sık bakım isteyen yerler buralardır.'],
  },
  saildrive: {
    subtitle: 'Saildrive – yelkenli yardımcı motoru',
    INFO: { ad: 'Saildrive (yelkenli)', ornek: 'Model: 3 silindirli atmosferik deniz dizeli ve teknenin dibinden çıkan saildrive ayağı, diyafram conta, katlanır pervane. Islak egzoz ve anti-sifon valfi (yatma açısında bile su hattının üstünde olmalı).', not: NOT },
    build: () => buildSaildrive(), cycle: 720, home: { pos: [-0.2, 0.9, 2.1], target: [0.25, -0.25, 0] },
    help: ['Diyafram conta teknenin dibindeki en kritik sızdırmazlıktır; üretici aralığında değiştirilir.'],
  },
  ips: {
    subtitle: 'Pod tahrik (Volvo Penta IPS tipi)',
    INFO: { ad: 'Pod tahrik (IPS tipi)', ornek: 'Model: 6 silindirli turbo deniz dizeli, ara mil, gövde altına monte edilen dönebilen pod, öne bakan çift karşı dönüşlü pervaneler, pod arkasından egzoz, joystick. Motor-pod yerleşimi şematiktir (~).', not: NOT },
    build: () => buildIPS(), cycle: 720, home: { pos: [2.2, 1.4, 3.2], target: [0.5, -0.2, 0] },
    help: ['Pervanelerin öne baktığına ve egzozun pod\'un arkasından çıktığına dikkat et.'],
  },
  jet: {
    subtitle: 'Su jeti – jet ski (PWC)',
    INFO: { ad: 'Su jeti tahrik – jet ski (PWC)', ornek: 'Model: 3 silindirli, 4 zamanlı, süperşarjlı motor (Rotax 1630 ACE tipine benzer) ve jet pompası: emiş ızgarası, pervane çarkı, aşınma halkası, 7 kanatlı stator, nozul, dümen nozulu, geri kovası. Kapalı devre soğutma. Büyük teknelerdeki su jetleri (ör. HamiltonJet) aynı prensiple çalışır.', not: NOT },
    build: () => buildWaterjet(), cycle: 720, home: { pos: [0.4, 1.5, 3.3], target: [0.1, 0.05, 0] },
    help: ['Pompa hep aynı yönde döner: geri gitme ve fren geri kovasıyla yapılır.', 'Dümen nozulu gidonla döner; gaz kesilince dümen etkisi de azalır.'],
  },
};

const key = document.body.dataset.model;
const P = PAGES[key];
let variant = 'turbo';

startViewer({
  key: 'yat-' + key,
  subtitle: P.subtitle,
  orient: key.startsWith('dt') ? '<div><b>+X</b> tekne (pruva) tarafı · pervane <b>−X</b>\'te</div><div><b>+Z</b> sancak</div>' : '<div><b>−X</b> pruva · <b>+X</b> kıç (ayna)</div><div>Tekne kesitinin sancak tarafı açık bırakıldı</div>',
  PARTS, CATEGORIES, INFO: P.INFO, filterParts: true,
  home: P.home, maxDistance: 12, maxFocus: 2.5,
  cycle: P.cycle, rpm: 30, rpmTitle: 'Görsel animasyon hızı (gerçek motorlar çok daha hızlı döner)',
  build: P.build, help: P.help,
  tour: TOUR_YAT,
  setup: (api) => {
    if (P.variant) {
      document.getElementById('extra-tools').innerHTML = `<label id="levels" class="tb-group" title="Turbolu / atmosferik"><span>Hava</span><select id="var-sel"><option value="turbo">Turbolu</option><option value="na">Atmosferik</option></select></label>`;
      document.getElementById('var-sel').onchange = (e) => { variant = e.target.value; api.paint(); };
      api.extraVisible = (m) => !m.userData.variant || m.userData.variant === variant;
    }
    if (P.phase) {
      document.getElementById('extra-panel').innerHTML = `<div id="phase"><div class="phase-head">Silindir 1 · açı <span id="ph-angle">0°</span></div><div id="ph-name" style="margin-top:6px">—</div><div class="ph-flags" id="ph-flags"></div><div class="ph-note">Açılar tipik değerlerdir (~).</div></div>`;
    }
  },
  onTick: (api) => {
    if (!P.phase || !api.model.phase) return;
    const ph = api.model.phase(api.state.theta, 0);
    document.getElementById('ph-angle').textContent = Math.round(ph.a) + '°';
    document.getElementById('ph-name').textContent = ph.ad;
    document.getElementById('ph-flags').innerHTML = ph.flags.map(([n, on]) => `<span class="flag ${on ? 'on' : ''}">${n}</span>`).join('');
    if (api.state.playing && api.angleEl) api.angleEl.value = Math.round(ph.a);
  },
});
