/* ===== v1395 (22/12/2026): FOTOS DE LA MAGELIS (PRIMERA ACTUACIÓN) EN «EDITAR OT» =====
   En «Editar OT», debajo de la Descripción (y de la caja de Fotos del PLC si la hay), la caja «📷 Fotos de la Magelis»:
   muestra en miniatura las fotos que se hicieron en la primera actuación (SOS) y que quedaron guardadas con la OT
   (i.fotosMag). Se pueden quitar (✕) y añadir más (cámara o carrete); las nuevas se guardan igual que las de la actuación
   (almacén privado «historico», carpeta fotos-actuaciones/). Al cambiar el nº de fotos, el agente (res-recalculo.js) lo
   detecta por la huella de la ficha y, si la OT está abierta y ya analizada, RECALCULA solo la Resolución IA. ===== */
(function(){"use strict";
const L=()=>typeof inc!="undefined"&&Array.isArray(inc)?inc:[];
const OT=id=>L().find(x=>String(x.id)===String(id));
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MAXN=8;
const fotos=i=>window.fotosMagDe?window.fotosMagDe(i):(i&&Array.isArray(i.fotosMag)?i.fotosMag:(i&&i.fotoMag?[i.fotoMag]:[]));
const ver=v=>window.fotoMagHTML?window.fotoMagHTML(v,"magimg"):`<img src="${E(v)}" class="magimg" alt="">`;

function pinta(id){const b=document.getElementById("magbox");if(!b||b.dataset.id!==String(id))return;const o=OT(id);const F=fotos(o);
 b.querySelector(".magg").innerHTML=F.map((f,k)=>`<div class="magt">${ver(f)}<button type="button" class="magx" aria-label="Quitar" title="Quitar esta foto de la OT" onclick="event.stopPropagation();magFotoQuita('${E(id)}',${k})">✕</button></div>`).join("")
  ||'<div class="magv">Sin fotos de la Magelis. Si se hicieron en la primera actuación y no aparecen, añádelas aquí.</div>';
 const add=b.querySelector(".magadd");if(add)add.disabled=F.length>=MAXN}

window.magFotoQuita=(id,k)=>{const o=OT(id);if(!o)return;if(!confirm("¿Quitar esta foto de la Magelis de la OT?"))return;
 if(window.fotosMagQuita)window.fotosMagQuita(id,k);pinta(id)};

async function anade(id,files){const bt=document.querySelector("#magbox .magadd");
 if(bt){bt.disabled=true;bt.textContent="Guardando…"}
 let n=0;try{if(window.fotosMagAnade)n=await window.fotosMagAnade(id,files)}catch(e){console.warn("foto Magelis (editar)",e)}
 finally{if(bt){bt.disabled=false;bt.textContent="＋ Añadir fotos"}}
 pinta(id);if(n){try{msg("📷 "+n+" foto"+(n>1?"s":"")+" de la Magelis añadida"+(n>1?"s":"")+" a la OT")}catch(_){}}
 else{try{msg("No se añadió ninguna foto")}catch(_){}}}

/* --- inserta la caja en «Editar OT», tras la caja del PLC o, si no la hay, tras la Descripción --- */
function caja(){const sc=document.getElementById("sheetc");if(!sc)return;
 const be=sc.querySelector('button[onclick^="guardaEdit("]');const d=sc.querySelector("#e_d");if(!be||!d)return;
 const id=((be.getAttribute("onclick")||"").match(/\(\s*'([^']+)'/)||[])[1];if(!id)return;
 const ancla=()=>document.getElementById("plcbox")||d;
 let b=document.getElementById("magbox");
 if(b&&b.dataset.id===String(id)){const a=ancla();if(b.previousElementSibling!==a&&(+b.dataset.mv||0)<40){b.dataset.mv=(+b.dataset.mv||0)+1;a.after(b)}
  /* repintar si el nº de fotos de la OT ha cambiado por fuera (quitar/añadir, render, agente) */
  if(b.querySelectorAll(".magt").length!==fotos(OT(id)).length)pinta(id);return}
 if(b)b.remove();
 b=document.createElement("div");b.id="magbox";b.dataset.id=String(id);
 b.innerHTML=`<label>📷 Fotos de la Magelis <span class="mags">de la primera actuación</span></label>
  <div class="magg"></div>
  <input type="file" accept="image/*" multiple hidden>
  <div class="magb"><button type="button" class="sec magadd">＋ Añadir fotos</button></div>`;
 const inp=b.querySelector("input");b.querySelector(".magadd").onclick=()=>inp.click();
 inp.onchange=async()=>{const fs=[...inp.files];inp.value="";if(fs.length)await anade(id,fs)};
 ancla().after(b);pinta(id)}
new MutationObserver(()=>{try{caja()}catch(_){}}).observe(document.documentElement,{childList:true,subtree:true});

const st=document.createElement("style");st.textContent=`
#magbox{margin-top:10px}
#magbox>label .mags{font-weight:400;opacity:.6;font-size:.82em}
#magbox .magg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;margin:6px 0}
#magbox .magt{position:relative}
#magbox .magt .magimg{display:block;width:100%;height:96px;object-fit:cover;border-radius:10px;border:1.5px solid #ffffff40;background:#000;cursor:zoom-in}
#magbox .magt .magx{position:absolute;top:3px;right:3px;width:26px;height:26px;border-radius:50%;border:0;background:#000000b0;color:#fff;font-size:14px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
#magbox .magv{opacity:.65;font-size:13px;padding:6px 0}
#magbox .magb{display:flex;gap:8px}#magbox .magb .magadd{flex:1}`;
document.head.appendChild(st);
})();
