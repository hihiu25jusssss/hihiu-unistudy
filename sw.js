/* Học được khi mất mạng.
   Trang: trả ngay bản đã lưu, đồng thời lấy bản mới cho lần mở sau.
   assets/: thư viện, phông, ảnh ít đổi nên dùng thẳng bản đã lưu. Khi thay thư viện, đổi tên thư mục. */
var C = 'mon-hoc', busy = null;
function key(u) { u = new URL(u, self.registration.scope); u.hash = u.search = ''; return u.href.replace(/\/index\.html$/, '/'); }
function fresh(k) { return fetch(k, { cache: 'no-cache' }).then(function (r) { if (!r.ok || r.redirected) return r; var c = r.clone(); return caches.open(C).then(function (x) { return x.put(k, c); }).then(function () { return r; }, function () { return r; }); }); }
self.addEventListener('install', function (e) { e.waitUntil(fresh(key('./')).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (a) { return Promise.all(a.filter(function (n) { return n !== C && /^mon-hoc/.test(n); }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var q = e.request; if (q.method !== 'GET' || q.url.indexOf(self.registration.scope) !== 0) return;
  var k = key(q.url), lib = /\/assets\/.*\.(js|css|woff2?|jpg|png)$/.test(k);
  e.respondWith(caches.open(C).then(function (c) { return c.match(k); }).then(function (hit) {
    if (hit && !lib && q.mode === 'navigate') e.waitUntil(fresh(k).catch(function () {}));
    return hit || fresh(k).catch(function () {
      return q.mode === 'navigate' ? new Response('<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chưa có mạng</title><body style="font:17px/1.5 -apple-system,system-ui,sans-serif;max-width:32em;margin:20vh auto;padding:0 20px"><h1>Chưa có mạng</h1><p>Môn này chưa được tải về máy. Kết nối mạng rồi mở lại.</p><p><a href="./">Về danh sách môn</a></p>', { headers: { 'content-type': 'text/html; charset=utf-8' } }) : Response.error();
    });
  }));
});
/* menu gửi danh sách: keep = tải nếu chưa có, fresh = cập nhật bản đã có (nhiều nhất 10 phút một lần) */
var seen = 0;
self.addEventListener('message', function (e) {
  if (!e.data || !e.data.keep || busy) return;
  var up = Date.now() - seen > 6e5; if (up) seen = Date.now();
  busy = caches.open(C).then(function (c) {
    var L = e.data.keep.map(function (u) { return [key(u), 0]; }); if (up) L = L.concat((e.data.fresh || []).map(function (u) { return [key(u), 1]; }));
    var got = {};
    return L.reduce(function (p, a) { return p.then(function () { return c.match(a[0]); }).then(function (hit) { if (a[1] ? hit && !got[a[0]] : !hit) { got[a[0]] = 1; return fresh(a[0]).catch(function () {}); } }); }, Promise.resolve());
  }).then(function () { busy = null; if (e.source) e.source.postMessage('xong'); }, function () { busy = null; });
  e.waitUntil(busy);
});
