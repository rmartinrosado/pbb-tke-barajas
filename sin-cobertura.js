/* ===== v1324 · FASE 5 · TRABAJAR SIN COBERTURA (1ª parte: las OT) =====
   Antes: sin red, guardar una OT daba «Sin permiso o error al guardar» y el cambio quedaba solo en memoria; al volver la red,
   el refresco automático (cargaInc) traía la copia del servidor y PODÍA BORRAR lo hecho sin cobertura; al abrir la app sin red
   no salía ninguna OT.
   Ahora:
   · Cada cambio de OT se guarda también en el móvil (localStorage «pbb_inc_local»), con o sin red.
   · Sin red no se intenta enviar (ni sale el error): las OT tocadas quedan PENDIENTES y se ve la pastilla
     «📴 Sin cobertura · N cambios pendientes».
   · Al volver la red se envían solas (pastilla «⟳ Enviando…») y después se refresca.
   · Un refresco del servidor nunca pisa una OT pendiente: se vuelve a poner la del móvil encima y se envía.
   · Al abrir la app sin red se cargan las OT guardadas en el móvil.
   window.pbbPendientes() → ids pendientes. ===== */
(function(){
  const KL="pbb_inc_local",KP="pbb_inc_pend";
  const on=()=>navigator.onLine!==false;
  const lee=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(_){return d}};
  const pon=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
  let pend=new Set(lee(KP,[]));let enviando=false,fallos=0,ultInt=0;
  const guardaPend=()=>pon(KP,[...pend]);
  const espejo=()=>{try{if(Array.isArray(inc))pon(KL,inc)}catch(_){}};
  /* misma forma que compara empuja() (index.html) */
  const forma=i=>{const d={...i};delete d.id;try{if(!admin&&turno){d.turno=turno;d.tecnico=tecNombre||user.email}}catch(_){}return JSON.stringify(d)};
  function difiere(){const s=new Set();try{(inc||[]).forEach(i=>{if(!(i.id in remoto)||remoto[i.id]!==forma(i))s.add(i.id)});
      const ids=new Set((inc||[]).map(i=>i.id));Object.keys(remoto||{}).forEach(id=>{if(!ids.has(id))s.add(id)})}catch(_){}return s}
  window.pbbPendientes=()=>[...pend];

  /* ---- pastilla de estado ---- */
  const st=document.createElement("style");
  st.textContent=`#scob{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 30px);z-index:99990;padding:5px 12px;border-radius:999px;
 font:800 12px/1.2 system-ui,sans-serif;color:#fff;background:#475569;box-shadow:0 4px 14px #0006;pointer-events:none;white-space:nowrap}
#scob.off{background:#b45309}#scob.env{background:#2563eb}#scob.ok{background:#15803d}`;
  document.head.appendChild(st);
  let okT=0;
  function pinta(){let b=document.getElementById("scob");const n=pend.size;let t="",c="";
    if(!on()){t=`📴 Sin cobertura${n?` · ${n} cambio${n>1?"s":""} pendiente${n>1?"s":""}`:" · se guarda en el móvil"}`;c="off"}
    else if(enviando){t=`⟳ Enviando ${n||""} cambio${n==1?"":"s"}…`;c="env"}
    else if(n){t=`⚠ ${n} cambio${n>1?"s":""} sin enviar · se reintenta`;c="off"}
    else if(Date.now()-okT<3500){t="✓ Todo enviado";c="ok"}
    if(!t){if(b)b.remove();return}
    if(!b){b=document.createElement("div");b.id="scob";b.setAttribute("role","status");document.body.appendChild(b)}
    if(b.textContent!==t)b.textContent=t;b.className=c}
  setInterval(pinta,1000);

  /* ---- envoltura de empuja (guardar) ---- */
  (function eng(k){if(typeof empuja!="function"||typeof cargaInc!="function"){if((k||0)<80)setTimeout(()=>eng((k||0)+1),250);return}
    if(empuja.__scob)return;
    const oe=empuja;
    const e2=async function(v){espejo();
      if(!on()){difiere().forEach(id=>pend.add(id));guardaPend();pinta();return}
      enviando=true;pinta();
      try{const r=await oe.apply(this,arguments);return r}
      finally{enviando=false;ultInt=Date.now();pend=difiere();guardaPend();if(!pend.size){if(fallos)okT=Date.now();fallos=0}else fallos++;pinta()}};
    e2.__scob=1;empuja=e2;
    /* ---- envoltura de cargaInc (leer del servidor) ---- */
    const oc=cargaInc;
    const c2=async function(re){
      if(!on()){if((!Array.isArray(inc)||!inc.length)){const L=lee(KL,[]);if(L.length){inc=L;try{render()}catch(_){}}}pinta();return}
      const antes=pend.size?JSON.parse(JSON.stringify((inc&&inc.length?inc:lee(KL,[])).filter(i=>pend.has(i.id)))):[];
      let r;try{r=await oc.apply(this,arguments)}catch(e){r=undefined}
      if(antes.length){/* lo del móvil manda sobre la copia del servidor */
        antes.forEach(o=>{const k=inc.findIndex(x=>x.id==o.id);if(k>=0)inc[k]=o;else inc.unshift(o)});
        try{render()}catch(_){}
        /* reenvío solo si no se acaba de intentar (si el servidor rechaza, empuja→cargaInc→empuja haría un bucle) */
        if(!enviando&&Date.now()-ultInt>Math.min(300000,20000*Math.max(1,fallos)))setTimeout(()=>{try{empuja(inc)}catch(_){}},300)}
      else espejo();
      return r};
    c2.__scob=1;cargaInc=c2;
    /* arranque sin red: lo guardado en el móvil */
    if(!on()){const L=lee(KL,[]);if(L.length&&(!Array.isArray(inc)||!inc.length)){inc=L;try{render()}catch(_){}}}
  })();
  /* errores de «guardar» sin red: el mensaje no sale (el cambio queda pendiente) */
  (function engm(k){if(typeof window.msg!="function"){if((k||0)<80)setTimeout(()=>engm((k||0)+1),250);return}if(window.msg.__scob)return;
    const m=window.msg;const w=function(t){if(!on()&&/error al guardar|Error al cargar|Sin permiso para eliminar/i.test(String(t||"")))return;return m.apply(this,arguments)};
    w.__scob=1;Object.keys(m).forEach(k=>{try{w[k]=m[k]}catch(_){}});window.msg=w;try{msg=w}catch(_){}})();
  addEventListener("online",()=>{pinta();setTimeout(async()=>{try{if(pend.size)await empuja(inc);await cargaInc(true)}catch(_){}pinta()},1500)});
  addEventListener("offline",pinta);
  /* reintento por si el evento «online» no llega (iOS al volver de segundo plano) */
  setInterval(()=>{if(on()&&pend.size&&!enviando&&Date.now()-ultInt>Math.min(300000,20000*Math.max(1,fallos))){try{empuja(inc)}catch(_){}}},10000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&on()&&pend.size&&!enviando){try{empuja(inc)}catch(_){}}});
})();
