/* نظام التفتيش الميداني — العمل بدون إنترنت */
const CACHE = "inspection-v1";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.0/tesseract.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(self.clients.claim());
});

// استراتيجية: الكاش أولاً + تخزين تلقائي لملفات القارئ الضوئي (نماذج اللغة العربية والإنجليزية)
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return; // طلبات الرفع تمر مباشرة للشبكة
  const url = req.url;
  // لا نخزن ردود الخادم السحابي (بيانات حية)
  if (url.includes("script.google.com") || url.includes("googleusercontent.com")) return;

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok || res.type === "opaque") {
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
    })
  );
});
