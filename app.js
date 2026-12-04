{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const AIRLINE = { AAR: 'OZ', KAL: 'KE', ABL: 'BX', JNA: 'LJ', TWB: 'TW', JJA: '7C', ESR: 'ZE', ASV: 'RS', APZ: 'YP', AIH: 'KJ' };
const SEC = { DEP: '출발', DEST: '도착', ALTN: '교체', REFILE: '리파일', ERA: 'ERA', EDTO: 'EDTO', ETOPS: 'ETOPS', FIR: 'FIR' };
const KIND = { P: ['금지구역', '#ff4d5e'], R: ['제한구역', '#ff9f43'], D: ['위험구역', '#ffd24a'], M: ['군·사격 훈련', '#b07cff'], G: ['GNSS 간섭', '#ff5fd2'], U: ['드론·UAS', '#3ad1ff'], O: ['기타', '#8aa0b6'] };
const p2 = n => String(n).padStart(2, '0');
const hmStr = m => { m = Math.round(m); const s = m < 0 ? '-' : ''; m = Math.abs(m); return s + Math.floor(m / 60) + ':' + p2(m % 60); };
const fmtN = n => n == null ? '–' : Number(n).toLocaleString('en-US');

let DB = null, AP = {}, IATA = {}, S = null;
let dbP = null;
function loadDB() {
  if (!dbP) dbP = fetch('data/airports.json').then(r => r.json()).then(d => {
    DB = d; for (const k in d.ap) { const a = d.ap[k]; AP[k] = [a[0], a[1], d.tz[a[2]], a[3], a[4]]; IATA[k] = a[3]; }
  }).catch(() => {});
  return dbP;
}
loadDB();

/* ---------- 시간 ---------- */
const fmtCache = {};
function offMin(tz, ms) {
  if (!tz || tz === 'UTC') return 0;
  try {
    const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
    const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
    return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ms / 60000) * 60000) / 60000);
  } catch (e) { return 0; }
}
function tzOf(icao) {
  if (AP[icao]) return AP[icao][2];
  if (S && icao === S.ofp.dest && S.ofp.destUtc != null) return 'FIX' + S.ofp.destUtc;
  return 'UTC';
}
function offOf(tz, ms) { return tz.startsWith('FIX') ? +tz.slice(3) : offMin(tz, ms); }
const hhmm = (ms, off = 0) => { const d = new Date(ms + off * 60000); return p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()); };
const dmy = ms => { const d = new Date(ms); return p2(d.getUTCDate()) + MON[d.getUTCMonth()]; };
const utcLbl = off => 'UTC' + (off >= 0 ? '+' : '-') + Math.floor(Math.abs(off) / 60) + (Math.abs(off) % 60 ? ':' + p2(Math.abs(off) % 60) : '');
const dayMark = (ms, off, refMs, refOff) => { const a = Math.floor((ms + off * 6e4) / 864e5), b = Math.floor((refMs + refOff * 6e4) / 864e5); return a > b ? '<sup>+' + (a - b) + '</sup>' : a < b ? '<sup>' + (a - b) + '</sup>' : ''; };

/* ---------- 접기 ---------- */
document.querySelectorAll('.card .fold').forEach(b => b.addEventListener('click', () => {
  const c = b.closest('.card'); c.classList.toggle('closed'); b.textContent = c.classList.contains('closed') ? '펼치기' : '접기';
  if (!c.classList.contains('closed') && c.id === 's4' && map) setTimeout(() => map.invalidateSize(), 50);
}));
function openCard(id) { const c = $(id); if (c.classList.contains('closed')) c.querySelector('.fold').click(); }

/* ---------- 라이브러리 불러오기 (내장 → CDN 순) ---------- */
function loadScript(src) {
  return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => no(new Error(src)); document.head.appendChild(sc); });
}
const CDN_PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let pdfP = null;
function getPdfjs() {
  if (pdfP) return pdfP;
  pdfP = (async () => {
    const pick = () => window.pdfjsLib || window['pdfjs-dist/build/pdf'];
    let lib = pick(), fromCdn = false;
    for (const src of ['lib/pdf.min.js', CDN_PDF + 'pdf.min.js']) {
      if (lib) break;
      // 다른 스크립트가 만든 AMD/CommonJS 전역이 있으면 pdf.js가 window에 붙지 않으므로 잠시 숨김
      const saved = {}; for (const k of ['define', 'module', 'exports']) { saved[k] = window[k]; try { window[k] = undefined; } catch (e) {} }
      try { await loadScript(src); } catch (e) {}
      for (const k in saved) if (saved[k] !== undefined) try { window[k] = saved[k]; } catch (e) {}
      lib = pick(); if (lib && src.startsWith('http')) fromCdn = true;
    }
    if (!lib) throw new Error('PDF 엔진(pdf.js)을 불러오지 못했습니다. 앱 폴더의 lib 파일이 빠졌거나 막혀 있습니다.');
    // 워커: 내장 파일을 blob으로 → 실패하면 CDN
    let ws = null;
    if (!fromCdn) try { const r = await fetch('lib/pdf.worker.min.js'); if (r.ok) ws = URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' })); } catch (e) {}
    lib.GlobalWorkerOptions.workerSrc = ws || CDN_PDF + 'pdf.worker.min.js';
    return lib;
  })();
  pdfP.catch(() => { pdfP = null; });
  return pdfP;
}
getPdfjs().catch(() => {});
let leafP = null;
function getLeaflet() {
  if (window.L && L.map) return Promise.resolve(L);
  if (!leafP) leafP = loadScript('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js').then(() => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(l); return window.L;
  }).catch(() => { leafP = null; return null; });
  return leafP;
}

/* ---------- 주간/야간 ---------- */
function applyTheme(t) {
  document.documentElement.dataset.fb = t;
  $('#thmT').textContent = t === 'day' ? '주간' : '야간';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'day' ? '#eef2f7' : '#0b1220';
  if (map && S) { styleWorld(); renderMap(); }
}
$('#thm').onclick = () => { const t = document.documentElement.dataset.fb === 'day' ? 'night' : 'day'; LS.set('fb_theme', t); applyTheme(t); };

/* ---------- 파일 ---------- */
const drop = $('#drop'), fileIn = $('#file');
fileIn.addEventListener('change', () => { if (fileIn.files[0]) readFile(fileIn.files[0]); fileIn.value = ''; });
['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => { ev.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', ev => { const f = ev.dataTransfer.files[0]; if (f) readFile(f); });
const last = LS.get('fb_last', null);
if (last && last.pages) { const b = $('#reload'); b.hidden = false; b.textContent = '최근 자료 다시 열기 (' + (last.title || last.name) + ')'; b.onclick = () => processPages(last.pages, last.name, true); }

function msg(t, isErr) { const m = $('#loadMsg'); m.textContent = t; m.style.color = isErr ? 'var(--red)' : ''; }
async function readFile(f) {
  const bar = $('#bar'), bi = bar.firstElementChild;
  bar.style.display = 'block'; bi.style.width = '2%'; msg('PDF 여는 중…');
  try {
    const buf = new Uint8Array(await f.arrayBuffer());
    const pdfjs = await getPdfjs();
    const pages = await PdfText.extractPdf(pdfjs, buf, (p, n) => { bi.style.width = Math.round(p / n * 100) + '%'; msg('PDF 읽는 중 ' + p + ' / ' + n + '쪽'); });
    await processPages(pages, f.name, false);
  } catch (e) { console.error(e); msg('PDF를 읽지 못했습니다: ' + e.message, true); }
  bar.style.display = 'none';
}

async function processPages(pages, name, fromCache) {
  await loadDB();
  const P = OFPParser, lines = P.cleanLines(pages);
  const ofp = P.parseOfp(lines);
  if (!ofp || !ofp.wpts.length) { msg('이 PDF에서 OFP(FLIGHT RELEASE·웨이포인트 표)를 찾지 못했습니다. 아시아나 Jeppesen OFP 형식인지 확인해 주세요.', true); return; }
  const N = P.parseNotams(lines);
  const A = Analyzer.analyze(ofp, N, AP, IATA);
  // 같은 NOTAM(여러 FIR에 중복 게재) 묶기
  const seen = {};
  for (const n of N.list) { const k = n.id + '|' + (n.E || '').slice(0, 80); if (seen[k] && n.sec === 'FIR' && seen[k].sec === 'FIR') { n.dup = seen[k]; (seen[k].also = seen[k].also || []).push(n.place); } else seen[k] = n; }
  S = { ofp, N, A, name };
  const fl = (AIRLINE[ofp.flight.slice(0, 3)] || ofp.flight.slice(0, 3)) + ofp.flight.slice(3).replace(/^0+/, '');
  S.fl = fl;
  if (!fromCache) {
    const ok = LS.set('fb_last', { name, title: fl + ' ' + dmy(ofp.etd.getTime()), pages });
    names = { A: LS.get('fb_nameA', '') }; adj = [];
    msg((ok ? '' : '(기기 저장 공간 부족으로 다시 열기용 사본은 저장하지 못했습니다) ') + name + ' 분석 완료');
  } else msg(name + ' — 저장된 자료를 다시 열었습니다');
  const c3 = N.list.filter(n => !n.dup && n.level === 3).length;
  $('#stats').innerHTML = [['쪽', pages.length], ['웨이포인트', ofp.wpts.length], ['NOTAM', N.list.filter(n => !n.dup).length], ['중요 NOTAM', c3], ['지도 표시 구역', N.list.filter(n => !n.dup && n.shapes.length).length]]
    .map(([k, v]) => '<div><b>' + v + '</b>' + k + '</div>').join('');
  $('#topChip').innerHTML = '<b>' + esc(fl) + '</b><span>' + dmy(ofp.etd.getTime()) + String(ofp.etd.getUTCFullYear()).slice(2) + '</span><span><b>' + esc(ofp.dep) + '→' + esc(ofp.dest) + '</b></span><span>' + esc(ofp.acType || ofp.type) + ' ' + esc(ofp.reg) + '</span><span>ETD ' + esc(ofp.etdZ) + 'Z</span>';
  crewFromOfp();
  renderInfo(); renderNotam(); renderCrew();
  if (await getLeaflet()) renderMap(); else $('#map').innerHTML = '<div style="padding:20px" class="muted">지도 엔진을 불러오지 못했습니다. 인터넷 연결 후 다시 열어 주세요.</div>';
}

/* ---------- 02 운항 정보 ---------- */
function wxHi(t) {
  return esc(t).replace(/(\s)((?:\+|-|VC)?(?:TS|FZ|SN|GR|FG|SQ|FC|\+RA)\w*)(?=\s|$)/g, '$1<strong>$2</strong>')
    .replace(/(\s)((?:-)?(?:RA|DZ|SH\w+|BR|HZ|BLSN|DU|SA))(?=\s|$)/g, '$1<em>$2</em>')
    .replace(/\b((?:BKN|OVC)00\d|VV00\d)\b/g, '<strong>$1</strong>').replace(/(\s)(0[0-9]00|1[0-4]00)(?=\s|$)/g, '$1<strong>$2</strong>')
    .replace(/\b(\d{3}\d{2}G\d{2}(?:KT|MPS))\b/g, '<em>$1</em>');
}
function renderInfo() {
  const o = S.ofp, t0 = o.etd.getTime(), t1 = o.eta.getTime();
  const dTz = tzOf(o.dep), aTz = tzOf(o.dest), dOff = offOf(dTz, t0), aOff = offOf(aTz, t1), kOff = 540;
  const apn = i => AP[i] ? esc(AP[i][4]) + (AP[i][3] ? ' · ' + esc(AP[i][3]) : '') : '';
  const fuel = o.fuel.map(f => '<tr><td>' + esc(f.k) + '</td><td class="n">' + fmtN(f.v) + '</td><td class="n">' + esc(f.t.replace('.', ':')) + '</td></tr>').join('');
  const wt = [['ZFW', 'MZFW'], ['TOW', 'MTOW'], ['LDW', 'MLDW'], ['TOF', null], ['TIF', null], ['PLD', null], ['SOW', null], ['AGTOW', null]]
    .filter(([a]) => o.wt[a] != null).map(([a, b]) => '<tr><td>' + a + '</td><td class="n">' + fmtN(o.wt[a]) + '</td><td class="n">' + (b && o.wt[b] ? fmtN(o.wt[b]) : '') + '</td><td class="n" style="color:var(--grn)">' + (b && o.wt[b] ? fmtN(o.wt[b] - o.wt[a]) : '') + '</td></tr>').join('');
  const firName = {}; for (const p of S.N.places) if (p.sec === 'FIR') firName[p.icao] = p.name.split(',')[0];
  for (const w of o.wpts) if (w.firEntry && !firName[w.firEntry]) firName[w.firEntry] = w.firName;
  const firs = (o.eet || []).map(e => '<tr><td class="mono">' + e.fir + '</td><td>' + esc(firName[e.fir] || '') + '</td><td class="n">' + hmStr(e.min) + '</td><td class="n">' + hhmm(t0 + e.min * 6e4) + 'Z</td><td class="n">' + hhmm(t0 + e.min * 6e4, kOff) + '</td></tr>').join('');
  const wx = g => o.wx.filter(w => g.includes(w.grp)).map(w => '<div class="wx">' + wxHi(w.text) + '</div>').join('') || '<div class="muted">없음</div>';
  const pax = o.pax ? (o.pax.F[0] ? 'F ' + o.pax.F[0] + '/' + o.pax.F[1] + ' · ' : '') + 'C ' + o.pax.C[0] + '/' + o.pax.C[1] + ' · Y ' + o.pax.Y[0] + '/' + o.pax.Y[1] + ' (총 ' + (o.pax.F[0] + o.pax.C[0] + o.pax.Y[0]) + ')' : '–';
  const kv = [['항공기', (o.acType || o.type) + ' · ' + o.reg], ['엔진', o.engine], ['SELCAL', o.selcal], ['회사 경로', o.route], ['CFP PLAN', o.plan],
    ['거리 GND/AIR', fmtN(o.gnd) + ' / ' + fmtN(o.nam) + ' NM'], ['평균 바람·기온', (o.avgWind || '') + ' / ' + (o.avgTemp || '')], ['TOC / TOD', (o.toc != null ? hmStr(o.toc) : '–') + ' / ' + (o.tod != null ? hmStr(o.tod) : '–')],
    ['교체공항', (o.alts.map(a => a.icao).join(' ') || (o.fplAlts || []).join(' '))], ['REFILE', o.rif || '–'], ['승객', pax], ['화물', o.cargoWt ? o.cargoWt + ' LBS' : '–'], ['디스패처', o.dispatcher || '–']];
  $('#info').innerHTML = `
  <div class="hero">
    <div class="leg">
      <div class="ap"><div class="lbl">출발</div><div class="ic">${esc(o.dep)}</div><div class="nm">${apn(o.dep)}</div>
        <div class="tm">${hhmm(t0)}Z<small>현지 ${hhmm(t0, dOff)} (${utcLbl(dOff)}) · 한국 ${hhmm(t0, kOff)}${dayMark(t0, kOff, t0, dOff)}</small></div></div>
      <div class="mid"><span>${esc(S.fl)} · ${dmy(t0)}</span><div class="ln"></div><div class="dur">${hmStr(o.tripMin)}</div><span>TRIP</span></div>
      <div class="ap" style="text-align:right"><div class="lbl">도착</div><div class="ic">${esc(o.dest)}</div><div class="nm">${apn(o.dest)}</div>
        <div class="tm">${hhmm(t1)}Z${dayMark(t1, 0, t0, 0)}<small>현지 ${hhmm(t1, aOff)}${dayMark(t1, aOff, t0, dOff)} (${utcLbl(aOff)})</small></div></div>
    </div>
    <div class="kv">${kv.map(([k, v]) => '<div><span>' + k + '</span><b>' + esc(v) + '</b></div>').join('')}</div>
  </div>
  <div class="grid2">
    <div class="sub"><h3>연료 (${esc(o.unit || 'LBS')})</h3><table><tr><th>항목</th><th class="n">연료</th><th class="n">시간</th></tr>${fuel}</table></div>
    <div class="sub"><h3>중량 (${esc(o.unit || 'LBS')})</h3><table><tr><th>항목</th><th class="n">계획</th><th class="n">한계</th><th class="n">여유</th></tr>${wt}</table>
      <h3 style="margin-top:14px">순항 고도</h3><div class="lv">${(o.levels || []).map(l => '<span>' + esc(l) + '</span>').join('') || '–'}</div></div>
    <div class="sub"><h3>MEL / CDL</h3>${o.melcdl && o.melcdl.length ? '<ul style="margin:0;padding-left:18px">' + o.melcdl.map(m => '<li class="mono" style="font-size:13px">' + esc(m) + '</li>').join('') + '</ul>' : '<div class="muted">없음</div>'}
      <h3 style="margin-top:14px">난기류 예보 구간</h3>${o.turb && o.turb.length ? '<div class="lv">' + o.turb.map(t => '<span>' + esc(t[0]) + ' → ' + esc(t[1]) + '</span>').join('') + '</div><div class="muted" style="font-size:12px;margin-top:4px">' + esc(o.turbLvl) + '</div>' : '<div class="muted">없음</div>'}
      ${o.release ? '<details style="margin-top:10px"><summary>디스패치 릴리즈 전문</summary><pre>' + esc(o.release) + '</pre></details>' : ''}</div>
    <div class="sub"><h3>FIR 통과 (EET 기준)</h3><div class="scroll"><table><tr><th>FIR</th><th>이름</th><th class="n">EET</th><th class="n">UTC</th><th class="n">KST</th></tr>${firs}</table></div></div>
  </div>
  <div class="grid2">
    <div class="sub"><h3>출발 기상</h3>${wx(['DEPARTURE'])}<h3 style="margin-top:12px">도착 기상</h3>${wx(['ARRIVAL', 'DESTINATION'])}</div>
    <div class="sub"><h3>교체공항 기상</h3>${wx(['ALTERNATE'])}<details style="margin-top:8px"><summary>항로 공항 기상 (${o.wx.filter(w => w.grp === 'ENROUTE').length})</summary>${wx(['ENROUTE'])}</details></div>
  </div>
  <div class="sub" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">경로</h3><button class="btn copy" data-copy="route">복사</button></div><pre style="margin-top:6px">${esc(o.routeStr || '')}</pre>
  ${o.fpl ? '<details><summary>ATS FPL</summary><pre>' + esc(o.fpl) + '</pre></details>' : ''}</div>`;
  $('#info').querySelector('[data-copy=route]').onclick = e => copyText(o.routeStr || '', e.target);
}
function copyText(t, btn) {
  const done = ok => { if (btn) { const o = btn.textContent; btn.textContent = ok ? '복사됨' : '복사 안 됨 — 길게 눌러 선택'; setTimeout(() => btn.textContent = o, 1600); } };
  try { navigator.clipboard.writeText(t).then(() => done(true), () => done(false)); } catch (e) { done(false); }
}

/* ---------- 03 NOTAM ---------- */
const NF = { lv: LS.get('fb_nf_lv', [3, 2, 1]), hideOut: LS.get('fb_nf_out', false), sec: 'ALL', q: '' };
function vText(n) {
  const a = n.from ? dmy(n.from.getTime()) + ' ' + hhmm(n.from.getTime()) : '';
  const b = n.to ? dmy(n.to.getTime()) + ' ' + hhmm(n.to.getTime()) + (n.est ? ' EST' : '') : n.toTxt;
  return a + ' – ' + b + (n.to ? 'Z' : '');
}
const ST = { active: ['비행 중 유효', 'st-active'], outside: ['비행 시간 외', 'st-outside'], check: ['D) 시간 확인', 'st-check'] };
const LVL = { 3: ['중요', 'l3'], 2: ['주의', 'l2'], 1: ['참고', 'l1'] };
function ntCard(n) {
  const t0 = S.ofp.etd.getTime();
  const eto = n.etoMin != null && n.dist != null && n.dist < 400 ? '<span class="v">최근접 ' + hhmm(t0 + n.etoMin * 6e4) + 'Z · ' + (n.etoFL ? 'FL' + n.etoFL : n.etoPhase) + '</span>' : '';
  const fg = n.F ? '<span class="v">고도 ' + esc(n.F) + ' ~ ' + esc(n.G) + '</span>' : '';
  return `<div class="nt${n.level === 1 && n.status === 'outside' ? ' dim' : ''}" id="nt-${esc(n.key.replace(/[^A-Z0-9]/gi, ''))}">
    <div class="h"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span><span class="id">${esc(n.loc)} ${esc(n.id)}</span><span class="cat">${esc(n.cat)}</span>
    <span class="tag ${ST[n.status][1]}">${ST[n.status][0]}</span>${n.tags.map(t => '<span class="tag">' + esc(t) + '</span>').join('')}
    ${n.shapes.length || n.segs.length ? '<button class="lnk" data-map="' + esc(n.key) + '">지도</button>' : ''}</div>
    <div class="row" style="gap:12px;margin-top:3px"><span class="v">${esc(vText(n))}</span>${n.D ? '<span class="v">D) ' + esc(n.D.replace(/\n/g, ' ')) + '</span>' : ''}${fg}${eto}</div>
    ${n.why.length ? '<div class="why">' + esc(n.why.join(' · ')) + '</div>' : ''}
    ${n.also ? '<div class="why" style="color:var(--mut)">같은 NOTAM: ' + esc(n.also.join(', ')) + ' FIR에도 게재</div>' : ''}
    <div class="ko">${esc(n.sum)}</div>
    <details${n.level === 3 ? ' open' : ''}><summary>원문</summary><pre>${esc(n.body)}</pre></details></div>`;
}
function renderNotam() {
  const L = S.N.list.filter(n => !n.dup);
  const cnt = l => L.filter(n => n.level === l).length;
  const key = L.filter(n => n.level === 3 || (n.level === 2 && n.status !== 'outside' && n.sec !== 'ERA' && n.sec !== 'REFILE' && (n.sec !== 'FIR' || n.shapes.length || n.segs.length)))
    .sort((a, b) => b.level - a.level || order(a) - order(b));
  const secs = ['ALL', ...new Set(L.map(n => n.sec))];
  const el = $('#notam');
  el.innerHTML = `<div class="sumrow">
    <div class="box"><span class="lbl">중요</span><b style="color:#ff7d8a">${cnt(3)}</b></div><div class="box"><span class="lbl">주의</span><b style="color:var(--amb)">${cnt(2)}</b></div>
    <div class="box"><span class="lbl">참고</span><b>${cnt(1)}</b></div><div class="box"><span class="lbl">비행 중 유효</span><b style="color:var(--grn)">${L.filter(n => n.status === 'active').length}</b></div>
    <div class="box"><span class="lbl">D) 시간 확인</span><b>${L.filter(n => n.status === 'check').length}</b></div></div>
    <div class="lbl" style="margin-bottom:6px">핵심 체크 ${key.length}건 — 누르면 해당 NOTAM으로 이동</div>
    <div class="keylist">${key.map(n => `<div class="key" data-go="${esc(n.key.replace(/[^A-Z0-9]/gi, ''))}"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span><span class="mono" style="font-weight:700">${esc(SEC[n.sec] || n.sec)} ${esc(n.loc)}</span><span>${esc(n.sum)}${n.why.length ? ' <span class="why">' + esc(n.why.join(' · ')) + '</span>' : ''}</span><span class="w">${esc(n.id)}</span></div>`).join('') || '<div class="muted">없음</div>'}</div>
    <div class="filters">${[3, 2, 1].map(l => `<button class="fchip${NF.lv.includes(l) ? ' on' : ''}" data-lv="${l}">${LVL[l][0]}</button>`).join('')}
      <button class="fchip${NF.hideOut ? ' on' : ''}" data-out="1">시간 외 숨기기</button>
      <select id="nfSec" aria-label="구분">${secs.map(s => `<option value="${s}"${NF.sec === s ? ' selected' : ''}>${s === 'ALL' ? '전체 구분' : (SEC[s] || s)}</option>`).join('')}</select>
      <input type="search" id="nfQ" placeholder="검색 (예: RWY, ILS, W69)" value="${esc(NF.q)}" style="flex:1 1 180px"></div>
    <div id="nlist"></div>`;
  el.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { const l = +b.dataset.lv; NF.lv = NF.lv.includes(l) ? NF.lv.filter(x => x !== l) : [...NF.lv, l]; LS.set('fb_nf_lv', NF.lv); b.classList.toggle('on'); renderNList(); });
  el.querySelector('[data-out]').onclick = e => { NF.hideOut = !NF.hideOut; LS.set('fb_nf_out', NF.hideOut); e.target.classList.toggle('on'); renderNList(); };
  $('#nfSec').onchange = e => { NF.sec = e.target.value; renderNList(); };
  $('#nfQ').oninput = e => { NF.q = e.target.value; renderNList(); };
  el.querySelectorAll('[data-go]').forEach(k => k.onclick = () => {
    NF.lv = [3, 2, 1]; NF.hideOut = false; NF.sec = 'ALL'; NF.q = ''; renderNotam();
    const t = document.getElementById('nt-' + k.dataset.go); if (t) { const g = t.closest('details.grp'); if (g) g.open = true; t.scrollIntoView({ block: 'center' }); t.style.outline = '2px solid var(--teal)'; setTimeout(() => t.style.outline = '', 1800); }
  });
  renderNList();
}
function order(n) { return ['DEP', 'DEST', 'ALTN', 'REFILE', 'ERA', 'FIR'].indexOf(n.sec) * 1000 + (n.sec === 'FIR' && S.ofp.eet ? (S.ofp.eet.findIndex(e => e.fir === n.place) + 1 || 99) : 0); }
function renderNList() {
  const q = NF.q.trim().toUpperCase();
  const L = S.N.list.filter(n => !n.dup && NF.lv.includes(n.level) && !(NF.hideOut && n.status === 'outside') && (NF.sec === 'ALL' || n.sec === NF.sec) && (!q || (n.body + ' ' + n.key + ' ' + n.cat).toUpperCase().includes(q)));
  const groups = [];
  for (const p of S.N.places) {
    const items = L.filter(n => n.sec === p.sec && n.place === p.icao).sort((a, b) => b.level - a.level);
    if (!items.length && (q || NF.sec !== 'ALL' || p.seeRef)) continue;
    groups.push({ p, items });
  }
  $('#nlist').innerHTML = groups.map(({ p, items }) => {
    const hi = items.filter(n => n.level === 3).length, md = items.filter(n => n.level === 2).length;
    const fw = p.sec === 'FIR' && S.A.fw[p.icao] ? ' · 통과 ' + S.A.fw[p.icao].map(w => hhmm(S.ofp.etd.getTime() + w[0] * 6e4) + '–' + hhmm(S.ofp.etd.getTime() + w[1] * 6e4)).join(', ') + 'Z' : (p.sec === 'FIR' ? ' · 경로 미통과' : '');
    return `<details class="grp"${hi || (md && p.sec !== 'FIR' && p.sec !== 'ERA') ? ' open' : ''}><summary><span class="tag">${esc(SEC[p.sec] || p.sec)}</span><span class="ic">${esc(p.icao)}</span><span class="muted" style="font-size:13px">${esc(p.name)}${esc(fw)}</span>
      <span style="margin-left:auto;display:flex;gap:6px">${hi ? '<span class="tag l3">' + hi + '</span>' : ''}${md ? '<span class="tag l2">' + md + '</span>' : ''}<span class="tag">${items.length}</span></span></summary>
      ${p.info.length ? '<div class="ginfo">' + esc(p.info.slice(0, 4).join('  ·  ')) + '</div>' : ''}${p.seeRef ? '<div class="ginfo">' + esc(p.seeRef) + '</div>' : ''}
      ${items.map(ntCard).join('') || '<div class="nt muted">해당 NOTAM 없음</div>'}</details>`;
  }).join('') || '<div class="muted">조건에 맞는 NOTAM이 없습니다.</div>';
  $('#nlist').querySelectorAll('[data-map]').forEach(b => b.onclick = () => showOnMap(b.dataset.map));
}

/* ---------- 04 ROUTE MAP ---------- */
let map = null, worldP = null, LY = {}, refLon = 0, WL = [];
const day = () => document.documentElement.dataset.fb === 'day';
const MP = () => day()
  ? { land: '#f4f1e8', landLn: '#9fb3c8', bord: '#b3c2d3', grat: '#bfd2e4', case: '#ffffff', route: '#0b8aa0', wFill: '#ffffff', wLn: '#0b6070', ap: '#ffffff' }
  : { land: '#1c3050', landLn: '#3a5a84', bord: '#4a6a96', grat: '#1a2c45', case: '#0b1220', route: '#2fd0e6', wFill: '#0b1220', wLn: '#bfefff', ap: '#0b1220' };
function styleWorld() {
  const c = MP();
  for (const [kind, l] of WL) l.setStyle(kind === 'land' ? { color: c.landLn, fillColor: c.land } : kind === 'bord' ? { color: c.bord } : { color: c.grat });
}
const MF = { lbl: LS.get('fb_mf_lbl', true), near: LS.get('fb_mf_near', true), out: LS.get('fb_mf_out', false), pts: false, turb: true, fir: true };
const U = lon => { while (lon - refLon > 180) lon -= 360; while (lon - refLon < -180) lon += 360; return lon; };
function ensureMap() {
  if (map) return;
  map = L.map('map', { preferCanvas: true, worldCopyJump: false, zoomSnap: 0.5, attributionControl: false }).setView([40, 60], 3);
  map.on('zoomend', () => zoomLabels());
  map.createPane('labels'); map.getPane('labels').style.zIndex = 650; map.getPane('labels').style.pointerEvents = 'none';
  worldP = fetch('data/world.json').then(r => r.json()).then(w => {
    const shifts = [0];
    if (S && S.A.route.pts.some(p => p.lonU > 180)) shifts.push(360);
    if (S && S.A.route.pts.some(p => p.lonU < -180)) shifts.push(-360);
    for (const sh of shifts) {
      WL.push(['land', L.geoJSON({ type: 'MultiPolygon', coordinates: w.land }, { coordsToLatLng: c => L.latLng(c[1], c[0] + sh), style: { color: MP().landLn, weight: 0.7, fillColor: MP().land, fillOpacity: 1 }, interactive: false }).addTo(map).bringToBack()]);
      WL.push(['bord', L.geoJSON({ type: 'MultiLineString', coordinates: w.borders }, { coordsToLatLng: c => L.latLng(c[1], c[0] + sh), style: { color: MP().bord, weight: 0.6, dashArray: '3 3' }, interactive: false }).addTo(map)]);
    }
    const g = []; for (let la = -80; la <= 80; la += 10) g.push([[la, -540], [la, 540]]); for (let lo = -540; lo <= 540; lo += 10) g.push([[-85, lo], [85, lo]]);
    WL.push(['grat', L.polyline(g, { color: MP().grat, weight: 0.5, interactive: false }).addTo(map).bringToBack()]);
  }).catch(() => {});
}
function renderMap() {
  ensureMap();
  for (const k in LY) map.removeLayer(LY[k]);
  LY = { route: L.layerGroup(), wl: L.layerGroup(), fir: L.layerGroup(), area: L.layerGroup(), seg: L.layerGroup(), turb: L.layerGroup(), ap: L.layerGroup() };
  const o = S.ofp, R = S.A.route, t0 = o.etd.getTime();
  refLon = R.pts.reduce((s, p) => s + p.lonU, 0) / R.pts.length;
  const ll = R.pts.map(p => [p.lat, p.lonU]);
  const dest = AP[o.dest]; if (dest && ll.length && R.pts[R.pts.length - 1].id !== o.dest) ll.push([dest[0], U(dest[1])]);
  const mp = MP();
  L.polyline(ll, { color: mp.case, weight: 6, opacity: .7 }).addTo(LY.route);
  L.polyline(ll, { color: mp.route, weight: 2.5 }).addTo(LY.route);
  R.pts.forEach((p, i) => {
    if (i === 0 && p.id === o.dep) return;
    const sp = p.id === 'TOC' || p.id === 'TOD';
    const m = L.circleMarker([p.lat, p.lonU], { radius: sp ? 5 : 3, color: sp ? '#ffb547' : mp.wLn, weight: 1, fillColor: sp ? '#ffb547' : mp.wFill, fillOpacity: 1 }).addTo(LY.route);
    m.bindPopup(`<b class="mono">${esc(p.id)}</b> ${p.name && p.name !== p.id ? esc(p.name) : ''}<br><span class="mono">${p.lat.toFixed(3)}, ${p.lon.toFixed(3)}</span><br>FL ${esc(p.fl)} · ETO ${p.el != null ? hhmm(t0 + p.el * 6e4) + 'Z (+' + hmStr(p.el) + ')' : '–'}${p.rf ? '<br>잔여연료 ' + fmtN(p.rf * (o.unitMul || 1)) + ' ' + esc(o.unit || '') : ''}${p.wind ? ' · 바람 ' + esc(p.wind) : ''}`);
    if (sp || p.id === 'FIR' || /^\d/.test(p.id)) return;
    L.marker([p.lat, p.lonU], { pane: 'labels', interactive: false, icon: L.divIcon({ className: 'wlbl', html: esc(p.id), iconSize: null, iconAnchor: [-5, 6] }) }).addTo(LY.wl);
  });
  // FIR 경계 진입점
  for (const p of R.pts.filter(p => p.firEntry)) {
    L.circleMarker([p.lat, p.lonU], { radius: 5, color: '#ffd27a', weight: 1.5, fillOpacity: 0 }).addTo(LY.fir);
    L.marker([p.lat, p.lonU], { pane: 'labels', interactive: false, icon: L.divIcon({ className: 'firlbl', html: esc(p.firEntry) + ' ' + esc(p.firName || ''), iconSize: null, iconAnchor: [-6, -8] }) }).addTo(LY.fir);
  }
  // 공항
  const aps = [[o.dep, '#4fd1a1'], [o.dest, '#4fd1a1'], ...o.alts.map(a => [a.icao, '#ffb547']), ...((o.rif || '').match(/\b[A-Z]{4}$/) ? [[(o.rif.match(/\b([A-Z]{4})$/) || [])[1], '#b07cff']] : [])];
  for (const [ic, c] of aps) {
    const a = AP[ic]; if (!a) continue;
    L.circleMarker([a[0], U(a[1])], { radius: 6, color: c, weight: 2, fillColor: mp.ap, fillOpacity: 1 }).bindPopup('<b>' + esc(ic) + '</b> ' + esc(a[4])).addTo(LY.ap);
    L.marker([a[0], U(a[1])], { pane: 'labels', interactive: false, icon: L.divIcon({ className: 'aplbl', html: esc(ic), iconSize: null, iconAnchor: [-8, 18] }) }).addTo(LY.ap);
  }
  // 난기류 구간
  const idx = id => R.pts.findIndex(p => p.id === id);
  for (const [a, b] of o.turb || []) {
    const i = idx(a), j = idx(b); if (i < 0 || j < 0) continue;
    L.polyline(R.pts.slice(Math.min(i, j), Math.max(i, j) + 1).map(p => [p.lat, p.lonU]), { color: '#ffb547', weight: 9, opacity: .35, lineCap: 'butt' }).bindPopup('난기류 예보 ' + esc(a) + ' → ' + esc(b) + '<br>' + esc(o.turbLvl)).addTo(LY.turb);
  }
  // NOTAM 구역
  S.layers = {};
  const list = S.N.list.filter(n => !n.dup);
  for (const n of list) {
    const lays = [];
    const c = KIND[n.akind || 'O'][1];
    const vis = (!MF.near || (n.dist != null && n.dist <= 150)) && (MF.out || n.status !== 'outside');
    const op = n.status === 'outside' ? .08 : n.level === 3 ? .35 : .2;
    const pop = () => `<span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span> <b class="mono">${esc(n.loc)} ${esc(n.id)}</b><br><span style="color:${c}">${KIND[n.akind || 'O'][0]}</span> · ${ST[n.status][0]}<br><span class="mono" style="font-size:12px">${esc(vText(n))}${n.F ? '<br>고도 ' + esc(n.F) + ' ~ ' + esc(n.G) : ''}${n.dist != null ? '<br>경로에서 ' + Math.round(n.dist) + 'NM · 최근접 ' + (n.etoMin != null ? hhmm(t0 + n.etoMin * 6e4) + 'Z' : '') : ''}</span><pre>${esc((n.E || n.body).slice(0, 900))}</pre>`;
    for (const s of n.shapes) {
      let l;
      if (s.kind === 'poly') l = L.polygon(s.pts.map(p => [p[0], U(p[1])]), { color: c, weight: 1.5, fillColor: c, fillOpacity: op, opacity: n.status === 'outside' ? .4 : .9, dashArray: n.status === 'outside' ? '4 4' : null });
      else if (s.kind === 'circle') l = L.circle([s.c[0], U(s.c[1])], { radius: s.r * 1852, color: c, weight: 1.5, fillColor: c, fillOpacity: op, opacity: n.status === 'outside' ? .4 : .9, dashArray: n.status === 'outside' ? '4 4' : null });
      else { if (!MF.pts) continue; l = L.circleMarker([s.c[0], U(s.c[1])], { radius: 3, color: c, weight: 1, fillOpacity: .8 }); }
      l.bindPopup(pop, { maxWidth: 360 }); lays.push(l); if (vis) l.addTo(LY.area);
    }
    for (const sg of n.segs) {
      const i = idx(sg[1]), j = idx(sg[2]);
      if (i < 0 || j < 0) continue;
      const l = L.polyline(R.pts.slice(Math.min(i, j), Math.max(i, j) + 1).map(p => [p.lat, p.lonU]), { color: n.level === 3 ? '#ff4d5e' : '#ff9f43', weight: 6, opacity: .85 });
      l.bindPopup(pop, { maxWidth: 360 }); lays.push(l); if (MF.out || n.status !== 'outside') l.addTo(LY.seg);
    }
    if (lays.length) S.layers[n.key] = lays;
  }
  for (const k in LY) if (k !== 'wl' && (k !== 'turb' || MF.turb) && (k !== 'fir' || MF.fir)) LY[k].addTo(map);
  zoomLabels();
  LY.route.bringToFront && LY.route.eachLayer(l => l.bringToFront && l.bringToFront());
  const b = L.latLngBounds(ll); if (b.isValid()) map.fitBounds(b, { padding: [20, 20] });
  setTimeout(() => map.invalidateSize(), 80);
  // 툴바·범례·목록
  const chips = [['lbl', '포인트 이름 (확대 시)'], ['fir', 'FIR 진입점'], ['turb', '난기류 구간'], ['near', '경로 150NM 이내만'], ['out', '시간 외 구역 포함'], ['pts', '좌표 점 표시']];
  $('#mapbar').innerHTML = chips.map(([k, t]) => `<button class="fchip${MF[k] ? ' on' : ''}" data-mf="${k}">${t}</button>`).join('') + '<button class="btn copy" id="fitR">경로 전체 보기</button>';
  $('#mapbar').querySelectorAll('[data-mf]').forEach(b => b.onclick = () => { const k = b.dataset.mf; MF[k] = !MF[k]; LS.set('fb_mf_' + k, MF[k]); renderMap(); });
  $('#fitR').onclick = () => map.fitBounds(L.latLngBounds(ll), { padding: [20, 20] });
  $('#legend').innerHTML = Object.values(KIND).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('') + '<span><i style="background:' + MP().route + '"></i>계획 경로</span><span><i style="background:#ffb547;opacity:.6"></i>난기류 예보</span><span><i style="background:#ff4d5e"></i>폐쇄·제한 항로 구간</span><span class="muted">점선 = 비행 시간 외</span>';
  const ar = list.filter(n => S.layers[n.key] && (n.dist != null || n.segs.length)).sort((a, b) => (a.dist ?? 0) - (b.dist ?? 0));
  $('#arealist').innerHTML = `<details open><summary>지도에 표시되는 NOTAM ${ar.length}건 (경로에서 가까운 순)</summary><div class="scroll"><table class="alist"><tr><th>NOTAM</th><th>종류</th><th class="n">거리</th><th class="n">최근접</th><th>고도</th><th>상태</th></tr>
    ${ar.map(n => `<tr data-k="${esc(n.key)}"><td class="mono"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span> ${esc(n.loc)} ${esc(n.id)}</td><td style="color:${KIND[n.akind || 'O'][1]}">${n.segs.length && !n.shapes.length ? '항로 구간' : KIND[n.akind || 'O'][0]}</td><td class="n">${n.dist != null ? Math.round(n.dist) + 'NM' : '경로상'}</td><td class="n">${n.etoMin != null ? hhmm(t0 + n.etoMin * 6e4) + 'Z' : '–'}</td><td class="mono" style="font-size:12px">${n.F ? esc(n.F + '~' + n.G) : '–'}${n.levelHit === false ? ' <span class="muted">(범위 밖)</span>' : ''}</td><td><span class="tag ${ST[n.status][1]}">${ST[n.status][0]}</span></td></tr>`).join('')}</table></div></details>
    <details><summary>웨이포인트 표 (${o.wpts.length})</summary><div class="scroll"><table><tr><th>포인트</th><th class="n">위도</th><th class="n">경도</th><th class="n">FL</th><th class="n">경과</th><th class="n">ETO</th><th class="n">잔여연료</th><th>FIR</th></tr>
    ${o.wpts.map(p => `<tr><td class="mono">${esc(p.id)}</td><td class="n">${p.lat.toFixed(3)}</td><td class="n">${p.lon.toFixed(3)}</td><td class="n">${esc(p.fl)}</td><td class="n">${p.el != null ? hmStr(p.el) : ''}</td><td class="n">${p.el != null ? hhmm(t0 + p.el * 6e4) + 'Z' : ''}</td><td class="n">${p.rf ? fmtN(p.rf * (o.unitMul || 1)) : ''}</td><td class="mono">${esc(p.firEntry || '')}</td></tr>`).join('')}</table></div></details>`;
  $('#arealist').querySelectorAll('[data-k]').forEach(r => r.onclick = () => showOnMap(r.dataset.k));
}
function zoomLabels() {
  if (!map || !LY.wl) return;
  const on = MF.lbl && map.getZoom() >= 5;
  if (on && !map.hasLayer(LY.wl)) LY.wl.addTo(map); else if (!on && map.hasLayer(LY.wl)) map.removeLayer(LY.wl);
}
function showOnMap(key) {
  const lays = S.layers[key]; if (!lays) return;
  const n = S.N.list.find(x => x.key === key);
  openCard('#s4');
  if (n && n.status === 'outside' && !MF.out) { MF.out = true; renderMap(); return showOnMap(key); }
  if (n && MF.near && n.dist > 150) { MF.near = false; renderMap(); return showOnMap(key); }
  $('#s4').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    map.invalidateSize();
    const b = L.latLngBounds([]); lays.forEach(l => b.extend(l.getBounds ? l.getBounds() : l.getLatLng()));
    if (b.isValid()) map.fitBounds(b.pad(1.2), { maxZoom: 8 });
    const l = lays.find(x => map.hasLayer(x)) || lays[0]; if (!map.hasLayer(l)) l.addTo(map);
    l.openPopup(l.getBounds ? l.getBounds().getCenter() : undefined);
  }, 350);
}

/* ---------- 05 CREW REST ---------- */
const FMT = {
  '2P': { t: '2P · 기장+부기장', crew: ['A', 'C'] },
  '3P': { t: '3P · 기장2+부기장1', crew: ['A', 'B', 'C'], ends: ['A', 'C'], mid: [['B', 'C'], ['A', 'B']] },
  '2SET': { t: '2SET · 기장2+부기장2', crew: ['A', 'B', 'C', 'D'], ends: ['A', 'C'], mid: [['B', 'D']] },
  '5P': { t: '5P · 기장3+부기장2', crew: ['A', 'B', 'E', 'C', 'D'], ends: ['A', 'C'], mid: [['B', 'D'], ['E', 'B'], ['A', 'D'], ['E', 'C']] }
};
const ROLE = { A: ['A · PIC 기장 · 내 이름 (계속 유지)', '기장 A'], B: ['B · 교대 기장', '기장 B'], E: ['E · 기장 3', '기장 E'], C: ['C · 부기장 (이착륙)', '부기장 C'], D: ['D · 부기장 2', '부기장 D'] };
const CR = { fmt: LS.get('fb_cr_fmt', '3P'), rounds: LS.get('fb_cr_rounds', 1), swap: false, basis: LS.get('fb_cr_basis', 'dep'), t0: '', dur: '' };
let names = { A: LS.get('fb_nameA', '') }, adj = [];
function crewFromOfp() { const o = S.ofp; CR.t0 = o.etdZ || ''; CR.dur = o.tripMin != null ? hmStr(o.tripMin) : ''; adj = []; }
const who = k => (names[k] || '').trim() || ROLE[k][1];
function crewPlan() {
  const f = FMT[CR.fmt];
  const m = /^(\d{1,2}):?(\d{2})$/.exec(CR.t0.trim()), d = /^(\d{1,2})[:.]?(\d{2})$/.exec(CR.dur.trim());
  if (!m || !d) return null;
  const T = +d[1] * 60 + +d[2]; if (T < 30) return null;
  const base = S ? Date.UTC(S.ofp.etd.getUTCFullYear(), S.ofp.etd.getUTCMonth(), S.ofp.etd.getUTCDate()) : Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const t0 = base + (+m[1] * 60 + +m[2]) * 6e4;
  if (!f.mid) return { T, t0, segs: [{ s: 0, e: T, L: 'A', R: 'C', rest: [] }], f };
  const mid = CR.swap ? f.mid.slice().reverse() : f.mid;
  const seq = [f.ends]; for (let r = 0; r < CR.rounds; r++) { seq.push(...mid); seq.push(f.ends); }
  const N = CR.rounds * (mid.length + 1), Lb = T / N;
  const bnd = [];
  for (let i = 0; i < seq.length - 1; i++) {
    const ideal = Lb / 2 + i * Lb, abs = t0 / 6e4 + ideal;
    let b = Math.ceil(abs / 5 - 1e-9) * 5 - t0 / 6e4 + (adj[i] || 0) * 5;
    bnd.push(b);
  }
  for (let i = 0; i < bnd.length; i++) bnd[i] = Math.min(Math.max(bnd[i], (i ? bnd[i - 1] : 0) + 5), T - 5 * (bnd.length - i));
  const pts = [0, ...bnd, T];
  const segs = seq.map((p, i) => ({ s: pts[i], e: pts[i + 1], L: p[0], R: p[1], rest: f.crew.filter(c => !p.includes(c)) }));
  return { T, t0, segs, f };
}
function renderCrew() {
  const el = $('#crew'), f = FMT[CR.fmt];
  const o = S && S.ofp;
  const bOpts = [['dep', '이륙 공항 현지' + (o ? ' (' + o.dep + ')' : '')], ['dest', '도착 공항 현지' + (o ? ' (' + o.dest + ')' : '')], ['utc', 'UTC (Z)'], ['kst', '한국 시간 (KST)']];
  el.innerHTML = `<div class="lbl">편조</div>
    <div class="fmt">${Object.entries(FMT).map(([k, v]) => `<button data-fmt="${k}" class="${CR.fmt === k ? 'on' : ''}">${v.t}</button>`).join('')}</div>
    ${f.mid ? `<div class="ctl">
      <label>교대 횟수 (1인당 휴식)<select id="crR"><option value="1"${CR.rounds === 1 ? ' selected' : ''}>1회 (반반)</option><option value="2"${CR.rounds === 2 ? ' selected' : ''}>2회</option><option value="3"${CR.rounds === 3 ? ' selected' : ''}>3회</option></select></label>
      <label>이륙 시각 Z (ETD 기준)<input type="text" id="crT0" inputmode="numeric" value="${esc(CR.t0)}" placeholder="1940"></label>
      <label>비행시간 (OFP TRIP)<input type="text" id="crDur" inputmode="numeric" value="${esc(CR.dur)}" placeholder="11:34"></label>
      <label>교대 시각 표시 기준<select id="crB">${bOpts.map(([k, t]) => `<option value="${k}"${CR.basis === k ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      ${f.mid.length > 1 ? `<label style="flex-direction:row;align-items:center;gap:6px;min-height:40px"><input type="checkbox" id="crSw"${CR.swap ? ' checked' : ''}>휴식 순서 바꾸기</label>` : ''}
      <button class="btn" id="crReset">수동 조정 초기화</button><button class="btn" id="crCopy">교대표 복사</button></div>` : ''}
    <div class="names">${f.crew.map(k => `<label>${ROLE[k][0]}<input type="text" data-nm="${k}" value="${esc(names[k] || '')}" placeholder="이름" autocomplete="off"></label>`).join('')}</div>
    <div id="crOut"></div>`;
  el.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => { CR.fmt = b.dataset.fmt; LS.set('fb_cr_fmt', CR.fmt); adj = []; CR.swap = false; renderCrew(); });
  el.querySelectorAll('[data-nm]').forEach(i => i.oninput = () => { names[i.dataset.nm] = i.value; if (i.dataset.nm === 'A') LS.set('fb_nameA', i.value); renderCrewOut(); });
  if (f.mid) {
    $('#crR').onchange = e => { CR.rounds = +e.target.value; LS.set('fb_cr_rounds', CR.rounds); adj = []; renderCrewOut(); };
    $('#crT0').oninput = e => { CR.t0 = e.target.value; renderCrewOut(); };
    $('#crDur').oninput = e => { CR.dur = e.target.value; renderCrewOut(); };
    $('#crB').onchange = e => { CR.basis = e.target.value; LS.set('fb_cr_basis', CR.basis); renderCrewOut(); };
    if ($('#crSw')) $('#crSw').onchange = e => { CR.swap = e.target.checked; adj = []; renderCrewOut(); };
    $('#crReset').onclick = () => { adj = []; renderCrewOut(); };
    $('#crCopy').onclick = e => copyText(crewText(), e.target);
  }
  renderCrewOut();
}
function basisOff(ms) {
  const o = S && S.ofp;
  if (CR.basis === 'utc') return [0, 'UTC'];
  if (CR.basis === 'kst') return [540, 'KST UTC+9'];
  const ic = o ? (CR.basis === 'dep' ? o.dep : o.dest) : null;
  if (!ic) return [0, 'UTC'];
  const off = offOf(tzOf(ic), ms); return [off, ic + ' 현지 ' + utcLbl(off)];
}
function renderCrewOut() {
  const out = $('#crOut'), f = FMT[CR.fmt];
  if (!f.mid) { out.innerHTML = '<div class="note">2명 근무는 교대가 없습니다. 3P · 2SET · 5P를 고르면 교대표를 만듭니다.</div>'; return; }
  const P = crewPlan();
  if (!P) { out.innerHTML = '<div class="note">이륙 시각(예: 1940)과 비행시간(예: 11:34)을 넣어 주세요.</div>'; return; }
  const { T, t0, segs } = P, [off, blbl] = basisOff(t0);
  const target = T * 2 / f.crew.length;
  const x = m => (m / T * 100).toFixed(3) + '%';
  const ticks = [0, ...segs.map(s => s.e)];
  const o = S && S.ofp;
  const vl = (o && o.toc != null ? `<i class="vl" style="left:${x(o.toc)}"></i>` : '') + (o && o.tod != null ? `<i class="vl tod" style="left:${x(o.tod)}"></i>` : '');
  const order = f.crew.slice().sort((a, b) => 'ABECD'.indexOf(a) - 'ABECD'.indexOf(b));
  const rows = order.map(k => {
    let tot = 0;
    const bars = segs.map(s => { const side = s.L === k ? 'L' : s.R === k ? 'R' : null; if (!side) return ''; tot += s.e - s.s; return `<b class="${side}" style="left:${x(s.s)};width:${x(s.e - s.s)}">${side}</b>`; }).join('');
    const dlt = Math.round(tot - target);
    return `<div class="gr"><div class="who">${esc(k)} ${esc(who(k))}</div><div class="trk">${bars}${vl}</div><div class="tot">${hmStr(tot)} <small>${dlt >= 0 ? '+' : ''}${dlt}</small></div></div>`;
  }).join('');
  out.innerHTML = `<div class="gantt"><div class="gt">${ticks.map((t, i) => `<span style="left:${x(t)}">${i === 0 || i === ticks.length - 1 || ticks.length < 9 || i % 2 === 0 ? hhmm(t0 + t * 6e4, off) : ''}</span>`).join('')}</div>${rows}
    <div class="note">시안 = 좌석 (L 왼쪽 · R 오른쪽) · 빈칸 = 휴식 · TOC·TOD 점선 · 오른쪽 숫자 = 좌석 시간 (목표 ${hmStr(target)} 대비 분)</div></div>
    <div class="scroll"><table><tr><th>#</th><th>시간 (${esc(blbl)})</th><th>Z</th><th class="n">길이</th><th>왼쪽</th><th>오른쪽</th><th>휴식</th><th></th></tr>
    ${segs.map((s, i) => `<tr><td>${i + 1}</td><td style="font-weight:700">${hhmm(t0 + s.s * 6e4, off)}–${hhmm(t0 + s.e * 6e4, off)}</td><td class="muted">${hhmm(t0 + s.s * 6e4)}–${hhmm(t0 + s.e * 6e4)}</td><td class="n">${hmStr(s.e - s.s)}</td>
      <td class="nm">${esc(who(s.L))}</td><td class="nm">${esc(who(s.R))}</td><td style="font-family:inherit">${s.rest.map(k => esc(who(k))).join(', ')}</td>
      <td>${i < segs.length - 1 ? `<div class="adj"><button data-a="${i}" data-d="-1" aria-label="${i + 1}번 끝 5분 앞당기기">−5</button><button data-a="${i}" data-d="1" aria-label="${i + 1}번 끝 5분 늦추기">+5</button></div>` : '<span class="muted" style="font-family:inherit">착륙</span>'}</td></tr>`).join('')}</table></div>
    <div class="note">이착륙은 PIC(왼쪽) + 부기장 C(오른쪽) · 순항 중 기장 오른쪽 착석 가능 · 교대 시각 5분 단위 올림 · −5/+5로 각 교대 끝 시각 조정</div>`;
  out.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const i = +b.dataset.a; adj[i] = (adj[i] || 0) + +b.dataset.d; renderCrewOut(); });
}
function crewText() {
  const P = crewPlan(); if (!P) return '';
  const [off, blbl] = basisOff(P.t0);
  const head = (S ? S.fl + ' ' + S.ofp.dep + '-' + S.ofp.dest + ' ' : '') + 'CREW REST ' + FMT[CR.fmt].t + ' (' + blbl + ')';
  return head + '\n' + P.segs.map((s, i) => (i + 1) + '. ' + hhmm(P.t0 + s.s * 6e4, off) + '-' + hhmm(P.t0 + s.e * 6e4, off) + ' (' + hmStr(s.e - s.s) + ') L ' + who(s.L) + ' / R ' + who(s.R) + ' / 휴식 ' + s.rest.map(who).join(', ')).join('\n');
}
renderCrew();
applyTheme(LS.get('fb_theme', 'night'));

/* ---------- 오프라인 앱 ---------- */
try { if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
