/* ===== v1429: tocar el dibujo de una simulación/croquis del agente → PANTALLA COMPLETA con pellizco y arrastre =====
   Al tocar un SVG dentro de una tarjeta del agente (.agsimg simulación de la guía, o .agguia croquis de la OT) se abre
   a pantalla completa: pellizco con dos dedos (1×–8×) en el punto donde pellizcas, arrastre con un dedo, doble toque para
   acercar/alejar, rueda del ratón y ✕ para cerrar. Se muestra un CLON del SVG (zoom vectorial nítido, sin tocar el widget
   vivo; las animaciones CSS siguen). Mismo patrón de gestos que visor-zoom.js. */
(function(){"use strict";
 const ID="agzCapa";
 function cerrar(){const o=document.getElementById(ID);if(o)o.remove()}
 /* fondo real sobre el que va la simulación en la tarjeta (primer ancestro con fondo SÓLIDO, alfa≥0,9):
    así el visor se ve igual que en la tarjeta (capota con texto oscuro sobre claro; brazo/almena sobre var(--card); bordes trae su propio fondo). */
 function bgSolido(el){let n=el;for(let i=0;i<12&&n&&n!==document.documentElement;i++){const c=getComputedStyle(n).backgroundColor||"";const m=c.match(/^rgba?\(([^)]+)\)/i);if(m){const p=m[1].split(",").map(parseFloat);const a=p.length>3?p[3]:1;if(a>=0.9)return c}n=n.parentElement}
  const cv=getComputedStyle(document.documentElement).getPropertyValue("--card").trim();return cv||"#ffffff"}
 window.agSimZoom=function(svg){try{
  if(!svg||svg.tagName.toLowerCase()!=="svg"||document.getElementById(ID))return;
  const clon=svg.cloneNode(true);clon.removeAttribute("width");clon.removeAttribute("height");
  clon.style.width="100%";clon.style.height="auto";clon.style.display="block";clon.style.maxWidth="none";clon.style.maxHeight="none";
  let vbW=0,vbH=0;try{const vb=(svg.getAttribute("viewBox")||"").split(/[ ,]+/).map(Number);if(vb.length===4){vbW=vb[2];vbH=vb[3]}}catch(_){}
  const asp=(vbW&&vbH)?vbW/vbH:((svg.clientWidth&&svg.clientHeight)?svg.clientWidth/svg.clientHeight:1.4);
  const o=document.createElement("div");o.id=ID;
  o.innerHTML='<button type="button" class="agzx" aria-label="Cerrar">✕</button><span class="agzk">Pellizca para ampliar · arrastra para mover · doble toque</span>';
  const wrap=document.createElement("div");wrap.className="agzWrap";wrap.appendChild(clon);wrap.style.background=bgSolido(svg);o.appendChild(wrap);
  document.body.appendChild(o);
  const fit=()=>{const vw=o.clientWidth,vh=o.clientHeight;wrap.style.width=Math.max(120,Math.min(vw*0.98,vh*0.94*asp))+"px"};
  fit();
  let s=1,tx=0,ty=0;const P=new Map();let g=null,t0=0,mov=false;
  const pon=()=>{const W=o.clientWidth,H=o.clientHeight,bw=wrap.offsetWidth*s,bh=wrap.offsetHeight*s,mx=Math.max(0,(bw-W)/2),my=Math.max(0,(bh-H)/2);
   tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty));
   wrap.style.transform=`translate(-50%,-50%) translate(${tx}px,${ty}px) scale(${s})`};
  const est=()=>{const v=[...P.values()];g=v.length>=2?{d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)||1,cx:(v[0].x+v[1].x)/2,cy:(v[0].y+v[1].y)/2,s,tx,ty}:v.length===1?{x:v[0].x,y:v[0].y,tx,ty,s}:null};
  o.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;e.preventDefault();try{o.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1)mov=false;est()});
  o.addEventListener("pointermove",e=>{if(!P.has(e.pointerId)||!g)return;e.preventDefault();P.set(e.pointerId,{x:e.clientX,y:e.clientY});const v=[...P.values()];
   if(v.length>=2){mov=true;const d=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y),ns=Math.max(1,Math.min(8,g.s*d/g.d)),r=o.getBoundingClientRect();
    const ox=g.cx-r.left-r.width/2,oy=g.cy-r.top-r.height/2,cx=(v[0].x+v[1].x)/2,cy=(v[0].y+v[1].y)/2;
    tx=ox-(ox-g.tx)*ns/g.s+(cx-g.cx);ty=oy-(oy-g.ty)*ns/g.s+(cy-g.cy);s=ns;pon()}
   else{const dx=v[0].x-g.x,dy=v[0].y-g.y;if(Math.abs(dx)+Math.abs(dy)>8)mov=true;if(s>1.02){tx=g.tx+dx;ty=g.ty+dy;pon()}}});
  const finp=e=>{if(!P.has(e.pointerId))return;const p=P.get(e.pointerId);P.delete(e.pointerId);
   if(P.size===0&&!mov){const t=Date.now();
    if(t-t0<320){const r=o.getBoundingClientRect();if(s>1.02){s=1;tx=ty=0}else{s=2.5;tx=-(p.x-r.left-r.width/2)*1.5;ty=-(p.y-r.top-r.height/2)*1.5}pon();t0=0}
    else{t0=t;if(s<=1.02&&!e.target.closest(".agzWrap")&&!e.target.closest("button"))cerrar()}}
   est()};
  o.addEventListener("pointerup",finp);o.addEventListener("pointercancel",finp);
  o.addEventListener("wheel",e=>{e.preventDefault();s=Math.max(1,Math.min(8,s*(e.deltaY<0?1.15:1/1.15)));pon()},{passive:false});
  o.querySelector(".agzx").onclick=e=>{e.stopPropagation();cerrar()};
  window.addEventListener("resize",()=>{if(document.getElementById(ID)){fit();pon()}});
  pon();
 }catch(_){cerrar()}};
 /* Escape cierra */
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById(ID))cerrar()});
 /* delegación: tocar un SVG de una simulación/croquis del agente abre el visor */
 document.addEventListener("click",e=>{try{const host=e.target.closest(".agsimg,.agguia");if(!host)return;const svg=e.target.closest("svg");if(!svg)return;if(e.target.closest("button,input,select,label,a,textarea"))return;e.preventDefault();window.agSimZoom(svg)}catch(_){}},true);
 const st=document.createElement("style");st.textContent="#agzCapa{position:fixed;inset:0;z-index:100050;background:rgba(6,8,12,.96);touch-action:none;overflow:hidden;user-select:none;-webkit-user-select:none}#agzCapa .agzWrap{position:absolute;left:50%;top:50%;transform-origin:center center;transform:translate(-50%,-50%);will-change:transform;box-sizing:border-box;padding:10px;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.5)}#agzCapa .agzWrap svg{width:100%;height:auto;display:block}#agzCapa .agzx{position:fixed;top:10px;right:12px;z-index:2;width:44px;height:44px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;font-size:20px;line-height:1;cursor:pointer}#agzCapa .agzk{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2;color:#dfe6f2;font-size:12.5px;background:rgba(0,0,0,.45);padding:5px 12px;border-radius:999px;text-align:center}.agsimg svg,.agguia svg{cursor:zoom-in}";document.head.appendChild(st);
})();
