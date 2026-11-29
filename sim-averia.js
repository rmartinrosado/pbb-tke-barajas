/* ===== v970: SIMULADOR CHECK · «SIMULAR AVERÍA» (27/11/2026) =====
   Un simulador de verdad sobre la potencia del esquema rev. J (árbol POT del simulador):
   1) RECORRIDO: se elige ORIGEN (red 400 V del CBTH o SAI) y DESTINO (cualquier protección, contactor o carga). Se traza el camino
      y todo lo que cuelga del destino (p. ej. los tres ramales de focos detrás de E-K15).
   2) CONFIGURAR: cada elemento lleva un check «funciona». Quitándolo se elige CÓMO falla (corto franco, derivación, corte, fundido,
      disparado, no cierra…). Se pueden marcar VARIOS a la vez (averías combinadas). La orden del PLC (E-A0 2.4 → hilo 291 → bobina)
      también se puede fallar.
   3) MARCHA: recorre el circuito por fases (rearme → activar la PBB → en servicio / mover) y enseña, paso a paso, por dónde llega
      la tensión, qué protección dispara, cuándo, y si hay «fogonazo» por falta de selectividad a través del trafo P-T1.
   4) ANALIZAR: con lo OBSERVADO EN CAMPO (qué protecciones saltan y cuándo, prueba con el hilo 291 suelto) prueba todas las averías
      posibles del recorrido, se queda con las que dan los mismos síntomas, marca el PUNTO SOSPECHOSO en el recorrido y da las
      COMPROBACIONES DE CAMPO para confirmarlo.
   Caso precargado: PBB 586 · OT 611200 (real campo): «E-Q15 y E-Q15.1 saltan cuando se enciende la pasarela · fogonazo en E-Q15». */
(function(){"use strict";
if(typeof POT==="undefined"||window.ES507)return;
const $=s=>document.querySelector(s),E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- modelo: árbol POT + ramales de focos (folio 24) + mando de E-K15 (folio 53) ---------- */
const EXT=[
 {id:"fx54",p:"k15",tipo:"cond",mov:1,nm:"E-X54 → EET-W1 → ET-X51",t:"Ramal focos bajo túnel",d:"Manguera EET-W1 por el túnel telescópico",u:"230",f:24,caja:"ET-X51"},
 {id:"fet3",p:"fx54",tipo:"carga",foco:1,nm:"ET-E3",t:"Foco 300 W bajo túnel (ET-W3)",u:"230",f:24,caja:"ET-X51"},
 {id:"fet4",p:"fx54",tipo:"carga",foco:1,nm:"ET-E4",t:"Foco 300 W bajo túnel (ET-W4)",u:"230",f:24,caja:"ET-X51"},
 {id:"fx59",p:"k15",tipo:"cond",mov:1,nm:"E-X59 → EP-W1 → P-X51",t:"Ramal focos bajo cabina",d:"Manguera EP-W1 por el giro de cabina (comparte recorrido con el flash C-H1)",u:"230",f:24,caja:"P-X51"},
 {id:"fce7",p:"fx59",tipo:"carga",foco:1,nm:"C-E7",t:"Foco 300 W bajo cabina izquierdo (P-W4)",u:"230",f:24,caja:"P-X51"},
 {id:"fce8",p:"fx59",tipo:"carga",foco:1,nm:"C-E8",t:"Foco 300 W bajo cabina derecho (P-W5)",u:"230",f:24,caja:"P-X51"},
 {id:"fx57",p:"k15",tipo:"cond",mov:1,nm:"E-X57 → EC-W1 → C-X51",t:"Ramal foco exterior de cabina",d:"Manguera EC-W1 por el giro de cabina",u:"230",f:24,caja:"C-X51"},
 {id:"fce9",p:"fx57",tipo:"carga",foco:1,nm:"C-E9",t:"Foco 300 W exterior de cabina (C-W11)",u:"230",f:24,caja:"C-X51"}];
const CTRL={k15:[
 {id:"c_pa4",nm:"Orden de iluminación exterior",t:"Pulsador del pupitre / al activar la PBB → P-A4 mód. 2 LED 1",f:83},
 {id:"c_a0",nm:"E-A0 2.4 · OUT04",t:"Salida «Iluminación exterior» del PLC (LED E-A0 mód. 2 LED 4)",f:53},
 {id:"c_291",nm:"Hilo 291 → E-K15 A1",t:"Bobina 24 VDC · A2 al común 205",f:53}]};
const N={},HIJ={};
POT.forEach(n=>{if(n.ind)return;const leaf=!POT.some(x=>x.p===n.id)&&!EXT.some(x=>x.p===n.id);
 const tipo=n.p==null?"fuente":n.id==="t1"?"trafo":n.s===1?"prot":n.s===2?"cont":leaf?"carga":"cond";
 N[n.id]={id:n.id,p:n.p,tipo,nm:n.nm||(n.t||"").replace(/^\+/,"").split(/\s/)[0],t:n.t,d:n.d,u:n.u,f:n.f,ord:n.ord||(n.s===2&&!n.seg),seg:n.seg,coil:n.coil,dep:n.dep,
  dif:/diferencial|30 mA/.test((n.t||"")+(n.d||""))}});
EXT.forEach(n=>N[n.id]=Object.assign({},n));
Object.values(N).forEach(n=>{if(n.p&&N[n.p])(HIJ[n.p]=HIJ[n.p]||[]).push(n.id)});
Object.entries(CTRL).forEach(([k,L])=>L.forEach(c=>N[c.id]=Object.assign({tipo:"ctrl",de:k,u:"24dc"},c)));
const anc=id=>{const r=[];let n=N[id];while(n&&n.p){r.push(n.p);n=N[n.p]}return r};
const sub=id=>{const r=[id];(HIJ[id]||[]).forEach(h=>r.push(...sub(h)));return r};
const MODOS={fuente:{sin:"Sin tensión"},prot:{disp:"Disparado / abierto",aver:"Averiado (dispara sin carga)"},trafo:{abierto:"Bobinado cortado",corto:"Corto en el bobinado"},
 cont:{nocierra:"No cierra (bobina o contactos)",corto:"Corto entre polos (en el contactor)"},cond:{corte:"Corte (hilo suelto o roto)",corto:"Corto franco entre conductores",cortoT:"Corto franco con fogonazo (cae también la protección de arriba)",deriv:"Derivación a tierra",pell:"Pellizco: corto solo al mover"},
 carga:{abierto:"Fundido / abierto",corto:"Corto franco (lámpara o portalámparas)",cortoT:"Corto franco con fogonazo (cae también la protección de arriba)",deriv:"Derivación a la carcasa"},ctrl:{sin:"Sin orden / cortado"}};
const modos=n=>{const m=Object.assign({},MODOS[n.tipo]||{});if(n.tipo==="cond"&&!n.mov)delete m.pell;return m};
/* probabilidad previa de cada avería (orden de las hipótesis) */
const PESO=(n,m)=>m==="cortoT"?PESO(n,"corto")*.9:m==="corto"?(n.foco?6:n.tipo==="carga"?4:n.tipo==="cond"?(n.mov?3:1.2):n.tipo==="cont"?1.5:1):m==="pell"?2.5:m==="deriv"?(n.foco?2:1.5):m==="aver"?.8:1;
const MOM={1:"al rearmar",2:"al activar la PBB",3:"al cabo de un rato",4:"al mover la pasarela"};

/* ---------- simulación ---------- */
function simula(F,man){const trip={},ev=[],flags={fog:false};let fase=0;
 const ctrlOK=id=>(CTRL[id]||[]).every(c=>!F[c.id]&&!(c.id==="c_291"&&man.p291));
 const cerrado=id=>{const n=N[id];if(F[id]==="nocierra")return false;if(fase<2)return false;
  if(n.ord&&!(man.act&&ctrlOK(id)))return false;if(n.dep&&n.dep.some(d=>!vivo(d)))return false;return true};
 const pasa=id=>{const n=N[id];if(!n)return false;if(n.tipo==="fuente")return !F[id];if(n.tipo==="prot")return !trip[id]&&F[id]!=="disp";
  if(n.tipo==="trafo")return F[id]!=="abierto";if(n.tipo==="cont")return cerrado(id);if(n.tipo==="cond")return F[id]!=="corte";if(n.tipo==="carga")return F[id]!=="abierto";return true};
 const entra=id=>{const n=N[id];return n.p?vivo(n.p):true}; /* tensión a la entrada del elemento */
 function vivo(id){const n=N[id];if(!n)return false;if(!pasa(id))return false;return n.p?vivo(n.p):true}
 const dispara=(id,modo,fr)=>{const A=anc(id);
  if(modo==="aver"){trip[id]=fase;ev.push({f:fase,tx:`${N[id].nm} dispara sin defecto aguas abajo: protección averiada`,id});return}
  if(modo==="deriv"){const d=A.find(a=>N[a].tipo==="prot"&&N[a].dif&&!trip[a]);if(d){trip[d]=fase;ev.push({f:fase,tx:`${N[d].nm} (diferencial) dispara por la fuga a tierra en ${N[id].nm}`,id:d});return}}
  const p1=A.find(a=>N[a].tipo==="prot"&&!trip[a]&&F[a]!=="disp");if(!p1)return;trip[p1]=fase;
  ev.push({f:fase,tx:`${N[p1].nm} dispara: ${modo==="deriv"?"sobrecarga por la derivación":"cortocircuito"} en ${N[id].nm}`,id:p1});
  if(fr){const it=A.indexOf("t1"),ip=A.indexOf(p1);if(it>ip){const p2=A.slice(it).find(a=>N[a].tipo==="prot"&&!trip[a]);
   if(p2){trip[p2]=fase;flags.fog=true;ev.push({f:fase,tx:`${N[p2].nm} cae a la vez (fogonazo): la corriente de corto del secundario pasa al primario del trafo P-T1 y no hay selectividad`,id:p2})}}}};
 const fallos=Object.entries(F);
 for(fase=1;fase<=4;fase++){if(fase===2&&!man.act)continue;if(fase===4&&!man.mover)continue;if(fase===3&&!man.rato)continue;
  ev.push({f:fase,cab:1,tx:fase===1?"Rearme: protecciones armadas, PBB en reposo":fase===2?"Activar la PBB: seguridades OK"+(man.act?" · el PLC da la orden de iluminación exterior"+(man.p291?" (pero el hilo 291 está suelto: E-K15 no recibe la orden)":""):""):fase===3?"En servicio un rato":"Se mueve la pasarela (telescopar, girar cabina)"});
  if(fase===2){Object.keys(CTRL).forEach(k=>{if(entra(k)){const ok=ctrlOK(k);ev.push({f:2,tx:ok?`${N[k].nm} recibe la orden y cierra`:`${N[k].nm} sin orden: no cierra`,id:k})}})}
  let otra=true,vuelta=0;while(otra&&vuelta++<8){otra=false;
   for(const [id,m] of fallos){const n=N[id];if(!n||trip["_"+id])continue;
    let sale=false,fr=false;
    if(m==="aver"&&entra(id)){sale=true}
    /* v978: «corto» dispara solo la protección más cercana; «cortoT» (con fogonazo) arrastra también la de arriba del trafo */
    else if(m==="corto"||m==="cortoT"){sale=entra(id);fr=m==="cortoT"}
    else if(m==="pell"&&fase===4)sale=entra(id);
    else if(m==="deriv"&&(fase>=3||N[id]&&anc(id).some(a=>N[a].dif)))sale=entra(id)&&(fase>=3||anc(id).some(a=>N[a].dif&&!trip[a]));
    if(sale){trip["_"+id]=1;dispara(id,m,fr);otra=true}}}}
 const T={};Object.keys(trip).forEach(k=>{if(k[0]!=="_")T[k]=trip[k]});
 fase=man.act?2:1;const V={};Object.keys(N).forEach(id=>{if(N[id].tipo!=="ctrl")V[id]=vivo(id)});
 return {trip:T,ev,fog:flags.fog,vivo:V}}

/* ---------- estado de la pantalla ---------- */
const S={nA:0,nM:0,caso:"lib",org:"red",dst:"auto",F:{},man:{act:true,p291:false,rato:false,mover:false},obs:{trip:{},p291:"",fog:false},res:null,ana:null,anim:0};
/* v977: cada simulación empieza NUEVA (sin averías, sin observado, sin resultados de la anterior) */
function fresco(){S.caso="lib";S.org="red";S.dst="auto";S.F={};S.man={act:true,p291:false,rato:false,mover:false};S.obs={trip:{},p291:"",fog:false};S.res=null;S.ana=null;S.anim++}
function caso586(){S.caso="586";S.org="red";S.dst="auto";S.F={};S.man={act:true,p291:false,rato:false,mover:false};
 S.obs={trip:{q15:2,q151:2},p291:"",fog:true};S.res=null;S.ana=null}
function ot586(){try{let L=[];try{if(window.parent!==window){const x=window.parent.eval("typeof inc!='undefined'?inc:null");if(Array.isArray(x))L=x}}catch(_){}
 if(!L.length)L=JSON.parse(localStorage.getItem("pbb_inc")||"[]");return L.find(o=>o&&String(o.orden)==="611200")||L.find(o=>o&&String(o.pos)==="586"&&o.estado==="abierta")||null}catch(e){return null}}
/* v974: DESTINO AUTOMÁTICO · en una avería no se sabe dónde está: el recorrido llega hasta la protección MÁS ALTA que salta
   (la más cercana al origen) y se analiza todo lo que cuelga de ella. Solo se elige un destino si se sabe qué elemento no funciona. */
const raiz=id=>anc(id).slice(-1)[0]||id;
const RAICES=()=>Object.values(N).filter(n=>n.tipo==="fuente").map(n=>n.id);
/* v977: con «Automático» el origen también se elige solo (red o SAI, según de dónde cuelga la protección que salta) */
const dstEf=()=>{if(S.dst!=="auto")return S.dst;const ks=Object.keys(S.obs.trip).filter(k=>N[k]);if(!ks.length)return null;
 const d=ks.sort((a,b)=>anc(a).length-anc(b).length)[0];S.org=raiz(d);return d};
const ruta=d=>{const a=anc(d).reverse().filter(x=>sub(S.org).includes(x));return [...a,d]};
/* v977: sin nada observado se presenta TODA la instalación de alimentación (red 400 V y SAI), con todos sus componentes */
const vista=()=>{const d=dstEf();if(!d)return {r:[],s:RAICES().flatMap(x=>sub(x)),d:null,todo:true};return {r:ruta(d),s:sub(d).slice(1),d}};
const protsVista=()=>{if(S.dst==="auto")return RAICES().flatMap(x=>sub(x)).filter(id=>N[id].tipo==="prot");const {r,s}=vista();return [...r,...s].filter(id=>N[id].tipo==="prot")};

/* ---------- pintado ---------- */
const st=document.createElement("style");st.textContent=`
#sim .sh{font:700 18px var(--f-disp);letter-spacing:.4px;margin:2px 0 6px;display:flex;align-items:center;gap:8px}
#sim .sh b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:6px;background:var(--accent);color:#fff;font-size:14px}
#sim .sbx{border:1px solid var(--line);border-radius:10px;padding:10px;margin:0 0 10px;background:var(--panel)}
#sim .scaso{font-size:14px;line-height:1.4}#sim .scaso q{display:block;margin:6px 0;padding:8px 10px;border-left:3px solid var(--warn);background:var(--warnBg);border-radius:6px;quotes:none;font-style:italic}
#sim .srow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0}#sim .srow label{font-size:13px;color:var(--muted);min-width:56px}
#sim select{font:500 15px var(--f-body);padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--fg);flex:1;min-width:0;max-width:100%}
#sim .nod{position:relative;margin:0 0 0 14px;padding:8px 8px 8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);transition:background .25s,border-color .25s}
#sim .lnk{margin-left:24px;height:12px;border-left:3px solid var(--line)}
#sim .nod.sub{margin-left:34px}#sim .nod.sub2{margin-left:54px}
#sim .ntop{display:flex;align-items:flex-start;gap:8px}#sim .nnm{font:700 15px var(--f-mono)}#sim .ntx{font-size:12.5px;color:var(--muted);line-height:1.3}
#sim .nu{font:600 11px var(--f-mono);padding:1px 6px;border-radius:5px;background:var(--deadBg);color:var(--muted);white-space:nowrap}
#sim .nck{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12.5px;white-space:nowrap}#sim .nck input{width:22px;height:22px;accent-color:var(--ok)}
#sim .nod select{margin-top:6px;width:100%;font-size:14px;border-color:var(--live)}
#sim .nod.fal{border-color:var(--live);border-width:2px}
#sim .nod.flow{background:var(--okBg);border-color:var(--ok)}#sim .nod.vivo{background:var(--okBg)}#sim .nod.muerto{background:var(--deadBg);opacity:.85}
#sim .nod.trip{background:var(--liveBg);border-color:var(--live);animation:sTrip 1s ease-in-out 3}
#sim .nod.sos{border:3px solid #f59e0b;box-shadow:0 0 0 4px rgba(245,158,11,.25);animation:sSos 1.2s ease-in-out infinite}
#sim .nod .est{display:inline-block;margin-top:4px;font:700 12px var(--f-mono);padding:2px 7px;border-radius:5px}
#sim .est.v{background:var(--okBg);color:var(--ok)}#sim .est.m{background:var(--deadBg);color:var(--dead)}#sim .est.t{background:var(--liveBg);color:var(--live)}#sim .est.s{background:#f59e0b;color:#111}
#sim .ctl{margin:4px 0 0 22px;padding:6px 8px;border:1px dashed var(--line);border-radius:8px}#sim .ctl .nod{margin:4px 0}
#sim .ctlh{font:700 12px var(--f-mono);color:var(--accent)}
#sim .man label{display:flex;align-items:center;gap:8px;font-size:14px;padding:5px 0}#sim .man input{width:22px;height:22px}
#sim .sbt{display:flex;gap:8px;margin:10px 0}#sim .sbt button{flex:1;padding:14px 6px;border-radius:10px;border:0;font:800 17px var(--f-disp);letter-spacing:1px;color:#fff;cursor:pointer}
#sim .bmar{background:linear-gradient(135deg,#16a34a,#15803d)}#sim .bana{background:linear-gradient(135deg,#f59e0b,#ea580c)}#sim .bsec{background:var(--deadBg)!important;color:var(--fg)!important;font-size:13px!important;flex:0 0 auto!important;padding:10px!important}
#sim .obs label{display:flex;align-items:center;gap:8px;font-size:14px;padding:4px 0;flex-wrap:wrap}#sim .obs input{width:22px;height:22px;accent-color:var(--live)}#sim .obs select{flex:0 1 auto;font-size:13px;padding:5px}
#sim .log{font-size:13.5px;line-height:1.4}#sim .log .lc{font-weight:700;color:var(--accent);margin-top:6px}#sim .log .lt{padding-left:10px;border-left:3px solid var(--line);margin:2px 0}#sim .log .lt.r{border-color:var(--live);color:var(--live);font-weight:600}
#sim .ver{padding:8px 10px;border-radius:8px;font-weight:700;margin:8px 0}#sim .ver.ok{background:var(--okBg);color:var(--ok)}#sim .ver.no{background:var(--liveBg);color:var(--live)}
#sim .hip{border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:6px 0}#sim .hip.top{border:2px solid #f59e0b}
#sim .hip h4{margin:0 0 4px;font:700 15px var(--f-body)}#sim .hip ol{margin:4px 0 0;padding-left:20px;font-size:13.5px}#sim .hip li{margin:3px 0}
#sim .pct{font:700 12px var(--f-mono);padding:1px 6px;border-radius:5px;background:#f59e0b;color:#111;margin-left:6px}
#sim .nota{font-size:12.5px;color:var(--muted);margin-top:6px}
@keyframes sTrip{0%,100%{box-shadow:none}50%{box-shadow:0 0 0 5px rgba(239,68,68,.35)}}@keyframes sSos{0%,100%{box-shadow:0 0 0 3px rgba(245,158,11,.2)}50%{box-shadow:0 0 0 7px rgba(245,158,11,.45)}}`;
document.head.appendChild(st);

const UL={"400":"400 V","230":"230 V","24ac":"24 V~","24dc":"24 V="};
function nodo(id,cls,ml){const n=N[id],f=S.F[id],m=modos(n),r=S.res,a=S.ana;
 let est="";if(r&&n.tipo!=="ctrl"){if(r.trip[id])est=`<span class="est t">DISPARADO ${E(MOM[r.trip[id]])}</span>`;else est=r.vivo[id]?`<span class="est v">CON TENSIÓN</span>`:`<span class="est m">SIN TENSIÓN</span>`}
 const sos=a&&a.top.includes(id);if(sos)est+=` <span class="est s">PUNTO SOSPECHOSO</span>`;
 const c=[cls||"",f?"fal":"",r&&n.tipo!=="ctrl"?(r.trip[id]?"trip":r.vivo[id]?"vivo":"muerto"):"",sos?"sos":""].join(" ");
 return `<div class="nod ${c}" data-n="${id}"${ml?` style="margin-left:${ml+14}px"`:""}><div class="ntop"><div><div class="nnm">${E(n.nm)} ${n.u?`<span class="nu">${UL[n.u]||""}</span>`:""}</div><div class="ntx">${E(n.t||"")}${n.d?" · "+E(n.d):""}${n.f?" · folio "+n.f:""}</div>${est}</div>
  ${Object.keys(m).length?`<label class="nck"><input type="checkbox" data-ok="${id}" ${f?"":"checked"}> funciona</label>`:""}</div>
  ${f?`<select data-mo="${id}">${Object.entries(m).map(([k,v])=>`<option value="${k}" ${k===f?"selected":""}>${E(v)}</option>`).join("")}</select>`:""}</div>`}
function pinta(){const box=$("#sim");if(!box)return;const {r,s,d}=vista();const ot=ot586();
 const orgs=Object.values(N).filter(n=>n.tipo==="fuente");
 const dsts=Object.values(N).filter(n=>n.tipo!=="ctrl"&&n.tipo!=="fuente"&&sub(S.org).includes(n.id));
 let rz0="";const obsH=protsVista().map(id=>{const pr=anc(id).filter(a=>N[a].tipo==="prot").length;const rz=raiz(id),cab=S.dst==="auto"&&rz!==rz0?`<div class="ctlh" style="margin:8px 0 2px">${rz==="red"?"RED 400 V":"SAI 230 V"}</div>`:"";rz0=rz;return cab+`<label style="padding-left:${Math.min(pr,4)*12}px"><input type="checkbox" data-ob="${id}" ${S.obs.trip[id]?"checked":""}> <b>${E(N[id].nm)}</b>&nbsp;salta <span class="ntx">${E((N[id].t||"").replace(/^\+\S+\s*/,"").slice(0,34))}</span> ${S.obs.trip[id]?`<select data-obm="${id}">${[1,2,3,4].map(k=>`<option value="${k}" ${+S.obs.trip[id]===k?"selected":""}>${MOM[k]}</option>`).join("")}</select>`:""}</label>`}).join("");
 let h=`<div class="sbx scaso"><div class="sh"><b>0</b>Caso<button class="gbt" id="s_gui">🧭 Guía paso a paso</button></div>
  <div class="srow"><select id="s_caso"><option value="586" ${S.caso==="586"?"selected":""}>PBB 586 · OT 611200 · E-Q15 y E-Q15.1 saltan al encender (real campo)</option><option value="lib" ${S.caso==="lib"?"selected":""}>Simulación libre</option></select></div>
  ${S.caso==="586"?`<q>${E(ot?ot.desc:"Pasarela no enciende. E-Q15 y E-Q15.1 saltan cuando se enciende la pasarela.")}${ot&&ot.sosAct&&ot.sosAct.ob&&/fogonazo/i.test(ot.sosAct.ob)?"<br>"+E(ot.sosAct.ob.split("\n").slice(1).join(" ")):"<br>· Rearmo los automáticos y cuando se enciende da un fogonazo el E-Q15 y cae."}</q>
  <div class="nota">Ya cargado en «1 · Observado en campo».</div>`:""}</div>
 <div class="sbx obs"><div class="sh"><b>1</b>Observado en campo</div><div class="nota" style="margin:-2px 0 6px">Marca las protecciones que saltan y cuándo.</div>
  ${obsH}
  ${S.caso==="586"?`<label>Con el hilo 291 suelto (prueba del PDF): <select data-p291><option value="" ${!S.obs.p291?"selected":""}>sin hacer</option><option value="no" ${S.obs.p291==="no"?"selected":""}>no salta nada</option><option value="si" ${S.obs.p291==="si"?"selected":""}>sigue saltando</option></select></label>
  <label><input type="checkbox" data-fog ${S.obs.fog?"checked":""}> Fogonazo en E-Q15</label>`:""}</div>
 <div class="sbx"><div class="sh"><b>2</b>Recorrido</div>
  <div class="srow"><label>Origen</label><select id="s_org">${orgs.map(n=>`<option value="${n.id}" ${n.id===S.org?"selected":""}>${E(n.t)}</option>`).join("")}</select></div>
  <div class="srow"><label>Hasta</label><select id="s_dst"><option value="auto" ${S.dst==="auto"?"selected":""}>🔎 Automático · según lo que salta (recomendado)</option>${dsts.map(n=>`<option value="${n.id}" ${n.id===S.dst?"selected":""}>${E(n.nm)} · ${E((n.t||"").replace(/^\+\S+\s*/,"").slice(0,60))}</option>`).join("")}</select></div>
  <div class="nota">${S.dst==="auto"?(d?`Trazado solo hasta <b>${E(N[d].nm)}</b>, la protección más alta que salta: se analiza todo lo que cuelga de ella (${s.length} elementos).`:"Marca en el bloque 1 qué protección salta y el recorrido se traza solo."):"Destino elegido a mano: úsalo solo si sabes qué elemento no funciona."}</div></div>
 <div class="sbx"><div class="sh"><b>3</b>Circuito · activos y averiados</div>`;
 if(!d)h+=`<div class="nota">Instalación de alimentación completa (${s.length} componentes). Marca en el bloque 1 qué salta y el recorrido se acota solo; o haz fallar aquí lo que quieras y prueba con MARCHA.</div>`;
 r.forEach((id,i)=>{h+=(i?`<div class="lnk"></div>`:"")+nodo(id);if(CTRL[id]&&S.caso==="586")h+=`<div class="ctl"><div class="ctlh">Mando de ${E(N[id].nm)}</div>${CTRL[id].map(c=>nodo(c.id)).join("")}</div>`});
 if(s.length){if(d)h+=`<div class="lnk"></div>`;s.forEach(id=>{if(!d&&!N[id].p)h+=`<div class="ctlh" style="margin:10px 0 4px">${id==="red"?"RED 400 V · fuerza y servicios":"SAI 230 V · frenos, retorno y 24 V"}</div>`;
  const k=d?anc(id).indexOf(d):anc(id).length-1;h+=nodo(id,"",d?14+Math.min(k,4)*14:(k<0?0:Math.min(k,5)*12));if(CTRL[id]&&S.caso==="586")h+=`<div class="ctl">${CTRL[id].map(c=>nodo(c.id)).join("")}</div>`})}
 h+=`</div><div class="sbx ana"><div class="sh"><b>4</b>Analizar</div><div class="nota" style="margin:-2px 0 4px">Busca en el recorrido las averías que dan lo observado y marca el punto sospechoso.</div>
  <div class="sbt"><button class="bana" id="s_ana">🔍 ANALIZAR</button></div>${S.ana?anaHTML():""}</div>
 <div class="sbx man"><div class="sh"><b>5</b>Comprobar con MARCHA <small class="ntx">(opcional)</small></div>
  <div class="nota" style="margin:-2px 0 4px">Haz fallar uno o varios elementos en el bloque 3 (quita «funciona») y simula la maniobra.</div>
  <label><input type="checkbox" data-man="act" ${S.man.act?"checked":""}> Activar la PBB (seguridades OK: entran los contactores con orden del PLC)</label>
  ${S.caso==="586"?`<label><input type="checkbox" data-man="p291" ${S.man.p291?"checked":""}> Prueba: hilo 291 suelto en E-A0 2.4 (E-K15 sin orden)</label>`:""}
  <label><input type="checkbox" data-man="rato" ${S.man.rato?"checked":""}> Dejar en servicio un rato</label>
  <label><input type="checkbox" data-man="mover" ${S.man.mover?"checked":""}> Mover la pasarela (telescopar / girar cabina)</label>
  <div class="sbt"><button class="bmar" id="s_mar">▶ MARCHA</button><button class="bsec" id="s_lim">Todo funciona</button></div>
  ${S.res?resHTML():""}</div>`;
 box.innerHTML=h;guiaMarca()}
function resHTML(){const r=S.res;const o=S.obs.trip,ks=Object.keys(o);
 const coinc=ks.length?ks.every(k=>r.trip[k]&&(+r.trip[k]===+o[k]))&&Object.keys(r.trip).every(k=>o[k]):null;
 let h=`<div class="log">`;r.ev.forEach(e=>{h+=e.cab?`<div class="lc">${E(MOM[e.f]?e.tx:e.tx)}</div>`:`<div class="lt ${/dispara|cae/.test(e.tx)?"r":""}">${E(e.tx)}</div>`});
 if(!Object.keys(r.trip).length)h+=`<div class="lt">No dispara ninguna protección.</div>`;h+=`</div>`;
 /* v971: avisos de configuración y comparación solo cuando la maniobra es la misma que en campo */
 const nF=Object.keys(S.F).length;
 if(!nF)h+=`<div class="nota">ℹ️ No has marcado ninguna avería en el bloque 2: el circuito está sano y por eso no salta nada. Quita «funciona» en el elemento que quieras probar.</div>`;
 if(!S.man.act)h+=`<div class="nota">ℹ️ «Activar la PBB» está sin marcar: solo se ha simulado el rearme. ${S.caso==="586"?"En la 586 salta al activar.":""}</div>`;
 const salta=Object.keys(r.trip).length>0;
 if(S.man.p291){if(S.obs.p291)h+=`<div class="ver ${(S.obs.p291==="si")===salta?"ok":"no"}">${(S.obs.p291==="si")===salta?"✅ Coincide con tu prueba del hilo 291 en campo":"✖ No coincide con tu prueba del hilo 291 en campo"}</div>`;
  else h+=`<div class="ver" style="background:var(--deadBg)">🔎 Así debería quedar la prueba del hilo 291 con esta avería: ${salta?"seguiría saltando":"no salta nada"}. Cuando la hagas en campo, márcala en el bloque 4.</div>`}
 else if(S.man.act&&coinc!==null)h+=`<div class="ver ${coinc?"ok":"no"}">${coinc?"✅ Tu simulación da los mismos síntomas que lo observado en campo":"✖ Tu simulación NO da lo observado en campo"}</div>`;return h}
function anaHTML(){const a=S.ana;if(a.sin)return `<div class="ver no">Marca primero en el bloque 1 qué protección salta.</div>`;if(!a.L.length)return `<div class="ver no">Ninguna avería del recorrido da exactamente esos síntomas. Revisa lo marcado en «Observado» o amplía el destino.</div>`;
 const tot=a.L.reduce((s,x)=>s+x.w,0);
 let h=`<div class="ver ok">${a.L.length} avería${a.L.length>1?"s":""} posible${a.L.length>1?"s":""} con esos síntomas · marcadas en el recorrido</div>`;
 const vis={};a.G.slice(0,8).forEach((g,i)=>{const n=N[g.id],k=n.tipo+(n.foco?"f":"")+g.modos.join();const ya=vis[k];if(!ya)vis[k]=i+1;
  h+=`<div class="hip ${i===0?"top":""}"><h4>${i+1}. ${E(g.nm)}<span class="pct">${Math.round(100*g.w/tot)} %</span></h4><div class="ntx">${E(g.modos.join(" · "))}</div>${ya?`<div class="nota">Mismas comprobaciones que el n.º ${ya}${n.caja?" · en "+E(n.caja):""}.</div>`:`<ol>${g.chk.map(c=>`<li>${c}</li>`).join("")}</ol>`}</div>`});
 if(a.sig)h+=`<div class="hip"><h4>➡️ Siguiente prueba que más acota</h4><div>${a.sig}</div></div>`;return h}

/* ---------- comprobaciones de campo ---------- */
function chk(id,m){const n=N[id],cons="Con E-Q15.1 abierto y el circuito consignado";
 if(n.tipo==="carga"&&n.foco)return [`${cons}: suelta los dos hilos del foco ${E(n.nm)} en ${E(n.caja)} y mide Ω entre ellos: lámpara buena en frío ≈ 10-20 Ω · <b>≈ 0 Ω = corto</b> · OL = fundida.`,
  `Megóhmetro a 500 V del foco a tierra (carcasa): > 1 MΩ. Menos → derivación en el portalámparas.`,`Abre el foco: lámpara ennegrecida o rota, portalámparas quemado, bornas carbonizadas.`];
 if(n.tipo==="cond")return [`${cons}: suelta el ramal en ${E(n.nm.split(" → ")[0])} y en ${E(n.caja||"la caja de destino")}; megóhmetro a 500 V entre conductores y a tierra: > 1 MΩ.`,
  n.mov?`Repite la medida moviendo la pasarela (${/EET/.test(n.nm)?"telescopando el túnel":"girando la cabina"}): un pellizco da la caída solo en una posición.`:`Revisa aprietes y el estado de las bornas del recorrido.`,
  `Reconecta el ramal y prueba encendiendo con los demás ramales sueltos: si salta solo con este, está aquí.`];
 if(n.tipo==="cont")return [`${cons}: con E-K15 en reposo, Ω entre los polos de salida (2-4): debe dar OL; ≈ 0 Ω con los ramales sueltos → contactor en corto.`,
  `Revisa contactos picados o con restos de arco y las bornas de salida.`,`Bobina A1-A2: 24 VDC al activar; resistencia de la bobina coherente (no 0 Ω).`];
 if(n.tipo==="trafo")return [`Con E-Q15 abierto: suelta P-X52:4-5-6 y mide aislamiento del primario a masa y entre primario y secundario (> 1 MΩ).`,`Resistencia de los tres bobinados del primario: iguales entre fases.`,`Un corto en el trafo hace saltar E-Q15 nada más rearmar, sin esperar a activar la PBB.`];
 if(n.tipo==="prot")return [`Rearma ${E(n.nm)} con la salida suelta: si dispara sin carga → ${E(n.nm)} averiado, sustituir por otro igual.`,`Mide ${UL[n.u]||""} en la entrada y en la salida con la maneta en ON.`];
 if(n.tipo==="ctrl")return [`Activa la PBB: LED E-A0 mód. 2 LED 4 encendido = el PLC da la orden.`,`Mide 24 VDC entre E-K15 A1 (hilo 291) y A2 (205) al activar.`];
 return [`Mide ${UL[n.u]||""} en ${E(n.nm)} y compáralo con el valor esperado.`]}

/* ---------- análisis por hipótesis ---------- */
function analiza(){const O=S.obs,ks=Object.keys(O.trip);const {r,s,d}=vista();if(!d){S.ana={L:[],G:[],top:[],sig:"",sin:1};return}
 const cand=[...r,...s,...(S.caso==="586"?Object.values(CTRL).flat().map(c=>c.id).filter(c=>[...r,...s].includes(N[c].de)):[])].filter(id=>N[id].tipo!=="fuente");
 const iguales=R=>{const T=R.trip;if(!ks.every(k=>T[k]&&+T[k]===+O.trip[k]))return false;if(Object.keys(T).some(k=>!O.trip[k]))return false;if(O.fog&&!R.fog)return false;return true};
 const man={act:true,p291:false,rato:ks.some(k=>+O.trip[k]===3),mover:ks.some(k=>+O.trip[k]===4)};
 const prueba=F=>{if(!iguales(simula(F,man)))return false;
  if(O.p291){const R2=simula(F,Object.assign({},man,{p291:true}));const salta=Object.keys(R2.trip).length>0;if((O.p291==="si")!==salta)return false}return true};
 const L=[];cand.forEach(id=>Object.keys(modos(N[id])).forEach(m=>{const F={[id]:m};if(prueba(F))L.push({ids:[id],m:[m],w:PESO(N[id],m)})}));
 if(!L.length){const sh=cand.filter(id=>modos(N[id]).corto||modos(N[id]).deriv);/* v978 */for(let i=0;i<sh.length&&L.length<30;i++)for(let j=i+1;j<sh.length;j++){
  for(const m1 of Object.keys(modos(N[sh[i]])))for(const m2 of Object.keys(modos(N[sh[j]]))){const F={[sh[i]]:m1,[sh[j]]:m2};if(prueba(F))L.push({ids:[sh[i],sh[j]],m:[m1,m2],w:PESO(N[sh[i]],m1)*PESO(N[sh[j]],m2)/4})}}}
 const G={};L.forEach(x=>x.ids.forEach((id,k)=>{const g=G[id]=G[id]||{id,nm:N[id].nm+" · "+(N[id].t||"").replace(/^\+\S+\s*/,""),w:0,modos:[],chk:chk(id,x.m[k])};g.w+=x.w;const mm=MODOS[N[id].tipo][x.m[k]];if(!g.modos.includes(mm))g.modos.push(mm)}));
 const GL=Object.values(G).sort((a,b)=>b.w-a.w);const top=GL.length?GL.filter(g=>g.w>=GL[0].w*.6).map(g=>g.id):[];
 /* siguiente prueba: la que mejor separa las hipótesis */
 let sig="";const zonas=new Set(GL.map(g=>sub("k15").includes(g.id)&&g.id!=="k15"?"focos":g.id));
 if(S.caso==="586"&&!O.p291&&GL.some(g=>sub("k15").includes(g.id)))sig=`Suelta el <b>hilo 291 en E-A0 2.4</b> y activa la PBB . <b>No salta</b> → la avería está detrás de E-K15 (focos o ramales). <b>Salta</b> → entre E-Q15.1 y E-K15, o en E-K15.`;
 else if(zonas.has("focos"))sig=`Separa los ramales en <b>E-X54</b> (túnel), <b>E-X59</b> (bajo cabina) y <b>E-X57</b> (exterior cabina) y conéctalos de uno en uno activando la PBB: el que hace saltar E-Q15.1 es el averiado; dentro, quita lámparas de una en una.`;
 S.ana={L,G:GL,top,sig}}

/* ---------- animación de MARCHA ---------- */
function marcha(){S.ana=null;S.res=null;pinta();const {r,s}=vista();const orden=[...r,...s];const k=++S.anim;let i=0;
 const paso=()=>{if(k!==S.anim)return;const el=document.querySelector(`#sim .nod[data-n="${orden[i]}"]`);if(el){el.classList.add("flow");el.scrollIntoView({block:"nearest",behavior:"smooth"})}
  if(++i<orden.length)setTimeout(paso,Math.max(45,Math.min(220,5000/orden.length)));else setTimeout(()=>{if(k!==S.anim)return;S.res=simula(S.F,S.man);S.nM++;pinta();const t=document.querySelector("#sim .nod.trip")||document.querySelector("#sim .log");if(t)t.scrollIntoView({block:"center",behavior:"smooth"})},350)};paso()}

/* ---------- eventos ---------- */
document.addEventListener("change",e=>{const t=e.target;if(!t.closest||!t.closest("#sim"))return;
 if(t.id==="s_caso"){if(t.value==="586")caso586();else fresco();if(G.on&&G.set==="sim"&&G.i>0)G.i=Math.min(G.i,NMg()-1);pinta();return}
 if(t.id==="s_org"){S.org=t.value;if(S.dst!=="auto"&&!sub(S.org).includes(S.dst))S.dst="auto";S.res=S.ana=null;pinta();return}
 if(t.id==="s_dst"){S.dst=t.value;S.res=S.ana=null;pinta();return}
 if(t.dataset.ok){const id=t.dataset.ok;if(t.checked)delete S.F[id];else{const M=Object.keys(modos(N[id]));S.F[id]=(S.caso==="586"&&M.includes("cortoT"))?"cortoT":(M[N[id].foco||N[id].tipo==="cond"?1:0]||M[0])}S.res=null;pinta();return}
 if(t.dataset.mo){S.F[t.dataset.mo]=t.value;S.res=null;pinta();return}
 if(t.dataset.man){S.man[t.dataset.man]=t.checked;S.res=null;pinta();return}
 if(t.dataset.ob){if(t.checked)S.obs.trip[t.dataset.ob]=2;else delete S.obs.trip[t.dataset.ob];S.ana=null;S.res=null;pinta();return}
 if(t.dataset.obm){S.obs.trip[t.dataset.obm]=+t.value;S.ana=null;pinta();return}
 if(t.hasAttribute("data-p291")){S.obs.p291=t.value;S.ana=null;pinta();return}
 if(t.hasAttribute("data-fog")){S.obs.fog=t.checked;S.ana=null;pinta();return}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#sim button");if(!b)return;
 if(b.id==="s_mar")marcha();else if(b.id==="s_lim"){S.F={};S.res=null;pinta()}
 else if(b.id==="s_gui"){guia(0,"sim")}
 else if(b.id==="s_ana"){analiza();S.nA++;S.res=null;pinta();const h=document.querySelector("#sim .hip.top")||document.querySelector("#sim .obs .ver");if(h)h.scrollIntoView({block:"center",behavior:"smooth"})}});


/* ---------- v972: GUÍA PASO A PASO (mensajes emergentes) ----------
   Una ventana fija abajo dice qué hay que tocar, el elemento se marca parpadeando y, al hacerlo, se pasa solo al siguiente paso.
   Pasos 1-6: del caso hasta ANALIZAR y el resultado. Pasos 7-10 (opcional): comprobar la avería sospechosa con MARCHA. */
const G={on:false,i:0,b:0};
const PASOS=[
 {sel:"#s_caso",t:"Elige el caso",x:()=>"Toca el desplegable y elige <b>«PBB 586 · OT 611200…»</b> (avería real de campo) o <b>«Simulación libre»</b> para una avería nueva. Si ya aparece el que quieres, pulsa <b>Siguiente</b>.",ok:()=>!!S.caso},
 {sel:"#sim .obs",t:"Marca lo que viste en campo",x:()=>"En <b>1 · Observado en campo</b> marca las protecciones que <b>saltan</b> y elige <b>cuándo</b> (al rearmar, al activar la PBB, al cabo de un rato o al mover la pasarela)."+(S.caso==="586"?" En la 586: <b>E-Q15</b> y <b>E-Q15.1</b> → «al activar la PBB», y <b>Fogonazo en E-Q15</b>.":""),ok:()=>Object.keys(S.obs.trip).length>0,falta:"Marca al menos una protección que salta."},
 {si:()=>S.caso==="586",sel:"[data-p291]",t:"Prueba del hilo 291",x:()=>"Si ya soltaste el <b>hilo 291 en E-A0 2.4</b> y activaste la PBB, elige el resultado. Si no la has hecho, deja <b>«sin hacer»</b> y pulsa <b>Siguiente</b>.",ok:()=>true},
 {sel:"#s_dst",t:"Recorrido automático",x:()=>{const d=dstEf();return `<b>No hace falta saber dónde está la avería.</b> Deja «Hasta» en <b>🔎 Automático</b>: el recorrido se traza solo hasta la protección más alta que salta${d?` (<b>${E(N[d].nm)}</b>)`:""} y se analiza todo lo que cuelga de ella. Pulsa <b>Siguiente</b>.`},ok:()=>!!dstEf(),falta:"Marca en el bloque 1 qué protección salta."},
 {sel:"#s_ana",t:"Pulsa ANALIZAR",x:()=>"Pulsa el botón naranja <b>🔍 ANALIZAR</b>: el simulador prueba todas las averías posibles y se queda con las que dan lo que has visto.",ok:()=>S.nA>G.b,auto:1},
 {sel:"#sim .hip.top, #sim .ana .ver",t:"Resultado del análisis",fin:1,x:()=>{const a=S.ana;if(!a||!a.L.length)return "Ninguna avería del recorrido encaja con lo marcado. Revisa el paso 3 (qué salta y cuándo).";
  const tops=a.top.map(id=>N[id].nm);return `<b>Punto sospechoso</b> (en naranja en el circuito, bloque 3): <b>${E(tops.join(", "))}</b>. Abajo tienes las <b>comprobaciones de campo</b> de cada uno.${a.sig?"<br><b>Siguiente prueba:</b> "+a.sig:""}`}},
 {m:1,sel:"#sim .nod.sos",t:"Simula la avería sospechosa",x:()=>"Opcional, para comprobarla: en el circuito (bloque 3) quita <b>«funciona»</b> al elemento marcado en naranja y elige <b>cómo falla</b> (por ejemplo «Corto franco»).",ok:()=>Object.keys(S.F).length>0,auto:1,falta:"Quita «funciona» en un elemento."},
 {sel:"[data-man=act]",t:"Prepara la maniobra",x:()=>"En <b>5 · Comprobar con MARCHA</b> deja marcado <b>solo «Activar la PBB»</b>. Lo demás, sin marcar.",ok:()=>S.man.act&&!S.man.p291&&!S.man.rato&&!S.man.mover,falta:"Solo «Activar la PBB» marcado."},
 {sel:"#s_mar",t:"Pulsa MARCHA",x:()=>"Pulsa <b>▶ MARCHA</b> y mira cómo llega la tensión elemento a elemento y qué protección dispara.",ok:()=>S.nM>G.b,auto:1},
 {sel:"#sim .man .ver, #sim .man .log",t:"Resultado de la simulación",fin:2,x:()=>{const r=S.res;const ok=r&&Object.keys(S.obs.trip).every(k=>r.trip[k]&&+r.trip[k]===+S.obs.trip[k])&&Object.keys(r.trip).every(k=>S.obs.trip[k]);
  return (ok?"✅ <b>La avería simulada da lo mismo que en campo.</b>":"✖ <b>La avería simulada no da lo mismo que en campo</b>: prueba con otro elemento o con otra forma de fallo.")+(S.caso==="586"?"<br>Para ver qué pasaría en la <b>prueba del hilo 291</b>, marca «hilo 291 suelto» y pulsa MARCHA otra vez.":"")}}];
/* v975: guías también en las otras tres pestañas del Check */
const PASOS_POT=[
 {sel:"#pot [data-man]",wrap:".esc",t:"Elige una maniobra",x:()=>"En <b>Maniobra</b> toca cómo está la pasarela (por ejemplo <b>PBB en marcha</b>). Las tensiones de cada punto se recalculan solas.",ok:()=>!!document.querySelector("#pot [data-man].sel"),auto:1},
 {sel:"#pot [data-ave]",wrap:".esc",t:"Avería (opcional)",x:()=>"En <b>Avería</b> puedes provocar una (protección disparada, contactor abierto…) y ver qué se queda sin tensión. Si no, pulsa <b>Siguiente</b>.",ok:()=>true},
 {sel:"#pot .chain",t:"Lee las tensiones",x:()=>"Cada fila es un punto del circuito desde el CBTH: a la izquierda la <b>tensión que debe dar el polímetro</b> (verde = con tensión, gris = 0 V). Toca el botón de un interruptor o contactor para <b>abrirlo o cerrarlo</b>.",ok:()=>true},
 {sel:"#pflt",t:"Buscar avería midiendo",x:()=>"Pulsa <b>Buscar avería midiendo</b> para ir marcando en campo, punto a punto, si hay tensión o no.",ok:()=>typeof pfault!=="undefined"&&pfault,auto:1},
 {sel:"#pot .mk",t:"Marca lo que mides",fin:2,x:()=>"En cada punto pulsa <b>Sí</b> si mides la tensión indicada o <b>No</b> si no llega. El primer punto con <b>No</b> después de un <b>Sí</b> queda marcado como <b>sospechoso</b>: el corte está entre esos dos."}];
const PASOS_ES=[
 {sel:"#q",t:"Busca el punto del PLC",x:()=>"Escribe lo que buscas: un elemento (<b>K0</b>, <b>CP-S16</b>), un hilo (solo el número: <b>291</b>), una borna (<b>X51:20</b>) o una función (<b>seguridad</b>, <b>bypass</b>).",ok:()=>{const q=document.getElementById("q");return !!(q&&q.value.trim().length>=2)},falta:"Escribe al menos 2 letras."},
 {sel:"#mods",t:"Filtra por módulo (opcional)",x:()=>"Si quieres, toca un <b>módulo</b> del PLC (E-A0, E-A1, P-A3…) para ver solo sus entradas y salidas. Si no, pulsa <b>Siguiente</b>.",ok:()=>true},
 {sel:"#list",t:"Elige el punto",x:()=>"Toca el punto en la <b>lista</b> para ver su circuito.",ok:()=>typeof sel!=="undefined"&&!!sel,auto:1},
 {sel:"#det",t:"Circuito borna a borna",fin:2,x:()=>"Aquí tienes el recorrido del <b>origen al destino</b>: cada borna, hilo y manguera, el <b>LED</b> que debe encenderse en el PLC y la <b>tensión</b> que debes medir en cada punto (roja en la borna, negra en 0 V · hilo 205)."}];
const PASOS_BOR=[
 {sel:"#bor [data-bm]",wrap:".presets",t:"Regleteros o mangueras",x:()=>"Elige si buscas un <b>regletero</b> (bornero de una caja) o una <b>manguera</b> (cable entre cajas). Pulsa <b>Siguiente</b>.",ok:()=>true},
 {sel:"#bq",t:"Busca o elige",x:()=>"Escribe y pulsa Intro (<b>E-X55</b>, <b>EH-W1</b>, <b>hilo 189</b>…) o toca uno de la lista de abajo.",ok:()=>{try{return !!(window.borEstado&&window.borEstado().bsel)}catch(_){return false}},auto:1},
 {sel:"#bor .tbl, #bor table",t:"Borna a borna",fin:2,x:()=>"Para cada borna: <b>hilo</b>, <b>manguera</b> y conductor, <b>función</b>, <b>tensión</b> esperada y <b>folio</b> del plano. Toca un folio para abrir el plano."}];
const SETS={sim:PASOS,pot:PASOS_POT,es:PASOS_ES,bor:PASOS_BOR};G.set="sim";
const gst=document.createElement("style");gst.textContent=`
#sim .gbt{margin-left:auto;font:700 13px var(--f-body);padding:7px 10px;border-radius:8px;border:2px solid #f59e0b;background:transparent;color:#f59e0b}
.gobj{outline:3px solid #f59e0b!important;outline-offset:3px;border-radius:8px;animation:gObj 1.1s ease-in-out infinite}
@keyframes gObj{0%,100%{outline-color:#f59e0b}50%{outline-color:rgba(245,158,11,.25)}}
#gpop{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:9999;background:#1f2937;color:#fff;border:2px solid #f59e0b;border-radius:14px;
 box-shadow:0 10px 30px rgba(0,0,0,.45);padding:10px 12px 8px;font:500 14px/1.35 var(--f-body);max-height:34vh;overflow:auto;transition:transform .25s ease,opacity .25s}
#gpop.min{transform:translateX(calc(100% + 20px));opacity:0;pointer-events:none}
#gpop .gn{font:800 12px var(--f-mono);letter-spacing:1px;color:#f59e0b;display:flex;align-items:center}#gpop .gt{font:800 18px var(--f-disp);letter-spacing:.3px;margin:2px 0 4px}
#gpop .ghd{margin-left:auto;border:0;background:#374151;color:#fff;border-radius:8px;padding:5px 9px;font:800 13px var(--f-body)}
#gpop .gd{display:flex;gap:4px;margin:2px 0 6px}#gpop .gd i{flex:1;height:4px;border-radius:2px;background:#4b5563}#gpop .gd i.on{background:#f59e0b}
#gpop .gf{color:#fca5a5;font-size:13px;margin-top:4px}#gpop .gb{display:flex;gap:8px;margin-top:10px}
#gpop .gb button{flex:1;padding:10px 6px;border-radius:9px;border:0;font:800 14px var(--f-body);cursor:pointer}
#gpop .gsi{background:#f59e0b;color:#111}#gpop .gsi:disabled{opacity:.4}#gpop .gno{background:#374151;color:#fff;flex:0 0 auto!important;padding:10px 12px!important}
#gtab{position:fixed;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 190px);z-index:9998;background:#f59e0b;color:#111;border:0;border-radius:12px 0 0 12px;
 padding:10px 7px;font:800 12px/1.15 var(--f-mono);writing-mode:vertical-rl;transform:rotate(180deg);box-shadow:0 6px 16px rgba(0,0,0,.35);letter-spacing:1px;cursor:pointer}
#gtab[hidden]{display:none}`;document.head.appendChild(gst);
const gList=()=>{const L=SETS[G.set]||PASOS;return L.filter(p=>!p.si||p.si())};
const NMg=()=>{const L=gList();const k=L.findIndex(p=>p.m);return k<0?L.length:k};
function guia(i,set){if(set)G.set=set;const L=gList(),P=L[i];const ins=document.getElementById("ins");if(ins)ins.open=false;G.on=true;G.min=false;G.i=i;G.pend=false;G.b=P&&P.sel==="#s_mar"?S.nM:S.nA;guiaMarca(true)}
function guiaFin(){G.on=false;const p=document.getElementById("gpop");if(p)p.remove();document.querySelectorAll(".gobj").forEach(x=>x.classList.remove("gobj"));gTab()}
function gTab(){let b=document.getElementById("gtab");if(!b){b=document.createElement("button");b.id="gtab";b.type="button";document.body.appendChild(b);b.onclick=()=>{if(G.on){G.min=false;guiaMarca(true)}else guia(0,G.set)}}
 const v=typeof pview!=="undefined"?pview:"";b.hidden=!v||(G.on&&!G.min);const L=gList();const nm=NMg();b.textContent=G.on?`🧭 PASO ${G.set==="sim"&&G.i>=nm?G.i-nm+1:G.i+1}`:"🧭 GUÍA"}
function guiaMarca(mover){if(!G.on){gTab();return}const L=gList(),P=L[G.i];if(!P)return guiaFin();
 if(P.auto&&P.ok()&&!G.pend){G.pend=true;const yo=G.i;setTimeout(()=>{if(G.on&&G.i===yo)guia(yo+1)},P.sel==="#s_ana"||P.sel==="#s_mar"?150:500)}
 document.querySelectorAll(".gobj").forEach(x=>x.classList.remove("gobj"));
 const els=[...document.querySelectorAll(P.sel)].map(x=>P.wrap&&x.closest(P.wrap)?x.closest(P.wrap):x.tagName==="INPUT"&&x.type!=="search"||x.tagName==="SELECT"?(x.closest("label")||x):x).filter((x,k,a)=>a.indexOf(x)===k);
 if(!G.min)els.forEach(x=>x.classList.add("gobj"));if(mover&&!G.min&&els[0])setTimeout(()=>{els[0].scrollIntoView({block:"start"});const sc=document.getElementById("scr");if(sc&&sc.contains(els[0]))sc.scrollTop=Math.max(0,sc.scrollTop-24)},60);
 let p=document.getElementById("gpop");if(!p){p=document.createElement("div");p.id="gpop";document.body.appendChild(p)}p.classList.toggle("min",!!G.min);
 const sim=G.set==="sim",nm=NMg(),n=sim?(G.i<nm?G.i+1:G.i-nm+1):G.i+1,de=sim?(G.i<nm?nm:L.length-nm):L.length,ok=P.ok?P.ok():true;
 const pre=sim?(G.i<nm?"":"COMPROBAR CON MARCHA · "):({pot:"POTENCIA · ",es:"E/S DEL PLC · ",bor:"BORNEROS · "}[G.set]||"");
 p.innerHTML=`<div class="gn">${pre}PASO ${n} DE ${de}<button class="ghd" data-g="min" title="Ocultar a un lado">Ocultar ⇥</button></div><div class="gd">${Array.from({length:de},(_,k)=>`<i class="${k<n?"on":""}"></i>`).join("")}</div><div class="gt">${E(P.t)}</div><div>${P.x()}</div>
  ${!ok&&P.falta?`<div class="gf">Falta: ${E(P.falta)}</div>`:""}
  <div class="gb">${G.i>0&&!(sim&&G.i===nm)?`<button class="gno" data-g="atr">◀</button>`:""}
  ${P.fin===1?`<button class="gsi" data-g="mar">Comprobar con MARCHA</button><button class="gno" data-g="fin">Terminar</button>`:P.fin===2?`<button class="gsi" data-g="fin">Terminar guía</button>`:P.auto?`<button class="gno" data-g="fin">Cerrar guía</button>`:`<button class="gsi" data-g="sig" ${ok?"":"disabled"}>Siguiente ▶</button><button class="gno" data-g="fin">✕</button>`}</div>`;gTab()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#gpop button");if(!b)return;const a=b.dataset.g;
 if(a==="sig")guia(G.i+1);else if(a==="atr")guia(G.i-1);else if(a==="mar")guia(NMg());else if(a==="fin")guiaFin();else if(a==="min"){G.min=true;guiaMarca()}});
/* en las otras pestañas no hay gancho de pintado: se revisa el paso al cambiar su contenido o al tocar/escribir */
let gT=0;const gRe=()=>{clearTimeout(gT);gT=setTimeout(()=>{if(G.on&&G.set!=="sim")guiaMarca()},120)};
document.addEventListener("input",gRe,true);document.addEventListener("click",e=>{if(!(e.target.closest&&e.target.closest("#gpop,#gtab")))gRe()},true);
const gIni=()=>{const sc=document.getElementById("scr");if(sc)new MutationObserver(gRe).observe(sc,{childList:true,subtree:true})};gIni();
let gAuto=false;const gVisto={},GS={};
/* ---------- pestaña nueva, la primera ---------- */
const tabs=$("#tabs"),scr=$("#scr");if(!tabs||!scr)return;
const bt=document.createElement("button");bt.dataset.v="sim";bt.innerHTML="Simular avería<small>Configura · MARCHA · ANALIZAR</small>";tabs.prepend(bt);
const sec=document.createElement("section");sec.className="box";sec.id="sim";sec.hidden=true;scr.prepend(sec);
fresco();
/* v977: cada vez que se abre el Check desde la PWA, simulación nueva */
addEventListener("message",ev=>{if(ev.origin===location.origin&&ev.data==="resetAnalisis")setTimeout(()=>{fresco();Object.keys(gVisto).forEach(k=>delete gVisto[k]);Object.keys(GS).forEach(k=>delete GS[k]);guiaFin();pview="sim";pshow()},0)});
const ps=window.pshow||pshow;window.pshow=pshow=function(){const ant=G.set;const r=ps.apply(this,arguments);const on=pview==="sim";sec.hidden=!on;bt.classList.toggle("sel",on);
 if(on){["#pot","#es","#bor"].forEach(s=>{const x=$(s);if(x)x.hidden=true});pinta()}
 /* v975: cada pestaña tiene su guía; se abre sola la primera vez que se entra en ella */
 if(ant!==pview){GS[ant]={on:G.on,i:G.i,min:G.min};const pp=document.getElementById("gpop");if(pp)pp.remove();document.querySelectorAll(".gobj").forEach(x=>x.classList.remove("gobj"));G.on=false}
 if(pview&&SETS[pview]){G.set=pview;const s=GS[pview];
  if(s&&s.on&&ant!==pview){G.on=true;G.i=s.i;G.min=s.min;G.pend=false;guiaMarca()} /* se vuelve al paso en que se dejó */
  else if(!gVisto[pview]){gVisto[pview]=1;setTimeout(()=>{if(pview===G.set)guia(0,pview)},500)}else gTab()}else{G.on=false;gTab()}
 /* la pestaña elegida, a la vista en la fila deslizante */
 try{const s=document.querySelector("#tabs button.sel");if(s)s.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"})}catch(_){}return r};
/* entrar directo en la simulación cuando se abre el simulador */
if(!pview){pview="sim";pshow()}
window.simAveria={N,simula,S,analiza};
})();
