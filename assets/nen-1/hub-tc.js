/* Tra cứu: tìm trong bài học, công thức, định nghĩa, bài tập, mô phỏng, bảng so sánh, lỗi hay sai của 12 môn; tờ công thức in được; danh sách mô phỏng. */
HUB.tc = (function () {
  'use strict';
  var H = HUB, K = H.K, esc = H.esc, N = H.N, IX = null, wait = null, MAX = 40;
  var TY = { bai: 'Bài học', ct: 'Công thức', dn: 'Định nghĩa', pp: 'Khái niệm và cách làm', bt: 'Bài tập', mp: 'Mô phỏng', ss: 'So sánh' };
  /* gõ kí hiệu thì tìm theo mã LaTeX tương ứng */
  var SY = { '∫': '\\int', '∬': '\\iint', '∮': '\\oint', '∑': '\\sum', 'Σ': '\\sum', '∂': '\\partial', '√': '\\sqrt', '∞': '\\infty', '∇': '\\nabla', '≤': '\\le', '≥': '\\ge', 'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta', 'Δ': '\\Delta', 'ε': '\\varepsilon', 'θ': '\\theta', 'λ': '\\lambda', 'μ': '\\mu', 'π': '\\pi', 'ρ': '\\rho', 'σ': '\\sigma', 'τ': '\\tau', 'φ': '\\varphi', 'Φ': '\\Phi', 'ω': '\\omega', 'Ω': '\\Omega' };
  var AL = [['l hopital', 'l hospital'], ['l hôpital', 'l hospital'], ['lopital', 'l hospital'], ["l'hospital", 'l hospital'], ['lhospital', 'l hospital'], ['gtln', 'gia tri lon nhat'], ['gtnn', 'gia tri nho nhat'], ['vtpt', 'vecto phap tuyen'], ['dkxd', 'dieu kien xac dinh'], ['ptvp', 'phuong trinh vi phan'], ['ptđt', 'phuong trinh dac trung'], ['gtr', 'gia tri rieng'], ['vtr', 'vecto rieng'], ['tri rieng', 'gia tri rieng'], ['hpt', 'he phuong trinh'], ['tp', 'tich phan'], ['dh', 'dao ham'], ['xs', 'xac suat'], ['mba', 'may bien ap'], ['qdns', 'quy dao nghiem'], ['quy dao nghiem so', 'quy dao nghiem'], ['vtcb', 'vi tri can bang'], ['dktd', 'dieu khien tu dong']];
  var MT = [['do-thi', 'Đồ thị hàm số', 'Vẽ hàm bất kì, xem tiếp tuyến và diện tích dưới đường cong', 'mi1111'], ['mat-cong', 'Mặt cong z = f(x, y)', 'Xoay mặt 3D, xem gradient, mặt phẳng tiếp xúc, điểm dừng', 'mi1121'], ['ma-tran', 'Ma trận 2×2 và vectơ riêng', 'Ma trận kéo, quay, lật mặt phẳng thế nào; định thức, trị riêng', 'mi1141'], ['phan-phoi', 'Phân phối xác suất', 'Nhị thức, Poisson, chuẩn, mũ; tính xác suất một khoảng', 'mi2034']];
  function plain(h) { return String(h).replace(/<annotation[\s\S]*?<\/annotation>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' '); }
  function W(t) { return ' ' + N(plain(t)).replace(/['’]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
  function index() {
    return wait || (wait = H.muc().then(function () {
      IX = []; var miss = [], tim = fetch('assets/tim.json').then(function (r) { return r.json(); }).catch(function () { return {}; });
      return tim.then(function (T) {
        K.MON.forEach(function (x) { var m = H.M[x.id], ch = {}, de = {}; m.ch.forEach(function (c) { ch[c.i] = c.t; }); (T[x.f] || []).forEach(function (a) { de[a[1]] = a[2]; });
          m.les.forEach(function (l, i) { add(x, 'bai', l.t, ch[l.c] + ' ' + (de[l.h] || ''), { h: H.url(x, l.h), s: 'Bài ' + (i + 1) + ' · ' + plain(ch[l.c] || '') }); });
          m.ex.forEach(function (e) { add(x, 'bt', e.t, '', { h: H.url(x, e.h), s: e.l && lt(x, e.l) }); }); m.sims.forEach(function (s) { add(x, 'mp', s.t, lt(x, s.l) + ' mo phong', { h: H.url(x, s.h), s: lt(x, s.l) }); }); });
        MT.forEach(function (m) { add(K.BY[m[3]], 'mp', m[1], m[2] + ' mo phong', { h: '#/mo-phong/' + m[0], s: m[2] }); });
        return Promise.all(K.MON.map(function (x) { return H.get(x.id).then(function (d) {
          d.form.forEach(function (f, i) { add(x, 'ct', f.n, f.d, { f: f.f, d: f.d, k: x.id + ':' + i, s: lt(x, f.l), raw: f.f }); });
          d.gloss.forEach(function (g) { add(x, 'dn', g.n, g.f, { f: g.f, s: g.s || lt(x, g.l), h: g.l && lh(x, g.l) }); });
          d.cards.forEach(function (c) { add(x, 'pp', c.f, c.b + ' ' + (c.w || ''), { f: c.b, d: c.w && '<b>Vì sao:</b> ' + c.w, h: lh(x, c.l), s: lt(x, c.l), raw: c.f + c.b }); });
          (d.cmp || []).forEach(function (c) { add(x, 'ss', c.a + ' và ' + c.b, c.x + c.y + c.q, { f: '<table><tr><th>' + c.a + '</th><td>' + c.x + '</td></tr><tr><th>' + c.b + '</th><td>' + c.y + '</td></tr></table>', d: [c.q, c.e && 'Ví dụ: ' + c.e].filter(Boolean).join('<br>'), h: lh(x, c.l), s: lt(x, c.l) }); });
        }, function () { miss.push(x.t); }); })).then(function () { IX.miss = miss; if (miss.length) wait = null; });
      });
    }).catch(function (e) { wait = null; throw e; }));
    function add(x, t, n, more, o) { o.x = x; o.t = t; o.n = n; o.a = W(n); o.b = W(n + ' ' + more + ' ' + x.t + ' ' + x.c); o.i = IX.length; IX.push(o); }
  }
  function lt(x, i) { var l = H.M[x.id].les.filter(function (l) { return l.i === i; })[0]; return l ? l.t : ''; }
  function lh(x, i) { var l = H.M[x.id].les.filter(function (l) { return l.i === i; })[0]; return l ? H.url(x, l.h) : ''; }
  function find(q, ty, mon) {
    var sy = Object.keys(SY).filter(function (s) { return q.indexOf(s) >= 0; }).map(function (s) { return SY[s]; }), lx = (q.match(/\\[a-zA-Z]+/g) || []).concat(sy), s = W(q.replace(/\\[a-zA-Z]+/g, ' ')), al = null; AL.forEach(function (a) { var k = W(a[0]); if (s.indexOf(k) >= 0) al = s.replace(k, ' ' + a[1] + ' '); });
    if (!s.trim() && !lx.length) return [];
    function test(s) { var w = s.trim().split(' ').filter(Boolean); return IX.map(function (r) {
      if ((ty && r.t !== ty) || (mon && r.x.id !== mon)) return null; if (lx.length && !lx.every(function (k) { return (r.raw || r.n).indexOf(k) >= 0; })) return null; if (!w.length) return [1, r];
      var last = w.length - 1, hit = function (t) { return w.every(function (k, i) { return t.indexOf(' ' + k + (i < last ? ' ' : '')) >= 0; }); }, p = ' ' + w.join(' ');
      var v = r.a.indexOf(p) === 0 ? 6 : r.a.indexOf(p) >= 0 ? 5 : hit(r.a) ? 3 : r.b.indexOf(p) >= 0 ? 2 : w.length > 1 && hit(r.b) ? 1 : 0; return v ? [v + ({ bai: .6, ct: .5, dn: .55, mp: .2, bt: -.5 }[r.t] || 0), r] : null; }).filter(Boolean); }
    var R = test(s); if (al) R = R.concat(test(al).filter(function (a) { return !R.some(function (b) { return b[1] === a[1]; }); })); return R.sort(function (a, b) { return b[0] - a[0] || a[1].i - b[1].i; }).map(function (a) { return a[1]; });
  }
  function tex(f) { var m = [], re = /\$\$?([^$]+)\$\$?|<span class="m[^"]*">([\s\S]*?)<\/span>/g, a; while ((a = re.exec(f))) m.push(plain(a[1] || a[2]).trim()); return m.join('\n'); }
  function item(r) {
    if (!r.f) return '<ul class="l" style="margin-bottom:8px">' + H.row(r.h, '<span class="ht">' + (r.t === 'bt' ? esc(r.n) : r.n) + '</span>', TY[r.t] + ' · ' + r.x.t + (r.s ? ' · ' + esc(plain(r.s)) : ''), '', r.x) + '</ul>';
    return '<div class="b" style="margin-bottom:8px"><div style="display:flex;gap:10px;align-items:flex-start"><div class="t ht"><b>' + r.n + '</b><small>' + TY[r.t] + ' · ' + r.x.t + (r.s ? ' · ' + esc(plain(r.s)) : '') + '</small></div>' + (r.k ? H.star('form', r.k, 'công thức') : '') + '</div><div class="ht fx" style="margin-top:6px">' + r.f + '</div>' + (r.d ? '<div class="ht mu">' + r.d + '</div>' : '') + '<div class="row np">' + (r.h ? '<a class="sb sm" href="' + r.h + '">Mở bài</a>' : '') + (r.t === 'ct' && tex(r.f) ? '<button type="button" class="sb sm" data-cp="' + r.i + '">Chép LaTeX</button>' : '') + '</div></div>';
  }
  var S = { q: '', t: '', c: '' };
  function search(V, r) {
    if (K.BY[r.a[0]]) return sheet(V, K.BY[r.a[0]]);
    V.innerHTML = H.head('Tra cứu') + '<input class="in" style="background:var(--card)" type="search" id="sq" placeholder="Bài, công thức, định nghĩa, kí hiệu…" aria-label="Tìm trong mọi môn" autocomplete="off" enterkeyhint="search" value="' + esc(S.q) + '"><div class="row f" style="margin:10px 0 16px"><select class="in" style="background-color:var(--card)" id="st" aria-label="Loại nội dung">' + H.opts([['', 'Mọi loại']].concat(Object.keys(TY).map(function (k) { return [k, TY[k]]; })), S.t) + '</select><select class="in" style="background-color:var(--card)" id="sc" aria-label="Môn">' + H.opts([['', 'Mọi môn']].concat(K.MON.map(function (x) { return [x.id, x.t]; })), S.c) + '</select></div><p class="sr" role="status" id="sn"></p><div id="sr"></div>';
    var q = V.querySelector('#sq'), R = V.querySelector('#sr'), n = MAX, seq = 0, tm;
    function home() { R.innerHTML = '<h2>Tờ công thức</h2><p class="mu">Công thức và định nghĩa của cả môn trên một trang, in được.</p><ul class="grid">' + K.MON.map(function (x) { var m = H.M ? H.M[x.id].n : {}; return '<li><a class="c" href="#/tra-cuu/' + x.id + '">' + H.ic(x) + '<span class="m"><b>' + x.t + '</b><small>' + [(m.form ? m.form + ' mục công thức' : ''), (m.gloss ? m.gloss + ' định nghĩa' : '')].filter(Boolean).join(', ') + '</small></span>' + H.CH + '</a></li>'; }).join('') + '</ul><h2>Mô phỏng</h2><ul class="l">' + H.row('#/mo-phong', 'Tất cả mô phỏng', 'Kéo thử để thấy, của mọi môn') + '</ul>'; }
    function run() {
      var my = ++seq; S.q = q.value.trim(); if (!S.q) { V.querySelector('#sn').textContent = ''; return home(); }
      if (!IX) R.innerHTML = '<div class="sk" role="status">Đang tải danh mục…</div>';
      index().then(function () { if (my !== seq) return; var A = find(S.q, S.t, S.c); V.querySelector('#sn').textContent = A.length + ' kết quả'; R.innerHTML = (IX.miss && IX.miss.length ? '<p class="mu">Chưa tải được: ' + IX.miss.join(', ') + '. Kết quả có thể thiếu.</p>' : '') + (A.length ? '<p class="mu">' + A.length + ' kết quả</p>' + A.slice(0, n).map(item).join('') + (A.length > n ? '<button type="button" class="sb w" data-mo>Xem thêm</button>' : '') : H.empty('Không thấy “' + esc(S.q) + '”', 'Thử từ ngắn hơn, gõ không dấu, hoặc đổi bộ lọc loại và môn.')); return H.math(R); }, function () { if (my === seq) R.innerHTML = H.empty('Chưa tải được danh mục', 'Kiểm tra mạng rồi thử lại.'); });
    }
    q.oninput = function () { n = MAX; clearTimeout(tm); tm = setTimeout(run, 160); };
    V.onchange = function (e) { if (e.target.id === 'st') S.t = e.target.value; if (e.target.id === 'sc') S.c = e.target.value; n = MAX; run(); };
    V.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if ('mo' in b.dataset) { n += MAX; var y = scrollY; run(); setTimeout(function () { scrollTo(0, y); }, 60); } else if (b.dataset.cp) copy(tex(IX[b.dataset.cp].f)); };
    if (r.q.q) { q.value = S.q = r.q.q; } return H.muc().then(function () { run(); if (matchMedia('(hover:hover) and (pointer:fine)').matches) setTimeout(function () { q.focus({ preventScroll: true }); }, 50); });
  }
  function copy(t) { navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { H.toast('Đã chép mã LaTeX.'); }, no) : no(); function no() { H.toast('Trình duyệt không cho chép.'); } }
  /* tờ công thức của một môn */
  function sheet(V, x) {
    return Promise.all([H.muc(), H.get(x.id)]).then(function (a) {
      var d = a[1], m = H.M[x.id], by = {}; d.form.forEach(function (f, i) { (by[f.c] = by[f.c] || []).push([f, i]); }); var gl = {}; d.gloss.forEach(function (g) { (gl[g.c == null ? 'x' : g.c] = gl[g.c == null ? 'x' : g.c] || []).push(g); });
      V.innerHTML = H.head(d.form.length ? 'Công thức ' + x.t : x.t, x.c, '<button type="button" class="sb sm np" data-pr>In, lưu PDF</button>') + '<p class="np mu"><a style="color:var(--acc);display:inline-block;padding:8px 0" href="#/tra-cuu">Tìm trong mọi môn</a></p>' + (x.id === 'ssh1111' ? '<ul class="l np" style="margin-bottom:12px">' + H.row(x.f, 'Bản đồ môn học', 'Cả môn trên một trang, che chữ để tự nhớ; mở trong môn, tab Tra cứu') + '</ul>' : '') +
        m.ch.map(function (c) { var A = by[c.i] || [], G = gl[c.i] || []; if (!A.length && !G.length) return ''; return '<h2>' + c.t + '</h2><div class="b">' + A.map(function (f) { return '<div style="display:flex;gap:8px;align-items:flex-start;padding:10px 0;border-bottom:.5px solid var(--sep)"><div class="t"><b class="ht">' + f[0].n + '</b><div class="ht fx">' + f[0].f + '</div>' + (f[0].d ? '<div class="ht mu">' + f[0].d + '</div>' : '') + '</div><span class="np">' + H.star('form', x.id + ':' + f[1], 'công thức') + '</span></div>'; }).join('') + G.map(gls).join('') + '</div>'; }).join('') + (gl.x ? '<h2>Thuật ngữ</h2><div class="b">' + gl.x.map(gls).join('') + '</div>' : '') + ((d.cmp || []).length ? '<h2>Các cặp dễ nhầm</h2>' + d.cmp.map(function (c) { return '<div class="b" style="margin-bottom:10px"><b>' + c.a + ' và ' + c.b + '</b><div class="ht" style="margin-top:6px"><p>' + c.a + ': ' + c.x + '</p><p>' + c.b + ': ' + c.y + '</p></div><p class="mu">' + c.q + '</p></div>'; }).join('') : '');
      function gls(g) { return '<div style="padding:10px 0;border-bottom:.5px solid var(--sep)"><b class="ht">' + g.n + '</b><div class="ht">' + g.f + '</div>' + (g.s ? '<small class="mu">' + esc(g.s) + '</small>' : '') + '</div>'; }
      V.onclick = function (e) { if (e.target.closest('[data-pr]')) print(); }; return H.math(V);
    });
  }
  /* mô phỏng */
  function sims(V, r, off) {
    if (r.a[0]) return H.script('assets/nen-1/mo-phong.js').then(function () { if (!MP.has(r.a[0])) return location.replace('#/mo-phong'); MP.open(r.a[0], V, off); });
    return H.muc().then(function () {

      V.innerHTML = H.head('Mô phỏng') + '<h2>Toán, mở ngay tại đây</h2><ul class="l">' + MT.map(function (m) { return H.row('#/mo-phong/' + m[0], m[1], m[2], '', K.BY[m[3]]); }).join('') + '</ul>' +
        K.MON.filter(function (x) { return H.M[x.id].sims.length; }).map(function (x) { return '<h2>' + x.t + '</h2><ul class="l">' + H.M[x.id].sims.map(function (s) { return H.row(H.url(x, s.h), '<span class="ht">' + s.t + '</span>', esc(lt(x, s.l))); }).join('') + '</ul>'; }).join(''); return H.math(V);
    });
  }
  return { open: function (r, V, off) { var c = []; off(function () { V.onclick = V.onchange = null; c.forEach(function (f) { f(); }); }); return r.p === 'mo-phong' ? sims(V, r, function (f) { c.push(f); }) : search(V, r); }, index: index, find: find };
})();
