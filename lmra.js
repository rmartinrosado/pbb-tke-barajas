/* ===== v1357: LMRA · Evaluación de Riesgos del Último Minuto (18/12/2026) =====
   Protocolo de riesgos laborales DENTRO de la caja «Seguridad antes de intervenir» (data-k="SEG"),
   siempre la primera de la guía. El técnico valora el entorno seguro ANTES de tocar nada.
   · Los puntos se adaptan al TIPO de avería (gTipo: PAS / HZ / AAA / AAP).
   · Cada punto tiene DOS checks: Sí / No. Si se marca NO en alguno, salta una ventana STOP
     parpadeante con dos opciones: parar el trabajo o continuar bajo responsabilidad.
   · Se inserta tras el <summary>, antes de los pasos; sobrevive a SEG_HZ / SEG_REM (solo tocan la <ol>). ===== */
(function(){"use strict";
const S=document.createElement("style");S.textContent=`
.lmra{border:1px solid rgba(211,47,47,.40);background:rgba(211,47,47,.07);border-radius:12px;padding:10px 12px;margin:0 0 12px}
.lmrah{font:800 13px/1.25 inherit;color:#e53935;margin-bottom:4px}
.lmrai{font-size:12.5px;line-height:1.4;color:var(--tx);margin-bottom:6px}
.lmraban{display:none;align-items:center;gap:6px;background:#c62828;color:#fff;border-radius:10px;padding:7px 10px;font:800 12px/1.3 inherit;margin:2px 0 8px}
.lmra.lmrapar .lmraban{display:flex}
.lmrac{display:flex;flex-direction:column;gap:6px;padding:7px 0;border-top:1px solid rgba(211,47,47,.14);font-size:12.5px;line-height:1.35;color:var(--tx)}
.lmrac:first-of-type{border-top:0}
.lmrat{flex:1 1 auto}
.lmrac.lmno .lmrat{color:#c62828;font-weight:700}
.lmrasn{display:flex;gap:8px;align-self:flex-end}
.lmrasn button{min-width:52px;padding:5px 12px;border-radius:999px;border:1.5px solid var(--bd);background:var(--card);color:var(--mu);font:800 12px/1 inherit;-webkit-tap-highlight-color:transparent}
.lmrasn button.onsi{background:#2e7d32;border-color:#2e7d32;color:#fff}
.lmrasn button.onno{background:#c62828;border-color:#c62828;color:#fff}
.lmraf{font-size:11.5px;color:var(--mu);margin-top:7px;font-style:italic}
/* ventana STOP parpadeante */
.lmrastop{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:22px}
.lmrastop.on{display:flex}
.lmrastopb{max-width:340px;width:100%;border-radius:16px;padding:18px 18px 16px;text-align:center;background:#fff;border:4px solid #d32f2f;animation:lmrablink .7s steps(1,end) infinite}
@keyframes lmrablink{0%{border-color:#d32f2f;box-shadow:0 0 0 0 rgba(211,47,47,.55)}50%{border-color:#ff8a80;box-shadow:0 0 22px 6px rgba(211,47,47,.55)}100%{border-color:#d32f2f;box-shadow:0 0 0 0 rgba(211,47,47,.55)}}
.lmrastopt{font:900 30px/1 inherit;color:#d32f2f;letter-spacing:1px;animation:lmratxt .7s steps(1,end) infinite}
@keyframes lmratxt{50%{opacity:.25}}
.lmrastopm{font:800 14px/1.3 inherit;color:#111;margin:10px 0 4px}
.lmrastopd{font-size:12.5px;line-height:1.4;color:#444;margin-bottom:14px}
.lmrastopr{display:flex;flex-direction:column;gap:8px}
.lmrastopr button{padding:11px;border-radius:12px;border:0;font:800 13.5px/1 inherit;-webkit-tap-highlight-color:transparent}
.lmrastopp{background:#c62828;color:#fff}
.lmrastopc{background:#eceff1;color:#263238}`;
document.head.appendChild(S);

/* puntos base (todas las averías) */
const BASE=[
 ["Entorno","Zona balizada y despejada. Sin tránsito de vehículos, avión en contacto, repostaje ni personas en el radio de la pasarela."],
 ["Movimiento","La PBB no puede desplazarse sola: selector en MANUAL / MANTENIMIENTO, calzos o freno de ruedas, sin retorno autónomo activo."],
 ["Energía","Identificadas y consignadas las fuentes que afectan al trabajo. Tensión residual comprobada."],
 ["Atrapamiento y altura","Partes móviles bloqueadas. Bordes, túnel, cabina y cualquier trabajo en altura asegurados."],
 ["EPI","Los adecuados al trabajo: calzado, chaleco, guantes, gafas y casco si procede."],
 ["Entorno físico","Suelo sin derrames ni hielo. Viento, lluvia e iluminación aceptables para intervenir."],
 ["Comunicación","CGA / Responsable de Turno avisado y Nº de orden anotado. Puedo pedir ayuda y hay alguien localizable."]
];
/* punto específico según el tipo de avería (se inserta tras «Energía») */
const POR_TIPO={
 PAS:["Pasarela y rotonda","Zona bajo la pasarela, ruedas y rotonda despejadas y calzadas. Nadie en el radio de giro ni de traslación. 400 V / variadores sin tensión."],
 HZ:["Convertidor 400 Hz","Convertidor sin tensión (seta de emergencia o protección bajada). Es alta energía con riesgo de arco: ausencia de 200 V entre fases comprobada."],
 AAA:["Climatización / PCA","Equipo de aire sin tensión y despresurizado. Cuidado con partes calientes, ventiladores en giro y refrigerante."],
 AAP:["Climatización / PCA","Equipo de aire sin tensión y despresurizado. Cuidado con partes calientes, ventiladores en giro y refrigerante."]
};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function items(tipo){const t=POR_TIPO[tipo];const L=BASE.slice(0,3);if(t)L.push(t);return L.concat(BASE.slice(3))}
function buildLMRA(tipo){
 const fila=([t,d])=>`<div class="lmrac"><div class="lmrat"><b>${esc(t)}.</b> ${esc(d)}</div>`
  +`<div class="lmrasn" data-p="${esc(t)}"><button type="button" data-v="si">Sí</button><button type="button" data-v="no">No</button></div></div>`;
 return `<div class="lmra" data-tipo="${esc(tipo)}">`
  +`<div class="lmrah">🦺 LMRA · Evaluación de Riesgos del Último Minuto</div>`
  +`<div class="lmrai">Antes de tocar nada, valora el entorno y responde cada punto. Si algo no es seguro: <b>PARA</b>, asegura y reevalúa. Tienes derecho a no intervenir.</div>`
  +`<div class="lmraban">🛑 Trabajo detenido · resuelve la condición marcada como NO antes de intervenir</div>`
  +items(tipo).map(fila).join("")
  +`<div class="lmraf">Si cambian las condiciones durante la intervención, repite el LMRA.</div>`
  +`</div>`;
}

/* ventana STOP (una sola, reutilizada) */
let STOP;let filaStop=null;
function modal(){
 if(STOP)return STOP;
 STOP=document.createElement("div");STOP.className="lmrastop";STOP.id="lmrastop";
 STOP.innerHTML=`<div class="lmrastopb"><div class="lmrastopt">🛑 STOP</div>`
  +`<div class="lmrastopm"></div>`
  +`<div class="lmrastopd">Una condición de seguridad está marcada como <b>NO</b>. No deberías intervenir hasta resolverla.</div>`
  +`<div class="lmrastopr"><button type="button" class="lmrastopp">■ Parar el trabajo</button>`
  +`<button type="button" class="lmrastopc">Continuar bajo mi responsabilidad</button></div></div>`;
 document.body.appendChild(STOP);
 STOP.querySelector(".lmrastopp").onclick=()=>{const l=filaStop&&filaStop.closest(".lmra");if(l)l.classList.add("lmrapar");cerrar()};
 STOP.querySelector(".lmrastopc").onclick=cerrar;
 return STOP;
}
function cerrar(){if(STOP)STOP.classList.remove("on");try{navigator.vibrate&&navigator.vibrate(0)}catch(_){}}
function abrir(fila){filaStop=fila;modal();const p=(fila.querySelector(".lmrat>b")||{}).textContent||"Condición no segura";
 STOP.querySelector(".lmrastopm").textContent=p.replace(/\.$/,"")+": condición no segura";
 STOP.classList.add("on");try{navigator.vibrate&&navigator.vibrate([90,60,90])}catch(_){}}

/* un solo listener delegado (la caja se reconstruye con innerHTML) */
document.addEventListener("click",e=>{
 const b=e.target.closest(".lmra .lmrasn button");if(!b)return;
 const sn=b.parentElement,fila=b.closest(".lmrac"),caja=b.closest(".lmra");
 sn.querySelectorAll("button").forEach(x=>x.classList.remove("onsi","onno"));
 const no=b.dataset.v=="no";b.classList.add(no?"onno":"onsi");
 fila.classList.toggle("lmno",no);
 if(no)abrir(fila);
 else if(caja&&!caja.querySelector(".lmrac.lmno"))caja.classList.remove("lmrapar"); /* todo Sí → quita «trabajo detenido» */
},true);

function pon(){
 if(typeof view=="undefined"||view!="tec")return;
 if(document.documentElement.classList.contains("pbbAgOpen"))return; /* v1367: pausado con el chat del agente abierto */
 const seg=document.querySelector('#app details.gd[data-k="SEG"]');if(!seg)return;
 const ex=seg.querySelector(":scope>.lmra");
 /* v1360: sin OT asignada (guía completa) NO hay LMRA */
 if(typeof gOT=="undefined"||!gOT){if(ex)ex.remove();return}
 const tipo=(typeof gTipo!="undefined"&&gTipo)||"PAS";
 if(ex&&ex.dataset.tipo===tipo)return; /* ya está y es del mismo tipo */
 const wrap=document.createElement("div");wrap.innerHTML=buildLMRA(tipo);const el=wrap.firstElementChild;if(!el)return;
 if(ex){ex.replaceWith(el);return}
 const sm=seg.querySelector(":scope>summary");
 if(sm)sm.after(el);else seg.prepend(el);
}
/* v1358: rebote para no reinsertar el LMRA en cada micro-cambio del DOM (menos parpadeo) */
let plan=0;const pide=()=>{if(plan)return;plan=setTimeout(()=>{plan=0;try{pon()}catch(e){}},120)};
const ini=()=>{const ap=document.getElementById("app");if(!ap)return setTimeout(ini,300);
 new MutationObserver(pide).observe(ap,{childList:true});
 try{pon()}catch(e){}};
ini();
setInterval(()=>{try{pon()}catch(e){}},1500);
try{window.pbbLMRA=pon}catch(_){}
})();
