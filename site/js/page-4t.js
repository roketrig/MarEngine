import { startViewer } from './viewer.js';
import { buildGenset, phaseOf, PHI, T, inletLift, exhaustLift } from './engine4t.js';
import { PARTS, CATEGORIES, GEN_INFO } from './data/parts-4t.js';
import { TOUR_4T } from './data/tours.js';

let phaseCyl = 0;

startViewer({
  key: '4t',
  subtitle: '4 zamanlı dizel jeneratör seti (yardımcı makine)',
  orient: '<div><b>+X</b> alternatör tarafı · <b>−X</b> serbest uç (turbo, pompalar)</div><div><b>+Z</b> egzoz tarafı · <b>−Z</b> kam mili / yakıt pompası tarafı</div>',
  PARTS, CATEGORIES, INFO: GEN_INFO,
  home: { pos: [3.2, 2.5, 5.6], target: [0.5, 0.45, 0] },
  maxDistance: 20, maxFocus: 6,
  cycle: 720,
  rpm: 20,
  rpmTitle: 'Görsel animasyon hızı (gerçek jeneratör 720–1000 rpm döner)',
  build: () => buildGenset(),
  tour: TOUR_4T,
  help: [
    '<b>Röntgen</b> blok, kapak ve alternatör gövdesini şeffaf yapar; <b>Kesit</b> seti ortadan keser.',
    '<b>Krank</b> kaydırıcısı 0–720° (4 zamanlıda bir çevrim iki krank turudur). Durdurup çevirerek emme ve egzoz valflerinin açılışını, bindirmeyi izle.',
    'Bir pistona veya valfe tıklayınca faz göstergesi o silindire geçer.',
    'Devir göstergesi animasyon hızıdır; gerçek jeneratör 720–1000 rpm döner.',
  ],
  angleOffset: () => PHI[phaseCyl],
  onPickMesh: (o) => { if (o.userData.cyl !== undefined) phaseCyl = o.userData.cyl; },
  setup: () => {
    document.getElementById('extra-panel').innerHTML = `
      <div id="phase" title="İç halka: emme valfi (mavi), egzoz valfi (turuncu). Dış: enjeksiyon">
        <div class="phase-head">Silindir <span id="ph-cyl">1</span> · Çevrim açısı <span id="ph-angle">0°</span></div>
        <canvas id="phase-dial" width="120" height="120"></canvas>
        <div id="ph-name">—</div>
        <div class="ph-flags"><span id="ph-in" class="flag">Emme valfi</span><span id="ph-ex" class="flag">Egzoz valfi</span><span id="ph-inj" class="flag">Enjeksiyon</span></div>
        <div class="ph-note">Kadran 720° = bir çevrim (2 krank turu). Açılar tipik değerlerdir (~).</div>
      </div>`;
  },
  onTick: (api) => {
    const a = (((api.state.theta - PHI[phaseCyl]) % 720) + 720) % 720;
    const ph = phaseOf(a);
    document.getElementById('ph-cyl').textContent = phaseCyl + 1;
    document.getElementById('ph-angle').textContent = Math.round(a) + '°';
    document.getElementById('ph-name').textContent = ph.ad;
    document.getElementById('ph-in').classList.toggle('on', ph.iv);
    document.getElementById('ph-ex').classList.toggle('on', ph.ev);
    document.getElementById('ph-inj').classList.toggle('on', ph.inj);
    if (api.state.playing && api.angleEl) api.angleEl.value = Math.round(a);
    drawDial(a);
  },
});

function drawDial(a) {
  const d = document.getElementById('phase-dial').getContext('2d');
  const toRad = (deg) => (deg / 2 - 90) * Math.PI / 180; // 720° → tam daire, 0 yukarıda
  const arc = (a0, a1, r, color, w) => { d.beginPath(); d.strokeStyle = color; d.lineWidth = w; d.arc(60, 60, r, toRad(a0), toRad(a1 < a0 ? a1 + 720 : a1)); d.stroke(); };
  d.clearRect(0, 0, 120, 120);
  arc(0, 719.9, 48, '#2b333b', 10);
  arc(T.INJ0, T.INJ1, 48, '#ff9a3c', 10);
  arc(T.IVO, T.IVC, 36, '#4fa3d9', 8);
  arc(T.EVO, T.EVC, 26, '#d0703c', 8);
  d.fillStyle = '#93a1ad'; d.font = '9px system-ui'; d.textAlign = 'center';
  d.fillText('ÜÖN (ateşleme)', 60, 9); d.fillText('ÜÖN (bindirme)', 60, 118);
  const r = toRad(a);
  d.strokeStyle = '#fff'; d.lineWidth = 2; d.beginPath(); d.moveTo(60, 60); d.lineTo(60 + Math.cos(r) * 54, 60 + Math.sin(r) * 54); d.stroke();
  d.fillStyle = '#fff'; d.beginPath(); d.arc(60, 60, 3, 0, Math.PI * 2); d.fill();
}
