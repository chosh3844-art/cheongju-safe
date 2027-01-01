/* 청주공장 안전운행 통합관리 - 확정 알림 (화면을 닫아 두어도 옴). 화면을 열 때는 늘 최신 것을 받아 옴 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(function () { return fetch(e.request); })); });
self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var body = '대기하신 예약에 새 소식이 있습니다. 눌러서 확인해 주세요.';
    try {
      var m = await (await (await caches.open('cheongju-safe-bell')).match('me')).json(), a = new AbortController(), t = setTimeout(function () { a.abort(); }, 8000);
      var r = await (await fetch(m.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ peek: m.token }), signal: a.signal })).json(); clearTimeout(t);
      if (r.msg) body = r.msg;
    } catch (x) { }
    await self.registration.showNotification('청주공장 배차', { body: body, icon: 'icon-192.png', badge: 'badge-96.png', lang: 'ko', tag: 'safe-car', renotify: true, requireInteraction: true, vibrate: [300, 150, 300, 150, 500] });
  })());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) if (l[i].url.indexOf(self.registration.scope) === 0 && l[i].focus) return l[i].focus();
    return self.clients.openWindow(self.registration.scope);
  }));
});
