/* ===== v1323 · FASE 4 · APRENDER DE LAS OT CERRADAS =====
   · Al cerrar una OT, bloque «🎯 CAUSA REAL» en la hoja de cierre: DÓNDE (elementos de la señal del plano de su alarma o «Otro»)
     y QUÉ (elemento cambiado, hilo/borna, ajuste, suciedad/agua, rearme sin causa, operación, otro) + nota opcional.
     Se guarda en la OT (i.causa) y en Supabase (tabla «pbb_causas», una fila por OT), con las alarmas de la OT.
   · Historial confirmado: window.pbbCausasDe(i) cuenta, en las OT cerradas con alguna alarma igual, qué fue de verdad
     (más repetido primero) y cuántas en la misma PBB. Lo usa diagnostico.js (fila 4 de la tarjeta 🧭 y texto para la IA/agente).
   · Sin la tabla (o sin red) funciona con las OT cerradas que haya en el móvil. ===== */
(function(){
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const QUE=["Elemento cambiado","Hilo / borna floja o cortada","Ajuste / reglaje","Suciedad / agua / golpe","Rearme sin causa encontrada","Operación (no avería)","Otro"];
  const L=()=>{try{return Array.isArray(inc)?inc:[]}catch(_){return []}};
  const yo=()=>{try{return (typeof tecNombre!="undefined"&&tecNombre)||(user&&user.email)||""}catch(_){return ""}};
  /* v1326: sin llamar a pbbDiag (pbbDiag → pbbCausasDe → codigos → pbbDiag era un bucle infinito con OT cerradas sin «alarmas») */
  const codigos=i=>{try{const S=window.alarmasSegregadas?window.alarmasSegregadas(i):null;if(S&&S.campo&&S.campo.length)return [...new Set(S.campo.map(f=>f.cod))]}catch(_){}
    return [...new Set(String(i.alMag||"").match(/\bR?\d{3}\b/g)||[])]};
  let REM=[];/* filas de pbb_causas */
  async function carga(){try{if(typeof sb=="undefined")return;const {data,error}=await sb.from("pbb_causas").select("ot_id,pos,alarmas,donde,que,txt,creado").order("creado",{ascending:false}).limit(2000);
    if(!error&&Array.isArray(data))REM=data}catch(_){}}
  setTimeout(carga,6000);setInterval(carga,10*60000);
  function todas(){const m=new Map();REM.forEach(r=>{if(r&&r.ot_id)m.set(r.ot_id,r)});
    L().forEach(i=>{if(i&&i.causa&&i.estado=="cerrada"&&!m.has(i.id))m.set(i.id,{ot_id:i.id,pos:i.pos,alarmas:i.causa.alarmas||codigos(i),donde:i.causa.donde,que:i.causa.que,txt:i.causa.txt})});
    return [...m.values()]}
  window.pbbCausasTodas=todas; /* v1326: historial por PBB */
  window.pbbCausasDe=function(i){const A=codigos(i);if(!A.length)return {n:0,top:[],pbb:0};
    const R=todas().filter(r=>r.ot_id!==i.id&&(r.alarmas||[]).some(a=>A.includes(a))&&r.que!="Operación (no avería)");
    const cnt=new Map();R.forEach(r=>{const k=(r.donde||"?")+" · "+(r.que||"?");cnt.set(k,(cnt.get(k)||0)+1)});
    const top=[...cnt.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>({k,n}));
    return {n:R.length,top,pbb:R.filter(r=>String(r.pos)==String(i.pos)).length}};

  /* ----- bloque en la hoja de cierre ----- */
  const st=document.createElement("style");
  st.textContent=`.cauR{margin-top:8px;border:1.5px solid #f59e0b;border-radius:10px;padding:7px 8px}
.cauR.ok{border-color:#2f8a4a}.cauR .ct{font-size:11.5px;font-weight:800;color:var(--mu);margin-bottom:5px;letter-spacing:.2px}
.cauR .cg{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.cauR .cg button{width:auto!important;margin:0!important;padding:6px 9px!important;font-size:12px!important;font-weight:700;border-radius:8px!important;text-transform:none;letter-spacing:0;line-height:1.2}
.cauR .cg button.on{background:#2f8a4a!important;color:#fff!important;border-color:#2f8a4a!important}
.cauR input{width:100%;box-sizing:border-box;font-size:14px;padding:7px 9px;border-radius:8px}`;
  document.head.appendChild(st);
  function opcionesDonde(i){const O=[];try{const D=window.pbbDiag?window.pbbDiag(i):null;(D?D.senales:[]).forEach(s=>O.push(`${s.el?s.el+" · ":""}${s.mod} ${s.b1}`));
    (D?D.puentes:[]).forEach(p=>{const t=`${p.mod} ${p.b1}`;if(!O.some(o=>o.includes(t)))O.push(t)})}catch(_){}
    return [...new Set(O)].slice(0,5).concat(["Otro"])}
  function pon(){try{const sc=document.getElementById("sheetc");if(!sc)return;const bc=sc.querySelector('button[onclick^="cerrar("]');if(!bc)return;
    if(sc.querySelector(".cauR"))return;/* el orden lo pone cierre-plus.js (seq) */const id=((bc.getAttribute("onclick")||"").match(/\(\s*'([^']+)'/)||[])[1];const i=L().find(x=>x.id==id);if(!i)return;
    const c=i.causa||{};const D=opcionesDonde(i);
    const d=document.createElement("div");d.className="cauR"+(c.que?" ok":"");d.dataset.id=id;
    d.innerHTML=`<div class="ct">🎯 CAUSA REAL (lo que era de verdad · enseña a la app)</div>
      <div class="cg" data-g="donde">${D.map(o=>`<button type="button" class="sec${c.donde==o?" on":""}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div class="cg" data-g="que">${QUE.map(o=>`<button type="button" class="sec${c.que==o?" on":""}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <input type="text" class="cauT" placeholder="Nota (opcional): p. ej. cambiado ET-S1, conector con agua" value="${esc(c.txt||"")}">`;
    d.querySelectorAll(".cg button").forEach(b=>b.onclick=e=>{e.preventDefault();const era=b.classList.contains("on");
      b.parentNode.querySelectorAll("button").forEach(x=>x.classList.remove("on"));if(!era)b.classList.add("on");guardaLocal(d)});
    d.querySelector(".cauT").oninput=()=>guardaLocal(d);
    const ref=sc.querySelector(".vchk");if(ref)ref.before(d);else bc.before(d)}catch(e){}}
  function guardaLocal(d){const i=L().find(x=>x.id==d.dataset.id);if(!i)return;const v=g=>{const b=d.querySelector(`.cg[data-g="${g}"] .on`);return b?b.dataset.v:""};
    i.causa={donde:v("donde"),que:v("que"),txt:(d.querySelector(".cauT").value||"").trim().slice(0,200),alarmas:codigos(i),por:yo(),t:Date.now()};
    d.classList.toggle("ok",!!i.causa.que)}
  setInterval(pon,700);
  /* al cerrar: sube la causa a Supabase (una fila por OT) */
  async function sube(i){if(!i||!i.causa||!i.causa.que)return;try{if(typeof sb=="undefined")return;const {data:s}=await sb.auth.getSession();const u=s&&s.session&&s.session.user;if(!u)return;
    const fila={usuario:u.id,ot_id:i.id,pos:String(i.pos||""),alarmas:i.causa.alarmas||codigos(i),donde:i.causa.donde,que:i.causa.que,txt:i.causa.txt,por:i.causa.por};
    const {error}=await sb.from("pbb_causas").upsert(fila,{onConflict:"ot_id"});if(!error){REM=REM.filter(r=>r.ot_id!==i.id);REM.unshift(fila)}}catch(_){}}
  (function eng(k){const o=window.cerrar;if(typeof o!="function"){if((k||0)<60)setTimeout(()=>eng((k||0)+1),500);return}if(o.__cau)return;
    const f=function(id){const r=o.apply(this,arguments);setTimeout(()=>{const i=L().find(x=>x.id==id);if(i&&i.estado=="cerrada")sube(i)},1500);return r};
    f.__cau=1;window.cerrar=f;try{cerrar=f}catch(_){}})();
  window.pbbCausaSube=sube;
})();
