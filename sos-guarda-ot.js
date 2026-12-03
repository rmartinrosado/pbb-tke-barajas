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
function creaOT(nav){
 const pos=String(($i("sr_p")||{}).value||"").trim().replace(/\s*·\s*remota$/,"");if(!pos){aviso("Pon la posición (PBB) en la caja 2 para guardar la OT");const p=$i("sr_p");if(p)p.focus();return null}
 if(typeof POS!="undefined"&&Array.isArray(POS)&&POS.length&&!POS.some(p=>String(p)==pos)){aviso("La posición "+pos+" no está dada de alta");return null}
 const A=alarmasSOS();const sint=String(($i("sr_ob")||{}).value||"").replace(/^[·\s]+|[·\s]+$/g,"").replace(/\n·\s*/g," · ").trim();
 const desc=sint||(A[0]?datoAl(A[0]).replace(/ \(lista rápida\)$/,""):"Avería registrada desde Actuación");
 const yaAb=(typeof inc!="undefined"?inc:[]).find(x=>String(x.pos)==pos&&x.estado=="abierta"&&x.desc==desc&&x.fecha==hoyF());
 if(yaAb){if(nav){aviso("Ya hay una OT abierta igual en la "+pos+": se abre en Seguimiento");try{closeSheet()}catch(e){}abrirSegOT(yaAb.id)}return yaAb}
 const h=hhmm();const mag=A.filter(a=>a.c);
 const o={id:Date.now()+"",pos,tipo:"PAS",equipos:["PAS"],orden:"",rep:"Responsable Turno",desc,hIni:h,hLle:h,hCie:"",act:"",
  obs:A.length?"Alarma seleccionada en Actuación: "+A.map(datoAl).join(" · "):"",fecha:hoyF(),estado:"abierta",origen:"sos"};
 if(mag.length){o.alMag=mag.map(a=>`${a.c} ${a.t}`).join("\n");o.alCod=mag[0].c}
 try{inc.unshift(o);sv("pbb_inc",inc)}catch(e){aviso("No se pudo guardar la OT: "+(e.message||e));return null}
 try{if(typeof window.sosAsociaUltimo=="function")window.sosAsociaUltimo(o.id)}catch(e){}
 if(nav){aviso("✅ OT guardada · PBB "+pos+" · llegada "+h+" · en Seguimiento");try{closeSheet()}catch(e){}setTimeout(()=>{try{abrirSegOT(o.id)}catch(e){try{go("track","todas")}catch(_){}}},120)}
 return o}
window.sosGuardaOT=()=>creaOT(true);
/* v1138: GUARDAR Y ANALIZAR (fusión de «Guardar OT» + «ANALIZAR»): guarda la OT, lanza el análisis (el local y el de la IA)
   en SEGUNDO PLANO ligado a esa OT y abre Seguimiento. Cuando la IA termina, la ficha pasa sola a «Instrucciones» con el icono
   de IA (la resolución se guarda en la OT). */
window.sosGuardaAnaliza=function(){const o=creaOT(false);if(!o)return;
 window.__sosOT=o.id;
 const ob=$i("sr_ob");if(ob&&!ob.value.trim()){ob.value=o.desc;ob.dispatchEvent(new Event("input",{bubbles:true}))}
 try{const an=document.querySelector("#sheetc .srobrow>button.pri");if(an)an.click()}catch(e){}
 aviso("✅ OT guardada · PBB "+o.pos+" · llegada "+o.hLle+" · analizando en segundo plano…");
 setTimeout(()=>{try{if(typeof window.sosIaPDF=="function")window.sosIaPDF("gemini");else if(typeof window.sosObClaude=="function")window.sosObClaude("gemini")}catch(e){}
  /* aviso al terminar: la resolución IA queda en la OT (resClaude) y la ficha pasa a «Instrucciones» */
  const t0=Date.now(),iv=setInterval(()=>{const x=(inc||[]).find(z=>z.id==o.id);if(x&&x.resClaude&&String(x.resClaude.txt||"").trim()){clearInterval(iv);try{if(typeof render=="function")render()}catch(_){}aviso("🤖 Análisis IA listo · OT "+o.pos+": ya tiene Instrucciones")}
   else if(Date.now()-t0>240000)clearInterval(iv)},2000);
  setTimeout(()=>{try{const sh=$i("sheet");if(sh)sh.style.display="none"}catch(_){}try{abrirSegOT(o.id)}catch(e){try{go("track","todas")}catch(_){}}},250)},350)};
/* v1138: en la caja 2, una línea: «+ Añadir síntoma» · «GUARDAR Y ANALIZAR» · reiniciar (flecha). La fila antigua de ANALIZAR se oculta
   (su botón se sigue usando por dentro). */
/* v1146: la fila completa (+ Síntoma · GUARDAR Y ANALIZAR · reiniciar) se monta DE GOLPE, en el mismo fotograma en que aparece la
   caja 2, antes de pintarse. Antes se montaba a trozos con tres temporizadores (0,3-0,5 s) y los botones se veían saltar. */
function arma(){const ob=$i("sr_ob");if(!ob)return;let m=$i("sr_mas");
 if(!m){m=document.createElement("button");m.type="button";m.id="sr_mas";m.className="sec srmas";m.setAttribute("aria-label","Añadir otro síntoma para acotar la avería");
  m.onclick=e=>{e.preventDefault();if(typeof sosMasSint=="function")sosMasSint()};(ob.closest(".srobsw")||ob).after(m)}
 if(m.textContent!=="+ Síntoma"){m.textContent="+ Síntoma";m.title="Añadir síntoma"}
 let w=m.parentNode&&m.parentNode.classList.contains("srbtnr")?m.parentNode:null;
 if(!w){w=document.createElement("div");w.className="srbtnr";m.before(w);w.appendChild(m)}
 let b=$i("sr_got");if(!b){b=document.createElement("button");b.type="button";b.id="sr_got";b.className="sec srgot";b.textContent="💾 GUARDAR Y ANALIZAR";
  b.setAttribute("aria-label","Guardar la OT nueva y analizarla en segundo plano");b.onclick=e=>{e.preventDefault();window.sosGuardaAnaliza()}}
 if(w.firstElementChild!==m)w.prepend(m);if(m.nextElementSibling!==b)m.after(b);
 const row=document.querySelector("#sheetc .srobrow");const rs=document.querySelector("#sheetc .srobrst");
 if(rs&&rs.parentNode!==w)w.appendChild(rs);
 if(row&&row.style.getPropertyValue("display")!=="none")row.style.setProperty("display","none","important");
 [m,b,rs].forEach(x=>{if(x&&x.style.getPropertyValue("height")!=="50px")["height","min-height","max-height"].forEach(p=>x.style.setProperty(p,"50px","important"))});
 /* letra: la misma en los dos, la mayor que quepa (máx. 15 px); se calcula una vez por ancho de fila */
 if(m.offsetWidth&&b.offsetWidth){const k=w.clientWidth+"|"+b.textContent.length;if(w.dataset.fk===k)return;
  const cabe=f=>{[m,b].forEach(x=>{if(x.style.getPropertyValue("font-size")!==f+"px")x.style.setProperty("font-size",f+"px","important")});return [m,b].every(x=>x.scrollWidth<=x.clientWidth+1)};
  let f=15;while(f>9&&!cabe(f))f-=.5;w.dataset.fk=k}}
const arma0=()=>{try{arma()}catch(e){}};
try{new MutationObserver(arma0).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(arma0,400);
const st=document.createElement("style");st.textContent=`
#sheetc .srbtnr{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin:8px 0 0;flex-wrap:wrap}
#sheetc .srbtnr .srmas{margin:0!important}
#sheetc .srgot{width:auto!important;margin:0!important;padding:8px 14px!important;font-size:14px!important;font-weight:800!important;border-radius:10px!important;
 background:#16a34a!important;border:2px solid #16a34a!important;color:#fff!important}`;
st.textContent+=`
#sheetc .srbtnr{flex-wrap:nowrap!important;justify-content:stretch!important}
#sheetc .srbtnr>.srmas{flex:0 0 auto;padding:0 12px!important;font-size:13px!important;line-height:1!important;white-space:nowrap!important;min-height:46px;display:flex;align-items:center;justify-content:center;overflow:hidden}
#sheetc .srbtnr>#sr_got{flex:1 1 auto;min-width:0;white-space:nowrap!important;line-height:1!important;font-size:13px!important;padding:0 8px!important;text-align:center;min-height:46px;display:flex;align-items:center;justify-content:center;overflow:hidden;letter-spacing:0!important}
#sheetc .srobrow{display:none!important}
html body #sheet #sheetc .srbtnr>*,html body #sheetc .srbtnr>button.srobrst{height:50px!important;min-height:50px!important;max-height:50px!important;box-sizing:border-box!important;align-self:center!important}
#sheetc .srbtnr>.srobrst{flex:0 0 auto;margin:0!important;width:52px!important;display:flex;align-items:center;justify-content:center;padding:0!important}`;
document.head.appendChild(st);
})();
