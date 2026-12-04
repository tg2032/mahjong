'use strict';
// オフライン対応: ネットワーク優先(更新をすぐ反映)、通信できないときはキャッシュで動かす
const CACHE = 'mahjong-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      // サーバーのエラー応答で、正常なキャッシュを上書きしない(キャッシュがあればそちらを返す)
      if (!res.ok) return caches.match(r).then(m => m || res);
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res;
    })
      .catch(() => caches.match(r).then(m => m || caches.match('./index.html')))
  );
});
