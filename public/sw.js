const version = "trilho-v8";
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll(["/", "/mark.svg", "/grupos.svg", "/manifest.json", "/192.png", "/512.png"]),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("trilho-") && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (event) => {
  if (Array.isArray(event.data))
    event.waitUntil(
      (async () => {
        const cache = await caches.open(version);
        await Promise.all(
          event.data.map(async (path) => {
            const url = new URL(path);
            if (
              url.origin === location.origin &&
              url.pathname.startsWith("/_next/static/") &&
              !(await cache.match(path))
            )
              await cache.add(path).catch(() => {});
          }),
        );
      })(),
    );
});
self.addEventListener("fetch", (event) => {
  const r = event.request,
    u = new URL(r.url);
  if (
    r.method !== "GET" ||
    u.origin !== location.origin ||
    r.headers.has("authorization") ||
    r.headers.has("rsc") ||
    !(
      u.pathname.startsWith("/_next/static/") ||
      u.pathname.startsWith("/frotas/") ||
      ["/", "/mark.svg", "/manifest.json", "/192.png", "/512.png"].includes(
        u.pathname,
      )
    )
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version),
        hit = await cache.match(r, { ignoreVary: true });
      if (hit && u.pathname !== "/") return hit;
      try {
        const res = await fetch(r);
        if (res.ok) await cache.put(r, res.clone());
        return res;
      } catch {
        return hit || Response.error();
      }
    })(),
  );
});
