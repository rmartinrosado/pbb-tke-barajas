/* ===== v1136 (03/12/2026): «GUARDAR OT» en la Actuación (SOS), al lado de «+ Añadir síntoma» = OT NUEVA A PARTIR DEL SOS.
   En segundo plano se registra la OT con la POSICIÓN de la caja 2, la hora de inicio y la LLEGADA a esa posición (ahora),
   Reportado por = Responsable Turno, y se fija en SEGUIMIENTO como ficha AMARILLA (llegada hecha, abierta) lista para su
   resolución. La alarma o alarmas elegidas pasan a la alarma de la Magelis de la OT (sale en la ficha) y sus datos a
   OBSERVACIONES, junto con la de la lista rápida si la hay. La descripción es el síntoma en campo (o la alarma si no hay). ===== */
(function(){"use strict";
const $i=id=>document.getElementById(id);
const hhmm=()=>{const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const hoyF=()=>{try{if(typeof hoy=="function")return hoy()}catch(e){}const d=new Date();return d.toISOString().slice(0,10)};
const aviso=t=>{try{msg(t)}catch(e){alert(t)}};
function alarmasSOS(){const L=[];const t=$i("sr_t");String(t&&t.value||"").split(/\n+/).forEach(l=>{const m=l.trim().match(/^(R?\d{3})\s+(.+)$/);if(m&&!L.some(x=>x.c==m[1]))L.push({c:m[1],t:m[2].trim()})});
 const s=$i("sr_cas");if(s&&s.value){const tx=(s.options[s.selectedIndex]||{}).text||s.value;const m=String(tx).trim().match(/^(R?\d{3})\s+(.+)$/);
  if(m){if(!L.some(x=>x.c==m[1]))L.push({c:m[1],t:m[2].trim(),lista:1})}else L.push({c:"",t:String(tx).trim(),lista:1})}
 return L}
function datoAl(a){const R=(window.RCS_AL||[]).find(x=>x.c==a.c);const GG=R&&window.RCS_G&&window.RCS_G[R.g];const g=GG&&GG.n?` (${GG.n})`:"";return `${a.c?a.c+" ":""}${a.t}${g}${a.lista?" (lista rápida)":""}`}
window.sosGuardaOT=function(){
 const pos=String(($i("sr_p")||{}).value||"").trim().replace(/\s*·\s*remota$/,"");if(!pos){aviso("Pon la posición (PBB) en la caja 2 para guardar la OT");const p=$i("sr_p");if(p)p.focus();return}
 if(typeof POS!="undefined"&&Array.isArray(POS)&&POS.length&&!POS.some(p=>String(p)==pos)){aviso("La posición "+pos+" no está dada de alta");return}
 const A=alarmasSOS();const sint=String(($i("sr_ob")||{}).value||"").replace(/^[·\s]+|[·\s]+$/g,"").replace(/\n·\s*/g," · ").trim();
 const desc=sint||(A[0]?datoAl(A[0]).replace(/ \(lista rápida\)$/,""):"Avería registrada desde Actuación");
 const yaAb=(typeof inc!="undefined"?inc:[]).find(x=>String(x.pos)==pos&&x.estado=="abierta"&&x.desc==desc&&x.fecha==hoyF());
 if(yaAb){aviso("Ya hay una OT abierta igual en la "+pos+": se abre en Seguimiento");try{closeSheet()}catch(e){}abrirSegOT(yaAb.id);return}
 const h=hhmm();const mag=A.filter(a=>a.c);
 const o={id:Date.now()+"",pos,tipo:"PAS",equipos:["PAS"],orden:"",rep:"Responsable Turno",desc,hIni:h,hLle:h,hCie:"",act:"",
  obs:A.length?"Alarma seleccionada en Actuación: "+A.map(datoAl).join(" · "):"",fecha:hoyF(),estado:"abierta",origen:"sos"};
 if(mag.length){o.alMag=mag.map(a=>`${a.c} ${a.t}`).join("\n");o.alCod=mag[0].c}
 try{inc.unshift(o);sv("pbb_inc",inc)}catch(e){aviso("No se pudo guardar la OT: "+(e.message||e));return}
 try{if(typeof window.sosAsociaUltimo=="function")window.sosAsociaUltimo(o.id)}catch(e){}
 aviso("✅ OT guardada · PBB "+pos+" · llegada "+h+" · en Seguimiento");
 try{closeSheet()}catch(e){}setTimeout(()=>{try{abrirSegOT(o.id)}catch(e){try{go("track","todas")}catch(_){}}},120)};
/* botón al lado de «+ Añadir síntoma» */
setInterval(()=>{const m=$i("sr_mas");if(!m||$i("sr_got"))return;
 const w=document.createElement("div");w.className="srbtnr";m.before(w);
 const b=document.createElement("button");b.type="button";b.id="sr_got";b.className="sec srgot";b.textContent="💾 Guardar OT";
 b.setAttribute("aria-label","Guardar como OT nueva: posición, llegada y alarmas, a Seguimiento");b.onclick=e=>{e.preventDefault();window.sosGuardaOT()};
 w.appendChild(b);w.appendChild(m)},500);
const st=document.createElement("style");st.textContent=`
#sheetc .srbtnr{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin:8px 0 0;flex-wrap:wrap}
#sheetc .srbtnr .srmas{margin:0!important}
#sheetc .srgot{width:auto!important;margin:0!important;padding:8px 14px!important;font-size:14px!important;font-weight:800!important;border-radius:10px!important;
 background:#16a34a!important;border:2px solid #16a34a!important;color:#fff!important}`;
document.head.appendChild(st);
})();
