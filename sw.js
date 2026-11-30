/* Service worker PBB TKE Maintenance
   v394: caché para arrancar rápido SIN mostrar nunca una versión antigua:
   · index.html (navegación), version.json y sw.js → SIEMPRE de la red (no-store); la copia guardada solo se usa sin cobertura.
   · Scripts con ?v=NNN y librerías del CDN con versión en la URL → caché primero (son inmutables: cada versión nueva cambia la URL).
     Al guardar un ?v= nuevo se borran las copias anteriores de ese mismo archivo.
   · Imágenes/iconos → caché y refresco en segundo plano. Supabase (API, storage, funciones) no pasa por aquí.
   Además: notificaciones push. */
const C="pbb-tke-v537"; /* v1051: misma caché (los scripts ya guardados siguen valiendo) */ /* v537: caché nueva → se borra la copia de «index.html» que en realidad era el simulador */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));await self.clients.claim()})()));
/* v656: sin red y sin copia guardada, en vez de una pantalla en blanco (Response.error) se muestra un aviso con «Reintentar» */
const ERR=()=>new Response('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PBB TKE</title></head><body style="margin:0;background:#0e1014;color:#fff;font:16px -apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:14px;text-align:center;padding:24px"><b style="font-size:19px">TKE MAINTENANCE</b><div>Sin conexión con el servidor de la app.</div><button onclick="location.replace(location.pathname.replace(/[^/]*$/,\'\')+\'?v=\'+Date.now())" style="font-size:17px;padding:12px 22px;border-radius:10px;border:0;background:#f60;color:#fff;font-weight:800">Reintentar</button></body></html>',{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
const CDN=/^(cdn\.jsdelivr\.net|unpkg\.com)$/;
self.addEventListener("fetch", e => {
  const q=e.request;if(q.method!=="GET")return;let u;try{u=new URL(q.url)}catch(x){return}
  const mismo=u.origin===self.location.origin;
  if(!mismo&&!CDN.test(u.hostname))return;
  const f=u.pathname.split("/").pop();
  /* v537: el Check abre simulador.html en un iframe (también es una navegación). Antes entraba aquí y se guardaba como
     «index.html»: sin cobertura, la PWA arrancaba en el simulador y no se podía entrar. Ahora solo index.html es la PWA;
     cualquier otra página propia va de la red y, sin cobertura, de su propia copia. */
  if(mismo&&q.mode==="navigate"&&f!==""&&f!=="index.html"){
    e.respondWith((async()=>{const c=await caches.open(C);const k="./__pg/"+f;
      try{const r=await fetch(q.url,{cache:"no-store",credentials:"same-origin"});if(r&&r.ok&&r.type!=="opaqueredirect")c.put(k,r.clone());return r}
      catch(x){const m=await c.match(k);return m||Response.error()}})());return}
  if(q.mode==="navigate"||(mismo&&(f===""||f==="index.html"))){
    /* v1051: ARRANQUE RÁPIDO y sin «pantallazo» de la versión anterior.
       Se pregunta primero version.json (unos bytes, máx. 2,5 s):
       · si la copia guardada de index.html es de esa misma versión («./__iv») → arranca al momento con la copia, sin descargar los 850 kB;
       · si hay versión nueva (o no hay copia) → se espera al index.html nuevo (máx. 20 s) y no se enseña la copia antigua
         (antes, con 4G lenta, a los 4 s salía la versión anterior y luego se recargaba);
       · sin cobertura → la copia guardada.
       Ya no se borra toda la caché de scripts al cambiar de versión: cada script lleva ?v= y solo se baja lo que cambia. */
    e.respondWith((async()=>{const c=await caches.open(C);const m=await c.match("./index.html");
      const ivR=await c.match("./__iv");const iv=ivR?await ivR.text():"";
      let vr=null;try{vr=await Promise.race([fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():null).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),2500))])}catch(x){}
      vr=vr?vr.trim():null;
      const red=()=>fetch(q.url,{cache:"no-store",credentials:"same-origin"}).then(r=>{if(r&&r.ok&&r.type!=="opaqueredirect"){const cp=r.clone();e.waitUntil((async()=>{await c.put("./index.html",cp);if(vr)await c.put("./__iv",new Response(vr))})())}return r});
      if(m&&vr&&iv===vr)return m;
      if(m&&!vr){try{const r=await Promise.race([red(),new Promise(r=>setTimeout(()=>r(null),4000))]);if(r)return r}catch(x){}return m}
      try{const r=await Promise.race([red(),new Promise((_,no)=>setTimeout(()=>no(new Error("lento")),20000))]);if(r)return r}catch(x){}
      return m||ERR()})());return}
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
