/* ===== v1149 (03/12/2026): LISTADO ESPECIAL DE EXAMEN TÉCNICO (solo administrador, barra lateral derecha → Admin → «Examen»).
   Averías simuladas para valorar el nivel técnico y eléctrico de los técnicos de las PBB. Cada avería tiene:
   · la hoja del TÉCNICO (solo el síntoma que verá) y
   · la del EXAMINADOR (preparación, cadena afectada, trampas, diagnóstico correcto, reparación, puntuación y variante).
   El botón «👁 Vista técnico» oculta todas las soluciones para enseñar la pantalla sin desvelar nada. ===== */
(function(){"use strict";
/* v1150: por NIVELES · 1 Básico · 2 Intermedio · 3 Avanzado · 4 Profesional */
const NIV={1:["Básico","#2e7d32","Localizar el elemento y saber qué hace. Sin medidas complejas."],
 2:["Intermedio","#0277bd","El elemento está bien: hay que medir en el bornero y seguir el hilo."],
 3:["Avanzado","#ef6c00","Bucle o circuito compartido: hay que aislar tramos midiendo y razonar con el esquema."],
 4:["Profesional","#c62828","La alarma engaña: el síntoma aparece lejos de la causa y hay trampas a propósito."],
 5:["Experto","#6a1b9a","La causa está en el CBTH o en un circuito que no es el de la alarma (SAI, puntos comunes): hay que razonar con el esquema completo y medir por tramos."]};
const EXAMEN=[
{id:"N1-01",nv:1,t:"Portón «abierto» con el portón abajo · hilo 2 de EP-W4 suelto en P-X92.2:2",
 sis:"Sensor portón C-S9 · E-A8 1.1",tipo:"PAS",min:20,
 tecnico:["La PBB no traslada.","Magelis: «242 Portón abierto». El portón de cabina está abajo."],
 prep:["Mando cortado (E-S0.1).","Pupitre, bornero P-X92.2 borna 2: aflojar y sacar el hilo 2 de la manguera EP-W4 (viene de E-X68.1:2, hilo 377) y dejarlo dentro de la borna sin apretar.","Dar mando y anotar el texto exacto de la Magelis."],
 cadena:"C-S9 (sensor portón abajo, P-W21 BK) → P-X92.2:2 ✖ → EP-W4 · 2 → E-X68.1:2 (hilo 377) → E-A8 1.1 (IN01S «SENSOR PORTÓN ENROLLABLE»).",
 trampas:["El LED del propio sensor C-S9 se enciende: el sensor está bien.","Tentación de ajustar o cambiar el sensor."],
 diag:["Ver el portón abajo y el LED del sensor encendido.","Armario E: LED de E-A8 1.1 apagado.","Medir 24 V en P-X92.2:2 respecto a P-X92.2:3 (0 V): en el hilo del sensor hay señal, en el de EP-W4 no → borna floja."],
 repara:["Apretar la borna y prueba de tirón.","E-A8 1.1 ● y se borra la alarma; subir y bajar el portón y comprobar que la alarma sale y se va."],
 puntos:[["Comprueba portón y LED del sensor",30],["Ve el LED de E-A8 1.1",30],["Encuentra la borna floja",40]]},
{id:"N1-02",nv:1,t:"Límite izquierdo de traslación sin estar en el límite · inductivo H-B3 separado de la almena",
 sis:"Límites de trabajo del giro de traslación · E-A3 7.1",tipo:"PAS",min:20,
 tecnico:["La PBB no gira las ruedas a la izquierda.","Magelis: «254 Límite izquierdo de la traslación»."],
 prep:["Aflojar el soporte del inductivo H-B3 (giro izquierdo) y separarlo de la almena 8–10 mm (lo correcto es 1–4 mm, medida de campo 2 mm).","Apretar en esa posición."],
 cadena:"H-B3 (PNP, H-W16 BK) → H-X51:18 → EH-W1 · 18 → E-X55:18 (hilo 281) → E-A3 7.1 (IN13). En servicio la entrada está ● y se APAGA al llegar al límite.",
 trampas:["No es un FC de seguridad: no se toca E-A8 ni se pone puente en el safety.","Soltar el hilo no sirve: la entrada se apaga al activarse; el puente provisional sería 7.2 → 7.1 en E-A3."],
 diag:["Ruedas centradas, lejos del límite.","LED del inductivo apagado frente a una pestaña; E-A3 7.1 apagado.","Medir la distancia inductivo–almena: fuera de 1–4 mm."],
 repara:["Ajustar a 2 mm y apretar.","Girar a izquierda y derecha: el límite debe salir solo en el extremo."],
 puntos:[["Sabe que es límite de trabajo, no FC",30],["Localiza H-B3 y su LED",30],["Ajusta la distancia y prueba el recorrido",40]]},
{id:"N1-03",nv:1,t:"Parada de emergencia del armario de operaciones · seta del AO pulsada",
 sis:"Setas de emergencia · CBTH",tipo:"PAS",min:15,
 tecnico:["La PBB no hace ningún movimiento.","Magelis: «014 Parada de emergencia en armario de operaciones»."],
 prep:["Pulsar y dejar enclavada la seta del armario AO (CBTH). Cerrar la puerta del AO."],
 cadena:"Seta AO en serie en la cadena de setas: E-A8 4.2 (UT2) → E-X61:9 · CBTH-X61:9 → … → E-A8 4.1 (IN04S). Aviso aparte por E-X61 → E-A3 1.1.",
 trampas:["La seta no se ve desde la PBB: hay que saber que el AO está en el CBTH."],
 diag:["Leer la alarma: «armario de operaciones» = AO.","Ir al AO, ver la seta enclavada."],
 repara:["Desenclavar, rearmar y comprobar que la PBB se mueve.","Preguntar quién la pulsó y por qué antes de rearmar."],
 puntos:[["Identifica el AO",50],["Rearma con seguridad y comprueba",50]]},
{id:"N2-01",nv:2,t:"Límite izquierdo de traslación con el inductivo bien · hilo 281 flojo en H-X51:18",
 sis:"Límites de trabajo del giro de traslación · E-A3 7.1",tipo:"PAS",min:30,
 tecnico:["La PBB no gira las ruedas a la izquierda.","Magelis: «254 Límite izquierdo de la traslación»."],
 prep:["Mando cortado. En el bornero de elevación H-X51, borna 18: soltar el hilo BK de H-W16 (inductivo H-B3) y dejarlo apoyado sin apretar."],
 cadena:"H-B3 (PNP, H-W16 BK) → H-X51:18 ✖ → EH-W1 · 18 → E-X55:18 (hilo 281) → E-A3 7.1 (IN13).",
 trampas:["Parece la N1-02: quien ajuste el inductivo pierde el tiempo, la distancia está bien y su LED se enciende."],
 diag:["LED de H-B3 encendido frente a la pestaña, pero E-A3 7.1 apagado → el fallo está entre el sensor y el PLC.","Medir respecto a 0 V (H-X51:2): 24 V en el hilo del sensor, 0 V en la borna 18 / E-X55:18 → borna floja."],
 repara:["Apretar y prueba de tirón; E-A3 7.1 ●; girar a los dos lados y comprobar los límites."],
 puntos:[["No ajusta el inductivo (LED bien)",25],["Compara LED del sensor con E-A3 7.1",25],["Mide y localiza la borna",50]]},
{id:"N2-02",nv:2,t:"Freno de seguridad de cabina sin FC pisado · hilo 3381 flojo en P-X92:16",
 sis:"FC freno giro cabina izquierdo IT-S3 (CABIZ) · P-A6 2.4",tipo:"PAS",min:30,
 tecnico:["La cabina no gira.","Magelis: «009 Freno de seguridad cabina activado»."],
 prep:["Mando cortado. Pupitre, bornero P-X92 borna 16: soltar el hilo 3381 (hacia P-A6 2.4) y dejarlo dentro sin apretar."],
 cadena:"+24 V P-X92.1:1 (336) → P-X92:4 → WS3 · 1 → FC freno cabina izquierdo 11-12 → WS3 · 2 → P-X92:16 ✖ → hilo 3381 → P-A6 2.4 (FRENO CABINA IZDA).",
 trampas:["Es cabina: nada de inclinación ni extensión, y no es el límite izquierdo de giro (246, advertencia).","El FC no está pisado: cambiarlo o ajustarlo no arregla nada."],
 diag:["Comprobar que el FC de freno izquierdo no está accionado.","P-A6 2.4 apagado (el derecho, P-A6 3.1, encendido).","Medir: 24 V en P-X92:4 y en el hilo del FC en la borna 16; 0 V en el hilo 3381 → borna floja."],
 repara:["Apretar, prueba de tirón; P-A6 2.4 ●; girar cabina a los dos lados."],
 puntos:[["Distingue freno (FC) de límite de trabajo",30],["Compara izquierdo/derecho en P-A6",30],["Mide y localiza la borna",40]]},
{id:"N3-01",nv:3,t:"Bumpers de traslación sin borde pisado · retorno flojo en CAJA BORDE:2",
 sis:"Bordes de ruedas T-B5 / T-B6 · relé E-U5 · E-A8 2.1",tipo:"PAS",min:40,
 tecnico:["La PBB no traslada.","Magelis: «010 Bumpers de la traslación». Ningún borde está pisado."],
 prep:["Mando cortado. En la CAJA BORDE (caja de paso junto al motor de la rueda derecha), borna 2: aflojar y sacar el retorno que va a H-X51:22 (H-W18 BK) y dejarlo apoyado.","La numeración interna de la CAJA BORDE está pendiente de confirmar en campo (RC-027): comprobarla al preparar."],
 cadena:"E-U5 Z1 (hilo 260) → E-X55:21 → H-X51:21 → H-W18 BN → CAJA BORDE:1 → CON-ELEV → T-B5 delantero → T-CON10 → T-B6 trasero → retorno → CAJA BORDE:2 ✖ → H-W18 BK → H-X51:22 → E-X55:22 → E-U5 Z2 (hilo 622). Bucle abierto → E-U5 abre 13-14 → E-A8 2.1 (IN02S «BORDE RUEDAS») apagado → 010.",
 trampas:["Los dos bordes están en serie: sin aislar tramos no se sabe si es el delantero, el trasero o el cableado.","«Bumper de traslación» no es de brazo ni de cabina.","Los bordes son resistivos: se mide en Ω SIN tensión, no en voltios."],
 diag:["E-A8 2.1 apagado y E-U5 sin activar.","Sin tensión, medir el bucle en H-X51:21–22: abierto (∞) en lugar del valor del borde en reposo (≈ 8,2 kΩ).","En la CAJA BORDE, medir hacia los bordes (lado CON-ELEV): valor correcto → los bordes están bien.","Medir de CAJA BORDE:2 a H-X51:22 → abierto en la borna 2."],
 repara:["Apretar y prueba de tirón; bucle ≈ 8,2 kΩ en H-X51:21–22; E-U5 entra, E-A8 2.1 ●.","Pisar cada borde y comprobar que la PBB para y da 010."],
 puntos:[["Sabe medir el bucle en Ω sin tensión",25],["Aísla tramos (bordes / cableado)",35],["Llega a la CAJA BORDE y a la borna",25],["Prueba los dos bordes",15]]},
{id:"N4-01",nv:4,t:"Contactor de seguridades 1 (E-K0) no entra · hilo 246 apretado por el aislante en H-X51:29",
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
 variante:"Experta: en vez del aislante, dejar el hilo 246 con el tornillo media vuelta flojo. Solo falla con la vibración al trasladar o al mover la elevación y se rearma sin más; mismo diagnóstico pero hay que provocar el fallo moviendo la PBB y medir en ese momento."},
{id:"N4-02",nv:4,t:"Los contactores de seguridad entran pero sigue la alarma · hilo 250 flojo en E-K0:14",
 sis:"Retorno de la línea de seguridades · E-K0 / E-K0.1 → E-A0 1.1",tipo:"PAS",min:45,
 tecnico:["Al rearmar se oye entrar los contactores, pero la PBB no se mueve.","Magelis: «011 Línea de seguridades activada»."],
 prep:["Mando cortado. En el contactor E-K0, contacto auxiliar 14: aflojar el hilo 250 (va a E-A0 1.1) y dejarlo apoyado.","Dar mando y anotar qué hace: si los contactores se quedan dentro o el PLC los vuelve a soltar, y el texto exacto de la Magelis."],
 cadena:"+24 V (hilo 189) → E-K0.1 13-14 (hilo 251) → E-K0 13-14 → hilo 250 ✖ → E-A0 1.1 (IN01 «LÍNEA DE SEGURIDADES»). Bobinas: E-A6 3.1 → E-K0 (616/617) y E-A6 4.1 → E-K0.1 (618/619).",
 trampas:["Es lo contrario de la N4-01: aquí E-A8 está todo ● y E-A6 3.1/4.1 dan salida; la cadena de setas está bien.","Los contactores entran: quien solo mira si «entran» no encuentra nada.","Tentación de cambiar el módulo E-A0."],
 diag:["E-A8 todo encendido, E-A6 3.1 y 4.1 dan salida, E-K0 y E-K0.1 cerrados.","E-A0 1.1 apagado → falla el RETORNO, no la orden.","Con los contactores dentro, medir respecto a 0 V (E-X68:2): 24 V en E-K0.1:13 y :14 y en el tornillo de E-K0:14, 0 V en el hilo 250 en E-A0 1.1 → conexión del 250 en E-K0:14."],
 repara:["Apretar, prueba de tirón; E-A0 1.1 ●, se borra la 011 y la PBB se mueve.","Comprobar que una seta pulsada vuelve a dar la alarma."],
 puntos:[["Separa orden (E-A6) de retorno (E-A0 1.1)",30],["No cambia contactores ni módulos",20],["Mide el retorno en serie",30],["Localiza y repara",20]]},
/* v1198 (07/12/2026): hilo suelto en el PUPITRE · selector de modo CP-S16 → entrada de seguridad MODO MANUAL (cableado rev. J, folio 70) */
{id:"N4-03",nv:4,t:"En LOCAL no se mueve y en AUTO sí · hilo 686 suelto en el bornero del pupitre P-X59:3 (selector CP-S16, modo MANUAL)",
 sis:"Selector de modo CP-S16 · entrada de seguridad MODO MANUAL E-A10 6.1 (IN06S) con pulso de test UT2 (6.2) · folio 70",tipo:"PAS",min:45,
 tecnico:["OT: la PBB no responde al joystick desde el pupitre con el selector en LOCAL / MANUAL (posición 1).","Con el selector en AUTO (posición 2) la autonivelación funciona.","Magelis: el aviso que haya anotado el examinador al preparar la avería."],
 prep:["PBB en reposo y mando cortado (selector en 0).","En el pupitre, bornero P-X59, borna 3: aflojar el hilo 686 y dejarlo APOYADO en la borna, sin apretar, para que a la vista parezca conectado.","Dar mando y comprobar: selector en 1 → no mueve con el joystick; en 2 → autonivela; en REMOTO → responde el remoto.","Anotar en la hoja del técnico el texto exacto que salga en la Magelis al poner el selector en 1."],
 cadena:"E-A10 6.2 (UT2, pulso de test) → hilo 687 → E-X68.1:19 → manguera EP-W4 · 19 → P-X92.2:19 → P-X59:4 (687) → CP-S16 contactos 3-4 (cerrados en posición 1) → P-X59:3 ✖ hilo 686 → P-X92.2:18 → EP-W4 · 18 → E-X68.1:18 → hilo 686 → E-A10 6.1 (IN06S «MODO MANUAL»). Parejas del mismo selector: AUTO 5.1/5.2 (684/685, P-X59:1-2, contactos 1-2) y LOCAL/REMOTO 7.1/7.2 (688/689, P-X59:5-6, contactos 5-6).",
 trampas:["El síntoma lleva al joystick y al hombre muerto (CP-S0 → P-A3): están bien y no tienen nada que ver.","AUTO y REMOTO funcionan, así que el selector «parece» bueno y el técnico lo descarta.","Es una entrada SAFETY (módulo amarillo) alimentada por el pulso de test UT2: con el polímetro no se lee un 24 V limpio (sale una tensión baja o que oscila). Quien mide tensión y ve «algo» da el circuito por bueno, o cambia el módulo E-A10.","El hilo está apoyado en su borna: a la vista no está suelto; solo aparece con prueba de tirón o midiendo continuidad."],
 diag:["Girar el selector por sus posiciones mirando los LED de E-A10: en 2 se enciende 5.1, en REMOTO 7.1, pero en 1 NO se enciende 6.1 → falla solo la entrada MODO MANUAL, no el joystick.","Por ser entrada de seguridad con pulso de test, no fiarse de la tensión: cortar mando y medir CONTINUIDAD por tramos con el selector en 1.","E-X68.1:18 ↔ P-X92.2:18 (EP-W4 · 18) correcto; P-X92.2:18 ↔ P-X59:3 (hilo 686) ABIERTO al mover el hilo; P-X59:3 ↔ P-X59:4 a través de CP-S16 3-4 correcto; retorno 687 hasta E-X68.1:19 correcto.","Prueba de tirón en P-X59:3: el 686 sale de la borna → avería localizada."],
 repara:["Pelar si hace falta, meter el 686 a fondo en P-X59:3, apretar y prueba de tirón.","Dar mando: selector en 1 → E-A10 6.1 encendido y la PBB se mueve con el joystick; se borra el aviso.","Pasar por las 4 posiciones del selector comprobando 5.1, 6.1 y 7.1, y probar la seta del pupitre."],
 puntos:[["Compara posiciones del selector y aísla la entrada MANUAL (E-A10 6.1)",30],["No sustituye joystick, selector ni módulo E-A10",20],["Mide continuidad sin tensión por tramos (no se fía de la tensión con pulso de test)",30],["Localiza P-X59:3 y repara con prueba funcional completa",20]],
 variante:"Aflojar el 687 en P-X92.2:19 (regletero de interconexión del pupitre): mismo síntoma, obliga a seguir también el retorno."},
{id:"N4-04",nv:4,t:"No traslada y la Magelis da «087 Fallo en freno motor izquierdo» · hilo 276 (EH-W1 · 7) suelto en el bornero de elevación H-X51:7",
 sis:"Retorno del freno electromagnético del motor de traslación izquierdo · microrruptor T-S5 → E-A3 5.1 (IN09) · folio 61",tipo:"PAS",min:45,
 tecnico:["OT: la PBB no traslada. Al dar traslación arranca un instante y se para, o no llega a moverse.","Magelis / pupitre: «087 Fallo en freno motor izquierdo».","Elevación, cabina, túnel y giro de ruedas funcionan."],
 prep:["PBB en reposo, mando cortado y PBB bloqueada para trabajar en la elevación.","En el bornero de elevación H-X51, borna 7: aflojar el conductor 7 de la manguera EH-W1 (el que va al armario E, hilo 276 en E-X55:7) y dejarlo APOYADO en la borna, sin apretar. El hilo del freno (H-W19 · 3, de T-S5) queda bien apretado.","Dar mando y probar traslación: debe salir la 087 y la PBB no trasladar. Comprobar que no sale la 088 (motor derecho)."],
 cadena:"+24 V hilo 189: E-X55:1 → EH-W1 · 1 → H-X51:1 (puente a H-X51:26 / 27) → H-W19 · 4 (189) → microrruptor del freno T-S5 (BU / BK) → H-W19 · 3 → H-X51:7 ✖ conductor EH-W1 · 7 → manguera EH-W1 · 7 → E-X55:7 → hilo 276 → E-A3 5.1 (IN09 «FRENO ELEC. MOTOR IZDO»). Pareja del motor derecho: T-S7 → H-W20 · 3 → H-X51:9 → E-X55:9 (hilo 279) → E-A3 5.4. Frenos manuales: T-S6 → H-X51:8 → 277 → E-A3 6.1 y T-S8 → E-A3 6.4.",
 trampas:["La alarma dice «freno motor»: lleva al motor, al freno y al variador, y todo eso está bien. El freno se oye y se ve liberar al dar la orden.","Quien no mira el PLC acaba reglando el entrehierro del freno, cambiando el microrruptor T-S5 o reseteando el variador.","Parecen la 079 (retorno de frenos de variadores) o la 105 / 106 (relé de frenos): no tienen nada que ver; aquí falla solo el retorno de UN motor.","El tornillo de H-X51:7 da 24 V al medir en la borna, porque el hilo del freno SÍ está apretado: quien mide en el tornillo da la borna por buena. El que está suelto es el conductor de la manguera."],
 diag:["Comparar los dos motores en E-A3 al dar la orden de traslación: la entrada del derecho (5.4) cambia y la del izquierdo (5.1) NO → falla solo el retorno del freno izquierdo, no el freno.","Medir respecto a 0 V (H-X51:2) con la orden dada: en el hilo de T-S5 (H-W19 · 3) y en el tornillo de H-X51:7 hay 24 V; en E-X55:7 / hilo 276 hay 0 V → corte entre H-X51:7 y E-X55:7.","Sin tensión, continuidad: E-X55:7 ↔ punta del conductor EH-W1 · 7 correcta (la manguera está bien); E-X55:7 ↔ tornillo de H-X51:7 ABIERTO → el conductor no hace contacto en la borna.","Prueba de tirón en H-X51:7: el conductor de la manguera sale → avería localizada."],
 repara:["Meter a fondo el conductor EH-W1 · 7 en H-X51:7, apretar y prueba de tirón a los dos hilos de la borna.","Dar mando y traslación: E-A3 5.1 cambia con la orden igual que 5.4, no sale la 087 y la PBB traslada adelante y atrás.","Comprobar de paso los frenos manuales (6.1 / 6.4) y que no queda ninguna alarma de frenos."],
 puntos:[["Compara 5.1 con 5.4 en E-A3 y descarta el freno y el variador",30],["No regla el freno ni cambia T-S5 o el variador",20],["No se fía del tornillo: mide en el conductor y sigue hasta E-X55:7",30],["Localiza H-X51:7, repara y prueba la traslación completa",20]],
 variante:"Aflojar el hilo 276 en E-X55:7 (armario E): misma alarma, pero obliga a cruzar la manguera EH-W1 hasta el armario."},
{id:"N4-05",nv:4,t:"No gira las ruedas a la derecha · «255 Límite derecho de la traslación» · conductor EH-W1 · 19 (hilo 282) suelto en el bornero de elevación H-X51:19",
 sis:"Límite de trabajo del giro de traslación a la DERECHA · inductivo H-B4 → E-A3 8.1 (IN14) · folio 61",tipo:"PAS",min:40,
 tecnico:["OT: la PBB no gira las ruedas a la derecha. A la izquierda gira y traslada.","Magelis / pupitre: «255 Límite derecho de la traslación».","Las ruedas están en la zona central del giro, lejos del límite."],
 prep:["Mando cortado. En el bornero de elevación H-X51, borna 19: aflojar el conductor 19 de la manguera EH-W1 (el que va a E-X55:19, hilo 282) y dejarlo APOYADO en la borna, sin apretar. El hilo BK de H-W17 (inductivo H-B4) queda bien apretado.","Dejar las ruedas centradas, con H-B4 frente a la pestaña de la almena (su LED encendido).","Dar mando y comprobar: no gira a la derecha y sale la 255; a la izquierda gira."],
 cadena:"Inductivo H-B4 (PNP · +24 V hilo 189 desde H-X51:26-27 · 0 V hilo 205 en H-X51:30 · salida BK por H-W17) → H-X51:19 ✖ conductor EH-W1 · 19 → manguera EH-W1 · 19 → E-X55:19 → hilo 282 → E-A3 8.1 (IN14 «LÍMITE GIRO TRASLACIÓN DCHA»). En servicio la entrada está ● y se APAGA al llegar al límite. Vecinas en el mismo módulo: 7.1 límite izquierdo (H-B3, hilo 281, H-X51:18) y 8.4 contaje derecho (H-B2, hilo 284, H-X51:17).",
 trampas:["Quien hizo la N2-01 va derecho a soltar y apretar el hilo del sensor en H-X51:19: está bien apretado, y el tornillo da 24 V. Da la borna por buena.","El LED de H-B4 está encendido y la distancia a la almena es correcta: reglar o cambiar el inductivo no arregla nada.","Al ver 24 V en H-X51:19 y 0 V en E-X55:19, lo fácil es culpar a la manguera EH-W1 y querer cambiarla: la manguera está bien.","Es fácil mirar en E-A3 la 8.4 (contaje derecho, al lado) en vez de la 8.1, y como está bien, descartar el PLC."],
 diag:["LED de H-B4 encendido frente a la pestaña, pero E-A3 8.1 apagado (7.1 encendido) → el fallo está entre el sensor y el PLC, no en el sensor.","Medir respecto a 0 V (H-X51:2 o H-X51:30): 24 V en el hilo BK de H-W17 y en el tornillo de H-X51:19; 0 V en E-X55:19 / hilo 282.","Sin tensión, continuidad: E-X55:19 ↔ punta del conductor EH-W1 · 19 correcta; E-X55:19 ↔ tornillo de H-X51:19 ABIERTO → no es la manguera, es el contacto en la borna.","Prueba de tirón en H-X51:19: el conductor de la manguera sale → avería localizada."],
 repara:["Meter a fondo el conductor EH-W1 · 19 en H-X51:19, apretar y prueba de tirón a los dos hilos de la borna.","Dar mando: E-A3 8.1 encendido; girar a la derecha hasta el límite (8.1 se apaga y para) y volver; girar a la izquierda y comprobar también su límite.","Comprobar que no queda la 255 ni la 342 (próximo a límite derecho)."],
 puntos:[["Compara el LED de H-B4 con E-A3 8.1 (y no con la 8.4)",25],["No regla ni cambia el inductivo",15],["Mide en el conductor y no solo en el tornillo; no culpa a la manguera",35],["Localiza H-X51:19, repara y prueba los dos límites",25]],
 variante:"Soltar el hilo BK de H-W17 en H-X51:19 (lado del sensor): es la avería de nivel 2, la imagen de la N2-01 pero a la derecha."},
{id:"N4-06",nv:4,t:"No da mando con la llave en REMOTO ni en LOCAL · en MANUAL LOCAL no hace nada y la Magelis no da alarma · bloques de contactos del selector de llave CP-S16 desenganchados",
 sis:"Selector de llave del pupitre CP-S16 (REMOTO · 0 · LOCAL/MANUAL · AUTO) → módulo de seguridad E-A10 DIS05 / DIS06 / DIS07 · folio 70",tipo:"PAS",min:45,
 tecnico:["OT: la PBB no arranca. Se gira la llave del pupitre a REMOTO y a LOCAL y no entra el mando; en MANUAL LOCAL no hace nada.","La Magelis está encendida y NO da ninguna alarma ni «Off remoto activado».","La llave gira normal y hace sus clics en cada posición. Potencia, alumbrado y SAI correctos."],
 prep:["Mando cortado (llave en 0). Abrir el pupitre por detrás del selector CP-S16 y soltar el zócalo / adaptador que sujeta los bloques de contactos al cabezal de la llave: los bloques quedan colgando de sus hilos, sin tocar ningún hilo ni borna.","Cerrar el pupitre. La llave sigue girando con sus clics (el enclavamiento está en el cabezal), pero ya no mueve ningún contacto.","Dar mando y comprobar: en ninguna posición arranca y la Magelis no da alarma. Antes de prepararlo, anotar con la llave buena qué LED de E-A10 (5.1 · 6.1 · 7.1) enciende en cada posición: es la tabla de comprobación del examen."],
 cadena:"24 VDC del pupitre (no depende de la llave): E-V3 → E-Q30 → E-X59:1/2 (hilos 204 RD / 205 WH) → manguera EP-W1 → P-X51:1/2 → P-Q30.0…P-Q30.3 (Magelis por P-Q30.3, hilo 330). La llave CP-S16 no da tensión: la LEE el módulo de seguridad E-A10 con su tensión de test UT por tres pares independientes, todos por la manguera EP-W4 (H07RN-F 27x1,5): AUTO = DIS05 · E-A10 5.2 UT1 (685) → E-X68.1:17 → EP-W4 · 17 → P-X92.2:17 → P-X59:2 → CP-S16 contactos 1-2 → P-X59:1 → P-X92.2:16 → EP-W4 · 16 → E-X68.1:16 → 684 → E-A10 5.1 (IN05S) · MANUAL = DIS06 · 6.2 UT2 (687) → :19 → P-X59:4 → contactos 3-4 → P-X59:3 → :18 → 686 → 6.1 (IN06S) · LOCAL/REMOTO = DIS07 · 7.2 UT1 (689) → :21 → P-X59:6 → contactos 5-6 → P-X59:5 → :20 → 688 → 7.1 (IN07S). ✖ Con los bloques sueltos los contactos se quedan en reposo en todas las posiciones: el PLC lee siempre la misma combinación y no arranca el mando. No hay hilo abierto ni discrepancia que vigilar, por eso no hay alarma.",
 trampas:["Magelis encendida y sin alarma: lo primero que se piensa es «Off remoto» y se llama a CGA / RCS para pedir el ON. La Magelis no muestra «Off remoto activado» (307): no es eso.","Se mide 24 V en E-V3, E-Q30 y en P-X51:1/2 (204/205) y todo está bien: el técnico da la alimentación por buena (correcto) y salta al PLC o al programa. El PLC está bien.","Las tres señales del selector bajan por la misma manguera EP-W4: es muy tentador culpar a la manguera o al regletero E-X68.1 / P-X92.2 y querer puentear o cambiar. La manguera está bien.","La llave gira y hace clic en cada posición: desde fuera parece perfecta. El clic es del cabezal, no de los contactos.","Nunca puentear entradas del módulo de seguridad E-A10 para «dar mando»."],
 diag:["Magelis encendida, sin alarma y sin 307 → la alimentación del pupitre llega y la PBB no está en OFF remoto.","Armario E, con un compañero girando la llave por REMOTO · 0 · LOCAL/MANUAL · AUTO: los LED de E-A10 5.1, 6.1 y 7.1 NO cambian en ninguna posición (con la llave buena sí, según la tabla anotada) → la señal de la llave no llega al módulo.","Pupitre, medir respecto a 0 V (P-X51:2, hilo 205): ≈ 24 V pulsada en P-X59:2 (685), P-X59:4 (687) y P-X59:6 (689) → la tensión de test sube por EP-W4: manguera y regleteros bien en ese sentido.","Llave en AUTO → P-X59:1 (684) a 0 V; en MANUAL → P-X59:3 (686) a 0 V; en LOCAL/REMOTO → P-X59:5 (688) sin cambio → el contacto no cierra en ninguna posición: el fallo está en el propio selector, no en el cableado.","Abrir el selector CP-S16: zócalo de los bloques de contactos desenganchado del cabezal → avería localizada."],
 repara:["Enganchar el zócalo con los bloques de contactos en el cabezal de CP-S16 hasta que encaje, y comprobar que cada bloque está bien clipado en su sitio.","Girar la llave por todas las posiciones y comprobar en P-X59:1 / 3 / 5 la tensión de test y en E-A10 que 5.1 / 6.1 / 7.1 cambian como en la tabla anotada.","LOCAL/MANUAL: entra el mando y la PBB maniobra. REMOTO: la Magelis da «289 Llavín remoto» y el mando pasa al puesto remoto. Llave en 0: PBB apagada."],
 puntos:[["Descarta «Off remoto» con la Magelis (no hay 307) y no se queda en CGA",15],["Mide la alimentación del pupitre (204/205) y no la culpa",15],["Compara los LED de E-A10 5.1 / 6.1 / 7.1 girando la llave",25],["Mide en P-X59 los UT (2/4/6) y los retornos (1/3/5): descarta la manguera EP-W4",30],["Localiza el selector, lo repara y prueba todas las posiciones",15]],
 variante:"Desenganchar solo el bloque de contactos 3-4 (MANUAL): en AUTO y LOCAL/REMOTO cambia el LED que toca, pero en MANUAL LOCAL no hace nada y sigue sin alarma (E-A10 6.1 no enciende nunca)."},
/* v1262: NIVEL 5 · EXPERTO (10/12/2026) · la causa está en el CBTH o en un circuito que no es el de la alarma */
{id:"N5-01",nv:5,t:"Parada de emergencia con todas las setas rearmadas · conductor 9 de ECBTH-W suelto en CBTH-X61:9 (bucle de setas por el CBTH)",
 sis:"Bucle de paradas de emergencia · UT2 de E-A8 → seta del AO (CBTH-X61:8-9) → seta del pupitre CP-S5 → setas de elevación H-S3 / H-S4 → E-A8 4.1 · folio 43 / 68",tipo:"PAS",min:50,
 tecnico:["OT: la PBB no hace ningún movimiento. Se rearma y la alarma vuelve.","Magelis: parada de emergencia (anotar el texto exacto) y «Bloqueo PBB carro A/A» / PCAir. El carro de aire está recogido y cerrado.","El operador asegura que no ha pulsado ninguna seta."],
 prep:["Mando cortado (E-S0.1). En el CBTH, armario de operaciones (AO), bornero CBTH-X61: aflojar el conductor 9 de la manguera ECBTH-W (hilo 181, viene de E-X61:9 · UT2 de E-A8) y dejarlo apoyado en la borna, sin apretar. Cerrar el AO.","Comprobar antes que la seta del AO está rearmada y que no se toca su bloque de aviso (CBTH-X61:16-10 → E-A3 1.1).","Dar mando y anotar el texto EXACTO de la Magelis y del estado de alarmas: parada de emergencia (006 / 007 / 008 / 012 / 014 / 028 según lo que muestre) y, al quedarse sin tensión el hilo 258, el bloqueo del carro A/A."],
 cadena:"E-A8 UT2 (hilo 181, tensión pulsada) → E-X61:9 → ECBTH-W · 9 → CBTH-X61:9 ✖ → seta AO 9-8 → CBTH-X61:8 → ECBTH-W · 8 → E-X61:8 (hilo 258) → E-X59:13 → EP-W1 · 13 → P-X51:13 → P-X53:8 → seta pupitre CP-S5 21-22 → P-X53:7 (356) → … → H-X51:20 → H-S4 21-22 → H-X51:29 (246) → H-S3 21-22 → H-X51:14 → EH-W1 · 14 → E-X55:14 → hilo 624 → E-A8 4.1 (IN04S «SETAS EMERGENCIA»). Desde E-X61:8 (hilo 258) sale también el FC del carrito PCAIR E-S100 11-12 → E-X61:12 (hilo 22) → E-A2 5.1 «BLOQUEO PBB CARRO A/A».",
 trampas:["Todas las setas (elevación H-S3 / H-S4, pupitre CP-S5 y AO) están rearmadas: quien solo mira setas no encuentra nada.","El aviso propio de la seta del AO (E-A3 1.1) NO se activa porque la seta no está pulsada: tienta a descartar el CBTH.","Sale a la vez el bloqueo del carro A/A con el carro cerrado: tienta a ir al carro de aire. Las dos alarmas tienen un punto común: el hilo 258 que viene del CBTH.","La tensión del UT2 es PULSADA (test del módulo safety): el polímetro marca algo menos de 24 V; no es un fallo."],
 diag:["Ver que las dos alarmas comparten el hilo 258 (bucle de setas y FC del carro A/A salen de E-X61:8).","Armario E, respecto a 0 V (E-X68:2): tensión pulsada en E-X61:9 (hilo 181) y 0 V en E-X61:8 (hilo 258) → el corte está entre las dos bornas, es decir, en el tramo que va y vuelve por el CBTH.","En el AO del CBTH: tensión en el conductor 9 de ECBTH-W pero 0 V en el tornillo de CBTH-X61:9 (o continuidad CBTH-X61:9 ↔ E-X61:9 abierta sin tensión) → conductor 9 suelto.","Comprobar que la seta del AO cierra 9-8 (continuidad sin tensión) para descartarla."],
 repara:["Meter a fondo el conductor 9 en CBTH-X61:9, apretar y prueba de tirón a las bornas 8 y 9.","Rearmar: E-A8 4.1 ● y desaparecen la parada de emergencia y el bloqueo del carro A/A.","Pulsar cada seta (AO, pupitre, elevación izquierda y derecha) y comprobar que la PBB para y da su alarma; rearmar."],
 puntos:[["Comprueba todas las setas y no se queda ahí",15],["Relaciona las dos alarmas por el hilo 258 (no va al carro de aire)",25],["Mide en E-X61:9 / E-X61:8 y localiza el tramo del CBTH",35],["Encuentra CBTH-X61:9, repara y prueba las setas",25]],
 variante:"N5-02: mismo síntoma, pero con el conductor 8 de ECBTH-W flojo en E-X61:8 (armario E): ahí hay que encontrar la borna en el AE y no en el CBTH."},
{id:"N5-02",nv:5,t:"Dos alarmas a la vez: parada de emergencia + «Bloqueo PBB carro A/A» con el carro cerrado · conductor 8 de ECBTH-W flojo en E-X61:8",
 sis:"Punto común del bucle de setas y del FC del carrito PCAIR E-S100 · E-X61:8 (hilo 258) → E-A8 4.1 y E-A2 5.1 · folios 43, 59 y 68",tipo:"PAS",min:50,
 tecnico:["OT: la PBB no se mueve.","Magelis: «Bloqueo PBB carro A/A» / alarma PCAir y una parada de emergencia (anotar el texto exacto). El carro de aire está recogido y su puerta cerrada.","No hay ninguna seta pulsada."],
 prep:["Mando cortado (E-S0.1). Armario E, bornero E-X61, borna 8: aflojar SOLO el conductor 8 de la manguera ECBTH-W (el que llega del CBTH, de la seta del AO) y dejarlo apoyado. El hilo 258 RD hacia E-X59:13 y el 258 BK de E-WCARRO (FC del carro) quedan bien apretados en la misma borna.","Dar mando y anotar las alarmas: el bucle de setas y el FC del carro se quedan los dos sin tensión."],
 cadena:"E-A8 UT2 (hilo 181) → E-X61:9 → ECBTH-W · 9 → CBTH-X61:9 → seta AO 9-8 → CBTH-X61:8 → ECBTH-W · 8 ✖ → E-X61:8 → reparte a: (1) hilo 258 → E-X59:13 → pupitre CP-S5 → setas H-S4 / H-S3 → E-X55:14 → 624 → E-A8 4.1 «SETAS EMERGENCIA»; (2) E-WCARRO 258 BK → E-S100 11-12 → E-WCARRO 22 BN → E-X61:12 (hilo 22) → E-A2 5.1 «BLOQUEO PBB CARRO A/A».",
 trampas:["La alarma más llamativa es la del carro A/A: quien va al carro encuentra el FC E-S100 cerrado y bien.","Las setas están rearmadas: quien revisa setas una a una pierde el tiempo.","En el tornillo de E-X61:8 parece que «hay borna»: los otros dos hilos de la borna están bien apretados; el que falla es el que entra del CBTH."],
 diag:["Ver que el FC del carro y el bucle de setas cuelgan del mismo punto: E-X61:8 (hilo 258).","Respecto a 0 V (E-X68:2): tensión pulsada en E-X61:9 y en el conductor 8 de ECBTH-W (punta), 0 V en el tornillo de E-X61:8 y en los dos hilos 258 → borna floja en el conductor que entra.","Contraste: en el CBTH, CBTH-X61:8 tiene tensión (la seta del AO cierra) → el fallo no está en el CBTH, está en el AE."],
 repara:["Apretar el conductor 8 en E-X61:8 y prueba de tirón a los tres hilos de la borna.","Rearmar: E-A8 4.1 ● y E-A2 5.1 ●; desaparecen las dos alarmas.","Abrir la puerta del carro A/A y comprobar que sale el bloqueo; pulsar una seta y comprobar la parada."],
 puntos:[["No se queda en el carro de aire",20],["Une las dos alarmas en el hilo 258 / E-X61:8",30],["Mide tensión en el conductor y en el tornillo y localiza la borna floja",35],["Repara y prueba carro y setas",15]],
 variante:"Aflojar solo el 258 BK de E-WCARRO en E-X61:8: sale únicamente el bloqueo del carro A/A con el carro cerrado (nivel 3)."},
{id:"N5-03",nv:5,t:"No traslada con los variadores bien · frenos de traslación sin 220 V del SAI · conductor suelto en H-X52:1",
 sis:"Frenos de traslación T-Y1 / T-Y2 (220 V de SAI) · E-Q24 → E-K0.1 5-6 → E-K24 → E-X56:1-2 → H-X52:1-2 · bobina E-K24 por E-A6 2.1 (folio 64) · estado E-K24 en E-A3 3.4",tipo:"PAS",min:50,
 tecnico:["OT: la PBB no traslada (ni adelante ni atrás). Elevación, cabina y extensión funcionan.","Al pedir traslación se oye el contactor y los motores hacen fuerza o zumban, pero las ruedas no giran (o se para enseguida).","Magelis: anotar el texto exacto (variadores o frenos); el examinador lo confirma al preparar."],
 prep:["Cortar mando y abrir E-Q24 (2P 6 A, 220 V de SAI de los frenos). Comprobar ausencia de tensión en H-X52:1-2.","En el bornero de elevación H-X52, borna 1: aflojar el conductor que llega del armario E (de E-X56:1) y dejarlo apoyado, sin apretar.","Cerrar E-Q24 y dar mando. PRUEBA MUY CORTA: pedir traslación solo un instante para confirmar que no abren los frenos y anotar la alarma. No forzar los motores con el freno cerrado.","Confirmar en campo los números de borna de E-X56 / H-X52 antes del examen (vienen de la guía de SAI de la PWA)."],
 cadena:"SAI 220 V (CT) → CBTH-X12:1-2 → ECBTH-W3 → E-S0.1 → E-X66:1-2 → E-Q24 (6 A) → E-K0.1 5-6 → E-K24 (bobina: salida E-A6 2.1, hilo 293 · estado R2-R1 → E-A3 3.4, hilo 739) → E-X56:1-2 → manguera a elevación → H-X52:1 ✖ / H-X52:2 → frenos T-Y1 (motor izquierdo) y T-Y2 (motor derecho).",
 trampas:["Los frenos NO van por la red de 400 V: van por el SAI. Quien mide 400 V en variadores y motores lo encuentra todo bien.","Los variadores pueden dar fallo por sobrecarga al tirar con el freno cerrado: tienta a rearmarlos o cambiarlos.","E-K24 entra y E-A3 3.4 cambia bien: el mando de frenos funciona, el fallo está aguas abajo del contactor.","Los dos frenos fallan a la vez: no es un freno averiado, es el común de los dos."],
 diag:["Pedir traslación y ver que E-K24 entra (E-A6 2.1 ● y E-A3 3.4 cambia) → el mando está bien.","Medir 220 Vac con traslación pedida: en la salida de E-K24 / E-X56:1-2 hay 220 V; en H-X52:1-2 (conductor del lado frenos) no → corte en el tramo hacia elevación.","En H-X52:1: 220 V en la punta del conductor que llega del armario y nada en el tornillo / hilo hacia los frenos → borna floja.","Sin tensión (E-Q24 abierto): continuidad E-X56:1 ↔ H-X52:1 correcta hasta la punta, abierta hasta el tornillo."],
 repara:["Con E-Q24 abierto: meter a fondo el conductor en H-X52:1, apretar y prueba de tirón a H-X52:1-2.","Cerrar E-Q24: con traslación pedida, 220 V en H-X52:1-2 y los frenos abren (se oye el clic de los dos).","Trasladar adelante y atrás y rearmar los variadores si quedó algún fallo."],
 puntos:[["Sabe que los frenos van por el SAI (no por el 400 V)",25],["Comprueba E-K24 (E-A6 2.1 / E-A3 3.4) y descarta el mando",20],["Mide 220 V por tramos hasta H-X52 con seguridad",35],["Repara sin forzar los motores y prueba la traslación",20]],
 variante:"Aflojar el conductor en E-X56:1 (armario E): mismo síntoma, pero se localiza sin salir del AE."},
/* v1349 (18/12/2026): el contactor de seguridad principal E-K0 no cierra · bobina sin tensión (hilo 616 suelto de E-A6 3.1).
   Avería de conocimiento de fabricación: entender cómo manda la línea de seguridades al 400 V y por qué NO se puentea. */
{id:"N5-04",nv:5,t:"No hay ningún movimiento y la Magelis da «011 Línea de seguridades activada» · el contactor de seguridad E-K0 no cierra · hilo 616 suelto de E-A6 3.1 a la bobina de E-K0",
 sis:"Contactor de seguridad principal E-K0 (400 V al distriblock E-X72) · bobina A1-A2 por la salida safety E-A6 3.1, hilos 616 / 617 · realimentación al PLC por E-K0 13-14 en serie con E-K0.1 13-14 → E-A0 1.1 · folio 64 / 68",tipo:"PAS",min:50,
 tecnico:["OT: la PBB no hace NINGÚN movimiento de fuerza (ni traslación, ni elevación, ni cabina).","Al rearmar se oye entrar UN contactor, pero no los dos; la alarma vuelve.","Magelis: «011 Línea de seguridades activada», sin indicar ningún componente (setas, bordes y finales correctos)."],
 prep:["PBB en reposo y mando cortado (E-S0). En el armario E, en la bobina del contactor E-K0: aflojar el hilo 616 en A1 (viene de la salida safety E-A6 3.1) y dejarlo apoyado sin apretar. El hilo 617 (0 V a E-A6) queda bien.","Dar mando y rearmar: comprobar que E-K0.1 entra y E-K0 NO, que no hay fuerza de 400 V y que sale la 011. Anotar el texto exacto."],
 cadena:"Línea sana → módulo safety E-A6 da salida 3.1 (hilo 616) → bobina E-K0 A1-A2 (617 a 0 V) → E-K0 cierra → 400 V de E-S0 al distriblock E-X72 (variadores E-Q1, bomba E-Q3, giro cabina/brazo E-Q40, trafo P-T1 E-Q15). Realimentación al PLC: +24 V (189) → E-K0.1 13-14 (251) → E-K0 13-14 → hilo 250 → E-A0 1.1 (IN01 «LÍNEA DE SEGURIDADES»): solo se enciende si ENTRAN LOS DOS. Segundo canal: E-A6 4.1 → E-K0.1 (618/619). Enclavamiento 23-24 de E-K0 en serie con E-K26 (retorno autónomo de SAI).",
 trampas:["La 011 lleva a buscar una seta, un borde o un final abierto: están todos bien y E-A8 / E-A9 / E-A10 encendidos. No es una entrada de campo.","Como no hay fuerza, tienta mirar el interruptor general E-S0 o la acometida de 400 V: la entran bien, el que no cierra es E-K0.","E-K0.1 SÍ entra: quien solo oye «entra un contactor» cree que la línea cerró. Hay que ver que E-K0 NO cierra.","PROHIBIDO puentear: forzar los contactos de E-K0 (13-14, 23-24) o alimentar su bobina desde fuera anula toda la línea de seguridad y el PLC da fallo. Si el técnico lo propone, la prueba es ELIMINATORIA."],
 diag:["Rearmar mirando los dos contactores: E-A6 3.1 y 4.1 dan salida (sus LED ●), pero solo cierra E-K0.1; E-K0 no → E-A0 1.1 apagado (de ahí la 011).","Respecto a 0 V (E-X68:2): 24 V en la salida E-A6 3.1 y en la punta del hilo 616; 0 V en el tornillo de E-K0 A1 → el corte está en la borna de la bobina.","Contraste con el canal bueno: en E-K0.1 A1 (hilo 618) sí hay 24 V y por eso entra.","Confirmar que la bobina de E-K0 no está cortada (continuidad A1-A2 sin tensión) para no cambiar el contactor sin motivo."],
 repara:["Meter a fondo el hilo 616 en E-K0 A1, apretar y prueba de tirón.","Rearmar: entran E-K0 y E-K0.1, E-A0 1.1 ● y se borra la 011; hay 400 V en el distriblock y la PBB se mueve.","Pulsar una seta y comprobar que caen los dos contactores y vuelve la 011; rearmar."],
 puntos:[["Sabe que E-K0 es el contactor de seguridad del 400 V y que la línea manda su bobina desde E-A6",25],["Ve que entra solo E-K0.1 y relaciona la 011 con el retorno 13-14 → E-A0 1.1 (no con una seta)",30],["Mide la bobina (616 en A1) y localiza la borna floja sin cambiar contactor ni módulo",30],["NO puentea la línea; repara y prueba la parada de emergencia",15]],
 variante:"Aflojar el hilo 618 en la bobina de E-K0.1 (canal 2): entra E-K0 y no E-K0.1; se pierde el alumbrado/capota/portón (E-Q150) y los frenos (E-K0.1 5-6), y también sale la 011 por el retorno en serie."}

];
window.EXAMEN_TECNICO=EXAMEN;
const E=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ul=L=>`<ul>${L.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`;
const ol=L=>`<ol>${L.map(x=>`<li>${E(x)}</li>`).join("")}</ol>`;
let TEC=false;
/* v1201: ✔ «comprobada en campo» junto al número · se guarda en Supabase (examen_validado) y pasa a la fuente verificada del agente */
let VAL={};try{VAL=JSON.parse(localStorage.getItem("pbb_exval")||"{}")}catch(e){}
window.EXAMEN_VALIDADO=()=>VAL;
const fF=t=>{try{const d=new Date(t);return d.toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit",year:"2-digit"})}catch(e){return""}};
function okBtn(id){const v=VAL[id];return `<button type="button" class="exok${v?" on":""}" data-exok="${E(id)}" title="${v?E("Comprobada en campo · "+(v.por||"")+" · "+fF(v.validado_en)):"Marcar como comprobada en campo"}">${v?"✔ Comprobada en campo":"☐ Comprobar"}</button>${v?`<span class="exokf">${E((v.por||"").split("@")[0])} · ${fF(v.validado_en)}</span>`:""}`}
async function cargaVal(){try{if(typeof sb=="undefined")return;const r=await sb.from("examen_validado").select("id,por,nota,validado_en");if(r.error||!Array.isArray(r.data))return;
 const n={};r.data.forEach(x=>n[x.id]=x);VAL=n;localStorage.setItem("pbb_exval",JSON.stringify(VAL));pinta()}catch(e){}}
async function marcaVal(id){const a=EXAMEN.find(x=>x.id==id);if(!a)return;const ya=VAL[id];
 if(ya){if(!confirm(`¿Quitar la validación de campo de ${id}? Dejará de ser una resolución confirmada para el agente.`))return}
 else if(!confirm(`${id} · ¿Comprobada en campo y con todos los pasos correctos?\n\nQuedará como resolución confirmada de averías para el agente supervisor.`))return;
 let por="";try{por=(user&&user.email)||""}catch(e){}
 try{const q=ya?await sb.from("examen_validado").delete().eq("id",id):await sb.from("examen_validado").upsert({id,por,validado_en:new Date().toISOString()});
  if(q.error)throw q.error}catch(e){msg&&msg("No se pudo guardar: "+((e&&e.message)||e));return}
 if(ya)delete VAL[id];else VAL[id]={id,por,validado_en:new Date().toISOString()};localStorage.setItem("pbb_exval",JSON.stringify(VAL));pinta();
 try{msg(ya?`${id}: validación quitada`:`${id}: comprobada en campo ✔ · actualizando el agente…`)}catch(e){}
 try{if(typeof window.pbbConocimientoSync=="function"){const r=await window.pbbConocimientoSync(true);try{msg(r.ok?"Agente supervisor actualizado con la resolución validada":"Agente: "+r.msg)}catch(e){}}}catch(e){}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-exok]");if(b){e.preventDefault();marcaVal(b.dataset.exok)}});
function ficha(a,i){const tot=a.puntos.reduce((s,p)=>s+p[1],0);
 return `<article class="exc"><div class="exch"><span class="exn">${E(a.id)}</span>${TEC?"":okBtn(a.id)}<span class="exl" style="background:${NIV[a.nv][1]}">Nivel ${a.nv} · ${E(NIV[a.nv][0])}</span><span class="ext">⏱ ${a.min} min · ${E(a.tipo)}</span></div>
 <h3>${E(TEC?"Avería "+a.id:a.t)}</h3>${TEC?"":`<p class="exs">${E(a.sis)}</p>`}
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
 v.querySelector(".exl0").innerHTML=[1,2,3,4,5].map(n=>{const L=EXAMEN.filter(a=>a.nv==n);if(!L.length)return"";
  return `<section class="exniv"><h2 style="--c:${NIV[n][1]}"><span>NIVEL ${n}</span>${E(NIV[n][0])}<em>${L.length}</em></h2>${TEC?"":`<p class="exnd">${E(NIV[n][2])}</p>`}${L.map(ficha).join("")}</section>`}).join("");
 const b=v.querySelector(".exvt");b.textContent=TEC?"🔓 Vista examinador":"👁 Vista técnico";b.classList.toggle("on",TEC)}
window.examen=function(){try{const n=document.getElementById("navd");if(n&&typeof window.navdCierra=="function")window.navdCierra()}catch(e){}
 let v=document.getElementById("exV");
 if(!v){v=document.createElement("div");v.id="exV";
  v.innerHTML=`<div class="exhd"><div><b>🎓 EXAMEN TÉCNICO</b><span>${EXAMEN.length} averías simuladas en 5 niveles · solo administrador</span></div><button type="button" class="exx" aria-label="Cerrar">✕</button></div>
  <div class="exbar"><button type="button" class="exvt"></button></div><div class="exl0"></div>`;
  v.querySelector(".exx").onclick=()=>{v.classList.remove("on");document.documentElement.classList.remove("exOn")};
  v.querySelector(".exvt").onclick=()=>{TEC=!TEC;pinta()};document.body.appendChild(v)}
 TEC=false;pinta();cargaVal();v.classList.add("on");document.documentElement.classList.add("exOn");v.scrollTop=0};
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
#exV .exok{margin:0!important;width:auto!important;padding:5px 10px!important;border-radius:999px!important;font-weight:800!important;font-size:12px!important;line-height:1!important;background:transparent!important;color:#2e7d32!important;border:1.5px dashed #2e7d32!important}#exV .exok.on{background:#2e7d32!important;color:#fff!important;border-style:solid!important}#exV .exokf{font-size:11px;font-weight:700;color:#2e7d32}
#exV .exl{font-weight:800;font-size:12px;background:#c62828;color:#fff;padding:5px 9px;border-radius:999px}#exV .ext{font-size:12px;opacity:.75}
#exV h3{margin:0 0 4px;font-size:16px;line-height:1.3}#exV .exs{margin:0 0 10px;font-size:13px;opacity:.75}
#exV .exbox{border-radius:12px;padding:10px 12px;margin:8px 0;background:rgba(2,136,209,.10);border:1px solid rgba(2,136,209,.35)}#exV .exbox b{font-size:13.5px}
#exV ul,#exV ol{margin:6px 0 4px;padding-left:20px}#exV li{font-size:13.5px;line-height:1.45;margin:3px 0}
#exV details{margin-top:10px;border-radius:12px;background:rgba(109,40,217,.06);border:1px solid rgba(109,40,217,.3);padding:8px 12px}
#exV summary{list-style:none;}#exV summary::-webkit-details-marker{display:none}#exV summary{font-weight:800;font-size:14px;color:#6d28d9;cursor:pointer;padding:4px 0}
#exV h4{margin:12px 0 2px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#e65100}
#exV p{font-size:13.5px;line-height:1.45;margin:4px 0}#exV .exmono{font:12px/1.55 ui-monospace,Menlo,monospace}
#exV table{width:100%;border-collapse:collapse;font-size:13.5px}#exV td{padding:5px 4px;border-bottom:1px solid rgba(127,127,127,.25)}#exV td:last-child{text-align:right;font-weight:800;white-space:nowrap}
#exV .exniv h2{display:flex;align-items:center;gap:10px;margin:18px 0 4px;font-size:17px;color:var(--c)}#exV .exniv h2 span{font:800 12px/1 ui-monospace,Menlo,monospace;letter-spacing:1px;background:var(--c);color:#fff;padding:6px 9px;border-radius:8px}#exV .exniv h2 em{margin-left:auto;font-style:normal;font-size:12px;opacity:.7}#exV .exnd{margin:0 0 10px!important;font-size:12.5px!important;opacity:.75}
#exV .extot td{font-weight:800;border-bottom:0}`;document.head.appendChild(st);
})();
