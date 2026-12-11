const VERSION='nba-atlas-mobile-v92';
const CORE=['/','/style.css?v=17','/mobile.css','/app.js?v=28','/atlas-scatter.js?v=14','/atlas-longevity.js?v=1','/atlas-longevity.css?v=1','/atlas-polish.css?v=12','/atlas-pregame.js?v=1','/atlas-pregame.css?v=1','/atlas-daily.js?v=1','/atlas-daily.css?v=1','/atlas-archive.js?v=3','/atlas-era-rank.js?v=1','/atlas-era-rank.css?v=1','/atlas-archive.css?v=1','/atlas-court.js?v=7','/atlas-court.css?v=5','/atlas-gm.js?v=1','/atlas-gm.css?v=2','/atlas-talent.js?v=1','/atlas-season.js?v=2','/atlas-personal.js?v=3','/atlas-i18n.js?v=1','/atlas-data.js','/atlas-features.js?v=2','/atlas-labs.js?v=2','/atlas-pro.js?v=2','/atlas-plus.js?v=2','/atlas-stats.js','/atlas-team-history.js?v=2','/atlas-lab-hub.js?v=2','/atlas-everywhere.js?v=1','/atlas-hero-stage.js?v=9','/atlas-hero-stage.css?v=9','/atlas-home-tabs.js?v=3','/atlas-menu.js?v=2','/atlas-h2h.js?v=1','/atlas-highlights.js?v=1','/atlas-roles.js?v=1','/mobile.js','/atlas-intelligence.js?v=16','/atlas-intelligence.css?v=15','/atlas-tv.js?v=2','/atlas-tv.css?v=2','/icon.svg?v=3','/icon-192.png','/icon-512.png','/manifest.webmanifest?v=3'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(VERSION).then(cache=>cache.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('nba-atlas-')&&key!==VERSION).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname.startsWith('/downloads/'))return;
  event.respondWith(fetch(request).then(response=>{
    if(response.ok&&response.type==='basic'){const copy=response.clone();event.waitUntil(caches.open(VERSION).then(cache=>cache.put(request,copy)).catch(()=>{}))}
    return response;
  }).catch(async()=>await caches.match(request)||((request.mode==='navigate')?await caches.match('/'):Response.error())));
});
