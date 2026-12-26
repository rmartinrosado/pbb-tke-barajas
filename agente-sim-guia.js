/* ===== v1428: el agente saca el croquis de FUNCIONAMIENTO (simulación) de la guía de campo, no un puente =====
   Cuando la pregunta pide «simulación / movimiento / funcionamiento / cómo funciona / secuencia» de un componente
   (y NO pide puente / soltar hilo / sacar la PBB), el agente responde con la MISMA simulación de la guía de campo
   (brazo, almena/giro, recogedor 400 Hz, bordes de ruedas, capota, hidráulica) y nunca con un puente/límite.
   Reutiliza los módulos existentes: las .gsim[data-sim] se auto-montan; m400 y capota se montan a mano;
   bordes lo montan solos bordes-ruedas.js + bordes-sim.js al ver el <details> con su título. */
(function(){"use strict";
 const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 /* intención de simulación / funcionamiento normal */
 const SIM=/(simulaci|animaci|secuencia|funcionamiento|como funciona|en movimiento|\bmovimiento\b)/;
 /* intención de puente / sacar la PBB → NO es simulación */
 const PTE=/(puente|puentea|soltar\s+(el\s+)?hilo|aislar|zona segura|sacar la (pbb|pasarela)|desatrac)/;
 function esSim(msg){const t=norm(msg);if(!t)return false;if(PTE.test(t))return false;return SIM.test(t)}
 /* componente → simulación de la guía de campo (primer acierto gana; orden importa) */
 const MAP=[
  {kw:/(brazo|autonivelad|nivelador|suelo basculante|basculante)/,tag:'<div class="gsim" data-sim="brazo"></div>',ti:"Brazo autonivelador · secuencia de P-A5 (folio 86)"},
  {kw:/(almena|contaje|conteo de giro|giro de (las )?rueda)/,tag:'<div class="gsim" data-sim="almena"></div>',ti:"Contaje de giro de ruedas (almena)"},
  {kw:/(recogedor|400 ?hz|400hz|manguera 400)/,tag:'<div class="gsim m4sim" data-sim="m400"></div>',ti:"Recogedor y contacto -400HZ"},
  {kw:/(borde|banda de rueda|bandas de rueda|t-?b5|t-?b6)/,tag:'<details class="sisd aggd" open><summary><b>Bordes de seguridad de ruedas (T-B5 / T-B6)</b></summary></details>',ti:"Bordes de seguridad de ruedas (T-B5 / T-B6)"},
  {kw:/(capota|dosel)/,tag:'<details class="sisd aggd" open><summary><b>Capota / dosel</b></summary></details>',ti:"Capota / dosel"},
  {kw:/(hidraulic|central hidraulic|\bbomba\b|cilindro|limitadora)/,tag:function(){return (typeof window.hidrSimHTML=="function")?window.hidrSimHTML():""},ti:"Hidráulica"}
 ];
 function pick(msg){if(!esSim(msg))return null;const t=norm(msg);return MAP.find(m=>m.kw.test(t))||null}
 window.agEsSim=function(msg){return esSim(msg)};
 window.agSimGuiaHTML=function(msg){const h=pick(msg);if(!h)return "";const tag=typeof h.tag=="function"?h.tag():h.tag;if(!tag)return "";
  return `<div class="agsimg"><div class="agsimh">📘 Guía de campo · funcionamiento de ${E(h.ti)}</div>${tag}<div class="agsimn">Croquis de funcionamiento normal del componente (guía de campo). No es un puente. · 🔍 Toca el dibujo para ampliar a pantalla completa (pellizca y arrastra).</div></div>`};
 /* montaje de las simulaciones sin observador propio (recogedor 400 Hz y capota); el resto se auto-montan */
 window.agSimGuiaMonta=function(root){try{if(!root||!root.querySelectorAll)return;
  root.querySelectorAll(".m4sim").forEach(el=>{try{window.m400Sim&&window.m400Sim(el)}catch(_){}});
  root.querySelectorAll("details.sisd").forEach(d=>{try{const b=d.querySelector(":scope>summary b");if(b&&/^capota/i.test((b.textContent||"").trim())&&window.capotaSim&&window.capotaSim.monta)window.capotaSim.monta(d)}catch(_){}})
 }catch(_){}};
 const st=document.createElement("style");st.textContent=".agsimg{border:2px solid #7cc4fa;border-radius:10px;padding:8px;margin:2px 0 6px;max-width:100%}.agsimg .agsimh{font-weight:800;margin-bottom:6px;font-size:.95em}.agsimg .agsimn{font-size:.82em;opacity:.8;margin-top:6px}";document.head.appendChild(st);
})();
