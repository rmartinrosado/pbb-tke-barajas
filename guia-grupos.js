/* ===== v147: Guía de campo agrupada por sistema =====
 Las cajas de avería de la guía se agrupan en un desplegable por sistema (Hidráulica y elevación, Traslación, Cabina…).
 No se agrupan: Seguridad, Cotejo PLC, Inspección cable a cable, Cierre, la «Actuación más eficaz» (gef) ni las cajas sin familia.
 Un grupo solo se crea con 2 cajas o más. Si una caja del grupo está abierta (o la abre otra parte de la app: avería acotada,
 foco de hidráulica, SOS…), su grupo se abre con ella. El estado abierto de cada grupo se recuerda mientras dura la sesión. */
(function(){
const FAM=[
 ["Hidráulica y elevación",/^(Hidráulica ·|No sube \/ no baja|Esquema hidráulico)/i],
 ["Traslación y giro de ruedas",/^(No traslada|Límite de traslación|Traslación con alimentación)/i],
 ["Seguridades y rearme",/^(PBB sin tensión|Pupitre encendido|Antiatrapamiento|Zapata|Bumpers|Radar de ala)/i],
 ["Cabina, capota y portón",/^(Cabina \/|Fallo de autonivelación|Atraque incorrecto|Suelo basculante|Capota|Portón|Sirena de cabina)/i], /* v792: + Suelo basculante */
 ["Equipos A/A, 400 Hz y carro",/^(Bloqueada por equipos|Bloqueo carro|PAS bloqueada por carro)/i],
 ["Iluminación y señalización",/^(Iluminación ·|Señalización ·)/i], /* v334 */
 ["Climatización y alimentación auxiliar",/^(Climatización ·|Alimentación auxiliar ·)/i], /* v334 */
 ["Auxiliares y cámaras",/^(Iluminación|Cámaras|Sistemas auxiliares)/i], /* v1218: «Medidas analógicas (E-A4)» va en su propia caja, fuera del grupo */
 ["PBB 507 · plano propio",/^PBB 507 ·/i],
];
const FIJAS=new Set(["SEG","COT","INS","CIE","SIS"]); /* v235: CAM (Cámaras RCS) va dentro de «Auxiliares y cámaras» */
const EMO=/^[\s\u{1F300}-\u{1FAFF}☀-➿️‍]+/u;
const abiertos=new Set();
const titulo=d=>{const b=d.querySelector(":scope > summary > b");if(!b)return"";
 const c=b.cloneNode(true);c.querySelectorAll(".zic,.mu,span").forEach(x=>{if(x.classList.contains("zic")||/^\(\d+\/\d+\)$/.test(x.textContent.trim()))x.remove()});
 return c.textContent.replace(EMO,"").trim()};
function familia(t,todas){for(const[n,re] of FAM)if(re.test(t))return n;
 const i=t.indexOf(" · ");if(i>2){const p=t.slice(0,i);if(todas.filter(x=>x.startsWith(p+" · ")).length>1)return p}
 return null}
/* v505: familia de una caja, para agrupar otras listas (avisos sin reconocer) */
window.guiaFamilia=(t,todas)=>familia(t,todas||[]);
function agrupa(){
 if(typeof view!="undefined"&&view!="tec")return;
 const app=document.getElementById("app");if(!app||app.querySelector("details.ggrp"))return;
 const cajas=[...app.querySelectorAll(":scope > details.gd")].filter(d=>!FIJAS.has(d.dataset.k)&&!d.classList.contains("gef"));
 const tit=new Map(cajas.map(d=>[d,titulo(d)]));const todas=[...tit.values()];
 const grupos=new Map();
 cajas.forEach(d=>{const f=familia(tit.get(d),todas);if(!f)return;if(!grupos.has(f))grupos.set(f,[]);grupos.get(f).push(d)});
 const tipo=typeof gTipo!="undefined"?gTipo:"";
 grupos.forEach((ds,f)=>{const cam=ds.find(d=>d.dataset.k=="CAM");if(ds.length<2&&!cam)return;
  /* v235: Cámaras RCS es un caso más del grupo: va al final y el grupo se queda donde estaban sus otros casos */
  if(cam&&ds.length>1){ds.splice(ds.indexOf(cam),1);ds.push(cam)}
  const g=document.createElement("details");g.className="card ggrp";g.dataset.g=tipo+"|"+f;
  const ic=typeof zonaIcono=="function"&&typeof sistemaDe=="function"?zonaIcono(sistemaDe(tit.get(ds[0]),tipo)):"";
  const hechos=ds.reduce((a,d)=>{const m=(d.querySelector(":scope > summary").textContent.match(/\((\d+)\/(\d+)\)/)||[0,0,0]);return[a[0]+ +m[1],a[1]+ +m[2]]},[0,0]);
  g.innerHTML=`<summary data-zic="1"><b>${ic}${f}</b><span class="ggn">${ds.length} casos${hechos[1]?` · ${hechos[0]}/${hechos[1]}`:""}</span></summary>`;
  ds[0].before(g);ds.forEach(d=>g.appendChild(d));
  /* dentro del grupo sobra el prefijo repetido («Hidráulica · no sube» → «No sube») */
  ds.forEach(d=>{const t=tit.get(d),i=t.indexOf(" · ");if(i<2)return;const pre=t.slice(0,i+3);
   if(ds.filter(x=>tit.get(x).startsWith(pre)).length<2)return;
   const w=document.createTreeWalker(d.querySelector(":scope > summary > b"),NodeFilter.SHOW_TEXT);let n;
   while(n=w.nextNode()){const k=n.nodeValue.indexOf(pre);if(k>=0){const r=n.nodeValue.slice(k+pre.length);n.nodeValue=n.nodeValue.slice(0,k)+r.charAt(0).toUpperCase()+r.slice(1);break}}});
  if(abiertos.has(g.dataset.g)||ds.some(d=>d.open))g.open=true;
  g.addEventListener("toggle",()=>{g.open?abiertos.add(g.dataset.g):abiertos.delete(g.dataset.g)});
  ds.forEach(d=>d.addEventListener("toggle",()=>{if(d.open&&!g.open)g.open=true}))});
}
const css=document.createElement("style");
css.textContent=`details.ggrp>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:2px 0}
details.ggrp>summary::-webkit-details-marker{display:none}
details.ggrp>summary b{flex:1 1 auto;display:flex;align-items:center;gap:8px;font-size:17px}
details.ggrp>summary::after{content:"▾";color:var(--mu);transition:transform .2s}
details.ggrp[open]>summary::after{transform:rotate(180deg)}
details.ggrp .ggn{font-size:12px;color:var(--mu);font-weight:600}
details.ggrp>details.gd{margin:8px 0 0;box-shadow:none;border:1px solid var(--bd);border-left:3px solid var(--pr)}
details.ggrp>details.gd>summary b{font-size:15px}`;
document.head.appendChild(css);
/* v1219: «Cámaras RCS» SIEMPRE dentro de «Auxiliares y cámaras», aunque se pinte después de agrupar (OT de cámara, otras
   partes de la app que la añaden o la vuelven a crear): si queda suelta se mete al final del grupo; si el grupo no existe, se crea. */
const GCAM="Auxiliares y cámaras";
function camDentro(){
 if(typeof view!="undefined"&&view!="tec")return;
 const app=document.getElementById("app");if(!app)return;
 const cam=app.querySelector(':scope > details.gd[data-k="CAM"]');if(!cam)return;
 let g=[...app.querySelectorAll("details.ggrp")].find(x=>(x.dataset.g||"").endsWith("|"+GCAM));
 if(!g){const tipo=typeof gTipo!="undefined"?gTipo:"";g=document.createElement("details");g.className="card ggrp";g.dataset.g=tipo+"|"+GCAM;
  const ic=typeof zonaIcono=="function"&&typeof sistemaDe=="function"?zonaIcono(sistemaDe(titulo(cam),tipo)):"";
  g.innerHTML=`<summary data-zic="1"><b>${ic}${GCAM}</b><span class="ggn"></span></summary>`;cam.before(g);
  if(abiertos.has(g.dataset.g))g.open=true;
  g.addEventListener("toggle",()=>{g.open?abiertos.add(g.dataset.g):abiertos.delete(g.dataset.g)})}
 g.appendChild(cam);if(cam.open&&!g.open)g.open=true;
 cam.addEventListener("toggle",()=>{if(cam.open&&!g.open)g.open=true});
 const ds=[...g.querySelectorAll(":scope > details.gd")];
 const h=ds.reduce((a,d)=>{const m=(d.querySelector(":scope > summary").textContent.match(/\((\d+)\/(\d+)\)/)||[0,0,0]);return[a[0]+ +m[1],a[1]+ +m[2]]},[0,0]);
 const n=g.querySelector(":scope > summary .ggn");const tt=`${ds.length} caso${ds.length>1?"s":""}${h[1]?` · ${h[0]}/${h[1]}`:""}`;if(n&&n.textContent!==tt)n.textContent=tt}
/* ===== v1222: SIN DUPLICADOS en la guía de campo (08/12/2026) =====
   1. Las «Comprobaciones por sistema» ya no van en un bloque aparte que repetía los grupos de casos: cada sistema se mete al
      final de SU grupo como «🧰 Comprobaciones del sistema · …». Los sistemas sin grupo en esa OT (PLC, alimentaciones, pupitre…)
      siguen en la caja, que pasa a llamarse «🧰 Comprobaciones de otros sistemas»; si se queda vacía, desaparece.
   2. Cámaras en UNA sola caja: dentro de «📹 Cámaras RCS» (IP y ubicación) van el caso «Cámaras, display, comunicaciones»
      y las comprobaciones del sistema «Cámaras y red». ===== */
const SIS_GRUPO=[[/^Elevación hidráulica/i,"Hidráulica y elevación"],
 [/^(Traslación: variadores|Frenos de traslación|Sensores de traslación)/i,"Traslación y giro de ruedas"],
 [/^(Módulos de seguridad|Setas de emergencia|Finales de carrera de seguridad|Bordes, zapata|Antiatrapamiento entre túneles)/i,"Seguridades y rearme"],
 [/^(Cabina: giro|Capota|Portón enrollable)/i,"Cabina, capota y portón"],
 [/^Interfaz con equipos de servicio/i,"Equipos A/A, 400 Hz y carro"],
 [/^(Señalización:|Iluminación, enchufes)/i,"Iluminación y señalización"]];
const grupoDe=f=>[...document.querySelectorAll("#app details.ggrp")].find(x=>(x.dataset.g||"").endsWith("|"+f));
function cuenta(g){const ds=[...g.querySelectorAll(":scope > details.gd")];const n=g.querySelector(":scope > summary .ggn");if(!n)return;
 const h=ds.reduce((a,d)=>{const m=(d.querySelector(":scope > summary").textContent.match(/\((\d+)\/(\d+)\)/)||[0,0,0]);return[a[0]+ +m[1],a[1]+ +m[2]]},[0,0]);
 const t=`${ds.length} caso${ds.length>1?"s":""}${h[1]?` · ${h[0]}/${h[1]}`:""}`;if(n.textContent!==t)n.textContent=t}
const retitula=(d,pre)=>{const b=d.querySelector(":scope > summary > b");if(b&&!b.dataset.rt){b.dataset.rt="1";b.textContent=pre+b.textContent.replace(EMO,"").trim()}};
function sinDuplicados(){
 if(typeof view!="undefined"&&view!="tec")return;if(typeof gTipo!="undefined"&&gTipo!="PAS")return;
 const app=document.getElementById("app");if(!app)return;
 const sis=app.querySelector(':scope > details.gd[data-k="SIS"]');const cam=app.querySelector('details.gd[data-k="CAM"]');
 const mueve=(d,dest)=>{d.classList.add("gd","sisx");d.dataset.k="SIS:"+(d.dataset.s||"");dest.appendChild(d)};
 if(sis){[...sis.querySelectorAll("details.sisd")].forEach(d=>{const t=(d.querySelector(":scope > summary > b")||{}).textContent||"";
   if(/^Cámaras y red/i.test(t)&&cam){retitula(d,"🧰 Comprobaciones del sistema · ");mueve(d,cam);return}
   const m=SIS_GRUPO.find(([re])=>re.test(t));const g=m&&grupoDe(m[1]);if(!g)return;retitula(d,"🧰 Comprobaciones del sistema · ");mueve(d,g);cuenta(g)});
  const b=sis.querySelector(":scope > summary > b");if(b&&!/otros sistemas/.test(b.textContent))b.textContent="🧰 Comprobaciones de otros sistemas";
  const quedan=sis.querySelectorAll("details.sisd").length;const n=sis.querySelector(":scope > summary > span.mu");if(n&&n.textContent!==`(${quedan})`)n.textContent=`(${quedan})`;
  if(!quedan)sis.remove()}
 if(cam){const c=[...app.querySelectorAll("details.gd")].find(d=>d!==cam&&!cam.contains(d)&&/^Cámaras, display/i.test(titulo(d)));
  if(c){const g=c.closest("details.ggrp");retitula(c,"📋 Casos · ");cam.appendChild(c);c.classList.add("sisx");if(g)cuenta(g)}
  const g2=cam.closest("details.ggrp");if(g2)cuenta(g2)}}
const cssX=document.createElement("style");cssX.textContent=`details.gd.sisx{margin:10px 0 0!important;border:1px solid var(--bd);border-radius:10px;padding:6px 10px!important;box-shadow:none!important}`;document.head.appendChild(cssX);
/* v1227: los grupos de casos van SIEMPRE después de las cajas de trabajo (LEDs del PLC, Inspección cable a cable, Análisis…);
   con la guía completa un grupo podía quedar entre Seguridad y «LEDs del PLC en reposo» */
function gruposDetras(){if(typeof view!="undefined"&&view!="tec")return;const app=document.getElementById("app");if(!app)return;
 const fijas=[...app.querySelectorAll(':scope > details.gd[data-k="COT"], :scope > details.gd[data-k="INS"], :scope > #ginsc, :scope > #anag, :scope > details.gd.gef, :scope > #gpcot')];
 if(!fijas.length)return;const ult=fijas[fijas.length-1];let ref=ult;
 const kids=[...app.children];const iu=kids.indexOf(ult);
 kids.slice(0,iu).filter(el=>el.matches("details.ggrp")||(el.matches("details.gd")&&!el.matches('.gef,[data-k="SEG"],[data-k="COT"],[data-k="INS"]')&&el.dataset.k&&/^[A-Z]+\d+$/.test(el.dataset.k))).forEach(el=>{ref.after(el);ref=el});
 /* «Comprobaciones de otros sistemas» detrás del último grupo o caso */
 const sis=app.querySelector(':scope > details.gd[data-k="SIS"]');if(!sis)return;
 const casos=[...app.children].filter(el=>el.matches("details.ggrp")||(el.matches("details.gd")&&el.dataset.k&&/^[A-Z]+\d+$/.test(el.dataset.k)&&!el.classList.contains("gef")));
 const lc=casos[casos.length-1];if(lc&&(sis.compareDocumentPosition(lc)&Node.DOCUMENT_POSITION_FOLLOWING))lc.after(sis)}
if(typeof vTec=="function"){const o=vTec;vTec=function(){const r=o.apply(this,arguments);try{agrupa()}catch(e){console.warn("grupos",e)}try{camDentro()}catch(e){}try{sinDuplicados()}catch(e){console.warn("sinDuplicados",e)}try{gruposDetras()}catch(e){}return r}}
new MutationObserver(()=>{try{camDentro()}catch(e){}try{sinDuplicados()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
/* cajas que otras partes abren por código después de pintar: abrir también su grupo */
new MutationObserver(ms=>{for(const m of ms){const d=m.target;if(d.open&&d.parentElement&&d.parentElement.matches("details.ggrp")&&!d.parentElement.open)d.parentElement.open=true}})
 .observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
})();
