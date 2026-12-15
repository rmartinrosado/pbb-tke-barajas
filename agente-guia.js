/* ===== v1286 (15/12/2026): EL AGENTE REVISA LA GUÍA DE CAMPO DE LA OT y la trae al chat (sin entrar en la guía) =====
   Arriba del chat del agente, para la OT abierta en el chat:
   · PRIORIDAD 1 · SACAR LA PBB YA: los croquis de puente provisional y de soltar / aislar hilo que la guía de campo propone
     para esa OT (_croqLista, la misma lógica validada de la guía), los límites de trabajo sin puente, la primera actuación de
     la manguera 400 Hz y la de hidráulica.
   · Croquis y simulaciones de las cajas de la guía que corresponden a la OT (las 2 primeras del orden de cajas de anaOT):
     almena, brazo, bordes de ruedas, capota, atraque… Las simulaciones se montan solas (mismos módulos que en la guía).
   El texto de esas propuestas va al agente (campo «guia») para que las ponga como PRIORIDAD 1 y después siga con el
   diagnóstico (máx. 5 preguntas) y la reparación final. */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const OT=id=>(typeof inc!="undefined"?inc:[]).find(x=>String(x.id)===String(id));
function croqs(i){let L=[];try{if(typeof window._croqLista=="function")L=window._croqLista(i)||[]}catch(_){}return L}
function cajas(i){const out=[];try{const R=typeof anaOT=="function"?anaOT(i):null;const T=R&&typeof GUIA!="undefined"&&GUIA.tipos[R.tipo];if(!T)return out;
 (R.guia||[]).slice(0,2).forEach(g=>{const s=T.s[g.si];if(!s)return;let ob="";try{ob=s.obsCro||""}catch(_){}
  if(s.cro||ob||/Bordes de seguridad de ruedas|^capota/i.test(s.t||""))out.push({s,ob,tipo:R.tipo})})}catch(_){}return out}
function txtCroq(o){const b=o.suelta?`soltar y aislar el hilo de ${o.mod} ${o.b1}`:`puente provisional en ${o.mod} ${o.b1}${o.b2&&o.b2!=o.b1?" → "+o.b2:""}${o.k2?" ("+o.k2+")":""}`;return b+(o.d?" · "+o.d:"")}
/* texto para el agente */
window.agGuiaTexto=function(i){if(!i||i.estado!="abierta")return "";const P=[];
 const L=croqs(i);L.forEach(o=>P.push((o.suelta?"SOLTAR HILO: ":"PUENTE: ")+txtCroq(o)));
 (L.sinPte||[]).forEach(x=>P.push(`LÍMITE DE TRABAJO (no se puentea): ${x.nom||""} ${x.id||""} borna ${x.a||""} · mover en manual en sentido contrario para liberarlo`));
 try{if(window.manguera400OT&&window.manguera400OT(i))P.push("MANGUERA 400 Hz: primera actuación de la guía (recoger manguera / soltar y aislar el hilo del contacto del recogedor, con su croquis)")}catch(_){}
 try{const k=window.hidrOT&&window.hidrOT(i);if(k)P.push("HIDRÁULICA: primera actuación de la guía ("+k+")")}catch(_){}
 cajas(i).forEach(c=>P.push("CROQUIS / SIMULACIÓN en la guía: "+c.s.t));
 return P.join(" | ")};
function html(i){const L=croqs(i),sinP=L.sinPte||[];let top="",m4="",hi="";
 try{if(window.manguera400OT&&window.manguera400OT(i)&&window.m400CardHTML)m4=window.m400CardHTML(i)}catch(_){}
 try{const k=window.hidrOT&&window.hidrOT(i);if(k&&window.hidrHTML)hi=window.hidrHTML(i,k)}catch(_){}
 if(L.length){let svg="";try{svg=L.map(o=>`<div class="aggi" data-k="${E((o.suelta?"su:":"pu:")+String(o.mod).toUpperCase()+" "+o.b1)}"><div class="aggt">${o.suelta?"✂️":"🔌"} ${E(txtCroq(o))}</div>${typeof croquisPuente=="function"?croquisPuente(o,5):""}</div>`).join("")}catch(_){}
  let ti="Croquis";try{ti=window.croqTit(L).t}catch(_){}
  top=`<div class="aggs"><div class="aggh">${E(ti)}${L.length>1?` · ${L.length} (desliza)`:""}</div><div class="aggr">${svg}</div></div>`}
 if(sinP.length)top+=`<div class="aggn">${sinP.map(x=>`⚠️ <b>${E(x.nom)}</b> (${E(x.id)} · borna ${E(x.a)}) es un <b>límite de trabajo</b>: no se puentea. En MANUAL mueve la pasarela en sentido contrario para liberarlo y mira su LED.`).join("<br>")}</div>`;
 const C=cajas(i);const urg=!!(L.length||m4||hi||sinP.length);
 if(!urg&&!C.length)return "";
 return `<div class="aggH ${urg?"urg":""}">${urg?"🚨 PRIORIDAD 1 · SACAR LA PBB YA · guía de campo de esta OT":"📘 Guía de campo de esta OT · croquis y simulación"}</div>
  ${urg?`<div class="aggD">Haz esto primero para dejar la pasarela en servicio. Después el agente sigue con el diagnóstico de la avería (máx. 5 preguntas) y la reparación final.</div>`:""}
  ${top}${m4?`<div class="aggc">${m4}</div>`:""}${hi?`<div class="aggc">${hi}</div>`:""}
  ${C.map(c=>`<details class="sisd aggd" ${urg?"":"open"}><summary><b>${E(c.s.t)}</b></summary>${c.s.cro&&typeof gCroquisHTML=="function"?gCroquisHTML(c.s.cro,c.tipo):""}${c.ob?`<div class="gobs">${c.ob}</div>`:""}</details>`).join("")}`}
function clave(i){const L=croqs(i);return [i.id,L.map(o=>[o.mod,o.b1,o.b2,o.suelta?1:0].join(":")).join(","),(L.sinPte||[]).length,cajas(i).map(c=>c.s.t).join(","),window.manguera400OT&&window.manguera400OT(i)?1:0,window.hidrOT&&window.hidrOT(i)||""].join("|")}
function pinta(){try{const log=window.__agLog&&window.__agLog();if(!log)return;const id=window.__agOT&&window.__agOT();const i=id&&OT(id);
 const old=log.querySelector(".agguia");if(!i||i.estado!="abierta"){if(old)old.remove();return}
 const k=clave(i);let d=old;
 if(!d||d.dataset.k!==k){const h=html(i);if(old)old.remove();if(!h)return;d=document.createElement("div");d.className="pbb-agent-msg pbb-agent-ai agguia";d.dataset.k=k;d.innerHTML=h}
 /* v1288: arriba del todo (tras la cabecera del expediente), fijo: no se mueve al final ni tapa la conversación */
 if(!d.parentNode){const f=log.firstElementChild;if(f&&!f.classList.contains("agguia"))f.insertAdjacentElement("afterend",d);else log.prepend(d)}}catch(e){console.warn("agguia",e)}}
window.agGuiaPinta=pinta;setInterval(pinta,2000);
const st=document.createElement("style");st.textContent=`.agguia{border:2px solid #7cc4fa;max-width:100%!important}.agguia .aggH{font-weight:800;margin-bottom:4px}
.agguia:has(.aggH.urg){border-color:var(--pk-w,#ff3b30)}.agguia .aggH.urg{color:var(--pk-w,#ff3b30)}
.agguia .aggD{font-size:.9em;margin-bottom:6px}.agguia .aggh{font-weight:700;margin:4px 0}
.agguia .aggr{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}
.agguia .aggi{flex:0 0 100%;scroll-snap-align:start}.agguia .aggt{font-size:.9em;font-weight:600;margin-bottom:4px}
.agguia .aggi svg{max-width:100%;height:auto}.agguia .aggn{margin:6px 0;font-size:.9em}.agguia .aggc{margin:6px 0}
.agguia details.aggd{margin-top:8px;border-top:1px solid color-mix(in srgb,currentColor 20%,transparent);padding-top:6px}
.agguia details.aggd>summary{cursor:pointer}.agguia img{max-width:100%}`;document.head.appendChild(st);
})();
