/* ===== v528: BAJAR PORTÓN para sacar la PBB con AAA y HZ conectados (16/11/2026) =====
   En la PRIMERA ACTUACIÓN EN CAMPO (caja roja), justo después del punto 1, cuando haya que trasladar o sacar la pasarela
   rápidamente, sale un recuadro amarillo parpadeando y, la primera vez en cada OT, un aviso emergente:
     «BAJAR PORTÓN o anular el inductivo de cierre de portón»
   Con el portón abajo se permite la traslación HACIA ATRÁS de la PBB con los servicios auxiliares AAA (PCAir) y HZ (400 Hz)
   conectados al avión.
   Datos del esquema rev. J (folios 52, 57, 68, 84):
   · Pulsador BAJAR PORTÓN CP-S30 → P-A4 IN 8.4 · salida E-A1 OUT32 (8.4) → relé E-K81/2.
   · Sensor portón enrollable C-S9 (inductivo M12, cable P-W21) → E-A8 IN 1.1 (DIS01, LED 1 encendido con el portón abajo):
     BN +24 V = P-X92.1:1 (EP-W4 c1 → E-X68.1:1 → E-X68:6 hilo 613) · BK señal = P-X92.1:2 (EP-W4 c2 → E-X68.1:2 hilo 377 → E-A8 1.1)
     · BU 0 V = P-X92.2:3 (EP-W4 c3 → E-X68.1:3 hilo 620 → E-A8 1.3).
   · Magelis / RCS: 242 «Portón abierto» (advertencia), 049 «Fallo en el motor del portón», 108 «Retén del portón activado». ===== */
(function(){
"use strict";
const nrm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
/* v652: solo cuando la OT es de PASARELA BLOQUEADA, NO TRASLADA o hay que actuar en el MOVIMIENTO de la PBB.
   Se mira solo el texto de la OT (no el de la caja, que menciona conectores, mangueras, AAA/HZ… en casi todas las OT).
   Nunca en avisos de cámaras / RCS (vídeo, imagen, IP, switch) si no hablan además de bloqueo o movimiento. */
const RE=/bloquead|bloqueo|no trasla|no se trasla|sin traslac|trasla(cion|da|dar|r)|no (se )?(mueve|maniobra|eleva|gira|retrae|extiende|avanza|retrocede)|no (hay|tiene) movimiento|sin movimiento|recuperar la pasarela|mover la pasarela|sacar la pasarela|retirar la pasarela|desatrac|parada de emergencia|seta|seguridades|bumper|antiatrap|zapata|final de carrera|fin de carrera|limite/;
const CAM=/camara|video|imagen|\bip\b|\bpoe\b|grabador/;
const otAct=()=>{try{return typeof gOT!="undefined"&&gOT&&typeof inc!="undefined"?inc.find(x=>x.id==gOT):null}catch(e){return null}};
const LIMP=t=>typeof window.segLimpia=="function"?window.segLimpia(t):t;
const otTxt=i=>i?nrm([i.desc,i.def,LIMP(__oc(i.obs)),LIMP(i.com)].filter(Boolean).join(" ")):""; /* v610: sin las frases que descartan */
const remota=i=>i&&/^(538|539|580|581|582)$/.test(String(i.pos));
const CUERPO=`<div class="ptn-t">⚠️ BAJAR PORTÓN de CABINA o anular el sensor del portón C-S9</div>
<div class="ptn-s">Permite la <b>traslación HACIA ATRÁS</b> de la PBB con los servicios auxiliares <b>AAA</b> y <b>HZ</b> conectados al avión.</div>`;
/* v1079: vuelve la ANULACIÓN del sensor del portón C-S9 (pedido 01/12/2026) con su croquis en el PLC (1ª opción) y el puente
   en el bornero del pupitre (2ª opción). Datos rev. J: C-S9 → E-A8 IN 1.1 (IN01S, hilo 377); se alimenta del +24 V común
   (hilo 613, E-X68:6) y su canal NO tiene UT (E-A8 1.2 sin hilo): el puente es IN 1.1 ↔ +24 V hilo 613. */
/* v1081: validado en campo (01/12/2026): hilo 377 soltado y puente 1.1 ↔ 1.2 (UT1) → sin 108 y LED 1 encendido */
const CS9={mod:"E-A8",b1:"1.1",b2:"1.2",k1:"IN01S",k2:"UT1",d:"SENSOR PORTÓN C-S9 · hilo 377"};
/* v1089: plegado (en OT de otro elemento no debe verse un segundo croquis de puente); texto reducido a lo que sirve para sacar la PBB ya (fuera la alternativa 1.1 ↔ E-X68:6, sin validar en campo) */
const SEGUNDA=`<details class="ptn-d2"><summary>2ª opción · bornero del pupitre (para localizar el tramo)</summary>
<div class="ptn-s">Puente <b>P-X92.1:1</b> (BN, +24 V) ↔ <b>P-X92.1:2</b> (BK, señal). Si enciende el LED 1 de E-A8 → falla el C-S9 o su cable P-W21; si no → tramo pupitre-armario (EP-W4 / E-X68.1).</div></details>`;
function anula(){let svg="";try{if(typeof croquisPuente=="function")svg=croquisPuente(CS9,5)}catch(e){svg=""}
 return `<details class="ptn-d"><summary>🔌 Si falla el sensor del portón C-S9 · anularlo (puente)</summary>
<div class="ptn-s"><b>Solo con el portón ABAJO y CERRADO.</b> Soltar el <b>hilo 377</b> de <b>E-A8 1.1</b> y aislarlo; puente <b>1.1</b> (IN01S) ↔ <b>1.2</b> (UT1). Comprobar <b>LED 1 encendido</b> y sin la 108. Mover con un compañero vigilando.</div>
${svg?`<div class="gcri">${svg}</div>`:""}${SEGUNDA}</details>`}
/* v1089: en la OT del PROPIO sensor del portón la caja roja ya trae el puente E-A8 1.1 ↔ 1.2 con su croquis: no se repite el
   recuadro (salía el mismo croquis dos veces); al puente se le añade solo la condición, el hilo a soltar y la 2ª opción */
function fusiona(box){const pu=[...box.querySelectorAll(".puit")].find(x=>!x.closest("details.pamed,.ptn")&&/C-S9/.test((x.querySelector("b")||{}).textContent||"")&&x.querySelector(".puac"));
 if(!pu)return false;if(pu.querySelector(".ptnc"))return true;
 const ac=pu.querySelector(".puac");ac.insertAdjacentHTML("afterend",`<div class="ptnc"><b>Solo con el portón ABAJO y CERRADO.</b> Antes, soltar el <b>hilo 377</b> de 1.1 y aislarlo. Con el puente, sin la 108 en la Magelis.</div>`);
 const cr=pu.nextElementSibling&&pu.nextElementSibling.classList.contains("ppl")?pu.nextElementSibling:null;
 (cr||pu).insertAdjacentHTML(cr?"afterend":"beforeend",`<div class="ptnc2">${SEGUNDA}</div>`);return true}
function recuadro(){return `<div class="ptn ptnb">${CUERPO}${anula()}</div>`}
/* recuadro tras el punto 1 de cada caja roja de primera actuación */
/* v663: nunca en averías de HZ (convertidor 400 Hz): tipo HZ, equipo HZ o el aviso habla de 400 Hz / HZ / GPU */
const esHZ=i=>{if(!i)return false;if(String(i.tipo||"").toUpperCase()=="HZ")return true;if((i.equipos||[]).some(e=>String(e).toUpperCase()=="HZ"))return true;
 return /\b400 ?hz\b|\bhz\b|\bgpu\b|convertidor de frecuencia|convertidor 400/.test(otTxt(i))};
/* v674: caja «BAJAR PORTÓN de CABINA» (y su aviso emergente) DESACTIVADA de momento. Para volver a mostrarla: PORTON_ON=true */
const PORTON_ON=true; /* v1079: activada de nuevo, con la anulación del C-S9 */
function aplica(box,i){if(!PORTON_ON)return false;if(remota(i))return false;if(esHZ(i))return false;if(typeof window.otSoloAlum=="function"&&window.otSoloAlum(i))return false; /* v610: no en OT de alumbrado (gálibo, luces, caldeo) */const t=i?otTxt(i):nrm((box.querySelector(".pucab")||box).textContent);
 /* v1101 (01/12/2026): el aviso «BAJAR PORTÓN / anular C-S9» solo en las OT del PORTÓN o en un BLOQUEO SIN CAUSA localizada
    (antes salía en cualquier bloqueo: bumper, seta, antiatrapamiento, final de carrera…) */
 if(/porton|retenedor|retén|reten del|c-?s9|c-?ger7|\b108\b|\b242\b/.test(t))return true;
 if(!i||typeof window.insEsBloqueo!="function"||!window.insEsBloqueo(i))return false;
 if(!RE.test(t))return false;
 /* cámaras / RCS: solo si además hay bloqueo o falta de movimiento explícitos */
 if(CAM.test(t)&&!/bloquead|bloqueo|no (se )?(trasla|mueve|maniobra)|sin movimiento/.test(t))return false;return true}
function inserta(){const cabs=document.querySelectorAll(".pucab");let nuevo=null;
 cabs.forEach(cab=>{if(!/PRIMERA ACTUACI|1ª ACTUACI/i.test(cab.textContent))return;const box=cab.parentElement;if(!box||box.querySelector(":scope .ptnb,:scope .ptnc"))return;
  const i=otAct();
  if(fusiona(box)){if(aplica(box,i))nuevo=nuevo||i||{id:"sos"};return}
  if(!aplica(box,i))return;
  const p1=[...box.querySelectorAll(".puac")].find(x=>/^\s*1[.)]\s/.test(x.textContent)&&/recuperar la pasarela|maniobra|trasla|bypass|cerrar|carro|manual|mover|selector|enrollar/i.test(x.textContent))
   ||[...box.querySelectorAll(".puac")].find(x=>/^\s*1[.)]\s/.test(x.textContent));
  /* v631: si hay puente provisional va SIEMPRE primero: sin punto 1 reconocible, el recuadro va al final de la caja (tras el puente), nunca delante */
  if(p1)p1.insertAdjacentHTML("afterend",recuadro());else box.insertAdjacentHTML("beforeend",recuadro());nuevo=nuevo||i||{id:"sos"}});
 if(nuevo)emergente(nuevo)}
function emergente(i){const k="ptn_pop_"+(i.id||"x");try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(e){}
 if(document.getElementById("ptnpop"))return;const d=document.createElement("div");d.id="ptnpop";d.className="ptnpop";d.setAttribute("role","alertdialog");
 d.innerHTML=`<div class="ptn">${CUERPO}<div class="ptn-bs"><button class="pri" onclick="document.getElementById('ptnpop').remove()">Entendido</button></div></div>`;
 document.body.appendChild(d);try{navigator.vibrate&&navigator.vibrate([200,120,200])}catch(e){}}
let t=0;new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;try{inserta()}catch(e){console.warn("porton",e)}},200)}).observe(document.body,{childList:true,subtree:true});
setTimeout(()=>{try{inserta()}catch(e){}},600);
window.portonHTML=recuadro;
const st=document.createElement("style");st.textContent=`
.ptn{margin:8px 0;padding:9px 11px;border:2.5px solid #f2c200;border-radius:10px;background:#fff6c2;color:#3a2e00;animation:ptnP 1s steps(1,end) infinite}
.ptn .puac,.ptn summary{color:#3a2e00}
@keyframes ptnP{50%{background:#ffe24d;border-color:#c99a00}}
@media (prefers-reduced-motion:reduce){.ptn{animation:none}}
.ptn-t{font-weight:900;font-size:15px;line-height:1.25;letter-spacing:.01em}
.ptn-s{font-size:13px;line-height:1.35;margin-top:3px}
.ptn-d{margin-top:6px}.ptn-d2{margin-top:6px}.ptn-d2>summary{cursor:pointer;font-weight:800;font-size:13px;list-style:none}.ptn-d2>summary::-webkit-details-marker{display:none}
.ptnc{margin:6px 0;padding:6px 9px;border-left:4px solid #f2c200;background:#fff6c2;color:#3a2e00;border-radius:6px;font-size:13.5px;line-height:1.35}
.ptnc2{margin:6px 0 8px;padding:4px 10px;border:1.5px dashed var(--bd,#999);border-radius:10px}.ptn-d>summary{cursor:pointer;font-weight:800;font-size:13px}
.ptn-svg{display:block;width:100%;max-width:380px;margin:6px auto;background:#fffbe6;border-radius:8px}
.ptn-z{font:800 8px sans-serif;fill:#6b5a00;letter-spacing:.04em}.ptn-zl{stroke:#b9a24a;stroke-width:1.2;stroke-dasharray:5 4}
.ptn-plc{fill:#f2c200;stroke:#a68400}.ptn-b{font:800 9px sans-serif;fill:#111}.ptn-s2{font:600 7.5px sans-serif;fill:#4a3d00}
.ptn-w{stroke:#222;stroke-width:1.3}.ptn-reg{fill:#1565c033;stroke:#1565c0}.ptn-bn{fill:#fff;stroke:#1565c0;stroke-width:1.5}.ptn-bt{font:800 9px sans-serif;fill:#111}
.ptn-sen{fill:#e3e7ee;stroke:#555}.ptn-pte{fill:none;stroke:#e53935;stroke-width:3;stroke-dasharray:5 3;animation:ptnD 1s linear infinite}.ptn-pc{fill:#e53935}.ptn-pt{font:900 8.5px sans-serif;fill:#e53935}
@keyframes ptnD{to{stroke-dashoffset:-16}}
.ptnpop{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:100000;max-width:520px;margin:0 auto;box-shadow:0 10px 30px #0008;border-radius:12px}
.ptnpop .ptn{margin:0}.ptn-bs{display:flex;gap:8px;margin-top:10px}.ptn-bs button{flex:1}`;document.head.appendChild(st);
})();
