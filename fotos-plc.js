/* ===== v1271 (11/12/2026): FOTOS DEL PLC EN LA OT PARA EL AGENTE =====
   En «Editar OT», debajo de la Descripción, la caja «📷 Fotos del PLC»: se adjuntan una o varias fotos (cámara o carrete) de los
   módulos del PLC (LED encendidos / apagados). Se guardan con la OT (almacén privado «historico», carpeta fotos-plc/; sin cobertura,
   reducidas dentro de la OT) en i.fotosPlc = [{u, t, env}].
   · «🤖 Que el agente las interprete»: abre el chat del agente de esa OT y le envía las fotos pendientes.
   · Además, cada mensaje que escribes en el chat del agente de esa OT lleva solas las fotos del PLC que aún no ha visto
     (hasta 3 por mensaje, el máximo del agente; las demás van en el mensaje siguiente).
   · En la ficha de la OT salen en miniatura («📷 Fotos PLC»), debajo de las de la Magelis. ===== */
(function(){"use strict";
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const OT=id=>L().find(x=>String(x.id)===String(id));
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MAXN=12,PORMSG=3;
const uid=()=>{try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+Math.random().toString(36).slice(2)}};
const reduce=(blob,max,q)=>new Promise(ok=>{const fin=c=>c.toBlob(b=>ok(b||blob),"image/jpeg",q);
 const pinta=(src,w,h)=>{const k=Math.min(1,max/Math.max(w,h));const c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext("2d").drawImage(src,0,0,c.width,c.height);fin(c)};
 if(typeof createImageBitmap=="function")createImageBitmap(blob).then(b=>pinta(b,b.width,b.height),()=>ok(blob));
 else{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{pinta(im,im.naturalWidth,im.naturalHeight);URL.revokeObjectURL(u)};im.onerror=()=>{URL.revokeObjectURL(u);ok(blob)};im.src=u}});
const aData=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>ok("");r.readAsDataURL(b)});
const fotos=i=>i&&Array.isArray(i.fotosPlc)?i.fotosPlc:[];
window.fotosPlcDe=fotos;
async function sube(o,blob){try{const b=await reduce(blob,1600,.82);const ruta="fotos-plc/"+String(o.pos||"pbb")+"_"+String(o.orden||o.id||"").replace(/[^\w-]/g,"")+"_"+uid()+".jpg";
  const {error}=await sb.storage.from("historico").upload(ruta,b,{contentType:"image/jpeg",cacheControl:"31536000",upsert:false});if(error)throw error;return "historico:"+ruta}
 catch(e){console.warn("foto PLC: se guarda reducida en la OT",e);try{return await aData(await reduce(blob,1100,.75))}catch(_){return ""}}}
const guarda=()=>{try{sv("pbb_inc",inc)}catch(_){}try{render()}catch(_){}};
async function anade(id,files){const o=OT(id);if(!o)return;let n=0;
 for(const f of files){if(fotos(o).length>=MAXN){try{msg("Máximo "+MAXN+" fotos del PLC por OT")}catch(_){}break}
  if(!(/^image\//.test(f.type)||/\.(heic|jpe?g|png|webp)$/i.test(f.name||"")))continue;
  const u=await sube(o,f);if(!u)continue;const x=OT(id);if(!x)return;x.fotosPlc=[...fotos(x),{u,t:Date.now(),env:false}];n++;pintaCaja(id)}
 if(n){guarda();pintaCaja(id);try{msg("📷 "+n+" foto"+(n>1?"s":"")+" del PLC guardada"+(n>1?"s":"")+" en la OT")}catch(_){}}}
window.plcFotoQuita=(id,k)=>{const o=OT(id);if(!o)return;const F=fotos(o);if(!F[k])return;if(!confirm("¿Quitar esta foto del PLC de la OT?"))return;
 o.fotosPlc=F.filter((_,j)=>j!==k);guarda();pintaCaja(id)};
/* --- caja en «Editar OT» --- */
const ver=v=>window.fotoMagHTML?window.fotoMagHTML(v,"plcimg"):`<img src="${E(v)}" class="plcimg" alt="">`;
function pintaCaja(id){const b=document.getElementById("plcbox");if(!b||b.dataset.id!==String(id))return;const o=OT(id);const F=fotos(o);const pend=F.filter(f=>!f.env).length;
 b.querySelector(".plcg").innerHTML=F.map((f,k)=>`<div class="plct">${ver(f.u)}<button type="button" class="plcx" aria-label="Quitar" onclick="event.stopPropagation();plcFotoQuita('${E(id)}',${k})">✕</button>${f.env?'<span class="plcok">✔ visto</span>':""}</div>`).join("")||'<div class="plcv">Sin fotos. Añade las de los módulos del PLC (LED encendidos y apagados).</div>';
 const ag=b.querySelector(".plcag");ag.disabled=!F.length;ag.textContent=pend?`🤖 Que el agente las interprete (${pend} sin ver)`:"🤖 Que el agente las interprete"}
function caja(){const sc=document.getElementById("sheetc");if(!sc)return;const be=sc.querySelector('button[onclick^="guardaEdit("]');const d=sc.querySelector("#e_d");if(!be||!d)return;
 const id=((be.getAttribute("onclick")||"").match(/\(\s*'([^']+)'/)||[])[1];if(!id)return;
 let b=document.getElementById("plcbox");if(b&&b.dataset.id===String(id)){/* justo debajo de la Descripción, aunque otras cajas se metan después */if(b.previousElementSibling!==d&&(+b.dataset.mv||0)<20){b.dataset.mv=(+b.dataset.mv||0)+1;d.after(b)}return}if(b)b.remove();
 b=document.createElement("div");b.id="plcbox";b.dataset.id=String(id);
 b.innerHTML=`<label>📷 Fotos del PLC <span class="plcs">para que el agente vea los LED</span></label>
  <div class="plcg"></div>
  <input type="file" accept="image/*" multiple hidden>
  <div class="plcb"><button type="button" class="sec plcadd">＋ Añadir fotos</button><button type="button" class="pri plcag">🤖 Que el agente las interprete</button></div>`;
 const inp=b.querySelector("input");b.querySelector(".plcadd").onclick=()=>inp.click();
 inp.onchange=async()=>{const fs=[...inp.files];inp.value="";if(fs.length){const bt=b.querySelector(".plcadd");bt.disabled=true;bt.textContent="Guardando…";try{await anade(id,fs)}finally{bt.disabled=false;bt.textContent="＋ Añadir fotos"}}};
 b.querySelector(".plcag").onclick=()=>interpreta(id);
 d.after(b);pintaCaja(id)}
new MutationObserver(()=>{try{caja()}catch(_){}}).observe(document.documentElement,{childList:true,subtree:true});
/* --- envío al agente --- */
const FIR=new Map();
async function blobDe(v){if(/^data:/.test(v)){return await (await fetch(v)).blob()}
 let u=v;if(/^historico:/.test(v)){const c=FIR.get(v);if(c&&c.t>Date.now())u=c.u;else{const {data,error}=await sb.storage.from("historico").createSignedUrl(v.slice(10),3600);if(error||!data)throw error||new Error("sin enlace");u=data.signedUrl;FIR.set(v,{u,t:Date.now()+3000000})}}
 const r=await fetch(u);if(!r.ok)throw new Error("HTTP "+r.status);return await r.blob()}
/* lo llama agente-supervisor.js al enviar un mensaje del chat de la OT: devuelve las fotos del PLC que el agente aún no ha visto */
window.agFotosPlcPend=async(id,max)=>{const o=OT(id);if(!o)return [];const F=fotos(o);const P=F.map((f,k)=>({f,k})).filter(x=>!x.f.env).slice(0,Math.max(0,Math.min(PORMSG,max==null?PORMSG:max)));
 const out=[];for(const {f,k} of P){try{const b=await reduce(await blobDe(f.u),1600,.82);const d=await aData(b);if(!d)continue;
  out.push({mime:"image/jpeg",data:d.split(",")[1],nombre:`Foto PLC ${k+1} · OT ${o.orden||o.pos||""}.jpg`,ver:d});f.env=Date.now()}catch(e){console.warn("foto PLC al agente",e)}}
 if(out.length){guarda();const r=F.filter(f=>!f.env).length;if(r){try{msg(`📷 Quedan ${r} foto${r>1?"s":""} del PLC: van en tu siguiente mensaje al agente`)}catch(_){}}}
 return out};
window.agFotosPlcTexto=n=>`\n\n📷 Te adjunto ${n} foto${n>1?"s":""} del PLC de la ficha de la OT. Identifica cada módulo por su rótulo (E-A0, E-A2, E-A6, E-A8…) y dime qué LED están encendidos y cuáles apagados; interprétalo para esta avería y dime el siguiente paso. Las tensiones y comentarios de campo te los escribo yo en el chat.`;
async function interpreta(id){const o=OT(id);if(!o)return;if(!fotos(o).length){try{msg("Añade antes alguna foto del PLC")}catch(_){}return}
 if(!fotos(o).some(f=>!f.env)){if(!confirm("El agente ya ha visto todas estas fotos. ¿Se las vuelvo a enviar?"))return;fotos(o).forEach(f=>{f.env=false});guarda()}
 try{closeSheet()}catch(_){}
 if(typeof window.pbbAgenteConsulta!="function"){try{msg("El agente necesita iniciar sesión (administrador o técnico)")}catch(_){}return}
 const abierto=window.__agOT&&String(window.__agOT())===String(id);
 if(abierto&&window.__agAbre)window.__agAbre();
 else{let hilo=o.agHilo||null;if(!hilo){try{hilo=localStorage.getItem("pbb_aghilo_"+o.id)}catch(_){}}
  await window.pbbAgenteConsulta(window.pbbCtxOT?window.pbbCtxOT(o):"",`PBB ${o.pos||""} · ${o.tipo||""}${o.orden?" · OT "+o.orden:""}`,"",{ot:o.id,hilo,sinPregunta:true})}
 let n=0;const t=setInterval(()=>{const inp=document.getElementById("pbb-agent-input"),f=document.getElementById("pbb-agent-form"),s=document.getElementById("pbb-agent-send")||(f&&f.querySelector("button[type=submit]"));
  if(++n>40){clearInterval(t);return}if(!inp||!f||(s&&s.disabled))return;clearInterval(t);
  inp.value="Revisa las fotos del PLC de la OT.";try{f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event("submit",{cancelable:true}))}catch(_){}},400)}
window.plcInterpreta=interpreta;
/* --- ficha de la OT: miniaturas --- */
function engancha(){if(typeof card!="function"||card.__fplc)return false;const oc=card;
 card=function(i){let h=oc.apply(this,arguments);try{const F=fotos(i);if(F.length){
  const b=`<div class="otmagf otplcf"><span class="otalt">📷 Foto${F.length>1?"s":""} PLC</span><div class="otmagg">${F.map(f=>ver(f.u)).join("")}</div></div>`;
  const k=h.indexOf('<div class="mu">Inicio ');if(k>=0)h=h.slice(0,k)+b+h.slice(k);else{const k2=h.indexOf('<div class="cacts">');h=k2>=0?h.slice(0,k2)+b+h.slice(k2):h+b}}}catch(e){}return h};
 card.__fplc=1;card.__fmag=oc.__fmag;try{window.card=card}catch(_){}return true}
if(!engancha()){let j=0;const tt=setInterval(()=>{if(engancha()||++j>40)clearInterval(tt)},300)}
const st=document.createElement("style");st.textContent=`
#plcbox{margin:4px 0 2px}#plcbox .plcs{font-weight:400;opacity:.7;font-size:12px;text-transform:none;letter-spacing:0}
#plcbox .plcg{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:6px 0}
#plcbox .plct{position:relative}#plcbox .plct img{display:block;width:100%;height:92px;object-fit:cover;border-radius:10px;border:1.5px solid #ffffff40;background:#000;cursor:zoom-in}
#plcbox .plcx{position:absolute;top:4px;right:4px;width:26px;height:26px;min-height:0;padding:0;margin:0;border-radius:50%;border:0;background:#000b;color:#fff;font-size:14px;line-height:26px}
#plcbox .plcok{position:absolute;left:4px;bottom:4px;font-size:10.5px;font-weight:800;background:#16a34acc;color:#fff;border-radius:6px;padding:1px 5px}
#plcbox .plcv{grid-column:1/-1;font-size:13px;opacity:.7;padding:8px 2px}
#plcbox .plcb{display:flex;gap:8px;flex-wrap:wrap}#plcbox .plcb button{flex:1 1 140px;width:auto;margin:0}`;
document.head.appendChild(st);
})();
