/* ===== v1303 (16/12/2026): ATRÁS CON UN GESTO, SIN FLECHA FLOTANTE =====
   · Se quita de la vista la flecha flotante «Atrás» (#fabb): ya no tapa la pantalla.
   · Para ir atrás: desliza el dedo desde el BORDE IZQUIERDO hacia la derecha (como en el iPhone). Mientras arrastras sale
     una pestaña con la flecha que crece; al pasar el punto de corte se pone naranja y vibra: suelta y va atrás.
     Si te arrepientes, vuelve el dedo hacia el borde y no hace nada.
   · «Atrás» hace exactamente lo mismo que hacía la flecha (atras.js y todos sus añadidos): cierra primero el menú del «+»,
     luego la ventana o visor de encima, luego la hoja inferior y luego vuelve a la pantalla anterior conservando su estado
     (filtros y posición); la pantalla actual no se pierde: vuelves a ella con su botón o menú como siempre.
   · En Inicio, sin nada abierto, no hay atrás: la pestaña sale gris y no hace nada.
   · La flecha sigue existiendo oculta (los módulos que la usan siguen funcionando): para volver a verla, quitar este archivo. ===== */
(function(){"use strict";
const B=24,CORTE=72;
const st=document.createElement("style");st.textContent=`
html body #fabb#fabb#fabb{opacity:0!important;pointer-events:none!important;visibility:hidden!important}
#gatras{position:fixed;left:0;top:0;z-index:2147483100;width:46px;height:92px;margin-top:-46px;pointer-events:none;display:none;
 border-radius:0 46px 46px 0;background:linear-gradient(135deg,#334155,#0f172a);box-shadow:4px 0 18px #0007;color:#fff;
 align-items:center;justify-content:flex-end;padding-right:9px;box-sizing:border-box;transform-origin:left center;transition:background .15s}
#gatras svg{width:26px;height:26px;transition:transform .15s}
#gatras.ok{background:linear-gradient(135deg,#ff7a1a,#9b3dff)}#gatras.ok svg{transform:scale(1.18)}
#gatras.no{background:#4b5563;opacity:.7}`;
document.head.appendChild(st);
const g=document.createElement("div");g.id="gatras";g.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>';
document.body.appendChild(g);
let x0=0,y0=0,act=false,dx=0,ok=false;
const fab=()=>document.getElementById("fabb");
const hayAtras=()=>{const b=fab();return !!(b&&!b.classList.contains("oc"))};
const bloquea=el=>!!(el&&el.closest&&el.closest("#iafab,#navtab,#navbg,#navd,#navdtab,input,textarea,select,[contenteditable],.czon"));
document.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const t=e.touches[0];if(t.clientX>B||bloquea(e.target)){act=false;return}
 x0=t.clientX;y0=t.clientY;dx=0;ok=false;act=true},{passive:true,capture:true});
document.addEventListener("touchmove",e=>{if(!act)return;const t=e.touches[0];dx=t.clientX-x0;const dy=t.clientY-y0;
 if(Math.abs(dy)>40&&Math.abs(dy)>dx){act=false;g.style.display="none";return}
 if(dx<6){g.style.display="none";return}
 const s=Math.min(1,dx/CORTE),puede=hayAtras();g.style.display="flex";g.style.top=t.clientY+"px";
 g.style.transform=`translateX(${Math.min(dx,CORTE+20)-46}px) scale(${.7+.3*s})`;
 const okN=dx>=CORTE&&puede;if(okN&&!ok){try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}ok=okN;
 g.classList.toggle("ok",ok);g.classList.toggle("no",!puede)},{passive:true,capture:true});
const fin=()=>{if(!act)return;act=false;g.style.display="none";g.classList.remove("ok","no");
 if(ok&&hayAtras()){ok=false;const b=fab();if(b)b.click()}};
document.addEventListener("touchend",fin,{capture:true});document.addEventListener("touchcancel",()=>{act=false;ok=false;g.style.display="none"},{capture:true});
window.pbbAtras=()=>{const b=fab();if(b&&hayAtras())b.click()};
})();
