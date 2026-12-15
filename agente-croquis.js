/* v1188 · CROQUIS EN EL CHAT DEL AGENTE (v1255: sigue al circuito verificado que continúa la entrada)
   El agente termina cada paso con un bloque [CROQUIS]{json}[/CROQUIS]. Aquí se dibuja con el CABLEADO VERIFICADO de la PWA
   (no con lo que diga la IA): la IA solo elige el circuito (hilo o borna) y qué marcar (puntas de medida, valor esperado,
   tramos comprobados, fallo, puente provisional, componente). Si un punto no está en el recorrido verificado, no se dibuja.
   Campos: hilo · borna («E-A2 7.1» / «E-X57:21») · roja · negra («0V» o BORNERO:borna) · esperado · ok[] · fallo · puente{modulo,de,a} · comp */
(function(){"use strict";
if(window.agCroquis)return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ref=t=>String(t||"").replace(/^\+/,"").trim().toUpperCase();
const COMUN=new Set(["189","205"]);
/* «E-X57:21», «E-A2 7.1», «E-A2:7.1», «E-X57 borna 21» → {r,b} */
function punto(s){s=String(s||"").toUpperCase().replace(/^\+/,"").trim();if(!s)return null;
 if(/^0\s*V|^0V|HILO\s*205|^205$/.test(s))return{cero:true};
 const m=s.match(/^([A-Z]{1,4}\d?(?:\.\d)?-[A-Z]{1,4}\d+(?:\.\d+)?)(?:\s*(?:BORNA\s*|:\s*|\s+)([0-9]+(?:\.[0-9]+)?(?:-[0-9]+)?))?/);
 return m?{r:m[1],b:m[2]||""}:null}
function nodos(e){const L=[{r:ref(e.m),b:e.b,tipo:/^E-A(5|6|8|9|10)$/.test(ref(e.m))?"safe":"plc",d:[e.k,e.d].filter(Boolean).join(" · "),f:e.f}];
 (e.n||[]).forEach(x=>{
  const via=(x.v||[]).map(w=>w.h?`hilo ${w.h}${w.c?" "+w.c:""}`:w.m?`${w.m}${w.d?" · "+w.d:""}`:"").filter(Boolean).join(", ");
  if(x.k=="J"){L.push({r:"Ramas",b:"",tipo:"nota",d:(x.br||[]).map((br,i)=>`rama ${i+1}: `+br.map(y=>ref(y.t)+(y.p?":"+y.p:"")).join(" → ")).join(" | "),via});return}
  if(x.k=="C"){L.push({r:"Común",b:"",tipo:"com",d:String(x.w||"")+(/^189/.test(x.w)?" · +24 V":/^205/.test(x.w)?" · 0 V":""),via});return}
  const t=ref(x.t);if(!t)return;
  L.push({r:t,b:(x.ps&&x.ps.length)?x.ps.join("-"):(x.p||""),tipo:x.k=="B"?"bor":"eq",d:x.d||"",l:x.l||"",via,f:x.f})});
 return L}
function busca(o){const C=window.CABLEADO||{};const K=Object.keys(C);
 const pb=punto(o.borna);
 if(pb&&pb.r){const k=K.find(k=>{const [m,b]=k.split("|");return ref(m)===pb.r&&(!pb.b||b===pb.b)});if(k&&pb.b)return C[k];
  const k2=K.find(k=>(C[k].n||[]).some(x=>ref(x.t)===pb.r&&(!pb.b||String(x.p)===pb.b||(x.ps||[]).includes(pb.b))));if(k2)return C[k2];if(k)return C[k]}
 const h=String(o.hilo||"").replace(/\D/g,"");
 if(h&&!COMUN.has(h)){const k=K.find(k=>(C[k].n||[]).some(x=>(x.v||[]).some(w=>String(w.h)===h)));if(k)return C[k]}
 return null}
/* punto accesible de 0 V (hilo 205) según la zona donde se mide (BOR_ST) */
const CERO={P:["P-X92","2","0 V del pupitre"],C:["C-X51","2","0 V de la cabina (desde E-X57:2)"],H:["H-X51","2","0 V de la elevación"],ET:["ET-X51","2","0 V del túnel C (desde E-X54:2)"],E:["E-X68","2","0 V del armario E"]};
function ceroDe(zref){const z=String(zref||"").split("-")[0];const c=CERO[z]||CERO.E;return {r:c[0],b:c[1],d:c[2]+" · hilo 205"}}
const igual=(n,p)=>p&&!p.cero&&n.r===p.r&&(!p.b||String(n.b)===p.b||String(n.b).split("-").includes(p.b));
const COL={safe:["#fff4c2","#c99a00"],plc:["#e2f5e6","#2e8b47"],bor:["#eef0f4","#6b7280"],eq:["#ffe8d6","#e0640a"],com:["#e3edff","#2f6fe0"],nota:["#f5f5f5","#999"],cero:["#e3edff","#2f6fe0"]};
/* v1255: si una punta (o un tramo ok/fallo) no está en el recorrido de la entrada, se busca el circuito VERIFICADO que lo continúa
   (p. ej. E-A8 2.1 ← E-U5 13-14 y el bucle de bordes E-U5 Z1/Z2 → E-X55:21/22 → H-X51:21/22 → T-B5/T-B6, folio 41).
   Solo se enlaza si ese circuito nombra un componente del recorrido (E-U5…), para no mezclar circuitos ajenos. */
function continua(e,L,pts){const falta=pts.filter(p=>p&&!p.cero&&!L.some(n=>igual(n,p)));if(!falta.length)return null;
 const C=window.CABLEADO||{};const refs=L.slice(1).filter(n=>n.tipo=="eq").map(n=>n.r.split(":")[0]).filter(r=>r&&r!==ref(e.m));
 if(!refs.length)return null;let mejor=null,pm=0;
 Object.keys(C).forEach(k=>{const c=C[k];if(!c||c===e)return;const txt=JSON.stringify(c).toUpperCase();if(!refs.some(r=>txt.includes(r)))return;
  const Lc=nodos(c).slice(1);const n=falta.filter(p=>Lc.some(x=>igual(x,p))).length;if(n>pm||(n===pm&&n&&/^AUX\|/.test(k))){pm=n;mejor={c,Lc}}});
 return mejor}
function svg(o,e){const L=nodos(e);const roja=punto(o.roja),negra=punto(o.negra);
 const ok=(Array.isArray(o.ok)?o.ok:o.ok?[o.ok]:[]).map(punto).filter(Boolean),fallo=punto(o.fallo);
 const sig=continua(e,L,[roja,negra,fallo].concat(ok));
 if(sig){L.push({r:"Continúa"+(sig.c.f?" · folio "+sig.c.f:""),b:"",tipo:"nota",d:sig.c.d||"",via:""});sig.Lc.forEach(n=>L.push(n))}
 if(negra&&negra.cero&&!L.some(n=>n.tipo=="com"&&/205/.test(n.d))){const c=ceroDe(roja&&roja.r||L[0].r);L.push({r:c.r,b:c.b,tipo:"cero",d:c.d,via:""})}
 const W=360,BH=46,GAP=34,X=46,BW=190,LX=X+BW+8;let y=10,out="",avisos=[];
 /* etiqueta a la DERECHA de la caja: dónde pinchar cada punta */
 const etq=(txt1,txt2,col,txt3)=>`<text x="${LX}" y="${y+15}" font-size="11" font-weight="800" fill="${col}">◀ ${E(txt1)}</text><text x="${LX}" y="${y+30}" font-size="11.5" font-weight="800" fill="#1d1d1f">${E(txt2.slice(0,17))}</text>${txt3?`<text x="${LX}" y="${y+44}" font-size="10" fill="#555">${E(txt3.slice(0,22))}</text>`:""}`;
 const marcado={roja:false,negra:false};
 L.forEach((n,i)=>{
  if(i>0){const y0=y-GAP;out+=`<line x1="${X+BW/2}" y1="${y0}" x2="${X+BW/2}" y2="${y}" stroke="#555" stroke-width="2"/>`;
   if(n.via)out+=`<text x="${X+BW/2+8}" y="${y0+GAP/2+4}" font-size="10.5" fill="#666">${E(n.via.slice(0,42))}</text>`}
  const [bg,bd]=COL[n.tipo]||COL.bor;const esOk=ok.some(p=>igual(n,p)),esF=igual(n,fallo);
  const sw=esF?3.5:esOk?3:1.5,sc=esF?"#d32f2f":esOk?"#2e7d32":bd;
  out+=`<rect x="${X}" y="${y}" width="${BW}" height="${BH}" rx="9" fill="${bg}" stroke="${sc}" stroke-width="${sw}"${n.tipo=="cero"?' stroke-dasharray="5 4"':""}/>`;
  out+=`<text x="${X+10}" y="${y+19}" font-size="14" font-weight="800" fill="#1d1d1f">${E(n.r)}${n.b?`<tspan fill="${bd}">${E((n.tipo=="eq"?" ":":")+n.b)}</tspan>`:""}</text>`;
  out+=`<text x="${X+10}" y="${y+36}" font-size="10.5" fill="#444">${E((n.d||n.l||"").slice(0,32))}</text>`;
  if(esOk)out+=`<text x="${X+BW-20}" y="${y+28}" font-size="18" fill="#2e7d32">✔</text>`;
  if(esF)out+=`<text x="${X+BW-20}" y="${y+28}" font-size="18" fill="#d32f2f">✖</text>`;
  const pr=(c,s,dy)=>{const cy=y+BH/2+(dy||0);return `<line x1="${X-14}" y1="${cy}" x2="${X}" y2="${cy}" stroke="${c}" stroke-width="3"/><circle cx="${X-26}" cy="${cy}" r="13" fill="${c}"/><text x="${X-26}" y="${cy+5}" font-size="15" font-weight="900" text-anchor="middle" fill="#fff">${s}</text>`};
  const pto=n=>n.r+(n.b?(n.tipo=="eq"?" ":":")+n.b:"");
  const esR=igual(n,roja),esN=(negra&&negra.cero&&(n.tipo=="cero"||(n.tipo=="com"&&/205/.test(n.d))))||igual(n,negra);
  if(esR){out+=pr("#d32f2f","+",esN?-10:0);marcado.roja=true}
  if(esN){out+=pr("#111","−",esR?10:0);marcado.negra=true}
  const hiloDe=k=>{const a=(L[k+1]&&L[k+1].via)||n.via||"";const m=a.match(/hilo \d+/);return m?m[0]:""};
  if(esR&&esN)out+=etq("Roja y negra",pto(n),"#d32f2f",hiloDe(i));
  else if(esR)out+=etq("Punta ROJA",pto(n),"#d32f2f",hiloDe(i));
  else if(esN)out+=etq("Punta NEGRA",n.tipo=="com"?"común 205":pto(n),"#111",n.tipo=="cero"||n.tipo=="com"?"0 V · hilo 205":hiloDe(i));
  y+=BH+GAP});
 y-=GAP;
 if(roja&&!marcado.roja)avisos.push(`Punta roja «${o.roja}» fuera del recorrido verificado: no se dibuja.`);
 if(negra&&!marcado.negra)avisos.push(`Punta negra «${o.negra}» fuera del recorrido verificado: no se dibuja.`);
 if(o.esperado){const ls=[];let cur="";("Esperado: "+o.esperado).split(/\s+/).forEach(w=>{if((cur+" "+w).trim().length>46){ls.push(cur.trim());cur=w}else cur+=" "+w});if(cur.trim())ls.push(cur.trim());
  const L3=ls.slice(0,3),hh=14+L3.length*16;out+=`<rect x="10" y="${y+12}" width="${W-20}" height="${hh}" rx="8" fill="#fff8e1" stroke="#f0a33a"/>`+L3.map((l,i)=>`<text x="${W/2}" y="${y+30+i*16}" font-size="12.5" font-weight="700" text-anchor="middle" fill="#6b3a00">${E(l)}</text>`).join("");y+=hh+16}
 return {svg:`<svg viewBox="0 0 ${W} ${y+10}" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,-apple-system,sans-serif">${out}</svg>`,avisos,
  tit:`${ref(e.m)} ${e.b} · ${e.d||""}${e.f?" · folio "+e.f:""}`}}
function puenteHTML(p,e){if(!p||typeof croquisPuente!="function")return"";
 const m=ref(p.modulo||(e&&e.m));const a=String(p.de||""),b=String(p.a||"");if(!m||!a||!b)return"";
 const b1=a,b2=b;const amar=/^E-A(8|9|10)$/.test(m),ext=/^E-X/i.test(b2),suelta=b1===b2;
 let d="";try{const C=window.CABLEADO||{};const k=Object.keys(C).find(k=>{const [mm,bb]=k.split("|");return ref(mm)===m&&bb===b1});if(k)d=C[k].d||""}catch(_){}
 try{return `<div class="agcrP"><div class="agcrT">🔌 Puente provisional · ${suelta?"soltar el hilo de IN "+E(b1)+" en "+E(m):E(m)+" IN "+E(b1)+" ↔ "+(amar&&!ext?"UT ":ext?"":"+24 V ")+E(b2)} <small>(solo para sacar a zona segura, en MANUAL, con compañero, etiqueta y autorización)</small></div>${croquisPuente(ext?{mod:m,b1,b2,k1:"IN "+b1,k2:"+24 V · hilo 613",d:d||"",ext:1}:suelta?{mod:m,b1,b2:b1,k1:"IN "+b1,k2:"",d:d||"",suelta:true}:{mod:m,b1,b2,ch:parseInt(b1,10)||1,d:d||"",k1:"IN "+b1,k2:(amar?"UT ":"+24 V ")+b2},5)}</div>`}catch(_){return""}}
function compHTML(c){c=ref(c);if(!c)return"";const L=[].concat(window.COMP_CAMPO||[],window.COMP||[]);const x=L.find(z=>z&&ref(z.id||z.c)===c);
 let f="";try{f=x&&window.fotoCat?window.fotoCat(x):""}catch(_){}
 const t=(x&&(x.t||x.n))||(window.NOMBRES_EL&&window.NOMBRES_EL[c])||"";
 if(!x&&!t)return `<div class="agcrA">⚠️ ${E(c)} no figura en el catálogo de la PWA.</div>`;
 return `<div class="agcrC"${f?` onclick="agCroquisFoto(this)" data-src="${E(f)}" data-t="${E(c+" · "+t)}"`:""}>${f?`<img src="${E(f)}" alt="" loading="lazy"><span class="agcrL">🔍</span>`:""}<div><b>${E(c)}</b><br><small>${E(t)}</small>${f?`<br><small class="agcrH">Toca la foto para ampliar</small>`:""}</div></div>`}
/* v1194: foto del componente a pantalla completa (pellizcar para ampliar más) */
window.agCroquisFoto=function(el){const src=el.dataset.src;if(!src)return;const o=document.createElement("div");o.className="agcrZ agcrF";
 o.innerHTML=`<div class="agcrFt">${E(el.dataset.t||"")}</div><div class="agcrFi"><img src="${E(src)}" alt=""></div><button type="button">Cerrar</button>`;
 o.querySelector("button").onclick=()=>o.remove();o.addEventListener("click",e=>{if(e.target===o)o.remove()});
 const im=o.querySelector("img");let z=1;im.addEventListener("dblclick",()=>{z=z>1?1:2.5;im.style.transform=`scale(${z})`});
 document.body.appendChild(o)};
/* objeto [CROQUIS] → HTML */
/* v1257: el puente de un bumper, zapata, inductivo, antiatrapamiento, bandas o láser solo se dibuja si la OT habla de ese elemento
   (descripción, alarmas, definición, comentario u observaciones): un fallo de AUTONIVELACIÓN no es el bumper del brazo E-A10 1.1 */
function puenteAplica(o){try{const p=o.puente;if(!p)return true;const m=ref(p.modulo||"");const C=window.CABLEADO||{};
 /* v1281: lee las alarmas y la lista de puentes antes de dibujar un puente del agente:
    · puente «SIN validar» (REVISAR EN CAMPO) de la lista de la PWA → sin croquis;
    · OT de límite de ALTURA (111, 112…, medida analógica C-B14) → ningún puente;
    · todas las alarmas de la OT dicen «No se puentea» y la OT no nombra otro elemento activado → ningún puente */
 {const P=window.PBB_PUENTES;if(P){const fila=[].concat(P.SOL||[],P.V24||[],P.UT||[]).find(r=>ref(r[0])===m&&String(r[2])===String(p.de));if(fila&&fila[6]!="pwa")return false}}
 {const id0=window.__agOT&&window.__agOT();const L0=typeof inc!="undefined"&&Array.isArray(inc)?inc:[];const i0=id0&&L0.find(x=>x.id==id0);
  if(i0){const n0=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
   const tx=n0([i0.desc,i0.def,i0.com,__oc(i0.obs),i0.alMag,i0.alCod].map(x=>typeof x=="string"?x:JSON.stringify(x||"")).join(" "));
   if(/limite\s+(superior|inferior|maximo|minimo)?\s*(de\s+)?altura/.test(tx)&&!/inclinac/.test(tx))return false;
   const cods=[...new Set((String(i0.alCod||"")+" "+String(i0.alMag||"")).match(/\b\d{3}\b/g)||[])];const AA=window.RCS_AA||{};
   if(cods.length&&cods.every(c=>/no se puentea/i.test(String(AA[c]||"")))&&!/(final de carrera|\bfc\b|freno|bumper|borde|zapata|antiatrapa|porton|barrera|inductivo)[^.]{0,40}activad|activad[^.]{0,20}(final de carrera|\bfc\b|freno|bumper|borde|zapata|antiatrapa|porton)/.test(n0([i0.desc,i0.def,i0.com].join(" "))))return false}}
 const k=Object.keys(C).find(k=>{const [mm,bb]=k.split("|");return ref(mm)===m&&bb===String(p.de)});
 const d=String((k&&C[k].d)||"")+" "+String(o.comp||"");const nr=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const TIPO=[[/bumper/,/bumper|borde|banda|choque|parachoque/],[/zapata/,/zapata/],[/inductivo|puerta de servicio/,/inductivo|puerta de servicio/],[/atrapa/,/atrapa/],[/banda|borde/,/banda|borde|bumper/],[/laser|radar/,/laser|radar|\bala\b/],
  /* v1270: el portón (C-S9, E-A8 1.1) y el freno del túnel B (IT-S3 TÚNEL, P-A6 1.4) solo si la OT los nombra: la 011 no es ninguno de los dos */
  [/porton|portal|c-s9/,/porton|portal|c-s9/],[/freno.{0,40}tunel|tunel b/,/freno|tunel|\b016\b/],
  /* v1280: límites y FC de INCLINACIÓN (IT-B10 / IT-B11 → E-A2 2.4 / 3.1; IT-S2 / IT-S3 → E-A8 8.1) solo si la OT habla de inclinación o de no subir / no bajar;
     «límite superior / inferior de ALTURA» (111…) es la medida analógica C-B14 de la autonivelación, sin puente */
  [/inclinac/,/inclinac|\bno (sube|baja)\b|\bsubir\b|\bbajar\b/]];
 const t=TIPO.find(([a])=>a.test(nr(d)));if(!t)return true;
 const id=window.__agOT&&window.__agOT();const L=typeof inc!="undefined"&&Array.isArray(inc)?inc:[];const i=id&&L.find(x=>x.id==id);if(!i)return true;
 const txt=nr([i.desc,i.def,i.com,__oc(i.obs),i.alMag,i.alCod,__ac(i.act)].map(x=>typeof x=="string"?x:JSON.stringify(x||"")).join(" "));
 if(/inclinac/.test(nr(d))&&/limite\s+(superior|inferior|maximo|minimo)?\s*(de\s+)?altura/.test(txt)&&!/inclinac/.test(txt))return false;
 return t[1].test(txt)}catch(_){return true}}
window.agCroquis=function(o){if(!o||typeof o!=="object")return"";if(!puenteAplica(o))return"";const e=busca(o);let h="";
 /* v1204: con elemento activado (puente) primero el puente para sacar la PBB, como en «Puentes» de la PWA; luego recorrido y componente */
 if(o.puente)h+=puenteHTML(o.puente,e);
 if(e){const s=svg(o,e);h+=`<div class="agcrT">📐 ${E(s.tit)}</div><div class="agcrS" onclick="agCroquisZoom(this)">${s.svg}</div>${s.avisos.map(a=>`<div class="agcrA">⚠️ ${E(a)}</div>`).join("")}`}
 else if(o.hilo||o.borna)h+=`<div class="agcrA">Sin recorrido verificado en la PWA para ${E(o.borna||("hilo "+o.hilo))}: no se dibuja croquis.</div>`;
 if(o.comp)h+=compHTML(o.comp);
 return h?`<div class="agcr">${h}</div>`:""};
window.agCroquisZoom=function(el){const o=document.createElement("div");o.className="agcrZ";o.innerHTML=`<div>${el.innerHTML}</div><button type="button">Cerrar</button>`;
 o.onclick=()=>o.remove();document.body.appendChild(o)};
const st=document.createElement("style");st.textContent=`.agcr{margin-top:10px;padding:8px;border-radius:10px;background:#fff;color:#1d1d1f;white-space:normal;border:1px solid #0002}
.agcrT{font-size:12px;font-weight:800;margin:2px 0 6px}.agcrT small{font-weight:600;opacity:.75}.agcrS{cursor:zoom-in}
.agcrA{font-size:12px;color:#8a4b00;background:#fff4e5;border-radius:8px;padding:5px 8px;margin-top:6px}
.agcrP{margin-top:8px}.agcrC{display:flex;gap:10px;align-items:center;margin-top:8px;position:relative}.agcrC[data-src]{cursor:zoom-in}.agcrC img{width:72px;height:72px;object-fit:contain;border-radius:8px;background:#f4f4f4}
.agcrL{position:absolute;left:50px;top:50px;font-size:14px;background:#fff;border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px #0005}.agcrH{opacity:.6;font-size:11px}
.agcrF .agcrFt{color:#fff;font-weight:800;margin-bottom:8px;text-align:center;background:none!important;padding:0!important;max-height:none!important}.agcrF .agcrFi{background:#fff;border-radius:12px;padding:6px;max-width:700px;width:100%;max-height:78vh;overflow:auto;touch-action:pinch-zoom pan-x pan-y}
.agcrF .agcrFi img{width:100%;height:auto;display:block;transform-origin:center;transition:transform .2s}
.agcrZ{position:fixed;inset:0;z-index:2147483000;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px}
.agcrZ>div{background:#fff;border-radius:12px;padding:8px;width:100%;max-width:700px;max-height:82vh;overflow:auto}.agcrZ>button{margin-top:10px;min-height:44px;padding:0 24px;border-radius:10px;font-weight:700}`;
document.head.appendChild(st);
window.agCroquisBusca=busca;
})();
