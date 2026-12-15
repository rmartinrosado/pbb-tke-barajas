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
 [...log.children].forEach(m=>{if(!m.classList.contains("pbb-agent-ai")||m.classList.contains("agguia"))return;try{negrita(m)}catch(_){}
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
/* v1299: NUMERACIÓN DE BORNAS EN NEGRITA en las respuestas del agente: «IT-X51:16», «E-A8 6.1», «borna 16», «6.1 ↔ 6.2», «IN 6.1» */
const RB=/\b[A-Z]{1,3}\d?-[A-Z]{1,2}\d+(?:\.\d)?(?::|\s)\d{1,2}(?:\.\d)?(?:\s*(?:↔|→|-|–|\/)\s*\d{1,2}(?:\.\d)?)?\b|\b(?:[Bb]ornas?|IN|UT|DIS?\d{0,2}|DOS?\d{0,2})\s+\d{1,2}(?:\.\d)?(?:\s*(?:↔|→|-|–|,|y|a|\/)\s*\d{1,2}(?:\.\d)?)*\b|\b\d{1,2}\.\d\s*(?:↔|→)\s*(?:UT\s*)?\d{1,2}\.\d\b/g;
function negrita(m){m.querySelectorAll(".agf-p,.agf-l,.aglt,.agrcD,.agrcQ,.agrcP").forEach(c=>{const w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest(".agbn,svg,button,pre,code,summary")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const L=[];let n;while((n=w.nextNode()))L.push(n);L.forEach(t=>{const s=t.nodeValue;RB.lastIndex=0;if(!RB.test(s))return;RB.lastIndex=0;const f=document.createDocumentFragment();let i=0,x;
  while((x=RB.exec(s))){if(x.index>i)f.append(s.slice(i,x.index));const b=document.createElement("b");b.className="agbn";b.textContent=x[0];f.append(b);i=x.index+x[0].length}
  if(i<s.length)f.append(s.slice(i));t.parentNode.replaceChild(f,t)})})}
function engancha(){const log=window.__agLog&&window.__agLog();if(!log||log===logRef)return;logRef=log;if(obs)obs.disconnect();
 obs=new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>{try{obs.disconnect();pasa()}finally{obs.observe(logRef,{childList:true,subtree:true,characterData:true})}},250)});
 obs.observe(log,{childList:true,subtree:true,characterData:true});pasa()}
setInterval(engancha,1500);window.agDedup=()=>{try{pasa()}catch(e){console.warn(e)}};
const st=document.createElement("style");st.textContent=`.agdup{display:none!important}.agbn{font-weight:800!important}.agdupn{font-size:12px;opacity:.75;margin:4px 0;cursor:pointer;text-decoration:underline dotted}`;document.head.appendChild(st);
})();
