/* ===== v498: botón «Comp.» en la barra deslizante de abajo (16/11/2026) =====
   Abre el apartado «Componentes de campo» como CONSULTA DE REPUESTOS, sin asociar ninguna OT:
   no mira las OT abiertas ni la OT de la guía. Capa a pantalla completa dentro de la PWA (como el Check):
   · arriba fijo: título, buscador (código, nombre, modelo, referencia, palabra clave) con lupa y papelera, y filtro por zona
     (armario eléctrico, pupitre, cabina, túnel, rotonda…), sacada del código del elemento;
   · debajo, el listado con scroll propio: cada componente plegado (código, nombre y modelo); al desplegarlo, primero la caja
     «Repuesto» (modelo, qué poner al sustituir, referencia, sustituto, almacén y unidades si están guardados) y después la
     ficha técnica completa (fotos, especificaciones, conexionado y medidas en campo).
   Modos Técnico y Admin. Se cierra con «←», con la flecha atrás flotante o con el atrás del móvil. ===== */
(function(){
"use strict";
const E=s=>typeof esc=="function"?esc(s):String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nrm=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
/* v570: listado SIEMPRE en orden alfabético por código (orden natural: E-Q2 antes que E-Q10), y a igual código por nombre */
const ordAlf=(a,b)=>String(a.id||"").localeCompare(String(b.id||""),"es",{numeric:true,sensitivity:"base"})||String(a.t||"").localeCompare(String(b.t||""),"es",{numeric:true,sensitivity:"base"});
window.compOrdenAlf=ordAlf;
const L=()=>(window.COMP_CAMPO||[]).slice().sort(ordAlf);
const ZONAS={E:"Armario eléctrico",P:"Pupitre",CP:"Pupitre",/*v637*/C:"Cabina",ET:"Túnel",A:"Túnel",R:"Rotonda",T:"Traslación",H:"Hidráulica",B:"Brazo"};
/* v1073: el armario AO (código «AO», sin prefijo) va en «Elevación y tren de ruedas» */
const zona=c=>{const u=String(c.id||"").toUpperCase();if(/^(AO|ACR|CAJA BORDE)\b/.test(u))return "Elevación y tren de ruedas"; /* v1111: + CAJA BORDE */ /* v1075: + caja ACR */const m=u.match(/\b([A-Z]{1,3})-/);return m?(ZONAS[m[1]]||"Otros"):"Otros"};
const texto=c=>nrm([c.id,c.t,c.fab,c.claves,(c.esp||[]).map(r=>r.join(" ")).join(" "),c.av].join(" "));
/* caja «Repuesto»: lo que hace falta para pedir o cambiar la pieza */
/* v578: orden de la ficha en la consulta de repuestos: caja Repuesto (modelo, Ficha técnica y, debajo, las ESPECIFICACIONES
   y el conexionado) → «DETALLES DE CAMPO» (junto a Editar ficha) con las fotos montadas → «ALARMAS RELACIONADAS» (o «SIN ALARMAS RELACIONADAS») → medir en campo. */
function fichaOrden(c){let fh=typeof compFicha=="function"?compFicha(c):"";
 const m=fh.match(/<table class="cmpe">[\s\S]*?<\/table>(\s*<div class="cmpst">[^<]*<\/div><table class="cmpp">[\s\S]*?<\/table>)?/);const spec=m?m[0]:"";if(spec)fh=fh.replace(spec,"");
 const V=t=>`<div class="cnverde">${t}</div>`;
 if(fh.includes('<div class="alpl">')){}/* v651: sin el rótulo verde «ALARMAS RELACIONADAS»: la caja roja de alarmas ya lo dice */
 else fh=fh.replace(/(<div class="cmpfs"[^>]*>[\s\S]*?<\/figure><\/div>|<div class="cmpfs"[^>]*><\/div>)/,"$1"+V("SIN ALARMAS RELACIONADAS"));
 fh=fh.replace(/<div class="cmpst">\s*Medir en campo\s*<\/div>/i,`<div class="cnverde cnmedir">MEDIR EN CAMPO</div>`);/* v585: amarilla, letras negras y parpadeando *//* v579: «MEDIR EN CAMPO» también en caja verde y negra */
 /* v646: la ficha técnica (fotos del repuesto) sale desplegada; ESPECIFICACIONES, DETALLES DE CAMPO y MEDIR EN CAMPO, plegados.
    Se recuerda en este móvil lo que el técnico despliega mientras la capa está abierta. */
 const id=String(c&&(c.baseId||c.db||c.id)||"");
 const F=(t,tit,h,cl)=>`<details class="cnfold${cl?" "+cl:""}" data-fk="${E(t+"|"+id)}"${ABRE.has(t+"|"+id)?" open":""}><summary>${tit}</summary>${h}</details>`;
 const mf=fh.match(/<div class="cmpfs"[^>]*>[\s\S]*?<\/figure><\/div>|<div class="cmpfs"[^>]*><\/div>/);
 if(mf){const nf=(mf[0].match(/<figure/g)||[]).length;fh=fh.replace(mf[0],F("det",V("DETALLES DE CAMPO")+(nf?` <small class="cnfn">📷 ${nf} foto${nf>1?"s":""}</small>`:""),mf[0]))}
 const mm=fh.match(/<div class="cnverde cnmedir">MEDIR EN CAMPO<\/div>(<ol class="cmpo">[\s\S]*?<\/ol>)((?:<div class="gav">[\s\S]*?<\/div>)?)/);
 if(mm)fh=fh.replace(mm[0],F("med",`<div class="cnverde cnmedir">MEDIR EN CAMPO</div> <small class="cnfn">${(mm[1].match(/<li/g)||[]).length} pasos</small>`,mm[1]+mm[2]));
 /* v647: dentro de la caja «Repuesto» van también DETALLES DE CAMPO, ALARMAS RELACIONADAS, MEDICIÓN EN CAMPO (verde) e
    INSTALACIÓN · ORIGEN → DESTINO (amarilla); fuera de la caja solo quedan «Editar ficha» y «Foto nueva». */
 const saca=re=>{const m=fh.match(re);if(!m)return"";fh=fh.replace(m[0],"");return m[0]};
 const inst=saca(/<details class="cinst">[\s\S]*$/);
 const det=saca(/<details class="cnfold" data-fk="det\|[\s\S]*?<\/details>/);
 const ala=saca(/<div class="cnverde">SIN ALARMAS RELACIONADAS<\/div>|<div class="alpl">[\s\S]*?<\/small><\/div>/);
 const med=saca(/<details class="cnfold" data-fk="med\|[\s\S]*?<\/details>/).replace("MEDIR EN CAMPO</div>","MEDICIÓN EN CAMPO</div>").replace("cnverde cnmedir","cnverde");
 const esp=spec?F("esp",V("ESPECIFICACIONES"),`<div class="cnspec">${spec}</div>`,"cnfesp"):"";
 return {fh,spec:esp,mas:det+ala+med+inst}}
const ABRE=new Set();
document.addEventListener("toggle",ev=>{const d=ev.target;if(!d||!d.matches||!d.matches("details.cnfold[data-fk]"))return;d.open?ABRE.add(d.dataset.fk):ABRE.delete(d.dataset.fk)},true);
const repuesto=(c,spec,mas)=>{const f=[];if(c.fab)f.push(["Modelo",c.fab]);
 const s=String(c.av||"").match(/AL SUSTITUIR:?\s*([^]*)$/i);if(s)f.push(["Al sustituir",s[1].trim()]);
 const r=(c.esp||[]).find(x=>/^repuesto$/i.test(x[0]));if(r)f.push(["Almacén",r[1]]);
 const ft=typeof compFichaTec=="function"?compFichaTec(c):"";/* v576: botón «Ficha técnica» del repuesto */
 return f.length||ft||spec||mas?`<div class="cnrep"><div class="cnrt">🔧 Repuesto</div>${f.length?`<table>${f.map(([k,v])=>`<tr><th>${E(k)}</th><td>${E(v)}</td></tr>`).join("")}</table>`:""}${ft}${spec||""}${mas||""}</div>`:""};
/* v574: pestaña «A IMPORTAR»: elementos de campo, dispositivos y borneros de los planos (window.COMP_PLANOS, comp-importar-datos.js)
   que todavía no tienen ficha en Componentes de campo. Se calcula al vuelo: al incorporar un componente con su código, desaparece de la lista. */
const IMP="__imp";
const reTag=t=>new RegExp("(^|[^A-Z0-9.])"+String(t).replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")+"(?![0-9]|\\.[0-9])");
/* v575: cada elemento puede estar PENDIENTE, IMPORTADO (tiene ficha: sale tachado con ✓) o QUITADO con la papelera
   (p. ej. ya incorporado con otro código): tabla compartida comp_importar_quitados; abajo, «Quitados» para devolverlos. */
const QK="comp_imp_quitados";let QUI=new Set((()=>{try{return JSON.parse(localStorage.getItem(QK)||"[]")}catch(e){return[]}})());
/* v650: «Eliminados» = quitados que además se han borrado con la 🗑️ de «Quitados de la lista»: ya no salen en ningún sitio */
const EK="comp_imp_elim";let ELI=new Set((()=>{try{return JSON.parse(localStorage.getItem(EK)||"[]")}catch(e){return[]}})());
const gQ=()=>{try{localStorage.setItem(QK,JSON.stringify([...QUI]));localStorage.setItem(EK,JSON.stringify([...ELI]))}catch(e){}};
async function elimina(t){if(!confirm("¿Eliminar "+t+" de la lista de elementos a importar?\nYa no saldrá en A IMPORTAR ni en Quitados."))return;
 QUI.add(t);ELI.add(t);gQ();lista();
 try{const {error}=await sb.from("comp_importar_quitados").upsert({codigo:t,eliminado:true,por:(typeof user!="undefined"&&user&&user.email)||""});if(error)throw error}
 catch(e){if(typeof msg=="function")msg("Sin conexión: el cambio queda en este móvil")}}
let qCarg=false;async function cargaQui(){if(qCarg||typeof sb=="undefined")return;qCarg=true;
 try{const {data,error}=await sb.from("comp_importar_quitados").select("codigo,eliminado");if(!error&&data){QUI=new Set(data.map(r=>r.codigo));ELI=new Set(data.filter(r=>r.eliminado).map(r=>r.codigo));gQ();if(capa&&zSel==IMP)lista()}}catch(e){}}
/* v921: ↻ VOLVER A IMPORTAR (fila tachada de «A IMPORTAR»): si la ficha guardada con ese código no corresponde al componente
   (datos o foto equivocados), se borra esa ficha y el código vuelve a quedar pendiente con 📷 para importarlo otra vez.
   Solo borra fichas guardadas por los técnicos con ESE mismo código; si el código va dentro de otra ficha, o es de fábrica, avisa. */
async function reimporta(t){const T=String(t).toUpperCase();const x=estados().find(s=>s.r[0]==t);const fc=(x&&x.fc)||[];
 const own=fc.filter(c=>String(c.id||"").toUpperCase()==T);
 if(!own.length){const o=fc[0];alert(`${t} está incorporado dentro de la ficha ${o?o.id+" · "+(o.t||""):"de otro componente"}.\n\nPara volver a importarlo aparte, abre esa ficha con ✏️ y quita ${t} del título o del código.`);return}
 const bor=own.filter(c=>c.db&&!c.baseId);
 if(!bor.length){alert(`🔒 La ficha de ${t} es de fábrica de la app: no se puede volver a importar.\nPara cambiar sus datos, ábrela con ✏️ Editar.`);return}
 const esAd=(()=>{try{return (typeof admin!="undefined"&&!!admin)||(typeof rol!="undefined"&&/admin/i.test(rol))}catch(_){return false}})();
 if(!esAd){alert("Solo el administrador puede volver a importar un componente (se borra su ficha del catálogo).");return}
 if(!confirm(`¿VOLVER A IMPORTAR ${t}?\n\nSe borra la ficha guardada${bor.length>1?` (${bor.length} fichas con ese código)`:""} · ${bor[0].t||""}, con sus datos y fotos, para todos los técnicos, y ${t} vuelve a quedar pendiente con 📷 para incorporarlo de nuevo.`))return;
 try{for(const c of bor){const {error}=await sb.from("componentes_campo").delete().eq("id",c.db);if(error)throw error}
  if(typeof compRecarga=="function")await compRecarga();lista();if(typeof msg=="function")msg(`${t} vuelve a estar pendiente de importar`)}
 catch(err){alert("No se pudo: "+String((err&&err.message)||err))}}
async function quita(t,on){on?QUI.add(t):QUI.delete(t);gQ();lista();
 try{if(on)await sb.from("comp_importar_quitados").upsert({codigo:t,por:(typeof user!="undefined"&&user&&user.email)||""});else await sb.from("comp_importar_quitados").delete().eq("codigo",t)}
 catch(e){if(typeof msg=="function")msg("Sin conexión: el cambio queda en este móvil")}}
/* v638: «importado» = hay una ficha con ese código (o en su título); una simple mención en las palabras clave de otra ficha
   (p. ej. CP-S31 en las de E-K17) ya no lo tacha. Se guarda qué ficha lo cubre para poder abrirla y editarla. */
function cubre(t){const re=reTag(String(t).toUpperCase());return L().filter(c=>re.test(String(c.id||"").toUpperCase())||re.test(String(c.t||"").toUpperCase()))}
/* v643: búsqueda tolerante: mayúsculas o minúsculas, con o sin guiones, puntos o espacios, y la letra O igual al cero
   («ea0», «EA0», «E-AO», «e a 0» → E-A0; «eq301» → E-Q30.1) */
const cmp=t=>nrm(t).replace(/[\s\-_.+\/:]/g,"").replace(/o/g,"0");
function casa(txt,w){const t=nrm(txt);if(t.includes(w))return true;const k=cmp(w);return k.length>1&&cmp(t).includes(k)}
function estados(){const P=window.COMP_PLANOS||[];
 return P.filter(r=>!ELI.has(r[0])).map(r=>{const fc=cubre(r[0]);return {r,hecho:fc.length>0,fc,quit:QUI.has(r[0])}})}
function pendientes(){return estados().filter(x=>!x.hecho&&!x.quit).map(x=>x.r)}
const gAb=new Set();
function filaImp(x){const [t,n,zz,f,pl]=x.r;return `<div class="cnimp${x.hecho?" hecho":""}"${x.hecho?` data-ver="${E(String(x.fc[0].baseId||x.fc[0].db||x.fc[0].id))}"`:""}><span class="cmpid">${E(t)}</span><span class="cnimpn">${x.hecho?"✓ ":""}${E(n)}<small>${f?`Folio ${f} · rev. J`:E(pl)}${x.hecho?` · importado${x.fc[0].id!=t?` en ${E(x.fc[0].id)}`:""}`:""}</small></span>`+
  (x.hecho?(()=>{const k=E(String(x.fc[0].baseId||x.fc[0].db||x.fc[0].id));return `<button type="button" class="sec cnimpr" data-reimp="${E(t)}" aria-label="Volver a importar ${E(t)}" title="Volver a importar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button><button type="button" class="sec cnimpv" data-ver="${k}" aria-label="Ver ficha de ${E(t)}">📄</button><button type="button" class="sec cnimpe" data-edi="${k}" aria-label="Editar ficha de ${E(t)}">✏️</button>`})():`<button type="button" class="pri" data-imp="${E(t)}" aria-label="Incorporar ${E(t)}">📷</button><button type="button" class="sec cnimpq" data-qui="${E(t)}" aria-label="Quitar ${E(t)} de la lista">🗑️</button>`)+`</div>`}
function listaImp(ws){cargaQui();const S=estados(),tot=S.length;
 const vis=S.filter(x=>!x.quit),pend=vis.filter(x=>!x.hecho).length,hech=vis.filter(x=>x.hecho).length,qs=S.filter(x=>x.quit);
 const F=vis.filter(x=>!ws.length||ws.every(w=>casa(x.r.join(" "),w)));
 const g={};F.forEach(x=>(g[x.r[2]]=g[x.r[2]]||[]).push(x));const zs=Object.keys(g).sort((a,b)=>a.localeCompare(b,"es"));
 const fila=filaImp;const _f=x=>{const [t,n,zz,f,pl]=x.r;return `<div class="cnimp${x.hecho?" hecho":""}"${x.hecho?` data-ver="${E(String(x.fc[0].baseId||x.fc[0].db||x.fc[0].id))}"`:""}><span class="cmpid">${E(t)}</span><span class="cnimpn">${x.hecho?"✓ ":""}${E(n)}<small>${f?`Folio ${f} · rev. J`:E(pl)}${x.hecho?" · importado":""}</small></span>`+
  (x.hecho?(()=>{const k=E(String(x.fc[0].baseId||x.fc[0].db||x.fc[0].id));return `<button type="button" class="sec cnimpr" data-reimp="${E(t)}" aria-label="Volver a importar ${E(t)}" title="Volver a importar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button><button type="button" class="sec cnimpv" data-ver="${k}" aria-label="Ver ficha de ${E(t)}">📄</button><button type="button" class="sec cnimpe" data-edi="${k}" aria-label="Editar ficha de ${E(t)}">✏️</button>`})():`<button type="button" class="pri" data-imp="${E(t)}" aria-label="Incorporar ${E(t)}">📷</button><button type="button" class="sec cnimpq" data-qui="${E(t)}" aria-label="Quitar ${E(t)} de la lista">🗑️</button>`)+`</div>`};
 return `<div class="cnimpc">📋 <b>${pend}</b> pendientes · <s>${hech} importados</s> de ${tot} elementos de los planos (esquema general rev. J, 504/508, 507, AAA, HZ e hidráulica). Haz la foto en campo y pulsa <b>📷</b>; al guardarlo queda <s>tachado</s>. 🗑️ lo quita de la lista (p. ej. si ya está incorporado con otro código).</div>`+
  (F.length?zs.map(z=>{const n=g[z].filter(x=>!x.hecho).length,h=g[z].length-n;return `<details class="cnimpz" data-g="${E(z)}"${ws.length||gAb.has(z)?" open":""}><summary>${E(z)} <small>${n}${h?` · <s>${h}</s>`:""}</small></summary>${g[z].map(fila).join("")}</details>`}).join("")
  :`<div class="cnvac">Nada${ws.length?" con esa búsqueda":""}.</div>`)+
  (qs.length?`<details class="cnimpz cnimpqz"><summary>🗑️ Quitados de la lista <small>${qs.length}</small></summary>${qs.map(x=>`<div class="cnimp"><span class="cmpid">${E(x.r[0])}</span><span class="cnimpn">${E(x.r[1])}<small>${E(x.r[2])}</small></span><button type="button" class="sec" data-dev="${E(x.r[0])}" style="width:auto!important;padding:6px 10px!important;font-size:12px!important">↩️ Devolver</button><button type="button" class="sec" data-eli="${E(x.r[0])}" title="Eliminar" style="width:auto!important;padding:6px 10px!important;font-size:15px!important;margin-left:6px!important">🗑️</button></div>`).join("")}</details>`:"")}
let capa=null,zSel="",abiertos=new Set(),solo=null,foco=null,focoY=0;/* v649: foco = ficha seleccionada que se ve sola *//* v563: solo = {k:Set de claves, t:rótulo} → lista acotada a los componentes de una alarma */
let qAnt=null,zAnt=null;
function lista(){if(capa){const q=(capa.querySelector("#cn_q")||{}).value||"";if(foco&&(q!==qAnt||zSel!==zAnt)){abiertos.delete(foco);foco=null;try{if(history.state&&history.state.ficha)history.back()}catch(e){}}qAnt=q;zAnt=zSel}
 listaBase();aplicaFoco()}
/* v877: la ficha de cada componente se construye SOLO al abrirla (antes se generaban las ~85 fichas completas, con su
   instalación origen → destino, en cada letra tecleada y el teclado se quedaba esperando). */
const CUERPO=new Map();
function cuerpo(c){const o=fichaOrden(c);const bx=repuesto(c,o.spec,o.mas);const i=o.fh.indexOf(">",o.fh.indexOf('<div class="cmpf"'))+1;return i>0?o.fh.slice(0,i)+bx+o.fh.slice(i):bx+o.fh}
function rellena(d){if(!d||!d.open)return;const z=d.querySelector(":scope>.cnlazy");if(!z)return;const c=CUERPO.get(d.dataset.k);if(!c)return;try{z.outerHTML=cuerpo(c)}catch(e){z.textContent="No se pudo abrir la ficha"}}
/* ===== v1129 (02/12/2026): catálogo con FOTO a la IZQUIERDA de cada componente (como una tienda): a la derecha el código en la
   primera línea, debajo la descripción y abajo la ubicación (AE, Pupitre, Túnel…). Al tocar la foto se incorpora una foto
   nueva del repuesto (técnicos y administrador): se abre la ficha en edición con esa foto para revisar la vista y Guardar. ===== */
const fsrc=f=>Array.isArray(f)?f[0]:(f&&f.src)||"";const fvis=f=>Array.isArray(f)?f[1]:(f&&f.vista)||"";
function fotoCat(c){const F=(c.fotos||[]).filter(f=>fsrc(f));const b=F.find(f=>!/^ubicaci/i.test(fvis(f)))||F[0];if(b)return fsrc(b);
 const fi=c.raw&&Array.isArray(c.raw.ficha)?c.raw.ficha.find(f=>f&&f.src):null;return fi?fi.src:""}
window.fotoCat=c=>{try{return fotoCat(c)}catch(e){return""}};
function ubiCat(c){let u="";try{u=typeof compUbiDe=="function"?compUbiDe(c):""}catch(e){}
 if(!u){const z=(c.esp||[]).find(r=>Array.isArray(r)&&/^ubicaci|^montaje/i.test(String(r[0])));if(z)u=String(z[1]).split(" · posición")[0]}
 u=String(u||zona(c)||"").split(/,|·|\(/)[0].trim();return u.length>48?u.slice(0,46)+"…":u}
/* ===== v1134 (03/12/2026): PILOTO junto al código para gestionar las fotos del componente:
   VERDE = tiene foto de ficha (vista del componente) y foto de ubicación, distintas · NARANJA = solo una de las dos (p. ej.
   solo ubicación) o la misma foto para las dos · ROJO = ninguna foto · GRIS = fotos aún cargando. ===== */
function estFotos(c){if(c._fp&&!(c.fotos||[]).length)return "g";
 const F=(c.fotos||[]).filter(f=>fsrc(f));const ub=F.filter(f=>/^ubicaci/i.test(fvis(f)));const fi=F.filter(f=>!/^ubicaci/i.test(fvis(f))).map(fsrc);
 const ft=c.raw&&Array.isArray(c.raw.ficha)?c.raw.ficha.filter(f=>f&&f.src).map(f=>f.src):[];const fichas=fi.concat(ft);
 const U=new Set();ub.forEach(f=>{U.add(fsrc(f));if(f&&f.o)U.add(f.o)});
 if(!fichas.length&&!U.size)return "r";if(fichas.length&&U.size&&fichas.some(x=>!U.has(x)))return "v";return "n"}
const PILT={v:"Foto de ficha y de ubicación",n:"Falta foto de ficha o de ubicación (o es la misma)",r:"Sin fotos",g:"Cargando fotos…"};
function pilFoto(c){const e=estFotos(c);return `<i class="cnpil cnpil-${e}" title="${PILT[e]}" aria-label="${PILT[e]}"></i>`}
function miniFoto(c,k){const s=fotoCat(c);const kk=E(k).replace(/'/g,"\\'");
 /* v1132: con foto, al tocarla se abre en grande (zoom que sale de la miniatura); sin foto, «Añadir foto» abre la cámara */
 if(s)return `<span class="cnth" data-zk="${E(k)}" onclick="event.stopPropagation();event.preventDefault();cnZoom(this)" title="Ver foto en grande"><img src="${E(s)}" loading="lazy" decoding="async" alt=""></span>`;
 return `<label class="cnth cnth0" data-lz="${c._fp?E(k):""}" data-zk="${E(k)}" onclick="event.stopPropagation()" title="Incorporar foto del repuesto"><span>📷<small>Añadir foto</small></span><input type="file" accept="image/*" hidden onchange="compFotoNueva('${kk}',this)"></label>`}
/* fotos de la base de datos que aún no están cargadas: se cargan al verse la miniatura */
let IOB=null;function lzFotos(root){try{const L0=root.querySelectorAll(".cnth[data-lz]:not([data-lz=''])");if(!L0.length)return;
 if(!IOB)IOB=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;IOB.unobserve(el);const k=el.dataset.lz;el.dataset.lz="";
  const c=L().find(x=>String(x.baseId||x.db||x.id)==k);if(!c||typeof compFotosAsegura!="function")return;
  compFotosAsegura(c).then(()=>{try{const d=el.closest(".cni");const p=d&&d.querySelector(".cnpil");if(p)p.outerHTML=pilFoto(c)}catch(_){}const s=fotoCat(c);if(s&&el.isConnected){const n=document.createElement("span");n.className="cnth";n.dataset.zk=k;n.title="Ver foto en grande";
   n.setAttribute("onclick","event.stopPropagation();event.preventDefault();cnZoom(this)");n.innerHTML=`<img src="${E(s)}" decoding="async" alt="">`;el.replaceWith(n)}}).catch(()=>{})}),{rootMargin:"200px"});
 L0.forEach(el=>IOB.observe(el))}catch(e){}}
function listaBase(){if(!capa)return;CUERPO.clear();const q=nrm((capa.querySelector("#cn_q")||{}).value||"").trim();
 const ws=q.split(/\s+/).filter(Boolean);
 const todos=L(),zs=[...new Set(todos.map(zona))].sort((a,b)=>(a=="Otros")-(b=="Otros")||a.localeCompare(b,"es"));/* v570: zonas en orden alfabético, «Otros» al final */
 const nImp=pendientes().length;
 const F=zSel==IMP?[]:todos.filter(c=>(!solo||solo.k.has(String(c.baseId||c.db||c.id)))&&(!zSel||ws.length||zona(c)==zSel)&&/* v638: con búsqueda, en todas las zonas */(!ws.length||ws.every(w=>casa(texto(c),w))));
 if(ws.length){const K=cmp(q),r=c=>{const i=String(c.id||"").split(/\s*\/\s*/).map(cmp);return i.includes(K)?0:i.some(x=>x.startsWith(K))?1:2};F.sort((a,b)=>r(a)-r(b))}/* v643: el código buscado, primero */
 capa.querySelector("#cn_z").innerHTML=(nImp?`<button type="button" class="cnch cnchimp${zSel==IMP?" on":""}" data-z="${IMP}">A IMPORTAR <small>${nImp}</small></button>`:"")+[["","Todos"]].concat(zs.map(z=>[z,z])).map(([v,t])=>`<button type="button" class="cnch${zSel==v?" on":""}" data-z="${E(v)}">${E(t)} <small>${v?todos.filter(c=>zona(c)==v).length:todos.length}</small></button>`).join("");
 const el=capa.querySelector("#cn_l");if(zSel==IMP){el.innerHTML=listaImp(ws);return}
 el.innerHTML=(solo?`<div class="cnsolo"><span>🚨 ${E(solo.t)}</span><button type="button" class="sec" data-todos="1">Ver todos</button></div>`:"")+`<div class="mu" style="font-size:12px;margin:6px 0">${F.length} componente${F.length==1?"":"s"}${ws.length||zSel?(F.length==1?" encontrado":" encontrados"):""}</div>`+
  (F.length?F.map(c=>{const k=String(c.baseId||c.db||c.id);const bt=c.db?(c.baseId?"↩️<br>Restaurar":"🗑<br>Eliminar"):"🔒<br>De fábrica";
   return`<div class="cnsw${c.db?"":" fab"}" data-k="${E(k)}"><button type="button" class="cnsx" data-del="${E(k)}">${bt}</button><details class="cni" data-k="${E(k)}"${abiertos.has(k)?" open":""}><summary class="cnsum">${miniFoto(c,k)}<span class="cntx"><span class="cnidl"><span class="cmpid">${E(c.id)}</span>${pilFoto(c)}</span><b>${E(c.t)}</b>${(()=>{const u=ubiCat(c);return u?`<small class="cnubi">📍 ${E(u)}</small>`:""})()}</span></summary>${(CUERPO.set(k,c),abiertos.has(k)?cuerpo(c):'<div class="cnlazy"></div>')}</details></div>`}).join("")
  :`<div class="cnvac">Sin componentes para «${E(q)}».<br>Prueba con el código (p. ej. E-Q24), el nombre o el modelo.</div>`)+
  (ws.length?(()=>{/* v638: también los elementos de los planos (pendientes y ya incorporados) */cargaQui();const S=estados().filter(x=>!x.quit&&ws.every(w=>casa(x.r.join(" "),w)));
   return S.length?`<div class="cnverde" style="margin-top:12px">EN LOS PLANOS · A IMPORTAR</div>`+S.slice(0,30).map(filaImp).join(""):""})():"");lzFotos(el)}
/* ===== v649: al seleccionar un componente se ve SOLO esa ficha (la lista general no corre por debajo);
   se vuelve al listado con la flecha flotante, el atrás del móvil o plegando la ficha. ===== */
function aplicaFoco(){if(!capa)return;const el=capa.querySelector("#cn_l");if(!el)return;
 el.querySelectorAll(".cnfoc").forEach(x=>x.classList.remove("cnfoc"));
 const w=foco&&el.querySelector(`.cnsw[data-k="${CSS.escape(foco)}"]`);
 if(!w){el.classList.remove("cnSolo");return}w.classList.add("cnfoc");el.classList.add("cnSolo")}
function enfoca(k){if(!capa)return;const el=capa.querySelector("#cn_l");if(foco!=k)focoY=el?el.scrollTop:0;
 const nuevo=!foco;foco=k;abiertos.clear();abiertos.add(k);
 el.querySelectorAll("details.cni[open]").forEach(d=>{if(d.dataset.k!=k)d.open=false});
 aplicaFoco();if(el)el.scrollTop=0;if(nuevo){try{history.pushState({comp:1,ficha:1},"")}catch(e){}}}
function desenfoca(){if(!foco||!capa)return false;const k=foco;foco=null;abiertos.delete(k);const el=capa.querySelector("#cn_l");
 const d=el&&el.querySelector(`details.cni[data-k="${CSS.escape(k)}"]`);if(d)d.open=false;aplicaFoco();if(el)el.scrollTop=focoY;return true}
window.compNavDesenfoca=desenfoca;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#fabb");if(!b||!foco||!capa||capa.style.display=="none")return;
 e.preventDefault();e.stopImmediatePropagation();desenfoca();try{if(history.state&&history.state.ficha)history.back()}catch(_){}},true);
addEventListener("popstate",()=>{if(foco){let st=null;try{st=history.state}catch(e){}if(!(st&&st.ficha))desenfoca()}});
function abre(){
 if(!capa){capa=document.createElement("div");capa.id="compCapa";
  capa.innerHTML=`<div class="cnfix"><div class="cnh"><button type="button" class="sec cnb" aria-label="Volver" onclick="cierraComp()">←</button><div class="cnti"><b>🔩 Componentes de campo</b><small>Consulta de repuestos · sin OT asociada</small></div></div>
  <button type="button" class="pri cninc" id="cn_inc">➕ Incorporar componente (foto)</button>
  <div class="cnbu"><input id="cn_q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Código, nombre, modelo o referencia"><button type="button" class="sec" aria-label="Buscar" id="cn_go">🔍</button><button type="button" class="sec" aria-label="Borrar búsqueda" id="cn_bo">🗑️</button></div>
  <div id="cn_z" class="cnz"></div></div><div id="cn_l" class="cnl"></div>`;
  document.body.appendChild(capa);
  const q=capa.querySelector("#cn_q");let tm=0;
  let qUlt=null;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>{if(q.value===qUlt)return;qUlt=q.value;lista()},350)});/* v877: espera a que pare de teclear */
  capa.querySelector("#cn_l").addEventListener("toggle",e=>{const d=e.target;if(d&&d.matches&&d.matches("details.cni"))rellena(d)},true);
  q.addEventListener("keyup",e=>{if(e.key=="Enter"){q.blur();lista()}});
  capa.querySelector("#cn_go").onclick=()=>{q.blur();lista()};
  capa.querySelector("#cn_bo").onclick=()=>{q.value="";lista()};
  capa.querySelector("#cn_inc").onclick=incorpora;
  capa.querySelector("#cn_l").addEventListener("click",e=>{if(e.target.closest("[data-todos]")){solo=null;lista()}
   const bq=e.target.closest("[data-qui]");if(bq){const t=bq.dataset.qui;if(bq.classList.contains("sure"))quita(t,true);else{bq.classList.add("sure");bq.textContent="¿Quitar?";setTimeout(()=>{if(bq.isConnected){bq.classList.remove("sure");bq.textContent="🗑️"}},3500)}return}
   const bd=e.target.closest("[data-dev]");if(bd){quita(bd.dataset.dev,false);return}
   const bx=e.target.closest("[data-eli]");if(bx){elimina(bx.dataset.eli);return}
   const brp=e.target.closest("[data-reimp]");if(brp){reimporta(brp.dataset.reimp);return}
   const be=e.target.closest("[data-edi]");if(be){if(typeof window.compEdita=="function")window.compEdita(be.dataset.edi);return}
   const bv=!e.target.closest("button[data-imp],button[data-qui],button[data-reimp]")&&e.target.closest("[data-ver]");if(bv){const k=bv.dataset.ver;const c=L().find(x=>String(x.baseId||x.db||x.id)==k);
    if(c){const i=capa.querySelector("#cn_q");if(i)i.value=c.id;zSel="";abiertos.add(k);lista();setTimeout(()=>{const d=capa.querySelector(`details.cni[data-k="${CSS.escape(k)}"]`);if(d){d.open=true;d.scrollIntoView({block:"start"})}},60)}return}
   const bi=e.target.closest("[data-imp]");if(bi){const t=bi.dataset.imp,r=(window.COMP_PLANOS||[]).find(x=>x[0]==t)||[t,"",""];window.__impDesde=1;incorpora();
    setTimeout(()=>{const pon=(id,v)=>{const i=document.getElementById(id);if(i&&!i.value){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}))}};
     pon("ic_cod",t);pon("ic_donde",(r[2]||"")+(r[1]?" · "+r[1]:""))},60)}});
  capa.querySelector("#cn_z").addEventListener("click",e=>{const b=e.target.closest(".cnch");if(!b)return;zSel=b.dataset.z||"";lista()});
  capa.querySelector("#cn_l").addEventListener("click",e=>{const sm=e.target.closest&&e.target.closest("details.cni>summary");if(!sm)return;const d=sm.parentElement;
   if(!d.open)setTimeout(()=>enfoca(d.dataset.k),0);else if(foco==d.dataset.k){e.preventDefault();desenfoca();try{if(history.state&&history.state.ficha)history.back()}catch(_){}}});
  capa.querySelector("#cn_l").addEventListener("toggle",e=>{const d=e.target;if(d.classList&&d.classList.contains("cnimpz")&&d.dataset.g){d.open?gAb.add(d.dataset.g):gAb.delete(d.dataset.g);return}if(!d.classList||!d.classList.contains("cni"))return;d.open?abiertos.add(d.dataset.k):abiertos.delete(d.dataset.k);
  /* v560: al abrir una ficha cuyas fotos aún no han llegado, se piden ya */
  if(d.open){const c=L().find(x=>String(x.baseId||x.db||x.id)==d.dataset.k);if(c&&c._fp&&typeof compFotosAsegura=="function")compFotosAsegura(c).then(()=>{if(d.isConnected)lista()})}},true)}
 /* v562: al abrir Componentes de campo, SIEMPRE todas las fichas plegadas (no recuerda las abiertas la vez anterior) */
 abiertos.clear();solo=null;foco=null;lista();{const l=capa.querySelector("#cn_l");if(l)l.scrollTop=0}capa.style.display="flex";document.documentElement.style.overflow="hidden";
 try{history.pushState({comp:1},"")}catch(e){}}
function cierra(desdeHist){if(!capa||capa.style.display=="none")return;capa.style.display="none";document.documentElement.style.overflow="";foco=null;
 if(!desdeHist){try{const st=history.state;if(st&&st.ficha)history.go(-2);else if(st&&st.comp)history.back()}catch(e){}}}
/* v533: botón «Incorporar componente» en la consulta de repuestos del menú de abajo. Abre el mismo formulario de
   incorporar (fotos + IA) por encima de la capa; al guardar, o al cerrarlo con ✕, se vuelve a esta lista (ya buscada por
   el código guardado). */
let incOn=false,envuelto=false;
function finInc(){incOn=false;document.documentElement.classList.remove("cnInc")}
function envuelve(){if(envuelto)return;envuelto=true;
 const oc=window.compCatalogo;window.compCatalogo=function(q){if(!incOn)return oc.apply(this,arguments);
  finInc();try{closeSheet()}catch(e){const sh=document.getElementById("sheet");if(sh)sh.style.display="none"}
  if(capa){const i=capa.querySelector("#cn_q");if(window.__impDesde){window.__impDesde=0;zSel=IMP;if(i)i.value=""}else if(i&&q){i.value=q;zSel=""}lista()}};
 if(typeof window.closeSheet=="function"){const os=window.closeSheet;window.closeSheet=function(){if(incOn)finInc();return os.apply(this,arguments)}}}
function incorpora(){if(typeof window.compIncorpora!="function"){if(typeof msg=="function")msg("Incorporar componente no disponible");return}
 envuelve();incOn=true;document.documentElement.classList.add("cnInc");
 window.compIncorpora();const sh=document.getElementById("sheet");if(sh)sh.style.display="flex"}
/* ===== v559: deslizar una ficha a la izquierda → botón rojo «Eliminar» (con confirmación) para quitar repetidos o volver a
   incorporarla. Las fichas de fábrica modificadas se «Restauran»; las de fábrica sin cambios no se pueden borrar. ===== */
(function(){const st=document.createElement("style");st.textContent=`#compCapa .cnsw{position:relative;overflow:hidden;border-radius:8px;margin:6px 0}
#compCapa .cnsw>details{position:relative;z-index:1;margin:0!important;transition:transform .18s ease}
#compCapa .cnsx{visibility:hidden}#compCapa .cnsw.sw .cnsx{visibility:visible}#compCapa .cnsw.sw>details{will-change:transform}
#compCapa .cnsw.mov>details{transition:none}
#compCapa .cnsx{position:absolute;right:0;top:0;bottom:0;width:104px;z-index:0;border:0;border-radius:0 8px 8px 0;background:#d32f2f;color:#fff;font:800 14px/1.25 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
#compCapa .cnsw.fab .cnsx{background:#78909c}`;document.head.appendChild(st)})();
let SW=null,abiertoSw=null;
const swEl=t=>t&&t.closest&&t.closest("#compCapa .cnsw");
/* v611: el botón rojo de eliminar solo existe mientras se desliza o queda abierto (al hacer scroll en iPhone se veía por debajo de las fichas) */
const swPon=(w,x)=>{const d=w.querySelector(":scope>details");if(x){w.classList.add("sw");clearTimeout(w._swt)}else w._swt=setTimeout(()=>{if(!w.classList.contains("mov"))w.classList.remove("sw")},220);if(d)d.style.transform=x?`translateX(${x}px)`:""};
const cierraSw=()=>{if(abiertoSw){swPon(abiertoSw,0);abiertoSw=null}};
document.addEventListener("touchstart",e=>{const w=swEl(e.target);if(e.target.closest&&e.target.closest(".cnsx"))return;if(!w){cierraSw();return}
 if(abiertoSw&&abiertoSw!==w)cierraSw();const t=e.touches[0];SW={w,x:t.clientX,y:t.clientY,dx:0,h:null,base:abiertoSw===w?-104:0}},{passive:true});
document.addEventListener("touchmove",e=>{if(!SW)return;const t=e.touches[0],dx=t.clientX-SW.x,dy=t.clientY-SW.y;
 if(SW.h===null&&Math.abs(dx)+Math.abs(dy)>8)SW.h=Math.abs(dx)>Math.abs(dy)*1.2;if(!SW.h)return;
 e.preventDefault();SW.w.classList.add("mov");SW.dx=dx;swPon(SW.w,Math.max(-120,Math.min(0,SW.base+dx)))},{passive:false});
document.addEventListener("touchend",()=>{if(!SW)return;const s=SW;SW=null;s.w.classList.remove("mov");if(!s.h)return;
 const x=s.base+s.dx;if(x<-50){swPon(s.w,-104);abiertoSw=s.w}else{swPon(s.w,0);if(abiertoSw===s.w)abiertoSw=null}},{passive:true});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("#compCapa .cnsx");if(!b)return;e.preventDefault();e.stopPropagation();
 const k=b.dataset.del;const c=L().find(x=>String(x.baseId||x.db||x.id)==k);if(!c){cierraSw();return}
 if(!c.db){alert("🔒 "+c.id+" es una ficha de fábrica de la app: no se puede eliminar.\\nPara cambiarla, ábrela y usa ✏️ Editar.");cierraSw();return}
 const esAd=(()=>{try{return (typeof admin!="undefined"&&!!admin)||(typeof rol!="undefined"&&/admin/i.test(rol))}catch(_){return false}})();
 if(!esAd){alert("Solo el administrador puede eliminar fichas del catálogo.");cierraSw();return}
 const rep=L().filter(x=>x!==c&&String(x.id).toUpperCase()==String(c.id).toUpperCase()).length;
 const txt=c.baseId?`¿Restaurar la ficha original de fábrica de ${c.id}?\\n\\nSe pierden los cambios guardados.`:`¿ELIMINAR ${c.id} · ${c.t}?\\n\\n${rep?`⚠️ Hay ${rep} ficha(s) más con el código ${c.id}: esta parece repetida.\\n\\n`:""}Se borra del catálogo para todos los técnicos. Después puedes volver a incorporarla.`;
 if(!confirm(txt)){cierraSw();return}
 try{const {error}=await sb.from("componentes_campo").delete().eq("id",c.db);if(error)throw error;abiertoSw=null;
  if(typeof compRecarga=="function")await compRecarga();lista();if(typeof msg=="function")msg(c.baseId?"Ficha original restaurada":c.id+" eliminado")}
 catch(err){alert("No se pudo eliminar: "+String((err&&err.message)||err))}},true);
window.abreComp=abre;window.compNavLista=()=>{if(capa&&capa.style.display!="none")lista()};
/* v511: abrir el catálogo ya buscado por un código (toque en la caja de un elemento del croquis por bloques).
   Al cerrar (←, flecha atrás o atrás del móvil) se vuelve a la pantalla desde la que se abrió: la capa solo se oculta. */
window.abreCompTag=function(tag){const t=String(tag||"").replace(/^\+/,"").replace(/\/.*$/,"").trim();abre();if(!capa||!t)return;
 const q=capa.querySelector("#cn_q");zSel="";const n=nrm(t);
 let hit=L().filter(c=>nrm(c.id)==n);if(!hit.length)hit=L().filter(c=>texto(c).includes(n));
 if(!hit.length&&typeof compCampo=="function"){try{hit=compCampo(t)}catch(e){}}
 q.value=hit.length&&!L().some(c=>texto(c).includes(n))?hit[0].id:t;
 hit.slice(0,3).forEach(c=>abiertos.add(String(c.baseId||c.db||c.id)));lista();
 const el=capa.querySelector("#cn_l");if(el)el.scrollTop=0;
 if(!hit.length){const v=capa.querySelector(".cnvac");if(v)v.innerHTML=`Sin ficha de repuesto para <b>${E(t)}</b>${typeof nombreElemento=="function"&&nombreElemento(t)?" ("+E(nombreElemento(t))+")":""} en el catálogo.<br>Puedes añadirla con «Incorporar componente» o buscar otro código.`}};window.cierraComp=()=>cierra(false);
/* v563: abrir la lista acotada a unos componentes (los de una alarma del SOS), desplegados si son pocos */
window.abreCompClaves=function(claves,rotulo){abre();if(!capa)return;const K=new Set((claves||[]).map(String));
 const q=capa.querySelector("#cn_q");if(q)q.value="";zSel="";solo={k:K,t:rotulo||""};if(K.size<=3)K.forEach(k=>abiertos.add(k));lista()};
/* v549: al volver atrás desde Editar ficha (p. ej. tras Guardar) el historial queda en el estado de esta capa: no se cierra */
addEventListener("popstate",()=>{try{if(history.state&&history.state.comp)return}catch(e){}cierra(true)});
const IC='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><circle cx="12" cy="12" r="3.6"/></svg>';
const pon=()=>{const nav=document.getElementById("nav");if(!nav||nav.querySelector("[data-compv]"))return;
 const ref=nav.querySelector("[data-simv]")||[...nav.children].find(x=>/Gu[ií]a/.test(x.textContent));if(!ref)return;
 const b=document.createElement("button");b.dataset.compv="1";b.title="Componentes de campo · consulta de repuestos";b.setAttribute("aria-label","Componentes de campo");
 b.innerHTML=`<span>${IC}</span>Comp.`;b.onclick=abre;nav.insertBefore(b,ref.nextSibling)};
const o=render;render=function(){const r=o.apply(this,arguments);try{pon()}catch(e){}return r};
try{pon()}catch(e){}
const st=document.createElement("style");st.textContent=`
#compCapa{position:fixed;inset:0;z-index:60;background:var(--bg,#0e1014);color:var(--tx,#e9ecf1);display:none;flex-direction:column;
 padding:max(10px,env(safe-area-inset-top)) 12px 0}
#compCapa .cnfix{flex:none;padding-bottom:8px;border-bottom:1px solid var(--bd,#2a2f38)}
#compCapa .cnh{display:flex;align-items:center;gap:10px}
#compCapa .cnb{width:44px!important;height:44px;margin:0!important;padding:0!important;font-size:22px;font-weight:800;flex:none}
#compCapa .cnti{display:flex;flex-direction:column;min-width:0}#compCapa .cnti b{font-size:17px}
#compCapa .cnti small{font:600 10px/1.4 var(--tkmo,monospace);letter-spacing:.7px;text-transform:uppercase;color:var(--mu,#8a93a3)}
#compCapa .cninc{width:100%!important;margin:10px 0 0!important}
html.cnInc #sheet{z-index:70!important}
#compCapa .cnbu{display:flex;gap:6px;margin-top:10px}#compCapa .cnbu input{flex:1;margin:0;min-width:0;font-size:16px}
#compCapa .cnbu button{width:auto!important;margin:0!important;padding:0 12px!important;flex:none}
#compCapa .cnz{display:flex;gap:6px;overflow-x:auto;margin-top:8px;padding-bottom:2px;scrollbar-width:none}#compCapa .cnz::-webkit-scrollbar{display:none}
#compCapa .cnch{flex:none;width:auto!important;margin:0!important;padding:5px 10px!important;border-radius:16px!important;border:1px solid var(--bd,#2a2f38)!important;
 background:transparent!important;color:var(--tx,#e9ecf1)!important;font-size:12.5px!important;font-weight:600;white-space:nowrap;min-height:0!important}
#compCapa .cnch small{opacity:.65;font-weight:700;margin-left:2px}
#compCapa #cn_l.cnSolo>*:not(.cnfoc){display:none!important}#compCapa #cn_l.cnSolo .cnfoc{margin-top:0}#compCapa details.cnfold{margin:6px 0}#compCapa details.cnfold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;flex-wrap:wrap}#compCapa details.cnfold>summary::-webkit-details-marker{display:none}
#compCapa details.cnfold>summary .cnverde{margin:2px 0}#compCapa details.cnfold>summary::after{content:"▼";font-size:12px;opacity:.6}#compCapa details.cnfold[open]>summary::after{content:"▲"}
#compCapa .cnfn{font-size:12px;opacity:.75;font-weight:700}#compCapa details.cnfesp{margin-top:10px}#compCapa .cnrep details.cinst{background:transparent}#compCapa details.cinst>summary .cnverde{background:#facc15;color:#000}#compCapa .cnrep .cedb{margin-top:6px}
#compCapa .cnverde.cnmedir{background:#facc15;color:#000;animation:cnmedirP 1s ease-in-out infinite}
@keyframes cnmedirP{0%,100%{background:#facc15;box-shadow:0 0 0 0 #facc1599}50%{background:#fde68a;box-shadow:0 0 0 6px #facc1500}}
#compCapa .cnverde{display:inline-flex;align-items:center;padding:6px 12px;border-radius:8px;background:#22c55e;color:#000;font-weight:900;font-size:13.5px;letter-spacing:.8px;text-transform:uppercase;margin:8px 0 6px}
#compCapa .cedb{align-items:center}#compCapa .cedb{justify-content:flex-start!important}#compCapa .cedb .cnverde{margin:0;flex:1 1 0;min-width:0;justify-content:center;text-align:center;font-size:12.5px;line-height:1.15;padding:6px 8px;align-self:stretch}#compCapa .cedb{gap:5px!important}#compCapa .cedb>.sec{flex:0 0 auto;min-width:0;white-space:nowrap;width:auto!important;margin:0!important;padding:7px 8px!important;font:700 12.5px/1.2 inherit!important;font-family:inherit!important;letter-spacing:normal!important;text-transform:none!important}
#compCapa .cnspec{margin-top:10px;background:var(--card,#fff);border-radius:8px;padding:2px 6px}#compCapa .cnspec table{width:100%}
#compCapa .cnchimp{border:1.5px dashed #ff7a1a!important;color:#ff7a1a!important;font-weight:800!important;letter-spacing:.4px}
#compCapa .cnchimp.on{background:#ff7a1a!important;color:#111!important;border-style:solid!important}
#compCapa .cnimpc{margin:8px 0 4px;padding:9px 11px;border-radius:10px;border:1px solid #ff7a1a66;background:color-mix(in srgb,#ff7a1a 10%,transparent);font-size:13px;line-height:1.4}
#compCapa .cnimpz{margin:6px 0;border:1px solid var(--bd,#2a2f38);border-radius:10px;padding:2px 10px}
#compCapa .cnimpz>summary{padding:9px 0;font-weight:800;cursor:pointer}#compCapa .cnimpz>summary small{opacity:.6;margin-left:4px}
#compCapa .cnimp{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed var(--bd,#2a2f38)}
#compCapa .cnimp .cmpid{flex:none}#compCapa .cnimpn{flex:1;min-width:0;font-size:13.5px;line-height:1.25}#compCapa .cnimpn small{display:block;opacity:.6;font-size:11.5px;margin-top:2px}
#compCapa .cnimp button{flex:none;width:46px!important;height:40px;margin:0!important;padding:0!important;font-size:19px!important;line-height:1}
#compCapa .cnimp .cnimpq{width:40px!important;font-size:17px!important}#compCapa .cnimp .cnimpq.sure{width:auto!important;padding:0 8px!important;font-size:12px!important;background:#c62828!important;color:#fff!important;border-color:#c62828!important}
#compCapa .cnimp.hecho{opacity:.8;cursor:pointer}#compCapa .cnimp .cnimpv,#compCapa .cnimp .cnimpe{width:auto!important;min-width:40px;padding:6px 8px!important;font-size:15px!important;text-decoration:none!important}#compCapa .cnimp.hecho .cmpid,#compCapa .cnimp.hecho .cnimpn{text-decoration:line-through;text-decoration-thickness:2px}
#compCapa .cnimp.hecho .cnimpn{color:#16a34a}
#compCapa .cnimp .cnimpr{width:40px!important;min-width:40px;display:grid!important;place-items:center;color:var(--tkor,#ff7a1a)!important}
#compCapa .cnch.on{border-color:var(--ac,#ff7a1a)!important;color:var(--ac,#ff7a1a)!important;background:color-mix(in srgb,var(--ac,#ff7a1a) 12%,transparent)!important}
#compCapa .cnl{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:calc(90px + env(safe-area-inset-bottom,0px))}
#compCapa .cni{border:1px solid var(--bd,#2a2f38);border-radius:8px;padding:8px 10px;margin:6px 0;background:var(--card,#171a20)}
#compCapa .cni>summary{cursor:pointer;font-size:14px;line-height:1.3}#compCapa .cni>summary small{display:block;font-size:12px;color:var(--mu,#8a93a3);margin-top:2px}
#compCapa .cnrep{margin:10px 0 4px;padding:8px 10px;border:1.5px solid var(--ac,#ff7a1a);border-radius:8px;background:color-mix(in srgb,var(--ac,#ff7a1a) 8%,transparent)}
#compCapa .cnrt{font-weight:800;color:var(--ac,#ff7a1a);margin-bottom:4px}
#compCapa .cnrep table{width:100%;border-collapse:collapse;font-size:13px}#compCapa .cnrep th{text-align:left;vertical-align:top;padding:3px 8px 3px 0;white-space:nowrap;color:var(--mu,#8a93a3);font-weight:700}
#compCapa .cnrep td{padding:3px 0;vertical-align:top}
/* v1060: tablas de Repuesto y Especificaciones ajustadas a sus textos y centradas: la columna del nombre ya no ocupa media
   pantalla con el texto en una sola línea ni empuja los valores fuera de la caja */
#compCapa .cnrep table,#compCapa table.cmpe,#compCapa table.cmpp{width:auto!important;max-width:100%!important;margin:6px auto!important;table-layout:auto!important}
#compCapa .cnrep th,#compCapa .cnrep td,#compCapa table.cmpe th,#compCapa table.cmpe td,#compCapa table.cmpp th,#compCapa table.cmpp td{white-space:normal!important;overflow-wrap:break-word;word-break:normal;text-align:center!important;vertical-align:middle!important;padding:6px 10px!important}
#compCapa .cnrep th,#compCapa table.cmpe th{width:auto!important;max-width:38vw;overflow-wrap:normal!important;word-break:keep-all!important;hyphens:manual}
#compCapa .cni .cmpf>.cmpt,#compCapa .cni .cmpf>.cmpm{display:none}#compCapa .cni .cmpf{border:0;padding:0}
#compCapa .cnsolo{display:flex;align-items:center;gap:8px;margin:8px 0 2px;padding:7px 9px;border:1.5px solid #d32f2f;border-radius:8px;font-size:13px;font-weight:700}#compCapa .cnsolo span{flex:1;min-width:0}#compCapa .cnsolo button{width:auto!important;margin:0!important;padding:5px 10px!important;font-size:12.5px!important;flex:none}
#compCapa .cnvac{text-align:center;color:var(--mu,#8a93a3);margin-top:30px;line-height:1.5}`;
document.head.appendChild(st);
})();
/* v1129: miniatura a la izquierda en el catálogo */
(function(){const st=document.createElement("style");st.textContent=`
#compCapa .cnidl{display:inline-flex;align-items:center;gap:8px}
#compCapa .cnpil{display:inline-block;width:14px;height:14px;border-radius:50%;flex:none;border:2px solid #0005}
#compCapa .cnpil-v{background:#22c55e;box-shadow:0 0 6px #22c55e}
#compCapa .cnpil-n{background:#f59e0b;box-shadow:0 0 6px #f59e0b}
#compCapa .cnpil-r{background:#ef4444;box-shadow:0 0 6px #ef4444}
#compCapa .cnpil-g{background:#9ca3af}

#compCapa .cni>summary.cnsum{display:flex!important;align-items:center;gap:12px;list-style:none}
#compCapa .cni>summary.cnsum::-webkit-details-marker{display:none}
#compCapa .cnth{flex:0 0 84px;width:84px;height:84px;border-radius:12px;overflow:hidden;background:#fff;display:flex;align-items:center;justify-content:center;
 border:1px solid #0002;cursor:pointer;position:relative}
#compCapa .cnth img{width:100%;height:100%;object-fit:contain;display:block}
#compCapa .cnth0{background:repeating-linear-gradient(45deg,#f1f5f9,#f1f5f9 6px,#e2e8f0 6px,#e2e8f0 12px);border:2px dashed #94a3b8}
#compCapa .cnth0 span{display:flex;flex-direction:column;align-items:center;font-size:24px;line-height:1;color:#475569}
#compCapa .cnth0 small{font-size:10px;font-weight:700;margin-top:4px}
#compCapa .cntx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;align-items:flex-start}
#compCapa .cntx b{font-size:15px;line-height:1.25}
#compCapa .cntx .cnubi{font-size:12.5px;opacity:.75;font-weight:600}
`;document.head.appendChild(st)})();

/* ===== v1132 (03/12/2026): ZOOM de la foto del catálogo · ventana emergente a lo ancho del móvil, con el catálogo de fondo.
   Sale de la miniatura (crece y se funde desde su sitio) y al tocarla otra vez vuelve a su línea fundiéndose. Abajo, el botón
   para incorporar una foto nueva del repuesto (técnicos y administrador). ===== */
(function(){"use strict";
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const st=document.createElement("style");st.textContent=`
#cnZoomV{position:fixed;inset:0;z-index:100003;display:none;background:transparent!important}
#cnZoomV.czon{display:block}
#cnZoomV .czb{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .32s ease}
#cnZoomV.czab .czb{opacity:.5}
html.cnZon #fab,html.cnZon #fabb,html.cnZon #fabp{visibility:hidden!important}
#cnZoomV .czw{position:absolute;left:0;top:0;transform-origin:0 0;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 20px 60px #0009;
 transition:transform .36s cubic-bezier(.2,.8,.2,1),opacity .36s ease,border-radius .36s ease;will-change:transform,opacity}
#cnZoomV .czw img{display:block;width:100%;height:100%;object-fit:contain;background:#fff}
#cnZoomV .czp{position:absolute;left:12px;right:12px;opacity:0;transition:opacity .25s ease .12s;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
#cnZoomV.czab .czp{opacity:1;pointer-events:auto}
#cnZoomV .czt{color:#fff;font:700 14px/1.3 system-ui,-apple-system,sans-serif;text-align:center;background:#000c;padding:8px 12px;border-radius:12px;max-width:100%}#cnZoomV .czt:empty{display:none}
#cnZoomV .czt span{font-family:ui-monospace,Menlo,monospace;background:#37474f;padding:2px 8px;border-radius:6px;margin-right:6px}
#cnZoomV .czf{color:#fff!important;opacity:1!important}#cnZoomV .czf input{display:none!important}#cnZoomV .czf{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;background:#e65100!important;font:800 15px/1 system-ui,-apple-system,sans-serif!important;letter-spacing:.4px;cursor:pointer;text-shadow:0 1px 2px #0006;box-shadow:0 6px 18px #0007}
#cnZoomV .czac{display:flex;gap:10px;width:100%;max-width:420px}#cnZoomV .czac button{flex:1;margin:0!important;padding:14px 10px!important;border-radius:999px!important;font:800 15px/1 system-ui,-apple-system,sans-serif!important;box-shadow:0 6px 18px #0007;cursor:pointer}
#cnZoomV .cza{flex:1.6!important;background:#2e7d32!important;color:#fff!important;border:0!important}#cnZoomV .czc{background:#fff!important;color:#333!important;border:0!important}
#cnZoomV .czw{touch-action:none}#cnZoomV .czw img{transform-origin:0 0;will-change:transform}`;
document.head.appendChild(st);
let Z=null,ORI=null,BUSY=false,OPT=null,ACEP=false;
function rect(el){const r=el.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}}
function cierra(){if(!Z||BUSY)return;BUSY=true;const w=Z.querySelector(".czw");
 const fin=ORI&&ORI.isConnected?rect(ORI):null;const big=JSON.parse(w.dataset.big);
 Z.classList.remove("czab");
 if(fin){w.style.transform=`translate(${fin.x}px,${fin.y}px) scale(${fin.w/big.w},${fin.h/big.h})`;w.style.borderRadius="40px"}else w.style.opacity="0";
 setTimeout(()=>{w.style.opacity="0"},220);
 setTimeout(()=>{Z.classList.remove("czon");document.documentElement.classList.remove("cnZon");Z.innerHTML="";if(ORI)ORI.style.visibility="";ORI=null;BUSY=false;
  /* v1148: modo «elegir» (SOS): ACEPTAR incluye el componente; cerrar sin aceptar avisa */
  const op=OPT,ac=ACEP;OPT=null;ACEP=false;try{if(op){if(ac){if(op.acepta)op.acepta()}else if(op.cancela)op.cancela()}}catch(e){}},380)}

/* v1133: ZOOM CON LOS DEDOS sobre la foto ampliada (pellizcar para acercar, arrastrar para mover; un toque con zoom vuelve
   al tamaño normal y otro toque cierra; doble toque acerca ×2.5 donde se toca) */
const PZ={s:1,x:0,y:0,moved:false};let P0=null,LT=0,CT=0;
function pzImg(){return Z&&Z.querySelector(".czw img")}
function pzApl(an){const im=pzImg();if(!im)return;const w=Z.querySelector(".czw");const W=w.clientWidth,H=w.clientHeight;
 PZ.s=Math.max(1,Math.min(6,PZ.s));PZ.x=Math.min(0,Math.max(W-W*PZ.s,PZ.x));PZ.y=Math.min(0,Math.max(H-H*PZ.s,PZ.y));
 im.style.transition=an?"transform .25s ease":"none";im.style.transform=`translate(${PZ.x}px,${PZ.y}px) scale(${PZ.s})`}
function pzReset(an){PZ.s=1;PZ.x=0;PZ.y=0;pzApl(an)}
function pzIni(z){const pt=(t,w)=>{const r=w.getBoundingClientRect();return{x:t.clientX-r.left,y:t.clientY-r.top}};
 z.addEventListener("touchstart",e=>{const w=e.target.closest&&e.target.closest(".czw");if(!w)return;const T=e.touches;
  if(T.length==2){const a=pt(T[0],w),b=pt(T[1],w);P0={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,s:PZ.s,x:PZ.x,y:PZ.y,dos:1}}
  else if(T.length==1){const a=pt(T[0],w);P0={px:a.x,py:a.y,x:PZ.x,y:PZ.y,s:PZ.s,dos:0,t0:Date.now()}}},{passive:true});
 z.addEventListener("touchmove",e=>{if(!P0)return;const w=Z.querySelector(".czw");const T=e.touches;e.preventDefault();
  if(T.length==2){const a=pt(T[0],w),b=pt(T[1],w);const d=Math.hypot(a.x-b.x,a.y-b.y);if(!P0.dos){P0={d,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,s:PZ.s,x:PZ.x,y:PZ.y,dos:1};return}
   const ns=Math.max(1,Math.min(6,P0.s*d/P0.d));const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;
   PZ.x=cx-(P0.cx-P0.x)*ns/P0.s;PZ.y=cy-(P0.cy-P0.y)*ns/P0.s;PZ.s=ns;PZ.moved=true;pzApl(false)}
  else if(T.length==1&&!P0.dos&&PZ.s>1){const a=pt(T[0],w);const dx=a.x-P0.px,dy=a.y-P0.py;if(Math.abs(dx)+Math.abs(dy)>6)PZ.moved=true;PZ.x=P0.x+dx;PZ.y=P0.y+dy;pzApl(false)}},{passive:false});
 z.addEventListener("touchend",e=>{const w=Z.querySelector(".czw");if(e.touches.length==0){
  if(P0&&!P0.dos&&!PZ.moved&&w&&e.target.closest&&e.target.closest(".czw")){const now=Date.now();if(now-LT<300){LT=0;clearTimeout(CT);e.preventDefault();
    if(PZ.s>1.02)pzReset(true);else{const t=e.changedTouches[0];const r=w.getBoundingClientRect();const x=t.clientX-r.left,y=t.clientY-r.top;PZ.s=2.5;PZ.x=x-x*2.5;PZ.y=y-y*2.5;pzApl(true)}
    PZ.moved=true;setTimeout(()=>{PZ.moved=false},350)}else LT=now}
  P0=null}else if(e.touches.length==1&&P0&&P0.dos){P0=null}},{passive:false});
 /* un toque simple sin zoom cierra, pero se espera un poco por si es doble toque */
}
window.cnZoom=function(th,op){if(BUSY)return;const img=th.querySelector("img");if(!img)return;OPT=op&&op.acepta?op:null;ACEP=false;
 if(!Z){Z=document.createElement("div");Z.id="cnZoomV";document.body.appendChild(Z);Z.addEventListener("click",e=>{if(e.target.closest(".czf"))return;if(e.target.closest(".cza")){e.stopPropagation();ACEP=true;cierra();return}if(e.target.closest(".czc")){e.stopPropagation();cierra();return}if(PZ.moved){PZ.moved=false;return}if(PZ.s>1.02){pzReset(true);return}if(e.target.closest(".czw")){clearTimeout(CT);CT=setTimeout(()=>{if(PZ.s<=1.02&&!PZ.moved)cierra()},320);return}cierra()});pzIni(Z)}
 ORI=th;PZ.s=1;PZ.x=0;PZ.y=0;PZ.moved=false;const k=th.dataset.zk;const L0=(window.COMP_CAMPO||[]).find(c=>String(c.baseId||c.db||c.id)==k);
 const ini=rect(th);const vw=window.innerWidth,vh=(window.visualViewport&&visualViewport.height)||window.innerHeight;
 const nat=img.naturalWidth&&img.naturalHeight?img.naturalHeight/img.naturalWidth:1;
 const W=vw-16;let H=Math.min(W*nat,vh*.6);const Wf=Math.min(W,H/nat);H=Wf*nat;
 const big={x:(vw-Wf)/2,y:Math.max(70,(vh-H)/2-30),w:Wf,h:H};
 const puede=(typeof tecnico!="undefined"&&tecnico)||(typeof admin!="undefined"&&admin);
 Z.innerHTML=`<div class="czb"></div><div class="czw" style="width:${big.w}px;height:${big.h}px" data-big='${JSON.stringify(big)}'><img src="${img.currentSrc||img.src}" alt=""></div>
  <div class="czp" style="top:${big.y+big.h+12}px"><div class="czt">${L0?`<span>${E(L0.id)}</span>${E(L0.t||"")}`:""}</div>
  ${OPT?`<div class="czac"><button type="button" class="cza">✓ ACEPTAR · incluir</button><button type="button" class="czc">Cancelar</button></div>`:puede?`<label class="czf" onclick="event.stopPropagation()">📷 Incorporar foto del repuesto<input type="file" accept="image/*" hidden onchange="document.getElementById('cnZoomV').click();compFotoNueva('${E(k).replace(/'/g,"\\'")}',this)"></label>`:""}</div>`;
 const w=Z.querySelector(".czw");w.style.transition="none";w.style.opacity="0.2";w.style.borderRadius="40px";
 w.style.transform=`translate(${ini.x}px,${ini.y}px) scale(${ini.w/big.w},${ini.h/big.h})`;
 Z.classList.add("czon");document.documentElement.classList.add("cnZon");th.style.visibility="hidden";void w.offsetWidth;
 w.style.transition="";requestAnimationFrame(()=>{Z.classList.add("czab");w.style.opacity="1";w.style.borderRadius="14px";w.style.transform=`translate(${big.x}px,${big.y}px) scale(1,1)`});
 BUSY=true;setTimeout(()=>{BUSY=false},380)};
window.addEventListener("popstate",()=>{if(Z&&Z.classList.contains("czon"))cierra()});
})();
