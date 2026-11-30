/* ===== v952: GIRAR EL MÓVIL sin descolocar la app (26/11/2026) =====
   Al pasar a horizontal y volver a vertical:
   · la cabecera quedaba medio escondida arriba (el iPhone deja la pantalla desplazada tras el giro) → se recoloca la vista y se
     vuelve a medir la altura de la cabecera (--hkh), de la que dependen el Panel fijo y las hojas;
   · los botones flotantes («+» y flecha atrás) se quedaban pegados a un lado → se recolocan en proporción al nuevo ancho y alto,
     dentro de la pantalla. ===== */
(function(){"use strict";
let W=innerWidth,H=innerHeight;const FL=["fab","fabb"];
const cab=()=>{const h=document.querySelector("header");if(h)document.documentElement.style.setProperty("--hkh",Math.round(h.getBoundingClientRect().height)+"px")};
const vista=()=>{try{const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return; /* v961: con el teclado abierto no se recoloca la vista */
 const vv=window.visualViewport,h=document.querySelector("header");const r=h&&h.getBoundingClientRect();
 if((vv&&Math.abs(vv.offsetTop)>1)||(r&&r.top<-1&&getComputedStyle(h).position!="static")){window.scrollTo(0,window.scrollY);if(vv&&Math.abs(vv.offsetTop)>1)window.scrollTo(0,0)}}catch(_){}};
const flot=(w0,h0)=>{const w=innerWidth,h=innerHeight,S=58,MG=10;FL.forEach(id=>{const el=document.getElementById(id);if(!el)return;
 const x=parseFloat(el.style.left),y=parseFloat(el.style.top);if(!isFinite(x)||!isFinite(y))return;
 const nx=Math.max(MG,Math.min(w-S-MG,Math.round(x*w/w0))),ny=Math.max(MG+40,Math.min(h-S-MG-70,Math.round(y*h/h0)));el.style.left=nx+"px";el.style.top=ny+"px"})};
const gira=()=>{if(performance.now()<4000){W=innerWidth;H=innerHeight;cab();return}/* v983: al arrancar el iPhone ajusta el tamaño: no se recoloca nada (evita el destello) */{const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&Math.abs(innerWidth-W)<60)return}const w0=W,h0=H;const w=innerWidth,h=innerHeight;if(Math.abs(w-w0)<60&&Math.abs(h-h0)<120)return;W=w;H=h;
 setTimeout(()=>{flot(w0,h0)},40);[60,200,380].forEach(t=>setTimeout(()=>{cab();vista();try{dispatchEvent(new Event("scroll"))}catch(_){}},t))};
/* v973: al volver a vertical el iPhone podía quedarse con zoom o desplazado a un lado (la PWA descentrada y la letra más grande):
   se fuerza a releer el viewport (escala 1) y se quita cualquier desplazamiento horizontal */
const recentra=()=>{try{const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
 if(Math.abs(innerWidth-(recentra.w||0))<60){recentra.w=innerWidth;return}recentra.w=innerWidth;
 /* v983: el «reinicio» del viewport rehacía toda la pantalla (destello al abrir la PWA, cuando el iPhone ajusta el ancho al arrancar):
    ahora solo se hace si de verdad ha quedado ampliada y nunca en los primeros segundos */
 const vv=window.visualViewport,m=document.querySelector('meta[name="viewport"]');
 if(m&&vv&&Math.abs((vv.scale||1)-1)>0.02&&performance.now()>4000){const c=m.content;m.content=c.replace(/initial-scale=[\d.]+/,"initial-scale=1.0001");setTimeout(()=>{m.content=c},60)}
 if(window.scrollX)window.scrollTo(0,window.scrollY);document.documentElement.scrollLeft=0;document.body.scrollLeft=0;
 document.querySelectorAll("#app,#scr,.wrap").forEach(e=>{if(e.scrollLeft)e.scrollLeft=0})}catch(_){}};
recentra.w=innerWidth;addEventListener("resize",()=>{gira();if(performance.now()<4000){recentra.w=innerWidth;return}clearTimeout(recentra.t);recentra.t=setTimeout(recentra,200)});addEventListener("orientationchange",()=>setTimeout(recentra,220));addEventListener("orientationchange",()=>setTimeout(gira,120));

/* ===== v1065: GIRO SIN TEMBLOR (v1066: más corto, ~0,45 s; los recolocados se hacen a los 60, 200 y 380 ms, antes de destapar) =====
   Al rotar, el iPhone lanza varios cambios de tamaño seguidos y la app recoloca cabecera, Panel fijo y botones en varios pasos
   (120, 400, 900 ms): el Panel de control temblaba. Ahora, mientras dura el giro, una capa del color del fondo tapa la pantalla,
   sin transiciones ni animaciones, y se retira con un fundido cuando todo está recolocado y quieto. */
const st=document.createElement("style");st.textContent=`#giroc{position:fixed;inset:-50px;z-index:2147482000;background:#0e1014;pointer-events:none;opacity:0;transition:opacity .15s ease}
html.lt #giroc{background:#eef0f3}html.girando #giroc{opacity:1;transition:none}
html.girando *,html.girando *::before,html.girando *::after{transition:none!important;animation-play-state:paused!important}`;document.head.appendChild(st);
let gW=innerWidth,gT0=0,gTm=null;
const tapa=()=>{let c=document.getElementById("giroc");if(!c&&document.body){c=document.createElement("div");c.id="giroc";c.setAttribute("aria-hidden","true");document.body.appendChild(c)}
 document.documentElement.classList.add("girando");gT0=performance.now();clearTimeout(gTm);gTm=setTimeout(destapa,480)};
const destapa=()=>{const q=performance.now()-gT0;if(q<430){clearTimeout(gTm);gTm=setTimeout(destapa,430-q);return}
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove("girando")))};
const mira=()=>{if(performance.now()<4000){gW=innerWidth;return}const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
 if(Math.abs(innerWidth-gW)<60){if(document.documentElement.classList.contains("girando")){clearTimeout(gTm);gTm=setTimeout(destapa,160)}return}gW=innerWidth;tapa()};
addEventListener("orientationchange",()=>{if(performance.now()>4000){gW=-999;tapa()}});addEventListener("resize",mira);
try{screen.orientation&&screen.orientation.addEventListener("change",()=>{if(performance.now()>4000)tapa()})}catch(_){}
})();
