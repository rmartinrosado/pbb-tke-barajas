/* ===== v1100: BOTÓN «INSTRUCCIONES» en la ficha de la OT (pedido 01/12/2026) =====
   Cuando la OT ha pasado por un motor IA (sale el chip «IA» en la ficha), el botón naranja «ACTUACIÓN» (que abre el SOS de la OT)
   pasa a poner «INSTRUCCIONES» y al tocarlo abre SOLO la ACTUACIÓN MÁS EFICAZ de esa OT (NIVEL 1 de su guía de campo),
   desplegada y sin el resto de la guía. Arriba, barra con la OT y «Guía completa» para ver todo; al salir de la guía se quita. ===== */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const otDe=id=>(typeof inc!="undefined"&&Array.isArray(inc)?inc:[]).find(x=>String(x.id)==String(id));
const conIA=o=>{try{return !!(o&&o.estado!="cerrada"&&typeof window.motoresIA=="function"&&window.motoresIA(o))}catch(e){return false}};
/* 1 · etiqueta del botón */
function marca(){document.querySelectorAll("#app .card.ot .galar").forEach(b=>{const c=b.closest(".card.ot");const o=c&&otDe(c.dataset.oid);
 const si=conIA(o);if(b.classList.contains("ginst")!==si){b.classList.toggle("ginst",si);b.title=si?"Instrucciones · actuación más eficaz de la OT":"SOS de la OT"}})}
/* 2 · al tocar «INSTRUCCIONES» (captura: antes que el onclick del SOS) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#app .card.ot .galar.ginst");if(!b)return;
 const c=b.closest(".card.ot"),id=c&&c.dataset.oid;if(!id)return;e.preventDefault();e.stopImmediatePropagation();abre(id)},true);
let SOLO=null,obs=null;
function abre(id){SOLO=String(id);document.body.classList.add("soloef");try{repOT(id)}catch(e){console.warn(e)}let n=0;
 const t=setInterval(()=>{if(aplica()||++n>60)clearInterval(t)},100);
 if(!obs){obs=new MutationObserver(()=>{if(SOLO)aplica()});obs.observe(document.getElementById("app")||document.body,{childList:true})}}
function sal(){SOLO=null;try{obs&&obs.disconnect()}catch(e){}obs=null;document.body.classList.remove("soloef");document.querySelectorAll(".soloefk").forEach(x=>x.classList.remove("soloefk"));const b=document.getElementById("soloefbar");if(b)b.remove()}
window.instruccionesSal=()=>{sal();window.scrollTo(0,0)};
function aplica(){const app=document.getElementById("app");if(!SOLO||!app)return false;
 if(typeof view!="undefined"&&view!="tec"){sal();return true}
 const ef=app.querySelector(":scope>details.gd.gef");if(!ef)return false;
 app.querySelectorAll(":scope>.soloefk").forEach(x=>{if(x!==ef)x.classList.remove("soloefk")});ef.classList.add("soloefk");if(!ef.open)ef.open=true;
 let bar=document.getElementById("soloefbar");const o=otDe(SOLO);
 if(!bar){bar=document.createElement("div");bar.id="soloefbar"}
 const h=`<div class="sebt">📋 INSTRUCCIONES · ACTUACIÓN MÁS EFICAZ</div><div class="sebs">${o?`PBB ${E(o.pos)} · ${E(o.tipo||"")}${o.orden?" · "+E(o.orden):""} · ${E(String(o.desc||"").slice(0,90))}`:""}</div><button type="button" class="sebg" onclick="event.stopPropagation();instruccionesSal()">Guía completa ›</button>`;
 if(bar.dataset.h!==h){bar.innerHTML=h;bar.dataset.h=h}
 /* dentro de la propia caja, tras su título: así no se pelea con los módulos que ordenan las cajas de la guía */
 const sm=ef.querySelector(":scope>summary");if(sm&&sm.nextElementSibling!==bar)sm.insertAdjacentElement("afterend",bar);return true}
/* fuera de la guía (otra pantalla) se quita el modo */
if(typeof go=="function"){const o=go;window.go=go=function(v){if(SOLO&&v!="tec")sal();return o.apply(this,arguments)}}
const st=document.createElement("style");st.textContent=`
html body #app#app .card.ot .otres .orl .galar.ginst::after{content:"INSTRUCCIONES"}
body.soloef #app>*:not(.soloefk){display:none!important}
#soloefbar{margin:8px 0;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,#1e88e5,#7b1fa2);color:#fff;display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center}
#soloefbar .sebt{font-weight:900;letter-spacing:.5px;font-size:15px;grid-column:1}#soloefbar .sebs{font-size:12.5px;opacity:.9;grid-column:1}
#soloefbar .sebg{grid-column:2;grid-row:1/span 2;margin:0!important;padding:8px 12px!important;border-radius:10px!important;background:#fff!important;color:#1e3a8a!important;font-weight:800;border:0!important;min-height:0!important;width:auto!important}`;
document.head.appendChild(st);
/* v1106: la fila de chips de la ficha (Puente puesto · IA · Guía de campo · Instrucciones) siempre en UNA línea dentro de la
   caja: si no cabe, se reduce toda la fila en proporción (mínimo 65 %) */
function ajusta(){document.querySelectorAll("#app .card.ot .otres").forEach(p=>{if(!p.clientWidth)return;p.style.zoom="";
 const c=p.closest(".card.ot"),cr=c.getBoundingClientRect(),pr=parseFloat(getComputedStyle(c).paddingRight)||0,pl=p.getBoundingClientRect().left;
 /* hueco real: hasta el borde interior derecho de la ficha (la fila puede ser más ancha que la propia ficha) */
 let fin=pl;p.querySelectorAll(".orc,.pactt").forEach(x=>{const r=x.getBoundingClientRect();if(r.width)fin=Math.max(fin,r.right)});
 const disp=Math.min(cr.right-pr-6,pl+p.clientWidth)-pl,nec=fin-pl;if(nec>disp+1)p.style.zoom=Math.max(.6,disp/nec).toFixed(3)})}
const marca0=marca;marca=function(){marca0();ajusta()};addEventListener("resize",()=>setTimeout(ajusta,100));
new MutationObserver(()=>{clearTimeout(marca.t);marca.t=setTimeout(marca,120)}).observe(document.documentElement,{childList:true,subtree:true});
setInterval(marca,5000);
})();
