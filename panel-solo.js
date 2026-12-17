/* ===== v1309 · Inicio: solo la caja «Panel de control» =====
   Se quitan el rótulo «ÓRDENES DE TRABAJO ABIERTAS» y la caja de OT abiertas de debajo (fichas o «Sin Órdenes de Trabajo abiertas»).
   Las OT se ven en Seguimiento (rótulo luminoso de la caja con las posiciones abiertas).
   El <h3> se queda en el DOM (oculto) porque otros módulos (panel fijo, Sigmas) lo usan de referencia. ===== */
(function(){
  const st=document.createElement("style");
  st.textContent=`#app.pdsolo>*:not(#pfix){display:none!important}
#app.pdsolo #pfix>h3{display:none!important}
#app.pdsolo #pfix{padding-bottom:14px!important}
#app.pdsolo #pfix>*:last-child:not(h3){margin-bottom:0}
#app.pdsolo #pfix>#sigAv{margin-bottom:4px}
/* v1318: en el Panel tampoco sale la pestaña «✦ AGENTE» ni su globo 💬 (se activan en Seguimiento) */
html.vdash #pbb-agent-launch,html.vdash #pbb-agent-launch *{opacity:0!important;pointer-events:none!important;visibility:hidden!important}`;
  document.head.appendChild(st);
  const ap=()=>{const a=document.getElementById("app");if(!a)return;
    const on=typeof view!="undefined"&&view=="dash"&&!!document.getElementById("pfix");
    if(a.classList.contains("pdsolo")!==on)a.classList.toggle("pdsolo",on);
    const d=typeof view!="undefined"&&view=="dash";if(document.documentElement.classList.contains("vdash")!==d)document.documentElement.classList.toggle("vdash",d)};
  const a=document.getElementById("app");
  if(a)new MutationObserver(ap).observe(a,{childList:true});
  setInterval(ap,1000);ap();
})();
