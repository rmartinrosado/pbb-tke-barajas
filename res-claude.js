/* ===== v344: zona «Resolución Claude» en la ficha de la OT =====
   La respuesta de Claude (proyecto PBB TKE) a la Resolución IA se guarda en la OT (campo datos.resClaude
   de la tabla incidencias: {txt, ts, por}) y se muestra en la ficha con formato técnico: apartados,
   pasos numerados, tablas y notas. Claude la escribe directamente en Supabase; en la Resolución IA
   también se puede pegar a mano la respuesta copiada de Claude. */
(function(){
 const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const inl=s=>E(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`([^`]+)`/g,'<code class="rcC">$1</code>').replace(/(^|[\s(])_([^_]+)_(?=[\s).,;:]|$)/g,"$1<i>$2</i>");
 /* Markdown sencillo → HTML (##, ###, 1., -, tablas |, ---, párrafos) */
 /* v368: comentarios del técnico a los «Datos que faltan» (se guardan en el móvil por OT) y AJUSTAR RESOLUCIÓN */
 const DFI={};let DF={};try{DF=JSON.parse(localStorage.getItem("rc_df")||"{}")}catch(e){}
 const dfGet=(id,k)=>(DF[id]&&DF[id][k])||"";
 window.rcDfSet=(id,k,v)=>{(DF[id]=DF[id]||{})[k]=v;try{localStorage.setItem("rc_df",JSON.stringify(DF))}catch(e){}};
 window.rcAjPre=()=>{rcAjEnCurso=true;setTimeout(()=>{if(!(JOB&&!JOB.fin&&!JOB.err)){rcAjEnCurso=false;const a=document.activeElement;if(!(a&&a.classList&&a.classList.contains("rcDf")))plegar(false)}},1500)};
 window.rcAjusta=async id=>{try{const a=document.activeElement;if(a&&a.blur)a.blur()}catch(e){}const i=inc.find(x=>x.id==id);if(!i||!i.resClaude)return;const it=DFI[id]||[],c=DF[id]||{};
  const pares=it.map((t,k)=>[t,(c[k]||"").trim()]).filter(x=>x[1]);
  if(!pares.length){msg("Escribe al menos un comentario en «Datos que faltan»");return}
  if(JOB&&!JOB.fin&&!JOB.err){msg("Ya hay una consulta a Claude en marcha");return}
  const pr=`Posición PBB ${i.pos} · tipo ${i.tipo||"PAS"} · OT (nº de orden CGA) ${i.orden||""}.
Descripción del aviso: ${i.desc||i.def||""}${i.com?"\nComentario: "+i.com:""}

Esta es la RESOLUCIÓN ANTERIOR que diste para esta avería:
<<<
${i.resClaude.txt}
>>>

El técnico ha comprobado en campo los «Datos que faltan» y aporta:
${pares.map(([t,v])=>"- "+t+"\n  → Observado en campo: "+v).join("\n")}

AJUSTA LA RESOLUCIÓN con estos datos: descarta lo que ya queda comprobado, concreta la causa más probable, la primera actuación y la reparación, y actualiza las medidas. Mantén el mismo formato (empieza por «Primera actuación en campo») y deja en «Datos que faltan» solo lo que siga sin confirmar.`;
  /* v599: las respuestas del técnico a «Datos que faltan» pasan al Comentario de la Resolución IA (amplía la consulta)
     y a las Observaciones de la OT; se abre la Resolución IA con el comentario relleno y arranca otra vez el análisis */
  try{const L=pares.map(([t,v])=>`Dato de campo: ${String(t).replace(/\*\*/g,"").trim()} → ${v}`).filter(l=>!String(i.com||"").includes(l));
   if(L.length){i.com=(String(i.com||"").trim()?String(i.com).trim()+"\n":"")+L.join("\n");
    const ob=L.filter(l=>!String(i.obs||"").includes(l));if(ob.length)i.obs=(String(i.obs||"").trim()?String(i.obs).trim()+"\n":"")+ob.join("\n");sv("pbb_inc",inc)}
   if(typeof resTec=="function"){resTec(id);const c=document.getElementById("t_com");if(c)c.value=i.com||""}}catch(e){console.warn("rc ajusta com",e)}
  const ant=i.resClaude.ts;rcAjEnCurso=true;plegar(true);setTimeout(()=>{try{render()}catch(e){}},60);
  try{await rcConsulta(id,pr)}finally{rcAjEnCurso=false;plegar(false)}
  const o=inc.find(x=>x.id==id);if(o&&o.resClaude&&o.resClaude.ts!=ant){delete DF[id];try{localStorage.setItem("rc_df",JSON.stringify(DF))}catch(e){}o.resClaude.ajustada=(o.resClaude.ajustada||0)+1;sv("pbb_inc",inc);render()}};
 /* mientras se escribe en un comentario no se repinta la ficha (no se pierde el teclado); se repinta al salir del campo */
 let rcPend=false;const orR=render;render=function(){const a=document.activeElement;if(a&&a.classList&&a.classList.contains("rcDf")){rcPend=true;return}return orR.apply(this,arguments)};
 document.addEventListener("focusout",e=>{if(e.target&&e.target.classList&&e.target.classList.contains("rcDf")&&rcPend){rcPend=false;setTimeout(()=>{const a=document.activeElement;if(!(a&&a.classList&&a.classList.contains("rcDf")))render()},150)}});

 /* v369: al escribir en «Datos que faltan» se pliega el Panel de control (el teclado no tapa la resolución);
    se vuelve a desplegar al salir del campo o, si se pulsa AJUSTAR RESOLUCIÓN, al terminar la consulta */
 let rcAjEnCurso=false;
 /* la caja de fichas (#otsc, fija bajo el panel) pasa a empezar justo bajo la cabecera, y el campo se coloca arriba (encima del teclado) */
 const cabBot=()=>{const h=document.querySelector("header");return h?Math.max(0,Math.round(h.getBoundingClientRect().bottom)):0};
 /* v381: «modo foco»: el Panel de control se pliega mientras hay en pantalla una actuación o resolución abierta
    (caja Resolución Claude AI desplegada, PDF incrustado, SOS / guía / cualquier hoja abierta, o escribiendo en «Datos que faltan»)
    y se despliega solo al cerrarlas o cancelarlas */
 let escribe=false,focoOn=false;
 const sheetAbierta=()=>{const sh=document.getElementById("sheet");return !!sh&&getComputedStyle(sh).display!="none"};
 const quiereFoco=()=>escribe||rcAjEnCurso||sheetAbierta()||!!document.querySelector("#otsc details[open]:not(.rcagc)");/* v1251: el aviso «Agente · recálculo» de la ficha no pliega el Panel */
 /* v385: «Inicio» (barra de abajo o cualquier vuelta a Inicio) pliega las resoluciones abiertas y vuelve a mostrar el Panel de control */
 {const og=go;go=function(v){if(v=="dash"){ab.clear();escribe=false;try{const a=document.activeElement;if(a&&a.blur)a.blur()}catch(e){}
   try{if(sheetAbierta())closeSheet()}catch(e){}document.querySelectorAll("#otsc details[open]").forEach(d=>d.open=false)}
  const r=og.apply(this,arguments);if(v=="dash"){setTimeout(()=>{aplicaFoco();try{const w=document.getElementById("otsc");if(w)w.scrollTo({top:0})}catch(e){}},30)}return r}}
 const aplicaFoco=()=>{const on=quiereFoco();if(on&&!focoOn){const R=document.documentElement.style;R.setProperty("--rcTop",cabBot()+"px");const f=document.getElementById("pfix");
   if(f){const r=f.getBoundingClientRect();if(r.width>0){R.setProperty("--rcL",Math.round(r.left)+"px");R.setProperty("--rcW",Math.round(r.width)+"px")}}}
  if(on!==focoOn){focoOn=on;document.body.classList.toggle("rcFoco",on)}document.body.classList.toggle("rcEscribe",escribe)};
 const plegar=on=>{escribe=!!on;aplicaFoco()};
 setInterval(aplicaFoco,400);document.addEventListener("toggle",()=>setTimeout(aplicaFoco,0),true);document.addEventListener("click",()=>setTimeout(aplicaFoco,50),true);
 const coloca=(t,suave)=>{try{const w=document.getElementById("otsc");if(!w||!t)return;const vv=window.visualViewport;const tope=Math.max(cabBot(),vv?Math.round(vv.offsetTop):0)+56;
  const d=t.getBoundingClientRect().top-tope;if(Math.abs(d)>4)w.scrollTo({top:w.scrollTop+d,behavior:suave===false?"auto":"smooth"})}catch(e){}};
 /* v371: con el teclado del iPhone la caja de fichas no encoge (llega hasta abajo de la pantalla): se le da hueco extra abajo
    para poder subir los últimos campos por encima del teclado, y se recoloca cuando el teclado termina de salir */
 try{window.visualViewport&&visualViewport.addEventListener("resize",()=>{const a=document.activeElement;if(a&&a.classList&&a.classList.contains("rcDf"))coloca(a,false)})}catch(e){}
 document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.classList&&t.classList.contains("rcDf")){plegar(true);requestAnimationFrame(()=>coloca(t,false));[350,700,1100].forEach(ms=>setTimeout(()=>{if(document.activeElement===t)coloca(t)},ms))}});
 document.addEventListener("focusout",e=>{const t=e.target;if(!(t&&t.classList&&t.classList.contains("rcDf")))return;setTimeout(()=>{const a=document.activeElement;if(a&&a.classList&&a.classList.contains("rcDf"))return;if(!rcAjEnCurso)plegar(false)},200)});
 function md(t,id){
  const L=String(t||"").replace(/\r/g,"").split("\n");let h="",i=0,df=false,dk=0;const items=[];
  const caja=x=>{if(!df||!id)return"";const k=dk++;items.push(x.replace(/\*\*/g,"").replace(/`/g,""));return `<input class="rcDf" autocomplete="off" autocorrect="on" name="rcdf${k}" placeholder="Comentario / dato comprobado en campo" value="${E(dfGet(id,k))}" oninput="rcDfSet('${id}',${k},this.value)" onclick="event.stopPropagation()">`};
  const boton=()=>df&&id?`<div class="rcAj"><button class="rcAjB" onpointerdown="rcAjPre()" onclick="event.stopPropagation();rcAjusta('${id}')">AJUSTAR RESOLUCIÓN</button>${JOB&&JOB.id==id&&(!JOB.fin||Date.now()-JOB.fin<60000)?'<div id="rc_prog"></div>':""}</div>`:"";
  let olN=0;/* v416: numeración seguida de los pasos aunque haya líneas en blanco o sublistas entre ellos */while(i<L.length){let l=L[i];const s=l.trim();
   if(!s){i++;continue}
   if(/^-{3,}$|^\*{3,}$/.test(s)){h+='<hr class="rcHr">';i++;continue}
   let m;
   if(m=s.match(/^(#{1,3})\s+(.*)$/)){const n=m[1].length,pr=/primera actuaci/i.test(m[2]);olN=0;
    h+=boton();df=/datos\s+que\s+faltan|datos\s+pendientes|faltan\s+datos/i.test(m[2]);
    h+=`<div class="rcH${n} ${pr?"rcPri":""}">${pr?"⚡ ":""}${inl(m[2])}</div>`;i++;continue}
   if(/^\|/.test(s)){const rows=[];while(i<L.length&&/^\|/.test(L[i].trim())){rows.push(L[i].trim());i++}
    const cel=r=>r.replace(/^\||\|$/g,"").split("|").map(x=>x.trim());
    const body=rows.filter(r=>!/^\|?\s*:?-{2,}/.test(r.replace(/\|/g,"|").replace(/^\|/,"")));
    h+='<div class="rcTw"><table class="rcT">'+body.map((r,k)=>"<tr>"+cel(r).map(c=>k?`<td>${inl(c)}</td>`:`<th>${inl(c)}</th>`).join("")+"</tr>").join("")+"</table></div>";continue}
   if(/^\d+[.)]\s+/.test(s)){let o='<ol class="rcOl">';
    while(i<L.length&&(/^\d+[.)]\s+/.test(L[i].trim())||(/^\s{2,}\S/.test(L[i])&&!/^\s*$/.test(L[i])))){const x=L[i].trim();
     if(/^\d+[.)]\s+/.test(x)){const tx=x.replace(/^\d+[.)]\s+/,"");let nn=parseInt(x,10);if(!(nn>olN))nn=olN+1;olN=nn;o+=`<li data-n="${nn}">${inl(tx)}${caja(tx)}</li>`}else o=o.replace(/<\/li>$/,"<br>"+inl(x.replace(/^[-*]\s+/,"· "))+"</li>");i++}
    h+=o+"</ol>";continue}
   if(/^[-*•]\s+/.test(s)){let u='<ul class="rcUl">';while(i<L.length&&/^\s*[-*•]\s+/.test(L[i])){const tx=L[i].trim().replace(/^[-*•]\s+/,"");u+=`<li>${inl(tx)}${caja(tx)}</li>`;i++}h+=u+"</ul>";continue}
   let p=[];while(i<L.length&&L[i].trim()&&!/^(#{1,3}\s|\||\d+[.)]\s|[-*•]\s|-{3,}$)/.test(L[i].trim())){p.push(L[i].trim());i++}
   const tx=p.join(" ");h+=/^planos?:/i.test(tx.replace(/\*/g,""))?`<div class="rcPl">📐 ${inl(tx)}</div>`:`<p class="rcP">${inl(tx)}${caja(tx)}</p>`}
  h+=boton();if(id)DFI[id]=items;
  return h}
 window.rcMd=md;
 const ab=new Set();
 window.rcTog=(id,o)=>{o?ab.add(id):ab.delete(id)};
 const fch=ts=>{try{const d=new Date(ts);return d.toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit",year:"numeric"})+" "+d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}catch(e){return""}};
 function bloque(i){const r=i.resClaude;if(!r||!(r.txt||"").trim())return"";
  const ed=(typeof tecnico!="undefined"&&tecnico)||(typeof admin!="undefined"&&admin);
  return `<details class="rcBox" ${ab.has(i.id)?"open":""} ontoggle="rcTog('${i.id}',this.open)" onclick="event.stopPropagation()">
  <summary class="rcSum"><span class="rcLg" aria-label="Resolución IA · Claude / Gemini"><img src="claude-logo.png" alt="Claude"><span class="rcLgG">${GEM}</span></span><span class="rcSt"><small>PBB ${E(i.pos)} · ${E(i.tipo)} · OT ${E(i.orden)}${r.ts?" · "+fch(r.ts):""}${r.por?(/Gemini/i.test(r.por)?" · Gemini":" · Claude"):""}</small></span><button class="rcPdf" title="PDF A4 de la resolución" aria-label="PDF A4 de la resolución" onclick="event.preventDefault();event.stopPropagation();rcPdf('${i.id}')">PDF</button><span class="rcChev">▾</span></summary>
  <div class="rcBody">${typeof rcAviso=="function"?rcAviso(i):""}${typeof pdfHTML=="function"?pdfHTML(i.id):""}${md(r.txt,i.id)}
  <div class="rcFoot"><div class="rcF1"><span>Análisis IA cotejado con la documentación del proyecto PBB TKE. Verificar en campo.</span><span class="rcAgSlot"></span></div><div class="rcF2">${typeof rcVotoHTML=="function"?rcVotoHTML(i):""}<span class="rcBts"><button class="sec rcDel rcWAr" title="Enviar Resolución Claude AI por WhatsApp" aria-label="Enviar Resolución Claude AI por WhatsApp" onclick="event.stopPropagation();rcWAres('${i.id}')">${WAI}</button>${ed?`<button class="sec rcDel" title="Borrar resolución Claude" aria-label="Borrar resolución Claude" onclick="event.stopPropagation();rcBorra('${i.id}')">🗑</button>`:""}</span></div>${typeof rcVotoNota=="function"?rcVotoNota(i):""}</div></div></details>`}
 window.rcBorra=id=>{const i=inc.find(x=>x.id==id);if(!i||!i.resClaude)return;if(!confirm(`¿Borrar la resolución Claude de la OT ${i.orden}?`))return;delete i.resClaude;window.rcBorrar&&rcBorrar.add(i.id);sv("pbb_inc",inc);render();msg("Resolución Claude borrada")};
 /* Ficha de OT: la zona va antes de la fila de botones */
 const oc=card;card=function(i){const h=oc.apply(this,arguments);const b=i&&bloque(i);if(!b)return h;
  const k=h.lastIndexOf('<div class="cacts">');return k>=0?h.slice(0,k)+b+h.slice(k):h.replace(/<\/div>\s*$/,b+"</div>")};
 /* Resolución IA (v353): sin «Actuación guiada», sin «Pegar desde el portapapeles» y sin la caja para pegar la respuesta
    (la respuesta llega sola con la consulta en segundo plano). El campo t_gui queda oculto: conserva la actuación guiada de la OT para la consulta. */
 const orT=resTec;resTec=function(sel){const r=orT.apply(this,arguments);try{
  const g=$("#t_gui");if(g){g.style.display="none";const lb=g.previousElementSibling;if(lb&&lb.tagName=="LABEL")lb.style.display="none"}
  document.querySelectorAll('#sheetc button[onclick^="pegaGui"]').forEach(b=>b.style.display="none");document.querySelectorAll("#sheetc .gprint,#sheetc .rcEd").forEach(b=>b.style.display="none") /* v354: solo queda el botón Claude */;
  /* v355: botón Claude con el logotipo «Claude» (estrella + palabra) */
  const cb=document.querySelector('#sheetc button[aria-label="Instrucciones IA"]');if(cb&&!cb.dataset.v355){cb.dataset.v355="1";cb.classList.add("rcBtn");cb.innerHTML='<span class="rcBtnW"><img src="claude-wordmark-ia.png" alt="Claude"></span>'}
  /* v601: «Selecciona el motor de búsqueda (IA)»: Gemini IA (gratis) o Claude IA (con coste); el botón Claude queda oculto y lo dispara la elección */
  if(cb)cb.style.setProperty("display","none","important");
  /* v1306: la caja «Selecciona el motor de búsqueda (IA)» se quita (estaba repetida): se calcula con «✨ Calcular con IA» de la caja de datos (Gemini; Claude si Gemini falla) */
  if(cb&&false&&!document.getElementById("rcMot")){cb.style.setProperty("display","none","important");const m=document.createElement("div");m.id="rcMot";m.className="rcMot";
   m.innerHTML=`<div class="rcMotT">Selecciona el motor de búsqueda (IA)</div><div class="rcMotG">
    <button type="button" class="rcMotB" data-m="gemini" onclick="rcMotor('gemini')">${GEM.replace(/rcGg/g,"rcGg"+(++window.__rcG||(window.__rcG=1)))}<span class="rcMotN"><b>GEMINI</b><small>GRATIS</small></span><i></i></button>
    <button type="button" class="rcMotB" data-m="claude" onclick="rcMotor('claude')"><img src="claude-logo.png" alt=""><span class="rcMotN"><b>CLAUDE</b><small>CON COSTE</small></span><i></i></button></div>`;
   cb.insertAdjacentElement("beforebegin",m)}}catch(e){}return r};
 const GEM=`<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><defs><linearGradient id="rcGg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285f4"/><stop offset=".45" stop-color="#9b72cb"/><stop offset=".75" stop-color="#d96570"/><stop offset="1" stop-color="#f2a93b"/></linearGradient></defs><path fill="url(#rcGg)" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>`;
 let MOT=null,MOTt=0;
 window.rcMotor=m=>{if(JOB&&!JOB.fin&&!JOB.err){msg("Ya hay una consulta a la IA en marcha");return}
  if(m=="claude"&&!confirm("⚠️ CONSUMO DE CLAUDE\n\nEsta consulta se hace con Claude (API de Anthropic) y tiene coste por uso.\n\n¿Aceptas lanzar la Resolución IA con Claude?"))return;
  document.querySelectorAll("#rcMot .rcMotB").forEach(b=>b.classList.toggle("on",b.dataset.m==m));MOT=m;MOTt=Date.now();guardaTec()};
 window.rcPega=async()=>{try{const t=await navigator.clipboard.readText();if(t)$("#rc_txt").value=t;else msg("Portapapeles vacío")}catch(e){msg("No se pudo leer el portapapeles: pega con pulsación larga")}};
 window.rcGuarda=()=>{const s=$("#t_sel"),t=$("#rc_txt");if(!s||!t)return;const i=inc.find(x=>x.id==s.value);if(!i)return;const v=t.value.trim();
  if(v)i.resClaude={txt:v,ts:Date.now(),por:(typeof tecNombre!="undefined"&&tecNombre)||"Claude"};else{delete i.resClaude;window.rcBorrar&&rcBorrar.add(i.id)}
  ab.add(i.id);sv("pbb_inc",inc);msg(v?"Resolución Claude guardada en la OT "+i.orden:"Resolución Claude borrada");closeSheet();render()};

 /* ===== v348: botón WhatsApp abajo a la izquierda de la ficha (misma línea que la inspección cable a cable):
    abre WhatsApp con la «Primera actuación en campo» de la Resolución Claude AI ya escrita en el mensaje ===== */
 function primeraAct(i){const t=String((i.resClaude&&i.resClaude.txt)||"").replace(/\r/g,"");const L=t.split("\n");
  let k=L.findIndex(l=>/^#{1,3}\s.*primera actuaci/i.test(l.trim()));let out=[];
  if(k>=0){for(let j=k+1;j<L.length;j++){if(/^#{1,3}\s/.test(L[j].trim()))break;out.push(L[j])}}else out=L;
  return out.join("\n").replace(/\*\*(.+?)\*\*/g,"*$1*").replace(/`([^`]+)`/g,"$1").replace(/\n{3,}/g,"\n\n").trim()}
 window.rcWA=id=>{const i=inc.find(x=>x.id==id);if(!i||!i.resClaude)return;
  const tx=`*PBB ${i.pos} · ${i.tipo} · OT ${i.orden}*${i.desc?"\n"+i.desc:""}\n\n*Primera actuación en campo (Claude AI)*\n${primeraAct(i)}`;
  try{navigator.clipboard&&navigator.clipboard.writeText(tx).catch(()=>{})}catch(e){}
  /* v378: se abre la app de WhatsApp directamente (whatsapp://), sin pasar por el navegador interno: al volver de WhatsApp
     la PWA sigue donde estaba (antes quedaba una pantalla en blanco con una ✕). Si WhatsApp no está instalado, se usa el menú Compartir. */
  waAbre(tx)};
 function waAbre(tx){let fuera=false;const vis=()=>{if(document.hidden)fuera=true};document.addEventListener("visibilitychange",vis);
  try{location.href="whatsapp://send?text="+encodeURIComponent(tx)}catch(e){}
  setTimeout(async()=>{document.removeEventListener("visibilitychange",vis);if(fuera||document.hidden)return;
   try{if(navigator.share){await navigator.share({text:tx});return}}catch(e){if(e&&e.name=="AbortError")return}
   msg("No se ha podido abrir WhatsApp: el texto está copiado, pégalo en el chat")},1600)}
 window.waAbre=waAbre;
 /* v420: botón WhatsApp junto a la papelera de la Resolución Claude AI: envía la resolución completa (formato WhatsApp) */
 const waFmt=t=>String(t||"").replace(/\r/g,"").split("\n").map(l=>{const h=l.match(/^\s*#{1,6}\s+(.*)$/);if(h)return "*"+h[1].replace(/\*\*/g,"").trim().toUpperCase()+"*";
  return l.replace(/^\s*[-*]\s+/,"• ").replace(/\*\*(.+?)\*\*/g,"*$1*").replace(/`([^`]+)`/g,"$1")}).join("\n").replace(/\n{3,}/g,"\n\n").trim();
 window.rcWAres=id=>{const i=inc.find(x=>x.id==id);if(!i||!i.resClaude)return;
  const tx=`*PBB ${i.pos} · ${i.tipo} · OT ${i.orden}*${i.desc?"\n"+i.desc:""}\n\n*Resolución Claude AI*\n${waFmt(i.resClaude.txt)}`;
  try{navigator.clipboard&&navigator.clipboard.writeText(tx).catch(()=>{})}catch(e){}
  waAbre(tx)};
 const WAI=`<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.7-.3z"/></svg>`;
 const ow=card;card=function(i){const h=ow.apply(this,arguments);if(!i||!i.resClaude||!(i.resClaude.txt||"").trim())return h;
  const b=`<button class="sec gwr gwa" title="Enviar el PDF de la resolución por WhatsApp" aria-label="Enviar el PDF de la resolución por WhatsApp" onclick="event.preventDefault();event.stopPropagation();rcWAPdf('${i.id}')">${WAI}</button>`;
  const k=h.indexOf('<div class="cacts">');return k>=0?h.slice(0,k+19)+b+h.slice(k+19):h};

 /* v349: el botón WhatsApp va en la columna de Editar / papelera, debajo de la papelera */
 /* v1141: el WhatsApp va al lado del botón PDF de la caja IA (Resolución IA); si no hay caja, en la columna de Editar / papelera */
 function mueveWA(){document.querySelectorAll("#app .card .gwa:not(.rcWAr)").forEach(b=>{const c=b.closest(".card");if(!c)return;const pdf=c.querySelector(".rcBox>summary .rcPdf");
  if(pdf){if(pdf.nextElementSibling===b)return;const ca=b.closest(".cacts");pdf.insertAdjacentElement("afterend",b);if(ca&&!ca.querySelector("button"))ca.remove();return}
  /* v1142: sin caja IA no hay WhatsApp */const ca=b.closest(".cacts");b.remove();if(ca&&!ca.querySelector("button"))ca.remove()})}
 const orw=render;render=function(){const r=orw.apply(this,arguments);try{mueveWA()}catch(e){}return r};
 new MutationObserver(()=>{try{mueveWA()}catch(e){}}).observe(document.body,{childList:true,subtree:true});

 /* ===== v352: botón Claude de la Resolución IA → consulta en SEGUNDO PLANO (función consulta-sos, la misma del SOS):
    no abre Claude.ai; barra de progreso debajo del icono de Claude; al terminar se cierra la pantalla y la respuesta
    aparece en la ficha de la OT, en «Resolución Claude AI», desplegada en la «Primera actuación en campo». ===== */
 let JOB=null;const J_viejo=()=>!!JOB&&!!JOB.fin&&Date.now()-JOB.fin>60000&&!document.getElementById("rc_prog"); /* v362: un error o resultado de hace más de 1 min no se vuelve a enseñar al abrir la hoja */
 const pbar=()=>{const c=document.getElementById("rc_prog");if(!c||!JOB)return;const j=JOB,pc=Math.round(j.pct||0),sg=Math.round(((j.fin||Date.now())-j.ini)/1000);
  /* v1371: la barra de progreso se construye UNA vez y luego solo se parchean los textos y la anchura (no se reescribe el
     bloque entero en cada tic). Antes el contador de segundos cambiaba la firma cada segundo y se reconstruía todo el bloque,
     y la caja de texto que fluye cambiaba de alto: eso movía el contenido de la hoja («vibración») mientras consultaba la IA.
     Solo se reconstruye cuando cambia la ESTRUCTURA (aparece/desaparece el error o la caja de texto). */
  const forma=(j.err?"E":"")+(j.vista?"V":"");
  if(c.__forma!==forma){c.__forma=forma;
   c.innerHTML=`<div class="rcPg${j.err?" err":""}"><div class="rcPgB"><i></i></div>
   <div class="rcPgM"><span></span><b></b></div>
   ${j.err?`<div class="rcPgE"></div><div class="grid" style="margin-top:6px"><button class="sec" onclick="rcReintenta()">Reintentar</button><button class="sec" onclick="rcEnGemini()">Gemini AI Studio</button></div>`
   :`${j.vista?`<div class="rcPgV"></div>`:""}<button class="sec" style="width:100%;margin-top:6px" onclick="rcCancela()">Cancelar</button>`}</div>`;
   c.__i=c.querySelector(".rcPgB>i");c.__f=c.querySelector(".rcPgM>span");c.__b=c.querySelector(".rcPgM>b");c.__v=c.querySelector(".rcPgV");c.__e=c.querySelector(".rcPgE")}
  const w=(j.err?100:pc)+"%";if(c.__i&&c.__i.style.width!==w)c.__i.style.width=w;
  const fase=j.err?"No se ha podido completar la consulta":(j.fase||"");if(c.__f&&c.__f.textContent!==fase)c.__f.textContent=fase;
  const bt=(j.err?"":pc+"% · ")+sg+" s";if(c.__b&&c.__b.textContent!==bt)c.__b.textContent=bt;
  if(c.__v&&j.vista!=null&&c.__v.textContent!==j.vista)c.__v.textContent=j.vista;
  if(c.__e&&j.err&&c.__e.textContent!==j.err)c.__e.textContent=j.err};
 const ponBarra=()=>{if(!JOB)return;if(J_viejo())return;const s=$("#t_sel");if(!s||s.value!=JOB.id)return;if(!document.getElementById("rc_prog")){
  const cl=document.querySelector('#sheetc button[aria-label="Instrucciones IA"]');const d=document.createElement("div");d.id="rc_prog";
  cl?cl.insertAdjacentElement("afterend",d):$("#sheetc").appendChild(d)}pbar()};

 /* v379: mensaje corto cuando Claude no está disponible y Gemini se queda sin cupo; botón Gemini AI Studio con la consulta copiada */
 window.iaErrCorto=(m,cl)=>{const t=String(m||"").match(/retry in\s*(?:(\d+)h)?\s*(?:(\d+)m)?/i);const cuando=t?` Se renueva en ${t[1]?t[1]+" h ":""}${t[2]?t[2]+" min":""}`.trimEnd()+".":"";
  return `${cl?"Claude no disponible ("+String(cl).slice(0,80)+"). ":"Sin clave de Claude en Supabase. "}Gemini sin cupo gratuito por hoy.${cuando} Puedes usar Gemini AI Studio con la consulta copiada.`};
 window.iaGeminiStudio=async pr=>{try{await navigator.clipboard.writeText(pr||"")}catch(e){}msg("Consulta copiada: pégala en Gemini AI Studio");
  const u="https://aistudio.google.com/prompts/new_chat";const w=window.open(u,"_blank");if(!w)location.href=u};
 window.rcEnGemini=()=>{if(JOB&&JOB.pr)iaGeminiStudio(JOB.pr)};
 window.rcCancela=()=>{if(JOB&&JOB.ac)JOB.ac.abort()};
 window.rcEnClaude=()=>{if(JOB&&JOB.pr)ab0(JOB.pr)};
 window.rcReintenta=()=>{if(JOB&&JOB.pr){MOT=JOB.mot||null;MOTt=Date.now();rcConsulta(JOB.id,JOB.pr)}};
 async function rcConsulta(id,pr){const i=inc.find(x=>x.id==id);if(!i)return;
  if(JOB&&!JOB.fin&&!JOB.err){msg("Ya hay una consulta a Claude en marcha");return}
  const J=JOB={id,pr,mot:(MOT&&Date.now()-MOTt<8000)?MOT:null,ini:Date.now(),pct:1,fase:"Preparando la consulta…",ac:new AbortController()};MOT=null;ponBarra();
  const tic=setInterval(()=>{if(JOB!==J||J.fin||J.err){clearInterval(tic);return}if(J.esperando)J.pct=Math.min(J.pct+.3,24);pbar()},1000);
  const av=(f,p)=>{if(f)J.fase=f;if(p!=null)J.pct=Math.max(J.pct,Math.min(99,p));pbar()};
  let wl=null;try{if(navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch(e){}
  try{const X=window.iaCtx||{},tipo=i.tipo||"PAS",busca=[i.desc,i.def,i.com,i.guiada].filter(Boolean).join(" · ");
   av("Reuniendo la guía de campo…",4);
   const g=X.guiaCtx?X.guiaCtx(tipo,busca):"",pa=X.primeraCtx?X.primeraCtx(i.pos,busca):"";
   av("Buscando casos parecidos…",7);const ca=X.casosCtx?await X.casosCtx(busca):"";
   av("Cotejando planos…",9);const pl=X.planosCtx?await X.planosCtx(String(i.pos),tipo,busca,(f,x)=>av(f,9+9*(x||0))):{txt:""};
   if(J.ac.signal.aborted)throw new DOMException("x","AbortError");
   /* v1382: contexto del GRAFO eléctrico (cadenas de seguridad + alimentación soldada). Crece solo al transcribir folios,
      así la resolución de la IA tiene en cuenta el netlist actualizado (igual que el agente). */
   let rc="";try{if(window.pbbRedCtx)rc=window.pbbRedCtx(busca+" "+[i.alMag,i.alCod].filter(Boolean).join(" "))||"";}catch(e){}
   const contexto=[g,pa,ca,pl.txt,rc].filter(Boolean).join("\n\n");
   av("Enviando a la IA · "+(J.mot=="claude"?"Claude":J.mot=="gemini"?"Gemini":"Gemini primero")+" ("+Math.round(contexto.length/1024)+" KB de documentación)…",19);
   const ses=await sb.auth.getSession(),tok=ses&&ses.data&&ses.data.session&&ses.data.session.access_token;
   if(!tok)throw new Error("Inicia sesión en la app para consultar a Claude.");
   J.esperando=true;
   let r=null;for(let k=0;;k++){try{r=await fetch(SUPABASE_URL+"/functions/v1/consulta-sos",{method:"POST",signal:J.ac.signal,headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY,Authorization:"Bearer "+tok},body:JSON.stringify(Object.assign({pregunta:pr,contexto},J.mot?{motor:J.mot}:{}))});break}
    catch(e){if(e&&e.name=="AbortError"||k>=2)throw (e&&/load failed|failed to fetch|network/i.test(e.message||"")?new Error("Sin conexión con el servidor (corte de red). Comprueba la cobertura y pulsa Reintentar."):e);av(`Corte de red · reintentando (${k+1}/2)…`,19);await new Promise(z=>setTimeout(z,2500))}}
   if(!r.ok){let m="",jj={};try{jj=await r.json();m=jj.mensaje||jj.msg||jj.error||""}catch(e){}if(window.iaErrCorto&&(jj.sinCupo||/quota|exceeded|RESOURCE_EXHAUSTED|rate.?limit/i.test(m)))throw new Error(iaErrCorto(m,jj.claude));throw new Error([504,546].includes(r.status)?`El servidor de IA no respondió a tiempo (${r.status}). Pulsa Reintentar.`:`La consulta ha fallado (${r.status}) ${m}`)}
   J.motor=(r.headers.get("x-motor")||"Claude").replace(" - "," · ");J.esperando=false;av((/Gemini/.test(J.motor)?"Gemini":"Claude")+" está redactando la resolución…",25);
   const rd=r.body.getReader(),dec=new TextDecoder();let txt="";
   for(;;){const {done,value}=await rd.read();if(done)break;txt+=dec.decode(value,{stream:true});
    J.pct=Math.max(J.pct,25+70*(1-Math.exp(-txt.length/6000)));
    /* v1365: refrescar la barra como mucho ~2 veces por segundo (antes, en cada trozo → parpadeo) */
    {const now=Date.now();if(now-(J.vTs||0)>450){J.vTs=now;J.vista=txt.split("\n").filter(l=>l.trim()).slice(-2).join("\n").replace(/[#*|`]/g,"").slice(-160);J.fase=`Recibiendo respuesta · ${txt.length} caracteres`;pbar()}}}
   txt=txt.trim();if(txt.length<200)throw new Error("Respuesta vacía o incompleta. Vuelve a intentarlo.");
   const o=inc.find(x=>x.id==id);if(!o)throw new Error("La OT ya no existe");
   o.resClaude={txt,ts:Date.now(),por:J.motor||"Claude",base:[o.desc,o.def,o.com].map(x=>String(x||"").trim()).join(" | ")};sv("pbb_inc",inc);
   J.pct=100;J.fin=Date.now();pbar();
   ab.add(id);const s=$("#t_sel");if(s&&s.value==id)closeSheet();
   /* v1025: la resolución se presenta en SEGUIMIENTO OT, con la ficha de la OT desplegada y abierta la caja de la IA
      (en el Panel de control las fichas son solo de consulta y la caja no se veía) */
   const vaSeg=s&&s.value==id;let vv="";try{vv=view}catch(e){}
   if(vaSeg&&vv!="track"){try{go("track")}catch(e){render()}}else render();try{window.segSoloAbiertas&&window.segSoloAbiertas()}catch(e){} /* v1214: solo fichas abiertas */msg(`Resolución lista en la OT ${o.orden||""}`);
   setTimeout(()=>{try{if(vaSeg){const cc=document.querySelector('#app .card.ot[data-oid="'+id+'"]');if(cc&&!cc.classList.contains("oab")){const hh=cc.querySelector(".ohd");hh&&hh.click()}}}catch(e){}try{const b=[...document.querySelectorAll("#app .rcBox")].find(x=>(x.getAttribute("ontoggle")||"").includes("'"+id+"'"));
    if(b){b.open=true;const c=b.closest(".card");if(c&&c.classList.contains("ot"))c.classList.add("oab");b.scrollIntoView({block:"start"});const hd=document.getElementById("seghd");const off=(hd?hd.getBoundingClientRect().bottom:0)+8;const rb=b.getBoundingClientRect().top;if(rb<off)scrollBy(0,rb-off)}}catch(e){}},vaSeg?450:120)}
  catch(e){J.esperando=false;J.fin=Date.now();J.err=e&&e.name=="AbortError"?"Consulta cancelada.":String((e&&e.message)||e);pbar()}
  finally{clearInterval(tic);try{wl&&wl.release()}catch(e){}}}
 window.rcConsulta=rcConsulta;
 window.rcEnMarcha=()=>!!(JOB&&!JOB.fin&&!JOB.err); /* v1361: ¿hay una consulta IA en curso? (para el supervisor) */
 /* v1365: ¿trabaja algún motor de IA o el agente? (para congelar repintados de toda la app mientras la IA trabaja) */
 window.pbbIABusy=()=>{try{if(JOB&&!JOB.fin&&!JOB.err)return true;
   if(typeof rcAgenteOcupado=="function"&&rcAgenteOcupado())return true;
   if(window.__agBusy===true)return true;}catch(e){}return false};
 /* v1256: el recálculo automático desde el chat del agente fija el motor y sigue la consulta en curso */
 window.rcMotorSet=m=>{MOT=m;MOTt=Date.now()};window.rcJob=()=>JOB;
 /* ===== v384: si se edita la descripción de la OT, la resolución se rehace sola con la descripción nueva =====
    · Al guardar «Editar registro» con otra descripción: la definición de la avería pasa a la nueva (si era la antigua),
      se borra la actuación guiada de la descripción anterior y se lanza la consulta a la IA en segundo plano.
    · Mientras tanto (o si la IA no responde) la caja avisa de que la resolución es de la descripción anterior, con botón para actualizarla. */
 const baseDe=i=>[i.desc,i.def,i.com].map(x=>String(x||"").trim()).join(" | ");
 /* v597: si la actuación guiada ya está copiada en el Comentario, no se envía dos veces */
 const prDe=i=>{const gu=i.guiada&&!/^Contexto: pasarela de embarque/.test(i.guiada)&&!String(i.com||"").includes(String(i.guiada).trim())?`\nActuación guiada (guía de campo):\n${i.guiada}`:"";
  /* v1361: las observaciones de campo del técnico también van al recálculo (el supervisor relanza al cambiar la ficha) */
  const ob=(typeof __oc=="function"?__oc(i.obs):i.obs)||"";const obT=String(ob).trim()&&!String(i.com||"").includes(String(ob).trim())?`\nObservaciones de campo: ${String(ob).trim()}`:"";
  return `Contexto: pasarela de embarque PBB ${i.pos}${typeof pbbModeloTxt=="function"?pbbModeloTxt(i.pos):""} del Aeropuerto de Madrid Barajas. Tipo de aviso: ${i.tipo}. Nº de orden: ${i.orden}.
Descripción del aviso: ${i.desc||"(sin descripción)"}
Definición de la avería: ${i.def||i.desc||"(sin definir)"}
Comentario: ${i.com||"(sin comentario)"}${gu}${obT}
Analiza todo lo descrito con la documentación del proyecto PBB TKE (planos, guía de averías y procedimientos). Ajusta el diagnóstico EXACTAMENTE a lo que dice la descripción (sentido superior / inferior, izquierda / derecha, elemento concreto). Necesito diagnóstico y pasos a seguir de comprobaciones en campo. Empieza la respuesta con un apartado titulado "Primera actuación en campo" con pasos numerados, breves y claros.`};
 window.rcPrDe=prDe;
 window.rcActualiza=id=>{const i=inc.find(x=>x.id==id);if(!i)return;ab.add(id);setTimeout(()=>{try{render()}catch(e){}},60);rcConsulta(id,prDe(i))};
 window.rcAviso=i=>{const r=i.resClaude;if(!r)return"";const enMarcha=JOB&&JOB.id==i.id&&(!JOB.fin||Date.now()-JOB.fin<60000);
  const viejo=r.desfase||(r.base&&r.base!==baseDe(i));
  if(!viejo&&!enMarcha)return"";
  return `<div class="rcAv">${viejo?`⚠️ La descripción de la OT ha cambiado${r.descAnt?` (antes: «${E(r.descAnt)}»)`:""}. Esta resolución es de la descripción anterior.`:"Actualizando la resolución…"}
   ${enMarcha?'<div id="rc_prog"></div>':`<button class="rcAjB" style="margin-top:8px" onclick="event.stopPropagation();rcActualiza('${i.id}')">ACTUALIZAR RESOLUCIÓN</button>`}</div>`};
 {const og=window.guardaEdit;if(typeof og=="function")window.guardaEdit=guardaEdit=function(id){const i=inc.find(x=>x.id==id);const antes=i?{desc:i.desc,def:i.def,com:i.com}:null;
  const r=og.apply(this,arguments);
  try{const o=inc.find(x=>x.id==id);if(o&&antes&&String(antes.desc||"").trim()!==String(o.desc||"").trim()){
    if(!o.def||String(o.def).trim()===String(antes.desc||"").trim()||String(o.def).trim()===String(antes.def||"").trim())o.def=o.desc;
    if(o.guiada)delete o.guiada;
    if(o.resClaude){o.resClaude.desfase=true;o.resClaude.descAnt=antes.desc||"";delete o.resClaude.croquis}
    sv("pbb_inc",inc);if(o.resClaude&&o.estado!="cerrada")setTimeout(()=>rcActualiza(o.id),400)}}catch(e){console.warn("rc edita",e)}
  return r}}

 const ab0=abreClaude;let bg=null;
 abreClaude=function(pr){if(bg){const id=bg;bg=null;try{localStorage.removeItem("pbb_ret")}catch(e){}rcConsulta(id,pr);return}return ab0.apply(this,arguments)};
 const ogt=window.guardaTec;window.guardaTec=function(){const s=$("#t_sel");bg=s&&s.value||null;try{return ogt.apply(this,arguments)}finally{bg=null}};
 /* v367: cualquier hoja con campos para escribir sale ARRIBA (el teclado no la tapa) y el campo enfocado se centra */
 const CAMPO='input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea';
 const arriba=()=>{const sh=document.getElementById("sheet"),c=document.getElementById("sheetc");if(sh&&c&&c.querySelector(CAMPO))sh.classList.add("lpatop")};
 new MutationObserver(arriba).observe(document.getElementById("sheetc")||document.body,{childList:true});
 document.addEventListener("focusin",e=>{const t=e.target;if(!t||!t.matches||!t.matches(CAMPO))return;if(t.closest("#sheet"))arriba();
  if(t.closest("#sheet,[role=dialog],.modal,.ov,.ovl")||getComputedStyle(t.closest("div")||t).position=="fixed")setTimeout(()=>{try{t.scrollIntoView({block:"center",behavior:"smooth"})}catch(x){}},320)});
 /* v355: la hoja de Resolución IA sale arriba (abajo la tapa el teclado) */
 new MutationObserver(()=>{const sh=document.getElementById("sheet"),c=document.getElementById("sheetc");if(sh&&c&&c.querySelector("#t_sel"))sh.classList.add("lpatop")}).observe(document.getElementById("sheetc")||document.body,{childList:true});
 const orT2=resTec;resTec=function(){const r=orT2.apply(this,arguments);try{ponBarra()}catch(e){}return r};

 /* ===== v363: botón PDF junto a la caja «Resolución Claude AI»: PDF A4 con toda la resolución, para descargar o imprimir ===== */
 window.rcPdf=async id=>{const i=inc.find(x=>x.id==id);if(!i||!i.resClaude)return;if(typeof window.sosIaPdf!="function"){msg("El generador de PDF no está cargado");return}
  if(document.getElementById("rcPdfOv"))return;
  const P=pdfProg(`PDF A4 · PBB ${i.pos} · OT ${i.orden||""}`);
  try{const r=i.resClaude,fe=new Date(r.ts||Date.now());
   P.fase("Preparando la resolución…",5);
   if((!r.croquis||r.croquis.local)&&!(r.croquis&&r.croquis.vacio)&&window.iaCroquis){P.fase("Dibujando el croquis de conexión…",10);P.sube(78);
    try{const c=await window.iaCroquis(r.txt,i.pos,i.tipo);/* v377: si la IA no ve clara la cadena devuelve 0 nodos: no hay croquis */if(c&&Array.isArray(c.nodos)&&c.nodos.length>=2){r.croquis=c}else{r.croquis={nodos:[],vacio:true};P.aviso("PDF SIN CROQUIS")}sv("pbb_inc",inc)}
    catch(e){console.warn("croquis IA",e);/* v374: sin cupo de IA → croquis de reserva sacado de la propia resolución */
     let c=null;try{c=window.croquisLocal&&window.croquisLocal(r.txt,i.pos,i.tipo,[i.desc,i.def,i.com].filter(Boolean).join(" "))}catch(x){}
     if(c&&c.nodos&&c.nodos.length>=2){r.croquis=c;sv("pbb_inc",inc);
      /* v375: mismos pasos que con IA: la barra sigue en «Dibujando el croquis de conexión…» hasta completarlo */
      P.fase("Dibujando el croquis de conexión…",Math.max(40,P.pct()));P.sube(78);await new Promise(z=>setTimeout(z,1600));P.nota("Croquis automático (referencias de la resolución)")}
     else{r.croquis=null;P.aviso("PDF SIN CROQUIS")}}}
   P.fase("Maquetando el PDF A4…",82);
   const S={pos:i.pos,tipo:i.tipo||"PAS",orden:i.orden,md:r.txt,croquis:r.croquis||null,fin:r.ts||Date.now(),motor:r.por||"Claude",cabTit:"RESOLUCION CLAUDE AI",
    obs:[i.desc,i.def&&i.def!=i.desc?i.def:"",i.com?"Comentario: "+i.com:""].filter(Boolean).join(" · ")||"(sin descripción)",obsLbl:"Avería",
    filas:[["Posición",`PBB ${i.pos||"-"} · ${i.tipo||"PAS"}`],["OT",`Orden CGA ${i.orden||"-"}`],["Fecha OT",`${i.fecha||"-"}${i.hIni?" · inicio "+i.hIni:""}${i.hLle?" · llegada "+i.hLle:""}`],
     ["Técnicos",i.integrantes||i.tecnico||(typeof tecNombre!="undefined"&&tecNombre)||"-"],["Resolución",fe.toLocaleDateString("es-ES")+" "+fe.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})],["Motor IA",r.por||"Claude"]]};
   const blob=await window.sosIaPdf(S);P.fase("PDF listo",100);await new Promise(z=>setTimeout(z,P.avisado()?2200:500));P.fin();const d=new Date(r.ts||Date.now()),f2=n=>String(n).padStart(2,"0");
   const nom=`Resolucion_PBB${i.pos}_OT${i.orden||""}_${d.getFullYear()}-${f2(d.getMonth()+1)}-${f2(d.getDate())}.pdf`;
   /* v376: el PDF se incrusta en la ficha (como en el SOS): Descargar · Abrir · Compartir y vista de las páginas */
   const ant=RPDF[id];if(ant)try{URL.revokeObjectURL(ant.url);(ant.imgs||[]).forEach(u=>URL.revokeObjectURL(u))}catch(e){}
   RPDF[id]={blob,url:URL.createObjectURL(blob),nom,imgs:null,sin:!(r.croquis&&r.croquis.nodos&&r.croquis.nodos.length),loc:!!(r.croquis&&r.croquis.local)};ab.add(id);render();
   setTimeout(()=>{try{const b=document.getElementById("rcpdf_"+id);if(b)b.scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}},150);
   vistaPdf(id)}catch(e){P.fin();msg("No se pudo generar el PDF: "+((e&&e.message)||e))}};
 const RPDF={};
 async function vistaPdf(id){const R=RPDF[id];if(!R)return;try{await cargaLib();const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await R.blob.arrayBuffer())}).promise;const out=[];
  const w=Math.min(1600,Math.max(900,Math.round((window.innerWidth||400)*(window.devicePixelRatio||2))));
  for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n);const b=pg.getViewport({scale:1}),v=pg.getViewport({scale:w/b.width});
   const c=document.createElement("canvas");c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise;
   out.push(await new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b)),"image/jpeg",.9)))}
  if(RPDF[id]===R){R.imgs=out;pintaPdf(id)}}catch(e){if(RPDF[id]===R){R.imgs=[];R.iframe=true;pintaPdf(id)}}}
 const pdfHTML=id=>{const R=RPDF[id];if(!R)return"";
  return `<div class="rcPdfB" id="rcpdf_${id}" onclick="event.stopPropagation()"><div class="rcPdfH"><img src="claude-logo.png" alt=""><b>PDF de la resolución</b><button class="rcPdfX" aria-label="Quitar el PDF de la ficha" title="Quitar el PDF de la ficha" onclick="rcPdfQuita('${id}')">✕</button></div>
  ${R.sin?'<div class="rcPdfS">PDF SIN CROQUIS</div>':R.loc?'<div class="mu" style="font-size:12px;margin-top:2px">Croquis automático (referencias de la resolución)</div>':""}
  <div class="siabt rcPdfBt"><a class="pri" href="${R.url}" download="${E(R.nom)}">⬇ Descargar PDF</a><button class="sec" onclick="rcPdfAbre('${id}')">Abrir</button>${navigator.canShare?`<button class="sec" onclick="rcPdfComparte('${id}')">Compartir</button>`:""}</div>
  <div class="rcPdfV">${R.imgs?(R.iframe?`<iframe src="${R.url}" style="width:100%;height:65vh;border:0;background:#fff"></iframe>`:R.imgs.map(u=>`<img src="${u}" alt="Página del PDF">`).join("")):'<div style="color:#fff;padding:10px;font-size:13px">Preparando la vista…</div>'}</div></div>`};
 const pintaPdf=id=>{const b=document.getElementById("rcpdf_"+id);if(b)b.outerHTML=pdfHTML(id);else{try{render()}catch(e){}}};
 window.rcPdfQuita=id=>{const R=RPDF[id];if(R)try{URL.revokeObjectURL(R.url);(R.imgs||[]).forEach(u=>URL.revokeObjectURL(u))}catch(e){}delete RPDF[id];render()};
 window.rcPdfAbre=id=>{const R=RPDF[id];if(!R)return;const w=window.open(R.url,"_blank");if(!w){const a=document.createElement("a");a.href=R.url;a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove()}};
 window.rcPdfComparte=async id=>{const R=RPDF[id];if(!R)return;try{const f=new File([R.blob],R.nom,{type:"application/pdf"});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:R.nom});else rcPdfAbre(id)}catch(e){}};
 /* ===== v1142: el WhatsApp de la caja IA envía el PDF de la resolución. Si ya está generado se comparte al momento;
    si no, se genera (barra de progreso) y sale un aviso «PDF listo» con el botón para enviarlo (iOS exige un toque para compartir) ===== */
 const waPdfFile=id=>{const R=RPDF[id];return R?new File([R.blob],R.nom,{type:"application/pdf"}):null};
 const waPdfEnvia=async id=>{const f=waPdfFile(id);if(!f)return;const i=inc.find(x=>x.id==id)||{};
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:f.name,text:`PBB ${i.pos||""} · OT ${i.orden||""} · Resolución IA`});return}}catch(e){if(e&&e.name=="AbortError")return}
  rcPdfAbre(id);msg("Este móvil no deja compartir el archivo: se abre el PDF para enviarlo desde ahí")};
 window.rcWAPdf=async id=>{if(RPDF[id]){waPdfEnvia(id);return}
  await window.rcPdf(id);if(!RPDF[id])return;
  const v=document.getElementById("rcWAok");if(v)v.remove();const d=document.createElement("div");d.id="rcWAok";
  d.innerHTML=`<div class="rcwaB"><b>📄 PDF listo</b><span>${E(RPDF[id].nom)}</span><button type="button" class="rcwaG">${WAI} Enviar por WhatsApp</button><button type="button" class="rcwaX">Cancelar</button></div>`;
  d.querySelector(".rcwaG").onclick=e=>{e.stopPropagation();d.remove();waPdfEnvia(id)};d.querySelector(".rcwaX").onclick=e=>{e.stopPropagation();d.remove()};
  d.onclick=e=>{if(e.target===d)d.remove()};document.body.appendChild(d)};
 {const st=document.createElement("style");st.textContent=`#rcWAok{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px}
#rcWAok .rcwaB{background:var(--card,#fff);color:var(--tx,#111);border-radius:18px;padding:18px;width:100%;max-width:360px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 40px -10px #000a;text-align:center}
#rcWAok .rcwaB b{font-size:18px}#rcWAok .rcwaB span{font-size:12.5px;opacity:.75;word-break:break-all}
#rcWAok button{margin:0!important;border-radius:999px!important;padding:12px!important;font:800 15px/1.1 inherit!important;display:flex!important;align-items:center;justify-content:center;gap:8px;width:100%}
#rcWAok .rcwaG{background:#25D366!important;border:0!important;color:#fff!important}#rcWAok .rcwaG svg{color:#fff;width:22px;height:22px}
#rcWAok .rcwaX{background:transparent!important;border:1.5px solid rgba(127,127,127,.5)!important;color:inherit!important}`;document.head.appendChild(st)}
 /* v367: ventana con barra de progreso mientras se genera el PDF (arriba de la pantalla) */
 function pdfProg(tit){const ov=document.createElement("div");ov.id="rcPdfOv";
  ov.innerHTML=`<div class="rcPo"><div class="rcPoT"><img src="claude-logo.png" alt=""><b>${E(tit)}</b></div><div class="rcPgB"><i></i></div><div class="rcPgM"><span class="f">Iniciando…</span><b class="p">0%</b></div><div class="rcPoA"></div><div class="rcPoN"></div></div>`;
  document.body.appendChild(ov);const bi=ov.querySelector(".rcPgB>i"),ff=ov.querySelector(".f"),pp=ov.querySelector(".p");let pc=0,obj=0,tm=null;
  const pon=v=>{pc=Math.max(pc,Math.min(100,v));bi.style.width=pc+"%";pp.textContent=Math.round(pc)+"%"};
  return{fase:(t,v)=>{ff.textContent=t;clearInterval(tm);pon(v)},sube:o=>{obj=o;clearInterval(tm);tm=setInterval(()=>pon(pc+(obj-pc)*.06),400)},
   aviso:t=>{const a=ov.querySelector(".rcPoA");a.textContent=t;a.classList.add("on")},nota:t=>{const n=ov.querySelector(".rcPoN");if(n){n.textContent=t;n.style.display="block"}},pct:()=>pc,avisado:()=>ov.querySelector(".rcPoA").classList.contains("on"),fin:()=>{clearInterval(tm);ov.classList.add("out");setTimeout(()=>ov.remove(),300)}}}
 const st=document.createElement("style");st.textContent=`
.rcBox{margin:10px 0 4px;border:1px solid rgba(217,119,87,.55);border-left:4px solid #d97757;border-radius:12px;background:linear-gradient(180deg,rgba(217,119,87,.10),rgba(217,119,87,.03));overflow:hidden}
.rcSum{display:flex;align-items:center;gap:10px;padding:9px 12px;cursor:pointer;list-style:none}
.rcSum::-webkit-details-marker{display:none}
.rcBox>summary.rcSum::after{content:none!important;display:none!important}
.rcSum img{width:30px;height:30px;flex:0 0 30px;border-radius:7px}
.rcLg{display:flex;gap:6px;flex:none}.rcLgG{width:30px;height:30px;border-radius:7px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px rgba(0,0,0,.08)}.rcLgG svg{width:22px;height:22px;display:block}
.rcSt small{font-size:12px!important;opacity:.85!important;white-space:normal!important}
.rcSt{display:flex;flex-direction:column;line-height:1.2;flex:1;min-width:0}
.rcSt b{font-size:15px;letter-spacing:.3px;color:#d97757}
.rcSt small{font-size:11px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rcPdf{flex:none;margin:0!important;padding:6px 10px!important;border-radius:8px!important;border:1.5px solid #c62828!important;background:#fff!important;color:#c62828!important;font-weight:800!important;font-size:12px!important;letter-spacing:.5px;height:auto!important;width:auto!important;line-height:1}
.rcChev{font-size:16px;transition:transform .2s;color:#d97757}
.rcBox[open] .rcChev{transform:rotate(180deg)}
.rcBody{padding:2px 12px 10px;font-size:13.5px;line-height:1.45;text-align:left}
.rcH1,.rcH2{margin:12px 0 6px;padding:5px 9px;font-weight:800;font-size:13.5px;letter-spacing:.4px;text-transform:uppercase;border-radius:6px;background:rgba(127,127,127,.14)}
.rcH3{margin:10px 0 4px;font-weight:700;font-size:13px;color:#d97757}
.rcPri{background:#c62828;color:#fff}
.rcOl{counter-reset:rc;list-style:none;margin:4px 0;padding:0}
.rcOl>li{counter-increment:rc;position:relative;padding:6px 6px 6px 36px;margin:5px 0;border-radius:8px;background:rgba(127,127,127,.08)}
.rcOl>li::before{content:attr(data-n);position:absolute;left:7px;top:6px;width:22px;height:22px;border-radius:50%;background:#d97757;color:#fff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center}
.rcUl{margin:4px 0;padding-left:18px}.rcUl li{margin:3px 0}
.rcP{margin:6px 0}
.rcTw{overflow-x:auto;margin:6px 0}
.rcT{border-collapse:collapse;width:100%;font-size:12.5px}
.rcT th,.rcT td{border:1px solid rgba(127,127,127,.35);padding:5px 6px;vertical-align:top;text-align:left}
.rcT th{background:rgba(217,119,87,.18);font-weight:700}
.rcC{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;padding:0 4px;border-radius:4px;background:rgba(127,127,127,.18);white-space:nowrap}
.rcPl{margin:10px 0 4px;padding:7px 9px;border-radius:8px;border:1px dashed rgba(127,127,127,.5);font-size:12.5px}
.rcHr{border:0;border-top:1px solid rgba(127,127,127,.3);margin:10px 0}
.rcFoot{display:flex;flex-direction:column;gap:8px;margin-top:10px;padding-top:7px;border-top:1px solid rgba(127,127,127,.25);font-size:11px}
.rcF1{display:flex;align-items:center;justify-content:space-between;gap:8px}.rcF1>span:first-child{opacity:.85}
.rcF2{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}
.rcVot{display:inline-flex;gap:6px}.rcVot button{margin:0!important;width:auto!important;display:inline-flex;flex-direction:column;align-items:center;gap:1px;padding:5px 8px!important;border-radius:12px!important;border:1.5px solid rgba(127,127,127,.35)!important;background:transparent!important;color:inherit!important;font-size:10.5px!important;font-weight:700!important;line-height:1.1!important;min-width:58px}
.rcVot button b{font-size:19px;line-height:1}.rcVot button.on.v-util{background:#16a34a!important;border-color:#16a34a!important;color:#fff!important}
.rcVot button.on.v-no_util{background:#dc2626!important;border-color:#dc2626!important;color:#fff!important}.rcVot button.on.v-otra{background:#d97706!important;border-color:#d97706!important;color:#fff!important}
.rcVotN{font-size:11.5px;text-align:center;opacity:.9}
/* v1206: «Seguir con el agente» bajo de altura y centrado con el texto; valoración, WhatsApp y papelera del mismo tamaño */
.rcF1 .agSig{flex:0 0 auto;align-self:center;margin:0!important;width:auto!important;min-height:0!important;height:auto!important;padding:5px 10px!important;font-size:12px!important;line-height:1.15!important;border-radius:9px!important;white-space:nowrap}
.rcF2 .rcVot button,.rcF2 .rcBts button{box-sizing:border-box;width:44px!important;min-width:44px!important;height:40px!important;min-height:0!important;padding:2px 0!important;margin:0!important;border-radius:10px!important;display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-size:8.5px!important;line-height:1!important}
.rcF2 .rcVot button b{font-size:15px!important;line-height:1}.rcF2 .rcBts button svg{width:17px;height:17px}.rcF2 .rcBts{gap:6px}.rcF2 .rcBts button{font-size:15px!important}
.rcDel{padding:4px 10px;margin:0}
.rcBts{display:flex;gap:6px;flex:0 0 auto}.rcWAr{color:#25D366;display:inline-flex;align-items:center}
.cacts .gwa{order:-1}html body #app#app .rcSum>button.gwa{flex:none!important;width:44px!important;height:34px!important;min-height:0!important;margin:0 0 0 6px!important;padding:0!important;border-radius:999px!important;display:inline-flex!important;align-items:center;justify-content:center}html body #app#app .rcSum>button.gwa svg{width:20px!important;height:20px!important}.gwa{color:#1fa855!important;border-color:#25d366!important}.gwa svg{width:22px!important;height:22px!important}
.rcEd{margin-top:10px}
.rcAv{margin:8px 0 10px;padding:9px 10px;border:2px solid #e65100;border-radius:10px;background:rgba(230,81,0,.10);font-size:13.5px;font-weight:600}
.rcPdfB{margin:8px 0 12px;padding:10px;border:2px solid #d97757;border-radius:12px;background:rgba(217,119,87,.06)}
.rcPdfH{display:flex;align-items:center;gap:8px;font-size:14px}.rcPdfH img{width:24px;height:24px;border-radius:6px}.rcPdfH b{flex:1}
button.rcPdfX{width:32px!important;height:32px!important;margin:0!important;padding:0!important;border-radius:8px!important;border:1px solid rgba(127,127,127,.5)!important;background:transparent!important;color:inherit!important;font-size:15px!important}
.rcPdfS{margin-top:4px;text-align:center;font-weight:800;letter-spacing:1px;color:#e65100;font-size:13px}
.rcPdfBt{display:grid!important;grid-template-columns:1.3fr 1fr 1fr;gap:6px;margin-top:8px}.rcPdfBt>*{margin:0!important;text-align:center;display:flex;align-items:center;justify-content:center;padding:10px 6px!important;font-size:13px!important;text-decoration:none;border-radius:9px}
.rcPdfV{margin-top:8px;background:#6b6b6b;border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:6px;max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch}
.rcPdfV img{width:100%;display:block;background:#fff;border-radius:3px;box-shadow:0 1px 4px rgba(0,0,0,.35)}
body.rcFoco #pfix,body.rcFoco #pmini{display:none!important}\nbody.rcFoco #otsc{top:var(--rcTop,0px)!important;left:var(--rcL,0px)!important;width:var(--rcW,100%)!important}\nbody.rcEscribe #otsc{padding-bottom:75vh!important}
input.rcDf{display:block;width:100%;margin:5px 0 2px;padding:7px 9px!important;font-size:13.5px!important;border:1.5px dashed #d97757!important;border-radius:8px!important;background:#fff!important;color:#111!important;height:auto!important}
.rcAj{margin:12px 0 4px}.rcAjB{display:block;width:100%;margin:0!important;padding:12px!important;border-radius:10px!important;border:0!important;background:linear-gradient(90deg,#5b2a86,#d97757)!important;color:#fff!important;font-weight:800!important;letter-spacing:.8px;font-size:14px!important}
#rcPdfOv{position:fixed;inset:0;z-index:99990;background:rgba(10,10,20,.45);display:flex;align-items:flex-start;justify-content:center;padding:calc(14px + env(safe-area-inset-top,0px)) 12px 0;transition:opacity .3s}
#rcPdfOv.out{opacity:0}
.rcPo{width:min(560px,100%);background:var(--card,#fff);color:inherit;border:2px solid #d97757;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.rcPoT{display:flex;align-items:center;gap:8px;margin-bottom:9px;font-size:14px}.rcPoT img{width:26px;height:26px;border-radius:6px}
.rcPoN{display:none;margin-top:6px;text-align:center;font-size:12px;opacity:.75}
.rcPoA{display:none;margin-top:8px;text-align:center;font-weight:800;letter-spacing:1px;font-size:14px;color:#e65100}.rcPoA.on{display:block;animation:rcParp 1s steps(2,start) infinite}@keyframes rcParp{to{visibility:hidden}}
.rcMot{margin-top:12px;padding:10px;border-radius:14px;background:#c8602a}
.rcMotT{color:#fff;font-weight:800;text-align:center;font-size:15px;margin:0 0 8px}
.rcMotG{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#sheetc button.rcMotB{display:flex!important;align-items:center;gap:6px;margin:0!important;padding:10px 8px!important;background:#fff!important;color:#111!important;border:2px solid #fff!important;border-radius:12px!important;min-width:0;box-shadow:0 2px 6px rgba(0,0,0,.18)}
.rcMotB svg,.rcMotB img{width:30px;height:30px;flex:none;object-fit:contain}
.rcMotB b{flex:1;min-width:0;font-size:clamp(13px,4vw,17px);font-weight:900;text-align:left;white-space:nowrap}
.rcMotB i{flex:none;width:18px;height:18px;border-radius:50%;border:2.5px solid #c8602a}
.rcMotB[data-m=claude] i{border-color:#9aa0a6}
#sheetc button.rcMotB.on{border-color:#1b5e20!important}.rcMotB.on i{background:radial-gradient(circle,#1b5e20 45%,transparent 50%);border-color:#1b5e20!important}
/* v1023: botones de los motores IA reconstruidos con el tema de la PWA: logo, nombre y coste a la vista */
html body #sheet #sheetc .rcMot{background:linear-gradient(var(--card),var(--card)) padding-box,linear-gradient(135deg,var(--tkor,#ff7a1a),var(--tkpu,#9b3dff) 55%,#1e88e5) border-box!important;border:1.5px solid transparent!important;border-radius:16px!important;padding:12px!important}
html body #sheet #sheetc .rcMotT{color:var(--mu)!important;font:800 11px/1.2 var(--tkmo,ui-monospace,monospace)!important;letter-spacing:1.6px!important;text-transform:uppercase;margin:0 0 10px!important}
html body #sheet #sheetc button.rcMotB{display:flex!important;align-items:center!important;gap:10px!important;min-height:64px!important;padding:10px 12px!important;border-radius:14px!important;
 background:color-mix(in srgb,var(--bg) 70%,var(--card))!important;color:var(--tx)!important;border:2px solid color-mix(in srgb,var(--tx) 16%,transparent)!important;box-shadow:none!important}
html body #sheet #sheetc button.rcMotB svg{width:34px!important;height:34px!important;flex:none}
html body #sheet #sheetc button.rcMotB img{width:34px!important;height:34px!important;flex:none;border-radius:8px}
html body #sheet #sheetc button.rcMotB .rcMotN{flex:1;min-width:0;display:flex!important;flex-direction:column;align-items:flex-start;gap:3px;text-align:left}
html body #sheet #sheetc button.rcMotB .rcMotN b{display:block!important;color:var(--tx)!important;-webkit-text-fill-color:currentColor!important;font:900 clamp(13px,4vw,16px)/1 var(--tkmo,ui-monospace,monospace)!important;letter-spacing:1.2px!important;white-space:nowrap;opacity:1!important;visibility:visible!important}
html body #sheet #sheetc button.rcMotB .rcMotN small{display:block!important;font:800 10.5px/1 var(--tkmo,ui-monospace,monospace)!important;letter-spacing:1px!important;color:#22c55e!important;-webkit-text-fill-color:currentColor!important;white-space:nowrap}
html body #sheet #sheetc button.rcMotB[data-m=claude] .rcMotN small{color:#ff9a3c!important}
html body #sheet #sheetc button.rcMotB i{flex:none;width:20px!important;height:20px!important;border-radius:50%!important;border:2.5px solid color-mix(in srgb,var(--tx) 40%,transparent)!important;background:none!important}
html body #sheet #sheetc button.rcMotB.on{border-color:var(--tkor,#ff7a1a)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--tkor,#ff7a1a) 25%,transparent)!important}
html body #sheet #sheetc button.rcMotB.on i{border-color:var(--tkor,#ff7a1a)!important;background:radial-gradient(circle,var(--tkor,#ff7a1a) 45%,transparent 50%)!important}
#sheetc button.rcBtn{display:flex!important;align-items:center;justify-content:center;width:100%;padding:12px!important}
.rcBtnW{display:flex;align-items:center;justify-content:center;background:#fff;border-radius:14px;padding:12px 22px;box-shadow:0 2px 8px rgba(0,0,0,.18)}
.rcBtnW img{height:40px;width:auto;display:block}
#rc_prog{margin-top:8px}.rcPg{border:2px solid #d97757;border-radius:12px;padding:9px 10px}
.rcPgB{height:12px;border-radius:6px;background:rgba(127,127,127,.18);overflow:hidden}
.rcPgB>i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#5b2a86,#d97757);transition:width .4s ease}
.rcPg.err{border-color:#c62828}.rcPg.err .rcPgB>i{background:#c62828}
.rcPgM{display:flex;justify-content:space-between;gap:8px;font-size:12px;margin-top:5px}
.rcPgV{font-size:12px;margin-top:4px;white-space:pre-wrap;height:3.4em;overflow:hidden;opacity:.7}/* v1371: alto fijo: el texto que fluye no mueve la hoja */.rcPgE{font-size:13px;margin-top:6px;color:#c62828}.rcOk{color:#2e7d32;font-size:12px;margin-left:6px}`;
 document.head.appendChild(st);
 try{render()}catch(e){}
})();
