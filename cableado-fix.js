/* v1069: CORRECCIONES DEL CABLEADO tras la revisión borna a borna de todos los borneros (esquema rev. J).
   Se aplica sobre window.CABLEADO justo después de cableado-revj.js (PWA y simulador).
   Revisión: la manguera EH-W1 (H07RN-F 24x1,5, E-X55 ↔ H-X51) lleva en los 26 tramos restantes el MISMO número de conductor que de
   borna en los dos extremos (E-X55:N — cond. N — H-X51:N). El F.C. de traslación H-S1 (E-A8 5.1 / 5.2, folio 42) estaba leído como
   H-X51:«3» (el «1» de 13 se perdió al leer el plano) y con los conductores cruzados (cond. 12 a la borna 3 y cond. 13 a la borna 12).
   Correcto: E-X55:12 → EH-W1 cond. 12 → H-X51:12 → H-W11 BK → H-S1 11-12 → H-W11 GY (285) → H-X51:13 → EH-W1 cond. 13 → E-X55:13. */
(function(){var C=window.CABLEADO;if(!C||window.ES507)return;
 function fix(k,ida){var e=C[k];if(!e||!e.n)return;var B=e.n.filter(function(n){return n.k=="B"&&/H-X51$/.test(String(n.t||""))});if(B.length!=2)return;
  var a=ida?B[0]:B[1],b=ida?B[1]:B[0];/* a = la del lado de E-X55:12, b = la del lado de E-X55:13 */
  a.p="12";b.p="13";
  (a.v||[]).forEach(function(v){if(v.m=="EH-W1")v.d="12";if(v.m=="H-W11")v.d="BK"});
  (b.v||[]).forEach(function(v){if(v.m=="EH-W1")v.d="13";if(v.m=="H-W11")v.d="285 GY"});
  e.n.forEach(function(n){if(n.k=="B"&&/E-X55$/.test(String(n.t||"")))(n.v||[]).forEach(function(v){if(v.m=="EH-W1")v.d=String(n.p)})})}
 fix("E-A8|5.1|68",true);fix("E-A8|5.2|68",false);
})();
