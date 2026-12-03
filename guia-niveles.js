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
  const segPrim=!!(seg&&seg.isConnected&&!(red&&red.isConnected));
  if(pc&&pc.isConnected){if(mueve(pon(segPrim?seg:ref,pc)))return;ref=pc}if(top&&top.isConnected&&!segPrim)ref=top;
  let ult=(red&&red.isConnected?red:null)||(segPrim?(pc&&pc.isConnected?pc:seg):null)||(seg&&seg.isConnected?seg:null)||ref;
  for(const x of [ef,an,ic]){if(x&&x.isConnected){if(mueve(pon(ult,x)))return;ult=x}}
  document.querySelectorAll('#app .gniv').forEach(x=>x.remove()); /* v966: etiquetas por CSS (sin tocar el DOM) */
  /* el resto, plegado al entrar en la OT (una vez por OT y apartado) */
  const ot=typeof gOT!="undefined"?gOT:"";if(!ot)return;
  const resto=[pc,...document.querySelectorAll("#app details.gd[data-k]")].filter(d=>d&&d!==ef&&d.dataset.k!=="SEG");
  resto.forEach(d=>{const k=ot+"|"+(d.id||d.dataset.k||"");if(plegados.has(k))return;plegados.add(k);
   if(d.open){d.open=false;try{if(d.dataset.k&&typeof gAbierto!="undefined")gAbierto.delete(d.dataset.k)}catch(_){}}})}
 catch(e){console.warn("guia-niveles",e)}finally{ocupado=false}}
/* v966: el orden se corrige en el mismo momento del cambio (antes de pintar): sin saltos visibles */
const pide=()=>{if(!ocupado)ordena()};
if(typeof vTec=="function"){const o=vTec;vTec=function(){const r=o.apply(this,arguments);try{ordena()}catch(e){}return r};try{window.vTec=vTec}catch(_){}}
const ini=()=>{const a=document.getElementById("app");if(!a)return setTimeout(ini,300);new MutationObserver(pide).observe(a,{childList:true})};ini();
setInterval(()=>{if(typeof view!="undefined"&&view=="tec")ordena()},1500);
/* al salir de la guía y volver a entrar en la OT, el resto vuelve a salir plegado */
if(typeof go=="function"){const og=go;go=function(v){if(v!=="tec")plegados.clear();return og.apply(this,arguments)};try{window.go=go}catch(_){}}
const st=document.createElement("style");st.textContent=`#app details.gd.gef>summary>.gefb::before{content:"NIVEL 1 · "}#anag details.anap>summary>.gefb::before{content:"NIVEL 2 · "}
#app #ginsc>summary>b:first-of-type::before{content:"NIVEL 3";display:inline-block;margin:0 6px 2px 0;padding:2px 8px;border-radius:999px;background:#1e88e5;color:#fff;font:800 11px/1.4 var(--tkmo,ui-monospace,monospace);letter-spacing:.8px;vertical-align:middle}
.gniv{display:inline-block;margin:0 6px 4px 0;padding:2px 8px;border-radius:999px;background:#1e88e5;color:#fff;font:800 11px/1.4 var(--tkmo,ui-monospace,monospace);letter-spacing:.8px;vertical-align:middle}`;document.head.appendChild(st);
})();
