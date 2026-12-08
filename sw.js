/* ARC 2.53 experimental update, same-origin and ARC scope only.
 * Existing install ID and user storage preserved. No automatic takeover.
 */
const ARC_CACHE_PREFIX = 'house-arc-static-';
const ARC_CACHE = ARC_CACHE_PREFIX + '2.53';
const ARC_LEGACY = /^arc-v[0-9]+(?:-[0-9]+)*-live$/;
const SCOPE = new URL(self.registration.scope);
const STATIC_FILES = new Set([
  'manifest.webmanifest',
  'owner-handoff.js',
  'update-notice.js',
  'core-street/owner-refinement.css'
]);
function withinArc(url) {
  return url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname);
}
function relativePath(url) {
  return url.pathname.slice(SCOPE.pathname.length);
}
function eligible(request) {
  if (request.method !== 'GET' || request.mode === 'navigate') return false;
  const url = new URL(request.url);
  return withinArc(url) && !url.search && STATIC_FILES.has(relativePath(url));
}
self.addEventListener('install', event => {
  // Leave an actively recording owner tab under the existing worker until
  // the user explicitly elects to activate the update.
  event.waitUntil(Promise.resolve());
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'ARC_APPLY_UPDATE') {
    event.waitUntil(self.skipWaiting());
  }
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const obsolete = keys.filter(key => key !== ARC_CACHE &&
      (key.startsWith(ARC_CACHE_PREFIX) || ARC_LEGACY.test(key)));
    await Promise.all(obsolete.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (!withinArc(url) || request.method !== 'GET') return;
  // Navigation, recordings, Vault, OPFS, exports and all API requests stay
  // network controlled. Never cache a protected document or recording.
  if (!eligible(request)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      const cc = response.headers && response.headers.get('Cache-Control') || '';
      if (response.ok && response.type !== 'opaque' &&
          !/(?:no-store|private)/i.test(cc)) {
        try {
          const cache = await caches.open(ARC_CACHE);
          await cache.put(request, response.clone());
        } catch (_) { /* quota/cache failure must not break live playback or UI */ }
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request, {cacheName: ARC_CACHE});
      if (cached) return cached;
      throw error;
    }
  })());
});
