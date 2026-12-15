const NOMBRE_CACHE = 'repremerc-offline-v1'
const PAGINA_OFFLINE = '/sin-conexion.html'

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(NOMBRE_CACHE).then(cache => cache.add(PAGINA_OFFLINE)))
})

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const nombres = await caches.keys()
    await Promise.all(nombres
      .filter(nombre => nombre.startsWith('repremerc-offline-') && nombre !== NOMBRE_CACHE)
      .map(nombre => caches.delete(nombre)))
    await self.clients.claim()
  })())
})

// Network-first para la entrada de la aplicación. La única respuesta guardada es la página pública de desconexión.
self.addEventListener('fetch', evento => {
  const solicitud = evento.request
  const url = new URL(solicitud.url)
  if (solicitud.method !== 'GET' || solicitud.mode !== 'navigate' || url.origin !== self.location.origin) return
  if (url.pathname !== '/' && url.pathname !== '/index.html' && url.pathname !== PAGINA_OFFLINE) return

  evento.respondWith(fetch(solicitud).catch(async () => {
    return await caches.match(PAGINA_OFFLINE, { cacheName: NOMBRE_CACHE }) ?? Response.error()
  }))
const CACHE = 'repremerc-public-v1'
const PUBLIC_FILES = ['/offline.html', '/icons/icon-192.png', '/icons/icon-512.png']
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PUBLIC_FILES)))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('repremerc-public-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  // Nunca almacenar respuestas de API, sesiones ni informacion del bufete.
  if (url.pathname.startsWith('/api/')) return
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')))
  } else if (PUBLIC_FILES.includes(url.pathname)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)))
  }
})
