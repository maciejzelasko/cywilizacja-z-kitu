// Gra bez internetu. Strona: najpierw sieć, potem zapas; pliki z /assets mają treść w nazwie, więc zapas wystarcza.
// shortcut: stare pliki z /assets zostają w pamięci po aktualizacji (ok. 0,3 MB na wersję), czyścić, gdy zacznie to przeszkadzać
const C='dykta-1';
const urls=(text,base)=>[...text.matchAll(/(?:href|src)="(\/[^"]+)"|url\(["']?([^"')]+\.woff2)/g)].map(m=>new URL(m[1]||m[2],base).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C),page=await fetch('/',{cache:'reload'}),html=await page.clone().text();await c.put('/',page);
  for(const u of urls(html,location.origin)){const r=await fetch(u);if(!r.ok)throw Error(u);await c.put(u,r.clone());if(u.endsWith('.css'))await c.addAll(urls(await r.text(),u))}
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.startsWith('/ws'))return;
  const nav=e.request.mode=='navigate',key=nav?'/':e.request;
  const net=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,k)))}return r});
  e.respondWith(u.pathname.startsWith('/assets/')?caches.match(key).then(r=>r||net()):net().catch(()=>caches.match(key).then(r=>r||Response.error())));
});
