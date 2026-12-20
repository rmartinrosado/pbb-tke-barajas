/* ===== v964: GUÍA DE CAMPO DE LA OT por NIVELES (26/11/2026) =====
   Tras la cabecera de la guía (y la Seguridad, que se queda la primera):
   · NIVEL 1 · Actuación más eficaz
   · NIVEL 2 · Análisis de la OT
   · NIVEL 3 · Inspección cable a cable
   y después el resto (cotejo entre planos, casos de la guía, comprobaciones…), PLEGADO al entrar en la OT. Lo que el técnico
   abra a mano sigue abierto mientras está en esa OT. ===== */
(function(){"use strict";
const $=s=>document.querySelector(s);
const cabG=()=>[...document.querySelectorAll("#app .card")].find(x=>/Guía de campo/.test((x.querySelector("h3")||{}).textContent||""));
const pon=(ref,el)=>{if(ref&&el&&ref!==el&&ref.nextElementSibling!==el){ref.insertAdjacentElement("afterend",el);return true}return false};
const plegados=new Set();let ocupado=false;
/* v1140: seguro anti-bucle: si en 3 s hay más de 15 movimientos de cajas, se deja de ordenar 20 s (nunca se bloquea la pantalla) */
const MV=[];let PAUSA=0;const mueve=m=>{if(!m)return false;const t=Date.now();MV.push(t);while(MV.length&&t-MV[0]>3000)MV.shift();
 if(MV.length>15){PAUSA=t+20000;MV.length=0;console.warn("guia-niveles: demasiados movimientos, pausa");return true}return false};
function etiqueta(el,n,sel){if(!el)return;const s=el.querySelector(sel);if(!s)return;
 if(s.dataset.niv==n&&s.querySelector(":scope>.gniv"))return;s.dataset.niv=n;s.querySelectorAll(":scope>.gniv").forEach(x=>x.remove());
 const b=document.createElement("span");b.className="gniv";b.textContent="NIVEL "+n;s.prepend(b)}
function ordena(){if(ocupado||typeof view=="undefined"||view!="tec"||Date.now()<PAUSA)return;const cab=cabG();if(!cab)return;ocupado=true;
 try{const ef=$("#app details.gd.gef"),an=$("#anag"),ic=$("#ginsc"),pc=$("#gpcot");
  const seg=$('#app details.gd[data-k="SEG"]'),red=$("#gsegl")||$("#gpte");
  /* v1086: el «Cotejo entre planos» va justo tras «📐 Planos a cotejar» (cabecera de la guía y, si la hay, la caja azul de la IA) */
  const app=$("#app"),ai=$("#aiguia"),top=$("#app>details.rbtop");let ref=cab;/* v1094: la caja azul de la IA va ya delante de la cabecera de la guía */
  /* v1140: SIN puente provisional, el orden de la guía (gSegPrimero) deja «Seguridad» justo tras la cabecera; si aquí se ponía el
     Cotejo en ese mismo sitio, las dos se peleaban sin fin y la PWA se BLOQUEABA (OT «139 Acceso por rotonda no autorizado»).
     Ahora, sin puente, el Cotejo va tras «Seguridad» y los niveles tras el Cotejo. Con puente, como antes. */
  /* v1357: «Seguridad antes de intervenir» SIEMPRE la primera (justo tras la cabecera), aunque haya puente/línea de
     seguridad. Detrás van la línea/puente, el Cotejo y los niveles, en orden ascendente que coincide con el índice. */
  const segPrim=!!(seg&&seg.isConnected);
  const av=$("#app>#g80av"); /* el aviso «Guía al 90 %» va pegado a la cabecera y NO es un apartado */
  /* v1360: fijar el bloque de cabecera: cab → aviso 90 % → Seguridad → bypass. Antes, si el bypass quedaba
     entre la cabecera y el aviso, Seguridad (anclada tras el aviso) salía como la 2. Ahora el aviso se pega
     a la cabecera (antes del bypass) y Seguridad va tras el aviso, así Seguridad es SIEMPRE la nº 1. */
  if(av&&av.isConnected){if(mueve(pon(cab,av)))return;ref=av}
  if(segPrim){if(mueve(pon(ref,seg)))return;ref=seg}       /* Seguridad SIEMPRE la 1ª (tras la cabecera / aviso) */
  if(top&&top.isConnected){if(mueve(pon(ref,top)))return;ref=top}   /* 🔑 bypass, tras Seguridad */
  if(red&&red.isConnected){if(mueve(pon(ref,red)))return;ref=red}   /* línea de seguridad / puente */
  if(pc&&pc.isConnected){if(mueve(pon(ref,pc)))return;ref=pc}       /* Cotejo entre planos */
  let ult=ref;
  /* v1237: Análisis de la OT = ACTUACIÓN PRIORITARIA EN CAMPO (lleva dentro la inspección completa cable a cable) y la caja
     «ACTUACIÓN EN ESTADO OPERATIVO (Descripción)» (antes «más eficaz») va al final, plegada, antes de Componentes y Cierre */
  for(const x of [an,ic]){if(x&&x.isConnected&&x.parentElement===app){if(mueve(pon(ult,x)))return;ult=x}}
  if(ef&&ef.isConnected){const fin=$('#app>details.gd[data-k="CMP"]')||$('#app>details.gd[data-k="CIE"]');
   if(fin&&fin.previousElementSibling!==ef){if(mueve(true))return;fin.before(ef)}}
  document.querySelectorAll('#app .gniv').forEach(x=>x.remove()); /* v966: etiquetas por CSS (sin tocar el DOM) */
  /* el resto, plegado al entrar en la OT (una vez por OT y apartado) */
  const ot=typeof gOT!="undefined"?gOT:"";if(!ot)return;
  const resto=[pc,...document.querySelectorAll("#app details.gd[data-k]")].filter(d=>d&&d.dataset.k!=="SEG");
  resto.forEach(d=>{const k=ot+"|"+(d.id||d.dataset.k||"");if(plegados.has(k))return;plegados.add(k);
   if(d.open){d.open=false;try{if(d.dataset.k&&typeof gAbierto!="undefined")gAbierto.delete(d.dataset.k)}catch(_){}}})}
 catch(e){console.warn("guia-niveles",e)}finally{ocupado=false}}
/* v1358: un ÚNICO recomponedor (ordenar + numerar) para que la guía no parpadee:
   · tras cada render de la guía (vTec) se ordena y numera YA, antes de pintar → los números salen a la primera.
   · los cambios asíncronos de otros scripts se juntan con un rebote (no se recompone en cada micro-cambio),
     así cada repintado muestra un estado estable y no se aprecian los saltos mientras se recomponen las cajas. */
/* v1364: mientras la IA/el agente trabajan (o el panel del agente está abierto, con la guía oculta) NO se recompone:
   así no se aprecian saltos ni parpadeos de las cajas mientras la IA redacta. Al terminar, una mutación/intervalo recompone. */
function iaOcupada(){try{
  if(typeof rcEnMarcha=="function"&&rcEnMarcha())return true;           /* resolución IA en curso */
  if(typeof rcAgenteOcupado=="function"&&rcAgenteOcupado())return true;  /* agente del recálculo */
  if(window.__agBusy===true)return true;                                 /* chat del agente */
  if(document.documentElement.classList.contains("pbbAgOpen"))return true; /* panel del agente abierto */
 }catch(e){}return false}
function recompose(){if(typeof view=="undefined"||view!="tec")return;if(iaOcupada())return;try{ordena()}catch(e){}try{indice()}catch(e){}}
if(typeof vTec=="function"){const o=vTec;vTec=function(){const r=o.apply(this,arguments);recompose();return r};try{window.vTec=vTec}catch(_){}}
let plan=0,ult=0;
function pide(){if(typeof view=="undefined"||view!="tec")return;const t=Date.now();if(plan)clearTimeout(plan);
 const esp=(t-ult>350)?0:140; /* si hace rato que no se recompone, ya; si hay ráfaga, espera a que se calme */
 plan=setTimeout(()=>{plan=0;ult=Date.now();recompose()},esp)}
const ini=()=>{const a=document.getElementById("app");if(!a)return setTimeout(ini,300);new MutationObserver(pide).observe(a,{childList:true})};ini();
setInterval(pide,1500);
/* al salir de la guía y volver a entrar en la OT, el resto vuelve a salir plegado */
if(typeof go=="function"){const og=go;go=function(v){if(v!=="tec")plegados.clear();return og.apply(this,arguments)};try{window.go=go}catch(_){}}
/* v1221: sin «NIVEL 1/2/3» sueltos en las cajas (no se entendía por qué unas llevaban número y otras no).
   En su lugar, ÍNDICE DE LA GUÍA bajo la cabecera: todos los apartados VISIBLES de la OT, numerados en el orden de pantalla,
   con un toque se abre el apartado y se salta a él (menos scroll para buscar). Se rehace solo cuando cambia lo visible. */
const st=document.createElement("style");st.textContent=`.gniv{display:none!important}
#gidx{display:flex;flex-direction:column;gap:6px;margin-top:12px;padding-top:12px;border-top:1px dashed var(--bd)} /* v1226: un apartado por línea, texto completo · v1356: separado de las cajas */
#gidx .gidt{flex:1 1 100%;font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:var(--mu)}
/* v1356/v1359: número de cada caja (referencia al índice) en la esquina superior izquierda, sin mover el texto.
   v1359: es un ELEMENTO real (.gnum), no ::before, porque el tema usa el ::before de .card como veladura y tapaba el número. */
#app [data-gidn]{position:relative}
#app .gnum{position:absolute;top:-11px;left:12px;z-index:6;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:#1e88e5!important;color:#fff!important;font:800 12px/16px var(--tkmo,ui-monospace,monospace)!important;text-align:center;border:2px solid var(--bg);box-shadow:0 1px 2px #0004;pointer-events:none;-webkit-text-fill-color:#fff}
#app .gnum[data-t="k"]{background:#ef6c00!important}
#app .gnum[data-t="op"]{background:#607d8b!important}
#gidx button{display:flex;align-items:flex-start;gap:8px;width:100%!important;max-width:100%;text-align:left;padding:7px 12px!important;border-radius:14px;border:1px solid var(--bd);background:var(--card);color:var(--tx);font:600 12.5px/1.2 inherit;margin:0!important;-webkit-tap-highlight-color:transparent}
#gidx button b{flex:none;min-width:18px;height:18px;border-radius:50%;background:#1e88e5;color:#fff;font:800 11px/18px var(--tkmo,ui-monospace,monospace);text-align:center}
#gidx button span{flex:1 1 auto;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.3;padding-top:1px}
#gidx button.gidk{border-color:#ef6c00}#gidx button.gidk b{background:#ef6c00}
#gidx button.gidop{border-style:dashed}#gidx button.gidop b{background:#607d8b}
/* v1237: guía más compacta (menos scroll) */
html body #app>details.card.gd,html body #app>details.ggrp,html body #app>#anag{padding-top:8px!important;padding-bottom:8px!important;margin-bottom:8px!important}
html body #app details.gd.gef:not([open]){border-style:dashed!important;border-color:#607d8b!important;opacity:.92}
.gefb.gefop{background:#607d8b!important}`;document.head.appendChild(st);
const corto=t=>String(t||"").replace(/\(\d+(\/\d+)?\)/g,"").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").replace(/\s+/g," ").replace(/^\s*[·:-]\s*/,"").trim();
function titDe(el){if(el.id=="anag")return "🚩 Actuación prioritaria en campo · Análisis de la OT e inspección completa";if(el.id=="gpcot")return "Cotejo entre planos";if(el.id=="ginsc")return "Inspección completa cable a cable · origen → destino";
 const d=el.matches("details")?el:el.querySelector(":scope>details");if(!d)return "";const sm=d.querySelector(":scope>summary");if(!sm)return "";
 const b=sm.querySelector(":scope>b")||sm;const c=b.cloneNode(true);c.querySelectorAll(".gefb,.aipor,.mu,.ggn,.g80p,.g80efb").forEach(x=>x.remove());/* v1236: sin títulos pegados («trasladarRescate», «400HzManguera») */c.querySelectorAll("div,p,br,small,span[class],img").forEach(x=>x.after(" "));
 let t=corto(c.textContent);if(el.classList&&el.classList.contains("gef"))t="📘 Estado operativo · "+t;return t}
/* v1358: NO se exige offsetHeight>0: durante una recomposición una caja puede quedar un instante con altura 0
   y, si la quitábamos de la lista, su número desaparecía y volvía (parpadeo). Basta con que no esté oculta. */
const visible=el=>el.isConnected&&!el.classList.contains("aiox")&&!el.hasAttribute("hidden")&&getComputedStyle(el).display!="none";
/* v1359: pone en cada caja su número del índice como ELEMENTO real .gnum (en el summary si es details, o de primer hijo).
   data-gidn se mantiene en la caja para el position:relative y para las pruebas. El color va en .gnum[data-t]. */
const hostDe=el=>(el.matches&&el.matches("details"))?(el.querySelector(":scope>summary")||el):el;
function numera(L){
 const vivos=new Set(L.map(x=>x.el));
 document.querySelectorAll("#app [data-gidn]").forEach(e=>{if(!vivos.has(e))e.removeAttribute("data-gidn")});
 document.querySelectorAll("#app .gnum").forEach(s=>{const box=s.closest("#app [data-gidn]");if(!box||!vivos.has(box))s.remove()});
 L.forEach((x,n)=>{const el=x.el,v=String(n+1);
  if(el.getAttribute("data-gidn")!==v)el.setAttribute("data-gidn",v);
  const t=el.id=="anag"?"k":el.classList.contains("gef")?"op":"";
  const host=hostDe(el);let s=host.querySelector(":scope>.gnum");
  if(!s){s=document.createElement("span");s.className="gnum";
   /* v1360: color en línea con !important para que el tema no oscurezca el número (debe verse BLANCO) */
   s.style.setProperty("color","#fff","important");s.style.setProperty("-webkit-text-fill-color","#fff","important");
   host.insertBefore(s,host.firstChild)}
  else if(host.firstElementChild!==s)host.insertBefore(s,host.firstChild);
  if(s.textContent!==v)s.textContent=v;
  if((s.dataset.t||"")!==t){if(t)s.dataset.t=t;else delete s.dataset.t}})}
let IDX="";let pocos=0;
function indice(){const cab=cabG();const app=document.getElementById("app");if(!cab||!app)return;
 let w=document.getElementById("gidx");
 if(!w){w=document.createElement("div");w.id="gidx"}
 if(w.parentElement!==cab||cab.lastElementChild!==w)cab.appendChild(w);/* el índice siempre al final de la cabecera */
 /* v1355: el «Código del manual RCS» (.rcsw) va EN LA CABECERA, justo ANTES del índice de la guía */
 const rw=document.querySelector("#app .rcsw");
 if(rw&&(rw.parentElement!==cab||rw.nextElementSibling!==w))w.before(rw);
 /* v1357: el índice numera en el MISMO orden en que se ven las cajas (ascendente). «Seguridad» ya va la 1ª
    porque ordena() la coloca justo tras la cabecera, así que el número de cada caja coincide con su posición */
 const L=[...app.children].filter(el=>el!==cab&&el.id!="aiguia"&&el.id!="gidx"&&visible(el)).map(el=>({el,t:titDe(el)})).filter(x=>x.t);
 /* v1358: si de golpe hay menos de 4, puede ser un instante de la recomposición: no se vacía a la primera (evita parpadeo) */
 if(L.length<4){if(IDX&&++pocos<3)return;document.querySelectorAll("#app [data-gidn]").forEach(e=>{e.removeAttribute("data-gidn");e.removeAttribute("data-gidt")});w.innerHTML="";IDX="";return}
 pocos=0;
 numera(L); /* v1356: cada caja lleva su número del índice en la esquina */
 const sig=L.map(x=>x.t).join("|");
 if(sig===IDX)return;IDX=sig;
 w.innerHTML=`<div class="gidt">Índice de la guía · ${L.length} apartados</div>`+L.map((x,n)=>`<button type="button" data-n="${n}" class="${x.el.id=="anag"?"gidk":x.el.classList.contains("gef")?"gidop":""}" title="${x.t.replace(/"/g,"&quot;")}"><b>${n+1}</b><span>${x.t.replace(/</g,"&lt;")}</span></button>`).join("");
 w.onclick=e=>{const b=e.target.closest("button[data-n]");if(!b)return;e.preventDefault();e.stopPropagation();const x=L[+b.dataset.n];if(!x||!x.el.isConnected)return;
  const d=x.el.matches("details")?x.el:x.el.querySelector(":scope>details");if(d&&!d.open)d.open=true;
  const hd=document.querySelector("header");const off=(hd?hd.getBoundingClientRect().bottom:0)+8;
  scrollTo({top:scrollY+x.el.getBoundingClientRect().top-off,behavior:"smooth"})}}
try{window.pbbIndice=indice;window.pbbOrdena=ordena;window.pbbRecompone=recompose}catch(_){}
})();
