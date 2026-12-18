/* ===== v351: SOS · ACTUACIÓN DIRECTA · consulta a Claude en SEGUNDO PLANO y PDF A4 incrustado =====
 Al pulsar «Aceptar · analizar con Claude» ya no se abre claude.ai: en la misma pantalla del SOS aparece una barra de progreso
 y la consulta se hace por la función de Supabase «consulta-sos» (Claude; reserva Gemini si no hay clave de Claude).
 Fases: 1) documentación: guía de campo, comprobaciones por sistema, sistemas auxiliares, primera actuación, casos parecidos
 y las páginas de los planos del bucket «planos» que mejor encajan con lo detectado (texto por página en la tabla kb_paginas;
 la primera vez se extrae del PDF y queda guardado para todos) · 2) respuesta en streaming (progreso real) ·
 3) PDF A4 con jsPDF, incrustado en la pantalla del SOS (páginas dibujadas con pdf.js) con Descargar / Abrir / Compartir.
 Si hay una OT abierta en esa posición, la respuesta se pasa además a su zona «Resolución Claude» (datos.resClaude).
 La consulta sigue aunque se cierre la hoja: al volver a abrir el SOS se ve el progreso o el PDF terminado. */
(function(){
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const cmp=s=>String(s||"").toUpperCase().replace(/[\s']/g,"");
const html2txt=h=>{const d=document.createElement("div");d.innerHTML=h||"";d.querySelectorAll("button,svg,img,style,script").forEach(x=>x.remove());return (d.innerText||d.textContent||"").replace(/\n{3,}/g,"\n\n").trim()};
let ST=null; /* estado de la consulta en curso / última terminada */
/* v985: cada motor (Gemini · Claude) tiene SU consulta, independiente: se pueden lanzar los dos, cada uno con su progreso y su PDF */
const STM={};const MNOM={gemini:"Gemini",claude:"Claude",def:"Claude"};
window.__sosIaST=()=>ST; /* v959: sos-ia-rellena.js lee la consulta terminada */

/* ---------- términos de búsqueda ---------- */
const STOP=new Set("para pero como esta este esto estos estas desde hasta sobre entre cuando donde porque tiene tienen hace hacer hacia solo sola sido sera ser estan estado otra otro otras otros cada todo toda todos todas misma mismo muy mas menos tambien segun sino ante bajo aqui alli entonces luego despues antes ademas cual cuales quien orden aviso posicion turno tecnico averia favor funciona detectado campo pasarela detecta queda sigue".split(" "));
const SIN={telefon:["telefon","timbre","h-h3"],megafon:["megafon","altavoz"],ilumin:["ilumin","foco"],luz:["ilumin","foco"],luces:["ilumin","foco","flash"],sube:["subir","elevac","valvul","bomba"],subir:["elevac","valvul","bomba"],baja:["bajar","bajada","valvul"],bajar:["bajada","valvul"],trasla:["trasla","variador","freno"],avanza:["trasla","variador"],camara:["camara","switch"],seta:["seta","emergen"],reloj:["reloj"],capota:["capota"],porton:["porton"],zapata:["zapata"],brazo:["brazo","autonivel"],autoniv:["autonivel","brazo"],puerta:["puerta","inductiv"],aire:["pcair","a/a"],hidrau:["hidrau","bomba","valvul"],cabina:["cabina"],rotonda:["rotonda","barrera"],antiatr:["antiatrap"],sirena:["sirena"],magelis:["display","cp-a1"],pantalla:["display","cp-a1"],display:["display","cp-a1"],sai:["sai","cbth-x12"],tension:["alimentac","24vdc"]};
function terminos(t){const T=String(t||""),out=new Map();
 (T.toUpperCase().match(/\b[A-Z]{1,5}\d?'{0,2}-[A-Z]{1,3}\d{1,3}(?:\.\d{1,2})?\b/g)||[]).forEach(c=>out.set("C:"+cmp(c),{c:cmp(c),w:4}));
 nrm(T).split(/[^a-z0-9/]+/).forEach(w=>{if(w.length<4||/^\d+$/.test(w)||STOP.has(w))return;const r=w.slice(0,Math.min(w.length,6));
  if(!out.has(r))out.set(r,{r,w:1});Object.keys(SIN).forEach(k=>{if(w.startsWith(k))SIN[k].forEach(s=>{if(!out.has(s))out.set(s,{r:s,w:.8})})})});
 return [...out.values()].slice(0,60)}
/* v868: «Bumper del ala» (015) es el LÁSER / RADAR DETECTOR DE ALA, no un bumper: la palabra «bumper» arrastraba a la IA
   páginas y procedimientos de bumpers de cabina/brazo y de BORDES SENSIBLES DE RUEDAS (T-B5/T-B6, «bumper de traslación»)
   y el croquis de conexión salía con los bordes de ruedas. Se cambia por «láser detector de ala · radar de ala» en todo lo
   que se usa para buscar documentación, y el plano Laser_detector_de_ala va el PRIMERO (antes podía quedar fuera por tamaño). */
const BA=/\b(bumpers?|bandas?|bordes?|parachoques?)\s+(del?\s+)?(las?\s+)?alas?\b/g;/* v1098: «bumper del ala» no es el radar de ala */
const esAla=t=>{const n=nrm(t).replace(BA,"$1 cabina");return /\bala\b|radar|la[sz][ea]r/.test(n)&&!/\b(cabina|brazo|traslacion|ruedas?)\b/.test(n.replace(/radar de ala en la cabina/g,""))};
const alaT=t=>String(t||"");/* v1098: ya no se cambia «bumper del ala» por el láser */
const NOTA_ALA=`##### NOTA IMPORTANTE · RADAR / LÁSER DETECTOR DE ALA
El RADAR DE ALA es el láser detector de ala (cabina, zona derecha, plano Laser_detector_de_ala): evita la aproximación cercana al ala del avión para que no haya colisión (alarmas 078 / 268 / 348 detección de ala).
Entradas en el PLC del pupitre: P-A6 8.1 PARO (puente provisional P-A6 8.2 → 8.1, LED 2 del módulo 4) y P-A6 7.1 velocidad lenta (puente 7.2 → 7.1).
La alarma 015 «Bumper del ala activado» NO es el radar de ala: los BUMPERS DE ALA son los bordes o bandas de seguridad que protegen la cabina contra el fuselaje del avión (bumper lateral de cabina C-B29 / C-B30 → E-A10 2.1; en la 504 / 508 / 507, bumper de ala A380 C-B25 → E-A9 7.1).
No mezcles el radar de ala con los bumpers ni con los bordes sensibles de ruedas T-B5 / T-B6.`;
window.iaEsAla=esAla;window.iaNotaAla=NOTA_ALA;
function puntua(txtN,txtC,T,idf){let p=0;for(const t of T){let n=0;
  if(t.c){let i=-1;while((i=txtC.indexOf(t.c,i+1))>=0&&n<5)n++}else{let i=-1;while((i=txtN.indexOf(t.r,i+1))>=0&&n<5)n++}
  if(n)p+=t.w*(idf?idf(t):1)*(1+Math.log(n))}return p}

/* ---------- planos: texto por página (tabla kb_paginas) ---------- */
const KB={};
async function listaPlanos(){try{if(typeof gLista=="function")return await gLista()}catch(e){}try{return await allPdf()}catch(e){return []}}
async function paginas(f,av){if(KB[f.id])return KB[f.id];
 try{const q=await sb.from("kb_paginas").select("pag,txt").eq("doc",f.id).order("pag");if(!q.error&&q.data&&q.data.length){KB[f.id]=q.data;return q.data}}catch(e){}
 av(`Indexando ${f.name} (primera vez)…`,0);
 let blob=typeof gCache!="undefined"&&gCache[f.id];
 if(!blob){const dl=await sb.storage.from("planos").download(f.id);if(dl.error)throw dl.error;blob=dl.data;try{gCache[f.id]=blob}catch(e){}}
 await cargaLib();const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise;const out=[];
 for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n);const tc=await pg.getTextContent();
  out.push({pag:n,txt:tc.items.map(x=>x.str).filter(s=>s&&s.trim()).join("\n")});av(`Indexando ${f.name} · página ${n}/${pdf.numPages}`,n/pdf.numPages)}
 KB[f.id]=out;
 try{for(let k=0;k<out.length;k+=15)await sb.from("kb_paginas").upsert(out.slice(k,k+15).map(x=>({doc:f.id,pag:x.pag,txt:x.txt})))}catch(e){}
 return out}
function elige(pos,tipo,txt){const n=nrm(txt),P=String(pos||"").toUpperCase(),D=[];
 if(tipo=="AAA")D.push({re:/AAA_504|rdx_1520/i,top:8});
 else if(tipo=="HZ"){D.push({re:/PDS_400/i,top:6});D.push({re:/OPERA/i,todo:1})}
 else if(tipo!="AAP"){
  D.push({re:/^(504|508)$/.test(P)?/T87911031260|^PBB_504/i:P=="507"?/T87911031230|Esquema_507/i:/T87911031210|Rev_J|T4T4S/i,top:8,ind:1,prin:1});
  D.push({re:/PLC_RCS/i,todo:1,max:26000});
  if(/hidra|aceite|presion|bomba|valvul|limitador|no sube|no baja|cilindro/.test(n))D.push({re:/hidr/i,top:4});
  if(/laser|lazer|lazar|radar|\bala\b/.test(n.replace(BA,"$1 cabina")))D.unshift({re:/Laser/i,todo:1});/* v868: el primero */
  if(/\bsai\b|\bct\b|centro de transf/.test(n))D.push({re:/Listado_de_Ct/i,todo:1});
  if(/^(504|508)$/.test(P)&&/cbth/.test(n))D.push({re:/Armario_CBTH_POS_504/i,top:3})}
 return D}
async function planosCtx(pos,tipo,txt,av){txt=alaT(txt);const L=await listaPlanos(),T=terminos(txt),D=elige(pos,tipo,txt),usados=[];let out="",tot=0;const CAP=75000;
 for(const d of D){const f=L.find(x=>d.re.test(x.name)&&!/\.(jpe?g|png|webp)$/i.test(x.name));if(!f)continue;
  let P;try{P=await paginas(f,av)}catch(e){continue}if(!P||!P.length)continue;
  let sel;
  if(d.todo){sel=P}else{
   const N=P.map(p=>({p,n:nrm(p.txt),c:cmp(p.txt)}));
   const idf=t=>{const df=N.filter(x=>t.c?x.c.includes(t.c):x.n.includes(t.r)).length;return Math.log(1+N.length/(1+df))};
   const sc=N.map(x=>({p:x.p,s:puntua(x.n,x.c,T,idf)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,d.top).map(x=>x.p);
   const ind=d.ind?P.filter(p=>p.pag<=6&&/INDICE/i.test(p.txt)):[];
   sel=[...new Map([...ind,...sc].map(p=>[p.pag,p])).values()].sort((a,b)=>a.pag-b.pag)}
  let bl=`\n##### PLANO: ${f.name}${d.prin?" (plano de cotejo de la PBB "+pos+")":""}\n`;const pags=[];
  for(const p of sel){let t=p.txt.length>9000?p.txt.slice(0,9000)+"\n[…]":p.txt;if(d.max&&bl.length+t.length>d.max)break;if(tot+bl.length+t.length>CAP)break;bl+=`=== Pág. ${p.pag} ===\n${t}\n`;pags.push(p.pag)}
  if(pags.length){out+=bl;tot+=bl.length;usados.push({n:f.name,p:pags})}}
 return {txt:out,usados}}

/* ---------- guía de campo de la app ---------- */
function guiaCtx(tipo,txt){const ALA=esAla(txt);txt=alaT(txt);const T=terminos(txt),sc=s=>puntua(nrm(s),cmp(s),T),o=[];
 try{if(typeof GUIA!="undefined"){o.push("##### GUÍA DE CAMPO · seguridad\n"+(GUIA.seg||[]).map((x,k)=>`${k+1}. ${x}`).join("\n"));
  if(tipo=="PAS"||!tipo){o.push("##### Mapa de alimentaciones\n"+(GUIA.alim||[]).map(a=>`[${a[0]}]\n${a[1]}`).join("\n"));
   o.push("##### LED del PLC en reposo (encendidos / apagados)\n"+(GUIA.leds||[]).map(l=>`${l[0]}: encendidos ${l[1]} · apagados ${l[2]}`).join("\n"))}
  const S=((GUIA.tipos||{})[tipo||"PAS"]||{}).s||[];
  const R=S.map(s=>({s,v:sc(s.t+" "+(s.p||[]).join(" "))})).sort((a,b)=>b.v-a.v);
  o.push("##### Procedimientos de la guía (índice)\n"+S.map(s=>"- "+s.t).join("\n"));
  R.filter(x=>x.v>0).slice(0,8).forEach(({s})=>o.push(`##### Guía · ${s.t}${s.r?" ("+s.r+")":""}\n`+(s.p||[]).map((p,k)=>`${k+1}. ${p}`).join("\n")))}}catch(e){}
 try{const SI=(window.SIS||{})[tipo||"PAS"]||[];SI.map(x=>({x,v:sc(x.s+" "+x.c.join(" "))})).filter(z=>z.v>0).sort((a,b)=>b.v-a.v).slice(0,7)
  .forEach(({x})=>o.push(`##### Comprobaciones por sistema · ${x.s}${x.f?" (folio "+x.f.join(", ")+")":""}\n`+x.c.map(c=>"- "+(typeof c=="string"?c:(c.t||JSON.stringify(c)))).join("\n")))}catch(e){}
 try{(window.SIS_GUIA||[]).map(x=>({x,v:sc(x.t+" "+(x.p||[]).join(" "))})).filter(z=>z.v>0).sort((a,b)=>b.v-a.v).slice(0,4)
  .forEach(({x})=>o.push(`##### Sistemas auxiliares · ${x.t}${x.r?" ("+x.r+")":""}\n`+(x.p||[]).map((p,k)=>`${k+1}. ${p}`).join("\n")))}catch(e){}
 if(ALA)o.unshift(NOTA_ALA);
 return o.join("\n\n")}
function primeraCtx(pos,txt){txt=alaT(txt);try{const ot={id:"sosia",pos,tipo:"PAS",equipos:["PAS"],estado:"abierta",desc:txt,def:"",com:"",obs:"",orden:"SOS",fecha:""};
 let h="";const P=typeof puentesOT=="function"?puentesOT(ot):[],S=typeof segOT=="function"?segOT(ot):null,R=typeof resetAplica=="function"&&resetAplica(ot);
 if(R&&!S&&typeof resetHTML=="function")h+=resetHTML(ot);if(S&&typeof segHTML=="function")h+=segHTML(ot,S);if(P.length&&typeof puenteHTML=="function")h+=puenteHTML(ot,P);
 const t=html2txt(h);return t?"##### Primera actuación de la guía (puente provisional / seguridades)\n"+t:""}catch(e){return ""}}
async function casosCtx(txt){txt=alaT(txt);if(typeof casosParecidos!="function")return "";let l=[];try{l=await casosParecidos(txt,{max:3})}catch(e){}
 return l.length?"##### Casos anteriores parecidos (carpeta Casos)\n"+l.map(({d})=>`- ${d.titulo||""} · PBB ${d.pos||"-"} · ${d.tipo||""}\n  ${JSON.stringify(d.registro||{}).replace(/[{}"]/g," ").slice(0,900)}${d.notas?"\n  Notas: "+d.notas:""}`).join("\n"):""}

/* ---------- interfaz: barra de progreso y visor ---------- */
const css=document.createElement("style");css.textContent=`#sr_ia{margin-top:10px}
.sia{border:2px solid var(--ac,#ff6f00);border-radius:12px;padding:10px;background:var(--card,#fff)}
.siah{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px}.siah img{height:20px}.siah span{flex:1}
.siab{height:12px;border-radius:6px;background:rgba(127,127,127,.18);overflow:hidden;margin:8px 0 4px}
.siab>i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,var(--pr,#5b2a86),var(--ac,#ff6f00));transition:width .4s ease}
.sia.err .siab>i{background:#c62828}.siam{display:flex;justify-content:space-between;font-size:12px}.siat{font-size:12px;margin-top:4px;white-space:pre-wrap;max-height:3.6em;overflow:hidden;opacity:.75}
.siaot{margin:10px 0 2px;padding:9px 10px;border:2px solid #2e7d32;border-radius:10px;background:rgba(46,125,50,.08);font-size:13px}.siaot b{color:#2e7d32}.siaot button{margin:8px 0 0!important;width:100%}
.siach{margin-top:10px;border-top:1px solid var(--bd,#ddd);padding-top:8px}.siachh{font-weight:800;font-size:14px;margin-bottom:6px}
.siamu{background:rgba(249,115,22,.12);border-radius:10px;padding:6px 9px;margin:6px 0 6px 18%;font-size:14px}
.siamc{background:var(--card,#fff);border:1px solid var(--bd,#ddd);border-radius:10px;padding:7px 9px;margin:6px 18% 6px 0;font-size:14px;line-height:1.4}
.siachf{display:flex;gap:6px;align-items:flex-end;margin-top:6px}.siachf textarea{flex:1;font-size:15px;margin:0}.siachf button{flex:none;width:auto!important;padding:10px 14px!important;margin:0!important}
.siabt{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.siabt>*{flex:1 1 30%;margin:0!important;padding:9px 6px!important;font-size:13px!important;text-align:center;text-decoration:none;box-sizing:border-box}
.siav{margin-top:8px;background:#6b6b6b;border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:6px;max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch}
.siav img{width:100%;display:block;background:#fff;border-radius:3px;box-shadow:0 1px 4px rgba(0,0,0,.35)}`;document.head.appendChild(css);
function pinta(S){if(!S){Object.values(STM).forEach(x=>pinta(x));return}if(S.fuera)return;/* v1254 */const box=document.getElementById("sr_ia");if(!box)return;
 let c=document.getElementById("sr_ia_"+S.mt);if(!c){c=document.createElement("div");c.id="sr_ia_"+S.mt;c.className="siaw";if(S.mt==="gemini")box.prepend(c);else box.appendChild(c)}
 const s=S,mt=S.mt,mn=MNOM[mt]||"IA",pc=Math.round(s.pct||0),seg=Math.round(((s.fin||Date.now())-s.ini)/1000);
 if(s.res){c.innerHTML=`<div class="sia"><div class="siah"><img src="claude-logo.png" alt=""><span>PDF de la actuación · ${mn} · PBB ${E(s.pos)}</span><span class="mu" style="flex:none;font-weight:400;font-size:12px">${seg} s</span></div>
  <div class="mu" style="font-size:12px;margin-top:4px">${E(s.motor||"")}${s.ot?` · guardado en la OT ${E(s.ot)} (Resolución Claude)`:""}</div>
  ${s.otProp?`<div class="siaot"><b>Orden de trabajo solicitada</b><div>PBB ${E(s.otProp.pos||"-")} · ${E(s.otProp.tipo)} · ${E(s.otProp.desc)}</div><button class="pri" onclick="sosRegOT('${mt}')">📝 Registrar la OT</button></div>`:""}
  ${s.memo?`<div class="mu" style="font-size:12px;margin-top:4px">📁 ${E(s.memo)}</div>`:""}
  <div class="siabt"><a class="pri" href="${s.res.url}" download="${E(s.res.nom)}">⬇ Descargar PDF</a><button class="sec" onclick="sosIaAbre('${mt}')">Abrir</button>${navigator.canShare?`<button class="sec" onclick="sosIaComparte('${mt}')">Compartir</button>`:""}</div>
  <div class="siav" id="sia_v_${mt}">${s.res.imgs?s.res.imgs.map(u=>`<img src="${u}" alt="Página del PDF">`).join(""):`<div class="mu" style="color:#fff;padding:10px">Preparando la vista…</div>`}</div>${chatHTML(s)}</div>`;return}
 c.innerHTML=`<div class="sia${s.err?" err":""}"><div class="siah"><img src="claude-logo.png" alt=""><span>${s.err?`${mn}: no se ha podido completar la consulta`:`Consultando a ${mt==="def"&&/Gemini/.test(s.motor||"")?"Gemini":mn} en segundo plano`}</span></div>
 <div class="siab"><i style="width:${pc}%"></i></div><div class="siam"><span>${E(s.fase||"")}</span><b>${pc}% · ${seg} s</b></div>
 ${s.err?`<div class="gav" style="margin-top:6px;font-size:13px">${E(s.err)}</div><div class="siabt"><button class="sec" onclick="${mt==="def"?"sosObClaude()":`sosIaPDF('${mt}')`}">Reintentar</button><button class="sec" onclick="sosIaGemini('${mt}')">Gemini AI Studio</button>${mt==="gemini"?`<button class="sec" onclick="sosIaPDF('claude')">Probar con Claude (con coste)</button>`:""}</div>`
 :`<div class="siat">${E(s.vista||"")}</div><div class="siabt"><button class="sec" onclick="sosIaCancela('${mt}')">Cancelar</button></div>`}</div>`}
/* ---------- v466: preguntas de seguimiento a Claude sobre la misma avería (respuesta en la pantalla) ---------- */
const mdl=t=>E(t).replace(/^#{1,4}\s*(.+)$/gm,"<b>$1</b>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>");
function chatHTML(s){const C=s.chat||[],mt=s.mt;return `<div class="siach"><div class="siachh">💬 Pregunta a ${MNOM[mt]||"Claude"} sobre esta avería</div>
 ${C.map(m=>`<div class="siam${m.r=="u"?"u":"c"}">${m.r=="u"?E(m.t):mdl(m.t)}${m.vivo?' <span class="mu">…</span>':""}</div>`).join("")}
 <div class="siachf"><textarea id="sia_q_${mt}" class="siaq" rows="2" oninput="sosIaQ(this.value,'${mt}')" placeholder="Ej. ¿qué mido si en E-X62:4 no llegan 4 mA? · ¿cómo alineo el láser?">${E(s.qtmp||"")}</textarea><button class="pri" onclick="sosIaPregunta('${mt}')"${C.some(m=>m.vivo)?" disabled":""}>Enviar</button></div></div>`}
const deM=m=>(m&&STM[m])||ST;
window.sosIaQ=(v,m)=>{const s=deM(m);if(s)s.qtmp=v};
window.sosIaPregunta=async function(mo){const S=deM(mo);const q=(document.getElementById("sia_q_"+(S&&S.mt))||{}).value;if(!S||!S.res||!q||!q.trim())return;
 S.chat=S.chat||[];S.qtmp="";S.chat.push({r:"u",t:q.trim()});const m={r:"c",t:"",vivo:1};S.chat.push(m);pinta(S);
 try{const ses=await sb.auth.getSession(),tok=ses&&ses.data&&ses.data.session&&ses.data.session.access_token;if(!tok)throw new Error("Inicia sesión para consultar a Claude.");
  const prev=S.chat.slice(0,-2).map(x=>(x.r=="u"?"TÉCNICO: ":"CLAUDE: ")+x.t).join("\n\n");
  const pregunta=`${S.pregunta}\n\n--- TU RESPUESTA ANTERIOR (resumen de la actuación) ---\n${String(S.md||"").slice(0,9000)}\n${prev?`\n--- CONVERSACIÓN ---\n${prev}\n`:""}\n--- NUEVA PREGUNTA DEL TÉCNICO (responde SOLO a esto, breve, directo y con medidas y referencias de plano si aplica; sin repetir la actuación completa) ---\n${q.trim()}`;
  const r=await fetch(SUPABASE_URL+"/functions/v1/consulta-sos",{method:"POST",headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY,Authorization:"Bearer "+tok},body:JSON.stringify(Object.assign({pregunta,contexto:S.ctx||""},S.mt!=="def"?{motor:S.mt}:{}))});
  if(!r.ok){let t="";try{const j=await r.json();t=j.mensaje||j.error||""}catch(e){}throw new Error("La consulta ha fallado ("+r.status+") "+t)}
  const rd=r.body.getReader(),dec=new TextDecoder();for(;;){const {done,value}=await rd.read();if(done)break;m.t+=dec.decode(value,{stream:true});pinta(S)}
 }catch(e){m.t="⚠️ "+String((e&&e.message)||e)}m.vivo=0;pinta(S);{const c=document.querySelector("#sr_ia_"+S.mt+" .siach .siamc:last-of-type");if(c)c.scrollIntoView({block:"nearest"})}};
let tic=null;const avanzaS=(S,fase,pct)=>{if(!S)return;if(fase)S.fase=fase;if(pct!=null)S.pct=Math.max(S.pct||0,Math.min(99,pct));pinta(S)};
window.sosIaCancela=m=>{const s=deM(m);if(s&&s.ac)s.ac.abort()};
window.sosIaAbre=m=>{const s=deM(m);if(!s||!s.res)return;const w=window.open(s.res.url,"_blank");if(!w){const a=document.createElement("a");a.href=s.res.url;a.target="_blank";a.rel="noopener";document.body.appendChild(a);a.click();a.remove()}};
window.sosIaComparte=async m=>{const s=deM(m);if(!s||!s.res)return;try{const f=new File([s.res.blob],s.res.nom,{type:"application/pdf"});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:s.res.nom});else sosIaAbre(m)}catch(e){}};
window.sosIaClaudeAi=()=>{if(ST&&ST.pregunta&&typeof abreClaude=="function")abreClaude(ST.pregunta)};
window.sosIaGemini=m=>{const s=deM(m);if(s&&s.pregunta&&window.iaGeminiStudio)iaGeminiStudio(s.pregunta)};

/* v1254: ACTUACIÓN SIEMPRE NUEVA. Al abrir la Actuación (SOS) la hoja sale vacía: la consulta IA anterior (terminada o en marcha)
   NO se restaura ni se pinta en la hoja nueva; sigue trabajando por detrás y guarda su resolución en su OT. Para verla se abre
   desde el 🕘 Histórico de actuaciones («👁 Ver») o desde el aviso «Consultando…» (window.sosIaReabre). */
const ANT=[];/* consultas desenganchadas de la hoja (para verlas desde el histórico) */
const clave=(pos,ob)=>cmp(pos)+"|"+nrm(ob).replace(/\s+/g," ").trim();
const todas=()=>[...new Set([...Object.values(STM),...ANT])];
const deEntrada=v=>todas().filter(S=>v&&clave(S.pos,S.obs)===clave(v.pos,v.ob)).sort((a,b)=>(a.ini||0)-(b.ini||0));
window.sosIaEstado=(pos,ob)=>{const L=deEntrada({pos,ob});if(!L.length)return null;return L.some(S=>S.ac&&!S.res&&!S.err)?"marcha":L.some(S=>S.res)?"lista":null};
const oR=window.sosRap;if(typeof oR=="function")window.sosRap=function(){
 const ver=window.__sosVerIA||null;window.__sosVerIA=null;
 for(const S of Object.values(STM)){S.fuera=1;if(!ANT.includes(S))ANT.push(S)}if(ANT.length>12)ANT.splice(0,ANT.length-12);
 ST=null;
 /* restos de la foto de la Magelis de la actuación anterior (alarmas leídas): fuera, para que no pasen a la OT nueva */
 window.__sosFotoAl="";window.__sosFotoHTML="";window.__sosMagFilas=[];
 const r=oR.apply(this,arguments);
 const b=document.querySelector("#sheetc .srobrow")||document.querySelector("#sheetc .srobok");if(b&&!document.getElementById("sr_ia"))b.insertAdjacentHTML("afterend",`<div id="sr_ia"></div>`);
 if(ver){const L=deEntrada(ver);for(const S of L){S.fuera=0;STM[S.mt]=S;ST=S}
  if(ST){const p=$("#sr_p");if(p&&!p.value)p.value=ST.pos;const o=$("#sr_ob");if(o&&!o.value)o.value=ST.obs||"";pinta()}}
 return r};
/* reabrir la consulta en marcha o la última (aviso «Consultando…») */
window.sosIaReabre=function(){const L=todas().sort((a,b)=>(b.ini||0)-(a.ini||0));const S=L.find(x=>x.ac&&!x.res&&!x.err)||L[0];
 if(!S){if(typeof sosRap=="function")sosRap();return}
 window.__sosVerIA={pos:S.pos,ob:S.obs};sosRap();
 if(S.otId){window.__sosOT=S.otId}};

/* ---------- v372: reinicio, orden de trabajo pedida en el mensaje y memoria de las actuaciones SOS ---------- */
const OTRE=/\b(crea|crear|cr[eé]ame|crealo|genera|generar|gen[eé]rame|registra|registrar|reg[ií]stra(?:me|la)|abre|abrir|[aá]breme|da de alta|dar de alta|alta de|nueva)\b[^.\n]{0,60}\b(orden(?:es)? de trabajo|orden|OT|aviso)\b/i;
function propOT(md,ob,pos,tipo){const sec=(String(md).split(/\n(?=##\s)/).find(x=>/^##\s*orden de trabajo/i.test(x))||"");
 const v=k=>{const m=sec.match(new RegExp(k+"\\s*\\**\\s*[:：]\\s*\\**\\s*([^\\n]+)","i"));return m?m[1].replace(/\*\*/g,"").trim():""};
 let p=(v("Posici[oó]n").match(/T?\d{3}/i)||[])[0]||pos||"";const t=(v("Tipo").toUpperCase().match(/PAS|AAA|AAP|HZ|SVGA/)||[])[0]||(ob.toUpperCase().match(/\b(PAS|AAA|AAP|HZ|SVGA)\b/)||[])[1]||tipo||"PAS";
 let d=v("Descripci[oó]n");if(!d){d=ob.split(/(?<=[.!?])\s+/).filter(x=>!OTRE.test(x)&&!/^dame|^lista|^quiero|^necesito/i.test(x.trim())).join(" ").trim()||ob}
 return{pos:String(p).toUpperCase(),tipo:t,desc:d.slice(0,240)}}
window.sosRegOT=function(m){const s=deM(m);if(!s||!s.otProp)return;const o=s.otProp;closeSheet();go("new");
 const pon=()=>{const n=document.getElementById("f_posn");if(n&&o.pos){n.value=o.pos;try{n.dispatchEvent(new Event("input",{bubbles:true}))}catch(e){}}
  const sp=document.getElementById("f_pos");if(sp&&o.pos&&[...sp.options].some(x=>x.value==o.pos))sp.value=o.pos;
  document.querySelectorAll(".eqc").forEach(c=>c.checked=c.value==o.tipo);if(typeof pintaEq=="function")pintaEq();
  const d=document.getElementById("f_desc");if(d)d.value=o.desc;const f=document.getElementById("f_ord");if(f){try{f.focus({preventScroll:true})}catch(e){f.focus()}}};
 setTimeout(pon,150);setTimeout(pon,600);msg("OT preparada: introduce el nº de orden CGA y guarda")};
window.sosReinicia=function(){Object.keys(STM).forEach(k=>{const s=STM[k];try{s.ac&&s.ac.abort()}catch(e){}try{s.res&&URL.revokeObjectURL(s.res.url)}catch(e){}delete STM[k]});ST=null;clearInterval(tic);
 try{closeSheet()}catch(e){}if(typeof window.sosRap=="function")window.sosRap();msg("SOS reiniciado")};
/* toda actuación SOS se guarda en «Casos» (carpeta Resoluciones) con su PDF y su texto, para tomarla de referencia en averías futuras */
async function memoriza(S){if(typeof sb=="undefined"||!sb||!S.res||!S.md)return;
 const d=new Date(),path=Date.now()+"_"+S.res.nom.replace(/[^\w.-]/g,"_");
 const up=await sb.storage.from("docs_claude").upload(path,S.res.blob,{contentType:"application/pdf"});if(up.error)throw up.error;
 const pri=(String(S.md).split(/\n(?=##\s)/).find(x=>/^##\s*primera actuaci/i.test(x))||"").replace(/^##[^\n]*\n/,"").trim();
 const fila={titulo:`SOS · PBB ${S.pos||"-"} · ${S.obs.replace(/\s+/g," ").slice(0,70)}`,pdf_path:path,pos:S.pos||null,tipo:S.tipo||null,orden:S.orden||null,ot_id:S.otId||null,carpeta:"Resoluciones",
  notas:`Actuación SOS memorizada automáticamente · ${S.motor||"Claude"} · ${d.toLocaleDateString("es-ES")}`,contenido:S.md,
  registro:{pos:S.pos||"",tipo:S.tipo||"",orden:S.orden||"",fecha:d.toISOString().slice(0,10),desc:S.obs,obs:S.al||"",act:pri.slice(0,4000)},autor:(typeof tecNombre!="undefined"&&tecNombre)||(typeof user!="undefined"&&user&&user.email)||null};
 const r=await sb.from("docs_claude").insert(fila).select();if(r.error)throw r.error;
 S.memo="Actuación guardada en Casos para futuras averías";pinta(S);try{window.docsCarga&&window.docsCarga(true)}catch(e){}}

/* ---------- consulta ---------- */
window.sosObClaude=async function(motor){const t=document.getElementById("sr_ob"),ob=(t&&t.value.trim())||"";
 const mt=/^(gemini|claude)$/.test(motor||"")?motor:(/^(gemini|claude)$/.test(window.__motorSOS||"")?window.__motorSOS:"def");
 if(!ob){msg("Escribe en Observaciones lo que has detectado");if(t)t.focus();return}
 {const P=STM[mt];if(P&&!P.fuera&&P.ac&&!P.res&&!P.err){msg(`${MNOM[mt]||"La IA"} ya está consultando: espera a que termine`);return}}
 let pos=(($("#sr_p")||{}).value||"").trim().toUpperCase();const sa=$("#sr_a");const al=sa&&sa.value?sa.options[sa.selectedIndex].text:"",am=(($("#sr_t")||{}).value||"").trim();
 /* v372: si no se ha puesto la posición, se toma la que se nombra en las observaciones (p. ej. «en la 546») */
 if(!pos){const PS=new Set((typeof POS!="undefined"?POS:[]).map(x=>String(x).toUpperCase()));const m=(ob.toUpperCase().match(/\bT?\d{3}\b/g)||[]).find(x=>PS.has(x));if(m){pos=m;const pe=$("#sr_p");if(pe)pe.value=m}}
 const pideOT=OTRE.test(ob);
 /* v627: solo la OT abierta de esa PBB que sea de la misma avería (sos-otrel.js) */
 /* v1032: si el SOS se abrió desde la ficha de una OT («ACTUACIÓN»), el análisis es de ESA OT y su resolución se guarda en ella */
 const otF=(()=>{try{const id=window.__sosOT;return id?inc.find(x=>x.id==id&&x.estado=="abierta")||null:null}catch(_){return null}})();
 const ot=otF||((typeof inc!="undefined"&&Array.isArray(inc)&&pos)?(typeof otRelacionada=="function"?otRelacionada(pos,[ob,al,am].filter(Boolean).join(" · ")):inc.find(x=>String(x.pos).toUpperCase()==pos&&x.estado=="abierta")):null);
 const tipo=(ot&&ot.tipo)||"PAS";
 const pregunta=`Contexto: pasarela de embarque PBB ${pos||"(sin indicar)"}${typeof pbbModeloTxt=="function"?pbbModeloTxt(pos):""} del Aeropuerto de Madrid Barajas (TK Elevator). Actuación directa SOS.
${ot?`OT abierta: tipo ${ot.tipo||"-"} · Nº de orden CGA ${ot.orden||"-"} · descripción: ${ot.desc||"(sin descripción)"}\n`:""}Alarma activada en la Magelis: ${al||"(no elegida)"}${am?`\nAlarma escrita a mano: ${am}`:""}
MENSAJE DEL TÉCNICO (te habla directamente, como en una conversación con Claude AI; analiza exhaustivamente cada frase y responde a TODO lo que pide: listas, relaciones de cables, explicaciones, medidas, procedimientos…):
${ob}
${window.PBB_SOLO_ESTA_OT?"\n"+window.PBB_SOLO_ESTA_OT+"\n":""}${(()=>{try{const pa=window.pbbPautaSeg?window.pbbPautaSeg([al,am].filter(Boolean).join("\n"),ob):"";return pa?"\n"+pa+"\n":""}catch(_){return ""}})()}${pideOT?`\nEl técnico pide crear o registrar una ORDEN DE TRABAJO: la app PBB TKE la registra con su confirmación, así que no digas que no puedes. Añade al final un apartado «## Orden de trabajo propuesta» con Posición, Tipo (PAS, AAA, AAP, HZ o SVGA) y una Descripción breve de la incidencia.\n`:""}
Si el mensaje describe una avería, analiza minuciosamente lo detectado y cotéjalo con TODA la documentación del proyecto PBB TKE (planos eléctricos e hidráulicos, PLC, guía de averías, procedimientos y casos anteriores). Quiero instrucciones de campo de nivel profesional para localizar la avería:
1. Empieza con «Primera actuación en campo» (seguridad y pasos inmediatos, numerados y breves).
2. Diagnóstico paso a paso: en cada paso indica el elemento y su referencia en plano (folio, borne, módulo PLC, entrada/salida, LED), la medida a tomar (magnitud, puntos de medida y valor esperado) y qué hacer según el resultado (si es correcto → siguiente paso; si no → causa probable y actuación).
3. Medida a medida, con las comprobaciones de cada una, hasta acotar la avería.
4. Termina con la reparación propuesta y la comprobación final de funcionamiento.
Si algo no se puede confirmar con la documentación, dilo y pide el dato o la medida que falta.`;
 {const P=STM[mt];if(P&&P.res)try{URL.revokeObjectURL(P.res.url)}catch(e){}}
 ST=STM[mt]={mt,pos,tipo,al:al||am,obs:ob,ot:null,otId:ot&&ot.id,orden:ot&&ot.orden,pregunta,ini:Date.now(),pct:1,fase:"Preparando la consulta…",ac:new AbortController()};
 const S=ST;pinta(S);const tk=setInterval(()=>{if(STM[S.mt]!==S||S.res||S.err){clearInterval(tk);return}if(S.esperando)S.pct=Math.min(S.pct+.25,24);pinta(S)},1000);
 let wl=null;try{if(navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch(e){}
 try{
  const busca=[ob,al,am,ot&&ot.desc].filter(Boolean).join(" · ");
  avanzaS(S,"Reuniendo la guía de campo…",4);
  const g=guiaCtx(tipo,busca),pa=primeraCtx(pos,[al,am,ob].filter(Boolean).join(" · "));
  avanzaS(S,"Buscando casos parecidos…",7);const ca=await casosCtx(busca);
  avanzaS(S,"Cotejando planos…",9);
  const pl=await planosCtx(pos,tipo,busca,(f,x)=>avanzaS(S,f,9+9*(x||0)));
  S.docs=pl.usados;if(S.ac.signal.aborted)throw new DOMException("x","AbortError");
  /* v466: historial de averías de esa PBB (últimas OT) para que Claude vea reincidencias y lo que ya se hizo */
  const hi=(()=>{try{if(!pos||typeof inc=="undefined")return"";const L=inc.filter(x=>String(x.pos).toUpperCase()==pos&&x.id!==(ot&&ot.id)).sort((a,b)=>String(b.fecha||b.ts||"").localeCompare(String(a.fecha||a.ts||""))).slice(0,12);
   if(!L.length)return"";return "HISTORIAL DE AVERÍAS DE LA PBB "+pos+" (últimas OT):\n"+L.map(x=>`- ${x.fecha||""} · ${x.tipo||""} · ${x.estado||""} · ${x.desc||""}${x.act||x.actuacion?` → actuación: ${String(x.act||x.actuacion).slice(0,200)}`:""}`).join("\n")}catch(e){return""}})();
  const contexto=[g,pa,ca,hi,pl.txt].filter(Boolean).join("\n\n");S.ctx=contexto;
  avanzaS(S,"Enviando a Claude ("+Math.round(contexto.length/1024)+" KB de documentación)…",19);
  const ses=await sb.auth.getSession(),tok=ses&&ses.data&&ses.data.session&&ses.data.session.access_token;
  if(!tok)throw new Error("Inicia sesión en la app para consultar a Claude.");
  S.esperando=true;
  const r=await fetch(SUPABASE_URL+"/functions/v1/consulta-sos",{method:"POST",signal:S.ac.signal,headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY,Authorization:"Bearer "+tok},body:JSON.stringify(Object.assign({pregunta,contexto},S.mt!=="def"?{motor:S.mt}:{}))});
  if(!r.ok){let m="",jj={};try{jj=await r.json();m=jj.mensaje||jj.error||""}catch(e){}if(window.iaErrCorto&&(jj.sinCupo||/quota|exceeded|RESOURCE_EXHAUSTED|rate.?limit/i.test(m)))throw new Error(iaErrCorto(m,jj.claude));throw new Error(r.status==503&&/clave/i.test(m)?m:`La consulta ha fallado (${r.status}) ${m}`)}
  S.motor=(r.headers.get("x-motor")||"Claude").replace(" - "," · ");S.esperando=false;avanzaS(S,(/Gemini/.test(S.motor)?"Gemini":"Claude")+" está redactando la actuación…",25);
  const rd=r.body.getReader(),dec=new TextDecoder();let txt="";
  for(;;){const {done,value}=await rd.read();if(done)break;txt+=dec.decode(value,{stream:true});
   S.pct=Math.max(S.pct,25+65*(1-Math.exp(-txt.length/7000)));S.vista=txt.split("\n").filter(l=>l.trim()).slice(-2).join("\n").replace(/[#*|`]/g,"").slice(-180);S.fase=`Recibiendo respuesta · ${txt.length} caracteres`;pinta(S)}
  txt=txt.trim();if(txt.length<200)throw new Error("Respuesta vacía o incompleta de Claude. Vuelve a intentarlo.");
  S.md=txt;S.vista="";
  /* v1032: la resolución se guarda en la OT en cuanto llega el texto (antes solo tras hacer el PDF: si el PDF fallaba, se perdía) */
  if(S.otId){try{const o=inc.find(x=>x.id==S.otId);if(o){o.resClaude={txt,ts:Date.now(),por:"SOS · "+(S.motor||"IA"),base:[o.desc,o.def,o.com].map(x=>String(x||"").trim()).join(" | ")};sv("pbb_inc",inc);if(typeof render=="function")render()}}catch(_){}}
  avanzaS(S,"Dibujando el croquis de conexión…",90);try{S.croquis=await window.iaCroquis(txt,pos,S.tipo,S.mt);if(!(S.croquis&&S.croquis.nodos&&S.croquis.nodos.length>=2))S.croquis=null}catch(e){S.croquis=null;try{const c=window.croquisLocal&&window.croquisLocal(txt,pos,S.tipo,ob);if(c&&c.nodos&&c.nodos.length>=2){S.croquis=c;avanzaS(S,"Dibujando el croquis de conexión…",91);await new Promise(z=>setTimeout(z,1200))}}catch(x){}}
  avanzaS(S,"Generando el PDF A4…",94);
  const blob=await haceePdf(S);const url=URL.createObjectURL(blob);
  const d=new Date(),f2=n=>String(n).padStart(2,"0");
  S.res={blob,url,nom:`SOS_PBB${pos||"X"}_${d.getFullYear()}-${f2(d.getMonth()+1)}-${f2(d.getDate())}_${f2(d.getHours())}${f2(d.getMinutes())}.pdf`};
  if(S.otId){const o=inc.find(x=>x.id==S.otId);if(o){o.resClaude={txt,ts:Date.now(),por:"SOS · "+(S.motor||"Claude"),croquis:S.croquis||undefined,base:[o.desc,o.def,o.com].map(x=>String(x||"").trim()).join(" | ")};try{if(typeof render=="function")render()}catch(_){}try{sv("pbb_inc",inc)}catch(e){}S.ot=o.orden||o.id}}
  if(pideOT)S.otProp=propOT(txt,ob,pos,tipo);
  S.pct=100;S.fin=Date.now();pinta(S);msg(`PDF de ${MNOM[S.mt]||"la IA"} listo`);
  memoriza(S).catch(e=>console.warn("memoriza SOS",e));
  vista(S)}
 catch(e){S.esperando=false;S.fin=Date.now();S.err=e&&e.name=="AbortError"?"Consulta cancelada.":String((e&&e.message)||e);pinta(S)}
 finally{clearInterval(tk);try{wl&&wl.release()}catch(e){}}
 return S};

/* páginas del PDF como imágenes dentro de la hoja (en iPhone un PDF en iframe solo enseña la 1ª página) */
async function vista(S){try{await cargaLib();const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await S.res.blob.arrayBuffer())}).promise;const out=[];
 const w=Math.min(1600,Math.max(900,Math.round((window.innerWidth||400)*(window.devicePixelRatio||2))));
 for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n);const b=pg.getViewport({scale:1}),v=pg.getViewport({scale:w/b.width});
  const c=document.createElement("canvas");c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise;
  out.push(await new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b)),"image/jpeg",.9)))}
 S.res.imgs=out;pinta(S)}catch(e){if(S.res){S.res.imgs=[];const v=document.getElementById("sia_v_"+S.mt);if(v)v.innerHTML=`<iframe src="${S.res.url}" style="width:100%;height:65vh;border:0;background:#fff"></iframe>`}}}

/* ---------- PDF A4 (jsPDF) ---------- */
const MAP={"●":"(enc.)","○":"(apag.)","◐":"(var.)","→":"->","⇒":"=>","←":"<-","↔":"<->","≥":">=","≤":"<=","≈":"~","≠":"!=","Ω":" ohm","–":"-","—":"-","…":"...","‘":"'","’":"'","“":'"',"”":'"',"✔":"OK","✓":"OK","✘":"NO","✗":"NO","⚠":"ATENCION:","•":"-","▸":"-","►":"-","△":"","Δ":"Delta ","√":"raiz ","─":"-","━":"-","│":"|","┃":"|","└":"'","┘":"'","├":"|","┤":"|","┌":".","┐":".","┬":"-","┴":"-","┼":"+","▶":">","▼":"v","▲":"^"};
const pS=s=>String(s==null?"":s).replace(/[\uFE0F\u200B]/g,"").replace(/[●○◐→⇒←↔≥≤≈≠Ω–—…‘’“”✔✓✘✗⚠•▸►△Δ√─━│┃└┘├┤┌┐┬┴┼▶▼▲]/g,c=>MAP[c]).replace(/[^\x00-\xFF]/g,"");
function runs(s){const o=[];const re=/(\*\*[^*]+\*\*|`[^`]+`)/g;let k=0,m;s=pS(s);while((m=re.exec(s))){if(m.index>k)o.push({t:s.slice(k,m.index)});const x=m[0];o.push(x[0]=="*"?{t:x.slice(2,-2),b:1}:{t:x.slice(1,-1),c:1});k=m.index+x.length}if(k<s.length)o.push({t:s.slice(k)});return o.map(r=>({...r,t:r.t.replace(/\*\*/g,"")}))}
async function haceePdf(S){await cargaJsPDF();const {jsPDF}=window.jspdf;const d=new jsPDF({unit:"mm",format:"a4",orientation:"portrait"});
 const W=210,H=297,M=14,AN=W-2*M,TOP=24,BOT=H-16,PR=[74,26,116],AC=[230,108,0],GR=[90,90,90];let y=TOP;
 const fnt=(b,c,sz)=>{d.setFont(c?"courier":"helvetica",b?"bold":"normal");if(sz)d.setFontSize(sz)};
 const cab=()=>{d.setFillColor(...PR);d.rect(0,0,W,15,"F");d.setFillColor(...AC);d.rect(0,15,W,1.2,"F");d.setTextColor(255,255,255);fnt(1,0,11);d.text(pS(S.cabTit||"SOS - ACTUACION DIRECTA"),M,9.5);
  fnt(0,0,9);d.text(pS(`PBB ${S.pos} · ${S.tipo}${S.orden?" · OT "+S.orden:""}`),W-M,9.5,{align:"right"});d.setTextColor(0,0,0)};
 const nueva=()=>{d.addPage();cab();y=TOP};const sitio=h=>{if(y+h>BOT)nueva()};
 /* párrafo con negritas y código; x = margen izquierdo, w = ancho */
 const par=(R,x,w,sz,lh,base)=>{const pal=[];R.forEach(r=>r.t.split(/(\s+)/).forEach(p=>{if(p)pal.push({...r,t:p,b:r.b||base})}));
  let lin=[],ac=0;const fl=()=>{sitio(lh);let xx=x;const g=[];lin.forEach(p=>{const u=g[g.length-1];if(u&&!!u.b==!!p.b&&!!u.c==!!p.c){u.t+=p.t;u.w+=p.w}else g.push({...p})});
   g.forEach(p=>{fnt(p.b,p.c,p.c?sz-.6:sz);if(p.c){d.setTextColor(150,40,0)}d.text(p.t,xx,y);d.setTextColor(0,0,0);xx+=p.w});y+=lh;lin=[];ac=0};
  pal.forEach(p=>{fnt(p.b,p.c,p.c?sz-.6:sz);
   if(/^\s+$/.test(p.t)){if(!lin.length)return;const sw=d.getTextWidth(" ");lin.push({...p,t:" ",w:sw});ac+=sw;return}
   let t=p.t,pw=d.getTextWidth(t);
   if(ac+pw>w&&lin.length){while(lin.length&&lin[lin.length-1].t==" "){ac-=lin.pop().w}fl()}
   while(pw>w){/* palabra más larga que la línea: se parte */let k=t.length;while(k>1&&d.getTextWidth(t.slice(0,k))>w)k--;
    lin.push({...p,t:t.slice(0,k),w:d.getTextWidth(t.slice(0,k))});fl();fnt(p.b,p.c,p.c?sz-.6:sz);t=t.slice(k);pw=d.getTextWidth(t)}
   if(t){lin.push({...p,t,w:pw});ac+=pw}});
  if(lin.length)fl()};
 const alto=(R,w,sz,lh)=>{fnt(0,0,sz);const t=R.map(r=>r.t).join("");return Math.max(1,d.splitTextToSize(t,w).length)*lh};
 cab();
 /* ficha */
 fnt(1,0,15);d.setTextColor(...PR);d.text(pS(`Instrucciones de campo · PBB ${S.pos}`),M,y+2);y+=5;d.setDrawColor(...AC);d.setLineWidth(.6);d.line(M,y,M+60,y);y+=5;d.setTextColor(0,0,0);
 const fe=new Date(S.fin||Date.now());const F=S.filas||[["Posición",`PBB ${S.pos||"-"} · ${S.tipo}`],["Alarma Magelis",S.al||"(no elegida)"],["OT",S.orden?`Orden CGA ${S.orden}`:"Sin OT abierta en la posición"],["Técnico",(typeof tecNombre!="undefined"&&tecNombre)||"-"],["Fecha",fe.toLocaleDateString("es-ES")+" "+fe.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})],["Motor IA",S.motor||"Claude"]];
 const fy=y;d.setFillColor(246,242,250);const obsL=(fnt(0,0,9),d.splitTextToSize(pS(S.obs),AN-34));const hF=F.length*5+obsL.length*4.2+8;d.roundedRect(M,fy-1,AN,hF,2,2,"F");y+=3;
 F.forEach(([k,v])=>{fnt(1,0,9);d.setTextColor(...GR);d.text(pS(k),M+3,y);fnt(0,0,9);d.setTextColor(0,0,0);d.text(d.splitTextToSize(pS(v),AN-36)[0]||"",M+33,y);y+=5});
 fnt(1,0,9);d.setTextColor(...GR);d.text(pS(S.obsLbl||"Observaciones"),M+3,y);fnt(0,0,9);d.setTextColor(0,0,0);obsL.forEach(l=>{d.text(l,M+33,y);y+=4.2});y=fy+hF+4;
 if(S.docs&&S.docs.length){fnt(1,0,8);d.setTextColor(...GR);d.text("Documentación cotejada:",M,y);y+=3.8;fnt(0,0,7.5);
  S.docs.forEach(x=>{const l=d.splitTextToSize(pS(`- ${x.n.replace(/^\d+_/,"")}: pág. ${x.p.join(", ")}`),AN);l.forEach(z=>{sitio(3.4);d.text(z,M+2,y);y+=3.4})});
  d.text(pS("- Guía de campo, comprobaciones por sistema, estado de LED del PLC y casos de la app PBB TKE."),M+2,y);y+=5;d.setTextColor(0,0,0)}
 /* cuerpo (Markdown) */
 const L=pS(S.md).replace(/\r/g,"").split("\n");let i=0,enCod=false;
 while(i<L.length){const l=L[i],s=l.trim();
  if(/^```/.test(s)){enCod=!enCod;i++;continue}
  if(enCod){fnt(0,1,8);const ls=d.splitTextToSize(l.replace(/\t/g,"  "),AN-6);ls.forEach(z=>{sitio(3.8);d.setFillColor(240,240,240);d.rect(M,y-3,AN,3.8,"F");d.text(z,M+3,y);y+=3.8});i++;continue}
  if(!s){y+=1.6;i++;continue}
  if(/^(-{3,}|\*{3,}|_{3,})$/.test(s)){sitio(4);d.setDrawColor(200,200,200);d.setLineWidth(.3);d.line(M,y,W-M,y);y+=4;i++;continue}
  let m;
  if((m=s.match(/^(#{1,6})\s+(.*)$/))){const n=m[1].length,t=m[2].replace(/\*\*/g,"");
   if(n==1){sitio(12);y+=2;fnt(1,0,14);d.setTextColor(...PR);d.splitTextToSize(t,AN).forEach(z=>{d.text(z,M,y);y+=6});d.setTextColor(0,0,0);y+=1}
   else if(n==2){sitio(14);y+=2.5;const pri=/primera actuaci/i.test(t);d.setFillColor(...(pri?AC:PR));d.roundedRect(M,y-5,AN,7.5,1.5,1.5,"F");fnt(1,0,11.5);d.setTextColor(255,255,255);d.text(d.splitTextToSize(t,AN-6)[0],M+3,y);d.setTextColor(0,0,0);y+=6.5}
   else{sitio(10);y+=1.5;fnt(1,0,10.5);d.setTextColor(...PR);d.splitTextToSize(t,AN).forEach(z=>{d.text(z,M,y);y+=5});d.setTextColor(0,0,0)}
   i++;continue}
  if(/^\|/.test(s)){const rows=[];while(i<L.length&&/^\|/.test(L[i].trim())){rows.push(L[i].trim());i++}
   const cel=r=>r.replace(/^\||\|$/g,"").split("|").map(x=>x.trim());const body=rows.filter(r=>!/^\|?[\s:|-]+\|?$/.test(r)).map(cel);if(!body.length)continue;
   const nc=Math.max(...body.map(r=>r.length));const lg=Array(nc).fill(4);body.forEach(r=>r.forEach((c,k)=>{lg[k]=Math.max(lg[k],Math.min(45,c.replace(/\*\*/g,"").length))}));
   const sum=lg.reduce((a,b)=>a+b,0);const cw=lg.map(v=>Math.max(16,AN*v/sum));const k=AN/cw.reduce((a,b)=>a+b,0);for(let j=0;j<nc;j++)cw[j]*=k;
   const fila=(r,hd)=>{fnt(hd,0,8.3);const ls=cw.map((w,j)=>d.splitTextToSize((r[j]||"").replace(/\*\*/g,"").replace(/`/g,""),w-3));const h=Math.max(...ls.map(x=>x.length))*3.7+2.4;
    if(y+h>BOT){nueva();if(!hd)fila(body[0],1)}let x=M;ls.forEach((t,j)=>{if(hd){d.setFillColor(234,226,243);d.rect(x,y-3.4,cw[j],h,"F")}d.setDrawColor(190,180,200);d.setLineWidth(.2);d.rect(x,y-3.4,cw[j],h);fnt(hd,0,8.3);t.forEach((z,q)=>d.text(z,x+1.5,y+q*3.7));x+=cw[j]});y+=h};
   sitio(10);body.forEach((r,j)=>fila(r,j==0));y+=2.5;continue}
  if((m=s.match(/^(\d+)[.)]\s+(.*)$/))){sitio(5);fnt(1,0,9.5);d.setTextColor(...PR);d.text(m[1]+".",M+1,y);d.setTextColor(0,0,0);par(runs(m[2]),M+7,AN-7,9.5,4.4);y+=.8;i++;continue}
  if((m=l.match(/^(\s*)[-*+]\s+(.*)$/))){const lv=m[1].length>=2?1:0,x=M+3+lv*7;sitio(5);d.setFillColor(...(lv?GR:AC));d.circle(x,y-1.2,.75,"F");
   par(runs(m[2]),x+3,AN-(x+3-M),9,4.1,0);y+=.5;i++;continue}
  if(/^>/.test(s)){const t=s.replace(/^>\s?/,"");const h=alto(runs(t),AN-8,9,4.2);sitio(h);d.setFillColor(...AC);d.rect(M,y-3.3,1.2,h,"F");par(runs(t),M+4,AN-6,9,4.2);y+=1;i++;continue}
  let p=[s];i++;while(i<L.length&&L[i].trim()&&!/^(#{1,6}\s|\||\d+[.)]\s|\s*[-*+]\s|>|```|-{3,}$)/.test(L[i].trim())){p.push(L[i].trim());i++}
  sitio(5);par(runs(p.join(" ")),M,AN,9.5,4.4);y+=1.5}
 /* v858: puente provisional (dibujo a 1/4) y croquis de conexión en la MISMA hoja */
 let PU=[];try{if(window.pdfPuentesImg)PU=await window.pdfPuentesImg()}catch(e){console.warn("puente pdf",e)}
 const okC=!!(S.croquis&&Array.isArray(S.croquis.nodos)&&S.croquis.nodos.length&&window.pdfCroquis);
 if(okC){try{window.pdfCroquis(d,S.croquis,{cab,W,H,M,PR,AC,GR,fnt,pS,puentes:PU})}catch(e){console.warn("croquis",e)}}
 else if(PU.length&&window.pdfPuentes){try{await window.pdfPuentes(d,{cab,W,H,M,PR,AC,GR,fnt,pS},PU)}catch(e){console.warn("puente pdf",e)}}
 /* pie con número de página */
 const N=d.getNumberOfPages();for(let n=1;n<=N;n++){d.setPage(n);d.setDrawColor(...AC);d.setLineWidth(.4);d.line(M,H-11,W-M,H-11);fnt(0,0,7.3);d.setTextColor(...GR);
  d.text(pS("TKE MAINTENANCE · Análisis IA cotejado con la documentación del proyecto PBB TKE. Verificar siempre en campo."),M,H-7);d.text(`Pág. ${n}/${N}`,W-M,H-7,{align:"right"});d.setTextColor(0,0,0)}
 return d.output("blob")}
window.sosIaPdf=haceePdf;
/* v364: croquis de conexión (JSON) a partir de la resolución, con la función consulta-sos en modo «croquis» */
window.iaCroquis=async(md,pos,tipo,motor)=>{const ses=await sb.auth.getSession(),tok=ses&&ses.data&&ses.data.session&&ses.data.session.access_token;if(!tok)throw new Error("sin sesión");
 const ac=new AbortController();const t=setTimeout(()=>ac.abort(),200000);
 try{const r=await fetch(SUPABASE_URL+"/functions/v1/consulta-sos",{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY,Authorization:"Bearer "+tok},
   body:JSON.stringify({...(/^(gemini|claude)$/.test(motor||"")?{motor}:{}),modo:"croquis",pregunta:String(md||"").slice(0,30000),contexto:`PBB ${pos||"-"} · ${tipo||"PAS"}${esAla(md)?" · LÁSER DETECTOR DE ALA (radar de ala): solo elementos del plano Laser_detector_de_ala y P-A6 7.1/8.1; nada de bordes de ruedas T-B5/T-B6 ni bumpers de cabina/brazo":""}`})});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.croquis)throw new Error(j.mensaje||("croquis "+r.status));return j.croquis}finally{clearTimeout(t)}};
/* v352: la Resolución IA de la OT reutiliza la misma documentación (res-claude.js) */
window.iaCtx={guiaCtx,primeraCtx,casosCtx,planosCtx};
})();
