/* ===== v1373 · RED DE SEGURIDADES · prototipo del "simulador eléctrico ejecutable" =====
   Construye, desde window.CABLEADO (netlist trazado del esquema general rev. J), las CADENAS de la
   línea de seguridades: cada elemento de seguridad cableado a los módulos safety (E-A8, y los de
   seguridad de E-A9 / E-A10), más la propia LÍNEA DE SEGURIDADES (E-A0|1.1) y la alimentación de
   seguridades (E-A5). Cada cadena se recorre NODO A NODO (borna / bornero / componente / hilo) y,
   para cada nodo, da la MEDIDA que lo confirma (punto, 24 V vs 0 V hilo 205, valor esperado).
   Cada cadena lleva un NIVEL DE CONFIANZA:
     · validado  → recorrido confirmado en campo (reglas de la PWA)
     · pendiente → en revisión de campo (no darlo por bueno)
     · esquema   → trazado del esquema rev. J, sin confirmar en campo
   Sirve para SEGUIMIENTO (cobertura del modelo) y de APOYO AL AGENTE (window.pbbRedPasos).
   Es un modelo de AYUDA, no sustituye el timbrado en campo. No inventa recorridos: todo sale de CABLEADO. */
(function(){"use strict";
 const C=()=>(typeof window.CABLEADO=="object"&&window.CABLEADO)||null;
 const SAFE_MOD={"E-A8":1,"E-A9":1,"E-A10":1};
 /* elemento de seguridad por el texto de la entrada (deja fuera estados RCC como MODO AUTO/MANUAL/REMOTO) */
 const KW=/SEGURID|F\.?C\.?|FINAL DE CARRERA|BORDE|RUEDAS|BUMPER|ANTIATRAP|SETA|EMERGENC|FRENO|ZAPATA|PORT(O|Ó)N|RET(E|É)N|SUELO RETR|HUMO|ROTONDA|INCLINAC|EXTENSI|TRASLAC|BYPASS SEGUR|PARO|PARADA/i;
 /* confirmado en campo (reglas.md) · por componente o recorrido que aparece en la cadena */
 const VALID=[/E-U5/,/T-B5|T-B6/,/CAJA BORDE/,/CON-ELEV/,/E-K0/,/\bE-A5\b/,/E-X68:?6|(^|\D)613(\D|$)/,/C-S9/];
 /* en revisión de campo (revisiones-campo.md) · no darlo por bueno */
 const PEND=[/ANTIATRAP/i,/SS-B15/,/PUERTA SERVICIO/i];
 const norm=s=>String(s||"").toUpperCase();

 /* ¿esta entrada de CABLEADO es de la cadena de seguridad? */
 function esSeg(k,v){const m=v.m;const d=norm(v.d);
  if(m=="E-A0"&&/SEGURID|E-K0/.test(d))return true;  /* LÍNEA DE SEGURIDADES / estado del contactor E-K0 */
  if(m=="E-A5")return true;                           /* alimentación de seguridades */
  if(m=="E-A8")return true;                           /* módulo safety: todas sus entradas */
  if((m=="E-A9"||m=="E-A10")&&KW.test(d))return true; /* de E-A9/E-A10, solo elementos de seguridad */
  return false}

 /* texto de un nodo del recorrido y sus hilos */
 function nodo(nd){const comp=nd.t||"";const det=nd.d||"";
  const hilos=(nd.v||[]).map(x=>x&&x.h).filter(Boolean);
  const punto=comp.replace(/^\+/,"")+(det?" · "+det:"")+(hilos.length?" · hilo "+hilos.join("/"):"");
  return {comp:comp.replace(/^\+/,""),det,hilos,punto}}

 /* nivel de confianza de la cadena */
 function conf(elemTxt,pasos){const todo=elemTxt+" "+pasos.map(p=>p.punto).join(" ");
  if(PEND.some(r=>r.test(todo)))return "pendiente";
  if(VALID.some(r=>r.test(todo)))return "validado";
  return "esquema"}

 /* construye una cadena a partir de una entrada de CABLEADO */
 function cadena(k,v){const elem=v.d||k;
  const pasos=[];
  /* paso 0: la propia entrada del PLC */
  pasos.push({comp:v.m,det:"entrada del PLC "+v.m+" "+v.b+" (canal "+(v.c||"")+")",hilos:[],
   punto:v.m+" "+v.b,
   medir:"En la entrada del PLC: con la cadena cerrada el canal ve 24 V (LED del canal encendido). Si el LED está apagado, la cadena está abierta aguas arriba.",
   esperado:"LED encendido · ≈24 V"});
  (v.n||[]).forEach(nd=>{const o=nodo(nd);
   pasos.push({comp:o.comp,det:o.det,hilos:o.hilos,punto:o.punto,
    medir:"Medir VDC entre "+o.punto+" y 0 V (hilo 205). Con la cadena cerrada ≈24 V; si cae a 0 V, el corte está entre este punto y el anterior.",
    esperado:"≈24 V (22,8–25,2 V · criterio TKE)"})});
  const c={clave:k,mod:v.m,borna:v.b,folio:v.f,elem,grupo:grupoDe(v),pasos};
  c.conf=conf(elem,pasos);return c}

 function grupoDe(v){const d=norm(v.d);
  if(v.m=="E-A0")return "Línea general";
  if(v.m=="E-A5")return "Alimentación 24 V seguridades";
  if(/ANTIATRAP/.test(d))return "Antiatrapamiento";
  if(/BORDE|RUEDAS|BUMPER/.test(d))return "Bordes / bumpers";
  if(/SETA|EMERGENC/.test(d))return "Setas de emergencia";
  if(/F\.?C\.?|FINAL DE CARRERA|TRASLAC|EXTENSI|ROTONDA|INCLINAC/.test(d))return "Finales de carrera";
  if(/PORT(O|Ó)N|RET(E|É)N/.test(d))return "Portón";
  if(/ZAPATA/.test(d))return "Zapata";
  if(/BYPASS/.test(d))return "Bypass de seguridades";
  return "Otros de seguridad"}

 let CACHE=null;
 function construye(){const c=C();if(!c)return [];
  const out=[];for(const k in c){const v=c[k];if(v&&esSeg(k,v))out.push(cadena(k,v))}
  /* la línea general primero, luego por grupo y borna */
  out.sort((a,b)=>(a.mod=="E-A0"?-1:b.mod=="E-A0"?1:0)||a.grupo.localeCompare(b.grupo)||String(a.borna).localeCompare(String(b.borna),undefined,{numeric:true}));
  return out}
 function red(){if(!CACHE)CACHE=construye();return CACHE}
 window.pbbRedRecarga=()=>{CACHE=null;return red().length};

 /* ---- API ---- */
 /* lista de cadenas (resumen) */
 window.pbbRedSeg=()=>red().map(c=>({clave:c.clave,elem:c.elem,grupo:c.grupo,conf:c.conf,nodos:c.pasos.length}));
 /* una cadena completa con sus pasos */
 window.pbbRedChain=clave=>red().find(c=>c.clave==clave)||null;
 /* pasos de confirmación para el agente: por clave exacta, por código de alarma o por texto de elemento */
 window.pbbRedPasos=q=>{const s=norm(q);const L=red();
  let c=L.find(x=>x.clave==q);
  if(!c)c=L.find(x=>norm(x.elem)===s);
  if(!c)c=L.find(x=>norm(x.elem).includes(s)&&s.length>=3);
  if(!c)return null;
  return {clave:c.clave,elem:c.elem,grupo:c.grupo,conf:c.conf,
   pasos:c.pasos.map((p,i)=>({n:i,punto:p.punto,medir:p.medir,esperado:p.esperado}))}};
 /* cobertura del modelo (seguimiento) */
 window.pbbRedCobertura=()=>{const L=red();const by=g=>L.filter(c=>c.conf==g).length;
  const grupos={};L.forEach(c=>{grupos[c.grupo]=grupos[c.grupo]||{n:0,validado:0,pendiente:0,esquema:0};grupos[c.grupo].n++;grupos[c.grupo][c.conf]++});
  return {cadenas:L.length,nodos:L.reduce((a,c)=>a+c.pasos.length,0),
   validado:by("validado"),pendiente:by("pendiente"),esquema:by("esquema"),
   pct:L.length?Math.round(100*by("validado")/L.length):0,grupos}};

 /* texto para el agente (bloque de contexto): secuencia de confirmación de las cadenas que cita la alarma */
 window.pbbRedCtx=texto=>{const t=norm(texto);if(!t)return "";const L=red();
  let sel=L.filter(c=>{const e=norm(c.elem);const pal=e.split(/[^A-ZÁÉÍÓÚÑ0-9]+/).filter(w=>w.length>=4);return pal.some(w=>t.includes(w))});
  if(!sel.length&&/SEGURID|L[IÍ]NEA/.test(t))sel=L.filter(c=>c.mod=="E-A0");
  if(!sel.length)return "";sel=sel.slice(0,3);
  const nom={validado:"validado en campo",pendiente:"en revisión de campo",esquema:"según esquema rev. J, sin confirmar en campo"};
  return "RED DE SEGURIDADES (modelo de la PWA · comprobar en campo):\n"+sel.map(c=>
   "· "+c.elem+" ["+nom[c.conf]+"]\n"+c.pasos.map((p,i)=>"   "+(i+1)+") "+p.punto+" → "+p.esperado).join("\n")
  ).join("\n")};

 /* ---- Vista de seguimiento (admin) ---- */
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
 const CHIP={validado:'<span class="rsch v">validado en campo</span>',pendiente:'<span class="rsch p">en revisión</span>',esquema:'<span class="rsch e">según esquema</span>'};
 function css(){if(document.getElementById("rsCss"))return;const s=document.createElement("style");s.id="rsCss";s.textContent=`
#rsCapa{position:fixed;inset:0;z-index:62;background:var(--bg,#11161b);color:var(--tx,#e8eef3);display:none;overflow:auto;-webkit-overflow-scrolling:touch}
#rsCapa .rsIn{max-width:720px;margin:0 auto;padding:14px 14px 60px}
#rsCapa h2{font-size:18px;margin:6px 0 2px}
.rsSub{opacity:.75;font-size:12.5px;margin-bottom:12px}
.rsBar{display:flex;height:14px;border-radius:7px;overflow:hidden;border:1px solid #334155;margin:8px 0}
.rsBar i{display:block;height:100%}.rsBar .v{background:#22c55e}.rsBar .p{background:#f59e0b}.rsBar .e{background:#64748b}
.rsKpi{display:flex;gap:8px;flex-wrap:wrap;font-size:12px;margin-bottom:10px}
.rsKpi span{background:#1e293b;border:1px solid #334155;border-radius:8px;padding:4px 8px}
.rsG{font-weight:800;margin:14px 0 4px;font-size:14px;color:#93c5fd}
.rsC{border:1px solid #334155;border-radius:10px;margin:7px 0;background:#0f172a66}
.rsC>summary{list-style:none;cursor:pointer;padding:10px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.rsC>summary::-webkit-details-marker{display:none}
.rsC .rsEl{font-weight:700;flex:1;min-width:140px}
.rsch{font:700 11px/1 system-ui;border-radius:6px;padding:4px 7px;white-space:nowrap}
.rsch.v{background:#06351f;color:#4ade80;border:1px solid #166534}
.rsch.p{background:#3a2a06;color:#fbbf24;border:1px solid #92610a}
.rsch.e{background:#1f2937;color:#cbd5e1;border:1px solid #475569}
.rsP{padding:0 12px 10px}.rsP ol{margin:0;padding-left:20px}
.rsP li{margin:7px 0;font-size:13px;line-height:1.4}
.rsP .rsM{display:block;opacity:.82;font-size:12px}.rsP .rsV{color:#fde047;font-weight:700}
#rsCapa .rsX{position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;width:44px;height:44px;border-radius:50%;border:2px solid #fff6;background:#0008;color:#fff;font-size:22px;z-index:63}
.rsFoot{opacity:.7;font-size:11.5px;margin-top:16px;border-top:1px solid #334155;padding-top:8px}`;
  document.head.appendChild(s)}

 window.pbbRedVista=function(){css();const L=red();const cob=window.pbbRedCobertura();
  let capa=document.getElementById("rsCapa");
  if(!capa){capa=document.createElement("div");capa.id="rsCapa";document.body.appendChild(capa)}
  const grupos={};L.forEach(c=>{(grupos[c.grupo]=grupos[c.grupo]||[]).push(c)});
  const tot=cob.cadenas||1;
  const barra=`<div class="rsBar"><i class="v" style="width:${100*cob.validado/tot}%"></i><i class="p" style="width:${100*cob.pendiente/tot}%"></i><i class="e" style="width:${100*cob.esquema/tot}%"></i></div>`;
  const kpi=`<div class="rsKpi"><span>${cob.cadenas} cadenas</span><span>${cob.nodos} nodos</span><span style="color:#4ade80">${cob.validado} validadas</span><span style="color:#fbbf24">${cob.pendiente} en revisión</span><span style="color:#cbd5e1">${cob.esquema} según esquema</span></div>`;
  const chain=c=>`<details class="rsC"><summary><span class="rsEl">${esc(c.elem)}</span>${CHIP[c.conf]}<span style="opacity:.6;font-size:11px">${esc(c.clave)}</span></summary>
   <div class="rsP"><ol>${c.pasos.map(p=>`<li>${esc(p.punto)}<span class="rsM">${esc(p.medir)} <span class="rsV">${esc(p.esperado)}</span></span></li>`).join("")}</ol></div></details>`;
  const cuerpo=Object.keys(grupos).map(g=>`<div class="rsG">${esc(g)}</div>${grupos[g].map(chain).join("")}`).join("");
  capa.innerHTML=`<button type="button" class="rsX" aria-label="Cerrar" onclick="pbbRedCierra()">✕</button>
   <div class="rsIn"><h2>🛡️ Red de seguridades · seguimiento</h2>
   <div class="rsSub">Modelo de la línea de seguridades trazado del esquema rev. J (CABLEADO de la PWA). Cada cadena se recorre con la medida que la confirma. Es ayuda para el diagnóstico y el seguimiento; <b>no sustituye el timbrado en campo</b>.</div>
   ${kpi}${barra}${cuerpo}
   <div class="rsFoot">Confianza: <b>validado en campo</b> = recorrido confirmado en las reglas de la PWA · <b>en revisión</b> = pendiente de campo, no darlo por bueno · <b>según esquema</b> = trazado del plano rev. J, sin confirmar. El objetivo es ir pasando cadenas a «validado» a medida que se timbran.</div></div>`;
  capa.style.display="block";document.documentElement.style.overflow="hidden";
  try{history.pushState({rseg:1},"")}catch(e){}};
 window.pbbRedCierra=function(){const c=document.getElementById("rsCapa");if(!c)return;c.style.display="none";document.documentElement.style.overflow="";
  try{if(history.state&&history.state.rseg)history.back()}catch(e){}};
 window.addEventListener("popstate",()=>{const c=document.getElementById("rsCapa");if(c&&c.style.display=="block"){c.style.display="none";document.documentElement.style.overflow=""}});
})();
