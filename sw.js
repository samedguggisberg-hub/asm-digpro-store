const CACHE_NAME = "asm-digpro-pwa-20261227_132200";
const APP_BASE = new URL("./", self.location.href);
const IMAGE_PREFIX = new URL("images/", APP_BASE).pathname;
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./styles.css?v=5",
  "./app.js?v=20261210",
  "./products.json",
  "./manifest.webmanifest",
  "./images/asm-logo.svg",
  "./images/agent-cover.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await cache.addAll(PRECACHE_URLS);
      const catalogResponse = await cache.match("./products.json");
      if (!catalogResponse) return;
      const catalog = await catalogResponse.json();
      const imageUrls = catalog
        .map(product => product.image)
        .filter(image => typeof image === "string")
        .map(image => new URL(image, APP_BASE).href);
      await Promise.all(
        [...new Set(imageUrls)].map(async imageUrl => {
          try {
            const response = await fetch(imageUrl);
            if (response.ok) await cache.put(imageUrl, response);
          } catch (error) {
            console.warn("Could not precache a storefront product image.", error);
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(async keys => {
      await Promise.all(
        keys
          .filter(
            key =>
              (key.startsWith("asm-digpro-pwa-") ||
                key.startsWith("asm-digpro-store-")) &&
              key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );
      await self.clients.claim();
    })
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    !(url.pathname.startsWith(IMAGE_PREFIX) ||
      ["index.html", "styles.css", "app.js", "products.json", "manifest.webmanifest"].some(
        name => url.pathname === new URL(name, APP_BASE).pathname
      ) ||
      (request.mode === "navigate" && url.pathname === APP_BASE.pathname))
  ) {
    return;
  }

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        if (request.mode === "navigate") {
          const offlinePage = await caches.match("./index.html");
          if (offlinePage) return offlinePage;
        }
        return Response.error();
      }
    })()
  );
});


