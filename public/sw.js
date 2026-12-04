const CACHE_NAME = 'despachante-v2'
// Máximo de arquivos guardados (os mais antigos saem primeiro)
const MAX_ITENS = 120

// Arquivos estáticos que ficam em cache offline
const STATIC_ASSETS = [
  '/offline.html',
]

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  // Apaga caches de versões antigas
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  )
  self.clients.claim()
})

async function limitarCache() {
  const cache = await caches.open(CACHE_NAME)
  const chaves = (await cache.keys()).filter(r => !r.url.endsWith('/offline.html'))
  const excesso = chaves.length - MAX_ITENS
  for (let i = 0; i < excesso; i++) await cache.delete(chaves[i])
}

self.addEventListener('fetch', event => {
  // Ignora requests não-GET e extensões do Chrome
  if (event.request.method !== 'GET') return
  if (event.request.url.startsWith('chrome-extension')) return

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Cacheia respostas bem-sucedidas de assets estáticos
        if (response.ok && event.request.url.includes('/_next/static')) {
          const clone = response.clone()
          event.waitUntil(
            caches.open(CACHE_NAME)
              .then(cache => cache.put(event.request, clone))
              .then(limitarCache)
          )
        }
        return response
      })
      .catch(() => {
        // Se offline, tenta o cache; senão mostra página offline
        return caches.match(event.request).then(cached => {
          if (cached) return cached
          if (event.request.mode === 'navigate') {
            return caches.match('/offline.html')
          }
          return Response.error()
        })
      })
  )
})
