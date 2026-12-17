/* ===== v1235 (08/12/2026): OT NUEVA → ACTUACIÓN (SOS) con los datos ya puestos + «📋 Datos de la OT» + aviso del agente =====
   1. Al GUARDAR la OT nueva (Registrar) se abre sola su ficha en Seguimiento y, encima, la Actuación (SOS) UNIDA a esa OT:
      posición en la caja 2, descripción en «Síntoma en campo» y las alarmas de la Magelis de la OT en «Alarma registrada».
      «✅ ACEPTAR Y ANALIZAR» completa ESA OT (no crea otra): suma alarmas y síntomas, anota la llegada y lanza el análisis.
   2. Arriba de la Actuación, caja «📋 Datos de la OT»: lo que está bien en verde y lo que falta en naranja, con un botón que
      lleva a la caja donde se pone. Se recalcula al momento, sin IA.
   3. El agente (función «agente-datos», Gemini) revisa los datos en segundo plano y dice en 1-3 preguntas cortas qué le falta
      para un buen análisis. Si falta algo, pita y vibra. Se vuelve a revisar solo cuando cambian los datos (máx. 4 veces).
   Si la OT nueva viene de «Asociar a OT nueva» del Histórico SOS, no se abre la Actuación (ese SOS ya está hecho). ===== */
(function(){"use strict";
const $i=id=>document.getElementById(id);
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const ot=()=>{const id=window.__sosOT;return id?L().find(x=>x.id==id&&x.estado=="abierta")||null:null};
const enSOS=()=>{const sh=$i("sheet");return !!($i("sr_p")&&sh&&sh.style.display!=="none")};
const listaAl=t=>{try{return typeof window.rcsListaAl=="function"?window.rcsListaAl(t||""):[]}catch(_){return[]}};

/* ---------- 1 · guardar OT nueva → Seguimiento + Actuación rellena ---------- */
function rellena(o){let n=0;const pon=()=>{const p=$i("sr_p"),t=$i("sr_t");if(!p||!t){if(++n<40)setTimeout(pon,80);return}
 if(!p.value){p.value=String(o.pos);p.dispatchEvent(new Event("input",{bubbles:true}));p.dispatchEvent(new Event("change",{bubbles:true}))}
 const s=$i("sr_ob"),d=String(o.desc||"").trim();if(s&&d&&!s.value.trim()){s.value=d;s.dispatchEvent(new Event("input",{bubbles:true}))}
 const X=listaAl(o.alMag||"");if(X.length){const ya=new Set(listaAl(t.value).map(x=>x.c));
  const add=X.filter(x=>!ya.has(x.c)).map(x=>`${x.c} ${x.t}`);
  if(add.length){t.value=[t.value.replace(/\s+$/,""),...add].filter(Boolean).join("\n");t.rows=Math.min(8,Math.max(2,t.value.split("\n").length+1));
   const dt=t.closest("details");if(dt)dt.open=true;t.dispatchEvent(new Event("input",{bubbles:true}));try{window.__rcsPintaTodo&&window.__rcsPintaTodo()}catch(_){}}}
 REV.k="";setTimeout(revisa,1800)};pon()}
window.otAbreActuacion=function(id){const o=L().find(x=>x.id==id);if(!o||typeof window.abreSosOT!="function")return;
 window.abreSosOT(id);window.__sosOT=id;rellena(o)};
function engancha(){if(typeof guardar!="function"||guardar.__otSos)return false;const og=guardar;
 guardar=function(){const n0=L().length;const r=og.apply(this,arguments);
  try{const o=L().length>n0?L()[0]:null;if(o&&o.estado=="abierta"&&!o.sosAct){const id=o.id;
   setTimeout(()=>{const x=L().find(z=>z.id==id);if(!x||(x.sos&&x.sos.length)||x.sosAct)return;/* viene del Histórico SOS: ya tiene su SOS */
    try{if(typeof abrirSegOT=="function")abrirSegOT(id)}catch(_){}
    setTimeout(()=>{window.otAbreActuacion(id);try{msg("OT guardada · Actuación abierta con sus datos: completa lo que falte y pulsa ✅ ACEPTAR Y ANALIZAR")}catch(_){}},350)},250)}}catch(e){console.warn("ot→sos",e)}
  return r};guardar.__otSos=1;window.guardar=guardar;return true}
if(!engancha()){let k=0;const t=setInterval(()=>{if(engancha()||++k>40)clearInterval(t)},250)}

/* ---------- 2 · caja «📋 Datos de la OT» ---------- */
function datos(o){const al=listaAl(($i("sr_t")||{}).value);const foto=!!document.querySelector("#sheetc label.srfoto.srfok");
 const sint=String(($i("sr_ob")||{}).value||"").replace(/[·\s]+/g," ").trim();
 return {o,al,foto,sint,pos:String(($i("sr_p")||{}).value||"").trim()}}
function filas(D){const o=D.o,F=[];
 F.push(D.pos?["ok","Posición",`PBB ${D.pos}`]:["mal","Posición","Falta la PBB","pos"]);
 F.push(/\d{3}$/.test(String(o.orden||""))?["ok","Nº de orden CGA",String(o.orden)]:["mal","Nº de orden CGA","Falta: ponlo en «Editar OT» de la ficha"]);
 F.push((o.equipos||[]).length?["ok","Equipo",(o.equipos||[]).join(", ")]:["mal","Equipo","Falta: ponlo en «Editar OT»"]);
 const pal=D.sint.split(" ").filter(w=>w.length>1).length;
 /* v1315: el síntoma es complemento (opcional): nunca cuenta como fallo */
 F.push(!D.sint?["info","Síntoma en campo","Opcional: ayuda al análisis (qué hace o deja de hacer la pasarela)","sintoma"]:pal<4?["info","Síntoma en campo","Opcional: más detalle ayuda (en qué movimiento falla, local o remoto)","sintoma"]:["ok","Síntoma en campo",D.sint.length>60?D.sint.slice(0,60)+"…":D.sint]);
 F.push(D.al.length?["ok","Alarmas de la Magelis",D.al.map(x=>x.c).join(" · ")]:D.foto?["ok","Alarmas de la Magelis","Se leen de la foto"]:["mal","Alarmas de la Magelis","Ni alarma ni foto: elige la alarma o haz la foto","alarma"]);
 if(!D.foto)F.push(["info","Foto de la Magelis",D.al.length?"Recomendada: confirma las alarmas y su estado":"Hazla si no sabes el número de la alarma","foto"]);
 F.push(o.hLle?["ok","Llegada",o.hLle]:["info","Llegada","Se anota al pulsar ✅ ACEPTAR Y ANALIZAR"]);
 return F}
function ir(c){if(c=="pos"){const p=$i("sr_p");if(p){p.scrollIntoView({block:"center",behavior:"smooth"});p.focus()}return}
 if(c=="sintoma"){const s=$i("sr_ob");if(s){const dt=s.closest("details");if(dt)dt.open=true;s.scrollIntoView({block:"center",behavior:"smooth"});try{s.focus();const n=s.value.length;s.setSelectionRange(n,n)}catch(_){}}return}
 if(c=="alarma"){if($i("rcs_q")&&typeof window.sosAlarmaLista=="function"){window.sosAlarmaLista();return}const q=$i("rcs_q")||$i("sr_a");if(q){q.scrollIntoView({block:"center",behavior:"smooth"});try{q.focus()}catch(_){}}return}/* v1313: lista sin teclado */
 if(c=="foto"){const f=$i("sr_f");if(f)f.click()}}
const BOT={pos:"Ir",sintoma:"✍️ Escribir",alarma:"🔔 Elegir",foto:"📷 Foto"};
let ULT="";
function pinta(){if(!enSOS()){ULT="";return}const o=ot();let b=$i("otdat");if(!o){if(b)b.remove();return}
 const D=datos(o),F=filas(D),mal=F.filter(f=>f[0]=="mal").length;
 const ag=REV.res&&REV.id==o.id?REV.res:null;
 const h=`<div class="otdh"><b>📋 Datos de la OT ${E(o.orden||"")} · PBB ${E(o.pos)}</b><span class="${mal?"otdn":"otdy"}">${mal?`Faltan ${mal}`:"✅ Listo para analizar"}</span></div>
 ${F.map(f=>`<div class="otdf otd-${f[0]}"><span class="otdi">${f[0]=="ok"?"✔":f[0]=="mal"?"⚠️":"💡"}</span><span class="otdt"><b>${E(f[1])}</b> · ${E(f[2])}</span>${f[3]?`<button type="button" class="otdb" data-ir="${f[3]}">${BOT[f[3]]}</button>`:""}</div>`).join("")}
 <div class="otdag">${REV.on&&REV.id==o.id?`<span class="otdw">💬 El agente está revisando los datos…</span>`:ag?(ag.err?`<span class="otdw">💬 El agente no ha podido revisar ahora (${E(ag.err)}).</span>`:ag.faltan.length?`<b>💬 El agente pregunta:</b>${ag.faltan.map(x=>`<div class="otdq">• ${E(x.pregunta)}${BOT[x.campo]?` <button type="button" class="otdb" data-ir="${x.campo}">${BOT[x.campo]}</button>`:""}</div>`).join("")}`:`<span class="otdy">💬 Agente: con estos datos se puede analizar.</span>`):""}</div>`;
 if(h===ULT&&b)return;ULT=h;
 if(!b){b=document.createElement("div");b.id="otdat";const hd=document.querySelector("#sheetc .sosrh");if(hd)hd.after(b);else{const c=$i("sheetc");if(!c)return;c.prepend(b)}}
 b.innerHTML=h}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#otdat .otdb");if(!b)return;e.preventDefault();e.stopPropagation();ir(b.dataset.ir)},true);

/* ---------- 3 · aviso del agente ---------- */
const REV={k:"",n:0,id:null,on:false,res:null,t:0};
let AC=null;const pita=()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!AC&&C)AC=new C();if(AC&&AC.state==="suspended")AC.resume();
 if(AC)[0,.2].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,AC.currentTime+t);
  g.gain.exponentialRampToValueAtTime(.3,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.15);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.17)})}catch(_){}
 try{navigator.vibrate&&navigator.vibrate([100,60,100])}catch(_){}};
async function revisa(){const o=ot();if(!o||!enSOS()||typeof sb=="undefined"||!sb.functions)return;
 if(!((typeof admin!="undefined"&&admin)||(typeof tecnico!="undefined"&&tecnico)))return;
 if(REV.id!==o.id){REV.id=o.id;REV.n=0;REV.k="";REV.res=null}
 const D=datos(o);const k=[D.pos,D.sint,D.al.map(x=>x.c).join(","),D.foto?1:0].join("|");
 if(k===REV.k||REV.on||REV.n>=4)return;REV.k=k;REV.n++;REV.on=true;pinta();
 try{const {data,error}=await sb.functions.invoke("agente-datos",{body:{datos:{pos:D.pos,equipos:(o.equipos||[]).join(", "),desc:o.desc||"",sint:D.sint,
   alarmas:D.al.map(x=>`${x.c} ${x.t}`),foto:D.foto,obs:o.obs||""}}});
  if(error)throw error;if(data&&data.error)throw new Error(data.detail||data.error);
  REV.res={faltan:Array.isArray(data&&data.faltan)?data.faltan:[]};if(REV.res.faltan.length&&enSOS())pita()}
 catch(e){REV.res={err:String(e&&e.message||e).slice(0,80)}}
 finally{REV.on=false;ULT="";pinta()}}
let tm=0;document.addEventListener("input",e=>{const t=e.target;if(!t||!["sr_ob","sr_t","sr_p"].includes(t.id)||!ot())return;clearTimeout(tm);tm=setTimeout(revisa,4000)},true);
let fk="";
setInterval(()=>{try{pinta();const f=document.querySelector("#sheetc label.srfoto.srfok")?1:0;const k=window.__sosOT+"|"+f;if(enSOS()&&ot()){if(fk&&k!==fk){clearTimeout(tm);tm=setTimeout(revisa,2500)}fk=k}else fk=""}catch(_){}},600);

const st=document.createElement("style");st.textContent=`
#otdat{margin:8px 0 10px;padding:10px 12px;border-radius:14px;border:1.5px solid rgba(59,130,246,.45);background:rgba(59,130,246,.08);font-size:13.5px;line-height:1.35}
#otdat .otdh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
#otdat .otdh b{font-size:14px;color:#3b82f6}
#otdat .otdn{color:#f97316;font-weight:800;white-space:nowrap}#otdat .otdy{color:#16a34a;font-weight:800}
#otdat .otdf{display:flex;align-items:center;gap:6px;padding:4px 0;border-top:1px solid rgba(127,127,127,.15)}
#otdat .otdi{flex:none;width:20px;text-align:center}#otdat .otdt{flex:1;min-width:0}
#otdat .otd-ok .otdi{color:#16a34a}#otdat .otd-mal .otdt{color:#f97316}#otdat .otd-info .otdt{opacity:.8}
#otdat .otdb{flex:none;width:auto!important;margin:0!important;padding:5px 10px!important;min-height:0!important;font-size:12.5px!important;font-weight:800;border-radius:999px!important;
 background:transparent!important;border:1.5px solid #f97316!important;color:#f97316!important;white-space:nowrap}
#otdat .otdag{margin-top:6px;padding-top:6px;border-top:1px dashed rgba(127,127,127,.35)}
#otdat .otdag:empty{display:none}#otdat .otdag>b{color:#7c3aed}#otdat .otdq{margin:4px 0 0 4px}#otdat .otdw{opacity:.75}
html.lt #otdat .otdh b{color:#1d4ed8}`;document.head.appendChild(st);
})();
