/* ===== v523: «Análisis de la OT» tras el análisis con IA (16/11/2026) =====
   Cuando la OT ya tiene resultado del cotejo con IA («RECALCULAR IA», Gemini o Claude), el Análisis de la OT
   muestra EXCLUSIVAMENTE lo que la IA relaciona con la OT y oculta el resto:
   · Señales implicadas: solo las que cita la IA (por código de elemento, o por módulo + entrada/salida).
     Si la IA no cita ninguna, queda solo la más probable.
   · Módulos: solo los de esas señales.
   · Elementos de campo: solo los que nombra la IA (sensores, finales de carrera, borneros, mangueras).
   · Guía de campo: solo la avería más relacionada.
   · Arriba, «🤖 Actuación en campo cable a cable»: cada punto de medida de la IA con su bornero/borna, cable,
     puntas del polímetro, valor esperado y qué hacer si no lo da, y debajo el recorrido cable a cable de los
     elementos de ese punto según los planos cargados.
   Un enlace discreto «Ver todo» enseña lo oculto (y «Solo lo de la OT» lo vuelve a ocultar). ===== */
(function(){
"use strict";
if(typeof anaOT!="function"||typeof anaHTML!="function")return;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const TAG=/\+?([A-Z]{1,5}\d?-[A-Z]{1,3}\d+[A-Z]?(?:\.\d+)?)(?![A-Za-z0-9])/g;
const esMod=t=>/^[EP]-A\d+$/.test(t);
const esBor=t=>/^[A-Z]{1,4}-X\d/.test(t);
const esMang=t=>/^[A-Z]{1,4}-W\d/.test(t);
let todo=false;

/* ---------- resultado de la IA para una OT ---------- */
function iaDe(id){if(!id)return null;
 try{if(typeof window.pcIAOT=="function"){const o=window.pcIAOT(id);if(o)return o}}catch(e){}
 /* sin la caja de cotejo pintada: el último resultado guardado de esa OT */
 try{let best=null;const pre="pc_ia_"+id+"_";for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(!n||n.indexOf(pre)!==0)continue;
   try{const o=JSON.parse(localStorage.getItem(n));if(o&&(!best||(o.t||0)>(best.t||0)))best=o}catch(e){}}
  /* v962: actuación del análisis IA del SOS ACEPTADA para la OT (viaja con la OT a los demás móviles) */
  try{const i=(typeof inc!="undefined"&&Array.isArray(inc))?inc.find(x=>x.id==id):null,a=i&&i.iaAct;
   if(a&&a.ok&&a.sec){const s=a.sec,ef=(s.rep||s.diag||s.pri||[]).slice(0,6),t=Date.parse(a.t)||0;
    if(!best||t>(best.t||0))best={t,lector:"Análisis IA del SOS ("+(a.motor||"IA")+")",resumen:String((s.rep||s.pri||s.diag||[])[0]||"").slice(0,300),eficaz:ef,medir:[],pasos:(s.diag||ef).slice(0,8).map(x=>({accion:x})),comp:a.comp||[]}}}catch(e){}
  return best}catch(e){return null}}
/* v654: también los «pasos» del cotejo nuevo (acción, medida, bien/mal), donde la IA nombra los componentes y lo que les afecta */
function iaTexto(o){return [o.resumen,...(o.eficaz||[]),...(o.medir||[]).map(m=>[m.punto,m.roja,m.negra,m.esperado,m.si_no].join(" ")),
  ...(o.pasos||[]).map(p=>[p.accion,p.medida&&[p.medida.punto,p.medida.roja,p.medida.negra,p.medida.esperado].join(" "),p.bien,p.mal].filter(Boolean).join(" "))].filter(Boolean)/* «planos» no cuenta: solo lo que la IA aplica a la avería */.join(" \n ")}
function codigos(txt){const out=[];const T=String(txt||"").toUpperCase();let m;TAG.lastIndex=0;
 while((m=TAG.exec(T))){const c=m[1].replace(/'+$/,"");if(!out.includes(c))out.push(c)}
 /* fuera los pegados a otra palabra («E-A2E») si existe el corto */
 return out.filter(c=>!(/[A-Z]$/.test(c)&&out.includes(c.slice(0,-1))))}
const reE=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

/* ---------- filtro del análisis ---------- */
function sigTags(x){const s=new Set([...(x.tg||[])].map(t=>String(t).replace(/^\+/,"").replace(/'+$/,"")));
 const pts=((x.S&&x.S.p)||[]).map(q=>q.p).join(" ")+" "+((x.S&&x.S.t)||"");let m;TAG.lastIndex=0;const T=pts.toUpperCase();
 while((m=TAG.exec(T)))s.add(m[1].replace(/'+$/,""));return s}
function citaSenal(x,C,TX){const tg=sigTags(x);
 for(const c of C){if(esMod(c)||esBor(c)||esMang(c))continue;if(tg.has(c))return 3}
 if(C.includes(x.mod)&&x.S){const led=String(x.S.led||x.S.b||"").trim();
  if(led&&new RegExp(reE(x.mod)+"[^\\n;]{0,45}?(?<![\\d.])"+reE(led)+"(?![\\d])").test(TX))return 2}
 /* borneros y mangueras: los comparten muchas señales; solo deciden si no hay nada más concreto (ver filtra) */
 for(const c of C){if((esBor(c)||esMang(c))&&tg.has(c))return 1}
 return 0}
function filtra(i,r){const o=iaDe(i&&i.id);if(!o)return r;
 const TX=iaTexto(o).toUpperCase();const C=codigos(TX);
 const rel0=r.rel||[];let rel=rel0.map((x,ix)=>({x,c:citaSenal(x,C,TX),ix})).filter(z=>z.c>0);const fu=rel.some(z=>z.c>=2);rel=rel.filter(z=>!fu||z.c>=2).sort((a,b)=>b.c-a.c||a.ix-b.ix).map(z=>z.x);
 const sinCita=!rel.length;if(sinCita&&rel0.length)rel=[rel0[0]];
 const mods=[...new Set(rel.map(x=>x.mod))];
 /* elementos: solo los que nombra la IA; dispositivos primero, después borneros y mangueras */
 let el=C.filter(t=>!esMod(t)&&!/^E-Q30/.test(t));
 el=[...el.filter(t=>!esBor(t)&&!esMang(t)),...el.filter(esBor),...el.filter(esMang)];
 if(!el.length)el=(r.elem||[]).slice(0,4);
 const guia=(r.guia||[]).slice(0,1);
 return Object.assign({},r,{rel,mods,elem:el.slice(0,12),guia,
  _ia:{o,C,sinCita,oc:{s:Math.max(0,rel0.length-rel.length),e:Math.max(0,new Set([...(r.elem||[])].filter(t=>!el.includes(t))).size),g:Math.max(0,(r.guia||[]).length-guia.length)}}})}
(function(){const o=anaOT;window.anaOT=anaOT=function(i){const r=o.apply(this,arguments);if(!r||todo||window.ANA_IA_OFF)return r;try{return filtra(i,r)}catch(e){console.warn("ana-ia",e);return r}}})();
try{ANA_C={k:"",r:null}}catch(e){}

/* ---------- elementos de la señal elegida (analisis-canal) recortados a los de la IA ---------- */
try{if(typeof window.anaElemSig=="function"){const oe=window.anaElemSig;window.anaElemSig=function(x){const a=oe.apply(this,arguments);const K=window.ANA_IA_EL;
 if(!K||!K.length)return a;const f=a.filter(t=>K.includes(t));return f.length?f:K.slice(0,8)}}}catch(e){}

/* ---------- panel ---------- */
const enDatos=t=>{try{return (typeof elZona=="function"&&elZona(t))||(typeof elRutas=="function"&&elRutas(t).length)}catch(e){return false}};
function bornas(txt){const T=String(txt||"").toUpperCase();const out=[];
 const re=/\+?([A-Z]{1,4}\d?-X\d+[A-Z]?)\s*(?::|BORNA|BORNE|B\.)\s*([0-9]+(?:\.[0-9]+)?)(?![0-9A-Z])/g;let m;
 while((m=re.exec(T))){const v=m[1]+":"+m[2];if(!out.includes(v))out.push(v)}return out}
function pasoHTML(m,n){const txt=[m.punto,m.roja,m.negra].join(" ");const cs=codigos(txt).filter(t=>!esMod(t));
 const bs=bornas(txt);const cab=cs.filter(esMang),dis=cs.filter(t=>!esBor(t)&&!esMang(t)),bor=cs.filter(esBor);
 const fila=(k,v)=>v?`<span class="aik">${k}</span><span class="aiv">${v}</span>`:"";
 const rut=cs.filter(enDatos).slice(0,3);
 return `<div class="aip"><div class="aipt"><b>${n}.</b> ${esc(m.punto||"Punto de medida")}</div>
  <div class="aig">${fila("Elemento",dis.map(esc).join(" · "))}${fila("Bornero / borna",(bs.length?bs:bor).map(esc).join(" · "))}${fila("Cable / manguera",cab.map(esc).join(" · "))}
  ${fila(`Punta <b class="pcro">ROJA</b>`,esc(m.roja))}${fila("Punta <b>NEGRA</b>",esc(m.negra))}${fila("Debe marcar",`<b>${esc(m.esperado)}</b>`)}${fila("Si no",esc(m.si_no))}</div>
  ${rut.length&&typeof elHTML=="function"?`<details class="aird"><summary>🔗 Recorrido cable a cable (${rut.map(esc).join(", ")})</summary><div class="elus">${rut.map(t=>{try{return elHTML(t,true)}catch(e){return ""}}).join("")}</div></details>`:""}</div>`}
function iaHTML(R){const A=R._ia,o=A.o;const med=o.medir||[],ef=o.eficaz||[];
 const oc=A.oc,n=oc.s+oc.e+oc.g;
 return `<div class="aibox"><div class="ait">🤖 Actuación en campo cable a cable <span class="mu">· según ${esc(o.lector||"IA")}</span></div>
  ${o.resumen?`<div class="aires">🎯 ${esc(o.resumen)}</div>`:""}
  ${(o.pasos||[]).length&&window.pcPasosHTML?window.pcPasosHTML(o,"🛠️ Actuación en campo"):""}
  ${!(o.pasos||[]).length&&med.length?`<div class="anal">📏 Mediciones en campo, en orden</div>${med.map((m,k)=>pasoHTML(m,k+1)).join("")}`:""}
  ${!(o.pasos||[]).length&&ef.length?`<div class="anal">⭐ Pasos de la actuación</div><div class="gst">${ef.map((p,k)=>`<label class="gpaso"><input type="checkbox"><span><b>${k+1}.</b> ${esc(p)}</span></label>`).join("")}</div>`:""}
  <div class="aiof">${A.sinCita?"La IA no cita una señal del PLC: se deja la más probable. ":""}${n?`Oculto lo que no implica a esta OT (${[oc.s&&oc.s+" señal(es)",oc.e&&oc.e+" elemento(s)",oc.g&&oc.g+" avería(s) de la guía"].filter(Boolean).join(", ")}). `:""}<a href="#" onclick="event.preventDefault();event.stopPropagation();anaIATodo(true)">Ver todo</a></div></div>`}
(function(){const o=anaHTML;window.anaHTML=anaHTML=function(i,R,dentro){
 if(todo){let h=o.apply(this,arguments);if(i&&iaDe(i.id))h=h.replace(/(<details class="anap"[^>]*>\s*<summary>[\s\S]*?<\/summary>)/,`$1<div class="aiof">Se ve todo el análisis general. <a href="#" onclick="event.preventDefault();event.stopPropagation();anaIATodo(false)">Solo lo de la OT (IA)</a></div>`);return h}
 if(!R||!R._ia)return o.apply(this,arguments);
 window.ANA_IA_EL=R.elem.slice();let h;try{h=o(i,R,dentro)}finally{window.ANA_IA_EL=null}
 const box=iaHTML(R);
 if(/<details class="anap"/.test(h))h=h.replace(/(<details class="anap"[^>]*>\s*<summary>[\s\S]*?<\/summary>)/,`$1${box}`);
 else h=`<details class="anap" open><summary><b>🎯 Análisis de la OT</b></summary>${box}</details>`+h;
 return h}})();

/* ---------- repintado al llegar la IA o al cambiar «Ver todo» ---------- */
function repinta(){try{ANA_C={k:"",r:null}}catch(e){}setTimeout(()=>{try{filtraGuia()}catch(e){}},60);
 try{if(document.querySelector(".insov")&&typeof gPintaIns=="function"){gPintaIns();return}}catch(e){}
 try{if(typeof view!="undefined"&&view=="tec"&&typeof render=="function"){const y=window.scrollY;const a=document.getElementById("anag");if(a)a.remove();render();requestAnimationFrame(()=>window.scrollTo(0,y))}}catch(e){}}
window.anaIATodo=function(v){todo=!!v;repinta()};
window.addEventListener("pc-ia",()=>{todo=false;repinta()});

/* ===== v524: lo mismo en TODA la guía de la OT y en la inspección cable a cable =====
   Con resultado de la IA para la OT:
   · Casos de la guía (grupos y cajas sueltas): solo los que nombran un elemento, bornero, manguera o señal
     (módulo + entrada) de la IA, más la avería más relacionada. Un grupo sin casos implicados se oculta entero.
   · «Comprobaciones por sistema»: solo los sistemas que nombran lo de la IA.
   · Inspección cable a cable: solo los módulos del PLC de las señales implicadas.
   Se mantienen siempre: Seguridad, cotejo entre planos, Actuación más eficaz, Análisis de la OT, Cotejar PLC,
   Inspección, Mapa de alimentaciones, Componentes y Cierre.
   Aviso arriba de la guía con «Ver todo» / «Solo lo de la OT». ===== */
function claveIA(){try{if(typeof gOT=="undefined"||!gOT||typeof inc=="undefined")return null;const i=inc.find(x=>x.id==gOT);if(!i)return null;
 /* v661: también filtra si el cotejo de esta OT está elegido aunque la IA haya fallado («Load failed»): entonces con los
    «Posibles componentes afectados» de la primera actuación (los que se ven en pantalla) */
 let o=iaDe(i.id);const sel=typeof window.pcSelOT=="function"?window.pcSelOT(i.id):0;
 /* v1220: sin IA ni cotejo, la guía se filtra igual con la DESCRIPCIÓN de la OT (títulos de caja + análisis de la guía) */
 if(!o&&!sel){const was=todo;todo=false;let R=null;try{R=anaOT(i)}catch(e){R=null}finally{todo=was}R=R||{rel:[],guia:[],tipo:i.tipo||"PAS"};
  let A=null;try{A=anaTerminos(i)}catch(e){}
  return {i,R,res:[],keys:new Set((R.guia||[]).map(g=>(R.tipo||"PAS")+g.si)),o:{lector:"descripción de la OT"},base:true,A,al:alarmaRx(i)}}
 o=o||{lector:"componentes afectados"};
 let afe=[];try{afe=[...document.querySelectorAll("#gcomp .cmpid")].map(x=>String(x.textContent||"").trim().toUpperCase().replace(/[\u2010-\u2015\u2212]/g,"-")).filter(Boolean)}catch(e){}const was=todo;todo=false;let R=null;try{R=anaOT(i)}catch(e){R=null}finally{todo=was}
 /* v657: OT sin códigos ni alarmas (p. ej. «Cámara rcs»): el análisis general no sale, pero la guía se filtra igual con los
    componentes que nombra la IA en el cotejo (antes no se filtraba nada) */
 /* v660: además de lo guardado, lo que se ve en la caja del cotejo (por si la respuesta trae los pasos en otro formato) */
 let vis="";try{const g=document.getElementById("gpcot");if(g){/* v662: sin clonar la caja (con sus fotos) en cada pasada: se lee el texto saltando desplegables, botones y notas */
  const w=document.createTreeWalker(g,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return p&&p.closest("details:not(#gpcot),button,.pcdoc,.pcpl,.mu")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
  const a=[];while(w.nextNode())a.push(w.currentNode.nodeValue);vis=a.join(" ")}}catch(e){}
 const C0=[...new Set([...(R&&R._ia?R._ia.C:[]),...codigos((iaTexto(o)+" \n "+vis).toUpperCase()),...afe])];if(!R||!R._ia)R={rel:[],guia:[],tipo:i.tipo||"PAS"};
 const cod=C0.filter(t=>!esMod(t)&&!/^E-Q30/.test(t));
 /* fuertes: dispositivos de campo, bornas concretas y señales (módulo + entrada); los borneros y mangueras sueltos
    (p. ej. E-X1 de 0 V) salen en casi toda la guía y solo cuentan si la IA no nombra nada más concreto */
 const re=t=>new RegExp("(^|[^A-Z0-9-])\\+?"+reE(t)+"(?![0-9A-Z.])");
 let dis=cod.filter(t=>!esBor(t)&&!esMang(t));
 /* v659: los mandos del pupitre (selector CP-S16, pulsadores, setas, display CP-A1…) los cita la IA para MANIOBRAR («selector en 0»,
    «ver la alarma en el display»), no porque estén averiados; salen en casi todos los casos de la guía (Antiatrapamiento, Sirena…).
    Solo cuentan si la OT habla del pupitre o si la IA no nombra nada más. */
 const OPER=/^CP-[A-Z]{1,2}\d/;const otT=String([i.desc,i.def,__oc(i.obs)].filter(Boolean).join(" ")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 if(!/pupitre|selector|pulsador|\bseta|display|magelis|pantalla|joystick|mando/.test(otT))dis=dis.filter(t=>!OPER.test(t)); /* v660: siempre fuera, aunque no quede otro */
 const res=dis.map(t=>{const r=re(t);r.lab=t;return r});
 bornas(iaTexto(o)).forEach(b=>{const [x,n]=b.split(":");res.push(Object.assign(new RegExp("(^|[^A-Z0-9-])\\+?"+reE(x)+"\\s*(?::|BORNA|BORNE)\\s*"+reE(n)+"(?![0-9])"),{lab:b}))});
 (R.rel||[]).forEach(x=>{const led=String(x.S&&(x.S.led||x.S.b)||"").trim();if(led)res.push(Object.assign(new RegExp(reE(x.mod)+"[^\\n;]{0,45}?(?<![\\d.])"+reE(led)+"(?![\\d])"),{lab:x.mod+" "+led}))});
 if(!res.length)cod.filter(t=>dis.includes(t)||!OPER.test(t)).forEach(t=>res.push(Object.assign(re(t),{lab:t})));
 const keys=new Set((R.guia||[]).map(g=>(R.tipo||"PAS")+g.si));let A=null;try{A=anaTerminos(i)}catch(e){}return {i,R,res,keys,o,A,al:alarmaRx(i)}}catch(e){return null}}
/* v654: con el cotejo de la IA solo quedan fijas la primera actuación (SEG), Componentes (CMP) y Cierre (CIE).
   Cotejar PLC e Inspección cable a cable solo si la avería pasa por señales del PLC; Mapa de alimentaciones solo si nombra lo de la IA. */
const FIJAS=/^(SEG|CMP|CIE)$/;
const plcOK=K=>!!(K.R&&K.R.rel&&K.R.rel.length);
const fija=(d,K)=>{const k=d.dataset.k||"";if(FIJAS.test(k))return true;if(k=="COT"||k=="INS")return plcOK(K);if(k=="SIS")return true;return null};
/* v658: un caso solo se queda si nombra un componente de la IA en su texto propio (no en los nombres que añade la app ni en
   «Elementos y referencias»). Los códigos que salen en casi toda la guía (display CP-A1, 0 V, protecciones comunes…) no deciden
   solos si hay otros más concretos. Cada caso que se queda lleva la etiqueta «🔎 por …» con el código que lo ha traído. */
/* v662: sin clonar (antes cada pasada clonaba ~90 cajas dos veces y el tacto iba a tirones); las etiquetas 🔎 se quitan antes de leer */
const txt=el=>{const m=TXC.get(el);if(m!==undefined)return m;const t=(el.textContent||"").toUpperCase();TXC.set(el,t);return t};let TXC=new WeakMap();
const porDe=(el,K)=>{const t=txt(el);return (K.resU||K.res).filter(r=>r.test(t))};
const toca=(el,K)=>porDe(el,K).length>0;
function depura(K,cands){if(K.resU)return;const n=cands.length;if(!n){K.resU=K.res;return}
 const tx=cands.map(txt);const f=K.res.map(r=>tx.filter(t=>r.test(t)).length);K.freq=new Map(K.res.map((r,k)=>[r,f[k]]));
 const lim=Math.max(3,Math.ceil(n*0.10));const U=K.res.filter((r,k)=>f[k]<=lim);K.resU=U.length?U:K.res}
function marca(d,K){if(d.querySelector(":scope>summary .aipor"))return;const p=porDe(d,K).map(r=>r.lab).filter(Boolean);if(!p.length)return;
 const sm=d.querySelector(":scope>summary");if(sm)sm.insertAdjacentHTML("beforeend",` <span class="aipor" title="Se muestra porque la IA nombra este componente">🔎 ${[...new Set(p)].slice(0,3).map(esc).join(", ")}</span>`)}
/* v1220: el TÍTULO de la caja habla de lo que describe la OT (p. ej. «cámara» → «Cámaras RCS»; «no sube» → «No sube / no baja») */
const titRel=(d,K)=>{if(!K.A||typeof anaPunt!="function")return false;const b=d.querySelector(":scope>summary>b")||d.querySelector(":scope>summary");if(!b)return false;
 const t=String(b.textContent||"").replace(/\(\d+\/\d+\)|\(\d+\)/g," ");try{return anaPunt(t,K.A)>=1.5}catch(e){return false}};
const EMO_IA=/^[\s\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]+/u;
/* ===== v1231: LA ALARMA MANDA. Las alarmas numeradas de la OT (ficha, aviso, SOS y FOTO DE LA MAGELIS leída con IA) son la
   prueba de lo que ha fallado: según el Manual RCS cada alarma pertenece a un sistema, y la guía solo enseña las cajas de ese
   sistema (más las fijas). Ej.: 068 «Fallo Auto: Brazo no contacta» y 067 / 052 → brazo autonivelador: ni suelo basculante,
   ni climatización, ni medidas analógicas. Sin alarmas, la guía sigue filtrando por la descripción y la IA. ===== */
const nrmA=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const RX_GRUPO={aut:"autonivel|brazo",fc:"finales? de carrera|\\bfc\\b|limite|seguridad pisad|freno",eme:"emergencia|seta",
 seg:"seguridad|bumper|borde|antiatrap|zapata|rearme|radar",ant:"antiatrap",bal:"bumper",zap:"zapata",
 ten:"tension|alimentaci|proteccion|\\bsai\\b|acometida|24 ?vdc|monofasica",var:"traslaci|variador|freno|rueda",
 ana:"analogic|altura|ultrasonido|inclinaci",plc:"plc|comunicaci|e-v1|switch",bro:"barrera",sir:"sirena|flash|senaliz",
 equ:"equipos|a\\/a|400|carro|cbth",col:"radar|\\bala\\b|anticolis|laser",lim:"limite",joy:"pupitre|joystick|mando|hombre muerto",
 con:"contactor|rele|tension|alimentaci"};
const RX_TEXTO=[[/brazo|autonivel/,"autonivel|brazo"],[/capota|dosel/,"capota|dosel"],[/porton/,"porton"],[/suelo/,"suelo"],
 [/giro de cabina|cabina/,"cabina"],[/traslac|rueda/,"traslaci|rueda"],[/elevac|hidraul|subir|bajar/,"hidraul|elevaci|no sube"],
 [/extens|retrac|tunel/,"extensi|retracci|tunel"],[/rotonda/,"rotonda"],[/zapata/,"zapata"],[/bumper/,"bumper"],
 [/antiatrap/,"antiatrap"],[/radar|\bala\b|laser/,"radar|\\bala\\b|laser"],[/sirena|flash/,"sirena|flash"],[/luz|ilumin|foco/,"ilumin|foco|luz"]];
function alarmasOT(i){const C=new Set();const add=c=>{c=String(c||"").trim();if(/^\d{1,3}$/.test(c))C.add(c.padStart(3,"0"))};
 [].concat(i.alCod||[]).forEach(add);
 String(i.alMag||"").split(/\n|·|\|/).forEach(l=>{const m=/^\s*(\d{1,3})\b/.exec(l);if(m)add(m[1])});
 if(i.sosAct){[].concat(i.sosAct.al||[]).forEach(add);const mg=/magelis\s*:([^\n]*)/i.exec(i.sosAct.ob||"");if(mg)mg[1].split("·").forEach(l=>{const m=/^\s*(\d{1,3})\s+\D/.exec(l);if(m)add(m[1])})}
 const m0=/^\s*(\d{3})\s+[A-Za-zÁÉÍÓÚ]/.exec(i.desc||"");if(m0)add(m0[1]);
 return [...C]}
function alarmaRx(i){try{const L=alarmasOT(i);if(!L.length)return null;const CAT=window.RCS_AL||[];const P=new Set();const usadas=[];
 L.forEach(c=>{const a=CAT.find(x=>x.c==c);if(!a)return;const t=nrmA(a.t);let dio=false;
  RX_TEXTO.forEach(([re,px])=>{if(re.test(t)){P.add(px);dio=true}});
  if(!dio&&RX_GRUPO[a.g]){P.add(RX_GRUPO[a.g]);dio=true}
  if(dio)usadas.push(c+" "+a.t)});
 if(!P.size)return null;return {rx:new RegExp([...P].join("|"),"i"),usadas}}catch(e){return null}}
window.guiaAlarmaRx=alarmaRx;
const titCaja=d=>{const b=d.querySelector(":scope>summary>b")||d.querySelector(":scope>summary");let t=b?b.textContent:"";
 const g=d.closest("details.ggrp");if(g&&g!==d)t+=" "+String(g.dataset.g||"").split("|").pop();return nrmA(t.replace(EMO_IA,""))};
function filtraGuia(){if(typeof view=="undefined"||view!="tec")return;const app=document.getElementById("app");if(!app)return;
 let K=todo?null:claveIA();if(K&&!K.base&&!K.res.length){K=null;const a0=document.getElementById("aiguia");if(a0)a0.remove()} /* v655: la IA no nombra ningún componente → no se oculta nada (antes la guía quedaba vacía) */
 /* v662: si ya está aplicado este mismo filtro a estas mismas cajas, no se repite (se llamaba en cada repintado y en cada cambio) */
 const sig=K?[gOT,K.base?"base:"+[K.i.desc,K.i.def].join("¦"):"",K.al?"al:"+K.al.usadas.join(","):"",(K.resU||K.res).map(r=>r.lab).join(","),K.res.map(r=>r.lab).join(",")].join("|"):(todo?"todo":"");
 const cands=[...app.querySelectorAll(":scope > details.gd, :scope > details.ggrp, :scope > details.ggrp details.gd, details.sisd")];
 if(sig&&cands.length&&cands.every(d=>d.__ai===sig)&&document.getElementById("aiguia"))return;
 app.querySelectorAll(".aiox").forEach(e=>e.classList.remove("aiox"));
 app.querySelectorAll(".aipor").forEach(e=>e.remove());TXC=new WeakMap();
 let av=document.getElementById("aiguia");
 if(!K&&!todo){if(av)av.remove();cands.forEach(d=>d.__ai="");return}
 if(K){let oc=0;
  depura(K,[...app.querySelectorAll(":scope > details.gd, :scope > details.ggrp details.gd, details.sisd")].filter(d=>fija(d,K)===null&&!d.classList.contains("gef")&&d.id!="gpcot"&&d.id!="anag"));
  /* v1220: un caso se queda si es de la avería (análisis de la guía), si su título habla de lo descrito en la OT, o si la IA
     nombra un componente suyo que sale en muy pocas cajas; un código que sale en muchas cajas (switch E-V1, protecciones…)
     ya no trae por sí solo cajas ajenas (medidas analógicas, climatización…) */
  const caso=d=>{const k=d.dataset.k||"";const f=fija(d,K);if(f!==null)return f;if(d.classList.contains("gef")||d.id=="gpcot"||d.id=="anag")return true;
   /* v1230: palabras que suenan igual pero son otro sistema. «Autonivelación» es el BRAZO autonivelador (alarmas 06x «Fallo Auto»);
      el «Suelo basculante · nivelación automática» es el suelo de la cabina: no sale salvo que la OT hable del suelo */
   {const tt=((d.querySelector(":scope>summary>b")||d.querySelector(":scope>summary")||{}).textContent||"").replace(EMO_IA,"").trim();
    const ot=[K.i.desc,K.i.def,K.i.com,__oc(K.i.obs),K.i.alMag,[].concat(K.i.alCod||[]).join(" ")].filter(Boolean).join(" ").toLowerCase();
    if(/^suelo basculante/i.test(tt)&&/auto\s*nivel|autonivel|brazo|fallo auto/.test(ot)&&!/suelo|bascul/.test(ot))return false}
   if(K.al)return K.al.rx.test(titCaja(d)); /* v1231: con alarmas, manda el sistema de la alarma */
   if(K.keys.has(k))return true;
   /* v1222: el «Mapa de alimentaciones» (consulta) solo sale si la OT habla de tensión, alimentación o protecciones */
   if(/Mapa de alimentaciones/i.test((d.querySelector(":scope>summary")||{}).textContent||""))return /tensi[oó]n|alimentaci|protecci|magnetot|diferencial|disyunt|fusible|\bsai\b|\b(400|230|24|48)\s?v|sin luz|apagad|sin corriente|salta|cortocirc/i.test([K.i.desc,K.i.def,K.i.com,K.i.obs,K.i.alMag,K.i.alCod].filter(Boolean).join(" "));
   const tr=titRel(d,K);if(K.base)return tr;
   const hits=porDe(d,K);if(!hits.length)return false;const v=tr||hits.some(r=>(K.freq&&K.freq.has(r)?K.freq.get(r):0)<=2);if(v)marca(d,K);return v};
  /* sin IA: si nada de la guía se relaciona con la descripción, no se oculta nada */
  if(K.base&&!K.al&&![...app.querySelectorAll(":scope > details.gd, :scope > details.ggrp details.gd")].some(d=>{const k=d.dataset.k||"";return fija(d,K)===null&&!d.classList.contains("gef")&&(K.keys.has(k)||titRel(d,K))})){
   cands.forEach(d=>d.__ai="");if(av)av.remove();return}
  /* cajas sueltas de avería */
  [...app.children].forEach(c=>{if(c.matches("details.gd")&&!caso(c)){c.classList.add("aiox");oc++}});
  /* grupos de casos */
  app.querySelectorAll(":scope > details.ggrp").forEach(g=>{const cs=[...g.querySelectorAll("details.gd")];let vis=0;
   cs.forEach(d=>{if(caso(d))vis++;else{d.classList.add("aiox");oc++}});if(!vis&&(cs.length||!toca(g,K)))g.classList.add("aiox")});
  /* comprobaciones por sistema */
  const sis=app.querySelector('details.gd[data-k="SIS"]');if(sis){const ds=[...sis.querySelectorAll("details.sisd")];let v=0;
   if(K.al){ds.forEach(d=>{if(!K.al.rx.test(titCaja(d))){d.classList.add("aiox");oc++}})}
   else if(K.base){const ok=ds.filter(d=>titRel(d,K));if(ok.length)ds.forEach(d=>{if(!ok.includes(d)){d.classList.add("aiox");oc++}})}
   else{ds.forEach(d=>{if(toca(d,K)){v++;marca(d,K)}else{d.classList.add("aiox");oc++}});if(ds.length&&!v)sis.classList.add("aiox")}}
  K.oc=oc;cands.forEach(d=>d.__ai=sig)}
 const cab=[...app.querySelectorAll(":scope > .card")].find(x=>/Guía de campo/.test((x.querySelector("h3")||{}).textContent||""));if(!cab)return;
 if(!av){av=document.createElement("div");av.id="aiguia";av.className="aiof aigv"}
 /* v1094: la caja azul de la IA va SIEMPRE lo primero de la guía, justo después de la cabecera de la app (01/12/2026) */
 if(app.firstElementChild!==av)app.insertAdjacentElement("afterbegin",av);
 const h=todo?`Se ve toda la guía. <a href="#" onclick="event.preventDefault();anaIATodo(false)">Solo lo de la OT (IA)</a>`:
  (K.al?`🎯 Guía filtrada por las ALARMAS de la OT (Manual RCS): ${K.al.usadas.slice(0,3).map(x=>x.replace(/</g,"&lt;")).join(" · ")}`:K.base?`🎯 Guía filtrada con la descripción de la OT`:K.o.lector=="componentes afectados"?`🔩 Guía filtrada con los posibles componentes afectados (sin resultado de la IA)`:`🤖 Guía filtrada con la IA (${esc(K.o.lector||"IA")})`)+`: solo lo de la OT${K.oc?` · ${K.oc} apartado(s) ocultos`:""}. <a href="#" onclick="event.preventDefault();anaIATodo(true)">Ver todo</a>`+
  (K.base?"":`<div style="font-size:11.5px;margin-top:3px;opacity:.85">Componentes que filtran: ${[...new Set((K.resU||K.res).map(r=>r.lab).filter(Boolean))].map(esc).join(", ")||"—"}</div>`);
 if(av.innerHTML!==h)av.innerHTML=h}
let tg=0;const app0=document.getElementById("app");
if(app0)new MutationObserver(()=>{if(tg)return;tg=setTimeout(()=>{tg=0;try{filtraGuia()}catch(e){console.warn("ana-ia guía",e)}},120)}).observe(app0,{childList:true});
if(typeof vTec=="function"){const ov=vTec;window.vTec=vTec=function(){const r=ov.apply(this,arguments);try{filtraGuia()}catch(e){}return r}}
window.addEventListener("pc-ia",()=>setTimeout(filtraGuia,50));
/* «Señales relacionadas con la OT» de la inspección: solo las que deja la IA */
if(typeof window.otRelSig=="function"){const os=window.otRelSig;window.otRelSig=function(i){const A=os.apply(this,arguments);try{if(todo||!i||!iaDe(i.id)||(window.insCons&&window.insCons(i.id)))return A;/* v525: consultada → todas las señales */
 const R=anaOT(i);if(!R||!R._ia||!R.rel.length)return A;return {gr:["Según la IA"],rel:R.rel.map(x=>({mod:x.mod,S:x.S})),txt:(A&&A.txt)||i.desc||""}}catch(e){return A}}}
/* inspección cable a cable: solo los módulos implicados */
if(typeof gInsHTML=="function"){const oi=gInsHTML;window.gInsHTML=gInsHTML=function(){let h=oi.apply(this,arguments);try{if(todo)return h;
 const i=inc.find(x=>x.id==gOT);if(i&&window.insCons&&window.insCons(i.id))return h;/* v525: consultada → todos los módulos */const R=i&&anaOT(i);if(!R||!R._ia||!R.mods.length)return h;
 h=h.replace(/<button class="([^"]*)"( onclick="gISel\('([^']+)'\)")/g,(m,c,on,k)=>R.mods.includes(k)||k==gIMod?m:`<button class="${c} aiox"${on}`)}catch(e){}return h}}
const st2=document.createElement("style");st2.textContent=`.aipor{display:inline-block;font-size:11px;font-weight:700;color:#1565c0;background:#1565c014;border-radius:6px;padding:1px 6px;margin-left:4px;vertical-align:middle}.aiox{display:none!important}.aigv{margin:0 0 10px;padding:7px 10px;border:1.5px solid #1565c0;border-radius:8px;background:color-mix(in srgb,#1565c0 7%,transparent);opacity:1;font-size:12.5px}`;document.head.appendChild(st2);

const st=document.createElement("style");st.textContent=`
.aibox{margin:8px 0 10px;padding:8px 10px;border:2px solid #1565c0;border-radius:10px;background:color-mix(in srgb,#1565c0 6%,transparent)}
.ait{font-weight:800;font-size:14px}.ait .mu{font-weight:400;font-size:12px}
.aires{margin:6px 0;font-size:13px;line-height:1.4}
.aip{margin:6px 0;padding:7px 9px;border-left:4px solid #f0a020;border-radius:6px;background:color-mix(in srgb,#f0a020 9%,var(--card));font-size:13px}
.aipt{font-weight:700;margin-bottom:4px;line-height:1.35}
.aig{display:grid;grid-template-columns:max-content 1fr;gap:3px 10px;align-items:baseline}
.aik{font-size:11.5px;opacity:.75;white-space:nowrap}.aiv{overflow-wrap:anywhere;font-family:inherit}
.aird{margin-top:6px}.aird>summary{cursor:pointer;font-size:12px;font-weight:700;color:#1565c0}html:not(.lt) .aird>summary{color:#64b5f6}
.aiof{margin-top:8px;font-size:11.5px;opacity:.8}.aiof a{color:#ef6c00;font-weight:700}`;document.head.appendChild(st);
})();
/* v1230: el análisis de la OT (y con él la Actuación más eficaz) no propone el «Suelo basculante» en una OT de AUTONIVELACIÓN
   (brazo autonivelador, alarmas 06x «Fallo Auto»), salvo que la OT hable del suelo */
(function(){try{if(typeof anaOT!="function")return;const oA=anaOT;anaOT=function(i){const R=oA.apply(this,arguments);try{
 const ot=[i&&i.desc,i&&i.def,i&&i.com,i&&__oc(i.obs),i&&i.alMag,[].concat((i&&i.alCod)||[]).join(" ")].filter(Boolean).join(" ").toLowerCase();
 if(R&&Array.isArray(R.guia)&&/auto\s*nivel|autonivel|brazo|fallo auto/.test(ot)&&!/suelo|bascul/.test(ot))R.guia=R.guia.filter(g=>!/^suelo basculante/i.test(String(g.t||"")))}catch(e){}
 try{const al=R&&Array.isArray(R.guia)&&i&&window.guiaAlarmaRx?window.guiaAlarmaRx(i):null;const nz=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  if(al){const f=R.guia.filter(g=>al.rx.test(nz(g.t)));if(f.length)R.guia=f}}catch(e){}return R};window.anaOT=anaOT}catch(e){}})();

