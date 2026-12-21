/* ===== v1307 · Rótulo luminoso en la caja «Seguimiento» del Panel de control =====
   Las posiciones con OT abiertas pasan de derecha a izquierda, una detrás de otra, como un rótulo de LED.
   Abiertas = estado distinto de «cerrada» y sin «espera de condiciones» (igual que el contador OT ABIERTAS).
   Misma posición con varias OT: sale una vez con «×N». Sin OT abiertas: «SIN OT ABIERTAS» fijo y apagado.
   La velocidad es constante (≈38 px/s): con más posiciones, la vuelta dura más. ===== */
(function(){
  const st=document.createElement("style");
  st.textContent=`
html body .dstar.segconrot{position:relative!important;flex-direction:column!important;align-items:stretch!important;justify-content:center!important;padding:9px 12px 9px 50px!important}
html body .dstar.segconrot>span:first-child{position:absolute!important;left:12px;top:50%;transform:translateY(-50%);margin:0!important}
html body .dstar.segconrot .t285{display:none!important}
html body #app #pfix.p230 .p230g>button.btn.dstar .t285,html body #app#app.p230 .p230g>button.btn.dstar .t285{display:none!important}
html body .dstar .segrot{animation:none!important;transform:none!important;position:absolute;left:50px;right:14px;top:50%;bottom:auto;margin-top:-10px;display:block;height:20px;overflow:hidden;border-radius:5px;
 background:#0b0703;border:1px solid #3a2208;box-shadow:inset 0 0 8px #000,0 0 6px rgba(255,140,0,.18)}
.dstar .segrot::after{content:"";position:absolute;inset:0;pointer-events:none;
 background:radial-gradient(circle,transparent 45%,rgba(0,0,0,.32) 62%) 0 0/3px 3px}
html body .dstar .segrot i{position:absolute;left:0;top:0;white-space:nowrap;font:800 13px/20px ui-monospace,"SF Mono",Menlo,Consolas,monospace;
 font-style:normal;letter-spacing:1.5px;color:#ffb020;text-shadow:0 0 3px #ff9a00,0 0 8px rgba(255,120,0,.75),0 0 14px rgba(255,90,0,.45);
 will-change:transform;animation:segrotM var(--segd,10s) linear infinite}
.dstar .segrot i b{color:#ff5a3c;text-shadow:0 0 3px #ff3b1f,0 0 9px rgba(255,50,20,.7);font-weight:900}
.dstar .segrot i em{font-style:normal;color:#7a4a10;text-shadow:none;margin:0 10px}
html body .dstar .segrot.vac i{animation:none;position:static;display:block;text-align:center;color:#6b4a1c;text-shadow:none;letter-spacing:1px;font-size:11px}
@keyframes segrotM{from{transform:translateX(var(--segw,300px))}to{transform:translateX(-100%)}}
.dstar .t285{flex:1 1 auto;min-width:0}
html body .dstar.segconrot .t285 small{display:none!important}
html.lt .dstar .segrot{background:#1a1206;border-color:#5a3a10}
@media (prefers-reduced-motion:reduce){html body .dstar .segrot i{animation-duration:calc(var(--segd,10s)*2)}}`;
  document.head.appendChild(st);
  const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function lista(){
    const L=(typeof inc!="undefined"&&Array.isArray(inc))?inc:[];
    const m=new Map();
    L.filter(i=>i&&i.estado!="cerrada"&&!i.espera).forEach(i=>{
      const p=String(i.pos||i.orden||"").trim();if(!p)return;
      const e=m.get(p)||{p,n:0,t:i.tipo||""};e.n++;m.set(p,e)});
    return [...m.values()];
  }
  let firma="";
  function pinta(){
    const bt=document.querySelector(".dstar");if(!bt)return;
    const t=bt.querySelector(".t285");if(!t)return;
    let r=bt.querySelector(".segrot");
    const L=lista();
    const f=L.map(e=>e.p+"×"+e.n).join("|")||"-";
    if(r&&f===firma)return;
    firma=f;
    if(!r){r=document.createElement("span");r.className="segrot";r.setAttribute("aria-live","off");bt.appendChild(r)}
    bt.classList.add("segconrot");{const sm=t.querySelector("small");if(sm)sm.style.setProperty("display","none","important")}
    if(!L.length){r.classList.add("vac");r.innerHTML="<i>SIN OT ABIERTAS</i>";r.title="Sin OT abiertas";return}
    r.classList.remove("vac");
    const sep="<em>◆</em>";
    r.innerHTML="<i>"+L.map(e=>"<b>"+esc(e.p)+"</b>"+(e.n>1?" ×"+e.n:"")).join(sep)+sep+"</i>";
    r.title="Posiciones con OT abiertas: "+L.map(e=>e.p).join(", ");
    const i=r.firstChild;
    requestAnimationFrame(()=>{const w=r.clientWidth||200,tw=i.scrollWidth||200;
      r.style.setProperty("--segw",w+"px");i.style.setProperty("--segd",Math.max(6,(w+tw)/38).toFixed(1)+"s");
      i.style.animation="none";void i.offsetWidth;i.style.animation=""});
  }
  window.segRotulo=()=>{firma="";pinta()};
  setInterval(pinta,1500);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){firma="";pinta()}});
  pinta();
})();
