/* الأستاذ الرقمي — يحفظ التطبيق في الهاتف حتى يفتح بلا إنترنت (صفحة التطبيق فقط، وباقي الموقع كما هو) */
const C="dt-app-v1",APP="/app.html",OWN=[APP,"/manifest.webmanifest","/icon192.png","/icon.png","/assets/apple-180.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(OWN)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("dt-app-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==location.origin||!OWN.includes(u.pathname))return;
 /* يفتح فوراً من النسخة المحفوظة، ويجلب الأحدث بالخلفية للمرة القادمة */
 const net=fetch(q,{cache:"no-cache"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(u.pathname,cp))}return r});
 e.respondWith(caches.match(u.pathname).then(r=>{if(r){e.waitUntil(net.catch(()=>{}));return r}return net}).catch(()=>net))});
