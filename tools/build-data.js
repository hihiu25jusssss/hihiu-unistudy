/* Trích dữ liệu của 12 môn ra assets/data-1/ để trang chủ dùng chung: mục lục, trắc nghiệm, thẻ, công thức, đề.
   Nguồn duy nhất vẫn là các file HTML của từng môn; chạy lại sau khi sửa nội dung môn học:
     node tools/build-data.js            (cần Playwright và Chromium)
   Không tự thêm hay sửa kiến thức: mọi chuỗi đều chép nguyên từ file môn học. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'assets/data-1');
const FILES = { mi1111: 'giai-tich-1-mi1111.html', mi1121: 'giai-tich-2-mi1121.html', mi1131: 'giai-tich-3-mi1131.html', mi1141: 'mi1141-dai-so-2-tuan.html', mi2034: 'xac-suat-thong-ke-mi2034.html', mi2044: 'phuong-phap-tinh-mi2044.html', ph1014: 'vat-ly-1-ph1014.html', ph1024: 'vat-ly-2-ph1024.html', it1014: 'tin-hoc-dai-cuong-it1014.html', ssh1111: 'triet-hoc-mac-lenin-ssh1111.html', ee3140: 'EE3140_May_dien_1.html', ee3286: 'EE3286_Ly_thuyet_dieu_khien.html' };
/* lấy giá trị JS nằm trong mã nguồn (không lộ ra window) */
function lit(src, mark) {
  const i = src.indexOf(mark); if (i < 0) return null; let j = i + mark.length, d = 0, q = '';
  for (let k = j; k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') k++; else if (c === q) q = ''; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if (c === '{' || c === '[') d++; else if (c === '}' || c === ']') { if (!--d) return JSON.parse(src.slice(j, k + 1)); } }
  return null;
}
function inPage([code, INFO, DAYS]) {
  const txt = h => { const e = document.createElement('div'); e.innerHTML = h || ''; e.querySelectorAll('svg,button,input').forEach(x => x.remove()); return e.textContent.replace(/\s+/g, ' ').trim(); };
  const clean = h => String(h == null ? '' : h).replace(/ style="[^"]*"/g, '').replace(/\s*\n\s*/g, h && /<(pre|code)/.test(h) ? '\n' : ' ').trim();
  const M = { code, ch: [], les: [], ex: [], sims: [], exams: [], days: [] }, N = { quiz: [], cards: [], form: [], gloss: [], cmp: [], exams: [] };
  const A = window.__app, D = A && A.D;
  if (D && D.les) { /* IT, Triết, EE */
    M.ch = D.ch.map((c, i) => ({ i: String(i), t: c.t, x: c.x ? 1 : 0 }));
    M.les = D.les.map(l => ({ i: l.id, c: String(l.ch), t: txt(l.t), m: l.m || 10, h: 'bai-' + l.id }));
    M.ex = (D.ex || []).map(e => ({ i: e.id, l: e.l, v: e.lv, t: txt(e.t), h: 'bt-' + e.id }));
    if (D.ess) M.ess = D.ess.map(e => ({ i: e.id, l: e.l[0], c: String(e.ch), t: txt(e.q), p: e.pt }));
    N.quiz = D.quiz.map(q => ({ i: q.id, l: q.l, c: String(q.ch), q: clean(q.q), o: q.o.map(o => [clean(o[0]), o[1] ? 1 : 0]), e: clean(q.e) }));
    N.cards = D.cards.map(c => ({ i: c.id, l: c.l, c: String(c.ch), f: clean(c.f), b: clean(c.b) }));
    N.form = (D.form || []).map(f => ({ c: String(f.ch), n: clean(f.n), f: clean(f.f), d: clean(f.d) }));
    N.gloss = (D.gloss || []).map(g => ({ n: clean(g[0]), f: clean(g[1]) }));
    if (D.defs) N.gloss = D.defs.map(d => ({ n: clean(d.n), f: clean(d.h), l: d.l, c: String(d.ch), s: 'Giáo trình, tr. ' + d.p })).concat(N.gloss);
    if (D.cmp) N.cmp = D.cmp.map(x => ({ a: clean(x[0]), b: clean(x[1]), x: clean(x[2]), y: clean(x[3]), q: clean(x[4]), e: clean(x[5]), l: x[6] }));
    const S = typeof SIMT !== 'undefined' ? SIMT : {};
    D.les.forEach(l => { for (const x of l.h.matchAll(/data-sim="(\w+)"/g)) if (S[x[1]] && !M.sims.some(s => s.h === 'mp-' + x[1])) M.sims.push({ t: txt(S[x[1]]), h: 'mp-' + x[1], l: l.id }); });
  } else if (D) { /* Vật lí */
    M.ch = D.chapters.map((c, i) => ({ i: String(i), t: c }));
    M.les = D.lessons.map(l => ({ i: l.id, c: String(l.ch), t: txt(l.t), m: 25, h: 'bai-' + l.id }));
    M.ex = Object.values(A.PB).map(p => ({ i: p.id, l: p.l || '', v: p.lv, t: txt(p.t), h: 'bt-' + p.id }));
    N.quiz = A.Q.map(q => ({ i: q.id, l: q.l, c: String(q.ch), q: clean(q.q), o: q.o.map(o => [clean(o[0]), o[1] ? 1 : 0]), e: clean(q.e) }));
    N.cards = A.CARDS.map(c => ({ i: c.id, l: c.l, c: String(c.ch), f: clean(c.f), b: clean(c.b) }));
    D.lessons.forEach(l => (l.F || []).forEach(f => N.form.push({ c: String(l.ch), l: l.id, n: clean(f.c[0]), f: clean(f.c[1]), d: clean(f.c[2]) })));
    M.exams = D.exams.map((e, i) => ({ i: 'e' + i, t: txt(e.t), s: txt(e.scope), m: e.mins, k: 'tl', h: 'de-' + i }));
    const seen = {}; D.lessons.forEach(l => { const t = (document.getElementById('t-' + l.id) || {}).innerHTML || ''; Object.keys(SIMS).forEach(s => { if (!seen[s] && new RegExp('data-sim=\\\\?"' + s + '\\\\?"').test(t)) { seen[s] = 1; M.sims.push({ t: txt(SIMS[s].title), h: 'mp-' + s, l: l.id }); } }); });
    M._sims = Object.keys(SIMS).filter(s => !seen[s]);
  } else { /* Toán */
    const up = code.toUpperCase(), DT = window[up + '_DATA'], EX = window[up + '_EXAMS'], tpl = l => document.getElementById('tpl-lesson-' + l);
    (window.FCARD_DATA || window[up + '_FC'] || []).forEach(c => N.cards.push({ i: c.id, l: c.l, k: c.k, f: clean(c.q), b: clean(c.a), w: clean(c.w) }));
    const fcard = (root, sel, l, c) => root.querySelectorAll(sel).forEach(x => { const h = x.querySelector('h3,h4'); const y = x.cloneNode(true); const z = y.querySelector('h3,h4'); if (z) z.remove(); N.form.push({ c, l, n: h ? clean(h.innerHTML) : '', f: clean(y.innerHTML), d: '' }); });
    if (DT) {
      M.ch = DT.chapters.map(c => ({ i: String(c.id), t: c.title.replace(/^Chương \d+\.\s*/, '') }));
      M.les = DT.lessons.map(l => ({ i: l.id, c: String(l.chapter), t: txt(l.title), m: 30, h: 'lesson-' + l.id }));
      M.ex = Object.keys(INFO || {}).map(k => ({ i: k, l: INFO[k].l, v: 0, t: txt(INFO[k].t), h: 'lesson-' + INFO[k].l + '/bttk-' + k }));
      DT.lessons.forEach(l => { const t = tpl(l.id); if (!t) return;
        t.content.querySelectorAll('.quiz-card[data-answer]').forEach(c => { const a = c.dataset.answer, q = c.querySelector('.quiz-question,p'), e = c.querySelector('.quiz-feedback').cloneNode(true); e.querySelectorAll('.fb-status').forEach(x => x.remove()); const o = [...c.querySelectorAll('label.quiz-option,.quiz-opt-btn')].map(x => [clean(x.querySelector('span:not(.opt-letter)').innerHTML), (x.dataset.opt || x.querySelector('input').value) === a ? 1 : 0]); N.quiz.push({ i: c.dataset.quizId || 'l' + l.id + '-q' + (1 + [...c.parentNode.querySelectorAll('.quiz-card')].indexOf(c)), l: l.id, c: String(l.chapter), q: clean(q.innerHTML.replace(/^\s*<strong>Câu \d+[^<]*<\/strong>\s*/, '')), o, e: clean(e.innerHTML) }); });
        const SE = new Set(); t.content.querySelectorAll('canvas,[data-fig]').forEach(x => { const sc = x.closest('section[id]'); if (!sc || SE.has(sc)) return; SE.add(sc); const g = x.closest('.widget-card,.widget,.demo-card'), q = (g && g.querySelector('h3,h4,.widget-title')) || (x.dataset.fig ? null : sc.querySelector('h3,h4')); M.sims.push({ t: (q ? txt(q.innerHTML) : txt(l.title)).replace(/^[^\p{L}]+/u, ''), h: 'lesson-' + l.id + '/' + sc.id, l: l.id }); });
        fcard(t.content, '#tom-tat .formula-card', l.id, String(l.chapter)); });
      ['midterm', 'final'].forEach(k => EX[k].forEach((e, i) => { const mc = !!e.questions[0].options; M.exams.push({ i: e.id, t: txt(e.title), s: txt(e.subtitle), m: e.durationMin, k: mc ? 'tn' : 'tl', n: e.questions.length, h: 'exams/' + k + '-' + i, on: 1 });
        N.exams.push({ i: e.id, q: e.questions.map(q => mc ? { q: clean(q.q), o: q.options.map((o, j) => [clean(o), j === q.answer ? 1 : 0]), e: clean(q.explain) } : { c: clean(q.clo), p: q.points, q: clean(q.q), g: clean(q.hint), s: clean(q.solution) }) }); }));
    } else {
      const T = [...document.querySelectorAll('template')], LV = { 'badge-basic': 1, 'badge-cb': 1, 'badge-tb': 2, 'badge-nc': 3, 'badge-bttk': 2 };
      document.querySelectorAll('#chapters-root .chapter-card').forEach((c, i) => { M.ch.push({ i: String(i + 1), t: txt(c.querySelector('h2').textContent).replace(/^\s*(Chương )?\d[.:]?\s*/, '') });
        c.querySelectorAll('a.lesson-item').forEach(a => { const f = a.getAttribute('href').replace('.html', ''); M.les.push({ i: f.slice(0, 2), c: String(i + 1), t: txt(a.querySelector('strong').textContent), m: 35, h: f }); }); });
      T.forEach(t => { const m = t.id.match(/^tpl-((\d\d)-.+)$/); if (!m) return; t.content.querySelectorAll('[data-ex-id]').forEach(e => { const b = (e.dataset.exMeta || '').toLowerCase(); M.ex.push({ i: e.dataset.exId, l: m[2], v: /nâng cao/.test(b) ? 3 : /trung bình/.test(b) ? 2 : /cơ bản/.test(b) ? 1 : 0, t: txt(e.dataset.exTitle), h: m[1] + '/ex-' + e.dataset.exId }); }); });
      const q = document.getElementById('tpl-cong-thuc').content; q.querySelectorAll('.formula-ch').forEach((s, i) => fcard(s, '.f-card', '', String(i + 1)));
      document.getElementById('tpl-de-thi-thu').content.querySelectorAll('.exam-panel').forEach((p, i) => { M.exams.push({ i: p.id, t: 'Đề ' + (i + 1), s: 'Tự soạn, 10 câu tự luận, cả 5 chương', m: 90, k: 'tl', n: 10, h: 'de-thi-thu/ex-ex' + (i + 1) + '-c1', on: 1 });
        const QS = [...p.querySelectorAll('[data-ex-id]')].map(e => { const g = s => { const x = e.querySelector(s); return x ? clean(x.innerHTML) : ''; }; const pt = (txt(e.querySelector('.ex-badges').innerHTML).match(/([\d,]+) điểm/) || [])[1]; return { c: (e.dataset.exMeta.match(/Chương \d/) || [''])[0], p: pt ? +pt.replace(',', '.') : 1, q: g('.ex-body'), g: g('.hint-box,.ex-hint,[class*=hint]:not(button)'), s: g('.sol-box,.ex-solution,[class*=sol]:not(button)') }; }); N.exams.push({ i: p.id, q: QS }); });
    }
    M.days = (DAYS || []).map(d => ({ t: d.t, l: (d.reads || []).map(r => String(r[1]).slice(0, 2)), x: d.ex || [], y: d.more || [] }));
    const L = {}; N.cards.forEach(c => { if (!L[c.l]) L[c.l] = (M.les.find(l => l.i === c.l) || {}).c; c.c = L[c.l]; });
  }
  M.n = { quiz: N.quiz.length, cards: N.cards.length, form: N.form.length, gloss: N.gloss.length };
  return { M, N };
}
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  await new Promise(r => srv.once('listening', r)); const P = srv.address().port, b = await chromium.launch(), all = {}; fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(Object.entries(FILES).map(async ([code, f]) => {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8'), c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage(); await p.goto(`http://localhost:${P}/${f}` + (code === 'mi1141' ? '#bai-hoc' : '')); await p.waitForTimeout(1500);
    const info = lit(src, 'const BTTK_INFO = '), days = lit(src, 'days: ');
    const { M, N } = await p.evaluate(inPage, [code, info, days]); all[code] = M; fs.writeFileSync(path.join(OUT, code + '.json'), JSON.stringify(N)); await c.close();
  }));
  const o = {}; Object.keys(FILES).forEach(k => { o[k] = all[k]; if (o[k]._sims && o[k]._sims.length) console.log('mô phỏng không thuộc bài nào:', k, o[k]._sims.join()); delete o[k]._sims; });
  fs.writeFileSync(path.join(OUT, 'muc.json'), JSON.stringify(o));
  Object.values(o).forEach(m => console.log(m.code.padEnd(8), 'chương', m.ch.length, 'bài', m.les.length, 'bài tập', m.ex.length, 'mô phỏng', m.sims.length, 'đề', m.exams.length, JSON.stringify(m.n), 'ngày', m.days.length));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
