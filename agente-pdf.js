/* ===== v1300 (16/12/2026): PDF DESCARGABLE DESDE EL AGENTE =====
   · Si en el mensaje pides un PDF («hazme un PDF…», «en PDF», «genera un pdf»), al llegar la respuesta la PWA genera ella misma
     un PDF A4 con la respuesta del agente y, en página aparte, el CROQUIS de lo pedido: cadena ORIGEN → DESTINO, borneros de
     interconexión, mangueras, módulos PLC y elementos de campo, con sus bornas e hilos (diagrama de bloques, el mismo motor
     de croquis que el PDF del SOS y de la Resolución IA: consulta-sos modo «croquis» y, si no responde, croquis automático
     sacado de las referencias de la respuesta).
   · Debajo de cada respuesta del agente hay además un botón «📄 PDF» para sacarlo cuando quieras.
   · El PDF queda en el chat con Descargar · Abrir · Compartir. */
(function(){"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const PIDE=/\bpdf\b|\bdocumento descargable\b|\bdescargable\b/i;
const MARCA=/\n\s*\n(?=Herramientas PWA consultadas:|Fuente verificada PWA consultada:|Fuentes documentales recuperadas|\*?\*?Cotejo documental:)/;
const limpia=t=>String(t||"").replace(/\[(DIFICIL|ESTADO)\][\s\S]*?\[\/\1\]/gi,"").replace(/\[CROQUIS\][\s\S]*?\[\/CROQUIS\]/gi,"").replace(/^🔁 .*\n+/,"").trim();
function otDelChat(){try{const id=window.__agOT&&window.__agOT();return id&&typeof inc!="undefined"?inc.find(x=>String(x.id)===String(id)):null}catch(_){return null}}
const f2=n=>String(n).padStart(2,"0");
async function genera(box,pregunta,respuesta,modelo){
 const btn=box.querySelector(".agpdfb");if(btn){btn.disabled=true;btn.textContent="⏳ Generando PDF…"}
 const est=box.querySelector(".agpdfe")||box.appendChild(Object.assign(document.createElement("div"),{className:"agpdfe"}));
 const fase=t=>{est.textContent=t};
 try{if(typeof window.sosIaPdf!="function")throw new Error("el generador de PDF no está cargado");
  const i=otDelChat();const txt=limpia(respuesta);const k=txt.search(MARCA);const cuerpo=(k<0?txt:txt.slice(0,k)).trim();const fuentes=k<0?"":txt.slice(k).trim();
  const pos=(i&&i.pos)||((String(pregunta).match(/\b(?:PBB|posici[oó]n|pasarela)\s*(5\d\d)\b/i)||[])[1])||"-";const tipo=(i&&i.tipo)||"PAS";
  /* croquis: IA (consulta-sos modo croquis) y, si no, el automático sacado de las referencias de la respuesta */
  fase("Dibujando el croquis de origen → destino, borneros y elementos de campo…");let C=null;
  const base=`PETICIÓN DEL TÉCNICO: ${pregunta}\n\nRESPUESTA DEL AGENTE:\n${cuerpo}`;
  try{if(window.iaCroquis){const c=await window.iaCroquis(base,pos,tipo);if(c&&Array.isArray(c.nodos)&&c.nodos.length>=2)C=c}}catch(e){console.warn("croquis IA",e)}
  if(!C){try{const c=window.croquisLocal&&window.croquisLocal(base,pos,tipo,pregunta);if(c&&c.nodos&&c.nodos.length>=2)C=c}catch(_){}}
  fase("Maquetando el PDF A4…");
  const ah=new Date();
  const S={pos,tipo,orden:i&&i.orden,md:cuerpo+(fuentes?"\n\n## Fuentes consultadas\n"+fuentes.replace(/\*\*/g,"").slice(0,4000):""),croquis:C,fin:Date.now(),motor:modelo||"Agente",cabTit:"AGENTE SUPERVISOR PBB",
   obs:String(pregunta||"").slice(0,600),obsLbl:"Petición",
   filas:[["Posición",pos!="-"?`PBB ${pos} · ${tipo}`:"General (todas las PBB)"],["OT",i&&i.orden?`Orden CGA ${i.orden}`:"—"],["Fecha",ah.toLocaleDateString("es-ES")+" "+ah.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})],["Motor IA",modelo||"—"],["Croquis",C?(C.local?"automático (referencias de la respuesta)":"origen → destino generado"):"sin croquis (la respuesta no trae una cadena de conexión clara)"]]};
  const blob=await window.sosIaPdf(S);const url=URL.createObjectURL(blob);
  const tema=String(pregunta||"consulta").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Za-z0-9 ]+/g," ").trim().split(/\s+/).filter(w=>!/^(hazme|haz|genera|generame|dame|crea|creame|saca|sacame|quiero|un|una|el|la|los|las|de|del|en|con|y|pdf|documento|descargable|por|favor|me|para)$/i.test(w)).slice(0,6).join("_")||"consulta";
  const nom=`Agente_PBB${pos!="-"?pos:""}_${tema}_${ah.getFullYear()}-${f2(ah.getMonth()+1)}-${f2(ah.getDate())}.pdf`;
  est.innerHTML=`<div class="agpdfc"><b>📄 ${E(nom)}</b><span>${C?"Con croquis de conexión":"Sin croquis"} · ${Math.max(1,Math.round(blob.size/1024))} KB</span>
   <div class="agpdfa"><a class="agpdfx" href="${url}" download="${E(nom)}">⬇ Descargar</a><button type="button" class="agpdfx" data-a="abrir">Abrir</button>${navigator.canShare?`<button type="button" class="agpdfx" data-a="comp">Compartir</button>`:""}</div></div>`;
  est.querySelector('[data-a="abrir"]').onclick=()=>window.open(url,"_blank");
  const cb=est.querySelector('[data-a="comp"]');if(cb)cb.onclick=async()=>{try{const f=new File([blob],nom,{type:"application/pdf"});if(navigator.canShare({files:[f]}))await navigator.share({files:[f],title:nom});else window.open(url,"_blank")}catch(_){}};
  if(btn)btn.remove();try{window.__agUltimo&&window.__agUltimo(true)}catch(_){}
 }catch(e){est.textContent="No se pudo generar el PDF: "+((e&&e.message)||e);if(btn){btn.disabled=false;btn.textContent="📄 PDF"}}}
/* se llama al pintar cada respuesta del agente */
window.agPdfPon=function(box,pregunta,respuesta,modelo){try{if(!box||!respuesta)return;const b=document.createElement("button");b.type="button";b.className="pbb-agent-retry agpdfb";b.textContent="📄 PDF";
 b.onclick=()=>genera(box,pregunta,respuesta,modelo);box.appendChild(b);if(PIDE.test(String(pregunta||"")))genera(box,pregunta,respuesta,modelo)}catch(e){console.warn("agPdf",e)}};
const st=document.createElement("style");st.textContent=`.agpdfb{margin-top:6px}.agpdfe{margin-top:6px;font-size:12px;opacity:.9}
.agpdfc{border:1.5px solid #7b1fa2;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:4px;background:color-mix(in srgb,#7b1fa2 7%,transparent)}
.agpdfc span{font-size:11.5px;opacity:.8}.agpdfa{display:flex;gap:6px;flex-wrap:wrap}.agpdfx{border:1px solid #7b1fa2;border-radius:8px;padding:5px 10px;background:#7b1fa2;color:#fff;font-weight:700;font-size:12.5px;text-decoration:none;cursor:pointer}
.agpdfx[data-a]{background:transparent;color:inherit}`;document.head.appendChild(st);
})();
