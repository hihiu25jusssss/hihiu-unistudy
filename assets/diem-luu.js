/* Điểm lưu cho Vật lí, Tin học và Chuyên ngành, cùng cách dùng với các môn Toán.
   app: mã môn, name: tên môn, key: khóa tiến độ, get(): tiến độ hiện tại, set(o): thay tiến độ (trả về false nếu không ghi được),
   sum(): {n,t,wrong,any}, where(): đang ở đâu, hash(): link tới bài đang mở, busy(): đang thi dở, old(o,tên tệp): đọc tệp kiểu cũ */
window.DiemLuu = function (cfg) {
  'use strict';
  var KEY = cfg.key + '-saves', MAX = 10, dlg = null, armed = null, msg = '', bad = false, st = document.createElement('style');
  st.textContent = '.sv{border:0;border-radius:26px;padding:0 18px 22px;width:min(620px,calc(100vw - 24px));max-width:none;max-height:88vh;overflow:auto;margin:auto;background:var(--bg);color:var(--tx);box-shadow:var(--sh);font-size:var(--fs);transition:transform .35s var(--ez)}' +
    '.sv::backdrop{background:rgba(0,0,0,.4);animation:sv-f .3s both}.sv[open]{animation:sv-p .32s var(--ez)}.sv.closing{animation:sv-f .22s reverse both}.sv.closing::backdrop{animation:sv-f .22s reverse both}' +
    '@keyframes sv-f{from{opacity:0}}@keyframes sv-p{from{opacity:0;transform:scale(.96)}}@keyframes sv-u{from{transform:translateY(100%)}}@keyframes sv-d{to{transform:translateY(100%)}}' +
    '.sv-grab{display:none}.sv-head{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:14px;background:var(--bg);padding:12px 0 8px}.sv h2{margin:0;font-size:1.25em;line-height:1.25}.sv h3{margin:20px 0 8px;font-size:1em;font-weight:600}.sv p{margin:6px 0;font-size:.88em;color:var(--tx2)}' +
    '.sv-x{min-height:44px;padding:0 6px;font-weight:600;color:var(--acc)}.sv ul{list-style:none;margin:0;padding:0;background:var(--card);border-radius:20px;overflow:hidden}.sv li{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin:0;padding:12px 16px}.sv li+li{border-top:.5px solid var(--sep)}' +
    '.sv-i{flex:1 1 220px;min-width:0;overflow-wrap:anywhere}.sv-i b{display:block;font-weight:600}.sv-i span{font-size:.86em;color:var(--tx2)}.sv-a,.sv-new{display:flex;flex-wrap:wrap;gap:8px}.sv-new{margin-top:12px}.sv-new input{flex:1 1 190px;min-width:0;min-height:46px;border:0;border-radius:14px;background:var(--card);padding:0 14px}' +
    '.sv-b{min-height:44px;padding:0 15px;border-radius:14px;background:var(--fill);color:color-mix(in srgb,var(--acc) 84%,var(--tx));font-weight:600;font-size:.92em;transition:transform .3s var(--sp)}.sv-b:active{transform:scale(.95)}.sv-b.on{background:var(--acc);color:#fff}:root[data-t=dark] .sv-b.on{color:#000}' +
    '.sv .sv-m{background:color-mix(in srgb,var(--green) 16%,var(--card));color:var(--tx);border-radius:14px;padding:10px 14px}.sv .sv-m.bad{background:color-mix(in srgb,var(--red) 16%,var(--card))}.sv .sv-m:empty{display:none}.sv :focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '.sv-t{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);z-index:99;padding:12px 16px;border-radius:16px;background:var(--card);color:var(--tx);box-shadow:var(--sh);font-size:15px;line-height:1.4}.sv-ic{padding:0 11px}.sv-ic svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}.bar .bi{grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);gap:8px}.bar .tt{pointer-events:none}.bar .r{display:flex;justify-content:flex-end;align-items:center;gap:2px}' +
    '@media(max-width:699px){.sv{width:100%;max-height:90dvh;margin:auto 0 0;border-radius:26px 26px 0 0;padding-bottom:calc(22px + env(safe-area-inset-bottom))}.sv-grab{display:block;width:38px;height:5px;border-radius:9px;background:var(--tx3);opacity:.5;margin:8px auto 0}.sv-head{touch-action:none}.sv[open]{animation:sv-u .42s var(--ez)}.sv.closing{animation:sv-d .24s ease-in both}}' +
    '@media(prefers-reduced-motion:reduce){.sv,.sv::backdrop{animation:none!important}}@media print{.sv,.sv-t{display:none!important}}';
  document.head.appendChild(st);
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function p2(n) { return ('0' + n).slice(-2); }
  function day(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function when(t) { var d = new Date(+t || 0); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1); }
  function box() { var b = null; try { b = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!b || typeof b !== 'object') b = {}; if (!Array.isArray(b.list)) b.list = []; return b; }
  function put(b) { try { localStorage.setItem(KEY, JSON.stringify(b)); return true; } catch (e) { return false; } }
  function snap(name, kind) {
    var x = cfg.sum(), data = {}; data[cfg.key] = JSON.stringify(cfg.get());
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), app: cfg.app, name: name, kind: kind, at: Date.now(), hash: cfg.hash(), where: String(cfg.where()).slice(0, 60), n: x.n, t: x.t, wrong: x.wrong, data: data };
  }
  /* trả về tiến độ trong bản lưu, hoặc câu báo lỗi */
  function read(r) {
    var o;
    if (!r || typeof r !== 'object' || !r.data || typeof r.data !== 'object') return 'File này không phải file lưu của trang.';
    if (r.app === 'mon-hoc') { if (typeof r.data[cfg.key] !== 'string') return 'File lưu chung này không có tiến độ của ' + cfg.name + '.'; }
    else if (r.app !== cfg.app) return 'Đây là file lưu của môn khác, không phải ' + cfg.name + '.';
    try { o = JSON.parse(r.data[cfg.key]); } catch (e) { return 'File lưu bị hỏng.'; }
    if (!o || typeof o !== 'object' || !o.done || typeof o.done !== 'object' || Array.isArray(o.done)) return 'File lưu bị hỏng.';
    return o;
  }
  function apply(r) {
    if (cfg.busy()) return say('Bạn đang thi dở. Nộp bài hoặc thoát bài thi rồi hãy tải.', true);
    var o = read(r); if (typeof o === 'string') return say(o, true);
    var nm = String(r.name || 'file lưu').slice(0, 40), was = cfg.get(), b = box(), old = localStorage.getItem(KEY);
    b.list = b.list.filter(function (x) { return x.kind !== 'undo'; }); b.list.push(snap('Ngay trước khi tải “' + nm + '”', 'undo'));
    b.msg = 'Đã tải “' + nm + '”. Muốn quay lại thì mở Điểm lưu, chọn ô “Ngay trước khi tải”.';
    if (!put(b)) return say('Trình duyệt không cho lưu nên chưa tải gì cả.', true);
    if (!cfg.set(o)) { cfg.set(was); try { if (old === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, old); } catch (e) {} return say('Không đủ chỗ trong trình duyệt. Tiến độ hiện tại vẫn giữ nguyên.', true); }
    try { history.replaceState(history.state, '', typeof r.hash === 'string' && /^#bai-\w+$/.test(r.hash) ? r.hash : location.pathname + location.search); } catch (e) {}
    location.reload();
  }
  function say(t, x) { msg = t; bad = !!x; draw(); dlg.scrollTop = 0; }
  function btn(r, act, t, sure) { var a = armed && armed.id === r.id && armed.act === act; return '<button type="button" class="sv-b' + (a ? ' on' : '') + '" data-sv="' + act + '" data-id="' + esc(r.id) + '">' + (a ? sure : t) + '</button>'; }
  function row(r) {
    return '<li><div class="sv-i"><b>' + esc(r.name) + '</b><span>' + when(r.at) + ' · ' + esc(r.where || '') + ' · xong ' + (+r.n || 0) + '/' + (+r.t || 0) + ' bài' + (r.wrong ? ' · ' + (+r.wrong) + ' câu đang sai' : '') + '</span></div><div class="sv-a">' +
      btn(r, 'load', 'Tải', 'Bấm lần nữa để tải') + (r.kind === 'manual' ? btn(r, 'over', 'Ghi đè', 'Bấm lần nữa để ghi đè') : '') + btn(r, 'del', 'Xóa', 'Bấm lần nữa để xóa') + '</div></li>';
  }
  function draw() {
    var L = box().list.slice().sort(function (a, b) { return b.at - a.at; }), man = L.filter(function (r) { return r.kind === 'manual'; }), aut = L.filter(function (r) { return r.kind !== 'manual'; });
    var i = dlg.querySelector('#sv-name'), typed = i ? i.value : '';
    dlg.innerHTML = '<div class="sv-grab" aria-hidden="true"></div><div class="sv-head"><h2 id="sv-title">Điểm lưu · ' + esc(cfg.name) + '</h2><button type="button" class="sv-x" data-sv="close">Xong</button></div>' +
      '<p>Tiến độ vẫn tự lưu sau mỗi lần bấm. Điểm lưu là bản chụp để quay lại khi cần.</p><p class="sv-m' + (bad ? ' bad' : '') + '" role="status">' + esc(msg) + '</p>' +
      '<form class="sv-new"><input id="sv-name" type="text" maxlength="40" autocomplete="off" aria-label="Tên điểm lưu" placeholder="Tên, ví dụ: Xong Chương 1" value="' + esc(typed) + '"><button type="submit" class="sv-b on">Lưu điểm mới</button></form>' +
      '<h3>Điểm bạn lưu (' + man.length + '/' + MAX + ')</h3>' + (man.length ? '<ul>' + man.map(row).join('') + '</ul>' : '<p>Chưa có điểm nào.</p>') +
      (aut.length ? '<h3>Tự động</h3><ul>' + aut.map(row).join('') + '</ul>' : '') +
      '<h3>Sao lưu ra file</h3><p>Dùng khi đổi máy, đổi trình duyệt hoặc trước khi xóa dữ liệu duyệt web.</p><div class="sv-a"><button type="button" class="sv-b" data-sv="export">Tải file lưu về máy</button><button type="button" class="sv-b" data-sv="import">Mở file lưu</button><input type="file" accept=".json,application/json" hidden></div>';
  }
  function open() {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'sv'; dlg.setAttribute('aria-labelledby', 'sv-title'); document.body.appendChild(dlg);
      dlg.addEventListener('click', click); dlg.addEventListener('cancel', function (e) { if (e.target !== dlg) return; e.preventDefault(); shut(); }); drag();
      dlg.addEventListener('keydown', function (e) { if (e.key !== 'Escape') e.stopPropagation(); });
      dlg.addEventListener('submit', function (e) {
        e.preventDefault(); var b = box(), i = dlg.querySelector('#sv-name');
        if (b.list.filter(function (r) { return r.kind === 'manual'; }).length >= MAX) return say('Đã đủ ' + MAX + ' điểm. Hãy ghi đè hoặc xóa một điểm cũ.', true);
        var r = snap(i.value.trim() || String(cfg.where()).slice(0, 40), 'manual'); b.list.push(r); armed = null;
        if (!put(b)) return say('Trình duyệt không cho lưu. Hãy dùng “Tải file lưu về máy”.', true);
        i.value = ''; say('Đã lưu “' + r.name + '”.');
      });
      dlg.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0]; if (!f) return;
        if (f.size > 5e6) return say('File quá lớn, không phải file lưu của trang.', true);
        f.text().then(function (t) {
          var r; try { r = JSON.parse(t); } catch (x) { return say('File này không phải file lưu của trang.', true); }
          if (r && r.done && !r.data) { var o = cfg.old(r, f.name); if (typeof o === 'string') return say(o, true); r = { app: cfg.app, name: f.name.replace(/\.json$/, ''), data: {} }; r.data[cfg.key] = JSON.stringify(o); }
          apply(r);
        }, function () { say('Không đọc được file.', true); });
      });
    }
    if (dlg.open) return; armed = null; msg = ''; draw(); dlg.showModal();
  }
  function shut() {
    if (!dlg.open || dlg.classList.contains('closing')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dlg.close();
    dlg.classList.add('closing'); setTimeout(function () { dlg.classList.remove('closing'); dlg.style.transform = ''; dlg.close(); }, 230);
  }
  function drag() {
    var y0 = null, dy = 0;
    dlg.addEventListener('pointerdown', function (e) { if (e.target.closest('.sv-grab,.sv-head') && !e.target.closest('button') && innerWidth < 700) { y0 = e.clientY; dy = 0; dlg.setPointerCapture(e.pointerId); dlg.style.transition = 'none'; } });
    dlg.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); dlg.style.transform = 'translateY(' + dy + 'px)'; });
    function up() { if (y0 === null) return; y0 = null; dlg.style.transition = ''; if (dy > 110) shut(); else dlg.style.transform = ''; }
    dlg.addEventListener('pointerup', up); dlg.addEventListener('pointercancel', up);
  }
  function click(e) {
    if (e.target === dlg) { var q = dlg.getBoundingClientRect(); if (e.clientY < q.top || e.clientY > q.bottom || e.clientX < q.left || e.clientX > q.right) shut(); return; }
    var t = e.target.closest('[data-sv]'); if (!t) return;
    var act = t.getAttribute('data-sv'), id = t.getAttribute('data-id'), b = box(), r = b.list.filter(function (x) { return x.id === id; })[0];
    if (act === 'close') return shut();
    if (act === 'import') { var f = dlg.querySelector('input[type=file]'); f.value = ''; return f.click(); }
    if (act === 'export') {
      var d = new Date(), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(snap('File lưu ' + when(d.getTime()), 'file'))], { type: 'application/json' }));
      a.download = 'luu-' + cfg.slug + '-' + day(d) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      return say('Đã xuất file ' + a.download + '.');
    }
    if (!r) return draw();
    if (!armed || armed.id !== id || armed.act !== act) { armed = { id: id, act: act }; draw(); var g = dlg.querySelector('[data-sv="' + act + '"][data-id="' + id + '"]'); if (g) g.focus(); return; }
    armed = null;
    if (act === 'load') return apply(r);
    if (act === 'del') b.list = b.list.filter(function (x) { return x !== r; });
    if (act === 'over') { var n = snap(r.name, 'manual'); n.id = r.id; b.list[b.list.indexOf(r)] = n; }
    if (put(b)) say((act === 'del' ? 'Đã xóa “' : 'Đã ghi đè “') + r.name + '”.'); else say('Trình duyệt không cho lưu.', true);
  }
  /* mỗi ngày tự chụp một bản lúc mở trang, giữ 3 bản gần nhất */
  (function () {
    var b = box(), today = day(new Date()), m = b.msg, ch = false;
    if (m) { delete b.msg; ch = true; }
    if (b.auto !== today && !m && cfg.sum().any) {
      b.list.push(snap('Đầu ngày ' + today.slice(8) + '/' + today.slice(5, 7), 'auto')); b.auto = today; ch = true;
      var old = b.list.filter(function (x) { return x.kind === 'auto'; }).slice(0, -3); b.list = b.list.filter(function (x) { return old.indexOf(x) < 0; });
    }
    if (ch) put(b);
    if (m) { var t = document.createElement('div'); t.className = 'sv-t'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 8000); }
  })();
  var ic = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.500h11a1 1 0 0 1 1 1V21L12 16.500 5.500 21V4.500a1 1 0 0 1 1-1z"/></svg>';
  return { open: open, icon: function (to) { var b = document.createElement('button'); b.className = 'back sv-ic'; b.type = 'button'; b.setAttribute('aria-label', 'Điểm lưu'); b.innerHTML = ic; b.onclick = open; to.append(b); } };
};
