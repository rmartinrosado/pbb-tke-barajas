/* ===== v987: SEGUIMIENTO OT · tarjeta =====
   · «Puente puesto» e «IA» justificados a la IZQUIERDA de su línea.
   · Botón del icono de ALARMA (SOS de la OT) sin el borde rojo.
   · El TIEMPO (⏱) pasa debajo de la fecha, donde ponía quién reporta (CGA); sigue con sus colores (ámbar / rojo sin llegada).
   · PRIMERA ACTUACIÓN EN CAMPO con puente provisional: debajo de la franja roja, el CROQUIS DEL PUENTE EN EL PLC si existe. ===== */
(function(){
"use strict";
const st=document.createElement("style");st.textContent=`
#app .card.ot .otres>.orl~.orl{justify-content:flex-start!important}
#app .card.ot .otres .orl .galar{border:0!important;box-shadow:none!important;background:transparent!important}
#app .card.ot:has(.ohb2) .otres [data-ort]{display:none!important}
#app .card.ot:has(.ohb2) .otres .orl>.otreab,#app .card.ot:has(.ohb2) .otres .orl>.otcerr{margin-left:auto!important}
#app .card.ot .ohb2>small.ohsub.ohrep{display:none!important}
#app .card.ot .ohb2>small.ohsub.ohtim{font-weight:800!important;color:var(--tx)!important;letter-spacing:.3px}
#app .card.ot .ohb2>small.ohsub.ohtim.tw{color:#f59e0b!important}
#app .card.ot .ohb2>small.ohsub.ohtim.tx{color:#ef4444!important}
.pactcroq{margin:6px 0 4px}.pactcroq .ppl{margin:6px 0}`;
document.head.appendChild(st);

/* tiempo: se copia del reloj de la fila de datos (seg-resumen.js lo mantiene al día) */
function tiempo(){document.querySelectorAll("#app .card.ot").forEach(c=>{const b=c.querySelector(".ohb2");if(!b)return;
 const rp=b.querySelector('small.ohsub[title="Reportado por"]');if(rp&&!rp.classList.contains("ohrep"))rp.classList.add("ohrep");
 const t=c.querySelector(".otres [data-ort]");let s=b.querySelector("small.ohtim");
 if(!t){if(s)s.remove();return}
 if(!s){s=document.createElement("small");s.className="ohsub ohtim";b.append(s)}
 const tx=t.textContent,cl="ohsub ohtim"+(t.classList.contains("tx")?" tx":t.classList.contains("tw")?" tw":"");
 if(s.textContent!==tx)s.textContent=tx;if(s.className!==cl)s.className=cl;if(b.lastElementChild!==s)b.append(s)})}
let tm=null;new MutationObserver(()=>{if(tm)return;tm=setTimeout(()=>{tm=null;tiempo()},120)}).observe(document.body,{childList:true,subtree:true});
setInterval(tiempo,5000);

/* croquis del puente en el PLC bajo la franja de la primera actuación */
function croquis(i){if(!i||i.estado!="abierta"||typeof window.puentePLCHTML!="function")return "";
 const its=[],vis=new Set();const add=it=>{const k=it[0]+"|"+it[1];if(vis.has(k))return;vis.add(k);its.push(it)};
 try{(typeof puentesOT=="function"?puentesOT(i)||[]:[]).forEach(p=>{if(!p||p.suelta||!p.b||!p.id)return;add([p.id,p.b.in,p.b.v,p.nom||"",p.nom||""])})}catch(e){}
 try{const S=typeof segOT=="function"?segOT(i):null;if(S&&S.sen)S.sen.forEach(x=>{if(Array.isArray(x)&&x[0]&&x[1])add(x)})}catch(e){}
 let h="";its.slice(0,3).forEach(it=>{try{h+=window.puentePLCHTML(it)||""}catch(e){}});return h}
if(typeof card=="function"){const o=card;card=function(i){let h=o.apply(this,arguments);try{
  if(!i||!/class="pact"/.test(h)||/class="pactcroq"/.test(h))return h;
  const c=croquis(i);if(!c)return h;
  return h.replace(/(<div class="pact"[\s\S]*?<span class="pactv">›<\/span><\/div>)/,`$1<div class="pactcroq" onclick="event.stopPropagation()">${c}</div>`)}catch(e){return h}}}
})();
