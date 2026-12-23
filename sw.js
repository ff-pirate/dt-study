/* Offline cache for the study page (spike S1): serve from the cache, refresh it in the background. */
"use strict";
const CACHE = "dt-study-v5";
const FILES = ["./", "index.html", "style.css", "app.js", "keepawake.js", "data/cards.json", "data/manifest.json"];
const TELEGRAM_SCRIPT = "https://telegram.org/js/telegram-web-app.js";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES);
    try { await cache.add(new Request(TELEGRAM_SCRIPT, { mode: "no-cors" })); } catch (e) { /* the page works without it */ }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request, { ignoreSearch: true });
    const refresh = fetch(event.request).then((res) => {
      if (res && (res.ok || res.type === "opaque")) cache.put(event.request, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { event.waitUntil(refresh); return cached; }
    return (await refresh) || new Response("Offline and not cached yet.", { status: 503 });
  })());
});
