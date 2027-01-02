/* Công cụ đọc dùng chung cho 12 môn: nhớ chỗ đang đọc, tính giờ học, mục lục, cỡ chữ, tập trung, ghi chú, dấu trang, tô đậm, chép LaTeX.
   Không sửa nội dung bài: tô đậm dùng CSS Custom Highlight nên DOM của môn giữ nguyên. Cần lich.js và kho.js. */
(function () {
  'use strict';
  if (!window.KHO || !window.LICH) return;
  var K = KHO, D = document, file = decodeURIComponent(location.pathname.split('/').pop()), X = K.MON.filter(function (x) { return x.f === file; })[0]; if (!X) return;
  var app = window.__app && __app.top ? __app : null, now = null, RM = matchMedia('(prefers-reduced-motion:reduce)');
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function vis(e) { return e && e.offsetParent !== null; }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function cfg() { return K.read('hub_cfg_v1') || {}; }
  function setCfg(k, v) { var c = cfg(); c[k] = v; K.put('hub_cfg_v1', c); }

  var st = el('style'); st.textContent =
    '.bh,.bh-pill,.bh-pop,.bh-toast,.bh-cr{--k:var(--surface,var(--card));--t:var(--tx,var(--text));--u:var(--tx2,var(--text-muted));--a:var(--acc,var(--primary))}' +
    '.bh{border:0;padding:0;width:min(560px,100%);max-width:none;max-height:88dvh;margin:auto;overflow:auto;overscroll-behavior:contain;border-radius:26px;background:var(--bg);color:var(--t);font:17px/1.45 var(--font-sans,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif)}.bh::backdrop{background:rgba(0,0,0,.4)}' +
    '.bh[open]{animation:bh-u .4s cubic-bezier(.32,.72,0,1)}@keyframes bh-u{from{transform:translateY(40px);opacity:0}}@media(max-width:599px){.bh{width:100%;margin:auto 0 0;border-radius:26px 26px 0 0}}' +
    '.bh-h{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px 6px;background:var(--bg)}.bh h2{margin:0;font-size:22px;line-height:1.3;color:inherit;border:0;padding:0}.bh h3{margin:20px 6px 8px;font-size:15px;font-weight:600;color:var(--u)}.bh-b{padding:0 16px calc(24px + env(safe-area-inset-bottom))}' +
    '.bh button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}.bh :focus-visible,.bh-pill:focus-visible,.bh-pop :focus-visible{outline:3px solid var(--a);outline-offset:2px}.bh .bh-x{min-height:44px;padding:0 4px;color:var(--a);font-weight:600}' +
    '.bh ul{list-style:none;margin:0;padding:0;background:var(--k);border-radius:20px;overflow:hidden}.bh li{margin:0;display:flex;align-items:center}.bh li::before{content:none}.bh li+li{box-shadow:inset 0 .5px 0 var(--sep)}.bh li>button.g{flex:1;min-width:0;min-height:48px;padding:9px 16px;text-align:left;overflow-wrap:anywhere}.bh li>button.g:active{background:var(--fill)}.bh li.s3>button.g{padding-left:32px}.bh li small{display:block;color:var(--u);font-size:14px}.bh li .x{min-width:48px;min-height:48px;color:var(--u)}.bh li .on{color:var(--a);font-weight:600}' +
    '.bh-sg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:var(--fill);border-radius:14px;padding:3px}.bh .bh-sg button{min-height:42px;border-radius:11px}.bh .bh-sg [aria-pressed=true]{background:var(--k);font-weight:600;box-shadow:inset 0 0 0 2px var(--a)}' +
    '.bh textarea{width:100%;min-height:96px;box-sizing:border-box;font:16px/1.5 inherit;font-family:inherit;color:inherit;background:var(--k);border:0;border-radius:16px;padding:12px 16px;resize:vertical}.bh p{margin:8px 6px 0;color:var(--u);font-size:14px}.bh mark{background:rgba(255,204,0,.42);color:inherit;border-radius:3px}' +
    '.bh-pill{position:fixed;z-index:60;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom));display:flex;align-items:center;min-height:46px;padding:0 20px;border:0;border-radius:23px;background:var(--a);color:var(--bh-on,#fff);font:600 16px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.18);cursor:pointer;animation:bh-p .3s ease-out}@keyframes bh-p{from{opacity:0;transform:translate(-50%,12px)}}' +
    '.bh-pop{position:absolute;z-index:70;display:flex;border-radius:14px;background:#2c2c2e;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.28);font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;overflow:hidden}.bh-pop button{min-height:44px;padding:0 16px;border:0;background:none;color:inherit;font:inherit;cursor:pointer}' +
    '.bh-toast{position:fixed;z-index:99;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);padding:12px 18px;border-radius:16px;background:#2c2c2e;color:#fff;font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;animation:bh-p .25s ease-out}' +
    '.bh-cr{display:flex;flex-wrap:wrap;gap:0 6px;align-items:center;margin:0 0 6px;font-size:14px;line-height:1.4;color:var(--u)}.bh-cr a{color:var(--a);text-decoration:none;padding:6px 0}.bh-cr i{font-style:normal;opacity:.6}' +
    '.bh-bar{position:fixed;z-index:61;top:0;left:0;height:3px;width:100%;transform-origin:0 0;transform:scaleX(0);background:var(--primary);pointer-events:none}' +
    '.bh-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}button.bh-ic[hidden]{display:none}' +
    'html.bh-focus .ios-tabs,html.bh-focus #tabs,html.bh-focus .header-nav,html.bh-focus [data-save-open],html.bh-focus .sv-ic,html.bh-focus .lesson-toc{display:none!important}' +
    'html.bh-copy mjx-container,html.bh-copy .katex,html.bh-copy math{outline:2px dashed var(--a,#5856d6);outline-offset:3px;border-radius:4px;cursor:copy}html.bh-copy{--a:var(--acc,var(--primary))}' +
    '::highlight(bh){background-color:rgba(255,204,0,.42)}@media print{.bh-pill,.bh-pop,.bh-toast,.bh-bar,.bh-ic{display:none!important}}@media(prefers-reduced-motion:reduce){.bh,.bh-pill,.bh-toast{animation:none!important}}';
  D.head.appendChild(st);

  var TT = 0, T = el('div', 'bh-toast'); T.setAttribute('role', 'status'); T.hidden = true; D.body.appendChild(T);
  function toast(t) { T.textContent = t; T.hidden = false; clearTimeout(TT); TT = setTimeout(function () { T.hidden = true; }, 2600); }

  if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.moi === 'trang') toast('Môn này vừa có bản mới. Đóng rồi mở lại trang để dùng.'); }); navigator.serviceWorker.startMessages(); }

  /* bài đang mở: {id, root: vùng nội dung, sc: phần tử cuộn, t: tên, h: link} */
  function cur() {
    if (app) { var s = app.top(); if (!s || !s.opt || !s.opt.lid) return null; var l = (app.les || (app.les = app.D.lessons.reduce(function (o, x) { o[x.id] = x; return o; }, {})))[s.opt.lid]; return { id: s.opt.lid, root: s.inn, sc: s.scr, t: l.t, h: '#bai-' + s.opt.lid, sec: s, ch: (app.D.ch || [])[l.ch] }; }
    var m = location.hash.match(X.s === 'd' ? /^#(\d\d)-[a-z]/ : /^#lesson-(\d\d)/), h = m && $$(X.s === 'd' ? '.hero h1' : '.lesson-hero h1,.lesson-header h1').filter(vis)[0]; if (!h) return null;
    return { id: m[1], root: h.parentElement.parentElement, sc: D.scrollingElement, t: h.textContent.trim(), h: '#' + location.hash.slice(1).split('/')[0], hero: h.parentElement };
  }
  function noMath(n) { return n.parentElement.closest('mjx-container,.katex,math,script,style,textarea,.bh-cr'); }

  /* ---- vị trí đọc: nhớ khối đang ở đầu màn hình, nên đổi cỡ chữ hay xoay máy vẫn đúng chỗ ---- */
  var BL = 'h2,h3,p,li,tr,pre,.callout,.box', HEAD = 70;
  function blocks(c) { return $$(BL, c.root).filter(vis); }
  function where(c) {
    var b = blocks(c), i, r; if (c.sc.scrollTop < 240) return null;
    for (i = 0; i < b.length; i++) { r = b[i].getBoundingClientRect(); if (r.bottom > HEAD) return { i: i, o: Math.round(r.top - HEAD), q: b[i].textContent.trim().slice(0, 40), y: Math.round(c.sc.scrollTop / Math.max(1, c.sc.scrollHeight - c.sc.clientHeight) * 100) }; }
    return null;
  }
  function jump(c, p) {
    var b = blocks(c), e = b[p.i]; if (!e || e.textContent.trim().slice(0, 40) !== p.q) e = b.filter(function (x) { return p.q && x.textContent.trim().slice(0, 40) === p.q; })[0] || e; if (!e) return;
    c.sc.scrollTop += e.getBoundingClientRect().top - HEAD - p.o;
  }
  function savePos() {
    if (!now) return; var c = cur(); if (!c || c.id !== now.id) return; var p = K.pos()[X.id] || {}, w = where(c), L = p.l || {};
    if (w) L[c.id] = w; else delete L[c.id];
    K.setPos(X.id, { id: c.id, t: c.t, h: c.h, at: Date.now(), y: w ? w.y : 0, l: L });
  }

  /* ---- giờ học: chỉ đếm khi trang đang mở và có thao tác trong 2 phút gần nhất ---- */
  var act = Date.now(), acc = 0, lastT = Date.now();
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (e) { addEventListener(e, function () { act = Date.now(); }, { passive: true, capture: true }); });
  function tick() { var n = Date.now(), d = (n - lastT) / 1e3; lastT = n; if (!D.hidden && n - act < 12e4 && d < 60) acc += d; if (acc >= 30) { K.time(X.id, acc); acc = 0; } }
  function flush() { tick(); if (acc >= 1) { K.time(X.id, acc); acc = 0; } K.track(X); savePos(); }
  K.seed(); K.track(X); setInterval(tick, 10e3); setInterval(function () { if (!D.hidden) { K.track(X); savePos(); } }, 20e3);
  D.addEventListener('visibilitychange', function () { if (D.hidden) flush(); else { lastT = act = Date.now(); } }); addEventListener('pagehide', flush);
  K.put('hub_last', X.f); setTimeout(function () { K.auto(); }, 4000);

  /* ---- tô đậm ---- */
  var HL = window.Highlight && CSS.highlights ? new Highlight() : null; if (HL) CSS.highlights.set('bh', HL);
  function key(c) { return X.id + ':' + c.id; }
  function textMap(c) { var w = D.createTreeWalker(c.root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return noMath(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), a = [], s = '', n; while ((n = w.nextNode())) { a.push([s.length, n]); s += n.data; } return { a: a, s: s }; }
  function at(m, i, end) { for (var k = m.a.length - 1; k >= 0; k--) if (end ? m.a[k][0] < i : m.a[k][0] <= i) return [m.a[k][1], i - m.a[k][0]]; return null; }
  function find(m, h) { var best = -1, i = -1, sc, top = -1; while ((i = m.s.indexOf(h.q, i + 1)) >= 0) { var b = m.s.slice(Math.max(0, i - h.p.length), i); sc = 0; while (sc < h.p.length && b[b.length - 1 - sc] === h.p[h.p.length - 1 - sc]) sc++; if (sc > top) { top = sc; best = i; } } return best; }
  function range(m, h) { var i = find(m, h); if (i < 0) return null; var a = at(m, i), b = at(m, i + h.q.length, 1), r = D.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]); return r; }
  function paint() { var c = cur(); if (!HL) return; HL.clear(); if (!c) return; var L = K.notes().h[key(c)]; if (!L || !L.length) return; var m = textMap(c); L.forEach(function (h) { var r = range(m, h); if (r) HL.add(r); }); }
  var pop = null; function unpop() { if (pop) { pop.remove(); pop = null; } }
  function selection() {
    var s = getSelection(), c = cur(); if (!c || !s.rangeCount || s.isCollapsed) return null; var r = s.getRangeAt(0); if (!c.root.contains(r.commonAncestorContainer) || (r.startContainer.parentElement && r.startContainer.parentElement.closest('textarea,input'))) return null;
    var m = textMap(c), a = null, b = null; m.a.forEach(function (x) { if (!r.intersectsNode(x[1])) return; var s0 = x[1] === r.startContainer ? r.startOffset : 0, e0 = x[1] === r.endContainer ? r.endOffset : x[1].data.length; if (e0 <= s0) return; if (a === null) a = x[0] + s0; b = x[0] + e0; });
    if (a === null) return null; while (a < b && /\s/.test(m.s[a])) a++; while (b > a && /\s/.test(m.s[b - 1])) b--; if (b - a < 2 || b - a > 1500) return null;
    return { h: { q: m.s.slice(a, b), p: m.s.slice(Math.max(0, a - 32), a), t: Date.now() }, r: r.getBoundingClientRect() };
  }
  D.addEventListener('selectionchange', function () { clearTimeout(D._bh); D._bh = setTimeout(function () {
    var s = selection(); unpop(); if (!s || D.querySelector('dialog[open]')) return;
    pop = el('div', 'bh-pop'); [['Tô đậm', 0], ['Ghi chú', 1]].forEach(function (b) { var x = el('button', '', b[0]); x.type = 'button'; x.addEventListener('pointerdown', function (e) { e.preventDefault(); }); x.onclick = function () {
      var c = cur(), o = K.notes(), k = key(c); if (b[1]) { var t = o.n[k] || { t: '' }; t.t += (t.t ? '\n\n' : '') + '“' + s.h.q + '”\n'; t.at = Date.now(); o.n[k] = t; }
      (o.h[k] = o.h[k] || []).push(s.h); if (!K.put('hub_notes_v1', o)) toast('Bộ nhớ trình duyệt đã đầy nên chưa lưu được.'); getSelection().removeAllRanges(); unpop(); paint(); if (b[1]) open('note'); else toast(HL ? 'Đã tô. Xem lại trong Công cụ đọc.' : 'Đã lưu đoạn này trong Công cụ đọc.');
    }; pop.appendChild(x); });
    D.body.appendChild(pop); var w = pop.offsetWidth, y = s.r.bottom + 12; if (y + 50 > innerHeight) y = Math.max(60, s.r.top - 56);
    pop.style.left = Math.min(innerWidth - w - 8, Math.max(8, s.r.left + s.r.width / 2 - w / 2)) + scrollX + 'px'; pop.style.top = y + scrollY + 'px';
  }, 260); });

  /* ---- chép LaTeX ---- */
  function tex(e) {
    var m = e.closest('mjx-container'), a; if (m) { try { a = [].slice.call(MathJax.startup.document.math).filter(function (x) { return x.typesetRoot === m; })[0]; if (!a) for (var i = MathJax.startup.document.math.list, n = i.next; n !== i; n = n.next) if (n.data && n.data.typesetRoot === m) return n.data.math; } catch (x) {} return a ? a.math : ''; }
    m = e.closest('.katex'); if (m) { a = m.querySelector('annotation'); return a ? a.textContent : ''; } return '';
  }
  function copy(t, ok) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(function () { var a = el('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(a); a.select(); var k = D.execCommand('copy'); a.remove(); if (!k) throw 0; }).then(function () { toast(ok); }, function () { toast('Trình duyệt không cho chép.'); }); }
  function copyMode(on) { D.documentElement.classList.toggle('bh-copy', on); if (on) toast('Chạm vào công thức để chép. Chạm chỗ trống để thôi.'); }
  D.addEventListener('click', function (e) {
    if (!D.documentElement.classList.contains('bh-copy') || e.target.closest('dialog,.bh-pill')) return; var f = e.target.closest('mjx-container,.katex,math'); e.preventDefault(); e.stopPropagation();
    if (!f) { copyMode(false); return toast('Đã thôi chép công thức.'); } var t = tex(f); t ? copy(t.trim(), 'Đã chép: ' + t.trim().slice(0, 60)) : toast('Công thức này không kèm mã LaTeX.');
  }, true);

  /* ---- cỡ chữ, tập trung ---- */
  var Z = [.9, 1, 1.12, 1.25, 1.4];
  function fit() { var z = Z[cfg().z == null ? 1 : cfg().z] || 1, c = cur(); if (c) $$(':scope > *', c.root).forEach(function (e) { e.style.zoom = z === 1 ? '' : z; }); }
  /* khung cuộn ngang (công thức dài, bảng, hình rộng) phải tới được bằng bàn phím; chờ công thức dựng xong mới đo được */
  function keyScroll() { var c = cur(); if (c) $$('.m.d,.tw,figure,mjx-container,.katex-display,.table-wrap,pre', c.root).forEach(function (e) { if (e.tabIndex < 0 && e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)) e.tabIndex = 0; }); }
  function focus(on) { D.documentElement.classList.toggle('bh-focus', on); pill(); if (on) pill('Thoát tập trung', function () { focus(false); }); }
  var P = null; function pill(t, f) { if (P) { P.remove(); P = null; } if (!t) return; P = el('button', 'bh-pill', esc(t)); P.type = 'button'; P.onclick = function () { pill(); f(); }; if (D.documentElement.dataset.t === 'dark' || getComputedStyle(D.documentElement).colorScheme === 'dark') P.style.setProperty('--bh-on', '#000'); D.body.appendChild(P); }

  /* ---- hộp công cụ ---- */
  var dlg = null, MUC = null, TM = 0;
  function muc() { return MUC ? Promise.resolve(MUC) : fetch('assets/data-1/muc.json').then(function (r) { return r.json(); }).then(function (o) { return MUC = o[X.id]; }); }
  function heads(c) { return $$('h2,h3', c.root).filter(function (h) { return vis(h) && h.textContent.trim() && !h.closest('.bh-cr,.sim,.kt,.widget-card'); }); }
  function rows(a) { return '<ul>' + a.join('') + '</ul>'; }
  function label(h) { var c = h.cloneNode(true); $$('mjx-assistive-mml,.katex-mathml', c).forEach(function (x) { x.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
  function open(to) {
    var c = cur(); if (!c) return; savePos(); unpop();
    if (!dlg) { dlg = el('dialog', 'bh'); dlg.setAttribute('aria-labelledby', 'bh-t'); D.body.appendChild(dlg); dlg.addEventListener('click', click); dlg.addEventListener('close', function () { note(); }); dlg.addEventListener('input', function (e) { if (e.target.matches('textarea')) { clearTimeout(TM); TM = setTimeout(note, 400); } }); }
    draw(c); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; if (to === 'note') { var t = dlg.querySelector('textarea'); t.focus(); t.selectionStart = t.value.length; }
  }
  function draw(c) {
    var H = heads(c), o = K.notes(), k = key(c), hl = o.h[k] || [], z = cfg().z == null ? 1 : cfg().z, on = K.marks().les[k]; dlg._c = c; dlg._h = H;
    dlg.innerHTML = '<div class="bh-h"><h2 id="bh-t">Công cụ đọc</h2><button type="button" class="bh-x" data-a="close">Xong</button></div><div class="bh-b">' +
      rows(['<li><button type="button" class="g" data-a="mark" aria-pressed="' + !!on + '"><span class="' + (on ? 'on' : '') + '">' + (on ? 'Đã đánh dấu bài này, bấm để bỏ' : 'Đánh dấu bài này') + '</span></button></li>', '<li><button type="button" class="g" data-a="focus">Chế độ tập trung<small>Ẩn thanh menu, chỉ còn bài học</small></button></li>'].concat($$('mjx-container,.katex', c.root).length ? ['<li><button type="button" class="g" data-a="copy">Chép công thức LaTeX<small>Rồi chạm vào công thức cần chép</small></button></li>'] : [])) +
      '<h3>Cỡ chữ của bài</h3><div class="bh-sg">' + Z.map(function (v, i) { return '<button type="button" data-z="' + i + '" aria-pressed="' + (i === z) + '" aria-label="' + Math.round(v * 100) + ' phần trăm"><span style="font-size:' + (13 + i * 2) + 'px">A</span></button>'; }).join('') + '</div>' +
      (H.length ? '<h3>Mục lục</h3>' + rows(H.map(function (h, i) { return '<li class="' + (h.tagName === 'H3' ? 's3' : '') + '"><button type="button" class="g" data-i="' + i + '">' + esc(label(h)) + '</button></li>'; })) : '') +
      '<h3><label for="bh-n">Ghi chú của bài</label></h3><textarea id="bh-n" maxlength="20000" placeholder="Viết bằng lời của bạn: ý chính, chỗ còn vướng…"></textarea><p>Tự lưu khi bạn gõ. Muốn tô đậm, bôi chọn một đoạn trong bài rồi bấm Tô đậm.</p>' +
      (hl.length ? '<h3>Đoạn đã tô</h3>' + rows(hl.map(function (h, i) { return '<li><button type="button" class="g" data-hl="' + i + '"><mark>' + esc(h.q.slice(0, 160)) + (h.q.length > 160 ? '…' : '') + '</mark></button><button type="button" class="x" data-del="' + i + '" aria-label="Bỏ tô đoạn này">✕</button></li>'; })) : '') +
      '<div id="bh-nx"></div></div>';
    dlg.querySelector('textarea').value = (o.n[k] || { t: '' }).t;
    muc().then(function (m) {
      if (!dlg.open || dlg._c !== c) return; var i = m.les.findIndex(function (l) { return l.i === c.id; }), a = [];
      [[i - 1, 'Bài trước'], [i + 1, 'Bài sau']].forEach(function (p) { var l = m.les[p[0]]; if (l) a.push('<li><button type="button" class="g" data-go="' + l.h + '" data-id="' + l.i + '"><small>' + p[1] + '</small>' + esc(l.t) + '</button></li>'); });
      dlg.querySelector('#bh-nx').innerHTML = '<h3>Chuyển bài</h3>' + rows(a);
    }).catch(function () {});
  }
  function note() { var t = dlg && dlg.querySelector('textarea'); if (!t || !dlg._c) return; var o = K.notes(), k = key(dlg._c), v = t.value; if ((o.n[k] || { t: '' }).t === v) return; if (v.trim()) o.n[k] = { t: v, at: Date.now() }; else delete o.n[k]; if (!K.put('hub_notes_v1', o)) toast('Bộ nhớ trình duyệt đã đầy nên chưa lưu được ghi chú.'); }
  function to(c, y) { c.sc.scrollTo({ top: c.sc.scrollTop + y - HEAD, behavior: RM.matches ? 'auto' : 'smooth' }); }
  function click(e) {
    if (e.target === dlg) return dlg.close(); var b = e.target.closest('button'), c = dlg._c; if (!b) return; var d = b.dataset;
    if (d.a === 'close') dlg.close();
    else if (d.a === 'mark') { toast(K.mark('les', key(c)) ? 'Đã đánh dấu. Xem ở trang chủ, mục Ôn tập.' : 'Đã bỏ dấu.'); note(); draw(c); }
    else if (d.a === 'focus') { dlg.close(); focus(true); }
    else if (d.a === 'copy') { dlg.close(); copyMode(true); }
    else if (d.z) { var w = where(c); setCfg('z', +d.z); fit(); if (w) jump(c, w); $$('[data-z]', dlg).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    else if (d.i) { var h = dlg._h[d.i]; dlg.close(); to(c, h.getBoundingClientRect().top); }
    else if (d.hl) { var r = range(textMap(c), K.notes().h[key(c)][d.hl]); dlg.close(); if (!r) return toast('Đoạn này đang nằm trong phần chưa mở.'); var R = r.getBoundingClientRect(); if (!R.height) return toast('Đoạn này đang nằm trong phần chưa mở.'); to(c, R.top - 80); }
    else if (d.del) { note(); var o = K.notes(); o.h[key(c)].splice(+d.del, 1); if (!o.h[key(c)].length) delete o.h[key(c)]; K.put('hub_notes_v1', o); paint(); draw(c); }
    else if (d.go) { dlg.close(); if (app) app.openL(d.id, 1); else location.hash = d.go; }
  }

  /* ---- gắn vào bài mỗi khi đổi màn hình ---- */
  var IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M4 12h16M4 18h7M18 3.500v5M15.500 6h5"/></svg>', B = null, bar = null;
  function button(c) {
    if (app) { if (c && !c.sec.querySelector('.bh-ic')) { var s = c.sec.querySelector('.sv-ic'), b = el('button', 'back bh-ic', IC); b.type = 'button'; b.setAttribute('aria-label', 'Công cụ đọc'); b.onclick = function () { open(); }; if (s) s.before(b); else c.sec.right.prepend(b); } return; }
    if (!B || !B.isConnected) { var v = $$('[data-save-open]').filter(vis)[0]; if (!v) return; B = el('button', 'icon-btn bh-ic', IC); B.type = 'button'; B.setAttribute('aria-label', 'Công cụ đọc'); B.onclick = function () { open(); }; v.before(B); }
    B.hidden = !c;
    if (!bar) { bar = el('div', 'bh-bar'); bar.setAttribute('aria-hidden', 'true'); D.body.appendChild(bar); addEventListener('scroll', function () { if (bar.hidden) return; var s = D.scrollingElement; bar.style.transform = 'scaleX(' + Math.min(1, s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight)) + ')'; }, { passive: true }); } bar.hidden = !c;
  }
  function crumb(c) {
    if (c.root.querySelector('.bh-cr')) return; var n = el('nav', 'bh-cr'), ch = c.ch ? c.ch.t : ''; n.setAttribute('aria-label', 'Vị trí của bài');
    n.innerHTML = '<a href="./#/mon">Môn học</a><i aria-hidden="true">›</i><span>' + esc(X.t) + '</span>' + (ch ? '<i aria-hidden="true">›</i><span>' + esc(ch) + '</span>' : '');
    var h = c.hero || c.root; h.insertBefore(n, h.firstChild);
  }
  function sync() {
    var c = cur(), same = c && now && c.id === now.id && c.root === now.root; if (same || (!c && !now)) { if (c && !app && !c.root.querySelector('.bh-cr')) { crumb(c); fit(); } return; }
    unpop(); if (P && !D.documentElement.classList.contains('bh-focus')) pill(); if (!c) { now = null; focus(false); copyMode(false); button(null); if (HL) HL.clear(); return; }
    now = c; button(c); crumb(c); fit(); setTimeout(keyScroll, 1200); setTimeout(keyScroll, 5000); var p = (K.pos()[X.id] || { l: {} }).l || {}, w = p[c.id], auto = false; try { auto = sessionStorage.getItem('hub_resume') === X.id; sessionStorage.removeItem('hub_resume'); } catch (e) {}
    [300, 1500, 4000].forEach(function (t) { setTimeout(function () { if (now === c) paint(); }, t); });
    if (w && w.y > 3 && w.y < 97 && !/\//.test(location.hash)) { if (auto) { var go = function () { if (now === c && !c.moved) jump(c, w); }; addEventListener('pointerdown', function () { c.moved = 1; }, { once: true }); addEventListener('wheel', function () { c.moved = 1; }, { once: true, passive: true }); [60, 400, 1200].forEach(function (t) { setTimeout(go, t); }); } else if (c.sc.scrollTop < 240) { pill('Tới chỗ đang đọc dở', function () { jump(c, w); }); setTimeout(function () { if (now === c && !D.documentElement.classList.contains('bh-focus')) pill(); }, 9000); } }
    var pc = K.pos()[X.id] || { l: {} }; K.setPos(X.id, { id: c.id, t: c.t, h: c.h, at: Date.now(), y: w ? w.y : 0, l: pc.l || {} });
  }
  /* màn hình của môn đổi bằng nhiều cách (link, vuốt, nút quay lại), nên soi lại định kỳ; phép soi chỉ đọc vài thuộc tính */
  setInterval(function () { if (!D.hidden) sync(); }, 350); addEventListener('hashchange', function () { setTimeout(sync, 30); }); setTimeout(sync, 60);
  var sT = 0; addEventListener('scroll', function () { clearTimeout(sT); sT = setTimeout(savePos, 700); }, { passive: true, capture: true });
  D.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || D.querySelector('dialog[open]')) return; if (D.documentElement.classList.contains('bh-copy')) copyMode(false); else if (D.documentElement.classList.contains('bh-focus')) focus(false); });
  window.__bh = { cur: cur, open: open, flush: flush, paint: paint };
})();
