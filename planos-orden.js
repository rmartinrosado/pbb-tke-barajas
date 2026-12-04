/* ===== v1043: ordenar los planos a mano en la pestaña Planos =====
   Se deja pulsada una ficha de plano (≈0,45 s, vibra) y se arrastra con el dedo arriba o abajo; al soltar queda en su sitio.
   El orden se guarda en el teléfono (localStorage «pbb_planosOrden») y se aplica a todas las listas de planos de la PWA.
   Un toque normal o desplazar la pantalla funcionan igual que antes (si el dedo se mueve antes de la pulsación larga, no se arrastra). ===== */
(function(){"use strict";
const K="pbb_planosOrden";
const lee=()=>{try{return JSON.parse(localStorage.getItem(K)||"[]")}catch(e){return[]}};
const guarda=a=>{try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}};
/* nombre «estable» del plano: sin el prefijo de fecha, así una copia nueva del mismo documento conserva su sitio */
const clave=id=>String(id||"").replace(/^\d+_/,"");
/* todas las listas de planos salen en el orden guardado; los nuevos, al final en su orden de siempre */
try{const o=window.allPdf;if(typeof o=="function")window.allPdf=async function(){const l=await o.apply(this,arguments);const ord=lee();if(!ord.length||!Array.isArray(l))return l;
 const pos=new Map(ord.map((c,i)=>[c,i]));return l.map((x,i)=>({x,i,p:pos.has(clave(x.id))?pos.get(clave(x.id)):1e6+i})).sort((a,b)=>a.p-b.p).map(o=>o.x)}}catch(e){}

const idDe=c=>{const b=c.querySelector('button[onclick^="ver("]');const m=b&&/ver\('([^']+)'\)/.exec(b.getAttribute("onclick")||"");return m?m[1]:null};
const fichas=()=>{const pl=document.getElementById("pl");return pl?[...pl.querySelectorAll(".card")].filter(c=>idDe(c)):[]}; /* v1151: también dentro de las carpetas de zona */
function marca(){fichas().forEach(c=>{if(!c.dataset.pid){c.dataset.pid=idDe(c);c.classList.add("plmov")}});
 const pl=document.getElementById("pl");if(pl&&fichas().length>1&&!document.getElementById("playuda")){const h=document.createElement("div");h.id="playuda";h.className="mu";h.textContent="Mantén pulsado un plano y arrástralo para cambiarlo de sitio.";pl.parentNode.insertBefore(h,pl)}}
new MutationObserver(()=>{if(typeof view!="undefined"&&view=="plans")marca()}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true});

let A=null,tm=0,x0=0,y0=0,yT=0,top0=0,sc0=0,raf=0,dy=0;
const scY=()=>window.scrollY||document.documentElement.scrollTop||0;
function vibra(){try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}}
function empieza(c){A=c;const r=c.getBoundingClientRect();top0=r.top+scY();sc0=scY();dy=0;
 c.classList.add("plarr");document.documentElement.classList.add("plarrastra");vibra();bucle()}
function coloca(){if(!A)return;
 const des=top0+(yT-y0)+(scY()-sc0);                       /* dónde debe verse la ficha (coordenadas de página) */
 A.style.transform="";const nat=A.getBoundingClientRect().top+scY();
 const h=A.offsetHeight;
 const sig=A.nextElementSibling,ant=A.previousElementSibling;
 if(sig&&sig.dataset&&sig.dataset.pid){const rs=sig.getBoundingClientRect(),cs=rs.top+scY()+rs.height/2;if(des+h>cs){A.parentNode.insertBefore(sig,A);vibra();return coloca()}}
 if(ant&&ant.dataset&&ant.dataset.pid){const ra=ant.getBoundingClientRect(),ca=ra.top+scY()+ra.height/2;if(des<ca){A.parentNode.insertBefore(A,ant);vibra();return coloca()}}
 dy=des-nat;A.style.transform=`translateY(${dy}px) scale(1.02)`}
function bucle(){cancelAnimationFrame(raf);const f=()=>{if(!A)return;const m=110,H=window.innerHeight;
 let v=0;if(yT<m)v=-Math.ceil((m-yT)/8);else if(yT>H-m)v=Math.ceil((yT-(H-m))/8);if(v)window.scrollBy(0,v);coloca();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function termina(){clearTimeout(tm);tm=0;if(!A)return;cancelAnimationFrame(raf);
 A.style.transform="";A.classList.remove("plarr");A=null;setTimeout(()=>document.documentElement.classList.remove("plarrastra"),400);
 /* orden nuevo: los de la pantalla en su orden + los que no se ven, detrás, en el orden guardado */
 const vis=fichas().map(c=>clave(c.dataset.pid));const res=lee().filter(c=>!vis.includes(c));guarda(vis.concat(res));
 try{if(typeof gDocs!="undefined")gDocs=null}catch(e){}}

document.addEventListener("touchstart",e=>{if(typeof view=="undefined"||view!="plans"||e.touches.length!=1)return;
 const c=e.target.closest&&e.target.closest("#pl .card[data-pid]");if(!c)return;
 x0=e.touches[0].clientX;y0=yT=e.touches[0].clientY;clearTimeout(tm);tm=setTimeout(()=>{tm=0;empieza(c)},450)},{passive:true,capture:true});
document.addEventListener("touchmove",e=>{if(tm){const t=e.touches[0];if(Math.abs(t.clientX-x0)>10||Math.abs(t.clientY-y0)>10){clearTimeout(tm);tm=0}return}
 if(!A)return;e.preventDefault();e.stopPropagation();yT=e.touches[0].clientY},{passive:false,capture:true});
document.addEventListener("touchend",e=>{if(A){e.preventDefault();e.stopPropagation()}termina()},{passive:false,capture:true});
document.addEventListener("touchcancel",termina,{capture:true});
/* tras arrastrar, que el «Ver» del dedo al soltar no abra el plano */
document.addEventListener("click",e=>{if(document.documentElement.classList.contains("plarrastra")){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest("#pl .card[data-pid]"))e.preventDefault()});

const st=document.createElement("style");st.textContent=`
#pl .card.plmov{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#pl .card.plmov img{-webkit-user-drag:none;pointer-events:none}
#pl .card.plarr{position:relative;z-index:30;box-shadow:0 14px 34px #0008,0 0 0 2px #ff7a1a!important;transition:box-shadow .15s;will-change:transform}
html.plarrastra,html.plarrastra body{overscroll-behavior:none}
#playuda{display:none}`;document.head.appendChild(st);
})();
