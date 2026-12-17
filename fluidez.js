/* ===== v1340 · Desplazamiento fluido (sobre todo en el chat del AGENTE) =====
   1. La app tiene unas 40 tareas que se repiten cada 0,25–1 s (relojes, ajustes de barras, enganches…). Varias MIDEN la pantalla
      y obligan al iPhone a recalcularla entera; con el chat largo del agente eso daba tirones al desplazar con el dedo.
      Aquí, mientras el dedo toca o la pantalla se desplaza (y 0,4 s después), esas tareas repetidas (≤ 1 s) esperan; al parar,
      siguen solas. No se pierde nada: son vigilancias que se vuelven a hacer en la siguiente vuelta.
   2. Con el panel del agente abierto, lo que queda DEBAJO (Panel, Seguimiento, barras, botones flotantes) no se pinta
      (visibility:hidden) y sus animaciones se paran: el iPhone solo pinta el chat.
   3. El registro del chat se desplaza en su propia capa (sin arrastrar la página) y cada mensaje se calcula aparte (contain). ===== */
(function(){
  "use strict";
  let toca=0,ult=0;
  const quieto=()=>toca>0||Date.now()-ult<400;
  window.__pbbQuieto=quieto;
  addEventListener("touchstart",e=>{toca=e.touches.length},{capture:true,passive:true});
  addEventListener("touchend",e=>{toca=e.touches.length;ult=Date.now()},{capture:true,passive:true});
  addEventListener("touchcancel",e=>{toca=e.touches.length;ult=Date.now()},{capture:true,passive:true});
  addEventListener("scroll",()=>{ult=Date.now()},{capture:true,passive:true});
  addEventListener("wheel",()=>{ult=Date.now()},{capture:true,passive:true});
  const SI=window.setInterval;
  window.setInterval=function(fn,ms){if(typeof fn!=="function"||!(ms<=1000))return SI.apply(window,arguments);
    const args=[].slice.call(arguments,2);return SI.call(window,function(){if(quieto())return;return fn.apply(this,args)},ms)};
  /* 2 y 3 */
  const st=document.createElement("style");st.textContent=`
html.agOpen #app,html.agOpen #pmini,html.agOpen #bbar,html.agOpen #iafab,html.agOpen #pbb-agent-launch,html.agOpen #navtab,html.agOpen #navdtab{visibility:hidden!important}
html.agOpen body *:not(#pbb-agent-panel):not(#pbb-agent-panel *){animation-play-state:paused!important}
#pbb-agent-log{touch-action:pan-y;will-change:scroll-position;transform:translateZ(0);contain:layout paint}
#pbb-agent-log>.pbb-agent-msg{contain:layout paint style}`;
  (document.head||document.documentElement).appendChild(st);
  const vigila=()=>{const p=document.getElementById("pbb-agent-panel");if(!p)return setTimeout(vigila,700);
    const ap=()=>document.documentElement.classList.toggle("agOpen",p.classList.contains("open"));ap();
    new MutationObserver(ap).observe(p,{attributes:true,attributeFilter:["class"]})};
  if(document.readyState=="loading")addEventListener("DOMContentLoaded",vigila);else vigila();
})();
