// Soru bankası: A–E şıklı, konu seçmeli, çalışma (öğretici) ve sınav modları
import { QB, TOPICS } from './data/qbank.js';
import * as P2 from './data/parts-2t.js';
import * as P4 from './data/parts-4t.js';
import * as PE from './data/parts-er.js';
import * as PY from './data/parts-yat.js';
import * as PL from './data/parts-lng.js';

const L = ['A', 'B', 'C', 'D', 'E'];
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const marks = (s) => esc(s).replace(/✔/g, '<span class="mark ok">✔</span>').replace(/(^|[\s(])~(?=[\s\d)]|$)/g, '$1<span class="mark approx">~</span>');
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ── parça kartlarından otomatik sorular ──
const SETS = [
  { k: 'oto-2t', ad: 'Parça kartları: 2 zamanlı ana makine', P: P2.PARTS, link: 'ana-makine.html' },
  { k: 'oto-4t', ad: 'Parça kartları: 4 zamanlı jeneratör', P: P4.PARTS, link: 'jenerator.html' },
  { k: 'oto-er', ad: 'Parça kartları: makine dairesi', P: PE.PARTS, link: 'makine-dairesi.html' },
  { k: 'oto-yat', ad: 'Parça kartları: yat ve tekne motorları', P: PY.PARTS, link: 'yat.html' },
  { k: 'oto-lng', ad: 'Parça kartları: LNG gemisi', P: PL.PARTS, link: 'lng.html' },
];
const usable = (v) => v && v !== '—' && v.length > 12;
function autoQs(set) {
  const ids = Object.keys(set.P).filter(id => !['hull', 'hull-lng', 'platform'].includes(id));
  const out = [];
  for (const id of ids) {
    const p = set.P[id];
    const others = ids.filter(x => x !== id && set.P[x].tr !== p.tr);
    // 1) tanımdan parça
    if (usable(p.ozet)) out.push({ k: set.k, auto: true, q: `“${p.ozet}” Bu tanım hangi parçaya / sisteme aittir?`, right: p.tr, pool: others.map(x => set.P[x].tr), e: `${p.tr} (${p.en}): ${p.gorev}`, link: set.link });
    // 2) parçadan görev
    if (usable(p.gorev)) out.push({ k: set.k, auto: true, q: `“${p.tr}” ne işe yarar?`, right: p.gorev, pool: others.map(x => set.P[x].gorev).filter(usable), e: p.calisma && p.calisma !== '—' ? p.calisma : p.ozet, link: set.link });
    // 3) arızadan parça
    const ar = (p.ariza || []).filter(a => a && a !== '—');
    if (ar.length) {
      const f = ar[0];
      out.push({ k: set.k, auto: true, q: `“${f}” Bu, hangi parçanın / sistemin tipik arızası veya sorunudur?`, right: p.tr, pool: others.filter(x => !(set.P[x].ariza || []).includes(f)).map(x => set.P[x].tr), e: `${p.tr}: ${(p.bakim || []).filter(b => b !== '—').join(' · ') || p.ozet}`, link: set.link });
    }
  }
  return out;
}
const AUTO = SETS.flatMap(autoQs);
const ALL_TOPICS = [...TOPICS, ...SETS.map(s => ({ k: s.k, ad: s.ad }))];

function build(q) {
  if (q.auto) {
    const ds = shuffle([...new Set(q.pool)].filter(t => t !== q.right)).slice(0, 4);
    if (ds.length < 4) return null;
    const opts = shuffle([q.right, ...ds]);
    return { ...q, opts, a: opts.indexOf(q.right) };
  }
  // elle yazılmış: şıklar karıştırılır (fixed:true olanlar hariç)
  if (!q.fixed) { const o = shuffle(q.o.map((t, i) => ({ t, ok: i === q.a }))); return { ...q, opts: o.map(x => x.t), a: o.findIndex(x => x.ok) }; }
  return { ...q, opts: q.o, a: q.a };
}

// ── durum ──
const LS = { wrong: 'qb-wrong', stats: 'qb-stats' };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const qid = (q) => q.k + '|' + q.q.slice(0, 80);
let wrongSet = new Set(load(LS.wrong, []));
let stats = load(LS.stats, {});
const S = { mode: 'study', list: [], i: 0, score: 0, answers: [], locked: false };

const app = document.getElementById('qb');
const all = () => [...QB, ...AUTO];
const countOf = (k) => all().filter(q => q.k === k).length;

function home() {
  const total = all().length;
  app.innerHTML = `
    <header class="home-head">
      <a href="index.html" class="link-btn">← Ana sayfa</a>
      <h1>📚 Soru Bankası</h1>
      <p>A–E şıklı sorularla öğren. <b>Çalışma</b> modunda her cevaptan sonra doğrusu ve açıklaması gösterilir; <b>Sınav</b> modunda sonda puan ve yanlışların listesi çıkar. Toplam <b>${total}</b> soru (${QB.length} elle yazılmış + ${AUTO.length} parça kartlarından).</p>
    </header>
    <section class="qb-box">
      <div class="qb-row"><b>Konular</b><span><button class="tb-btn" id="sel-all">Tümü</button> <button class="tb-btn" id="sel-none">Hiçbiri</button></span></div>
      <div class="qb-topics">${ALL_TOPICS.map(t => { const n = countOf(t.k); if (!n) return ''; const st = stats[t.k]; return `<label class="qb-topic"><input type="checkbox" value="${t.k}" ${t.k.startsWith('oto') ? '' : 'checked'}><span>${esc(t.ad)}</span><small>${n} soru${st ? ` · son: %${Math.round(100 * st.c / st.n)}` : ''}</small></label>`; }).join('')}</div>
      <div class="qb-row qb-ctrl">
        <label>Mod <select id="mode"><option value="study">Çalışma (açıklamalı)</option><option value="exam">Sınav (sonda puan)</option></select></label>
        <label>Soru sayısı <select id="cnt"><option>10</option><option selected>20</option><option>40</option><option value="9999">Seçilen konuların hepsi</option></select></label>
      </div>
      <div class="qb-row"><button class="tb-btn qb-go" id="go">Başla →</button><button class="tb-btn" id="wrong" ${wrongSet.size ? '' : 'disabled'}>Yanlışlarımı tekrar et (${wrongSet.size})</button></div>
    </section>
    <section class="home-note"><p><span class="mark ok">✔</span> kaynakla teyit edilmiş bilgi · <span class="mark approx">~</span> tipik / yaklaşık değer. Sorular eğitim amaçlıdır; kesin değerler gemi ve motor kitaplarında, kurallarda ve şirket prosedürlerindedir.</p></section>`;
  const boxes = () => [...app.querySelectorAll('.qb-topic input')];
  app.querySelector('#sel-all').onclick = () => boxes().forEach(b => (b.checked = true));
  app.querySelector('#sel-none').onclick = () => boxes().forEach(b => (b.checked = false));
  app.querySelector('#go').onclick = () => {
    const ks = new Set(boxes().filter(b => b.checked).map(b => b.value));
    const pool = all().filter(q => ks.has(q.k));
    if (!pool.length) return alert('En az bir konu seç.');
    start(pool, app.querySelector('#mode').value, +app.querySelector('#cnt').value);
  };
  app.querySelector('#wrong').onclick = () => start(all().filter(q => wrongSet.has(qid(q))), 'study', 9999);
}

function start(pool, mode, n) {
  const list = shuffle(pool).map(build).filter(Boolean).slice(0, n);
  Object.assign(S, { mode, list, i: 0, score: 0, answers: [], locked: false });
  render();
}

function topicName(k) { return ALL_TOPICS.find(t => t.k === k)?.ad || k; }

function render() {
  const q = S.list[S.i];
  S.locked = false;
  app.innerHTML = `
    <div class="qb-card">
      <div class="qz-head"><b>${S.mode === 'study' ? '📖 Çalışma' : '📝 Sınav'}</b><span>Soru ${S.i + 1}/${S.list.length}${S.mode === 'study' ? ` · Doğru ${S.score}` : ''}</span><button class="icon-btn" id="x" title="Bitir">✕</button></div>
      <div class="qb-prog"><div style="width:${100 * S.i / S.list.length}%"></div></div>
      <div class="qb-topic-tag">${esc(topicName(q.k))}</div>
      <div class="qb-q">${marks(q.q)}</div>
      <div class="qb-opts">${q.opts.map((o, i) => `<button data-i="${i}"><b>${L[i]})</b> ${marks(o)}</button>`).join('')}</div>
      <div class="qb-fb"></div>
    </div>`;
  app.querySelector('#x').onclick = () => (S.answers.length ? result() : home());
  app.querySelectorAll('.qb-opts button').forEach(b => (b.onclick = () => answer(+b.dataset.i)));
}

function answer(i) {
  if (S.locked) return;
  S.locked = true;
  const q = S.list[S.i], ok = i === q.a;
  if (ok) S.score++;
  S.answers.push({ q, i, ok });
  const id = qid(q);
  if (ok) wrongSet.delete(id); else wrongSet.add(id);
  save(LS.wrong, [...wrongSet]);
  const st = (stats[q.k] ||= { n: 0, c: 0 }); st.n++; if (ok) st.c++; save(LS.stats, stats);
  const btns = app.querySelectorAll('.qb-opts button');
  const next = () => { S.i++; if (S.i < S.list.length) render(); else result(); };
  if (S.mode === 'exam') { btns[i].classList.add('picked'); setTimeout(next, 250); return; }
  btns.forEach((b, k) => { b.disabled = true; if (k === q.a) b.classList.add('ok'); else if (k === i) b.classList.add('bad'); });
  app.querySelector('.qb-fb').innerHTML = `
    <div class="${ok ? 'fb-ok' : 'fb-bad'}">${ok ? '✔ Doğru!' : `✘ Yanlış. Doğru cevap: <b>${L[q.a]})</b>`}</div>
    ${q.e ? `<div class="qb-e">💡 ${marks(q.e)}</div>` : ''}
    <div class="qz-actions">${q.link ? `<a class="tb-btn" href="${q.link}" target="_blank">3D modelde gör ↗</a>` : ''}<button class="tb-btn qb-go" id="nx">${S.i + 1 < S.list.length ? 'Sonraki →' : 'Sonucu gör'}</button></div>`;
  app.querySelector('#nx').onclick = next;
  app.querySelector('#nx').focus();
}

function result() {
  const n = S.answers.length, c = S.answers.filter(a => a.ok).length, pct = n ? Math.round(100 * c / n) : 0;
  const msg = pct >= 90 ? 'Mükemmel! Bu konuları çok iyi biliyorsun.' : pct >= 70 ? 'İyi. Aşağıdaki yanlışların açıklamalarını oku.' : pct >= 50 ? 'Fena değil; yanlışlarını "Yanlışlarımı tekrar et" ile çalış.' : 'Önce çalışma modunda açıklamaları okuyarak ilerle, sonra tekrar dene.';
  const wrong = S.answers.filter(a => !a.ok);
  app.innerHTML = `
    <div class="qb-card">
      <div class="qz-head"><b>Sonuç</b><span></span></div>
      <div class="qz-score">${c} / ${n} · %${pct}</div>
      <div class="qb-e" style="text-align:center">${msg}</div>
      ${wrong.length ? `<h3 class="sec-title">Yanlışların (${wrong.length})</h3>${wrong.map(w => `
        <div class="qb-rev"><div class="qb-q">${marks(w.q.q)}</div>
        <div class="bad-t">Senin cevabın: ${L[w.i]}) ${marks(w.q.opts[w.i])}</div>
        <div class="ok-t">Doğru: ${L[w.q.a]}) ${marks(w.q.opts[w.q.a])}</div>
        ${w.q.e ? `<div class="qb-e">💡 ${marks(w.q.e)}</div>` : ''}</div>`).join('')}` : ''}
      <div class="qz-actions"><button class="tb-btn" id="again">Aynı ayarlarla yeni sorular</button><button class="tb-btn qb-go" id="home">Konu seçimine dön</button></div>
    </div>`;
  app.querySelector('#home').onclick = home;
  app.querySelector('#again').onclick = () => { const ks = new Set(S.list.map(q => q.k)); start(all().filter(q => ks.has(q.k)), S.mode, S.list.length); };
}

document.addEventListener('keydown', (e) => {
  const k = e.key.toUpperCase();
  if (L.includes(k) && document.querySelector('.qb-opts')) { const i = L.indexOf(k); const b = app.querySelectorAll('.qb-opts button')[i]; if (b && !b.disabled) b.click(); }
  if (e.key === 'Enter') app.querySelector('#nx')?.click();
});

home();
