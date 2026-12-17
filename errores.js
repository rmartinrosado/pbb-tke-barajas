/* ===== v1319 · FASE 1a · REGISTRO DE ERRORES =====
   Todo lo que falla en el móvil de cada técnico queda guardado en Supabase (tabla «pbb_errores») con versión, pantalla y OT,
   para poder corregirlo sin depender de capturas.
   · Captura: errores de JavaScript, promesas sin atender, funciones del servidor que responden con error (non-2xx)
     y avisos de la app que dicen «error / no se pudo / falló».
   · Sin cobertura: se guardan en el móvil (máx. 60) y se envían al volver la red y haber sesión.
   · Repetidos en la misma sesión: una sola fila con «veces».
   · Admin: menú lateral → «Errores» (lista de los últimos 150, marcar revisado, borrar revisados). window.pbbErrores()
   Se carga de los primeros para ver también los fallos del arranque. ===== */
(function(){
  if(window.__pbbErr)return;window.__pbbErr=1;
  const KQ="pbbErrCola",MAX=60,vistos=new Map();
  const ign=/ResizeObserver loop|Script error\.?$|Non-Error promise rejection captured|Load failed$|NetworkError when attempting|The operation was aborted|AbortError|webkit-masked-url|extension:\/\//i;
  const cola=()=>{try{return JSON.parse(localStorage.getItem(KQ)||"[]")}catch(_){return []}};
  const guarda=q=>{try{localStorage.setItem(KQ,JSON.stringify(q.slice(-MAX)))}catch(_){}};
  const ctx=()=>{let ot="";try{ot=String((window.gOT&&(window.gOT.pos||window.gOT.orden))||(typeof gOT!="undefined"&&gOT&&(gOT.pos||gOT.orden))||"")}catch(_){}
    let v="";try{v=typeof view!="undefined"?String(view):""}catch(_){}
    return {version:"v"+(window.__APPV||""),vista:v,ot,agente:navigator.userAgent.slice(0,160)}};
  function apunta(tipo,mensaje,fuente,pila){
    mensaje=String(mensaje||"").slice(0,600);if(!mensaje||ign.test(mensaje)||ign.test(String(fuente||"")))return;
    const k=tipo+"|"+mensaje+"|"+fuente;const q=cola();
    if(vistos.has(k)){const x=q.find(e=>e.k===k);if(x){x.veces=(x.veces||1)+1;guarda(q)}return}
    vistos.set(k,1);q.push(Object.assign({k,tipo,mensaje,fuente:String(fuente||"").slice(0,200),pila:String(pila||"").slice(0,1500),veces:1,t:Date.now()},ctx()));guarda(q);
    setTimeout(envia,1500)}
  window.pbbApuntaError=apunta;
  addEventListener("error",e=>{try{if(e.target&&e.target!==window&&e.target.tagName){/* recurso que no carga (script, imagen) */
      const u=e.target.src||e.target.href||"";if(/\.js(\?|$)/.test(u))apunta("error","No carga el script "+u.split("/").pop(),u,"");return}
    apunta("error",e.message||(e.error&&e.error.message)||"Error",(e.filename||"").split("/").pop()+":"+(e.lineno||0)+":"+(e.colno||0),e.error&&e.error.stack)}catch(_){}},true);
  addEventListener("unhandledrejection",e=>{try{const r=e.reason;apunta("promesa",(r&&(r.message||r.error_description))||String(r),"",r&&r.stack)}catch(_){}});
  let enviando=false;
  async function envia(){
    if(enviando||!navigator.onLine)return;let c;try{c=typeof sb!="undefined"?sb:null}catch(_){c=null}if(!c||!c.from)return;
    const q=cola();if(!q.length)return;enviando=true;
    try{const {data:s}=await c.auth.getSession();const u=s&&s.session&&s.session.user;if(!u){enviando=false;return}
      const filas=q.map(e=>({usuario:u.id,version:e.version,vista:e.vista,ot:e.ot,tipo:e.tipo,mensaje:e.mensaje,fuente:e.fuente,pila:e.pila,agente:e.agente,veces:e.veces||1,creado:new Date(e.t).toISOString()}));
      const {error}=await c.from("pbb_errores").insert(filas);
      if(!error){const r=cola().filter(e=>!q.some(x=>x.k===e.k&&x.t===e.t));guarda(r)}
      else if(/relation|does not exist|schema cache/i.test(error.message||""))guarda([]);/* tabla aún sin crear: no acumular */
    }catch(_){}enviando=false}
  addEventListener("online",()=>setTimeout(envia,2000));
  setInterval(envia,30000);setTimeout(envia,8000);

  /* funciones del servidor que devuelven error y avisos de error de la app */
  let enganchado=false;
  function engancha(){if(enganchado)return;let c;try{c=typeof sb!="undefined"?sb:null}catch(_){c=null}
    if(c&&c.functions&&c.functions.invoke&&!c.functions.invoke.__err){const o=c.functions.invoke.bind(c.functions);
      const w=async function(nom,op){const t0=Date.now();try{const r=await o(nom,op);
        if(r&&r.error){let dt="";try{const j=await r.error.context.clone().json();dt=j.detail||j.error||""}catch(_){}
          let st="";try{st=r.error.context&&r.error.context.status}catch(_){}
          apunta("funcion",nom+" → "+(st?"HTTP "+st+" · ":"")+(dt||r.error.message||"error"),nom,"tardó "+Math.round((Date.now()-t0)/1000)+" s")}
        return r}catch(e){apunta("funcion",nom+" → "+(e&&e.message||e),nom,e&&e.stack);throw e}};
      w.__err=1;c.functions.invoke=w}
    if(typeof window.msg=="function"&&!window.msg.__err){const m=window.msg;const w=function(t){try{const s=String(t||"");if(/error|no se pudo|no ha podido|fall[oó]|sin permiso/i.test(s)&&!/sin error/i.test(s))apunta("aviso",s,"msg","")}catch(_){}return m.apply(this,arguments)};w.__err=1;window.msg=w;try{msg=w}catch(_){}}
    if(c&&c.functions&&c.functions.invoke.__err&&window.msg&&window.msg.__err)enganchado=true}
  const ti=setInterval(()=>{engancha();if(enganchado)clearInterval(ti)},1500);

  /* ----- vista del administrador ----- */
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  window.pbbErrores=async function(){
    let c;try{c=sb}catch(_){return}
    const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
    sc.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between"><h2 style="margin:4px 0 8px">🐞 Errores de la PWA</h2><button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div><div id="errl" style="font-size:13px;color:#888">Cargando…</div>';
    sh.style.display="flex";
    const {data,error}=await c.from("pbb_errores").select("*").order("creado",{ascending:false}).limit(150);
    const l=document.getElementById("errl");if(!l)return;
    if(error){l.textContent="No se pudo leer: "+error.message;return}
    if(!data.length){l.innerHTML="✅ Sin errores registrados.";return}
    const pend=data.filter(e=>!e.revisado).length;
    l.innerHTML=`<div style="margin-bottom:8px">${pend} sin revisar · ${data.length} en total <button type="button" class="sec" style="float:right;padding:4px 10px;font-size:12px" onclick="pbbErroresBorra()">Borrar revisados</button></div>`+
      data.map(e=>`<details class="errit" style="border:1px solid #8884;border-radius:10px;padding:8px 10px;margin:6px 0;${e.revisado?"opacity:.55":""}">
        <summary style="cursor:pointer;line-height:1.35"><b>${esc(e.tipo)}</b> · ${esc(new Date(e.creado).toLocaleString("es-ES",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}))} · ${esc(e.version)} · ${esc(e.vista||"")}${e.ot?" · OT "+esc(e.ot):""}${e.veces>1?" · ×"+e.veces:""}<br><span style="color:#dc2626">${esc(e.mensaje)}</span></summary>
        <div style="font:11px/1.4 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-word;margin-top:6px">${esc(e.fuente)}\n${esc(e.pila)}\n${esc(e.agente)}</div>
        ${e.revisado?"":`<button type="button" class="sec" style="margin-top:6px;padding:4px 10px;font-size:12px" onclick="pbbErrorRevisado(${e.id},this)">✓ Revisado</button>`}</details>`).join("")};
  window.pbbErrorRevisado=async(id,b)=>{try{await sb.from("pbb_errores").update({revisado:true}).eq("id",id);const d=b.closest("details");if(d)d.style.opacity=".55";b.remove()}catch(_){}};
  window.pbbErroresBorra=async()=>{try{await sb.from("pbb_errores").delete().eq("revisado",true);window.pbbErrores()}catch(_){}};
})();
