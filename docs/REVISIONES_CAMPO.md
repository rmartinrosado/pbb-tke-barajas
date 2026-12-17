# Revisiones en campo · PWA PBB TKE

Pendientes: 20 · Hechas: 8

## RC-001 · E-A1 · LED 2.1 · borna 3.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «válvula SUBIR elevación»; rev. J: «BAJA 1 ELEVACIÓN» (DON09, hilo 600). Se deja la rev. J.
- Qué comprobar: Etiqueta y destino del hilo de E-A1 3.1: ¿válvula de subida o primera válvula de bajada? Mirar qué LED se enciende al subir y al bajar la PBB.
- Resultado: PBB 564 (17/12/2026, parcial): en E-A1 borna 3.1 hay hilo 600 rojo (como la rev. J). Falta ver qué LED se enciende al subir y al bajar la PBB.

## RC-002 · E-A1 · LED 2.2 · borna 4.1 · PENDIENTE
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «válvula BAJAR elevación»; rev. J: «BAJA 2 ELEVACIÓN» (DON10, hilo 601). Se deja la rev. J.
- Qué comprobar: Junto con RC-001: al BAJAR la PBB, ¿se encienden los LED 1 y 2 del módulo 2 de E-A1, o solo el 2?

## RC-007 · P-A5 · LED 1.3 · borna 1.4 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Suelo sube derecha → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-008 · P-A5 · LED 1.4 · borna 2.4 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Suelo sube izquierda → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-009 · P-A5 · LED 2.1 · borna 3.1 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Sensores presencia de avión → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-010 · P-A5 · LED 3.1 · borna 5.1 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Brazo autonivelador contacto → soltar hilo (folio 86). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-011 · P-A5 · LED 3.2 · borna 6.1 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Brazo autonivelador arriba 2 → puente 6.1 ↔ 6.2 (+24 V) (folio 86). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-012 · P-A5 · LED 3.3 · borna 5.4 · PENDIENTE
- Origen: Tabla de puentes (actuación sin validar) (2026-11-30)
- Qué pasa: Brazo autonivelador arriba 1 → puente 5.4 ↔ 5.5 (+24 V) (folio 86). Sale de la regla del estado en reposo, sin validar en campo.
- Qué comprobar: Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

## RC-016 · ACR · PENDIENTE
- Origen: Foto de campo · caja Himel en el tren de rodaje (manguera ACRAO-W1 al armario AO) (2026-11-30)
- Qué pasa: Caja de bornas de 40 bornas (1-15 + PE 16 · 17-39 + PE 40) en el tren de rodaje, unida al armario AO por la manguera ACRAO-W1. No aparece en el esquema PBB 504/508, ni en el CBTH 504, ni en el AAA (PCA RDX 1520-4UG).
- Qué comprobar: Etiqueta de la regleta (código +ACR-X…), a qué va cada manguera que sale (cuántas y su rótulo) y la relación con las señales AO del CBTH (X3:25-43).

## RC-017 · CBTH · borna X2 / X61 · PENDIENTE
- Origen: Cotejo plano CBTH 504 (2013) ↔ esquema PBB 504/508 (2024) (2026-11-30)
- Qué pasa: El plano del CBTH llama X2 al regletero de señales de la pasarela; el esquema PBB lo llama +CBTH-X61. Las bornas coinciden por función (8-9 seta AO, 13 desbloqueo AO, 16 bloqueo seta AO…). La PWA los trata como el mismo.
- Qué comprobar: Etiqueta real del regletero en el armario CBTH (X2 o X61) y que la borna 13 lleva el desbloqueo AO hacia E-X61:13.

## RC-018 · AO · PENDIENTE
- Origen: Fotos de campo del armario AO · sin plano propio (2026-11-30)
- Qué pasa: No hay plano del armario AO. La PWA deduce su cableado del CBTH (X3:25-44): selector DESBLOQUEO «400Hz-PBB-PCA» → X3:38, MARCHA/PARADA A/A → X3:32/33, selector NB/WB/1T → X3:34/35/36, ENROLLAR/DESENROLLAR manguera A/A → X3:43/44.
- Qué comprobar: Que cada mando del AO llega a su borna del CBTH X3 (medir 24 V al accionarlo) y de dónde salen los pilotos SERVICIO/ALARMA de 400 Hz, PCA y PBB. Conseguir el plano del AO (AENA / instalador).

## RC-019 · AO · PENDIENTE
- Origen: Fotos de campo del armario AO (2026-11-30)
- Qué pasa: Mandos del AO que no aparecen en el CBTH X3: selector REFRIGERACIÓN/CALEFACCIÓN, pilotos MANGUERA RECOGIDA / COMPLETAMENTE EXTENDIDA y pulsadores ENROLLAR/DESENROLLAR del 400 Hz. Irían directos a la PCA o al recogedor 400 Hz (quizá por la caja +ACR del tren de rodaje, RC-016).
- Qué comprobar: A dónde van esos mandos: seguir sus hilos desde el AO (¿manguera ACRAO-W1 a la caja +ACR, a la PCA o al recogedor del 400 Hz?).

## RC-020 · E-A8 · LED 3.1 · borna 5.1 / 5.2 · PENDIENTE
- Origen: Revisión de borneros (cableado rev. J ↔ convenio de EH-W1) (2026-12-01)
- Qué pasa: El plano se leyó como H-X51:3 y H-X51:12 con los conductores 12/13 cruzados. Se corrige a H-X51:12 (EH-W1 cond. 12, H-W11 BK) y H-X51:13 (EH-W1 cond. 13, H-W11 GY 285), como el resto de la manguera EH-W1 (mismo número de conductor y de borna en E-X55 y H-X51).
- Qué comprobar: En la caja de elevación H-X51: ¿el F.C. de traslación H-S1 (manguera H-W11) entra por las bornas 12 (BK) y 13 (GY, hilo 285)? ¿Llegan a E-X55:12 y E-X55:13?

## RC-021 · H-X51 · borna H-X51:24 / 25 · PENDIENTE
- Origen: Revisión de borneros (simulador Check) (2026-12-01)
- Qué pasa: En el folio 44 (electroválvulas) el texto del plano cita H-X51:24 y H-X51:25 junto al 0 V (205) y la tierra GNYE de las mangueras H-W6…H-W10. Se han puesto 24 = 0 V común de las electroválvulas (continúa a H-X51:23) y 25 = PE. Foto de la caja de elevación (01/12/2026): la regleta H-X51 tiene bornas verde-amarillo (PE) en la zona 24-25; comprobar si la 24 también es PE.
- Qué comprobar: En la caja de elevación: ¿a qué bornas llegan los BU (0 V) y los GNYE (PE) de las electroválvulas H-Y1…H-Y5? ¿Hay puente 24 → 23?

## RC-022 · H-X51 · borna H-X51:27 · PENDIENTE
- Origen: Revisión de borneros (simulador Check) (2026-12-01)
- Qué pasa: En el folio 61 (frenos y límites de traslación) salen H-X51:26, 27 y 30 con el +24 V (189) de las mangueras H-W19 y H-W20. Los datos llevan todos los retornos 189 a la 26; se ha añadido la 27 como +24 V común puenteado.
- Qué comprobar: ¿Qué retornos 189 de H-W19 (motor izquierdo T-S5/T-S6) y H-W20 (motor derecho T-S7/T-S8) van a la 26 y cuáles a la 27?

## RC-023 · Borneros de servicio · borna varios (ver «revisar en campo» en el simulador) · PENDIENTE
- Origen: Revisión de borneros (folios 10-96, circuitos que no pasan por el PLC) (2026-12-01)
- Qué pasa: Se han añadido 193 bornas de iluminación, enchufes, focos, gálibos, lunetas, capota, portón, suelo basculante, suelo térmico, motores de cabina, bomba, frenos, megafonía, flash, semáforo y señales al CBTH (E-X53, E-X54, E-X56, E-X57, E-X59, E-X68.1, E-X70, E-X78, C-X51, C-X55, ET-X51, H-X52, IT-X50, IT-X52, MT-X51, P-X50, P-X51, P-X55, P-X60, P-X92, P-X92.1, P-X92.3, C4-X64, CBTH-X60). El circuito de cada grupo es seguro; el orden exacto de algunas bornas dentro del grupo no.
- Qué comprobar: Al pasar por cada caja, cotejar las bornas marcadas «revisar en campo» (fases, neutro y PE de motores, capota, portón, cámara, megafonía, semáforo y señales P-X60 / CBTH-X60).

## RC-024 · E-A10 · LED 2.1 · borna IN02S · P-X92.1:14-29-15 · PENDIENTE
- Origen: Alarma Magelis del bumper lateral izquierdo de cabina (2026-12-01)
- Qué pasa: El bumper lateral izquierdo de cabina (C-B29 + C-B30 en serie, E-A10 2.1) no tiene alarma propia en el catálogo de la Magelis. Se ha asociado a 262 «Parada por detección lateral» (ya estaba) y también a 015 «Bumper del ala activado» (que la app tenía solo con el láser de ala). En la 015 la primera actuación mira el LED de E-A10 2.1 antes de ir al láser. 01/12/2026: confirmado el concepto (bumper de ala = bordes o bandas que protegen la cabina contra el fuselaje, no el radar de ala); en la app la 015 ya no lleva al láser de ala. Falta ver en campo que la 015 apaga el LED de E-A10 2.1.
- Qué comprobar: Pisar el bumper lateral izquierdo de cabina (con la PBB parada y segura) y anotar qué alarma da la Magelis: 015, 262 u otra. Confirmar también en el manual RCS.

## RC-025 · E-A9 · LED 2.1 · borna IN02S · 5.1 · 6.1 · 8.1 (antiatrapamientos) y E-A10 4.1 (SS-B15) · PENDIENTE
- Origen: Puente del portón C-S9 a UT validado en campo (2026-12-01)
- Qué pasa: En el portón C-S9 (E-A8 1.1, sensor de 3 hilos sin hilo en la n.2) el puente a UT funciona (hilo 377 soltado, 1.1 ↔ 1.2: sin 108 y LED 1 encendido). Los antiatrapamientos (E-A9 2.1 / 5.1 / 6.1 / 8.1) y la puerta de servicio SS-B15 (E-A10 4.1) están en la misma situación y la app sigue dibujando IN ↔ +24 V hilo 613.
- Qué comprobar: Con el elemento activado, soltar y aislar el hilo de campo de la entrada y probar el puente IN n.1 ↔ UT n.2: anotar si se quita la alarma y se enciende el LED sin fallo. Si funciona, pasar esos puentes a UT como en el portón.

## RC-027 · CAJA BORDE · borna ida / retorno (bucle E-U5 · H-X51:21-22) · PENDIENTE
- Origen: Foto de campo de la caja de paso de los bordes de ruedas (2026-12-02) (2026-12-02)
- Qué pasa: Entre el conector de bordes CON-ELEV y el bornero H-X51:21-22 hay una caja de conexiones intermedia (CAJA BORDE) al lado del motor de la rueda derecha, que no sale en el folio 41. Tiene 3 prensaestopas: uno a la izquierda (cable negro) y dos a la derecha (cables grises FACAB EFK 300 P 2×1 mm²). El plano da H-W18 como H07RN-F 3×1,5 BN/BK de H-X51 al conector. En la app: H-X51:21 → H-W18 → CAJA BORDE:1 → CON-ELEV … CON-ELEV → CAJA BORDE:2 → H-W18 → H-X51:22.
- Qué comprobar: Abrir la CAJA BORDE: ¿qué cable sube a H-X51 (¿el negro, H-W18?) y cuál va a CON-ELEV? ¿Para qué es el segundo cable gris? Anotar la numeración de bornas o empalmes de dentro (ida = H-X51:21, retorno = H-X51:22) y colores. Foto del interior para la ficha.

## RC-028 · CON-ELEV / T-CON10 · borna pin 1 (ida del bucle E-U5 · H-X51:21) · PENDIENTE
- Origen: Croquis del agente del bucle de bordes de ruedas (OT PBB 540, folio 41) (2026-12-09)
- Qué pasa: En el cableado de la PWA (folio 41) el tramo CAJA BORDE → conector de bordes figura como «T-CON10:1», y T-CON10 vuelve a salir entre T-B5 y T-B6 (pines 3 y 2). El resto de la documentación de la app (examen, componentes, simulador) dice CON-ELEV → T-B5 → T-CON10 → T-B6: dos conectores distintos. Puede que el plano llame T-CON10 a los dos o que CON-ELEV sea otra referencia.
- Qué comprobar: En el tren de ruedas: ¿cómo se rotula el conector al que llega H-W18 desde la CAJA BORDE (CON-ELEV o T-CON10)? ¿Es el mismo conector que une el delantero T-B5 con el trasero T-B6 o son dos? Anotar referencia, nº de pines y qué pin es ida (H-X51:21) y retorno (H-X51:22). Foto del rótulo.

## RC-003 · E-A1 · LED 4.4 · borna 8.2 · HECHA
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «AUTORIZACIÓN COLUMNA»; rev. J: reserva sin hilo (DON28). Se deja reserva.
- Qué comprobar: ¿Hay hilo en la borna 8.2 de E-A1 (módulo 4)? Si lo hay, número de hilo y a dónde va.
- Resultado: PBB 564 (17/12/2026): en E-A1 borna 8.2 HAY hilo, nº 678; destino sin identificar. Cuadra con el PLC_RCS («autorización columna»), no con la rev. J (reserva). App: «Autorización columna? · hilo 678 · destino por confirmar».

## RC-004 · E-A9 · LED 1.1 · borna 1.1 · HECHA
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (2026-11-30)
- Qué pasa: PLC_RCS: «AUTORIZACIÓN COLUMNA»; rev. J: «pulsador luminoso OK retirada PBB H-S11» (DIS01, hilo 680). Se deja la rev. J (no se puentea).
- Qué comprobar: Etiqueta del hilo de E-A9 1.1 y si el LED 1 del módulo 1 se enciende al pulsar «OK retirada PBB» en el pupitre.
- Resultado: PBB 564 (17/12/2026): E-A9 borna 1.1 lleva hilo 680; su LED (mód. 1 LED 1) está apagado y NO cambia al pulsar «OK retirada PBB». E-A9 mód. 1 LED 2 encendido. Por tanto el pulsador no entra por E-A9 1.1 en esta PBB (PLC_RCS: «autorización columna»).

## RC-005 · E-A10 · LED 4.1 · borna 7.1 · HECHA
- Origen: Cotejo PLC_RCS (2026-11-30)
- Qué pasa: PLC_RCS: modo LOCAL/REMOTO APAGADO en reposo (antes la app lo tenía como «cambia»). Se aplica el PLC_RCS.
- Qué comprobar: LED 1 del módulo 4 de E-A10: apagado en LOCAL y encendido en REMOTO (o al revés).
- Resultado: PBB 564 (17/12/2026): E-A10 mód. 4 LED 1 (borna 7.1) ENCENDIDO en REMOTO y APAGADO en LOCAL/MANUAL.

## RC-006 · COM · HECHA
- Origen: Cotejo PLC_RCS (2026-11-30)
- Qué pasa: Módulo de comunicación con el pupitre P-A0 al final del carril, después de E-A10. En el PLC_RCS está rotulado «E-A5», que ya es la alimentación de seguridades.
- Qué comprobar: Etiqueta real de ese módulo en el armario (¿E-A11?) y LED de estado en servicio.
- Resultado: PBB 564 (17/12/2026): el módulo verde al final del carril, después de E-A10, está rotulado E-A11 y tiene su LED (UL) verde encendido en servicio. App y PDF del armario: E-A11 · comunicación con el pupitre.

## RC-013 · P-A6 · LED 4.1 · borna 7.1 · HECHA
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (pupitre) (2026-11-30)
- Qué pasa: PLC_RCS: «PULSADOR LUMINOSO OK RETIRADA PBB» (apagado); rev. J: láser detector de ala DIG OUT 3 «velocidad lenta» (DIN13). Se deja la rev. J. Va con RC-004 (en el PLC_RCS el OK retirada está aquí y E-A9 1.1 es «autorización columna»).
- Qué comprobar: Qué hay cableado en P-A6 borna 7.1: el pulsador OK retirada PBB (H-S11) o la salida del láser de ala. Pulsar «OK retirada PBB» y ver si se enciende P-A6 mód. 4 LED 1 o E-A9 mód. 1 LED 1.
- Resultado: PBB 564 (17/12/2026): al pulsar «OK retirada PBB» se enciende P-A6 mód. 3 LED 4 (la app lo tenía como «OK Handling»). Pendiente: ver si hay algo cableado en P-A6 borna 7.1 (mód. 4 LED 1).

## RC-014 · P-A6 · LED 4.2 · borna 8.1 · HECHA
- Origen: Cotejo PLC_RCS ↔ esquema rev. J (pupitre) (2026-11-30)
- Qué pasa: PLC_RCS: reserva (apagado); rev. J: láser detector de ala DIG OUT 1 «paro» (DIN14, encendido = sin ala). Se deja la rev. J.
- Qué comprobar: ¿Hay hilo en P-A6 borna 8.1? Si la PBB tiene láser de ala, el LED debe estar encendido sin ala delante.
- Resultado: PBB 564 (17/12/2026): P-A6 borna 8.1 SIN hilo; esta posición no tiene láser detector de ala. Con láser, revisar en otra PBB.

## RC-015 · P-A6 · LED 2.4 · borna 4.4 · HECHA
- Origen: Cotejo PLC_RCS ↔ planos PBB 504 (2026-11-30)
- Qué pasa: PLC_RCS: reserva (apagado); la PWA: bypass AKS E-S7 solo en 504/508 (planos PBB 504), reserva en el resto.
- Qué comprobar: En 504 o 508: hilo del bypass AKS E-S7 en P-A6 borna 4.4. En otra posición: borna libre.
- Resultado: PBB 564 (17/12/2026): P-A6 borna 4.4 LIBRE (sin hilo), como se esperaba fuera de 504/508.

## RC-026 · E-A8 · LED 1.1 · borna 1.1 / 1.3 (C-S9 sensor portón) · HECHA
- Origen: Cotejo croquis del puente ↔ esquema rev. J (folio 68) (2026-12-01)
- Qué pasa: Según la rev. J el C-S9 (3 hilos) lleva BN +24 V por P-X92.1:1 → E-X68.1:1 → E-X68:6 (hilo 613), BK señal por P-X92.1:2 → E-X68.1:2 → hilo 377 → E-A8 1.1 y BU 0 V por P-X92.2:3 → E-X68.1:3 → hilo 620 → E-A8 1.3. El croquis «En servicio» de la app solo dibuja el hilo 377 en 1.1 (1.2 libre) y no el 620 en 1.3.
- Qué comprobar: En E-A8 módulo 1: ¿hay hilo en la borna 1.3? Anotar el número (¿620?) y si es el 0 V (BU) del C-S9. Si lo es, se añade al croquis «En servicio»; no se toca al poner el puente 1.1 ↔ 1.2.
- Resultado: PBB 564 (17/12/2026): en E-A8 borna 1.3 hay hilo 620 BLANCO (0 V del C-S9), como la rev. J. App: el croquis «En servicio» del portón lo indica y no se toca al poner el puente 1.1 ↔ 1.2.
