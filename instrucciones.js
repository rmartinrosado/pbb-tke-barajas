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
 const si=conIA(o);if(b.classList.contains("ginst")!==si){b.classList.toggle("ginst",si);b.title=si?"Instrucciones · componentes a intervenir (o actuación más eficaz) de la OT":"SOS de la OT"}})}
/* 2 · al tocar «INSTRUCCIONES» (captura: antes que el onclick del SOS) */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#app .card.ot .galar.ginst");if(!b)return;
 const c=b.closest(".card.ot"),id=c&&c.dataset.oid;if(!id)return;e.preventDefault();e.stopImmediatePropagation();
 /* v1119: primero los COMPONENTES A INTERVENIR del análisis IA; si la IA no nombra ninguno, la actuación más eficaz */
 const L=compsDe(otDe(id));if(L.length)hojaComp(id,L);else abre(id)},true);
/* ===== v1119 (02/12/2026): «INSTRUCCIONES» abre el apartado de la IA «COMPONENTES A INTERVENIR» de la OT, para ir comprobando
   uno a uno cuál es el que falla (cada uno con su nombre y su ficha del catálogo: fotos, ubicación, bornas). Si el análisis IA
   no nombra componentes, se abre como antes la ACTUACIÓN MÁS EFICAZ. Abajo, botón para pasar a la actuación más eficaz.
   Origen de la lista (por orden): análisis IA del SOS aceptado en la OT (iaAct.comp) · resultados IA guardados de la OT
   (pc_ia_<id>_*, campo comp) · si no, los códigos de planos que nombra la IA (cotejo / Resolución IA) quitando borneros,
   módulos del PLC y mangueras. ===== */
const COD=/\b[A-Z]{1,3}\d?-[A-Z]{1,3}\d{1,3}(?:\.\d{1,2})?\b/g;
const noComp=c=>/-X\d/.test(c)||/^[A-Z]{1,2}-A\d+$/.test(c)||/-W\d/.test(c);
/* v1124 (02/12/2026): QUÉ ES CADA AVISO, antes que la IA (fijado con el técnico):
   · «FRENO … activado» = FINAL DE CARRERA de seguridad pisado. Freno de cabina (009) = FC de freno del GIRO DE CABINA
     IT-S3 (CABIZ) → P-A6 2.4 e IT-S3 (CABDE) → P-A6 3.1 (folio 87). Freno túnel B (016) = IT-S3 (TÚNEL) → P-A6 1.4.
   · «Límite izquierdo / derecho de giro de cabina» (246 / 247) = ADVERTENCIA de límite de trabajo: C-B2 izda (P-A6 1.1) /
     C-B1 dcha (P-A6 2.1). No es un FC ni un freno.
   · Si el aviso es de CABINA es giro de cabina: nada de inclinación, extensión/retracción, túnel ni antiatrapamiento.
   Los planos usan «IT-S3» para varios FC distintos (CABIZ, CABDE, TÚNEL, inclinación): se distinguen por el paréntesis y su
   circuito, y el recorrido se saca SOLO de ese circuito. */
const nrmI=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const FIJOS=[
 {q:/\bfreno\b[^.]*\bcabina\b|\bcabina\b[^.]*\bfreno\b|(^|\D)009(\D|$)/,L:[["IT-S3 (CABIZ)","FC freno giro de cabina IZQUIERDA","IT-S3","P-A6|2.4|87"],["IT-S3 (CABDE)","FC freno giro de cabina DERECHA","IT-S3","P-A6|3.1|87"]]},
 {q:/\bfreno\b[^.]*\btunel b\b|(^|\D)016(\D|$)/,L:[["IT-S3 (TÚNEL B)","FC freno túnel B","IT-S3","P-A6|1.4|87"]]},
 {q:/limite izquierdo de giro (de )?cabina|(^|\D)246(\D|$)/,L:[["C-B2","Límite de trabajo giro de cabina IZQUIERDA (advertencia)","C-B2","P-A6|1.1|87"]]},
 {q:/limite derecho de giro (de )?cabina|(^|\D)247(\D|$)/,L:[["C-B1","Límite de trabajo giro de cabina DERECHA (advertencia)","C-B1","P-A6|2.1|87"]]},
 {q:/limite[^.]*giro (de )?cabina/,L:[["C-B2","Límite de trabajo giro de cabina IZQUIERDA (advertencia)","C-B2","P-A6|1.1|87"],["C-B1","Límite de trabajo giro de cabina DERECHA (advertencia)","C-B1","P-A6|2.1|87"]]}];
const FIJO={};FIJOS.forEach(F=>F.L.forEach(x=>FIJO[x[0]]={n:x[1],id:x[2],k:x[3]}));
const txtOT=o=>nrmI([o&&o.desc,o&&o.alMag,o&&o.alarma,o&&o.alarmas&&JSON.stringify(o.alarmas),o&&o.mag&&JSON.stringify(o.mag)].filter(Boolean).join(" · "));
function fijosDe(o){const t=txtOT(o);if(!t)return null;const F=FIJOS.find(F=>F.q.test(t));if(!F)return null;let L=F.L;const de=/derech|dcha/.test(t),iz=/izquierd|izda/.test(t);if(L.length>1&&de!=iz)L=L.filter(x=>de?/DERECHA/.test(x[1]):/IZQUIERDA/.test(x[1]));return L.map(x=>x[0])}
const esCab=o=>{const t=txtOT(o);return /\bcabina\b/.test(t)&&!/inclin|exten|retrac|tunel|antiatrap/.test(t)};
const FUERA_CAB=/inclin|exten|retrac|tunel|antiatrap/;
function compsDe(o){if(!o)return [];const fx=fijosDe(o);if(fx)return fx;const out=[];const add=c=>{c=String(c||"").toUpperCase().replace(/^\+/,"").trim();if(c&&!noComp(c)&&!out.includes(c))out.push(c)};
 try{(o.iaAct&&o.iaAct.ok&&o.iaAct.comp||[]).forEach(add)}catch(e){}
 const R=[];try{const pre="pc_ia_"+o.id+"_";for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(!n||n.indexOf(pre))continue;try{const x=JSON.parse(localStorage.getItem(n));if(x)R.push(x)}catch(e){}}}catch(e){}
 R.sort((a,b)=>(b.t||0)-(a.t||0));
 if(!out.length)R.forEach(x=>(Array.isArray(x.comp)?x.comp:[]).forEach(add));
 if(!out.length){const W=new Map();const suma=(t,w)=>(String(t||"").toUpperCase().match(COD)||[]).forEach(c=>{if(!noComp(c))W.set(c,(W.get(c)||0)+w)});
  R.forEach(x=>{suma([x.resumen,...(x.eficaz||[])].join(" "),3);suma((x.pasos||[]).map(p=>[p.accion,p.mal].filter(Boolean).join(" ")).join(" "),2);suma((x.medir||[]).map(m=>m.punto).join(" "),1)});
  try{const t=o.resClaude&&o.resClaude.txt;if(t)suma(t,1)}catch(e){}
  [...W.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).forEach(([c])=>add(c))}
 if(esCab(o)){const f=out.filter(c=>!FUERA_CAB.test(nrmI(nomC(c))));return f.slice(0,8)}
 return out.slice(0,8)}
const nomC=c=>{if(FIJO[c])return FIJO[c].n;try{const n=typeof window.nombreElemento=="function"&&window.nombreElemento(c);if(n&&n!=c)return String(n)}catch(e){}
 const P=(window.COMP_PLANOS||[]).find(r=>r&&String(r[0]).toUpperCase()==c);return P?String(P[1]||""):""};
const fichaC=c=>{if(FIJO[c]&&FIJO[c].id!=c)return null;const L=window.COMP_CAMPO||[];const f=L.find(z=>String(z.id||"").toUpperCase().split(/\s*[\/,]\s*/).some(k=>k.replace(/\s+/g,"")==c));
 return f?(L.find(z=>z.baseId&&String(z.baseId)==String(f.id))||f):null};
/* v1121 (02/12/2026): seguido a COMPONENTES A INTERVENIR, caja azul igual «🔌 RECORRIDO ORIGEN → DESTINO» con el recorrido de
   cada componente (módulo PLC / origen → borneros y mangueras → componente → retorno), del mismo cableado que «Instalación ·
   origen → destino» de Componentes de campo. Vale también para los componentes aún no incorporados al catálogo. */
function recorridoHTML(L){if(typeof window.compInstalHTML!="function"||!L||!L.length)return "";
 const con=[],sin=[];
 L.forEach((c,n)=>{let h="";const fj=FIJO[c];try{h=window.compInstalHTML(fj?{id:fj.id,_solo:[fj.k]}:{id:c})||""}catch(e){h=""}
  if(!h||/no aparece en el cableado/.test(h)){sin.push(c);return}
  const nm=(fichaC(c)&&fichaC(c).t)||nomC(c);
  /* el resumen de la caja de instalación pasa a ser el componente; se conserva el nº de circuitos */
  const k=(h.match(/<small[^>]*>(\d+ circuitos?|CROQUIS DEL MÓDULO)<\/small>/)||[])[1]||"";
  h=h.replace(/<summary>[\s\S]*?<\/summary>/,`<summary><span class="icn">${n+1}</span><span class="icrt"><b class="cmpid">${E(c)}</b> ${E(nm)}${k?`<small>${E(k)}</small>`:""}</span></summary>`);
  if(!con.length)h=h.replace('<details class="cinst">','<details class="cinst icrec" open>').replace('<details class="cic">','<details class="cic" open>');else h=h.replace('<details class="cinst">','<details class="cinst icrec">');
  con.push(h)});
 if(!con.length&&!sin.length)return "";
 return `<div class="icbar icbar2"><div class="sebt">🔌 RECORRIDO ORIGEN → DESTINO</div><div class="sebs">Del módulo del PLC (origen) al componente (destino), pasando por borneros y mangueras · esquema rev. J</div></div>
 <div class="icrecl">${con.join("")}${sin.length?`<div class="icsin">Sin recorrido en el cableado cargado: ${sin.map(c=>`<b class="cmpid">${E(c)}</b>`).join(" · ")} (ver su folio en el esquema)</div>`:""}</div>`}
function hojaComp(id,L){const o=otDe(id);const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc){abre(id);return}
 try{gOT=o.id;if(typeof gSyncOT!="undefined")gSyncOT=o.id}catch(e){}
 sh.className="";sc.className="";
 sc.innerHTML=`<div id="soloefbar" class="icbar"><div class="sebt">🔩 COMPONENTES A INTERVENIR</div><div class="sebs">${o?`PBB ${E(o.pos)} · ${E(o.tipo||"")}${o.orden?" · "+E(o.orden):""} · ${E(String(o.desc||"").slice(0,90))}`:""}</div><button type="button" class="sebg" aria-label="Cerrar" onclick="event.stopPropagation();closeSheet()">✕</button></div>
 <div class="icay">Según el análisis IA. Comprueba cada componente, en este orden, hasta dar con el que falla. Toca uno para ver su ficha (fotos, ubicación y bornas).</div>
 <div class="iclst">${L.map((c,n)=>{const f=fichaC(c),nm=(f&&f.t)||nomC(c);return `<button type="button" class="iccb${f?"":" pend"}" data-c="${E(c)}"><span class="icn">${n+1}</span><span class="ict"><b class="cmpid">${E(c)}</b> ${E(nm)}<small>${f?"🔩 Ficha del catálogo · ver ↓":"Aún no está en Componentes de campo · incorporar"}</small></span></button><div class="icfi" data-f="${E(c)}"></div>`}).join("")}</div>
 ${recorridoHTML(L)}
 <button type="button" class="pri icef" onclick="event.stopPropagation();instruccionesEficaz('${E(String(id))}')">⭐ Ver la actuación más eficaz ›</button>`;
 sc.querySelectorAll(".iccb").forEach(b=>b.onclick=ev=>{ev.stopPropagation();const c=b.dataset.c,f=fichaC(c);
  if(!f){if(typeof window.sosIncPend=="function"){try{closeSheet()}catch(e){}window.sosIncPend(c)}return}
  const fi=sc.querySelector(`.icfi[data-f="${CSS.escape(c)}"]`);const on=!b.classList.contains("on");
  sc.querySelectorAll(".iccb").forEach(x=>x.classList.remove("on"));sc.querySelectorAll(".icfi").forEach(x=>x.innerHTML="");
  if(on&&fi){b.classList.add("on");try{fi.innerHTML=typeof window.compFicha=="function"?window.compFicha(f):""}catch(e){fi.innerHTML=""}setTimeout(()=>b.scrollIntoView({block:"start",behavior:"smooth"}),30)}});
 sh.style.display="flex";sc.scrollTop=0}
window.instrHojaComp=hojaComp;window.instrComps=id=>compsDe(otDe(id)); /* v1121/v1124: también para pruebas */
window.instruccionesEficaz=id=>{try{closeSheet()}catch(e){}setTimeout(()=>abre(id),120)};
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
{const s2=document.createElement("style");s2.textContent=`
#sheetc #soloefbar.icbar{margin:0 0 8px}
#sheetc .icay{font-size:13.5px;line-height:1.35;color:var(--mu,#90a4ae);font-weight:600;margin:0 2px 8px}
#sheetc .iclst{display:flex;flex-direction:column;gap:6px}
#sheetc .iccb{display:flex!important;align-items:flex-start;gap:10px;width:100%!important;margin:0!important;padding:10px!important;text-align:left;font-size:15px!important;line-height:1.3;
 border:2px solid #455a64!important;border-radius:10px!important;background:var(--card)!important;color:var(--tx)!important;min-height:0!important}
#sheetc .iccb.on{border-color:#22c55e!important}#sheetc .iccb .icn{flex:0 0 26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:14px;color:#fff;background:#ef6c00}
#sheetc .iccb .ict{flex:1;min-width:0}#sheetc .iccb small{display:block;font-size:12.5px;font-weight:700;color:#22c55e;margin-top:3px}
#sheetc .iccb.pend small{color:#e09a00}#sheetc .icfi:empty{display:none}
#sheetc .icef{width:100%!important;margin:12px 0 4px!important}
#sheetc .icbar2{margin:14px 0 8px;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,#1e88e5,#7b1fa2);color:#fff;display:block}
#sheetc .icbar2 .sebt{font-weight:900;letter-spacing:.5px;font-size:15px}#sheetc .icbar2 .sebs{font-size:12.5px;opacity:.9;margin-top:2px}
#sheetc .icrecl details.icrec{margin:6px 0;border:2px solid #455a64;border-radius:10px;padding:8px 10px}
#sheetc .icrecl details.icrec>summary{display:flex;align-items:flex-start;gap:10px;font-size:15px;line-height:1.3}
#sheetc .icrecl details.icrec>summary .icn{flex:0 0 26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:14px;color:#fff;background:#1e88e5}
#sheetc .icrecl details.icrec>summary .icrt{flex:1;min-width:0}#sheetc .icrecl details.icrec>summary small{display:block;font-size:12px;opacity:.75;font-weight:700}
#sheetc .icrecl details.icrec[open]{border-color:#1e88e5}
#sheetc .icsin{margin:6px 2px;font-size:12.5px;opacity:.8}`;document.head.appendChild(s2)}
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
