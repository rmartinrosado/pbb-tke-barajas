/* ===== v1377 · VISTA DE REVISIÓN DEL GRAFO ELÉCTRICO =====
   Pantalla (colgada del Check) para revisar en el móvil el grafo que hasta ahora era interno:
   · Resumen y niveles (físico / funcional / lógico).
   · Cobertura de folios: cuáles del esquema están ya en el grafo y cuáles faltan.
   · Explorador de nodo: busca E-V3, E-K0, un bornero… y ve sus vecinos (con hilo y folio).
   · Camino: elige dos nodos y ve el recorrido eléctrico entre ellos (bidireccional, multipágina).
   Usa window.pbbGrafo / pbbGrafoFolios / pbbGrafoBuscar / pbbGrafoNodo / pbbGrafoCamino. */
(function(){"use strict";
 const TOTAL_FOLIOS=97; /* folios del esquema general rev. J */
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const NIV={fisico:"físico",funcional:"funcional",logico:"lógico"};
 let A="",B="";
 function css(){if(document.getElementById("gvCss"))return;const s=document.createElement("style");s.id="gvCss";s.textContent=`
#gvCapa{position:fixed;inset:0;z-index:62;background:#11161b;color:#e8eef3;display:none;overflow:auto;-webkit-overflow-scrolling:touch}
#gvCapa .gvIn{max-width:720px;margin:0 auto;padding:14px 14px 70px}
#gvCapa h2{font-size:18px;margin:6px 0 2px}.gvSub{opacity:.75;font-size:12.5px;margin-bottom:12px}
#gvCapa .gvX{position:fixed;top:max(10px,env(safe-area-inset-top));right:12px;width:44px;height:44px;border-radius:50%;border:2px solid #fff6;background:#0008;color:#fff;font-size:22px;z-index:63}
.gvCard{border:1px solid #334155;border-radius:10px;background:#0f172a66;padding:11px 12px;margin:10px 0}
.gvCard h3{margin:0 0 7px;font-size:14px;color:#93c5fd}
.gvKpi{display:flex;gap:7px;flex-wrap:wrap;font-size:12px}.gvKpi span{background:#1e293b;border:1px solid #334155;border-radius:8px;padding:4px 8px;color:#e2e8f0}
.gvF{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.gvF b{font:700 11px/1 ui-monospace,monospace;border-radius:5px;padding:4px 6px}
.gvF b.si{background:#06351f;color:#4ade80;border:1px solid #166534}.gvF b.no{background:#2a1212;color:#f87171;border:1px solid #7f1d1d}
#gvCapa input{width:100%;box-sizing:border-box;background:#0b1220!important;border:1px solid #475569;border-radius:8px;color:#e8eef3!important;padding:10px 11px;font-size:15px}#gvCapa input::placeholder{color:#94a3b8}
.gvRes{margin-top:8px}.gvN{display:flex;align-items:center;gap:8px;padding:8px 6px;border-top:1px solid #1f2937;cursor:pointer}
.gvN .gvNl{flex:1;min-width:0;overflow-wrap:anywhere;font-size:13px}
.gvTag{font:700 10px/1 system-ui;border-radius:5px;padding:4px 6px;white-space:nowrap}
.gvTag.fisico{background:#1f2937;color:#cbd5e1}.gvTag.funcional{background:#0b2a4a;color:#7dd3fc}.gvTag.logico{background:#2a1a3a;color:#d8b4fe}
.gvDet{margin-top:8px;border-top:1px solid #334155;padding-top:8px}
.gvDet .gvh{font-weight:800;font-size:14px;overflow-wrap:anywhere}
.gvV{display:flex;gap:8px;align-items:baseline;font-size:12.5px;margin:5px 0;padding-left:4px}
.gvV .gvVl{flex:1;min-width:0;overflow-wrap:anywhere}.gvV .gvVh{color:#fde047;font-weight:700;white-space:nowrap}.gvV .gvVf{opacity:.6;font-size:11px;white-space:nowrap}
.gvAB{display:flex;gap:6px;margin-top:6px}.gvAB button{border:1px solid #475569;border-radius:7px;background:#1e293b;color:#cbd5e1;font:700 12px/1 system-ui;padding:8px 10px}
.gvBtn{width:100%;margin-top:8px;border:1px solid #2563eb;border-radius:8px;background:#1d4ed8;color:#fff;font:800 13px/1 system-ui;padding:11px}
.gvPin{display:flex;gap:6px;margin:6px 0}.gvPin span{flex:1;background:#0b1220;border:1px dashed #475569;border-radius:7px;padding:8px;font-size:12px;overflow-wrap:anywhere;color:#e2e8f0}
.gvCam{margin-top:8px}.gvCam .gvStep{font-size:13px;padding:6px 4px;border-top:1px solid #1f2937;overflow-wrap:anywhere}
.gvFoot{opacity:.7;font-size:11.5px;margin-top:14px;border-top:1px solid #334155;padding-top:8px}`;
  document.head.appendChild(s)}

 function cobertura(){const pres=(window.pbbGrafoFolios&&window.pbbGrafoFolios())||[];const set=new Set(pres);
  let b="";for(let f=1;f<=TOTAL_FOLIOS;f++)b+=`<b class="${set.has(f)?"si":"no"}">${f}</b>`;
  const faltan=[];for(let f=1;f<=TOTAL_FOLIOS;f++)if(!set.has(f))faltan.push(f);
  return `<div class="gvCard"><h3>Cobertura de folios</h3>
   <div class="gvKpi"><span style="color:#4ade80">${pres.length} en el grafo</span><span style="color:#f87171">${faltan.length} por transcribir</span><span>de ${TOTAL_FOLIOS}</span></div>
   <div class="gvF">${b}</div>
   <div style="opacity:.7;font-size:11px;margin-top:6px">Verde = folio ya en el grafo · rojo = aún no. Los verdes de 52–88 son las E/S del PLC; el 29 es la fuente de 24 V que se acaba de añadir.</div></div>`}

 function resumen(){const g=window.pbbGrafo?window.pbbGrafo():null;if(!g)return "";
  return `<div class="gvCard"><h3>Resumen del grafo</h3>
   <div class="gvKpi"><span>${g.nodos} nodos</span><span>${g.aristas} aristas</span><span>${g.cadenas} cadenas</span>
   <span style="color:#cbd5e1">${g.niveles.fisico} físico</span><span style="color:#7dd3fc">${g.niveles.funcional} funcional</span><span style="color:#d8b4fe">${g.niveles.logico} lógico</span></div></div>`}

 window.pbbGvBuscar=function(inp){const q=inp.value;const box=document.getElementById("gvRes");
  const L=(window.pbbGrafoBuscar&&window.pbbGrafoBuscar(q,40))||[];
  if(!q.trim()){box.innerHTML="";return}
  if(!L.length){box.innerHTML='<div style="opacity:.6;font-size:12px;padding:8px 4px">Sin resultados.</div>';return}
  box.innerHTML=L.map(n=>`<div class="gvN" onclick="pbbGvNodo('${esc(n.id).replace(/'/g,"\\'")}')"><span class="gvNl">${esc(n.label)}</span><span class="gvTag ${n.nivel}">${NIV[n.nivel]||n.nivel}</span><span style="opacity:.5;font-size:11px">${n.vecinos}🔗</span></div>`).join("")};

 window.pbbGvNodo=function(id){const n=window.pbbGrafoNodo&&window.pbbGrafoNodo(id);const det=document.getElementById("gvDet");if(!n){det.innerHTML="";return}
  const vec=n.vecinos.map(v=>`<div class="gvV"><span class="gvVl">${esc(v.id)}</span>${v.hilos.length?`<span class="gvVh">${esc(v.hilos.join(" · "))}</span>`:""}${v.folio?`<span class="gvVf">f${v.folio}</span>`:""}</div>`).join("")||'<div style="opacity:.6">sin vecinos registrados</div>';
  det.innerHTML=`<div class="gvDet"><div class="gvh">${esc(n.label)} <span class="gvTag ${n.nivel}">${NIV[n.nivel]||n.nivel}</span></div>
   <div style="opacity:.7;font-size:11.5px;margin:4px 0">${esc(n.id)} · folios ${n.folios.join(", ")||"—"}</div>
   <div style="font-size:12px;opacity:.85;margin:6px 0 2px">Conectado con (hilo · folio):</div>${vec}
   <div class="gvAB"><button onclick="pbbGvFija('A','${esc(n.id).replace(/'/g,"\\'")}')">Usar como A</button><button onclick="pbbGvFija('B','${esc(n.id).replace(/'/g,"\\'")}')">Usar como B</button></div></div>`};

 window.pbbGvFija=function(cual,id){if(cual=="A")A=id;else B=id;pintaCam()};
 function pintaCam(){const box=document.getElementById("gvCam");if(!box)return;
  box.innerHTML=`<div class="gvPin"><span>A: ${esc(A)||"—"}</span><span>B: ${esc(B)||"—"}</span></div>
   <button class="gvBtn" onclick="pbbGvCamino()">Camino eléctrico A → B</button><div id="gvCamR"></div>`}
 window.pbbGvCamino=function(){const R=document.getElementById("gvCamR");if(!A||!B){R.innerHTML='<div style="opacity:.6;font-size:12px;margin-top:6px">Elige A y B tocando un nodo y «Usar como A/B».</div>';return}
  const c=window.pbbGrafoCamino&&window.pbbGrafoCamino(A,B);
  if(!c){R.innerHTML='<div style="color:#f87171;font-size:12.5px;margin-top:6px">No hay camino entre esos dos nodos en el grafo (pueden estar en islas distintas aún no enlazadas).</div>';return}
  R.innerHTML=`<div class="gvCam"><div style="font-size:12px;opacity:.8;margin:6px 0">${c.saltos} saltos · folios ${c.folios.join(", ")}</div>`+
   c.nodos.map((n,i)=>`<div class="gvStep">${i+1}. ${esc(n.label)} <span class="gvTag ${n.nivel}">${NIV[n.nivel]||n.nivel}</span></div>`).join("")+`</div>`};

 window.pbbGrafoVista=function(){css();let capa=document.getElementById("gvCapa");
  if(!capa){capa=document.createElement("div");capa.id="gvCapa";document.body.appendChild(capa)}
  capa.innerHTML=`<button type="button" class="gvX" aria-label="Cerrar" onclick="pbbGrafoVistaCierra()">✕</button>
   <div class="gvIn"><h2>🔌 Grafo eléctrico · revisión</h2>
   <div class="gvSub">El esquema llevado a datos: nodos (bornas, componentes, E/S del PLC), hilos y folios. Es ayuda de diagnóstico; «según esquema» hasta timbrar en campo.</div>
   ${resumen()}${cobertura()}
   <div class="gvCard"><h3>Explorador de nodo</h3>
    <input type="text" inputmode="search" placeholder="Busca: E-V3, E-K0, E-X68, F.C. TRASLACION…" oninput="pbbGvBuscar(this)">
    <div class="gvRes" id="gvRes"></div><div id="gvDet"></div></div>
   <div class="gvCard"><h3>Camino entre dos nodos</h3><div id="gvCam"></div></div>
   <div class="gvFoot">Toca un nodo para ver sus conexiones; márcalo como A o B para trazar el camino eléctrico (bidireccional y multipágina).</div></div>`;
  capa.style.display="block";document.documentElement.style.overflow="hidden";pintaCam();
  try{history.pushState({gv:1},"")}catch(e){}};
 window.pbbGrafoVistaCierra=function(){const c=document.getElementById("gvCapa");if(!c)return;c.style.display="none";document.documentElement.style.overflow="";
  try{if(history.state&&history.state.gv)history.back()}catch(e){}};
 window.addEventListener("popstate",()=>{const c=document.getElementById("gvCapa");if(c&&c.style.display=="block"){c.style.display="none";document.documentElement.style.overflow=""}});
})();
