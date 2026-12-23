/* ===== v1248 (09/12/2026): RECÁLCULO DE LA RESOLUCIÓN IA CON TODOS LOS DATOS DE LA FICHA =====
   1. Al abrir la Resolución IA de una OT («DIAGNÓSTICO IA ↻» de la ficha) se autorrellenan las cajas:
      · «Definición de la avería» y «Comentario» con lo que ya tiene la OT (si están vacías, la descripción);
      · caja nueva «📋 Datos de la ficha para el recálculo» (editable): alarmas de campo y descartadas, síntomas y
        observaciones, actuación hecha, medidas, estado del diagnóstico del agente (bornas OK, fallo, hipótesis vigentes
        y descartadas, siguiente paso), fotos y, de la resolución anterior, su CADENA CAUSAL (apartado «Alarmas de la Magelis»)
        y su primera actuación.
   2. La consulta (Gemini o Claude) lleva esa caja entera y la orden de RECÁLCULO: partir de la cadena causal anterior y
      de los cambios nuevos, mantenerla salvo que los datos nuevos la descarten, y decir qué ha cambiado.
   3. El AGENTE trabaja en segundo plano (función «agente-datos», modo recálculo): al abrir la hoja revisa los datos y avisa
      de lo que falta para recalcular con seguridad; cuando llega la nueva resolución la revisa contra los datos y deja su
      decisión técnica en la ficha («💬 Agente · recálculo»). Si falta algo, pita y vibra. ===== */
(function(){"use strict";
const $i=id=>document.getElementById(id);
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const hm=t=>{try{return new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}catch(_){return ""}};
/* v1412: la caja de datos se muestra como PANEL con los títulos en negrita y una línea entre apartados (un textarea no admite negrita);
   el textarea sigue existiendo oculto para editar a mano y para el recálculo. */
(function(){if(document.getElementById("rcdatcss"))return;const s=document.createElement("style");s.id="rcdatcss";
 s.textContent=`#rcdat .rcdatv{max-height:46vh;overflow:auto;border:1px solid #ffffff22;border-radius:12px;padding:10px 12px;background:#0000001f;font-size:13px;line-height:1.4;-webkit-overflow-scrolling:touch}
#rcdat .rcdS{margin:2px 0}
#rcdat .rcdT{display:block;font-weight:800;color:var(--tx,#fff);letter-spacing:.2px;margin-bottom:2px}
#rcdat .rcdB{white-space:pre-wrap;opacity:.92}
#rcdat .rcdH{border:0;border-top:1px solid #ffffff2b;margin:9px 0}
#rcdat .rcdvac{opacity:.65;font-style:italic}
#rcdat textarea#t_dat{min-height:40vh}
#rcdat .rcEdDat{background:#ffffff1f;border:1px solid #ffffff3d;color:inherit;border-radius:8px;padding:2px 8px;font-size:11.5px;font-weight:700;cursor:pointer;margin-left:6px}
/* v1412: botones «Foto PLC» / «Planos» más pequeños y cajas Definición/Comentario ajustadas al texto para hacer hueco */
#sheetc .rcFotoRow{grid-template-columns:1fr 1fr!important;gap:8px!important}
#sheetc .rcFotoRow .btn{min-height:0!important;padding:8px 10px!important;font-size:12.5px!important;line-height:1.15!important;flex-direction:row!important;align-items:center!important;gap:7px!important}
#sheetc .rcFotoRow .btn span{flex:0 0 auto}
#sheetc .rcFotoRow .btn span svg,#sheetc .rcFotoRow .btn span img{width:18px!important;height:18px!important}
#sheetc #t_def,#sheetc #t_com{min-height:48px!important}`;
 document.head.appendChild(s)})();
function fmtDatos(txt){const secs=String(txt||"").split(/\n\n+/).map(x=>x.trim()).filter(Boolean);
 if(!secs.length)return '<div class="rcdvac">Aún no hay datos. Se irán añadiendo solos del agente y de la ficha.</div>';
 return secs.map(s=>{const nl=s.indexOf("\n");let tit=s,body="";
   if(nl>=0){tit=s.slice(0,nl);body=s.slice(nl+1)}else{const ci=s.indexOf(":");if(ci>0&&ci<90){tit=s.slice(0,ci);body=s.slice(ci+1).trim()}}
   tit=tit.replace(/:$/,"").trim();
   return `<div class="rcdS"><span class="rcdT">${E(tit)}</span>${body?`<div class="rcdB">${E(body)}</div>`:""}</div>`;
 }).join('<hr class="rcdH">')}
function pintaPanel(txt){const v=$i("t_datv");if(v)v.innerHTML=fmtDatos(txt)}
window.rcDatEdita=()=>{const t=$i("t_dat"),v=$i("t_datv"),b=document.querySelector("#rcdat .rcEdDat");if(!t)return;
 const edit=t.style.display=="none";t.style.display=edit?"block":"none";if(v)v.style.display=edit?"none":"block";
 if(b)b.textContent=edit?"✓ hecho":"✏️ editar a mano";if(edit){t.focus()}else{pintaPanel(t.value)/* no se resetea __auto: si editó a mano, se respeta */}};
document.addEventListener("blur",e=>{if(e.target&&e.target.id=="t_dat"){/* al salir de la edición, el panel se mantiene (lo refresca rcDatEdita) */}},true);

/* ---------- cadena causal de la resolución anterior ---------- */
function cadena(txt){const T=String(txt||"");if(!T)return "";
 const m=/#{1,3}\s*Alarmas de la Magelis[^\n]*\n([\s\S]*?)(?=\n#{1,3}\s|\n\s*\n\s*\*{0,2}[A-ZÁÉÍÓÚ0-9][^\n]{0,60}\n|$)/i.exec(T);
 const al=m?m[1].split("\n").map(l=>l.trim()).filter(Boolean).slice(0,14).join("\n"):"";
 const p=/primera actuaci[oó]n en campo[^\n]*\n([\s\S]{0,700})/i.exec(T);
 return [al?"Cadena causal anterior (alarmas y su papel):\n"+al:"",p?"Primera actuación anterior:\n"+p[1].trim().split("\n").slice(0,8).join("\n"):""].filter(Boolean).join("\n")}

/* ---------- datos de la ficha ---------- */
function compila(i){const P=[];
 /* v1322 (Fase 3): primero lo que dicen los PLANOS (mandan sobre la IA) */
 try{const dg=window.pbbDiagTexto&&window.pbbDiagTexto(i);if(dg)P.push(dg)}catch(_){}
 try{const S=window.alarmasSegregadas?window.alarmasSegregadas(i):{campo:[],ope:[]};
  if(S.campo.length)P.push("Alarmas de la Magelis (campo):\n"+S.campo.map(f=>`- ${f.cod} ${f.texto}${f.estado?" · "+f.estado:""}${f.hora?" · "+f.hora:""}`).join("\n"));
  if(S.ope.length)P.push("Alarmas descartadas (operación, no componente de campo): "+S.ope.map(f=>`${f.cod} ${f.texto}`).join(" · "))}catch(_){}
 if(!P.length&&i.alMag)P.push("Alarmas de la Magelis: "+String(i.alMag).replace(/\n+/g," · "));
 /* v1292: las frases de operación («Trasladar desde remoto»…) van aparte, como COMPLEMENTO para la resolución, no como síntoma */
 const opF=t=>window.__ocOp?window.__ocOp(String(t||"")):t;const comp=window.__opFrases?[...new Set([].concat(window.__opFrases(i.obs),window.__opFrases(i.com),window.__opFrases(i.desc)))]:[];
 const sint=[opF(i.obs),i.sosAct&&i.sosAct.ob].map(x=>String(x||"").replace(/\s+/g," ").trim()).filter(Boolean);
 if(sint.length)P.push("Síntomas y observaciones de campo: "+[...new Set(sint)].join(" · "));
 if(comp.length)P.push("Complemento para la resolución (instrucción de operación de la PBB, NO es la avería; tenlo en cuenta para la actuación y la prueba final): "+comp.join(" · "));
 if(String(i.act||"").trim())P.push("Actuación realizada: "+String(i.act).trim());
 const M=(Array.isArray(i.medidas)?i.medidas:[]).map(m=>`- ${m.paso||""}: ${m.v||""}${m.esp?" (esperado "+m.esp+")":""}${m.ok===false?" ✗ fuera de valor":m.ok?" ✔":""}`);
 const D=i.agDiag&&typeof i.agDiag=="object"?i.agDiag:null;
 (D&&Array.isArray(D.med)?D.med:[]).forEach(m=>M.push(`- ${hm(m.t)} ${m.txt||""}`));
 if(M.length)P.push("Medidas en campo:\n"+M.slice(-15).join("\n"));
 if(D){const l=[];if((D.ok||[]).length)l.push("Bornas comprobadas OK: "+D.ok.join(", "));if(D.fallo)l.push("Fallo localizado: "+D.fallo);
  if((D.hip||[]).length)l.push("Hipótesis vigentes: "+D.hip.join(" · "));if((D.desc||[]).length)l.push("Hipótesis descartadas: "+D.desc.join(" · "));
  if(D.paso)l.push("Siguiente paso indicado por el agente: "+D.paso);if(D.prueba)l.push("Prueba funcional confirmada por el técnico.");
  if(l.length)P.push("Estado del diagnóstico (agente):\n"+l.join("\n"))}
 const F=window.fotosMagDe?window.fotosMagDe(i).length:0;const x=[];if(F)x.push(F+" foto(s) de la Magelis");if(i.plc)x.push("foto del PLC");if(i.hLle)x.push("llegada "+i.hLle);
 if(x.length)P.push("Otros: "+x.join(" · "));
 const c=cadena(i.resClaude&&i.resClaude.txt);if(c)P.push(c);
 return P.join("\n\n")}
window.recalculoDatos=compila;

/* ---------- 1 · autorrelleno de la hoja ---------- */
let HOJA=null;
function rellena(){const s=$i("t_sel");if(!s)return;const i=L().find(x=>x.id==s.value);if(!i)return;
 if(HOJA===i.id&&$i("t_dat"))return;HOJA=i.id;
 const d=$i("t_def");if(d&&!d.value.trim())d.value=String(i.def||i.desc||"").trim();
 const c=$i("t_com");if(c&&!c.value.trim()&&i.com)c.value=i.com;
 let box=$i("rcdat");if(!box){box=document.createElement("div");box.id="rcdat";const ref=(c&&c.nextElementSibling)||d;if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref.nextSibling);else return}
 const n=(i.recalc||0)+(i.resClaude?1:0);
 const dat=compila(i);
 box.innerHTML=`<label>📋 Datos de la ficha para el recálculo <small>(${i.resClaude?"recálculo nº "+n:"primer cálculo"})<button type="button" class="rcEdDat" onclick="rcDatEdita()">✏️ editar a mano</button></small></label>
 <div id="t_datv" class="rcdatv">${fmtDatos(dat)}</div>
 <textarea id="t_dat" rows="12" style="display:none">${E(dat)}</textarea>
 <div class="rcdb rcdb1"><button type="button" class="pri rcCalc" onclick="rcCalcula()">✨ ${i.resClaude?"Recalcular":"Calcular"} con IA</button></div>
 <div id="rcag"></div>`;
 revisa(i,"antes")}
/* v1306: único botón para lanzar la Resolución IA desde la hoja (sustituye a la caja de motores): Gemini primero; si falla, el agente ofrece «Seguir con Claude» */
window.rcCalcula=()=>{const J=window.rcJob&&window.rcJob();if(J&&!J.fin&&!J.err){msg&&msg("Ya hay una consulta a la IA en marcha");return}
 window.rcMotorSet&&window.rcMotorSet("gemini");if(typeof window.guardaTec=="function")window.guardaTec()};
window.recalculoRecarga=()=>{const s=$i("t_sel"),t=$i("t_dat");const i=s&&L().find(x=>x.id==s.value);if(i&&t){t.value=compila(i);t.__auto=t.value;pintaPanel(t.value);revisa(i,"antes",true)}};
/* v1345: sin botón «↻ Volver a cargar de la ficha». La caja se pone al día SOLA cuando cambia la OT (medidas de «Medir la ruta»,
   respuestas al agente, comentario…), salvo que el técnico la haya editado a mano: entonces se respetan sus cambios. */
setInterval(()=>{const s=$i("t_sel"),t=$i("t_dat"),box=$i("rcdat");if(!s||!t||!box||!box.offsetParent)return;
  const editando=t.style.display!=="none"&&document.activeElement===t;if(editando)return;
  const i=L().find(x=>x.id==s.value);if(!i)return;if(t.__auto==null)t.__auto=t.value;
  if(t.value!==t.__auto)return;/* editado a mano (difiere del último auto): respétalo, visible u oculto */
  const n=compila(i);if(n===t.__auto)return;const y=t.scrollTop;t.value=n;t.__auto=n;t.scrollTop=y;
  if(t.style.display==="none")pintaPanel(n);try{revisa(i,"antes",true)}catch(_){}},1500);
new MutationObserver(()=>{if($i("t_sel")&&$i("t_def"))rellena();else HOJA=null}).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- 2 · la consulta lleva los datos y la orden de recálculo ---------- */
function envuelveG(){const g=window.guardaTec;if(typeof g!="function"||g.__rrc)return false;
 const w=function(){try{const s=$i("t_sel"),t=$i("t_dat");const i=s&&L().find(x=>x.id==s.value);
  if(i){if(i.agRc&&i.agRc.fin){i.agRc.fin=false;i.agRc.auto=0;i.agRc.preg=[];i.agRc.nPreg=0;if(Array.isArray(i.agRc.hist)&&i.agRc.hist.length)i.agRc.hist.push({sep:"Nueva consulta (recálculo a mano)"});i.agRc.diagnostico="";i.agRc.comprobar="";i.agRc.reparacion=""}/* v1256: un recálculo a mano reabre la consulta con el agente */i.datRecalc=t?t.value.trim():compila(i);i.recalc=(i.recalc||0)+(i.resClaude?1:0);PEND={id:i.id,ts:i.resClaude&&i.resClaude.ts||0,t0:Date.now()}}}catch(e){}
  return g.apply(this,arguments)};w.__rrc=1;window.guardaTec=w;try{guardaTec=w}catch(_){}return true}
{let k=0;const t=setInterval(()=>{if(envuelveG()||++k>60)clearInterval(t)},500)}
const of=window.fetch;if(of&&!of.__rrc){const f=function(u,init){try{const url=String(u&&u.url||u||"");
 if(/\/functions\/v1\/consulta-sos/.test(url)&&init&&typeof init.body=="string"){const b=JSON.parse(init.body);
  const m=/N[ºo]\s*de\s*orden:\s*([0-9A-Za-z-]+)/.exec(String(b.pregunta||""));const i=m&&L().find(x=>String(x.orden)==m[1]);
  if(i&&i.datRecalc&&!String(b.pregunta).includes("[DATOS DE LA FICHA · RECÁLCULO]")){
   b.pregunta+=`\n\n[DATOS DE LA FICHA · RECÁLCULO]\n${i.datRecalc}\n\nINSTRUCCIONES DEL RECÁLCULO: ${i.resClaude?"esto es un RECÁLCULO de una resolución anterior. Parte de su cadena causal y de los datos y medidas nuevos: mantén la cadena (alarma ORIGEN y sus CONSECUENCIAS) salvo que los datos nuevos la descarten; si cambia, di por qué. Empieza, tras «## Alarmas de la Magelis», con «## Cambios respecto a la resolución anterior» (qué datos nuevos hay y qué cambia en el diagnóstico). No repitas comprobaciones que el técnico ya hizo con resultado correcto: sigue desde el siguiente paso.":"usa todos estos datos de la ficha en el diagnóstico."}`;
   init=Object.assign({},init,{body:JSON.stringify(b)})}}}catch(e){}
 return of.apply(this,[u,init])};f.__rrc=1;window.fetch=f}

/* ---------- 3 · el agente en segundo plano ---------- */
let PEND=null;const AGT={};
/* v1364: ¿el agente del recálculo está trabajando? (para congelar el repintado de la guía mientras la IA trabaja) */
try{window.rcAgenteOcupado=()=>{try{return Object.keys(AGT).some(k=>AGT[k]&&AGT[k].on)}catch(e){return false}}}catch(_){}
let AC=null;const pita=()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!AC&&C)AC=new C();if(AC&&AC.state==="suspended")AC.resume();
 if(AC)[0,.2].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,AC.currentTime+t);
  g.gain.exponentialRampToValueAtTime(.3,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.15);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.17)})}catch(_){}
 try{navigator.vibrate&&navigator.vibrate([100,60,100])}catch(_){}};
function pintaHoja(i){const b=$i("rcag");if(!b)return;const a=AGT[i.id+"|antes"];
 b.innerHTML=!a?"":a.on?`<div class="rcagb">💬 El agente está revisando los datos para el recálculo…</div>`:a.err?`<div class="rcagb">💬 El agente no ha podido revisar ahora (${E(a.err)}).</div>`:
  `<div class="rcagb">${a.decision?`<div><b>💬 Agente:</b> ${E(a.decision)}</div>`:""}${(a.faltan||[]).length?`<div class="rcagf"><b>Le falta para recalcular con seguridad:</b>${a.faltan.map(x=>`<div>• ${E(x.pregunta)}</div>`).join("")}</div><button type="button" class="rcagch" onclick="agRcChat('${E(i.id)}')">💬 Responder en el chat del agente</button>`:`<div class="rcagok">✔ Con estos datos se puede recalcular.</div>`}</div>`;
 b.insertAdjacentHTML("beforeend",'<div class="agprog" data-agprog><i></i><span></span></div>')}
async function revisa(i,fase,forzar,motor){if(typeof sb=="undefined"||!sb.functions)return;if(!((typeof admin!="undefined"&&admin)||(typeof tecnico!="undefined"&&tecnico)))return;
 const k=i.id+"|"+fase;if(AGT[k]&&AGT[k].on)return;if(AGT[k]&&!forzar&&fase=="antes"&&Date.now()-AGT[k].t<60000){pintaHoja(i);return}
 AGT[k]={on:true,t:Date.now()};if(fase=="antes")pintaHoja(i);
 const datos={pos:i.pos,desc:i.desc||"",def:(($i("t_def")||{}).value)||i.def||"",com:(($i("t_com")||{}).value)||i.com||"",ficha:(($i("t_dat")||{}).value)||compila(i),
  anterior:cadena(i.resClaude&&i.resClaude.txt),resolucion:fase=="despues"?String(i.resClaude&&i.resClaude.txt||"").slice(0,5000):"",primera:fase=="despues"?(function(){try{return (window.otPrimAct&&window.otPrimAct(i))||""}catch(_){return""}})():"",preguntas:Math.min(MAXPREG,(i.agRc&&i.agRc.nPreg)||0),maxPreguntas:MAXPREG,guia:(function(){try{return (window.agGuiaTexto&&window.agGuiaTexto(i))||""}catch(_){return""}})()};
 try{/* v1316: un reintento automático con Gemini antes de enseñar el error, y el error con su motivo real (no «non-2xx status code») */
  const llama=async()=>{const {data,error}=await sb.functions.invoke("agente-datos",{body:Object.assign({modo:"recalculo",fase,datos},motor?{motor}:{})});
   if(error){let dt="";try{const j=await error.context.json();dt=j.detail||j.error||""}catch(_){}throw new Error(dt||error.message)}if(data&&data.error)throw new Error(data.detail||data.error);return data};
  let data;try{data=await llama()}catch(e1){if(motor=="claude")throw e1;await new Promise(r=>setTimeout(r,2500));data=await llama()}
  AGT[k]={t:Date.now(),decision:String(data.decision||""),faltan:Array.isArray(data.faltan)?data.faltan:[],certeza:data.certeza,prioritaria:String(data.prioritaria||""),primera_ok:data.primera_ok,diagnostico:String(data.diagnostico||""),comprobar:String(data.comprobar||""),reparacion:String(data.reparacion||""),prioridades:Array.isArray(data.prioridades)?data.prioridades:[]};
  try{rcTras(i,fase,AGT[k],data.modelo)}catch(e){console.warn("agRc",e)}
  if(fase=="despues"){const o=L().find(x=>x.id==i.id);if(o){o.agRecalc={ts:Date.now(),decision:AGT[k].decision,faltan:AGT[k].faltan};try{sv("pbb_inc",inc)}catch(_){}try{render()}catch(_){}}}
  }
 catch(e){AGT[k]={t:Date.now(),err:String(e&&e.message||e).slice(0,220)};try{rcErrAgente(i,fase,AGT[k].err,motor)}catch(_){}}
 if(fase=="antes")pintaHoja(i)}
let tm=0;document.addEventListener("input",e=>{const t=e.target;if(!t||!["t_def","t_com","t_dat"].includes(t.id))return;clearTimeout(tm);tm=setTimeout(()=>{const s=$i("t_sel");const i=s&&L().find(x=>x.id==s.value);if(i)revisa(i,"antes",true)},5000)},true);
setInterval(()=>{if(!PEND)return;const i=L().find(x=>x.id==PEND.id);if(!i){PEND=null;return}
 if(i.resClaude&&i.resClaude.ts&&i.resClaude.ts!==PEND.ts){PEND=null;revisa(i,"despues",true)}else if(Date.now()-PEND.t0>15*60000)PEND=null},2000);

/* ficha: decisión del agente tras el recálculo */
function engancha(){if(typeof card!="function"||card.__rrc)return false;const oc=card;
 card=function(i){let h=oc.apply(this,arguments);try{const r=i&&i.agRc;if(r&&r.fin&&i.estado!="cerrada"){
  const b=`<details class="rcagc rcfin" open><summary>✅ Resolución finalizada · certeza ${E(r.certeza!=null?r.certeza+" %":"—")}</summary><div class="rcpri"><b>ACTUACIÓN PRIORITARIA EN CAMPO</b><div>${E(prioritariaDe(i))}</div></div></details>`;
  const k=h.lastIndexOf('<div class="cacts">');return k>=0?h.slice(0,k)+b+h.slice(k):h+b}}catch(e){}
 try{const a=i&&i.agRecalc;if(a&&i.estado!="cerrada"&&(a.decision||(a.faltan||[]).length)){
  const b=`<details class="rcagc"${(a.faltan||[]).length?" open":""}><summary>💬 Agente · recálculo ${E(hm(a.ts))}${(a.faltan||[]).length?` · <b>faltan ${a.faltan.length} dato(s)</b>`:""}</summary>${a.decision?`<div>${E(a.decision)}</div>`:""}${(a.faltan||[]).map(x=>`<div>• ${E(x.pregunta)}</div>`).join("")}</details>`;
  const k=h.lastIndexOf('<div class="cacts">');h=k>=0?h.slice(0,k)+b+h.slice(k):h+b}}catch(e){}return h};
 card.__rrc=1;try{window.card=card}catch(_){}return true}
if(!engancha()){let j=0;const t=setInterval(()=>{if(engancha()||++j>40)clearInterval(t)},300)}

/* ===== v1256 (09/12/2026): EL RECÁLCULO SE CONVERSA EN EL CHAT DEL AGENTE =====
   · Lo que el agente pide (antes o después de recalcular) aparece en el chat de la OT, con pitido; la lengüeta abre esa OT.
   · La respuesta del técnico en el chat se anota en Observaciones de la OT y la Resolución IA se recalcula sola con Gemini
     (máximo 5 recálculos automáticos por OT; después pide confirmación).
   · Si el motor falla, avisa del siguiente: Claude (con coste), solo si se acepta.
   · Tras cada recálculo el agente da su certeza. Sin preguntas, con certeza ≥ 99 % y con el fallo localizado o una sola
     hipótesis vigente, la resolución queda FINALIZADA y se muestra la ACTUACIÓN PRIORITARIA EN CAMPO (chat y ficha).
   · Sin preguntas pendientes sale «✅ Finalizar consulta con el agente» (resumen a Observaciones y fin del ciclo).
   · Barra fina de progreso bajo la caja del agente (hoja) y sobre la caja de texto del chat mientras el agente o la IA consultan.
   Estado en la OT: i.agRc = {preg, fase, ronda, auto, decision, certeza, prioritaria, fin, finTs, finPor, err, motor}. */
const MAXAUTO=5;/* v1273: 5 recálculos automáticos (antes 3) */
/* v1282: MÁXIMO 5 PREGUNTAS del agente por OT, una cada vez (la que más separe las causas). Con la 5.ª respondida (o antes, si ya
   llega al 99 %) deja de preguntar y AFIRMA el diagnóstico final: avería confirmada, certeza y qué comprobar para confirmarla.
   La consulta se da por finalizada sola y el diagnóstico va a Observaciones y a «RESOLUCIÓN:» de la Actuación. */
const MAXPREG=5;
const guarda=()=>{try{sv("pbb_inc",inc)}catch(_){}try{render()}catch(_){}};
const OT=id=>L().find(x=>x.id==id);
const rcDe=i=>i.agRc||(i.agRc={preg:[],auto:0});
const ahora=()=>hm(Date.now());
const anotaObs=(i,t)=>{i.obs=(String(i.obs||"").trim()?String(i.obs).trim()+"\n":"")+t};
/* v1347: quita de Observaciones las líneas «Agente: DIAGNÓSTICO FINAL…» anteriores (largas o cortas): su texto ya está en «Actuación» */
const RXFIN=/^\[\d\d:\d\d\] Agente: DIAGN[ÓO]STICO FINAL.*$/;
const quitaFinalesObs=i=>{const L=String(i.obs||"").split("\n");const N=L.filter(l=>!RXFIN.test(l.trim()));if(N.length!==L.length)i.obs=N.join("\n").trim()};
window.pbbLimpiaObsAgente=i=>{const o=String(i.obs||"");quitaFinalesObs(i);return o!==i.obs};
/* v1347: OT ya guardadas con el diagnóstico copiado entero en Observaciones (y repetido en cada recálculo): si «Actuación» ya tiene
   la RESOLUCIÓN, esas líneas largas se cambian por UNA línea corta (la última). Se hace una vez por OT y se guarda. */
const RXLARGA=/^\[(\d\d:\d\d)\] Agente: DIAGN[ÓO]STICO FINAL([^(]*)\(certeza ([^)]*)\)\s*:/;
window.pbbObsSinRepetir=i=>{if(!i||!/RESOLUCI[ÓO]N:/.test(String(i.act||"")))return false;const L=String(i.obs||"").split("\n");
  const largas=L.filter(l=>RXLARGA.test(l.trim()));if(!largas.length)return false;const m=largas[largas.length-1].trim().match(RXLARGA);
  i.obs=L.filter(l=>!RXFIN.test(l.trim())).join("\n").trim();
  anotaObs(i,`[${m[1]}] Agente: DIAGNÓSTICO FINAL${m[2].trimEnd()} (certeza ${m[3]}) → anotado en «Actuación» (RESOLUCIÓN).`);return true};
setInterval(()=>{try{const A=L();let n=0;A.forEach(i=>{if(i.estado!="cerrada"&&window.pbbObsSinRepetir(i))n++});if(n)sv("pbb_inc",inc)}catch(_){}},5000);
function prioritariaDe(i){const r=i.agRc||{};if(r.prioritaria)return r.prioritaria;
 const T=String(i.resClaude&&i.resClaude.txt||"");const m=/(?:actuaci[oó]n prioritaria en campo|primera actuaci[oó]n en campo)[^\n]*\n([\s\S]{0,900})/i.exec(T);
 return m?m[1].split("\n").map(l=>l.replace(/[#*|`]/g,"").trim()).filter(Boolean).slice(0,6).join(" · "):"Ver la Resolución IA de la OT."}
/* v1258: al finalizar la consulta con el agente (por certeza ≥ 99 % o a mano), la resolución se escribe al final de la caja
   «Actuación» de la OT (i.act, la misma del SOS y del Cierre OT) tras la línea «RESOLUCIÓN:». Si ya había una, se sustituye. */
function ponResolucion(i){const r=i.agRc||{};
 const t=["RESOLUCIÓN:",r.diagnostico?"Diagnóstico final: "+r.diagnostico.trim():(r.decision||"").trim(),r.comprobar?"Comprobar para confirmar: "+r.comprobar.trim():"",r.reparacion?"Reparación final: "+r.reparacion.trim():"","Actuación prioritaria en campo: "+prioritariaDe(i)+(r.certeza!=null?` (certeza del agente ${r.certeza} %)`:"")].filter(Boolean).join("\n");
 const base=String(i.act||"").replace(/\n*RESOLUCI[ÓO]N:[\s\S]*$/,"").trimEnd();i.act=(base?base+"\n\n":"")+t;
 try{const ta=$i("r_a");const sc=$i("sheetc");if(ta&&sc&&i.orden&&sc.textContent.includes(String(i.orden))){const b2=String(ta.value||"").replace(/\n*RESOLUCI[ÓO]N:[\s\S]*$/,"").trimEnd();ta.value=(b2?b2+"\n\n":"")+t}}catch(_){}}
const certOK=(i,c)=>{const D=i.agDiag||{};return c>=99&&(!!D.fallo||(D.hip||[]).length===1)};

/* --- tras la revisión del agente --- */
function rcTras(i,fase,a,modelo){const o=OT(i.id)||i;if(o.agRc&&o.agRc.fin)return;
 if(fase=="antes"&&!o.agRc&&!(a.faltan||[]).length)return;const r=rcDe(o);
 r.err=null;r.decision=a.decision||r.decision||"";r.fase=fase;r.modelo=modelo||"";
 let nuevas=(a.faltan||[]).map(x=>String(x.pregunta||"").trim()).filter(Boolean);
 const hechas=r.nPreg||0;nuevas=hechas>=MAXPREG?[]:nuevas.slice(0,1);/* v1282: una pregunta cada vez y nunca más de 5 */
 /* v1283: con el 99 % de certeza no se pregunta más, tampoco en el primer análisis: solución final */
 if(fase=="despues"&&(+a.certeza||0)>=99)nuevas=[];
 if(a.diagnostico)r.diagnostico=a.diagnostico;if(a.comprobar)r.comprobar=a.comprobar;if(a.reparacion)r.reparacion=a.reparacion;
 if(fase=="despues"){r.ronda=o.recalc||0;r.certeza=a.certeza!=null?a.certeza:null;if(a.prioritaria)r.prioritaria=a.prioritaria;
  /* v1266: el agente dice si la primera actuación de la PWA (franja roja) corresponde y da las prioridades de campo */
  r.primeraOk=typeof a.primera_ok=="boolean"?a.primera_ok:null;r.prioridades=a.prioridades||[];r.tsRes=o.resClaude&&o.resClaude.ts||0;r.tsRev=Date.now()}
 if(nuevas.length){const igual=nuevas.join("|")===(r.preg||[]).join("|");r.preg=nuevas;guarda();if(!igual)avisa(o);return}
 const habia=(r.preg||[]).length;r.preg=[];
 if(fase=="antes"){if(habia)guarda();return}
 if(certOK(o,+r.certeza||0)||(+r.certeza||0)>=99||(r.nPreg||0)>=MAXPREG){r.fin=true;r.finTs=Date.now();r.finPor=(r.nPreg||0)>=MAXPREG&&(+r.certeza||0)<99?"agente5":"agente";
  /* v1347: el diagnóstico completo va SOLO en «Actuación» (RESOLUCIÓN:); en Observaciones una línea corta, y sustituye a la anterior
     del mismo tipo (antes se copiaba entero en las dos cajas y se repetía en cada recálculo) */
  quitaFinalesObs(o);anotaObs(o,`[${ahora()}] Agente: DIAGNÓSTICO FINAL${(r.nPreg||0)?" tras "+r.nPreg+" pregunta"+(r.nPreg>1?"s":""):""} (certeza ${r.certeza!=null?r.certeza:"—"} %) → anotado en «Actuación» (RESOLUCIÓN).`);ponResolucion(o);guarda();avisa(o);return}
 guarda();avisa(o)}
function rcErrAgente(i,fase,err,motor){const o=OT(i.id)||i,r=rcDe(o);if(r.fin)return;
 r.err={que:"agente",fase,mot:motor||"gemini",msg:err};guarda();avisa(o)}

/* --- aviso: pitido, la lengüeta abre esta OT y, si el chat ya está en ella, se pinta al momento --- */
function avisa(i){pita();window.__agListoOT=i.id;
 try{if(window.__agAbierto&&window.__agAbierto()&&window.__agOT&&window.__agOT()==i.id)agRcPinta(i.id)}catch(_){}}

/* --- abrir el chat de la OT sin lanzar pregunta nueva --- */
window.agRcChat=id=>{const i=OT(id);if(!i||typeof window.pbbAgenteConsulta!="function")return;
 try{if(typeof closeSheet=="function"&&$i("t_sel"))closeSheet()}catch(_){}
 if(window.__agOT&&window.__agOT()==id&&window.__agAbre){window.__agAbre();agRcPinta(id);return}
 let hilo=i.agHilo||null;if(!hilo){try{hilo=localStorage.getItem("pbb_aghilo_"+i.id)}catch(_){}}
 window.pbbAgenteConsulta(window.pbbCtxOT?window.pbbCtxOT(i):"",`PBB ${i.pos||""} · ${i.tipo||""}${i.orden?" · OT "+i.orden:""}`,"",{ot:i.id,hilo,sinPregunta:true})};

/* v1285: HILO DEL DIAGNÓSTICO. Cada pregunta del agente y su respuesta (escrita en el chat o tomada de la ficha editada)
   se guarda en i.agRc.hist y se pinta siempre en el chat, encima del estado del recálculo, para seguir la conversación
   aunque se recalcule, se cierre o se reabra el chat. Las OT anteriores lo reconstruyen desde Observaciones. */
function regQA(r,preg,resp,via){r.hist=Array.isArray(r.hist)?r.hist:[];r.hist.push({n:r.nPreg||r.hist.filter(x=>!x.sep).length+1,p:(preg||[]).join(" / "),a:String(resp||"").trim(),t:Date.now(),via:via||"chat"})}
function histDe(i){const r=i.agRc||{};if(Array.isArray(r.hist)&&r.hist.length)return r.hist;
 const H=[];String(i.obs||"").split("\n").forEach(l=>{const m=l.match(/^\[(\d\d:\d\d)\] Agente \(pregunta (\d+) de \d+\): (.*?) → (.*)$/);
  if(m)H.push({n:+m[2],p:m[3],a:m[4].replace(/^dato editado en la ficha \((.*)\)$/,"$1"),hm:m[1],via:/^dato editado en la ficha/.test(m[4])?"ficha":"chat"})});return H}
function hiloHTML(i){const H=histDe(i);if(!H.length)return "";
 return `<div class="agrcH"><div class="agrcHT">🧵 Hilo del diagnóstico</div>${H.map(x=>x.sep?`<div class="agrcHS">— ${E(x.sep)} —</div>`:
  `<div class="agrcHQ"><b>Pregunta ${E(x.n)} de ${MAXPREG}</b>${x.t||x.hm?` · ${E(x.hm||hm(x.t))}`:""}<div>${E(x.p)}</div></div><div class="agrcHA"><b>${x.via=="ficha"?"📝 Ficha editada":"👷 Respuesta"}</b><div>${E(x.a)}</div></div>`).join("")}</div>`}
/* --- bloque del recálculo al final del chat --- */
/* v1288: el chat del agente es una CONVERSACIÓN que no se pierde: cada pregunta del agente queda como mensaje fijo (no se borra al
   recalcular), seguida de tu respuesta; las preguntas ya contestadas pierden la nota «Contesta aquí abajo». Al reabrir el chat,
   las preguntas y respuestas que no estén en él se reponen en orden (desde i.agRc.hist u Observaciones). El bloque de estado
   (recalculando / diagnóstico final / error) es el único que se sustituye, al final. El chat se coloca en tu último mensaje
   o en la última pregunta (window.__agUltimo), no salta al final del texto. */
const qKey=t=>"q|"+String(t||"").toLowerCase().replace(/\s+/g," ").trim().slice(0,160);
const ult=()=>{try{window.__agUltimo&&window.__agUltimo()}catch(_){}};
function hilo(log,i,pend){const H=histDe(i);let ant=null;
 log.querySelectorAll(".agrcqm").forEach(q=>{if(q.dataset.q!==pend){q.classList.add("resp");q.querySelectorAll(".agrcN").forEach(x=>x.remove())}});
 H.forEach(x=>{if(x.sep)return;const k=qKey(x.p);let q=log.querySelector(`.agrcqm[data-q="${CSS.escape(k)}"]`);const fin=log.querySelector(".agrc:not(.agrcqm)");
  const pon=el=>{if(ant&&ant.parentNode)ant.insertAdjacentElement("afterend",el);else if(fin)fin.insertAdjacentElement("beforebegin",el);else log.appendChild(el)};
  let nueva=false;
  if(!q){q=document.createElement("div");q.className="pbb-agent-msg pbb-agent-ai agrc agrcqm resp";q.dataset.q=k;
   q.innerHTML=`<div class="agrcT">💬 Agente · Pregunta ${E(x.n)} de ${MAXPREG}${x.t||x.hm?` · ${E(x.hm||hm(x.t))}`:""}</div><div class="agrcQ"><div>${E(x.p)}</div></div>`;pon(q);nueva=true}
  ant=q;
  if((nueva||x.via=="ficha")&&!log.querySelector(`.agrca[data-q="${CSS.escape(k)}"]`)){const a=document.createElement("div");a.className="pbb-agent-msg pbb-agent-user agrca";a.dataset.q=k;
   a.textContent=(x.via=="ficha"?"📝 Ficha editada: ":"")+x.a;q.insertAdjacentElement("afterend",a);ant=a}
  else if(!nueva){let s=q.nextElementSibling;while(s&&!s.classList.contains("pbb-agent-user")&&!s.classList.contains("agrcqm"))s=s.nextElementSibling;if(s&&s.classList.contains("pbb-agent-user"))ant=s}})}
function agRcPinta(id){try{window.agGuiaPinta&&setTimeout(window.agGuiaPinta,0)}catch(_){}const log=window.__agLog&&window.__agLog();const i=OT(id);if(!log||!i||!i.agRc)return;
 log.querySelectorAll(".agrc:not(.agrcqm)").forEach(x=>x.remove());const r=i.agRc;const J=window.rcJob&&window.rcJob();
 const enCurso=J&&J.id==id&&!J.fin&&!J.err;let h="",nuevo=false;hilo(log,i,(r.preg||[]).length?qKey(r.preg.join(" / ")):"");
 if(r.fin)h=`<div class="agrcT ok">✅ ${r.diagnostico?"DIAGNÓSTICO FINAL":"Resolución finalizada"} · certeza ${E(r.certeza!=null?r.certeza+" %":"—")}${r.finPor=="tecnico"?" · cerrada por el técnico":r.nPreg?` · ${E(r.nPreg)} de ${MAXPREG} preguntas`:""}</div>
  ${r.diagnostico?`<div class="agrcP agrcDF"><b>🎯 AVERÍA</b><div>${E(r.diagnostico)}</div></div>`:""}${r.comprobar?`<div class="agrcP"><b>✔ COMPROBAR PARA CONFIRMARLA</b><div>${E(r.comprobar)}</div></div>`:""}${r.reparacion?`<div class="agrcP agrcDF"><b>🔧 REPARACIÓN FINAL</b><div>${E(r.reparacion)}</div></div>`:""}
  ${r.finPor=="agente5"?`<div class="agrcN">Tras las ${MAXPREG} preguntas el agente no llega al 99 %: es la causa más probable. Confírmala con la comprobación de arriba.</div>`:""}
  <div class="agrcP"><b>ACTUACIÓN PRIORITARIA EN CAMPO</b><div>${E(prioritariaDe(i))}</div></div>`;
 else if(r.err){const mot=r.err.mot=="claude"?"Claude":"Gemini";
  h=`<div class="agrcT er">⚠️ ${E(r.err.que=="agente"?"El agente (revisión con "+mot+")":mot+" (Resolución IA)")} ha dado error</div><div class="agrcD">${E(r.err.msg||"")}</div>
  ${r.err.mot=="claude"?`<div class="agrcD">Claude tampoco ha respondido. Reintenta en unos minutos.</div><div class="agrcB"><button type="button" onclick="agRcReintenta('${E(id)}','gemini')">↻ Reintentar con Gemini</button></div>`
  :`<div class="agrcD">Siguiente motor: <b>Claude (con coste)</b>.</div><div class="agrcB"><button type="button" class="cl" onclick="agRcReintenta('${E(id)}','claude')">🧠 Seguir con Claude</button><button type="button" onclick="agRcReintenta('${E(id)}','gemini')">↻ Esperar y reintentar con Gemini</button></div>`}`}
 else if(enCurso)h=`<div class="agrcT">⏳ Recalculando la Resolución IA…</div><div class="agrcD">Cuando termine, el agente la revisa y te dice si falta algo.</div>`;
 else if((r.preg||[]).length){const n=(r.auto||0),key=qKey(r.preg.join(" / "));
  if(!log.querySelector(`.agrcqm[data-q="${CSS.escape(key)}"]`)){const q=document.createElement("div");q.className="pbb-agent-msg pbb-agent-ai agrc agrcqm";q.dataset.q=key;
   q.innerHTML=`<div class="agrcT">💬 Agente · Pregunta ${E(Math.min(MAXPREG,(r.nPreg||0)+1))} de ${MAXPREG}</div>${r.decision?`<div class="agrcD">${E(r.decision)}</div>`:""}
   <div class="agrcQ">${r.preg.map(p=>`<div>${E(p)}</div>`).join("")}</div>
   <div class="agrcN">Contesta aquí abajo. Tu respuesta se anota en Observaciones y ${n<MAXAUTO?`la Resolución IA se recalcula sola con Gemini (automático ${n+1} de ${MAXAUTO}).`:`te pediré confirmación para recalcular (ya van ${MAXAUTO} automáticos).`}</div>`;
   log.appendChild(q);nuevo=true}}
 else if(r.decision||r.certeza!=null)h=`<div class="agrcT">💬 Agente · recálculo nº ${E(r.ronda||1)}${r.certeza!=null?" · certeza "+E(r.certeza)+" %":""}</div>${r.decision?`<div class="agrcD">${E(r.decision)}</div>`:""}
  <div class="agrcP"><b>ACTUACIÓN PRIORITARIA EN CAMPO</b><div>${E(prioritariaDe(i))}</div></div>
  <div class="agrcN">El agente no tiene más preguntas.${r.certeza!=null&&r.certeza<99?" Aún no llega al 99 % de certeza: mide lo que indica y escríbelo en el chat, o finaliza.":""}</div>
  <div class="agrcB"><button type="button" class="fin" onclick="agRcFinaliza('${E(id)}')">✅ Finalizar consulta con el agente</button><button type="button" onclick="agRcReintenta('${E(id)}','gemini')">↻ Recalcular otra vez</button></div>`;
 if(!h){if(nuevo)ult();return}const d=document.createElement("div");d.className="pbb-agent-msg pbb-agent-ai agrc";d.innerHTML=h;log.appendChild(d);ult()}
window.agRcPinta=agRcPinta;

/* --- la respuesta del técnico en el chat --- */
window.agRcResponde=(id,msg,conAdj)=>{const i=OT(id);const r=i&&i.agRc;if(!r||r.fin||conAdj||!(r.preg||[]).length)return false;
 r.nPreg=Math.min(MAXPREG,(r.nPreg||0)+r.preg.length);/* v1282 */
 if(!Array.isArray(r.hist))r.hist=histDe(i).slice();regQA(r,r.preg,msg,"chat");
 anotaObs(i,`[${ahora()}] Agente (pregunta ${r.nPreg} de ${MAXPREG}): ${r.preg.join(" / ")} → ${String(msg).trim()}`);r.preg=[];
 const add=window.__pbbAgenteAdd;
 if(r.nPreg>=MAXPREG){r.auto=(r.auto||0)+1;guarda();add&&add(`✔ Anotado en Observaciones. Era la pregunta ${MAXPREG} de ${MAXPREG}: recalculo y el agente te da el DIAGNÓSTICO FINAL…`,"assistant");lanza(i,"gemini");return true}
 if((r.auto||0)>=MAXAUTO){guarda();add&&add(`✔ Anotado en Observaciones. Ya van ${MAXAUTO} recálculos automáticos: pulsa «Recalcular otra vez» si quieres otro.`,"assistant");
  r.decision=r.decision||"Respuestas anotadas.";agRcPinta(id);return true}
 r.auto=(r.auto||0)+1;guarda();add&&add(`✔ Anotado en Observaciones. Recalculando la Resolución IA con Gemini (automático ${r.auto} de ${MAXAUTO})…`,"assistant");
 lanza(i,"gemini");return true};

/* --- relanzar el recálculo con un motor --- */
function lanza(i,motor){if(typeof window.rcConsulta!="function"||typeof window.rcPrDe!="function"){window.__pbbAgenteAdd&&window.__pbbAgenteAdd("No se puede recalcular desde aquí: abre la Resolución IA de la OT.","assistant");return}
 const J=window.rcJob&&window.rcJob();if(J&&!J.fin&&!J.err){msg&&msg("Ya hay una consulta a la IA en marcha");return}
 const r=rcDe(i);r.err=null;r.motor=motor;
 i.datRecalc=compila(i);i.recalc=(i.recalc||0)+(i.resClaude?1:0);PEND={id:i.id,ts:i.resClaude&&i.resClaude.ts||0,t0:Date.now(),motor};guarda();
 window.rcMotorSet&&window.rcMotorSet(motor);window.rcConsulta(i.id,window.rcPrDe(i));
 const t=setInterval(()=>{const j=window.rcJob&&window.rcJob();if(!j||j.id!=i.id){clearInterval(t);return}
  if(j.err){clearInterval(t);PEND=null;const o=OT(i.id);if(!o)return;const rr=rcDe(o);if(/cancelada/i.test(j.err))return;
   rr.err={que:"ia",mot:motor,msg:j.err};guarda();avisa(o)}else if(j.fin)clearInterval(t)},700);
 setTimeout(()=>agRcPinta(i.id),300)}
window.agRcReintenta=(id,motor)=>{const i=OT(id);if(!i)return;const r=rcDe(i);const ag=r.err&&r.err.que=="agente";
 if(motor=="claude"&&!confirm(`⚠️ CONSUMO DE CLAUDE\n\nGemini ha fallado. ${ag?"La revisión del agente":"La Resolución IA"} se hace con Claude (API de Anthropic) y tiene coste por uso.\n\n¿Aceptas seguir con Claude?`))return;
 if(ag){const f=r.err.fase||"despues";r.err=null;guarda();agRcPinta(id);revisa(i,f,true,motor=="claude"?"claude":undefined);return}
 lanza(i,motor)};

/* --- finalizar a mano --- */
window.agRcFinaliza=id=>{const i=OT(id);if(!i)return;const r=rcDe(i);r.fin=true;r.finTs=Date.now();r.finPor="tecnico";r.preg=[];
 anotaObs(i,`[${ahora()}] Consulta con el agente finalizada por el técnico${r.certeza!=null?" (certeza del agente "+r.certeza+" %)":""}.${r.decision?" Agente: "+r.decision:""} Actuación prioritaria en campo: ${prioritariaDe(i)}`);
 ponResolucion(i);guarda();agRcPinta(id)};

/* v1266: el agente OBSERVA cada análisis nuevo (no solo los recálculos): al llegar la resolución IA de una OT abierta,
   la revisa (fase «despues»), dice si la primera actuación de la franja roja corresponde y da las prioridades de campo */
/* v1284: EL AGENTE VIGILA LA FICHA DE LA OT. Si se edita algo que cambia el diagnóstico (descripción, definición, comentario,
   alarmas de la Magelis, tipo, posición, fotos de la Magelis o del PLC), en cuanto se cierra la edición y pasan 4 s sin más
   cambios: lo anota en Observaciones, da por contestada la pregunta pendiente con ese dato, reabre la consulta si estaba
   finalizada y RECALCULA la Resolución IA con la ficha nueva; el agente la vuelve a revisar (preguntas / diagnóstico final).
   Huella guardada en la OT (i.agFp): lo editado con la app cerrada también se detecta al abrirla. Solo OT abiertas ya analizadas. */
const huella=i=>{const f=v=>typeof v=="string"?v.replace(/\s+/g," ").trim():JSON.stringify(v||"");
 return [f(i.desc),f(i.def),f(i.com),f(i.alMag),f(i.alCod),f(i.alarmas),f(i.tipo),f(i.pos),(Array.isArray(i.fotosMag)?i.fotosMag.length:0)+"/"+(Array.isArray(i.fotosPlc)?i.fotosPlc.length:0)].join("¦")};
const QUE=(a,b)=>{const A=a.split("¦"),B=b.split("¦"),N=["descripción","definición","comentario","alarmas","alarmas","alarmas","tipo","posición","fotos"];
 return [...new Set(N.filter((_,k)=>A[k]!==B[k]))].join(", ")};
const CAMB={};
const editando=()=>{const sc=document.getElementById("sheetc");return !!(sc&&sc.querySelector('button[onclick^="guardaEdit("]')&&getComputedStyle(document.getElementById("sheet")).display!="none")};
setInterval(()=>{try{if(editando())return;const J=window.rcJob&&window.rcJob();
 L().forEach(i=>{if(!i||i.estado!="abierta"||!i.resClaude||!String(i.resClaude.txt||"").trim())return;const h=huella(i);
  if(!i.agFp){i.agFp=h;guarda();return}if(i.agFp===h){delete CAMB[i.id];return}
  const c=CAMB[i.id];if(!c||c.h!==h){CAMB[i.id]={h,t:Date.now()};return}if(Date.now()-c.t<4000)return;
  /* si la propia PWA ya está recalculando esta OT por el cambio (p. ej. descripción editada → rcActualiza), no se lanza otro */
  const ya=J&&String(J.id)===String(i.id)&&((!J.fin&&!J.err)||(J.ini||0)>=c.t-1500);
  if(!ya&&J&&!J.fin&&!J.err)return;if(!ya&&PEND)return;if(AGT[i.id+"|despues"]&&AGT[i.id+"|despues"].on)return;
  const que=QUE(i.agFp,h);i.agFp=h;delete CAMB[i.id];const r=rcDe(i);
  const al=String(i.alMag||"").replace(/\n+/g," · ").trim();
  if((r.preg||[]).length){r.nPreg=Math.min(MAXPREG,(r.nPreg||0)+r.preg.length);if(!Array.isArray(r.hist))r.hist=histDe(i).slice();regQA(r,r.preg,que+(al&&/alarma/.test(que)?": "+al:""),"ficha");anotaObs(i,`[${ahora()}] Agente (pregunta ${r.nPreg} de ${MAXPREG}): ${r.preg.join(" / ")} → dato editado en la ficha (${que}${al&&/alarma/.test(que)?": "+al:""})`);r.preg=[]}
  else anotaObs(i,`[${ahora()}] Ficha editada (${que}${al&&/alarma/.test(que)?": "+al:""}): el agente recalcula con los datos nuevos.`);
  if(r.fin){r.fin=false;r.finPor="";r.diagnostico="";r.comprobar="";r.reparacion=""}
  guarda();const add=window.__pbbAgenteAdd;
  try{if(add&&window.__agAbierto&&window.__agAbierto()&&window.__agOT&&window.__agOT()==i.id)add(`🔄 La ficha de la OT ha cambiado (${que}${al&&/alarma/.test(que)?": "+al:""}). Recalculo la Resolución IA con los datos nuevos…`,"assistant")}catch(_){}
  if(!ya)lanza(i,"gemini")})}catch(_){}},2000);
window.agFichaCambia=id=>{const i=OT(id);return i?{huella:huella(i),guardada:i.agFp}:null};
const VISTO=new Set();
setInterval(()=>{try{const J=window.rcJob&&window.rcJob();L().forEach(i=>{if(!i||i.estado!="abierta"||!i.resClaude||!String(i.resClaude.txt||"").trim())return;
 const ts=i.resClaude.ts||0,k=i.id+"|"+ts;if(!ts||Date.now()-ts>30*60000||VISTO.has(k))return;
 if(i.agRc&&(i.agRc.tsRes===ts||i.agRc.fin))return;if(J&&J.id==i.id&&!J.fin&&!J.err)return;if(PEND&&PEND.id==i.id)return;if(AGT[i.id+"|despues"]&&AGT[i.id+"|despues"].on)return;
 VISTO.add(k);revisa(i,"despues",true)})}catch(_){}},2500);
window.agRevisando=id=>{const a=AGT[id+"|despues"];return !!(a&&a.on)};
/* --- barra fina de progreso: hoja (bajo la caja del agente) y chat (sobre la caja de texto) --- */
setInterval(()=>{let t="";const k=Object.keys(AGT).find(x=>AGT[x]&&AGT[x].on);
 if(k)t=/\|despues$/.test(k)?"El agente revisa la nueva resolución…":"El agente revisa los datos…";
 else{const j=window.rcJob&&window.rcJob();if(j&&!j.fin&&!j.err)t=(j.mot=="claude"?"Claude":"Gemini")+" · "+(j.fase||"consultando…")}
 if(!t){const sd=document.getElementById("pbb-agent-send");if(sd&&sd.disabled)t="El agente está consultando…"}
 const ps=[...document.querySelectorAll("[data-agprog]")];const c=document.getElementById("pbb-agent-prog");if(c)ps.push(c);
 ps.forEach(p=>{p.classList.toggle("on",!!t);const s=p.querySelector("span");if(s&&s.textContent!==t)s.textContent=t})},400);

const st=document.createElement("style");st.textContent=`
#rcdat label small{font-weight:600;opacity:.75}#rcdat textarea{font-size:13px;line-height:1.35}
#rcdat .rcdb{margin-top:6px;display:grid;grid-template-columns:1fr 1fr;gap:6px}#rcdat .rcdb.rcdb1{grid-template-columns:1fr}#rcdat .rcdb button{width:100%;margin:0;font-size:13px;padding:10px 6px}#rcdat .rcdb .rcCalc{background:linear-gradient(135deg,#7c3aed,#ea580c)!important;color:#fff!important;border:0!important;font-weight:800;text-transform:none!important;letter-spacing:0!important;font-family:-apple-system,system-ui,sans-serif!important;font-size:13px!important}
#rcag .rcagb{margin-top:8px;padding:8px 10px;border:1.5px solid #7c3aed;border-radius:12px;font-size:13px;line-height:1.4;background:color-mix(in srgb,#7c3aed 8%,transparent)}
#rcag .rcagf{margin-top:4px;color:#f97316}#rcag .rcagok{margin-top:4px;color:#16a34a;font-weight:700}
html body #app .card.ot details.rcagc{margin:8px 0;padding:8px 10px;border:1.5px solid #7c3aed;border-radius:12px;font-size:13.5px;line-height:1.4}
html body #app .card.ot details.rcagc>summary{cursor:pointer;font-weight:800;color:#a78bfa}html body #app .card.ot details.rcagc>summary b{color:#f97316}
#rcag .rcagch{width:100%;margin:8px 0 0;min-height:40px;border-radius:10px;border:0;background:#7c3aed;color:#fff;font-weight:800}
.agprog{height:3px;margin-top:6px;border-radius:2px;overflow:hidden;position:relative;opacity:0;transition:opacity .2s;background:color-mix(in srgb,#7c3aed 18%,transparent)}
.agprog.on,#pbb-agent-prog.on{opacity:1}.agprog i,#pbb-agent-prog i{position:absolute;top:0;bottom:0;width:35%;background:linear-gradient(90deg,#7c3aed,#f97316);border-radius:2px;animation:agpr 1.2s ease-in-out infinite}
.agprog span{display:none}.agprog.on{height:auto;background:none;opacity:1}.agprog.on i{height:3px;bottom:auto}.agprog.on span{display:block;padding-top:6px;font-size:11px;opacity:.75}
#pbb-agent-prog{height:3px;position:relative;overflow:hidden;opacity:0;transition:opacity .2s;background:color-mix(in srgb,#7c3aed 18%,transparent);margin:0 10px}
#pbb-agent-prog span{display:none}
@keyframes agpr{0%{left:-35%}100%{left:100%}}
.agrc .agrcT{font-weight:800;margin-bottom:4px}.agrc .agrcT.ok{color:#16a34a}.agrc .agrcT.er{color:#d97706}
.agrc .agrcH{margin:0 0 8px;padding-bottom:6px;border-bottom:1px dashed color-mix(in srgb,currentColor 25%,transparent)}.agrc .agrcHT{font-weight:700;margin-bottom:4px}.agrc .agrcHQ{margin:5px 0 2px;padding:5px 8px;border-left:3px solid #f97316;background:color-mix(in srgb,#f97316 8%,transparent);border-radius:6px}.agrc .agrcHA{margin:0 0 4px 14px;padding:5px 8px;border-left:3px solid #3b82f6;background:color-mix(in srgb,#3b82f6 10%,transparent);border-radius:6px}.agrc .agrcHS{text-align:center;opacity:.7;font-size:.85em;margin:6px 0}.agrc .agrcD{margin:3px 0}.agrc .agrcQ{margin:6px 0;padding:6px 8px;border-left:3px solid #f97316;background:color-mix(in srgb,#f97316 8%,transparent);border-radius:6px}
.agrc .agrcN{margin-top:6px;font-size:12.5px;opacity:.8}.agrc .agrcP{margin:6px 0;padding:8px;border:2px solid #d32f2f;border-radius:10px}.agrc .agrcDF{border-color:#16a34a;background:#16a34a14}.agrc .agrcDF>div{font-size:15px;font-weight:700}.agrc .agrcP b{color:#d32f2f;font-size:12.5px;letter-spacing:.5px}
.agrc .agrcB{display:flex;flex-direction:column;gap:6px;margin-top:8px}.agrc .agrcB button{min-height:42px;border-radius:10px;border:1.5px solid #7c3aed;background:transparent;color:inherit;font-weight:800}
.agrc .agrcB button.fin{background:#16a34a;border-color:#16a34a;color:#fff}.agrc .agrcB button.cl{background:#d97706;border-color:#d97706;color:#fff}
html body #app .card.ot details.rcfin{border-color:#16a34a}html body #app .card.ot details.rcfin>summary{color:#16a34a}
html body #app .card.ot details.rcfin .rcpri{margin-top:6px;padding:8px;border:2px solid #d32f2f;border-radius:10px}html body #app .card.ot details.rcfin .rcpri b{color:#d32f2f}`;
document.head.appendChild(st);
})();
