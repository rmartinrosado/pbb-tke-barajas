/* ===== v1116 (02/12/2026): MENSAJE FLOTANTE al tocar una ficha de OT del Panel de control.
   · Ficha VERDE (OT iniciada, llegada a la posición sin registrar): sale el mensaje flotante «REGISTRA LA LLEGADA A LA POSICIÓN»
     con el botón «HE LLEGADO A LA POSICIÓN» (graba la hora de llegada) y la indicación de que, antes de actuar, se entra en
     SEGUIMIENTO OT. Tras registrar la llegada se abre esa OT en Seguimiento.
   · Resto de fichas del Panel: mensaje flotante «ACTÚA EN SEGUIMIENTO» con el botón para abrir la OT en Seguimiento.
   Las fichas del Panel siguen sin dejar actuar: solo se actúa en Seguimiento. ===== */
(function(){"use strict";
const st=document.createElement("style");st.textContent=`
#llegAv{position:fixed;inset:0;z-index:100004;display:none;align-items:center;justify-content:center;padding:18px;background:#0008;
 -webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
#llegAv.on{display:flex}
html.lgAvOn #fab,html.lgAvOn #fabb,html.lgAvOn #fabp,html.lgAvOn .fabp{visibility:hidden!important}
#llegAv .lgbox{width:100%;max-width:420px;box-sizing:border-box;border-radius:18px;padding:18px 16px 14px;background:#fff;color:#111;
 border:3px solid #16a34a;box-shadow:0 18px 50px #0007;animation:lgin .22s ease-out}
#llegAv .lgbox.seg{border-color:#7c3aed}
@keyframes lgin{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}
#llegAv .lgot{display:flex;align-items:baseline;gap:10px;margin-bottom:6px}
#llegAv .lgot b{font:900 30px/1 system-ui,-apple-system,sans-serif}
#llegAv .lgot span{font:700 13px/1.2 system-ui,-apple-system,sans-serif;color:#555}
#llegAv .lgti{font:900 17px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.4px;color:#15803d;margin:6px 0 4px}
#llegAv .lgbox.seg .lgti{color:#6d28d9}
#llegAv .lgtx{font:500 14.5px/1.35 system-ui,-apple-system,sans-serif;color:#333;margin:0 0 12px}
#llegAv .lgpa{display:flex;flex-direction:column;gap:6px;margin:0 0 14px;padding:10px 12px;border-radius:12px;background:#f3f4f6;
 font:600 13.5px/1.3 system-ui,-apple-system,sans-serif;color:#222}
#llegAv .lgpa i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-right:8px;
 border-radius:50%;background:#16a34a;color:#fff;font-weight:900;font-size:12px;flex:none}
#llegAv .lgpa div{display:flex;align-items:center}
#llegAv .lgpa div.s i{background:#7c3aed}
#llegAv button{display:block;width:100%;border:0;border-radius:14px;padding:14px 10px;margin-top:8px;
 font:900 15px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:.5px;cursor:pointer}
#llegAv button:active{transform:scale(.98)}
#llegAv .lgok{background:#16a34a;color:#fff;animation:lgpul 1s infinite}
@keyframes lgpul{50%{box-shadow:0 0 0 6px #16a34a40}}
#llegAv .lgsg{background:#7c3aed;color:#fff}
#llegAv .lgno{background:#e5e7eb;color:#333;font-weight:700}`;
document.head.appendChild(st);
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pend=i=>{try{return typeof llegPend=="function"&&llegPend(i)}catch(e){return false}};
let caja=null,otId=null;
function cierra(){if(caja)caja.classList.remove("on");document.documentElement.classList.remove("lgAvOn");otId=null}
function irSeg(id){cierra();try{if(typeof abrirSegOT=="function")abrirSegOT(id);else go("track","todas")}catch(e){}}
function abre(i,enSeg){
 if(!caja){caja=document.createElement("div");caja.id="llegAv";caja.setAttribute("role","dialog");caja.setAttribute("aria-modal","true");
  caja.addEventListener("click",e=>{if(e.target===caja)cierra()});document.body.appendChild(caja)}
 otId=i.id;const p=pend(i);
 const cab=`<div class="lgot"><b>${E(i.pos||"")}</b><span>${E(i.tipo||"")} · OT ${E(i.orden||"")}<br>${E(i.desc||"").slice(0,90)}</span></div>`;
 caja.innerHTML=p?`<div class="lgbox">${cab}
   <div class="lgti">REGISTRA LA LLEGADA A LA POSICIÓN</div>
   <p class="lgtx">Antes de actuar sobre esta OT tienes que registrar la llegada a la posición.</p>
   <div class="lgpa"><div><i>1</i>Registra la llegada: «He llegado a la posición».</div><div class="s"><i>2</i>Actúa sobre la OT en SEGUIMIENTO OT.</div></div>
   <button type="button" class="lgok">HE LLEGADO A LA POSICIÓN</button>
   <button type="button" class="lgsg">IR A SEGUIMIENTO OT</button>
   <button type="button" class="lgno">Ahora no</button></div>`
  :`<div class="lgbox seg">${cab}
   <div class="lgti">ACTÚA EN SEGUIMIENTO OT</div>
   <p class="lgtx">Desde el Panel de control no se actúa sobre las OT. Para actuar, entra en SEGUIMIENTO OT.</p>
   <button type="button" class="lgsg">IR A SEGUIMIENTO OT</button>
   <button type="button" class="lgno">Ahora no</button></div>`;
 const id=i.id;
 const ok=caja.querySelector(".lgok");if(ok)ok.onclick=()=>{try{llegada(id)}catch(e){}if(enSeg)cierra();else irSeg(id)};
 const sg=caja.querySelector(".lgsg");if(enSeg){sg.remove();const s2=caja.querySelector(".lgpa .s");if(s2)s2.lastChild.textContent="Después, actúa sobre la OT aquí en SEGUIMIENTO OT."}else sg.onclick=()=>irSeg(id);
 caja.querySelector(".lgno").onclick=cierra;
 caja.classList.add("on");document.documentElement.classList.add("lgAvOn");try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
}
window.llegAviso=id=>{const i=(typeof inc!="undefined"?inc:[]).find(x=>String(x.id)==String(id));if(i)abre(i)};
/* toque en una ficha del Panel de control (tarjetas con data-hoid) */
window.addEventListener("click",e=>{
 try{if(typeof view!="undefined"&&view!="dash")return}catch(_){}
 const c=e.target.closest&&e.target.closest(".card[data-hoid]");if(!c)return;
 const i=(typeof inc!="undefined"?inc:[]).find(x=>String(x.id)==c.dataset.hoid);if(!i||i.estado!="abierta")return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();abre(i)},true);
/* en Seguimiento, al tocar algo bloqueado de una ficha sin llegada (llegada-prio.js avisa con «Marca primero la llegada»):
   el mismo mensaje flotante en vez del aviso corto, sin el botón de ir a Seguimiento */
let ultLleg=null;
window.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest(".card[data-lleg]");ultLleg=c?c.dataset.lleg:null},{capture:true,passive:true});
try{const om=window.msg;if(typeof om=="function")window.msg=function(t){
 if(ultLleg&&/^Marca primero la llegada/.test(String(t||""))){const i=(typeof inc!="undefined"?inc:[]).find(x=>String(x.id)==ultLleg);if(i&&pend(i)){abre(i,true);return}}
 return om.apply(this,arguments)}}catch(e){}
})();
