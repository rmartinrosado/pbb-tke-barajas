/* ===== v976: SIN «ARRASTRE A LA DERECHA» EN EL IPHONE (29/11/2026) =====
   Al deslizar el dedo desde el borde izquierdo, el iPhone hacía el gesto de «volver atrás» del navegador: toda la pantalla
   (por ejemplo el Simulador CHECK) se iba hacia la derecha y dejaba ver el Panel de control detrás. La PWA ya tiene su flecha
   de volver, así que se anula ese gesto: un toque que empieza pegado a los bordes (22 px) no arrastra la página, salvo que
   sea sobre un botón, enlace o caja (siguen funcionando). Además no se permite el rebote lateral de la página. ===== */
(function(){"use strict";
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const css=document.createElement("style");css.textContent="html,body{overscroll-behavior-x:none}";(document.head||document.documentElement).appendChild(css);
if(!ios)return;const B=22;
document.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const x=e.touches[0].clientX,w=window.innerWidth;if(x>B&&x<w-B)return;
 const el=e.target;if(el&&el.closest&&el.closest("button,a,input,select,textarea,label,summary,[role=button],[onclick],.chip"))return;
 e.preventDefault()},{passive:false,capture:true});
})();
