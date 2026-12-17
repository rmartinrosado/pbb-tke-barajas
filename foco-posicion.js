/* ===== v1339 · Cursor en «Posición» al abrir una OT nueva o una Actuación (SOS) =====
   iOS solo saca el teclado si el foco se pone DENTRO del toque del usuario y en un campo ya visible. La hoja de la Actuación
   y la pantalla «Registrar OT» se pintan en ese mismo toque pero aún no están visibles (animación), y el foco se perdía.
   Truco: en el mismo toque se enfoca un campo numérico invisible (#pbbFocoProxy) → iOS abre el teclado numérico; en cuanto
   aparece el campo de la posición (#sr_p en la Actuación, #f_posn / #f_pos en Registrar OT) el foco pasa a él y el teclado sigue.
   Disparadores: toque corto en el SOS del Panel (#app .sosk, #pmini .pms), «OT nueva» del menú de mantener pulsado (#fabm [data-a=ot]),
   «Actuación» de la barra inferior (#bbar [data-k=sos]) y los botones que hacen go('new'). Mantener pulsado (menú) no dispara. ===== */
(function(){
  "use strict";
  let px=null;
  const proxy=()=>{if(px&&px.isConnected)return px;px=document.createElement("input");px.id="pbbFocoProxy";px.type="text";
    px.setAttribute("inputmode","numeric");px.setAttribute("aria-hidden","true");px.tabIndex=-1;px.autocomplete="off";
    px.style.cssText="position:fixed;left:0;top:40%;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0;margin:0;background:transparent;color:transparent;caret-color:transparent;pointer-events:none;z-index:-1";
    document.body.appendChild(px);return px};
  const visible=el=>{if(!el||!el.isConnected)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!="hidden"};
  const destino=()=>{const s=document.getElementById("sr_p");if(s&&!s.value&&visible(s))return s;
    let v="";try{v=view}catch(_){}if(v=="new"){const n=document.getElementById("f_posn")||document.getElementById("f_pos");if(n&&!n.value&&visible(n))return n}return null};
  let hilo=null;
  const lleva=()=>{clearInterval(hilo);const t0=Date.now();
    hilo=setInterval(()=>{const d=destino();
      if(d){clearInterval(hilo);if(document.activeElement!==d){try{d.focus({preventScroll:true})}catch(_){d.focus()}}
        try{d.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}return}
      if(Date.now()-t0>2000){clearInterval(hilo);if(document.activeElement===px)px.blur()}},40)};
  window.pbbFocoPosicion=function(){const a=document.activeElement;if(a&&a!==px&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&(a.id=="sr_p"||a.id=="f_posn"))return;
    try{proxy().focus({preventScroll:true})}catch(_){try{proxy().focus()}catch(_){}}lleva()};
  const SEL="#app .sosk,#pmini .pms,#fabm [data-a=ot],#bbar [data-k=sos],[onclick*=\"go('new')\"],[onclick*='go(\"new\")']";
  const NO="#app .sosk .sos2l";/* la lupa no abre la Actuación */
  addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;const k=t.closest(SEL);if(!k||t.closest(NO))return;
    const m=document.getElementById("fabm");
    /* el clic que llega al soltar tras abrir el menú de mantener pulsado no abre nada */
    if(m&&m.classList.contains("on")&&!t.closest("#fabm"))return;
    window.pbbFocoPosicion()},true);
  /* si el foco queda en el campo invisible (p. ej. se cerró la hoja) se suelta */
  document.addEventListener("keydown",e=>{if(e.target===px){const d=destino();if(d){d.focus()}else px.blur()}},true);
})();
