/* ===== v1199: Seguimiento OT · en las OT importadas desde la hoja (foto/PDF/Excel), debajo del recuadro de horas,
   una caja azul con la misma tipografía que la de horas con los técnicos que cubrieron ese turno y esa OT. ===== */
(function(){
 const st=document.createElement("style");st.textContent=`
.ohtec{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
 width:144px!important;max-width:none!important;min-height:30px;padding:3px 6px;border-radius:8px;border:1px solid currentColor;
 color:#60a5fa;background:#2563eb1f;line-height:1.05;text-align:center;margin:4px 0 0 auto}
.ohtec small{font-size:8px;font-weight:700;opacity:.8;letter-spacing:.3px}
.ohtec b{font-size:11.5px;font-weight:800;letter-spacing:-.2px;overflow-wrap:anywhere}
html.lt .ohtec{color:#1d4ed8;background:#3b82f61a}
#app .card.ot>.row.ohdx>.ohtec{grid-column:2!important;grid-row:3;justify-self:center;align-self:start;height:auto;margin:0}
.ohtec::after,.ohtec::before{content:none!important;display:none!important}
#app .card.ot>.row.ohdx.ohrow>.ohtec{grid-row:4}`;
 document.head.appendChild(st);
 const esc2=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const nombres=i=>{if(!i||!/importada/.test(i.origen||""))return "";
  const t=String(i.integrantes||i.tecnico||"").split(/\s*[,;\/+]\s*|\s+y\s+/i).map(x=>x.trim()).filter(Boolean);
  return [...new Set(t.map(x=>x.toUpperCase()))].join(" · ")};
 const pon=()=>{try{if(typeof SEGV!="function"||!SEGV()||!Array.isArray(inc))return;
  document.querySelectorAll("#app [data-ohm]").forEach(el=>{const i=inc.find(x=>x.id==el.dataset.ohm);const n=nombres(i);
   const ohm=el.closest(".ohm")||el;let c=ohm.nextElementSibling;const ya=c&&c.classList.contains("ohtec")?c:null;
   if(!n){if(ya)ya.remove();return}
   const h=`<small>TÉCNICOS${i.turno?" · "+esc2(String(i.turno).toUpperCase()):""}</small><b>${esc2(n)}</b>`;
   if(ya){if(ya.innerHTML!==h)ya.innerHTML=h;return}
   const d=document.createElement("span");d.className="ohtec";d.innerHTML=h;ohm.after(d)})}catch(e){}};
 let t=0;const mo=new MutationObserver(()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;pon()})});
 const ini=()=>{const a=document.getElementById("app");if(!a){setTimeout(ini,300);return}mo.observe(a,{childList:true,subtree:true});pon()};ini();
})();
