/* ===== v1288 (15/12/2026): SIN REPETICIONES EN EL CHAT DEL AGENTE =====
   Cada vez que cambia el chat se revisan los mensajes del agente en orden:
   · un párrafo o línea (de 30 caracteres o más) que ya salió en un mensaje anterior del agente se oculta;
     un apartado que se queda vacío se oculta entero;
   · un croquis ya mostrado (mismo puente / soltar hilo en el mismo módulo y borna, o mismo recorrido) se oculta y queda
     una línea «🔁 Croquis … ya mostrado arriba» que lleva a él.
   Los croquis de la guía de campo (bloque de arriba) cuentan como ya mostrados. Tus mensajes no se tocan. */
(function(){"use strict";
const N=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9.,:%/+-]+/g," ").trim();
const kMod=t=>{const m=String(t||"").toUpperCase().match(/\b([A-Z]{1,3}-A\d+(?:\.\d)?)\b[^0-9]{0,25}(\d\.\d)/);return m?m[1]+" "+m[2]:""};
let obs=null,logRef=null,tm=0;
function pasa(){const log=logRef;if(!log)return;const visto=new Set(),cro=new Map();
 log.querySelectorAll(".agdupn").forEach(x=>x.remove());log.querySelectorAll(".agdup").forEach(x=>x.classList.remove("agdup"));
 log.querySelectorAll(".agguia .aggi[data-k]").forEach(x=>{const k=x.dataset.k.replace(/^su:|^pu:/,"");cro.set("pu:"+k,x);cro.set("su:"+k,x)});
 [...log.children].forEach(m=>{if(!m.classList.contains("pbb-agent-ai")||m.classList.contains("agguia"))return;
  /* texto */
  m.querySelectorAll(".agf-p,.agf-l,.agrcD,.agrcP>div").forEach(el=>{if(el.closest(".agcr"))return;const n=N(el.textContent);if(n.length<30)return;
   if(visto.has(n))el.classList.add("agdup");else visto.add(n)});
  m.querySelectorAll(".agf-s").forEach(s=>{const L=s.querySelectorAll(".agf-p,.agf-l");if(L.length&&[...L].every(x=>x.classList.contains("agdup")))s.classList.add("agdup")});
  /* croquis */
  m.querySelectorAll(".agcr").forEach(c=>{
   const grupos=[];
   c.querySelectorAll(".agcrP").forEach(p=>{const k=kMod(p.textContent);if(k)grupos.push({k:(/soltar|aislar/i.test(p.textContent)?"su:":"pu:")+k,els:[p],t:k})});
   [...c.children].forEach((x,ix,A)=>{if(!x.classList.contains("agcrT"))return;const els=[x];let y=x.nextElementSibling;while(y&&(y.classList.contains("agcrS")||y.classList.contains("agcrA"))){els.push(y);y=y.nextElementSibling}
    grupos.push({k:"rc:"+N(x.textContent),els,t:kMod(x.textContent)||x.textContent.replace(/^\W+/,"").slice(0,40)})});
   grupos.forEach(g=>{const prev=cro.get(g.k);if(prev&&!g.els.includes(prev)&&!prev.contains(g.els[0])){g.els.forEach(e=>e.classList.add("agdup"));
     const a=document.createElement("div");a.className="agdupn";a.textContent="🔁 Croquis "+g.t+" ya mostrado arriba · toca para verlo";
     a.onclick=()=>{try{prev.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){}};g.els[0].insertAdjacentElement("beforebegin",a)}
    else if(!prev)cro.set(g.k,g.els[0])})})})}
function engancha(){const log=window.__agLog&&window.__agLog();if(!log||log===logRef)return;logRef=log;if(obs)obs.disconnect();
 obs=new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{obs.disconnect();pasa()}finally{obs.observe(logRef,{childList:true,subtree:true,characterData:true})}},250)});
 obs.observe(log,{childList:true,subtree:true,characterData:true});pasa()}
setInterval(engancha,1500);window.agDedup=()=>{try{pasa()}catch(e){console.warn(e)}};
const st=document.createElement("style");st.textContent=`.agdup{display:none!important}.agdupn{font-size:12px;opacity:.75;margin:4px 0;cursor:pointer;text-decoration:underline dotted}`;document.head.appendChild(st);
})();
