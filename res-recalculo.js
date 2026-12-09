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

/* ---------- cadena causal de la resolución anterior ---------- */
function cadena(txt){const T=String(txt||"");if(!T)return "";
 const m=/#{1,3}\s*Alarmas de la Magelis[^\n]*\n([\s\S]*?)(?=\n#{1,3}\s|\n\s*\n\s*\*{0,2}[A-ZÁÉÍÓÚ0-9][^\n]{0,60}\n|$)/i.exec(T);
 const al=m?m[1].split("\n").map(l=>l.trim()).filter(Boolean).slice(0,14).join("\n"):"";
 const p=/primera actuaci[oó]n en campo[^\n]*\n([\s\S]{0,700})/i.exec(T);
 return [al?"Cadena causal anterior (alarmas y su papel):\n"+al:"",p?"Primera actuación anterior:\n"+p[1].trim().split("\n").slice(0,8).join("\n"):""].filter(Boolean).join("\n")}

/* ---------- datos de la ficha ---------- */
function compila(i){const P=[];
 try{const S=window.alarmasSegregadas?window.alarmasSegregadas(i):{campo:[],ope:[]};
  if(S.campo.length)P.push("Alarmas de la Magelis (campo):\n"+S.campo.map(f=>`- ${f.cod} ${f.texto}${f.estado?" · "+f.estado:""}${f.hora?" · "+f.hora:""}`).join("\n"));
  if(S.ope.length)P.push("Alarmas descartadas (operación, no componente de campo): "+S.ope.map(f=>`${f.cod} ${f.texto}`).join(" · "))}catch(_){}
 if(!P.length&&i.alMag)P.push("Alarmas de la Magelis: "+String(i.alMag).replace(/\n+/g," · "));
 const sint=[i.obs,i.sosAct&&i.sosAct.ob].map(x=>String(x||"").replace(/\s+/g," ").trim()).filter(Boolean);
 if(sint.length)P.push("Síntomas y observaciones de campo: "+[...new Set(sint)].join(" · "));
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
 box.innerHTML=`<label>📋 Datos de la ficha para el recálculo <small>(editable · ${i.resClaude?"recálculo nº "+n:"primer cálculo"})</small></label>
 <textarea id="t_dat" rows="8">${E(compila(i))}</textarea>
 <div class="rcdb"><button type="button" class="sec" onclick="recalculoRecarga()">↻ Volver a cargar de la ficha</button></div>
 <div id="rcag"></div>`;
 revisa(i,"antes")}
window.recalculoRecarga=()=>{const s=$i("t_sel"),t=$i("t_dat");const i=s&&L().find(x=>x.id==s.value);if(i&&t){t.value=compila(i);revisa(i,"antes",true)}};
new MutationObserver(()=>{if($i("t_sel")&&$i("t_def"))rellena();else HOJA=null}).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- 2 · la consulta lleva los datos y la orden de recálculo ---------- */
function envuelveG(){const g=window.guardaTec;if(typeof g!="function"||g.__rrc)return false;
 const w=function(){try{const s=$i("t_sel"),t=$i("t_dat");const i=s&&L().find(x=>x.id==s.value);
  if(i){i.datRecalc=t?t.value.trim():compila(i);i.recalc=(i.recalc||0)+(i.resClaude?1:0);PEND={id:i.id,ts:i.resClaude&&i.resClaude.ts||0,t0:Date.now()}}}catch(e){}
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
let AC=null;const pita=()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!AC&&C)AC=new C();if(AC&&AC.state==="suspended")AC.resume();
 if(AC)[0,.2].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,AC.currentTime+t);
  g.gain.exponentialRampToValueAtTime(.3,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.15);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.17)})}catch(_){}
 try{navigator.vibrate&&navigator.vibrate([100,60,100])}catch(_){}};
function pintaHoja(i){const b=$i("rcag");if(!b)return;const a=AGT[i.id+"|antes"];
 b.innerHTML=!a?"":a.on?`<div class="rcagb">💬 El agente está revisando los datos para el recálculo…</div>`:a.err?`<div class="rcagb">💬 El agente no ha podido revisar ahora (${E(a.err)}).</div>`:
  `<div class="rcagb">${a.decision?`<div><b>💬 Agente:</b> ${E(a.decision)}</div>`:""}${(a.faltan||[]).length?`<div class="rcagf"><b>Le falta para recalcular con seguridad:</b>${a.faltan.map(x=>`<div>• ${E(x.pregunta)}</div>`).join("")}</div>`:`<div class="rcagok">✔ Con estos datos se puede recalcular.</div>`}</div>`}
async function revisa(i,fase,forzar){if(typeof sb=="undefined"||!sb.functions)return;if(!((typeof admin!="undefined"&&admin)||(typeof tecnico!="undefined"&&tecnico)))return;
 const k=i.id+"|"+fase;if(AGT[k]&&AGT[k].on)return;if(AGT[k]&&!forzar&&fase=="antes"&&Date.now()-AGT[k].t<60000){pintaHoja(i);return}
 AGT[k]={on:true,t:Date.now()};if(fase=="antes")pintaHoja(i);
 const datos={pos:i.pos,desc:i.desc||"",def:(($i("t_def")||{}).value)||i.def||"",com:(($i("t_com")||{}).value)||i.com||"",ficha:(($i("t_dat")||{}).value)||compila(i),
  anterior:cadena(i.resClaude&&i.resClaude.txt),resolucion:fase=="despues"?String(i.resClaude&&i.resClaude.txt||"").slice(0,5000):""};
 try{const {data,error}=await sb.functions.invoke("agente-datos",{body:{modo:"recalculo",fase,datos}});if(error)throw error;if(data&&data.error)throw new Error(data.detail||data.error);
  AGT[k]={t:Date.now(),decision:String(data.decision||""),faltan:Array.isArray(data.faltan)?data.faltan:[]};
  if(fase=="despues"){const o=L().find(x=>x.id==i.id);if(o){o.agRecalc={ts:Date.now(),decision:AGT[k].decision,faltan:AGT[k].faltan};try{sv("pbb_inc",inc)}catch(_){}try{render()}catch(_){}}}
  if(AGT[k].faltan.length)pita()}
 catch(e){AGT[k]={t:Date.now(),err:String(e&&e.message||e).slice(0,80)}}
 if(fase=="antes")pintaHoja(i)}
let tm=0;document.addEventListener("input",e=>{const t=e.target;if(!t||!["t_def","t_com","t_dat"].includes(t.id))return;clearTimeout(tm);tm=setTimeout(()=>{const s=$i("t_sel");const i=s&&L().find(x=>x.id==s.value);if(i)revisa(i,"antes",true)},5000)},true);
setInterval(()=>{if(!PEND)return;const i=L().find(x=>x.id==PEND.id);if(!i){PEND=null;return}
 if(i.resClaude&&i.resClaude.ts&&i.resClaude.ts!==PEND.ts){PEND=null;revisa(i,"despues",true)}else if(Date.now()-PEND.t0>15*60000)PEND=null},2000);

/* ficha: decisión del agente tras el recálculo */
function engancha(){if(typeof card!="function"||card.__rrc)return false;const oc=card;
 card=function(i){let h=oc.apply(this,arguments);try{const a=i&&i.agRecalc;if(a&&i.estado!="cerrada"&&(a.decision||(a.faltan||[]).length)){
  const b=`<details class="rcagc"${(a.faltan||[]).length?" open":""}><summary>💬 Agente · recálculo ${E(hm(a.ts))}${(a.faltan||[]).length?` · <b>faltan ${a.faltan.length} dato(s)</b>`:""}</summary>${a.decision?`<div>${E(a.decision)}</div>`:""}${(a.faltan||[]).map(x=>`<div>• ${E(x.pregunta)}</div>`).join("")}</details>`;
  const k=h.lastIndexOf('<div class="cacts">');h=k>=0?h.slice(0,k)+b+h.slice(k):h+b}}catch(e){}return h};
 card.__rrc=1;try{window.card=card}catch(_){}return true}
if(!engancha()){let j=0;const t=setInterval(()=>{if(engancha()||++j>40)clearInterval(t)},300)}

const st=document.createElement("style");st.textContent=`
#rcdat label small{font-weight:600;opacity:.75}#rcdat textarea{font-size:13px;line-height:1.35}
#rcdat .rcdb{margin-top:6px}#rcdat .rcdb button{width:100%;margin:0}
#rcag .rcagb{margin-top:8px;padding:8px 10px;border:1.5px solid #7c3aed;border-radius:12px;font-size:13px;line-height:1.4;background:color-mix(in srgb,#7c3aed 8%,transparent)}
#rcag .rcagf{margin-top:4px;color:#f97316}#rcag .rcagok{margin-top:4px;color:#16a34a;font-weight:700}
html body #app .card.ot details.rcagc{margin:8px 0;padding:8px 10px;border:1.5px solid #7c3aed;border-radius:12px;font-size:13.5px;line-height:1.4}
html body #app .card.ot details.rcagc>summary{cursor:pointer;font-weight:800;color:#a78bfa}html body #app .card.ot details.rcagc>summary b{color:#f97316}`;
document.head.appendChild(st);
})();
