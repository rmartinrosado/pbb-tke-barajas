/* ===== v1388 · VISTA DEL PLAN DE TIMBRADO (Check → 🔧 Plan de timbrado) =====
   Pantalla a pantalla completa colgada del Check. Muestra el plan de red-timbrado.js por grupos de prioridad, con la
   barra de «% timbrado real», y deja marcar cada comprobación ✅ confirmado / ⚠️ discrepancia / ↺ pendiente. */
(function(){
 function css(){
  if(document.getElementById("tbCss"))return;
  const s=document.createElement("style");s.id="tbCss";s.textContent=`
  #tbCapa{position:fixed;inset:0;z-index:70;background:#11161b;color:#e8eef3;overflow:auto;-webkit-overflow-scrolling:touch;font-size:14px;line-height:1.4}
  #tbCapa .tbWrap{max-width:860px;margin:0 auto;padding:14px 12px 60px}
  #tbCapa h2{font-size:18px;margin:4px 0 2px}
  #tbCapa .tbSub{color:#94a3b8;font-size:12px;margin-bottom:10px}
  #tbCapa .tbX{position:fixed;top:8px;right:10px;z-index:71;background:#1f2937;color:#e8eef3;border:0;border-radius:8px;padding:8px 12px;font-size:14px}
  #tbCapa .tbBar{height:12px;border-radius:6px;background:#0b1220;overflow:hidden;margin:8px 0 4px}
  #tbCapa .tbBar>i{display:block;height:100%;background:#22c55e;width:0}
  #tbCapa .tbKpis{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 14px}
  #tbCapa .tbKpi{background:#0b1220;border-radius:8px;padding:6px 10px;font-size:12px;color:#cbd5e1}
  #tbCapa .tbKpi b{color:#e8eef3;font-size:15px}
  #tbCapa .tbG{border:1px solid #1f2937;border-radius:10px;margin:10px 0;overflow:hidden}
  #tbCapa .tbGh{background:#0b1220;padding:10px 12px;cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center}
  #tbCapa .tbGh .tbGt{font-weight:600}
  #tbCapa .tbGh .tbGs{color:#94a3b8;font-size:11px;font-weight:400}
  #tbCapa .tbGn{font-size:12px;color:#cbd5e1;white-space:nowrap}
  #tbCapa .tbItems{display:none;padding:4px 8px 8px}
  #tbCapa .tbG.ab .tbItems{display:block}
  #tbCapa .tbIt{border-top:1px solid #1f2937;padding:10px 4px}
  #tbCapa .tbItt{font-weight:600;margin-bottom:3px}
  #tbCapa .tbTag{display:inline-block;font-size:10px;padding:1px 6px;border-radius:5px;margin-right:6px;vertical-align:1px}
  #tbCapa .tbTag.rc{background:#7c2d12;color:#fed7aa}
  #tbCapa .tbTag.cad{background:#1e3a5f;color:#bae6fd}
  #tbCapa .tbTag.syn{background:#374151;color:#e2e8f0}
  #tbCapa .tbP{color:#cbd5e1;font-size:12px;margin:2px 0}
  #tbCapa .tbP b{color:#e8eef3}
  #tbCapa .tbPasos{margin:6px 0 2px;padding-left:0;list-style:none}
  #tbCapa .tbPasos li{font-size:12px;color:#cbd5e1;padding:3px 0;border-bottom:1px dotted #1f2937}
  #tbCapa .tbPasos li b{color:#7dd3fc}
  #tbCapa .tbBtns{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
  #tbCapa .tbB{border:0;border-radius:7px;padding:7px 11px;font-size:13px;color:#e8eef3;background:#1f2937}
  #tbCapa .tbB.on.ok{background:#15803d}#tbCapa .tbB.on.disc{background:#b45309}#tbCapa .tbB.on.pend{background:#475569}
  #tbCapa .tbIt.ok{border-left:3px solid #22c55e}#tbCapa .tbIt.disc{border-left:3px solid #f59e0b}
  #tbCapa textarea.tbNota{width:100%;margin-top:6px;background:#0b1220;color:#e8eef3;border:1px solid #334155;border-radius:7px;padding:6px;font-size:12px;box-sizing:border-box}
  #tbCapa .tbVer{text-align:center;color:#64748b;font-size:11px;margin-top:18px}`;
  document.head.appendChild(s);
 }

 function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}

 function pintaKpis(cob){
  return `<div class="tbBar"><i style="width:${cob.pct}%"></i></div>
   <div class="tbKpis">
    <div class="tbKpi"><b>${cob.pct}%</b> timbrado real</div>
    <div class="tbKpi"><b>${cob.confirmados}</b> confirmados</div>
    <div class="tbKpi"><b>${cob.discrepancias}</b> discrepancias</div>
    <div class="tbKpi"><b>${cob.pendientes}</b> pendientes</div>
    <div class="tbKpi"><b>${cob.total}</b> comprobaciones</div>
   </div>`;
 }

 function pasosDe(clave){
  try{const c=window.pbbRedChain&&window.pbbRedChain(clave);if(!c||!c.pasos)return "";
   return `<ul class="tbPasos">`+c.pasos.map(p=>`<li><b>${esc(p.punto)}</b> — ${esc(p.esperado||p.medir||"")}</li>`).join("")+`</ul>`;
  }catch(_){return ""}
 }

 function pintaItem(it){
  const tag=it.origen==="RC"?`<span class="tbTag rc">${esc(it.rc)}</span>`
   :it.origen==="cadena"?`<span class="tbTag cad">cadena${it.conf==="validado"?" · validada":it.conf==="pendiente"?" · en revisión":" · según esquema"}</span>`
   :`<span class="tbTag syn">chequeo</span>`;
  const cuerpo=it.origen==="cadena"?pasosDe(it.clave)
   :`${it.punto?`<div class="tbP"><b>Punto:</b> ${esc(it.punto)}</div>`:""}${it.cond?`<div class="tbP"><b>Condición:</b> ${esc(it.cond)}</div>`:""}${it.esp?`<div class="tbP"><b>Esperado:</b> ${esc(it.esp)}</div>`:""}`;
  const on=s=>it.st===s?" on "+s:"";
  return `<div class="tbIt ${it.st==="ok"?"ok":it.st==="disc"?"disc":""}" data-id="${esc(it.id)}">
   <div class="tbItt">${tag}${esc(it.t)}</div>
   ${cuerpo}
   <div class="tbBtns">
    <button class="tbB${on("ok")}" data-st="ok">✅ Confirmado</button>
    <button class="tbB${on("disc")}" data-st="disc">⚠️ Discrepancia</button>
    <button class="tbB${on("pend")}" data-st="pend">↺ Pendiente</button>
   </div>
   ${it.st==="disc"?`<textarea class="tbNota" placeholder="Qué has encontrado (opcional)…">${esc(it.nota||"")}</textarea>`:(it.nota?`<div class="tbP">📝 ${esc(it.nota)}</div>`:"")}
  </div>`;
 }

 function render(capa){
  const P=window.pbbTimbrado?window.pbbTimbrado():[];
  const cob=window.pbbTimbradoCobertura();
  const w=capa.querySelector(".tbWrap");
  w.innerHTML=`<h2>🔧 Plan de timbrado en campo</h2>
   <div class="tbSub">Objetivo 99 % real: confirmar sobre la pasarela lo transcrito de los planos rev. J. Marca cada comprobación según la midas. Se guarda en este móvil.</div>
   ${pintaKpis(cob)}
   ${P.map(g=>{const ok=g.items.filter(i=>i.st==="ok").length;const ab=g.id==="seg"?" ab":"";
     return `<div class="tbG${ab}" data-g="${g.id}">
      <div class="tbGh"><div><div class="tbGt">${esc(g.t)}</div><div class="tbGs">${esc(g.sub)}</div></div><div class="tbGn">${ok}/${g.items.length}</div></div>
      <div class="tbItems">${g.items.length?g.items.map(pintaItem).join(""):'<div class="tbP" style="padding:10px 4px">Sin comprobaciones en este grupo.</div>'}</div>
     </div>`}).join("")}
   <div class="tbVer">PBB TKE · ${esc(window.__APPV||"")}</div>`;
 }

 window.pbbTimbradoVista=function(){
  css();
  let capa=document.getElementById("tbCapa");
  if(!capa){
   capa=document.createElement("div");capa.id="tbCapa";
   capa.innerHTML=`<button class="tbX" type="button">✕ Cerrar</button><div class="tbWrap"></div>`;
   document.body.appendChild(capa);
   capa.querySelector(".tbX").onclick=()=>window.pbbTimbradoCierra();
   /* delegación: abrir/cerrar grupo */
   capa.addEventListener("click",ev=>{
    const gh=ev.target.closest(".tbGh");if(gh){gh.parentNode.classList.toggle("ab");return}
    const b=ev.target.closest(".tbB");if(b){
     const it=b.closest(".tbIt");const id=it.getAttribute("data-id");const st=b.getAttribute("data-st");
     const nota=(it.querySelector(".tbNota")||{}).value;
     window.pbbTimbradoMarca(id,st,nota);
     /* recuerda qué grupos están abiertos y re-pinta */
     const abiertos=[...capa.querySelectorAll(".tbG.ab")].map(x=>x.getAttribute("data-g"));
     render(capa);
     abiertos.forEach(gid=>{const g=capa.querySelector('.tbG[data-g="'+gid+'"]');if(g)g.classList.add("ab")});
    }
   });
   /* guarda la nota al escribir en una discrepancia */
   capa.addEventListener("input",ev=>{
    const ta=ev.target.closest(".tbNota");if(!ta)return;
    const it=ta.closest(".tbIt");const id=it.getAttribute("data-id");
    window.pbbTimbradoMarca(id,"disc",ta.value);
   });
  }
  /* abre y pinta al instante (cadenas + chequeos); cuando carguen las RC, re-pinta sin cerrar */
  render(capa);capa.style.display="block";document.documentElement.style.overflow="hidden";
  if(window.pbbTimbradoCarga){window.pbbTimbradoCarga().then(()=>{
   const abiertos=[...capa.querySelectorAll(".tbG.ab")].map(x=>x.getAttribute("data-g"));
   render(capa);
   abiertos.forEach(gid=>{const g=capa.querySelector('.tbG[data-g="'+gid+'"]');if(g)g.classList.add("ab")});
  }).catch(()=>{})}
 };
 window.pbbTimbradoCierra=function(){const c=document.getElementById("tbCapa");if(!c)return;c.style.display="none";document.documentElement.style.overflow=""};
})();
