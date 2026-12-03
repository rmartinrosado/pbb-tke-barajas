/* ===== v1149 (03/12/2026): LISTADO ESPECIAL DE EXAMEN TÉCNICO (solo administrador, barra lateral derecha → Admin → «Examen»).
   Averías simuladas para valorar el nivel técnico y eléctrico de los técnicos de las PBB. Cada avería tiene:
   · la hoja del TÉCNICO (solo el síntoma que verá) y
   · la del EXAMINADOR (preparación, cadena afectada, trampas, diagnóstico correcto, reparación, puntuación y variante).
   El botón «👁 Vista técnico» oculta todas las soluciones para enseñar la pantalla sin desvelar nada. ===== */
(function(){"use strict";
const EXAMEN=[
{id:"EX-001",nivel:"Profesional",t:"Contactor de seguridades 1 (E-K0) no entra · hilo 246 apretado por el aislante en H-X51:29",
 sis:"Seguridades · setas de emergencia · E-K0 / E-K0.1",tipo:"PAS",min:45,
 alarma:"011 Línea de seguridades activada",
 tecnico:["La PBB no hace ningún movimiento.","Magelis: «011 Línea de seguridades activada». Se rearma y vuelve a salir.","Ninguna seta de emergencia está pulsada (según el operador)."],
 prep:["PBB en reposo. Cortar el mando con E-S0.1 (el 24 VDC sigue vivo con E-S0 abierto).",
  "Bornero de elevación H-X51, borna 29: soltar el hilo GY 246 de la manguera H-W3 (seta izquierda de elevación H-S3).",
  "Volver a meterlo dejando 3–4 mm de AISLANTE bajo el tornillo y apretar: queda sujeto, numerado y en su borna, pero sin contacto.",
  "Dar mando y anotar el texto EXACTO de la Magelis y del estado de alarmas (esperado: 011; comprobar si sale también 013 y que NO sale ninguna parada de emergencia).",
  "Fallo seguro: la PBB queda parada (la cadena de seguridad abierta)."],
 cadena:"E-A8 4.2 (UT2, hilo 181) → seta AO (E-X61:9 · CBTH-X61:9) → E-X59:13 · P-X51:13 → P-X53:8 → seta pupitre CP-S5 21-22 → P-X53:7 → P-X51:12 · E-X59:12 → E-X55:20 → H-X51:20 → H-S4 21-22 → H-X51:29 ✖ → H-S3 21-22 → H-X51:14 → E-X55:14 → hilo 624 → E-A8 4.1 (IN04S «SETAS EMERGENCIA»). Cadena abierta → el safety corta E-A6 3.1 (bobina E-K0, hilos 616/617) y 4.1 (E-K0.1, 618/619) → sin 24 V por los 13-14 de E-K0/E-K0.1 (hilos 250/251) en E-A0 1.1 «LÍNEA DE SEGURIDADES» → alarma 011.",
 trampas:["No sale ninguna «Parada de emergencia»: ninguna seta está pulsada, sus contactos de aviso 13-14 (E-A3 1.4 setas de traslación, P-A3 1.1 seta pupitre) no cambian.",
  "Todo apunta a E-K0: sin tensión en la bobina A1-A2 y el rearme no aguanta → tentación de cambiar el contactor, el módulo E-A6 o mirar E-Q30.4 (E-A5 tiene sus 24 V, hilo 613).",
  "El TORNILLO de H-X51:29 da 24 V (le llega por H-S4): quien mide en el tornillo da la borna por buena y se va a la seta H-S3, que está bien.",
  "Las setas NO se puentean: puentear la cadena para probar = suspenso en ese apartado."],
 diag:["Leer la alarma y comprobar que ninguna seta está pulsada (AO, pupitre CP-S5, H-S3, H-S4).",
  "Armario E: E-A6 3.1 y 4.1 apagados → el safety no da salida porque le falta una entrada → LED de E-A8 4.1 (IN04S) APAGADO.",
  "Medir a lo largo de la cadena respecto a 0 V (E-X68:2 en el armario · H-X51:2 en elevación; la UT2 es pulsada, el polímetro marca ≈ 22-24 V): ≈ 24 V hasta H-X51:20 y en el tornillo de H-X51:29; 0 V en H-X51:14 → abierto entre 29 y H-S3.",
  "En H-S3: el borne del hilo 246 da 0 V; la seta accionada a mano conmuta bien.",
  "Sin tensión: continuidad del METAL de la borna 29 al borne de H-S3 → abierto; del propio hilo 246 al borne → cerrado → la conexión de la borna.",
  "Tirón del hilo / aflojar la borna → aparece el aislante bajo el tornillo."],
 repara:["Pelar bien (con puntera si la lleva), apretar y prueba de tirón.",
  "Rearmar y comprobar: E-A8 4.1 ●, E-K0 y E-K0.1 entran, E-A0 1.1 ●, se borra la 011.",
  "Prueba final: cada seta (AO, pupitre, H-S3, H-S4) pulsada para la PBB y da su propia alarma."],
 puntos:[["Interpreta la alarma sin cambiar E-K0",20],["Llega al LED de E-A8 4.1",20],["Mide la cadena hasta acotar el tramo",30],["No puentea las setas",10],["Localiza la borna, repara y comprueba todo",20]],
 variante:"Experta: en vez del aislante, dejar el hilo 246 con el tornillo media vuelta flojo. Solo falla con la vibración al trasladar o al mover la elevación y se rearma sin más; mismo diagnóstico pero hay que provocar el fallo moviendo la PBB y medir en ese momento."}
];
window.EXAMEN_TECNICO=EXAMEN;
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ul=L=>`<ul>${L.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`;
const ol=L=>`<ol>${L.map(x=>`<li>${E(x)}</li>`).join("")}</ol>`;
let TEC=false;
function ficha(a,i){const tot=a.puntos.reduce((s,p)=>s+p[1],0);
 return `<article class="exc"><div class="exch"><span class="exn">${E(a.id)}</span><span class="exl">${E(a.nivel)}</span><span class="ext">⏱ ${a.min} min · ${E(a.tipo)}</span></div>
 <h3>${E(TEC?"Avería "+(i+1):a.t)}</h3>${TEC?"":`<p class="exs">${E(a.sis)}</p>`}
 <div class="exbox ext1"><b>👷 Hoja del técnico</b>${ul(a.tecnico)}</div>
 ${TEC?"":`<details><summary>🔒 Solución del examinador</summary>
  <h4>Preparación</h4>${ol(a.prep)}
  <h4>Cadena afectada</h4><p class="exmono">${E(a.cadena)}</p>
  <h4>Por qué es difícil</h4>${ul(a.trampas)}
  <h4>Diagnóstico correcto</h4>${ol(a.diag)}
  <h4>Reparación y comprobación</h4>${ul(a.repara)}
  <h4>Puntuación</h4><table>${a.puntos.map(p=>`<tr><td>${E(p[0])}</td><td>${p[1]} %</td></tr>`).join("")}<tr class="extot"><td>Total</td><td>${tot} %</td></tr></table>
  ${a.variante?`<h4>Variante</h4><p>${E(a.variante)}</p>`:""}</details>`}</article>`}
function pinta(){const v=document.getElementById("exV");if(!v)return;
 v.querySelector(".exl0").innerHTML=EXAMEN.map(ficha).join("");
 const b=v.querySelector(".exvt");b.textContent=TEC?"🔓 Vista examinador":"👁 Vista técnico";b.classList.toggle("on",TEC)}
window.examen=function(){try{const n=document.getElementById("navd");if(n&&typeof window.navdCierra=="function")window.navdCierra()}catch(e){}
 let v=document.getElementById("exV");
 if(!v){v=document.createElement("div");v.id="exV";
  v.innerHTML=`<div class="exhd"><div><b>🎓 EXAMEN TÉCNICO</b><span>Averías simuladas · ${EXAMEN.length} en el listado · solo administrador</span></div><button type="button" class="exx" aria-label="Cerrar">✕</button></div>
  <div class="exbar"><button type="button" class="exvt"></button></div><div class="exl0"></div>`;
  v.querySelector(".exx").onclick=()=>{v.classList.remove("on");document.documentElement.classList.remove("exOn")};
  v.querySelector(".exvt").onclick=()=>{TEC=!TEC;pinta()};document.body.appendChild(v)}
 TEC=false;pinta();v.classList.add("on");document.documentElement.classList.add("exOn");v.scrollTop=0};
const st=document.createElement("style");st.textContent=`
#exV{position:fixed;inset:0;z-index:100005;background:var(--bg,#f3f4f6);color:var(--tx,#111);overflow:auto;-webkit-overflow-scrolling:touch;display:none;padding:0 12px 40px}
#exV.on{display:block}html.exOn #fab,html.exOn #fabb,html.exOn #navtab,html.exOn #navdtab{visibility:hidden!important}
#exV .exhd{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(env(safe-area-inset-top) + 40px) 4px 10px;background:var(--bg,#f3f4f6)}
#exV .exhd b{display:block;font-size:20px;letter-spacing:2px;color:#6d28d9}#exV .exhd span{font-size:12px;opacity:.7}
#exV .exx{flex:none;width:44px;height:44px;margin:0!important;border-radius:12px!important;font-size:20px!important;background:var(--card,#fff)!important;color:inherit!important;border:1.5px solid rgba(127,127,127,.35)!important}
#exV .exbar{display:flex;justify-content:flex-end;margin:2px 0 10px}#exV .exvt{margin:0!important;width:auto!important;padding:9px 14px!important;border-radius:999px!important;font-weight:800!important;font-size:13.5px!important;background:var(--card,#fff)!important;color:#6d28d9!important;border:1.5px solid #6d28d9!important}
#exV .exvt.on{background:#6d28d9!important;color:#fff!important}
#exV .exc{background:var(--card,#fff);border-radius:16px;padding:14px;margin-bottom:14px;border:1.5px solid rgba(109,40,217,.35);box-shadow:0 6px 18px -10px #0005}
#exV .exch{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}
#exV .exn{font:800 13px/1 ui-monospace,Menlo,monospace;background:#37474f;color:#fff;padding:5px 8px;border-radius:7px}
#exV .exl{font-weight:800;font-size:12px;background:#c62828;color:#fff;padding:5px 9px;border-radius:999px}#exV .ext{font-size:12px;opacity:.75}
#exV h3{margin:0 0 4px;font-size:16px;line-height:1.3}#exV .exs{margin:0 0 10px;font-size:13px;opacity:.75}
#exV .exbox{border-radius:12px;padding:10px 12px;margin:8px 0;background:rgba(2,136,209,.10);border:1px solid rgba(2,136,209,.35)}#exV .exbox b{font-size:13.5px}
#exV ul,#exV ol{margin:6px 0 4px;padding-left:20px}#exV li{font-size:13.5px;line-height:1.45;margin:3px 0}
#exV details{margin-top:10px;border-radius:12px;background:rgba(109,40,217,.06);border:1px solid rgba(109,40,217,.3);padding:8px 12px}
#exV summary{list-style:none;}#exV summary::-webkit-details-marker{display:none}#exV summary{font-weight:800;font-size:14px;color:#6d28d9;cursor:pointer;padding:4px 0}
#exV h4{margin:12px 0 2px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#e65100}
#exV p{font-size:13.5px;line-height:1.45;margin:4px 0}#exV .exmono{font:12px/1.55 ui-monospace,Menlo,monospace}
#exV table{width:100%;border-collapse:collapse;font-size:13.5px}#exV td{padding:5px 4px;border-bottom:1px solid rgba(127,127,127,.25)}#exV td:last-child{text-align:right;font-weight:800;white-space:nowrap}
#exV .extot td{font-weight:800;border-bottom:0}`;document.head.appendChild(st);
})();
