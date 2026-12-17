/* ===== v1331 · FASE 7 · INTERFAZ: BARRA INFERIOR (convive con las barras laterales) =====
   Barra fija abajo con 5 accesos grandes (sirven con guantes):
     🏠 Panel · 📋 Seguimiento · 🆘 SOS · ✨ IA (Resolución IA de la OT actual) · ☰ Más
   «Más»: Parte de relevo · Puentes puestos · Escanear PBB · Preventivo · Planos · Reincidencias · Agente (chat) ·
          Errores (admin) · y los AJUSTES de la interfaz, que se guardan en el móvil:
          · Barra inferior sí / no (si no gusta, se quita aquí y vuelve todo como antes)
          · Botones grandes (para guantes) · Alto contraste (para el sol).
   Las barras laterales ☰ y la pestaña AGENTE siguen; solo suben un poco para no quedar debajo de la barra.
   La barra se oculta con una hoja abierta, con el teclado, en el inicio de sesión y con el chat del agente. ===== */
(function(){
  const K={bar:"pbb_ui_barra",big:"pbb_ui_grandes",con:"pbb_ui_contraste"};
  const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v==="1"}catch(_){return d}};
  const set=(k,v)=>{try{localStorage.setItem(k,v?"1":"0")}catch(_){}};
  const H=60;
  const st=document.createElement("style");
  st.textContent=`#bbar{position:fixed;left:0;right:0;bottom:0;z-index:2147480000;display:none;grid-template-columns:repeat(5,1fr);
 height:calc(${H}px + env(safe-area-inset-bottom));padding:0 4px env(safe-area-inset-bottom);background:rgba(17,24,39,.94);
 -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid #ffffff22;box-shadow:0 -6px 20px #0005}
html.bbarOn #bbar{display:grid}html.bbarOc #bbar{display:none!important}
#bbar button{all:unset;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#cbd5e1;
 font:700 10.5px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:.2px;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:12px;margin:5px 2px}
#bbar button svg{width:25px;height:25px}#bbar button.on{color:#fb923c;background:#ffffff10}
#bbar button.sos{color:#fff}#bbar button.sos i{display:flex;align-items:center;justify-content:center;width:40px;height:34px;border-radius:12px;background:linear-gradient(135deg,#dc2626,#ea580c);font-style:normal;font-weight:900;font-size:12px;box-shadow:0 3px 10px #dc262666}
#bbar button.ia i{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:conic-gradient(#7c3aed,#ea580c,#7c3aed);font-style:normal;font-size:15px}
html.bbarOn body{padding-bottom:calc(${H}px + env(safe-area-inset-bottom))!important}
html.bbarOn #navtab#navtab,html.bbarOn #navdtab#navdtab{top:calc(var(--nvb,100vh) - 72px - 24px - ${H}px - env(safe-area-inset-bottom,0px))!important}
html.bbarOn #iafab#iafab{margin-bottom:${H}px}
/* botones grandes (guantes) */
html.uiBig #app button,html.uiBig #sheetc button{min-height:48px}html.uiBig #sheetc input,html.uiBig #sheetc select{min-height:46px;font-size:17px!important}
html.uiBig #bbar{height:calc(${H+10}px + env(safe-area-inset-bottom))}html.uiBig #bbar button svg{width:29px;height:29px}html.uiBig #bbar button{font-size:12px}
/* alto contraste (sol) */
html.uiCon #app,html.uiCon #sheetc,html.uiCon header{filter:contrast(1.22) saturate(1.15)} /* no en body: rompería los elementos fijos */html.uiCon .mu,html.uiCon small{opacity:1!important}
#bbmas .bm{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:6px 0 12px}#bbmas .bm button{margin:0!important;padding:13px 8px!important;font-size:14px!important;text-transform:none;letter-spacing:0;text-align:left}
#bbmas h2{margin:2px 0 8px;font-size:19px}#bbmas h3{font-size:13px;margin:10px 0 4px;opacity:.8;text-transform:uppercase;letter-spacing:.5px}
#bbmas .aj{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #8885;border-radius:12px;padding:11px 12px;margin:6px 0;font-weight:700;font-size:14px}
#bbmas .aj small{display:block;font-weight:500;opacity:.7;font-size:12px}#bbmas .aj input{width:26px;height:26px;accent-color:#ea580c;flex:none}`;
  document.head.appendChild(st);
  const I={
    panel:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    seg:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    mas:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
  const sv=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const b=document.createElement("nav");b.id="bbar";b.setAttribute("aria-label","Navegación principal");
  b.innerHTML=`<button type="button" data-k="panel">${sv(I.panel)}Panel</button><button type="button" data-k="seg">${sv(I.seg)}Seguimiento</button>
    <button type="button" data-k="sos" class="sos"><i>SOS</i>Actuación</button><button type="button" data-k="ia" class="ia"><i>✨</i>IA</button>
    <button type="button" data-k="mas">${sv(I.mas)}Más</button>`;
  const arranca=()=>{if(!document.body)return setTimeout(arranca,100);document.body.appendChild(b);aplica()};arranca();
  const cierra=()=>{try{closeSheet()}catch(_){}};
  b.addEventListener("click",e=>{const x=e.target.closest("button[data-k]");if(!x)return;e.preventDefault();e.stopPropagation();try{window.pbbHaptica&&window.pbbHaptica()}catch(_){}
    const k=x.dataset.k;
    if(k=="panel"){cierra();try{go("dash")}catch(_){}scrollTo(0,0)}
    else if(k=="seg"){cierra();try{go("track","todas")}catch(_){}scrollTo(0,0)}
    else if(k=="sos"){cierra();try{if(typeof window.sosRap=="function")window.sosRap();else{go("dash");setTimeout(()=>{const s=document.querySelector("#app .sosk");if(s)s.click()},200)}}catch(_){}}
    else if(k=="ia"){const f=document.getElementById("iafab");if(f){f.dispatchEvent(new MouseEvent("click",{bubbles:true}))}else try{resTec()}catch(_){}}
    else if(k=="mas")window.pbbMas()});
  window.pbbMas=function(){const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;let adm=false;try{adm=!!admin}catch(_){}
    const it=(oc,t)=>`<button type="button" class="sec" onclick="closeSheet();setTimeout(()=>{${oc}},60)">${t}</button>`;
    const aj=(k,t,d)=>`<label class="aj"><span>${t}<small>${d}</small></span><input type="checkbox" data-aj="${k}" ${get(K[k],k=="bar")?"checked":""}></label>`;
    sc.innerHTML=`<div id="bbmas"><div style="display:flex;justify-content:space-between;align-items:center"><h2>☰ Más</h2><button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div>
      <div class="bm">${it("pbbRelevo()","📋 Parte de relevo")}${it("ptesTablero()","🔌 Puentes puestos")}${it("pbbEscanear(p=>pbbFicha(p))","📷 Escanear PBB")}
      ${it("go('mant')","📅 Preventivo")}${it("go('plans')","📐 Planos")}${it("pbbRanking()","📊 Reincidencias")}
      ${it("(document.getElementById('pbb-agent-launch')||{click(){}}).click()","💬 Agente (chat)")}${adm?it("pbbErrores()","🐞 Errores"):""}</div>
      <h3>Ajustes de la interfaz (en este móvil)</h3>
      ${aj("bar","Barra inferior","Panel · Seguimiento · SOS · IA · Más. Las barras laterales siguen.")}
      ${aj("big","Botones grandes","Para usar con guantes.")}
      ${aj("con","Alto contraste","Para leer al sol.")}</div>`;
    sc.querySelectorAll("input[data-aj]").forEach(x=>x.onchange=()=>{set(K[x.dataset.aj],x.checked);aplica();if(x.dataset.aj=="bar"&&!x.checked)try{msg("Barra inferior quitada. Vuelve a ponerla en ☰ de la barra lateral → Más, o en Ajustes")}catch(_){}});
    sh.style.display="flex"};
  function aplica(){const h=document.documentElement;h.classList.toggle("bbarOn",get(K.bar,true));h.classList.toggle("uiBig",get(K.big,false));h.classList.toggle("uiCon",get(K.con,false))}
  window.pbbUiAplica=aplica;
  /* activo + ocultar cuando estorba */
  setInterval(()=>{const h=document.documentElement;let v="";try{v=view}catch(_){}
    const sh=document.getElementById("sheet");const hoja=!!(sh&&sh.style.display&&sh.style.display!="none");
    const a=document.activeElement;const tecl=!!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!(a.type=="checkbox"||a.type=="radio"));
    let sin=false;try{sin=!user||!!document.getElementById("login")}catch(_){sin=true}
    const oc=hoja||tecl||sin||h.classList.contains("pbbAgOpen")||!!document.getElementById("qrsc");
    if(h.classList.contains("bbarOc")!==oc)h.classList.toggle("bbarOc",oc);
    b.querySelectorAll("button[data-k]").forEach(x=>{const on=(x.dataset.k=="panel"&&v=="dash")||(x.dataset.k=="seg"&&v=="track");if(x.classList.contains("on")!==on)x.classList.toggle("on",on)})},400);
  /* «Más» también desde el menú lateral, para volver a poner la barra si se quitó */
  setInterval(()=>{const nav=document.getElementById("nav");if(!nav||nav.querySelector("[data-bbmas]"))return;
    const x=document.createElement("button");x.type="button";x.dataset.bbmas="1";x.setAttribute("onclick","pbbMas()");x.innerHTML='<span data-tkb="mas">'+sv(I.mas)+"</span>Más";x.title="Más y ajustes";nav.appendChild(x)},1500);
})();
