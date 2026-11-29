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
html body #nav button.nvz1,html body #navd button.nvz1{transform:scale(1.14)!important;position:relative;z-index:3;box-shadow:0 8px 20px -8px #000c,0 0 0 2px var(--tkor,#ff7a1a)!important}
html body #nav button.nvz2,html body #navd button.nvz2{transform:scale(1.06)!important;position:relative;z-index:2}
@media (prefers-reduced-motion:reduce){html body #nav button,html body #navd button{transition:none}}`;
document.head.appendChild(st);
/* v994: VIBRACIÓN al pasar de un icono a otro. Android: navigator.vibrate. iPhone (Safari no tiene vibrate): pulsar por código un
   interruptor nativo oculto (<input type="checkbox" switch>, iOS 17.4+) produce el toque háptico del sistema */
let HL=null;const haptico=()=>{try{if(navigator.vibrate&&navigator.vibrate(12))return}catch(e){}
 try{if(!HL){HL=document.createElement("label");HL.setAttribute("aria-hidden","true");HL.style.cssText="position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";
   HL.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.appendChild(HL);HL.addEventListener("click",e=>e.stopPropagation())}HL.click()}catch(e){}};
const abierta=n=>!!n&&n.classList.contains("abre");
const barra=t=>{const n=t&&t.closest&&t.closest("#nav,#navd");return n&&abierta(n)?n:null};
let N=null,x0=0,y0=0,mov=false,act=null,raf=0,dy=0;
const botones=n=>[...n.querySelectorAll("button")].filter(b=>b.offsetParent);
function limpia(){if(N)N.querySelectorAll(".nvz1,.nvz2").forEach(b=>b.classList.remove("nvz1","nvz2"))}
function marca(b){if(b===act)return;act=b;limpia();if(!b)return;const L=botones(N),k=L.indexOf(b);b.classList.add("nvz1");
 [L[k-1],L[k+1]].forEach(v=>{if(v)v.classList.add("nvz2")});haptico();}
function bajo(x,y){const e=document.elementFromPoint(x,y);const b=e&&e.closest&&e.closest("button");return b&&N&&N.contains(b)?b:null}
function auto(){raf=0;if(!N||!dy)return;N.scrollTop+=dy;raf=requestAnimationFrame(auto)}
document.addEventListener("touchstart",e=>{if(e.touches.length!==1){N=null;return}const n=barra(e.target);if(!n){N=null;return}
 N=n;const t=e.touches[0];x0=t.clientX;y0=t.clientY;mov=false;act=null;marca(bajo(x0,y0))},{passive:true,capture:true});
document.addEventListener("touchmove",e=>{if(!N)return;const t=e.touches[0];if(!t)return;
 if(!mov&&Math.hypot(t.clientX-x0,t.clientY-y0)<8)return;mov=true;
 if(e.cancelable)e.preventDefault();
 const r=N.getBoundingClientRect();const dentro=t.clientX>=r.left-30&&t.clientX<=r.right+30&&t.clientY>=r.top&&t.clientY<=r.bottom;
 marca(dentro?bajo(Math.min(Math.max(t.clientX,r.left+r.width/2-20),r.left+r.width/2+20),t.clientY):null);
 const z=40;dy=N.scrollHeight>N.clientHeight+4?(t.clientY<r.top+z?-6:t.clientY>r.bottom-z?6:0):0;if(dy&&!raf)raf=requestAnimationFrame(auto)},{passive:false,capture:true});
function fin(e,pulsa){if(!N)return;const b=act;dy=0;
 if(mov&&pulsa&&b){if(e.cancelable)e.preventDefault();setTimeout(()=>{limpia();b.click()},90)}else setTimeout(limpia,mov?0:160);
 N=null;act=null;mov=false}
document.addEventListener("touchend",e=>fin(e,true),{passive:false,capture:true});
document.addEventListener("touchcancel",e=>fin(e,false),{passive:true,capture:true});
})();
