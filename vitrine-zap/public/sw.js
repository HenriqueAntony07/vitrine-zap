self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open('v1').then(h=>h.put(r,c));return x}).catch(()=>caches.match(r)))});
