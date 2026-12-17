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
 /* v1235: SOS UNIDO a su OT (abierto desde la OT nueva o desde la ficha) → se completa ESA OT, no se crea otra */
 {const vin=window.__sosOT&&(typeof inc!="undefined"?inc:[]).find(x=>x.id==window.__sosOT&&x.estado=="abierta"&&String(x.pos)==pos);
  if(vin)return completaOT(vin,nav)}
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
function completaOT(o,nav){const A=alarmasSOS(),mag=A.filter(a=>a.c);const h=hhmm();
 const sint=String(($i("sr_ob")||{}).value||"").replace(/^[·\s]+|[·\s]+$/g,"").replace(/\n·\s*/g," · ").trim();
 const V=String(o.alMag||"").split(/\n+/).map(l=>l.trim()).filter(Boolean);
 mag.forEach(a=>{if(!V.some(l=>l.split(" ")[0]==a.c))V.push(`${a.c} ${a.t}`)});
 if(V.length){o.alMag=V.join("\n");if(!o.alCod)o.alCod=V[0].split(" ")[0]}
 const add=t=>{if(t&&!String(o.obs||"").includes(t))o.obs=[String(o.obs||"").trim(),t].filter(Boolean).join(" ")};
 if(A.length)add("Alarma seleccionada en Actuación: "+A.map(datoAl).join(" · "));
 {const d0=String(o.desc||"").trim();let ex=sint;if(d0&&ex.startsWith(d0))ex=ex.slice(d0.length).replace(/^[·\s]+/,"").trim();
  if(ex&&!d0.includes(ex))add("Síntomas en campo: "+ex)}
 if(!o.hLle)o.hLle=h;
 try{sv("pbb_inc",inc)}catch(e){aviso("No se pudo guardar la OT: "+(e.message||e));return null}
 try{if(typeof window.sosAsociaUltimo=="function")window.sosAsociaUltimo(o.id)}catch(e){}
 if(nav){aviso("✅ OT "+(o.orden||o.pos)+" completada · llegada "+o.hLle+" · en Seguimiento");try{closeSheet()}catch(e){}setTimeout(()=>{try{abrirSegOT(o.id)}catch(e){try{go("track","todas")}catch(_){}}},120)}
 return o}
window.sosGuardaOT=()=>creaOT(true);
/* v1138: GUARDAR Y ANALIZAR (fusión de «Guardar OT» + «ANALIZAR»): guarda la OT, lanza el análisis (el local y el de la IA)
   en SEGUNDO PLANO ligado a esa OT y abre Seguimiento. Cuando la IA termina, la ficha pasa sola a «Instrucciones» con el icono
   de IA (la resolución se guarda en la OT). */
window.sosGuardaAnaliza=function(){const o=creaOT(false);if(!o)return;ACEPT=Date.now();
 window.__sosOT=o.id;
 /* v1147: marca de «IA consultando» para la barra de progreso de la ficha */
 try{o.iaPend=Date.now();o.iaMotor="Gemini";if(typeof sv=="function")sv("pbb_inc",inc)}catch(e){}
 const ob=$i("sr_ob");if(ob&&!ob.value.trim()){ob.value=o.desc;ob.dispatchEvent(new Event("input",{bubbles:true}))}
 try{const an=document.querySelector("#sheetc .srobrow>button.pri");if(an)an.click()}catch(e){}
 aviso("✅ OT guardada · PBB "+o.pos+" · llegada "+o.hLle+" · analizando en segundo plano…");
 setTimeout(()=>{try{if(typeof window.sosIaPDF=="function")window.sosIaPDF("gemini");else if(typeof window.sosObClaude=="function")window.sosObClaude("gemini")}catch(e){}
  /* aviso al terminar: la resolución IA queda en la OT (resClaude) y la ficha pasa a «Instrucciones» */
  const t0=Date.now(),iv=setInterval(()=>{const x=(inc||[]).find(z=>z.id==o.id);if(x&&x.resClaude&&String(x.resClaude.txt||"").trim()){clearInterval(iv);try{delete x.iaPend;sv("pbb_inc",inc)}catch(_){}try{if(typeof render=="function")render()}catch(_){}aviso("🤖 Análisis IA listo · OT "+o.pos+": ya tiene Instrucciones")}
   else if(Date.now()-t0>240000){clearInterval(iv);try{if(x){delete x.iaPend;sv("pbb_inc",inc);if(typeof render=="function")render()}}catch(_){}}},2000);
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
 let b=$i("sr_got");if(!b){b=document.createElement("button");b.type="button";b.id="sr_got";b.className="sec srgot";b.textContent="✅ ACEPTAR Y ANALIZAR";
  b.setAttribute("aria-label","Guardar la OT nueva y analizarla en segundo plano");b.onclick=e=>{e.preventDefault();window.sosGuardaAnaliza()}}
 if(b.textContent!=="✅ ACEPTAR Y ANALIZAR")b.textContent="✅ ACEPTAR Y ANALIZAR";
 /* v1148: último paso → parpadea mientras haya avería sin aceptar */
 {const pe=pendiente();if(b.classList.contains("srblink")!==pe)b.classList.toggle("srblink",pe)}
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
/* ===== v1148: «ACEPTAR Y ANALIZAR» es la condición última. Si se sale del SOS con avería sin aceptar → aviso emergente ===== */
let ACEPT=0,SALIR=0;
/* v1315: el síntoma es COMPLEMENTO, no obligatorio: hay avería pendiente de aceptar con síntoma escrito O con alguna alarma elegida */
function pendiente(){const ob=$i("sr_ob");if(!ob||!ob.offsetParent)return false;if(ob.value.replace(/[·\s]/g,""))return true;
 try{const sl=$i("sr_a");return alarmasSOS().length>0||!!(sl&&sl.value)}catch(_){return false}}
let PDT=null,PDt=0;document.addEventListener("pointerdown",e=>{PDT=e.target;PDt=Date.now()},true);
function avisoSalir(sigue){const v=$i("sosNoAcep");if(v)v.remove();const d=document.createElement("div");d.id="sosNoAcep";
 d.innerHTML=`<div class="snaB"><b>⚠️ Avería sin aceptar</b><p>No has pulsado <b>ACEPTAR Y ANALIZAR</b>. Si sales ahora no se guarda la OT ni se analiza.</p>
 <button type="button" class="snaV">Volver y aceptar</button><button type="button" class="snaS">Salir sin aceptar</button></div>`;
 d.querySelector(".snaV").onclick=e=>{e.stopPropagation();d.remove();const b=$i("sr_got");if(b){b.scrollIntoView({block:"center",behavior:"smooth"});b.classList.add("srblink2");setTimeout(()=>b.classList.remove("srblink2"),2500)}};
 d.querySelector(".snaS").onclick=e=>{e.stopPropagation();d.remove();SALIR=Date.now();sigue()};
 document.body.appendChild(d)}
{const oc=window.closeSheet;if(typeof oc=="function")window.closeSheet=function(){const a=arguments,me=this;
 try{const sh=$i("sheet");const fuera=PDT&&Date.now()-PDt<1500&&PDT.closest&&(!PDT.closest("#sheetc")||!!PDT.closest(".soscx"));
  if(sh&&sh.style.display!=="none"&&pendiente()&&fuera&&Date.now()-ACEPT>5000&&Date.now()-SALIR>1500){avisoSalir(()=>{try{window.closeSheet.apply(me,a)}catch(e){}});return}}catch(e){}
 return oc.apply(this,arguments)}}
/* ===== v1147: barra de progreso de la consulta al motor IA en la ficha de la OT, justo antes de «CIERRE CGA».
   Sale mientras la IA analiza en segundo plano (GUARDAR Y ANALIZAR) y desaparece cuando llega la resolución. ===== */
const IAMAX=240000;
function barras(){let L;try{L=inc||[]}catch(e){return}
 document.querySelectorAll("#app .card[data-oid]").forEach(c=>{const o=L.find(z=>String(z.id)===c.dataset.oid);let b=c.querySelector(".iaprog");
  const t=o&&o.iaPend&&!(o.resClaude&&String(o.resClaude.txt||"").trim())?Date.now()-o.iaPend:-1;
  if(t<0||t>IAMAX){if(b)b.remove();return}
  const obd=c.querySelector(".obd");if(!obd)return;
  if(!b){b=document.createElement("div");b.className="iaprog";b.setAttribute("role","progressbar");
   b.innerHTML=`<div class="iapt"><span class="iapl">🤖 Consultando motor IA · ${o.iaMotor||"Gemini"}</span><span class="iapn"></span></div><div class="iapb"><i></i></div><div class="iaps"></div>`}
  const cga=[...obd.querySelectorAll(":scope>button.pri")].find(x=>/CIERRE|CGA/i.test(x.textContent))||obd.querySelector(":scope>button.pri");
  if(cga){if(b.nextElementSibling!==cga)cga.before(b)}else if(b.parentNode!==obd)obd.appendChild(b);
  const p=Math.min(97,Math.round(100*(1-Math.exp(-t/22000))));const sg=Math.round(t/1000);
  b.querySelector(".iapb>i").style.width=p+"%";b.querySelector(".iapn").textContent=p+"%";b.setAttribute("aria-valuenow",p);
  b.querySelector(".iaps").textContent=(sg<15?"Enviando la avería al motor…":sg<45?"Analizando componentes y planos…":"Redactando las instrucciones…")+" · "+sg+" s"})}
const barras0=()=>{try{barras()}catch(e){}};
setInterval(barras0,500);try{new MutationObserver(barras0).observe(document.body,{childList:true,subtree:true})}catch(e){}
{const s2=document.createElement("style");s2.textContent=`
#sheetc .srgot.srblink{animation:srbl 1.1s ease-in-out infinite}#sheetc .srgot.srblink2{animation:srbl .35s ease-in-out infinite}
@keyframes srbl{0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(46,125,50,.7)}50%{opacity:.55;box-shadow:0 0 0 6px rgba(46,125,50,0)}}
#sosNoAcep{position:fixed;inset:0;z-index:100010;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px}
#sosNoAcep .snaB{background:var(--card,#fff);color:var(--tx,#111);border-radius:18px;padding:18px;max-width:360px;width:100%;display:flex;flex-direction:column;gap:10px;text-align:center;box-shadow:0 20px 40px -10px #000a}
#sosNoAcep .snaB>b{font-size:18px;color:#e65100}#sosNoAcep p{margin:0;font-size:14px;line-height:1.4}
#sosNoAcep button{margin:0!important;border-radius:999px!important;padding:13px!important;font-weight:800!important;font-size:15px!important;width:100%}
#sosNoAcep .snaV{background:#2e7d32!important;color:#fff!important;border:0!important}#sosNoAcep .snaS{background:transparent!important;color:inherit!important;border:1.5px solid rgba(127,127,127,.5)!important}
#app .iaprog{margin:10px 0 10px;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(124,58,237,.10),rgba(249,115,22,.10));border:1.5px solid rgba(124,58,237,.35)}
#app .iaprog .iapt{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:800;font-size:13.5px;color:#6d28d9}
#app .iaprog .iapn{font-variant-numeric:tabular-nums;color:#ea580c}
#app .iaprog .iapb{height:10px;border-radius:999px;background:rgba(127,127,127,.18);overflow:hidden;margin:7px 0 5px}
#app .iaprog .iapb>i{display:block;height:100%;width:0;border-radius:999px;transition:width .5s linear;
 background:repeating-linear-gradient(45deg,rgba(255,255,255,.28) 0 8px,transparent 8px 16px),linear-gradient(90deg,#7c3aed,#f97316);background-size:23px 100%,100% 100%;animation:iapmv .8s linear infinite}
#app .iaprog .iaps{font-size:12px;opacity:.75}
@keyframes iapmv{to{background-position:23px 0,0 0}}`;document.head.appendChild(s2)}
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
