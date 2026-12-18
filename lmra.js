/* ===== v1356: LMRA · Evaluación de Riesgos del Último Minuto (18/12/2026) =====
   Montaje previo de un protocolo de riesgos laborales DENTRO de la caja «Seguridad antes de
   intervenir» (data-k="SEG"), siempre la primera de la guía. El técnico valora el entorno
   seguro ANTES de tocar nada. Se irá perfeccionando más adelante.
   · Se inserta justo tras el <summary>, antes de la lista de pasos de seguridad.
   · Sobrevive a las variantes SEG_HZ / SEG_REM (esas solo reescriben la <ol class="gol">). ===== */
(function(){"use strict";
const S=document.createElement("style");S.textContent=`
.lmra{border:1px solid rgba(211,47,47,.40);background:rgba(211,47,47,.07);border-radius:12px;padding:10px 12px;margin:0 0 12px}
.lmrah{font:800 13px/1.25 inherit;color:#e53935;margin-bottom:4px}
.lmrai{font-size:12.5px;line-height:1.4;color:var(--tx);margin-bottom:8px}
.lmrac{display:flex;gap:9px;align-items:flex-start;padding:5px 0;font-size:12.5px;line-height:1.35;color:var(--tx);cursor:pointer;-webkit-tap-highlight-color:transparent}
.lmrac input{margin-top:1px;width:18px;height:18px;flex:none;accent-color:#e53935}
.lmrac span{flex:1 1 auto;min-width:0}
.lmrac input:checked+span{color:var(--mu)}
.lmraf{font-size:11.5px;color:var(--mu);margin-top:7px;font-style:italic}`;
document.head.appendChild(S);

const ITEMS=[
 ["Entorno","Zona balizada y despejada. Sin tránsito de vehículos, avión en contacto, repostaje ni personas en el radio de la pasarela."],
 ["Movimiento","La PBB no puede desplazarse sola: selector en MANUAL / MANTENIMIENTO, calzos o freno de ruedas, sin retorno autónomo activo."],
 ["Energía","Identificadas y consignadas las fuentes que afectan al trabajo (400 V, 220 V SAI, hidráulico presurizado). Tensión residual comprobada."],
 ["Atrapamiento y altura","Partes móviles bloqueadas. Bordes, túnel, cabina y cualquier trabajo en altura asegurados."],
 ["EPI","Los adecuados al trabajo: calzado, chaleco, guantes, gafas y casco si procede."],
 ["Entorno físico","Suelo sin derrames ni hielo. Viento, lluvia e iluminación aceptables para intervenir."],
 ["Comunicación","CGA / Responsable de Turno avisado y Nº de orden anotado. Puedo pedir ayuda y hay alguien localizable."]
];
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
const LMRA=`<div class="lmra">`
 +`<div class="lmrah">🦺 LMRA · Evaluación de Riesgos del Último Minuto</div>`
 +`<div class="lmrai">Antes de tocar nada, párate y valora el entorno. Si algo no es seguro: <b>PARA</b>, asegura y reevalúa. Tienes derecho a no intervenir.</div>`
 +ITEMS.map(([t,d])=>`<label class="lmrac"><input type="checkbox"><span><b>${esc(t)}.</b> ${esc(d)}</span></label>`).join("")
 +`<div class="lmraf">Si cambian las condiciones durante la intervención, repite el LMRA.</div>`
 +`</div>`;

function pon(){
 if(typeof view=="undefined"||view!="tec")return;
 const seg=document.querySelector('#app details.gd[data-k="SEG"]');if(!seg)return;
 if(seg.querySelector(":scope>.lmra"))return;
 const wrap=document.createElement("div");wrap.innerHTML=LMRA;const el=wrap.firstElementChild;if(!el)return;
 const sm=seg.querySelector(":scope>summary");
 if(sm)sm.after(el);else seg.prepend(el);
}
const ini=()=>{const ap=document.getElementById("app");if(!ap)return setTimeout(ini,300);
 new MutationObserver(()=>{try{pon()}catch(e){}}).observe(ap,{childList:true,subtree:true});
 try{pon()}catch(e){}};
ini();
setInterval(()=>{try{pon()}catch(e){}},1200);
try{window.pbbLMRA=pon}catch(_){}
})();
