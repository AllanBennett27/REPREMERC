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
})
