/* ===== v1245 (09/12/2026): TODAS LAS ALARMAS DE LA MAGELIS, SEPARADAS Y POR PRIORIDAD =====
   1. La lectura de las fotos de la Magelis (magelis-foto.js) ya no se queda con 3 alarmas activas: entran TODAS las de la
      tabla ALARMAS (activas y desactivadas). Las de componente de campo van a «Alarma registrada» y al análisis; las de
      OPERACIÓN (esperando autorización remota, máquina ON/OFF, conectada esperando…) se apartan como descartadas.
   2. Lo leído se guarda en la OT (magFilas; las descartadas también en alMagOpe) y la ficha las enseña en la columna de
      alarmas: las descartadas en gris, tachadas, con «⊘ operación · no interviene».
   3. Cada análisis IA (consulta-sos: Gemini y Claude, desde la Actuación y desde la Resolución IA de la OT) recibe la lista
      SEPARADA y la orden de empezar con «## Alarmas de la Magelis» (todas, una por línea, con su papel: ORIGEN probable,
      CONSECUENCIA de otra, independiente o DESCARTADA) y de dar la resolución final según la cadena causal y la prioridad. ===== */
(function(){"use strict";
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const OPE_RX=/m[aá]quina\s+(on|off|auto)|m[aá]quina\s+autorizad|esperando\s+autorizaci|conectada\s+esperando|autorizaci[oó]n\s+(remota|concedida|solicitada)|en\s+espera\s+de/i;
const esOpe=f=>{try{if(typeof window.magEvNormal=="function"&&window.magEvNormal(f))return true}catch(_){}return OPE_RX.test(String(f&&f.texto||f||""))};
const c3=c=>/^\d{1,3}$/.test(String(c||"").trim())?String(c).trim().padStart(3,"0"):String(c||"").trim();
const dedup=A=>{const M=new Map();(A||[]).forEach(f=>{if(!f||!f.cod)return;f.cod=c3(f.cod);const k=f.cod;const o=M.get(k);if(!o||(/^activ/i.test(f.estado)&&!/^activ/i.test(o.estado)))M.set(k,f)});return [...M.values()]};

/* ---------- 1 · lo leído en las fotos se guarda en la OT de la Actuación ---------- */
/* v1246: las alarmas de CAMPO leídas pasan también a las alarmas de la OT (alMag), aunque la foto se lea después de guardarla */
const txtCat=(c,t)=>{try{const a=(window.RCS_AL||[]).find(x=>x.c==c);return a?a.t:t}catch(_){return t}};
function alCampo(o){const T=Array.isArray(o.magFilas)?o.magFilas:[];if(!T.length)return false;
 const V=String(o.alMag||"").split(/\n+/).map(l=>l.trim()).filter(Boolean);const ya=new Set(V.map(l=>c3(l.split(" ")[0])));let cambia=false;
 T.filter(f=>!(f.cat=="operacion"||esOpe(f))).forEach(f=>{const c=c3(f.cod);if(!/^\d{3}$/.test(c)||ya.has(c))return;ya.add(c);V.push(`${c} ${txtCat(c,f.texto)}`);cambia=true});
 if(cambia){o.alMag=V.join("\n");if(!o.alCod)o.alCod=V[0].split(" ")[0]}return cambia}
let REP=false;function repara(){if(REP)return;let n=0;L().forEach(o=>{if(o&&o.estado!="cerrada"&&Array.isArray(o.magFilas)){o.magFilas.forEach(f=>f.cod=c3(f.cod));if(alCampo(o))n++}});
 if(L().length)REP=true;if(n){try{sv("pbb_inc",inc)}catch(e){}try{render()}catch(e){}}}
let ULT=null,ULTOT=null;
function guarda(){const F=window.__sosMagFilas,id=window.__sosOT;if(!F||!F.length||!id)return;if(F===ULT&&id===ULTOT)return;
 const o=L().find(x=>x.id==id);if(!o)return;ULT=F;ULTOT=id;
 const T=dedup([...(Array.isArray(o.magFilas)?o.magFilas:[]),...F]).slice(0,30);
 const ope=T.filter(f=>f.cat=="operacion"||esOpe(f)).map(f=>`${f.cod} ${f.texto}`.trim());
 o.magFilas=T;o.alMagOpe=ope.join("\n");alCampo(o);try{sv("pbb_inc",inc)}catch(e){}try{render()}catch(e){}}
setInterval(()=>{try{guarda();repara()}catch(e){console.warn("alarmas-segrega",e)}},1200);

/* ---------- 2 · ficha de la OT: las descartadas en la misma columna, en gris ---------- */
function engancha(){if(typeof card!="function"||card.__aseg)return false;const oc=card;
 card=function(i){let h=oc.apply(this,arguments);try{const O=String(i&&i.alMagOpe||"").split("\n").map(x=>x.trim()).filter(Boolean);if(!O.length)return h;
  const ya=new Set(String(i.alMag||"").split("\n").map(l=>(l.trim().split(" ")[0]||"")));
  const ch=O.filter(l=>!ya.has(l.split(" ")[0])).map(l=>{const c=l.split(" ")[0],t=l.slice(c.length).trim();return `<span class="otalc otope" title="Estado de operación de la PBB: no es avería de campo, no entra en el análisis"><b>${E(c)}</b> ${E(t)} <i>⊘ operación · no interviene</i></span>`}).join("");
  if(!ch)return h;
  const k=h.indexOf('<div class="otalm">');
  if(k>=0){const e=h.indexOf("</div>",k);h=h.slice(0,e)+ch+h.slice(e)}
  else{const b=`<div class="otalm"><span class="otalt">🔔 Magelis</span>${ch}</div>`;const k2=h.indexOf('<div class="mu">Inicio ');h=k2>=0?h.slice(0,k2)+b+h.slice(k2):h+b}}catch(e){}return h};
 card.__aseg=1;try{window.card=card}catch(_){}return true}
if(!engancha()){let j=0;const t=setInterval(()=>{if(engancha()||++j>40)clearInterval(t)},300)}

/* ---------- 3 · bloque para la IA ---------- */
function otDe(b){try{const P=String(b.pregunta||"")+" "+String(b.contexto||"").slice(0,3000);
 const m=/N[ºo]\s*de\s*orden(?:\s*CGA)?\s*:?\s*([0-9]{4,})/i.exec(P)||/\bOT\s*([0-9]{5,})\b/.exec(P);
 let o=m?L().find(x=>String(x.orden)==m[1]):null;if(o)return o;
 const id=window.__sosOT;return id?L().find(x=>x.id==id)||null:null}catch(_){return null}}
const linCat=t=>{const m=/^\s*(\d{1,3})\s+(.+)$/.exec(String(t||"").replace(/^Magelis:\s*/i,""));return m?{cod:m[1].padStart(3,"0"),texto:m[2].trim(),estado:"",cat:esOpe(m[2])?"operacion":"campo"}:null};
window.alarmasSegregadas=function(o){const A=[];
 (Array.isArray(o&&o.magFilas)?o.magFilas:[]).forEach(f=>A.push(f));
 (window.__sosMagFilas||[]).forEach(f=>A.push(f));
 [o&&o.alMag,o&&o.alMagOpe,(document.getElementById("sr_t")||{}).value].forEach(t=>String(t||"").split(/\n+/).forEach(l=>{const x=linCat(l);if(x)A.push(x)}));
 const T=dedup(A);const cat=f=>f.cat=="operacion"||esOpe(f)?"operacion":"campo";
 return {campo:T.filter(f=>cat(f)=="campo"),ope:T.filter(f=>cat(f)=="operacion")}};
function bloque(o){const S=window.alarmasSegregadas(o);if(!S.campo.length&&!S.ope.length)return "";
 const fl=f=>`- ${f.cod} ${f.texto}${f.estado?" · "+f.estado:""}${f.hora?" · "+f.hora:""}${f.fecha?" "+f.fecha:""}`;
 return `
[ALARMAS DE LA MAGELIS DE ESTA AVERÍA · TODAS LAS LEÍDAS (fotos) Y REGISTRADAS]
A ANALIZAR (componente de campo, cableado o equipo):
${S.campo.map(fl).join("\n")||"- (ninguna)"}
DESCARTADAS (estado de OPERACIÓN de la PBB, no hacen referencia a componente de campo):
${S.ope.map(fl).join("\n")||"- (ninguna)"}
INSTRUCCIONES OBLIGATORIAS SOBRE LAS ALARMAS:
1. Empieza la respuesta con el apartado «## Alarmas de la Magelis»: TODAS las alarmas de arriba, UNA POR LÍNEA, en columna: código · texto · estado · papel. Papel = «✅ ORIGEN probable», «↳ CONSECUENCIA de NNN», «✅ independiente» o «⛔ DESCARTADA (operación, no es componente de campo)».
2. Las descartadas no entran en el diagnóstico.
3. Con las demás, determina la CADENA CAUSAL: un mismo componente, cableado, borna, alimentación o protección averiada puede desencadenar varias alarmas; las de automatismo («Fallo Auto…») y las de tiempo de maniobra suelen ser consecuencia de un sensor, final de carrera, motor o alimentación del mismo movimiento. Ordénalas por PRIORIDAD: primero seguridad y finales de carrera, después fallos de motor/accionamiento y alimentación, y al final las consecuencias automáticas.
4. Da la resolución final sobre la alarma ORIGEN, ajustada al síntoma de campo descrito; di qué alarmas deberían desaparecer al reparar el origen y qué comprobar si alguna sigue activa después.`}
const of=window.fetch;if(of&&!of.__aseg){const f=function(u,init){try{const url=String(u&&u.url||u||"");
 if(/\/functions\/v1\/consulta-sos/.test(url)&&init&&typeof init.body=="string"){const b=JSON.parse(init.body);
  if(b&&typeof b.pregunta=="string"&&!b.pregunta.includes("[ALARMAS DE LA MAGELIS DE ESTA AVERÍA")){const t=bloque(otDe(b));if(t){b.pregunta+="\n"+t;init=Object.assign({},init,{body:JSON.stringify(b)})}}}}catch(e){}
 return of.apply(this,[u,init])};f.__aseg=1;window.fetch=f}

const st=document.createElement("style");st.textContent=`
html body #app .card.ot .otalm>.otalc.otope{opacity:.55;border-color:#78909c!important;color:var(--mu,#90a4ae)!important;text-decoration:line-through;text-decoration-thickness:1px}
html body #app .card.ot .otalm>.otalc.otope i{font-style:normal;font-size:11px;text-decoration:none;display:inline-block;margin-left:4px}`;document.head.appendChild(st);
})();
