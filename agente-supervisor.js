/* Agente Supervisor PBB v1 — interfaz aislada. El servidor valida sesión y rol. */
(() => {
  if (window.__pbbAgenteLoaded) return;
  window.__pbbAgenteLoaded = true;
  const css = `
  #pbb-agent-launch{position:fixed;right:0;top:var(--pbb-ly,46vh);z-index:30;border:0;border-radius:14px 0 0 14px;width:34px;height:108px;padding:0;background:linear-gradient(180deg,#7a12b5,#f0700a);color:#fff;font:800 13px/1 system-ui,sans-serif;letter-spacing:1.5px;writing-mode:vertical-rl;box-shadow:0 3px 12px #0005;touch-action:none}
  #pbb-agent-launch.oculto{display:none}
  #pbb-agent-launch.izq{right:auto;left:0;border-radius:0 14px 14px 0}
  #pbb-agent-launch.izq .agchat{left:auto;right:-46px}
  #pbb-agent-launch.izq[data-sup]:not([data-sup="0"])::after{left:auto;right:-7px}
  #pbb-agent-launch.arr{border-radius:14px;opacity:.85;transition:none}
  /* v1190: icono de chat (silueta blanca) pegado a la izquierda de la lengüeta: hay chat disponible con el agente */
  #pbb-agent-launch{overflow:visible!important}#pbb-agent-launch .agchat{position:absolute;left:-46px;top:50%;margin-top:-21px;width:42px;height:42px;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'><path d='M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z'/><circle cx='8.5' cy='12' r='.6' fill='white'/><circle cx='12' cy='12' r='.6' fill='white'/><circle cx='15.5' cy='12' r='.6' fill='white'/></svg>") no-repeat center/40px 40px;filter:drop-shadow(0 0 1px #0009);writing-mode:horizontal-tb;pointer-events:none;display:block}
  .card .agSig{margin-right:auto;font-size:13px;padding:6px 10px;border-radius:9px;background:linear-gradient(120deg,#7a12b5,#f0700a)!important;color:#fff!important;border:0!important;font-weight:700}
  #pbb-agent-panel{position:fixed;left:10px;right:10px;top:var(--pbb-vtop, 8px);height:calc(var(--pbb-vh, 100dvh) - 16px);max-height:none;z-index:9999;background:var(--card,#fff);color:var(--tx,#222);border:1px solid var(--bd,#ccc);border-radius:16px;box-shadow:0 8px 32px #0006;display:none;flex-direction:column;overflow:hidden;min-height:0}
  #pbb-agent-panel.open{display:flex}
  #pbb-agent-head{padding:12px;flex:none;background:linear-gradient(110deg,#7a12b5,#f0700a);color:white;display:flex;justify-content:space-between;align-items:center;font-weight:700}
  #pbb-agent-head-actions{display:flex;align-items:center;gap:6px;flex:none}
  #pbb-agent-new-case{border:1px solid #ffffff99;border-radius:9px;background:#ffffff20;color:#fff;padding:6px 9px;font-size:12px;font-weight:700;white-space:nowrap}
  @media(max-width:390px){#pbb-agent-head{padding:9px 7px;font-size:12px}#pbb-agent-head-actions{gap:3px}#pbb-agent-new-case{padding:6px;font-size:11px}#pbb-rag-open{padding:6px;font-size:11px}}
  #pbb-agent-log{padding:12px;overflow:auto;overscroll-behavior:contain;flex:1;min-height:0;display:flex;flex-direction:column;gap:9px;-webkit-overflow-scrolling:touch}
  /* v1367: respuesta táctil inmediata en el chat del agente (quita el retardo de doble toque; el log sigue desplazándose) */
  #pbb-agent-log{touch-action:pan-y}
  #pbb-agent-panel button,#pbb-agent-panel a,#pbb-agent-panel label,#pbb-agent-log .pbb-agent-msg,#pbb-agent-log .pbb-agent-msg *{touch-action:manipulation}
  .pbb-agent-dif{margin-top:10px;padding:9px 10px;border-radius:10px;border:1.5px solid #f59e0b;background:#f59e0b1f;display:flex;flex-direction:column;gap:6px;white-space:normal}
  .pbb-agent-dif b{color:#b45309;font-size:13.5px}.pbb-agent-dif span{font-size:13px;line-height:1.35}
  .pbb-agent-dif button{align-self:flex-start;margin:0!important;width:auto!important;padding:8px 12px!important;border-radius:999px!important;border:0!important;background:#d97706!important;color:#fff!important;font-weight:800!important;font-size:13px!important}
  .pbb-agent-ai.pbb-agent-sup{border:1.5px solid #d97706}
  /* v1302: texto de ayuda de la caja de preguntar en pequeño (Supervisor y Claude libre); lo que escribes sigue a su tamaño */
  #pbb-agent-input::placeholder{font-size:12px!important;line-height:1.35!important;opacity:.7}
  #pbb-agent-input::-webkit-input-placeholder{font-size:12px!important;line-height:1.35!important}
  #pbb-agent-panel .pbb-agent-msg.agwel,#pbb-agent-panel .pbb-agent-msg.agwel *{font-size:11.5px!important;line-height:1.35!important;opacity:.8}
  #pbb-agent-panel .pbb-agent-msg.agwel{padding:7px 10px!important;max-width:100%!important}
  .pbb-agent-retry{margin-top:8px!important;width:auto!important;padding:7px 14px!important;border-radius:999px!important;border:0!important;background:#7a12b5!important;color:#fff!important;font-weight:800!important;font-size:13px!important}
  .pbb-agent-src{margin-top:10px;border-top:1px dashed #8884;padding-top:6px;white-space:normal}
  .pbb-agent-src>summary{cursor:pointer;font-size:12px;font-weight:700;opacity:.75;list-style:none}
  .pbb-agent-src>summary::-webkit-details-marker{display:none}.pbb-agent-src>summary::after{content:" ▸"}.pbb-agent-src[open]>summary::after{content:" ▾"}
  .pbb-agent-srcb{white-space:pre-wrap;font-size:12px;opacity:.85;margin-top:6px;max-height:40vh;overflow:auto}
  .pbb-agent-msg{padding:10px 12px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:92%;font-size:14px}
  .pbb-agent-user{align-self:flex-end;background:#e8dcf5;color:#21152c}.pbb-agent-ai{align-self:flex-start;background:var(--bg,#f3f3f3);border:1px solid var(--bd,#ddd)}
  #pbb-agent-adj{display:none;flex-wrap:wrap;gap:6px;padding:8px 10px 0;background:var(--card,#fff);border-top:1px solid var(--bd,#ddd)}
  .agadj{display:flex;align-items:center;gap:6px;max-width:100%;padding:3px 4px 3px 3px;border:1px solid var(--bd,#ccc);border-radius:10px;font-size:12px}
  .agadj img{width:38px;height:38px;object-fit:cover;border-radius:7px}.agadj em{font-style:normal;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .agadj button{width:auto!important;min-height:0!important;margin:0!important;padding:2px 7px!important;border-radius:999px!important;font-size:12px!important}
  #pbb-agent-clip{flex:none;width:44px!important;min-width:44px;padding:0!important;margin:0!important;display:flex!important;align-items:center;justify-content:center;border-radius:12px!important;background:transparent!important;border:1.5px solid #ffffff8c!important;color:#fff!important}
  #pbb-agent-clip svg{display:block;stroke:#fff}
  html.lt #pbb-agent-clip{color:#1f2937!important;border-color:var(--bd,#ccc)!important}html.lt #pbb-agent-clip svg{stroke:#1f2937}
  #pbb-agent-modo{display:flex;gap:6px;padding:7px 10px;flex:none;background:var(--card,#fff);border-bottom:1px solid var(--bd,#ddd)}
  #pbb-agent-modo button{flex:1 1 0;width:auto!important;min-height:0!important;margin:0!important;padding:6px 8px!important;font-size:12.5px!important;font-weight:700;border-radius:999px!important;border:1.5px solid var(--bd,#ccc)!important;background:transparent!important;color:var(--tx,#222)!important}
  #pbb-agent-modo button.on{background:#7b1fa2!important;border-color:#7b1fa2!important;color:#fff!important}
  #pbb-agent-panel.aglibre #pbb-agent-modo button.on{background:#d97706!important;border-color:#d97706!important}
  .aglh{display:block;margin:10px 0 3px;color:#7b1fa2;font-size:1.18em;line-height:1.25}.aglpre{white-space:pre-wrap;font-size:12px;background:#0002;padding:8px;border-radius:8px;overflow:auto}
  .agmod{margin-top:8px;font-size:11px;opacity:.6;text-align:right}
  .agadjm{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.agadjm img{width:84px;height:84px;object-fit:cover;border-radius:8px}.agadjm span{font-size:12px;opacity:.85}
  #pbb-agent-form{display:flex;align-items:stretch;gap:8px;padding:10px;flex:none;border-top:1px solid var(--bd,#ddd);background:var(--card,#fff);padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}
  #pbb-agent-input{display:block;flex:1 1 auto;width:0;min-width:0;min-height:54px;max-height:24vh;resize:none;overflow:auto;font:16px/1.35 system-ui,-apple-system,sans-serif; -webkit-appearance:none;touch-action:manipulation}
  #pbb-agent-send{flex:0 0 auto;min-width:82px;border:0;border-radius:10px;background:#7a12b5;color:white;padding:10px 14px;font-weight:700}
  #pbb-agent-close{background:transparent;border:0;color:white;font-size:22px}
  /* v1178: cabecera en dos líneas: título centrado arriba; botones abajo (todo visible) */
  #pbb-agent-head{position:relative;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:8px;padding:10px 10px 10px!important}
  #pbb-agent-head>span{display:block;text-align:center;white-space:nowrap;font-size:15px;letter-spacing:.5px;padding:0 34px;line-height:26px;margin-top:10px}
  #pbb-agent-head-actions{display:flex!important;gap:6px!important;width:100%}
  #pbb-agent-head-actions>button:not(#pbb-agent-close){flex:1 1 0;min-width:0;min-height:36px;margin:0!important;padding:6px 4px!important;font-size:12px!important;font-weight:700;border-radius:9px!important;border:1px solid #ffffff99!important;background:#ffffff26!important;color:#fff!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pbb-agent-head-actions>button:not(#pbb-agent-close){white-space:normal!important;line-height:1.15!important;font-size:11.5px!important;padding:5px 3px!important;min-height:40px;overflow:visible!important;text-overflow:clip!important;word-break:normal}
  #pbb-agent-head-actions>button[style*="display: none"],#pbb-agent-head-actions>button[style*="display:none"]{display:none!important}
  #pbb-agent-close{position:absolute;top:16px;right:8px;width:34px;height:34px;line-height:30px;padding:0!important}
  /* v1195: lo que se abre desde el chat (regletero del bornero, catálogo de componentes, zoom) va por ENCIMA del agente */
  html.pbbAgOpen #compCapa{z-index:10050!important}html.pbbAgOpen #borCapa{z-index:10060!important}
  html.pbbAgOpen #fab,html.pbbAgOpen #fabb,html.pbbAgOpen #fabm,html.pbbAgOpen #fabv,html.pbbAgOpen #navtab,html.pbbAgOpen #navdtab{visibility:hidden!important;pointer-events:none!important}
  html.pbbAgOpen #iaCons{display:none!important}
  @media(max-height:500px){#pbb-agent-head{padding:7px 10px}#pbb-agent-form{padding:6px}#pbb-agent-input{min-height:42px;max-height:18vh}}
  `;
  function addStyle(){if(document.getElementById("pbb-agent-style"))return;const s=document.createElement("style");s.id="pbb-agent-style";s.textContent=css;document.head.appendChild(s)}
  function syncViewport(){
    const vv=window.visualViewport;
    const h=vv?vv.height:window.innerHeight;
    const top=vv?vv.offsetTop:0;
    document.documentElement.style.setProperty("--pbb-vh",Math.max(240,h)+"px");
    document.documentElement.style.setProperty("--pbb-vtop",Math.max(0,top+8)+"px");
  }
  function addUI(){
    if(document.getElementById("pbb-agent-launch"))return;
    addStyle();syncViewport();
    if(window.visualViewport){
      window.visualViewport.addEventListener("resize",syncViewport);
      window.visualViewport.addEventListener("scroll",syncViewport);
    }
    window.addEventListener("orientationchange",()=>setTimeout(syncViewport,250));
    const launch=document.createElement("button");launch.id="pbb-agent-launch";launch.type="button";launch.textContent="✦ AGENTE";{const ic=document.createElement("span");ic.className="agchat";ic.setAttribute("aria-hidden","true");launch.appendChild(ic);}launch.title="Agente Supervisor PBB";launch.setAttribute("aria-label","Agente Supervisor PBB");
    const panel=document.createElement("section");panel.id="pbb-agent-panel";panel.setAttribute("aria-label","Agente Supervisor PBB");
    panel.innerHTML='<div id="pbb-agent-head"><span>AGENTE SUPERVISOR · PBB</span><div id="pbb-agent-head-actions"><button id="pbb-agent-new-case" type="button" title="Abrir un chat nuevo">＋ Nuevo chat</button><button id="pbb-agent-last" type="button" title="Recuperar el último chat">↺ Último chat</button><button id="pbb-rag-open" type="button" title="Gestión documental" style="display:none">📚 Documentos</button><button id="pbb-agent-close" type="button" aria-label="Cerrar">×</button></div></div><div id="pbb-agent-modo" role="group" aria-label="Modo del chat"><button type="button" data-m="sup" class="on">🛡 Supervisor PBB</button><button type="button" data-m="libre">💬 Claude libre</button></div><div id="pbb-agent-log"><div class="pbb-agent-msg pbb-agent-ai agwel">Asistente técnico PBB. Pregúntame cualquier cosa de las PBB (hilos, bornas, borneros, elementos de campo, componentes, alarmas, conceptos, planos) o describe una avería con síntomas y mediciones. Uso los datos de la PWA y los planos indexados y cito sus páginas; si algo no aparece, te lo digo.</div></div><div id="pbb-agent-adj"></div><form id="pbb-agent-form"><button id="pbb-agent-clip" type="button" aria-label="Adjuntar foto o archivo" title="Adjuntar foto o PDF"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg></button><input id="pbb-agent-file" type="file" accept="image/*,application/pdf" multiple hidden><textarea id="pbb-agent-input" rows="2" placeholder="Pregunta cualquier cosa de las PBB o describe una avería…" readonly autocomplete="off" autocapitalize="sentences" spellcheck="true"></textarea><button id="pbb-agent-send" type="submit">Enviar</button></form>';
    document.body.append(launch,panel);
    const log=panel.querySelector("#pbb-agent-log"),form=panel.querySelector("#pbb-agent-form"),input=panel.querySelector("#pbb-agent-input"),send=panel.querySelector("#pbb-agent-send");
    const newCaseButton=panel.querySelector("#pbb-agent-new-case");
    /* v1240: MODO «💬 CLAUDE LIBRE» · conversación directa con Claude (sin formato fijo, sin OT, sin fuentes de la PWA) */
    let libre=false;const welcomeLibre="💬 Claude libre · pregúntame cualquier cosa de las PBB: un hilo («¿qué es el hilo 205?»), una borna, un bornero, un elemento de campo, un componente, una alarma o advertencia, un concepto o lo que salga en los planos. Te digo qué es, qué función hace, dónde está conectado y cuál es la conexión más adecuada, con los datos de la PWA y los planos. Responde Google Gemini; si no lo encuentra, pasa solo a Claude, y debajo de cada respuesta tienes «🧠 Preguntar a Claude». Puedes adjuntar fotos o PDF con 📎.";
    let nuevoManual=false;/* v1432: el usuario empezó un chat nuevo (botón «Nuevo chat» o cambio a Claude libre/Supervisor): no se re-referencia el chat anterior al reabrir, hasta cargarlo del menú («Último chat») o abrir una OT */
    const modoBar=panel.querySelector("#pbb-agent-modo");
    const pintaModo=()=>{modoBar.querySelectorAll("button").forEach(b=>b.classList.toggle("on",(b.dataset.m==="libre")===libre));panel.classList.toggle("aglibre",libre)};
    const ponModo=(l,nuevo)=>{libre=!!l;pintaModo();if(nuevo)newCaseButton?.click()};
    modoBar.addEventListener("click",e=>{const b=e.target.closest("button[data-m]");if(!b)return;const l=b.dataset.m==="libre";if(l===libre)return;ponModo(l,true)});
    const esc_=t=>String(t||"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
    const libreHTML=t=>{const bloques=String(t||"").split(/```/);return bloques.map((b,k)=>k%2?`<pre class="aglpre">${esc_(b.replace(/^[a-z]*\n/,""))}</pre>`:
      esc_(b).replace(/^#{1,4}\s*(.+)$/gm,"<b class=\"aglh\">$1</b>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,"<code>$1</code>").replace(/^\s*[-*•]\s+/gm,"• ").replace(/\n/g,"<br>")).join("")};
    const welcome="Asistente técnico PBB. Pregúntame cualquier cosa de las PBB (hilos, bornas, borneros, elementos de campo, componentes, alarmas, conceptos, planos) o describe una avería con síntomas y mediciones. Uso los datos de la PWA y los planos indexados y cito sus páginas; si algo no aparece, te lo digo.";
    newCaseButton?.addEventListener("click",()=>{
      threadId=null;caseCtx="";caseOT=null;window.__agCaseOT=null;
      window.__agListoOT=null;nuevoManual=true;/* v1432: chat nuevo en blanco; no re-cargar el anterior al reabrir */
      log.replaceChildren();
      {const w=add(libre?welcomeLibre:welcome,"assistant");if(w&&w.classList)w.classList.add("agwel")}/* v1296: caja de instrucciones en letra pequeña */
      input.value="";
      input.blur();
      input.setAttribute("readonly","");
      send.disabled=false;
      send.textContent="Enviar";
      syncViewport();
      log.scrollTop=0;
      input.placeholder=libre?"Pregunta lo que quieras de las PBB…":"Pregunta cualquier cosa de las PBB o describe una avería…";
    });
    const ragButton=panel.querySelector("#pbb-rag-open");
    const adminToggle=document.getElementById("adm");
    const syncRagAccess=()=>{if(ragButton)ragButton.style.display=adminToggle?.classList.contains("on")?"inline-block":"none";};
    syncRagAccess();
    if(adminToggle&&window.MutationObserver){const observer=new MutationObserver(syncRagAccess);observer.observe(adminToggle,{attributes:true,attributeFilter:["class"]});}
    ragButton?.addEventListener("click",()=>window.dispatchEvent(new CustomEvent("pbb:open-documents")));
    let threadId=null,caseCtx="";
    /* v1175: lanzador pequeño en el borde derecho, arrastrable en vertical (posición recordada) y oculto mientras hay
       hojas, pantallas completas o el SOS abiertos, para no tapar botones (fila del SOS, CIERRE CGA, simulador…). */
    try{const y=+localStorage.getItem("pbb_agent_ly");if(y>60)launch.style.setProperty("--pbb-ly",Math.min(y,innerHeight-120)+"px");}catch(_){}
    let drag=null,moved=false;
    /* v1193: se arrastra en vertical y también de un lado a otro; al soltar se queda pegada al borde más cercano */
    try{if(localStorage.getItem("pbb_agent_lado")==="izq")launch.classList.add("izq");}catch(_){}
    launch.addEventListener("pointerdown",e=>{drag={x0:e.clientX,y0:e.clientY,t0:launch.getBoundingClientRect().top};moved=false;launch.setPointerCapture(e.pointerId);});
    launch.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;if(Math.abs(dy)>6||Math.abs(dx)>10)moved=true;if(!moved)return;
      const y=Math.max(70,Math.min(innerHeight-120,drag.t0+dy));launch.style.setProperty("--pbb-ly",y+"px");
      const x=Math.max(0,Math.min(innerWidth-34,e.clientX-17));launch.style.left=x+"px";launch.style.right="auto";launch.classList.add("arr");});
    launch.addEventListener("pointerup",e=>{if(moved){const izq=e.clientX<innerWidth/2;launch.style.left="";launch.style.right="";launch.classList.remove("arr");launch.classList.toggle("izq",izq);
      try{localStorage.setItem("pbb_agent_ly",parseInt(launch.style.getPropertyValue("--pbb-ly")));localStorage.setItem("pbb_agent_lado",izq?"izq":"der")}catch(_){}}drag=null;});
    launch.addEventListener("pointercancel",()=>{launch.style.left="";launch.style.right="";launch.classList.remove("arr");drag=null;});
    const tapa=()=>{const sh=document.getElementById("sheet");if(sh&&sh.style.display&&sh.style.display!=="none")return true;
      if(panel.classList.contains("open"))return true;
      if(document.documentElement.classList.contains("arrc"))return true;
      for(const el of document.querySelectorAll(".insov,dialog[open],#pbb-rag-modal[open]"))if(el.offsetParent!==null||el.open)return true;
      return false;};
    setInterval(()=>{launch.classList.toggle("oculto",tapa());document.documentElement.classList.toggle("pbbAgOpen",panel.classList.contains("open"));},300);
    launch.onclick=()=>{if(moved){moved=false;return;}
      const opening=!panel.classList.contains("open");
      panel.classList.toggle("open");
      input.blur();
      if(opening){input.setAttribute("readonly","");syncViewport();
        /* v1410: al volver a entrar se CONSERVA la última conversación; solo se abre/analiza una OT si NO hay chat en curso
           (p. ej. el agente acaba de preparar una OT en segundo plano, o es la primera apertura). Y en vez de ir al final del
           chat se sube a la PRIMERA ACTUACIÓN (parte de arriba). Antes (v1371) la OT abierta reseteaba el chat en pantalla. */
        let destino=null;try{if(typeof gOT!=="undefined"&&gOT){const L=(typeof inc!=="undefined"&&Array.isArray(inc))?inc:[];
          const g=L.find(x=>x.id==gOT);if(g&&g.estado=="abierta"&&!g.espera)destino=g;}}catch(_){}
        const lst=window.__agListoOT;
        if(!threadId){if(nuevoManual){window.__agFinal&&window.__agFinal();/* v1432: chat nuevo manual → se mantiene en blanco, sin re-cargar el anterior */}else if(destino){window.__agListoOT=null;abreInicial(destino.id);}else if(lst)abreInicial(lst);else window.__agFinal&&window.__agFinal();}
        else{window.__agFinal&&window.__agFinal();}/* v1411: con chat en curso se CONSERVA y se coloca en la ÚLTIMA parte del chat para seguir */}
    };
    const abreInicial=(lst)=>{try{window.__agListoOT=null;const L=(typeof inc!=="undefined"&&Array.isArray(inc))?inc:[];
      const act=x=>x&&x.estado=="abierta"&&!x.espera;
      const hil=x=>{if(x.agHilo)return x.agHilo;try{return localStorage.getItem("pbb_aghilo_"+x.id)}catch(_){return null}};
      const prep=x=>!!(window.__agPrep&&window.__agPrep[x.id]);
      let i=lst?L.find(x=>x.id==lst):null;
      if(!i){const c=L.filter(x=>act(x)&&(hil(x)||prep(x)));
        const k=x=>String(x.fecha||"").slice(0,10)+" "+String(x.hIni||"");c.sort((a,b)=>k(b).localeCompare(k(a)));i=c[0];}
      if(!i||typeof window.pbbAgenteOT!=="function")return;
      if(lst==null&&threadId&&hil(i)===threadId)return;
      if(prep(i)){log.replaceChildren();add("💬 El agente está preparando la OT de la PBB "+(i.pos||"")+"… en cuanto responda aparece aquí la conversación.","assistant");}
      window.pbbAgenteOT(i.id);}catch(e){console.warn("agente inicial",e)}};
    /* v1411: RESPUESTA AL PRIMER TOQUE en los botones del chat. Con el textarea enfocado (teclado abierto), iOS usaba el primer
       toque para cerrar el teclado y desplazaba el botón, por lo que la X y «Enviar» pedían dos toques. Se actúa en pointerdown
       (antes del desplazamiento) con guardia anti-doble para no disparar también el click. */
    const unTap=(el,fn)=>{if(!el)return;let tt=0;const run=e=>{const n=Date.now();if(n-tt<700)return;tt=n;try{fn(e)}catch(_){}};
      el.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;e.stopPropagation();run(e)},{passive:true});
      el.addEventListener("click",e=>{e.preventDefault();run(e)});};
    unTap(panel.querySelector("#pbb-agent-close"),()=>{input.blur();panel.classList.remove("open");input.setAttribute("readonly","");});
    unTap(send,()=>{if(send.disabled)return;form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event("submit",{cancelable:true}));});
    // En iOS el teclado solo se solicita tras una acción explícita sobre el campo.
    input.addEventListener("pointerdown",()=>{
      if(input.hasAttribute("readonly")){input.removeAttribute("readonly");input.focus();}
    });
    input.addEventListener("focus",syncViewport);
    /* v1186: la respuesta se pinta limpia y las fuentes (herramientas PWA, fuente verificada, documentos y páginas) van
       plegadas al final en «📎 Fuentes», para que la conversación se lea mejor. */
    const MARCA=/\n\s*\n(?=Herramientas PWA consultadas:|Fuente verificada PWA consultada:|Fuentes documentales recuperadas|\*?\*?Cotejo documental:)/;
    /* v1188: bloque [CROQUIS]{json}[/CROQUIS] → croquis dibujado con el cableado verificado (agente-croquis.js) */
    /* v1299: fuentes documentales, fuente verificada y herramientas consultadas SIEMPRE plegadas (también en consultas libres) */
    const srcDet=(raw)=>{const tail=String(raw||"").trim().replace(/\*\*(.*?)\*\*/g,"$1");
      const nh=(tail.match(/^Herramientas PWA consultadas: (.*)$/m)||["",""])[1].split(" · ").filter(Boolean).length;
      const np=(tail.match(/^\s+- PWA · /gm)||[]).length, nd=(tail.match(/^DOCUMENTO: /gm)||[]).length;
      const det=document.createElement("details");det.className="pbb-agent-src";
      const sm=document.createElement("summary");const pl=(n,a,b)=>n+" "+(n===1?a:b);
      sm.textContent="📎 Fuentes"+[nh?pl(nh,"consulta PWA","consultas PWA"):"",np?pl(np,"registro PWA","registros PWA"):"",nd?pl(nd,"documento","documentos"):""].filter(Boolean).map(x=>" · "+x).join("");
      const pre=document.createElement("div");pre.className="pbb-agent-srcb";pre.textContent=tail;det.append(sm,pre);return det};
    const libreConFuentes=(d,text)=>{text=String(text||"");let cro=[];
      text=text.replace(/\[CROQUIS\]([\s\S]*?)\[\/CROQUIS\]/gi,(m,j)=>{try{cro.push(JSON.parse(j.replace(/[“”]/g,'"')))}catch(_){}return ""});
      const k=text.search(MARCA);d.innerHTML=`<div class="aglt">${libreHTML(k<0?text:text.slice(0,k).trimEnd())}</div>`;if(k>=0)d.append(srcDet(text.slice(k)));
      let dibujado=false;
      if(window.agEsSim&&window.agEsSim(ultimoUser)){if(ponSim(d))dibujado=true;}/* v1428: simulación de funcionamiento de la guía, nunca un puente */
      else{if(cro.length&&typeof window.agDiagCroquis=="function")cro=cro.map(c=>window.agDiagCroquis(c));
      if(cro.length&&typeof window.agCroquis=="function"){const w=document.createElement("div");w.className="agcroqw";w.innerHTML=cro.map(c=>window.agCroquis(c)).join("");if(w.innerHTML){d.prepend(w);dibujado=true}}
      if(!dibujado){const fh=croquisUsuarioHTML(ultimoUser);if(fh){const w=document.createElement("div");w.innerHTML=fh;if(w.firstChild)d.prepend(w.firstChild)}}}/* v1413b: Claude libre también pinta el croquis (antes no parseaba [CROQUIS]) */};
    /* v1413b: CROQUIS del puente / soltar hilo también a partir de la PREGUNTA del usuario, dibujado desde los datos VERIFICADOS de
       la PWA (rcsSacar → croquisPuente), no de lo que diga el modelo. Cubre Supervisor y Claude libre, y FC de seguridad y límites. */
    let ultimoUser="";
    const escA=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    function croquisUsuario(msg){try{
      const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");const t=norm(msg);
      if(window.agEsSim&&window.agEsSim(msg))return [];/* v1428: si piden simulación/funcionamiento, no se saca puente */
      if(!/(croquis|puente|soltar\s+(el\s+)?hilo)/.test(t))return [];
      const AL=window.RCS_AL||[];if(!AL.length||typeof window.rcsSacar!="function")return [];
      let codes=[];(t.match(/\b\d{3}\b/g)||[]).forEach(c=>{if(AL.some(a=>a.c==c))codes.push(c)});
      if(!codes.length){const KW=["extension","retraccion","inclinacion","traslacion","rotonda","capota","cabina","porton","puerta de servicio","brazo","zapata","antiatrapa","bumper","borde","barrera","suelo","freno","altura","almena"];
        const hits=KW.filter(k=>t.includes(k));if(hits.length)AL.forEach(a=>{const at=norm(a.t);if(hits.some(k=>at.includes(k)))codes.push(a.c)})}
      codes=[...new Set(codes)].slice(0,4);const out=[],seen=new Set();
      codes.forEach(c=>{try{const s=window.rcsSacar(c);if(s&&s.tipo=="puente"&&Array.isArray(s.cro))s.cro.forEach(o=>{const k=o.mod+"|"+o.b1+"|"+o.b2;if(!seen.has(k)){seen.add(k);out.push(o)}})}catch(_){}});
      return out.slice(0,4)}catch(_){return []}}
    function croquisUsuarioHTML(msg){const C=croquisUsuario(msg);if(!C.length||typeof croquisPuente!="function")return "";
      return `<div class="agcroqw">`+C.map(o=>{const tit=o.suelta?`✂️ Soltar el hilo de ${escA(o.k1||"IN "+o.b1)} en ${escA(o.mod)}`:`🔌 Puente ${escA(o.mod)} ${escA(o.b1)} → ${escA(o.b2)}${o.d?" · "+escA(o.d):""}`;
        let svg="";try{svg=croquisPuente(o,5)}catch(_){svg=""}
        return `<div class="agcrP"><div class="agcrT">${tit} <small>(solo para sacar a zona segura, en MANUAL, con compañero, etiqueta y autorización)</small></div>${svg}</div>`}).join("")+`</div>`}
    /* v1428: simulación de funcionamiento de la guía de campo (brazo, almena, 400 Hz, bordes, capota, hidráulica) a partir de la pregunta */
    function ponSim(d){try{const simH=(typeof window.agSimGuiaHTML=="function")?window.agSimGuiaHTML(ultimoUser):"";if(!simH)return false;const w=document.createElement("div");w.innerHTML=simH;if(!w.firstChild)return false;d.prepend(w);try{window.agSimGuiaMonta&&window.agSimGuiaMonta(w)}catch(_){}return true}catch(_){return false}}
    const pinta=(d,text)=>{text=String(text||"");let cro=[];let dif="";
      text=text.replace(/\[DIFICIL\]([\s\S]*?)\[\/DIFICIL\]/gi,(m,t)=>{dif=t.trim()||"Caso con varias causas posibles";return ""});text=text.replace(/\[ESTADO\][\s\S]*?\[\/ESTADO\]/gi,"");
      text=text.replace(/\[CROQUIS\]([\s\S]*?)\[\/CROQUIS\]/gi,(m,j)=>{try{cro.push(JSON.parse(j.replace(/[“”]/g,'"')))}catch(_){}return ""}).replace(/\n{3,}/g,"\n\n");
      const k=text.search(MARCA);d.replaceChildren();
      const main=(k<0?text:text.slice(0,k)).trimEnd();/* v1217: apartados numerados y plegables (agente-formato.js) */if(typeof window.agFormatea=="function"&&!d.classList.contains("pbb-agent-user")){d.classList.add("agf-on");d.append(window.agFormatea(main))}else d.append(document.createTextNode(main));
      let dibujado=false;
      if(window.agEsSim&&window.agEsSim(ultimoUser)){if(ponSim(d))dibujado=true;}/* v1428: simulación de funcionamiento de la guía, nunca un puente */
      else{if(cro.length&&typeof window.agDiagCroquis=="function")cro=cro.map(c=>window.agDiagCroquis(c));if(cro.length&&typeof window.agCroquis=="function"){const w=document.createElement("div");w.className="agcroqw";w.innerHTML=cro.map(c=>window.agCroquis(c)).join("");if(w.innerHTML){d.prepend(w);dibujado=true}}/* v1290: croquis primero, a la vista */
      if(!dibujado){const fh=croquisUsuarioHTML(ultimoUser);if(fh){const w=document.createElement("div");w.innerHTML=fh;if(w.firstChild)d.prepend(w.firstChild)}}}/* v1413b: croquis verificado desde la pregunta del usuario */
      if(dif){const b=document.createElement("div");b.className="pbb-agent-dif";
        b.innerHTML='<b>⚠️ Diagnóstico difícil</b><span></span><button type="button">🧠 Consultar modelo superior</button>';
        b.querySelector("span").textContent=dif;b.querySelector("button").onclick=()=>window.pbbAgenteSuperior&&window.pbbAgenteSuperior(b);d.append(b)}
      if(k<0)return;
      d.append(srcDet(text.slice(k)));};
    const add=(text,who)=>{const d=document.createElement("div");d.className="pbb-agent-msg "+(who==="user"?"pbb-agent-user":"pbb-agent-ai");if(who==="user"){d.textContent=text;ultimoUser=text}else pinta(d,text);log.appendChild(d);ultimo();return d;};
    /* v1288: el chat no salta al final del texto: se coloca en TU último mensaje (o en la última pregunta del agente) y debajo
       se lee la respuesta. Si no has escrito nada, en el inicio de la última respuesta del agente. Si estás leyendo más arriba
       (te has movido), no se te mueve el chat. */
    let agMov=0;log.addEventListener("touchmove",()=>{agMov=Date.now()},{passive:true});log.addEventListener("wheel",()=>{agMov=Date.now()},{passive:true});
    /* v1370: las cabeceras de los apartados (y «📎 Fuentes») son <summary> con display:flex. iOS Safari tiene un fallo por el
       que un <summary> en flex no se abre al primer toque (pedía dos). Se controla la apertura por JavaScript: un toque alterna
       una sola vez en todos los navegadores. Solo actúa sobre la cabecera; tocar el cuerpo del apartado no la cierra. */
    log.addEventListener("click",e=>{const s=e.target.closest&&e.target.closest("summary");
      if(!s||!log.contains(s))return;const d=s.parentElement;if(!d||d.tagName!=="DETAILS")return;
      e.preventDefault();d.open=!d.open;},true);
    /* v1290: al ENTRAR en el agente (abrir la lengüeta o volver a una OT con conversación) el chat se coloca AL FINAL de la conversación, para seguir actuando; durante 3 s lo que se pinte después (estado, guía) no lo mueve de ahí */
    let finHasta=0;
    window.__agFinal=()=>{finHasta=Date.now()+3000;const f=()=>{if(Date.now()-agMov<1500&&Date.now()>finHasta-2600)return;log.scrollTop=log.scrollHeight};f();[150,600,1300,2500].forEach(t=>setTimeout(f,t))};
    function ultimo(forzar){try{if(Date.now()<finHasta){log.scrollTop=log.scrollHeight;return}if(!forzar&&Date.now()-agMov<4000)return;
      const U=[...log.querySelectorAll(":scope>.pbb-agent-user,:scope>.agrcqm")];let a=U.pop();
      if(!a){const A=[...log.querySelectorAll(":scope>.pbb-agent-ai:not(.agguia):not(.agrc)")];a=A.pop()}
      if(!a){log.scrollTop=log.scrollHeight;return}
      const y=a.getBoundingClientRect().top-log.getBoundingClientRect().top+log.scrollTop-6;log.scrollTop=Math.max(0,y)}catch(_){}}
    window.__agUltimo=ultimo;
    window.__pbbAgenteAdd=add;
    /* v1256: acceso para el recálculo (res-recalculo.js): registro del chat, OT del chat y barra fina de progreso sobre la caja de texto */
    window.__agLog=()=>log;window.__agOT=()=>caseOT;window.__agAbierto=()=>panel.classList.contains("open");window.__agAbre=()=>{panel.classList.add("open");syncViewport()};
    {const pg=document.createElement("div");pg.id="pbb-agent-prog";pg.innerHTML="<i></i><span></span>";form.parentNode.insertBefore(pg,form);}
    async function readableError(err){
      const ctx=err?.context;
      if(ctx&&typeof ctx.clone==="function"){
        try{const payload=await ctx.clone().json();const detail=payload?.detail||payload?.error;if(detail)return String(detail);}catch(_){}
      }
      return err?.message||String(err);
    }
    /* v1175: «Consultar al Agente» desde la ficha de la OT: expediente nuevo con los datos de la OT como contexto. */
    let caseOT=null;
    window.pbbAgenteConsulta=async(ctx,titulo,pregunta,op)=>{
      op=op||{};ponModo(false,false);newCaseButton?.click();nuevoManual=false;/* v1432: se carga una OT → ya no es chat nuevo en blanco */caseCtx=String(ctx||"").slice(0,6000);caseOT=op.ot||null;window.__agCaseOT=caseOT;
      log.replaceChildren();panel.classList.add("open");syncViewport();
      input.placeholder="Escribe lo que mides u observas (p. ej. «24,1 V en E-X51:29»)…";
      if(op.hilo){
        try{const {data,error}=await sb.from("agente_mensajes").select("rol,contenido").eq("hilo_id",op.hilo).order("created_at",{ascending:true}).limit(60);
          if(!error&&data&&data.length){threadId=op.hilo;add("Expediente de "+(titulo||"OT")+" · continúa donde lo dejaste.","assistant");
            data.forEach(m=>add(m.rol==="assistant"?String(m.contenido).replace(/\*\*(.*?)\*\*/g,"$1").replace(/^[-*] /gm,"• "):m.contenido,m.rol==="assistant"?"assistant":"user"));
            /* v1223: estado del diagnóstico arriba y botones «A la OT» en la última respuesta */
            try{window.agRcPinta&&window.agRcPinta(caseOT)}catch(_){}
            try{const la=[...data].reverse().find(m=>m.rol==="assistant");if(la&&caseOT&&window.agDiagRespuesta)window.agDiagRespuesta(caseOT,la.contenido);window.agDiagCard&&window.agDiagCard(caseOT);const el=[...log.querySelectorAll(".pbb-agent-ai")].pop();if(la&&el&&caseOT&&window.agAcciones)window.agAcciones(el,caseOT,la.contenido)}catch(_){}
            window.__agFinal&&window.__agFinal();/* v1411: continuar expediente → última parte del chat */
            return;}}catch(_){}
      }
      add("Expediente de "+(titulo||"OT")+".\n"+caseCtx.split("\nESTADO DEL DIAGNÓSTICO")[0].split("\nMODO COPILOTO")[0].slice(0,1200),"assistant");try{window.agDiagCard&&window.agDiagCard(caseOT)}catch(_){}
      if(op.sinPregunta){try{window.agRcPinta&&window.agRcPinta(caseOT)}catch(_){}window.__agFinal&&window.__agFinal();return}
      input.value=pregunta||"Analiza esta OT con la fuente verificada de la PWA y los planos: causas posibles ordenadas y la primera comprobación concreta (instrumento, puntos de medida, condición y valor esperado).";
      form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event("submit",{cancelable:true}));
    };
    /* v1196: «↺ Último chat»: recupera el último expediente del usuario (o el anterior, si ya estás en el último) */
    const lastButton=panel.querySelector("#pbb-agent-last");
    lastButton?.addEventListener("click",async()=>{
      lastButton.disabled=true;
      try{const {data,error}=await sb.from("agente_hilos").select("id,titulo,updated_at,contexto").order("updated_at",{ascending:false}).limit(3);
        if(error)throw error;const L=(data||[]).filter(h=>h.id!==threadId);const h=L[0];
        if(!h){add("No hay ningún chat anterior guardado.","assistant");return}
        const {data:ms,error:e2}=await sb.from("agente_mensajes").select("rol,contenido").eq("hilo_id",h.id).order("created_at",{ascending:true}).limit(60);
        if(e2)throw e2;
        ponModo(h.contexto&&h.contexto.modo==="libre",false);newCaseButton?.click();nuevoManual=false;/* v1432: se carga del menú → referencia al chat recuperado */threadId=h.id;log.replaceChildren();
        const f=new Date(h.updated_at);add("↺ Chat recuperado · «"+(h.titulo||"sin título")+"» · "+f.toLocaleDateString("es-ES")+" "+f.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})+". Sigue escribiendo para continuar.","assistant");
        if(libre){(ms||[]).forEach(m=>{if(m.rol==="assistant"){const d=add("","assistant");libreConFuentes(d,m.contenido)}else add(m.contenido,"user")});return}
        (ms||[]).forEach(m=>add(m.rol==="assistant"?String(m.contenido).replace(/\*\*(.*?)\*\*/g,"$1").replace(/^[-*] /gm,"• "):m.contenido,m.rol==="assistant"?"assistant":"user"));
      }catch(err){add("No se pudo recuperar el último chat: "+(err.message||err),"assistant")}
      finally{lastButton.disabled=false;try{window.__agFinal&&window.__agFinal()}catch(_){}}
    });
    /* v1202: diagnóstico DIFÍCIL → consulta al modelo superior (Claude) con todo el expediente */
    window.pbbAgenteSuperior=async(btn)=>{if(!threadId){add("Primero haz la consulta al agente.","assistant");return}
      if(!confirm("🧠 CONSULTAR MODELO SUPERIOR (Claude)\n\nEl agente marca este diagnóstico como difícil. Se envía el expediente completo a Claude para que lo revise como ingeniero superior.\n\nTiene coste por consulta (tu clave propia si la tienes en «Mi clave IA», si no la central). ¿Continuar?"))return;
      const bt=btn&&btn.querySelector("button");if(bt){bt.disabled=true;bt.textContent="Consultando…"}refresca("",true);
      const message="Revisa a fondo este caso como ingeniero superior: comprueba el diagnóstico anterior, corrige lo que no cuadre y dame las hipótesis ordenadas con el plan de comprobaciones que las separa.";
      add("🧠 Consulta al modelo superior","user");const wait=add("El modelo superior está revisando el expediente…","assistant");send.disabled=true;
      try{const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{message,thread_id:threadId,context:caseCtx||undefined,motor:"superior"}});
        if(error)throw error;if(data?.error)throw new Error(data.detail||data.error);
        pinta(wait,(data?.answer||"Sin respuesta").replace(/\*\*(.*?)\*\*/g,"$1").replace(/^[-*] /gm,"• "));wait.classList.add("pbb-agent-sup");tras(wait,data?.answer);
        if(btn)btn.remove();
      }catch(err){wait.textContent="Error del modelo superior: "+await readableError(err);if(bt){bt.disabled=false;bt.textContent="🧠 Reintentar con el modelo superior"}}
      finally{send.disabled=false;syncViewport();ultimo()}};
    /* v1207: si el proveedor IA está saturado, mensaje claro y botón «Reintentar» (no duplica la pregunta) */
    const errAgente=async(wait,err,message,adj)=>{let t=await readableError(err);
      const sat=/high demand|overloaded|saturad|try again later|unavailable|503|429/i.test(t);
      wait.textContent=sat?"⏳ La IA está saturada en este momento (alta demanda de Google Gemini). No es un fallo de la PWA ni de tu consulta.":"Error del agente: "+t;
      const b=document.createElement("button");b.type="button";b.className="pbb-agent-retry";b.textContent="↻ Reintentar";b.__adj=adj;
      b.onclick=()=>{wait.remove();enviar(message,true,b.__adj)};wait.append(document.createElement("br"),b)};
    /* v1223: antes de cada pregunta se guarda la medida en el estado del diagnóstico de la OT y se refresca su contexto */
    const refresca=(message,reintento)=>{if(!caseOT)return;const io=(typeof inc!=="undefined"?inc:[]).find(x=>x.id==caseOT);if(!io)return;
      try{if(!reintento&&message&&window.agDiagMedida)window.agDiagMedida(io,message)}catch(_){}try{caseCtx=ctxOT(io).slice(0,6000)}catch(_){}};
    const tras=(wait,answer)=>{if(!caseOT||!answer)return;try{window.agDiagRespuesta&&window.agDiagRespuesta(caseOT,answer)}catch(_){}try{window.agAcciones&&window.agAcciones(wait,caseOT,answer)}catch(_){}};
    /* v1239: FOTO O ARCHIVO AL CHAT · 📎 adjunta hasta 3 fotos (se reducen a 1600 px en JPG) o PDF (≤ 4 MB); el agente los analiza con la OT */
    let ADJ=[];const adjBox=panel.querySelector("#pbb-agent-adj"),fileIn=panel.querySelector("#pbb-agent-file");
    const b64=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.onerror=()=>ko(r.error);r.readAsDataURL(f)});
    const reduce=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f);const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
      const c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
      const d=c.toDataURL("image/jpeg",.82);ok({mime:"image/jpeg",data:d.split(",")[1],nombre:(f.name||"foto").replace(/\.[^.]+$/,"")+".jpg",ver:d})};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("No se puede leer la imagen"))};im.src=u});
    const pintaAdj=()=>{adjBox.innerHTML=ADJ.map((a,k)=>`<span class="agadj">${a.ver?`<img src="${a.ver}" alt="">`:"📄"}<em>${a.nombre.replace(/[<&]/g,"")}</em><button type="button" data-k="${k}" aria-label="Quitar">✕</button></span>`).join("");adjBox.style.display=ADJ.length?"flex":"none";syncViewport()};
    adjBox.addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(!b)return;ADJ.splice(+b.dataset.k,1);pintaAdj()});
    panel.querySelector("#pbb-agent-clip").addEventListener("click",()=>fileIn.click());
    fileIn.addEventListener("change",async()=>{for(const f of [...fileIn.files]){if(ADJ.length>=3){try{msg("Máximo 3 adjuntos por mensaje")}catch(_){}break}
      try{if(/^image\//.test(f.type)||/\.(heic|jpe?g|png|webp)$/i.test(f.name))ADJ.push(await reduce(f));
       else if(f.type==="application/pdf"||/\.pdf$/i.test(f.name)){if(f.size>4*1024*1024){try{msg("El PDF pasa de 4 MB: envía solo las páginas que hacen falta")}catch(_){}continue}ADJ.push({mime:"application/pdf",data:await b64(f),nombre:f.name||"documento.pdf"})}
       else{try{msg("Solo fotos o PDF")}catch(_){}}}catch(err){try{msg("No se ha podido adjuntar "+(f.name||"")+": "+(err.message||err))}catch(_){}}}
      fileIn.value="";pintaAdj()});
    /* v1296: «🧠 Preguntar a Claude» sobre una respuesta de consulta de Gemini */
    const preguntaClaude=async(message,btn)=>{btn.disabled=true;btn.textContent="Consultando a Claude…";const wait=add("🧠 Claude está revisando la pregunta…","assistant");send.disabled=true;
      try{const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{message,thread_id:threadId,context:libre?undefined:(caseCtx||undefined),modo:libre?"libre":undefined,motor:"claude",repregunta:true}});
        if(error)throw error;if(data?.error)throw new Error(data.detail||data.error);threadId=data?.thread_id||threadId;
        libreConFuentes(wait,"🧠 Respuesta de Claude\n\n"+(data?.answer||"Sin respuesta"));
        const m=document.createElement("div");m.className="agmod";m.textContent="Motor: Claude · "+(data?.modelo||"");wait.appendChild(m);btn.remove();try{window.agPdfPon&&window.agPdfPon(wait,message,data?.answer||"",data?.modelo||"")}catch(_){}}
      catch(err){wait.textContent="Error de Claude: "+await readableError(err);btn.disabled=false;btn.textContent="🧠 Preguntar a Claude"}
      finally{send.disabled=false;syncViewport();ultimo()}};
    const enviar=async(message,reintento,adj)=>{send.disabled=true;send.textContent="…";refresca(message,reintento);
      const wait=add(reintento?"Reintentando…":"Analizando…","assistant");
      try{window.__agBusy=true;}catch(_){}
      try{
        const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{message,thread_id:threadId,context:libre?undefined:(caseCtx||undefined),modo:libre?"libre":undefined,reintento:!!reintento,adjuntos:(adj||[]).map(a=>({mime:a.mime,data:a.data,nombre:a.nombre}))}});
        if(error)throw error;
        if(data?.error)throw new Error(data.detail||data.error);
        threadId=data?.thread_id||threadId;if(caseOT&&threadId){try{localStorage.setItem("pbb_aghilo_"+caseOT,threadId)}catch(_){}}if(data?.libre){libreConFuentes(wait,data.answer||"Sin respuesta")/* v1295/v1299: consulta abierta, fuentes plegadas */}else{pinta(wait,(data?.answer||"Sin respuesta").replace(/\*\*(.*?)\*\*/g,"$1").replace(/^[-*] /gm,"• "));tras(wait,data?.answer);}if(data?.modelo){const m=document.createElement("div");m.className="agmod";m.textContent="Motor: "+(/claude-opus/.test(data.modelo)?"Claude Opus":/claude-sonnet/.test(data.modelo)?"Claude Sonnet":/claude/.test(data.modelo)?"Claude":/gemini/.test(data.modelo)?"Google Gemini":"")+" · "+data.modelo;wait.appendChild(m)}
        /* v1296: respuesta de consulta dada por Gemini → botón «🧠 Preguntar a Claude» (misma pregunta, sin duplicarla) */
        if(data?.libre&&/gemini/i.test(data?.modelo||"")){const b=document.createElement("button");b.type="button";b.className="pbb-agent-retry agclaude";b.textContent="🧠 Preguntar a Claude";b.onclick=()=>preguntaClaude(message,b);wait.appendChild(b)}
        /* v1300: «📄 PDF» debajo de cada respuesta; si la pregunta pide un PDF se genera solo (agente-pdf.js) */
        try{window.agPdfPon&&window.agPdfPon(wait,message,data?.answer||"",data?.modelo||"")}catch(_){}
      }catch(err){await errAgente(wait,err,message,adj)}
      finally{try{window.__agBusy=false;}catch(_){}send.disabled=false;send.textContent="Enviar";syncViewport();ultimo()}};
    form.addEventListener("submit",async e=>{
      e.preventDefault();let message=input.value.trim();if((!message&&!ADJ.length)||send.disabled)return;
      let adj=ADJ;ADJ=[];pintaAdj();
      /* v1271: fotos del PLC de la ficha de la OT que el agente aún no ha visto (caja «📷 Fotos del PLC» de Editar OT, fotos-plc.js) */
      if(!libre&&caseOT&&typeof window.agFotosPlcPend==="function"&&adj.length<3){try{const ex=await window.agFotosPlcPend(caseOT,3-adj.length);if(ex&&ex.length){adj=[...adj,...ex];message=(message||"Revisa las fotos del PLC de la OT.")+(window.agFotosPlcTexto?window.agFotosPlcTexto(ex.length):"")}}catch(_){}}
      if(!message)message="Analiza lo adjunto en el contexto de la OT.";
      input.blur();input.value="";const ub=add(message,"user");
      if(adj.length){const w=document.createElement("div");w.className="agadjm";w.innerHTML=adj.map(a=>a.ver?`<img src="${a.ver}" alt="">`:`<span>📄 ${a.nombre.replace(/[<&]/g,"")}</span>`).join("");ub.appendChild(w);ultimo()}
      /* v1263: «duda: …» se anota como duda de campo (botón «Campo») y además se le pregunta al agente */
      if(!libre){try{window.agDudaCampo&&window.agDudaCampo(message)}catch(_){}}
      /* v1256: si el agente del recálculo espera respuestas de esta OT, el mensaje es la respuesta: va a Observaciones y se recalcula */
      if(!libre&&caseOT&&typeof window.agRcResponde==="function"){let k=false;try{k=window.agRcResponde(caseOT,message,!!adj.length)}catch(_){}if(k){syncViewport();ultimo();return}}
      if(true){await enviar(message,false,adj);return}
      send.disabled=true;send.textContent="…";
      const wait=add("Analizando…","assistant");
      try{
        const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{message,thread_id:threadId,context:caseCtx||undefined}});
        if(error)throw error;
        if(data?.error)throw new Error(data.detail||data.error);
        threadId=data?.thread_id||threadId;if(caseOT&&threadId){try{localStorage.setItem("pbb_aghilo_"+caseOT,threadId)}catch(_){}}pinta(wait,(data?.answer||"Sin respuesta").replace(/\*\*(.*?)\*\*/g,"$1").replace(/^[-*] /gm,"• "));
      }catch(err){wait.textContent="Error del agente: "+await readableError(err);}
      finally{send.disabled=false;send.textContent="Enviar";syncViewport();ultimo();}
    });
  }
  function ctxOT(i){
    const L=[];const al=(c)=>{try{const a=(window.RCS_AL||[]).find(x=>x.c==c);return a?c+" "+a.t:c}catch(_){return c}};
    L.push(`PBB ${i.pos||"?"} · tipo ${i.tipo||"?"}${i.orden?" · OT "+i.orden:""}${i.estado?" · estado "+i.estado:""}${i.fecha?" · "+i.fecha:""}`);
    if(i.desc)L.push("Descripción: "+i.desc);
    if(i.obs)L.push("Observaciones: "+String(window.__ocOp?window.__ocOp(String(i.obs)):i.obs).slice(0,1200));
    /* v1292: frases de operación (p. ej. «Trasladar desde remoto»): complemento para la resolución, no la avería */
    try{const C=window.__opFrases?[...new Set([].concat(window.__opFrases(i.obs),window.__opFrases(i.com),window.__opFrases(i.desc)))]:[];if(C.length)L.push("Complemento para la resolución (instrucción de operación, NO es la avería): "+C.join(" · "))}catch(_){}
    const cods=[].concat(i.alCod||[]).filter(Boolean);
    if(cods.length)L.push("Alarmas RCS: "+cods.map(al).join(" | "));
    if(i.alMag)L.push("Alarma Magelis: "+i.alMag);
    /* v1373: red de seguridades · secuencia de confirmación (según esquema) para alarmas de la línea de seguridades */
    try{if(window.pbbRedCtx){const rc=window.pbbRedCtx([i.alMag,i.desc,cods.map(al).join(" ")].filter(Boolean).join(" "));if(rc)L.push(rc)}}catch(_){}
    try{if(window.pbbTimbradoCtx){const tc=window.pbbTimbradoCtx();if(tc)L.push(tc)}}catch(_){}
    /* v1341: pauta de la línea de seguridades sin elemento indicado */
    try{const pa=window.pbbPautaOT?window.pbbPautaOT(i):"";if(pa)L.push(pa);if(window.PBB_SOLO_ESTA_OT)L.push(window.PBB_SOLO_ESTA_OT)}catch(_){}
    try{const cs=typeof window.instrComps==="function"?window.instrComps(i.id):[];if(cs&&cs.length)L.push("Componentes señalados en la PWA: "+cs.slice(0,15).join(", "));}catch(_){}
    if(i.act)L.push("Actuación anotada: "+String(i.act).slice(0,800));
    try{const dg=window.agDiagCtx?window.agDiagCtx(i):"";if(dg)L.push(dg.slice(0,1900));}catch(_){}
    L.push(i.resClaude&&i.resClaude.txt?"DIAGNÓSTICO OFICIAL DE LA PWA (caja IA de la OT):\n"+String(i.resClaude.txt).replace(/\n{3,}/g,"\n\n").slice(0,2800):"La OT no tiene todavía diagnóstico IA guardado.");
    try{const sup=window.supTexto?window.supTexto(i):"";if(sup)L.push("OBSERVACIONES DEL SUPERVISOR AUTOMÁTICO:\n"+sup);}catch(_){}
    L.push("MODO COPILOTO: el diagnóstico oficial es el de la caja IA; no propongas otro distinto salvo que las mediciones del técnico lo contradigan, y si ocurre dilo de forma explícita. Guía paso a paso: una sola comprobación cada vez, pide el valor medido o lo observado y decide el siguiente paso según el resultado. Si el técnico anota algo incoherente o peligroso, corrígelo.");
    return L.join("\n");
  }
  window.pbbCtxOT=ctxOT;
  window.pbbAgenteOT=async id=>{const i=(typeof inc!=="undefined"?inc:[]).find(x=>x.id==id);if(!i)return;
    if(typeof window.pbbAgenteConsulta!=="function"){alert("El Agente PBB requiere iniciar sesión (admin o técnico).");return;}
    /* v1208: si el agente se está preparando en segundo plano (tras «Aceptar y analizar»), se espera a su primera respuesta */
    const pr=window.__agPrep&&window.__agPrep[i.id];
    if(pr){try{if(typeof aviso=="function")aviso("💬 El agente está terminando de preparar la OT…")}catch(_){}try{await pr}catch(_){}}
    let hilo=i.agHilo||null;if(!hilo){try{hilo=localStorage.getItem("pbb_aghilo_"+i.id)}catch(_){}}
    window.pbbAgenteConsulta(ctxOT(i),`PBB ${i.pos||""} · ${i.tipo||""}${i.orden?" · OT "+i.orden:""}`,
      "Partiendo del diagnóstico oficial de la PWA, dime la primera comprobación concreta (instrumento, puntos de medida, condición de máquina y valor esperado) y espera a que te dé el resultado.",{ot:i.id,hilo,
      /* v1256: con el recálculo en conversación (preguntas, error o resultado del agente) se abre el chat sin lanzar pregunta nueva */
      sinPregunta:!!(i.agRc&&(hilo||(i.agRc.preg||[]).length||i.agRc.err||i.agRc.decision||i.agRc.fin))});};
  /* v1177: el agente CONTINÚA el diagnóstico oficial (caja IA): botón dentro de la caja, no una consulta aparte. */
  try{if(typeof card==="function"){const ow=card;card=function(i){const h=ow.apply(this,arguments);
    if(!i||!(typeof admin!=="undefined"&&admin||typeof tecnico!=="undefined"&&tecnico))return h;
    const b=`<button class="sec agSig" title="Seguir con el agente a partir de este diagnóstico" onclick="event.preventDefault();event.stopPropagation();pbbAgenteOT('${i.id}')">💬 Seguir con el agente</button>`;
    const m='<span class="rcAgSlot"></span>';if(h.includes(m))return h.replace(m,b);
    const k=h.indexOf('<span class="rcBts">');return k>=0?h.slice(0,k)+b+h.slice(k):h;};}}catch(_){}
  async function boot(){
    try{
      if(typeof sb==="undefined"||!sb?.auth)return;
      const {data}=await sb.auth.getSession();
      if(data?.session)addUI();
      sb.auth.onAuthStateChange((_event,session)=>{if(session)addUI();else{document.getElementById("pbb-agent-launch")?.remove();document.getElementById("pbb-agent-panel")?.remove();}});
    }catch(e){console.warn("Agente PBB no iniciado",e);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();

/* El indexador documental se carga una sola vez desde index.html. */
