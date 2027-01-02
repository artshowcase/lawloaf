/* network first, so a new release is never hidden by the cache */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open('civilized').then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
