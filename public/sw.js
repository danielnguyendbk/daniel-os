const CACHE_NAME = 'daniel-os-shell-v1'

self.addEventListener('install', (event) => {
  const scopeUrl = new URL(self.registration.scope)
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll([
        scopeUrl.pathname,
        `${scopeUrl.pathname}manifest.webmanifest`,
        `${scopeUrl.pathname}favicon.svg`,
        `${scopeUrl.pathname}pwa-192.png`,
        `${scopeUrl.pathname}pwa-512.png`,
      ]).catch(() => undefined),
    ),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Network-first for HTML navigation so GitHub Pages updates appear immediately
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined)
          }
          return response
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./'))),
    )
    return
  }

  // Stale-while-revalidate for static assets
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined)
          }
          return response
        })
        .catch(() => cached)

      return cached || networkFetch
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const isPomodoro = event.notification.tag === 'daniel-os-pomodoro'
  const targetUrl = new URL(
    isPomodoro ? './?module=health' : './?morning=1',
    self.registration.scope,
  ).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          return client.focus()
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl)
      }
      return undefined
    }),
  )
})

