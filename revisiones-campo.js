/* ===== v1263 (10/12/2026): DUDAS Y REVISIONES EN CAMPO · botón «Campo» en la barra lateral izquierda =====
   · Une las revisiones del listado (docs/revisiones-campo.json, RC-xxx) con las dudas nuevas de campo (DC-xxx), que se
     guardan en Supabase (tabla revision_campo) y las ve toda la plantilla.
   · Cada revisión: qué pasa, PASOS con check (se guardan al marcarlos), «Qué has encontrado», ✔ Hecha → ✅ Confirmar
     (administrador) o ↺ Reabrir. Filtros Pendientes / Hechas / Confirmadas y buscador.
   · 💬 Preguntar al agente (con la revisión de contexto) y 🤖 Revisar con el agente (todas las pendientes).
   · En el chat del agente, un mensaje que empiece por «duda:» se anota como duda de campo nueva y además se le pregunta.
   · Lo confirmado pasa al agente como «CONFIRMADO EN CAMPO» en la sincronización de la fuente verificada
     (agente-conocimiento.js); lo pendiente, como revisión PENDIENTE. ===== */
(function(){
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const NRM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const VISTA="rvc";let LISTA=[],DB={},F="pendiente",Q="",carga=false;
const quien=()=>{try{return (typeof tecNombre!="undefined"&&tecNombre)||(admin?"Administrador":"Técnico")}catch(_){return"Técnico"}};
const esAdmin=()=>{try{return !!admin}catch(_){return false}};
const pasosDe=t=>String(t||"").replace(/([.?!])\s+(?=[¿A-ZÁÉÍÓÚ0-9«])/g,"$1\n").split(/\n+/).map(s=>s.trim()).filter(s=>s.length>2);
const fch=s=>{try{const d=new Date(s);return d.toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}catch(_){return""}};

/* ---------- datos ---------- */
async function cargar(){if(carga)return;carga=true;
 try{const r=await fetch("docs/revisiones-campo.json?t="+Date.now(),{cache:"no-store"});if(r.ok){const j=await r.json();if(Array.isArray(j))LISTA=j}}catch(_){}
 try{if(typeof sb!="undefined"&&sb){const q=await sb.from("revision_campo").select("*");if(!q.error&&Array.isArray(q.data)){DB={};q.data.forEach(x=>DB[x.id]=x);try{localStorage.setItem("pbb_revcampo_db",JSON.stringify(DB))}catch(_){}}}}catch(_){}
 try{if(!Object.keys(DB).length)DB=JSON.parse(localStorage.getItem("pbb_revcampo_db")||"{}")}catch(_){}
 carga=false;pinta()}
function todas(){const out=LISTA.map(r=>{const d=DB[r.id]||{};return{id:r.id,origen:"lista",titulo:r.titulo||"",modulo:r.modulo,borna:r.borna,led:r.led,nota:r.nota,comprobar:r.comprobar,fecha:r.fecha,
  estado:d.estado||"pendiente",pasos:d.pasos||[],resultado:d.resultado||"",por:d.por,hecha_en:d.hecha_en,confirmada_por:d.confirmada_por,confirmada_en:d.confirmada_en}});
 Object.values(DB).filter(d=>!LISTA.some(r=>r.id==d.id)).forEach(d=>out.push(Object.assign({},d,{fecha:(d.creado_en||"").slice(0,10)})));
 return out.sort((a,b)=>String(b.fecha||"").localeCompare(String(a.fecha||""))||String(b.id).localeCompare(String(a.id)))}
window.revCampoTodas=todas;
async function guarda(r,cambios){const fila=Object.assign({id:r.id,origen:r.origen||"lista",titulo:r.titulo||null,modulo:r.modulo||null,borna:r.borna||null,nota:r.nota||null,comprobar:r.comprobar||null,
  pasos:r.pasos||[],resultado:r.resultado||null,estado:r.estado||"pendiente"},cambios,{actualizado:new Date().toISOString()});
 DB[r.id]=Object.assign({},DB[r.id]||{},fila);try{localStorage.setItem("pbb_revcampo_db",JSON.stringify(DB))}catch(_){}
 try{if(typeof sb!="undefined"&&sb){const q=await sb.from("revision_campo").upsert(fila,{onConflict:"id"});if(q.error)throw q.error}}
 catch(e){try{msg("No se ha podido guardar en el servidor: queda en este móvil ("+(e.message||e)+")")}catch(_){}}}
const de=id=>todas().find(x=>x.id==id);

/* ---------- acciones ---------- */
window.rvcPaso=(id,k,on)=>{const r=de(id);if(!r)return;const s=new Set(r.pasos||[]);on?s.add(k):s.delete(k);guarda(r,{pasos:[...s].sort((a,b)=>a-b)})};
window.rvcTexto=(id,el)=>{const r=de(id);if(!r)return;clearTimeout(el._t);el._t=setTimeout(()=>guarda(r,{resultado:el.value.trim()}),600)};
window.rvcHecha=id=>{const r=de(id);if(!r)return;const t=document.getElementById("rvt_"+id);const res=t?t.value.trim():r.resultado;
 if(!res){try{msg("Escribe primero qué has encontrado en campo")}catch(_){}if(t)t.focus();return}
 guarda(r,{resultado:res,estado:"hecha",por:quien(),hecha_en:new Date().toISOString()}).then(pinta)};
window.rvcConfirma=id=>{if(!esAdmin()){try{msg("Confirmar es del administrador")}catch(_){}return}const r=de(id);if(!r)return;
 if(!confirm(`¿Confirmar ${id}?\n\n«${r.resultado||""}»\n\nPasa al agente como CONFIRMADO EN CAMPO.`))return;
 guarda(r,{estado:"confirmada",confirmada_por:quien(),confirmada_en:new Date().toISOString()}).then(pinta)};
window.rvcReabre=id=>{const r=de(id);if(!r)return;guarda(r,{estado:"pendiente",confirmada_por:null,confirmada_en:null}).then(pinta)};
window.rvcFiltro=f=>{F=f;pinta()};
window.rvcBusca=v=>{Q=NRM(v);document.querySelectorAll(".rvci").forEach(x=>x.style.display=!Q||x.dataset.q.includes(Q)?"":"none")};
const ctx=r=>`DUDA / REVISIÓN EN CAMPO ${r.id}${r.modulo?" · "+r.modulo:""}${r.borna?" · borna "+r.borna:""}\nQué pasa: ${r.nota||r.titulo||""}\nQué comprobar: ${r.comprobar||""}${r.resultado?"\nLo encontrado hasta ahora: "+r.resultado:""}`;
window.rvcAgente=id=>{const r=de(id);if(!r||typeof window.pbbAgenteConsulta!="function"){try{msg("Abre el agente con sesión iniciada")}catch(_){}return}
 window.pbbAgenteConsulta(ctx(r),"Revisión "+r.id,`Ayúdame a resolver en campo la revisión ${r.id}: dime los pasos concretos (dónde ir, qué soltar o medir, valor esperado) y cómo sabré la respuesta. Usa la fuente verificada y los planos.`,{})};
window.rvcRevisaAgente=()=>{const P=todas().filter(r=>r.estado=="pendiente");if(!P.length||typeof window.pbbAgenteConsulta!="function")return;
 window.pbbAgenteConsulta(P.slice(0,40).map(ctx).join("\n\n").slice(0,5800),"Revisiones en campo pendientes",
  `Revisa estas ${P.length} dudas de campo pendientes: agrúpalas por zona (armario E, pupitre, elevación, cabina, CBTH…) para hacerlas en una sola visita, dime cuáles puedo resolver ya con la fuente verificada o los planos y cuáles hay que mirar sí o sí en campo, y el orden más rápido.`,{})};
window.rvcNueva=()=>{const t=document.getElementById("rvn_t"),d=document.getElementById("rvn_d"),p=document.getElementById("rvn_p");
 const ti=(t&&t.value||"").trim();if(!ti){try{msg("Escribe la duda")}catch(_){}return}
 nueva(ti,(d&&d.value||"").trim(),(p&&p.value||"").trim(),"campo").then(()=>{if(t)t.value="";if(d)d.value="";if(p)p.value="";F="pendiente";pinta()})};
async function nueva(titulo,donde,comprobar,origen){const n=new Date(),z=x=>String(x).padStart(2,"0");
 const id=`DC-${n.getFullYear()%100}${z(n.getMonth()+1)}${z(n.getDate())}-${z(n.getHours())}${z(n.getMinutes())}${z(n.getSeconds())}`;
 const r={id,origen,titulo,modulo:donde,nota:titulo,comprobar:comprobar||titulo,estado:"pendiente",pasos:[]};
 await guarda(r,{por:quien()});return id}
/* desde el chat del agente: «duda: …» se anota y además va al agente (no se consume el mensaje) */
window.agDudaCampo=texto=>{const m=/^\s*duda( de campo)?\s*[:·-]\s*([\s\S]{3,})$/i.exec(String(texto||""));if(!m)return false;
 nueva(m[2].trim().slice(0,400),"","", "agente").then(id=>{try{window.__pbbAgenteAdd&&window.__pbbAgenteAdd(`📝 Anotada como duda de campo ${id}. La tienes en el botón «Campo» de la barra izquierda.`,"assistant")}catch(_){}});
 return false};

/* ---------- pantalla ---------- */
function tarjeta(r){const P=pasosDe(r.comprobar),hechos=new Set(r.pasos||[]),ad=esAdmin();
 const pill={pendiente:["Pendiente","#f97316"],hecha:["Hecha · falta confirmar","#2563eb"],confirmada:["Confirmada","#16a34a"],descartada:["Descartada","#6b7280"]}[r.estado]||["",""];
 const q=NRM([r.id,r.titulo,r.modulo,r.borna,r.led,r.nota,r.comprobar,r.resultado].join(" "));
 return `<details class="card rvci" data-q="${E(q)}"><summary><div class="rvcs"><b>${E(r.id)}</b>${r.origen!="lista"?`<i class="rvco">${r.origen=="agente"?"🤖 chat":"📝 campo"}</i>`:""}<span class="rvcp" style="--c:${pill[1]}">${pill[0]}</span></div>
  <div class="rvcd">${E([r.modulo,r.led?"LED "+r.led:"",r.borna?"borna "+r.borna:""].filter(Boolean).join(" · ")||r.titulo||"")}</div>
  ${P.length?`<div class="rvcb"><i style="width:${Math.round(100*hechos.size/P.length)}%"></i></div>`:""}</summary>
  <div class="rvcx"><div class="rvch">Qué pasa</div><div>${E(r.nota||r.titulo||"")}</div>
  ${P.length?`<div class="rvch">Pasos en campo</div>${P.map((s,k)=>`<label class="rvck"><input type="checkbox" ${hechos.has(k)?"checked":""} ${r.estado=="confirmada"?"disabled":""} onchange="rvcPaso('${E(r.id)}',${k},this.checked)"><span>${E(s)}</span></label>`).join("")}`:""}
  <div class="rvch">Qué has encontrado</div>
  <textarea id="rvt_${E(r.id)}" rows="3" ${r.estado=="confirmada"?"readonly":""} placeholder="Ej.: el rótulo dice CON-ELEV, 4 pines; ida pin 1, retorno pin 2 · foto en la OT" oninput="rvcTexto('${E(r.id)}',this)">${E(r.resultado||"")}</textarea>
  ${r.estado=="hecha"?`<div class="rvcm">✔ Hecha por ${E(r.por||"—")} · ${E(fch(r.hecha_en))}</div>`:""}
  ${r.estado=="confirmada"?`<div class="rvcm ok">✅ Confirmada por ${E(r.confirmada_por||"—")} · ${E(fch(r.confirmada_en))} · ya la usa el agente</div>`:""}
  <div class="rvcbt">
   ${r.estado=="pendiente"?`<button type="button" class="rvh" onclick="rvcHecha('${E(r.id)}')">✔ Hecha</button>`:""}
   ${r.estado=="hecha"&&ad?`<button type="button" class="rvok" onclick="rvcConfirma('${E(r.id)}')">✅ Confirmar</button>`:""}
   ${r.estado!="pendiente"?`<button type="button" onclick="rvcReabre('${E(r.id)}')">↺ Reabrir</button>`:""}
   <button type="button" class="rvag" onclick="rvcAgente('${E(r.id)}')">💬 Preguntar al agente</button></div></div></details>`}
function pagina(){const T=todas(),n=e=>T.filter(r=>r.estado==e).length,L=T.filter(r=>F=="todas"||r.estado==F);
 return `<div class="card rvhd"><h3>🔎 Dudas y revisiones en campo</h3>
  <div class="mu">Dudas entre planos y campo que hay que comprobar en la PBB. Marca los pasos, escribe lo que encuentres y pulsa <b>✔ Hecha</b>; el administrador la <b>✅ confirma</b> y pasa al agente como dato confirmado en campo. En el chat del agente, escribe <b>«duda: …»</b> para anotar una nueva.</div>
  <div class="rvf">${[["pendiente","Pendientes",n("pendiente")],["hecha","Hechas",n("hecha")],["confirmada","Confirmadas",n("confirmada")],["todas","Todas",T.length]].map(([k,t,c])=>`<button type="button" class="${F==k?"on":""}" onclick="rvcFiltro('${k}')">${t} <em>${c}</em></button>`).join("")}</div>
  <input class="rvq" type="search" placeholder="Buscar (módulo, borna, texto…)" oninput="rvcBusca(this.value)">
  <div class="rvcbt"><button type="button" class="rvag" onclick="rvcRevisaAgente()">🤖 Revisar las pendientes con el agente</button></div>
  <details class="rvnew"><summary>＋ Nueva duda de campo</summary>
   <input id="rvn_t" placeholder="Duda (p. ej. ¿el conector de bordes es CON-ELEV o T-CON10?)">
   <input id="rvn_d" placeholder="Dónde (PBB, armario, módulo, borna…)">
   <textarea id="rvn_p" rows="3" placeholder="Qué comprobar · un paso por línea"></textarea>
   <button type="button" class="rvh" onclick="rvcNueva()">Guardar duda</button></details></div>
  ${L.length?L.map(tarjeta).join(""):`<div class="card mu">Nada en este filtro.</div>`}<div style="height:110px"></div>`}
function pinta(){if(typeof view=="undefined"||view!=VISTA)return;const a=document.getElementById("app");if(!a)return;
 const ab=[...a.querySelectorAll("details.rvci[open]")].map(d=>d.querySelector("b")&&d.querySelector("b").textContent);
 a.innerHTML=pagina();ab.forEach(id=>{const d=[...a.querySelectorAll("details.rvci")].find(x=>x.querySelector("b").textContent==id);if(d)d.open=true});
 const q=a.querySelector(".rvq");if(q&&Q){q.value=Q;rvcBusca(Q)}}
const oR=window.render;window.render=function(){if(typeof view=="undefined"||view!=VISTA)return oR.apply(this,arguments);
 view="dash";let r;try{r=oR.apply(this,arguments)}finally{view=VISTA}
 const a=document.getElementById("app");if(a){a.innerHTML=pagina();cargar()}try{boton()}catch(_){}return r};
const ICO='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/></svg>';
function boton(){const n=document.getElementById("nav");if(!n)return;let ok=false;try{ok=!!(tecnico||admin)}catch(_){}
 let b=n.querySelector("#navrvc");if(!ok){if(b)b.remove();return}
 if(!b){n.insertAdjacentHTML("beforeend",`<button id="navrvc" type="button" onclick="go('${VISTA}')"><span>${ICO}</span>Campo</button>`);b=n.querySelector("#navrvc")}
 const p=n.querySelector("#navpte");if(p&&p.nextElementSibling!==b)p.after(b);
 const on=typeof view!="undefined"&&view==VISTA;b.classList.toggle("on",on);if(on)n.querySelectorAll("button.on").forEach(x=>{if(x!==b)x.classList.remove("on")})}
setInterval(()=>{try{boton()}catch(_){}},1200);setTimeout(()=>{try{boton()}catch(_){}},400);
const st=document.createElement("style");st.textContent=`
.rvhd h3{margin:0 0 4px}.rvf{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 8px}.rvf button{border:1.5px solid var(--line,#444);background:transparent;color:inherit;border-radius:999px;padding:6px 11px;font-weight:700}
.rvf button.on{background:#7c3aed;border-color:#7c3aed;color:#fff}.rvf em{font-style:normal;opacity:.75;margin-left:3px}
.rvq,.rvnew input,.rvnew textarea,.rvci textarea{width:100%;box-sizing:border-box;border-radius:10px;border:1.5px solid var(--line,#444);background:transparent;color:inherit;padding:9px 10px;font:inherit;margin:4px 0}
.rvnew{margin-top:8px}.rvnew summary{font-weight:800;color:#f97316;padding:6px 0}
.rvci summary{list-style:none;cursor:pointer}.rvci summary::-webkit-details-marker{display:none}
.rvcs{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rvcp{margin-left:auto;font-size:11px;font-weight:800;color:#fff;background:var(--c);border-radius:999px;padding:3px 9px}
.rvco{font-style:normal;font-size:11px;opacity:.8}.rvcd{font-size:13px;opacity:.85;margin-top:3px}
.rvcb{height:3px;border-radius:2px;background:color-mix(in srgb,#16a34a 18%,transparent);margin-top:7px;overflow:hidden}.rvcb i{display:block;height:3px;background:#16a34a}
.rvcx{margin-top:8px}.rvch{font-weight:800;font-size:12px;letter-spacing:.5px;text-transform:uppercase;opacity:.7;margin:10px 0 4px}
.rvck{display:flex;gap:9px;align-items:flex-start;padding:6px 0;border-bottom:1px solid color-mix(in srgb,currentColor 10%,transparent)}.rvck input{width:22px;height:22px;flex:0 0 22px;margin-top:1px}
.rvcm{font-size:12.5px;margin-top:6px;opacity:.85}.rvcm.ok{color:#16a34a;opacity:1;font-weight:700}
.rvcbt{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.rvcbt button{flex:1 1 auto;min-height:42px;border-radius:10px;border:1.5px solid var(--line,#555);background:transparent;color:inherit;font-weight:800;padding:0 10px}
.rvcbt .rvh{background:#2563eb;border-color:#2563eb;color:#fff}.rvcbt .rvok{background:#16a34a;border-color:#16a34a;color:#fff}.rvcbt .rvag{border-color:#7c3aed}
.rvnew .rvh{width:100%;min-height:42px;border-radius:10px;border:0;background:#2563eb;color:#fff;font-weight:800;margin-top:4px}`;
document.head.appendChild(st);
})();
