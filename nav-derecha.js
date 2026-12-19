/* ===== v798: «ACTUALIZAR» cabe en su botón (letra algo más pequeña y sin espaciado).
   v797: botones más pequeños y con el tema de la barra izquierda (cuadrícula, números 01-0n, LED del modo activo).
   v796: la barra derecha salía aplastada (heredaba «bottom:0» de las reglas generales de <nav>): ahora es un bloque propio con su altura.
   v795: barra lateral DERECHA (23/11/2026) =====
   Los botones de la parte superior (Técnico · Operador · Admin · Gestión · Actualizar, o Turno) salen ahora de una pestaña
   fija en el borde derecho, abajo, igual que la barra de la izquierda pero en espejo. Hacen exactamente lo mismo que antes
   (son los mismos botones de la cabecera, copiados). En la cabecera se quedan el modo exterior (☀) y el apagado.
   Sin la fila de iconos, la cabecera es más baja y el Panel de control sube: más pantalla para las OT.
   Se abre con la pestaña o deslizando desde el borde derecho; se cierra al elegir, tocando fuera, deslizando a la derecha o con Esc.
   Además: deslizar desde el borde derecho ya no «avanza» el historial del navegador (salía la misma pantalla principal). ===== */
(function(){"use strict";
const OR="var(--tkor,#ff7a1a)",PU="var(--tkpu,#9b3dff)";
const st=document.createElement("style");st.textContent=`
#hk .hk2{display:none!important}
#navd{position:fixed;right:0;left:auto;bottom:auto!important;height:auto!important;min-height:0;border-top:0;z-index:41;width:100px;box-sizing:border-box;max-height:calc(var(--nvb,100vh) - 150px);overflow-x:hidden;overflow-y:auto;
 top:calc(var(--nvb,100vh) - 24px - env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:stretch;
 padding:8px 32px 8px 6px;border:1.5px solid transparent;border-right:0;border-radius:18px 0 0 18px;
 background:linear-gradient(225deg,#12141bf2,#0b0c11f2) padding-box,linear-gradient(225deg,${OR},${PU} 55%,#1e88e5) border-box;
 -webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);box-shadow:-6px 8px 30px -8px #000c,0 0 24px -10px ${PU};
 transform:translate(102%,-100%);transition:transform .25s ease;visibility:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#navd::-webkit-scrollbar{display:none}
#navd.abre{transform:translate(0,-100%);visibility:visible}
#navd::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:.07;
 background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);background-size:18px 18px}
#navd .hki{position:relative;flex:0 0 auto;width:100%;aspect-ratio:1/1;height:auto;margin:3px 0;padding:13px 2px 5px;border-radius:10px;
 border:1px solid #ffffff1f;background:linear-gradient(180deg,#2a2e3a,#1b1e27);color:#e9ecf1;display:flex;flex-direction:column;align-items:center;
 justify-content:center;gap:4px;font:700 8.5px/1.1 var(--tkmo,ui-monospace,monospace);letter-spacing:.4px;text-transform:uppercase;text-align:center;
 cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 4px 12px -6px #000,0 1px 0 #ffffff12 inset;transition:transform .14s}
#navd .hki:active{transform:scale(.94)}
#navd .hki span{white-space:nowrap;overflow:visible;max-width:none;letter-spacing:-.3px;font-size:7.8px;color:#fff}
#navd .hki svg{width:28px;height:28px;stroke:${OR};stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round;flex:none}
#navd .hki i.tkn{position:absolute;top:3px;left:5px;font:600 8px var(--tkmo,ui-monospace,monospace);color:#8b93a7;font-style:normal;letter-spacing:0}
#navd .hki.on{border:1.5px solid transparent;background:linear-gradient(180deg,#2a1d12,#16131a) padding-box,linear-gradient(135deg,${OR},${PU}) border-box;
 box-shadow:0 8px 20px -8px ${OR},inset 0 0 18px -8px ${OR}}
#navd .hki.on span{color:${OR}}
#navd .hki.on svg{filter:drop-shadow(0 0 6px color-mix(in srgb,${OR} 70%,transparent))}
#navd .hki.on::after{content:"";position:absolute;left:-1px;top:25%;bottom:25%;width:3px;border-radius:3px;background:linear-gradient(180deg,${OR},${PU});box-shadow:0 0 8px ${OR}}
#navd .navdsep{flex:none;width:100%;box-sizing:border-box;margin:4px 0 1px;padding:4px 2px 3px;text-align:center;font:800 8.5px/1 var(--tkmo,ui-monospace,monospace);letter-spacing:1.4px;text-transform:uppercase;color:${OR};border-bottom:1px solid color-mix(in srgb,${OR} 45%,transparent)}
#navd .navdsep2{margin-top:10px;padding-top:9px;border-top:1.5px dashed color-mix(in srgb,${PU} 70%,transparent);color:${PU}}
#navd .hki.ok svg{stroke:#2fd36b}#navd .hki.ok span{color:#2fd36b}
#navdtab{position:fixed;right:0;left:auto;z-index:42;width:30px;height:72px;padding:0;border:0;border-radius:16px 0 0 16px;
 top:calc(var(--nvb,100vh) - 72px - 24px - env(safe-area-inset-bottom,0px));
 background:linear-gradient(200deg,${OR},${PU});color:#fff;box-shadow:-4px 4px 18px -4px ${PU},0 0 0 1px #fff3 inset;
 display:none;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;overflow:hidden}
#navdtab.ver{display:flex}#navdtab.abierta{border-radius:0}
#navdtab .chev{transition:transform .25s ease}#navdtab.abierta .chev{transform:rotate(180deg)}
#navdtab::after{content:"";position:absolute;left:0;right:0;height:40%;top:-50%;background:linear-gradient(180deg,transparent,#fff5,transparent);animation:nvShine 3.4s ease-in-out infinite;pointer-events:none}
#navdbg{position:fixed;left:0;right:0;top:var(--nvt,0px);height:var(--nvh,100%);background:#00000026;z-index:40;opacity:0;pointer-events:none;transition:opacity .22s}
#navdbg.abre{opacity:1;pointer-events:auto}
html.nvkb #navd,html.nvkb #navdtab,html.nvkb #navdbg{visibility:hidden!important;pointer-events:none!important}
@media (prefers-reduced-motion:reduce){#navdtab::after{animation:none}}`;
document.head.appendChild(st);

const nav=document.createElement("div");nav.setAttribute("role","navigation");nav.id="navd";nav.setAttribute("aria-label","Modos y opciones");
const bg=document.createElement("div");bg.id="navdbg";
const tab=document.createElement("button");tab.type="button";tab.id="navdtab";tab.title="Modos";tab.setAttribute("aria-label","Abrir modos y opciones");tab.setAttribute("aria-expanded","false");
tab.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
document.body.append(bg,nav,tab);

const ab=()=>nav.classList.contains("abre");
function abre(){try{window.menuCierra&&menuCierra()}catch(e){}nav.classList.add("abre");bg.classList.add("abre");tab.classList.add("abierta");tab.setAttribute("aria-expanded","true")}
function cierra(){nav.classList.remove("abre");bg.classList.remove("abre");tab.classList.remove("abierta");tab.setAttribute("aria-expanded","false")}
window.modosAbre=abre;window.modosCierra=cierra;
tab.onclick=()=>ab()?cierra():abre();bg.onclick=cierra;
addEventListener("keydown",e=>{if(e.key=="Escape")cierra()});
/* al abrir la barra izquierda se cierra esta */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#navtab"))cierra()},true);
nav.addEventListener("click",e=>{const b=e.target.closest("button");if(b)setTimeout(cierra,80)});

/* copia de los botones de la cabecera: mismos onclick, misma lógica */
let ult=null;
function copia(){try{
 const f=document.querySelector("#hk .hk2");const h=f?f.innerHTML:"";
 if(h!==ult){ult=h;nav.innerHTML=h;
  /* v935→v941: dos grupos · 1 ACCESOS (Técnico, Operador / Turno) · 2 ADMIN (Admin, Gestión, Actualizar) */
  const B=[...nav.querySelectorAll(".hki")],g2=B.filter(b=>/gesti|actualiz|admin/i.test(b.textContent||"")),g1=B.filter(b=>!g2.includes(b));
  if(g1.length){nav.insertAdjacentHTML("afterbegin",'<div class="navdsep">Accesos</div>');g1.forEach(b=>nav.appendChild(b))}
  if(g2.length){nav.insertAdjacentHTML("beforeend",'<div class="navdsep navdsep2">Admin</div>');g2.forEach(b=>nav.appendChild(b))}
  /* v1112 (02/12/2026): Registrar OT, Importar OT y Mantenimiento preventivo salen del Panel de control y van al grupo ADMIN */
  if(g2.length){const SV=d=>`<svg viewBox="0 0 24 24">${d}</svg>`;
   [["go('new')",SV('<path d="M12 5v14M5 12h14"/>'),"Registrar"],
    ["otImp()",SV('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14l3 3 3-3"/>'),"Importar"],
    ["go('mant')",SV('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>'),"Preventivo"],
    /* v1149: listado especial de examen técnico (solo administrador) */
    ["examen()",SV('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),"Examen"],
    /* v1319: registro de errores de los móviles (Fase 1a) */
    /* v1326: ranking de PBB con más OT (historial y reincidencias) */
    /* v1327: parte de relevo de turno */
    ["pbbRelevo()",SV('<path d="M9 4h6v3H9z"/><rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 12h6M9 16h4"/>'),"Relevo"],
    /* v1329: etiquetas QR por PBB para imprimir */
    ["pbbEtiquetasQR()",SV('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>'),"Etiquetas QR"],
    /* v1362: fijar la ubicación GPS de cada PBB (geofencing) */
    ["pbbGeoFijar()",SV('<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),"Ubicación GPS"],
    ["pbbRanking()",SV('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),"Reincidencias"],
    ["pbbErrores()",SV('<path d="M8 6a4 4 0 0 1 8 0v2H8z"/><rect x="6" y="8" width="12" height="12" rx="6"/><path d="M12 12v4M3 13h3M18 13h3M4 7l3 2M20 7l-3 2"/>'),"Errores"]]
   .forEach(([oc,ic,t])=>{const x=document.createElement("button");x.type="button";x.className="hki hkadm";x.setAttribute("onclick",oc);x.setAttribute("aria-label",t);x.innerHTML=ic+"<span>"+t+"</span>";nav.appendChild(x)})}
  [...nav.querySelectorAll(".hki")].forEach((b,k)=>{const n=document.createElement("i");n.className="tkn";n.textContent=String(k+1).padStart(2,"0");b.prepend(n)})}
 tab.classList.toggle("ver",!!h);if(!h)cierra();
 const hd=document.querySelector("header");if(hd)document.documentElement.style.setProperty("--hkh",Math.round(hd.getBoundingClientRect().height)+"px");
}catch(e){}}
const hk=()=>document.getElementById("hk");
let ob=null;const vigila=()=>{const k=hk();if(k&&!ob){ob=new MutationObserver(copia);ob.observe(k,{childList:true,subtree:true,attributes:true,characterData:true})}copia()};
setInterval(vigila,1000);addEventListener("load",vigila);vigila();

/* deslizar desde el borde derecho abre; deslizar a la derecha con la barra abierta cierra */
let x0=null,y0=0,modo="";
const BORDE=22;
addEventListener("touchstart",e=>{const t=e.touches[0];if(!t)return;
 if(false/* v1304: la barra derecha ya no se abre deslizando desde el borde; se abre con su pestaña */&&!ab()&&t.clientX>=innerWidth-BORDE&&tab.classList.contains("ver")){x0=t.clientX;y0=t.clientY;modo="abrir"}
 else if(ab()&&!nav.contains(e.target)){x0=t.clientX;y0=t.clientY;modo="cerrar"}else x0=null},{passive:true});
addEventListener("touchend",e=>{if(x0==null)return;const t=e.changedTouches[0];const dx=t.clientX-x0,dy=Math.abs(t.clientY-y0);
 if(dy<70){if(modo=="abrir"&&dx<-45)abre();else if(modo=="cerrar"&&dx>45)cierra()}x0=null},{passive:true});
/* en el borde derecho, el gesto del iPhone no debe «avanzar» la página (salvo si se toca un botón o un campo) */
addEventListener("touchstart",e=>{const t=e.touches[0];if(!t||t.clientX<innerWidth-16)return;
 if(e.target.closest&&e.target.closest("button,a,input,select,textarea,label,summary,[onclick],[contenteditable]"))return;
 try{e.preventDefault()}catch(x){}},{passive:false});

/* Avanzar en el historial (gesto desde el borde derecho) volvía a estados de ventanas ya cerradas
   (componentes, simulador…) y se veía «la misma pantalla». Cada estado lleva un número; si se avanza, se deshace. */
let n=0,cur=0;
try{const s0=history.state;if(!(s0&&typeof s0.__i=="number"))history.replaceState(Object.assign({},s0||{},{__i:0}),"")}catch(e){}
const oPush=history.pushState.bind(history);
history.pushState=function(s,t,u){n=Math.max(n,cur)+1;cur=n;let s2=s;try{s2=(s&&typeof s=="object")?Object.assign({},s,{__i:cur}):{__v:s,__i:cur}}catch(e){}return oPush(s2,t,u)};
addEventListener("popstate",()=>{let i=0;try{const s=history.state;i=s&&typeof s.__i=="number"?s.__i:0}catch(e){}
 if(i>cur){try{history.back()}catch(e){}return}cur=i},true);
})();

/* ===== v802: cierre en CASCADA también en la barra derecha (espejo de la izquierda, 40 ms entre botones) ===== */
(function(){"use strict";
const st=document.createElement("style");st.textContent=`
html body #navd#navd{transition:transform .34s cubic-bezier(.55,0,.75,.2) .46s,visibility 0s linear .82s!important}
html body #navd#navd.abre{transition:transform .32s cubic-bezier(.16,1,.3,1),visibility 0s!important}
html body #navd#navd>.hki{will-change:transform,opacity;
 transition:opacity .26s ease calc(var(--nvi,0)*40ms),transform .34s cubic-bezier(.55,0,.75,.2) calc(var(--nvi,0)*40ms),filter .26s ease calc(var(--nvi,0)*40ms)!important}
html body #navd#navd:not(.abre)>.hki{opacity:0!important;transform:translate(26px,22px) scale(.86) rotate(3deg)!important;filter:blur(2px)}
html body #navd#navd.abre>.hki{opacity:1;transform:none;filter:none;
 transition:opacity .3s ease calc(var(--nvi,0)*40ms + 90ms),transform .42s cubic-bezier(.16,1,.3,1) calc(var(--nvi,0)*40ms + 90ms),filter .3s ease calc(var(--nvi,0)*40ms + 90ms)!important}
html body #navd#navd.abre>.hki:active{transform:scale(.94)!important;transition-delay:0s!important}
html body #navd#navd::after{content:"";position:absolute;left:0;right:0;top:0;height:0;pointer-events:none;border-radius:inherit;
 background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--tkor,#ff7a1a) 22%,transparent) 70%,transparent);opacity:0}
html body #navd#navd:not(.abre)::after{animation:nvdCasc .42s ease-in forwards}
@keyframes nvdCasc{0%{top:0;height:30%;opacity:.9}100%{top:100%;height:30%;opacity:0}}
@media (prefers-reduced-motion:reduce){html body #navd#navd,html body #navd#navd>.hki{transition-duration:.01s!important;transition-delay:0s!important}
 html body #navd#navd:not(.abre)::after{animation:none}}`;
document.head.appendChild(st);
const num=()=>{const n=document.getElementById("navd");if(!n)return;[...n.children].forEach((b,k)=>{if(b.style.getPropertyValue("--nvi")!==String(k))b.style.setProperty("--nvi",k)})};
num();setInterval(num,500);
})();

/* ===== v1091 / v1092: EFECTO LÁSER al ABRIR las dos barras laterales (pedido 01/12/2026): un láser VERTICAL recorre el BORDE
   exterior de la caja que se despliega (derecho en la barra izquierda, izquierdo en la derecha), de ARRIBA ABAJO, en unos 2 s:
   el haz crece con la punta blanca incandescente y se apaga al llegar abajo. Al cerrar sigue la cascada de siempre. ===== */
(function(){"use strict";
const OR="var(--tkor,#ff7a1a)",PU="var(--tkpu,#9b3dff)";
const st=document.createElement("style");st.textContent=`
html body #nav#nav.abre::after,html body #navd#navd.abre::after{top:12px;bottom:auto;height:0;width:3px;border-radius:3px;z-index:3;opacity:0;
 background:linear-gradient(180deg,${PU},${OR} 88%,#fff);
 box-shadow:0 0 8px 1px color-mix(in srgb,${OR} 80%,transparent),0 0 18px 3px color-mix(in srgb,${PU} 40%,transparent);
 animation:nvLaserV 2s cubic-bezier(.45,0,.55,1) .1s forwards}
html body #nav#nav.abre::after{left:auto;right:1px}
html body #navd#navd.abre::after{left:1px;right:auto}
@keyframes nvLaserV{0%{height:0;opacity:1}90%{height:calc(100% - 24px);opacity:1}100%{height:calc(100% - 24px);opacity:0}}
@media (prefers-reduced-motion:reduce){html body #nav#nav.abre::after,html body #navd#navd.abre::after{animation:none;opacity:0}}`;
document.head.appendChild(st);
})();

/* ===== v1102: TEXTOS de los iconos de las DOS barras laterales más grandes (pedido 01/12/2026) y AJUSTADOS al botón:
   base 11 px (antes 7,8) y, si un rótulo no cabe (ACTUALIZAR, OPERADOR, PUENTES…), se reduce solo lo justo para entrar
   con 3 px de margen a cada lado. ===== */
(function(){"use strict";
const BASE=11,MIN=7,PAD=6;
const st=document.createElement("style");st.textContent=`
html body #nav#nav button{font-size:${BASE}px!important;letter-spacing:-.2px!important}
html body #navd#navd .hki span{font-size:${BASE}px;letter-spacing:-.2px}`;document.head.appendChild(st);
const ancho=el=>{let w=0;el.childNodes.forEach(n=>{if(n.nodeType==3&&n.textContent.trim()){const r=document.createRange();r.selectNode(n);w=Math.max(w,r.getBoundingClientRect().width)}});return w};
function fit(){
 document.querySelectorAll("#nav button").forEach(b=>{const bw=b.clientWidth;if(!bw)return;b.style.removeProperty("font-size");const tw=ancho(b);if(tw>bw-PAD)b.style.setProperty("font-size",Math.max(MIN,BASE*(bw-PAD)/tw).toFixed(2)+"px","important")});
 document.querySelectorAll("#navd .hki").forEach(h=>{const bw=h.clientWidth;if(!bw)return;h.querySelectorAll(":scope>span").forEach(s=>{if(s.querySelector("svg"))return;s.style.removeProperty("font-size");const tw=s.scrollWidth;if(tw>bw-PAD)s.style.setProperty("font-size",Math.max(MIN,BASE*(bw-PAD)/tw).toFixed(2)+"px","important")})})}
let t=0;const pide=()=>{clearTimeout(t);t=setTimeout(fit,60)};
new MutationObserver(pide).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
addEventListener("resize",pide);pide();
})();

/* ===== v1115 (02/12/2026): las DOS BARRAS LATERALES también encima de las capas a pantalla completa (Componentes de campo,
   hoja del Bornero y Check). Estaban por debajo (z-index 40-42 frente a 60-70) y en esas pantallas no salían las pestañas.
   Al pulsar un botón de cualquiera de las dos barras se cierran primero esas capas, para que se vea la pantalla elegida. ===== */
(function(){"use strict";
const st=document.createElement("style");st.textContent=`
html body #navbg#navbg,html body #navdbg#navdbg{z-index:74!important}
html body #nav#nav,html body #navd#navd{z-index:76!important}
html body #navtab#navtab,html body #navdtab#navdtab{z-index:77!important}`;document.head.appendChild(st);
const vis=id=>{const e=document.getElementById(id);return !!e&&e.isConnected&&getComputedStyle(e).display!="none"};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#nav button,#navd button");if(!b)return;
 try{const bo=document.getElementById("borCapa");if(bo)bo.remove()}catch(_){}
 try{if(vis("compCapa")&&typeof window.cierraComp=="function")window.cierraComp()}catch(_){}
 try{if(vis("simCapa")&&typeof window.cierraAnalisis=="function"&&!/abreAnalisis|Check/i.test((b.getAttribute("onclick")||"")+b.textContent))window.cierraAnalisis()}catch(_){}},true);
})();
