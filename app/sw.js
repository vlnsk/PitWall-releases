/* Pit Wall PWA: спершу мережа (завжди свіжа версія), без інтернету — з кешу (працює на треку офлайн). */
var C = 'pitwall-b38';
var CORE = ['./', 'index.html', 'style.css', 'theme.css', 'crew.css', 'crew.js', 'udlbackup.js', 'app.js', 'version.js', 'logo.jpg', 'xlsx.full.min.js', 'manifest.webmanifest', 'rec-worker.js', 'mp4-muxer.js', 'mp4fix.js', 'icon-192.png', 'apple-touch-icon.png',
  'fonts/tektur-cyrillic-wdth-normal.woff2', 'fonts/tektur-latin-wdth-normal.woff2', 'fonts/inter-cyrillic-standard-normal.woff2', 'fonts/inter-latin-standard-normal.woff2'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-store' }).then(function (res) { if (res && res.ok) { var cp = res.clone(); caches.open(C).then(function (c) { c.put(r, cp); }); } return res; })
    .catch(function () { return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); }); }));
});
