/* Iron Years offline support: keeps the whole app on the device so it opens without internet. */
const CACHE='iron-years-v4.4.0';
const FILES=['./','./index.html','./css/tokens.css','./css/app.css','./js/data.js','./js/icons.js','./js/art.js','./js/muscles.js','./js/dates.js','./js/recover.js','./js/anatomy.js','./js/figure-data.js','./js/figure.js','./js/coach.js','./js/coach-steps.js','./js/views.js','./js/habit.js','./js/app.js','./vendor/qrcode.js','./fonts/vazirmatn-arabic.woff2','./fonts/vazirmatn-latin.woff2','./manifest-en.webmanifest','./manifest-fa.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  /* The page itself comes from the same saved set as its scripts, so a phone never runs a mix of old and new files.
     A newer version is picked up by the browser's own check of this file and switched in as one complete set. */
  if(r.mode==='navigate'){if(u.pathname.endsWith('/poster.html')||u.pathname.endsWith('/figures.html')){e.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return}
    e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(m=>m||fetch(r)).catch(()=>fetch(r)));return}
  e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))))});
