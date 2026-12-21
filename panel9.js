/* ===== v1006: PANEL DE CONTROL · las 9 cajas reorganizadas en 3 filas de 3 =====
   Fila 1: contadores  OT abiertas · OT cerradas · OT espera condiciones  (los mismos que salen arriba en Seguimiento OT)
   Fila 2: Registrar · Importar · Claude/Gemini
   Fila 3: Seguimiento · Mantenimiento preventivo · SOS (+)
   Además se hace una «foto» exacta (estilos calculados) del título del Panel y de la fila de contadores, para que Seguimiento OT
   pinte arriba esas MISMAS cajas en el MISMO sitio: al pasar de una pantalla a otra no se aprecia el cambio. ===== */
(function(){"use strict";
const PR=["html body #app#app #pfix#pfix.p230","html body #app#app#app.p230"];
const R=(sel,css)=>PR.map(p=>sel.split(",").map(x=>p+" "+x.trim()).join(",")).join(",")+"{"+css+"}";
const S=css=>PR.join(",")+"{"+css+"}";
const st=document.createElement("style");st.textContent=[
 S(`grid-template-columns:repeat(3,minmax(0,1fr))!important`),
 R(`.kpi.p230-1:not(.sosk)`,`grid-column:1!important;grid-row:2!important`),
 R(`.kpi.p230-2:not(.sosk):not(.kesp)`,`grid-column:2!important;grid-row:2!important`),
 R(`.kpi.kesp`,`grid-column:3!important;grid-row:2!important`),
 R(`.p230-3,.p230-3.p230w`,`grid-column:1!important;grid-row:3!important`),
 R(`.p230-5,.p230-5.p230w`,`grid-column:2!important;grid-row:3!important`),
 R(`.p230-7,.p230-7.p230w,.p230-7.p230-7:not(.p230w)`,`grid-column:3!important;grid-row:3!important`),
 R(`.p230-4,.p230-4.p230w,.p230-4.p230-4:not(.p230w)`,`grid-column:1!important;grid-row:4!important`),
 R(`.p230-6,.p230-6.p230w`,`grid-column:2!important;grid-row:4!important`),
 R(`.p230-8.sosk,.p230-8.sosk.p230w`,`grid-column:3!important;grid-row:4!important`),
 R(`.kpi:not(.sosk)`,`padding:0 4px 0 9px!important`)
].join("\n");document.head.appendChild(st);

/* ---- foto del título y de los contadores del Panel ---- */
const PROPS=("display,box-sizing,width,height,min-width,min-height,max-width,max-height,margin-top,margin-right,margin-bottom,margin-left,"+
 "padding-top,padding-right,padding-bottom,padding-left,border-top-width,border-right-width,border-bottom-width,border-left-width,"+
 "border-top-style,border-right-style,border-bottom-style,border-left-style,border-top-color,border-right-color,border-bottom-color,border-left-color,"+
 "border-top-left-radius,border-top-right-radius,border-bottom-left-radius,border-bottom-right-radius,background-color,background-image,"+
 "background-size,background-position,background-repeat,background-clip,background-origin,-webkit-background-clip,box-shadow,color,"+
 "-webkit-text-fill-color,text-shadow,font-family,font-size,font-weight,font-style,line-height,letter-spacing,text-transform,text-align,"+
 "white-space,text-overflow,overflow-x,overflow-y,opacity,flex-direction,flex-wrap,align-items,justify-content,align-self,row-gap,column-gap,"+
 "flex-grow,flex-shrink,flex-basis,order,grid-template-columns,grid-column-start,grid-column-end,grid-row-start,grid-row-end,"+
 "animation-name,animation-duration,animation-timing-function,animation-iteration-count,animation-delay,animation-direction,"+
 "transform,transform-origin,vertical-align,filter,position,top,right,bottom,left,z-index").split(",");
const SKIPC=["position","top","right","bottom","left","z-index","height","min-height","max-height","margin-top","margin-right","margin-bottom","margin-left","overflow-x","overflow-y","width","max-width","min-width"];
const decl=(cs,skip)=>PROPS.filter(p=>!(skip&&skip.includes(p))).map(p=>{const v=cs.getPropertyValue(p);return v?`${p}:${v}!important`:""}).filter(Boolean).join(";");
function foto(){let v="";try{v=view}catch(e){return}if(v!="dash"||scrollY>2)return;const f=document.getElementById("pfix");if(!f||!f.offsetParent)return;
 const t=f.querySelector("#pctl"),k1=f.querySelector(".kpi.p230-1:not(.sosk)"),k2=f.querySelector(".kpi.p230-2:not(.sosk):not(.kesp)"),k3=f.querySelector(".kpi.kesp");
 if(!t||!k1||!k2||!k3)return;let n=0;const css=[];const B="html body #app #seghd#seghd.snap";
 const pse=(s,k)=>["::before","::after"].forEach(p=>{const ps=getComputedStyle(s,p);if(ps.content&&ps.content!="none"&&ps.display!="none")css.push(`${B} .${k}${p}{content:${ps.content}!important;${decl(ps)}}`)});
 const cl=s=>{const c=s.cloneNode(false);if(c.removeAttribute){c.removeAttribute("id");c.removeAttribute("onclick");c.removeAttribute("style")}
  if(s.nodeType===1){const k="pfs"+(n++);c.setAttribute("class",((s.getAttribute("class")||"")+" "+k).trim());css.push(`${B} .${k}{${decl(getComputedStyle(s),s.classList&&s.classList.contains("tkled")?["opacity","animation-name","animation-duration","animation-timing-function","animation-iteration-count","animation-delay","animation-direction","background-color","box-shadow"]:null)}}`);pse(s,k)}
  s.childNodes.forEach(x=>{if(x.nodeType===1||x.nodeType===3)c.appendChild(x.nodeType===3?x.cloneNode():cl(x))});return c};
 const cf=getComputedStyle(f);css.unshift(`${B}{${decl(cf,SKIPC)};position:-webkit-sticky!important;position:sticky!important;display:grid!important}`);
 /* v1018: el fondo (::before) del Panel medía el alto del Panel entero y en Seguimiento tapaba los filtros (el toque iba a la
    caja de arriba y volvía al Panel). Ahora se ajusta a la caja copiada y no recibe toques */
 ["::before","::after"].forEach(p=>{const ps=getComputedStyle(f,p);if(ps.content&&ps.content!="none"&&ps.display!="none")css.push(`${B}${p}{content:${ps.content}!important;${decl(ps,["height","width","min-height","max-height","min-width","max-width"])};pointer-events:none!important}`)});
 css.push(`${B}{overflow:hidden!important}`,`${B} *::before,${B} *::after{pointer-events:none!important}`);
 const html=[t,k1,k2,k3].map(x=>cl(x).outerHTML).join("");
 const md=modo(),fp={html,css:css.join("\n"),k:md+html.length+":"+css.length,md};
 const prev=SN[md];if(!prev||prev.k!==fp.k||prev.css!==fp.css){SN[md]=fp;window.__pfSnap=fp;try{localStorage.setItem("pfSnap"+md,JSON.stringify(fp))}catch(e){}}}
/* v1030: una «foto» por modo (claro / oscuro / exterior): en modo claro Seguimiento ya no pinta la caja oscura */
const modo=()=>{const h=document.documentElement;return (h.classList.contains("lt")?"L":"D")+(h.classList.contains("ext")?"X":"")};
const SN={};["D","L","DX","LX"].forEach(m=>{try{const s=JSON.parse(localStorage.getItem("pfSnap"+m)||"null");if(s&&s.html)SN[m]=s}catch(e){}});
try{localStorage.removeItem("pfSnap")}catch(e){}
window.__pfSnapGet=()=>SN[modo()]||null;window.__pfSnap=SN[modo()]||null;
let tm=0;const pide=()=>{if(tm)return;tm=setTimeout(()=>{tm=0;foto()},400)};
const ini=()=>{const a=document.getElementById("app");if(!a)return setTimeout(ini,300);new MutationObserver(pide).observe(a,{childList:true});setInterval(foto,3000);pide()};ini();
})();

/* ===== v1112 (02/12/2026): PANEL DE CONTROL más bajo · Registrar, Importar y Mantenimiento preventivo salen del Panel y pasan a la
   barra lateral derecha, grupo ADMIN (nav-derecha.js). En el Panel quedan los contadores y UNA fila de botones:
   Seguimiento · Claude/Gemini · SOS (+). Así el Panel sube y queda más pantalla para las fichas de OT. ===== */
(function(){"use strict";
const PR=["html body #app#app #pfix#pfix.p230:not(#x1)","html body #app#app#app.p230:not(#x1)"];
const R=(sel,css)=>PR.map(p=>sel.split(",").map(x=>p+" "+x.trim()).join(",")).join(",")+"{"+css+"}";
/* v1390: la fila de botones del Panel es Seguimiento · Preventivo · SOS (3 cajas iguales + los 3 contadores = 6 cajas).
   Registrar/Importar siguen en el sidebar; Claude/Gemini (p230-7) y la caja antigua #dmpres se ocultan; la caja «Preventivo»
   (.bprev, go('mant'), slot 6) ocupa el centro. */
const st=document.createElement("style");st.textContent=[
 R(`.p230-3,.p230-3.p230w,.p230-5,.p230-5.p230w,.p230-7,.p230-7.p230w,.p230-7.p230-7:not(.p230w),#dmpres,.card.dmpres,#oibtn`,`display:none!important`),
 R(`.p230-4,.p230-4.p230w,.p230-4.p230-4:not(.p230w)`,`display:flex!important;grid-column:1!important;grid-row:3!important`),
 R(`.bprev.p230-6,.bprev.p230-6.p230w`,`display:flex!important;grid-column:2!important;grid-row:3!important`),
 R(`.p230-8.sosk,.p230-8.sosk.p230w`,`grid-column:3!important;grid-row:3!important`)
].join("\n");document.head.appendChild(st);
})();
