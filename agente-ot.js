/* ===== v1223 (08/12/2026): EL AGENTE TRABAJA SOBRE LA OT =====
   1) LO QUE DICE EL AGENTE VUELVE A LA OT CON UN TOQUE: bajo cada respuesta del agente de una OT,
      «📋 A Actuación guiada» (apartados 1 Actuación inmediata y 2 Mediciones en campo) y
      «📝 A Observaciones» (pregunta qué se encontró / qué se hizo, con lo de «3. Hechos de campo» ya escrito).
   2) ESTADO DEL DIAGNÓSTICO DE LA OT (i.agDiag, se guarda en la OT y se sincroniza): medidas del técnico, bornas comprobadas OK,
      fallo localizado, hipótesis vigentes y descartadas, último paso propuesto y prueba funcional. Sale arriba del chat al
      abrir la OT (aunque sea horas después o en otro turno), viaja al agente en cada pregunta y el croquis pinta en verde
      las bornas ya comprobadas.
   4) SUPERVISOR DE CIERRE: al pulsar «Cerrar OT» revisa puentes (no deja cerrar con puentes sin marcar «Puentes retirados»),
      horas coherentes, prueba funcional confirmada y que Actuación/Observaciones digan qué se encontró y qué se hizo. ===== */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const otDe=id=>{try{return (typeof inc!="undefined"?inc:[]).find(x=>x.id==id)||null}catch(e){return null}};
const guarda=()=>{try{sv("pbb_inc",inc)}catch(e){}};
const hm=t=>{try{return new Date(t).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}catch(e){return ""}};
const dm=t=>{try{return new Date(t).toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit"})}catch(e){return ""}};
const nrm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const est=i=>{if(!i.agDiag||typeof i.agDiag!="object")i.agDiag={};const s=i.agDiag;s.med=s.med||[];s.ok=s.ok||[];s.hip=s.hip||[];s.desc=s.desc||[];return s};

/* ---------- apartados de una respuesta («## 1. Actuación inmediata» …) ---------- */
function apartados(text){const out={};let cur=null;
 String(text||"").replace(/\r/g,"").split("\n").forEach(l=>{const m=/^\s*#{1,4}\s*(?:\d+[.)]\s*)?(.+?)\s*:?\s*$/.exec(l);
  if(m){cur=nrm(m[1]);out[cur]=[];return}if(cur)out[cur].push(l)});
 const get=re=>{const k=Object.keys(out).find(x=>re.test(x));return k?out[k].join("\n").replace(/\[(CROQUIS|DIFICIL)\][\s\S]*?\[\/\1\]/gi,"").trim():""};
 return {act:get(/^actuacion/),med:get(/^medicion/),hechos:get(/^hechos de campo/),hip:get(/^hipotesis/),pend:get(/^comprobaciones pendientes/)}}
const limpia=t=>String(t||"").split("\n").map(l=>l.replace(/^\s*[•*-]\s+/,"• ").replace(/\*\*(.+?)\*\*/g,"$1").trimEnd()).filter(l=>l.trim()&&l.trim()!="—").join("\n").trim();

/* ---------- 2) estado del diagnóstico ---------- */
const RX_MED=/[+-]?\d+(?:[.,]\d+)?\s?(?:v|vdc|vac|vcc|mv|ma|a|ω|ohm(?:ios)?|kω|bar|hz)\b|\b[A-Z]{1,4}\d?-[A-Z]{1,4}\d+(?:[.:]\d+)?\b.*\b(ok|bien|mal|no|hay|da|marca|lee|abiert|cerrad|activ|encendid|apagad|led)\b|\bled\b.*\b(encendid|apagad|parpade)/i;
const RX_PRUEBA=/prueba funcional (ok|correcta|bien|hecha)|funciona (ya|correctamente|bien|perfectamente)|maniobra completa|queda (operativ|funcionando)|resuelt[ao] y probad/i;
window.agDiagMedida=function(i,msg){if(!i||!msg)return;const s=est(i);const t=String(msg).trim().slice(0,300);let cambio=false;
 if(RX_MED.test(t)&&!s.med.some(m=>m.txt===t)){s.med.push({t:Date.now(),txt:t});if(s.med.length>40)s.med=s.med.slice(-40);cambio=true}
 if(RX_PRUEBA.test(t)&&!/no funciona|sigue sin|no hace/i.test(t)){s.prueba={t:Date.now(),txt:t};cambio=true}
 if(cambio){s.ts=Date.now();guarda()}};
window.agDiagRespuesta=function(id,text){const i=otDe(id);if(!i||!text)return;const s=est(i);
 /* v1225: si el servidor manda [ESTADO]{json}[/ESTADO], es la fuente fiable del estado (hipótesis, bornas OK, fallo, prueba, paso) */
 let J=null;{const ms=[...String(text).matchAll(/\[ESTADO\]([\s\S]*?)\[\/ESTADO\]/gi)];if(ms.length){try{J=JSON.parse(ms[ms.length-1][1])}catch(e){J=null}}}
 if(J){if(Array.isArray(J.vigentes))s.hip=J.vigentes.slice(0,8);
  (J.descartadas||[]).forEach(t=>{t=String(t).trim();if(t&&!s.desc.some(d=>nrm(d).slice(0,60)===nrm(t).slice(0,60)))s.desc.push(t)});
  s.hip=s.hip.filter(h=>!s.desc.some(d=>nrm(d).slice(0,60)===nrm(h).slice(0,60)));
  (J.ok||[]).forEach(b=>{b=String(b).trim();if(b&&!s.ok.includes(b))s.ok.push(b)});
  if(J.fallo)s.fallo=String(J.fallo);if(J.paso)s.paso=String(J.paso).slice(0,300);
  if(J.prueba===true&&!s.prueba)s.prueba={t:Date.now(),txt:"Confirmada por el agente con lo que dijo el técnico"};
  s.ts=Date.now();guarda();window.agDiagCard&&window.agDiagCard(id);return}
 for(const m of String(text).matchAll(/\[CROQUIS\]([\s\S]*?)\[\/CROQUIS\]/gi)){try{const c=JSON.parse(m[1].replace(/[“”]/g,'"'));
  [].concat(c.ok||[]).forEach(b=>{b=String(b).trim();if(b&&!s.ok.includes(b))s.ok.push(b)});if(c.fallo)s.fallo=String(c.fallo)}catch(e){}}
 const A=apartados(text);
 if(A.hip){const L=A.hip.split("\n").map(l=>l.replace(/^\s*(?:[•*-]|\d+[.)])\s*/,"").replace(/\*\*(.+?)\*\*/g,"$1").trim()).filter(l=>l&&l!="—"&&l.length>3);
  if(L.length){s.hip=L.filter(l=>!/descartad/i.test(l)).slice(0,8);
   L.filter(l=>/descartad/i.test(l)).forEach(l=>{const t=l.replace(/\(?\s*descartad[ao]s?\s*\)?\.?/i,"").trim();if(!s.desc.some(d=>nrm(d).slice(0,60)===nrm(t).slice(0,60)))s.desc.push(t)})}}
 if(A.med){const p=limpia(A.med).split("\n")[0];if(p)s.paso=p.replace(/^•\s*/,"").slice(0,300)}
 if(A.hechos&&/prueba funcional ok/i.test(A.hechos)&&!s.prueba)s.prueba={t:Date.now(),txt:"Confirmada en el chat del agente"};
 s.ts=Date.now();guarda();window.agDiagCard&&window.agDiagCard(id)};
window.agDiagCtx=function(i){const s=i&&i.agDiag;const L=[];
 if(s&&(s.med&&s.med.length||s.ok&&s.ok.length||s.fallo||s.desc&&s.desc.length||s.paso||s.prueba)){
  L.push("ESTADO DEL DIAGNÓSTICO GUARDADO EN LA PWA (lo ya hecho en esta OT; no lo vuelvas a pedir):");
  if(s.med&&s.med.length)L.push("- Medidas del técnico: "+s.med.slice(-12).map(m=>`[${dm(m.t)} ${hm(m.t)}] ${m.txt}`).join(" | "));
  if(s.ok&&s.ok.length)L.push("- Bornas ya comprobadas correctas: "+s.ok.join(", "));
  if(s.fallo)L.push("- Fallo localizado en: "+s.fallo);
  if(s.desc&&s.desc.length)L.push("- Hipótesis descartadas: "+s.desc.join(" | "));
  if(s.hip&&s.hip.length)L.push("- Hipótesis vigentes: "+s.hip.join(" | "));
  if(s.paso)L.push("- Último paso propuesto: "+s.paso);
  if(s.prueba)L.push("- Prueba funcional confirmada: "+s.prueba.txt)}
 return L.join("\n")};
window.agDiagCroquis=function(c){try{const i=otDe(window.__agCaseOT);const s=i&&i.agDiag;if(!s||!c)return c;const ok=[...new Set([].concat(c.ok||[],s.ok||[]))];
 return Object.assign({},c,ok.length?{ok}:{},!c.fallo&&s.fallo?{fallo:s.fallo}:{})}catch(e){return c}};
/* tarjeta «📍 Estado del diagnóstico» arriba del chat */
window.agDiagCard=function(id){const log=document.getElementById("pbb-agent-log");if(!log)return;let d=log.querySelector(":scope>.agdiag");
 const i=otDe(id||window.__agCaseOT);const s=i&&i.agDiag;
 const vacio=!s||!((s.med&&s.med.length)||(s.ok&&s.ok.length)||s.fallo||(s.hip&&s.hip.length)||(s.desc&&s.desc.length)||s.paso||s.prueba);
 if(!i||vacio){if(d)d.remove();return}
 if(!d){d=document.createElement("details");d.className="agdiag";d.open=true;log.prepend(d)}else if(d!==log.firstElementChild)log.prepend(d);
 const li=a=>a.map(x=>`<li>${x}</li>`).join("");
 d.innerHTML=`<summary>📍 Estado del diagnóstico · PBB ${E(i.pos||"")}${i.orden?" · OT "+E(i.orden):""}<span>${s.ts?dm(s.ts)+" "+hm(s.ts):""}</span></summary><div class="agdb">
  ${s.prueba?`<div class="agdok">✅ Prueba funcional confirmada · ${E(s.prueba.txt)}</div>`:""}
  ${s.fallo?`<div class="agdfa">🔴 Fallo localizado: <b>${E(s.fallo)}</b></div>`:""}
  ${s.paso?`<div class="agdp"><b>▶ Siguiente paso:</b> ${E(s.paso)}</div>`:""}
  ${s.med&&s.med.length?`<div class="agdt">📏 Medidas (${s.med.length})</div><ul>${li(s.med.slice(-8).map(m=>`<span class="agdh">${hm(m.t)}</span> ${E(m.txt)}`))}</ul>`:""}
  ${s.ok&&s.ok.length?`<div class="agdt">🟢 Bornas comprobadas OK</div><div class="agdch">${s.ok.map(b=>`<span>${E(b)}</span>`).join("")}</div>`:""}
  ${s.hip&&s.hip.length?`<div class="agdt">🔎 Hipótesis vigentes</div><ul>${li(s.hip.map(E))}</ul>`:""}
  ${s.desc&&s.desc.length?`<div class="agdt">✖ Descartadas</div><ul class="agdx">${li(s.desc.map(E))}</ul>`:""}</div>`};

/* ---------- 1) botones «A la OT» bajo cada respuesta ---------- */
window.agAcciones=function(el,id,text){const i=otDe(id);if(!el||!i||!text||el.querySelector(".agacc"))return;const A=apartados(text);
 const g=limpia([A.act&&"1. Actuación inmediata\n"+limpia(A.act),A.med&&"2. Mediciones en campo\n"+limpia(A.med)].filter(Boolean).join("\n\n"));
 const w=document.createElement("div");w.className="agacc";
 w.innerHTML=`<button type="button" class="agag"${g?"":" disabled"}>📋 A Actuación guiada</button><button type="button" class="agao">📝 A Observaciones</button>`;
 w.querySelector(".agag").onclick=e=>{const b=e.currentTarget;if(!g)return;const o=otDe(id);if(!o)return;
  o.guiada=(o.guiada?o.guiada+"\n\n":"")+`[Agente · ${dm(Date.now())} ${hm(Date.now())}]\n`+g;guarda();b.disabled=true;b.textContent="✔ En Actuación guiada";
  try{msg("Pasado a «Actuación guiada» de la OT "+(o.orden||""))}catch(_){}};
 w.querySelector(".agao").onclick=e=>{const b=e.currentTarget;const o=otDe(id);if(!o)return;
  const base=limpia(A.hechos).replace(/^•\s*/gm,"").replace(/Sin medidas del t[eé]cnico todav[ií]a\.?/i,"").trim();
  const t=prompt("📝 Observaciones de la OT\n¿Qué se encontró y qué se hizo? (se añade a Observaciones)",base);if(t==null||!t.trim())return;
  o.obs=(o.obs?o.obs.trim()+"\n":"")+t.trim();guarda();b.disabled=true;b.textContent="✔ En Observaciones";
  try{msg("Guardado en Observaciones de la OT "+(o.orden||""))}catch(_){};try{typeof render=="function"&&view=="track"&&render()}catch(_){}};
 el.append(w)};

/* ---------- 4) supervisor de cierre ---------- */
const conPuente=i=>{try{return !!((typeof otPrimAct=="function"&&otPrimAct(i))||(typeof puentesOT=="function"&&(puentesOT(i)||[]).length))}catch(e){return false}};
const min=v=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(v||""));return m?+m[1]*60+ +m[2]:null};
const antes=(a,b)=>{const x=min(a),y=min(b);if(x==null||y==null)return false;return y<x&&(x-y)<12*60}; /* b anterior a a (sin cruzar la medianoche) */
function revisaCierre(id){const i=otDe(id);if(!i)return {bloquea:"",avisos:[]};const q=s=>document.querySelector(s);const ya=(()=>{try{return ahora()}catch(e){return ""}})();
 const ab=i.estado=="abierta";const hi=(q("#r_i")||{}).value||i.hIni,hl=(q("#r_l")||{}).value||(ab?ya:i.hLle),hc=(q("#r_c")||{}).value||(ab?ya:i.hCie);
 const vchk=q("#sheetc .vchk");const ck=k=>{const x=vchk&&vchk.querySelector(`input[data-k="${k}"]`);return x?x.checked:null};
 let bloquea="";
 /* v1321: puentes ANOTADOS sin retirar (Puentes activos) bloquean siempre el cierre */
 {const A=typeof window.ptesAct=="function"?window.ptesAct(i):[];if(A.length)return {bloquea:`Quedan ${A.length} puente${A.length>1?"s":""} / hilo${A.length>1?"s":""} anotado${A.length>1?"s":""} sin retirar: ${A.map(p=>p.que).join(" · ")}. Retíralos y márcalos «✓ Retirado» en 🔌 antes de cerrar.`,avisos:[]}}
 if(conPuente(i)&&ck("puentes")!==true)bloquea="Esta OT tuvo puente provisional o soltar hilo. No se cierra con puentes puestos: quítalos y marca «Puentes retirados».";
 const av=[];
 /* v1323 (Fase 4): la causa real enseña a la app; si falta, se avisa (no bloquea) */
 if(!(i.causa&&i.causa.que))av.push("No se ha marcado la 🎯 Causa real (qué era de verdad): ayuda a que la app acierte la próxima vez.");
 if(!hi)av.push("Falta la hora de inicio.");
 if(antes(hi,hl))av.push(`La llegada (${hl}) es anterior al inicio (${hi}).`);
 if(antes(hl,hc))av.push(`El cierre (${hc}) es anterior a la llegada (${hl}).`);
 const prueba=ck("maniobra")===true||!!(i.agDiag&&i.agDiag.prueba);if(!prueba&&!vchk)av.push("No consta la prueba funcional (maniobra completa en Remoto).");
 const tx=[(q("#r_a")||{}).value||i.act,(q("#r_o")||{}).value||i.obs].join(" ").replace(/\s+/g," ").trim();
 if(tx.length<30)av.push("Actuación y Observaciones no dicen qué se encontró y qué se hizo.");
 return {bloquea,avisos:av}}
window.agRevisaCierre=revisaCierre;
function envuelve(){if(typeof window.cerrar!="function"||window.cerrar.__sup)return false;const o=window.cerrar;
 const f=function(id){const r=revisaCierre(id);
  if(r.bloquea){alert("🛡️ SUPERVISOR DE CIERRE\n\n"+r.bloquea);return}
  if(r.avisos.length&&!confirm("🛡️ SUPERVISOR DE CIERRE\n\nAntes de cerrar la OT revisa:\n• "+r.avisos.join("\n• ")+"\n\n¿Cerrar la OT igualmente?"))return;
  const i=otDe(id);if(i)i.supCierre={ts:Date.now(),avisos:r.avisos};
  return o.apply(this,arguments)};f.__sup=true;window.cerrar=f;try{cerrar=f}catch(_){}return true}
if(!envuelve()){const t=setInterval(()=>{if(envuelve())clearInterval(t)},500)}

const st=document.createElement("style");st.textContent=`
.agacc{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
.agacc button{flex:1 1 0;min-width:130px;margin:0!important;padding:8px 6px!important;border-radius:10px!important;font:800 12.5px/1.2 inherit!important;border:1px solid #2563eb!important;background:#1e3a8a!important;color:#dbeafe!important;width:auto!important}
.agacc button:disabled{opacity:.6;border-color:#2f8a4a!important;background:#14532d!important;color:#bbf7d0!important}
.agdiag{margin:0 0 10px;border:1.5px solid #2563eb;border-radius:12px;background:#0f172acc;overflow:hidden}
.agdiag>summary{list-style:none;cursor:pointer;display:flex;gap:8px;align-items:center;padding:9px 12px;font-weight:800;color:#93c5fd;font-size:14.5px}
.agdiag>summary::-webkit-details-marker{display:none}.agdiag>summary span{margin-left:auto;font-size:11.5px;font-weight:600;color:#94a3b8}
.agdb{padding:2px 12px 10px;font-size:13.5px;line-height:1.45}
.agdb ul{margin:2px 0 6px;padding-left:18px}.agdb li{margin:2px 0}
.agdt{margin-top:8px;font-weight:800;color:#cbd5e1;font-size:12.5px;letter-spacing:.2px}
.agdh{font:700 11px ui-monospace,Menlo,monospace;color:#94a3b8}
.agdch{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}.agdch span{font:700 12px ui-monospace,Menlo,monospace;background:#14532d;color:#bbf7d0;border-radius:6px;padding:2px 6px}
.agdx li{text-decoration:line-through;opacity:.7}
.agdok{margin-top:6px;color:#4ade80;font-weight:800}.agdfa{margin-top:6px;color:#fca5a5}.agdp{margin-top:6px;color:#fde047}`;
document.head.appendChild(st);
})();
