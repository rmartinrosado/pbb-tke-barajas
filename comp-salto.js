/* ===== v1067: SALTO ENTRE CROQUIS, FICHAS Y BORNEROS (30/11/2026) =====
   · En el croquis del lazo de la Actuación (sos-valida.js), al tocar una caja:
       - elemento (p. ej. la seta H-S3) → abre Componentes de campo en su ficha, despliega «Instalación · origen → destino» en el
         circuito de ese canal y MARCA las bornas del bornero donde está conectado (H-X51:14 y H-X51:29);
       - bornero (p. ej. H-X51:14) → abre el regletero con todas sus bornas y esa marcada;
       - módulo (E-A8 4.1) → su ficha con el canal marcado.
   · En «Instalación · origen → destino», cada bornero / clema muestra los componentes conectados a esa borna (se tocan para ir a su
     ficha con la borna marcada) y al tocar el bornero se abre el regletero con todas sus bornas.
   Datos: window.CABLEADO (esquema general rev. J). ===== */
(function(){
"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nt=t=>String(t||"").replace(/^[+-]/,"").replace(/:.*$/,"").replace(/\([^)]*\)/,"").replace(/\[.*$/,"").trim().toUpperCase();
const bornaDe=n=>n.ps&&n.ps.length?n.ps.join("-"):String(n.p||(String(n.t||"").includes(":")?String(n.t).split(":")[1]:""));
const ESB=t=>/-X\d/.test(t);
const ents=()=>Object.values(window.CABLEADO||{}).filter(e=>e&&Array.isArray(e.n));
const util=n=>n&&n.t&&n.k!="?"&&n.k!="C";

/* componentes (elementos de campo) conectados a una borna: los vecinos inmediatos de esa borna en cada circuito */
window.conBorna=function(bor,borna){const B=nt(bor),P=String(borna),out=new Set();
 ents().forEach(e=>{const N=e.n.filter(util);N.forEach((n,i)=>{if(nt(n.t)!=B||bornaDe(n)!=P)return;
  [N[i-1],N[i+1]].forEach(v=>{if(v&&v.k=="E")out.add(nt(v.t))})})});
 return [...out].sort((a,b)=>a.localeCompare(b,"es",{numeric:true}))};

/* índice de un bornero: cada borna con sus conductores, circuitos y componentes conectados */
function indice(bor){const B=nt(bor),R={};
 ents().forEach(e=>{const N=e.n.filter(util);N.forEach((n,i)=>{if(nt(n.t)!=B)return;const p=bornaDe(n);if(!p)return;
  const r=R[p]||(R[p]={p,cond:new Set(),circ:new Set(),con:new Set(),ady:new Set()});
  (n.v||[]).forEach(v=>{if(v.h!==undefined)r.cond.add("hilo "+(v.h||"s/n")+(v.c?" "+v.c:""));else if(v.m)r.cond.add(v.m+(v.d?" · cond. "+v.d:""))});
  r.circ.add((e.d||"")+(e.m&&e.m!="AUX"?" · "+e.m+" "+e.b:"")+(e.f?" · folio "+e.f:""));
  [N[i-1],N[i+1]].forEach(v=>{if(!v)return;const t=nt(v.t);if(v.k=="E")r.con.add(t);else if(v.k=="B"&&ESB(t))r.ady.add(t+":"+bornaDe(v));else if(v.k=="M")r.ady.add(t+" "+(v.p||v.l||""))})})});
 return Object.values(R).sort((a,b)=>String(a.p).localeCompare(String(b.p),"es",{numeric:true}))}

/* ---------- regletero: todas las bornas del bornero, con la marcada ---------- */
window.verBornero=function(bor,marca){const B=nt(bor),M=new Set(String(marca||"").split(",").map(x=>x.trim().toUpperCase()).filter(Boolean));
 const L=indice(B);let o=document.getElementById("borCapa");if(o)o.remove();o=document.createElement("div");o.id="borCapa";
 let zona="";try{zona=typeof window.nombreElemento=="function"?String(window.nombreElemento(B)||""):""}catch(_){}
 o.innerHTML=`<div class="bcfix"><div class="bch"><button type="button" class="sec bcx" aria-label="Volver">←</button><div class="bcti"><b>Bornero ${E(B)}</b><small>${zona&&zona!=B?E(zona)+" · ":""}${L.length} bornas cableadas · esquema rev. J</small></div></div>
  <button type="button" class="sec bcfi">Ver ficha del bornero en Componentes</button></div>
  <div class="bcl">${L.length?L.map(r=>{const on=M.has(B+":"+String(r.p).toUpperCase());
   return `<div class="bcr${on?" bcon":""}"><div class="bcn">${E(r.p)}</div><div class="bcd">${r.con.size?`<div class="bcc">${[...r.con].map(x=>`<button type="button" class="cict" data-ct="${E(x)}" data-mk="${E(B+":"+r.p)}">${E(x)}</button>`).join("")}</div>`:""}
    ${r.cond.size?`<div class="bcw">${[...r.cond].map(E).join(" · ")}</div>`:""}
    ${r.ady.size?`<div class="bcw">↔ ${[...r.ady].map(x=>ESB(x)?`<button type="button" class="bcb" data-bor="${E(x.split(":")[0])}" data-mk="${E(x)}">${E(x)}</button>`:E(x)).join(" ")}</div>`:""}
    <div class="bcci">${[...r.circ].map(E).join("<br>")}</div></div></div>`}).join(""):`<div class="cimu" style="padding:14px">El bornero ${E(B)} no aparece en el cableado del PLC cargado. Consulta su folio en el esquema.</div>`}</div>`;
 document.body.appendChild(o);
 const cierra=()=>{o.remove()};o.querySelector(".bcx").onclick=cierra;
 o.querySelector(".bcfi").onclick=()=>{cierra();if(typeof window.abreCompTag=="function")window.abreCompTag(B)};
 const m=o.querySelector(".bcon");if(m)setTimeout(()=>{try{m.scrollIntoView({block:"center"})}catch(_){}},60)};

/* ---------- ficha del componente con el origen → destino desplegado y las bornas marcadas ---------- */
window.compSalta=function(tag,marcas,canal){const T=nt(tag);if(!T||typeof window.abreCompTag!="function")return;
 const bo=document.getElementById("borCapa");if(bo)bo.remove();
 window.abreCompTag(T);
 const M=new Set(String(marcas||"").split(",").map(x=>x.trim().toUpperCase()).filter(Boolean));const CH=String(canal||"").trim().toUpperCase();
 let n=0;const iv=setInterval(()=>{if(++n>40){clearInterval(iv);return}
  const capa=document.getElementById("compCapa");if(!capa)return;const CIs=[...capa.querySelectorAll("details.cni[open] details.cinst")];if(!CIs.length)return;
  clearInterval(iv);capa.querySelectorAll(".cimark").forEach(x=>x.classList.remove("cimark"));
  let prim=null,ci0=CIs[0];const marca=el=>{el.classList.add("cimark");if(!prim)prim=el};
  CIs.forEach(ci=>{ci.open=true;
  ci.querySelectorAll("details.cic").forEach(d=>{const sm=(d.querySelector(":scope>summary")||{}).textContent||"";
   const enCanal=CH&&sm.toUpperCase().includes(CH);
   const bs=[...d.querySelectorAll(".cibor")].filter(b=>M.has(String(b.dataset.mk||"").toUpperCase()));
   if(enCanal||bs.length){d.open=true;let p=d.parentElement;while(p&&p!==ci){if(p.tagName=="DETAILS")p.open=true;p=p.parentElement}
    bs.forEach(marca);d.querySelectorAll(".cidest").forEach(x=>{if(nt(x.querySelector("b")&&x.querySelector("b").textContent.replace(/^└▶\s*/,""))==T)marca(x)})}});
  /* croquis del módulo: la fila del canal */
  if(CH){const b=CH.split(" ")[1];ci.querySelectorAll(".cmfi").forEach(r=>{const c=r.querySelector(".cmb");if(c&&b&&c.firstChild&&String(c.firstChild.textContent).trim().toUpperCase()==b)marca(r)})}});
  const obj=prim||ci0;setTimeout(()=>{try{obj.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}},80);
  if(typeof window.msg=="function"&&M.size)window.msg(prim?"Conexión marcada en "+[...M].join(" y "):"Sin esas bornas en el plano cargado")},60)};

/* ---------- toques ---------- */
document.addEventListener("click",ev=>{const t=ev.target;if(!t||!t.closest)return;
 const g=t.closest("svg.svsersvg g.svtap");
 if(g){ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
  if(g.dataset.k=="B")window.verBornero(g.dataset.t,g.dataset.mk);else window.compSalta(g.dataset.t,g.dataset.mk,g.dataset.ch);return}
 const ct=t.closest(".cict");if(ct){ev.preventDefault();ev.stopPropagation();window.compSalta(ct.dataset.ct,ct.dataset.mk,"");return}
 const bb=t.closest(".bcb");if(bb){ev.preventDefault();ev.stopPropagation();window.verBornero(bb.dataset.bor,bb.dataset.mk);return}
 const cb=t.closest(".cibor");if(cb){ev.preventDefault();ev.stopPropagation();window.verBornero(cb.dataset.bor,cb.dataset.mk);return}},true);

const st=document.createElement("style");st.textContent=`
svg.svsersvg g.svtap{cursor:pointer}svg.svsersvg g.svtap:active rect{stroke-width:3}
.cibor{cursor:pointer;position:relative}.cibver{float:right;font-size:11px;font-weight:800;color:#64b5f6;margin-top:2px}
.cicon{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:5px;font-size:11.5px}.cicon>span{font-weight:800;opacity:.7;text-transform:uppercase;font-size:10.5px}
.cict{all:unset;cursor:pointer;display:inline-block;padding:3px 9px;border-radius:7px;border:2px solid #ff7a1a;background:rgba(255,122,26,.16);color:#ff9a4d;font:800 12.5px/1.2 system-ui,sans-serif}
.cimark{outline:3px solid #ffd400!important;outline-offset:2px;box-shadow:0 0 0 6px #ffd40033!important;animation:cimk 1s ease-in-out 3}
@keyframes cimk{50%{outline-color:#ffd40044}}
#borCapa{position:fixed;inset:0;z-index:70;background:var(--bg,#0e1014);color:var(--tx,#e9ecf1);display:flex;flex-direction:column;padding:max(10px,env(safe-area-inset-top)) 12px 0}
#borCapa .bcfix{flex:none;padding-bottom:8px;border-bottom:1px solid var(--bd,#2a2f38)}#borCapa .bch{display:flex;align-items:center;gap:10px}
#borCapa .bcx{width:44px!important;height:44px;margin:0!important;padding:0!important;font-size:22px;font-weight:800;flex:none}
#borCapa .bcti{display:flex;flex-direction:column;min-width:0}#borCapa .bcti b{font-size:17px}#borCapa .bcti small{font-size:11.5px;color:var(--mu,#8a93a3)}
#borCapa .bcfi{width:100%!important;margin:8px 0 0!important;padding:8px!important;font-size:13px!important}
#borCapa .bcl{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 0 calc(90px + env(safe-area-inset-bottom,0px))}
#borCapa .bcr{display:flex;gap:10px;padding:8px;margin:6px 0;border:1px solid var(--bd,#2a2f38);border-radius:10px}
#borCapa .bcr.bcon{border:3px solid #ffd400;background:#ffd40014}
#borCapa .bcn{flex:none;min-width:42px;height:42px;border-radius:8px;border:2px solid #6b7a90;display:flex;align-items:center;justify-content:center;font:800 17px/1 ui-monospace,monospace}
#borCapa .bcon .bcn{border-color:#ffd400;color:#ffd400}
#borCapa .bcd{min-width:0;flex:1;font-size:12.5px;line-height:1.35}#borCapa .bcc{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:4px}
#borCapa .bcw{opacity:.85;margin:2px 0}#borCapa .bcci{opacity:.7;font-size:11.5px;margin-top:3px}
#borCapa .bcb{all:unset;cursor:pointer;padding:1px 6px;border-radius:6px;border:1px solid #64b5f6;color:#64b5f6;font-weight:700;font-size:11.5px}`;
document.head.appendChild(st);
})();
