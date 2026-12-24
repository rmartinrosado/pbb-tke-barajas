/* ===== v630: SEGUIMIENTO OT · resumen visible con la tarjeta PLEGADA =====
   Debajo de la primera línea, dos renglones centrados, cada uno en UNA sola línea (lo que no cabe se corta con «…»):
   · 1º: ⏱ tiempo en vivo (abierta: desde el inicio; ámbar a partir del tiempo de llegada, rojo pasado el doble · cerrada:
         duración inicio → cierre) · Nº de orden CGA · terminal.
   · 2º (solo si hay algo): 🔌 puente puesto (anotado en Actuación y sin retirar, parpadea) · 🔁 reincidencias en 30 días ·
         📏 medidas tomadas (✗ las fuera de rango) · 📄 resolución IA. ===== */
(function(){
"use strict";
const E=s=>typeof esc=="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nrm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const st=document.createElement("style");st.textContent=`
.ot .otres{display:flex;flex-direction:column;align-items:center;gap:4px;margin:6px 0 2px;min-width:0;width:100%}
.ot .otres .orl{display:flex;justify-content:center;align-items:center;gap:6px;flex-wrap:nowrap;max-width:100%;min-width:0;overflow:hidden;white-space:nowrap}
.ot .otres .orc{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;font-weight:700;line-height:1.2;
 padding:3px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--mu,#888) 45%,transparent);background:color-mix(in srgb,var(--mu,#888) 10%,transparent)}
.ot .otres .orc.t{font-size:13.5px;font-weight:800}
.ot .otres .orc.tw{border-color:#f59e0b;background:color-mix(in srgb,#f59e0b 18%,transparent);color:#f59e0b}
.ot .otres .orc.tx{border-color:#ef4444;background:color-mix(in srgb,#ef4444 18%,transparent);color:#ef4444}
.ot .otres .orc.pte{border-color:#ef4444;background:#c62828;color:#fff;animation:orpte 1.6s ease-in-out infinite}
.ot .otres .orc.rnc{border-color:#a855f7;color:#c084fc;background:color-mix(in srgb,#a855f7 15%,transparent)}
.ot .otres .orc.med{border-color:#2e9e44;color:#4ade80;background:color-mix(in srgb,#2e9e44 15%,transparent)}
.ot .otres .orc.medx{border-color:#ef4444;color:#f87171;background:color-mix(in srgb,#ef4444 12%,transparent)}
@keyframes orpte{50%{opacity:.55}}
/* plegada: la descripción en una sola línea (al desplegar se ve entera) */
.card.ot:not(.oab)>.row.ohdx>.ohdesc{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;min-width:0;display:block!important;-webkit-line-clamp:unset!important}
:root[data-theme=light] .ot .otres .orc.rnc{color:#7e22ce}:root[data-theme=light] .ot .otres .orc.med{color:#166534}`;
document.head.appendChild(st);
const LLEG={PAS:10,HZ:15,AAA:15,AAP:15,SVGA:15,Sigma:15};
const llegMin=i=>{const t=[i.tipo,...(i.equipos||[])].map(k=>LLEG[k]).filter(Boolean);return t.length?Math.min(...t):15};
const hm=h=>{const m=String(h||"").match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
function inicio(i){const f=String(i.fecha||"").slice(0,10),h=hm(i.hIni);
 if(/^\d{4}-\d\d-\d\d$/.test(f)&&h!=null){const d=new Date(f+"T00:00");d.setMinutes(h);if(!isNaN(d))return +d}
 const c=+i.id;return isFinite(c)&&c>1e12?c:null}
const dur=m=>m<60?`${m} min`:m<1440?`${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")}`:`${Math.floor(m/1440)} d ${Math.floor(m%1440/60)} h`;
function tiempo(i){
 if(i.estado!="abierta"){const a=hm(i.hIni),c=hm(i.hCie);if(a==null||c==null)return null;let m=c-a;if(m<0)m+=1440;return{t:`⏱ ${dur(m)} en total`,c:""}}
 const t0=inicio(i);if(t0==null)return null;const m=Math.max(0,Math.floor((Date.now()-t0)/60000));const L=llegMin(i);
 const c=!i.hLle&&!i.espera?(m>=2*L?"tx":m>=L?"tw":""):"";
 return{t:`⏱ ${dur(m)}${i.espera?" · en espera":i.hLle?"":" sin llegada"}`,c}}
/* v1026: «Puente puesto» también cuando la OT LLEVA PUENTE en su primera actuación (puente provisional en el PLC / seguridades),
   aunque la actuación aún no lo escriba; desaparece si la actuación dice que se retiró */
/* v1027: tipo de actuación de campo que lleva la OT: "pte" (puente) o "cor" (soltar y aislar el hilo) */
function lleva(i){let pte=false,cor=false;
 try{if(typeof puentesOT=="function")(puentesOT(i)||[]).forEach(p=>{if(!p)return;if(p.suelta)cor=true;else pte=true})}catch(e){}
 try{if(typeof window._croqLista=="function")(window._croqLista(i)||[]).forEach(o=>{if(!o)return;if(o.suelta)cor=true;else pte=true})}catch(e){}
 try{const S=typeof segOT=="function"?segOT(i):null;if(S&&S.sen&&S.sen.length)pte=true}catch(e){}
 return pte?"pte":cor?"cor":""}
/* v1068: el texto del SOS dice «1ª actuación: Sin puente provisional ni reset» (p. ej. setas de emergencia) y salía «Puente puesto»
   porque solo se buscaba la palabra «puente». Ahora se quitan antes las negaciones (sin / ni / no se pone / no puentear / nunca…)
   y los verbos «puentear, puentean…», y las SETAS DE EMERGENCIA nunca llevan «Puente puesto»: no se puentean nunca. */
function puente(i){let a=nrm(i.act||"");
 /* v1351: la línea de seguridades sin componente indicado es una AVERÍA de cable (timbrado), no una actuación de soltar hilo:
    aunque la resolución diga «cable suelto», no sale el botón «Soltar hilo» (lo decide pbbPautaSegInfo, pauta-seguridades.js) */
 try{if(window.pbbPautaSegInfo){const al=[i.alMag].concat(i.alCod||[]).filter(Boolean).join(" ");if(window.pbbPautaSegInfo(al,"").sinElemento)return ""}}catch(e){}
 a=a.replace(/\b(sin|ni|no (se )?(pone|ponen|coloca|colocan|lleva|hace|hay)|nunca|prohibido)\s+(un |el |los |ningun |ningún )?puentes?( provisional(es)?)?/g," ")
  .replace(/\bpuente(a|an|ar|o|ado|ados|ada|adas|amos)\b/g," ").replace(/\b(sin|no|nunca|ni)\s+(soltar|aislar)\b/g," ");
 const seta=/\bsetas?\b|parada de emergencia|paro de emergencia/.test(nrm([i.desc,i.def,i.com,__oc(i.obs),__ac(i.act)].filter(Boolean).join(" ")));
 /* v1351: «soltar hilo» es una acción DELIBERADA (soltar/soltado/aislar); «cable suelto / vena suelta» (adjetivo) es la avería y NO
    debe sacar el botón: por eso ya no dispara el adjetivo «suelt(o/a)», solo el verbo «soltar/soltad» o «aislar» */
 if(/\bpuente\b|soltad|soltar|aislad|aisla/.test(a)){const k=Math.max(a.lastIndexOf("puente"),a.lastIndexOf("hilo"));const tras=a.slice(Math.max(0,k));
  if(/(retir|quit|elimin|desmont|repuest|reconect|vuelto a conectar)/.test(tras))return "";const r=/\bpuente\b/.test(a)?"pte":"cor";return seta&&r=="pte"?"":r}
 const r=lleva(i);return seta&&r=="pte"?"":r}
/* v1097: chip «IA» en cuanto la OT ha pasado por un motor IA (pedido 01/12/2026), con el logotipo de cada motor usado:
   · Resolución IA guardada en la OT (Panel o SOS con la OT abierta) · motor según quién la hizo
   · cotejo entre planos de la guía de campo (i.iaUso, y en este móvil también lo guardado antes de v1097)
   · análisis IA del SOS aceptado para la OT (i.iaAct) */
const GEMI=`<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="oriGg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".45" stop-color="#9b72cb"/><stop offset=".75" stop-color="#d96570"/><stop offset="1" stop-color="#f2a93b"/></linearGradient></defs><path fill="url(#oriGg)" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>`;
window.motoresIA=i=>motoresIA(i);
window.pbbTipoActuacion=i=>puente(i);/* v1351: "pte" (puente), "cor" (soltar hilo) o "" — para pruebas y otros módulos */
function motoresIA(i){let g=false,c=false,hay=false;const mot=t=>{t=String(t||"");if(/gemini/i.test(t))g=true;else if(/claude|anthropic/i.test(t))c=true};
 const rc=i.resClaude;if(rc&&String(rc.txt||"").trim()){hay=true;mot(rc.por)}
 const u=i.iaUso||{};if(u.gemini){hay=true;g=true}if(u.claude){hay=true;c=true}
 const a=i.iaAct;if(a&&a.ok){hay=true;mot(a.motor||"")}
 try{const pre="pc_ia_"+i.id+"_";for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(!n||n.indexOf(pre))continue;hay=true;try{mot((JSON.parse(localStorage.getItem(n))||{}).lector)}catch(e){}}}catch(e){}
 return hay?{g,c}:null}
(function(){const st=document.createElement("style");st.textContent=`.orc.oria{display:inline-flex;align-items:center;gap:4px}
.orc.oria .oriG,.orc.oria .oriC{width:1.15em;height:1.15em;border-radius:4px;background:#fff;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px rgba(0,0,0,.1);object-fit:contain}
.orc.oria .oriG svg{width:.95em;height:.95em;display:block}
.orc.oria.oriab{cursor:pointer;border-color:#7c3aed!important}.orc.oria .oriR{font-weight:900;color:#a78bfa}`;document.head.appendChild(st)})();
function chips(i){const out=[];
 /* v1321: con puentes ANOTADOS (Puentes activos) la pastilla es roja con su número y abre la lista; si la guía propone puente
    pero no hay ninguno anotado, la pastilla invita a anotarlo */
 {const n=i.estado=="abierta"&&typeof window.ptesAct=="function"?window.ptesAct(i).length:0;const k=i.estado=="abierta"?puente(i):"";const oc=`onclick="event.stopPropagation();ptesHoja('${String(i.id).replace(/'/g,"")}')"`;
  if(n)out.push(`<span class="orc pte pteon" role="button" ${oc}>🔌 ${n} puesto${n>1?"s":""}</span>`);
  else if(k=="pte")out.push(`<span class="orc pte" role="button" style="cursor:pointer" ${oc}>🔌 Puente · anotar</span>`);
  else if(k=="cor")out.push(`<span class="orc pte" role="button" style="cursor:pointer" ${oc}>✂️ Soltar hilo · anotar</span>`)}
 try{if(typeof reincidencias=="function"){const n=reincidencias(i.pos,i.desc,i.id,30).length;if(n)out.push(`<span class="orc rnc">🔁 ${n+1}ª en 30 días</span>`)}}catch(e){}
 /* v1418: la pastilla de medición desaparece de la ficha cuando el agente ya cerró/resolvió la OT (resolución finalizada o resClaude) */
 const M=Array.isArray(i.medidas)?i.medidas:[];if(M.length && !((i.agRc&&i.agRc.fin)||i.resClaude)){const x=M.filter(m=>m&&m.ok===false).length;out.push(`<span class="orc ${x?"medx":"med"}">📏 ${M.length} medida${M.length>1?"s":""}${x?` · ${x} ✗`:""}</span>`)}
 /* v1247: la pastilla DIAGNÓSTICO IA abre la Resolución IA de esta OT (elegir Gemini o Claude y relanzar el análisis) */
 /* v1306: la pastilla ya no es botón (el botón flotante IA abre la Resolución IA): solo informa del motor usado, si lo hay */
 {const M=motoresIA(i);const ab=false;if(M)out.push(`<span class="orc oria${ab?" oriab":""}" role="${ab?"button":"note"}" title="${ab?"Toca para lanzar o repetir el análisis IA (Gemini o Claude)":"Motor IA usado en la OT"}"${ab?` onclick="event.stopPropagation();if(window.otClaude)otClaude('${String(i.id).replace(/'/g,"")}')"`:""}>DIAGNÓSTICO IA${M&&M.g?` <span class="oriG">${GEMI}</span>`:""}${M&&M.c?` <img class="oriC" src="claude-logo.png" alt="Claude">`:""}${M&&!M.g&&!M.c?" 📄":""}${ab?` <span class="oriR">↻</span>`:""}</span>`)}
 return out}
function html(i){const T=tiempo(i);const ord=String(i.orden||"").trim();
 let ter="";try{ter=typeof termDe=="function"?termDe(i.pos):""}catch(e){}
 const l1=[T?`<span class="orc t ${T.c}" data-ort="1">${E(T.t)}</span>`:"",ord&&!/^sos$/i.test(ord)?`<span class="orc orden"><i class="ordp">Nº </i>${E(ord)}</span>`:"",ter?`<span class="orc">${E(ter)}</span>`:""].filter(Boolean);
 const l2=chips(i);
 return `${l1.length?`<div class="orl">${l1.join("")}</div>`:""}${l2.length?`<div class="orl">${l2.join("")}</div>`:""}`}
function pinta(){try{if(!SEGV()||typeof inc=="undefined")return;if(window.pbbIABusy&&window.pbbIABusy())return; /* v1365: no repintar mientras la IA trabaja */
 document.querySelectorAll("#app .card.ot[data-oid]").forEach(c=>{const hd=c.querySelector(":scope>.ohd");if(!hd)return;
  const i=inc.find(x=>String(x.id)==c.dataset.oid);if(!i)return;const h=html(i);
  let r=c.querySelector(":scope>.otres");
  if(!h){if(r)r.remove();return}
  if(!r){r=document.createElement("div");r.className="otres";hd.insertAdjacentElement("afterend",r);
   r.addEventListener("click",e=>{e.stopPropagation();hd.click()})}
  if(r.dataset.h===h)return;
  /* v749: cada minuto solo cambia el reloj: se actualiza ese texto sin rehacer la fila. Antes se rehacía entera y se
     perdían el SOS y la llave que card-ot.js coloca en ella → el SOS desaparecía y la pantalla parpadeaba. */
  const sinT=x=>x.replace(/<span class="orc t[^"]*" data-ort="1">[^<]*<\/span>/,"");
  const tN=/<span class="orc t([^"]*)" data-ort="1">([^<]*)<\/span>/.exec(h),tv=r.querySelector('[data-ort="1"]');
  if(r.dataset.h&&sinT(r.dataset.h)===sinT(h)&&tN&&tv){const tx=tN[2].replace(/&amp;/g,"&");if(tv.textContent!==tx)tv.textContent=tx;const cl="orc t"+tN[1];if(tv.className!==cl)tv.className=cl;r.dataset.h=h;return}
  /* si cambia algo más, se rehace pero se conservan el SOS y la llave */
  const keep=[...r.querySelectorAll(".sosc,.pactt,.grepc")];r.innerHTML=h;r.dataset.h=h;
  const o1=r.querySelector(".orl");if(o1)keep.forEach(x=>{if(x.classList.contains("grepc"))o1.append(x)});keep.filter(x=>!x.classList.contains("grepc")).reverse().forEach(x=>o1.prepend(x));
  if(o1)o1.classList.toggle("orlsos",!!o1.querySelector(".sosc,.pactt"))})}catch(e){}}
let tm=null;new MutationObserver(()=>{if(tm)return;tm=setTimeout(()=>{tm=null;pinta()},150)}).observe(document.body,{childList:true,subtree:true});
setInterval(pinta,30000);
})();
