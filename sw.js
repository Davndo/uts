const CACHE = 'uap-v3';
const ASET = ['./', './index.html', './manifest.json', './icon.svg', './uap_dl.ipynb', './uap_speechrec.ipynb', './uap-offline.html'];
const TUNGGU = 3000;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASET.map((u) => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const lama = (await caches.keys()).filter((k) => k !== CACHE);
    await Promise.all(lama.map((k) => caches.delete(k)));
    await self.clients.claim();
    if (lama.length) {
      const jendela = await self.clients.matchAll({ type: 'window' });
      jendela.forEach((j) => j.navigate(j.url).catch(() => {}));
    }
  })());
});

function dariCache(req) {
  return caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const jaringan = fetch(req).then((res) => {
    if (res && res.ok) {
      const salinan = res.clone();
      caches.open(CACHE).then((c) => c.put(req, salinan));
    }
    return res;
  });
  const batas = new Promise((_, tolak) => setTimeout(tolak, TUNGGU));
  e.respondWith(Promise.race([jaringan, batas]).catch(() => dariCache(req)));
});
