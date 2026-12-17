/* ===== v1325 · FASE 5 (2ª parte) · PLANOS SIN COBERTURA =====
   Los planos (bucket «planos» de Supabase) se guardan en el móvil (Cache API «pbb-planos») para abrirlos sin red:
   · Cada plano que se abre con red queda guardado solo.
   · En «Planos y esquemas»: caja «📥 Planos en el móvil: N de M» con «Guardar todos» (barra de progreso) y «Borrar del móvil».
   · Sin red (o si Supabase falla): la lista y las descargas salen de lo guardado. Las miniaturas ya iban a la caché (v1055).
   Se engancha a la librería de Supabase (prototipo de StorageFileApi: list/download del bucket «planos»),
   así sirve para TODOS los sitios que abren planos (visor, guía de campo, cotejo…). ===== */
(function(){
  const CN="pbb-planos",KL="pbb_planos_lista",B="planos";
  const url=p=>"./__plano/"+encodeURIComponent(p);
  const on=()=>navigator.onLine!==false;
  async function guardado(p){try{const c=await caches.open(CN);const r=await c.match(url(p));return r?await r.blob():null}catch(_){return null}}
  async function guarda(p,blob){try{const c=await caches.open(CN);await c.put(url(p),new Response(blob,{headers:{"Content-Type":blob.type||"application/pdf"}}))}catch(_){}}
  async function cuantos(){try{const c=await caches.open(CN);return (await c.keys()).length}catch(_){return 0}}
  let engan=false;
  function engancha(api0){if(engan&&!api0)return true;let api=api0;
    if(!api){let c;try{c=sb}catch(_){return false}if(!c||!c.storage)return false;try{api=c.storage.from(B)}catch(_){return false}}
    if(!api||typeof api!="object"||!("bucketId" in api))return engan=true; /* no es la librería real (pruebas sin Supabase) */
    const P=Object.getPrototypeOf(api);if(!P||P.__pbbPl)return engan=true;
    const oL=P.list,oD=P.download;
    P.list=async function(){const esP=this.bucketId===B;
      if(esP&&!on()){const L=JSON.parse(localStorage.getItem(KL)||"null");if(L)return {data:L,error:null}}
      const r=await oL.apply(this,arguments);
      if(esP){if(!r.error&&Array.isArray(r.data)&&!(arguments[0]||"")){try{localStorage.setItem(KL,JSON.stringify(r.data.map(x=>({name:x.name,id:x.id,metadata:x.metadata&&{mimetype:x.metadata.mimetype,size:x.metadata.size}}))))}catch(_){}}
        else if(r.error){const L=JSON.parse(localStorage.getItem(KL)||"null");if(L)return {data:L,error:null}}}
      return r};
    P.download=async function(path){const esP=this.bucketId===B;
      if(esP&&!on()){const b=await guardado(path);if(b)return {data:b,error:null}}
      let r;try{r=await oD.apply(this,arguments)}catch(e){r={data:null,error:e}}
      if(esP){if(!r.error&&r.data){guarda(path,r.data)}else{const b=await guardado(path);if(b)return {data:b,error:null}}}
      return r};
    P.__pbbPl=1;return engan=true}
  window.__pbbPlEng=engancha; /* pruebas */
  (function e(k){if(!engancha()&&(k||0)<120)setTimeout(()=>e((k||0)+1),250)})();

  /* ----- caja en «Planos y esquemas» ----- */
  const st=document.createElement("style");
  st.textContent=`#plOff{display:flex;flex-wrap:wrap;align-items:center;gap:8px}#plOff .t{flex:1 1 180px;font-weight:700;font-size:14px}
#plOff .t small{display:block;font-weight:500;opacity:.75;font-size:12px}#plOff button{width:auto!important;margin:0!important;padding:8px 12px!important;font-size:13px!important}
#plOff .bar{flex:1 1 100%;height:6px;border-radius:3px;background:#8884;overflow:hidden}#plOff .bar i{display:block;height:100%;width:0;background:#16a34a;transition:width .2s}`;
  document.head.appendChild(st);
  let corriendo=false;
  async function lista(){try{const r=await sb.storage.from(B).list("",{limit:200,sortBy:{column:"name",order:"asc"}});return (r.data||[]).filter(x=>x.name!==".emptyFolderPlaceholder")}catch(_){return []}}
  async function pinta(){if(typeof view=="undefined"||view!="plans")return;const app=document.getElementById("app");if(!app)return;
    let b=document.getElementById("plOff");
    if(!b){const ref=app.querySelector("#pl");if(!ref)return;b=document.createElement("div");b.id="plOff";b.className="card";ref.before(b);b.dataset.v=""}
    if(corriendo)return;const L=await lista(),n=await cuantos();const k=L.length+"|"+n+"|"+on();if(b.dataset.v===k)return;b.dataset.v=k;
    b.innerHTML=`<div class="t">📥 Planos en el móvil: ${n} de ${L.length}<small>${on()?"Guardados para abrirlos sin cobertura (túnel, foso, plataforma).":"📴 Sin cobertura: se abren los guardados."}</small></div>
      ${on()&&n<L.length?`<button type="button" class="pri" onclick="pbbPlanosGuarda()">Guardar todos</button>`:""}${n?`<button type="button" class="sec" onclick="pbbPlanosBorra()">Borrar del móvil</button>`:""}<div class="bar"><i style="width:${L.length?Math.round(100*n/L.length):0}%"></i></div>`}
  window.pbbPlanosGuarda=async function(){if(corriendo||!on())return;corriendo=true;const b=document.getElementById("plOff");const L=await lista();let hechos=0,mal=0;
    const c=await caches.open(CN);const ya=new Set((await c.keys()).map(r=>decodeURIComponent(r.url.split("/__plano/")[1]||"")));
    for(const x of L){if(!ya.has(x.name)){try{const r=await sb.storage.from(B).download(x.name);if(r.error)mal++}catch(_){mal++}}hechos++;
      if(b){const t=b.querySelector(".t");if(t)t.firstChild.textContent=`📥 Guardando planos… ${hechos} de ${L.length}`;const i=b.querySelector(".bar i");if(i)i.style.width=Math.round(100*hechos/L.length)+"%"}}
    corriendo=false;if(b)b.dataset.v="";try{msg(mal?`Guardados ${L.length-mal} de ${L.length} planos (${mal} sin poder bajar)`:`✓ ${L.length} planos guardados en el móvil`)}catch(_){}pinta()};
  window.pbbPlanosBorra=async function(){try{await caches.delete(CN)}catch(_){}const b=document.getElementById("plOff");if(b)b.dataset.v="";try{msg("Planos borrados del móvil")}catch(_){}pinta()};
  setInterval(pinta,1500);addEventListener("online",pinta);addEventListener("offline",pinta);
})();
