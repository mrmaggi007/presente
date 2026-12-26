/* Guarda o app no aparelho para abrir sem internet. Gerado por fontes/junta.py: não editar aqui.
   Com internet a página nova sempre ganha; a guardada só entra se a rede falhar ou demorar. */
const APP='presapp-app-ac8260f503d3',FOTOS='presapp-fotos-0034e76d62b7',BASE=['./','manifest.webmanifest'],ICONES=['icones/icone-192.png','icones/icone-512.png','icones/mascara-512.png','icones/apple-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'}))).then(()=>Promise.all(ICONES.map(u=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('presapp-')&&k!==APP&&k!==FOTOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const boa=r=>r&&r.ok&&r.type==='basic'&&!r.redirected;
async function pagina(req){
  const c=await caches.open(APP),rede=fetch(req.url,{cache:'no-cache',credentials:'same-origin'}).then(async r=>{if(boa(r)&&(r.headers.get('content-type')||'').includes('html'))await c.put('./',r.clone()).catch(()=>{});return r});
  rede.catch(()=>{});const guardada=await c.match('./');if(!guardada)return rede;
  return Promise.race([rede.then(r=>r.status>=500?guardada:r,()=>guardada),new Promise(f=>setTimeout(()=>f(guardada),3500))]);
}
async function foto(req){const c=await caches.open(FOTOS),g=await c.match(req);if(g)return g;const r=await fetch(req);if(boa(r))await c.put(req,r.clone()).catch(()=>{});return r}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),raiz=new URL('./',self.location).pathname;if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(raiz))return;
  const p=u.pathname.slice(raiz.length);
  if(e.request.mode==='navigate'){if(p===''||p==='index.html'){const g=pagina(e.request);e.respondWith(g);e.waitUntil(g.catch(()=>{}))}return}
  if(/^fotos\/.+\.(webp|js)$/.test(p))e.respondWith(foto(e.request));
  else if(p==='manifest.webmanifest'||p.startsWith('icones/'))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
