// Service worker for kirkens redigeringsapp (/rediger/).
// Skallet (siden, stil, fonter, ikoner) lagres så appen åpner raskt. Data hentes alltid fra nettet.
const LAGER = 'kirke-app-v1';
const SKALL = ['/rediger/', '/stil.css', '/rediger/ikon/ikon-192.png', '/rediger/ikon/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(SKALL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(n => Promise.all(n.filter(x => x.startsWith('kirke-app-') && x !== LAGER).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  // Selve siden: nyeste fra nettet, lagret kopi hvis nettet er borte.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r)
      .then(svar => { const kopi = svar.clone(); caches.open(LAGER).then(c => c.put('/rediger/', kopi)); return svar; })
      .catch(() => caches.match('/rediger/')));
    return;
  }
  // Stil, fonter og ikoner: lagret kopi først, og oppdater i bakgrunnen.
  if (/\.(css|woff2|png)$/.test(url.pathname)) {
    e.respondWith(caches.open(LAGER).then(c => c.match(r).then(lagret => {
      const nett = fetch(r).then(svar => { if (svar.ok) c.put(r, svar.clone()); return svar; }).catch(() => lagret);
      return lagret || nett;
    })));
  }
});
