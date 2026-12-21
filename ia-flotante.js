/* ===== v1304 (16/12/2026): BOTÓN FLOTANTE DE LA IA (Claude + Gemini), como el acceso a la IA de WhatsApp =====
   · Sale del Panel de control la caja «Claude · Gemini» (Seguimiento ocupa su sitio) y pasa a un botón redondo flotante,
     abajo a la derecha, con los dos logotipos (Claude y Gemini).
   · Siempre apunta a la OT ACTUAL: la de la guía de campo abierta, la OT del chat del agente o la última ficha de OT que has
     tocado (si sigue abierta); si solo hay una OT abierta, esa. Debajo del botón sale su posición (p. ej. «586»).
     Al tocarlo abre la Resolución IA (Claude o Gemini) de esa OT; en la misma hoja eliges cualquier otra OT ABIERTA.
   · El globo naranja dice cuántas OT abiertas hay. Sin OT abiertas el botón sale apagado y avisa.
   · Se oculta con el agente abierto, con una hoja o ventana encima y en el acceso. ===== */
(function(){"use strict";
const GEM='<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="iafG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".45" stop-color="#9b72cb"/><stop offset=".75" stop-color="#d96570"/><stop offset="1" stop-color="#f2a93b"/></linearGradient></defs><path fill="url(#iafG)" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>';
const st=document.createElement("style");st.textContent=`
/* v1390: Claude/Gemini (p230-7) se oculta; Seguimiento queda en UNA columna (antes ocupaba dos) porque ahora el centro
   lo ocupa la caja Preventivo */
html body #app#app #pfix#pfix.p230 .p230-7.cl232,html body #app#app#app.p230 .p230-7.cl232,html body #app .p230 button.cl232{display:none!important}
html body #app#app #pfix#pfix.p230:not(#x1):not(#x2) .p230-4.p230-4.dstar,html body #app#app#app.p230:not(#x1):not(#x2) .p230-4.p230-4.dstar{grid-column:1!important}
#iafab.iadrag{transition:none!important;transform:scale(1.08);box-shadow:0 10px 26px #0008!important;opacity:.95}
#iafab{position:fixed;right:12px;bottom:calc(250px + env(safe-area-inset-bottom,0px));z-index:2147481900;width:60px;height:60px;border-radius:50%;border:0;padding:0;
 background:#fff;box-shadow:0 6px 18px #0006,0 0 0 2.5px transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;
 -webkit-tap-highlight-color:transparent;transition:transform .12s,opacity .2s;isolation:isolate}
#iafab::before{content:"";position:absolute;inset:-3px;border-radius:50%;z-index:-1;background:conic-gradient(#d97757,#4285f4,#9b72cb,#d96570,#f2a93b,#d97757);animation:iafg 6s linear infinite}
#iafab::after{content:"";position:absolute;inset:0;border-radius:50%;background:#fff;z-index:-1}
@keyframes iafg{to{transform:rotate(360deg)}}
#iafab:active{transform:scale(.92)}
#iafab .iacl{width:30px;height:30px;object-fit:contain;position:absolute;left:5px;top:6px;border-radius:7px}
#iafab .iagm{width:24px;height:24px;position:absolute;right:8px;bottom:9px}#iafab .iagm svg{width:100%;height:100%}
#iafab .iabd{position:absolute;top:-5px;right:-5px;min-width:20px;height:20px;border-radius:10px;background:#ff7a1a;color:#fff;font:800 11px/20px system-ui,sans-serif;text-align:center;padding:0 5px;box-shadow:0 0 0 2px #fff}
#iafab .iaot{position:absolute;bottom:-17px;left:50%;transform:translateX(-50%);white-space:nowrap;font:800 10.5px/1 system-ui,sans-serif;color:#fff;background:#7b1fa2;border-radius:8px;padding:3px 6px;box-shadow:0 2px 6px #0005}
#iafab.off{opacity:.55}#iafab.off::before{animation:none;background:#9ca3af}
#iafab.oc{opacity:0;pointer-events:none}
html.pbbAgOpen #iafab,html.exOn #iafab,html.cnZon #iafab,html.lgAvOn #iafab{opacity:0!important;pointer-events:none!important}`;
document.head.appendChild(st);
const b=document.createElement("button");b.id="iafab";b.type="button";b.setAttribute("aria-label","IA · Resolución con Claude o Gemini de la OT actual");
b.innerHTML=`<img class="iacl" src="claude-logo.png" alt="Claude"><span class="iagm">${GEM}</span><span class="iabd"></span><span class="iaot"></span>`;
document.body.appendChild(b);
/* OT actual */
let ultOT=null,ultT=0;
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest(".card.ot[data-oid]");if(c){ultOT=c.getAttribute("data-oid");ultT=Date.now()}},true);
const abiertas=()=>{try{return (typeof inc!="undefined"?inc:[]).filter(i=>i&&i.estado=="abierta")}catch(_){return[]}};
function actual(){const A=abiertas();const ok=id=>id!=null&&A.find(i=>String(i.id)===String(id));
 try{if(typeof view!="undefined"&&view=="tec"&&typeof gOT!="undefined"&&ok(gOT))return ok(gOT)}catch(_){}
 try{if(window.__agCaseOT&&ok(window.__agCaseOT))return ok(window.__agCaseOT)}catch(_){}
 if(ultOT&&Date.now()-ultT<20*60000&&ok(ultOT))return ok(ultOT);
 return A.length==1?A[0]:null}
function pinta(){try{const A=abiertas(),o=actual();
 b.querySelector(".iabd").textContent=A.length||"";b.querySelector(".iabd").style.display=A.length?"":"none";
 const t=b.querySelector(".iaot");t.textContent=o?("OT "+(o.pos||"")):(A.length>1?"Elegir OT":"");t.style.display=t.textContent?"":"none";
 b.classList.toggle("off",!A.length);
 /* v1317: en el Panel de control (Inicio) el botón IA no sale; se activa al entrar en Seguimiento y en el resto de pantallas */
 const tapa=!!((typeof view!="undefined"&&view=="dash")||document.getElementById("login")||document.getElementById("splash")||document.getElementById("fidlk")||document.querySelector("#sheet[style*=flex]")||(typeof user=="undefined"||!user));
 b.classList.toggle("oc",tapa)}catch(_){}}
setInterval(pinta,700);pinta();
/* v1310: el botón se arrastra por la pantalla. Al soltar se pega al borde izquierdo o derecho más cercano
   y la posición se guarda en el móvil (localStorage «iafabPos»). Un toque sin arrastrar abre la IA como siempre. */
const KP="iafabPos",M=12;let arr=null,movido=false,sueltoT=0;
const sa=()=>{try{return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sab"))||0}catch(_){return 0}};
function coloca(lado,y){const W=innerWidth,H=innerHeight,w=b.offsetWidth||60,h=b.offsetHeight||60;
 const yy=Math.max(70,Math.min(H-h-30,y));
 b.style.setProperty("top",yy+"px","important");b.style.setProperty("bottom","auto","important");
 if(lado=="i"){b.style.setProperty("left",M+"px","important");b.style.setProperty("right","auto","important")}
 else{b.style.setProperty("right",M+"px","important");b.style.setProperty("left","auto","important")}}
function restaura(){try{const p=JSON.parse(localStorage.getItem(KP)||"null");if(p&&p.f>=0)coloca(p.l,p.f*innerHeight)}catch(_){}}
restaura();addEventListener("resize",restaura);addEventListener("orientationchange",()=>setTimeout(restaura,300));
b.style.touchAction="none";
b.addEventListener("pointerdown",e=>{if(e.button>0)return;const r=b.getBoundingClientRect();arr={x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId};movido=false},{passive:true});
/* v1320: se escucha en toda la ventana (un dedo rápido salía del botón antes de capturarlo y no se movía) */
addEventListener("pointermove",e=>{if(!arr||e.pointerId!==arr.id)return;
 if(!movido&&Math.hypot(e.clientX-arr.x,e.clientY-arr.y)<8)return;
 if(!movido){movido=true;b.classList.add("iadrag");try{b.setPointerCapture(e.pointerId)}catch(_){}}
 const w=b.offsetWidth,h=b.offsetHeight;
 const x=Math.max(0,Math.min(innerWidth-w,e.clientX-arr.dx)),y=Math.max(0,Math.min(innerHeight-h,e.clientY-arr.dy));
 b.style.setProperty("left",x+"px","important");b.style.setProperty("right","auto","important");
 b.style.setProperty("top",y+"px","important");b.style.setProperty("bottom","auto","important")});
const suelta=e=>{if(!arr)return;const fue=movido;arr=null;b.classList.remove("iadrag");if(!fue)return;
 sueltoT=Date.now();const r=b.getBoundingClientRect();const l=(r.left+r.width/2)<innerWidth/2?"i":"d";
 coloca(l,r.top);try{localStorage.setItem(KP,JSON.stringify({l,f:+(b.getBoundingClientRect().top/innerHeight).toFixed(4)}))}catch(_){}};
addEventListener("pointerup",suelta,true);addEventListener("pointercancel",suelta,true);
b.addEventListener("click",e=>{if(Date.now()-sueltoT<400){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return}},true);
/* v1320: el clic que sigue a un arrastre no llega a ningún sitio (antes caía en el fondo y el «toque en zona vacía → Inicio» saltaba al Panel) */
document.addEventListener("click",e=>{if(Date.now()-sueltoT<400&&!b.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);
b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();const A=abiertas();
 if(!A.length){try{msg("No hay OT abiertas para la IA")}catch(_){}return}
 const o=actual();try{resTec(o?o.id:A[0].id)}catch(err){console.warn("iafab",err)}});
})();
