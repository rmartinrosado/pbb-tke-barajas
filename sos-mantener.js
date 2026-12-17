/* ===== v1311 · Se quita el botón flotante «+»; su menú pasa al botón SOS (actuación directa) del Panel de control =====
   · Toque corto en el SOS: actuación directa, como siempre.
   · Mantener pulsado (≈0,45 s): vibración háptica del iPhone y menú «OT nueva» / «Alarma Sigma» (el mismo #fabm de fab.js).
   · Háptica: iPhone con iOS 18 o posterior (truco del interruptor <input type=checkbox switch>); Android con navigator.vibrate.
   · Si el dedo se mueve más de 10 px antes de tiempo, no hay menú (se está desplazando la pantalla). ===== */
(function(){
  const st=document.createElement("style");
  st.textContent=`html body #fab#fab{display:none!important}
#app .sosk,#app .sosk *,#pmini .pms,#pmini .pms *,#app.pdsolo,#app.pdsolo *,#pfix,#pfix *{-webkit-touch-callout:none!important;-webkit-user-select:none!important;user-select:none!important;-webkit-tap-highlight-color:transparent!important}
html.vdash body,html.vdash #app,html.smantOn,html.smantOn body,html.smantOn body *:not(input):not(textarea):not(select):not([contenteditable]){-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
#app .sosk.smant{transform:scale(.95);transition:transform .2s;box-shadow:0 0 0 3px #f97316,0 0 22px #f9731699!important}
#fabm.smenu button{font-size:15px;padding:13px 18px}
#hapsw{position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}`;
  document.head.appendChild(st);

  /* háptica */
  let lab=null;
  function prepara(){if(lab||!document.body)return;lab=document.createElement("label");lab.id="hapsw";lab.setAttribute("aria-hidden","true");
    const i=document.createElement("input");i.type="checkbox";i.setAttribute("switch","");i.tabIndex=-1;lab.appendChild(i);document.body.appendChild(lab)}
  function haptica(){try{if(navigator.vibrate&&navigator.vibrate(25))return}catch(_){}
    try{prepara();lab&&lab.click()}catch(_){}}
  window.pbbHaptica=haptica;

  /* menú anclado a la caja SOS */
  function abreMenu(el){const m=document.getElementById("fabm"),v=document.getElementById("fabv");if(!m||!v)return false;
    m.classList.add("on","smenu");v.classList.add("on");
    const r=el.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight;
    let x=r.left+r.width/2-mw/2;x=Math.max(8,Math.min(innerWidth-mw-8,x));
    let y=r.bottom+10;if(y+mh>innerHeight-10)y=Math.max(50,r.top-mh-10);
    m.style.left=x+"px";m.style.top=y+"px";return true}
  document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#fabv,#fabm"))setTimeout(()=>{const m=document.getElementById("fabm");m&&!m.classList.contains("on")&&m.classList.remove("smenu")},0)},true);

  /* pulsación larga */
  const SEL="#app .sosk,#pmini .pms";let t=null,el=null,x0=0,y0=0,anula=0;
  /* v1314: nunca se toca la selección si hay un campo con el cursor (en iPhone borraba el cursor de «Posición» al abrir el SOS) */
  const esCampo=e=>!!(e&&(/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)||e.isContentEditable));
  const limpiaSel=()=>{if(esCampo(document.activeElement))return;try{const g=getSelection&&getSelection();g&&g.rangeCount&&g.removeAllRanges()}catch(_){}};
  const cancela=()=>{clearTimeout(t);t=null;if(el)el.classList.remove("smant");el=null;setTimeout(()=>document.documentElement.classList.remove("smantOn"),600)};
  document.addEventListener("pointerdown",e=>{const k=e.target&&e.target.closest&&e.target.closest(SEL);if(!k||e.button>0)return;
    prepara();cancela();el=k;x0=e.clientX;y0=e.clientY;document.documentElement.classList.add("smantOn");limpiaSel();
    t=setTimeout(()=>{t=null;const k2=el;if(!k2)return;haptica();limpiaSel();k2.classList.remove("smant");
      if(abreMenu(k2))anula=Date.now();el=null},450);
    setTimeout(()=>{if(t&&el)el.classList.add("smant")},120)},true);
  document.addEventListener("pointermove",e=>{if(t&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)cancela()},true);
  document.addEventListener("pointerup",()=>{if(t){clearTimeout(t);t=null;if(el)el.classList.remove("smant");el=null;document.documentElement.classList.remove("smantOn")}else setTimeout(()=>{document.documentElement.classList.remove("smantOn");limpiaSel()},600)},true);
  document.addEventListener("focusin",e=>{if(esCampo(e.target))document.documentElement.classList.remove("smantOn")},true);
  document.addEventListener("pointercancel",cancela,true);
  /* el clic que llega al soltar después del menú no abre el SOS */
  document.addEventListener("click",e=>{if(Date.now()-anula<900&&e.target&&e.target.closest&&e.target.closest(SEL+",#fabv")){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);
  /* v1312: sin selección azul de texto ni menú «Copiar/Consultar/Traducir» de iOS al mantener pulsado en el Panel */
  document.addEventListener("selectstart",e=>{if(esCampo(e.target)||esCampo(document.activeElement))return;if(document.documentElement.classList.contains("smantOn")||(e.target&&e.target.closest&&e.target.closest("#pfix,#app.pdsolo,"+SEL)))e.preventDefault()},true);
  document.addEventListener("touchstart",e=>{const k=e.target&&e.target.closest&&e.target.closest(SEL);if(k){document.documentElement.classList.add("smantOn");limpiaSel()}},{capture:true,passive:true});
  /* v1339: en iPhone, mantener pulsado seleccionaba TODA la página en azul («Copiar · Consultar · Traducir»).
     Ahora el toque en el SOS no llega al navegador (preventDefault en touchstart): ni selección ni menú de iOS.
     Como así iOS no envía el «click», el toque corto lo hace la app al levantar el dedo (sobre el mismo botón tocado).
     Háptica: iOS solo la permite dentro de un evento de toque → se da al levantar el dedo tras mantener pulsado (con el menú ya abierto),
     y también se intenta en el momento de abrirse el menú (en las versiones de iOS que lo permiten). */
  let tT=null,tX=0,tY=0,tMov=false;
  document.addEventListener("touchstart",e=>{const k=e.target&&e.target.closest&&e.target.closest(SEL);if(!k||e.touches.length>1)return;
    if(e.cancelable)e.preventDefault();tT=e.target;tMov=false;const p=e.touches[0];tX=p.clientX;tY=p.clientY},{capture:true,passive:false});
  document.addEventListener("touchmove",e=>{if(!tT)return;const p=e.touches[0];if(p&&Math.hypot(p.clientX-tX,p.clientY-tY)>10)tMov=true},{capture:true,passive:true});
  document.addEventListener("touchend",e=>{if(!tT)return;const obj=tT;tT=null;if(e.cancelable)e.preventDefault();
    if(Date.now()-anula<5000&&anula>=tIni){haptica();return}/* fue pulsación larga: menú ya abierto */
    if(tMov)return;
    /* toque corto: el clic lo da la app (dentro del toque → iOS deja sacar el teclado de «Posición») */
    let b=obj.nodeType===1?obj:obj.parentElement;b=b&&b.closest("button,[onclick],.sosk,.pms");if(b)b.click()},{capture:true,passive:false});
  document.addEventListener("touchcancel",()=>{tT=null},{capture:true,passive:true});
  let tIni=0;document.addEventListener("touchstart",e=>{if(e.target&&e.target.closest&&e.target.closest(SEL))tIni=Date.now()},{capture:true,passive:true});
  document.addEventListener("contextmenu",e=>{if(e.target&&e.target.closest&&e.target.closest(SEL+",#pfix"))e.preventDefault()},true);
  if(document.body)prepara();else addEventListener("DOMContentLoaded",prepara);
})();
