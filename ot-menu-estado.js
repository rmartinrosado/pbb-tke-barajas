/* ===== v1278 (14/12/2026): MENÚ DESPLEGABLE EN EL BOTÓN DE ESTADO DE LA FICHA DE OT =====
   En una OT abierta, la caja de estado «ABIERTA ▾» despliega EDITAR OT (azul claro), CERRAR (naranja) y ELIMINAR OT (rojo),
   con los mismos colores que tenían los botones. Los botones sueltos (CERRAR bajo el estado y la fila EDITAR OT · ELIMINAR OT)
   dejan de verse en la ficha. Cada opción hace lo mismo que su botón: editar(id), resolver(id) (Cierre CGA con su supervisor)
   y borrar(id). «S/CONDICIONES» sigue reanudando la OT al tocarla; las OT cerradas siguen con ABRIR / ELIMINAR. ===== */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const OT=id=>{try{return (inc||[]).find(x=>String(x.id)===String(id))}catch(_){return null}};
const puede=()=>{try{return !!(admin||tecnico)}catch(_){return false}};
const PILL='#app .card.ot.otmenu .row span.ab:not(.esptag)';
function marca(){document.querySelectorAll("#app .card.ot[data-oid]").forEach(c=>{const o=OT(c.dataset.oid);
 const on=!!(o&&o.estado=="abierta"&&!o.espera&&puede());if(c.classList.contains("otmenu")!==on)c.classList.toggle("otmenu",on)})}
let pop=null,popId=null;
function cierra(){if(pop){pop.remove();pop=null;popId=null}document.querySelectorAll(".otmab").forEach(x=>x.classList.remove("otmab"))}
function abre(pill,id){cierra();const o=OT(id);if(!o)return;
 pop=document.createElement("div");pop.id="otMenuPop";popId=id;pop.setAttribute("role","menu");
 pop.innerHTML=`<button type="button" role="menuitem" class="ome" data-a="e">EDITAR OT</button><button type="button" role="menuitem" class="omc" data-a="c">CERRAR</button><button type="button" role="menuitem" class="omd" data-a="d">ELIMINAR OT</button>`;
 document.body.appendChild(pop);pill.classList.add("otmab");
 const r=pill.getBoundingClientRect(),w=Math.max(170,r.width+40);pop.style.width=w+"px";
 let x=Math.min(window.innerWidth-w-8,r.right-w);x=Math.max(8,x);let y=r.bottom+6;
 const h=pop.offsetHeight;if(y+h>window.innerHeight-8)y=Math.max(8,r.top-h-6);
 pop.style.left=x+"px";pop.style.top=y+"px";
 pop.addEventListener("click",e=>{const b=e.target.closest("button[data-a]");if(!b)return;e.stopPropagation();const a=b.dataset.a,k=popId;cierra();
  try{if(a=="e")editar(k);else if(a=="c")resolver(k);else if(a=="d")borrar(k)}catch(x){console.warn("menú OT",x)}});
 try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}}
document.addEventListener("click",e=>{
 if(pop&&!e.target.closest("#otMenuPop")){const p=e.target.closest&&e.target.closest(PILL);cierra();if(p){e.stopPropagation();e.preventDefault();return}}
 const p=e.target.closest&&e.target.closest(PILL);if(!p||e.target.closest(".otacc"))return;
 const c=p.closest(".card.ot[data-oid]");if(!c)return;e.stopPropagation();e.preventDefault();abre(p,c.dataset.oid)},true);
window.addEventListener("scroll",()=>{if(pop)cierra()},{passive:true,capture:true});
window.addEventListener("resize",cierra);
let t=0;const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{marca();if(pop&&popId&&!OT(popId))cierra()},60)});
const ini=()=>{const a=document.getElementById("app");if(!a)return setTimeout(ini,300);mo.observe(a,{childList:true,subtree:true});marca()};ini();
const st=document.createElement("style");st.textContent=`
${PILL}{cursor:pointer;-webkit-tap-highlight-color:transparent}
${PILL}::after{content:" ▾";font-size:.85em}
${PILL}.otmab::after{content:" ▴"}
html body #app#app .card.ot.otmenu .otacc .otcerr{display:none!important}
html body #app#app .card.ot.otmenu .obd>.otcol>button.gedit,html body #app#app .card.ot.otmenu .obd>.otcol>button.gotdel{display:none!important}
html body #app#app .card.ot.otmenu .obd>.otcol:not(:has(>:not(.gedit):not(.gotdel))){display:none!important}
#otMenuPop{position:fixed;z-index:70;display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:14px;background:#1d1f27;border:1px solid #ffffff2a;box-shadow:0 10px 30px #000a;animation:otmIn .14s ease-out}
html.lt #otMenuPop{background:#fff;border-color:#0002;box-shadow:0 10px 30px #0004}
@keyframes otmIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
#otMenuPop button{width:100%;margin:0;min-height:0;height:auto;padding:10px 12px;border-radius:999px;border:1.5px solid transparent;font:800 14px/1.15 system-ui,-apple-system,sans-serif;letter-spacing:.5px;white-space:nowrap;box-shadow:none}
#otMenuPop .ome{background:#7cc4fa;border-color:#4ba8f0;color:#0b2a44}
#otMenuPop .omc{background:#f97316;border-color:#fb923c;color:#fff}
#otMenuPop .omd{background:#c62828;border-color:#ef4444;color:#fff}
#otMenuPop button:active{transform:scale(.97);filter:brightness(.92)}`;
document.head.appendChild(st);
})();
