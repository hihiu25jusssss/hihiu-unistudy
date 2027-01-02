/* Cài đặt: giao diện mọi môn, mức nhớ mong muốn, xuất, nạp, sao lưu, tải môn để học khi mất mạng, cài ứng dụng, phím tắt. */
HUB.cd = (function () {
  'use strict';
  var H = HUB, K = H.K, L = H.L, esc = H.esc, CN = 'mon-hoc', SW = navigator.serviceWorker;
  function theme(v) {
    var d = document.documentElement; K.put('hub_theme', v || null); if (v) d.dataset.t = v; else delete d.dataset.t;
    K.MON.forEach(function (x) { if (x.s === 'm' || x.s === 'd') K.put(x.id + '_theme_v1', v || null); else if (x.s === 'h') { var o = K.read(K.main(x)) || {}; o.theme = v || 'auto'; K.put(K.main(x), o); } }); K.put('ph-theme', v || null);
  }
  function cfg(f) { var c = K.read('hub_cfg_v1') || { v: 1 }; f(c); K.put('hub_cfg_v1', c); }
  function mb(n) { return n < 1e5 ? Math.max(1, Math.round(n / 1e3)) + ' KB' : (n / 1e6).toFixed(1).replace('.', ',') + ' MB'; }
  function when(t) { return new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', year: 'numeric' }); }
  function sum(data) { /* tóm tắt một bản sao lưu để người dùng biết mình sắp nạp gì */
    var n = 0, c = 0; K.MON.forEach(function (x) { var k = x.s === 'd' ? 'mi1141_sprint_v1' : K.main(x), a; try { a = JSON.parse(data[k] || 'null'); } catch (e) {} var m = !a ? 0 : Array.isArray(a) ? a.length : Object.keys(a.done || {}).filter(function (i) { return a.done[i] && (x.s !== 'd' || /^r\d\d$/.test(i)); }).length; if (m) { c++; n += m; } }); return n + ' bài đã xong ở ' + c + ' môn';
  }
  function page(V) {
    var c = K.read('hub_cfg_v1') || {}, t = K.get('hub_theme') || '', r = c.r || .9;
    V.innerHTML = H.head('Cài đặt') +
      '<h2 style="margin-top:0">Giao diện</h2><div class="b">' + H.seg('theme', [['', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']], t) + '<p class="mu" style="margin-top:10px">Áp dụng cho mọi môn. Cỡ chữ và chế độ tập trung nằm trong Công cụ đọc ở góc trên mỗi bài học.</p></div>' +
      '<h2>Thẻ nhớ</h2><div class="b"><div class="fl" style="margin:0"><span>Muốn nhớ được bao nhiêu khi thẻ đến hạn</span>' + H.seg('r', [[.85, '85%'], [.9, '90%'], [.95, '95%']], r) + '</div><p class="mu" style="margin-top:10px">Chọn cao hơn thì nhớ chắc hơn nhưng phải ôn dày hơn. Áp dụng từ lần ôn sau của mỗi thẻ.</p></div>' +
      '<h2>Sao lưu</h2><ul class="l"><li><button type="button" class="r" data-a="xuat"><span class="t">Lưu tiến độ ra tệp<small>Mọi môn, ghi chú, thẻ tự tạo, kế hoạch và lịch sử thi</small></span><span class="go">Lưu</span></button></li><li><button type="button" class="r" data-a="nap"><span class="t">Nạp tiến độ từ tệp<small>Gộp thêm hoặc thay hẳn; tệp của bản cũ vẫn nạp được</small></span><span class="go">Chọn tệp</span></button></li></ul><input type="file" id="fi" accept="application/json,.json" hidden><p class="mu" id="bm" role="status" style="margin-top:8px"></p><h3>Bản tự động trên máy này</h3><div id="bk"><div class="b mu">Đang đọc…</div></div><p class="mu" style="margin-top:8px">Mỗi ngày mở trang chủ sẽ có một bản, giữ 7 ngày gần nhất. Xóa dữ liệu trình duyệt thì các bản này mất theo, nên thỉnh thoảng hãy lưu ra tệp.</p>' +
      '<h2>Học khi mất mạng</h2><p class="mu" id="nt" role="status"></p><ul class="l" id="of"></ul><div class="row f" style="margin-top:12px"><button type="button" class="sb" data-a="all">Tải tất cả môn</button><button type="button" class="sb" data-a="up">Kiểm tra bản mới</button></div><p class="mu" id="um" role="status" style="margin-top:8px"></p>' +
      '<h2>Ứng dụng</h2><div class="b"><p id="app-msg"></p><button type="button" class="ok sm inst" id="app-btn" hidden>Cài thành ứng dụng</button></div>' +
      '<h2>Phím tắt</h2><div class="b"><table class="dt"><tbody>' + [['/', 'Mở Tra cứu'], ['Dấu cách', 'Lật thẻ'], ['1 2 3 4', 'Quên, Khó, Nhớ, Dễ; khi làm đề là chọn đáp án A đến D'], ['← →', 'Câu trước, câu sau; khi ôn thẻ là Quên, Nhớ']].map(function (k) { return '<tr><th scope="row" style="text-align:left;white-space:nowrap">' + k[0] + '</th><td style="text-align:left">' + k[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<h2>Dữ liệu của bạn</h2><div class="b mu">Tiến độ, ghi chú và lịch sử chỉ nằm trong trình duyệt này, không gửi đi đâu. Trang không có tài khoản nên máy khác sẽ không tự có tiến độ; muốn chuyển máy thì lưu ra tệp rồi nạp ở máy kia.</div>';
    H.instRow(); net(V); offline(V); list(V);
    V.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var g = b.dataset, s = b.parentElement.dataset.seg;
      if (s) { if (s === 'theme') theme(g.v); else cfg(function (c) { c.r = +g.v; }); H.$$('button', b.parentElement).forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); return; }
      if (g.a === 'xuat') save(K.dump()); else if (g.a === 'nap') V.querySelector('#fi').click();
      else if (g.a === 'all') { cfg(function (c) { c.off = {}; }); pull(V, 'Đang tải các môn còn thiếu…'); }
      else if (g.a === 'up') check(V);
      else if (g.of) one(V, K.BY[g.of], b.getAttribute('aria-checked') === 'true');
      else if (g.bk) old(V, g.bk);
    };
    V.querySelector('#fi').onchange = function () { var f = this.files[0]; this.value = ''; if (f) load(V, f); };
  }
  /* ---- xuất, nạp ---- */
  function save(o) { var a = document.createElement('a'), d = new Date(o.at); delete o.id; a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = 'tai-lieu-hoc-tap-' + L.iso(Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5)) + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); H.toast('Đã tạo tệp sao lưu.'); }
  function load(V, f) {
    var m = V.querySelector('#bm'); m.textContent = ''; if (f.size > 2e7) { m.textContent = 'Tệp quá lớn nên không phải tệp tiến độ.'; return; }
    f.text().then(function (t) { var o; try { o = JSON.parse(t); } catch (e) { m.textContent = 'Tệp bị hỏng nên không đọc được.'; return; } var er = K.check(o); if (er) { m.textContent = er; return; } ask(V, o, 'Nạp tệp này?'); }, function () { m.textContent = 'Không đọc được tệp.'; });
  }
  function ask(V, o, t) {
    var d = H.sheet('<h2>' + t + '</h2><p class="mu">' + (+o.at ? 'Lưu lúc ' + when(+o.at) + '. ' : '') + 'Trong bản này: ' + sum(o.data) + '. Trên máy hiện có: ' + sum(K.dump().data) + '.</p><ul class="l"><li><button type="button" class="r" data-m="g"><span class="t">Gộp vào tiến độ đang có<small>Giữ cả hai bên; nạp lại nhiều lần không bị cộng đôi</small></span>' + H.CH + '</button></li><li><button type="button" class="r" data-m="t"><span class="t">Thay hẳn bằng bản này<small>Tiến độ đang có trên máy bị thay thế</small></span>' + H.CH + '</button></li></ul><button type="button" class="sb w" style="margin-top:14px" data-x>Thôi</button>', function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return; d.close(); K.auto('truoc-khi-nap').then(function () { var ok = b.dataset.m === 'g' ? K.merge(o.data) : K.restore(o.data); var v = K.get('hub_theme'); if (v) document.documentElement.dataset.t = v; else delete document.documentElement.dataset.t; page(V); V.querySelector('#bm').textContent = ok ? 'Đã nạp xong. Bản trước khi nạp nằm trong danh sách bên dưới, phòng khi cần quay lại.' : 'Bộ nhớ trình duyệt không đủ nên chưa nạp. Tiến độ cũ vẫn giữ nguyên.'; });
    });
  }
  function list(V) {
    K.backups().then(function (a) { var e = V.querySelector('#bk'); if (!e) return; V._b = a; e.innerHTML = a.length ? '<ul class="l">' + a.map(function (b) { return '<li><button type="button" class="r" data-bk="' + esc(b.id) + '"><span class="t">' + (b.id === 'truoc-khi-nap' ? 'Trước lần nạp gần nhất' : H.date(b.id, 1)) + '<small>' + when(b.at) + ' · ' + sum(b.data) + '</small></span><span class="go">Mở</span></button></li>'; }).join('') + '</ul>' : '<div class="b mu">Chưa có bản nào. Bản đầu tiên sẽ tạo sau khi bạn có tiến độ.</div>'; }, function () { var e = V.querySelector('#bk'); if (e) e.innerHTML = '<div class="b mu">Trình duyệt này không cho sao lưu tự động (thường do đang ẩn danh). Hãy lưu ra tệp.</div>'; });
  }
  function old(V, id) { var b = (V._b || []).filter(function (b) { return b.id === id; })[0]; if (!b) return; var er = K.check(b); if (er) { V.querySelector('#bm').textContent = er; return; } ask(V, b, 'Khôi phục bản này?'); }
  /* ---- mất mạng ---- */
  function net(V) { var e = V.querySelector('#nt'); if (!e) return; e.textContent = (navigator.onLine ? 'Đang có mạng.' : 'Đang mất mạng.') + (SW && SW.controller ? '' : SW ? ' Phần học khi mất mạng sẽ bật từ lần mở trang sau.' : ' Trình duyệt này không hỗ trợ học khi mất mạng.'); if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (q) { if (e.isConnected && q.usage) e.textContent += ' Trang đang dùng khoảng ' + mb(q.usage) + ' trên máy.'; }, function () {}); }
  function sizes() {
    if (!window.caches) return Promise.resolve({}); var o = {};
    return caches.open(CN).then(function (c) { return Promise.all(K.MON.map(function (x) { return Promise.all([x.f, 'assets/data-1/' + x.id + '.json'].map(function (u) { return c.match(new URL(u, location.href.split('#')[0]).href).then(function (r) { return r ? r.blob().then(function (b) { return b.size; }) : 0; }); })).then(function (a) { if (a[0]) o[x.id] = a[0] + a[1]; }); })); }).then(function () { return o; }, function () { return {}; });
  }
  function offline(V) {
    var off = H.off(); return sizes().then(function (S) { var e = V.querySelector('#of'); if (!e) return; var f = document.activeElement && document.activeElement.dataset.of;
      e.innerHTML = K.MON.map(function (x) { var on = !off[x.id]; return '<li><button type="button" class="r" role="switch" aria-checked="' + on + '" data-of="' + x.id + '">' + H.ic(x) + '<span class="t">' + x.t + '<small>' + (S[x.id] ? 'Đã tải, ' + mb(S[x.id]) : on ? (H.slim ? 'Chưa tải, sẽ tải khi bạn mở môn' : 'Chưa tải xong') : 'Không tải sẵn') + '</small></span><span class="sw" aria-hidden="true"></span></button></li>'; }).join(''); if (f) { f = e.querySelector('[data-of="' + f + '"]'); if (f) f.focus({ preventScroll: true }); } });
  }
  function one(V, x, was) {
    if (!was && !navigator.onLine) { H.toast('Cần có mạng để tải môn này.'); return; }
    cfg(function (c) { c.off = c.off || {}; if (was) c.off[x.id] = 1; else delete c.off[x.id]; });
    if (!SW || !SW.controller) { offline(V); return; }
    if (was) { SW.controller.postMessage({ del: [x.f, 'assets/data-1/' + x.id + '.json'] }); H.toast('Đã gỡ bản tải sẵn. Tiến độ vẫn giữ nguyên.'); } else { H.sync([x.f, 'assets/data-1/' + x.id + '.json']); H.toast('Đang tải ' + x.t + '…'); }
  }
  function pull(V, t) { if (!SW || !SW.controller) { H.toast('Chưa tải được. Đóng trang rồi mở lại.'); return; } V.querySelector('#um').textContent = t; V._w = 'tai'; H.sync(); offline(V); }
  function check(V) {
    var m = V.querySelector('#um'); if (!navigator.onLine) { m.textContent = 'Đang mất mạng nên chưa kiểm tra được.'; return; } if (!SW || !SW.controller) { location.reload(); return; }
    m.textContent = 'Đang kiểm tra…'; V._w = 'moi'; H.newC = []; SW.getRegistration().then(function (r) { if (r) r.update().catch(function () {}); }); SW.controller.postMessage({ keep: [], fresh: ['./'].concat(K.MON.map(function (x) { return x.f; }), 'assets/tim.json'), now: 1 });
  }
  return { open: function (r, V, off) {
    function done() { offline(V); var m = V.querySelector('#um'); if (!m || !V._w) return; if (V._w === 'tai') m.textContent = 'Đã tải xong.'; else { var n = (H.newC || []).filter(Boolean); m.textContent = n.length ? 'Đã tải bản mới. Tải lại trang để dùng.' : 'Bạn đang dùng bản mới nhất.'; } V._w = ''; }
    function onl() { net(V); } document.addEventListener('hub-off', done); addEventListener('online', onl); addEventListener('offline', onl);
    off(function () { V.onclick = null; document.removeEventListener('hub-off', done); removeEventListener('online', onl); removeEventListener('offline', onl); }); page(V);
  } };
})();
