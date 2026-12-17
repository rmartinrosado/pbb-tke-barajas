/* ===== v1327 · FASE 6.2 · PARTE DE RELEVO DE TURNO =====
   window.pbbRelevo(h) abre «📋 Parte de relevo» con lo que tiene que saber el turno que entra (periodo: 8 / 12 / 24 h):
     1. 🔌 Puentes e hilos soltados que siguen puestos (lo primero, por seguridad).
     2. 🟢 OT abiertas: PBB, alarma, desde cuándo, en espera o no, último paso del agente y puentes.
     3. ✅ OT cerradas en el periodo: PBB, alarma, duración y 🎯 causa real.
     4. 🔁 PBB con 3 o más OT en 30 días entre las tocadas.
     5. Notas del técnico que sale (se recuerdan en el móvil).
   Acciones: 📤 Compartir (WhatsApp u otra app con la hoja de compartir del iPhone; si no hay, enlace de WhatsApp) · 📋 Copiar · 📄 PDF.
   Entradas: botón «📋 Parte de relevo» en Seguimiento y menú del admin «Relevo». ===== */
(function(){
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const L=()=>{try{return Array.isArray(inc)?inc:[]}catch(_){return []}};
  const KN="pbb_relevo_notas";
  const min=h=>{const m=String(h||"").match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
  const fdur=m=>m==null?"":m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0");
  /* momento del cierre: fecha + hora de cierre (si cierra antes de la hora de inicio, es el día siguiente) */
  function tCierre(x){const d=new Date(String(x.fecha||"").slice(0,10)+"T00:00");if(isNaN(d))return null;const c=min(x.hCie);if(c==null)return null;
    const a=min(x.hIni);let t=d.getTime()+c*60000;if(a!=null&&c<a)t+=864e5;return t}
  function tInicio(x){const d=new Date(String(x.fecha||"").slice(0,10)+"T00:00");if(isNaN(d))return null;const a=min(x.hIni);return a==null?d.getTime():d.getTime()+a*60000}
  const alarma=x=>String(x.alMag||x.desc||"").split("\n")[0].replace(/\s+/g," ").trim().slice(0,70);
  function recoge(h){const ahora=Date.now(),desde=ahora-h*3600e3;
    const A=L().filter(x=>x.estado=="abierta").sort((a,b)=>String(a.pos).localeCompare(String(b.pos),"es",{numeric:true}));
    const C=L().filter(x=>{if(x.estado!="cerrada")return false;const t=tCierre(x);return t!=null&&t>=desde&&t<=ahora+36e5}).sort((a,b)=>(tCierre(b)||0)-(tCierre(a)||0));
    const P=typeof window.ptesTodos=="function"?window.ptesTodos():[];
    const toc=[...new Set(A.concat(C).map(x=>x.pos))];const R=[];
    toc.forEach(p=>{try{const S=window.pbbHistStats?window.pbbHistStats(p):null;if(S&&S.n30>=3)R.push({pos:p,n:S.n30,top:S.alarmas[0]})}catch(_){}});
    return {A,C,P,R,h}}
  function texto(D,notas){const yo=(()=>{try{return (typeof tecNombre!="undefined"&&tecNombre)||(user&&user.email)||""}catch(_){return ""}})();
    const tur=(()=>{try{return typeof turno!="undefined"&&turno?" · turno "+turno:""}catch(_){return ""}})();
    const f=new Date().toLocaleString("es-ES",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
    const T=[`📋 PARTE DE RELEVO · PBB Barajas`,`${f}${tur}${yo?" · "+yo:""} · últimas ${D.h} h`,""];
    T.push(`🔌 PUENTES PUESTOS: ${D.P.length||"ninguno"}`);D.P.forEach(x=>T.push(`• PBB ${x.i.pos} · ${x.p.que} (${x.p.tipo=="hilo"?"hilo soltado":"puente"} desde ${new Date(x.p.t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}, ${x.p.por})`));
    T.push("",`🟢 OT ABIERTAS: ${D.A.length||"ninguna"}`);
    D.A.forEach(x=>{const t0=tInicio(x);const ds=t0?Math.max(0,Math.round((Date.now()-t0)/60000)):null;const paso=x.agDiag&&x.agDiag.paso?` · siguiente: ${String(x.agDiag.paso).slice(0,90)}`:"";
      const np=typeof window.ptesAct=="function"?window.ptesAct(x).length:0;
      T.push(`• PBB ${x.pos}${x.orden?" (OT "+x.orden+")":""} · ${alarma(x)}${x.espera?" · ⏸ en espera":""}${ds!=null?" · hace "+fdur(ds):""}${np?" · 🔌 "+np+" puesto"+(np>1?"s":""):""}${paso}`)});
    T.push("",`✅ CERRADAS EN ${D.h} H: ${D.C.length||"ninguna"}`);
    D.C.forEach(x=>{const a=min(x.hIni),c=min(x.hCie);const d=a!=null&&c!=null?(c-a+1440)%1440:null;const cau=x.causa&&x.causa.que?` · 🎯 ${(x.causa.donde&&x.causa.donde!="Otro"?x.causa.donde+" · ":"")+x.causa.que}`:"";
      T.push(`• PBB ${x.pos} · ${alarma(x)}${d!=null?" · "+fdur(d):""}${cau}`)});
    if(D.R.length){T.push("","🔁 REINCIDENCIAS (3+ OT en 30 días):");D.R.forEach(r=>T.push(`• PBB ${r.pos}: ${r.n} OT${r.top?" · más repetida "+r.top.c+" "+r.top.t:""}`))}
    if(String(notas||"").trim())T.push("","📝 NOTAS:",String(notas).trim());
    return T.join("\n")}
  let H=12;
  window.pbbRelevo=function(h){if(h)H=h;const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
    const D=recoge(H);const notas=localStorage.getItem(KN)||"";
    const caja=(t,n,body,rojo)=>`<div class="rlv${rojo?" rj":""}"><div class="rlt">${t} <span>${n}</span></div>${body}</div>`;
    const li=a=>a.length?a.map(x=>`<div class="rli">${x}</div>`).join(""):`<div class="rli mu">—</div>`;
    sc.innerHTML=`<div class="rlvH"><div style="display:flex;justify-content:space-between;align-items:center"><h2>📋 Parte de relevo</h2><button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div>
      <div class="rlp">${[8,12,24].map(v=>`<button type="button" class="${v==H?"pri":"sec"}" onclick="pbbRelevo(${v})">${v} h</button>`).join("")}</div>
      ${caja("Puentes puestos",D.P.length,li(D.P.map(x=>`<b>PBB ${esc(x.i.pos)}</b> · ${esc(x.p.que)} <small>desde ${new Date(x.p.t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})} · ${esc(x.p.por)}</small>`)),D.P.length>0)}
      ${caja("OT abiertas",D.A.length,li(D.A.map(x=>`<b>PBB ${esc(x.pos)}</b> · ${esc(alarma(x))}${x.espera?" · ⏸ en espera":""}${x.agDiag&&x.agDiag.paso?`<br><small>Siguiente: ${esc(String(x.agDiag.paso).slice(0,110))}</small>`:""}`)))}
      ${caja(`Cerradas en ${H} h`,D.C.length,li(D.C.map(x=>`<b>PBB ${esc(x.pos)}</b> · ${esc(alarma(x))}${x.causa&&x.causa.que?`<br><small>🎯 ${esc(x.causa.que)}</small>`:""}`)))}
      ${D.R.length?caja("Reincidencias · 3+ OT en 30 días",D.R.length,li(D.R.map(r=>`<b>PBB ${esc(r.pos)}</b> · ${r.n} OT en 30 días${r.top?` · ${esc(r.top.c)} ${esc(r.top.t)}`:""}`)),true):""}
      <label style="display:block;font-weight:800;font-size:13px;margin:10px 0 4px">📝 Notas para el turno que entra</label>
      <textarea id="rl_n" rows="3" style="width:100%;box-sizing:border-box;font-size:14px" placeholder="Pendientes, piezas pedidas, avisos…">${esc(notas)}</textarea>
      <div class="rla"><button type="button" class="pri" onclick="pbbRelevoComparte()">📤 Compartir</button><button type="button" class="sec" onclick="pbbRelevoCopia()">📋 Copiar</button><button type="button" class="sec" onclick="pbbRelevoPdf()">📄 PDF</button></div></div>`;
    const n=document.getElementById("rl_n");if(n)n.oninput=()=>{try{localStorage.setItem(KN,n.value)}catch(_){}};
    sh.style.display="flex"};
  const txt=()=>texto(recoge(H),(document.getElementById("rl_n")||{}).value||localStorage.getItem(KN)||"");
  window.pbbRelevoTexto=h=>texto(recoge(h||H),localStorage.getItem(KN)||"");
  window.pbbRelevoComparte=async function(){const t=txt();try{if(navigator.share){await navigator.share({title:"Parte de relevo PBB",text:t});return}}catch(e){if(e&&e.name=="AbortError")return}
    location.href="https://wa.me/?text="+encodeURIComponent(t)};
  window.pbbRelevoCopia=async function(){const t=txt();try{await navigator.clipboard.writeText(t);msg("📋 Parte copiado")}catch(_){try{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();msg("📋 Parte copiado")}catch(__){msg("No se pudo copiar")}}};
  window.pbbRelevoPdf=async function(){const t=txt();try{await cargaJsPDF()}catch(_){msg("Sin conexión para el PDF: usa Compartir o Copiar");return}
    const {jsPDF}=window.jspdf;const d=new jsPDF({unit:"mm",format:"a4"});const lim=s=>(typeof pT=="function"?pT(s):String(s)).replace(/[^\x00-\xFF]/g,"");
    let y=14;d.setFont("helvetica","bold");d.setFontSize(14);d.text("PARTE DE RELEVO · PBB BARAJAS",12,y);y+=8;d.setFontSize(10);
    t.split("\n").slice(1).forEach(l=>{const b=/^[^\w•]*[A-ZÁÉÍÓÚ ]{6,}/.test(l.replace(/^\S+\s/,""))&&!l.startsWith("•");d.setFont("helvetica",b?"bold":"normal");
      d.splitTextToSize(lim(l)||" ",186).forEach(s=>{if(y>285){d.addPage();y=14}d.text(s,12,y);y+=5})});
    const nom="Relevo_PBB_"+new Date().toISOString().slice(0,16).replace(/[-:T]/g,"")+".pdf";
    try{const bl=d.output("blob");const f=new File([bl],nom,{type:"application/pdf"});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Parte de relevo"});return}}catch(e){if(e&&e.name=="AbortError")return}
    d.save(nom)};
  const st=document.createElement("style");
  st.textContent=`.rlvH h2{margin:2px 0 8px;font-size:19px}.rlp{display:flex;gap:6px;margin-bottom:8px}.rlp button{flex:1;margin:0!important;padding:7px!important}
.rlv{border:1px solid #8885;border-radius:12px;padding:8px 10px;margin:7px 0}.rlv.rj{border-color:#dc2626;background:#dc262610}
.rlt{font-weight:900;font-size:14px;margin-bottom:3px}.rlt span{float:right;background:#8883;border-radius:999px;padding:0 8px;font-size:12px}
.rli{font-size:13px;line-height:1.35;padding:4px 0;border-top:1px dashed #8884}.rli:first-of-type{border-top:0}.rli small{opacity:.75}
.rla{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:6px;margin-top:10px}.rla button{margin:0!important;padding:11px 4px!important}
#relevoBtn{display:block;width:100%;margin:8px 0 0;padding:10px;font-weight:800}`;
  document.head.appendChild(st);
  /* botón en Seguimiento */
  setInterval(()=>{try{if(typeof view=="undefined"||view!="track")return;const app=document.getElementById("app");if(!app||document.getElementById("relevoBtn"))return;
    const f=[...app.children].find(e=>/FILTROS/i.test(e.textContent||""))||app.firstElementChild;if(!f)return;
    const b=document.createElement("button");b.type="button";b.id="relevoBtn";b.className="sec";b.textContent="📋 Parte de relevo";b.onclick=e=>{e.stopPropagation();window.pbbRelevo()};f.after(b)}catch(_){}},1000);
})();
