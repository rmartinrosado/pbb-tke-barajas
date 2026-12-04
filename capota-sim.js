/* ===== v1153 (04/12/2026): SIMULADOR DE LA CAPOTA / DOSEL en la guía de campo (caja «Capota» de Comprobaciones por sistema).
   Vista en PLANTA: cabina, capota con su barra delantera, dos motores IGUALES (mismo repuesto: C-M4 izquierdo y C-M4.1 derecho,
   montados en espejo → giran en sentido contrario para que el movimiento sea sincronizado), cinta sujeta a cada esquina de la
   capota que se enrolla / desenrolla en la polea fijada al piñón de cada motor.
   · AUTO (PLC): E-A1 4.2 / 4.3 desplegar izq./dcha. (hilos 305 / 299), 3.3 / 3.4 recoger izq./dcha. (306 / 300) → inversores
     E-K41/42 (izq.) y E-K43/44 (dcha.) → motores. Guardamotores E-Q4 / E-Q4.1 (2,15 A) → E-A0 2.4.
   · MANUAL (selector CP-S16 en Local/Manual): pulsadores de hombre presente CP-S7 DESPLEGAR (P-A4 3.4) y CP-S8 RECOGER (P-A4 4.4):
     el motor solo gira MIENTRAS se mantiene pulsado.
   · Finales de carrera de giro del MOTOR (desplegado / plegado): cortan la alimentación del motor al final de su recorrido.
     Se ajustan al montar un motor nuevo. Mal ajustados: un lado para antes (capota torcida) o el motor fuerza contra el tope
     (zumba, no arrastra y salta el guardamotor).
   · FC de capota al PLC: C-S15 (izq.) → E-A2 6.4 (hilo 273) · C-S16 (dcha.) → E-A2 7.1 (hilo 274), NC 11-12, folio 59;
     ● = capota echada (desplegada). ===== */
(function(){"use strict";
const S={L:0,R:0,modo:"AUTO",vel:1,orden:0,ordenT:0,man:0,
 lim:{L:{r:0,d:100},R:{r:0,d:100}},       /* % del recorrido donde actúa el FC interno del motor (plegado r / desplegado d) */
 qL:true,qR:true,fzL:0,fzR:0,rotL:0,rotR:0,run:{L:0,R:0}};
const TMAX=12;                            /* s de recorrido completo a velocidad 1× */
const $=(r,s)=>r.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fc=(p)=>p>3;                        /* C-S15 / C-S16: ● cuando la capota NO está recogida (echada) */
function motorPuede(lado,dir){const p=S[lado],l=S.lim[lado];
 if(dir>0)return p<Math.min(l.d,100)-0.01?"gira":(l.d>100.5?"tope":"fc");
 return p>Math.max(l.r,0)+0.01?"gira":(l.r<-0.5?"tope":"fc")}
function paso(dt){const dir=S.modo=="AUTO"?S.orden:S.man;S.run.L=S.run.R=0;
 if(dir){["L","R"].forEach(k=>{const q=k=="L"?"qL":"qR";if(!S[q])return;const m=motorPuede(k,dir);
  if(m=="gira"){const v=100/TMAX*S.vel*dt;S[k]=Math.max(0,Math.min(100,S[k]+dir*v));const lim=dir>0?Math.min(S.lim[k].d,100):Math.max(S.lim[k].r,0);
   if(dir>0&&S[k]>lim)S[k]=lim;if(dir<0&&S[k]<lim)S[k]=lim;S.run[k]=dir;S[k=="L"?"rotL":"rotR"]+=(k=="L"?1:-1)*dir*dt*360*S.vel;S[k=="L"?"fzL":"fzR"]=0}
  else if(m=="tope"){S.run[k]=dir*0.001;const f=k=="L"?"fzL":"fzR";S[f]+=dt;if(S[f]>2.5){S[q]=false;S[f]=0;aviso(`⚡ Salta ${k=="L"?"E-Q4":"E-Q4.1"}: el motor ${k=="L"?"C-M4":"C-M4.1"} forzaba contra el tope (FC de giro desplegado/plegado pasado de recorrido)`)}}
  else{S[k=="L"?"fzL":"fzR"]=0}})}
 if(S.modo=="AUTO"&&S.orden){S.ordenT+=dt;const fin=["L","R"].every(k=>!S[k=="L"?"qL":"qR"]||motorPuede(k,S.orden)=="fc"); /* contra el tope el PLC sigue dando orden hasta su tiempo máximo */
  if((fin&&S.ordenT>0.3)||S.ordenT>TMAX/S.vel*1.4){S.orden=0;S.ordenT=0;S.fzL=S.fzR=0}}}
let AV="";let AVt=0;function aviso(t){AV=t;AVt=Date.now()}
function estado(){const d=Math.abs(S.L-S.R);const a=[];
 if(!S.qL||!S.qR)a.push(["er",`Guardamotor disparado (${[!S.qL?"E-Q4":"",!S.qR?"E-Q4.1":""].filter(Boolean).join(" y ")}) → E-A0 2.4 apagado. Rearma tras corregir el ajuste.`]);
 if(d>4)a.push(["er",`Capota TORCIDA: izquierda ${S.L.toFixed(0)} % · derecha ${S.R.toFixed(0)} %. Un FC de giro del motor está desajustado.`]);
 const lt=["L","R"].filter(k=>S.lim[k].d<99||S.lim[k].r>1||S.lim[k].d>100.5||S.lim[k].r<-0.5);
 if(lt.length)a.push(["av","Ajuste de FC de giro fuera de punto en "+lt.map(k=>k=="L"?"C-M4 (izq.)":"C-M4.1 (dcha.)").join(" y ")+"."]);
 if(!a.length)a.push(["ok","Ambos lados sincronizados · cintas iguales · capota paralela a la cabina."]);return a}
/* ---------- dibujo en planta ---------- */
function svg(){const y0=214,K=1.55;const yL=y0-S.L*K,yR=y0-S.R*K;const xL=70,xR=290;
 const rL=10+(100-S.L)*0.09,rR=10+(100-S.R)*0.09;              /* cinta enrollada en la polea: más radio = más recogida */
 const on=(k)=>S.run[k]&&Math.abs(S.run[k])>0.5,dirTx=k=>S.run[k]>0.5?"⟳":S.run[k]<-0.5?"⟲":"";
 const pli=[];const n=7;for(let i=1;i<n;i++){const t=i/n;pli.push(`<line x1="${xL}" y1="${y0+(yL-y0)*t}" x2="${xR}" y2="${y0+(yR-y0)*t}" stroke="#9e9e9e" stroke-width="1" stroke-dasharray="3 3"/>`)}
 const motor=(x,k,nom,rot,r)=>{const run=on(k),fz=k=="L"?S.fzL:S.fzR,q=k=="L"?S.qL:S.qR;
  return `<g><rect x="${x-24}" y="${y0+14}" width="48" height="26" rx="5" fill="${!q?"#c62828":fz>0?"#ef6c00":run?"#2e7d32":"#546e7a"}"/>
  <text x="${x}" y="${y0+31}" font-size="10" font-weight="800" fill="#fff" text-anchor="middle">${nom}</text>
  <g transform="rotate(${rot.toFixed(1)} ${x} ${y0})"><circle cx="${x}" cy="${y0}" r="${r.toFixed(1)}" fill="#ffb74d" stroke="#e65100" stroke-width="2"/>
  <line x1="${x}" y1="${y0}" x2="${x+r}" y2="${y0}" stroke="#5d4037" stroke-width="2"/><circle cx="${x}" cy="${y0}" r="3" fill="#5d4037"/></g>
  ${run?`<text x="${x+(k=="L"?-32:32)}" y="${y0+4}" font-size="18" text-anchor="middle" fill="#2e7d32">${dirTx(k)}</text>`:""}
  ${fz>0?`<text x="${x}" y="${y0+54}" font-size="10" text-anchor="middle" fill="#ef6c00" font-weight="800">ZUMBA · FORZANDO</text>`:""}</g>`};
 return `<svg viewBox="0 0 360 300" class="cssvg" role="img" aria-label="Capota en planta">
 <rect x="0" y="0" width="360" height="36" fill="rgba(2,136,209,.12)"/><text x="180" y="22" font-size="11" text-anchor="middle" fill="#0277bd" font-weight="700">✈ AVIÓN (lado de atraque)</text>
 <polygon points="${xL},${y0} ${xR},${y0} ${xR},${yR} ${xL},${yL}" fill="rgba(255,122,26,.16)" stroke="none"/>${pli.join("")}
 <line x1="${xL}" y1="${yL}" x2="${xR}" y2="${yR}" stroke="${Math.abs(S.L-S.R)>4?"#c62828":"#ff7a1a"}" stroke-width="6" stroke-linecap="round"/>
 <text x="180" y="${Math.min(yL,yR)-8}" font-size="10" text-anchor="middle" fill="#e65100" font-weight="800">BARRA DELANTERA DE LA CAPOTA</text>
 <line x1="${xL}" y1="${y0-rL}" x2="${xL}" y2="${yL}" stroke="#263238" stroke-width="3"/><line x1="${xR}" y1="${y0-rR}" x2="${xR}" y2="${yR}" stroke="#263238" stroke-width="3"/>
 <circle cx="${xL}" cy="${yL}" r="5" fill="#263238"/><circle cx="${xR}" cy="${yR}" r="5" fill="#263238"/>
 <text x="${xL-8}" y="${(y0+yL)/2}" font-size="9" text-anchor="end" fill="#263238">cinta</text><text x="${xR+8}" y="${(y0+yR)/2}" font-size="9" fill="#263238">cinta</text>
 <rect x="40" y="${y0+44}" width="280" height="36" rx="6" fill="rgba(127,127,127,.18)" stroke="#78909c"/><text x="180" y="${y0+66}" font-size="11" text-anchor="middle" fill="#455a64" font-weight="700">CABINA (vista en planta)</text>
 ${motor(xL,"L","C-M4",S.rotL,rL)}${motor(xR,"R","C-M4.1",S.rotR,rR)}
 <g font-size="10" font-weight="800"><rect x="4" y="${y0-12}" width="34" height="16" rx="4" fill="${fc(S.L)?"#2e7d32":"#455a64"}"/><text x="21" y="${y0}" fill="#fff" text-anchor="middle">S15</text>
 <rect x="322" y="${y0-12}" width="34" height="16" rx="4" fill="${fc(S.R)?"#2e7d32":"#455a64"}"/><text x="339" y="${y0}" fill="#fff" text-anchor="middle">S16</text></g>
 </svg>`}
const led=(on,t,s,col)=>`<span class="csled${on?" on":""}" style="${on?`--c:${col||"#43a047"}`:""}"><i></i><b>${t}</b><small>${s}</small></span>`;
function plc(){const d=S.modo=="AUTO"?S.orden:S.man;const dl=d>0&&S.qL,dr=d>0&&S.qR,rl=d<0&&S.qL,rr=d<0&&S.qR;
 return `<div class="csplc"><div><h5>Entradas</h5>${led(S.modo=="MAN"&&S.man>0,"P-A4 3.4","CP-S7 desplegar")}${led(S.modo=="MAN"&&S.man<0,"P-A4 4.4","CP-S8 recoger")}
 ${led(fc(S.L),"E-A2 6.4","C-S15 izq. · hilo 273")}${led(fc(S.R),"E-A2 7.1","C-S16 dcha. · hilo 274")}${led(S.qL&&S.qR,"E-A0 2.4","E-Q4 / E-Q4.1 cerrados")}</div>
 <div><h5>Salidas → inversores</h5>${led(dl,"E-A1 4.2","desplegar izq. → E-K41/42","#ff7a1a")}${led(dr,"E-A1 4.3","desplegar dcha. → E-K43/44","#ff7a1a")}
 ${led(rl,"E-A1 3.3","recoger izq. → E-K41/42","#1e88e5")}${led(rr,"E-A1 3.4","recoger dcha. → E-K43/44","#1e88e5")}</div></div>`}
function barras(){const b=(k,n)=>{const p=S[k];const l=S.lim[k];
  return `<div class="csbar"><span>${n}</span><div><i style="width:${p}%"></i><em class="lr" style="left:${Math.max(0,Math.min(100,l.r))}%"></em><em class="ld" style="left:${Math.max(0,Math.min(100,l.d))}%"></em></div><b>${p.toFixed(0)} %</b></div>`};
 return b("L","Izq. C-M4")+b("R","Dcha. C-M4.1")}
function ajustes(){const r=(k,c,t)=>`<label class="csaj"><span>${t}</span><input type="range" min="${c=="r"?-8:80}" max="${c=="r"?20:108}" step="1" value="${S.lim[k][c]}" data-aj="${k}${c}"><b>${S.lim[k][c]} %</b></label>`;
 return `${r("L","d","FC giro desplegado · C-M4 izq.")}${r("R","d","FC giro desplegado · C-M4.1 dcha.")}${r("L","r","FC giro plegado · C-M4 izq.")}${r("R","r","FC giro plegado · C-M4.1 dcha.")}`}
const PASOS=`<ol class="cspas">
<li><b>Seguridad y modo:</b> sin avión acoplado, selector <b>CP-S16 en Local/Manual</b>. Con el motor nuevo montado, cinta sujeta a la esquina de la capota y enrollada en la polea del piñón (mismo número de vueltas en los dos lados).</li>
<li><b>Sentido de giro:</b> los dos motores son el mismo repuesto montados en espejo: con <b>CP-S7 DESPLEGAR</b> la izquierda (C-M4) y la derecha (C-M4.1) giran en sentidos contrarios y las dos cintas desenrollan. Si un lado enrolla al desplegar, invertir fases en su borna de motor (no en el PLC).</li>
<li><b>Plegado (recogido):</b> mantener <b>CP-S8 RECOGER</b> hasta el tope de la capota. Ajustar el <b>FC de giro de plegado</b> de cada motor para que CORTE el motor justo al llegar, sin forzar (si zumba contra el tope, salta E-Q4 / E-Q4.1). La barra debe quedar paralela a la cabina.</li>
<li><b>Desplegado:</b> mantener <b>CP-S7 DESPLEGAR</b> y ajustar el <b>FC de giro de desplegado</b> de cada motor para que los dos corten en el mismo punto (cinta tensa por igual, barra paralela). Si un lado se adelanta, ese FC corta tarde; si se queda atrás, corta pronto.</li>
<li><b>FC de capota al PLC:</b> comprobar en E-A2 que <b>6.4 (C-S15)</b> y <b>7.1 (C-S16)</b> cambian a la vez (● = capota echada).</li>
<li><b>Prueba final en AUTO:</b> CP-S16 a Remoto/Auto, ciclo completo desplegar y recoger: E-A1 4.2/4.3 y 3.3/3.4 dan salida juntas, los dos motores paran por su FC y la capota llega paralela en los dos extremos. Comprobar que E-Q4 / E-Q4.1 no calientan.</li></ol>`;
function html(){return `<div class="csw" id="capSim">
 <div class="cshd"><b>🎬 Simulación de la capota / dosel · vista en planta</b><small>Dos motores iguales (C-M4 izq. · C-M4.1 dcha.) en espejo · cinta a cada esquina enrollada en la polea del piñón</small></div>
 <div class="csmodo"><button type="button" data-m="AUTO">AUTO · PLC</button><button type="button" data-m="MAN">MANUAL · CP-S16 Local</button></div>
 <div class="csdib"></div><div class="csbars"></div><div class="csest"></div>
 <div class="csbot"><button type="button" class="csx" data-d="1">▲ DESPLEGAR<small>CP-S7</small></button><button type="button" class="csx" data-d="-1">▼ RECOGER<small>CP-S8</small></button></div>
 <div class="csnota"></div>
 <label class="csvel"><span>Velocidad de la simulación</span><input type="range" min="0.25" max="4" step="0.25" value="${S.vel}"><b>${S.vel}×</b></label>
 <div class="csplcw"></div>
 <details class="csdet"><summary>🔧 Ajuste de los FC de giro de los motores (motor nuevo)</summary><div class="csajw">${ajustes()}</div>
  <div class="csfall"><button type="button" data-f="nuevo">Motor nuevo sin ajustar</button><button type="button" data-f="corto">FC dcha. corta pronto</button><button type="button" data-f="largo">FC izq. pasado (fuerza)</button><button type="button" data-f="ok">Ajuste correcto</button></div></details>
 <details class="csdet" open><summary>✅ Actuación final de ajuste para que queden sincronizados</summary>${PASOS}</details></div>`}
function pinta(w){$(w,".csdib").innerHTML=svg();$(w,".csbars").innerHTML=barras();$(w,".csplcw").innerHTML=plc();
 $(w,".csest").innerHTML=estado().map(([c,t])=>`<div class="cse ${c}">${esc(t)}</div>`).join("")+(AV&&Date.now()-AVt<6000?`<div class="cse er">${esc(AV)}</div>`:"");
 w.querySelectorAll(".csmodo button").forEach(b=>b.classList.toggle("on",b.dataset.m==S.modo));
 const n=$(w,".csnota");n.textContent=S.modo=="AUTO"?(S.orden?`PLC dando orden de ${S.orden>0?"DESPLEGAR":"RECOGER"} a los dos motores · paran por su FC de giro`:"AUTO: toca DESPLEGAR o RECOGER y el PLC hace el ciclo completo."):"MANUAL (hombre presente): MANTÉN pulsado el botón; al soltar, el motor para.";
 w.querySelectorAll(".csx").forEach(b=>b.classList.toggle("on",(S.modo=="AUTO"?S.orden:S.man)==Number(b.dataset.d)))}
function monta(d){if(d.querySelector("#capSim"))return;const div=document.createElement("div");div.innerHTML=html();const w=div.firstElementChild;d.appendChild(w);
 w.querySelectorAll(".csmodo button").forEach(b=>b.onclick=e=>{e.preventDefault();S.modo=b.dataset.m;S.orden=0;S.man=0;pinta(w)});
 w.querySelectorAll(".csx").forEach(b=>{const d=Number(b.dataset.d);
  const ini=e=>{e.preventDefault();if(S.modo=="AUTO"){S.orden=S.orden==d?0:d;S.ordenT=0}else{S.man=d}pinta(w)};
  const fin=e=>{if(S.modo=="MAN"){S.man=0;pinta(w)}};
  b.addEventListener("pointerdown",ini);["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,fin));b.addEventListener("contextmenu",e=>e.preventDefault())});
 const v=$(w,".csvel input");v.oninput=()=>{S.vel=Number(v.value);$(w,".csvel b").textContent=S.vel+"×"};
 const aj=$(w,".csajw");aj.addEventListener("input",e=>{const i=e.target.closest("input[data-aj]");if(!i)return;const k=i.dataset.aj[0],c=i.dataset.aj[1];S.lim[k][c]=Number(i.value);i.nextElementSibling.textContent=i.value+" %"});
 w.querySelectorAll(".csfall button").forEach(b=>b.onclick=e=>{e.preventDefault();const f=b.dataset.f;
  if(f=="nuevo")S.lim={L:{r:-5,d:92},R:{r:6,d:104}};if(f=="corto")S.lim={L:{r:0,d:100},R:{r:0,d:85}};if(f=="largo")S.lim={L:{r:0,d:106},R:{r:0,d:100}};if(f=="ok"){S.lim={L:{r:0,d:100},R:{r:0,d:100}};S.qL=S.qR=true}
  aj.innerHTML=ajustes();pinta(w)});
 pinta(w)}
let last=0;function bucle(t){const w=document.getElementById("capSim");const dt=last?Math.min(0.1,(t-last)/1000):0;last=t;
 if(w&&w.isConnected){const antes=JSON.stringify([S.L,S.R,S.orden,S.man,S.qL,S.qR,S.fzL>0,S.fzR>0]);paso(dt);
  if(S.run.L||S.run.R||S.orden||S.man||antes!==JSON.stringify([S.L,S.R,S.orden,S.man,S.qL,S.qR,S.fzL>0,S.fzR>0])||(AV&&Date.now()-AVt<6200))pinta(w)}
 requestAnimationFrame(bucle)}
requestAnimationFrame(bucle);
/* rearme del guardamotor: tocar el aviso rojo con el ajuste ya corregido */
document.addEventListener("click",e=>{const x=e.target.closest&&e.target.closest("#capSim .cse.er");if(!x)return;if(!S.qL||!S.qR){S.qL=S.qR=true;AV="";const w=document.getElementById("capSim");if(w)pinta(w)}});
const pon=()=>document.querySelectorAll("details.sisd").forEach(d=>{const b=d.querySelector(":scope>summary b");if(b&&/^capota/i.test(b.textContent.trim()))monta(d)});
new MutationObserver(()=>{try{pon()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});try{pon()}catch(e){}
window.capotaSim={S,monta};
const st=document.createElement("style");st.textContent=`
#capSim{margin:10px 0 4px;border:1.5px solid rgba(255,122,26,.5);border-radius:14px;padding:10px;background:var(--card,#fff)}
#capSim .cshd b{display:block;font-size:14.5px}#capSim .cshd small{display:block;font-size:11.5px;opacity:.7;margin-top:2px}
#capSim .csmodo{display:flex;gap:6px;margin:8px 0}#capSim .csmodo button{flex:1;margin:0!important;padding:9px 6px!important;border-radius:999px!important;font-weight:800!important;font-size:12.5px!important;background:transparent!important;color:inherit!important;border:1.5px solid rgba(127,127,127,.45)!important}
#capSim .csmodo button.on{background:#6d28d9!important;color:#fff!important;border-color:#6d28d9!important}
#capSim .cssvg{width:100%;height:auto;display:block;border-radius:10px;background:rgba(127,127,127,.06)}
#capSim .csbar{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:12px}#capSim .csbar>span{flex:0 0 82px;font-weight:700}#capSim .csbar>b{flex:0 0 42px;text-align:right;font-variant-numeric:tabular-nums}
#capSim .csbar>div{position:relative;flex:1;height:12px;border-radius:999px;background:rgba(127,127,127,.2);overflow:visible}#capSim .csbar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#ff7a1a,#6d28d9)}
#capSim .csbar em{position:absolute;top:-3px;width:3px;height:18px;border-radius:2px;transform:translateX(-1px)}#capSim .csbar em.lr{background:#1e88e5}#capSim .csbar em.ld{background:#2e7d32}
#capSim .cse{font-size:12.5px;line-height:1.35;border-radius:10px;padding:7px 10px;margin:6px 0}#capSim .cse.ok{background:rgba(46,125,50,.12);color:#2e7d32}#capSim .cse.av{background:rgba(239,108,0,.12);color:#e65100}#capSim .cse.er{background:rgba(198,40,40,.12);color:#c62828;font-weight:700;cursor:pointer}
#capSim .csbot{display:flex;gap:10px;margin:8px 0 4px}#capSim .csx{flex:1;margin:0!important;padding:16px 8px!important;border-radius:16px!important;font-weight:900!important;font-size:16px!important;color:#fff!important;border:0!important;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none;display:flex!important;flex-direction:column;align-items:center;gap:2px}
#capSim .csx small{font-size:11px;font-weight:700;opacity:.85}#capSim .csx[data-d="1"]{background:#ef6c00!important}#capSim .csx[data-d="-1"]{background:#1e88e5!important}#capSim .csx.on{box-shadow:0 0 0 4px rgba(255,255,255,.7) inset,0 0 0 3px #2e7d32;transform:scale(.98)}
#capSim .csnota{font-size:12px;opacity:.8;text-align:center;margin:2px 0 6px}
#capSim .csvel{display:flex;align-items:center;gap:8px;font-size:12px;margin:4px 0 8px}#capSim .csvel span{flex:0 0 auto;font-weight:700}#capSim .csvel input,#capSim .csaj input{flex:1;margin:0!important;min-width:0}#capSim .csvel b,#capSim .csaj b{flex:0 0 42px;text-align:right}
#capSim .csplc{display:grid;grid-template-columns:1fr 1fr;gap:8px}#capSim .csplc h5{margin:4px 0;font-size:11.5px;letter-spacing:1px;text-transform:uppercase;opacity:.7}
#capSim .csled{display:flex;align-items:center;gap:6px;margin:3px 0;font-size:11.5px;line-height:1.2}#capSim .csled i{flex:none;width:11px;height:11px;border-radius:50%;background:rgba(127,127,127,.35)}
#capSim .csled.on i{background:var(--c);box-shadow:0 0 8px var(--c)}#capSim .csled b{flex:none;font-family:ui-monospace,Menlo,monospace}#capSim .csled small{opacity:.7;min-width:0}
#capSim .csdet{margin-top:10px;border-top:1px solid rgba(127,127,127,.3);padding-top:6px}#capSim .csdet>summary{cursor:pointer;font-weight:800;font-size:13px;padding:4px 0}
#capSim .csaj{display:flex;align-items:center;gap:8px;font-size:12px;margin:6px 0}#capSim .csaj span{flex:0 0 46%;min-width:0}
#capSim .csfall{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#capSim .csfall button{flex:1 1 45%;margin:0!important;padding:8px!important;border-radius:10px!important;font-size:12px!important;font-weight:700!important}
#capSim .cspas{margin:6px 0 0;padding-left:20px}#capSim .cspas li{font-size:12.5px;line-height:1.45;margin:4px 0}`;document.head.appendChild(st);
})();
