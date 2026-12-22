import { startViewer } from './viewer.js';
import { buildEngine, phaseOf, PHI, valveLift, INJ_START, INJ_END, EVO, EVC, crankKinematics, LR, PORT_TOP } from './engine2t.js';
import { PARTS, CATEGORIES, ENGINE_INFO } from './data/parts-2t.js';
import { TOUR_2T } from './data/tours.js';

let phaseCyl = 0;
let portOpenA = 0;
for (let a = 90; a <= 180; a += 0.5) { if (crankKinematics(a).yc + LR < PORT_TOP) { portOpenA = a; break; } }

startViewer({
  key: '2t',
  subtitle: 'Düşük devirli 2 zamanlı kroshed ana makine',
  orient: '<div><b>+X</b> kıç (aft) – turbo, baskı yatağı, şaft</div><div><b>+Z</b> egzoz tarafı · <b>−Z</b> manevra tarafı</div>',
  PARTS, CATEGORIES, INFO: ENGINE_INFO,
  home: { pos: [-12, 11, 19], target: [0.6, 4.2, 0.4] },
  build: () => buildEngine(),
  tour: TOUR_2T,
  help: [
    '<b>Röntgen</b> gövdeyi şeffaf yapar, <b>Kesit</b> motoru ortadan keser: piston, kroshed, biyel çalışırken görünür.',
    '<b>Parçala</b> kaydırıcısı motoru katman katman ayırır.',
    '<b>Krank</b> kaydırıcısı: durdurup elle çevirerek portların ve egzoz valfinin ne zaman açıldığını izle. Bir pistona tıklayınca faz göstergesi o silindire geçer.',
  ],
  angleOffset: () => PHI[phaseCyl],
  onPickMesh: (o) => { if (o.userData.cyl !== undefined) phaseCyl = o.userData.cyl; },
  setup: () => {
    document.getElementById('extra-panel').innerHTML = `
      <div id="phase" title="Turuncu: enjeksiyon · Kırmızımsı: egzoz valfi açık · Yeşil: süpürme portları açık">
        <div class="phase-head">Silindir <span id="ph-cyl">1</span> · Krank açısı <span id="ph-angle">0°</span></div>
        <canvas id="phase-dial" width="120" height="120"></canvas>
        <div id="ph-name">—</div>
        <div class="ph-flags"><span id="ph-ports" class="flag">Portlar</span><span id="ph-valve" class="flag">Egzoz valfi</span><span id="ph-inj" class="flag">Enjeksiyon</span></div>
        <div class="ph-note">Açılar tipik değerlerdir (~). Silindir seçmek için bir pistona tıkla.</div>
      </div>`;
  },
  onTick: (api) => {
    const a = (((api.state.theta - PHI[phaseCyl]) % 360) + 360) % 360;
    const ph = phaseOf(a);
    document.getElementById('ph-cyl').textContent = phaseCyl + 1;
    document.getElementById('ph-angle').textContent = Math.round(a) + '°';
    document.getElementById('ph-name').textContent = ph.ad;
    document.getElementById('ph-ports').classList.toggle('on', ph.portsOpen);
    document.getElementById('ph-valve').classList.toggle('on', valveLift(a) > 0);
    const sg = a > 180 ? a - 360 : a;
    document.getElementById('ph-inj').classList.toggle('on', sg >= INJ_START && sg <= INJ_END);
    if (api.state.playing && api.angleEl) api.angleEl.value = Math.round(a);
    drawDial(a);
  },
});

function drawDial(a) {
  const dial = document.getElementById('phase-dial').getContext('2d');
  const arc = (a0, a1, r, color, w) => {
    const toRad = (d) => (d - 90) * Math.PI / 180;
    dial.beginPath(); dial.strokeStyle = color; dial.lineWidth = w;
    dial.arc(60, 60, r, toRad(a0), toRad(a1)); dial.stroke();
  };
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
