/* Kế hoạch học liên môn. Lịch dựng từ phần việc còn lại thật của từng môn; hub_plan_v1 = {v, cfg:{min, off:[thứ], c:{môn:{on, exam, goal, pri, lv}}}, made, days:{ngày:[['môn|loại|mã', phút]]}, done:{'môn|loại|mã':ngày}}
   Loại: 1 học bài, 2 làm bài tập, 3 ôn thẻ, 4 làm lại bài sai, 5 luyện đề, 6 tổng ôn. */
HUB.kh = (function () {
  'use strict';
  var H = HUB, K = H.K, L = H.L, esc = H.esc, PH = ['', 'Học kiến thức', 'Luyện bài tập', 'Ôn thẻ', 'Ôn bài sai', 'Luyện đề', 'Tổng ôn'], LV = [1, .8, .6, .4];
  function save(p) { p.v = 1; if (!K.put('hub_plan_v1', p)) H.toast('Bộ nhớ trình duyệt đã đầy nên chưa lưu được.'); }
  function les(c, i) { return H.M[c].les.filter(function (l) { return l.i === i; })[0]; }
  /* bài tập nên làm của một bài: theo danh sách ưu tiên của lộ trình có sẵn, không có thì lấy mức dễ tới vừa */
  function pick(c, l) {
    var m = H.M[c], a = m.ex.filter(function (e) { return e.l === l; }), p = {}; (m.days || []).forEach(function (d) { (d.x || []).concat(d.y || []).forEach(function (i) { p[i] = 1; }); });
    var q = a.filter(function (e) { return p[e.i]; }); if (!q.length) q = a.filter(function (e) { return e.v <= 3; }); return (q.length ? q : a).slice(0, 6);
  }
  function parse(k) { var a = k.split('|'); return { c: a[0], p: +a[1], i: a[2] || '' }; }
  /* tên, link và trạng thái của một việc, luôn tính lại từ tiến độ thật */
  function info(k, p, ST) {
    var t = parse(k), x = K.BY[t.c], m = H.M[t.c], st = ST[t.c] = ST[t.c] || K.state(x), o = { x: x, p: t.p, auto: false }, l, e;
    if (t.p === 1) { l = les(t.c, t.i); o.t = l ? l.t : 'Bài ' + t.i; o.h = H.url(x, l && l.h); o.auto = !!st.done[t.i]; o.a = 1; }
    else if (t.p === 2) { l = les(t.c, t.i); e = pick(t.c, t.i); o.t = e.length + ' bài tập: ' + (l ? l.t : ''); var r = e.filter(function (q) { return st.ex[q.i] === undefined; })[0] || e[0]; o.h = H.url(x, r && r.h); o.auto = e.length > 0 && e.every(function (q) { return st.ex[q.i] !== undefined; }); }
    else if (t.p === 3) { o.t = 'Ôn thẻ ' + x.t; o.h = '#/the/' + x.id; }
    else if (t.p === 4) { o.t = 'Làm lại bài sai ' + x.t; o.h = '#/on-tap/sai/' + x.id; }
    else if (t.p === 5) { e = m.exams.filter(function (q) { return q.i === t.i; })[0]; o.t = e ? e.t + ' · ' + x.t : 'Kiểm tra 20 câu ' + x.t; o.h = e ? (e.on ? '#/luyen-thi/' + x.id + '?de=' + encodeURIComponent(e.i) : H.url(x, e.h)) : '#/luyen-thi/' + x.id; }
    else { o.t = 'Tổng ôn ' + x.t + ': công thức và chương yếu'; o.h = '#/tra-cuu/' + x.id; }
    o.ph = PH[t.p]; o.done = o.auto || !!p.done[k]; return o;
  }
  function work(x, cf) {
    var m = H.M[x.id], st = K.state(x), q = [], f = LV[cf.lv || 0];
    m.les.forEach(function (l) { if (!st.done[l.i]) q.push([x.id + '|1|' + l.i, Math.max(5, Math.round((l.m || 30) * f))]); var e = pick(x.id, l.i); if (e.length && !e.every(function (b) { return st.ex[b.i] !== undefined; })) q.push([x.id + '|2|' + l.i, Math.max(6, Math.round(e.filter(function (b) { return st.ex[b.i] === undefined; }).length * 6 * f))]); });
    return q;
  }
  function build(p) {
    var C = p.cfg, t0 = L.day(), on = K.MON.filter(function (x) { return (C.c[x.id] || {}).on; }), W = {}, cap0 = C.min || 60, off = C.off || [], days = {}, short = [], far = t0 + 27;
    function free(d) { return off.indexOf(new Date(d * 864e5).getUTCDay()) >= 0; }
    on.forEach(function (x) {
      var cf = C.c[x.id], e = cf.exam ? L.num(cf.exam) : 0; if (e && e <= t0) e = 0;
      var n = 0, D = []; for (var d = t0; d < (e || t0 + 42); d++) if (!free(d)) { n++; D.push(d); }
      /* thiếu thời gian thì bớt buổi luyện đề và tổng ôn để nhường chỗ cho bài chưa học */
      var Q = work(x, cf), tight = e && Q.reduce(function (s, a) { return s + a[1]; }, 0) > n * cap0 * .7 / on.length, res = e ? tight ? Math.min(2, Math.floor(n / 6)) : Math.min(Math.max(1, Math.round(n * .25)), 10) : 0, nl = !e || n < 4 ? 0 : tight ? 1 : Math.min(2, n - 2), ex = H.M[x.id].exams.filter(function (q) { return !/^(gk|gk-)/.test(q.i) || n > 14; }).slice(-4).map(function (q) { return [x.id + '|5|' + q.i, q.m]; });
      if (!ex.length) ex = [[x.id + '|5|a', 30], [x.id + '|5|b', 30]];
      W[x.id] = { q: Q, e: e, D: D, last: nl ? D.slice(-nl) : [], res: res ? D.slice(D.length - res - nl, D.length - nl) : [], ex: ex, n4: 0, w: [0, .7, 1, 1.5][cf.pri || 2], goal: cf.goal || 0 };
      if (e > far) far = e - 1; else if (!e) far = Math.max(far, t0 + 41);
    });
    far = Math.min(far, t0 + 120);
    for (var d = t0; d <= far; d++) {
      if (free(d)) continue; var cap = cap0, T = [], act = on.filter(function (x) { return !W[x.id].e || d < W[x.id].e; }); if (!act.length) continue;
      function put(a) { T.push(a); cap -= a[1]; }
      act.forEach(function (x) { var w = W[x.id]; if (w.last.indexOf(d) >= 0) put([x.id + '|6|' + L.iso(d), Math.min(60, Math.max(30, Math.round(cap0 * .5)))]); });
      act.forEach(function (x) { var w = W[x.id], k = w.res.indexOf(d); if (k < 0 || cap < 20) return; if ((k % 2 === 0 || w.res.length < 3) && w.ex.length) { var q = w.ex[0]; if (q[1] <= cap * 1.25 || (q[1] > cap0 && !T.length)) { put(q); w.ex.shift(); } } else put([x.id + '|4|' + L.iso(d), 20]); });
      var cards = act.filter(function (x) { return d > t0 || Object.keys(K.state(x).srs).length; }); if (cards.length && cap >= 25) { var x = cards[(d - t0) % cards.length]; put([x.id + '|3|' + L.iso(d), 10]); }
      for (var g = 0; g < 40; g++) {
        var best = null, bs = -1; act.forEach(function (x) { var w = W[x.id]; if (!w.q.length || w.last.indexOf(d) >= 0) return; var need = w.q.reduce(function (s, a) { return s + a[1]; }, 0), m = w.D.filter(function (q) { return q >= d && w.res.indexOf(q) < 0 && w.last.indexOf(q) < 0; }).length || .5, u = need / m * w.w * (w.goal >= 8.5 ? 1.15 : 1) / (1 + (w.n4 || 0)); if (u > bs) { bs = u; best = x; } });
        if (!best) break; var w = W[best.id], a = w.q[0]; if (cap < a[1] * .6 && T.length) break; put(a); w.q.shift(); w.n4 = (w.n4 || 0) + 1; if (cap <= 8) break;
      }
      on.forEach(function (x) { W[x.id].n4 = 0; }); if (T.length) days[L.iso(d)] = T;
    }
    on.forEach(function (x) { var w = W[x.id], s = w.q.reduce(function (a, b) { return a + b[1]; }, 0); if (w.e && s) short.push([x.id, s, w.q.length]); });
    /* việc đã xong của những ngày trước vẫn giữ trong lịch sử */
    var ST = {}, t = K.today(), old = {}; for (var k in p.days || {}) if (k < t) { var z = p.days[k].filter(function (a) { return info(a[0], p, ST).done; }); if (z.length) old[k] = z; }
    /* hôm nay: giữ việc đã tích xong để không biến mất khi chia lại */
    var keep = ((p.days || {})[t] || []).filter(function (a) { return info(a[0], p, ST).done; }); if (keep.length) days[t] = keep.concat((days[t] || []).filter(function (a) { return !keep.some(function (b) { return b[0] === a[0]; }); }));
    p.days = Object.assign(old, days); p.made = t; p.short = short; return p;
  }
  function missed(p, ST) { var t = K.today(), a = []; for (var k in p.days || {}) if (k < t) p.days[k].forEach(function (x) { var q = +x[0].split('|')[1]; if (q !== 3 && !info(x[0], p, ST).done) a.push(x); }); return a; }
  function item(a, p, ST) { var o = info(a[0], p, ST); return '<li class="' + (o.done ? 'dn' : '') + '"><button type="button" class="kb" role="checkbox" aria-checked="' + o.done + '" ' + (o.auto ? 'aria-disabled="true" ' : '') + 'data-tk="' + esc(a[0]) + '" aria-label="Xong: ' + esc(o.t) + '">' + H.TICK + '</button><a class="r" style="padding-left:0" href="' + esc(o.h) + '"><span class="t">' + esc(o.t) + '<small>' + o.ph + ' · ' + o.x.t + '</small></span><span class="v">' + a[1] + ' phút</span></a></li>'; }
  function list(a, p, ST) { return '<ul class="l">' + a.map(function (x) { return item(x, p, ST); }).join('') + '</ul>'; }
  function banner(p, ST) { var m = missed(p, ST); return m.length ? '<div class="b" style="margin-bottom:12px"><b>Còn ' + m.length + ' việc của những ngày trước</b><p class="mu">Chia lại lịch sẽ xếp phần này vào các ngày còn lại. Bài đã xong không bị mất.</p><button type="button" class="sb sm" data-re>Chia lại lịch</button></div>' : ''; }
  var box = null;
  function today(e) {
    box = e; var p = H.plan(), ST = {}; if (!p.days) { e.innerHTML = H.empty('Chưa có kế hoạch', 'Chọn môn, ngày thi và số phút mỗi ngày. Trang sẽ chia việc từng ngày từ phần bạn chưa học.', '<a class="ok sm" href="#/ke-hoach/thiet-lap">Lập kế hoạch</a>'); return; }
    var a = p.days[K.today()] || []; e.innerHTML = banner(p, ST) + (a.length ? list(a, p, ST) : '<div class="b mu">Hôm nay là ngày nghỉ hoặc không còn việc nào trong kế hoạch.</div>'); H.math(e);
  }
  function tick(b) {
    if (b.getAttribute('aria-disabled')) return H.toast('Mục này tự đánh dấu theo tiến độ trong môn.'); var p = H.plan(), k = b.dataset.tk, on = !p.done || !p.done[k]; p.done = p.done || {}; if (on) p.done[k] = K.today(); else delete p.done[k]; save(p);
    b.setAttribute('aria-checked', on); b.parentElement.classList.toggle('dn', on);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tk]'); if (b) return tick(b);
    if (e.target.closest('[data-re]')) { H.muc().then(function () { save(build(H.plan())); H.toast('Đã chia lại lịch từ hôm nay.'); H.route().p ? H.show() : today(box); }); }
  });

  function open(r, V) { return H.muc().then(function () { var p = H.plan(); if (r.a[0] === 'thiet-lap' || !p.days) setup(V, p); else view(V, p); return H.math(V); }); }
  function view(V, p) {
    var ST = {}, t = K.today(), ks = Object.keys(p.days).sort(), nx = ks.filter(function (k) { return k > t; }), a = p.days[t] || [], E = H.exams(), pr = [0, 0, 0, 0, 0, 0, 0], dn = pr.slice();
    ks.forEach(function (k) { p.days[k].forEach(function (x) { var o = info(x[0], p, ST); pr[o.p]++; if (o.done) dn[o.p]++; }); });
    V.innerHTML = H.head('Kế hoạch học', '', '<a class="sb sm" href="#/ke-hoach/thiet-lap">Thiết lập</a>') + banner(p, ST) +
      (p.short || []).map(function (s) { var x = K.BY[s[0]], c = p.cfg.c[x.id], d = Math.max(1, H.left(c.exam || t)); return '<div class="b" style="margin-bottom:12px"><b class="warn">' + x.t + ': thiếu khoảng ' + H.dur(s[1] * 60) + ' trước ngày thi</b><p class="mu">Còn ' + s[2] + ' việc không xếp vừa. Tăng thêm khoảng ' + Math.ceil(s[1] / d / 5) * 5 + ' phút mỗi ngày, bớt ngày nghỉ, hoặc hạ bớt môn khác trong phần Thiết lập.</p></div>'; }).join('') +
      '<div class="h2"><h2>Hôm nay</h2><span class="mu">' + H.date(t, 1) + '</span></div>' + (a.length ? list(a, p, ST) : '<div class="b mu">Hôm nay không có việc nào.</div>') +
      '<div class="two"><div><h2>Những ngày tới</h2>' + (nx.length ? nx.slice(0, 7).map(function (k) { return '<h3>' + H.date(k, 1) + ' · ' + p.days[k].reduce(function (s, x) { return s + x[1]; }, 0) + ' phút</h3>' + list(p.days[k], p, ST); }).join('') + (nx.length > 7 ? '<div id="mr"></div><button type="button" class="sb w" style="margin-top:12px" data-mr>Xem cả ' + nx.length + ' ngày</button>' : '') : '<div class="b mu">Kế hoạch kết thúc hôm nay.</div>') + '</div><div>' +
      '<h2>Các giai đoạn</h2><div class="b"><ul class="hb">' + [1, 2, 3, 4, 5, 6].filter(function (i) { return pr[i]; }).map(function (i) { return '<li><span>' + PH[i] + '</span><span class="v">' + dn[i] + '/' + pr[i] + '</span><span class="p" aria-hidden="true"><i style="width:' + H.pct(dn[i], pr[i]) + '%"></i></span></li>'; }).join('') + '</ul></div>' +
      '<h2>Lịch thi</h2>' + (E.length ? '<ul class="l">' + E.map(function (x) { var c = p.cfg.c[x[0].id]; return H.row(x[0].f, x[0].t, H.date(x[1], 1) + (c.goal ? ' · mục tiêu ' + String(c.goal).replace('.', ',') : ''), H.inDays(H.left(x[1])), x[0]); }).join('') + '</ul>' : '<div class="b mu">Chưa đặt ngày thi.</div>') +
      '<h2>Lộ trình có sẵn</h2><ul class="l">' + K.MON.filter(function (x) { return H.M[x.id].days.length; }).map(function (x) { var d = (K.read(x.id + '_sprint_v1') || {}).done || {}, n = Object.keys(d).filter(function (k) { return d[k]; }).length; return H.row(x.f + (x.id === 'mi1111' || x.id === 'mi1141' ? '' : '#lessons'), x.t, H.M[x.id].days.length + ' buổi' + (n ? ', đã xong ' + n + ' mục' : ''), '', x); }).join('') + '</ul><p class="mu" style="margin-top:8px">Bài tập trong kế hoạch lấy từ danh sách ưu tiên của các lộ trình này.</p></div></div>';
    var b = V.querySelector('[data-mr]'); if (b) b.onclick = function () { b.remove(); var e = V.querySelector('#mr'); e.innerHTML = nx.slice(7).map(function (k) { return '<h3>' + H.date(k, 1) + '</h3>' + list(p.days[k], p, ST); }).join(''); H.math(e); };
  }
  function setup(V, p) {
    var C = JSON.parse(JSON.stringify(p.cfg)); C.min = C.min || 60; C.off = C.off || []; C.c = C.c || {}; var DN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], any = Object.keys(C.c).some(function (k) { return C.c[k].on; });
    if (!any) Object.keys(K.pos()).forEach(function (i) { if (K.BY[i]) C.c[i] = Object.assign({ on: 1 }, C.c[i]); });
    function draw() {
      V.innerHTML = H.head('Lập kế hoạch') + '<div class="b"><label class="fl"><span>Mỗi ngày học bao nhiêu phút</span><select class="in" data-k="min">' + H.opts([30, 45, 60, 90, 120, 150, 180, 240, 300].map(function (m) { return [m, H.dur(m * 60)]; }), C.min) + '</select></label><div class="fl" style="margin:0"><span id="dn">Ngày nghỉ trong tuần</span><div class="sg" role="group" aria-labelledby="dn">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button type="button" data-d="' + d + '" aria-pressed="' + (C.off.indexOf(d) >= 0) + '" aria-label="' + ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][d] + '">' + DN[d] + '</button>'; }).join('') + '</div></div></div><h2>Môn sẽ học</h2><div>' +
        K.MON.map(function (x) { var c = C.c[x.id] || {}; return '<div class="b" style="margin-bottom:12px;padding:0 0 ' + (c.on ? 16 : 0) + 'px"><ul class="l" style="border-radius:22px"><li><button type="button" class="r" role="switch" aria-checked="' + !!c.on + '" data-on="' + x.id + '">' + H.ic(x) + '<span class="t">' + x.t + '<small>đã xong ' + K.doneN(x) + '/' + x.n + ' bài</small></span><span class="sw" aria-hidden="true"></span></button></li></ul>' + (c.on ? '<div style="padding:6px 16px 0" class="row f"><label class="fl"><span>Ngày thi</span><input class="in" type="date" min="' + L.iso(L.day() + 1) + '" value="' + esc(c.exam || '') + '" data-c="' + x.id + '" data-k="exam"></label><label class="fl"><span>Điểm mục tiêu</span><select class="in" data-c="' + x.id + '" data-k="goal">' + H.opts([['', 'Chưa đặt'], [5.5, '5,5 (C)'], [7, '7,0 (B)'], [8, '8,0 (B+)'], [8.5, '8,5 (A)'], [9.5, '9,5 (A+)']], c.goal || '') + '</select></label><label class="fl"><span>Ưu tiên</span><select class="in" data-c="' + x.id + '" data-k="pri">' + H.opts([[1, 'Thấp'], [2, 'Vừa'], [3, 'Cao']], c.pri || 2) + '</select></label><label class="fl"><span>Bạn đang biết</span><select class="in" data-c="' + x.id + '" data-k="lv">' + H.opts([[0, 'Chưa học gì'], [1, 'Đã nghe giảng'], [2, 'Biết cơ bản'], [3, 'Khá vững']], c.lv || 0) + '</select></label></div>' : '') + '</div>'; }).join('') + '</div><button type="button" class="ok w" id="mk">Chia lịch</button><p class="mu" style="margin-top:10px">Ngày thi chưa đặt thì kế hoạch trải đều trong 6 tuần. Thời gian mỗi bài là ước tính, dùng thời lượng ghi trong môn.</p>';
    }
    draw();
    V.onchange = function (e) { var d = e.target.dataset; if (!d.k) return; var v = e.target.value; if (d.k === 'min') C.min = +v; else { var c = C.c[d.c] = C.c[d.c] || {}; if (d.k === 'exam') { if (v) c.exam = v; else delete c.exam; } else if (v === '') delete c[d.k]; else c[d.k] = +v; } };
    V.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || H.route().p !== 'ke-hoach') return; var d = b.dataset;
      if (d.d) { var i = C.off.indexOf(+d.d); if (i >= 0) C.off.splice(i, 1); else if (C.off.length < 6) C.off.push(+d.d); else return H.toast('Cần ít nhất một ngày học.'); b.setAttribute('aria-pressed', i < 0); }
      else if (d.on) { var c = C.c[d.on] = C.c[d.on] || {}; c.on = c.on ? 0 : 1; var y = scrollY; draw(); scrollTo(0, y); V.querySelector('[data-on="' + d.on + '"]').focus({ preventScroll: true }); }
      else if (b.id === 'mk') {
        if (!Object.keys(C.c).some(function (k) { return C.c[k].on; })) return H.toast('Chọn ít nhất một môn.'); var bad = Object.keys(C.c).filter(function (k) { return C.c[k].on && C.c[k].exam && C.c[k].exam <= K.today(); })[0]; if (bad) return H.toast('Ngày thi ' + K.BY[bad].t + ' đã qua. Sửa lại hoặc xóa ngày.');
        p.cfg = C; p.done = p.done || {}; save(build(p)); V.onclick = V.onchange = null; if (location.hash === '#/ke-hoach') H.show(); else location.hash = '#/ke-hoach'; H.toast('Đã chia lịch.');
      }
    };
  }
  return { open: function (r, V, off) { off(function () { V.onclick = V.onchange = null; }); return open(r, V); }, today: today, build: build, info: info, missed: missed };
})();
