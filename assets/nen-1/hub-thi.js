/* Luyện thi: luyện tập (chấm ngay), kiểm tra (chấm cuối), thi thử (bấm giờ). Câu hỏi lấy từ ngân hàng và đề có sẵn trong môn.
   Phiên đang làm: hub_thi_v1. Lịch sử: hub_ls_v1 = {v, l:[{id,c,m,t,at,sec,n,ok,no,bl,sc,ch:{chương:[được,tổng]},q:[[mã,trả lời,điểm]]}]}
   Mã câu: 'q:<mã câu>' trong ngân hàng, 'e:<đề>:<số thứ tự>' trong đề có sẵn. */
HUB.thi = (function () {
  'use strict';
  var H = HUB, K = H.K, esc = H.esc, MD = { lt: 'Luyện tập', kt: 'Kiểm tra', tt: 'Thi thử' }, SEC = 90;
  function his() { var o = K.read('hub_ls_v1') || {}; o.l = o.l || []; return o; }
  function cur() { return K.read('hub_thi_v1'); }
  function fmt(s) { s = Math.max(0, Math.round(s)); return (s / 60 | 0) + ':' + ('0' + s % 60).slice(-2); }
  function num(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
  function index(d) { var o = {}; d.quiz.forEach(function (q) { o['q:' + q.i] = q; }); d.exams.forEach(function (e) { e.q.forEach(function (q, j) { o['e:' + e.i + ':' + j] = q; }); }); return o; }
  function pts(q) { return q.o ? 1 : q.p || 1; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---- màn hình chọn ---- */
  var S = { c: '', m: 'lt', ch: {}, n: 10 };
  function page(V, r) {
    if (K.BY[r.a[0]] && S.c !== r.a[0]) { S.c = r.a[0]; S.ch = {}; } if (!S.c) S.c = (K.MON.filter(function (x) { return x.f === K.get('hub_last'); })[0] || K.MON[0]).id;
    return H.get(S.c).then(function (d) {
      var x = K.BY[S.c], m = H.M[x.id], run = cur(), h = his().l, mc = h.filter(function (q) { return q.c === x.id; }), best = {}; mc.forEach(function (q) { if (q.src && (best[q.src] == null || q.sc > best[q.src])) best[q.src] = q.sc; });
      var cnt = {}; d.quiz.forEach(function (q) { cnt[q.c] = (cnt[q.c] || 0) + 1; }); var on = Object.keys(S.ch).filter(function (c) { return S.ch[c]; }), tot = d.quiz.filter(function (q) { return !on.length || S.ch[q.c]; }).length, n = Math.min(S.n, tot), old = oldBest(x);
      V.innerHTML = H.head('Luyện thi') + (run ? '<div class="b" style="margin-bottom:12px"><b>Đang làm dở: ' + esc(run.t) + '</b><p class="mu">' + K.BY[run.c].t + ' · đã trả lời ' + Object.keys(run.a).length + '/' + run.q.length + ' câu' + (run.end ? ' · ' + (run.end > Date.now() ? 'còn ' + fmt((run.end - Date.now()) / 1e3) : 'đã hết giờ') : '') + '</p><div class="row"><a class="ok sm" href="#/thi">Làm tiếp</a><button type="button" class="sb sm dg" data-drop>Bỏ bài này</button></div></div>' : '') +
        '<label class="fl"><span>Môn</span><select class="in" style="background-color:var(--card)" data-s="c">' + H.opts(K.MON.map(function (x) { return [x.id, x.t]; }), S.c) + '</select></label>' +
        '<h2>Tạo đề trắc nghiệm</h2>' + (d.quiz.length ? '<div class="b">' + H.seg('m', [['lt', 'Luyện tập'], ['kt', 'Kiểm tra'], ['tt', 'Thi thử']], S.m) + '<p class="mu" style="margin:10px 2px 14px">' + { lt: 'Xem gợi ý và lời giải ngay sau từng câu. Không tính giờ.', kt: 'Lời giải ẩn tới khi nộp bài. Không tính giờ.', tt: 'Có đồng hồ, tự nộp khi hết giờ. Mỗi câu 1 phút 30 giây.' }[S.m] + '</p>' +
          '<div class="fl"><span>Số câu</span>' + H.seg('n', [10, 20, 30, 40].filter(function (n, i) { return !i || n <= d.quiz.length + 9; }).map(function (n) { return [n, n]; }), S.n) + '</div><div class="fl" style="margin-bottom:6px"><span>Chương (không chọn là lấy tất cả)</span><div class="ch" role="group" aria-label="Chương">' + m.ch.filter(function (c) { return cnt[c.i]; }).map(function (c) { return '<button type="button" style="background:' + (S.ch[c.i] ? '' : 'var(--fill)') + ';text-align:left" data-ch="' + esc(c.i) + '" aria-pressed="' + !!S.ch[c.i] + '">' + esc(c.t) + ' (' + cnt[c.i] + ')</button>'; }).join('') + '</div></div>' +
          '<button type="button" class="ok w" data-mk>Bắt đầu ' + n + ' câu</button><p class="mu" style="margin-top:10px">Đề lấy từ ' + d.quiz.length + ' câu có sẵn: ưu tiên câu đang sai và câu chưa làm, trải đều các chương, không lặp câu.</p></div>' : '<div class="b mu">' + x.t + ' chưa có ngân hàng trắc nghiệm. Môn này có ' + d.exams.length + ' đề tự luận bên dưới và ' + m.ex.length + ' bài tập trong trang môn.</div>') +
        (m.exams.length ? '<h2>Đề có sẵn</h2><ul class="l">' + m.exams.map(function (e) { var b = best[e.i], o = old[e.i], s = [e.m + ' phút', e.k === 'tn' ? e.n + ' câu trắc nghiệm' : (e.n ? e.n + ' câu ' : '') + 'tự luận'].join(' · ') + (b != null ? ' · tốt nhất ' + num(b) + ' điểm' : o ? ' · trong môn: ' + esc(o) : ''); return e.on ? '<li><button type="button" class="r" data-de="' + esc(e.i) + '"><span class="t">' + esc(e.t) + '<small>' + s + '</small></span>' + H.CH + '</button></li>' : H.row(H.url(x, e.h), esc(e.t), s + ' · mở trong môn'); }).join('') + '</ul>' : '') +
        (m.ess ? '<h2>Tự luận</h2><ul class="l">' + H.row(x.f, '40 câu tự luận có dàn ý', 'Mở trong môn, tab Tự luận; có đề thi thử 6 + 4 điểm') + '</ul>' : '') + levels(x, m) +
        (h.length ? '<h2>Lịch sử</h2><ul class="l">' + h.slice().reverse().slice(0, 15).map(function (q) { return H.row('#/ket-qua/' + q.id, esc(q.t), K.BY[q.c].t + ' · ' + MD[q.m] + ' · ' + new Date(q.at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }) + ' · ' + H.dur(q.sec), q.pend ? 'chưa chấm xong' : num(q.sc) + ' đ', K.BY[q.c]); }).join('') + '</ul>' : '');
      V.onchange = function (e) { var t = e.target.dataset; if (t.s === 'c') { S.c = e.target.value; S.ch = {}; page(V, { a: [] }).then(function () { V.querySelector('[data-s=c]').focus({ preventScroll: true }); }); } };
      V.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return; var g = b.dataset, y = scrollY, again = function (sel) { page(V, { a: [] }).then(function () { scrollTo(0, y); var q = V.querySelector(sel); if (q) q.focus({ preventScroll: true }); }); };
        if (b.parentElement.dataset.seg) { var k = b.parentElement.dataset.seg; S[k] = k === 'n' ? +g.v : g.v; again('[data-seg="' + k + '"] [data-v="' + g.v + '"]'); }
        else if (g.ch) { S.ch[g.ch] = !S.ch[g.ch]; again('[data-ch="' + g.ch + '"]'); }
        else if ('drop' in g) H.sure('Bỏ bài đang làm?', 'Các câu đã trả lời của bài này sẽ mất.', 'Bỏ', function () { K.put('hub_thi_v1', null); again('h1'); }, 1);
        else if ('mk' in g) guard(function () { start(x, S.m, 'Đề ngẫu nhiên ' + n + ' câu', gen(x, d, n, on), S.m === 'tt' ? n * SEC : 0); });
        else if (g.de) pick(x, m, d, g.de);
      };
      if (r.q && r.q.de) { var q = r.q.de; history.replaceState(null, '', '#/luyen-thi/' + x.id); pick(x, m, d, q); }
      return H.math(V);
    });
  }
  function levels(x, m) {
    var st = K.state(x), T = {}, NM = ['', 'Cơ bản', 'Vừa', 'Khó', 'Nâng cao']; m.ex.forEach(function (e) { if (!e.v) return; var t = T[e.v] = T[e.v] || [0, 0, null]; t[0]++; if (st.ex[e.i] === 1) t[1]++; else if (!t[2]) t[2] = e; });
    return Object.keys(T).length > 1 ? '<h2>Bài tập theo độ khó</h2><ul class="l">' + Object.keys(T).map(function (v) { var t = T[v]; return H.row(H.url(x, (t[2] || m.ex.filter(function (e) { return e.v == v; })[0]).h), NM[v], t[2] ? 'Bài chưa đúng đầu tiên: ' + esc(t[2].t) : 'Đã làm đúng hết', t[1] + '/' + t[0]); }).join('') + '</ul>' : '';
  }
  function oldBest(x) { return (x.s === 'm' && K.read(x.id + '_exam_best_v1')) || {}; }
  function guard(f) { if (cur()) H.sure('Bỏ bài đang làm dở?', 'Bạn đang có một bài chưa nộp. Bắt đầu bài mới sẽ bỏ bài đó.', 'Bắt đầu bài mới', f, 1); else f(); }
  function pick(x, m, d, id) {
    var e = m.exams.filter(function (q) { return q.i === id; })[0], q = d.exams.filter(function (q) { return q.i === id; })[0]; if (!e || !q) return;
    var refs = q.q.map(function (_, j) { return 'e:' + id + ':' + j; }), w = H.sheet('<h2>' + esc(e.t) + '</h2><p class="mu ht">' + esc(e.s) + '</p><p class="mu">' + refs.length + ' câu, ' + e.m + ' phút.' + (e.k === 'tl' ? ' Bài tự luận: bạn viết ra giấy, nộp xong thì tự chấm theo lời giải từng câu.' : '') + '</p><ul class="l">' + [['tt', 'Thi thử', 'Bấm giờ ' + e.m + ' phút, tự nộp khi hết giờ'], ['kt', 'Kiểm tra', 'Không tính giờ, lời giải ẩn tới khi nộp'], ['lt', 'Luyện tập', 'Xem lời giải sau từng câu']].map(function (a) { return '<li><button type="button" class="r" data-go="' + a[0] + '"><span class="t">' + a[1] + '<small>' + a[2] + '</small></span>' + H.CH + '</button></li>'; }).join('') + '</ul><button type="button" class="sb w" style="margin-top:14px" data-x>Thôi</button>', function (ev) { var b = ev.target.closest('[data-go]'); if (b) { w.close(); guard(function () { start(x, b.dataset.go, e.t, refs, b.dataset.go === 'tt' ? e.m * 60 : 0, id); }); } }); H.math(w);
  }
  /* rút câu: mỗi chương một phần, trong chương thì câu đang sai, rồi câu chưa làm, rồi câu làm lâu nhất */
  function gen(x, d, n, on) {
    var W = {}, q = (K.read('hub_q_v1') || {})[x.id] || {}, st = K.state(x), by = {}; K.wrongQ(x, st).forEach(function (i) { W[i] = 1; });
    mix(d.quiz.filter(function (c) { return !on.length || on.indexOf(c.c) >= 0; })).forEach(function (c) { (by[c.c] = by[c.c] || []).push([W[c.i] ? 0 : q[c.i] || st.quiz[c.i] !== undefined ? 2 + (q[c.i] ? q[c.i][2] : 0) / 1e15 : 1, c]); });
    var ks = mix(Object.keys(by)), out = []; ks.forEach(function (k) { by[k].sort(function (a, b) { return a[0] - b[0]; }); });
    while (out.length < n) { var any = false; ks.forEach(function (k) { if (out.length < n && by[k].length) { out.push(by[k].shift()[1]); any = true; } }); if (!any) break; }
    return mix(out).map(function (c) { return 'q:' + c.i; });
  }
  function start(x, m, t, q, sec, src) { K.put('hub_thi_v1', { v: 1, id: Date.now().toString(36), c: x.id, m: m, t: t, q: q, a: {}, f: {}, g: {}, h: {}, cur: 0, at: Date.now(), end: sec ? Date.now() + sec * 1e3 : 0, lim: sec, src: src || '' }); if (location.hash === '#/thi') H.show(); else location.hash = '#/thi'; }

  /* ---- làm bài ---- */
  function work(V, r, off) {
    if (r.a[0] && K.BY[r.a[0]]) { /* làm lại câu sai hoặc câu đã lưu của một môn */
      var x = K.BY[r.a[0]], sai = r.a[1] === 'sai'; return H.get(x.id).then(function (d) { var I = index(d), Q = sai ? K.wrongQ(x).map(function (i) { return I['q:' + i] ? 'q:' + i : i; }) : Object.keys(K.marks().q).filter(function (k) { return k.indexOf(x.id + ':') === 0; }).map(function (k) { return k.slice(x.id.length + 1); }); Q = mix(Q.filter(function (i) { return I[i]; })).slice(0, 40); if (!Q.length) { V.innerHTML = H.head('Luyện lại') + H.empty('Không còn câu nào', 'Các câu này đã làm đúng hoặc đã bỏ dấu.', '<a class="ok sm" href="#/on-tap">Về Ôn tập</a>'); return; } history.replaceState(null, '', '#/on-tap/sai/' + x.id); var go = function () { start(x, 'lt', (sai ? 'Câu đang sai · ' : 'Câu đã lưu · ') + x.t, Q, 0); }; if (cur()) { V.innerHTML = H.head('Luyện lại') + H.empty('Đang có bài chưa nộp', cur().t, '<a class="sb sm" href="#/thi">Làm tiếp bài đó</a><button type="button" class="ok sm" data-nw>Bỏ bài đó, luyện câu này</button>'); V.querySelector('[data-nw]').onclick = go; } else go(); });
    }
    var s = cur(); if (!s) { location.replace('#/luyen-thi'); return; } var X = K.BY[s.c];
    return H.get(s.c).then(function (d) {
      var I = index(d), T = 0, warn = {}, seen = Date.now(), lt = s.m === 'lt'; s.q = s.q.filter(function (q) { return I[q]; }); if (!s.q.length) { K.put('hub_thi_v1', null); location.replace('#/luyen-thi'); return; }
      function save() { K.put('hub_thi_v1', s); }
      function leftS() { return (s.end - Date.now()) / 1e3; }
      function timer() { if (!s.end) return; var l = leftS(), e = V.querySelector('.tm'); if (e) { e.textContent = fmt(l); e.classList.toggle('low', l <= 300); } [[300, 'Còn 5 phút.'], [60, 'Còn 1 phút.']].forEach(function (w) { if (l <= w[0] && l > w[0] - 20 && s.lim > w[0] * 2 && !warn[w[0]]) { warn[w[0]] = 1; H.toast(w[1]); } }); if (l <= 0) { clearInterval(T); document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); }); H.toast('Hết giờ. Bài đã được nộp.'); submit(); } }
      off(function () { clearInterval(T); removeEventListener('beforeunload', bu); document.removeEventListener('keydown', key); tk(); }); function bu() { save(); } addEventListener('beforeunload', bu); document.addEventListener('keydown', key);
      function tk() { var n = Date.now(); if (n - seen > 3000) K.time(s.c, Math.min((n - seen) / 1e3, 600)); seen = n; }
      function st(i) { return s.a[i] !== undefined; }
      function board() { return '<ul class="bd">' + s.q.map(function (_, i) { var g = s.g[i]; return '<li><button type="button" data-i="' + i + '" class="' + (lt && g !== undefined ? (g >= pts(I[s.q[i]]) * .99 ? 'r1' : 'r0') : st(i) ? 'a' : '') + (s.f[i] ? ' fg' : '') + '"' + (i === s.cur ? ' aria-current="true"' : '') + ' aria-label="Câu ' + (i + 1) + ', ' + (lt && g !== undefined ? (g ? 'đúng' : 'sai') : st(i) ? 'đã trả lời' : 'chưa trả lời') + (s.f[i] ? ', đã đánh dấu' : '') + '">' + (i + 1) + '</button></li>'; }).join('') + '</ul>'; }
      function draw(fo) {
        var i = s.cur, ref = s.q[i], q = I[ref], a = s.a[i], dn = lt && s.g[i] !== undefined, n = s.q.length, h = s.h[i] || 0, ans = Object.keys(s.a).length, lid = q.l, l = lid && H.M[s.c].les.filter(function (z) { return z.i === lid; })[0], lost = lt && q.o ? q.o.map(function (o, j) { return j; }).filter(function (j) { return !q.o[j][1]; })[i % (q.o.length - 1)] : -1;
        V.innerHTML = '<div class="tb"><a class="ib" href="#/luyen-thi" aria-label="Thoát, bài vẫn được lưu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a><span class="t">' + esc(s.t) + '</span>' + (s.end ? '<span class="tm" role="timer" aria-label="Thời gian còn lại">' + fmt(leftS()) + '</span>' : '') + '<button type="button" class="ok sm" data-sub>' + (lt ? 'Xong' : 'Nộp bài') + '</button></div><div class="ex sd"><div><div class="b"><div class="h2" style="align-items:center"><h1 style="font-size:17px;letter-spacing:0" tabindex="-1">Câu ' + (i + 1) + '/' + n + (q.p ? ' · ' + num(q.p) + ' điểm' : '') + '</h1><span class="row"><button type="button" class="sb sm" data-fl aria-pressed="' + !!s.f[i] + '">' + (s.f[i] ? '⚑ Đã đánh dấu' : 'Xem lại sau') + '</button>' + (lt ? H.star('q', s.c + ':' + ref, 'lưu câu này') : '') + '</span></div><div class="ht" id="q" style="font-size:18px;margin-top:8px">' + q.q + '</div>' +
          (q.o ? '<div class="qo" role="radiogroup" aria-labelledby="q">' + q.o.map(function (o, j) { var c = dn ? (o[1] ? 'r1' : a === j ? 'r0' : '') : h && j === lost ? 'cut' : ''; return '<button type="button" role="radio" aria-checked="' + (a === j) + '" data-o="' + j + '" class="' + c + '"' + (dn || c === 'cut' ? ' disabled' : '') + '><b>' + 'ABCDEF'[j] + '</b><span class="ht">' + o[0] + '</span>' + (dn && (o[1] || a === j) ? '<em>' + (o[1] ? 'Đúng' : 'Sai') + '</em>' : '') + '</button>'; }).join('') + '</div>'
            : '<label class="fl" style="margin-top:14px"><span>Nháp dàn ý hoặc kết quả (không bắt buộc)</span><textarea class="in" data-es maxlength="8000">' + esc(typeof a === 'string' ? a : '') + '</textarea></label>' + (lt ? '' : '<button type="button" class="r" role="checkbox" aria-checked="' + st(i) + '" data-dn style="display:flex;gap:12px;align-items:center;min-height:48px">' + H.TICK + '<span>Đã làm câu này ra giấy</span></button>')) +
          (lt && !dn ? '<div class="row" style="margin-top:14px">' + (q.o ? (h < 1 ? '<button type="button" class="sb sm" data-h>Gợi ý: bỏ một phương án sai</button>' : '') + (l ? '<a class="sb sm" href="' + H.url(X, l.h) + '">Đọc lại bài này</a>' : '') : (q.g && h < 1 ? '<button type="button" class="sb sm" data-h>Xem gợi ý</button>' : '') + '<button type="button" class="ok sm" data-so>Xem lời giải và tự chấm</button>') + '</div>' : '') +
          (lt && !q.o && h && q.g ? '<div class="sol ht"><b>Gợi ý</b><div>' + q.g + '</div></div>' : '') +
          (lt && q.o && dn ? '<div class="sol" role="status"><b class="' + (s.g[i] ? 'yes' : 'no') + '">' + (s.g[i] ? 'Đúng.' : 'Chưa đúng.') + '</b><div class="ht">' + q.e + '</div>' + (!s.g[i] && l ? '<p style="margin:10px 0 0"><a style="color:var(--acc)" href="' + H.url(X, l.h) + '">Đọc lại: ' + esc(l.t) + '</a></p>' : '') + '</div>' : '') +
          (lt && !q.o && (dn || s.h[i] === 9) ? sol(q, i, s.g[i]) : '') + '</div><div class="row f" style="margin-top:12px"><button type="button" class="sb" data-i="' + (i - 1) + '"' + (i ? '' : ' disabled') + '>Câu trước</button>' + (i < n - 1 ? '<button type="button" class="ok" data-i="' + (i + 1) + '">Câu sau</button>' : '<button type="button" class="ok" data-sub>' + (lt ? 'Xem kết quả' : 'Nộp bài') + '</button>') + '</div><details class="tbl mbd"' + (V._bd ? ' open' : '') + '><summary>Bảng câu hỏi · đã trả lời ' + ans + '/' + n + '</summary>' + board() + '</details></div><aside class="b sbd" aria-label="Bảng câu hỏi"><p class="mu">Đã trả lời ' + ans + '/' + n + '</p>' + board() + '</aside></div>';
        timer(); var b = V.querySelector('.mbd'); b.ontoggle = function () { V._bd = b.open; };
        return H.math(V).then(function () { if (fo === 'q') { scrollTo(0, 0); V.querySelector('h1').focus({ preventScroll: true }); } else if (fo) { var z = V.querySelector(fo); if (z) z.focus({ preventScroll: true }); } });
      }
      function go(i) { if (i < 0 || i >= s.q.length) return; s.cur = i; save(); draw('q'); }
      function choose(j) { var i = s.cur, q = I[s.q[i]]; if (!q.o || (lt && s.g[i] !== undefined) || !q.o[j]) return; s.a[i] = j; if (lt) { var ok = q.o[j][1]; s.g[i] = ok; record(X, s.q[i], ok); } save(); draw('[data-o="' + j + '"]'); }
      V.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return; var g = b.dataset, i = s.cur;
        if (g.o) choose(+g.o); else if (g.i) go(+g.i); else if ('fl' in g) { if (s.f[i]) delete s.f[i]; else s.f[i] = 1; save(); draw('[data-fl]'); }
        else if ('h' in g) { s.h[i] = 1; save(); draw('.qo button,[data-so]'); } else if ('so' in g) { s.h[i] = 9; save(); draw('[data-sc]'); }
        else if ('dn' in g) { if (st(i)) delete s.a[i]; else s.a[i] = (V.querySelector('[data-es]') || {}).value || ''; save(); draw('[data-dn]'); }
        else if (g.sc) { s.g[i] = +g.sc; if (s.a[i] === undefined) s.a[i] = ''; save(); draw('[data-sc="' + g.sc + '"]'); }
        else if ('sub' in g) { var n = s.q.length - Object.keys(s.a).length, f = Object.keys(s.f).length; if (lt || (!n && !f)) submit(); else H.sure('Nộp bài?', [n ? 'Còn ' + n + ' câu chưa trả lời.' : '', f ? f + ' câu đang đánh dấu xem lại.' : ''].filter(Boolean).join(' '), 'Nộp bài', submit); }
      };
      V.oninput = function (e) { if (e.target.matches('[data-es]')) { var v = e.target.value; if (v || st(s.cur)) s.a[s.cur] = v; if (!v && !lt) delete s.a[s.cur]; clearTimeout(V._t); V._t = setTimeout(save, 400); } };
      function key(e) { if (e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; if (/^[1-6]$/.test(e.key)) choose(e.key - 1); else if (/^[a-f]$/i.test(e.key)) choose(e.key.toLowerCase().charCodeAt(0) - 97); else if (e.key === 'ArrowRight') go(s.cur + 1); else if (e.key === 'ArrowLeft') go(s.cur - 1); }
      function submit() {
        clearInterval(T); tk(); var ok = 0, no = 0, bl = 0, got = 0, tot = 0, ch = {}, pend = 0, Q = s.q.map(function (ref, i) {
          var q = I[ref], a = s.a[i], p = pts(q), g = s.g[i]; if (q.o) { if (a === undefined) g = 0; else if (g === undefined) { g = q.o[a] ? q.o[a][1] : 0; if (!lt) record(X, ref, g); } } else if (g === undefined) { if (a === undefined) g = 0; else { g = null; pend++; } }
          if (a === undefined) bl++; else if (g !== null) g >= p * .99 ? ok++ : no++; tot += p; got += g || 0; var c = q.c || 'x'; ch[c] = ch[c] || [0, 0]; ch[c][0] += g || 0; ch[c][1] += p; return [ref, a === undefined ? null : a, g]; });
        var o = his(), rec = { id: s.id, c: s.c, m: s.m, t: s.t, src: s.src, at: Date.now(), sec: Math.min((Date.now() - s.at) / 1e3 | 0, s.lim || 864e2), n: s.q.length, ok: ok, no: no, bl: bl, sc: tot ? got / tot * 10 : 0, ch: ch, q: Q }; if (pend) rec.pend = pend;
        if (lt && !Object.keys(s.a).length) { K.put('hub_thi_v1', null); location.hash = '#/luyen-thi'; return; }
        o.v = 1; o.l = o.l.filter(function (q) { return q.id !== rec.id; }).concat(rec).slice(-120); o.l.slice(0, -25).forEach(function (q) { delete q.q; }); if (!K.put('hub_ls_v1', o)) { o.l.slice(0, -5).forEach(function (q) { delete q.q; }); K.put('hub_ls_v1', o); } K.put('hub_thi_v1', null); location.replace('#/ket-qua/' + s.id);
      }
      if (s.end) { T = setInterval(timer, 1000); if (leftS() <= 0) { submit(); return; } } return draw();
    });
  }
  /* điểm tự chấm: các mức 0, 1/4, 1/2, 3/4, đủ điểm của câu */
  function sol(q, i, g) { var p = pts(q); return '<div class="sol"><div class="ht">' + q.s + '</div><p style="margin:14px 0 8px"><b>Tự chấm câu này</b><br><span class="mu">So từng bước với lời giải. Đúng hướng nhưng sai tính toán thì trừ một phần.</span></p><div class="sg" role="group" aria-label="Điểm tự chấm">' + [0, .25, .5, .75, 1].map(function (f) { return '<button type="button" data-q="' + i + '" data-sc="' + p * f + '" aria-pressed="' + (g === p * f) + '">' + num(p * f) + '</button>'; }).join('') + '</div></div>'; }
  function record(x, ref, ok) { K.gradeQuiz(x, ref.slice(0, 2) === 'q:' ? ref.slice(2) : ref, ok); K.add(function (d) { d.q = (d.q || 0) + 1; }); K.track(x); }

  /* ---- kết quả ---- */
  function result(V, id) {
    var o = his(), r = o.l.filter(function (q) { return q.id === id; })[0]; if (!r) { V.innerHTML = H.head('Kết quả') + H.empty('Không tìm thấy bài này', '', '<a class="ok sm" href="#/luyen-thi">Về Luyện thi</a>'); return; } var X = K.BY[r.c];
    return H.get(r.c).then(function (d) {
      var I = index(d), m = H.M[r.c], nm = {}; m.ch.forEach(function (c) { nm[c.i] = c.t; }); var only = V._on === undefined ? true : V._on;
      function calc() { var got = 0, tot = 0, ok = 0, no = 0, bl = 0, pend = 0, ch = {}; r.q.forEach(function (a) { var q = I[a[0]]; if (!q) return; var p = pts(q); tot += p; got += a[2] || 0; if (a[2] === null) pend++; else if (a[1] === null && !a[2]) bl++; else a[2] >= p * .99 ? ok++ : no++; var c = q.c || 'x'; ch[c] = ch[c] || [0, 0]; ch[c][0] += a[2] || 0; ch[c][1] += p; }); r.sc = tot ? got / tot * 10 : 0; r.ok = ok; r.no = no; r.bl = bl; r.ch = ch; if (pend) r.pend = pend; else delete r.pend; K.put('hub_ls_v1', o); }
      function draw(fo) {
        var y = scrollY, cs = Object.keys(r.ch).sort(function (a, b) { return r.ch[a][0] / r.ch[a][1] - r.ch[b][0] / r.ch[b][1]; }), ls = {}, ty = {}; (r.q || []).forEach(function (a) { var q = I[a[0]]; if (!q) return; var k = q.o ? 'Trắc nghiệm' : 'Tự luận'; ty[k] = ty[k] || [0, 0]; ty[k][0] += a[2] || 0; ty[k][1] += pts(q); if (q.l && a[2] !== null && a[2] < pts(q) * .99) ls[q.l] = (ls[q.l] || 0) + 1; });
        var L2 = m.les.filter(function (l) { return ls[l.i]; }).sort(function (a, b) { return ls[b.i] - ls[a.i]; }).slice(0, 5), cn = function (c) { return esc(nm[c] || (/^Ch/.test(c) ? c : c === 'x' ? 'Cả đề' : 'Chương ' + c)); };
        V.innerHTML = H.head(r.pend ? 'Tự chấm bài' : 'Kết quả', esc(r.t) + ' · ' + X.t) + (r.pend ? '<div class="b" style="margin-bottom:12px"><b>Còn ' + r.pend + ' câu tự luận chưa chấm</b><p class="mu">Mở từng câu bên dưới, so với lời giải rồi chọn điểm. Điểm tổng cập nhật ngay.</p></div>' : '') +
          '<div class="kp"><div><b>' + num(r.sc) + '<small>/10</small></b><span>' + (r.pend ? 'tạm tính' : 'điểm') + '</span></div><div><b>' + r.ok + '</b><span>câu đúng</span></div><div><b>' + r.no + '</b><span>câu sai hoặc thiếu</span></div><div><b>' + r.bl + '</b><span>chưa làm · ' + H.dur(r.sec) + '</span></div></div>' +
          '<div class="two"><div><h2>Theo chương</h2><div class="b"><ul class="hb">' + cs.map(function (c) { var a = r.ch[c]; return '<li><span>' + cn(c) + '</span><span class="v">' + num(a[0]) + '/' + num(a[1]) + '</span><span class="p" aria-hidden="true"><i style="width:' + H.pct(a[0], a[1]) + '%"></i></span></li>'; }).join('') + '</ul></div>' + (Object.keys(ty).length > 1 ? '<h2>Theo dạng câu</h2><div class="b"><ul class="hb">' + Object.keys(ty).map(function (k) { return '<li><span>' + k + '</span><span class="v">' + num(ty[k][0]) + '/' + num(ty[k][1]) + '</span><span class="p" aria-hidden="true"><i style="width:' + H.pct(ty[k][0], ty[k][1]) + '%"></i></span></li>'; }).join('') + '</ul></div>' : '') + '</div><div><h2>Nên học lại</h2>' + (L2.length ? '<ul class="l">' + L2.map(function (l) { return H.row(H.url(X, l.h), esc(l.t), 'sai ' + ls[l.i] + ' câu'); }).join('') + '</ul>' : '<div class="b mu">' + (r.pend ? 'Chấm xong sẽ có gợi ý.' : r.no ? 'Xem lại lời giải của câu sai bên dưới, rồi ôn chương có điểm thấp nhất.' : 'Không có câu sai nào.') + '</div>') + '</div></div>' +
          (r.q ? '<div class="h2"><h2>Xem lại từng câu</h2>' + (r.no || r.bl ? '<button type="button" data-on>' + (only && !r.pend ? 'Hiện tất cả' : r.pend ? '' : 'Chỉ câu sai') + '</button>' : '') + '</div>' + r.q.map(function (a, i) { var q = I[a[0]]; if (!q) return ''; var ok = a[2] !== null && a[2] >= pts(q) * .99; if (only && !r.pend && ok && (r.no || r.bl)) return ''; var l = q.l && m.les.filter(function (l) { return l.i === q.l; })[0];
            return '<div class="b" style="margin-bottom:12px" id="c' + i + '"><div class="h2" style="align-items:center"><b>Câu ' + (i + 1) + ' · <span class="' + (a[2] === null ? 'warn' : ok ? 'yes' : 'no') + '">' + (a[2] === null ? 'chưa chấm' : a[1] === null && !a[2] ? 'chưa làm' : ok ? 'đúng' : q.o ? 'sai' : num(a[2]) + '/' + num(pts(q))) + '</span></b>' + H.star('q', r.c + ':' + a[0], 'lưu câu ' + (i + 1)) + '</div><div class="ht">' + q.q + '</div>' + (q.o ? '<div class="qo">' + q.o.map(function (o, j) { return '<button type="button" disabled class="' + (o[1] ? 'r1' : a[1] === j ? 'r0' : '') + '"><b>' + 'ABCDEF'[j] + '</b><span class="ht">' + o[0] + '</span>' + (o[1] ? '<em>Đáp án</em>' : a[1] === j ? '<em>Bạn chọn</em>' : '') + '</button>'; }).join('') + '</div><div class="sol ht">' + q.e + '</div>' : (a[1] ? '<p class="mu" style="white-space:pre-wrap;margin-top:10px">Nháp của bạn: ' + esc(a[1]) + '</p>' : '') + '<details class="tbl"' + (a[2] !== null || V._op === i ? ' open' : '') + '><summary>Lời giải và tự chấm</summary>' + sol(q, i, a[2]) + '</details>') + (l ? '<p style="margin:10px 0 0"><a style="color:var(--acc);display:inline-block;padding:8px 0" href="' + H.url(X, l.h) + '">Bài liên quan: ' + esc(l.t) + '</a></p>' : '') + '</div>'; }).join('') : '<p class="mu" style="margin-top:20px">Chi tiết từng câu chỉ giữ cho 25 bài gần nhất.</p>') +
          '<div class="row f" style="margin-top:16px"><a class="sb" href="#/luyen-thi/' + r.c + '">Về Luyện thi</a>' + (r.q && r.no ? '<button type="button" class="ok" data-re2>Luyện lại câu sai</button>' : '') + '</div>';
        if (fo) { scrollTo(0, y); } return H.math(V).then(function () { if (fo) { scrollTo(0, y); var e = V.querySelector(fo); if (e) e.focus({ preventScroll: true }); } });
      }
      V.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return; var g = b.dataset;
        if (g.sc) { var a = r.q[+g.q]; a[2] = +g.sc; if (a[1] === null) a[1] = ''; V._op = +g.q; record(X, a[0], a[2] >= pts(I[a[0]]) * .99 ? 1 : 0); calc(); draw('#c' + g.q + ' [data-sc="' + g.sc + '"]'); }
        else if ('on' in g) { V._on = only = !only; draw('[data-on]'); }
        else if ('re2' in g) guard(function () { start(X, 'lt', 'Luyện lại · ' + r.t, r.q.filter(function (a) { return I[a[0]] && a[2] !== null && a[2] < pts(I[a[0]]) * .99; }).map(function (a) { return a[0]; }), 0); });
      };
      return draw();
    });
  }
  return { open: function (r, V, off) { var c = []; off(function () { V.onclick = V.onchange = V.oninput = null; c.forEach(function (f) { f(); }); }); return H.muc().then(function () { if (r.p === 'thi') return work(V, r, function (f) { c.push(f); }); if (r.p === 'ket-qua') { V._on = V._op = undefined; return result(V, r.a[0]); } return page(V, r); }); }, gen: gen };
})();
