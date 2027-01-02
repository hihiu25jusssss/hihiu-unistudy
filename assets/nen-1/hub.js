/* Trang chung: khung, điều hướng (#/...), Trang chủ, Môn học. Các mục khác nằm trong hub-*.js, chỉ tải khi mở. */
window.HUB = (function () {
  'use strict';
  var K = KHO, L = LICH, D = document, V = D.getElementById('v'), R = {}, cache = {}, H = {}, leave = null;
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function N(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function get(u) { return cache[u] || (cache[u] = fetch('assets/data-1/' + u + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete cache[u]; throw e; })); }
  function muc() { return get('muc').then(function (m) { H.M = m; return m; }); }
  function script(u) { return cache['js' + u] || (cache['js' + u] = new Promise(function (ok, no) { var s = D.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { delete cache['js' + u]; s.remove(); no(); }; D.head.appendChild(s); })); }
  function css(u) { return cache['c' + u] || (cache['c' + u] = new Promise(function (ok) { var s = D.createElement('link'); s.rel = 'stylesheet'; s.href = u; s.onload = s.onerror = ok; D.head.appendChild(s); })); }

  /* công thức: chỉ tải KaTeX khi vùng hiển thị có công thức; render xong mới hiện để không thấy mã LaTeX thô */
  var MAC = { '\\vv': '\\overrightarrow{#1}', '\\dd': '\\mathrm{d}', '\\e': '\\mathrm{e}', '\\u': '\\,\\mathrm{#1}', '\\ex': '\\vec{e}_x', '\\ey': '\\vec{e}_y', '\\ez': '\\vec{e}_z', '\\er': '\\vec{e}_r', '\\et': '\\vec{e}_\\theta', '\\ep': '\\vec{e}_\\varphi', '\\grad': '\\overrightarrow{\\mathrm{grad}}\\,', '\\rot': '\\overrightarrow{\\mathrm{rot}}\\,', '\\div': '\\mathrm{div}\\,', '\\der': '\\frac{\\mathrm{d}#1}{\\mathrm{d}#2}', '\\pd': '\\frac{\\partial #1}{\\partial #2}' };
  H.mathErr = [];
  function math(el, phys) {
    var need = /\$/.test(el.textContent) || $('.m', el); if (!need) { cuon(el); return Promise.resolve(); }
    el.style.visibility = 'hidden';
    return Promise.all([css('assets/katex/katex.min.css'), script('assets/katex/katex.min.js')]).then(function () {
      $$('.m', el).forEach(function (e) { if (e.dataset.k || e.closest('.katex')) return; var s = e.textContent; e.dataset.k = 1; e.dataset.tex = s; kt(s, e, e.classList.contains('d'), true); });
      var w = D.createTreeWalker(el, 4), a = [], n; while ((n = w.nextNode())) if (n.data.indexOf('$') >= 0 && !n.parentElement.closest('.katex,textarea,code,script')) a.push(n);
      a.forEach(function (n) {
        var f = D.createDocumentFragment(), s = n.data, re = /\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$\\])+?)\$/g, i = 0, m;
        while ((m = re.exec(s))) { f.append(s.slice(i, m.index)); var e = D.createElement('span'); e.dataset.tex = m[1] || m[2]; kt(m[1] || m[2], e, !!m[1], false); f.append(e); i = re.lastIndex; }
        f.append(s.slice(i)); n.replaceWith(f);
      });
    }).catch(function () {}).then(function () { el.style.visibility = ''; cuon(el); });
  }
  /* vùng cuộn ngang phải tới được bằng bàn phím */
  function cuon(el) { $$('.fx,.sol', el).forEach(function (e) { if (e.scrollWidth > e.clientWidth + 1) e.tabIndex = 0; }); }
  function kt(s, e, d, phys) { try { katex.render(s.replace(/\\,'/g, "\\,{}'"), e, { displayMode: d, throwOnError: true, strict: false, trust: false, macros: phys ? Object.assign({}, MAC) : {} }); } catch (x) { H.mathErr.push(s + ' → ' + x.message); e.textContent = s; } }

  /* mảnh giao diện dùng lại */
  var CH = '<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg>', STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z"/></svg>', TICK = '<span class="ck" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.500l3.500 3.500L13 4.500"/></svg></span>';
  function ic(x) { return '<span class="i" style="--k:' + x.b + '" aria-hidden="true">' + x.i + '</span>'; }
  function star(kind, id, name) { var on = !!K.marks()[kind][id]; return '<button type="button" class="ib" data-star="' + kind + '|' + esc(id) + '" aria-pressed="' + on + '" aria-label="Yêu thích: ' + esc(name) + '">' + STAR + '</button>'; }
  function row(h, t, s, v, x) { return '<li><a class="r" href="' + esc(h) + '">' + (x ? ic(x) : '') + '<span class="t">' + t + (s ? '<small>' + s + '</small>' : '') + '</span>' + (v ? '<span class="v">' + v + '</span>' : '') + CH + '</a></li>'; }
  function empty(t, s, b) { return '<div class="em"><b>' + t + '</b>' + (s || '') + (b ? '<div class="row">' + b + '</div>' : '') + '</div>'; }
  function dur(s) { var m = Math.round(s / 60); return m < 60 ? m + ' phút' : (m / 60 | 0) + ' giờ' + (m % 60 ? ' ' + m % 60 + ' phút' : ''); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function date(iso, long) { var d = new Date(iso + 'T12:00:00'); return long ? d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' }) : ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function head(t, s, b) { return '<header class="hd hub-item"><h1>' + (s ? '<small>' + s + '</small>' : '') + t + '</h1>' + (b || '') + '</header>'; }
  function opts(a, v) { return a.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function seg(name, a, v) { return '<div class="sg" role="group" data-seg="' + name + '">' + a.map(function (o) { return '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(v)) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function url(x, h) { return x.f + (h ? '#' + h : ''); }
  var TO = 0; function toast(t, b, f) { var e = $('#to'); if (e) e.remove(); e = D.createElement('div'); e.id = 'to'; e.setAttribute('role', 'status'); e.innerHTML = '<span>' + esc(t) + '</span>' + (b ? '<button type="button">' + esc(b) + '</button>' : ''); if (b) e.lastChild.onclick = function () { e.remove(); f(); }; D.body.appendChild(e); clearTimeout(TO); TO = setTimeout(function () { e.remove(); }, b ? 12000 : 3000); }
  function sheet(html, f) { var d = D.createElement('dialog'); d.innerHTML = '<div>' + html + '</div>'; D.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) d.close(); else if (f) f(e, d); }); d.addEventListener('close', function () { d.remove(); }); d.showModal(); return d; }
  function sure(t, s, y, f, bad) { var d = sheet('<h2>' + esc(t) + '</h2><p>' + esc(s) + '</p><div class="row f"><button type="button" class="sb" data-x>Thôi</button><button type="button" class="ok" ' + (bad ? 'style="background:#c4001a"' : '') + ' data-y>' + esc(y) + '</button></div>', function (e) { if (e.target.closest('[data-y]')) { d.close(); f(); } }); }

  /* ---- kế hoạch: ngày thi dùng ở nhiều nơi ---- */
  function plan() { var p = K.read('hub_plan_v1') || {}; p.cfg = p.cfg || {}; p.cfg.c = p.cfg.c || {}; return p; }
  function exams() { var p = plan(), t = K.today(); return K.MON.map(function (x) { return [x, (p.cfg.c[x.id] || {}).exam]; }).filter(function (a) { return a[1] && a[1] >= t; }).sort(function (a, b) { return a[1] < b[1] ? -1 : 1; }); }
  function left(iso) { return L.num(iso) - L.day(); }
  function inDays(n) { return n === 0 ? 'hôm nay' : n === 1 ? 'ngày mai' : 'còn ' + n + ' ngày'; }

  /* bài tập đang sai của một môn, kèm link */
  function wrongEx(x, st, m) { return m[x.id].ex.filter(function (e) { return st.ex[e.i] === 0; }); }

  /* ---- Trang chủ ---- */
  function noPlan() { return empty('Chưa có kế hoạch', 'Chọn môn, ngày thi và số phút mỗi ngày. Trang sẽ chia việc từng ngày từ phần bạn chưa học.', '<a class="ok sm" href="#/ke-hoach/thiet-lap">Lập kế hoạch</a>'); }
  function home() {
    var P = K.pos(), T = K.today(), ids = Object.keys(P).filter(function (i) { return K.BY[i]; }).sort(function (a, b) { return P[b].at - P[a].at; }), S = {}, n = 0, tot = 0, ok = 0, due = [], wr = [], nd = 0, nw = 0;
    K.MON.forEach(function (x) { K.track(x); var s = S[x.id] = K.state(x), d = K.doneN(x, s), q = K.dueIds(x, s).length, w = 0; x.dn = d; n += d; tot += x.n; for (var i in s.ex) s.ex[i] ? ok++ : w++; w += K.wrongQ(x, s).length; if (q) { due.push([x, q]); nd += q; } if (w) { wr.push([x, w]); nw += w; } });
    var old = K.BY[ids[0]] ? null : K.MON.filter(function (x) { return x.f === K.get('hub_last'); })[0], c = '';
    if (ids[0]) { var x = K.BY[ids[0]], p = P[ids[0]]; c = '<a class="last hub-item" data-go="' + x.id + '" href="' + x.f + esc(p.h) + '">' + '<span class="t"><small>Học tiếp · ' + x.t + '</small><b>' + esc(p.t) + '</b>' + (p.y > 3 ? '<small>Đã đọc tới ' + p.y + '%</small>' : '') + '</span>' + CH + '</a>'; }
    else if (old) c = '<a class="last hub-item" href="' + old.f + '"><span class="t"><small>Học tiếp, đã xong ' + old.dn + '/' + old.n + ' bài</small><b>' + old.t + '</b></span>' + CH + '</a>';
    else c = '<a class="last hub-item" href="#/mon"><span class="t"><small>Chưa có bài nào đang học</small><b>Chọn môn để bắt đầu</b></span>' + CH + '</a>';
    var st = K.streak(), sec = K.secs(), day = K.log().d[T] || {}, E = exams().slice(0, 4), F = K.marks().mon, fav = K.MON.filter(function (x) { return F[x.id]; }), rec = ids.map(function (i) { return K.BY[i]; }).filter(function (x) { return fav.indexOf(x) < 0; }), mine = fav.concat(rec, K.MON.filter(function (x) { return x.dn && fav.indexOf(x) < 0 && rec.indexOf(x) < 0; })).slice(0, 4);
    V.innerHTML = head('Hôm nay', date(T, 1)) + c +
      '<h2 class="sr">Tổng quan</h2><div class="kp hub-item" style="margin-top:12px"><div><b>' + n + '<small>/' + tot + '</small></b><span>bài đã xong, ' + pct(n, tot) + '%</span></div><div><b>' + ok + '</b><span>bài tập đúng</span></div><div><b>' + (sec >= 3600 ? (sec / 3600).toFixed(1).replace('.', ',') + '<small> giờ</small>' : Math.round(sec / 60) + '<small> phút</small>') + '</b><span>đã học</span></div><div><b>' + st + '<small> ngày</small></b><span>' + (st ? 'học liên tục' : 'chuỗi ngày học') + '</span></div></div>' +
      '<div class="two"><div><div class="h2"><h2>Nhiệm vụ hôm nay</h2><a href="#/ke-hoach">Kế hoạch</a></div><div id="td">' + (plan().days ? '<div class="sk">Đang mở kế hoạch…</div>' : noPlan()) + '</div></div>' +
      '<div><div class="h2"><h2>Cần ôn</h2><a href="#/on-tap">Ôn tập</a></div>' + (nd || nw ? '<ul class="l">' + (nd ? row('#/the', 'Thẻ đến hạn', due.slice(0, 3).map(function (a) { return a[0].t + ' (' + a[1] + ')'; }).join(', ') + (due.length > 3 ? '…' : ''), nd) : '') + (nw ? row('#/on-tap/sai', 'Bài đang làm sai', wr.slice(0, 3).map(function (a) { return a[0].t + ' (' + a[1] + ')'; }).join(', ') + (wr.length > 3 ? '…' : ''), nw) : '') + '</ul>' : '<div class="b mu">Hôm nay không có thẻ đến hạn và không có bài nào đang sai.</div>') +
      '<div class="h2"><h2>Lịch thi</h2><a href="#/ke-hoach/thiet-lap">' + (E.length ? 'Sửa' : 'Đặt ngày thi') + '</a></div>' + (E.length ? '<ul class="l">' + E.map(function (a) { return row('#/ke-hoach', a[0].t, date(a[1], 1), inDays(left(a[1])), a[0]); }).join('') + '</ul>' : '<div class="b mu">Chưa có ngày thi nào. Đặt ngày thi để trang chia lịch học giúp bạn.</div>') + '</div></div>' +
      (mine.length ? '<div class="h2"><h2>' + (fav.length ? 'Yêu thích và gần đây' : 'Học gần đây') + '</h2><a href="#/mon">Tất cả môn</a></div><ul class="grid">' + mine.map(card).join('') + '</ul>' : '<h2>Môn học</h2><ul class="grid">' + K.MON.map(card).join('') + '</ul>') + '<div id="inst" class="np"></div>';
    instRow();
    Promise.all([muc(), part('kh')]).then(function () { if (route().p === '' && $('#td')) HUB.kh.today($('#td')); }, function () { var t = $('#td'); if (t) t.innerHTML = '<div class="b mu">Chưa tải được kế hoạch. Kiểm tra mạng rồi mở lại trang.</div>'; });
  }
  function card(x) { var n = x.dn = K.doneN(x), e = (plan().cfg.c[x.id] || {}).exam, d = e ? left(e) : -1; return '<li class="hub-item st"><a class="c" href="' + x.f + '">' + ic(x) + '<span class="m"><b>' + x.t + '</b><small><span>' + x.c + (d >= 0 ? ' · thi ' + inDays(d) : '') + '</span><span>' + n + '/' + x.n + ' bài</span></small><span class="p" aria-hidden="true"><i style="width:' + n / x.n * 100 + '%"></i></span></span></a>' + star('mon', x.id, x.t) + '</li>'; }

  /* ---- Môn học ---- */
  var F = { g: '', s: '', o: '' }; try { F = Object.assign(F, JSON.parse(sessionStorage.getItem('hub_f') || '{}')); } catch (e) {}
  function mon() {
    var G = ['Toán', 'Vật lí', 'Tin học', 'Lý luận chính trị', 'Chuyên ngành'], P = plan().cfg.c, M = K.marks().mon;
    var A = K.MON.filter(function (x) { var n = x.dn = K.doneN(x); return (!F.g || x.g === F.g) && (!F.s || (F.s === 'yeu' ? M[x.id] : F.s === 'moi' ? n === 0 : F.s === 'xong' ? n === x.n : n > 0 && n < x.n)); });
    function chips(k, a) { return '<div class="ch" role="group" aria-label="' + (k === 'g' ? 'Nhóm môn' : 'Tình trạng') + '">' + a.map(function (o) { return '<button type="button" data-f="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (F[k] === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
    if (F.o === 'td') A.sort(function (a, b) { return b.dn / b.n - a.dn / a.n; }); if (F.o === 'ut') A.sort(function (a, b) { var p = P[a.id] || {}, q = P[b.id] || {}; return (p.exam || '9') < (q.exam || '9') ? -1 : (p.exam || '9') > (q.exam || '9') ? 1 : (q.pri || 0) - (p.pri || 0); });
    V.innerHTML = head('Môn học') + chips('g', [['', 'Tất cả']].concat(G.map(function (g) { return [g, g === 'Lý luận chính trị' ? 'Lý luận' : g]; }))) + chips('s', [['', 'Mọi tình trạng'], ['dang', 'Đang học'], ['moi', 'Chưa học'], ['xong', 'Đã xong'], ['yeu', 'Yêu thích']]) +
      '<label class="fl" style="max-width:340px"><span>Sắp xếp</span><select class="in" id="so">' + opts([['', 'Theo nhóm kiến thức'], ['ut', 'Ưu tiên: thi sớm trước'], ['td', 'Tiến độ: nhiều trước']], F.o) + '</select></label>' +
      (!A.length ? empty('Không có môn nào khớp', 'Đổi bộ lọc để xem các môn khác.', '<button type="button" class="sb sm" data-f="x">Bỏ lọc</button>') : F.o ? '<ul class="grid">' + A.map(card).join('') + '</ul>' : G.map(function (g) { var a = A.filter(function (x) { return x.g === g; }); return a.length ? '<h2>' + g + '</h2><ul class="grid">' + a.map(card).join('') + '</ul>' : ''; }).join(''));
  }
  function setF(k, v) { if (k === 'x') F = { g: '', s: '', o: F.o }; else F[k] = v; try { sessionStorage.setItem('hub_f', JSON.stringify(F)); } catch (e) {} mon(); var b = $('[data-f="' + k + '"][data-v="' + v + '"]'); if (b) b.focus({ preventScroll: true }); }

  /* ---- định tuyến ---- */
  var PART = { 'ke-hoach': 'kh', 'luyen-thi': 'thi', thi: 'thi', 'ket-qua': 'thi', 'on-tap': 'on', the: 'on', 'the-moi': 'on', 'tra-cuu': 'tc', 'thong-ke': 'tk', 'cai-dat': 'cd', 'mo-phong': 'tc' }, TAB = { thi: 'luyen-thi', 'ket-qua': 'luyen-thi', the: 'on-tap', 'the-moi': 'on-tap', 'mo-phong': 'tra-cuu' };
  function part(p) { return Promise.all([script('assets/nen-1/hub-' + p + '.js')].concat(p === 'thi' || p === 'on' ? [] : [])); }
  function route() { var h = location.hash.replace(/^#\/?/, ''), q = h.indexOf('?'), s = (q < 0 ? h : h.slice(0, q)).split('/'), o = {}; if (q >= 0) new URLSearchParams(h.slice(q + 1)).forEach(function (v, k) { o[k] = v; }); var a = s.slice(1).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); return { p: s[0], a: a, q: o }; }
  var pos = {}, prev = null, seq = 0;
  function show(back) {
    var r = route(), my = ++seq, k = location.hash; if (leave) { leave(); leave = null; } if (prev !== null && prev !== k) pos[prev] = pos._y || 0;
    var t = TAB[r.p] || r.p; $$('#nav [data-k]').forEach(function (a) { var on = a.dataset.k === t || (a.dataset.k === '+' && /^(luyen-thi|tra-cuu|thong-ke|cai-dat)$/.test(t)); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    D.body.classList.toggle('im', r.p === 'thi' || r.p === 'the');
    D.title = ({ mon: 'Môn học', 'ke-hoach': 'Kế hoạch học', 'luyen-thi': 'Luyện thi', 'on-tap': 'Ôn tập', 'tra-cuu': 'Tra cứu', 'thong-ke': 'Thống kê', 'cai-dat': 'Cài đặt' }[t] || '').replace(/(.)$/, '$1 · ') + 'Tài liệu học tập';
    V.classList.remove('in2'); var first = prev === null, go = function () { if (my !== seq) return; if (!first) { void V.offsetWidth; V.classList.add('in2'); if (!r.q.keep) V.focus({ preventScroll: true }); } scrollTo(0, back && pos[k] || 0); }; prev = k;
    if (!r.p) { home(); go(); } else if (r.p === 'mon') { mon(); go(); }
    else if (PART[r.p]) { var w = setTimeout(function () { if (my === seq) V.innerHTML = '<div class="sk" role="status">Đang mở…</div>'; }, 180); part(PART[r.p]).then(function () { if (my !== seq) return; return HUB[PART[r.p]].open(r, V, function (f) { leave = f; }); }).then(function () { clearTimeout(w); go(); }, function (e) { clearTimeout(w); if (my !== seq) return; H.err = e; V.innerHTML = head('Chưa mở được') + empty('Chưa tải được phần này', 'Kiểm tra mạng rồi thử lại. Các môn đã tải về vẫn mở được.', '<button type="button" class="ok sm" onclick="location.reload()">Thử lại</button>'); }); }
    else location.replace('#/');
  }
  var popd = false; addEventListener('popstate', function () { popd = true; }); addEventListener('hashchange', function () { show(popd); popd = false; });
  addEventListener('scroll', function () { pos._y = scrollY; }, { passive: true });
  function refresh() { var y = scrollY; seq++; var r = route(); if (!r.p) home(); else if (r.p === 'mon') mon(); scrollTo(0, y); }

  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-star]'); if (b) { var a = b.dataset.star.split('|'), on = K.mark(a[0], a.slice(1).join('|')); b.setAttribute('aria-pressed', on); toast(on ? 'Đã thêm vào yêu thích' : 'Đã bỏ khỏi yêu thích'); return; }
    b = e.target.closest('[data-f]'); if (b) return setF(b.dataset.f, b.dataset.v || '');
    b = e.target.closest('a[href]'); if (b && b.dataset.go) try { sessionStorage.setItem('hub_resume', b.dataset.go); } catch (x) {}
    if (b && /\.html/.test(b.getAttribute('href'))) K.put('hub_last', b.getAttribute('href').split('#')[0]);
    if (e.target.closest('#more')) { var d = sheet('<h2>Mục khác</h2><ul class="l mo">' + [['luyen-thi', 'Luyện thi', 'Luyện tập, kiểm tra, thi thử'], ['tra-cuu', 'Tra cứu', 'Tìm bài, công thức, định nghĩa, mô phỏng'], ['thong-ke', 'Thống kê', 'Giờ học, tiến độ, điểm thi thử'], ['cai-dat', 'Cài đặt', 'Giao diện, sao lưu, học khi mất mạng']].map(function (a) { return row('#/' + a[0], a[1], a[2]); }).join('') + '</ul>', function (e) { if (e.target.closest('a')) d.close(); }); }
  });
  D.addEventListener('change', function (e) { if (e.target.id === 'so') { F.o = e.target.value; setF('o', F.o); $('#so').focus(); } });
  D.addEventListener('keydown', function (e) { if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('dialog[open]')) return; e.preventDefault(); location.hash = '#/tra-cuu'; });

  /* ---- cài thành ứng dụng ---- */
  var ask = null, note = '', UA = navigator.userAgent, app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function instMsg() {
    return app ? 'Bạn đang dùng bản đã cài.' : note ? note : ask ? 'Trang sẽ có biểu tượng riêng ở màn hình chính.'
      : /; wv\)|FBA[NV]|Zalo|Instagram|Line\//.test(UA) ? 'Bạn đang mở trong một ứng dụng khác nên không cài được. Hãy mở link này bằng Chrome.'
      : /iPhone|iPad/.test(UA) ? 'Trong Safari, bấm Chia sẻ rồi chọn Thêm vào MH chính.'
      : /Android/.test(UA) ? 'Chrome chưa cho cài. Hãy tắt chế độ ẩn danh, dùng trang này khoảng nửa phút rồi xem lại. Cũng có thể bấm ⋮ của Chrome, chọn Thêm vào màn hình chính, rồi Cài đặt. Nếu đã cài rồi, hãy mở từ biểu tượng Tài liệu học tập.'
      : 'Trình duyệt chưa cho cài. Chrome và Edge thường có biểu tượng cài ở thanh địa chỉ.';
  }
  function instRow() { var e = $('#inst'); if (e) e.innerHTML = ask && !app ? '<ul class="l" style="margin-top:24px"><li><button type="button" class="r inst"><span class="t">Cài thành ứng dụng<small>Mở từ màn hình chính, học được khi mất mạng</small></span><span class="go">Cài</span></button></li></ul>' : ''; var m = $('#app-msg'); if (m) { m.textContent = instMsg(); $('#app-btn').hidden = !ask || app; } }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; note = ''; instRow(); });
  addEventListener('appinstalled', function () { ask = null; note = 'Đã cài. Mở từ biểu tượng Tài liệu học tập ở màn hình chính.'; instRow(); });
  D.addEventListener('click', function (e) { if (!ask || !e.target.closest('.inst')) return; var a = ask; ask = null; a.prompt(); a.userChoice.then(function (c) { note = c.outcome === 'accepted' ? 'Đang cài, đợi biểu tượng hiện ở màn hình chính.' : 'Bạn vừa hủy cài. Tải lại trang để cài lại.'; instRow(); }); instRow(); });

  /* ---- tải sẵn để học khi mất mạng, báo bản mới ---- */
  var C = navigator.connection || {}, slim = C.saveData || /2g|3g/.test(C.effectiveType || '');
  var MJ = ['AMS-Regular', 'Calligraphic-Bold', 'Calligraphic-Regular', 'Fraktur-Bold', 'Fraktur-Regular', 'Main-Bold', 'Main-Italic', 'Main-Regular', 'Math-BoldItalic', 'Math-Italic', 'Math-Regular', 'SansSerif-Bold', 'SansSerif-Italic', 'SansSerif-Regular', 'Script-Regular', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular', 'Typewriter-Regular', 'Vector-Bold', 'Vector-Regular', 'Zero'];
  var KF = ['AMS-Regular', 'Caligraphic-Bold', 'Caligraphic-Regular', 'Fraktur-Bold', 'Fraktur-Regular', 'Main-Bold', 'Main-BoldItalic', 'Main-Italic', 'Main-Regular', 'Math-BoldItalic', 'Math-Italic', 'SansSerif-Bold', 'SansSerif-Italic', 'SansSerif-Regular', 'Script-Regular', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular', 'Typewriter-Regular'];
  var CORE = ['hub.css', 'hub.js', 'lich.js', 'kho.js', 'ban-hoc.js', 'hub-kh.js', 'hub-on.js', 'hub-thi.js', 'hub-tc.js', 'hub-tk.js', 'hub-cd.js', 'mo-phong.js'].map(function (f) { return 'assets/nen-1/' + f; }).concat('assets/data-1/muc.json', 'assets/tim.json', 'assets/diem-luu.js');
  var BASE = CORE.concat(['mathjax/tex-mml-chtml.js', 'katex/katex.min.css', 'katex/katex.min.js', 'katex/auto-render.min.js', 'fonts/jetbrains-mono.css'].concat(
    MJ.map(function (f) { return 'mathjax/output/chtml/fonts/woff-v2/MathJax_' + f + '.woff'; }), KF.map(function (f) { return 'katex/fonts/KaTeX_' + f + '.woff2'; }),
    ['latin-500', 'latin-700', 'vietnamese-500', 'vietnamese-700'].map(function (f) { return 'fonts/jetbrains-mono-' + f + '-normal.woff2'; }),
    ['cuctu', 'dayquan', 'haap', 'kdbcut', 'loithep', 'longsoc', 'mbacat', 'mdcut', 'mdthao', 'namcham', 'phanung', 'roto', 'ruotmba', 'stato'].map(function (f) { return 'ee3140/' + f + '.jpg'; })).map(function (a) { return 'assets/' + a; }));
  function off() { return K.read('hub_cfg_v1').off || {}; }
  function keep() { var o = off(), l = K.get('hub_last'), a = K.MON.filter(function (x) { return !o[x.id]; }).sort(function (x, y) { return (y.f === l) - (x.f === l); }); return [].concat.apply([], a.map(function (x) { return [x.f, 'assets/data-1/' + x.id + '.json']; })); }
  function sync(list) { if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return; navigator.serviceWorker.controller.postMessage({ keep: list || keep().concat(BASE), fresh: ['./'].concat(K.MON.map(function (x) { return x.f; }), 'assets/tim.json') }); }
  if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.moi) { if (e.data.moi === 'trang') toast('Trang chung có bản mới.', 'Tải lại', function () { location.reload(); }); else H.newC = (H.newC || []).concat(e.data.moi); } D.dispatchEvent(new CustomEvent('hub-off')); }); navigator.serviceWorker.startMessages(); }
  addEventListener('load', function () {
    setTimeout(function () { ['kh', 'on', 'thi', 'tc', 'tk', 'cd'].forEach(function (p) { if (!slim) { var l = D.createElement('link'); l.rel = 'prefetch'; l.href = 'assets/nen-1/hub-' + p + '.js'; D.head.appendChild(l); } }); K.auto(); }, 2500);
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (r) { r.active.postMessage({ keep: slim ? CORE : keep().concat(BASE), fresh: ['./'].concat(K.MON.map(function (x) { return x.f; }), 'assets/tim.json') }); }).catch(function () {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  });
  addEventListener('offline', function () { toast('Đã mất mạng. Các môn đã tải vẫn học được.'); }); addEventListener('online', function () { toast('Đã có mạng trở lại.'); });
  addEventListener('touchstart', function () {}, { passive: true });
  addEventListener('pageshow', function (e) { if (e.persisted) { var r = route(); if (!r.p || r.p === 'mon') refresh(); else if (!/^(thi|the)$/.test(r.p)) show(true); } });
  D.addEventListener('visibilitychange', function () { var r = route(); if (!D.hidden && (!r.p || r.p === 'mon') && !$('dialog[open]')) refresh(); });

  Object.assign(H, { K: K, L: L, V: V, esc: esc, N: N, $: $, $$: $$, get: get, muc: muc, math: math, part: part, script: script, ic: ic, star: star, row: row, empty: empty, noPlan: noPlan, dur: dur, pct: pct, date: date, head: head, opts: opts, seg: seg, url: url, toast: toast, sheet: sheet, sure: sure, plan: plan, exams: exams, left: left, inDays: inDays, wrongEx: wrongEx, CH: CH, TICK: TICK, instMsg: instMsg, instRow: instRow, keepList: keep, off: off, sync: sync, slim: slim, refresh: refresh, show: show, route: route, BASE: BASE, start: function () { K.seed(); show(); } });
  return H;
})();
