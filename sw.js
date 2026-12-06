/* Service worker PBB TKE Maintenance
   v394: caché para arrancar rápido SIN mostrar nunca una versión antigua:
   · index.html (navegación), version.json y sw.js → SIEMPRE de la red (no-store); la copia guardada solo se usa sin cobertura.
   · Scripts con ?v=NNN y librerías del CDN con versión en la URL → caché primero (son inmutables: cada versión nueva cambia la URL).
     Al guardar un ?v= nuevo se borran las copias anteriores de ese mismo archivo.
   · Imágenes/iconos → caché y refresco en segundo plano. Supabase (API, storage, funciones) no pasa por aquí.
   Además: notificaciones push. */
const C="pbb-tke-v1070"; /* v1066: caché nueva → al activarse se borra TODO lo guardado por versiones anteriores */ /* v1051: misma caché (los scripts ya guardados siguen valiendo) */ /* v537: caché nueva → se borra la copia de «index.html» que en realidad era el simulador */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==C&&k!=="pbb-th").map(k=>caches.delete(k)));await self.clients.claim()})()));
/* v656: sin red y sin copia guardada, en vez de una pantalla en blanco (Response.error) se muestra un aviso con «Reintentar» */
const ERR=()=>new Response('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PBB TKE</title></head><body style="margin:0;background:#0e1014;color:#fff;font:16px -apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:14px;text-align:center;padding:24px"><b style="font-size:19px">TKE MAINTENANCE</b><div>Sin conexión con el servidor de la app.</div><button onclick="location.replace(location.pathname.replace(/[^/]*$/,\'\')+\'?v=\'+Date.now())" style="font-size:17px;padding:12px 22px;border-radius:10px;border:0;background:#f60;color:#fff;font-weight:800">Reintentar</button></body></html>',{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
const CDN=/^(cdn\.jsdelivr\.net|unpkg\.com)$/;
self.addEventListener("fetch", e => {
  const q=e.request;if(q.method!=="GET")return;let u;try{u=new URL(q.url)}catch(x){return}
  const mismo=u.origin===self.location.origin;
  if(!mismo&&!CDN.test(u.hostname))return;
  const f=u.pathname.split("/").pop();
  /* El HTML existente carga agente-supervisor.js?v=3. Esta regla fuerza la versión nueva sin depender de editar el HTML principal. */
  if(mismo&&f==="agente-supervisor.js"){
    e.respondWith((async()=>{const fresh=new URL(u.href);fresh.searchParams.set("v","4");fresh.searchParams.set("t",Date.now());return fetch(fresh.toString(),{cache:"no-store",credentials:"same-origin"})})());return}
  /* v537: el Check abre simulador.html en un iframe (también es una navegación). Antes entraba aquí y se guardaba como
     «index.html»: sin cobertura, la PWA arrancaba en el simulador y no se podía entrar. Ahora solo index.html es la PWA;
     cualquier otra página propia va de la red y, sin cobertura, de su propia copia. */
  if(mismo&&q.mode==="navigate"&&f!==""&&f!=="index.html"){
    e.respondWith((async()=>{const c=await caches.open(C);const k="./__pg/"+f;
      try{const r=await fetch(q.url,{cache:"no-store",credentials:"same-origin"});if(r&&r.ok&&r.type!=="opaqueredirect")c.put(k,r.clone());return r}
      catch(x){const m=await c.match(k);return m||Response.error()}})());return}
  if(q.mode==="navigate"||(mismo&&(f===""||f==="index.html"))){
    /* v1056: GitHub Pages guarda index.html en su CDN hasta 10 min: se pide siempre con ?t= para recibir la versión publicada.
       v1053: ARRANQUE INMEDIATO. La app abre al momento con el index.html guardado (sin esperar a la red ni a version.json).
       Por detrás se mira version.json y, si hay versión nueva, se descarga y se guarda. La página comprueba la versión al
       empezar (detrás de la pantalla de carga): si es anterior, pide el index.html nuevo (fetch, abajo) y se recarga sin enseñarse.
       Una petición NO de navegación a index.html (la hace la propia página) va siempre a la red y se guarda. */
    const vDe=t=>{const m=/window\.__APPV=(\d+)/.exec(t||"");return m?m[1]:""};
    const guarda=async(c,r)=>{if(r&&r.ok&&r.type!=="opaqueredirect"){const t=await r.clone().text();await c.put("./index.html",new Response(t,{headers:{"Content-Type":"text/html; charset=utf-8"}}));await c.put("./__iv",new Response(vDe(t)))}return r};
    if(q.mode!=="navigate"){e.respondWith((async()=>{const c=await caches.open(C);const u2=q.url+(q.url.includes("?")?"&":"?")+"t="+Date.now();const r=await fetch(u2,{cache:"no-store",credentials:"same-origin"});await guarda(c,r.clone());return r})());return}
    /* v1066: RED PRIMERO. Antes se abría al momento con el index.html guardado, que podía ser de una versión anterior
       (pantallazos antiguos al arrancar). Ahora se pide siempre el publicado; la copia guardada solo se usa sin cobertura
       o si la red tarda más de 4 s (y en ese caso la comprobación de version.json de la página recarga a la última). */
    e.respondWith((async()=>{const c=await caches.open(C);
      const red=fetch(q.url+(q.url.includes("?")?"&":"?")+"t="+Date.now(),{cache:"no-store",credentials:"same-origin"}).then(async r=>{await guarda(c,r.clone());return r});
      const m=await c.match("./index.html");
      if(!m){try{return await red}catch(x){return ERR()}}
      const r=await Promise.race([red.catch(()=>null),new Promise(res=>setTimeout(()=>res(null),4000))]);
      if(r&&r.ok)return r;
      e.waitUntil(red.catch(()=>{}));return m})());return}
  if(mismo&&(f==="version.json"||f==="sw.js"))return;
  const verU=mismo?/[?&]v=\d/.test(u.search):/@\d/.test(u.pathname);
  if(verU){
    e.respondWith((async()=>{const c=await caches.open(C);const m=await c.match(q);if(m)return m;
      const r=await fetch(q);if(r&&(r.ok||r.type==="opaque")){const cp=r.clone();
        e.waitUntil((async()=>{if(mismo){const ks=await c.keys();await Promise.all(ks.filter(k=>{try{const v=new URL(k.url);return v.pathname===u.pathname&&v.search!==u.search}catch(x){return false}}).map(k=>c.delete(k)))}await c.put(q,cp)})())}
      return r})());return}
  if(mismo&&/\.(png|jpe?g|webp|svg|ico|webmanifest)$/i.test(f)){
    e.respondWith((async()=>{const c=await caches.open(C);const m=await c.match(q);
      const red=fetch(q).then(r=>{if(r&&r.ok)c.put(q,r.clone());return r}).catch(()=>null);
      if(m){e.waitUntil(red);return m}const r=await red;return r||Response.error()})());return}
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "PBB TKE", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "TKE MAINTENANCE", {
    body: d.body || "",
    tag: d.tag || "pbb",
    renotify: true,
    requireInteraction: true,
    vibrate: [600, 250, 600, 250, 600],
    icon: "icon-192.png",
    badge: "icon-192.png",
    data: { id: d.id || "" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => {
    for (const c of l) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow("./");
  }));
});
