// Service worker của app chủ quán (bán hàng): chỉ nhận thông báo đẩy và mở app khi chạm vào thông báo.
// Không giữ bộ nhớ đệm trang: trang luôn tải bản mới từ mạng (tự cập nhật như cũ).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'AN COFFEE & TEA', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.id ? 'bh-' + d.id : undefined,
    data: { url: d.url || 'chu-app.html' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || 'chu-app.html', self.registration.scope).href;
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((x) => x.url.split(/[?#]/)[0] === url.split(/[?#]/)[0]) || wins.find((x) => /\/banhang\/chu/.test(x.url));
    if (w) { w.postMessage({ type: 'bh-push-open' }); return w.focus(); }
    return self.clients.openWindow(url);
  })());
});
