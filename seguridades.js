/* ===== v1274-v1276 (11/12/2026): «Safety» · DOCUMENTO VIVO DE LOS CANALES DE SEGURIDAD =====
   Botón «Safety» en la barra lateral izquierda, al lado de «Check». Abre a pantalla completa el documento de revisión de los
   canales de seguridad (E-A8 · E-A9 · E-A10 → E-A6 → E-K0 / E-K0.1), el mismo del PDF provisional del 11/12/2026, pero
   GENERADO EN EL MOMENTO con los datos actuales de la PWA: cableado verificado (window.CABLEADO, con sus correcciones de campo),
   revisiones de campo (docs/revisiones-campo.json) y la tabla de contactores de abajo (DONDE_K0). Cualquier corrección del cableado
   o revisión confirmada sale sola la próxima vez que se abre: no hay que rehacer el PDF.
   · Buscador de texto: resalta en el documento (también dentro de los croquis) y ▲ ▼ salta entre coincidencias.
   · Índice: salta a cada sección.
   · 🖨 PDF: abre la impresión del documento («Guardar como PDF»).
   Mientras esté en revisión lleva el sello «PROVISIONAL · PARA REVISIÓN EN CAMPO». ===== */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COMUN={"613":"+24 V seguridades · hilo 613 · E-X68:6 (E-Q30.4, 8 A)","189":"+24 V común de entradas · hilo 189 · E-X68:1 (E-Q30.3, 10 A)","205":"0 V · hilo 205 · E-X68:2","332":"+24 V pupitre · hilo 332 · P-X92:1 (P-Q30.2)"};
const COL={safe:["#fff4c2","#c99a00"],plc:["#e2f5e6","#2e8b47"],bor:["#eef0f4","#6b7280"],eq:["#ffe8d6","#e0640a"],com:["#e3edff","#2f6fe0"],fin:["#f3e8ff","#7c3aed"],out:["#ffe1e1","#c62828"]};
const TIPOS={safe:"Módulo safety",plc:"Módulo PLC",bor:"Bornero de paso",eq:"Elemento de campo",com:"Alimentación / común",fin:"Fin / retorno",out:"Salida"};
const SAFE=["E-A6","E-A8","E-A9","E-A10"];
/* Dónde intervienen E-K0 / E-K0.1 · se edita aquí (fuente: cableado verificado PWA, fichas de componente y OCR de los planos rev. J) */
const DONDE_K0=[
 ["E-K0","Bobina A1-A2","E-A6 3.1 (OUT1_Ch1) → hilo 616 → A1 · A2 → hilo 617 → E-A6 3.3 (GND)","64","Cableado verificado PWA"],
 ["E-K0","Contacto NC 21-22","E-X68:1 (+24 V común 189) → 21-22 → hilo 250 → E-A0 1.1 (IN01 «Estado E-K0 · línea de seguridades»)","52 · 40","Cableado verificado PWA"],
 ["E-K0","Potencia 1/L1-2/T1, 3/L2-4/T2, 5/L3-6/T3","Entrada desde el Distribloc E-X72 (llegada E-X11 · ECBTH-W1 4×16 del CBTH); salida hacia los automáticos de potencia (referencias a E-Q1, E-Q3, E-Q40)","13 · 14","OCR del plano · revisar"],
 ["E-K0","Contacto 23-24","En el circuito de E-K26 (2/T1 → hilo 122 → E-K0 23) y E-K1; E-K0:24 referenciado desde los folios 32-33 (variadores E-U1 / E-U2)","31 · 32 · 33","OCR del plano · revisar"],
 ["E-K0.1","Bobina A1-A2","E-A6 4.1 (OUT1_Ch2) → hilo 618 → A1 (+) · A2 → hilo 619 → E-A6 4.3 (GND)","64","Cableado verificado PWA"],
 ["E-K0.1","Contacto NC 21-22","P-X92:1 (+24 V pupitre 332) → P-X92.1:7 → EP-W4·7 → E-X68.1:7 → 22-21 → hilo 741 → E-X68.1:5 → EP-W4·5 → P-X92.1:5 → P-A5 4.1 (IN06)","85","Cableado verificado PWA"],
 ["E-K0.1","Potencia 1/L1-2/T1, 3/L2-4/T2","Tras E-Q150 (2P 16 A) hacia los motores de cabina (hilos 39/40 → 51/52 · C-X51 · EC-W1)","18 · 26","OCR del plano · revisar"],
 ["E-K0.1","Potencia 5/L3-6/T3","SAI → E-S0.1 → E-X66:1-2 → E-Q24 (2P 6 A) → E-K0.1 → E-K24 → frenos de traslación T-Y1 / T-Y2 (H-X52)","29 · 30","Ficha de componente E-Q24 + OCR · revisar"],
 ["E-K0 / E-K0.1","Montaje","Armario E, fila de potencia: Distribloc E-X72 · E-K0 · E-K0.1 · E-K1. E-K0.1 = Schneider LC1D09BD 24 VDC","—","Fotos de campo PWA"],
 ["E-K0 / E-K0.1","Alarmas","011 Línea de seguridades activada · 013 Alarma de seguridad principal · 024 Contactor de seguridades 2 (E-K0.1) · 065 Fallo Auto: línea de seguridades","—","Catálogo PWA"]];
let C={},REV=[];
const via=n=>(n.v||[]).map(w=>w.h?`hilo ${w.h} ${w.c||""}`.trim():w.m?`${w.m} · ${w.d||""}`.replace(/ · $/,""):"").filter(Boolean).join(" / ");
/* v1276: descripción del componente de campo (catálogo de planos COMP_PLANOS y Componentes de campo COMP_CAMPO) */
const MANUAL={"CBTH:SETA-AO":"Seta de emergencia del AO · CBTH","IT-S3(TUNEL)":"FC freno túnel B","IT-S3(CABIZ)":"FC freno cabina","IT-S3(CABDE)":"FC freno cabina"};
function descComp(t,e){const c=String(t||"").replace(/^[+-]/,"");if(MANUAL[c])return MANUAL[c];
 const base=c.replace(/'+\(.*\)$|'+$|\(.*\)$/,"");const pos=/\(INF\)/.test(c)?" inferior":/\(SUP\)/.test(c)?" superior":"";
 const P=(window.COMP_PLANOS||[]).find(x=>x[0]===base),K=(window.COMP_CAMPO||[]).find(x=>x.id===base);let d=(P&&P[1])||(K&&K.t)||"";
 if(e&&/ANTIATRAPAMIENTO/i.test(e.d||"")&&/'/.test(c))d="Antiatrapamiento "+String(e.d).toLowerCase().replace(/^antiatrapamiento\s*/,"");
 return d?d+pos:""}
function nodo(n,e){const k=n.k,t=String(n.t||"").replace(/^[+-]/,"");
 if(k=="B")return{r:t,b:String(n.p??""),d:n.d||"bornero de paso",tipo:"bor",f:n.f};
 if(k=="E"){const dc=descComp(t,e);const dd=String(n.d||"").trim();return{r:t,b:(n.ps||[]).join("-"),d:dc||(dd&&!/^[\d\s-]+$/.test(dd)?dd:"elemento de campo"),dc,tipo:"eq",f:n.f}}
 if(k=="M"){if(t)return{r:t,b:String(n.p??""),d:n.l||"módulo",tipo:"safe",f:n.f};
  return{r:e.m,b:n.l||"",d:/^UT/.test(n.l||"")?"salida de test "+n.l:(n.l||""),tipo:SAFE.includes(e.m)?"safe":"plc",f:n.f}}
 if(k=="F")return{r:t,b:String(n.p??""),d:n.d||"fin del circuito",tipo:"fin",f:n.f};
 if(k=="C"){const h=String(n.w||"").split(/\s+/)[0];return{r:"Común",b:h,d:COMUN[h]||n.w||"",tipo:"com",f:n.f}}
 if(k=="P")return{r:t,b:"",d:"punto del relé",tipo:"eq",f:n.f};
 return null}
function cadena(key,invertir){const e=C[key];
 const ent={r:e.m,b:e.b,d:`${e.k||""} · ${e.d||""}`.replace(/^ · | · $/g,""),tipo:SAFE.includes(e.m)?"safe":(e.m!="AUX"?"plc":"bor"),f:e.f};
 const notas=(e.n||[]).filter(n=>n.k=="?"&&n.x).map(n=>n.x);
 let L=e.m=="AUX"?[]:[ent];(e.n||[]).forEach(n=>{const x=nodo(n,e);if(!x)return;x.via=via(n);L.push(x)});
 if(invertir){const R=L.slice().reverse().map(x=>Object.assign({},x));R.forEach((x,i)=>{x.via=i==0?"":L[L.length-i].via});L=R}
 return{e,L,notas}}
function svgCadena(L,porcol){porcol=porcol||9;const BW=196,BH=46,GAP=30,CW=238,X0=34;const cols=[];for(let i=0;i<L.length;i+=porcol)cols.push(L.slice(i,i+porcol));
 const H=14+Math.min(L.length,porcol)*(BH+GAP)+10,W=X0+cols.length*CW,let_="ABCDEFG";let o="";
 cols.forEach((col,ci)=>{const x=X0+ci*CW;let y=14;
  col.forEach((n,j)=>{if(j>0){const y0=y-GAP;o+=`<line x1="${x+BW/2}" y1="${y0}" x2="${x+BW/2}" y2="${y}" stroke="#555" stroke-width="2"/>`;if(n.via)o+=`<text x="${x+BW/2+6}" y="${y0+GAP/2+4}" font-size="9.5" fill="#555">${E(n.via.slice(0,40))}</text>`}
   else if(ci>0){o+=`<circle cx="${x+BW/2}" cy="${y-7}" r="7" fill="#555"/><text x="${x+BW/2}" y="${y-3.5}" font-size="9" font-weight="800" fill="#fff" text-anchor="middle">${let_[ci-1]}</text>`;if(n.via)o+=`<text x="${x+BW/2+12}" y="${y-3}" font-size="9.5" fill="#555">${E(n.via.slice(0,34))}</text>`}
   const [bg,bd]=COL[n.tipo]||COL.bor;o+=`<rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="9" fill="${bg}" stroke="${bd}" stroke-width="1.6"${n.tipo=="com"?' stroke-dasharray="5 4"':""}/>`;
   const sep=n.tipo=="eq"||n.tipo=="com"?" ":":";o+=`<text x="${x+9}" y="${y+19}" font-size="13.5" font-weight="800" fill="#1d1d1f">${E(n.r)}${n.b?`<tspan fill="${bd}">${E(sep+n.b)}</tspan>`:""}</text>`;
   let d=n.d||"";if(n.f&&n.tipo!="com")d=d?`${d} · f.${n.f}`:`folio ${n.f}`;o+=`<text x="${x+9}" y="${y+35}" font-size="9.6" fill="#444">${E(d.slice(0,40))}</text>`;y+=BH+GAP});
  if(ci<cols.length-1){const yb=y-GAP;o+=`<line x1="${x+BW/2}" y1="${yb}" x2="${x+BW/2}" y2="${yb+8}" stroke="#555" stroke-width="2"/><circle cx="${x+BW/2}" cy="${yb+15}" r="7" fill="#555"/><text x="${x+BW/2}" y="${yb+18.5}" font-size="9" font-weight="800" fill="#fff" text-anchor="middle">${let_[ci]}</text>`}});
 return `<svg viewBox="0 0 ${W} ${H}" width="${Math.round(W*0.92)}" xmlns="http://www.w3.org/2000/svg" font-family="Helvetica,Arial,sans-serif">${o}</svg>`}
const pto=n=>`${n.r}${n.b?(n.tipo=="eq"||n.tipo=="com"?" ":":")+n.b:""}`;
function tabla(L){return '<table class="t"><colgroup><col style="width:5%"><col style="width:19%"><col style="width:21%"><col style="width:14%"><col style="width:33%"><col style="width:8%"></colgroup><tr><th>#</th><th>Conductor de llegada</th><th>Punto</th><th>Tipo</th><th>Descripción</th><th>Folio</th></tr>'+L.map((n,i)=>`<tr><td>${i+1}</td><td>${E(n.via||"—")}</td><td><b>${E(n.r)}</b>${n.b?E((n.tipo=="eq"||n.tipo=="com"?" ":":")+n.b):""}</td><td>${TIPOS[n.tipo]||""}</td><td>${E(n.d||"")}</td><td>${E(n.f||"")}</td></tr>`).join("")+"</table>"}
const bloque=L=>`<div class="sv${L.length<=9?" uno":""}">${svgCadena(L)}</div>${tabla(L)}`; /* v1276: la tabla siempre debajo del croquis, a todo el ancho */
function campo(L){const eqs=[],bors=[],cab=[],hil=[];L.forEach(n=>{if(n.tipo=="eq")eqs.push(`${n.r} ${n.b}`.trim()+(n.dc?` (${n.dc})`:""));if(n.tipo=="bor"){const s=`${n.r}:${n.b}`;if(!bors.includes(s))bors.push(s)}
 (n.via||"").split(" / ").forEach(p=>{const m=p.match(/^([A-Z]+[A-Z0-9-]*-W\d+)/);if(m&&!cab.includes(m[1]))cab.push(m[1])});(n.via||"").replace(/hilo (\d+)/g,(_,h)=>{if(!hil.includes(h))hil.push(h)})});return{eqs,bors,cab,hil}}
function origenDe(e,L){const o=L[0];if(!o)return"—";if(o.tipo=="com")return o.d;if(o.tipo=="safe"&&/^UT/.test(o.b))return`${o.r} ${o.b} (salida de test del propio módulo)`;return pto(o)}
const par=(k,d)=>{const [m,b,f]=k.split("|");const k2=`${m}|${b[0]}.${d}|${f}`;return C[k2]?k2:null};
function entradas(){const K=Object.keys(C).filter(k=>/^E-A(8|9|10)\|\d\.1\|/.test(k));const ord=k=>["E-A8","E-A9","E-A10"].indexOf(k.split("|")[0])*100+parseFloat(k.split("|")[1]);return K.sort((a,b)=>ord(a)-ord(b))}
const id=k=>"sg_"+k.replace(/[^\w]/g,"_");
function secEntrada(k){const {e,L,notas}=cadena(k,true);const c=campo(L);const ut=par(k,2),g=par(k,3);const extra=[];
 if(ut){const u=cadena(ut,false);notas.push(...u.notas);if(u.L.length>1)extra.push(`<p class="mini"><b>${E(u.e.m)} ${E(u.e.b)} (${E(u.e.k||"")})</b> · recorrido desde la salida de test: ${u.L.map(n=>E(pto(n))).join(" → ")}</p>`)}
 if(g){const q=cadena(g,false);extra.push(`<p class="mini"><b>${E(q.e.m)} ${E(q.e.b)} (GND / 0 V del sensor)</b>: ${q.L.slice(1).map(n=>E(pto(n))+(n.via?` <i>(${E(n.via)})</i>`:"")).join(" → ")}</p>`)}
 const rv=REV.filter(r=>r.modulo==e.m&&(String(r.borna||"").includes(e.b)||String(r.borna||"").includes(e.k||"~"))).map(r=>`<div class="rev">⚠ <b>${E(r.id)} · revisión en campo ${E(String(r.estado||"").toUpperCase())}</b>: ${E(String(r.nota||"").slice(0,420))}</div>`).join("");
 return `<section class="cir" id="${id(k)}"><h3>${E(`${e.m} ${e.b} · ${e.k||""} · ${e.d||""}`)} <span class="fol">folio ${E(e.f||"")}</span></h3>
<div class="res"><div><b>Origen (24 V):</b> ${E(origenDe(e,L))}</div><div><b>Destino:</b> entrada ${E(e.m)} ${E(e.b)} (${E(e.k||"")})</div>
<div><b>Elementos de campo:</b> ${E(c.eqs.join(", ")||"—")}</div><div><b>Borneros de paso:</b> ${E(c.bors.join(", ")||"—")}</div>
<div><b>Mangueras:</b> ${E(c.cab.join(", ")||"—")} · <b>Hilos:</b> ${E(c.hil.join(", ")||"—")}</div></div>
${notas.map(x=>`<p class="nota">📐 ${E(x)}</p>`).join("")}${extra.join("")}${rv}${bloque(L)}</section>`}
function secSalida(k){if(!C[k])return"";const {e,L,notas}=cadena(k,false);if(e.m=="E-A6"&&L[0])L[0].tipo="out";
 return `<section class="cir" id="${id(k)}"><h3>${E(`${e.m} ${e.b} · ${e.k||""} · ${e.d||""}`)} <span class="fol">folio ${E(e.f||"")}</span></h3>${notas.map(x=>`<p class="nota">📐 ${E(x)}</p>`).join("")}${bloque(L)}</section>`}
function resumen(K){return '<table class="t"><colgroup><col style="width:10%"><col style="width:8%"><col style="width:15%"><col style="width:6%"><col style="width:18%"><col style="width:25%"><col style="width:18%"></colgroup><tr><th>Entrada</th><th>Canal</th><th>Función</th><th>Folio</th><th>Origen 24 V</th><th>Elementos de campo</th><th>Borneros de paso</th></tr>'+K.map(k=>{const {e,L,notas}=cadena(k,true);const c=campo(L);
 return `<tr><td><b><a href="#${id(k)}" data-sgir="${id(k)}">${E(e.m)} ${E(e.b)}</a></b></td><td>${E(e.k||"")}</td><td>${E(e.d||"")}</td><td>${E(e.f||"")}</td><td>${E(origenDe(e,L))}</td><td>${E(c.eqs.join(", ")||(notas.length?"ver nota":"—"))}</td><td>${E(c.bors.join(", ")||"—")}</td></tr>`}).join("")+"</table>"}
function pendientes(K){const it=[];K.forEach(k=>{const e=C[k];if(!(e.n||[]).some(n=>"BECMFP".includes(n.k)))it.push(`${e.m} ${e.b} ${e.d||""}: sin recorrido borna a borna en la PWA.`);
  if(e.m=="E-A9"){const ut=par(k,2);if(ut&&!(C[ut].n||[]).some(n=>n.k!="?"))it.push(`${e.m} ${ut.split("|")[1]} (${C[ut].k||""}): la salida de test no tiene recorrido cargado (la entrada ${e.b} se alimenta desde ${origenDe(e,cadena(k,true).L)}).`)}});
 REV.forEach(r=>{if(/E-A(6|8|9|10)\b|E-K0/.test(`${r.modulo} ${r.borna} ${r.nota}`)&&r.estado!="confirmada")it.push(`${r.id} (${r.estado}) · ${r.modulo} ${r.borna}: ${String(r.nota||"").slice(0,300)}`)});
 it.push("Potencia de E-K0 / E-K0.1 (folios 13, 14, 18, 26, 29-33): sacada del OCR de los planos, no del cableado verificado. Cotejar en el armario E.");
 it.push("PBB 504 / 508 (plano PBB_504) y 507 (esquema propio): este documento es de la rev. J; las bornas pueden cambiar en esas posiciones.");
 return "<ol class='pend'>"+it.map(x=>`<li>${E(x)}</li>`).join("")+"</ol>"}
const ARQ=`<svg viewBox="0 0 720 560" width="700" xmlns="http://www.w3.org/2000/svg" font-family="Helvetica,Arial,sans-serif" font-size="11"><defs><marker id="sga" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#444"/></marker></defs>
<rect x="10" y="10" width="160" height="96" rx="10" fill="#e3edff" stroke="#2f6fe0"/><text x="20" y="30" font-weight="800">Alimentación 24 VDC</text><text x="20" y="48">E-V3 → E-Q30 → 204 / 205</text><text x="20" y="63"><tspan font-weight="700">E-Q30.4 (8 A)</tspan> → hilo 613</text><text x="20" y="78">→ E-X68:6 → E-A5 y sensores</text><text x="20" y="94">0 V: hilo 205 · E-X68:2</text>
<rect x="10" y="130" width="160" height="300" rx="10" fill="#ffe8d6" stroke="#e0640a"/><text x="20" y="150" font-weight="800">Campo (contactos NC)</text><text x="20" y="170">Setas H-S3, H-S4, CP-S5, AO</text><text x="20" y="186">FC traslación H-S1</text><text x="20" y="202">FC extensión ET-S1</text><text x="20" y="218">FC rotonda CO-S1</text><text x="20" y="234">FC inclinación IT-S2/IT-S3</text><text x="20" y="250">Bypass CP-S33</text><text x="20" y="266">Portón C-S9 · Bordes E-U5</text><text x="20" y="282">Antiatrapamientos IT/MT-S3</text><text x="20" y="298">Pulsador OK H-S11 · R-S2</text><text x="20" y="314">Sirena C-H41 (vigilancia)</text><text x="20" y="330">Selector CP-S16 auto/man/rem</text><text x="20" y="346">Zapata P-U5 · Bumpers C-B27..30</text><text x="20" y="362">Barrera rotonda R-B1..B4</text><text x="20" y="378">Inductivo puerta SS-B15</text><text x="20" y="410" fill="#555">UT x.2 (test) → campo → IN x.1</text>
<rect x="215" y="130" width="150" height="90" rx="10" fill="#fff4c2" stroke="#c99a00"/><text x="225" y="150" font-weight="800">E-A8 · folio 68</text><text x="225" y="168">8 entradas safety</text><text x="225" y="184">setas, FC, bypass,</text><text x="225" y="200">portón, bordes ruedas</text>
<rect x="215" y="235" width="150" height="90" rx="10" fill="#fff4c2" stroke="#c99a00"/><text x="225" y="255" font-weight="800">E-A9 · folio 69</text><text x="225" y="273">antiatrapamientos,</text><text x="225" y="289">OK retirada, autorización</text><text x="225" y="305">rotonda, sirena cabina</text>
<rect x="215" y="340" width="150" height="90" rx="10" fill="#fff4c2" stroke="#c99a00"/><text x="225" y="360" font-weight="800">E-A10 · folio 70</text><text x="225" y="378">bumpers, barrera rotonda,</text><text x="225" y="394">puerta servicio, modos,</text><text x="225" y="410">zapata</text>
<line x1="170" y1="280" x2="213" y2="175" stroke="#444" marker-end="url(#sga)"/><line x1="170" y1="280" x2="213" y2="280" stroke="#444" marker-end="url(#sga)"/><line x1="170" y1="280" x2="213" y2="385" stroke="#444" marker-end="url(#sga)"/><line x1="90" y1="106" x2="90" y2="128" stroke="#2f6fe0" stroke-dasharray="4 3" marker-end="url(#sga)"/>
<rect x="400" y="200" width="110" height="160" rx="10" fill="#e2f5e6" stroke="#2e8b47"/><text x="410" y="222" font-weight="800">CPU safety</text><text x="410" y="240">E-A0 / E-A5</text><text x="410" y="258">lógica de la</text><text x="410" y="274">línea de</text><text x="410" y="290">seguridades</text><text x="410" y="320" fill="#555">rearme · bypass</text>
<line x1="365" y1="175" x2="398" y2="240" stroke="#444" marker-end="url(#sga)"/><line x1="365" y1="280" x2="398" y2="280" stroke="#444" marker-end="url(#sga)"/><line x1="365" y1="385" x2="398" y2="320" stroke="#444" marker-end="url(#sga)"/>
<rect x="540" y="10" width="170" height="96" rx="10" fill="#ffe1e1" stroke="#c62828"/><text x="550" y="30" font-weight="800">E-A6 · salidas safety · f.64-65</text><text x="550" y="48">OUT0 Ch1 1.1 → E-K1 variadores</text><text x="550" y="63">OUT0 Ch2 2.1 → E-K24 frenos</text><text x="550" y="78" font-weight="700">OUT1 Ch1 3.1 → E-K0</text><text x="550" y="93" font-weight="700">OUT1 Ch2 4.1 → E-K0.1</text><line x1="510" y1="240" x2="600" y2="108" stroke="#444" marker-end="url(#sga)"/>
<rect x="540" y="130" width="170" height="60" rx="10" fill="#ffe1e1" stroke="#c62828"/><text x="550" y="150">OUT3 Ch1 7.1 → sirena C-H41</text><text x="550" y="166">OUT3 Ch2 8.1 → E-K3 bomba</text><text x="550" y="182" fill="#555">GND x.3 = A2 de cada bobina</text>
<rect x="540" y="215" width="170" height="110" rx="10" fill="#ffe8d6" stroke="#e0640a"/><text x="550" y="235" font-weight="800">E-K0 · contactor seg. 1</text><text x="550" y="252">bobina A1 616 / A2 617</text><text x="550" y="268">potencia 1-6 · f.13-14</text><text x="550" y="284">23-24 · f.31</text><text x="550" y="300">22-21 → E-A0 1.1 (hilo 250)</text><text x="550" y="316" fill="#555">estado leído por el PLC</text>
<rect x="540" y="340" width="170" height="125" rx="10" fill="#ffe8d6" stroke="#e0640a"/><text x="550" y="360" font-weight="800">E-K0.1 · contactor seg. 2</text><text x="550" y="377">bobina A1 618 / A2 619</text><text x="550" y="393">1-4 motores cabina · f.18/26</text><text x="550" y="409">5-6 frenos traslación · f.30</text><text x="550" y="425">(E-Q24 → E-K24)</text><text x="550" y="441">22-21 → P-A5 4.1 (hilo 741)</text>
<line x1="625" y1="106" x2="625" y2="128" stroke="#444" marker-end="url(#sga)"/><line x1="680" y1="106" x2="680" y2="213" stroke="#444" stroke-dasharray="3 3"/><line x1="600" y1="106" x2="560" y2="338" stroke="#444" stroke-dasharray="3 3"/>
<rect x="215" y="460" width="300" height="80" rx="10" fill="#f5f5f5" stroke="#999"/><text x="225" y="480" font-weight="800">Retorno de estado al PLC</text><text x="225" y="498">E-K0 22-21 → hilo 250 → E-A0 1.1 (común 189, E-X68:1)</text><text x="225" y="514">E-K0.1 22-21 → hilo 741 → E-X68.1:5 → EP-W4 → P-X92.1:5</text><text x="225" y="530">→ P-A5 4.1 (común 332 del pupitre)</text></svg>`;
const LEY=`<div class="ley"><span style="background:#fff4c2;border-color:#c99a00">Módulo safety</span><span style="background:#e2f5e6;border-color:#2e8b47">Módulo PLC</span><span style="background:#eef0f4;border-color:#6b7280">Bornero de paso</span><span style="background:#ffe8d6;border-color:#e0640a">Elemento de campo / contactor</span><span style="background:#e3edff;border-color:#2f6fe0;border-style:dashed">Alimentación 24 V / común</span><span style="background:#f3e8ff;border-color:#7c3aed">Fin / GND</span><span style="background:#ffe1e1;border-color:#c62828">Salida safety</span></div>`;
const CSS=`.sgd{font-family:Helvetica,Arial,sans-serif;color:#1d1d1f;font-size:12px;line-height:1.38;background:#fff}
.sgd h1{font-size:22px;margin:0 0 6px}.sgd h2{font-size:17px;border-bottom:2px solid #c62828;padding-bottom:4px;margin:26px 0 10px;break-after:avoid}
.sgd h3{font-size:13.5px;margin:0 0 6px;background:#fff4c2;border-left:5px solid #c99a00;padding:5px 8px;break-after:avoid}.sgd .fol{float:right;font-weight:400;color:#666;font-size:11px}
.sgd .sello{display:inline-block;border:3px solid #c62828;color:#c62828;font-weight:900;font-size:14px;padding:5px 12px;transform:rotate(-2deg);margin:12px 0}
.sgd .cir{margin:0 0 18px;padding-bottom:10px;border-bottom:1px dashed #bbb;break-inside:avoid}
.sgd .res{display:grid;grid-template-columns:1fr 1fr;gap:2px 14px;font-size:11px;margin:4px 0 6px}
.sgd .nota{background:#f5f5f5;border-left:3px solid #999;padding:4px 7px;margin:4px 0;font-size:11px}.sgd .mini{font-size:10.5px;margin:3px 0;color:#333}
.sgd .rev{background:#fff1f0;border-left:3px solid #c62828;padding:4px 7px;margin:4px 0;font-size:10.8px}.sgd .sv{margin:6px 0;overflow-x:auto;break-inside:avoid}.sgd .sv svg{max-width:none}
.sgd .sv.uno svg{width:260px;height:auto;display:block;margin:0 auto}
.sgd table.t{border-collapse:collapse;width:100%;table-layout:fixed;font-size:10.5px;margin:4px 0}.sgd table.t th{background:#1d1d1f;color:#fff;text-align:left;padding:3px 5px}
.sgd table.t td,.sgd table.t th{overflow-wrap:anywhere;word-break:normal;hyphens:auto}.sgd table.t td{border-bottom:1px solid #ddd;padding:3px 5px;vertical-align:top}.sgd table.t tr:nth-child(even) td{background:#fafafa}.sgd td.ocr{color:#c62828;font-weight:700}
.sgd .ley span{display:inline-block;padding:2px 8px;border-radius:6px;margin:2px 6px 2px 0;border:1.5px solid}.sgd ol.pend li{margin:0 0 5px}.sgd a{color:#1565c0}
.sgd mark.sgh{background:#ffeb3b;color:inherit;padding:0 1px;border-radius:2px}.sgd mark.sgh.on{background:#ff9800;outline:2px solid #e65100}
.sgd svg text.sgh{fill:#d50000!important;font-weight:900}.sgd svg text.sgh.on{fill:#ff6d00!important;text-decoration:underline}
@media(max-width:700px){.sgd .res{grid-template-columns:1fr}.sgd table.t{font-size:9.6px}.sgd table.t td,.sgd table.t th{padding:3px 3px}}
@media print{.sgd .cir{break-inside:auto}.sgd .pg{break-before:page}.sgd .sv{overflow:visible}}`;
function documento(){const K=entradas();const g=p=>K.filter(k=>k.startsWith(p)).map(secEntrada).join("");
 const v=window.__APPV||"";const hoy=new Date().toLocaleString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
 const IDX=[["sg1","1 · Arquitectura"],["sg2","2 · Resumen de entradas safety"],["sg3","3 · E-A8 · folio 68"],["sg4","4 · E-A9 · folio 69"],["sg5","5 · E-A10 · folio 70"],["sg6","6 · Bucles vigilados por relé"],["sg7","7 · Salidas E-A6 y contactores"],["sg8","8 · Dónde intervienen E-K0 y E-K0.1"],["sg9","9 · Puntos pendientes de revisión"]];
 return `<div style="color:#c62828;font-weight:800;letter-spacing:2px;font-size:11px">TKE MAINTENANCE · PBB BARAJAS T4 / T4S</div>
<h1>Canales de seguridad (SAFETY) del PLC</h1><div style="font-size:14px">Entradas de los módulos de seguridad E-A8 · E-A9 · E-A10, salidas E-A6 y contactores de seguridad E-K0 / E-K0.1</div>
<div class="sello">DOCUMENTO PROVISIONAL · PARA REVISIÓN EN CAMPO</div>
<p>Esquema eléctrico rev. J (T87911031210ES). <b>Documento vivo:</b> se genera al abrirlo con el cableado verificado de la PWA y sus correcciones de campo (datos de la v${E(v)}, ${E(hoy)}). La potencia de E-K0 / E-K0.1 sale del OCR de los planos y está marcada <b style="color:#c62828">«revisar»</b>.</p>
<p>Cada croquis va del <b>origen de los 24 V</b> (salida de test UT del módulo o común +24 V de seguridades, hilo 613 · E-X68:6) al <b>destino</b> (la entrada IN del módulo), pasando por todos los borneros, mangueras y elementos de campo. Si el croquis es largo sigue en la columna siguiente (círculos A, B…). No sustituye a los planos: cotejar antes de dar por buena cualquier borna.</p>${LEY}
<h2>Contenido</h2><ol>${IDX.map(([a,t])=>`<li><a href="#${a}" data-sgir="${a}">${E(t.replace(/^\d+ · /,""))}</a></li>`).join("")}</ol>
<div class="pg"><h2 id="sg1">1 · Arquitectura de la línea de seguridades</h2><div class="sv">${ARQ}</div>
<p>Cada entrada safety lee un contacto NC de campo alimentado por la salida de test (UT) de su módulo o por el +24 V de seguridades (hilo 613). Con todas las entradas cerradas, la CPU safety activa las dos salidas del canal OUT1 de E-A6: <b>3.1 (Ch1) → bobina de E-K0</b> y <b>4.1 (Ch2) → bobina de E-K0.1</b>. Los contactos NC 21-22 de cada contactor devuelven su estado al PLC (E-A0 1.1 y P-A5 4.1). Las setas y E-A6 → E-K0 / E-K0.1 no se puentean nunca.</p></div>
<div class="pg"><h2 id="sg2">2 · Resumen de entradas safety</h2>${resumen(K)}</div>
<div class="pg"><h2 id="sg3">3 · E-A8 · módulo de entradas de seguridad · folio 68</h2>${g("E-A8|")}</div>
<div class="pg"><h2 id="sg4">4 · E-A9 · módulo de entradas de seguridad · folio 69</h2>${g("E-A9|")}</div>
<div class="pg"><h2 id="sg5">5 · E-A10 · módulo de entradas de seguridad · folio 70</h2>${g("E-A10|")}</div>
<div class="pg"><h2 id="sg6">6 · Bucles vigilados por relé</h2><p>Estos bucles no llevan 24 V fijos: el relé (E-U5 / P-U5) mide la continuidad o la resistencia del borde y su contacto 13-14 es el que entra en E-A8 2.1 / E-A10 8.1.</p>${["AUX|Bordes ruedas|41","AUX|Zapata|45"].map(secSalida).join("")}</div>
<div class="pg"><h2 id="sg7">7 · Salidas E-A6 y contactores de seguridad</h2>${["E-A6|3.1|64","E-A6|3.3|64","E-A6|4.1|64","E-A6|4.3|64","E-A0|1.1|52","P-A5|4.1|85","E-A6|1.1|64","E-A6|2.1|64","E-A6|7.1|65","E-A6|8.1|65"].map(secSalida).join("")}</div>
<div class="pg"><h2 id="sg8">8 · Dónde intervienen E-K0 y E-K0.1</h2><table class="t"><colgroup><col style="width:12%"><col style="width:17%"><col style="width:47%"><col style="width:9%"><col style="width:15%"></colgroup><tr><th>Contactor</th><th>Parte</th><th>Dónde interviene</th><th>Folio</th><th>Fuente</th></tr>${DONDE_K0.map(([a,b,c,d,f])=>`<tr><td><b>${E(a)}</b></td><td>${E(b)}</td><td>${E(c)}</td><td>${E(d)}</td><td class="${/revisar/.test(f)?"ocr":""}">${E(f)}</td></tr>`).join("")}</table></div>
<div class="pg"><h2 id="sg9">9 · Puntos pendientes de revisión</h2>${pendientes(K)}</div>`}
/* ---------- capa a pantalla completa ---------- */
let capa=null,HITS=[],cur=-1;
async function datos(){C=window.CABLEADO||{};
 try{const r=await fetch("docs/revisiones-campo.json?v="+(window.__APPV||Date.now()),{cache:"no-cache"});if(r.ok)REV=await r.json()}catch(_){}
 if(!Array.isArray(REV))REV=[]}
function limpia(){const d=capa&&capa.querySelector(".sgd");if(!d)return;d.querySelectorAll("mark.sgh").forEach(m=>{m.replaceWith(document.createTextNode(m.textContent))});d.normalize();
 d.querySelectorAll("svg text.sgh").forEach(t=>t.classList.remove("sgh","on"));HITS=[];cur=-1}
function busca(q){limpia();const n=capa.querySelector(".sgn");q=String(q||"").trim();if(q.length<2){n.textContent="";return}
 const d=capa.querySelector(".sgd");const nrm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");const Q=nrm(q);
 const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentNode&&t.parentNode.closest("svg")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const ts=[];let t;while((t=w.nextNode()))ts.push(t);
 ts.forEach(t=>{const s=t.nodeValue,N=nrm(s);let i=N.indexOf(Q);if(i<0)return;const fr=document.createDocumentFragment();let k=0;
  while(i>=0){fr.appendChild(document.createTextNode(s.slice(k,i)));const m=document.createElement("mark");m.className="sgh";m.textContent=s.slice(i,i+Q.length);fr.appendChild(m);k=i+Q.length;i=N.indexOf(Q,k)}
  fr.appendChild(document.createTextNode(s.slice(k)));t.replaceWith(fr)});
 d.querySelectorAll("svg text").forEach(x=>{if(nrm(x.textContent).includes(Q))x.classList.add("sgh")});
 HITS=[...d.querySelectorAll("mark.sgh, svg text.sgh")];
 if(!HITS.length){n.textContent="0";return}va(0)}
function va(i){if(!HITS.length)return;if(cur>=0&&HITS[cur])HITS[cur].classList.remove("on");cur=(i+HITS.length)%HITS.length;const h=HITS[cur];h.classList.add("on");
 capa.querySelector(".sgn").textContent=`${cur+1}/${HITS.length}`;try{h.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){h.scrollIntoView()}}
function imprime(){const w=window.open("","_blank");if(!w){try{msg("Permite ventanas emergentes para sacar el PDF")}catch(_){}return}
 w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Canales de seguridad SAFETY · PBB TKE Barajas · provisional</title><style>@page{size:A4;margin:12mm}body{margin:0}${CSS}</style></head><body><div class="sgd">${documento()}</div><script>setTimeout(function(){print()},500)<\/script></body></html>`);w.document.close()}
async function abre(){await datos();
 if(!capa){capa=document.createElement("div");capa.id="sgCapa";
  capa.innerHTML=`<style>${CSS}
#sgCapa{position:fixed;inset:0;z-index:61;background:#fff;display:none;flex-direction:column}
#sgCapa .sgb{display:flex;gap:6px;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 26px) 10px 8px;background:#1d1d1f;color:#fff;flex-wrap:wrap}
#sgCapa .sgb b{font-size:14px;flex:1 1 auto;white-space:nowrap}#sgCapa .sgb input{flex:1 1 160px;min-width:0;height:38px;border-radius:10px;border:0;padding:0 10px;font-size:16px;margin:0;background:#fff;color:#111}
#sgCapa .sgb button{width:auto;min-height:0;height:38px;margin:0;padding:0 11px;border-radius:10px;border:0;background:#333;color:#fff;font-size:15px;font-weight:700}
#sgCapa .sgb .sgn{min-width:44px;text-align:center;font-size:13px;opacity:.85}#sgCapa .sgx{background:#c62828!important}
#sgCapa .sgc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 90px}</style>
<div class="sgb"><b>🛡 Safety · canales de seguridad</b><input type="search" placeholder="Buscar en el documento (E-A8 4.1, H-S3, hilo 613…)" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false">
<span class="sgn"></span><button type="button" class="sgp" aria-label="Anterior">▲</button><button type="button" class="sgs" aria-label="Siguiente">▼</button>
<button type="button" class="sgr" title="Volver a generar con los datos actuales">↻</button><button type="button" class="sgi" title="Imprimir o guardar como PDF">🖨 PDF</button><button type="button" class="sgx" aria-label="Cerrar">✕</button></div>
<div class="sgc"><div class="sgd"></div></div>`;
  document.body.appendChild(capa);
  const inp=capa.querySelector("input");let tm=0;
  inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>busca(inp.value),300)});
  inp.addEventListener("keydown",e=>{if(e.key=="Enter"){e.preventDefault();if(HITS.length)va(cur+(e.shiftKey?-1:1));else busca(inp.value)}});
  capa.querySelector(".sgp").onclick=()=>va(cur-1);capa.querySelector(".sgs").onclick=()=>va(cur+1);
  capa.querySelector(".sgx").onclick=cierra;capa.querySelector(".sgi").onclick=imprime;
  capa.querySelector(".sgr").onclick=async()=>{await datos();pinta();try{msg("Documento regenerado con los datos actuales")}catch(_){}};
  capa.addEventListener("click",e=>{const a=e.target.closest("[data-sgir]");if(!a)return;e.preventDefault();const t=capa.querySelector("#"+a.dataset.sgir);if(t)t.scrollIntoView({block:"start",behavior:"smooth"})})}
 if(!capa.isConnected)document.body.appendChild(capa);
 pinta();capa.style.display="flex";document.documentElement.style.overflow="hidden"}
function pinta(){const q=capa.querySelector("input").value;capa.querySelector(".sgd").innerHTML=documento();HITS=[];cur=-1;if(q)busca(q);else capa.querySelector(".sgn").textContent=""}
function cierra(){if(!capa)return;capa.style.display="none";document.documentElement.style.overflow=""}
window.abreSafety=abre;window.safetyHTML=()=>{C=window.CABLEADO||{};return documento()};
/* v1342: recorrido de una entrada / salida safety para «📏 Medir la ruta» (bucle-seguridad.js) */
window.safetyCadena=(m,b,inv)=>{C=window.CABLEADO||{};const k=Object.keys(C).find(x=>x.startsWith(m+"|"+b+"|"));return k?Object.assign(cadena(k,!!inv),{key:k}):null};
window.safetyPunto=n=>pto(n);
/* botón «Safety» en la barra lateral, al lado de «Check» */
function boton(){const nav=document.getElementById("nav");if(!nav)return;const ck=nav.querySelector("[data-simv]");if(!ck)return;
 const ya=nav.querySelector("[data-sgv]");if(ya){if(ck.nextElementSibling!==ya)ck.after(ya);return}
 const b=document.createElement("button");b.dataset.sgv="1";b.type="button";
 b.innerHTML='<span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg></span>Safety';
 b.onclick=abre;ck.after(b)}
const o=render;render=function(){const r=o.apply(this,arguments);try{boton()}catch(_){}return r};try{window.render=render}catch(_){}
setTimeout(()=>{try{boton()}catch(_){}},800);
/* otras pestañas (p. ej. «Comp.») se meten justo detrás de «Check»: «Safety» vuelve a su sitio */
let MO=0;new MutationObserver(()=>{if(MO)return;MO=requestAnimationFrame(()=>{MO=0;try{boton()}catch(_){}})}).observe(document.body,{childList:true,subtree:true});
})();
