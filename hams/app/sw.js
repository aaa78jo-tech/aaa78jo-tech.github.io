// يخزّن ملفات التطبيق فقط (لا رسائل) ليفتح بسرعة وبدون شبكة
const V = "hams-web-0.10.1";
const KEEP = "hams-anim-1";
const FILES = ["./", "index.html", "core.js", "calls.js", "app.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "badge.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== KEEP).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // ملفات الإيموجي المتحرك كبيرة ولا تتغير: تُنزَّل مرة واحدة
  if (/\/(emoji-anim\.json|lottie\.js)$/.test(u.pathname)) {
    e.respondWith(caches.open(KEEP).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  // الشبكة أولاً (لتصل التحديثات)، ثم النسخة المخزنة عند انقطاع الاتصال
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(V).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});

// ---------- الإشعارات (v0.9.4) ----------
// النبضة فارغة: لا نص ولا اسم. الرسالة نفسها تُجلب وتُفك داخل الصفحة عند فتحها.
function langOf() {
  return new Promise((res) => {
    const r = indexedDB.open("hams-web", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onerror = () => res("");
    r.onsuccess = () => {
      try {
        const q = r.result.transaction("kv").objectStore("kv").get("lang");
        q.onsuccess = () => { r.result.close(); res(q.result || ""); };
        q.onerror = () => res("");
      } catch (e) { res(""); }
    };
  });
}
// صفحات همس فقط (لا بقية صفحات الموقع نفسه)
const appWindows = async () => (await self.clients.matchAll({ type: "window", includeUncontrolled: true }))
  .filter((c) => c.url.startsWith(self.registration.scope));
self.addEventListener("push", (e) => e.waitUntil((async () => {
  const wins = await appWindows();
  wins.forEach((c) => c.postMessage({ t: "poll" })); // الصفحة موجودة: تجلب الرسالة الآن
  const open = wins.some((c) => c.visibilityState === "visible");
  // سفاري يلغي الاشتراك إذا وصلت نبضة بلا إشعار، حتى والصفحة مفتوحة؛ بقية المتصفحات لا تشترط ذلك
  const safari = /safari/i.test(navigator.userAgent) && !/chrome|chromium|crios|android|edg|firefox|fxios/i.test(navigator.userAgent);
  if (open && !safari) return;
  const ar = (await langOf()) !== "en";
  await self.registration.showNotification(ar ? "همس" : "Whispers", {
    body: ar ? "لديك رسالة جديدة" : "You have a new message", tag: "hams", renotify: true,
    icon: "icon-192.png", badge: "badge.png", lang: ar ? "ar" : "en", dir: ar ? "rtl" : "ltr",
  });
  if (open) (await self.registration.getNotifications({ tag: "hams" })).forEach((n) => n.close());
  else if (self.navigator.setAppBadge) self.navigator.setAppBadge().catch(() => {});
})()));
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const w = (await appWindows())[0];
    if (w) return w.focus();
    return self.clients.openWindow("./");
  })());
});
