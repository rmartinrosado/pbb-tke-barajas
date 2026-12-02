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

/* v1111 (02/12/2026): CAJA BORDE · entre el conector de bordes de ruedas CON-ELEV y el bornero H-X51 de elevación hay una caja de
   conexiones intermedia, al lado del motor de la rueda derecha (comprobado en campo, foto). Es una caja de PASO del cableado del
   bucle de bordes: H-X51:21 → H-W18 → CAJA BORDE:1 → CON-ELEV → T-B5 … T-B6 → CON-ELEV → CAJA BORDE:2 → H-W18 → H-X51:22.
   Numeración interna (1 = ida, 2 = retorno) y qué cable entra por cada prensaestopas: por confirmar en campo (RC-027). */
(function(){var C=window.CABLEADO;if(!C||window.ES507)return;var e=C["AUX|Bordes ruedas|41"];if(!e||!e.n)return;
 if(e.n.some(function(n){return /CAJA BORDE/.test(String(n.t||""))}))return;
 var i21=e.n.findIndex(function(n){return n.k=="B"&&/H-X51$/.test(String(n.t||""))&&String(n.p)=="21"});
 var i22=e.n.findIndex(function(n){return n.k=="B"&&/H-X51$/.test(String(n.t||""))&&String(n.p)=="22"});if(i21<0||i22<0)return;
 /* el tramo H-X51 → caja y el tramo caja → CON-ELEV (antes un solo H-W18 en el plano) */
 var c22=e.n[i22];/* H-X51:22 llega por H-W18 BK desde la caja */
 e.n.splice(i22,0,{k:"B",f:41,t:"+CAJA BORDE",p:"2",v:[{m:"H-W18",t:"H07RN-F 3x1,5 · tramo CON-ELEV → CAJA BORDE",d:"BK"}]});
 (c22.v||[]).forEach(function(v){if(v.m=="H-W18")v.t="H07RN-F 3x1,5 · tramo CAJA BORDE → H-X51"});
 var sig=e.n[i21+1];if(sig)(sig.v||[]).forEach(function(v){if(v.m=="H-W18")v.t="H07RN-F 3x1,5 · tramo CAJA BORDE → CON-ELEV"});
 e.n.splice(i21+1,0,{k:"B",f:41,t:"+CAJA BORDE",p:"1",v:[{m:"H-W18",t:"H07RN-F 3x1,5 · tramo H-X51 → CAJA BORDE",d:"BN"}]});
 var nota=e.n.find(function(n){return n.k=="?"});if(nota)nota.x+=" Entre H-X51:21-22 y el conector CON-ELEV el cableado pasa por la CAJA BORDE (caja de paso al lado del motor de la rueda derecha).";
})();
