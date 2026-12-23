/* ===== v1266-v1267 (10/12/2026): PRIMERA ACTUACIÓN EN CAMPO SEGÚN EL ANÁLISIS Y EL AGENTE (ficha de la OT, Seguimiento) =====
   1 · Mientras el motor IA analiza la OT (GUARDAR Y ANALIZAR o recálculo) y mientras el agente revisa la resolución (hasta 90 s),
       la franja roja NO se abre con lo anterior: se oculta (y su croquis) y sale «⏳ Primera actuación en campo · esperando…».
   2 · Al llegar la resolución, el agente la revisa (res-recalculo.js · fase «despues») y dice si la primera actuación que propone la
       PWA por sus reglas corresponde (primera_ok) y las PRIORIDADES de campo.
   3 · Si corresponde → la franja roja de siempre, con «✔ confirmada por el agente».
       Si NO corresponde (o la PWA no propone ninguna) → la franja roja pasa a ser la del agente: su actuación prioritaria; al tocarla
       se abren las prioridades y «Seguir con el agente» (chat de la OT) y «Guía de campo» (cajas recalculadas con la resolución nueva).
   Sin agente (sin sesión o con error) a los 90 s se muestra la franja de las reglas, como antes. ===== */
(function(){"use strict";
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ESPERA_AG=90000,IAMAX=240000;
const OT=id=>{try{return (inc||[]).find(x=>String(x.id)===String(id))}catch(_){return null}};
function estado(i){if(!i||i.estado!="abierta")return "";
 const res=i.resClaude&&String(i.resClaude.txt||"").trim();
 if(i.iaPend&&!res&&Date.now()-i.iaPend<IAMAX)return "ia";
 const J=window.rcJob&&window.rcJob();if(J&&String(J.id)===String(i.id)&&!J.fin&&!J.err&&Date.now()-(J.ini||0)<IAMAX+60000)return "ia";/* v1277: una consulta colgada no deja la ficha «Consultando…» para siempre */
 if(!res)return "";
 const ts=i.resClaude.ts||0,r=i.agRc||{};
 if(window.agRevisando&&window.agRevisando(i.id))return "ag";
 if(r.tsRes!==ts&&!r.fin&&ts&&Date.now()-ts<ESPERA_AG)return "ag";
 if(r.tsRes===ts&&r.primeraOk===false&&(r.prioritaria||(r.prioridades||[]).length))return "no";
 if(r.tsRes===ts&&r.primeraOk===true)return "ok";
 return ""}
/* v1267: mientras consulta, la ficha queda PLEGADA y no se despliega al tocarla; al terminar, el agente pita dos veces
   y la ficha se despliega sola en la primera actuación (la del agente o la de la PWA grabada) */
const ESP=new Set();let AC=null;
const pita2=()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!AC&&C)AC=new C();if(!AC)return;if(AC.state==="suspended")AC.resume();
 [0,.32].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=1250;o.connect(g);g.connect(AC.destination);
  const t0=AC.currentTime+t;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.35,t0+.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+.2);o.start(t0);o.stop(t0+.22)})}catch(_){}
 try{navigator.vibrate&&navigator.vibrate([120,120,120])}catch(_){}};
const desbloquea=()=>{try{const C=window.AudioContext||window.webkitAudioContext;if(!AC&&C)AC=new C();if(AC&&AC.state==="suspended")AC.resume()}catch(_){}};
document.addEventListener("pointerdown",desbloquea,{capture:true,passive:true});
const ocupada=c=>c&&c.classList.contains("paesp");
/* v1277: mientras consulta, la ficha SE PUEDE ABRIR y consultar entera (ya no se bloquea el toque ni se pliega).
   Solo la caja roja de primera actuación queda en espera hasta que terminen el motor IA y el agente */
/* globo del agente en AZUL al terminar la consulta; vuelve a su color al abrir el agente */
const globo=on=>{const l=document.getElementById("pbb-agent-launch");if(l)l.classList.toggle("agazul",!!on)};
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#pbb-agent-launch"))globo(false)},true);
function abre(c,id){if(c.classList.contains("oab"))return;/* ya abierta: no se mueve la pantalla mientras se lee */c.classList.add("oab");try{segAb.add(id);segPl&&segPl.delete(id)}catch(_){}
 setTimeout(()=>{try{const b=c.querySelector(".paw .pact")||c.querySelector(".pactrow")||c.querySelector(".pact");(b||c).scrollIntoView({behavior:"smooth",block:"center"})}catch(_){}},250)}
/* v1268: cualquier consulta de IA o del agente en marcha («🤖 Consultando…» en pantalla) cuenta para la OT que se está
   tratando (conversación del agente sin finalizar, análisis reciente o SOS de esa OT). Para salir de la espera hacen falta
   3 s seguidos sin consulta: así la ficha no se pliega y despliega a saltos entre una consulta y la siguiente */
const consultaGlobal=()=>{const b=document.getElementById("iaCons");if(b&&b.classList.contains("on"))return true;
 const g=document.getElementById("pbb-agent-prog");return !!(g&&g.classList.contains("on"))};
const deEstaOT=i=>{if(!i||i.estado!="abierta")return false;const r=i.agRc;if(r&&!r.fin&&(r.preg||r.fase||r.ronda)&&Date.now()-Math.max(r.tsRev||0,r.tsRes||0,i.resClaude&&i.resClaude.ts||0)<15*60000)return true;
 if(window.__sosOT&&String(window.__sosOT)===String(i.id))return true;const t=Math.max(i.iaPend||0,i.resClaude&&i.resClaude.ts||0);return Date.now()-t<15*60000};
const LIB={};
function aplica(){const glob=consultaGlobal();document.querySelectorAll("#app .card[data-oid]").forEach(c=>{const i=OT(c.dataset.oid);let e=estado(i);
 const id=c.dataset.oid;if(!e||e=="ok"||e=="no"){if(glob&&deEstaOT(i))e="ia"}
 let esp=e=="ia"||e=="ag";
 if(esp){ESP.add(id);delete LIB[id]}
 else if(ESP.has(id)&&i){if(!LIB[id])LIB[id]=Date.now();if(Date.now()-LIB[id]<3000){esp=true;e="ag"}else{ESP.delete(id);delete LIB[id];pita2();globo(true);abre(c,id)}}
 const hd=c.querySelector(".ohd");if(hd){let t=hd.querySelector(".pahd");if(esp&&!t){hd.insertAdjacentHTML("beforeend",'<span class="pahd">⏳ Consultando…</span>')}else if(!esp&&t)t.remove()}
 c.classList.toggle("paesp",e=="ia"||e=="ag");c.classList.toggle("pano",e=="no");
 let w=c.querySelector(":scope .paw");
 if(e=="ia"||e=="ag"||e=="no"){
  const html=e=="no"?`<div class="pact paag" role="button" tabindex="0" onclick="event.stopPropagation();paAgente('${E(i.id)}')"><span class="pacti">🤖</span><span>PRIMERA ACTUACIÓN EN CAMPO<small>${E(i.agRc.prioritaria||i.agRc.prioridades[0])}</small></span><span class="pactv">›</span></div>`
   :`<div class="pawt">⏳ Primera actuación en campo · ${e=="ia"?"esperando a que termine el análisis del motor IA":"el agente está revisando el análisis"}…</div>`;
  if(!w){w=document.createElement("div");w.className="paw";
   const ref=c.querySelector(".pactrow")||c.querySelector(".pact:not(.paag)");
   if(ref)ref.before(w);else{const mu=[...c.querySelectorAll(".mu")].find(x=>/Inicio/.test(x.textContent));if(mu)mu.after(w);else{const b=c.querySelector(".obd")||c;b.prepend(w)}}}
  if(w.dataset.h!==html){w.innerHTML=html;w.dataset.h=html}
 }else if(w)w.remove();
 const pa=c.querySelector(".pact:not(.paag)");if(pa){let t=pa.querySelector(".paok");if(e=="ok"&&!t){const sp=pa.querySelector("span:not(.pacti):not(.pactv)");if(sp)sp.insertAdjacentHTML("beforeend",'<em class="paok">✔ confirmada por el agente</em>')}else if(e!="ok"&&t)t.remove()}
})}
window.paAgente=id=>{const i=OT(id);if(!i)return;const r=i.agRc||{};const P=(r.prioridades||[]).length?r.prioridades:[r.prioritaria].filter(Boolean);
 /* v1406: la hoja del agente incluye también el «SACAR EN SERVICIO YA» según planos (puentes y croquis, p. ej. el de la barrera de rotonda), para que esté siempre a mano aunque la primera actuación sea la del agente. */
 let sac="";try{if(typeof window.paHTML=="function")sac=window.paHTML(i)||""}catch(e){}
 const sh=document.getElementById("sheet"),sc=document.getElementById("sheetc");if(!sh||!sc){if(window.agRcChat)window.agRcChat(id);return}
 sc.className="";sc.innerHTML=(`<div class="row" style="flex-wrap:nowrap;align-items:center;gap:8px"><h3 style="margin:0;flex:1">Primera actuación · PBB ${E(i.pos)}</h3><button type="button" class="sec" style="width:auto;margin:0" onclick="closeSheet()">✕</button></div>
  <div class="paws">Según el agente, la primera actuación que proponía la PWA ${r.primeraOk===false?"<b>no corresponde</b> a esta avería o hay algo más prioritario":"no estaba"}. Prioridades en campo:</div>
  <ol class="pawl">${P.map(x=>`<li>${E(x)}</li>`).join("")}</ol>
  ${r.decision?`<div class="paws"><b>Agente:</b> ${E(r.decision)}</div>`:""}${r.certeza!=null?`<div class="paws">Certeza del agente: ${E(r.certeza)} %</div>`:""}
  <button type="button" class="pri" onclick="closeSheet();agRcChat('${E(id)}')">💬 Seguir con el agente</button>
  <button type="button" class="sec" onclick="closeSheet();try{gOT='${E(id)}';if(typeof gSyncOT!='undefined')gSyncOT='${E(id)}';go('tec')}catch(e){}">📘 Guía de campo de la OT</button>`+(sac?`<div class="pacont" style="margin-top:12px">${sac}</div>`:""));sh.style.display="flex";sc.scrollTop=0};
setInterval(()=>{try{aplica()}catch(_){}},700);try{new MutationObserver(()=>{try{aplica()}catch(_){}}).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(_){}
const st=document.createElement("style");st.textContent=`
html body #app#app#app .card.paesp .pact:not(.paag),html body #app#app#app .card.paesp .pactrow,html body #app#app#app .card.paesp .pactt,html body #app#app#app .card.paesp .pactt2,html body #app#app#app .card.paesp .segpro,
html body #app#app#app .card.pano .pact:not(.paag),html body #app#app#app .card.pano .pactrow,html body #app#app#app .card.pano .segpro{display:none!important}
#pbb-agent-launch.agazul .agchat{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' stroke='%23ffffff' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'><path d='M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z' fill='%231e88e5'/><circle cx='8.5' cy='12' r='.8' fill='white'/><circle cx='12' cy='12' r='.8' fill='white'/><circle cx='15.5' cy='12' r='.8' fill='white'/></svg>")!important;filter:drop-shadow(0 0 4px #1e88e5cc)!important}
#app .card.ot .ohd .pahd{flex:none;font-size:11.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:#1d4ed8;color:#fff;white-space:nowrap;animation:pahdp 1.2s ease-in-out infinite}
@keyframes pahdp{50%{opacity:.45}}
#app .card .paw .pawt{margin:8px 0 2px;padding:9px 11px;border:2px dashed rgba(127,127,127,.55);border-radius:10px;font-weight:700;font-size:13.5px;opacity:.85}
#app .card .pact .paok{display:block;font-style:normal;font-size:11.5px;color:#16a34a;font-weight:800;margin-top:2px}
.paws{margin:8px 0;font-size:14px;line-height:1.4}.pawl{margin:6px 0 12px 20px;padding:0;font-size:15px;line-height:1.45}.pawl li{margin:4px 0}`;
document.head.appendChild(st);
})();
