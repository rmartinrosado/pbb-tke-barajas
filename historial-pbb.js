/* ===== v1326 · FASE 6.1 · HISTORIAL Y REINCIDENCIAS POR PBB =====
   window.pbbHistPBB(pos) abre la hoja «📊 Historial · PBB nnn» con TODAS sus OT: las de la app y las ARCHIVADAS en el cambio de
   turno (tabla ot_historico, que hasta ahora no contaba para las reincidencias):
   · OT en 30 / 90 días y en total · días medios entre averías (MTBF) · tiempo medio de resolución (inicio → cierre)
   · Alarmas que más se repiten (por código de la Magelis) · 🎯 Causas reales confirmadas (pbb_causas)
   · Últimas OT: fecha, alarma o descripción, duración y causa.
   window.pbbRanking() → PBB con más OT en 90 días (🔁 si 3 o más en 30 días), cada una abre su historial.
   Entrada: la pastilla «🔁 Nª en 30 días» de la ficha en Seguimiento (antes no hacía nada) y el menú del admin «Reincidencias». ===== */
(function(){
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const P=s=>String(s||"").toUpperCase().replace(/\s*·.*$/,"").trim();
  const dia=f=>{const d=new Date(String(f||"").slice(0,10)+"T12:00");return isNaN(d)?null:d};
  const hace=f=>{const d=dia(f);return d?(Date.now()-d)/864e5:1e9};
  const min=h=>{const m=String(h||"").match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
  const dur=x=>{const a=min(x.hIni),c=min(x.hCie);if(a==null||c==null)return null;const m=(c-a+1440)%1440;return m<720?m:null};
  const fdur=m=>m==null?"—":m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0");
  const fh=f=>{const m=String(f||"").match(/^(\d{4})-(\d\d)-(\d\d)/);return m?`${m[3]}/${m[2]}/${m[1].slice(2)}`:esc(f)};
  const cods=x=>[...new Set(String((x.alMag||"")+" "+(x.desc||"")).match(/\b(R?\d{3})\s+[A-ZÁÉÍÓÚa-záéíóú]/g)||[])].map(s=>s.slice(0,s.search(/\s/)));
  let HIST=[];let cargado=0;
  async function carga(){try{if(typeof sb=="undefined")return;const {data,error}=await sb.from("ot_historico").select("id,pos,fecha,tipo,datos").order("fecha",{ascending:false}).limit(3000);
    if(!error&&Array.isArray(data)){HIST=data.map(r=>Object.assign({},r.datos||{},{id:r.id,pos:r.pos||(r.datos||{}).pos,fecha:r.fecha||(r.datos||{}).fecha,tipo:r.tipo||(r.datos||{}).tipo,_arch:1}));cargado=Date.now()}}catch(_){}}
  setTimeout(carga,7000);setInterval(carga,15*60000);
  function todas(){const m=new Map();HIST.forEach(x=>m.set(x.id,x));try{(inc||[]).forEach(x=>m.set(x.id,x))}catch(_){}return [...m.values()]}
  window.pbbOTsDe=pos=>todas().filter(x=>P(x.pos)==P(pos)).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
  window.pbbHistStats=function(pos){const L=window.pbbOTsDe(pos);
    const n30=L.filter(x=>hace(x.fecha)<=30).length,n90=L.filter(x=>hace(x.fecha)<=90).length;
    const ds=L.map(x=>dia(x.fecha)).filter(Boolean).sort((a,b)=>a-b);let mtbf=null;if(ds.length>1)mtbf=Math.round((ds[ds.length-1]-ds[0])/864e5/(ds.length-1)*10)/10;
    const tr=L.map(dur).filter(v=>v!=null);const tmed=tr.length?Math.round(tr.reduce((a,b)=>a+b,0)/tr.length):null;
    const al=new Map();L.forEach(x=>cods(x).forEach(c=>{const t=(String(x.alMag||x.desc||"").match(new RegExp(c+"\\s+([^\\n·]+)"))||[])[1]||"";const e=al.get(c)||{c,t:t.trim(),n:0};e.n++;al.set(c,e)}));
    let cau=[];try{const C=typeof window.pbbCausasTodas=="function"?window.pbbCausasTodas():[];const m=new Map();C.filter(r=>P(r.pos)==P(pos)).forEach(r=>{const k=(r.donde||"?")+" · "+(r.que||"?");m.set(k,(m.get(k)||0)+1)});cau=[...m.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>({k,n}))}catch(_){}
    return {pos:P(pos),L,n:L.length,n30,n90,mtbf,tmed,alarmas:[...al.values()].sort((a,b)=>b.n-a.n),causas:cau}};
  const st=document.createElement("style");
  st.textContent=`.phh h2{margin:2px 0 8px;font-size:19px}.phh .kp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}
.phh .kp div{border:1px solid #8885;border-radius:10px;padding:8px 6px;text-align:center}.phh .kp b{display:block;font-size:20px}.phh .kp span{font-size:11px;opacity:.75}
.phh .kp .rj{border-color:#dc2626;background:#dc262614}.phh h3{font-size:14px;margin:12px 0 4px}
.phh .br{display:flex;align-items:center;gap:8px;font-size:13px;margin:4px 0}.phh .br .l{flex:1;min-width:0;overflow-wrap:anywhere}
.phh .br .bg{flex:0 0 34%;height:8px;border-radius:4px;background:#8883;overflow:hidden}.phh .br .bg i{display:block;height:100%;background:#a855f7}
.phh .br .n{font-weight:800;min-width:22px;text-align:right}.phh .ot{border-top:1px dashed #8885;padding:6px 0;font-size:13px;line-height:1.35}
.phh .ot small{opacity:.7}.phh .rk{display:flex;align-items:center;gap:8px;border:1px solid #8885;border-radius:10px;padding:8px 10px;margin:5px 0;cursor:pointer}
.phh .rk b{font-size:16px;min-width:48px}.phh .rk .l{flex:1;min-width:0;font-size:12.5px;opacity:.85}.phh .rk.rj{border-color:#dc2626}
.ot .otres .orc.rnc{cursor:pointer}`;
  document.head.appendChild(st);
  function abre(t,c){const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
    sc.innerHTML=`<div class="phh"><div style="display:flex;justify-content:space-between;align-items:center">${t}<button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div>${c}</div>`;sh.style.display="flex"}
  window.pbbHistPBB=async function(pos){if(!cargado)await carga();const S=window.pbbHistStats(pos);const mx=Math.max(1,...S.alarmas.map(a=>a.n));
    const cau=new Map();try{(window.pbbCausasTodas?window.pbbCausasTodas():[]).forEach(r=>cau.set(r.ot_id,r))}catch(_){}
    abre(`<h2>📊 Historial · PBB ${esc(S.pos)}</h2>`,
      `<div class="kp"><div class="${S.n30>=3?"rj":""}"><b>${S.n30}</b><span>OT en 30 días</span></div><div><b>${S.n90}</b><span>OT en 90 días</span></div><div><b>${S.n}</b><span>OT en total</span></div>
        <div><b>${S.mtbf==null?"—":S.mtbf}</b><span>días entre averías</span></div><div><b>${fdur(S.tmed)}</b><span>resolución media</span></div><div><b>${S.causas.reduce((a,c)=>a+c.n,0)}</b><span>causas confirmadas</span></div></div>`+
      (S.n30>=3?`<div style="border:1px solid #dc2626;border-radius:10px;padding:8px 10px;font-size:13px;background:#dc262612">🔁 <b>${S.n30} OT en 30 días.</b> La causa de fondo no está resuelta: revisa abajo lo que se repite antes de rearmar.</div>`:"")+
      (S.alarmas.length?`<h3>Alarmas que más se repiten</h3>${S.alarmas.slice(0,6).map(a=>`<div class="br"><span class="l"><b>${esc(a.c)}</b> ${esc(a.t)}</span><span class="bg"><i style="width:${Math.round(100*a.n/mx)}%"></i></span><span class="n">×${a.n}</span></div>`).join("")}`:"")+
      (S.causas.length?`<h3>🎯 Causas reales confirmadas</h3>${S.causas.slice(0,6).map(c=>`<div class="br"><span class="l">${esc(c.k)}</span><span class="n">×${c.n}</span></div>`).join("")}`:"")+
      `<h3>Últimas OT</h3>`+(S.L.slice(0,12).map(x=>{const c=cau.get(x.id)||(x.causa&&{donde:x.causa.donde,que:x.causa.que});
        return `<div class="ot"><b>${fh(x.fecha)}</b> · ${esc(String(x.alMag||x.desc||"").split("\n")[0].slice(0,90))}<br><small>${x.estado=="abierta"?"🟢 abierta":"⏱ "+fdur(dur(x))}${x._arch?" · archivada":""}${c&&c.que?` · 🎯 ${esc((c.donde?c.donde+" · ":"")+c.que)}`:""}</small></div>`}).join("")||`<div class="ot">Sin OT registradas.</div>`)+
      `<button type="button" class="sec" style="width:100%;margin-top:10px" onclick="pbbRanking()">📊 Ver todas las PBB (ranking 90 días)</button>`)};
  window.pbbRanking=async function(){if(!cargado)await carga();const m=new Map();todas().filter(x=>hace(x.fecha)<=90&&x.pos).forEach(x=>{const k=P(x.pos);m.set(k,(m.get(k)||[]).concat(x))});
    const R=[...m.entries()].map(([pos,L])=>({pos,n90:L.length,n30:L.filter(x=>hace(x.fecha)<=30).length,top:(window.pbbHistStats(pos).alarmas[0]||null)})).sort((a,b)=>b.n90-a.n90||b.n30-a.n30).slice(0,25);
    abre(`<h2>📊 PBB con más OT · 90 días</h2>`,R.length?`<div style="font-size:12.5px;opacity:.75;margin-bottom:4px">En rojo, 3 o más OT en 30 días. Incluye las OT archivadas.</div>`+
      R.map(r=>`<div class="rk${r.n30>=3?" rj":""}" onclick="pbbHistPBB('${esc(r.pos)}')"><b>${esc(r.pos)}</b><span class="l">${r.top?`Más repetida: ${esc(r.top.c)} ${esc(r.top.t)} ×${r.top.n}`:""}</span><span><b>${r.n90}</b> <small>(${r.n30} en 30 d)</small></span></div>`).join(""):"Sin OT en 90 días.")};
  /* las reincidencias (pastilla 🔁 y avisos) cuentan también las OT con el mismo código de alarma y las archivadas */
  (function eng(k){const o=window.reincidencias;if(typeof o!="function"){if((k||0)<60)setTimeout(()=>eng((k||0)+1),500);return}if(o.__hist)return;
    const f=function(pos,desc,excl,ventana){const r=o.apply(this,arguments)||[];const C=cods({desc:desc||""});if(!C.length)return r;
      /* v1326: misma alarma (código de la Magelis) aunque la descripción sea distinta, y también las OT archivadas */
      const ya=new Set(r.map(x=>x.id));todas().forEach(x=>{if(ya.has(x.id)||x.id===excl||P(x.pos)!=P(pos)||hace(x.fecha)>(ventana||30))return;if(cods(x).some(c=>C.includes(c)))r.push(x)});
      return r.sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)))};
    f.__hist=1;window.reincidencias=f;try{reincidencias=f}catch(_){}})();
  /* la pastilla 🔁 de la ficha abre el historial de su PBB */
  document.addEventListener("click",e=>{const c=e.target&&e.target.closest&&e.target.closest(".ot .otres .orc.rnc");if(!c)return;
    const card=c.closest(".card.ot[data-oid]");const id=card&&card.dataset.oid;let i=null;try{i=(inc||[]).find(x=>x.id==id)}catch(_){}
    if(i){e.preventDefault();e.stopPropagation();window.pbbHistPBB(i.pos)}},true);
})();
