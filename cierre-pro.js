/* ===== v996: CIERRE DE OT (Resolución · Cierre CGA) recompuesto con el tema «consola técnica» de toda la PWA =====
   · La hoja empieza bajo la cabecera de la app y ocupa la pantalla (antes el título quedaba tapado por la cabecera).
   · Cabecera fija como «Actuación» / «Registrar OT»: barra roja-naranja, «CIERRE OT» en letra de consola con degradado,
     línea de estado (PBB · tipo · nº de OT) y ✕ para cerrar. Fuera el título antiguo y el «Orden …» repetido.
   · HORAS: una sola caja por hora (antes la hora y la caja «hhmm» repetidas): se teclea con 4 cifras y muestra la hora puesta.
   · Fuera lo que no influye en la gestión: el botón de Claude (copiaba y abría el proyecto, fuera de la PWA) y «Cancelar»
     (lo hacen la ✕ y la flecha atrás).
   · Secciones en tarjetas con los mismos rótulos, campos y botones que el resto de pantallas. Mismas funciones y comprobaciones. ===== */
(function(){"use strict";
const OR="var(--tkor,#ff7a1a)",PU="var(--tkpu,#9b3dff)",MO="var(--tkmo,ui-monospace,SFMono-Regular,Menlo,monospace)";
const FLD="color-mix(in srgb,var(--bg) 70%,var(--card))",BRD="color-mix(in srgb,var(--tx) 16%,transparent)";
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const S="html #sheet.tkcie",P=S+">#sheetc";
const st=document.createElement("style");st.textContent=`
${S}{top:var(--hkb,var(--hkh,0px))!important;bottom:0!important;height:auto!important;align-items:stretch!important;background:var(--bg)!important}
${P}{max-height:none!important;height:100%!important;width:100%!important;box-sizing:border-box!important;border:0!important;border-radius:0!important;
 background:var(--bg)!important;background-image:none!important;color:var(--tx)!important;padding:0 12px calc(110px + env(safe-area-inset-bottom,0px))!important}
${P}>h3:first-of-type,${P}>h3:first-of-type+.mu,${P}>#r_cl,${P}>button.ciecan{display:none!important}
/* cabecera fija */
${P}>.ciehd{max-width:none!important;position:-webkit-sticky;position:sticky;top:0;z-index:6;margin:0 -12px 10px;padding:12px 12px 8px;background:var(--bg);box-shadow:0 10px 12px -12px #0009}
${P} .ciect{display:flex;align-items:center;gap:10px}
${P} .ciet{flex:1;min-width:0;display:flex;align-items:center;gap:10px;white-space:nowrap;overflow:hidden;font:900 clamp(17px,5.4vw,21px)/1.15 ${MO};letter-spacing:2.5px;text-transform:uppercase}
${P} .ciet::before{content:"";flex:none;width:5px;align-self:stretch;min-height:28px;border-radius:3px;background:linear-gradient(180deg,#ff3b30,${OR})}
${P} .ciet>span{background:linear-gradient(90deg,var(--tx) 25%,${OR});-webkit-background-clip:text;background-clip:text;color:transparent}
${P} .ciex{flex:none;width:46px!important;height:46px!important;margin:0!important;padding:0!important;border-radius:12px!important;font:800 18px/1 ${MO}!important;
 background:var(--card)!important;color:var(--tx)!important;border:1.5px solid ${BRD}!important;box-shadow:none!important}
${P} .ciesub{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 6px 15px;font:600 12px/1.2 ${MO};color:var(--mu);letter-spacing:.6px}
${P} .ciesub b{color:var(--tx)}${P} .ciedot{width:8px;height:8px;border-radius:50%;background:#ff3b30;animation:ciePul 1.4s infinite}
@keyframes ciePul{50%{opacity:.25}}
${P} .ciescan{position:relative;height:2px;border-radius:2px;background:color-mix(in srgb,var(--tx) 10%,transparent);overflow:hidden}
${P} .ciescan::after{content:"";position:absolute;top:0;bottom:0;width:35%;left:-35%;background:linear-gradient(90deg,transparent,${OR},${PU},transparent);animation:cieScan 2.6s cubic-bezier(.6,0,.4,1) infinite}
@keyframes cieScan{to{left:100%}}
/* tarjetas de sección */
${P} .cieh,${P} .rcscie,${P} .vchk{position:relative;margin:10px 0 0!important;padding:10px!important;border-radius:14px!important;
 background:linear-gradient(var(--card),var(--card)) padding-box,linear-gradient(135deg,${OR},${PU} 55%,#1e88e5) border-box!important;border:1.5px solid transparent!important}
${P} .cieh::before{content:"HORAS";grid-column:1/-1;font:800 10.5px/1 ${MO};letter-spacing:1.6px;color:var(--mu);margin-bottom:2px}
${P} .rcsct,${P} .vchk .vct{font:800 10.5px/1.2 ${MO}!important;letter-spacing:1.6px!important;color:var(--mu)!important;text-transform:uppercase;margin:0 0 8px!important}
/* rótulos */
${P}>label,${P} .ciehc>label{display:flex!important;align-items:center;gap:8px;font:800 10.5px/1.2 ${MO}!important;letter-spacing:1.4px!important;text-transform:uppercase;color:var(--mu)!important}
${P}>label{margin:14px 0 6px!important}
${P} div>label:not(.vc):not(.srfoto){font:800 10.5px/1.3 ${MO}!important;letter-spacing:1.4px!important;color:var(--mu)!important}
${P}>label::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,${OR},${PU})}
${P} .ciehc>label{margin:0 0 6px!important;justify-content:center}
/* campos */
${P} input:not([type=checkbox]):not([type=hidden]),${P} select,${P} textarea{border-radius:12px!important;border:1.5px solid ${BRD}!important;background:${FLD}!important;color:var(--tx)!important}
${P} input:focus,${P} select:focus,${P} textarea:focus{outline:0!important;border-color:${OR}!important;box-shadow:0 0 0 4px color-mix(in srgb,${OR} 22%,transparent)!important}
${P} textarea#r_a{min-height:84px!important;height:84px}${P} textarea#r_o{min-height:70px!important;height:70px}
/* horas: una sola caja por hora (la rápida, que muestra la hora puesta) */
/* v1008: la hora se elige con el SELECTOR DE HORAS DEL TELÉFONO (rueda del iPhone): se ve la caja de hora nativa y se oculta la de teclear */
${P} .ciehc .hrow{display:block!important}
${P} .ciehc .hrow>.hq{display:none!important}
${P} .ciehc .hrow>input[type=time]{display:block!important;width:100%!important;box-sizing:border-box;-webkit-appearance:none;appearance:none;height:52px!important;min-height:52px!important;
 font:800 20px/52px ${MO}!important;letter-spacing:1px!important;text-align:center!important;padding:0 4px!important}
${P} .ciehc .hrow>input[type=time]::-webkit-date-and-time-value{text-align:center;min-height:52px;line-height:52px}
${P} .ciehc .hrow>input[type=time]:invalid,${P} .ciehc .hrow>input[type=time][value=""]{color:var(--mu)!important}
${P} .ciehc .hrow>.hq{height:52px!important;font:800 20px/1 ${MO}!important;letter-spacing:1px!important;text-align:center;padding:0!important}
${P} .ciehc .hrow>input.cieerr,${P} .ciehc .hrow>.hq.cieerr{border-color:#e5534b!important;box-shadow:0 0 0 3px color-mix(in srgb,#e5534b 30%,transparent)!important}
${P} .ciehc>label{display:block!important;text-align:center;white-space:nowrap}
${P} .ciehc>label *:not(.hfW):not(input){display:inline!important}
${P} .ciehc>label::before{display:none!important}
${P} .ciehc .hfW{display:block!important;width:100%;margin-top:5px}
${P} .ciehc .hfd{width:100%!important;box-sizing:border-box;min-height:0!important;height:30px!important;padding:2px 4px!important;font:700 11.5px/1 ${MO}!important;text-align:center;border-radius:8px!important}
${P} .cieh{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
${P}>h3:first-of-type{display:none!important}
${P} .esed{margin-top:10px}
/* botones */
${P} .infcie{min-height:52px!important;margin-top:12px!important;border-radius:12px!important;font:800 14px/1 ${MO}!important;letter-spacing:1px}
${P}>button.pri{min-height:58px!important;margin-top:10px!important;border:0!important;border-radius:14px!important;color:#111!important;font:900 20px/1 ${MO}!important;letter-spacing:3px!important;text-transform:uppercase;
 background:linear-gradient(135deg,#ffb020,${OR} 45%,#ff4d2e)!important;box-shadow:0 10px 24px -12px ${OR}!important}
${P} .dicb{border-radius:999px!important}
/* v1002: casillas de comprobación más bajas (texto normal, sin mayúsculas forzadas) y papelera del código RCS como el resto de botones */
${P} .vchk label.vc,${P} .vchk label.vc span{font:700 12.5px/1.2 system-ui,-apple-system,sans-serif!important;letter-spacing:0!important;text-transform:none!important}
${P} .vchk label.vc{min-height:48px;padding:6px 8px!important}
${P} #rcs_cx{background:var(--card)!important;color:var(--tx)!important;border:1.5px solid ${BRD}!important}
@media (prefers-reduced-motion:reduce){${P} *{animation:none!important}}`;
document.head.appendChild(st);

/* v1004: la hoja empieza justo bajo el borde REAL de la cabecera (si el iPhone ha desplazado la página al abrir el teclado,
   antes quedaba un hueco por el que se veía Seguimiento OT) */
function borde(){const h=document.querySelector("header");if(!h)return;const b=Math.max(0,Math.round(h.getBoundingClientRect().bottom))+"px";
 if(document.documentElement.style.getPropertyValue("--hkb")!==b)document.documentElement.style.setProperty("--hkb",b)}
/* horas en una fila de tres columnas (Inicio · Llegada · Cierre), con su fecha debajo del rótulo */
const CORTO=[[/hora final de cierre/i,"Cierre"],[/hora de cierre/i,"Cierre"],[/hora de llegada/i,"Llegada"],[/hora de inicio/i,"Inicio"],[/\*\s*obligatoria/i,"*"]];
function horas(sc){if(sc.querySelector(".cieh"))return;const labs=[...sc.querySelectorAll(":scope>label")].filter(l=>{const n=l.nextElementSibling;return /^\s*hora/i.test(l.textContent)&&n&&(n.classList.contains("hrow")||(n.tagName=="INPUT"&&n.type=="time"))});
 if(labs.length<2)return;const g=document.createElement("div");g.className="cieh";labs[0].before(g);
 labs.forEach(l=>{const box=l.nextElementSibling;const c=document.createElement("div");c.className="ciehc";
  const w=document.createTreeWalker(l,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){let s=x.nodeValue;CORTO.forEach(([r,v])=>{s=s.replace(r,v)});if(s!==x.nodeValue)x.nodeValue=s}
  c.appendChild(l);c.appendChild(box);g.appendChild(c)})}
function arregla(){borde();const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
 const bc=sc.querySelector('button[onclick^="cerrar("]'),be=sc.querySelector('button[onclick^="guardaEdit("]');
 const on=!!(bc||be)&&sh.style.display!="none";
 if(sh.classList.contains("tkcie")!==on)sh.classList.toggle("tkcie",on);if(!on)return;
 const b0=bc||be;const id=((b0.getAttribute("onclick")||"").match(/\(\s*'([^']+)'/)||[])[1];
 let i=null;try{i=inc.find(x=>String(x.id)==String(id))}catch(e){}
 const tit=be?"EDITAR OT":(i&&i.estado=="cerrada"?"RESOLUCIÓN OT":"CIERRE OT"),kk=String(id)+"|"+tit;
 /* cabecera */
 let hd=sc.querySelector(":scope>.ciehd");
 if(!hd||hd.dataset.id!==kk){if(hd)hd.remove();hd=document.createElement("div");hd.className="ciehd";hd.dataset.id=kk;
  hd.innerHTML=`<div class="ciect"><div class="ciet"><span>${tit}</span></div><button type="button" class="ciex" aria-label="Cerrar" onclick="closeSheet()">✕</button></div>
  <div class="ciesub"><span class="ciedot"></span>${i?`<span>PBB</span><b>${E(i.pos)}</b><span>·</span><b>${E(i.tipo||"PAS")}</b>${i.orden?`<span>·</span><span>OT</span><b>${E(i.orden)}</b>`:""}`:""}</div><div class="ciescan"></div>`;
  sc.prepend(hd)}else if(sc.firstElementChild!==hd)sc.prepend(hd);
 /* «Cancelar» fuera (lo hacen la ✕ y la flecha atrás) */
 [...sc.querySelectorAll(":scope>button.sec")].forEach(b=>{if(/^\s*Cancelar\s*$/.test(b.textContent)&&!b.classList.contains("ciecan"))b.classList.add("ciecan")});
 horas(sc);
 /* horas: la caja rápida muestra la hora puesta */
 sc.querySelectorAll(".ciehc .hrow").forEach(r=>{const t=r.querySelector("input[type=time]"),q=r.querySelector(".hq");if(!t||!q)return;
  if(!q.dataset.cie){q.dataset.cie="1";q.placeholder="hh:mm";q.addEventListener("focus",()=>{if(q.value&&q.value===t.value)q.select()})}
  if(document.activeElement!==q&&!q.classList.contains("hqx")&&t.value&&q.value!==t.value)q.value=t.value;
  if(!t.value&&q.value&&document.activeElement!==q&&!q.classList.contains("hqx"))q.value="";
  q.classList.toggle("cieerr",/d33|e5534b|red/i.test(t.style.outline||""));t.classList.toggle("cieerr",/d33|e5534b|red/i.test(t.style.outline||""))})}
const ini=()=>{const sc=document.getElementById("sheetc");if(!sc)return setTimeout(ini,300);
 new MutationObserver(arregla).observe(sc,{childList:true,subtree:true});
 const sh=document.getElementById("sheet");if(sh)new MutationObserver(arregla).observe(sh,{attributes:true,attributeFilter:["style","class"]});
 setInterval(arregla,500);arregla();
 try{visualViewport.addEventListener("resize",borde);visualViewport.addEventListener("scroll",borde)}catch(e){}addEventListener("scroll",borde,{passive:true})};ini();
})();
