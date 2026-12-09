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
async function guarda(id,blob){if(!id||!blob)return;const o=L().find(x=>x.id==id);if(!o)return;
 const ya=HECHO.get(blob);if(ya&&ya.has(id))return;(ya||HECHO.set(blob,new Set()).get(blob)).add(id);
 let url="";try{const b=await reduce(blob,1600,.82);const ruta="fotos-actuaciones/"+String(o.pos||"pbb")+"_"+String(o.orden||"").replace(/[^\w-]/g,"")+"_"+uid()+".jpg";
  const {error}=await sb.storage.from("historico").upload(ruta,b,{contentType:"image/jpeg",cacheControl:"31536000",upsert:false});if(error)throw error;
  url="historico:"+ruta}
 catch(e){console.warn("foto Magelis: se guarda reducida en la OT",e);try{url=await aData(await reduce(blob,900,.7))}catch(_){url=""}}
 if(!url)return;const x=L().find(z=>z.id==id);if(!x)return;x.fotoMag=url;x.fotoMagT=new Date().toISOString();
 try{sv("pbb_inc",inc)}catch(e){}try{render()}catch(e){}}
const tras=(ret)=>{const b=typeof window.sosFotoBlob=="function"?window.sosFotoBlob():null;if(!b)return;
 setTimeout(()=>{const id=(ret&&ret.id)||window.__sosOT;guarda(id,b)},400)};
function envuelve(n){const f=window[n];if(typeof f!="function"||f.__fmag)return false;
 const w=function(){const b=typeof window.sosFotoBlob=="function"?window.sosFotoBlob():null;const r=f.apply(this,arguments);
  try{if(b){if(r&&typeof r.then=="function")r.then(v=>tras(v),()=>{});else tras(r)}}catch(e){}return r};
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
window.fotoMagHTML=(v,cls)=>{if(!v)return "";const s=String(v).replace(/"/g,"&quot;");const dir=/^historico:/.test(v);
 return `<img ${dir?`data-fmag="${s}"`:`src="${s}"`} class="${cls||""}" alt="Foto de la Magelis de la OT" onclick="event.stopPropagation();if(this.src)sosFotoVer(this.src)" title="Toca para ampliar">`};
function engancha(){if(typeof card!="function"||card.__fmag)return false;const oc=card;
 card=function(i){let h=oc.apply(this,arguments);try{if(i&&i.fotoMag){
  const b=`<div class="otmagf"><span class="otalt">📷 Foto Magelis</span>${window.fotoMagHTML(i.fotoMag)}</div>`;
  const k=h.indexOf('<div class="mu">Inicio ');if(k>=0)h=h.slice(0,k)+b+h.slice(k);else{const k2=h.indexOf('<div class="cacts">');h=k2>=0?h.slice(0,k2)+b+h.slice(k2):h+b}}}catch(e){}return h};
 card.__fmag=1;try{window.card=card}catch(_){}return true}
if(!engancha()){let j=0;const tt=setInterval(()=>{if(engancha()||++j>40)clearInterval(tt)},300)}
const st=document.createElement("style");st.textContent=`
html body #app .card.ot .otmagf{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;align-items:start;margin:6px 0}
html body #app .card.ot .otmagf>.otalt{padding-top:4px;white-space:nowrap}
.hfmag{display:block;width:100%;max-width:320px;max-height:220px;object-fit:cover;border-radius:10px;background:#000;cursor:zoom-in;margin-top:4px}
html body #app .card.ot .otmagf>img{display:block;width:100%;max-width:280px;max-height:170px;object-fit:cover;border-radius:10px;border:1.5px solid #ffffff40;background:#000;cursor:zoom-in}`;
document.head.appendChild(st);
})();
