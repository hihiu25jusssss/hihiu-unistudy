/* Học được khi mất mạng.
   Trang: trả ngay bản đã lưu, đồng thời lấy bản mới cho lần mở sau; nội dung có đổi thì báo cho trang đang mở.
   assets/: thư viện, phông, ảnh, mã chung (nen-N) và dữ liệu (data-N) dùng thẳng bản đã lưu. Khi sửa nen-N hoặc data-N, đổi N ở tên thư mục và ở mọi chỗ trỏ tới.
   Không đụng tới localStorage và IndexedDB, nên cập nhật không làm mất tiến độ. */
var C = 'mon-hoc', run = Promise.resolve(), NEN = ['hub.css', 'lich.js', 'kho.js', 'hub.js', 'ban-hoc.js', 'hub-kh.js', 'hub-on.js', 'hub-thi.js', 'hub-tc.js', 'hub-tk.js', 'hub-cd.js', 'mo-phong.js'].map(function (f) { return 'assets/nen-1/' + f; }).concat('assets/data-1/muc.json');
function key(u) { u = new URL(u, self.registration.scope); u.hash = u.search = ''; return u.href.replace(/\/index\.html$/, '/'); }
function mine(k) { return k.indexOf(self.registration.scope) === 0; }
function tag(r) { return r.headers.get('etag') || ''; }
/* hai bản có khác nội dung không: GitHub Pages đổi etag của mọi tệp sau mỗi lần đăng, nên etag khác thì so từng byte */
function diff(a, b) {
  var t = tag(a); if (t && t === tag(b)) return Promise.resolve(false);
  return Promise.all([a.arrayBuffer(), b.arrayBuffer()]).then(function (x) { if (x[0].byteLength !== x[1].byteLength) return true; var p = new Uint8Array(x[0]), q = new Uint8Array(x[1]); for (var i = 0; i < p.length; i++) if (p[i] !== q[i]) return true; return false; });
}
/* lấy bản mới và lưu lại; r.moi = true nếu khác bản đang có */
function fresh(k) {
  return fetch(k, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok || r.redirected) return r; var c = r.clone(), d = r.clone();
    return caches.open(C).then(function (x) { return x.match(k).then(function (o) { return o ? diff(o, d) : false; }).then(function (m) { r.moi = m; return x.put(k, c); }); }).then(function () { return r; }, function () { return r; });
  });
}
self.addEventListener('install', function (e) { e.waitUntil(fresh(key('./')).then(function () { return Promise.all(NEN.map(function (u) { return fresh(key(u)).catch(function () {}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (a) { return Promise.all(a.filter(function (n) { return n !== C && /^mon-hoc/.test(n); }).map(function (n) { return caches.delete(n); })); }).then(function () {
    /* bỏ các thư mục nen-N, data-N của phiên bản trước */
    return caches.open(C).then(function (c) { return c.keys().then(function (q) { return Promise.all(q.filter(function (r) { return /\/assets\/(nen|data)-\d+\//.test(r.url) && !/\/assets\/(nen-1|data-1)\//.test(r.url); }).map(function (r) { return c.delete(r); })); }); });
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var q = e.request; if (q.method !== 'GET' || !mine(q.url)) return;
  var k = key(q.url), lib = /\/assets\/.*\.(js|css|woff2?|jpg|png)$/.test(k) || /\/assets\/data-\d+\//.test(k);
  e.respondWith(caches.open(C).then(function (c) { return c.match(k); }).then(function (hit) {
    if (hit && !lib && q.mode === 'navigate') e.waitUntil(fresh(k).then(function (r) { if (r.moi && e.resultingClientId) return self.clients.get(e.resultingClientId).then(function (w) { if (w) w.postMessage({ moi: 'trang' }); }); }).catch(function () {}));
    return hit || fresh(k).catch(function () {
      return q.mode === 'navigate' ? new Response('<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Chưa có mạng</title><body style="font:17px/1.5 -apple-system,system-ui,sans-serif;max-width:32em;margin:20vh auto;padding:0 20px"><h1>Chưa có mạng</h1><p>Môn này chưa được tải về máy. Kết nối mạng rồi mở lại.</p><p><a href="./">Về trang chủ</a></p>', { headers: { 'content-type': 'text/html; charset=utf-8' } }) : Response.error();
    });
  }));
});
/* trang chủ gửi: keep = tải nếu chưa có, fresh = cập nhật bản đã có (nhiều nhất 10 phút một lần, trừ khi now), del = gỡ bản đã tải. Các yêu cầu chạy lần lượt. */
var seen = 0;
self.addEventListener('message', function (e) {
  var d = e.data; if (!d || (!d.keep && !d.del)) return;
  run = run.then(function () { return caches.open(C); }).then(function (c) {
    if (d.del) return Promise.all(d.del.map(key).filter(mine).map(function (k) { return c.delete(k); }));
    var up = d.now || Date.now() - seen > 6e5, got = {}, moi = [], L = d.keep.map(function (u) { return [key(u), 0]; }); if (up) { seen = Date.now(); L = L.concat((d.fresh || []).map(function (u) { return [key(u), 1]; })); }
    return L.filter(function (a) { return mine(a[0]); }).reduce(function (p, a) { return p.then(function () { return c.match(a[0]); }).then(function (hit) { if (a[1] ? hit && !got[a[0]] : !hit) { got[a[0]] = 1; return fresh(a[0]).then(function (r) { if (r.moi) moi.push(a[0]); }, function () {}); } }); }, Promise.resolve()).then(function () { return moi; });
  }).then(function (moi) { if (e.source) e.source.postMessage(Array.isArray(moi) && moi.length && moi[0] !== true && moi[0] !== false ? { moi: moi } : 'xong'); }, function () { if (e.source) e.source.postMessage('xong'); });
  e.waitUntil(run);
});
