/* ===== v1321 · FASE 2 · PUENTES ACTIVOS =====
   Registro de los puentes provisionales e hilos soltados que se dejan PUESTOS en campo, para que ninguno se quede olvidado.
   · Se guardan en la propia OT (campo «ptes»: [{id, que, tipo:"puente"|"hilo", por, t, ret, retPor}]) → se sincronizan con todos.
   · Anotar: pastilla «🔌» de la ficha en Seguimiento o window.ptesHoja(idOT). Propone los puentes de la guía de campo (_croqLista).
   · Panel de control: franja roja «🔌 N puentes puestos · PBB …» mientras quede alguno → tablero con todos.
   · Aviso cada hora para los que llevan más de 4 h puestos.
   · Cierre: la OT no se cierra con un puente anotado sin retirar (revisaCierre de agente-ot.js lo consulta con ptesAct).
   ===== */
(function(){
  const H4=4*3600e3;
  const L=()=>{try{return Array.isArray(inc)?inc:[]}catch(_){return []}};
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const yo=()=>{try{return (typeof tecNombre!="undefined"&&tecNombre)||(user&&user.email)||"técnico"}catch(_){return "técnico"}};
  const hace=t=>{const m=Math.max(0,Math.round((Date.now()-t)/60000));return m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")+" min"};
  const hora=t=>new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
  const act=i=>(Array.isArray(i&&i.ptes)?i.ptes:[]).filter(p=>p&&!p.ret);
  window.ptesAct=i=>act(typeof i=="object"?i:L().find(x=>x.id==i));
  window.ptesTodos=()=>{const o=[];L().forEach(i=>act(i).forEach(p=>o.push({i,p})));return o.sort((a,b)=>a.p.t-b.p.t)};
  const guarda=()=>{try{sv("pbb_inc",inc)}catch(_){}try{render()}catch(_){}pinta()};
  const sugerencias=i=>{const raw=[];const take=src=>{try{(src||[]).forEach(o=>{if(o&&o.mod)raw.push(o)})}catch(_){}};
    take(typeof window._croqLista=="function"?window._croqLista(i):[]);
    /* v1409: también desde las ALARMAS de la OT (rcsSacar), para que haya sugerencia aunque la OT no esté «abierta» (resuelta) o
       segOT no detecte la señal en el texto; rcsSacar da el mismo croquis de puente (E-A8/9/10 IN↔UT, verde IN↔+24 V). */
    try{const als=(typeof window.rcsAlMagDe=="function"?window.rcsAlMagDe(i)||[]:[]).map(x=>x.c);
      if(i&&i.alCod&&als.indexOf(i.alCod)<0)als.unshift(i.alCod);
      als.forEach(c=>{try{const s=window.rcsSacar&&window.rcsSacar(c);if(s&&s.tipo=="puente")take(s.cro)}catch(_){}})}catch(_){}
    const seen=new Set(),S=[];raw.forEach(o=>{const k=o.mod+"|"+o.b1+"|"+o.b2+"|"+(o.suelta?"h":"p");if(seen.has(k))return;seen.add(k);
      S.push({que:`${o.d?o.d+" · ":""}${o.mod} ${o.b1}${o.b2&&!o.suelta&&o.b2!=o.b1?" → "+o.b2:""}`,tipo:o.suelta?"hilo":"puente"})});
    return S.slice(0,6)};

  const st=document.createElement("style");
  st.textContent=`#ptesBan{display:flex;align-items:center;gap:8px;margin:8px 0 2px;padding:9px 12px;border-radius:12px;border:2px solid #dc2626;
 background:linear-gradient(90deg,#7f1d1d,#b91c1c);color:#fff;font:800 13px/1.25 system-ui,sans-serif;cursor:pointer;animation:ptesP 1.6s ease-in-out infinite}
#ptesBan small{font-weight:600;opacity:.9;display:block;font-size:11.5px}
@keyframes ptesP{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.55)}50%{box-shadow:0 0 0 6px rgba(220,38,38,0)}}
.ptesH h2{margin:2px 0 8px;font-size:19px}.ptesH .pi{border:1px solid #8884;border-radius:12px;padding:10px;margin:7px 0;display:flex;gap:10px;align-items:center}
.ptesH .pi.vie{border-color:#dc2626;background:#dc262612}.ptesH .pi b{display:block}.ptesH .pi small{opacity:.75}
.ptesH .pi button{margin-left:auto;white-space:nowrap;padding:8px 12px;font-size:13px}
.ptesH .sug{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ptesH .sug button{font-size:12.5px;padding:7px 10px;text-align:left}
.ptesH input[type=text]{width:100%;box-sizing:border-box;font-size:15px;padding:10px;border-radius:10px;border:1px solid #8886}
.ptesH .tp{display:flex;gap:8px;margin:8px 0}.ptesH .tp label{flex:1;border:1px solid #8886;border-radius:10px;padding:8px;text-align:center;font-weight:700}
.ptesH .tp input{margin-right:6px}.ptesH .vac{opacity:.7;font-size:13px;margin:6px 0}
.orc.pteon{background:#dc2626!important;color:#fff!important;border-color:#dc2626!important;cursor:pointer;animation:ptesP 1.6s ease-in-out infinite}`;
  document.head.appendChild(st);

  function abre(html){const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
    sc.innerHTML=`<div class="ptesH"><div style="display:flex;justify-content:space-between;align-items:center">${html.t}<button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div>${html.c}</div>`;sh.style.display="flex"}
  const fila=(i,p,conPbb)=>`<div class="pi${Date.now()-p.t>H4?" vie":""}"><span style="font-size:22px">${p.tipo=="hilo"?"✂️":"🔌"}</span><div>
    <b>${conPbb?"PBB "+esc(i.pos)+" · ":""}${esc(p.que)}</b><small>${p.tipo=="hilo"?"Hilo soltado":"Puente puesto"} a las ${hora(p.t)} por ${esc(p.por)} · hace ${hace(p.t)}</small></div>
    <button type="button" class="sec" onclick="ptesRetira('${esc(i.id)}','${esc(p.id)}',${conPbb?1:0})">✓ Retirado</button></div>`;

  window.ptesHoja=function(id){const i=L().find(x=>x.id==id);if(!i)return;const A=act(i),S=sugerencias(i).filter(s=>!A.some(p=>p.que==s.que));
    abre({t:`<h2>🔌 Puentes · PBB ${esc(i.pos)}</h2>`,c:
      (A.length?A.map(p=>fila(i,p,false)).join(""):`<div class="vac">No hay puentes ni hilos soltados anotados en esta OT.</div>`)+
      `<h3 style="margin:14px 0 4px;font-size:15px">Anotar uno nuevo</h3>`+
      (S.length?`<div class="vac">De la guía de campo:</div><div class="sug">${S.map((s,k)=>`<button type="button" class="sec" onclick="ptesAnota('${esc(i.id)}',${k})">${s.tipo=="hilo"?"✂️":"🔌"} ${esc(s.que)}</button>`).join("")}</div>`:"")+
      `<input type="text" id="ptes_q" placeholder="Dónde: módulo y bornas (p. ej. E-A8 6.1 → 6.2)" autocomplete="off">
       <div class="tp"><label><input type="radio" name="ptes_t" value="puente" checked>🔌 Puente</label><label><input type="radio" name="ptes_t" value="hilo">✂️ Hilo soltado</label></div>
       <button type="button" class="pri" style="width:100%" onclick="ptesAnota('${esc(i.id)}',-1)">Anotar puesto ahora</button>`});
    window.__ptesSug=S};
  window.ptesAnota=function(id,k){const i=L().find(x=>x.id==id);if(!i)return;let s;
    if(k>=0)s=(window.__ptesSug||[])[k];else{const q=(document.getElementById("ptes_q")||{}).value||"";const t=(document.querySelector("input[name=ptes_t]:checked")||{}).value||"puente";
      if(q.trim())s={que:q.trim().slice(0,120),tipo:t};
      else{s=(window.__ptesSug||[])[0];/* v1409: campo vacío → anota la 1ª sugerencia (el puente del croquis) en vez de no hacer nada */
       if(!s){try{msg("Escribe dónde está el puente (módulo y bornas), o toca una sugerencia")}catch(_){}return}}}
    if(!s)return;if(!Array.isArray(i.ptes))i.ptes=[];
    i.ptes.push({id:"p"+Date.now().toString(36),que:s.que,tipo:s.tipo,por:yo(),t:Date.now()});
    try{i.obs=((i.obs||"")+`\n[${hora(Date.now())}] ${s.tipo=="hilo"?"Hilo soltado":"Puente puesto"}: ${s.que}`).trim()}catch(_){}
    guarda();try{msg(`🔌 Anotado: ${s.que}. Recuerda retirarlo antes de cerrar la OT`)}catch(_){}window.ptesHoja(id)};
  window.ptesRetira=function(id,pid,tab){const i=L().find(x=>x.id==id);if(!i)return;const p=(i.ptes||[]).find(x=>x.id==pid);if(!p)return;
    p.ret=Date.now();p.retPor=yo();
    try{i.obs=((i.obs||"")+`\n[${hora(Date.now())}] Retirado: ${p.que}`).trim()}catch(_){}
    if(!act(i).length){i.verif=Object.assign({},i.verif||{},{puentes:true})}
    guarda();try{msg(`✓ Retirado: ${p.que}`)}catch(_){}tab?window.ptesTablero():window.ptesHoja(id)};
  window.ptesTablero=function(){const T=window.ptesTodos();
    abre({t:`<h2>🔌 Puentes puestos (${T.length})</h2>`,c:T.length?`<div class="vac">Todos los puentes e hilos soltados que siguen puestos en campo, del más antiguo al más reciente. En rojo, más de 4 h.</div>`+T.map(x=>fila(x.i,x.p,true)).join(""):`<div class="vac">✅ No queda ningún puente puesto.</div>`})};

  /* franja del Panel */
  function pinta(){const pf=document.getElementById("pfix");const T=window.ptesTodos();let b=document.getElementById("ptesBan");
    const enDash=typeof view!="undefined"&&view=="dash";
    if(!pf||!enDash||!T.length){if(b)b.remove();return}
    const pos=[...new Set(T.map(x=>x.i.pos))].join(", ");const viejo=T.some(x=>Date.now()-x.p.t>H4);
    const h=`<span style="font-size:22px">🔌</span><span>${T.length} ${T.length>1?"puentes puestos":"puente puesto"} · PBB ${esc(pos)}<small>${viejo?"⚠ Alguno lleva más de 4 h · ":""}Toca para verlos y retirarlos</small></span>`;
    if(!b){b=document.createElement("div");b.id="ptesBan";b.setAttribute("role","button");b.onclick=e=>{e.stopPropagation();window.ptesTablero()};
      const h3=pf.querySelector("h3");if(h3)h3.before(b);else pf.appendChild(b)}
    if(b.innerHTML!==h)b.innerHTML=h}
  window.ptesPinta=pinta;
  setInterval(pinta,2000);

  /* aviso cada hora de los que llevan más de 4 h */
  let ultAv=0;setInterval(()=>{const V=window.ptesTodos().filter(x=>Date.now()-x.p.t>H4);if(!V.length||Date.now()-ultAv<3600e3)return;ultAv=Date.now();
    try{msg(`⚠ ${V.length} puente${V.length>1?"s":""} puesto${V.length>1?"s":""} hace más de 4 h (PBB ${[...new Set(V.map(x=>x.i.pos))].join(", ")}). Retíralos o confirma.`)}catch(_){}},60000);
})();
