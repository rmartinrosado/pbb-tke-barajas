/* ===== v1322 · FASE 3 · LÓGICA DE DIAGNÓSTICO ÚNICA =====
   Una sola cadena de diagnóstico por OT, en este orden de autoridad:
     1. DATOS de la OT: alarmas de la Magelis (campo).
     2. PLANOS (mandan): señal del PLC de cada alarma → módulo, bornas y elemento de campo (segOT, esquema rev. J).
     3. GUÍA DE CAMPO: puente provisional / hilo a soltar que propone la guía para esas señales (_croqLista).
     4. IA y AGENTE: explican y completan; NO pueden proponer puentes ni elementos fuera de las señales de los planos.
   · window.pbbDiag(i)       → {alarmas, senales[], puentes[], ia:{refs, fuera[]}, certeza}
   · window.pbbDiagTexto(i)  → bloque «PLANOS (mandan)» que va en los datos de la ficha (Resolución IA y agente).
   · window.pbbDiagHTML(i)   → tarjeta «🧭 Diagnóstico» de la hoja Resolución IA, con aviso si la IA se sale de los planos.
   ===== */
(function(){
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const COD=/\b([A-Z]{1,3}-[A-Z]{1,2}\d{1,2}(?:\.\d{1,2})?)\b/g;          /* E-A8, ET-S1, T-B5, E-K0.1 */
  const ELEM=c=>/-(S|B|K|Q|Y|M|F|H)\d/.test(c);                             /* elementos de campo / maniobra (no módulos PLC) */
  const MOD=c=>/-A\d/.test(c);
  function alarmas(i){try{const S=window.alarmasSegregadas?window.alarmasSegregadas(i):null;if(S&&S.campo&&S.campo.length)return S.campo.map(f=>({cod:f.cod,txt:f.texto}))}catch(_){}
    return String(i.alMag||"").split(/\n+/).map(l=>{const m=l.trim().match(/^(R?\d{3})\s+(.+)/);return m?{cod:m[1],txt:m[2]}:null}).filter(Boolean)}
  function senales(i){const out=[];try{const S=typeof segOT=="function"?segOT(i):null;if(S){[].concat(S.itSeg||[],S.itNor||[]).forEach(x=>{if(!Array.isArray(x))return;
      const [mod,b1,b2,el,d]=x;if(!mod)return;if(!out.some(o=>o.mod==mod&&o.b1==b1))out.push({mod,b1,b2,el:el||"",d:d||"",seg:(S.itSeg||[]).includes(x)})})}}catch(_){}
    return out}
  function puentes(i){const out=[];try{(typeof window._croqLista=="function"?window._croqLista(i)||[]:[]).forEach(o=>{if(o&&o.mod)out.push({mod:o.mod,b1:o.b1,b2:o.b2,suelta:!!o.suelta,d:o.d||""})})}catch(_){}return out}
  /* referencias que hace la IA / el agente y las que se salen de los planos */
  function revisaIA(i,sen,pts){const T=[i.resClaude&&i.resClaude.txt,i.agDiag&&i.agDiag.paso,i.agDiag&&(i.agDiag.hip||[]).join(" · ")].filter(Boolean).join("\n");
    if(!T||!sen.length)return {refs:[],fuera:[]};
    const ok=new Set();sen.forEach(s=>{ok.add(s.mod);if(s.el)String(s.el).split(/[\s,/]+/).forEach(e=>e&&ok.add(e))});pts.forEach(p=>ok.add(p.mod));
    const refs=new Set(),fuera=[];
    T.split(/\n|[.!?]\s+/).forEach(fr=>{const cs=[...fr.matchAll(COD)].map(m=>m[1]);cs.forEach(c=>refs.add(c));
      if(!/puente|puentear|puenteo|soltar|aislar/i.test(fr))return;
      cs.filter(c=>(ELEM(c)||MOD(c))&&!ok.has(c)&&!ok.has(c.replace(/\.\d+$/,""))).forEach(c=>{if(!fuera.some(f=>f.c==c))fuera.push({c,fr:fr.trim().slice(0,180)})})});
    return {refs:[...refs],fuera}}
  window.pbbDiag=function(i){if(!i)return null;const al=alarmas(i),sen=senales(i),pts=puentes(i),ia=revisaIA(i,sen,pts);
    const certeza=!al.length?0:sen.length?(pts.length?95:85):40;
    let hist={n:0,top:[],pbb:0};try{if(window.pbbCausasDe)hist=window.pbbCausasDe(i)}catch(_){}  /* v1323 (Fase 4) */
    return {alarmas:al,senales:sen,puentes:pts,ia,certeza,hist}};
  /* v1341: pauta de la línea de seguridades sin elemento (pauta-seguridades.js) */
  const pautaOT=i=>{try{if(!window.pbbPautaSeg)return "";const D=window.pbbDiag(i)||{alarmas:[]};
    const al=(D.alarmas||[]).map(a=>a.cod+" "+a.txt).join("\n")+"\n"+[].concat(i.alCod||[]).join(" ");
    return window.pbbPautaSeg(al,[i.desc,i.obs,i.com,i.act].filter(Boolean).join("\n"))}catch(_){return ""}};
  window.pbbPautaOT=pautaOT;
  window.pbbDiagTexto=function(i){const D=window.pbbDiag(i);const pa0=pautaOT(i);const pa=[pa0,window.PBB_SOLO_ESTA_OT||""].filter(Boolean).join("\n");if(!D||!D.senales.length)return pa;
    const L=["PLANOS (MANDAN SOBRE LA IA): señales del PLC de las alarmas, según el esquema eléctrico rev. J:"];
    D.senales.forEach(s=>L.push(`- ${s.mod} bornas ${s.b1}${s.b2?" / "+s.b2:""}${s.el?" · elemento "+s.el:""}${s.d?" · "+s.d:""}${s.seg?" (seguridad)":""}`));
    if(D.puentes.length)L.push("Puente / hilo de la guía de campo para sacar la PBB: "+D.puentes.map(p=>`${p.suelta?"soltar y aislar":"puente"} ${p.mod} ${p.b1}${p.b2&&!p.suelta?" → "+p.b2:""}${p.d?" ("+p.d+")":""}`).join(" · "));
    if(D.hist&&D.hist.n)L.push(`HISTORIAL CONFIRMADO EN CAMPO (${D.hist.n} OT cerradas con la misma alarma${D.hist.pbb?", "+D.hist.pbb+" en esta PBB":""}): `+D.hist.top.map(t=>`${t.k} ×${t.n}`).join(" · ")+". Ordena tus hipótesis empezando por lo más repetido.");
    L.push("REGLA: no propongas puentes, hilos sueltos ni elementos de campo fuera de estas señales salvo que los datos de campo lo justifiquen expresamente (y dilo).");
    if(pa)L.push(pa);
    return L.join("\n")};
  window.pbbDiagHTML=function(i){const D=window.pbbDiag(i);if(!D||(!D.alarmas.length&&!D.senales.length))return "";
    const fila=(n,t,c)=>`<div class="dgf"><span class="dgn">${n}</span><div>${t}</div>${c?`<span class="dgc">${c}</span>`:""}</div>`;
    let h=`<div class="dgt">🧭 Diagnóstico · los planos mandan <span class="dgp">${D.certeza}%</span></div>`;
    h+=fila("1",`<b>Alarma${D.alarmas.length>1?"s":""}</b> ${D.alarmas.map(a=>esc(a.cod+" "+a.txt)).join(" · ")||"—"}`,"datos");
    h+=fila("2",D.senales.length?D.senales.map(s=>`<b>${esc(s.mod)} ${esc(s.b1)}${s.b2?"/"+esc(s.b2):""}</b>${s.el?" · "+esc(s.el):""}${s.d?" · "+esc(s.d):""}`).join("<br>"):"Sin señal de plano para esta alarma","plano");
    try{const pa=pautaOT(i);if(pa&&/SIN ELEMENTO/.test(pa))h+=fila("🎯","<b>Sin componente accionado en la Magelis: es un cable desconectado</b> (se pierden los 24 V del bucle). No se revisan componentes. <b>1º Timbrado de la manguera CBTH ↔ pasarela</b> (ECBTH-W, venas 9 y 8: E-X61 ↔ CBTH-X61) y reapriete. <b>2º Borna a borna</b> los 24 V de origen a destino: E-A8 UT2 → E-X61:9 → CBTH-X61:9 → CBTH-X61:8 → E-X61:8 → … → E-A8 4.1 (📏 Medir la ruta).","pauta")}catch(_){}
    if(D.puentes.length)h+=fila("3",D.puentes.map(p=>`${p.suelta?"✂️ Soltar":"🔌 Puente"} <b>${esc(p.mod)} ${esc(p.b1)}${p.b2&&!p.suelta?" → "+esc(p.b2):""}</b>${p.d?" · "+esc(p.d):""}`).join("<br>"),"guía");
    if(D.hist&&D.hist.n)h+=fila("4",`<b>Otras veces fue:</b> `+D.hist.top.map(t=>`${esc(t.k)} <b>×${t.n}</b>`).join(" · ")+(D.hist.pbb?` <small style="opacity:.7">(${D.hist.pbb} en esta PBB)</small>`:""),"historial");
    if(D.ia.fuera.length)h+=`<div class="dgw">⚠ La IA propone fuera de los planos: ${D.ia.fuera.map(f=>`<b>${esc(f.c)}</b>`).join(", ")}. Para esta alarma manda el plano (${esc(D.senales.map(s=>s.mod+" "+s.b1).join(", "))}). Compruébalo antes de puentear.<small>${esc(D.ia.fuera[0].fr)}</small></div>`;
    /* v1328: mediciones guiadas por la ruta del hilo (medir-ruta.js) */
    try{if(window.pbbRutas&&window.pbbRutas(i).length){const ER=window.pbbRutaEstado(i.id,0);const n=ER?ER.E.filter(x=>x!=null).length:0;
      h+=`<button type="button" class="sec dgm" onclick="pbbMedirRuta('${esc(i.id)}')">📏 Medir la ruta del hilo${n?` · ${n} medida${n>1?"s":""}${ER.D?" · ⚠ fallo localizado":""}`:""}</button>`}}catch(_){}
    return `<div class="pbbdg">${h}</div>`};
  const st=document.createElement("style");
  st.textContent=`.pbbdg{border:2px solid #0ea5e9;border-radius:14px;padding:10px 12px;margin:8px 0 10px;background:linear-gradient(180deg,#0ea5e912,transparent)}
.pbbdg .dgt{font-weight:900;font-size:14px;margin-bottom:6px;display:flex;align-items:center;gap:8px}
.pbbdg .dgp{margin-left:auto;background:#0ea5e9;color:#fff;border-radius:999px;padding:1px 9px;font-size:12px}
.pbbdg .dgf{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-top:1px dashed #8885;font-size:13px;line-height:1.35}
.pbbdg .dgn{flex:0 0 20px;height:20px;border-radius:50%;background:#0ea5e9;color:#fff;font:800 11px/20px system-ui;text-align:center}
.pbbdg .dgf>div{flex:1;min-width:0;overflow-wrap:anywhere}.pbbdg .dgc{font-size:10.5px;font-weight:800;text-transform:uppercase;opacity:.6;white-space:nowrap}
.pbbdg .dgw{margin-top:8px;padding:8px 10px;border-radius:10px;background:#fef3c7;color:#7c2d12;border:1px solid #f59e0b;font-size:13px;line-height:1.35}
.pbbdg .dgw b{color:#7c2d12!important;background:#fde68a;border:1px solid #f59e0b;border-radius:5px;padding:0 5px;font-weight:800}.pbbdg b{color:inherit}.pbbdg .dgw small{display:block;margin-top:4px;color:#7c2d12;opacity:.85;font-style:italic}`;
  document.head.appendChild(st);
  /* tarjeta en la hoja Resolución IA, encima de «Datos de la ficha» */
  setInterval(()=>{const box=document.getElementById("rcdat");if(!box||!box.offsetParent)return;
    let id="";try{id=(typeof gOT!="undefined"&&gOT&&gOT.id)||window.__rcOT||""}catch(_){}
    const sel=document.getElementById("t_sel");if(sel&&sel.value)id=sel.value;
    const i=(Array.isArray(inc)?inc:[]).find(x=>x.id==id);if(!i)return;
    const h=window.pbbDiagHTML(i);let c=document.getElementById("pbbdg");
    if(!h){if(c)c.remove();return}
    if(!c){c=document.createElement("div");c.id="pbbdg";box.before(c)}
    /* v1343: se compara con lo último que se pintó, no con el innerHTML: otros módulos dan formato al texto (flechas, listas)
       y la comparación con innerHTML repintaba la tarjeta cada 1,2 s → la pantalla temblaba */
    if(c.__h!==h){c.__h=h;c.innerHTML=h}},1200);
})();
