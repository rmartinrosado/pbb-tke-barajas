/* v1275: la caja ya NO se muestra; solo queda la señal .on de consulta en marcha.
   v665: caja «Consultando…» parpadeando en el centro de la pantalla mientras trabaja cualquier motor de IA
   (cotejo de planos, análisis de OT, SOS, lectura de fotos/Magelis/hojas…). No bloquea: se puede seguir moviendo la pantalla. */
(function(){"use strict";
const IA=/\/functions\/v1\/(leer-ia|consulta-sos|leer-hoja|leer-magelis|leer-mantenimiento|leer-[a-z0-9-]+)/;
const FN=/^(leer-|consulta-)/;
let n=0;
const st=document.createElement("style");st.textContent=`#iaCons{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483000;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;display:none;
 background:#1565c0;color:#fff;font:800 19px -apple-system,system-ui,sans-serif;letter-spacing:.5px;padding:16px 26px;border-radius:14px;box-shadow:0 8px 30px #0008;border:2px solid #fff3;align-items:center;gap:10px}
#iaCons.on{display:none!important}/* v1275: sin ventana «Consultando…» en pantalla (molestaba); la clase .on sigue marcando que hay una consulta de IA (la usan primera-agente.js y la barra fina del agente) */#iaCons i{font-style:normal;font-size:22px}
@keyframes iaParp{0%,100%{opacity:1}50%{opacity:.6}}`;document.head.appendChild(st);
const box=document.createElement("div");box.id="iaCons";box.innerHTML="<i>🤖</i><span>Consultando…</span>";
const pon=()=>{if(!box.isConnected&&document.body)document.body.appendChild(box)};
function pinta(){pon();const cot=[...document.querySelectorAll("#gpcot .pcbar")].some(b=>b.offsetParent);box.classList.toggle("on",n>0||cot)}
/* v1033: al tocar «Consultando…» se va a la pantalla donde se está analizando y a su barra de progreso */
let CTX=null;
const vis=el=>!!(el&&el.offsetParent);
const hoja=()=>{const s=document.getElementById("sheet");return !!(s&&s.style.display!="none"&&getComputedStyle(s).display!="none")};
function toma(){let v="";try{v=view}catch(e){}const sel=document.getElementById("t_sel");
 const c={view:v,sos:hoja()&&!!document.getElementById("sr_p"),sosOT:window.__sosOT||null,res:hoja()&&!!sel,resId:sel&&sel.value||null,btn:ULT};
 if(!CTX||c.sos||c.res||!(CTX.sos||CTX.res))CTX=c}
const BARRAS=["#sr_ia_gemini .siab","#sr_ia_claude .siab","#sr_ia_def .siab","#sr_ia .siab",".sia","#rc_prog","#oi_pg:not([hidden])","#gpcot .pcbar",".pcbar","[class*=prog]","[id*=prog]",".inbar"];
/* v1057: si no hay barra conocida, va al botón con el que se lanzó la consulta (la barra sale junto a él) y lo marca */
let ULT=null;document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("button,[onclick],summary");if(b&&!b.closest("#iaCons"))ULT=b},true);
function marca(e){e.scrollIntoView({block:"center",behavior:"smooth"});try{e.animate([{outline:"3px solid #1e88e5",outlineOffset:"3px"},{outline:"3px solid transparent",outlineOffset:"3px"}],{duration:900,iterations:3})}catch(x){}}
function baja(){for(const s of BARRAS){const e=[...document.querySelectorAll(s)].find(vis);if(e){marca(e);return true}}
 const b=CTX&&CTX.btn;if(b&&b.isConnected&&vis(b)){marca(b);return true}return false}
function irA(){const c=CTX||{};let espera=60;
 try{if(c.sos){if(!(hoja()&&document.getElementById("sr_p"))){if(typeof window.sosIaReabre=="function")window.sosIaReabre();/* v1254: la Actuación nueva sale vacía; aquí se reabre la consulta en marcha */else if(c.sosOT&&typeof abreSosOT=="function")abreSosOT(c.sosOT);else if(typeof sosRap=="function")sosRap();espera=700}}
  else if(c.res){if(!vis(document.getElementById("rc_prog"))){if(typeof resTec=="function")resTec(c.resId||undefined);espera=700}}
  else if(c.view){let v="";try{v=view}catch(e){}if(v!=c.view&&typeof go=="function"){go(c.view);espera=600}}}catch(e){console.warn("consultando",e)}
 setTimeout(()=>{if(!baja())setTimeout(()=>{if(!baja()){try{msg("🤖 La consulta sigue en marcha; el resultado saldrá en su pantalla")}catch(x){}}},700)},espera)}
/* v1057: en el iPhone el toque se recoge al levantar el dedo (touchend) además del click, sin repetirse */
let tUlt=0;const toca=e=>{e.preventDefault();e.stopPropagation();const t=Date.now();if(t-tUlt<600)return;tUlt=t;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}irA()};
box.addEventListener("touchend",toca,{passive:false});box.addEventListener("click",toca);
const mas=()=>{toma();n++;pinta()},menos=()=>{n=Math.max(0,n-1);if(!n)setTimeout(()=>{if(!n)CTX=null},1500);pinta()};
window.iaConsultando=v=>{v?mas():menos()};
const of=window.fetch;
if(of)window.fetch=function(u,o){const url=typeof u=="string"?u:(u&&u.url)||"";if(!IA.test(url))return of.apply(this,arguments);
 mas();let p;try{p=of.apply(this,arguments)}catch(e){menos();throw e}return p.then(r=>{menos();return r},e=>{menos();throw e})};
/* supabase-js guarda su propio fetch al crear el cliente: se envuelve también functions.invoke */
const env=()=>{try{if(typeof sb=="undefined"||!sb||!sb.functions||sb.functions.__iaC)return false;const oi=sb.functions.invoke.bind(sb.functions);
 sb.functions.invoke=function(name){if(!FN.test(String(name||"")))return oi.apply(null,arguments);mas();return oi.apply(null,arguments).finally(menos)};sb.functions.__iaC=1;return true}catch(e){return false}};
if(!env()){let k=0;const t=setInterval(()=>{if(env()||++k>60)clearInterval(t)},500)}
setInterval(pinta,500);
})();
