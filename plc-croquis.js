/* ===== CROQUIS GENERAL DEL PLC · PBB TKE Barajas =====
   Fuente única del croquis para la PWA y para el PDF (tools/plc-croquis). Lee los globales del propio app
   (window.CABLEADO · rev. J, window.CABLEADO507 · variante 507, window.COMP_PLANOS · nombres de componentes)
   y construye, por módulo y canal: borna del PLC, terminal del módulo (IN/OUT/UT/GND), entrada/salida,
   señal, borneros de paso (regletas -X) y componente de campo, con hilos y folio.

   Variantes:
     "J"   → esquema general rev. J (T87911031210), base de todas las PBB.
     "507" → se usa el cableado propio de la PBB 507 donde está trazado; lo no trazado cae a la rev. J (marcado).

   API (sin DOM, reutilizable en Node para el PDF):
     window.plcCroqModelo(variante)       → {orden:[mod...], mods:{mod:[fila...]}, n}
     window.plcCroqHTML(variante, {mode}) → mode "pdf": documento HTML completo (tabla) · mode "app": HTML interno (tarjetas)
   UI (solo navegador):
     window.plcCroquis(variante)          → abre el overlay a pantalla completa con selector de variante
     window.plcCroquisCierra()
*/
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const tnorm=t=>String(t||"").replace(/^\+/,"");
/* identificación del cable de un tramo: hilo directo (v.h) o núcleo de cable multipolar (v.d, p.ej. "669 BK"/"13"); se omite el color final para igualar el formato */
function hiloTramo(v){
  const w=v&&v[0];if(!w)return "";
  if(w.h!=null&&w.h!=="")return String(w.h).trim();
  if(w.d!=null&&w.d!==""){const d=String(w.d).trim();const n=d.replace(/(\s+[A-Z]{1,5})+$/,"").trim();return n||d;}
  return "";
}

/* nombre del componente de campo desde COMP_PLANOS */
function nomDe(cod){
  const C=window.COMP_PLANOS;if(!Array.isArray(C))return "";
  const c=String(cod||"").split(" ")[0];const f=C.find(a=>a[0]===c);return f?f[1]:"";
}
/* tipo entrada/salida a partir del prefijo de canal (c) y del terminal (k) */
function tipoDe(c,k){
  const p=(c||"").replace(/[0-9_].*$/,"");
  if(p==="DIN")return{e:"ENT",t:"Entrada"};
  if(p==="DIS")return{e:"ENTS",t:"Entrada seg."};
  if(p==="DON")return{e:"SAL",t:"Salida"};
  if(p==="DOS")return{e:"SALS",t:"Salida seg."};
  if(/^UT/.test(k||""))return{e:"UT",t:"UT"};
  if(/^GND/.test(k||""))return{e:"GND",t:"GND"};
  return{e:"OTRO",t:"Analóg./sist."};
}
const CLS={ENT:"ent",ENTS:"ents",SAL:"sal",SALS:"sals",UT:"ut",GND:"gnd",OTRO:"otro"};
const ordB=b=>{const m=String(b).match(/(\d+)\.(\d+)/);return m?(+m[1])*10+(+m[2]):999;};
const ordMod=m=>{const n=String(m).match(/-A(\d+)/);return n?+n[1]:99;};

/* una entrada de CABLEADO → fila del modelo */
function fila(e){
  const nodes=Array.isArray(e.n)?e.n:[];
  const pasos=[],campos=[],seen=new Set();
  const walk=arr=>arr.forEach(x=>{
    if(!x)return;
    if(x.k==="J"&&Array.isArray(x.br)){x.br.forEach(b=>walk(b));return;}
    if(x.k==="B"){const lab=tnorm(x.t)+(x.p?(":"+x.p):"");if(lab&&!seen.has(lab)){seen.add(lab);pasos.push(lab);}}
    else if(x.k==="F"){const t=tnorm(x.t);if(t)campos.push(t+(x.p?" "+x.p:""));}
  });
  walk(nodes);
  let campo="";
  if(campos.length)campo=campos[0];
  else{const fe=nodes.find(x=>x&&x.k==="E"&&tnorm(x.t));if(fe)campo=tnorm(fe.t)+(fe.ps&&fe.ps.length?(" "+fe.ps.join("-")):"");}
  const hil=new Set();
  const gh=arr=>arr.forEach(x=>{if(!x)return;if(x.k==="J"&&x.br){x.br.forEach(b=>gh(b));}(x.v||[]).forEach(w=>{if(w&&w.h)hil.add(w.h);});});
  gh(nodes);
  // recorrido tramo a tramo: cada nodo con el hilo del tramo que llega a él (v), en orden desde el PLC
  const hops=[];
  const walkH=arr=>arr.forEach(x=>{
    if(!x)return;
    if(x.k==="J"&&Array.isArray(x.br)){x.br.forEach(b=>walkH(b));return;}
    if(x.k==="?")return; // nota, sin tramo
    const w=hiloTramo(x.v);
    const pol=x.p||(x.ps&&x.ps.length?x.ps.join("-"):"");
    const t=tnorm(x.t);
    let kind="o",label=t;
    if(x.k==="B"){kind="b";label=t+(pol?":"+pol:"");}
    else if(x.k==="F"){kind="f";label=t+(pol?" "+pol:"");}
    else if(x.k==="E"){kind="e";label=t+(pol?" "+pol:"");}
    else if(x.k==="C"){kind="c";label="común";}
    else if(x.k==="M"){kind="m";label=t||"módulo";}
    hops.push({w:w,label:label,kind:kind});
  });
  walkH(nodes);
  const ti=tipoDe(e.c,e.k);
  return{b:e.b,k:e.k||"",c:e.c||"",e:ti.e,tdesc:ti.t,sig:e.d||"",f:Math.abs(e.f||0),
    pasos:pasos,campo:campo,campoNom:nomDe(campo),hilos:[...hil],hops:hops};
}

/* modelo por módulo, con join rev.J / 507 */
const esPLC=m=>/^[EP]-A\d+$/.test(m); /* módulos reales del PLC (excluye AUX y señales auxiliares de relés/válvulas) */
function modelo(variante){
  const J=window.CABLEADO||{}, V5=window.CABLEADO507||{};
  const mods={};
  const push=(e,revJ)=>{if(!esPLC(e.m))return;const f=fila(e);if(revJ)f.revJ=true;(mods[e.m]=mods[e.m]||[]).push(f);};
  if(variante==="507"){
    // índice m|b del 507 para saber qué canales ya están trazados
    const has=new Set();Object.values(V5).forEach(e=>{if(esPLC(e.m))has.add(e.m+"|"+e.b);});
    Object.values(V5).forEach(e=>push(e,false));
    Object.values(J).forEach(e=>{if(!has.has(e.m+"|"+e.b))push(e,true);});
  }else{
    Object.values(J).forEach(e=>push(e,false));
  }
  Object.keys(mods).forEach(m=>mods[m].sort((a,b)=>ordB(a.b)-ordB(b.b)));
  const orden=Object.keys(mods).sort((a,b)=>{
    const pa=a[0]==="E"?0:1, pb=b[0]==="E"?0:1;
    return pa!==pb?pa-pb:ordMod(a)-ordMod(b);
  });
  let n=0;Object.values(mods).forEach(a=>n+=a.length);
  return{orden:orden,mods:mods,n:n};
}
window.plcCroqModelo=modelo;

/* etiqueta funcional del módulo */
function labMod(rows){
  const cnt={};rows.forEach(r=>{const p=(r.c||"").replace(/[0-9_].*$/,"")||(r.e==="UT"?"UT":r.e==="GND"?"GND":"AI");cnt[p]=(cnt[p]||0)+1;});
  const seg=rows.some(r=>r.e==="ENTS"||r.e==="SALS");
  const t=[];
  if(cnt.DIN)t.push("entradas digitales");
  if(cnt.DON)t.push("salidas digitales");
  if(cnt.DIS)t.push("entradas de seguridad");
  if(cnt.DOS)t.push("salidas de seguridad");
  if(!t.length)t.push(rows.some(r=>/AI/.test(r.sig))?"entradas analógicas":"sistema / alimentación");
  return (seg?"🛡 ":"")+t.join(" + ");
}

/* bloque gráfico (SVG) del módulo: pines con borna + terminal, UT remarcado */
function svgMod(mod,rows){
  const PW=40,PH=54,GAP=6,PADX=14,PADY=40;
  const n=rows.length, w=PADX*2+n*PW+(n-1)*GAP, h=PADY+PH+30;
  const fill={ent:"#dcfce7",ents:"#fef3c7",sal:"#dbeafe",sals:"#fde68a",ut:"#ffedd5",gnd:"#e5e7eb",otro:"#f1f5f9"};
  const stk ={ent:"#16a34a",ents:"#d97706",sal:"#2563eb",sals:"#b45309",ut:"#ea580c",gnd:"#6b7280",otro:"#94a3b8"};
  let pins="";
  rows.forEach((r,i)=>{
    const x=PADX+i*(PW+GAP), c=CLS[r.e], ut=r.e==="UT";
    pins+=`<g class="pcqPin" data-jump="${esc(mod)}|${esc(r.b)}" style="cursor:pointer">`
      +`<rect x="${x}" y="${PADY-4}" width="${PW}" height="${PH+8}" rx="5" fill="transparent"/>`
      +`<rect x="${x}" y="${PADY}" width="${PW}" height="${PH}" rx="4" fill="${fill[c]}" stroke="${stk[c]}" stroke-width="${ut?2.4:1.2}"/>`
      +`<text x="${x+PW/2}" y="${PADY-6}" text-anchor="middle" class="pcqSvgB">${esc(r.b)}</text>`
      +`<text x="${x+PW/2}" y="${PADY+PH/2-1}" text-anchor="middle" class="pcqSvgK ${ut?'pcqSvgKut':''}">${esc(r.k||"—")}</text>`
      +`<text x="${x+PW/2}" y="${PADY+PH/2+13}" text-anchor="middle" class="pcqSvgE">${esc(r.tdesc)}</text></g>`;
  });
  return `<svg class="pcqMod" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    +`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="8" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>`
    +`<text x="${PADX}" y="24" class="pcqSvgTit">${esc(mod)}</text>${pins}</svg>`;
}

/* recorrido eléctrico: nodos encadenados con flechas largas, el hilo del tramo encima de cada flecha, y cierre con flecha hasta el PLC */
function nodoChip(h){
  if(h.kind==="f"){const nm=nomDe(h.label.split(" ")[0]);return `<span class="pcqN nd-f">${esc(h.label)}${nm?` · ${esc(nm)}`:""}</span>`;}
  if(h.kind==="b")return `<span class="pcqN nd-b">${esc(h.label)}</span>`;
  if(h.kind==="e")return `<span class="pcqN nd-e">${esc(h.label)}</span>`;
  if(h.kind==="c")return `<span class="pcqN nd-c">común</span>`;
  if(h.kind==="m")return `<span class="pcqN nd-m">${esc(h.label||"módulo")}</span>`;
  return `<span class="pcqN nd-o">${esc(h.label)}</span>`;
}
const seg=(w,extra)=>`<span class="pcqSeg${extra||""}"><span class="pcqWire">${w?esc(w):""}</span><span class="pcqArrow"></span></span>`;
function flowHTML(r){
  let out=`<span class="pcqN nd-plc">PLC ${esc(r.b)}${r.k?` · ${esc(r.k)}`:""}</span>`;
  (r.hops||[]).forEach(h=>{ out+=seg(h.w)+nodoChip(h); });
  out+=seg(""," pcqSegClose")+`<span class="pcqN nd-plc">PLC</span>`; // cierra el camino hasta el PLC
  return `<div class="pcqPath">${out}</div>`;
}

/* ---- VISTA TABLA (PDF) ---- */
function filaTabla(r,cp){
  const c=CLS[r.e];
  return `<tr class="r-${c}${r.revJ?' r-revj':''}">`
    +`<td class="cB">${esc(r.b)}</td>`
    +`<td class="cK"><span class="kbadge k-${c}">${esc(r.k||"—")}</span></td>`
    +(cp?"":`<td class="cE">${esc(r.tdesc)}</td>`)
    +`<td class="cS">${esc(r.sig)||'<span class="pcqNa">(sin texto)</span>'}${r.revJ?' <span class="revj">rev.J</span>':''}</td>`
    +`<td class="cPath">${flowHTML(r)}</td>`
    +`<td class="cF">${esc(r.f)||""}</td></tr>`;
}
function bloqueTabla(mod,rows,sec,cp){
  return `<section class="modblk"><h3>${esc(mod)} <span class="modlab">${labMod(rows)}</span>${sec?` <span class="modsec">· ${esc(sec)}</span>`:""} <span class="modn">${rows.length} canales</span></h3>`
    +(cp?"":`<div class="svgwrap">${svgMod(mod,rows)}</div>`)
    +`<table class="det"><thead><tr><th>Borna<br>PLC</th><th>Terminal<br>(UT/IN/OUT)</th>${cp?"":"<th>E/S</th>"}<th>Señal</th>`
    +`<th>Recorrido eléctrico · PLC → borneros de paso → campo → PLC (hilo sobre cada tramo)</th><th>Folio</th></tr></thead>`
    +`<tbody>${rows.map(r=>filaTabla(r,cp)).join("")}</tbody></table></section>`;
}

/* ---- VISTA TARJETAS (overlay app) ---- */
function filaCard(mod,r){
  const c=CLS[r.e];
  return `<div class="pcqRow pr-${c}" data-row="${esc(mod)}|${esc(r.b)}">`
    +`<div class="pcqH"><span class="pcqB">${esc(r.b)}</span><span class="pcqK k-${c}">${esc(r.k||"—")}</span>`
    +`<span class="pcqE">${esc(r.tdesc)}</span>${r.revJ?'<span class="revj">rev.J</span>':''}<span class="pcqF">${r.f?("f"+esc(r.f)):""}</span></div>`
    +`<div class="pcqS">${esc(r.sig)||'<span class="pcqNa">(sin texto)</span>'}</div>`
    +`<div class="pcqFlow">${flowHTML(r)}</div>`
    +`</div>`;
}
function bloqueCard(mod,rows){
  return `<section class="pcqBlk"><h3>${esc(mod)} <span class="modlab">${labMod(rows)}</span> <span class="modn">${rows.length}</span></h3>`
    +`<div class="pcqSvgWrap">${svgMod(mod,rows)}</div>`
    +`<div class="pcqCards">${rows.map(r=>filaCard(mod,r)).join("")}</div></section>`;
}

/* leyenda compartida: por cada color, concepto/significado + definición técnica y lógica ARRIBA, y el color debajo; en columna */
const LEG=[
 {c:"ent", et:"IN01", ti:"Entrada digital (DIN)",
  tx:"<b>Qué es:</b> lo que el PLC <b>lee</b> del campo. <b>Lógica:</b> la borna está configurada como entrada; el módulo convierte el estado de un contacto de campo en un bit — 24&nbsp;V presentes = 1 (activo), 0&nbsp;V = 0 — y el programa decide con ese bit."},
 {c:"sal", et:"OUT01", ti:"Salida digital (DON)",
  tx:"<b>Qué es:</b> la <b>orden</b> que el PLC manda al campo. <b>Lógica:</b> el programa pone el bit a 1 y el módulo entrega 24&nbsp;V por esa borna para excitar una bobina de relé/contactor o encender un piloto."},
 {c:"ents", et:"IN0xS", ti:"Entrada de seguridad (DIS)",
  tx:"<b>Qué es:</b> entrada vigilada por el <b>módulo de seguridad</b> (fail-safe). <b>Lógica:</b> canal de doble vía con pulsos de test que lee setas, finales de carrera y barreras; si falta la señal o hay discrepancia entre los dos canales, la seguridad cae (abren E-K0/E-K0.1)."},
 {c:"sals", et:"OUT·S", ti:"Salida de seguridad (DOS)",
  tx:"<b>Qué es:</b> <b>salida</b> del módulo de seguridad (fail-safe). <b>Lógica:</b> gobierna las bobinas de los contactores de seguridad E-K0/E-K0.1; cuando la seguridad cae, se desexcita y corta la potencia de la máquina."},
 {c:"ut", et:"UT", ti:"UT · alimentación / retorno del sensor",
  tx:"<b>Qué es:</b> terminal de <b>prueba/alimentación</b> del sensor en el módulo de seguridad. <b>Lógica:</b> salida de pulsos que alimenta el sensor de 2 polos; el retorno entra por la <code>IN0xS</code> emparejada. Permite detectar cortocircuitos y cruces en el cableado del sensor."},
 {c:"gnd", et:"GND", ti:"GND / 0 V",
  tx:"<b>Qué es:</b> referencia de <b>0&nbsp;V</b> (masa) del módulo. <b>Lógica:</b> borna de 0&nbsp;V común que cierra el circuito de las entradas y salidas. En campo es el hilo <b>205</b>."}
];
function leyenda(){
  return `<div class="pcqLeg">`
    +LEG.map(l=>`<div class="pcqLegIt"><div class="pcqLegTxt"><span class="pcqLegTi">${l.ti}</span>${l.tx}</div>`
      +`<div class="pcqLegSw"><span class="kbadge k-${l.c}">${esc(l.et)}</span></div></div>`).join("")
    +`</div>`;
}

const CSSCOM=`
.pcqLeg{display:flex;flex-direction:column;gap:7px;margin:8px 0}
.pcqLegIt{border:1px solid #e2e8f0;border-radius:8px;padding:7px 9px;background:#fff}
.pcqLegTxt{font-size:11px;line-height:1.45;color:#334155;margin-bottom:6px}
.pcqLegTi{display:block;font-weight:700;color:#0f172a;font-size:12px;margin-bottom:2px}
.pcqLegSw{line-height:1}
.pcqSvgTit{font-size:13px;font-weight:700;fill:#0f172a}
.pcqSvgB{font-size:10px;font-weight:700;fill:#0f172a}
.pcqSvgK{font-size:9px;font-weight:700;fill:#0f172a}.pcqSvgKut{fill:#c2410c}
.pcqSvgE{font-size:6.5px;fill:#64748b}
.kbadge,.pcqK{display:inline-block;padding:1px 6px;border-radius:4px;font-weight:700;font-size:10px;border:1.2px solid}
.k-ent{background:#dcfce7;border-color:#16a34a;color:#166534}
.k-ents{background:#fef3c7;border-color:#d97706;color:#92400e}
.k-sal{background:#dbeafe;border-color:#2563eb;color:#1e40af}
.k-sals{background:#fde68a;border-color:#b45309;color:#92400e}
.k-ut{background:#ffedd5;border-color:#ea580c;color:#c2410c}
.k-gnd{background:#e5e7eb;border-color:#6b7280;color:#374151}
.k-otro{background:#f1f5f9;border-color:#94a3b8;color:#475569}
.pcqArr{color:#94a3b8;margin:0 3px;font-weight:700}
.pcqNa{color:#cbd5e1}
.pcqPath{display:flex;flex-wrap:wrap;align-items:flex-end;gap:3px 0}
.pcqN{display:inline-block;border-radius:5px;padding:1px 6px;font-size:11px;font-weight:600;white-space:nowrap;border:1px solid;margin-bottom:5px}
.nd-plc{background:#0f172a;color:#fff;border-color:#0f172a}
.nd-b{background:#eef2ff;border-color:#c7d2fe;color:#3730a3}
.nd-e{background:#f1f5f9;border-color:#cbd5e1;color:#334155}
.nd-f{background:#dcfce7;border-color:#16a34a;color:#166534}
.nd-c{background:#e5e7eb;border-color:#9ca3af;color:#374151}
.nd-m{background:#f8fafc;border-color:#cbd5e1;color:#475569}
.nd-o{background:#f8fafc;border-color:#e2e8f0;color:#64748b}
.pcqSeg{display:inline-flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:46px}
.pcqWire{font-size:9px;color:#b45309;font-weight:700;line-height:1.1;min-height:11px}
.pcqArrow{position:relative;width:38px;height:0;border-top:2px solid #94a3b8;margin-bottom:8px}
.pcqArrow::after{content:"";position:absolute;right:-1px;top:-4px;border-left:7px solid #94a3b8;border-top:4px solid transparent;border-bottom:4px solid transparent}
.pcqSegClose .pcqArrow{border-top-style:dashed}
.revj{display:inline-block;background:#fee2e2;border:1px solid #fca5a5;color:#991b1b;border-radius:3px;padding:0 4px;font-size:9px;font-weight:700;margin-left:4px}
`;

/* documento HTML completo para el PDF (tabla) */
function htmlPDF(variante,opt){
  const pr=!!(opt&&opt.print); // modo imprimir: un módulo por página A4 (apaisado)
  const cp=!!(opt&&opt.compact); // modo vertical compacto: varios módulos por página A4
  const M=modelo(variante);
  const hoy=new Date().toLocaleDateString("es-ES",{day:"2-digit",month:"long",year:"numeric"});
  const esV5=variante==="507";
  const tit=esV5?"Croquis general del PLC · PBB 507":"Croquis general del PLC · PBB TKE Barajas";
  const fuente=esV5?"Cableado propio de la PBB 507 (T87911031230); lo no trazado en la 507 cae a la rev. J y se marca «rev.J»."
                   :"Esquema general rev. J (T87911031210).";
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>
@page{size:A4 landscape;margin:12mm 10mm 14mm}
*{box-sizing:border-box}
body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;margin:0;font-size:9.5px;line-height:1.3}
h1{font-size:20px;margin:0 0 2px}
h2{font-size:14px;margin:18px 0 8px;padding:5px 10px;background:#0f172a;color:#fff;border-radius:6px}
h3{font-size:12.5px;margin:0 0 6px;display:flex;align-items:baseline;gap:10px}
.modlab{font-weight:600;color:#334155;font-size:10px}.modn{margin-left:auto;font-weight:600;color:#64748b;font-size:9px}
.sub{color:#475569;font-size:10px;margin:0 0 10px}
.cover{border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;margin-bottom:12px;background:#f8fafc}
.key{font-size:9.5px;color:#334155;margin-bottom:4px}
.modblk{margin:0 0 14px;page-break-inside:avoid}
.svgwrap{overflow:hidden;margin-bottom:6px}svg.pcqMod{max-width:100%;height:auto}
table.det{width:100%;border-collapse:collapse}
.det th{background:#e2e8f0;border:1px solid #cbd5e1;padding:3px 5px;text-align:left;font-size:8.5px;vertical-align:bottom}
.det td{border:1px solid #e2e8f0;padding:2.5px 5px;vertical-align:top}
.det .kbadge{font-size:8.5px}
.det .pcqN{font-size:8.5px}.det .pcqSeg{min-width:42px}.det .pcqArrow{width:34px}.det .pcqWire{font-size:8px}
.cB{font-weight:700;text-align:center;width:36px}.cK{white-space:nowrap;width:70px}.cE{white-space:nowrap;width:62px;color:#475569}
.cS{min-width:130px}.cPath{min-width:440px}.cF{text-align:center;color:#64748b;width:36px}
tr.r-ut td,tr.r-gnd td{background:#fafafa;color:#64748b}
tr.r-revj td{background:#fff7ed}
.foot{margin-top:4px;color:#94a3b8;font-size:8px;text-align:center}
.modsec{font-weight:600;color:#64748b;font-size:9px}
.det tr{page-break-inside:avoid}
${CSSCOM}
${pr?`
h2{display:none}
.cover{page-break-after:always}
.modblk{page-break-before:always;page-break-inside:auto;margin:0}
.modblk h3{margin-top:0}
`:""}
${cp?`
@page{size:A4 portrait;margin:10mm 8mm 13mm}
body{font-size:8px}
h1{font-size:15px}
h2{font-size:11px;margin:12px 0 6px;padding:3px 8px}
.sub{font-size:8px}
.cover{padding:8px 10px;margin-bottom:8px}
.key{font-size:8px}
.modblk{margin:0 0 9px;page-break-inside:avoid}
.modblk h3{font-size:10.5px;margin:0 0 3px}
.det th{font-size:7.5px;padding:2px 4px}
.det td{padding:1.5px 4px}
.det .kbadge{font-size:7.5px}
.det .pcqN{font-size:7px;padding:0 4px;margin-bottom:3px}
.det .pcqSeg{min-width:28px}.det .pcqArrow{width:20px}.det .pcqWire{font-size:6.5px}
.cS{min-width:90px}.cPath{min-width:0}
.pcqLeg{flex-direction:row;flex-wrap:wrap;gap:4px}
.pcqLegIt{flex:1 1 31%;padding:4px 6px}
.pcqLegTxt{font-size:7.5px;margin-bottom:3px}.pcqLegTi{font-size:8.5px}
`:""}
</style></head><body>
<h1>${esc(tit)}</h1>
<p class="sub">UT / terminal de cada canal · entradas y salidas · bornas del PLC y borneros de paso hacia el campo. ${esc(fuente)} ${M.n} canales · ${M.orden.length} módulos · ${hoy}.</p>
<div class="cover">
<div class="key"><b>Cómo leer:</b> <b>Borna PLC</b> (p.ej. <code>2.4</code>) → <b>Terminal</b> del módulo (<code>IN</code> entrada, <code>OUT</code> salida, <code>UT</code> alim./retorno del sensor de seguridad, <code>GND</code> 0&nbsp;V) → <b>Borneros de paso</b> (regletas <code>-X</code>) → <b>Componente de campo</b>. Cada canal de seguridad usa una entrada <code>IN0xS</code> y su <code>UTx</code> emparejada; los UT van remarcados.</div>
${leyenda()}
</div>
<h2>Armario eléctrico · módulos E-A0 … E-A10</h2>
${M.orden.filter(m=>m[0]==="E").map(m=>bloqueTabla(m,M.mods[m],pr?"Armario eléctrico":"",cp)).join("")}
<h2>Pupitre · módulos P-A0 … P-A7</h2>
${M.orden.filter(m=>m[0]==="P").map(m=>bloqueTabla(m,M.mods[m],pr?"Pupitre":"",cp)).join("")}
<p class="foot">PWA TKE MAINTENANCE · PBB TKE Barajas · netlist CABLEADO${esV5?"507":""}. Verificar siempre contra el plano antes de actuar.</p>
</body></html>`;
}

/* HTML interno (tarjetas) para el overlay */
function htmlApp(variante){
  const M=modelo(variante);
  const arm=M.orden.filter(m=>m[0]==="E"), pup=M.orden.filter(m=>m[0]==="P");
  return `<div class="pcqIntro">Borna PLC → terminal (<b>UT</b>/IN/OUT) → borneros de paso → componente de campo. ${M.n} canales · ${M.orden.length} módulos. <b>Toca un pin del módulo</b> para saltar a su canal.${variante==="507"?' <b>Variante PBB 507</b>: canales marcados <span class="revj">rev.J</span> no están trazados en la 507 y se muestran con la ruta de la rev. J.':''}</div>`
    +leyenda()
    +`<h4 class="pcqSec">Armario eléctrico · E-A0 … E-A10</h4>`
    +arm.map(m=>bloqueCard(m,M.mods[m])).join("")
    +`<h4 class="pcqSec">Pupitre · P-A0 … P-A7</h4>`
    +pup.map(m=>bloqueCard(m,M.mods[m])).join("");
}

window.plcCroqHTML=(variante,opt)=> (opt&&opt.mode==="app") ? htmlApp(variante) : htmlPDF(variante,opt);

/* ---------- overlay (solo navegador) ---------- */
function css(){
  if(document.getElementById("pcqCss"))return;
  const s=document.createElement("style");s.id="pcqCss";s.textContent=`
#pcqCapa{position:fixed;inset:0;z-index:64;background:#f1f5f9;color:#0f172a;display:none;overflow:auto;-webkit-overflow-scrolling:touch}
#pcqCapa .pcqIn{max-width:860px;margin:0 auto;padding:12px 12px 80px}
#pcqCapa h2{font-size:17px;margin:4px 0 2px}
#pcqCapa .pcqTop{position:sticky;top:0;z-index:2;background:#f1f5f9;padding:6px 0 8px;margin:-4px 0 6px;border-bottom:1px solid #cbd5e1}
#pcqCapa .pcqSel{display:flex;gap:6px;margin-top:6px}
#pcqCapa .pcqSel button{flex:1;padding:8px 6px;border-radius:8px;border:1.5px solid #cbd5e1;background:#fff;color:#334155;font-size:13px;font-weight:600}
#pcqCapa .pcqSel button.on{background:#0f172a;color:#fff;border-color:#0f172a}
#pcqCapa .pcqX{position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;width:42px;height:42px;border-radius:50%;border:2px solid #0f172a33;background:#fff;color:#0f172a;font-size:20px;z-index:65}
#pcqCapa .pcqIntro{font-size:12px;color:#475569;margin:6px 0}
#pcqCapa .pcqSec{font-size:13px;margin:16px 0 8px;padding:5px 10px;background:#0f172a;color:#fff;border-radius:6px}
#pcqCapa .pcqBlk{margin:0 0 14px}
#pcqCapa .pcqBlk h3{font-size:13px;margin:0 0 6px;display:flex;align-items:baseline;gap:8px}
#pcqCapa .pcqSvgWrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-bottom:8px;padding-bottom:4px}
#pcqCapa svg.pcqMod{height:auto}
#pcqCapa .pcqCards{display:flex;flex-direction:column;gap:6px}
#pcqCapa .pcqRow{border:1px solid #e2e8f0;border-left:4px solid #94a3b8;border-radius:8px;padding:7px 9px;background:#fff}
#pcqCapa .pcqRow.r-ent{border-left-color:#16a34a}
#pcqCapa .pcqRow.r-ents{border-left-color:#d97706}
#pcqCapa .pcqRow.r-sal{border-left-color:#2563eb}
#pcqCapa .pcqRow.r-sals{border-left-color:#b45309}
#pcqCapa .pcqRow.r-ut{border-left-color:#ea580c;background:#fff7ed}
#pcqCapa .pcqRow.r-gnd{border-left-color:#6b7280;background:#f8fafc}
#pcqCapa .pcqRow{transition:box-shadow .2s,border-color .2s}
#pcqCapa .pcqRow.pcqHit{box-shadow:0 0 0 3px #f59e0b;border-color:#f59e0b}
#pcqCapa .pcqPin:active rect:last-of-type{opacity:.55}
#pcqCapa .pcqH{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#pcqCapa .pcqB{font-weight:800;font-size:14px}
#pcqCapa .pcqE{font-size:11px;color:#64748b}
#pcqCapa .pcqF{margin-left:auto;font-size:10px;color:#94a3b8}
#pcqCapa .pcqS{font-weight:600;font-size:12.5px;margin:3px 0 4px}
#pcqCapa .pcqFlow{font-size:11.5px;line-height:1.7}
#pcqCapa .pcqPlc{display:inline-block;background:#0f172a;color:#fff;border-radius:4px;padding:0 6px;font-size:10px;font-weight:700}
#pcqCapa .pcqCampo{font-size:11.5px}
#pcqCapa .pcqHil{font-size:10.5px;color:#64748b;margin-top:3px}
${CSSCOM}`;
  document.head.appendChild(s);
}
let VAR="J";
function pinta(){const c=document.getElementById("pcqContenido");if(c)c.innerHTML=htmlApp(VAR);}
window.plcCroquis=function(variante){
  if(typeof window.CABLEADO!=="object"){if(window.msg)msg("Cableado del PLC no cargado");return;}
  css();VAR=variante==="507"?"507":"J";
  let capa=document.getElementById("pcqCapa");
  if(!capa){capa=document.createElement("div");capa.id="pcqCapa";document.body.appendChild(capa);}
  capa.innerHTML=`<button class="pcqX" onclick="plcCroquisCierra()" aria-label="Cerrar">✕</button>`
    +`<div class="pcqIn"><div class="pcqTop"><h2>Croquis general del PLC</h2>`
    +`<div class="pcqSel"><button id="pcqVJ" class="${VAR==="J"?"on":""}" onclick="plcCroqVar('J')">General (rev. J)</button>`
    +`<button id="pcqV5" class="${VAR==="507"?"on":""}" onclick="plcCroqVar('507')">PBB 507</button></div></div>`
    +`<div id="pcqContenido"></div></div>`;
  pinta();
  capa.onclick=function(e){
    const g=e.target.closest&&e.target.closest(".pcqPin");if(!g)return;
    const key=g.getAttribute("data-jump");if(key)plcCroqSalta(key);
  };
  capa.style.display="block";document.documentElement.style.overflow="hidden";capa.scrollTop=0;
  try{history.pushState({pcq:1},"");}catch(e){}
};
/* al pulsar un pin (entrada/salida) del bloque del módulo, salta a la tarjeta de ese canal y la resalta */
window.plcCroqSalta=function(key){
  const capa=document.getElementById("pcqCapa");if(!capa)return;
  const card=capa.querySelector('.pcqRow[data-row="'+key.replace(/"/g,'')+'"]');
  if(!card)return;
  card.scrollIntoView({behavior:"smooth",block:"center"});
  capa.querySelectorAll(".pcqRow.pcqHit").forEach(x=>x.classList.remove("pcqHit"));
  card.classList.add("pcqHit");
  clearTimeout(window.__pcqHitT);window.__pcqHitT=setTimeout(()=>card.classList.remove("pcqHit"),1800);
};
window.plcCroqVar=function(v){VAR=v==="507"?"507":"J";
  const bj=document.getElementById("pcqVJ"),b5=document.getElementById("pcqV5");
  if(bj)bj.classList.toggle("on",VAR==="J");if(b5)b5.classList.toggle("on",VAR==="507");
  pinta();const c=document.getElementById("pcqCapa");if(c)c.scrollTop=0;
};
window.plcCroquisCierra=function(){const c=document.getElementById("pcqCapa");if(!c)return;
  c.style.display="none";document.documentElement.style.overflow="";};
if(window.addEventListener)window.addEventListener("popstate",()=>{const c=document.getElementById("pcqCapa");if(c&&c.style.display==="block"){c.style.display="none";document.documentElement.style.overflow="";}});
})();
