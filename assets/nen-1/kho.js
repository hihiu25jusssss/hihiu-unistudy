/* Kho dữ liệu học dùng chung: danh mục môn, đọc tiến độ của 4 kiểu lưu, nhật ký học, dấu trang, ghi chú, sao lưu.
   Nguyên tắc: khóa cũ của từng môn là nguồn chính, chỉ đọc hoặc ghi đúng định dạng của môn đó. Phần mới nằm ở các khóa hub_*. */
window.KHO = (function () {
  'use strict';
  var V = 1, L = window.LICH;
  /* s: kiểu lưu (m Toán, d Đại số, p Vật lí, h Tin/Triết/Chuyên ngành); g: nhóm */
  var MON = [
    { id: 'mi1111', f: 'giai-tich-1-mi1111.html', t: 'Giải tích 1', i: 'GT1', n: 17, b: '#a6192e', s: 'm', g: 'Toán' },
    { id: 'mi1121', f: 'giai-tich-2-mi1121.html', t: 'Giải tích 2', i: 'GT2', n: 17, b: '#5856d6', s: 'm', g: 'Toán' },
    { id: 'mi1131', f: 'giai-tich-3-mi1131.html', t: 'Giải tích 3', i: 'GT3', n: 17, b: '#0068d6', s: 'm', g: 'Toán' },
    { id: 'mi1141', f: 'mi1141-dai-so-2-tuan.html', t: 'Đại số', i: 'ĐS', n: 14, b: '#1f7a37', s: 'd', g: 'Toán' },
    { id: 'mi2034', f: 'xac-suat-thong-ke-mi2034.html', t: 'Xác suất thống kê', i: 'XS', n: 15, b: '#a34a00', s: 'm', g: 'Toán' },
    { id: 'mi2044', f: 'phuong-phap-tinh-mi2044.html', t: 'Phương pháp tính', i: 'PPT', n: 15, b: '#0e7083', s: 'm', g: 'Toán' },
    { id: 'ph1014', f: 'vat-ly-1-ph1014.html', t: 'Vật lí 1', i: 'VL1', n: 19, b: '#8944ab', s: 'p', g: 'Vật lí' },
    { id: 'ph1024', f: 'vat-ly-2-ph1024.html', t: 'Vật lí 2', i: 'VL2', n: 17, b: '#0a63d1', s: 'p', g: 'Vật lí' },
    { id: 'it1014', f: 'tin-hoc-dai-cuong-it1014.html', t: 'Tin học đại cương', i: 'IT', n: 47, b: '#0a6e5c', s: 'h', g: 'Tin học' },
    { id: 'ssh1111', f: 'triet-hoc-mac-lenin-ssh1111.html', t: 'Triết học Mác – Lênin', i: 'TH', n: 45, b: '#7a4a12', s: 'h', g: 'Lý luận chính trị' },
    { id: 'ee3140', f: 'EE3140_May_dien_1.html', t: 'Máy điện 1', i: 'MĐ1', n: 60, b: '#b93d0a', s: 'h', g: 'Chuyên ngành' },
    { id: 'ee3286', f: 'EE3286_Ly_thuyet_dieu_khien.html', t: 'Lý thuyết điều khiển', i: 'ĐK', n: 52, b: '#5856d6', s: 'h', g: 'Chuyên ngành' }
  ], BY = {};
  MON.forEach(function (x) { BY[x.id] = x; x.c = x.id.toUpperCase(); });

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function read(k) { try { var o = JSON.parse(get(k)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } }
  function main(x) { return x.s === 'p' ? 'ph-' + x.c : x.s === 'h' ? 'study-' + x.id : x.id + '_completed_v1'; }
  function today() { return L.iso(L.day()); }

  /* tiến độ một môn theo một dạng chung: done {bài:1}, ex {bài tập: 1 đúng | 0 sai}, quiz {câu: 0 sai}, srs {thẻ: giá trị gốc}, exam [{t,s,n}] */
  function state(x) {
    var o = { done: {}, ex: {}, quiz: {}, srs: {}, exam: [], kind: x.s === 'd' ? 'm' : x.s }, a, k;
    if (x.s === 'm') {
      a = read(x.id + '_completed_v1'); (Array.isArray(a) ? a : []).forEach(function (i) { o.done[i] = 1; });
      a = read(x.id + '_bttk_v1') || {}; for (k in a) if (a[k] === 'correct' || a[k] === 'wrong') o.ex[k] = a[k] === 'correct' ? 1 : 0;
      o.srs = read(x.id + '_fc_v1') || {};
    } else if (x.s === 'd') {
      a = (read('mi1141_sprint_v1') || {}).done || {};
      for (k in a) if (a[k] && /^r\d\d$/.test(k)) o.done[k.slice(1)] = 1;
      if (a.r09a && a.r09b) o.done['09'] = 1;
      a = read('mi1141_progress_v1') || {}; for (k in a) if (a[k] && (a[k].status === 'correct' || a[k].status === 'wrong')) o.ex[k] = a[k].status === 'correct' ? 1 : 0;
      o.srs = read('mi1141_fc_v1') || {};
    } else {
      a = read(main(x)) || {}; var d = a.done || {}; for (k in d) if (d[k]) o.done[k] = d[k];
      if (x.s === 'p') { d = a.p || {}; for (k in d) if (d[k] === 1 || d[k] === 0) o.ex[k] = d[k]; d = a.q || {}; for (k in d) if (d[k] === 1 || d[k] === 0) o.quiz[k] = d[k]; o.srs = a.c || {}; }
      else { d = a.ex || {}; for (k in d) if (d[k] === 1 || d[k] === 0) o.ex[k] = d[k]; for (k in a.wrong || {}) o.quiz[k] = 0; o.srs = a.srs || {}; o.exam = Array.isArray(a.exam) ? a.exam : []; }
    }
    return o;
  }
  function doneN(x, st) { return Math.min(x.n, Object.keys((st || state(x)).done).length); }
  function dueIds(x, st) { st = st || state(x); var t = L.day(), K = st.kind; return Object.keys(st.srs).filter(function (i) { var v = st.srs[i]; if (!v || (K === 'm' ? !v.due : v.d === undefined)) return false; return L.due(K, v) <= t; }); }

  /* ghi kết quả ôn một thẻ / một câu trắc nghiệm vào đúng chỗ của môn */
  function gradeCard(x, id, g) {
    var K = x.s === 'd' ? 'm' : x.s, key = K === 'm' ? x.id + '_fc_v1' : main(x), a = read(key) || {}, box = K === 'm' ? a : K === 'p' ? (a.c = a.c || {}) : (a.srs = a.srs || {});
    var r = L.plan(K, box[id], x.id)[g]; box[id] = r.v; put(key, a); return r;
  }
  function gradeQuiz(x, id, ok) {
    var q = read('hub_q_v1') || {}, c = q[x.id] = q[x.id] || {}, r = c[id] = c[id] || [0, 0, 0]; r[ok ? 0 : 1]++; r[2] = Date.now(); r[3] = ok ? 1 : 0; put('hub_q_v1', q);
    if (x.s === 'h') { var a = read(main(x)) || {}; a.wrong = a.wrong || {}; if (ok) delete a.wrong[id]; else a.wrong[id] = 1; put(main(x), a); }
    if (x.s === 'p') { var b = read(main(x)) || {}; b.q = b.q || {}; b.q[id] = ok ? 1 : 0; put(main(x), b); }
  }
  /* câu trắc nghiệm đang sai: theo môn (Vật lí, IT, Triết, EE) và theo lần làm gần nhất ở trang chung (Toán) */
  function wrongQ(x, st) { st = st || state(x); var o = {}, h = (read('hub_q_v1') || {})[x.id] || {}, k; for (k in st.quiz) if (st.quiz[k] === 0) o[k] = 1; if (x.s === 'm') for (k in h) if (h[k][3] === 0) o[k] = 1; return Object.keys(o); }

  /* bài chứa một thẻ hoặc một câu trắc nghiệm, suy từ mã */
  function lesOf(x, id) { return x.s === 'h' ? id.replace(/[cq]\d+$/, '') : id.replace(/^l(?=\d)/, '').slice(0, 2); }
  /* số lần làm đúng, sai theo bài: bài tập trong môn, trắc nghiệm trong môn Vật lí, câu làm ở trang chung */
  function tries(x, st, m) {
    var o = {}, q = (read('hub_q_v1') || {})[x.id] || {}, i; function t(l) { return o[l] = o[l] || [0, 0]; }
    m.ex.forEach(function (e) { if (e.l && st.ex[e.i] !== undefined) t(e.l)[st.ex[e.i] ? 0 : 1]++; });
    for (i in st.quiz) if (!q[i]) t(lesOf(x, i))[st.quiz[i] ? 0 : 1]++; for (i in q) if (i.slice(0, 2) !== 'e:') { var r = t(lesOf(x, i)); r[0] += q[i][0]; r[1] += q[i][1]; }
    return o;
  }
  /* mức nắm bài: 0 chưa học, 1 đã đọc, 2 đang luyện, 3 đã hiểu, 4 thành thạo. Chỉ lên 3 và 4 khi đủ dữ liệu (xem LV_RULE) */
  function levels(x, st, m) {
    var T = tries(x, st, m), C = {}, i, v; for (i in st.srs) { v = L.mem(st.kind, st.srs[i]); if (v) { var c = lesOf(x, i); C[c] = C[c] || []; C[c].push(v.s); } }
    return m.les.map(function (l) { var t = T[l.i] || [0, 0], n = t[0] + t[1], a = n ? t[0] / n : 0, d = !!st.done[l.i], s = C[l.i] || [], k = d ? 1 : 0; if (n) k = 2; if (d && n >= 3 && a >= .7) { k = 3; if (n >= 5 && a >= .85 && s.length >= 3 && s.reduce(function (p, q) { return p + q; }, 0) / s.length >= 21) k = 4; } return { l: l, k: k, n: n, a: a }; });
  }

  /* ---- nhật ký: hub_log_v1 = {v, d: {'2027-01-01': {t:{môn:giây}, l:bài, x:đúng, w:sai, r:thẻ, q:câu}}} ---- */
  var LOG = 'hub_log_v1', SNAP = 'hub_snap_v1';
  function log() { var o = read(LOG); if (!o || !o.d) o = { v: V, d: {} }; return o; }
  function add(f, day) { var o = log(), k = day || today(), d = o.d[k] = o.d[k] || {}; f(d); put(LOG, o); }
  function bump(d, k, n) { if (n > 0) d[k] = (d[k] || 0) + n; }
  function time(id, sec) { if (sec > 0) add(function (d) { d.t = d.t || {}; d.t[id] = (d.t[id] || 0) + Math.round(sec); }); }
  function tot(x) { var s = state(x), e = 0, w = 0, k; for (k in s.ex) s.ex[k] ? e++ : w++; var r = 0, t = L.day(); for (k in s.srs) if (s.srs[k] && s.srs[k].l === t) r++; return { l: Object.keys(s.done).length, x: e, w: w, r: r, d: t }; }
  /* so với lần trước để biết hôm nay học thêm gì; lần đầu chỉ ghi mốc, không tính tiến độ cũ vào hôm nay */
  function track(x) {
    var s = read(SNAP) || {}, a = s[x.id], b = tot(x), r = b.r - (a && a.d === b.d ? a.r : 0);
    if (a && (b.l > a.l || b.x > a.x || b.w > a.w) || r > 0) add(function (d) { if (a) { bump(d, 'l', b.l - a.l); bump(d, 'x', b.x - a.x); bump(d, 'w', b.w - a.w); } bump(d, 'r', r); });
    if (JSON.stringify(a) !== JSON.stringify(b)) { s[x.id] = b; put(SNAP, s); }
  }
  /* ngày hoàn thành bài mà Vật lí, Tin, Triết, EE vốn đã lưu: đưa vào nhật ký một lần */
  function seed() {
    var o = log(); if (o.seed) return; o.seed = 1;
    MON.forEach(function (x) { if (x.s !== 'h' && x.s !== 'p') return; var d = state(x).done, k; for (k in d) { var n = d[k]; if (typeof n === 'number' && n > 18000 && n <= L.day()) { var y = L.iso(n); o.d[y] = o.d[y] || {}; o.d[y].l = (o.d[y].l || 0) + 1; } } });
    put(LOG, o); MON.forEach(track);
  }
  function active(d) { if (!d) return false; if (d.l || d.x || d.w || d.r || d.q) return true; var s = 0; for (var k in d.t || {}) s += d.t[k]; return s >= 60; }
  function streak() { var D = log().d, t = L.day(), n = 0; if (!active(D[L.iso(t)])) t--; while (active(D[L.iso(t)])) { n++; t--; } return n; }
  function best() { var D = log().d, a = Object.keys(D).filter(function (k) { return active(D[k]); }).map(L.num).sort(function (a, b) { return a - b; }), m = 0, c = 0; a.forEach(function (x, i) { c = i && x === a[i - 1] + 1 ? c + 1 : 1; if (c > m) m = c; }); return m; }
  function secs(id) { var D = log().d, s = 0; for (var k in D) for (var c in D[k].t || {}) if (!id || c === id) s += D[k].t[c]; return s; }

  /* ---- vị trí đang học, dấu trang, ghi chú, tô đậm ---- */
  function pos() { return read('hub_pos_v1') || {}; }
  function setPos(id, p) { var o = pos(); o[id] = p; put('hub_pos_v1', o); }
  function marks() { var o = read('hub_marks_v1') || {}; ['les', 'q', 'card', 'form', 'mon'].forEach(function (k) { o[k] = o[k] || {}; }); return o; }
  function mark(k, id, on) { var o = marks(); if (on === undefined) on = !o[k][id]; if (on) o[k][id] = Date.now(); else delete o[k][id]; put('hub_marks_v1', o); return on; }
  function notes() { var o = read('hub_notes_v1') || {}; o.n = o.n || {}; o.h = o.h || {}; return o; }

  /* ---- xuất, nạp, sao lưu tự động ---- */
  var OURS = /^(mi\d{4}_\w{1,30}|ph-[\w-]{1,30}|study-[\w-]{1,30}|hub_(last|cfg_v1|log_v1|snap_v1|pos_v1|marks_v1|notes_v1|q_v1|plan_v1|thi_v1|ls_v1|cards_v1|theme))$/, PLAIN = /theme|hub_last/;
  function keys() { var a = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (OURS.test(k)) a.push(k); } return a; }
  function dump() { var o = { app: 'mon-hoc', v: 2, at: Date.now(), data: {} }; keys().forEach(function (k) { o.data[k] = get(k); }); return o; }
  function check(o) {
    if (!o || o.app !== 'mon-hoc' || !o.data || typeof o.data !== 'object') return o && (o.done || o.data) ? 'Đây là tệp của riêng một môn. Hãy mở môn đó rồi nạp tệp trong môn.' : 'Tệp này không phải tệp tiến độ.';
    if (o.v > 2) return 'Tệp này do phiên bản mới hơn tạo ra. Tải lại trang để cập nhật rồi nạp lại.';
    var ks = Object.keys(o.data); if (!ks.length) return 'Tệp này trống.';
    for (var i = 0; i < ks.length; i++) { var k = ks[i], v = o.data[k]; if (!OURS.test(k) || typeof v !== 'string') return 'Tệp có dữ liệu lạ nên không nạp.'; if (PLAIN.test(k)) { if (!/^[\w.-]{1,60}$/.test(v)) return 'Tệp có dữ liệu lạ nên không nạp.'; } else { try { var j = JSON.parse(v); if (!j || typeof j !== 'object') return 'Tệp bị hỏng nên không nạp.'; } catch (e) { return 'Tệp bị hỏng nên không nạp.'; } } }
    return '';
  }
  /* thay toàn bộ; lỗi giữa chừng thì trả lại như cũ */
  function restore(data) {
    var old = {}; keys().forEach(function (k) { old[k] = get(k); });
    function write(d) { keys().forEach(function (k) { localStorage.removeItem(k); }); Object.keys(d).forEach(function (k) { localStorage.setItem(k, d[k]); }); }
    try { write(data); return true; } catch (e) { try { write(old); } catch (x) {} return false; }
  }
  /* gộp tệp vào tiến độ đang có: bài xong và bài đúng được cộng lại, thẻ lấy bên ôn gần hơn, nhật ký lấy số lớn hơn nên nạp hai lần không bị nhân đôi */
  function merge(data) {
    var out = {}; keys().forEach(function (k) { out[k] = get(k); });
    function J(s) { try { return JSON.parse(s); } catch (e) { return null; } }
    Object.keys(data).forEach(function (k) {
      if (!out[k]) { out[k] = data[k]; return; } if (PLAIN.test(k) || /-saves$|_saves/.test(k) || k === 'hub_snap_v1' || k === 'hub_thi_v1') return;
      var a = J(out[k]), b = J(data[k]), c; if (!a || !b) return;
      function card(x, y) { var q = function (v) { return v.l || (v.due ? L.num(v.due) : v.d || 0); }; return q(y) > q(x) ? y : x; }
      function union(p, q, f) { for (var i in q) p[i] = i in p ? (f ? f(p[i], q[i]) : p[i]) : q[i]; return p; }
      function hi(x, y) { return typeof x === 'number' && typeof y === 'number' ? Math.max(x, y) : x; }
      if (Array.isArray(a)) c = a.concat(b.filter(function (x) { return !a.some(function (y) { return JSON.stringify(y) === JSON.stringify(x); }); }));
      else if (/_(fc|srs)_v1$/.test(k)) c = union(a, b, card);
      else if (/_bttk_v1$/.test(k)) c = union(a, b, function (x, y) { return x === 'correct' || y === 'correct' ? 'correct' : x; });
      else if (k === 'mi1141_progress_v1') c = union(a, b, function (x, y) { return y && y.status === 'correct' ? y : x; });
      else if (/_sprint_v1$/.test(k)) { a.done = union(a.done || {}, b.done || {}); c = a; }
      else if (/^(study-|ph-)/.test(k)) { ['done', 'notes', 'code'].forEach(function (f) { if (b[f]) a[f] = union(a[f] || {}, b[f]); }); ['ex', 'p'].forEach(function (f) { if (b[f]) a[f] = union(a[f] || {}, b[f], hi); }); ['srs', 'c'].forEach(function (f) { if (b[f]) a[f] = union(a[f] || {}, b[f], card); }); if (b.q) a.q = union(a.q || {}, b.q, hi); if (b.exam) { a.exam = (a.exam || []).concat(b.exam.filter(function (x) { return !(a.exam || []).some(function (y) { return y.t === x.t; }); })).sort(function (x, y) { return x.t - y.t; }); } c = a; }
      else if (k === 'hub_log_v1') { for (var d in b.d || {}) { var x = a.d[d] = a.d[d] || {}, y = b.d[d]; x.t = union(x.t || {}, y.t || {}, hi); ['l', 'x', 'w', 'r', 'q'].forEach(function (f) { if (y[f]) x[f] = Math.max(x[f] || 0, y[f]); }); } a.seed = a.seed || b.seed; c = a; }
      else if (/^hub_(marks|notes)_v1$/.test(k)) { for (var e in b) if (b[e] && typeof b[e] === 'object') a[e] = union(a[e] || {}, b[e]); c = a; }
      else c = union(a, b);
      out[k] = JSON.stringify(c);
    });
    return restore(out);
  }
  /* bản tự động: mỗi ngày một bản, giữ 7 bản gần nhất trong IndexedDB, tách khỏi localStorage */
  function idb(mode, f) {
    return new Promise(function (ok, no) { var r = indexedDB.open('hub-sao-luu', 1); r.onupgradeneeded = function () { r.result.createObjectStore('b', { keyPath: 'id' }); }; r.onerror = no; r.onsuccess = function () { var t = r.result.transaction('b', mode), q = f(t.objectStore('b')); t.oncomplete = function () { r.result.close(); ok(q && q.result); }; t.onerror = t.onabort = no; }; });
  }
  function backups() { return idb('readonly', function (s) { return s.getAll(); }).then(function (a) { return a.sort(function (x, y) { return y.id < x.id ? -1 : 1; }); }); }
  function auto(name) {
    var o = dump(); if (!keys().some(function (k) { return !PLAIN.test(k) && !/snap|hub_log/.test(k); })) return Promise.resolve();
    o.id = name || today(); return backups().then(function (a) { if (!name && a.some(function (b) { return b.id === o.id; })) return; return idb('readwrite', function (s) { s.put(o); a.filter(function (b) { return b.id !== o.id; }).slice(7).forEach(function (b) { s.delete(b.id); }); }); }).catch(function () {});
  }
  if (!read('hub_cfg_v1')) put('hub_cfg_v1', { v: V }); /* phiên bản cấu trúc, để nâng cấp về sau */
  return { MON: MON, BY: BY, get: get, read: read, put: put, main: main, today: today, state: state, doneN: doneN, dueIds: dueIds, gradeCard: gradeCard, gradeQuiz: gradeQuiz, wrongQ: wrongQ, lesOf: lesOf, tries: tries, levels: levels, log: log, add: add, bump: bump, time: time, track: track, seed: seed, active: active, streak: streak, best: best, secs: secs, pos: pos, setPos: setPos, marks: marks, mark: mark, notes: notes, dump: dump, check: check, restore: restore, merge: merge, backups: backups, auto: auto, keys: keys };
})();
