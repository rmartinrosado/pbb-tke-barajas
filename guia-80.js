/* ===== v1236 (08/12/2026): GUÍA DE CAMPO AL 80 % · v1250: umbral subido al 90 % =====
   1. CERRADA hasta el análisis: al entrar en la guía de una OT no sale ninguna caja hasta que el motor IA ha analizado la avería
      (Resolución IA de la OT, cotejo IA o actuación IA aceptada). Mientras tanto, solo la cabecera y el aviso 🔒.
   2. PUNTUACIÓN de cada caja (0-100 %), juntando pruebas independientes:  p = 1 − Π(1 − pᵢ)
      · la caja nombra el COMPONENTE o la SEÑAL del PLC de la alarma (alarma → canal del PLC → elemento de campo:
        085 → E-A3 6.1 → T-S6) ............................................................. 0,90
      · el título dice la alarma (2 palabras clave seguidas: «freno manual») ............... 0,80
      · el título es del sistema de la alarma (Manual RCS) .................................. 0,50
      · el título tiene una palabra clave de la alarma ...................................... 0,30
      · la Resolución IA nombra un componente que sale en ≤2 cajas (máx. dos) ............... 0,60 c/u
      · la Resolución IA nombra un componente común ......................................... 0,20
      · el título habla de lo descrito en la OT ............................................. 0,40
      Se ven SOLO las cajas con 80 % o más (con su % en el título), además de lo fijo: cabecera, puente provisional,
      Seguridad, Cotejo entre planos, Análisis de la OT, Componentes y Cierre. «Inspección cable a cable» y «LEDs del PLC» solo
      si la avería pasa por una señal del PLC. El nombre del grupo ya no cuenta.
   3. ACTUACIÓN MÁS EFICAZ = la de mayor puntuación. Si la alarma da una señal del PLC y ninguna caja de avería la nombra, la más
      eficaz es la INSPECCIÓN CABLE A CABLE de esa señal (módulo y señal ya elegidos).
   4. El AGENTE revisa las cajas ocultas (función «agente-datos», modo guía) y avisa de las que podrían interferir; cada una se
      puede abrir con un toque. Visibles y ocultas pasan también al contexto del chat del agente.
   «Ver toda la guía» lo desactiva para esa OT. ===== */
(function(){"use strict";
const $i=id=>document.getElementById(id);
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const N=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const U=t=>N(t).toUpperCase();
const reE=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const otG=()=>{try{return typeof gOT!="undefined"&&gOT?L().find(x=>x.id==gOT)||null:null}catch(_){return null}};
const enGuia=()=>{try{return typeof view!="undefined"&&view=="tec"}catch(_){return false}};
const UMBRAL=0.9;/* v1250: 90 % (antes 80 %) para acotar mejor la avería */
/* v1352: compuerta de sistemas AUXILIARES independientes: una caja de estos dominios solo se muestra si la OT menciona su dominio
   (titN = título normalizado sin acentos, dataK = data-k de la caja, otTxt = texto de la OT normalizado). Evita, p. ej., que una
   avería de seguridades saque la caja de «Cámaras RCS» por una coincidencia suelta de componente. */
const AUX_DOM=[
 {k:/^CAM$/,t:/c[aá]maras? rcs|c[aá]mara|v[ií]deo|cctv/,need:/camara|video|cctv|\bip\b|direccion web|\bweb\b|\bred\b|\bping\b|switch|encoder|anticolision|imagen|graba|visor|monitor/},
 {t:/^iluminaci|^se[nñ]alizaci|\bluces\b/,need:/ilumina|\bluz\b|luces|lampara|\bfoco|baliza|se[nñ]aliza|piloto|rotativo/},
 {t:/^climatizaci|\bcaldeo|calefacc/,need:/climatiza|caldeo|calefacc|aire acond|termostato|resistencia de caldeo/},
 {t:/megafon|interfon|altavoz/,need:/megafon|interfon|altavoz|aviso sonoro|comunicaci/},
 {t:/\benchufes?\b|toma de corriente/,need:/enchufe|toma de corriente|schuko/}];
function auxGate(titN,dataK,otTxt){for(const a of AUX_DOM){if((a.k&&a.k.test(String(dataK||"")))||(a.t&&a.t.test(titN)))return a.need.test(otTxt||"")}return true}
window.g80AuxGate=auxGate;
const OV=new Set();/* OT con «Ver toda la guía» */
try{JSON.parse(sessionStorage.getItem("g80ov")||"[]").forEach(x=>OV.add(x))}catch(_){}
const guardaOV=()=>{try{sessionStorage.setItem("g80ov",JSON.stringify([...OV]))}catch(_){}};

/* ---------- ¿analizada por el motor IA? ---------- */
function iaTxt(i){const T=[];if(i.resClaude&&i.resClaude.txt)T.push(i.resClaude.txt);
 try{const o=typeof window.pcIAOT=="function"?window.pcIAOT(i.id):null;if(o)T.push(JSON.stringify(o))}catch(_){}
 if(i.iaAct&&i.iaAct.ok)T.push(JSON.stringify(i.iaAct.sec||{}),JSON.stringify(i.iaAct.comp||[]));
 return T.join("\n")}
const analizada=i=>!!iaTxt(i).trim();

/* ---------- alarmas de la OT → señal del PLC → elemento de campo ---------- */
const STOP=new Set("fallo error alarma en el la los las de del y o a al por con sin auto activado activada activo activa senal aviso".split(" "));
function alarmas(i){const C=new Set();const add=c=>{c=String(c||"").trim();if(/^\d{1,3}$/.test(c))C.add(c.padStart(3,"0"))};
 [].concat(i.alCod||[]).forEach(add);
 String(i.alMag||"").split(/\n|·|\|/).forEach(l=>{const m=/^\s*(\d{1,3})\b/.exec(l);if(m)add(m[1])});
 if(i.sosAct)[].concat(i.sosAct.al||[]).forEach(add);
 const m0=/^\s*(\d{3})\s+[A-Za-zÁÉÍÓÚ]/.exec(i.desc||"");if(m0)add(m0[1]);
 const CAT=window.RCS_AL||[];return [...C].map(c=>CAT.find(x=>x.c==c)).filter(Boolean)}
function senales(c){const out=[];const CA=window.CANAL_AL||{};const CB=window.CABLEADO||{};
 Object.keys(CA).forEach(k=>{if(!(CA[k]||[]).includes(c))return;const [m,ch]=k.split("|");const s={m,ch,el:[],bor:[],d:""};
  Object.keys(CB).forEach(kk=>{if(kk.indexOf(k+"|")!==0)return;const e=CB[kk];s.d=s.d||e.d||"";s.c=e.c;s.k=e.k;
   (e.n||[]).forEach(n=>{const t=String(n.t||"").replace(/^\+/,"");if(!t)return;if(n.k=="E"&&!s.el.includes(t))s.el.push(t);if(n.k=="B"&&n.p&&!s.bor.includes(t+":"+n.p))s.bor.push(t+":"+n.p)})});
  out.push(s)});return out}
function contexto(i){const A=alarmas(i);const S=[];const pal=[];let rx=null;
 A.forEach(a=>{senales(a.c).forEach(s=>{if(!S.some(z=>z.m==s.m&&z.ch==s.ch))S.push(Object.assign(s,{al:a.c}))});
  pal.push(N(a.t).replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>2&&!STOP.has(w)))});
 try{const r=window.guiaAlarmaRx?window.guiaAlarmaRx(i):null;if(r)rx=r.rx}catch(_){}
 const IA=U(iaTxt(i));const TAG=/\+?([A-Z]{1,5}\d?-[A-Z]{1,3}\d+[A-Z]?)(?![A-Z0-9])/g;const C=new Set();let m;
 while((m=TAG.exec(IA))){const t=m[1];if(/^[EP]-A\d+$/.test(t)||/^CP-/.test(t)||/^E-Q30/.test(t)||/^[A-Z]{1,4}-X\d/.test(t)||/^[A-Z]{1,4}-W\d/.test(t))continue;C.add(t)}
 let A2=null;try{A2=typeof anaTerminos=="function"?anaTerminos(i):null}catch(_){}
 return {i,A,S,pal,rx,C:[...C],A2,freq:new Map()}}

/* ---------- puntuación de una caja ---------- */
function prob(tit,txt,X){const T=N(tit),B=U(txt);const P=[];const por=[];
 for(const s of X.S){const ok=s.el.some(e=>new RegExp("(^|[^A-Z0-9-])\\+?"+reE(U(e))+"(?![0-9A-Z])").test(B))||
   new RegExp(reE(s.m)+"[^\\n;]{0,45}?(?<![\\d.])"+reE(s.ch)+"(?![\\d])").test(B);
  if(ok){P.push(.9);por.push(s.el[0]||s.m+" "+s.ch);break}}
 let dos=false,una=false;X.pal.forEach(ws=>{for(let k=0;k<ws.length-1;k++)if(T.includes(ws[k]+" "+ws[k+1]))dos=true;if(ws.some(w=>new RegExp("\\b"+w).test(T)))una=true});
 if(dos){P.push(.8);por.push("alarma")}else if(una)P.push(.3);
 if(X.rx&&X.rx.test(T))P.push(.5);
 let ia=0;X.C.forEach(c=>{if(new RegExp("(^|[^A-Z0-9-])\\+?"+reE(c)+"(?![0-9A-Z])").test(B)){const f=X.freq.get(c)||0;if(f<=2&&ia<2){P.push(.6);ia++;por.push(c)}else if(f>2)P.push(.2)}});
 try{if(X.A2&&typeof anaPunt=="function"&&anaPunt(tit.replace(/\(\d+(\/\d+)?\)/g," "),X.A2)>=1.5)P.push(.4)}catch(_){}
 const p=1-P.reduce((a,x)=>a*(1-x),1);return {p,por:[...new Set(por)]}}
function probGuia(g,X){/* caso de GUIA (para el análisis y la actuación más eficaz) */
 try{const G=GUIA.tipos[X.i.tipo||"PAS"];const c=G&&G.s[g.si];return prob(g.t||c&&c.t||"",JSON.stringify(c||g),X).p}catch(_){return 0}}

/* ---------- qué es cada hijo de la guía ---------- */
const FIJO_ID=new Set(["aiguia","gidx","g80av","gsegl","gpte","gpcot","anag","ginsc"]);
const FIJO_K=/^(SEG|CMP|CIE)$/;
const titDe=el=>{const d=el.matches("details")?el:el.querySelector(":scope>details");const sm=d&&d.querySelector(":scope>summary");
 if(sm){const b=sm.querySelector(":scope>b")||sm;const c=b.cloneNode(true);c.querySelectorAll(".gefb,.aipor,.g80p,.g80efb,.anat").forEach(x=>x.remove());c.querySelectorAll("div,p,br,small,span[class],img").forEach(x=>x.after(" "));return c.textContent.replace(/\s+/g," ").trim()}
 const h=el.querySelector("h3");return h?h.textContent.trim():""};
const cabG=()=>[...document.querySelectorAll("#app>.card")].find(x=>/Guía de campo/.test((x.querySelector("h3")||{}).textContent||""));

/* ---------- aplicar ---------- */
let SIG="",EF=null;const RES={};
function limpia(app){app.querySelectorAll(".g80ox,.g80on").forEach(e=>e.classList.remove("g80ox","g80on"));app.querySelectorAll(".g80p").forEach(e=>e.remove());
 app.querySelectorAll(".g80ef").forEach(e=>{e.classList.remove("g80ef");const b=e.querySelector(".g80efb");if(b)b.remove()})}
function aviso(app,cab,h){let av=$i("g80av");if(!h){if(av)av.remove();return}
 if(!av){av=document.createElement("div");av.id="g80av"}if(cab&&av.previousElementSibling!==cab)cab.after(av);if(av.innerHTML!==h)av.innerHTML=h}
function aplica(){if(!enGuia())return;if(window.pbbIABusy&&window.pbbIABusy())return; /* v1365: congelado mientras la IA trabaja (sin parpadeo de cajas) */
 const app=$i("app");const cab=cabG();if(!app||!cab)return;const i=otG();
 if(!i){limpia(app);aviso(app,cab,"");app.classList.remove("g80lk");return}
 if(OV.has(i.id)){limpia(app);app.classList.remove("g80lk");aviso(app,cab,`<div class="g80t">📖 Se ve toda la guía de la OT. <a href="#" data-g80="solo">Ver solo lo de la OT (≥90 %)</a></div>`);return}
 const hijos=[...app.children].filter(el=>el!==cab&&el.id!="g80av"&&/^(DETAILS|DIV|SECTION)$/.test(el.tagName));
 /* 1 · cerrada hasta el análisis */
 if(!analizada(i)){app.classList.add("g80lk");hijos.forEach(el=>{if(el.id!="aiguia"&&!el.classList.contains("g80ox"))el.classList.add("g80ox")});
  aviso(app,cab,i.iaPend?`<div class="g80t">🤖 Consultando el motor IA… la guía de la OT se monta en cuanto llegue el análisis.</div>`:
   `<div class="g80t">🔒 La guía de esta OT se monta cuando el motor IA haya analizado la avería. Los procedimientos de la cabecera (p. ej. «Traslación con SAI») se pueden abrir igualmente.<br>Pulsa <b>ANALIZAR</b> en la ficha (o <b>✅ ACEPTAR Y ANALIZAR</b> en la Actuación).</div><a href="#" data-g80="todo" class="g80lnk">Ver la guía completa igualmente</a>`);
  forzadas(app,i);SIG="";return}
 if(app.classList.contains("g80lk")){app.classList.remove("g80lk");limpia(app);SIG=""}
 const X=contexto(i);
 /* candidatos: cajas de avería (sueltas, dentro de grupos y comprobaciones por sistema) y cajas añadidas por otros módulos */
 const fijo=el=>FIJO_ID.has(el.id)||(el.dataset&&FIJO_K.test(el.dataset.k||""))||el.matches("details.gd.gef");
 const sueltas=hijos.filter(el=>!el.matches("details.ggrp")&&!(el.dataset&&el.dataset.k=="SIS")&&!fijo(el)&&!(el.dataset&&/^(INS|COT)$/.test(el.dataset.k||"")));
 const enGr=[...app.querySelectorAll(":scope>details.ggrp details.gd")];
 const sis=[...app.querySelectorAll(':scope>details.gd[data-k="SIS"] details.sisd')];
 const cands=[...sueltas,...enGr,...sis];
 const firma=[i.id,X.A.map(a=>a.c).join(","),X.C.join(","),cands.length,hijos.length,app.querySelector("details.gd.gef")?1:0].join("|");
 if(firma===SIG&&cands.every(el=>el.classList.contains("g80on")||el.classList.contains("g80ox")))return;
 SIG=firma;limpia(app);
 /* frecuencia de cada componente de la IA en la guía */
 const tx=cands.map(el=>U(el.textContent));X.C.forEach(c=>{const r=new RegExp("(^|[^A-Z0-9-])\\+?"+reE(c)+"(?![0-9A-Z])");X.freq.set(c,tx.filter(t=>r.test(t)).length)});
 const R=cands.map(el=>({el,tit:titDe(el),...prob(titDe(el),el.textContent,X)}));
 /* v1352: COMPUERTA de sistemas AUXILIARES independientes (cámaras RCS, iluminación, climatización, megafonía, enchufes):
    aunque una caja así puntúe ≥90 % por una coincidencia suelta de componente, solo se muestra si la OT menciona SU dominio.
    Así una avería de seguridades/traslación/hidráulica no saca la caja de cámaras ni datos de sistemas que no intervienen. */
 const otTxt=N([X.i.desc,X.i.def,X.i.com,X.i.alMag,X.i.sint,iaTxt(X.i)].filter(Boolean).join(" ")+" "+X.A.map(a=>a.t).join(" "));
 const auxOK=(tit,el)=>auxGate(N(tit),el&&el.dataset?String(el.dataset.k||""):"",otTxt);
 let vis=R.filter(r=>r.p>=UMBRAL&&auxOK(r.tit,r.el));
 /* actuación más eficaz */
 const ef=app.querySelector(":scope>details.gd.gef");let pEf=ef?prob(titDe(ef),ef.textContent,X):{p:0,por:[]};
 const sigPLC=X.S.length>0;
 const insBox=app.querySelector(':scope>details.gd[data-k="INS"]')||$i("ginsc");
 const efIns=sigPLC&&pEf.p<UMBRAL&&!vis.some(r=>r.por.some(x=>X.S.some(s=>s.el.includes(x)||x==s.m+" "+s.ch)));
 /* sin nada ≥90 % ni señal del PLC: la mejor, si llega al 50 % */
 if(!vis.length&&!sigPLC&&pEf.p<UMBRAL){const best=R.filter(r=>auxOK(r.tit,r.el)).sort((a,b)=>b.p-a.p)[0];if(best&&best.p>=.5)vis=[best]}
 const VIS=new Set(vis.map(r=>r.el));
 R.forEach(r=>{if(VIS.has(r.el)){r.el.classList.add("g80on");chip(r.el,r.p)}else r.el.classList.add("g80ox","g80cand")});
 /* grupos y comprobaciones por sistema: se ven si tienen algo visible */
 app.querySelectorAll(":scope>details.ggrp").forEach(g=>{const v=[...g.querySelectorAll("details.gd")].some(d=>VIS.has(d));g.classList.add(v?"g80on":"g80ox")});
 const S0=app.querySelector(':scope>details.gd[data-k="SIS"]');if(S0)S0.classList.add(sis.some(d=>VIS.has(d))?"g80on":"g80ox");
 /* caja «más eficaz» de la guía: se queda si llega al 90 %; si no, se oculta */
 if(ef){if(pEf.p>=UMBRAL&&!efIns){ef.classList.add("g80on");chip(ef,pEf.p)}else ef.classList.add("g80ox")}
 /* inspección cable a cable y LEDs del PLC: solo con señal del PLC (de la alarma o de la IA) */
 const conPLC=sigPLC||/\b[EP]-A\d+\b[^\n]{0,40}\b\d\.\d\b/.test(U(iaTxt(i)));
 app.querySelectorAll(':scope>details.gd[data-k="INS"],:scope>details.gd[data-k="COT"]').forEach(d=>d.classList.add(conPLC?"g80on":"g80ox"));
 /* v1237: la señal de la alarma se indica en «Inspección cable a cable · señales del PLC» (sin moverla: lo prioritario va en
    «🚩 Actuación prioritaria en campo», con la inspección completa dentro) */
 if(sigPLC&&insBox){const sm=insBox.querySelector(":scope>summary")||insBox;const s=X.S[0];
  const txt=`<span class="g80efb"><span class="g80efs">🎯 Alarma ${E(s.al)} → ${E(s.m)} ${E(s.ch)}${s.c?" ("+E(s.c)+")":""} · ${E(s.el.join(", "))}${s.d?" · "+E(s.d.toLowerCase()):""}${s.bor.length?" · bornas "+E(s.bor.join(" → ")):""}</span></span>`;
  if(!sm.querySelector(".g80efb"))sm.insertAdjacentHTML("beforeend",txt)}
 EF=efIns?"INS":ef&&pEf.p>=UMBRAL?titDe(ef):null;
 const ocultas=R.filter(r=>!VIS.has(r.el)).sort((a,b)=>b.p-a.p);
 RES[i.id]={vis:vis.map(r=>({t:r.tit,p:Math.round(r.p*100)})),ocu:ocultas.map(r=>({t:r.tit,p:Math.round(r.p*100)})),ef:EF,sen:X.S.map(s=>`${s.al} → ${s.m} ${s.ch} · ${s.el.join(", ")}`)};
 const ag=AG[i.id];
 aviso(app,cab,`<div class="g80t">🎯 <b>Guía de la OT al 90 %</b>${X.A.length?` · alarma${X.A.length>1?"s":""} ${X.A.map(a=>E(a.c)).join(", ")}`:""}${X.S.length?` → ${E(X.S.map(s=>s.m+" "+s.ch+" ("+s.el.join(", ")+")").join(" · "))}`:""}: ${vis.length+(efIns?1:0)} caja(s) de avería · ${ocultas.length} oculta(s). <a href="#" data-g80="todo">Ver toda la guía</a></div>
  <div class="g80ag">${ag&&ag.on?`<span class="g80w">💬 El agente está revisando las cajas ocultas…</span>`:ag&&ag.err?`<span class="g80w">💬 El agente no ha podido revisar las cajas ocultas (${E(ag.err)}).</span>`:ag&&ag.avisos?(ag.avisos.length?`<details class="g80d"><summary>⚠️ El agente avisa: ${ag.avisos.length} caja(s) no mostradas podrían influir</summary>${ag.avisos.map((a,k)=>`<div class="g80q"><b>${E(a.titulo)}</b> · ${E(a.motivo)} <button type="button" class="g80b" data-g80ver="${k}">Ver</button></div>`).join("")}</details>`:`<span class="g80ok">💬 Agente: ninguna caja oculta parece influir en esta avería.</span>`):""}</div>`);
 if(!ag&&ocultas.length)revisaOcultas(i);
 /* las abiertas a mano desde el aviso del agente */
 forzadas(app,i)}
/* v1249: cajas abiertas a mano (aviso del agente, botón «Traslación con SAI»…): se ven aunque no lleguen al 80 % y aunque la guía esté cerrada */
function forzadas(app,i){const F=(FORZ[i.id]||[]).map(N);if(!F.length)return;
 app.querySelectorAll("details").forEach(d=>{if(!F.includes(N(titDe(d))))return;d.classList.remove("g80ox","g80cand");d.classList.add("g80on");
  let p=d.parentElement;while(p&&p!==app){if(p.matches&&p.matches("details")){p.classList.remove("g80ox");p.classList.add("g80on")}p=p.parentElement}})}
window.g80Muestra=function(el){const i=otG();if(!i||!el)return;const t=titDe(el);if(!t)return;const L=FORZ[i.id]=FORZ[i.id]||[];if(!L.some(x=>N(x)==N(t)))L.push(t);SIG="";aplica()};
function chip(el,p){const sm=el.querySelector(":scope>summary");if(!sm||sm.querySelector(":scope .g80p"))return;const b=sm.querySelector(":scope>b")||sm;b.insertAdjacentHTML("beforeend",` <span class="g80p">🎯 ${Math.round(p*100)} %</span>`)}

/* ---------- el agente revisa las cajas ocultas ---------- */
const AG={},FORZ={};
async function revisaOcultas(i){const R=RES[i.id];if(!R||typeof sb=="undefined"||!sb.functions)return;
 if(!((typeof admin!="undefined"&&admin)||(typeof tecnico!="undefined"&&tecnico)))return;
 const k="g80ag_"+i.id+"_"+R.ocu.length+"_"+R.vis.length;try{const c=JSON.parse(sessionStorage.getItem(k)||"null");if(c){AG[i.id]=c;SIG="";return}}catch(_){}
 AG[i.id]={on:true};SIG="";
 try{const {data,error}=await sb.functions.invoke("agente-datos",{body:{modo:"guia",datos:{pos:i.pos,desc:i.desc||"",alarmas:alarmas(i).map(a=>a.c+" "+a.t),
   senales:R.sen,ia:String((i.resClaude&&i.resClaude.txt)||"").slice(0,2500),visibles:R.vis.map(v=>v.t),ocultas:R.ocu.slice(0,60).map(v=>v.t+" ("+v.p+" %)")}}});
  if(error)throw error;if(data&&data.error)throw new Error(data.detail||data.error);
  AG[i.id]={avisos:(data&&data.avisos||[]).slice(0,5)};try{sessionStorage.setItem(k,JSON.stringify(AG[i.id]))}catch(_){}}
 catch(e){AG[i.id]={err:String(e&&e.message||e).slice(0,80)}}
 SIG="";aplica()}

/* ---------- toques ---------- */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("#g80av [data-g80],#g80av [data-g80ver]");if(!a)return;e.preventDefault();e.stopPropagation();const i=otG();if(!i)return;
 if(a.dataset.g80=="todo"){OV.add(i.id);guardaOV();try{window.anaIATodo&&window.anaIATodo(true)}catch(_){}}
 else if(a.dataset.g80=="solo"){OV.delete(i.id);guardaOV();try{window.anaIATodo&&window.anaIATodo(false)}catch(_){}}
 else if(a.dataset.g80ver!=null){const av=(AG[i.id]||{}).avisos||[];const x=av[+a.dataset.g80ver];if(x){(FORZ[i.id]=FORZ[i.id]||[]).push(x.titulo);SIG="";aplica();
  const el=[...document.querySelectorAll("#app details")].find(d=>N(titDe(d))==N(x.titulo));if(el){el.open=true;el.scrollIntoView({block:"start",behavior:"smooth"})}}return}
 SIG="";aplica()},true);

/* ---------- análisis de la OT: la «actuación más eficaz» de la guía solo si llega al 90 % ---------- */
function envuelveAna(){if(typeof anaOT!="function"||anaOT.__g80)return false;const oA=anaOT;
 const w=function(i){const R=oA.apply(this,arguments);try{if(!R||!Array.isArray(R.guia)||!i||OV.has(i.id)||!analizada(i))return R;const X=contexto(i);
  const G=R.guia.map(g=>({g,p:probGuia(g,X)}));const ok=G.filter(x=>x.p>=UMBRAL).sort((a,b)=>b.p-a.p).map(x=>x.g);R.guia=ok}catch(e){}return R};
 w.__g80=1;anaOT=w;try{window.anaOT=w}catch(_){}return true}
if(!envuelveAna()){let k=0;const t=setInterval(()=>{if(envuelveAna()||++k>40)clearInterval(t)},300)}
/* inspección cable a cable: módulo y señal de la alarma ya elegidos */
function envuelveIns(){if(typeof gIAuto!="function"||gIAuto.__g80)return false;const o=gIAuto;
 const w=function(){const nuevo=typeof gIAutoOT=="undefined"||gIAutoOT!==gOT;const r=o.apply(this,arguments);
  try{const i=otG();if(nuevo&&i&&typeof RUTAS!="undefined"){const X=contexto(i);const s=X.S[0];if(s&&RUTAS[s.m]){gIMod=s.m;const S=RUTAS[s.m].s.find(x=>x.led==s.ch||x.b==s.ch||(s.k&&x.id==s.k)||(s.c&&x.id==s.c));if(S)gISig=S.id;
   gIAutoTxt=`Módulo ${s.m}${S?" y señal "+S.id:""} elegidos por la alarma ${s.al} (${s.el.join(", ")}).`}}}catch(_){}return r};
 w.__g80=1;gIAuto=w;return true}
if(!envuelveIns()){let k=0;const t=setInterval(()=>{if(envuelveIns()||++k>40)clearInterval(t)},300)}
/* contexto del chat del agente: lo que enseña la guía y lo que oculta */
(function(){let k=0;const t=setInterval(()=>{const f=window.agDiagCtx;if(typeof f!="function"){if(++k>60)clearInterval(t);return}clearInterval(t);if(f.__g80)return;
 const w=function(i){let s="";try{s=f.apply(this,arguments)||""}catch(_){}try{const R=i&&RES[i.id];if(R){const a=(AG[i.id]||{}).avisos||[];
  s+=`\nGUÍA DE CAMPO DE LA OT (cajas ≥90 %): ${R.ef=="INS"?"prioritaria: inspección cable a cable de la señal de la alarma · ":R.ef?"estado operativo (descripción): "+R.ef+" · ":""}${R.vis.map(v=>v.t+" "+v.p+"%").join(" · ")||"ninguna caja de avería"}`+
   `\nCAJAS OCULTAS (<90 %): ${R.ocu.slice(0,15).map(v=>v.t+" "+v.p+"%").join(" · ")}${a.length?"\nOCULTAS QUE PODRÍAN INFLUIR: "+a.map(x=>x.titulo).join(" · "):""}\nSi ninguna caja visible resuelve, revisa las ocultas y dilo.`}}catch(_){}return s};
 w.__g80=1;window.agDiagCtx=w},500)})();

let tm=0;const pide=()=>{if(tm)return;tm=setTimeout(()=>{tm=0;try{aplica()}catch(e){console.warn("guia-80",e)}},90)};
const ini=()=>{const a=$i("app");if(!a)return setTimeout(ini,300);new MutationObserver(pide).observe(a,{childList:true})};ini();
setInterval(()=>{try{aplica()}catch(_){}},1200);
if(typeof vTec=="function"){const ov=vTec;vTec=function(){const r=ov.apply(this,arguments);SIG="";try{aplica()}catch(_){}return r};try{window.vTec=vTec}catch(_){}}
window.g80Res=id=>RES[id]||null;
window.g80Senales=i=>{try{return contexto(i).S}catch(_){return []}};/* v1238: para Manos libres */

const st=document.createElement("style");st.textContent=`
html body #app>.g80ox,html body #app details.g80ox,html body #app .g80ox{display:none!important}
html body #app details.gd.g80on,html body #app details.ggrp.g80on,html body #app details.sisd.g80on{display:block!important}
html body #app #aiguia{display:none!important}
#g80av{margin:0 0 10px;padding:9px 12px;border:1.5px solid #1565c0;border-radius:12px;background:color-mix(in srgb,#1565c0 8%,transparent);font-size:13px;line-height:1.4}
#g80av a{color:#ef6c00;font-weight:800}#g80av .g80lnk{display:inline-block;margin-top:6px;font-size:12px}
#g80av .g80ag:empty{display:none}#g80av .g80ag{margin-top:6px;padding-top:6px;border-top:1px dashed rgba(127,127,127,.35)}
#g80av .g80d>summary{cursor:pointer;font-weight:800;color:#f97316}#g80av .g80q{margin:6px 0 0 6px}
#g80av .g80b{width:auto!important;margin:0 0 0 6px!important;padding:3px 10px!important;min-height:0!important;font-size:12px!important;border-radius:999px!important;border:1.5px solid #f97316!important;background:transparent!important;color:#f97316!important}
#g80av .g80ok{color:#16a34a;font-weight:700}#g80av .g80w{opacity:.75}
.g80p{display:inline-block;font-size:11px;font-weight:800;color:#16a34a;background:#16a34a18;border-radius:6px;padding:1px 6px;margin-left:4px;vertical-align:middle;white-space:nowrap}
#app .g80ef{border:2px solid #ef6c00!important}
#app details.gd[data-k="INS"]>summary:has(.g80efb){flex-wrap:wrap!important}.g80efb{display:block;flex:1 1 100%!important;order:5;margin-top:2px}.g80efs{display:block;font-size:12px;font-weight:600;opacity:.9;margin-top:3px}`;
document.head.appendChild(st);
})();
