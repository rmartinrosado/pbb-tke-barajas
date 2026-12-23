/* ===== v1328 · FASE 6.3 · MEDICIONES GUIADAS POR LA RUTA DEL HILO =====
   window.pbbMedirRuta(idOT,k) abre «📏 Medir la ruta»: los puntos de la señal en orden, desde el común de +24 V hasta la
   entrada del PLC (anaOT → rutas trazadas del esquema rev. J: borna, nº de hilo, manguera), cada uno con su valor esperado.
   · Se escribe lo que marca el polímetro (V) en cada punto → semáforo VERDE / ROJO.
   · El PRIMER punto en rojo después de uno en verde localiza el fallo: «⚠ El fallo está entre A y B» + qué revisar (del plano).
   · Cada medida se guarda en la OT (campo «medidas»: la IA y el agente ya las reciben) y cuenta en la pastilla 📏 de la ficha.
   · Si la alarma tiene varias señales, pestañas arriba para elegir la ruta (primero la que coincide con el plano de la alarma).
   Entradas: botón «📏 Medir la ruta del hilo» en la tarjeta 🧭 Diagnóstico (lo pinta diagnostico.js) y la pastilla «📏 N medidas» de la ficha. ===== */
(function(){
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const L=()=>{try{return Array.isArray(inc)?inc:[]}catch(_){return []}};
  const num=x=>parseFloat(String(x).replace(",","."));
  function esp(e){const s=String(e||"");/* v1346: timbrado (continuidad en Ω): «≈0 Ω» → 0 a 2 Ω */
    const o=s.match(/(\d+(?:[.,]\d+)?)\s*Ω/);if(o){const v=num(o[1]);return {v,min:v?v*0.85:-0.1,max:v?v*1.15:2,txt:"≈"+o[1]+" Ω",u:"Ω"}}
    const m=s.match(/(\d+(?:[.,]\d+)?)\s*V/);if(!m)return null;const v=num(m[1]);
    return v===0?{v:0,min:-0.5,max:1.5,txt:"0 V"}:{v,min:v*0.85,max:v*1.15,txt:"≈"+m[1]+" V",cond:(s.match(/con .+$/)||[""])[0]}}
  function rutas(i){/* v1342: línea de seguridades sin elemento → bucle de seguridad completo (bucle-seguridad.js) */
    try{const B=window.pbbBucleRutas&&window.pbbBucleRutas(i);if(B&&B.length)return B}catch(_){}
    let R=[];try{const A=typeof anaOT=="function"?anaOT(i):null;R=(A&&A.rel||[]).filter(r=>r&&r.S&&Array.isArray(r.S.p)&&r.S.p.length)}catch(_){}
    let sen=[];try{sen=(window.pbbDiag&&window.pbbDiag(i).senales)||[]}catch(_){}
    const pri=r=>sen.some(s=>r.S.id==s.mod+"-"+s.b1||r.mod==s.mod)?0:1;
    return R.slice().sort((a,b)=>pri(a)-pri(b)).slice(0,6)}
  window.pbbRutas=rutas;
  const kM=(r,p)=>"ruta:"+r.S.id+":"+(p.nodo||p.p).slice(0,40);
  function estado(i,r){const M=new Map((i.medidas||[]).filter(m=>m&&m.k).map(m=>[m.k,m]));
    return r.S.p.map(p=>{const e=esp(p.e),m=M.get(kM(r,p));let ok=null;if(m&&e){const v=num(m.v);if(!isNaN(v))ok=v>=e.min&&v<=e.max}return {p,e,m,ok}})}
  function diagnostico(E){/* v1342: lista de comprobación (LED del bucle): cada punto es independiente */
    if(E.length&&E[0].p.lista){const k=E.findIndex(x=>x.ok===false);if(k<0)return null;const p=E[k].p;
      return {k,txt:`Fuera de su estado en reposo: «${p.nodo||p.p}».${p.ruta?" Abre la pestaña «"+p.ruta+"» y mide su recorrido.":""}`,que:p.x||""}}
    let ult=-1;for(let k=0;k<E.length;k++){if(E[k].ok===true)ult=k;else if(E[k].ok===false){
      return {k,txt:ult>=0?`El fallo está entre «${E[ult].p.nodo||E[ult].p.p}» (bien) y «${E[k].p.nodo||E[k].p.p}» (mal).`:`Ya falla en «${E[k].p.nodo||E[k].p.p}»: revisa la alimentación antes de seguir.`,que:E[k].p.x||""}}}
    return null}
  /* v1344: si el punto es una borna de un bornero (E-X61:9, CBTH-X61:9, P-X92.1:5…), el nombre es un botón que abre la ficha del
     bornero (comp-salto.js · verBornero): foto del componente de campo, ubicación y TODAS sus bornas con su denominación, la medida marcada */
  const RXB=/^\+?((?:[A-Z][A-Z0-9]*-)?X\d+(?:\.\d+)?|CAJA BORDE|T-CON\d+|CLEMA):([A-Za-z0-9.]+)/;
  const borDe=t=>{const m=String(t||"").trim().match(RXB);if(!m||!/-X|CAJA|CON|CLEMA/.test(m[1]))return null;return {bor:m[1],b:m[2]}};
  window.pbbBorDePunto=borDe;
  /* v1413: nombre del elemento/componente de campo al lado del código, en la misma línea (de COMP_PLANOS: código → denominación) */
  function nomPunto(t){const id=String(t||"").replace(/^\+/,"").split(/[\s:]/)[0].toUpperCase();if(!id)return "";
    const P=(window.COMP_PLANOS||[]).find(r=>r&&String(r[0]).toUpperCase()==id);return P?String(P[1]||""):""}
  window.pbbNomPunto=nomPunto;
  function borB(t,nom){nom=nom!=null?nom:nomPunto(t);const n=nom?` <span class="mrDesc">· ${esc(nom)}</span>`:"";const B=borDe(t);
    if(!B||typeof window.verBornero!="function")return `<b>${esc(t)}</b>${n}`;
    return `<button type="button" class="mrB" data-bor="${esc(B.bor)}" data-mk="${esc(B.bor+":"+B.b)}" title="Ver el bornero ${esc(B.bor)}"><b>${esc(t)}</b>${n}<span class="mrBi">🔢 ver bornero</span></button>`}
  document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#sheetc .mrB");if(!b)return;e.preventDefault();e.stopPropagation();
    try{window.verBornero(b.dataset.bor,b.dataset.mk);const o=document.getElementById("borCapa");if(o)o.style.zIndex="10070"}catch(_){}},true);
  window.pbbMedirRuta=function(id,k){const i=L().find(x=>x.id==id);if(!i)return;const R=rutas(i);const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc)return;
    if(!R.length){try{msg("Esta alarma no tiene ruta de medida trazada en el plano")}catch(_){}return}
    k=Math.min(k||0,R.length-1);const r=R[k],E=estado(i,r),D=diagnostico(E);
    sc.innerHTML=`<div class="mrH"><div style="display:flex;justify-content:space-between;align-items:center"><h2>📏 Medir la ruta · PBB ${esc(i.pos)}</h2><button type="button" class="sec" style="padding:6px 12px" onclick="closeSheet()">✕</button></div>
      ${R.length>1?`<div class="mrT">${R.map((x,j)=>`<button type="button" class="${j==k?"pri":"sec"}" onclick="pbbMedirRuta('${esc(id)}',${j})">${esc(x.S.t||x.S.id)}</button>`).join("")}</div>`:""}
      <div class="mrS"><b>${esc(r.S.t||"")}</b> · ${esc(r.S.id)}${r.S.led?` · LED ${esc(r.S.led)}`:""}<small>${esc(String(r.S.r||"").slice(0,160))}</small></div>
      <div class="mrI">${r.S.p.some(p=>/Ω/.test(p.e||""))?"Timbra con el polímetro en continuidad (sin tensión) cada vena de borna a borna. Escribe el valor en ohmios.":"Mide con el polímetro entre cada punto y el <b>0 V</b> del armario, en orden. Escribe el valor en voltios."}</div>
      ${D?`<div class="mrD">⚠ ${esc(D.txt)}${D.que?`<small>Qué revisar: ${esc(D.que)}</small>`:""}</div>`:""}
      ${E.map((x,j)=>`<div class="mrP ${x.ok===true?"ok":x.ok===false?"ko":""}${D&&D.k==j?" foco":""}"><span class="mrN">${j+1}</span>
        <div class="mrX">${borB(x.p.nodo||x.p.p)}<small>Esperado ${x.e?esc(x.e.txt):esc(x.p.e)}${x.e&&x.e.cond?" · "+esc(x.e.cond):""}${x.p.f?` · folio ${esc(x.p.f)}`:""}</small></div>
        <input type="text" inputmode="decimal" class="mrV" data-j="${j}" value="${esc(x.m?String(x.m.v).replace(/\s*[VΩ]$/,""):"")}" placeholder="${x.e&&x.e.u=="Ω"?"Ω":"V"}" aria-label="Voltios en ${esc(x.p.nodo||x.p.p)}">
        <span class="mrO">${x.ok===true?"🟢":x.ok===false?"🔴":"⚪"}</span></div>`).join("")}
      <div class="mrF">Las medidas quedan en la OT y las ven la IA y el agente.</div></div>`;
    sc.querySelectorAll(".mrV").forEach(inp=>inp.onchange=()=>{/* la OT se busca cada vez: un refresco del servidor cambia el objeto */
      const i=L().find(x=>x.id==id);if(!i)return;const x=E[+inp.dataset.j];const v=inp.value.trim();i.medidas=(i.medidas||[]).filter(m=>m.k!==kM(r,x.p));
      if(v!==""){const e=x.e;const n=num(v);const ok=e&&!isNaN(n)?(n>=e.min&&n<=e.max):undefined;
        i.medidas.push({k:kM(r,x.p),paso:(x.p.nodo||x.p.p).slice(0,160),v:v+(x.e&&x.e.u=="Ω"?" Ω":" V"),esp:x.e?x.e.txt:x.p.e,ok,t:Date.now()})}
      try{sv("pbb_inc",inc)}catch(_){}
      /* v1328: se actualiza en el sitio (rehacer la hoja mientras el campo pierde el foco rompía el guardado de la siguiente medida) */
      const E2=estado(i,r),D2=diagnostico(E2);
      sc.querySelectorAll(".mrP").forEach((row,j)=>{const z=E2[j];row.classList.toggle("ok",z.ok===true);row.classList.toggle("ko",z.ok===false);row.classList.toggle("foco",!!(D2&&D2.k==j));
        const o=row.querySelector(".mrO");if(o)o.textContent=z.ok===true?"🟢":z.ok===false?"🔴":"⚪"});
      let d=sc.querySelector(".mrD");if(D2){if(!d){d=document.createElement("div");d.className="mrD";const ref=sc.querySelector(".mrP");if(ref)ref.before(d)}
        d.innerHTML=`⚠ ${esc(D2.txt)}${D2.que?`<small>Qué revisar: ${esc(D2.que)}</small>`:""}`}else if(d)d.remove();
      /* v1342: en la lista de LED del bucle, una entrada en rojo añade la pestaña con su recorrido */
      if(D2&&E2[D2.k].p.ruta&&rutas(i).length!==R.length)setTimeout(()=>{if(document.activeElement&&document.activeElement.classList.contains("mrV")&&document.activeElement!==inp)return;window.pbbMedirRuta(id,k)},350);
      const sig=sc.querySelector(`.mrV[data-j="${+inp.dataset.j+1}"]`);if(sig&&!sig.value&&document.activeElement!==sig)setTimeout(()=>{try{sig.focus()}catch(_){}},30)});
    sh.style.display="flex"};
  window.pbbRutaEstado=(id,k)=>{const i=L().find(x=>x.id==id);const R=i?rutas(i):[];if(!R.length)return null;const E=estado(i,R[k||0]);return {E:E.map(x=>x.ok),D:diagnostico(E)}};
  const st=document.createElement("style");
  st.textContent=`.mrH h2{margin:2px 0 8px;font-size:18px}.mrT{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}.mrT button{width:auto!important;margin:0!important;padding:6px 9px!important;font-size:12px!important;text-transform:none}
.mrS{font-size:13px;margin-bottom:6px}.mrS small{display:block;opacity:.7;margin-top:2px}.mrI{font-size:12.5px;opacity:.85;margin-bottom:8px}
.mrD{border:2px solid #dc2626;background:#dc262614;border-radius:10px;padding:8px 10px;margin:8px 0;font-weight:800;font-size:13.5px}.mrD small{display:block;font-weight:600;margin-top:4px}
.mrP{display:flex;align-items:center;gap:8px;border:1px solid #8885;border-radius:10px;padding:7px 8px;margin:5px 0}.mrP.ok{border-color:#16a34a;background:#16a34a12}.mrP.ko{border-color:#dc2626;background:#dc262612}.mrP.foco{box-shadow:0 0 0 2px #dc2626}
.mrN{flex:0 0 22px;height:22px;border-radius:50%;background:#64748b;color:#fff;font:800 12px/22px system-ui;text-align:center}.mrP.ok .mrN{background:#16a34a}.mrP.ko .mrN{background:#dc2626}
.mrX{flex:1;min-width:0;font-size:13px;line-height:1.3;overflow-wrap:anywhere}
.mrB{all:unset;display:block;cursor:pointer;color:inherit;text-align:left;-webkit-tap-highlight-color:transparent}.mrB b{text-decoration:underline dotted #f97316 2px;text-underline-offset:3px}
.mrBi{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;border:1px solid #f9731688;color:#f97316;font-size:11px;font-weight:800;vertical-align:1px}.mrX small{display:block;opacity:.7}
.mrDesc{font-weight:600;opacity:.82;font-size:12.5px}
.mrV{flex:0 0 62px;width:62px!important;font-size:16px;padding:7px;border-radius:8px;text-align:center}.mrO{flex:0 0 20px;font-size:16px}.mrF{font-size:12px;opacity:.7;margin-top:8px}
.pbbdg .dgm{width:100%;margin:8px 0 0!important;padding:9px!important;font-weight:800}`;
  document.head.appendChild(st);
  /* la pastilla «📏 N medidas» de la ficha abre la ruta */
  document.addEventListener("click",e=>{const c=e.target&&e.target.closest&&e.target.closest(".ot .otres .orc.med,.ot .otres .orc.medx");if(!c)return;
    const card=c.closest(".card.ot[data-oid]");if(!card)return;e.preventDefault();e.stopPropagation();window.pbbMedirRuta(card.dataset.oid)},true);
})();
