/* 네트워크 우선 서비스워커
   - 인터넷이 되면 항상 최신 파일을 받아와서 보여주고, 그 사본을 캐시에 저장
   - 인터넷이 안 되면 저장해 둔 사본으로 열림 (오프라인 사용 가능)
   - 캐시 이름을 바꾸면(v3 → v4) 예전 캐시는 자동으로 지워짐 */
const CACHE = 'luan-viewer-v3';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('index.html'))
      )
  );
});
