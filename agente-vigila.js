/* ===== v1361 (18/12/2026): SUPERVISOR ACTIVO · vigila la OT en curso y relanza el recálculo IA solo =====
   El agente supervisor debe reaccionar a CUALQUIER cambio de la OT en curso y relanzar automáticamente el
   recálculo de la Resolución IA, sin que el técnico tenga que pulsar nada. Vigila:
     · descripción, definición y comentario de la OT
     · observaciones de campo (texto que escribe el técnico)
     · actuación realizada (sin contar la «RESOLUCIÓN:» que escribe la propia IA)
     · el ELEMENTO elegido en «estado de alarmas» y las alarmas (alMag / alCod)
     · las medidas tomadas
   Reglas de seguridad para no disparar consultas sin control:
     · solo OT con resolución ya hecha (no inventa una nueva sin pedirlo) y no cerradas;
     · rebote: espera a que se deje de tocar (no recalcula en cada tecla);
     · no pisa una consulta IA en marcha ni recalcula mientras se escribe;
     · tope por OT (MAX): pasado el tope, queda el botón manual «ACTUALIZAR RESOLUCIÓN»;
     · la firma ignora lo que escribe la propia IA (RESOLUCIÓN y líneas «Agente:»), para no entrar en bucle.
   Al cambiar la resolución, el agente del recálculo (res-recalculo.js) la revisa solo. ===== */
(function(){"use strict";
if(window.__pbbVigila)return;window.__pbbVigila=1;
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const oc=t=>{try{return typeof __oc=="function"?__oc(t):t}catch(e){return t}};
/* quita de Observaciones las líneas que escribe el propio agente (para no realimentar el recálculo) */
const limpiaObs=t=>String(oc(t)||"").split("\n").filter(l=>!/Agente:|DIAGN[ÓO]STICO FINAL/i.test(l)).join("\n").trim();
/* quita de la Actuación la «RESOLUCIÓN:» que escribe la IA (solo cuenta lo que pone el técnico / la guía) */
const limpiaAct=t=>String(t||"").replace(/\n*RESOLUCI[ÓO]N:[\s\S]*$/i,"").trim();

function otActual(){
 try{if(typeof gOT!="undefined"&&gOT){const i=L().find(x=>x.id==gOT);if(i)return i}}catch(e){}
 try{const s=document.getElementById("t_sel");if(s&&s.value){const i=L().find(x=>x.id==s.value);if(i)return i}}catch(e){}
 return null}

const firma=i=>{try{return [i.desc,i.def,i.com,limpiaObs(i.obs),limpiaAct(i.act),i.alMag,
  (i.alCod||[]).join(","),(i.medidas||[]).map(m=>(m.k||"")+"="+(m.v||"")).join("|"),
  /* v1363: una foto nueva de la Magelis / alarmas relanza el recálculo (NO las fotos de componentes) */
  i.fotoMagT,(i.fotosMag||[]).length]
  .map(x=>String(x==null?"":x).trim()).join("¦")}catch(e){return ""}};

const SEEN=new Map(),AUTO=new Map();const MAX=8;
const escribiendo=()=>{const a=document.activeElement;return !!(a&&(a.tagName=="TEXTAREA"||a.tagName=="INPUT")&&!a.readOnly&&!a.disabled)};
const jobOn=()=>{try{return typeof rcEnMarcha=="function"&&rcEnMarcha()}catch(e){return false}};
let plan=0,pend=null;

function vigila(){
 if(document.documentElement.classList.contains("pbbAgOpen"))return; /* v1367: pausado con el chat del agente abierto (mejor táctil) */
 const i=otActual();
 if(!i||i.estado=="cerrada"||!i.resClaude||!String(i.resClaude.txt||"").trim())return;
 const f=firma(i),prev=SEEN.get(i.id);
 if(prev===undefined){SEEN.set(i.id,f);return}      /* primera vez: línea base, no recalcula */
 if(f===prev)return;                                 /* sin cambios reales del técnico */
 SEEN.set(i.id,f);
 if((AUTO.get(i.id)||0)>=MAX)return;                 /* tope: queda el botón manual */
 pend={id:i.id};
 if(plan)clearTimeout(plan);
 plan=setTimeout(lanza,5000);                        /* rebote: a que deje de tocar */
}
function lanza(){
 plan=0;const p=pend;if(!p)return;
 if(jobOn()||escribiendo()){plan=setTimeout(lanza,3000);return} /* espera a que acabe / deje de escribir */
 pend=null;const i=L().find(x=>x.id==p.id);
 if(!i||i.estado=="cerrada"||!i.resClaude)return;
 AUTO.set(i.id,(AUTO.get(i.id)||0)+1);
 try{if(typeof rcActualiza=="function")rcActualiza(i.id)}catch(e){console.warn("agente-vigila",e)}
}
const ini=()=>{const app=document.getElementById("app");if(!app)return setTimeout(ini,400);setInterval(vigila,2000)};
ini();
try{window.pbbVigila=vigila;window.pbbVigilaFirma=firma}catch(e){}
})();
