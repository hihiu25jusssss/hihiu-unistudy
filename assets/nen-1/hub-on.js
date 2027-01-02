/* Ôn tập: gom thẻ đến hạn, bài sai, câu đánh dấu, chương yếu của mọi môn; phiên ôn thẻ liên môn; thẻ tự tạo. */
HUB.on = (function () {
  'use strict';
  var H = HUB, K = H.K, L = H.L, esc = H.esc, KN = { c: 'Khái niệm', b: 'Cách làm', n: 'Nhận dạng' }, N = 20;
  function own() { var o = K.read('hub_cards_v1') || {}; o.l = o.l || []; o.s = o.s || {}; return o; }
  function saveOwn(o) { o.v = 1; if (!K.put('hub_cards_v1', o)) { H.toast('Bộ nhớ trình duyệt đã đầy nên chưa lưu được.'); return false; } return true; }
  function data(ids) { return Promise.all(ids.map(function (i) { return H.get(i).then(function (d) { return [i, d]; }); })).then(function (a) { var o = {}; a.forEach(function (x) { o[x[0]] = x[1]; }); return o; }); }
  /* mọi thẻ của một môn theo dạng chung */
  function cards(x, d) { var st = K.state(x); return d.cards.map(function (c) { return { x: x, id: c.i, l: c.l, c: c.c, k: c.k, f: c.f, b: c.b, w: c.w, v: st.srs[c.i], kind: st.kind }; }).concat(owned(x)); }
  function owned(x) { var o = own(); return o.l.filter(function (c) { return c.c === x.id; }).map(function (c) { return { x: x, id: c.id, own: 1, f: esc(c.f).replace(/\n/g, '<br>'), b: esc(c.b).replace(/\n/g, '<br>'), v: o.s[c.id], kind: 'h' }; }); }
  function isDue(c) { if (!c.v) return false; var K0 = c.kind; if (K0 === 'm' ? !c.v.due : c.v.d === undefined) return false; return L.due(K0, c.v) <= L.day(); }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function yOwn() { var t = L.day(), o = own(); return o.l.filter(function (c) { return o.s[c.id] && o.s[c.id].d <= t; }).length; }

  /* ---- trang Ôn tập ---- */
  function page(V, r) {
    var due = [], wr = [], ids = [], M = K.marks(), nd = yOwn();
    K.MON.forEach(function (x) { var st = K.state(x), q = K.dueIds(x, st).length, w = H.wrongEx(x, st, H.M), z = K.wrongQ(x, st); if (q) { due.push([x, q]); nd += q; } if (w.length || z.length) wr.push([x, w, z]); });
    if (r.a[0] === 'sai') return wrong(V, r.a[1], wr);
    if (r.a[0] === 'danh-dau') return marked(V);
    var weak = [], look = [], hard = {}, hn = 0;
    K.MON.forEach(function (x) {
      var st = K.state(x), m = H.M[x.id], T = K.tries(x, st, m); if (!Object.keys(st.done).length && !Object.keys(T).length && !Object.keys(st.srs).length) return;
      m.ch.forEach(function (c) { var o = 0, n = 0; m.les.forEach(function (l) { if (l.c === c.i && T[l.i]) { o += T[l.i][0]; n += T[l.i][0] + T[l.i][1]; } }); if (n >= 5 && o / n < .65) weak.push([x, c, o, n]); });
      var S = {}, t = L.day(); for (var i in st.srs) { var v = L.mem(st.kind, st.srs[i]); if (!v) continue; var l = K.lesOf(x, i); (S[l] = S[l] || []).push(L.recall(t - v.l, v.s)); if (v.n >= 2 || v.f >= 8.5) { hard[x.id] = (hard[x.id] || 0) + 1; hn++; } }
      m.les.forEach(function (l) { if (!st.done[l.i]) return; var s = S[l.i], a = s && s.length >= 3 ? s.reduce(function (p, q) { return p + q; }, 0) / s.length : 1, d = typeof st.done[l.i] === 'number' && st.done[l.i] > 1e4 ? t - st.done[l.i] : 0; if (a < .8) look.push([x, l, 'ước tính còn nhớ ' + Math.round(a * 100) + '%', a]); else if (d >= 30 && !(s && s.length)) look.push([x, l, 'học xong ' + d + ' ngày trước, chưa ôn thẻ nào', .8 + 10 / d]); });
    });
    weak.sort(function (a, b) { return a[2] / a[3] - b[2] / b[3]; }); look.sort(function (a, b) { return a[3] - b[3]; }); due.sort(function (a, b) { return b[1] - a[1]; });
    var nm = ['les', 'q', 'card', 'form'].reduce(function (s, k) { return s + Object.keys(M[k]).length; }, 0), nw = wr.reduce(function (s, a) { return s + a[1].length + a[2].length; }, 0), O = own().l.length;
    V.innerHTML = H.head('Ôn tập') +
      (nd ? '<a class="last hub-item" href="#/the"><span class="t"><small>Thẻ đến hạn hôm nay</small><b>Ôn ' + nd + ' thẻ</b><small>' + due.map(function (a) { return a[0].t + ' (' + a[1] + ')'; }).join(', ') + '</small></span>' + H.CH + '</a>' : H.empty('Không có thẻ đến hạn', 'Muốn học thêm thẻ mới, chọn môn ở phần Thẻ nhớ bên dưới.')) +
      '<div class="two"><div>' + (nw ? '<h2>Làm lại</h2><ul class="l">' + wr.map(function (a) { return H.row('#/on-tap/sai/' + a[0].id, a[0].t, [a[1].length ? a[1].length + ' bài tập sai' : '', a[2].length ? a[2].length + ' câu trắc nghiệm sai' : ''].filter(Boolean).join(', '), '', a[0]); }).join('') + '</ul>' : '') +
      (weak.length ? '<h2>Chương yếu</h2><ul class="l">' + weak.slice(0, 8).map(function (a) { return H.row(H.url(a[0], first(a[0], a[1].i)), esc(a[1].t), a[0].t + ' · đúng ' + a[2] + '/' + a[3] + ' lần làm', H.pct(a[2], a[3]) + '%', a[0]); }).join('') + '</ul>' : '') +
      (look.length ? '<h2>Bài nên xem lại</h2><ul class="l">' + look.slice(0, 8).map(function (a) { return H.row(H.url(a[0], a[1].h), esc(a[1].t), a[0].t + ' · ' + a[2], '', a[0]); }).join('') + '</ul>' : '') +
      (!nw && !weak.length && !look.length ? '<h2>Chỗ còn yếu</h2><div class="b mu">Chưa có gì. Mục này lấy từ bài tập, trắc nghiệm và thẻ bạn đã làm; chương chỉ hiện khi đã làm từ 5 lần trở lên và đúng dưới 65%.</div>' : '') + '</div><div>' +
      '<h2>Thẻ nhớ</h2><ul class="l">' + H.row('#/the-moi/chon', 'Chọn thẻ theo môn, chương, loại', 'Gồm cả thẻ mới') + (hn ? H.row('#/the/hay-quen', 'Thẻ hay quên', 'Quên từ 2 lần hoặc rất khó', hn) : '') + (Object.keys(M.card).length ? H.row('#/the/yeu-thich', 'Thẻ yêu thích', '', Object.keys(M.card).length) : '') + H.row('#/the-moi', 'Thẻ tự tạo', O ? 'Xem, sửa, thêm thẻ' : 'Tự viết thẻ cho riêng bạn', O || '') + '</ul>' +
      '<h2>Đã lưu</h2><ul class="l">' + H.row('#/on-tap/danh-dau', 'Mục đã đánh dấu', 'Bài học, câu hỏi, công thức', nm || '') + H.row('#/on-tap/danh-dau?m=note', 'Ghi chú và đoạn đã tô', '', Object.keys(K.notes().n).length + Object.keys(K.notes().h).length || '') + '</ul></div></div>';
  }
  function first(x, c) { var l = H.M[x.id].les.filter(function (l) { return l.c === c; })[0]; return l && l.h; }
  function wrong(V, id, wr) {
    var A = id ? wr.filter(function (a) { return a[0].id === id; }) : wr;
    V.innerHTML = H.head(id && K.BY[id] ? 'Cần làm lại · ' + K.BY[id].i : 'Cần làm lại', '', id ? '<a class="sb sm" href="#/on-tap/sai">Mọi môn</a>' : '') + (!A.length ? H.empty('Không còn bài nào sai', 'Bài bạn đánh dấu chưa đúng trong môn sẽ hiện ở đây.') : A.map(function (a) {
      var x = a[0], m = H.M[x.id], nm = {}; m.les.forEach(function (l) { nm[l.i] = l.t; });
      return (id ? '' : '<h2>' + x.t + '</h2>') + (a[2].length ? '<ul class="l" style="margin-bottom:12px">' + H.row('#/thi/' + x.id + '/sai', 'Làm lại ' + a[2].length + ' câu trắc nghiệm', 'Có lời giải sau từng câu', '', x) + '</ul>' : '') + (a[1].length ? '<ul class="l">' + a[1].map(function (e) { return H.row(H.url(x, e.h), esc(e.t), esc(nm[e.l] || ''), ''); }).join('') + '</ul>' : '');
    }).join(''));
  }
  function marked(V) {
    var M = K.marks(), o = K.notes(), q = H.route().q.m === 'note';
    function split(k) { var i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; }
    if (q) {
      var ks = Object.keys(o.n).concat(Object.keys(o.h).filter(function (k) { return !o.n[k]; }));
      V.innerHTML = H.head('Ghi chú') + (ks.length ? ks.map(function (k) { var s = split(k), x = K.BY[s[0]], l = x && H.M[x.id].les.filter(function (l) { return l.i === s[1]; })[0]; if (!l) return ''; return '<div class="b" style="margin-bottom:12px"><div class="h2" style="margin-bottom:6px"><b>' + esc(l.t) + '</b><a href="' + H.url(x, l.h) + '">Mở bài</a></div><p class="mu">' + x.t + '</p>' + (o.n[k] ? '<p style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(o.n[k].t) + '</p>' : '') + (o.h[k] || []).map(function (h) { return '<p><mark style="background:rgba(255,204,0,.42);color:inherit">' + esc(h.q) + '</mark></p>'; }).join('') + '</div>'; }).join('') : H.empty('Chưa có ghi chú', 'Trong bài học, bấm biểu tượng Công cụ đọc ở góc trên để viết ghi chú, hoặc bôi chọn một đoạn để tô đậm.')); return;
    }
    var need = {}; ['q', 'card', 'form'].forEach(function (k) { Object.keys(M[k]).forEach(function (i) { if (K.BY[split(i)[0]]) need[split(i)[0]] = 1; }); });
    return data(Object.keys(need)).then(function (D) {
      var les = Object.keys(M.les).map(function (k) { var s = split(k), x = K.BY[s[0]], l = x && H.M[x.id].les.filter(function (l) { return l.i === s[1]; })[0]; return l ? H.row(H.url(x, l.h), esc(l.t), x.t, '', x) : ''; }).join('');
      var qs = {}; Object.keys(M.q).forEach(function (k) { var s = split(k); (qs[s[0]] = qs[s[0]] || []).push(s[1]); });
      var fs = Object.keys(M.form).map(function (k) { var s = split(k), d = D[s[0]], f = d && d.form[+s[1]]; return f ? '<div class="b" style="margin-bottom:12px"><div class="h2"><b class="ht">' + f.n + '</b>' + H.star('form', k, 'công thức') + '</div><div class="ht fx">' + f.f + '</div><p class="mu">' + K.BY[s[0]].t + '</p></div>' : ''; }).join('');
      V.innerHTML = H.head('Đã đánh dấu') + (les ? '<h2>Bài học</h2><ul class="l">' + les + '</ul>' : '') + (Object.keys(qs).length ? '<h2>Câu hỏi</h2><ul class="l">' + Object.keys(qs).map(function (c) { return H.row('#/thi/' + c + '/luu', qs[c].length + ' câu ' + K.BY[c].t, 'Làm lại các câu đã lưu', '', K.BY[c]); }).join('') + '</ul>' : '') + (Object.keys(M.card).length ? '<h2>Thẻ</h2><ul class="l">' + H.row('#/the/yeu-thich', 'Ôn ' + Object.keys(M.card).length + ' thẻ yêu thích') + '</ul>' : '') + (fs ? '<h2>Công thức</h2>' + fs : '') + (!les && !fs && !Object.keys(qs).length && !Object.keys(M.card).length ? H.empty('Chưa đánh dấu gì', 'Bấm dấu sao ở câu hỏi, thẻ, công thức, hoặc Đánh dấu bài này trong Công cụ đọc.') : ''); return math(V);
    });
  }
  function math(V) { return H.math(V); }

  /* ---- chọn thẻ ---- */
  var PK = { c: '', ch: '', k: '', s: '' };
  function choose(V) {
    if (!PK.c) PK.c = (K.MON.filter(function (x) { return x.f === K.get('hub_last'); })[0] || K.MON[0]).id;
    return H.get(PK.c).then(function (d) {
      var x = K.BY[PK.c], A = cards(x, d), m = H.M[x.id], ks = Object.keys(KN).filter(function (k) { return A.some(function (c) { return c.k === k; }); }), fav = K.marks().card, B = A.filter(function (c) { return (!PK.ch || c.c === PK.ch) && (!PK.k || (PK.k === 'own' ? c.own : c.k === PK.k)) && (!PK.s || (PK.s === 'due' ? isDue(c) : PK.s === 'new' ? !c.v : PK.s === 'fav' ? fav[x.id + ':' + c.id] : c.v)); });
      V.innerHTML = H.head('Chọn thẻ') + '<div class="b"><div class="row f"><label class="fl"><span>Môn</span><select class="in" data-p="c">' + H.opts(K.MON.map(function (x) { return [x.id, x.t]; }), PK.c) + '</select></label><label class="fl"><span>Chương</span><select class="in" data-p="ch">' + H.opts([['', 'Tất cả']].concat(m.ch.map(function (c) { return [c.i, txt(c.t)]; })), PK.ch) + '</select></label>' + (ks.length || owned(x).length ? '<label class="fl"><span>Loại</span><select class="in" data-p="k">' + H.opts([['', 'Tất cả']].concat(ks.map(function (k) { return [k, KN[k]]; }), owned(x).length ? [['own', 'Thẻ tự tạo']] : []), PK.k) + '</select></label>' : '') + '<label class="fl"><span>Tình trạng</span><select class="in" data-p="s">' + H.opts([['', 'Tất cả'], ['due', 'Đến hạn'], ['new', 'Chưa học'], ['old', 'Đã học'], ['fav', 'Yêu thích']], PK.s) + '</select></label></div>' +
        '<button type="button" class="ok w" id="go"' + (B.length ? '' : ' disabled') + '>' + (B.length ? 'Ôn ' + Math.min(N, B.length) + ' thẻ' : 'Không có thẻ nào khớp') + '</button><p class="mu" style="margin-top:10px">' + B.length + ' thẻ khớp, mỗi lượt tối đa ' + N + ' thẻ: đến hạn trước, rồi thẻ mới.</p></div>' +
        (B.length ? '<h2>Danh sách</h2><ul class="l">' + B.slice(0, 60).map(function (c) { return '<li><div class="r"><span class="t ht">' + c.f + '<small>' + (c.own ? 'Thẻ tự tạo' : c.v ? (isDue(c) ? 'Đến hạn' : 'Ôn lại ' + H.date(L.iso(L.due(c.kind, c.v)))) : 'Chưa học') + '</small></span></div>' + H.star('card', x.id + ':' + c.id, 'thẻ') + '</li>'; }).join('') + '</ul>' + (B.length > 60 ? '<p class="mu" style="margin-top:8px">Chỉ hiện 60 thẻ đầu. Lọc theo chương để xem thêm.</p>' : '') : '');
      V.onchange = function (e) { var k = e.target.dataset.p; if (!k) return; PK[k] = e.target.value; if (k === 'c') PK.ch = PK.k = ''; var y = scrollY; choose(V).then(function () { scrollTo(0, y); var s = V.querySelector('[data-p="' + k + '"]'); if (s) s.focus({ preventScroll: true }); }); };
      V.querySelector('#go').onclick = function () { V.onchange = null; pend = order(B); location.hash = '#/the/chon'; }; return math(V);
    });
  }
  function txt(h) { var e = document.createElement('div'); e.innerHTML = h; return e.textContent.replace(/\$/g, ''); }
  function order(B) { var d = mix(B.filter(isDue)), n = B.filter(function (c) { return !c.v; }), o = mix(B.filter(function (c) { return c.v && !isDue(c); })); return d.concat(n, o).slice(0, N); }

  /* ---- phiên ôn ---- */
  var pend = null;
  function session(V, r, off) {
    var w = r.a[0] || '', go; if (w === 'chon') { if (!pend) { location.replace('#/the-moi/chon'); return; } go = Promise.resolve(pend); pend = null; }
    else {
      var ids = K.MON.filter(function (x) { return w === x.id || (w === '' && (K.dueIds(x).length)) || (w === 'yeu-thich' && Object.keys(K.marks().card).some(function (k) { return k.indexOf(x.id + ':') === 0; })) || (w === 'hay-quen' && Object.keys(K.state(x).srs).length) || own().l.some(function (c) { return c.c === x.id; }); });
      go = data(ids.map(function (x) { return x.id; })).then(function (D) { var A = []; ids.forEach(function (x) { A = A.concat(cards(x, D[x.id])); }); var F = K.marks().card;
        if (w === 'yeu-thich') return mix(A.filter(function (c) { return F[c.x.id + ':' + c.id]; })).slice(0, 40); if (w === 'hay-quen') return A.filter(function (c) { var v = c.v && L.mem(c.kind, c.v); return v && (v.n >= 2 || v.f >= 8.5); }).slice(0, 40);
        if (K.BY[w]) { var d = A.filter(function (c) { return c.x.id === w; }), q = mix(d.filter(isDue)); return q.length >= 10 ? q.slice(0, 30) : q.concat(d.filter(function (c) { return !c.v && (K.state(c.x).done[c.l] || c.own); })).slice(0, N); } return mix(A.filter(isDue)).slice(0, 40); });
    }
    return go.then(function (Q) { run(V, Q, off, w); });
  }
  function run(V, Q, off, w) {
    var tot = Q.length, ok = 0, first = {}, kn = 0, miss = [], on = false, busy = false, t0 = Date.now(), at = 0;
    if (!tot) { V.innerHTML = H.head('Ôn thẻ') + H.empty('Không có thẻ nào cần ôn', K.BY[w] ? 'Thẻ mới mở ra khi bạn học xong bài. Cũng có thể tự chọn thẻ.' : 'Thẻ đến hạn đã ôn hết.', '<a class="ok sm" href="#/the-moi/chon">Chọn thẻ khác</a>'); return; }
    off(function () { document.removeEventListener('keydown', key); stop(); }); document.addEventListener('keydown', key);
    function stop() { var s = Math.min((Date.now() - t0) / 1e3, tot * 90); if (at && s > 5) { var c = (Q[0] || miss[0] || last || {}).x; if (c) K.time(c.id, s); K.MON.forEach(K.track); at = 0; } }
    var last = null; card();
    function card() {
      on = false; if (!Q.length) return end(); var c = last = Q[0], P = window.LICH.plan(c.kind, c.v, c.x.id), l = H.M && c.l && H.M[c.x.id].les.filter(function (l) { return l.i === c.l; })[0];
      V.innerHTML = '<h1 class="sr">Ôn thẻ</h1><div class="tb"><a class="ib" href="#/on-tap" aria-label="Dừng ôn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a><span class="p" style="flex:1;margin:0" role="progressbar" aria-label="Tiến độ lượt ôn" aria-valuemin="0" aria-valuemax="' + tot + '" aria-valuenow="' + ok + '"><i style="width:' + H.pct(ok, tot) + '%"></i></span><span class="v">' + ok + '/' + tot + '</span>' + H.star('card', c.x.id + ':' + c.id, 'thẻ này') + '</div>' +
        '<div class="fc"><div class="fi"><div class="fa"><small>' + c.x.t + (c.k ? ' · ' + KN[c.k] : c.own ? ' · Thẻ tự tạo' : '') + '</small><div class="ht">' + c.f + '</div><small>Tự trả lời rồi chạm để lật</small></div><div class="fa fb" aria-hidden="true" inert><small>Đáp án</small><div><div class="ht">' + c.b + '</div>' + (c.w ? '<div class="ht mu" style="font-size:16px;margin-top:14px;text-align:left"><b>Vì sao:</b> ' + c.w + '</div>' : '') + '</div>' + (l ? '<small><a href="' + H.url(c.x, l.h) + '" style="color:var(--acc);display:inline-block;padding:10px 0">Đọc lại: ' + esc(l.t) + '</a></small>' : '<small></small>') + '</div></div></div>' +
        '<div id="ac"><button type="button" class="ok w" style="margin-top:14px" data-fl>Lật thẻ</button></div>';
      c.P = P; H.math(V.querySelector('.fc')).then(function () {}); drag(V.querySelector('.fc'));
    }
    function flip() {
      var e = V.querySelector('.fc'), f = V.querySelectorAll('.fa'); if (!e) return; on = !on; e.classList.toggle('on', on); f[0].inert = on; f[1].inert = !on; f[0].setAttribute('aria-hidden', on); f[1].setAttribute('aria-hidden', !on);
      if (on && V.querySelector('[data-fl]')) { var c = Q[0]; V.querySelector('#ac').innerHTML = '<div class="g4">' + ['Quên', 'Khó', 'Nhớ', 'Dễ'].map(function (t, g) { return '<button type="button" data-g="' + g + '">' + t + '<small>' + c.P[g].t + '</small></button>'; }).join('') + '</div>'; }
    }
    function grade(g) {
      if (!on || busy) return; var c = Q.shift(); at = 1;
      if (c.own) { var o = own(); c.v = o.s[c.id] = c.P[g].v; saveOwn(o); } else c.v = K.gradeCard(c.x, c.id, g).v;
      if (!first[c.id]) { first[c.id] = 1; if (g) kn++; else miss.push(c); } if (g) ok++; else Q.splice(Math.min(3, Q.length), 0, c);
      var e = V.querySelector('.fc'), RM = matchMedia('(prefers-reduced-motion:reduce)').matches; if (RM) return card(); busy = true; e.animate([{ transform: getComputedStyle(e).transform, opacity: 1 }, { transform: 'translateX(' + (g ? 60 : -60) + 'px)', opacity: 0 }], { duration: 130, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { busy = false; card(); V.querySelector('.fc') && V.querySelector('.fc').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 170, easing: 'ease-out' }); };
    }
    function end() {
      stop(); var ls = {}; miss.forEach(function (c) { if (c.l) ls[c.x.id + '|' + c.l] = c; });
      V.innerHTML = H.head('Xong lượt ôn') + '<div class="kp" style="grid-template-columns:repeat(3,1fr)"><div><b>' + tot + '</b><span>thẻ</span></div><div><b>' + H.pct(kn, tot) + '%</b><span>nhớ ngay lần đầu</span></div><div style="box-shadow:inset .5px 0 0 var(--sep)"><b>' + miss.length + '</b><span>thẻ quên</span></div></div>' + (Object.keys(ls).length ? '<h2>Nên đọc lại</h2><ul class="l">' + Object.keys(ls).map(function (k) { var c = ls[k], l = H.M[c.x.id].les.filter(function (l) { return l.i === c.l; })[0]; return l ? H.row(H.url(c.x, l.h), esc(l.t), c.x.t, '', c.x) : ''; }).join('') + '</ul>' : '') + '<div class="row f" style="margin-top:16px"><a class="sb" href="#/on-tap">Về Ôn tập</a><button type="button" class="ok" data-ag>Ôn lượt nữa</button></div>'; scrollTo(0, 0);
      V.querySelector('[data-ag]').onclick = function () { location.hash = w === 'chon' ? '#/the-moi/chon' : '#/the/' + w; if (w !== 'chon') H.show(); };
    }
    V.onclick = function (e) { var b = e.target.closest('button,a'); if (b && b.dataset.g) return grade(+b.dataset.g); if (b && 'fl' in b.dataset) return flip(); if (!b && e.target.closest('.fc') && !V._mv) flip(); };
    function key(e) { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || !V.querySelector('.fc')) return; if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); flip(); } else if (on && /^[1-4]$/.test(e.key)) grade(e.key - 1); else if (on && e.key === 'ArrowLeft') grade(0); else if (on && e.key === 'ArrowRight') grade(2); }
    function drag(el) {
      var x0 = null, dx = 0, mv = false; el.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('a')) return; x0 = e.clientX; dx = 0; mv = false; });
      el.addEventListener('pointermove', function (e) { if (x0 === null) return; dx = e.clientX - x0; if (!mv && Math.abs(dx) > 8) { mv = V._mv = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} } if (mv) el.style.transform = 'translateX(' + (on ? dx : dx * .2) + 'px) rotate(' + (on ? dx / 30 : 0) + 'deg)'; });
      function up(e) { if (x0 === null) return; x0 = null; if (mv && on && e.type === 'pointerup' && Math.abs(dx) > 90) grade(dx > 0 ? 2 : 0); else el.style.transform = ''; setTimeout(function () { V._mv = false; }, 0); } el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
  }

  /* ---- thẻ tự tạo ---- */
  function mine(V) {
    var o = own(), by = {}; o.l.forEach(function (c) { (by[c.c] = by[c.c] || []).push(c); });
    V.innerHTML = H.head('Thẻ tự tạo', '', '<button type="button" class="ok sm" data-new>Thêm thẻ</button>') + (o.l.length ? K.MON.filter(function (x) { return by[x.id]; }).map(function (x) { return '<div class="h2"><h2>' + x.t + '</h2><a href="#/the/' + x.id + '">Ôn</a></div><ul class="l">' + by[x.id].map(function (c) { return '<li><button type="button" class="r" data-ed="' + esc(c.id) + '"><span class="t">' + esc(c.f) + '<small>' + esc(c.b) + '</small></span><span class="go">Sửa</span></button></li>'; }).join('') + '</ul>'; }).join('') : H.empty('Chưa có thẻ nào', 'Viết câu hỏi bằng lời của bạn, mỗi thẻ một ý. Công thức viết trong dấu $, ví dụ $\\int x\\,dx$.'));
    V.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if ('new' in b.dataset) edit(V); else if (b.dataset.ed) edit(V, o.l.filter(function (c) { return c.id === b.dataset.ed; })[0]); }; return H.math(V);
  }
  function edit(V, c) {
    var last = (K.MON.filter(function (x) { return x.f === K.get('hub_last'); })[0] || K.MON[0]).id;
    var d = H.sheet('<h2>' + (c ? 'Sửa thẻ' : 'Thẻ mới') + '</h2><label class="fl"><span>Môn</span><select class="in" id="c-c">' + H.opts(K.MON.map(function (x) { return [x.id, x.t]; }), c ? c.c : last) + '</select></label><label class="fl"><span>Mặt trước: câu hỏi</span><textarea class="in" id="c-f" maxlength="1000"></textarea></label><label class="fl"><span>Mặt sau: đáp án</span><textarea class="in" id="c-b" maxlength="2000"></textarea></label><div class="b" id="c-p" hidden></div><p class="mu" id="c-m" role="status"></p><div class="row f">' + (c ? '<button type="button" class="sb dg" data-del>Xóa</button>' : '<button type="button" class="sb" data-x>Thôi</button>') + '<button type="button" class="ok" data-sv>Lưu</button></div>', function (e, d) {
      var b = e.target.closest('button'); if (!b) return; var o = own();
      if ('sv' in b.dataset) { var f = d.querySelector('#c-f').value.trim(), k = d.querySelector('#c-b').value.trim(); if (!f || !k) { d.querySelector('#c-m').textContent = 'Cần viết cả hai mặt thẻ.'; return; } var n = { id: c ? c.id : 'my' + Date.now().toString(36), c: d.querySelector('#c-c').value, f: f, b: k, t: Date.now() }; if (c) o.l = o.l.map(function (x) { return x.id === c.id ? n : x; }); else o.l.push(n); if (saveOwn(o)) { d.close(); mine(V); H.toast('Đã lưu thẻ.'); } }
      else if ('del' in b.dataset) { d.close(); H.sure('Xóa thẻ này?', 'Lịch ôn của thẻ cũng bị xóa.', 'Xóa', function () { var o = own(); o.l = o.l.filter(function (x) { return x.id !== c.id; }); delete o.s[c.id]; saveOwn(o); mine(V); }, 1); }
    });
    if (c) { d.querySelector('#c-f').value = c.f; d.querySelector('#c-b').value = c.b; } var tm; function pv() { clearTimeout(tm); tm = setTimeout(function () { var p = d.querySelector('#c-p'), t = d.querySelector('#c-f').value + d.querySelector('#c-b').value; p.hidden = !/\$[^$]+\$/.test(t); if (!p.hidden) { p.innerHTML = '<small class="mu">Xem trước</small><div class="ht">' + esc(d.querySelector('#c-f').value).replace(/\n/g, '<br>') + '<hr style="border:0;border-top:1px solid var(--sep)">' + esc(d.querySelector('#c-b').value).replace(/\n/g, '<br>') + '</div>'; H.math(p); } }, 300); } d.addEventListener('input', pv); pv();
  }
  return { open: function (r, V, off) { off(function () { V.onclick = V.onchange = null; }); return H.muc().then(function () { if (r.p === 'on-tap') return page(V, r); if (r.p === 'the-moi') return r.a[0] === 'chon' ? choose(V) : mine(V); var c = []; off(function () { c.forEach(function (f) { f(); }); V.onclick = null; }); return session(V, r, function (f) { c.push(f); }); }); }, data: data };
})();
