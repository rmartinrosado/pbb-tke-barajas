/* ===== v993: BARRAS LATERALES · deslizar el dedo por los botones =====
   Con la barra izquierda (#nav) o la derecha (#navd) abierta se puede arrastrar el dedo por la columna de botones:
   el botón numerado que queda bajo el dedo se amplía un poco (y sus vecinos algo menos, efecto lupa).
   Al levantar el dedo sobre un botón tras deslizar, se pulsa ese botón; si el dedo sale de la barra, no se pulsa nada.
   Un toque normal sigue funcionando igual. Si la barra tiene más botones de los que caben, al acercar el dedo
   al borde de arriba o de abajo se desplaza sola. ===== */
(function(){"use strict";
const st=document.createElement("style");st.textContent=`
html body #nav button,html body #navd button{transition:transform .12s ease-out,box-shadow .12s;will-change:transform}
html body #nav button{transform-origin:28% 50%}html body #navd button{transform-origin:72% 50%}
html body #nav button.nvz1,html body #navd button.nvz1{transform:scale(1.2)!important;position:relative;z-index:3;box-shadow:0 8px 20px -8px #000c,0 0 0 2px var(--tkor,#ff7a1a),0 0 18px 2px color-mix(in srgb,var(--tkor,#ff7a1a) 55%,transparent)!important;animation:nvzP .18s ease-out}
@keyframes nvzP{0%{transform:scale(1.06)}60%{transform:scale(1.26)}100%{transform:scale(1.2)}}
html body #nav button.nvz2,html body #navd button.nvz2{transform:scale(1.08)!important;position:relative;z-index:2}
@media (prefers-reduced-motion:reduce){html body #nav button,html body #navd button{transition:none}}`;
document.head.appendChild(st);
/* v994: VIBRACIÓN al pasar de un icono a otro. Android: navigator.vibrate. iPhone (Safari no tiene vibrate): pulsar por código un
   interruptor nativo oculto (<input type="checkbox" switch>, iOS 17.4+) produce el toque háptico del sistema */
let HL=null;const haptico=()=>{try{if(navigator.vibrate&&navigator.vibrate(12))return}catch(e){}
 try{if(!HL){HL=document.createElement("label");HL.setAttribute("aria-hidden","true");HL.style.cssText="position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";
   HL.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.appendChild(HL);HL.addEventListener("click",e=>e.stopPropagation())}HL.click()}catch(e){}};
/* v1005: «clic» corto de sonido en cada icono (como el teclado del iPhone). Safari solo deja el toque háptico en un toque, no
   mientras se arrastra el dedo, así que el clic es lo que se percibe al deslizar. Respeta el modo silencio del iPhone. */
let AC=null;const audioOn=()=>{try{if(navigator.audioSession)navigator.audioSession.type="ambient"}catch(e){}
 try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=="running")AC.resume()}catch(e){}};
const clic=()=>{try{if(!AC||AC.state!=="running")return;const t0=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
 o.type="square";o.frequency.setValueAtTime(2200,t0);o.frequency.exponentialRampToValueAtTime(900,t0+.012);
 g.gain.setValueAtTime(.12,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.022);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+.025)}catch(e){}};
const abierta=n=>!!n&&n.classList.contains("abre");
const barra=t=>{const n=t&&t.closest&&t.closest("#nav,#navd");return n&&abierta(n)?n:null};
let N=null,x0=0,y0=0,mov=false,act=null,raf=0,dy=0;
const botones=n=>[...n.querySelectorAll("button")].filter(b=>b.offsetParent);
function limpia(){if(N)N.querySelectorAll(".nvz1,.nvz2").forEach(b=>b.classList.remove("nvz1","nvz2"))}
function marca(b){if(b===act)return;act=b;limpia();if(!b)return;const L=botones(N),k=L.indexOf(b);b.classList.add("nvz1");
 [L[k-1],L[k+1]].forEach(v=>{if(v)v.classList.add("nvz2")});clic();haptico();}
function bajo(x,y){const e=document.elementFromPoint(x,y);const b=e&&e.closest&&e.closest("button");return b&&N&&N.contains(b)?b:null}
function auto(){raf=0;if(!N||!dy)return;N.scrollTop+=dy;raf=requestAnimationFrame(auto)}
/* v1369: los listeners que pueden anular el desplazamiento (touchmove/touchend no pasivos) solo se registran
   mientras dura un arrastre sobre la barra abierta. Antes estaban siempre en document y frenaban cada toque y cada
   desplazamiento de la app (cajas, chat del agente…) hasta que el JavaScript respondía. */
const MV=e=>{if(!N)return;const t=e.touches[0];if(!t)return;
 if(!mov&&Math.hypot(t.clientX-x0,t.clientY-y0)<8)return;mov=true;
 if(e.cancelable)e.preventDefault();
 const r=N.getBoundingClientRect();const dentro=t.clientX>=r.left-30&&t.clientX<=r.right+30&&t.clientY>=r.top&&t.clientY<=r.bottom;
 marca(dentro?bajo(Math.min(Math.max(t.clientX,r.left+r.width/2-20),r.left+r.width/2+20),t.clientY):null);
 const z=40;dy=N.scrollHeight>N.clientHeight+4?(t.clientY<r.top+z?-6:t.clientY>r.bottom-z?6:0):0;if(dy&&!raf)raf=requestAnimationFrame(auto)};
const FIN=e=>fin(e,true),CAN=e=>fin(e,false);
function engancha(){document.addEventListener("touchmove",MV,{passive:false,capture:true});
 document.addEventListener("touchend",FIN,{passive:false,capture:true});document.addEventListener("touchcancel",CAN,{passive:true,capture:true})}
function suelta(){document.removeEventListener("touchmove",MV,{capture:true});
 document.removeEventListener("touchend",FIN,{capture:true});document.removeEventListener("touchcancel",CAN,{capture:true})}
document.addEventListener("touchstart",e=>{if(e.touches.length!==1){N=null;suelta();return}const n=barra(e.target);if(!n){N=null;return}
 N=n;engancha();audioOn();const t=e.touches[0];x0=t.clientX;y0=t.clientY;mov=false;act=null;marca(bajo(x0,y0))},{passive:true,capture:true});
function fin(e,pulsa){if(!N){suelta();return}const b=act;dy=0;
 if(mov&&pulsa&&b){if(e.cancelable)e.preventDefault();haptico();setTimeout(()=>{limpia();b.click()},90)}else setTimeout(limpia,mov?0:160);
 N=null;act=null;mov=false;suelta()}
})();
