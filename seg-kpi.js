/* ===== v1117 (02/12/2026): SEGUIMIENTO OT · los contadores de arriba filtran directamente =====
   Un toque en «OT ABIERTAS», «OT CERRADAS» u «OT ESPERA CONDICIONES» (cabecera fija #seghd) aplica ese filtro sin abrir «Filtros»:
   · OT abiertas → solo las abiertas ACTIVAS (sin las de espera de condiciones: como cuenta el contador)
   · OT cerradas → cerradas · OT espera condiciones → S/Condiciones
   El contador activo se marca con un borde de su color. Para salir: flecha atrás (atras.js llama a window.segKpiAtras)
   o volver a tocar el mismo contador. Si se cambia el estado en el desplegable de Filtros, la marca se quita sola. ===== */
(function(){"use strict";
const FL=["abierta","cerrada","espera"],COL=["#22c55e","#ef4444","#eab308"];
let KF=null; /* filtro puesto desde un contador */
let DESDE=null; /* v1118: "dash" si el filtro se puso tocando un contador del PANEL DE CONTROL */
const st=document.createElement("style");st.textContent=`
html body #app #pfix .kpi:not(.sosk),html body #app #seghd .kpi,html body #app #seghd .spk>div{cursor:pointer!important;pointer-events:auto!important;-webkit-tap-highlight-color:transparent;transition:transform .12s}
html body #app #seghd .kpi:active,html body #app #seghd .spk>div:active{transform:scale(.96)}
${COL.map((c,j)=>`html body #app #seghd#seghd .kfon${j}.kfon${j}{outline:2.5px solid ${c}!important;outline-offset:-2.5px!important;box-shadow:0 0 12px ${c}99!important}`).join("\n")}`;
document.head.appendChild(st);
const vista=()=>{try{return view}catch(e){return ""}};
const fil=()=>{try{return filtro}catch(e){return "todas"}};
const pon=f=>{try{filtro=f}catch(e){}};
/* índice 0-2 del contador tocado (o -1 si es «Total» en la cabecera sin foto del Panel) */
function idx(el){const hd=document.getElementById("seghd");if(!hd)return null;
 const k=el.closest(".kpi");if(k&&hd.contains(k)){const j=[...hd.querySelectorAll(".kpi")].indexOf(k);return j>=0&&j<3?j:null}
 const d=el.closest(".spk>div");if(d&&hd.contains(d)){if(d.classList.contains("a"))return 0;if(d.classList.contains("c"))return 1;if(d.classList.contains("e"))return 2;return -1}
 return null}
function marca(){const hd=document.getElementById("seghd");if(!hd)return;
 if(KF&&(vista()!="track"||fil()!==KF)){KF=null;DESDE=null}
 const j=KF?FL.indexOf(KF):-1;
 const ks=[...hd.querySelectorAll(".kpi")];const sp=[".a",".c",".e"].map(s=>hd.querySelector(".spk>div"+s));
 [0,1,2].forEach(n=>[ks[n],sp[n]].forEach(x=>{if(!x)return;const on=n===j,c="kfon"+n;if(x.classList.contains(c)!==on)x.classList.toggle(c,on)}))}
function aplica(j){if(j===-1||(KF&&FL[j]===KF)){quita();return}
 KF=FL[j];pon(KF);try{render()}catch(e){}scrollTo({top:0});marca()}
function quita(){if(KF==="abierta")NOAUTO=true;KF=null;DESDE=null;pon("todas");try{render()}catch(e){}marca()}
/* toques: en captura para que no los tomen el «toque → Inicio» ni el doble toque → Registrar OT */
const para=e=>{if(vista()!="track"||!e.target||!e.target.closest)return;if(idx(e.target)==null)return;e.stopPropagation();e.stopImmediatePropagation()};
["dblclick","touchend","pointerup"].forEach(t=>document.addEventListener(t,para,true));
document.addEventListener("click",e=>{if(vista()!="track"||!e.target||!e.target.closest)return;const j=idx(e.target);if(j==null)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}aplica(j)},true);
/* v1118: PANEL DE CONTROL · el mismo cambio: un toque en un contador abre Seguimiento OT con ese filtro ya puesto y marcado
   (la cabecera de Seguimiento es la misma que la del Panel y está en el mismo sitio: se ve como si el Panel filtrase su lista).
   La flecha atrás quita el filtro y vuelve directamente al Panel. */
function idxP(el){const k=el.closest&&el.closest(".kpi");if(!k||k.classList.contains("sosk"))return null;const f=document.getElementById("pfix")||document.getElementById("app");if(!f||!f.contains(k))return null;
 if(k.classList.contains("kesp"))return 2;const t=k.textContent||"";if(/cerrad/i.test(t))return 1;if(/abiert/i.test(t))return 0;return null}
const paraP=e=>{if(vista()!="dash"||!e.target)return;if(idxP(e.target)==null)return;e.stopPropagation();e.stopImmediatePropagation()};
["dblclick","touchend","pointerup"].forEach(t=>document.addEventListener(t,paraP,true));
document.addEventListener("click",e=>{if(vista()!="dash"||!e.target)return;const j=idxP(e.target);if(j==null)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
 KF=FL[j];DESDE="dash";try{go("track",KF)}catch(_){pon(KF);try{view="track";render()}catch(x){}}marca()},true);
/* v1180: el botón «Seguimiento» del PANEL DE CONTROL abre Seguimiento con el filtro «OT abiertas» ya puesto
   (como tocar el contador). Dentro de Seguimiento los filtros funcionan como siempre; la flecha atrás vuelve al Panel. */
document.addEventListener("click",e=>{if(vista()!="dash"||!e.target||!e.target.closest)return;
 const b=e.target.closest("button,[onclick]");if(!b||!/go\(\s*['"]track['"]/.test(b.getAttribute("onclick")||""))return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 KF="abierta";DESDE="dash";try{go("track","abierta")}catch(_){pon("abierta");try{view="track";render()}catch(x){}}marca()},true);
/* v1214 (07/12/2026): ACTUANDO SOBRE UNA OT ABIERTA → solo fichas abiertas.
   Si hay una OT abierta activa con resolución / diagnóstico IA o con aviso del agente (Supervisor), Seguimiento OT
   pone solo el filtro «OT abiertas» (marcado en su contador): las cerradas y las de espera de condiciones quedan ocultas.
   Siguen a un toque en sus contadores; la flecha atrás (o volver a tocar «OT abiertas») quita el filtro y enseña todas
   hasta salir de Seguimiento. Con la lupa o la fecha escritas, o pedida una OT cerrada / en espera, no se aplica. */
let NOAUTO=false;
const activa=i=>!!i&&i.estado=="abierta"&&!i.espera;
const conIA=i=>{try{if(typeof window.motoresIA=="function"&&window.motoresIA(i))return true}catch(e){}
 try{if(typeof window.supEval=="function"&&window.supEval(i).length)return true}catch(e){}return false};
const buscando=()=>{try{if(String(bqOT||"").trim())return true}catch(e){}try{if(bqF)return true}catch(e){}return false};
const pedidaOtra=()=>{try{for(const id of segAb){const i=inc.find(x=>x.id==id);if(i&&!activa(i))return true}}catch(e){}return false};
function auto(){if(NOAUTO||vista()!="track"||fil()!=="todas"||KF||buscando()||pedidaOtra())return false;
 let L=[];try{L=inc}catch(e){}if(!L.some(activa))return false; /* v1216: basta con que haya una OT abierta activa (OT nueva, análisis en marcha, resolución IA, agente…) */
 KF="abierta";DESDE="ia";pon("abierta");return true}
window.segSoloAbiertas=function(){NOAUTO=false;if(auto()){try{render()}catch(e){}marca()}};
try{const og=go;go=function(v,f){if(v!=="track"||f)NOAUTO=false;return og.apply(this,arguments)};try{window.go=go}catch(_){}}catch(e){}
/* elegir el estado a mano en «Filtros» manda: no se vuelve a forzar hasta salir de Seguimiento */
document.addEventListener("change",e=>{const t=e.target;if(vista()=="track"&&t&&t.tagName=="SELECT"&&/filtro\s*=/.test(t.getAttribute("onchange")||""))NOAUTO=true},true);
/* al buscar con la lupa o la fecha se quita el filtro automático para encontrar también las cerradas */
const busca=e=>{const t=e.target;if(vista()!="track"||!t||!t.id||!/^bq/.test(t.id)||DESDE!=="ia"||KF!=="abierta")return;
 NOAUTO=true;KF=null;DESDE=null;pon("todas");const v=t.value,ps=t.selectionStart;try{render()}catch(_){}marca();
 const n=document.getElementById(t.id);if(n&&n!==t){try{n.value=v;n.focus();if(ps!=null&&n.setSelectionRange)n.setSelectionRange(ps,ps)}catch(_){}}
 try{bqAplica()}catch(_){}};
document.addEventListener("input",busca,true);document.addEventListener("change",busca,true);
/* «OT abiertas» desde el contador: solo las activas (sin espera de condiciones), igual que el número del contador */
try{const o=vTrack;vTrack=function(){auto();if(KF!=="abierta"||fil()!=="abierta")return o.apply(this,arguments);
 const g=inc;try{inc=g.filter(i=>!i.espera);return o.apply(this,arguments)}finally{inc=g}}}catch(e){}
/* v1228: las OT EN ESPERA DE CONDICIONES no salen en Seguimiento hasta que se pulsa su filtro (contador «OT ESPERA
   CONDICIONES» o estado S/Condiciones en Filtros). Con la lupa o la fecha escritas sí se encuentran. El contador las sigue contando. */
const stE=document.createElement("style");stE.textContent="html body #app .card.ot.segEspOc{display:none!important}";document.head.appendChild(stE);
function ocultaEspera(){if(vista()!="track")return;const ver=fil()==="espera"||buscando();
 document.querySelectorAll("#app .card.ot[data-oid]").forEach(c=>{let i=null;try{i=inc.find(x=>x.id==c.dataset.oid)}catch(e){}
  const oc=!ver&&!!(i&&i.espera&&i.estado!="cerrada");if(c.classList.contains("segEspOc")!==oc)c.classList.toggle("segEspOc",oc)})}
{let pend=false;const mo=new MutationObserver(()=>{if(pend)return;pend=true;queueMicrotask(()=>{pend=false;try{ocultaEspera()}catch(e){}})});
 const enganchar=()=>{const a=document.getElementById("app");if(!a)return setTimeout(enganchar,300);mo.observe(a,{childList:true,subtree:true});ocultaEspera()};enganchar();
 document.addEventListener("input",()=>setTimeout(()=>{try{ocultaEspera()}catch(e){}},0),true);document.addEventListener("change",()=>setTimeout(()=>{try{ocultaEspera()}catch(e){}},0),true)}
/* flecha atrás: con un filtro de contador puesto, primero lo quita y vuelve a la lista completa */
window.segKpiAtras=function(){if(vista()!="track"||!KF||fil()!==KF){KF=null;DESDE=null;return false}
 if(DESDE=="dash"){KF=null;DESDE=null;pon("todas");return false} /* vuelve al Panel por el historial normal de la flecha */
 quita();return true};
const ini=()=>{const a=document.getElementById("app");if(!a)return setTimeout(ini,300);let q=0;
 new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;marca()})}).observe(a,{childList:true,subtree:true});marca()};ini();
setInterval(marca,1000);
})();
