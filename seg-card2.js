/* ===== v987: SEGUIMIENTO OT · tarjeta =====
   · «Puente puesto» e «IA» justificados a la IZQUIERDA de su línea.
   · Botón del icono de ALARMA (SOS de la OT) sin el borde rojo.
   · El TIEMPO (⏱) pasa debajo de la fecha, donde ponía quién reporta (CGA); sigue con sus colores (ámbar / rojo sin llegada).
   · PRIMERA ACTUACIÓN EN CAMPO con puente provisional o soltar y aislar el hilo: debajo de la franja roja, su CROQUIS EN EL PLC si existe. ===== */
(function(){
"use strict";
const st=document.createElement("style");st.textContent=`
#app .card.ot .otres>.orl~.orl{justify-content:flex-start!important}
#app .card.ot .otres .orl .galar{border:0!important;box-shadow:none!important;background:transparent!important}
#app .card.ot:has(.ohsubs) .otres [data-ort]{display:none!important}
#app .card.ot:has(.ohsubs) .otres .orl>.otreab,#app .card.ot:has(.ohsubs) .otres .orl>.otcerr{margin-left:auto!important}
#app .card.ot small.ohsub.ohrep{display:none!important}
#app .card.ot small.ohsub.ohtim{font-weight:800!important;color:var(--tx)!important;letter-spacing:.3px}
#app .card.ot small.ohsub.ohtim.tw{color:#f59e0b!important}
#app .card.ot small.ohsub.ohtim.tx{color:#ef4444!important}
#app .card.ot .ohb2 small.ohtim{display:none!important}
/* v989: Nº de orden sin «Nº» */
.orc.orden>.ordp{display:none}
/* v989: el botón de ALARMA con la misma caja que la llave (sin borde visible) */
#app .card.ot .otres .orl .galar{padding:2px 10px!important;border:2px solid transparent!important;border-radius:999px!important;align-self:stretch!important}
#app .card.ot .otres .orl .galar img{width:24px!important;height:24px!important}
/* v989: en el PANEL DE CONTROL las fichas de OT son solo de consulta: se actúa desde Seguimiento */
html.otdash #app .card.ot,html.otdash #app .card.ot *{pointer-events:none!important}
/* v997: en el PANEL la ficha llega solo hasta la línea de «HOY»: fuera el tiempo, la fila de botones (llave, alarma, candado,
   puente, IA), el enchufe y la flecha de desplegar; el resto aparece en Seguimiento */
html.otdash #app .card.ot .otres,html.otdash #app .card.ot small.ohtim,html.otdash #app .card.ot .ohsubw>.pactt,html.otdash #app .card.ot .obd{display:none!important}
html.otdash #app .card.ot .ohd>span::after{display:none!important}
.pacont .gpap{margin:8px 0 0}
/* v1011: la papelera de la Actuación en la misma línea que la franja «PRIMERA ACTUACIÓN EN CAMPO», a su derecha */
#app .card.ot .pactrow{display:flex;align-items:stretch;gap:8px;margin:8px 0 6px;clear:both;width:100%;box-sizing:border-box}
#app .card.ot .pactrow>.pact{flex:1 1 auto;min-width:0;margin:0!important}
#app .card.ot .pactrow>button.gbdel{flex:none;width:44px!important;min-width:44px;height:44px!important;padding:0!important;margin:0!important;align-self:center;display:flex;align-items:center;justify-content:center}
#app .card.ot .gblqf:empty{display:none!important}
/* v1015: la franja roja solo dice «PRIMERA ACTUACIÓN» y la papelera de la actuación pasa a ser una ✕ dentro de la franja, a la derecha */
#app .card.ot .pactrow{position:relative}
/* v1016: se mantienen la línea de la alarma (debajo) y la flecha; solo cambia el título y se quita el icono */
html body #app#app .card.ot .pact>.pacti{display:none!important}
html body #app#app .card.ot .pact{display:flex!important;align-items:center!important;gap:8px!important;min-height:46px!important;padding:8px 44px 8px 14px!important;box-sizing:border-box}
html body #app#app .card.ot .pact>span:not(.pacti):not(.pactv){flex:1 1 auto;min-width:0;font-size:0!important;display:flex!important;flex-direction:column;align-items:flex-start;gap:3px}
html body #app#app .card.ot .pact>span:not(.pacti):not(.pactv)::before{content:"PRIMERA ACTUACIÓN";font:900 15px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:.5px}
html body #app#app .card.ot .pact>span:not(.pacti):not(.pactv)>small{display:block!important;font-size:12.5px!important;line-height:1.25!important}
html body #app#app .card.ot .pact>span:not(.pacti):not(.pactv)>*:not(small){display:none!important}
html body #app#app .card.ot .pact>.pactv{flex:none;font-size:22px!important}
html body #app#app .card.ot .pactrow>button.gbdel{position:absolute!important;right:8px!important;top:50%!important;transform:translateY(-50%)!important;width:32px!important;min-width:32px!important;height:32px!important;
 padding:0!important;margin:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;color:#ff6b6b!important;z-index:2}
html body #app#app .card.ot .pactrow>button.gbdel>*{display:none!important}
html body #app#app .card.ot .pactrow>button.gbdel::after{content:"✕";font:900 20px/1 system-ui,sans-serif;color:inherit}
html body #app#app .card.ot .pactrow>button.gbdel:active{background:#ff6b6b33!important}
/* v1014: la LLAVE pasa a ser «GUÍA DE CAMPO» y el botón de ALARMA «ACTUACIÓN» (naranja), en la misma línea que «Puente puesto» e «IA»
   (las dos filas de la ficha se unen en una sola que salta de línea si no cabe) */
#app .card.ot:has(.ohsubs) .otres{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;justify-content:flex-start!important;gap:8px!important}
#app .card.ot:has(.ohsubs) .otres>.orl{display:contents!important}
#app .card.ot:has(.ohsubs) .otres .pactt,#app .card.ot:has(.ohsubs) .otres .pactt2,#app .card.ot:has(.ohsubs) .otres .sosc{order:0}
#app .card.ot:has(.ohsubs) .otres .orc{order:1}
#app .card.ot:has(.ohsubs) .otres .grepc{order:2}
#app .card.ot:has(.ohsubs) .otres .galar{order:3}
html body #app#app .card.ot .otres .grepc,html body #app#app .card.ot .otres .orl .galar{display:inline-flex!important;align-items:center!important;justify-content:center!important;
 width:auto!important;height:auto!important;min-height:0!important;padding:4px 11px!important;margin:0!important;border-radius:999px!important;align-self:center!important;
 font:800 13px/1.15 system-ui,-apple-system,sans-serif!important;letter-spacing:.3px!important;white-space:nowrap!important;box-shadow:none!important}
html body #app#app .card.ot .otres .grepc>*,html body #app#app .card.ot .otres .orl .galar>*{display:none!important}
html body #app#app .card.ot .otres .grepc::after{content:"GUÍA DE CAMPO"}
html body #app#app .card.ot .otres .orl .galar::after{content:"ACTUACIÓN"}
html body #app#app .card.ot .otres .grepc.grepc.grepc{background:color-mix(in srgb,#22c55e 14%,transparent)!important;color:#22c55e!important;border:1.5px solid #22c55e!important;animation:none!important}
html body #app#app .card.ot .otres .orl .galar{background:#f57c00!important;color:#fff!important;border:0!important}
html.lt body #app#app .card.ot .otres .grepc.grepc.grepc{color:#15803d!important;border-color:#15803d!important}
/* v1019: fuera el icono del enchufe (🔌/✂️) de la línea: salía cuando la OT tiene un puente pendiente y empujaba «ACTUACIÓN»
   fuera de la ficha. La primera actuación sigue en la franja roja y en «ACTUACIÓN» */
html body #app#app .card.ot:has(.ohsubs) .otres .pactt,html body #app#app .card.ot:has(.ohsubs) .otres .pactt2{display:none!important}
/* v1017: «Puente puesto», «IA», «GUÍA DE CAMPO» y «ACTUACIÓN» en UNA sola línea: misma altura y letra algo menor, ajustada al ancho */
html body #app#app .card.ot:has(.ohsubs) .otres{flex-wrap:nowrap!important;gap:clamp(3px,1vw,6px)!important}
html body #app#app .card.ot:has(.ohsubs) .otres .orc:not([data-ort]),html body #app#app .card.ot:has(.ohsubs) .otres .grepc,html body #app#app .card.ot:has(.ohsubs) .otres .orl .galar{
 flex:0 1 auto!important;min-width:0!important;min-height:0!important;height:auto!important;padding:5px clamp(5px,1.5vw,9px)!important;margin:0!important;
 font-size:clamp(9.5px,2.6vw,12.5px)!important;line-height:1.15!important;white-space:nowrap!important;overflow:visible!important;letter-spacing:0!important;flex-shrink:0!important;border-radius:999px!important}
html body #app#app .card.ot:has(.ohsubs) .otres .orc:not([data-ort]) svg,html body #app#app .card.ot:has(.ohsubs) .otres .orc:not([data-ort]) img{width:1.05em!important;height:1.05em!important}
html body #app#app .card.ot:has(.ohsubs) .otres .grepc::after,html body #app#app .card.ot:has(.ohsubs) .otres .orl .galar::after{font-size:inherit}
/* v1013: columna de botones (lápiz, papelera de la OT, WhatsApp) en HORIZONTAL arriba a la derecha: sin hueco y textos a todo el ancho */
html body #app .card.ot .obd>.otcol{float:none!important;display:flex!important;flex-direction:row!important;justify-content:flex-end!important;align-items:center!important;
 gap:10px!important;margin:4px 0 8px!important;width:100%;box-sizing:border-box}
html body #app .card.ot .obd>.otcol button{width:48px!important;height:44px!important}
/* v1022: compartir por WhatsApp con el verde original de WhatsApp */
html body #app#app .card.ot button.gwa,html body #app#app button.gwa{background:#25D366!important;border-color:#25D366!important;color:#fff!important;box-shadow:0 6px 14px -8px #25D366!important}
html body #app#app .card.ot button.gwa svg,html body #app#app button.gwa svg{color:#fff!important;stroke:#fff!important}
html body #app#app button.gwa:active{background:#1ebe57!important}
/* v1020: OT CERRADA: no se edita ni se comparte hasta reabrirla (ficha en amarillo); solo queda la papelera para borrarla */
html body #app .card.ot.otcer .obd>.otcol{display:none!important}/* v1021: también sin papelera: se borra con «ELIMINAR» */
html body #app .card.ot .pactrow{clear:none!important}
/* v1000: cabecera FIJA de Seguimiento (#seghd): título y contadores copiados de la caja de Seguimiento (que no se toca:
   filtros y botones siguen en ella y se desplazan con las fichas) */
#seghd{position:-webkit-sticky;position:sticky;top:calc(var(--hkh,0px) + 6px);z-index:4;margin:0 0 8px;padding:10px 10px 8px;border-radius:16px;
 background:linear-gradient(var(--card),var(--card)) padding-box,linear-gradient(135deg,var(--tkor,#ff7a1a),var(--tkpu,#9b3dff) 55%,#1e88e5) border-box;border:1.5px solid transparent;
 box-shadow:0 -40px 0 6px var(--bg),0 12px 14px -12px #000c}
#seghd>h3{text-align:center;margin:0 0 4px!important;font:900 17px/1.2 var(--tkmo,ui-monospace,monospace)!important;letter-spacing:4px!important;text-transform:uppercase;
 background:linear-gradient(90deg,var(--tkor,#ff7a1a),#ffb020 40%,var(--tkpu,#9b3dff));-webkit-background-clip:text;background-clip:text;color:transparent!important}
#app>.card.segpro.conhd>h3,#app>.card.segpro.conhd>.spk,#app>.card.segpro.conhd>.spsc{display:none!important}
#seghd{overflow:hidden}#seghd::before,#seghd::after,#seghd *::before,#seghd *::after{pointer-events:none!important}
#app>.card.segpro.conhd{padding:10px 12px 12px!important;margin-top:0!important;margin-bottom:10px!important}
#app>.card.segpro.conhd>.spt.f{margin:0 0 6px!important}
#app>.card.segpro.conhd .bqw{margin:0 0 6px!important}#app>.card.segpro.conhd #bq_res:empty{display:none!important}
#app>.card.segpro.conhd .grid label{margin-top:4px!important}
html body #app #seghd#seghd.snap .tkled.tkled.l0{background:#6b7280!important;box-shadow:none!important;animation:none!important;opacity:.8!important}
html body #app #seghd#seghd.snap .tkled.tkled.lg{background:#22c55e!important;box-shadow:0 0 8px 2px #22c55eaa!important;animation:sgLed 1s steps(1,end) infinite!important}
html body #app #seghd#seghd.snap .tkled.tkled.lr{background:#ef4444!important;box-shadow:0 0 8px 2px #ef4444aa!important;animation:none!important;opacity:1!important}
html body #app #seghd#seghd.snap .tkled.tkled.ly{background:#eab308!important;box-shadow:0 0 8px 2px #eab308aa!important;animation:sgLed 1s steps(1,end) infinite!important}
@keyframes sgLed{50%{opacity:.15}}
#seghd .spk{margin:6px 0 4px!important}#seghd .spk>div{padding:6px 4px!important}`;
document.head.appendChild(st);

/* tiempo: se copia del reloj de la fila de datos (seg-resumen.js lo mantiene al día) */
function tiempo(){let d=false;try{d=view=="dash"}catch(e){}document.documentElement.classList.toggle("otdash",d);
 document.querySelectorAll("#app .card.ot").forEach(c=>{
 const rp=c.querySelector('small.ohsub[title="Reportado por"]');if(rp&&!rp.classList.contains("ohrep"))rp.classList.add("ohrep");
 c.querySelectorAll(".ohb2 small.ohtim").forEach(x=>x.remove());
 const t=c.querySelector(".otres [data-ort]");const dest=rp?rp.parentNode:c.querySelector(".ohsubs");let s=c.querySelector("small.ohtim");
 if(!t||!dest){if(s)s.remove();return}
 if(!s){s=document.createElement("small");s.className="ohsub ohtim"}
 const tx=t.textContent,cl="ohsub ohtim"+(t.classList.contains("tx")?" tx":t.classList.contains("tw")?" tw":"");
 if(s.textContent!==tx)s.textContent=tx;if(s.className!==cl)s.className=cl;
 if(rp){if(rp.nextElementSibling!==s)rp.after(s)}else if(s.parentNode!==dest)dest.append(s)})}
const papelera=()=>{document.querySelectorAll("#app .card.ot").forEach(c=>{const p=c.querySelector(".pact"),b=c.querySelector('button[onclick^="delAct("]');
 if(!p||!b||b.parentElement.classList.contains("pactrow"))return;let r=p.parentElement.classList.contains("pactrow")?p.parentElement:null;
 if(!r){r=document.createElement("div");r.className="pactrow";p.before(r);r.appendChild(p)}r.appendChild(b)})};
{let rq=0;new MutationObserver(()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;papelera()})}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}
const marcaVista=()=>{let d=false;try{d=view=="dash"}catch(e){}if(document.documentElement.classList.contains("otdash")!==d)document.documentElement.classList.toggle("otdash",d)};
new MutationObserver(marcaVista).observe(document.getElementById("app")||document.body,{childList:true});marcaVista();
let tm=null;new MutationObserver(()=>{if(tm)return;tm=setTimeout(()=>{tm=null;tiempo()},120)}).observe(document.body,{childList:true,subtree:true});
setInterval(tiempo,5000);

/* croquis en el PLC bajo la franja de la primera actuación: puentes provisionales y (v988) SOLTAR Y AISLAR el hilo */
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const caja=o=>{let svg="";try{svg=croquisPuente(o,5)}catch(e){return ""}if(!svg)return "";
 const t=o.suelta?`✂️ Soltar y aislar el hilo · ${E(o.mod)} borna ${E(o.b1)}`:`🔌 Croquis del puente en el PLC · ${E(o.mod)} · ${E(o.b1)} ↔ ${E(o.b2)}`;
 return `<div class="ppl"><div class="ppt">${t}${o.d?` · ${E(o.d)}`:""}</div><div class="ppsvg">${svg}</div></div>`};
function croquis(i){if(!i||i.estado!="abierta")return "";const out=[],vis=new Set();const k=(m,b)=>m+"|"+b;
 if(typeof croquisPuente=="function"){
  try{(typeof window._croqLista=="function"?window._croqLista(i)||[]:[]).forEach(o=>{if(!o||!o.mod||!o.b1||vis.has(k(o.mod,o.b1)))return;const h=caja(o);if(h){vis.add(k(o.mod,o.b1));out.push(h)}})}catch(e){}
  try{(typeof puentesOT=="function"?puentesOT(i)||[]:[]).forEach(p=>{if(!p||!p.b||!p.id||vis.has(k(p.id,p.b.in)))return;
   const h=p.suelta?caja({mod:p.id,b1:p.b.in,b2:p.b.in,k1:"IN · "+(p.nom||""),k2:"",d:p.nom||"",suelta:true}):(typeof window.puentePLCHTML=="function"?window.puentePLCHTML([p.id,p.b.in,p.b.v,p.nom||"",p.nom||""]):"");
   if(h){vis.add(k(p.id,p.b.in));out.push(h)}})}catch(e){}}
 try{const S=typeof segOT=="function"?segOT(i):null;if(S&&S.sen&&typeof window.puentePLCHTML=="function")S.sen.forEach(x=>{if(!Array.isArray(x)||!x[0]||!x[1]||vis.has(k(x[0],x[1])))return;const h=window.puentePLCHTML(x);if(h){vis.add(k(x[0],x[1]));out.push(h)}})}catch(e){}
 return out.slice(0,4).join("")}
window.segCroqPA=croquis;
/* v992: al pulsar la franja roja de la ficha (Seguimiento) se presenta la PRIMERA ACTUACIÓN de la guía de campo en una hoja */
document.addEventListener("click",e=>{const p=e.target.closest&&e.target.closest("#app .card.ot .pact");if(!p)return;let v="";try{v=view}catch(_){}if(v!="track")return;
 const c=p.closest(".card.ot");const id=c&&c.dataset.oid;let i=null;try{i=inc.find(x=>String(x.id)==String(id))}catch(_){}if(!i)return;
 let h="";try{h=typeof window.paHTML=="function"?window.paHTML(i):""}catch(_){}if(!h)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 try{gOT=i.id;if(typeof gSyncOT!="undefined")gSyncOT=i.id}catch(_){}
 const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;sh.className="";sc.className="";
 sc.innerHTML=`<div class="row pash" style="flex-wrap:nowrap;align-items:center;gap:8px"><h3 style="margin:0;flex:1">Primera actuación · PBB ${E(i.pos)}${i.orden?` · ${E(i.orden)}`:""}</h3><button class="sec" aria-label="Cerrar" onclick="closeSheet()" style="width:auto;padding:6px 14px">✕</button></div><div class="pacont">${h}</div>`;
 sh.style.display="flex";sc.scrollTop=0},true);
})();
/* ===== v990: la caja de SEGUIMIENTO OT del MISMO TAMAÑO y en la MISMA POSICIÓN que la del PANEL DE CONTROL =====
   Se mide la caja del Panel (arriba, alto) y la de Seguimiento se coloca a la misma altura de la pantalla con el mismo alto
   mínimo (el sobrante queda abajo, dentro de la caja): al pasar de una a otra no se aprecia salto. ===== */
(function(){
"use strict";
let P=null;try{P=JSON.parse(localStorage.getItem("pfixCaja")||"null")}catch(e){}
const st=document.createElement("style");st.textContent=`#app .card.segpro{box-sizing:border-box!important}`;document.head.appendChild(st);
/* v1000: cabecera fija de Seguimiento (copia de título y contadores; la caja original sigue entera con sus funciones) */
function cabSeg(){let v="";try{v=view}catch(e){}const hd0=document.getElementById("seghd");
 const c=v=="track"?document.querySelector("#app>.card.segpro"):null;if(!c){if(hd0)hd0.remove();return null}
 let hd=hd0;if(!hd){hd=document.createElement("div");hd.id="seghd";hd.className="segpro"}
 if(c.previousElementSibling!==hd)c.before(hd);if(!c.classList.contains("conhd"))c.classList.add("conhd");
 const h3=c.querySelector(":scope>h3"),k=c.querySelector(":scope>.spk");
 /* v1006: con la «foto» del Panel (panel9.js) se pintan arriba las MISMAS cajas que en el Panel de control */
 const F=window.__pfSnapGet?window.__pfSnapGet():window.__pfSnap;
 if(F&&F.html){let cs=document.getElementById("pfsnapcss");if(!cs){cs=document.createElement("style");cs.id="pfsnapcss";document.head.appendChild(cs)}
  if(cs.textContent!==F.css)cs.textContent=F.css;
  if(hd.dataset.snap!==F.k){hd.dataset.snap=F.k;hd.dataset.h="";hd.className="segpro snap";hd.innerHTML=F.html;
   const w=document.createTreeWalker(hd,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode()))if(/panel\s+de\s+control/i.test(x.nodeValue))x.nodeValue=x.nodeValue.replace(/panel\s+de\s+control/i,"SEGUIMIENTO OT")}
  const num=s=>{const b=k&&k.querySelector(s+">b");return b?b.textContent:"00"};const ks=hd.querySelectorAll(".kpi");
  [".a",".c",".e"].forEach((s,j)=>{const b=ks[j]&&ks[j].querySelector(":scope>b");const v=num(s);if(b&&b.textContent!==v)b.textContent=v;
   /* v1007: pilotos como en el Panel: 0 gris · abiertas verde parpadeando · cerradas rojo fijo · espera amarillo parpadeando */
   const l=ks[j]&&ks[j].querySelector(".tkled");if(l){const on=(parseInt(v,10)||0)>0,cl=on?["lg","lr","ly"][j]:"l0";["lg","lr","ly","l0"].forEach(c=>{if(l.classList.contains(c)!==(c===cl))l.classList.toggle(c,c===cl)})}});
  const d=new Date(),D=["dom","lun","mar","mié","jue","vie","sáb"],p2=x=>String(x).padStart(2,"0");
  const f1=hd.querySelector(".dpf"),f2=hd.querySelector(".dph");const a1=`${D[d.getDay()]} ${p2(d.getDate())}/${p2(d.getMonth()+1)}`,a2=`${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
  if(f1&&f1.textContent!==a1)f1.textContent=a1;if(f2&&f2.textContent!==a2)f2.textContent=a2;
  return {hd,c}}
 const html=`<h3>${h3?h3.innerHTML:"Seguimiento OT"}</h3>${k?`<div class="spk">${k.innerHTML}</div>`:""}<div class="spsc"></div>`;
 if(hd.dataset.h!==html){hd.dataset.h=html;hd.dataset.snap="";hd.className="segpro";hd.innerHTML=html}return {hd,c}}
setInterval(()=>{if(document.getElementById("seghd"))cabSeg()},1000);
function ajusta(){let v="";try{v=view}catch(e){return}
 if(v=="dash"){const p=document.getElementById("pfix");if(!p||!p.offsetParent||scrollY>2)return;const r=p.getBoundingClientRect();if(r.height<80)return;
  const n={y:Math.round(r.top),h:Math.round(r.height),x:Math.round(r.left),w:Math.round(r.width)};
  if(!P||P.y!=n.y||P.h!=n.h||P.x!=n.x||P.w!=n.w){P=n;try{localStorage.setItem("pfixCaja",JSON.stringify(P))}catch(e){}}return}
 const s=cabSeg();if(v!="track"||!s||!P||scrollY>2)return;const {hd,c}=s;
 /* misma posición y ancho que el Panel; entre las dos cajas, su mismo alto (solo se escribe si cambia: sin temblores) */
 const set=(el,k,val)=>{if(el.style.getPropertyValue(k)!==val)el.style.setProperty(k,val,"important")};
 /* v1001: la cabecera fija se para justo a la altura del Panel (top = P.y). Antes se fijaba más abajo y el ajuste de margen la
    perseguía sin fin (cada 0,7 s 4 px más): ese era el temblor */
 set(hd,"top",P.y+"px");
 const r=hd.getBoundingClientRect(),cs=getComputedStyle(hd);
 const d=P.y-Math.round(r.top);if(d&&Math.abs(d)<80){const m=Math.round((parseFloat(cs.marginTop)||0)+d);if(m>-80&&m<80)set(hd,"margin-top",m+"px")}
 [hd,c].forEach(x=>{const cx=getComputedStyle(x),rx=x.getBoundingClientRect();const a=P.x-Math.round(rx.left),b=P.w-Math.round(rx.width);
  if((a||b)&&Math.abs(a)<30&&Math.abs(b)<60){set(x,"margin-left",Math.round((parseFloat(cx.marginLeft)||0)+a)+"px");set(x,"margin-right",Math.round((parseFloat(cx.marginRight)||0)-a-b)+"px")}});
 if(c.style.minHeight)c.style.minHeight=""}
new MutationObserver(()=>ajusta()).observe(document.getElementById("app")||document.body,{childList:true});
{let tq=0;new MutationObserver(()=>{if(tq)return;tq=requestAnimationFrame(()=>{tq=0;cabSeg()})}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true,characterData:true})}/* antes de pintar: sin salto */
addEventListener("resize",()=>setTimeout(ajusta,100));setInterval(ajusta,700);ajusta();
})();
/* ===== v991: las FICHAS DE OT de Seguimiento en la MISMA POSICIÓN y con el MISMO TAMAÑO que en el Panel de control =====
   En el Panel (con la lista arriba del todo) se mide cada ficha visible: arriba, izquierda, ancho y alto. En Seguimiento cada
   ficha con medida se coloca en el mismo sitio de la pantalla y con el mismo ancho y alto mínimo, antes de pintarse. ===== */
(function(){
"use strict";
let M={};try{M=JSON.parse(localStorage.getItem("fichasPanel")||"{}")||{}}catch(e){M={}}
const px=v=>parseFloat(v)||0;
function mide(){const w=document.getElementById("otsc");if(w&&w.scrollTop>2)return;if(scrollY>2)return;
 const N={};document.querySelectorAll("#app .card.ot[data-oid]").forEach(c=>{if(!c.offsetParent)return;const r=c.getBoundingClientRect();if(r.top>innerHeight||r.height<40)return;
  N[c.dataset.oid]={y:Math.round(r.top),x:Math.round(r.left),w:Math.round(r.width),h:Math.round(r.height)}});
 const s=JSON.stringify(N);if(s!==JSON.stringify(M)&&Object.keys(N).length){M=N;try{localStorage.setItem("fichasPanel",s)}catch(e){}}}
function coloca(){if(scrollY>2)return;let pri=true;
 document.querySelectorAll("#app .card.ot[data-oid]").forEach(c=>{if(!c.offsetParent)return;const m=M[c.dataset.oid];const es1=pri;pri=false;if(!m)return;
  if(c.style.minHeight)c.style.minHeight="";
  let r=c.getBoundingClientRect(),cs=getComputedStyle(c);
  const dl=m.x-Math.round(r.left),dw=m.w-Math.round(r.width);
  if((dl||dw)&&Math.abs(dl)<30&&Math.abs(dw)<60){c.style.setProperty("margin-left",(px(cs.marginLeft)+dl)+"px","important");c.style.setProperty("margin-right",(px(cs.marginRight)-dl-dw)+"px","important");r=c.getBoundingClientRect();cs=getComputedStyle(c)}
  /* v997: solo la PRIMERA ficha se alinea en altura (en el Panel las fichas son más bajas: alinear las demás las montaría) */
  /* v1001: ya no se alinea en altura (con la cabecera fija de Seguimiento las fichas quedaban montadas sobre los filtros) */
  if(es1&&c.style.marginTop)c.style.removeProperty("margin-top")})}
function va(){let v="";try{v=view}catch(e){return}if(v=="dash")mide();else if(v=="track")coloca()}
new MutationObserver(()=>va()).observe(document.getElementById("app")||document.body,{childList:true,subtree:true});
setInterval(va,800);
})();
/* v1024: RESOLUCIÓN IA · «Planos y documentación» abre y cierra la lista (antes solo la abría); «Foto PLC» ya abría y cerraba Cámara/Galería */
(function(){if(typeof planosSheet!="function")return;const o=planosSheet;
 planosSheet=async function(){const d=document.getElementById("t_docs");if(d&&d.innerHTML.trim()){d.innerHTML="";return}return o.apply(this,arguments)};
 const o2=typeof opcFoto=="function"?opcFoto:null;
 if(o2)opcFoto=function(){const t=document.getElementById("t_opc");if(t){const vis=getComputedStyle(t).display!="none";t.style.display=vis?"none":"grid";return}return o2.apply(this,arguments)}})();

/* ===== v1113 (02/12/2026): EDITAR y ELIMINAR la OT como dos BARRAS en la MISMA línea, debajo de «Puente puesto», del mismo tipo
   que «Puente puesto» (píldora con texto): «EDITAR OT» en azul claro y «ELIMINAR OT» en rojo. Antes eran el lápiz y la papelera
   cuadrados a la derecha. ===== */
(function(){"use strict";
const B="html body #app#app .card.ot .obd>.otcol";
const st=document.createElement("style");st.textContent=`
${B}{display:flex!important;flex-direction:row!important;justify-content:stretch!important;align-items:center!important;gap:8px!important;margin:8px 0 10px!important;width:100%!important;box-sizing:border-box}
${B}>button.gedit,${B}>button.gotdel{flex:1 1 0!important;width:auto!important;min-width:0!important;height:auto!important;min-height:0!important;margin:0!important;
 padding:7px 10px!important;border-radius:999px!important;border:1.5px solid transparent!important;box-shadow:none!important;
 display:flex!important;align-items:center!important;justify-content:center!important;gap:0!important;
 font:800 clamp(11px,3.2vw,13.5px)/1.15 system-ui,-apple-system,sans-serif!important;letter-spacing:.4px!important;white-space:nowrap!important}
${B}>button.gedit>*,${B}>button.gotdel>*{display:none!important}
${B}>button.gedit::after{content:"EDITAR OT"}
${B}>button.gotdel::after{content:"ELIMINAR OT"}
${B}>button.gedit{background:#7cc4fa!important;border-color:#4ba8f0!important;color:#0b2a44!important}
${B}>button.gotdel{background:#c62828!important;border-color:#ef4444!important;color:#fff!important}
${B}>button.gedit:active,${B}>button.gotdel:active{transform:scale(.97);filter:brightness(.92)}
${B}>button.gwa{flex:none!important;width:44px!important;height:34px!important;border-radius:999px!important}`;
document.head.appendChild(st);
})();
