/* Aljary service worker — v4: network-first for the app, cache fallback so it keeps working offline */
var CACHE='aljary-v4';
var FILES=['./','index.html','manifest.json','config.js','css/style.css',
 'js/core.js','js/art.js','js/plans.js','js/engine.js','js/tracker.js','js/online.js','js/share.js','js/ui-onboard.js','js/ui-home.js','js/ui-map.js','js/ui-coach.js','js/ui-run.js','js/ui-race.js','js/ui-rank.js','js/ui-progress.js','js/ui-pages.js','js/main.js',
 'logo.jpg','hero.jpg','icon-192.png','icon-512.png','icon-maskable.png',
 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){});}));}));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}));
  self.clients.claim();
});
function put(req,res){if(res&&(res.ok||res.type==='opaque')){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy);});}return res;}
self.addEventListener('fetch',function(e){
  var req=e.request,u=req.url;
  if(req.method!=='GET')return;
  var same=u.indexOf(self.location.origin)===0,leaf=u.indexOf('unpkg.com/leaflet')>-1,font=u.indexOf('fonts.googleapis.com')>-1||u.indexOf('fonts.gstatic.com')>-1;
  if(!(same||leaf||font))return;                       /* Supabase, map tiles and routing are never cached */
  if(font){e.respondWith(caches.match(req).then(function(m){return m||fetch(req).then(function(r){return put(req,r);});}));return;}
  e.respondWith(fetch(req).then(function(r){return put(req,r);}).catch(function(){
    return caches.match(req).then(function(m){return m||(req.mode==='navigate'?caches.match('index.html'):undefined);});
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(function(l){return l.length?l[0].focus():clients.openWindow('./');}));
});
