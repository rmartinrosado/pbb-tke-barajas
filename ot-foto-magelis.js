/* ===== v1242 (09/12/2026): FOTO DE LA MAGELIS EN LA FICHA DE LA OT =====
   Si en la Actuación (SOS) se carga la foto de la Magelis y se guarda la OT («Guardar OT», «✅ Aceptar y analizar» o
   «Analizar» con la Actuación unida a una OT), la foto se guarda con esa OT.
   v1243: en el almacén PRIVADO «historico» (el del histórico de OT), carpeta fotos-actuaciones/; en la OT queda
   «historico:fotos-actuaciones/…» (fotoMag) y la app la enseña con un enlace firmado temporal. Si no hay cobertura, se guarda
   reducida dentro de la OT para no perderla. También se ve en Gestión › Histórico OT.
   En la ficha de la OT sale debajo de las alarmas («📷 Foto Magelis») en miniatura; un toque la abre a pantalla completa
   con zoom de dos dedos (el mismo visor de la Actuación). ===== */
(function(){"use strict";
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const uid=()=>{try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+Math.random().toString(36).slice(2)}};
const reduce=(blob,max,q)=>new Promise(ok=>{const fin=c=>c.toBlob(b=>ok(b||blob),"image/jpeg",q);
 const pinta=(src,w,h)=>{const k=Math.min(1,max/Math.max(w,h));const c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext("2d").drawImage(src,0,0,c.width,c.height);fin(c)};
 if(typeof createImageBitmap=="function")createImageBitmap(blob).then(b=>pinta(b,b.width,b.height),()=>ok(blob));
 else{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{pinta(im,im.naturalWidth,im.naturalHeight);URL.revokeObjectURL(u)};im.onerror=()=>{URL.revokeObjectURL(u);ok(blob)};im.src=u}});
const aData=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>ok("");r.readAsDataURL(b)});
const HECHO=new WeakMap();/* foto → OT donde ya se guardó (no se sube dos veces) */
async function sube(o,blob){let url="";try{const b=await reduce(blob,1600,.82);const ruta="fotos-actuaciones/"+String(o.pos||"pbb")+"_"+String(o.orden||"").replace(/[^\w-]/g,"")+"_"+uid()+".jpg";
  const {error}=await sb.storage.from("historico").upload(ruta,b,{contentType:"image/jpeg",cacheControl:"31536000",upsert:false});if(error)throw error;
  url="historico:"+ruta}
 catch(e){console.warn("foto Magelis: se guarda reducida en la OT",e);try{url=await aData(await reduce(blob,900,.7))}catch(_){url=""}}return url}
/* v1244: VARIAS fotos · en la OT quedan todas en fotosMag (y la primera en fotoMag, como antes) */
async function guarda(id,blobs){blobs=(blobs||[]).filter(Boolean);if(!id||!blobs.length)return;const o=L().find(x=>x.id==id);if(!o)return;
 const nuevas=blobs.filter(b=>{const ya=HECHO.get(b);return !(ya&&ya.has(id))});if(!nuevas.length)return;
 nuevas.forEach(b=>(HECHO.get(b)||HECHO.set(b,new Set()).get(b)).add(id));
 const refs=[];for(const b of nuevas){const u=await sube(o,b);if(u)refs.push(u)}if(!refs.length)return;
 const x=L().find(z=>z.id==id);if(!x)return;const ant=Array.isArray(x.fotosMag)?x.fotosMag:(x.fotoMag?[x.fotoMag]:[]);
 x.fotosMag=[...ant,...refs.filter(r=>!ant.includes(r))].slice(-8);x.fotoMag=x.fotosMag[0];x.fotoMagT=new Date().toISOString();
 try{sv("pbb_inc",inc)}catch(e){}try{render()}catch(e){}}
const todas=()=>typeof window.sosFotosBlobs=="function"?window.sosFotosBlobs():(typeof window.sosFotoBlob=="function"&&window.sosFotoBlob()?[window.sosFotoBlob()]:[]);
const tras=(ret,B)=>{if(!B||!B.length)return;setTimeout(()=>{const id=(ret&&ret.id)||window.__sosOT;guarda(id,B)},400)};
function envuelve(n){const f=window[n];if(typeof f!="function"||f.__fmag)return false;
 const w=function(){const B=todas();const r=f.apply(this,arguments);
  try{if(B.length){if(r&&typeof r.then=="function")r.then(v=>tras(v,B),()=>{});else tras(r,B)}}catch(e){}return r};
 w.__fmag=1;window[n]=w;return true}
const NOMS=["sosGuardaOT","sosGuardaAnaliza","sosAnaliza"];
let k=0;const t=setInterval(()=>{let todo=true;NOMS.forEach(n=>{if(!envuelve(n)&&!(window[n]&&window[n].__fmag))todo=false});if(todo||++k>60)clearInterval(t)},300);
/* ficha de la OT: la foto debajo de las alarmas */
/* v1243: enlace firmado (24 h) de las fotos del almacén privado; las de data: o http se usan tal cual */
const FIR=new Map();
async function firma(v){if(!/^historico:/.test(v))return v;const c=FIR.get(v);if(c&&c.t>Date.now())return c.u;
 const {data,error}=await sb.storage.from("historico").createSignedUrl(v.slice(10),86400);if(error||!data)throw error||new Error("sin enlace");
 FIR.set(v,{u:data.signedUrl,t:Date.now()+82800000});return data.signedUrl}
const resuelve=()=>{document.querySelectorAll("img[data-fmag]:not([data-ok])").forEach(im=>{im.dataset.ok=1;firma(im.dataset.fmag).then(u=>{im.src=u}).catch(()=>{im.dataset.ok="";im.alt="Foto no disponible sin conexión";})})};
new MutationObserver(()=>resuelve()).observe(document.documentElement,{childList:true,subtree:true});
window.fotosMagDe=d=>d?(Array.isArray(d.fotosMag)&&d.fotosMag.length?d.fotosMag:(d.fotoMag?[d.fotoMag]:[])):[];
window.fotoMagHTML=(v,cls)=>{if(!v)return "";const s=String(v).replace(/"/g,"&quot;");const dir=/^historico:/.test(v);
 return `<img ${dir?`data-fmag="${s}"`:`src="${s}"`} class="${cls||""}" alt="Foto de la Magelis de la OT" onclick="event.stopPropagation();if(this.src)sosFotoVer(this.src)" title="Toca para ampliar">`};
/* v1395: añadir/quitar fotos de la Magelis desde «Editar OT» (mismo almacén «historico», mismo guardado que la primera actuación).
   Al cambiar el nº de fotos de la OT, el agente de res-recalculo.js lo detecta (huella) y recalcula solo si la OT está abierta y ya analizada. */
window.fotosMagAnade=async(id,files)=>{const o=L().find(x=>x.id==id);if(!o)return 0;
 const fs=[...(files||[])].filter(f=>/^image\//.test(f.type)||/\.(heic|jpe?g|png|webp)$/i.test(f.name||""));if(!fs.length)return 0;
 const antes=window.fotosMagDe(o).length;await guarda(id,fs);const x=L().find(z=>z.id==id);return Math.max(0,window.fotosMagDe(x||o).length-antes)};
window.fotosMagQuita=(id,k)=>{const o=L().find(x=>x.id==id);if(!o)return false;const F=window.fotosMagDe(o);if(!F[k])return false;
 const nf=F.filter((_,j)=>j!==k);o.fotosMag=nf;o.fotoMag=nf[0]||"";try{sv("pbb_inc",inc)}catch(e){}try{render()}catch(e){}return true};
function engancha(){if(typeof card!="function"||card.__fmag)return false;const oc=card;
 card=function(i){let h=oc.apply(this,arguments);try{const F=window.fotosMagDe(i);if(F.length){
  const b=`<div class="otmagf"><span class="otalt">📷 Foto${F.length>1?"s":""} Magelis</span><div class="otmagg">${F.map(v=>window.fotoMagHTML(v)).join("")}</div></div>`;
  const k=h.indexOf('<div class="mu">Inicio ');if(k>=0)h=h.slice(0,k)+b+h.slice(k);else{const k2=h.indexOf('<div class="cacts">');h=k2>=0?h.slice(0,k2)+b+h.slice(k2):h+b}}}catch(e){}return h};
 card.__fmag=1;try{window.card=card}catch(_){}return true}
if(!engancha()){let j=0;const tt=setInterval(()=>{if(engancha()||++j>40)clearInterval(tt)},300)}
const st=document.createElement("style");st.textContent=`
html body #app .card.ot .otmagf{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;align-items:start;margin:6px 0}
html body #app .card.ot .otmagf>.otalt{padding-top:4px;white-space:nowrap}
.hfmag{display:block;width:100%;max-width:320px;max-height:220px;object-fit:cover;border-radius:10px;background:#000;cursor:zoom-in;margin-top:4px}
html body #app .card.ot .otmagg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;max-width:320px}
.hfmagg{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px}.hfmagg .hfmag{max-height:120px;margin:0}
html body #app .card.ot .otmagg>img{display:block;width:100%;height:96px;object-fit:cover;border-radius:10px;border:1.5px solid #ffffff40;background:#000;cursor:zoom-in}`;
document.head.appendChild(st);
})();
