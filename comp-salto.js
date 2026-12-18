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
const ESB=t=>/-X\d/.test(t)||/^CAJA BORDE$/.test(t); /* v1111: + CAJA BORDE (caja de paso de los bordes de ruedas) */
const ents=()=>Object.values(window.CABLEADO||{}).filter(e=>e&&Array.isArray(e.n));
const util=n=>n&&n.t&&n.k!="?"&&n.k!="C";

/* componentes (elementos de campo) conectados a una borna: los vecinos inmediatos de esa borna en cada circuito */
window.conBorna=function(bor,borna){const B=nt(bor),P=String(borna),out=new Set();
 ents().forEach(e=>{const N=e.n.filter(util);N.forEach((n,i)=>{if(nt(n.t)!=B||bornaDe(n)!=P)return;
  [N[i-1],N[i+1]].forEach(v=>{if(v&&v.k=="E")out.add(nt(v.t))})})});
 return [...out].sort((a,b)=>a.localeCompare(b,"es",{numeric:true}))};

/* v1069: índice de un bornero con TODA la documentación: cadenas de E/S (CABLEADO rev. J, corregido en cableado-fix.js) +
   regleteros de alimentación y fuerza (BOR_ST, folios 9-48) + notas. Bornas de la primera a la última; los huecos salen como
   «no figura en el esquema cargado» para que la numeración se vea completa. */
const ST=()=>(window.BOR_ST||[]);
function indice(bor){const B=nt(bor),R={};const fila=p=>R[p]||(R[p]={p,cond:new Set(),circ:new Set(),con:new Set(),ady:new Set(),ali:[]});
 ents().forEach(e=>{const N=e.n.filter(util);N.forEach((n,i)=>{if(nt(n.t)!=B)return;const p=bornaDe(n);if(!p)return;const r=fila(p);
  [n,N[i+1]].forEach(m=>(m&&m.v||[]).forEach(v=>{if(v.h!==undefined&&m===n)r.cond.add("hilo "+(v.h||"s/n")+(v.c?" "+v.c:""));else if(v.m)r.cond.add(v.m+(v.d?" · cond. "+v.d:""))}));
  r.circ.add((e.d||"")+(e.m&&e.m!="AUX"?" · "+e.m+" "+e.b:"")+(e.f?" · folio "+e.f:""));
  [N[i-1],N[i+1]].forEach(v=>{if(!v)return;const t=nt(v.t);if(v.k=="E")r.con.add(t);else if(v.k=="B"&&ESB(t))r.ady.add(t+":"+bornaDe(v));else if(v.k=="M")r.ady.add(t+" "+(v.p||v.l||""))})})});
 ST().forEach(s=>{if(nt(s[0])!=B)return;const r=fila(String(s[1]));r.ali.push(s);
  if(s[2]&&s[2]!="—")r.cond.add(s[2]);if(s[3]&&s[3]!="—")r.cond.add(s[3]);
  String(s[4]||"").replace(/\+?([A-Z]{1,4}\d?-[A-Z]{1,2}\d+(?:\.\d)?)(?::(\d+))?/g,(m,t,pp)=>{t=t.toUpperCase();if(t==B)return m;if(ESB(t)&&pp)r.ady.add(t+":"+pp);else if(!ESB(t))r.con.add(t);return m})});
 /* bornas que el esquema solo cita en las notas de un circuito o de un regletero (p. ej. «E-X62:1 (+24 V, 189)») */
 const RX=new RegExp("(?<![A-Za-z0-9])\\+?"+B.replace(/[.]/g,"\\.")+":(\\d+)","g");
 const frase=(t,i)=>{const a=t.lastIndexOf(". ",i),b=t.indexOf(". ",i);let f=t.slice(a<0?0:a+2,b<0?t.length:b+1).trim();return f.length>200?f.slice(0,200)+"…":f};
 ents().forEach(e=>e.n.forEach(n=>{if(n.k=="?"&&n.x){let m;RX.lastIndex=0;while((m=RX.exec(n.x))){const r=fila(m[1]);r.nota=r.nota||new Set();r.nota.add(frase(n.x,m.index)+(e.f?" (folio "+e.f+")":""))}}}));
 ST().forEach(s=>{if(nt(s[0])==B)return;const t=[s[2],s[3],s[4]].join(" | ");let m;RX.lastIndex=0;while((m=RX.exec(t))){const r=fila(m[1]);r.nota=r.nota||new Set();r.nota.add(nt(s[0])+":"+s[1]+" · "+s[4]+(s[6]?" (folio "+s[6]+")":""))}});
 const L=Object.values(R).sort((a,b)=>String(a.p).localeCompare(String(b.p),"es",{numeric:true}));
 const nums=L.map(r=>+r.p).filter(x=>Number.isInteger(x)&&x>0&&x<200);
 if(nums.length>1){const mx=Math.max(...nums);for(let k=1;k<=mx;k++)if(!R[k])L.push({p:String(k),hueco:1})}
 return L.sort((a,b)=>String(a.p).localeCompare(String(b.p),"es",{numeric:true}))}
window.borneroIndice=indice;
/* todos los borneros de la documentación */
let _bd=null;window.bornerosDoc=function(){if(_bd)return _bd;const S=new Set();ents().forEach(e=>e.n.forEach(n=>{if(n.k=="B"&&n.t){const t=nt(n.t);if(ESB(t))S.add(t)}}));ST().forEach(s=>{const t=nt(s[0]);if(ESB(t))S.add(t)});
 return _bd=[...S].sort((a,b)=>a.localeCompare(b,"es",{numeric:true}))};
const ZN={CBTH:"Armario CBTH (alimentación BT / SAI)",E:"Armario eléctrico (AE)",P:"Armario del pupitre",CP:"Panel del pupitre",C:"Cabina",C4:"Suelo de cabina",IT:"Túnel interior A",MT:"Túnel medio B",ET:"Túnel exterior C",CO:"Columna / rotonda",CO3:"Columna / rotonda",H:"Elevación",T:"Bogie / tren de rodaje",R:"Rotonda",SS:"Escalera de servicio"};
const zonaB=t=>{if(/^CAJA BORDE$/.test(String(t)))return "Bogie / tren de rodaje";const m=String(t).match(/^([A-Z]+\d*)-/);if(!m)return "Otros";return ZN[m[1]]||ZN[m[1].replace(/\d+$/,"")]||"Otros"};
/* v1354: descripción corta del componente (CP-S5 → «Seta pupitre») para la etiqueta junto a su chip en el bornero numerado */
const descComp=c=>{try{if(typeof window.nombreElemento!="function")return "";let d=String(window.nombreElemento(nt(c))||"").trim();if(!d||d.toUpperCase()==String(c).toUpperCase())return "";return d.length>34?d.slice(0,33)+"…":d}catch(_){return ""}};
window.regleteroHTML=function(bor,marca){const B=nt(bor),M=new Set(String(marca||"").split(",").map(x=>x.trim().toUpperCase()).filter(Boolean));const L=indice(B);
 if(!L.length)return `<div class="cimu" style="padding:10px">El bornero ${E(B)} no aparece en la documentación cargada. Consulta su folio en el esquema.</div>`;
 return L.map(r=>{if(r.hueco)return `<div class="bcr bchu"><div class="bcn">${E(r.p)}</div><div class="bcd">no figura en el esquema cargado</div></div>`;
  const on=M.has(B+":"+String(r.p).toUpperCase());
  return `<div class="bcr${on?" bcon":""}" data-p="${E(r.p)}"><div class="bcn">${E(r.p)}</div><div class="bcd">${r.con.size?`<div class="bcc">${[...r.con].map(x=>`<span class="cicg"><button type="button" class="cict" data-ct="${E(x)}" data-mk="${E(B+":"+r.p)}">${E(x)}</button>${(d=>d?`<span class="cicd">${E(d)}</span>`:"")(descComp(x))}</span>`).join("")}</div>`:""}
   ${r.cond.size?`<div class="bcw">${[...r.cond].map(E).join(" · ")}</div>`:""}
   ${r.ady.size?`<div class="bcw">↔ ${[...r.ady].map(x=>ESB(x.split(":")[0])&&x.includes(":")?`<button type="button" class="bcb" data-bor="${E(x.split(":")[0])}" data-mk="${E(x)}">${E(x)}</button>`:E(x)).join(" ")}</div>`:""}
   ${r.ali.map(s=>`<div class="bcal">⚡ ${E(s[4])}${s[5]?` · <b>${E(s[5])}</b>`:""}${s[6]?` · folio ${E(s[6])}`:""}</div>`).join("")}
   ${r.nota&&r.nota.size?`<div class="bcal">📝 ${[...r.nota].map(E).join("<br>📝 ")}</div>`:""}
   ${r.circ.size?`<div class="bcci">${[...r.circ].map(E).join("<br>")}</div>`:""}</div></div>`}).join("")};

/* ---------- regletero: todas las bornas del bornero, con la marcada ---------- */
window.verBornero=function(bor,marca){const B=nt(bor);/* v1110: bornas sueltas («21,22») → «E-X55:21,E-X55:22» para que se marquen y el enlace baje hasta ellas */
 marca=String(marca||"").split(",").map(x=>x.trim()).filter(Boolean).map(x=>x.includes(":")?x:B+":"+x).join(",");const L=indice(B).filter(r=>!r.hueco);
 /* v1122 (02/12/2026): si la borna marcada lleva un componente, se marcan también las demás bornas del MISMO componente y del mismo
    circuito (ida y retorno). Ej.: H-X51:13 (H-S1, F.C. TRASLACION E-A8 5.1/5.2) marca también H-X51:12. */
 try{const M=new Set(marca.split(",").filter(Boolean).map(x=>x.toUpperCase()));const eq=(a,b)=>a.size==b.size&&[...a].every(x=>b.has(x));
  [...M].forEach(m=>{const p=m.split(":").pop();const r=L.find(z=>String(z.p).toUpperCase()==p);if(!r||!r.con.size)return;
   L.forEach(z=>{if(z===r||!z.con.size||!eq(z.con,r.con))return;if([...z.circ].some(c=>r.circ.has(c)))M.add(B+":"+String(z.p).toUpperCase())})});
  marca=[...M].sort((a,b)=>a.localeCompare(b,"es",{numeric:true})).join(",")}catch(_){}
 let o=document.getElementById("borCapa");if(o)o.remove();o=document.createElement("div");o.id="borCapa";
 let zona="";try{zona=typeof window.nombreElemento=="function"?String(window.nombreElemento(B)||""):""}catch(_){}if(!zona||zona==B)zona=zonaB(B);
 /* v1104 (02/12/2026): al tocar un bornero en un croquis → FOTO del componente de campo, su UBICACIÓN y debajo el bornero numerado */
 let FT={c:null,html:""};try{if(typeof window.pciFotosDe=="function")FT=window.pciFotosDe(B)}catch(_){}
 const mk=String(marca||"").split(",").map(x=>x.trim().replace(/^.*:/,"")).filter(Boolean);
 o.innerHTML=`<div class="bcfix"><div class="bch"><button type="button" class="sec bcx" aria-label="Volver">←</button><div class="bcti"><b>Bornero ${E(B)}</b><small>${E(zona)} · ${L.length} bornas cableadas · esquema rev. J</small></div></div>
  <button type="button" class="sec bcfi">Ver ficha del bornero en Componentes</button></div>
  <div class="bcfot">${FT.html||""}<div class="bcubi">📍 <b>Ubicación:</b> ${E(zona)}${mk.length?` · <a href="#" class="bcir">bornas <b>${mk.map(E).join(" · ")}</b> ↓</a>`:""}</div></div>
  <div class="bcnum">🔢 Bornero ${E(B)} numerado (ficha de borneros)</div><div class="bcl">${window.regleteroHTML(B,marca)}</div>`;
 {const a=o.querySelector(".bcir");if(a)a.onclick=e=>{e.preventDefault();const m=o.querySelector(".bcon");if(m)m.scrollIntoView({block:"center",behavior:"smooth"})}}
 if(FT.c&&FT.c._fp&&typeof window.compFotosAsegura=="function")window.compFotosAsegura(FT.c).then(()=>{if(document.getElementById("borCapa")===o){const f=o.querySelector(".bcfot");if(f&&window.pciFotosDe){const n=window.pciFotosDe(B);f.firstElementChild&&f.firstElementChild.classList.contains("pcifs")?f.firstElementChild.outerHTML=n.html:f.insertAdjacentHTML("afterbegin",n.html)};try{prepFalta()}catch(_){}}}).catch(()=>{});
 document.body.appendChild(o);
 /* v1130 (02/12/2026): al tocar el recuadro de la foto («Falta foto · por incorporar») se importa la foto de campo del bornero
    y queda ligada y guardada en su ficha de Componentes de campo: si la ficha existe se abre en edición con la foto (Guardar);
    si no existe, se abre «Incorporar componente» con el código, la ubicación y la foto ya puestos. Después la foto aparece aquí. */
 /* v1131: en el iPhone el selector de fotos se abre con un <input type=file> REAL encima del recuadro (abrirlo por código no
    siempre funciona en iOS). Se vuelve a poner cada vez que se repinta el recuadro de fotos. */
 const subeFoto=inp=>{const f=inp.files&&inp.files[0];if(!f)return;
   const NC=x=>String(x||"").toUpperCase().replace(/^[+-]/,"").replace(/\s+/g,"");const kc=c=>String(c.baseId||c.db||c.id);
   const fi=(window.COMP_CAMPO||[]).find(c=>String(c.id||"").split(/\s*\/\s*/).some(x=>NC(x)==NC(B)));
   const vigila=()=>{const t0=Date.now(),iv=setInterval(()=>{if(!o.isConnected||Date.now()-t0>300000){clearInterval(iv);o.style.display="";return}
     const sh=document.getElementById("sheet"),ced=document.getElementById("cedCapa");const abierto=(sh&&getComputedStyle(sh).display!="none")||(ced&&getComputedStyle(ced).display!="none");
     if(!abierto)o.style.display="";
     try{const n=window.pciFotosDe(B);if(n&&n.c){const fx=o.querySelector(".bcfot");const pr=fx.querySelector(".pcifs");if(pr&&pr.querySelector(".pcifalta")){pr.outerHTML=n.html;prepFalta();if(!abierto){clearInterval(iv);o.style.display=""}}}}catch(_){}},1500)};
   if(fi&&typeof window.compFotoNueva=="function"){const tmp={files:[f],get value(){return ""},set value(v){}};window.compFotoNueva(kc(fi),tmp);vigila();return}
   if(typeof window.compIncorpora!="function"){if(typeof msg=="function")msg("No se puede abrir «Incorporar» ahora");return}
   o.style.display="none"; /* «Incorporar» va en la hoja (#sheet): el bornero se oculta mientras tanto y vuelve al cerrarla */
   window.compIncorpora({cod:B,donde:zona+" · bornero "+B,claves:"bornero, regleta, bornas, "+B});
   setTimeout(()=>{try{window.compFotos({files:[f],get value(){return ""},set value(v){}})}catch(_){}},150);vigila()};
 const prepFalta=()=>{o.querySelectorAll(".bcfot .pcifalta").forEach(fa=>{if(fa.querySelector("input.bcfin"))return;fa.removeAttribute("onclick");fa.style.position="relative";
   const inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.className="bcfin";inp.setAttribute("aria-label","Importar foto de campo del bornero");
   inp.style.cssText="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;z-index:2;font-size:0";
   inp.addEventListener("click",e=>e.stopPropagation());inp.addEventListener("change",()=>{subeFoto(inp);inp.value=""});fa.appendChild(inp)})};
 prepFalta();
 const cierra=()=>{o.remove()};o.querySelector(".bcx").onclick=cierra;
 o.querySelector(".bcfi").onclick=()=>{cierra();if(typeof window.abreCompTag=="function")window.abreCompTag(B)};
 };

/* ---------- índice de todos los borneros de la documentación, por zona ---------- */
window.verBorneros=function(){const T=window.bornerosDoc();const G={};T.forEach(t=>{const z=zonaB(t);(G[z]=G[z]||[]).push(t)});
 let o=document.getElementById("borCapa");if(o)o.remove();o=document.createElement("div");o.id="borCapa";
 o.innerHTML=`<div class="bcfix"><div class="bch"><button type="button" class="sec bcx" aria-label="Volver">←</button><div class="bcti"><b>Borneros de la documentación</b><small>${T.length} borneros y regleteros · esquema rev. J</small></div></div></div>
  <div class="bcl">${Object.keys(G).map(z=>`<div class="bczo">${E(z)}</div><div class="bcgr">${G[z].map(t=>{const n=indice(t).filter(r=>!r.hueco).length;return `<button type="button" class="bcb bcbig" data-bor="${E(t)}" data-mk=""><b>${E(t)}</b><small>${n} borna${n==1?"":"s"}</small></button>`}).join("")}</div>`).join("")}</div>`;
 document.body.appendChild(o);o.querySelector(".bcx").onclick=()=>o.remove()};

/* ---------- ficha del componente con el origen → destino desplegado y las bornas marcadas ---------- */
window.compSalta=function(tag,marcas,canal){const T=nt(tag);if(!T||typeof window.abreCompTag!="function")return;
 const bo=document.getElementById("borCapa");if(bo)bo.remove();
 window.abreCompTag(T);
 const M=new Set(String(marcas||"").split(",").map(x=>x.trim().toUpperCase()).filter(Boolean));const CH=String(canal||"").trim().toUpperCase();
 /* v1123 (02/12/2026): en la ficha del componente se marcan TODAS sus bornas del mismo circuito en ese bornero (ida y retorno),
    no solo la tocada. Ej.: desde H-X51:13 a H-S1 → marcadas H-X51:12 y H-X51:13. */
 try{[...M].forEach(m=>{const i=m.lastIndexOf(":");if(i<0)return;const Bo=m.slice(0,i),p=m.slice(i+1);const L=indice(Bo).filter(r=>!r.hueco);
  const r=L.find(z=>String(z.p).toUpperCase()==p);if(!r)return;
  L.forEach(z=>{if(z!==r&&z.con.has(T)&&[...z.circ].some(c=>r.circ.has(c)))M.add(Bo+":"+String(z.p).toUpperCase())})})}catch(_){}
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
/* v1354: cada chip de código lleva al lado, en pequeño, la descripción del componente */
.cicg{display:inline-flex;align-items:center;gap:5px;max-width:100%}
.cicd{font:600 10.5px/1.2 system-ui,sans-serif;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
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
#borCapa .bchu{opacity:.45;padding:4px 8px}#borCapa .bchu .bcn{height:30px;font-size:14px;border-style:dashed}#borCapa .bchu .bcd{align-self:center;font-size:12px}
#borCapa .bcal{font-size:12px;margin:3px 0;color:#ffcc80}
/* v1109: en MODO CLARO el naranja claro no se lee sobre fondo blanco → tonos oscuros con el mismo significado */
@media (prefers-color-scheme:light){#borCapa .bcal,.cibrg .bcal{color:#a64b00!important;font-weight:600}#borCapa .bcci,.cibrg .bcci{opacity:.85}
 #borCapa .bcon .bcn{color:#7a5c00}#borCapa .bcr.bcon{border-color:#e0a800;background:#ffd40026}#borCapa .bcc>*,#borCapa .bcb,.cibrg .bcb,#borCapa .cict{color:#0d47a1!important;border-color:#1565c0!important}}#borCapa .bczo{margin:14px 2px 6px;font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.75}
#borCapa .bcgr{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#borCapa .bcb.bcbig{display:flex;flex-direction:column;align-items:center;padding:8px 4px;font-size:14px;border-radius:9px}#borCapa .bcbig small{font-size:10.5px;opacity:.75;font-weight:600}
.cibrg .bcr{display:flex;gap:10px;padding:8px;margin:6px 0;border:1px solid var(--bd,#2a2f38);border-radius:10px}.cibrg .bcr.bcon{border:3px solid #ffd400;background:#ffd40014}.cibrg .bcn{flex:none;min-width:38px;height:38px;border-radius:8px;border:2px solid #6b7a90;display:flex;align-items:center;justify-content:center;font:800 16px/1 ui-monospace,monospace}.cibrg .bchu{opacity:.45}.cibrg .bchu .bcn{height:28px;border-style:dashed;font-size:13px}.cibrg .bcd{min-width:0;flex:1;font-size:12.5px;line-height:1.35}.cibrg .bcc{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:4px}.cibrg .bcw{opacity:.85;margin:2px 0}.cibrg .bcci{opacity:.7;font-size:11.5px;margin-top:3px}.cibrg .bcal{font-size:12px;margin:3px 0;color:#ffcc80}
.cibrg .bcb,#borCapa .bcb{all:unset;cursor:pointer;padding:1px 6px;border-radius:6px;border:1px solid #64b5f6;color:#64b5f6;font-weight:700;font-size:11.5px}`;
document.head.appendChild(st);

/* ---------- integración en Componentes de campo ---------- */
/* ficha de un bornero: sus bornas completas debajo de «Instalación» */
function enganchaFicha(){const o=window.compInstalHTML;if(typeof o!="function"||o.__brg)return;
 const f=function(c){let h=o.apply(this,arguments);try{const ids=String(c&&c.id||"").split(/[\/,;]+/).map(nt).filter(ESB);
  const T=window.bornerosDoc();ids.filter(t=>T.includes(t)).forEach(t=>{h+=`<details class="cinst cibrg"><summary><span class="cnverde">BORNAS DEL BORNERO ${E(t)}</span> <small>${indice(t).filter(r=>!r.hueco).length} cableadas · rev. J</small></summary><div class="cimu">De la primera a la última borna, con lo que llega y sale, los componentes conectados y el circuito. Toca un componente para ir a su ficha.</div>${window.regleteroHTML(t,"")}</details>`})}catch(e){}return h};
 f.__brg=1;f.__ci=o.__ci;window.compInstalHTML=f}
enganchaFicha();setTimeout(enganchaFicha,0);setTimeout(enganchaFicha,1500);
/* chip «Borneros» en la fila de ubicaciones y tarjeta del bornero al buscarlo (H-X51, Hx51, x51…) */
const cq=q=>String(q||"").toUpperCase().replace(/[\s\-+]/g,"");
function decora(){const capa=document.getElementById("compCapa");if(!capa)return;
 const z=capa.querySelector("#cn_z");if(z&&!z.querySelector(".cnzbor")){const b=document.createElement("button");b.type="button";b.className="cnzbor";b.innerHTML=`🔌 Borneros <small>${window.bornerosDoc().length}</small>`;b.onclick=e=>{e.preventDefault();e.stopPropagation();window.verBorneros()};z.insertBefore(b,z.firstChild)}
 const l=capa.querySelector("#cn_l"),q=cq((capa.querySelector("#cn_q")||{}).value);if(!l)return;const ya=l.querySelector(".cnbrc");
 const hits=q.length>=3&&(/X\d/.test(q)||/CAJA|BORDE/.test(q))?window.bornerosDoc().filter(t=>cq(t).includes(q)||cq(t).endsWith(q)).slice(0,4):[];
 const key=hits.join(",");if(ya&&ya.dataset.k==key)return;if(ya)ya.remove();if(!hits.length)return;
 const d=document.createElement("div");d.className="cnbrc";d.dataset.k=key;
 d.innerHTML=hits.map(t=>`<button type="button" class="bcb cnbrb" data-bor="${E(t)}" data-mk=""><b>🔌 Bornero ${E(t)}</b><small>${E(zonaB(t))} · ${indice(t).filter(r=>!r.hueco).length} bornas · ver todas las bornas ›</small></button>`).join("");l.insertBefore(d,l.firstChild)}
let _dq=0;new MutationObserver(()=>{if(_dq||!document.getElementById("compCapa"))return;_dq=requestAnimationFrame(()=>{_dq=0;try{decora()}catch(_){}})}).observe(document.documentElement,{childList:true,subtree:true});
const st2=document.createElement("style");st2.textContent=`#compCapa .cnzbor{flex:none;border:2px solid #64b5f6;background:rgba(100,181,246,.14);color:#90caf9;border-radius:999px;padding:6px 14px;font:800 15px/1.2 system-ui,sans-serif;margin-right:6px;white-space:nowrap}#compCapa .cnzbor small{opacity:.75;margin-left:4px}
#compCapa .cnbrc{display:flex;flex-direction:column;gap:6px;margin:6px 0}#compCapa .cnbrb{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:10px;border:2px solid #64b5f6;background:rgba(100,181,246,.10);color:#90caf9}#compCapa .cnbrb b{font-size:15px}#compCapa .cnbrb small{font-size:11.5px;opacity:.85}`;document.head.appendChild(st2);
})();

/* ===== v1104: TOQUE EN UN BORNERO DE CUALQUIER CROQUIS (svg) → hoja del bornero con foto, ubicación y bornas numeradas.
   Vale para el texto del bornero o su caja (rect que lo rodea): «E-X55:21-22», «H-X51:21-22», «P-X92.1:14»… ===== */
(function(){
const RXB=/\b([A-Z]{1,3}\d?-X\d+(?:\.\d+)?|CAJA BORDE)(?::(\d+(?:\s*[-–/,]\s*\d+)*))?/; /* v1111: + CAJA BORDE */
const lee=t=>{const m=RXB.exec(String(t||""));return m?{b:m[1],mk:(m[2]||"").split(/\s*[-–/,]\s*/).filter(Boolean).join(",")}:null};
function deRect(r,svg){const R=r.getBBox();let best=null;svg.querySelectorAll("text").forEach(t=>{try{const b=t.getBBox(),cx=b.x+b.width/2,cy=b.y+b.height/2;
 if(cx>=R.x&&cx<=R.x+R.width&&cy>=R.y&&cy<=R.y+R.height){const x=lee(t.textContent);if(x&&(!best||b.y<best.y))best=Object.assign(x,{y:b.y})}}catch(_){}});return best}
document.addEventListener("click",ev=>{const t=ev.target;if(!t||!t.closest)return;const svg=t.closest("svg");if(!svg||t.closest("#borCapa"))return;
 let x=null;const tx=t.closest("text");if(tx)x=lee(tx.textContent);
 if(!x&&/^(rect|path)$/i.test(t.tagName))x=deRect(t,svg);
 if(!x){const g=t.closest("g");if(g&&g!==svg){const ts=[...g.querySelectorAll("text")];if(ts.length&&ts.length<=4)for(const q of ts){x=lee(q.textContent);if(x)break}}}
 if(!x||typeof window.verBornero!="function")return;ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();window.verBornero(x.b,x.mk)},true);
/* v1105: los borneros que se pueden tocar en los croquis PARPADEAN (texto y su caja) para que se vea que abren su hoja */
function marca(){document.querySelectorAll("svg text:not([data-bt])").forEach(t=>{t.dataset.bt="0";if(t.closest("#borCapa"))return;
 if(!lee(t.textContent))return;t.dataset.bt="1";t.classList.add("bortap");const svg=t.closest("svg");if(!svg)return;
 try{const b=t.getBBox(),cx=b.x+b.width/2,cy=b.y+b.height/2;let best=null,ba=1e12;svg.querySelectorAll("rect").forEach(r=>{const R=r.getBBox(),a=R.width*R.height;
  if(cx>=R.x&&cx<=R.x+R.width&&cy>=R.y&&cy<=R.y+R.height&&a<ba&&R.width<((svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.width)||svg.getBBox().width)*.8){best=r;ba=a}});if(best)best.classList.add("bortapr")}catch(_){}})}
let tm=0;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(marca,250)}).observe(document.documentElement,{childList:true,subtree:true});setTimeout(marca,800);
const st=document.createElement("style");st.textContent=`
@keyframes borTap{0%,100%{fill-opacity:1}50%{fill-opacity:.25}}@keyframes borTapR{0%,100%{stroke-opacity:1}50%{stroke:#ffd400;stroke-opacity:1}}
svg text.bortap{animation:borTap 1.2s ease-in-out infinite;cursor:pointer}svg rect.bortapr{animation:borTapR 1.2s ease-in-out infinite;cursor:pointer}
@media (prefers-reduced-motion:reduce){svg text.bortap,svg rect.bortapr{animation:none}}
#borCapa .bcfot{padding:8px 12px 4px}#borCapa .bcfot .pcifs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#borCapa .bcfot .pcifo{width:46%;max-width:220px;margin:0}#borCapa .bcfot .pcifo img{width:100%;border-radius:10px;display:block}
#borCapa .bcfot .pcifalta{border:2px dashed #9aa3b2;border-radius:10px;padding:10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px;width:60%}#borCapa .bcfot .pcifalta figcaption{display:flex;flex-direction:column;gap:2px}#borCapa .bcfot .pcifalta small{opacity:.8}#borCapa .bcfot .pcifm{color:#e65100;font-weight:800;font-size:12px}#borCapa .bcfot .pcifx{font-size:26px}#borCapa .bcfot figcaption{text-align:center;font-size:12.5px}
#borCapa .bcir{color:inherit;text-decoration:underline}
#borCapa .bcubi{margin:8px 0 2px;font-size:13.5px}#borCapa .bcnum{margin:6px 12px 0;padding:6px 10px;border-radius:8px;background:#1e2a3a;color:#fff;font-weight:800;font-size:13px}
svg text{cursor:default}`;document.head.appendChild(st);
})();
