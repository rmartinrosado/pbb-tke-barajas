# Reglas y procedimientos validados en campo (TKE Barajas)

Conocimiento confirmado en campo. Prioridad máxima.

### Final de carrera de seguridad ≠ límite de trabajo
Una cosa es LÍMITE DE TRABAJO activado (tope programado o de ajuste: sensor / inductivo en un módulo de entradas digitales VERDE, p. ej. E-A2, E-A3, P-A6; el PLC corta solo ese sentido, no caen los contactores) y otra FC LÍMITE activado o FRENO activado (final de carrera de SEGURIDAD pisado por sobrecarrera: módulo safety AMARILLO E-A8/E-A9/E-A10, abre la línea de seguridades, caen E-K0 / E-K0.1 y para todo). Presentar exactamente lo que dice el aviso. Si solo dice «límite» va primero el límite de trabajo (verde). Un límite de trabajo (p. ej. extensión) no activa ningún FC: sin puente en E-A8.

### «Freno» = final de carrera activado
«Freno» en un aviso es un final de carrera activado. «Freno de seguridad cabina activado» (alarma 009) = FC del freno del GIRO DE CABINA: IT-S3 (CABIZ) → P-A6 2.4 izquierdo e IT-S3 (CABDE) → P-A6 3.1 derecho (folio 87). Es UN SOLO final de carrera para los dos sentidos de giro de la cabina (confirmado en campo, 10/12/2026), con dos contactos NC 11-12: CABIZ → P-A6 2.4 (girando a la izquierda) y CABDE → P-A6 3.1 (girando a la derecha); el túnel B lleva otro FC propio, IT-S3 (TÚNEL) → P-A6 1.4. «Límite izquierdo / derecho de cabina» (246 / 247) es una ADVERTENCIA (límite de trabajo). Si el aviso es de cabina es giro de cabina: nada de inclinación ni extensión. IT-S3 se nombra solo «Final de carrera (FC)».

### Límite de giro de traslación izquierda / derecha · inductivos H-B3 / H-B4
Inductivos PNP H-B3 (izquierda) y H-B4 (derecha) → E-A3 7.1 (IN13) y 8.1 (IN14), LED ● en servicio; al llegar al límite la entrada se APAGA. Procedimiento validado en campo: para liberar es PUENTE 7.2 → 7.1 (8.2 → 8.1 derecha) en el módulo verde, no soltar hilo. Reparación: ajustar el inductivo a la almena a 1-4 mm (medida de campo 2 mm), quitar el puente y dejar la .2 libre.

### Almena del giro de ruedas
13 pestañas / huecos, 14° por pestaña; 4 inductivos en el mismo soporte (contaje H-B1 / H-B2 y límites H-B3 / H-B4); un único FC de límite para derecha e izquierda (FC de traslación E-A8 IN05S 5.1 · UT1 5.2, H-S1) que actúa en los extremos por un resalte. Medidas de campo: 100 mm entre columnas de inductivos, pestaña 35 mm, hueco 35 mm, resalte 70 mm, inductivo–almena 2 mm. Si no cuenta bien el giro o la Magelis no presenta los grados: inductivos de contaje H-B1 / H-B2.

### Bornas .2 con hilo en el armario E (comprobado en campo 25/11/2026)
E-A1: 1.2, 2.2, 4.2, 5.2, 7.2 y 8.2. E-A2, E-A3 y E-A4: ninguna. E-A8: 2.2 a 8.2 (1.2 libre). E-A9: 1.2, 3.2 y 4.2. E-A10: 1.2, 2.2, 5.2, 6.2, 7.2 y 8.2. El resto de .2 de esos módulos, sin hilo.

### Cada actuación es nueva: sin referencias a otras pasarelas ni OT anteriores
Las actuaciones, resoluciones y diagnósticos se redactan SOLO para la OT y la pasarela en curso. No se citan otras pasarelas (números de PBB distintos), ni OT, órdenes o fechas de casos anteriores, ni frases del tipo «caso real / validado en la PBB …». Lo aprendido de casos anteriores se aplica sin nombrar de dónde viene. Indicación del administrador de TKE Barajas (18/12/2026).

### Cómo funciona el contactor de seguridad E-K0 / E-K0.1 (y por qué no se puentea)
E-K0 es el CONTACTOR DE SEGURIDAD PRINCIPAL del 400 V: la entrada de red (CBTH → E-X11 → interruptor general E-S0) pasa por E-K0 y de ahí al distriblock E-X72, que reparte a los variadores de traslación (E-Q1), la bomba hidráulica (E-Q3), el giro de cabina y el brazo (E-Q40) y el trafo del pupitre (E-Q15); con E-K0 abierto no hay fuerza para ningún movimiento. Su bobina A1-A2 NO la manda un botón: la da la salida safety E-A6 3.1 (hilos 616 / 617), y solo cuando toda la línea de seguridad está sana (setas, bordes de ruedas, finales y zapata); al abrirse cualquier elemento, E-A6 quita la salida y E-K0 cae al instante cortando el 400 V. E-K0.1 es el segundo canal (salida E-A6 4.1, hilos 618 / 619): alimenta por E-Q150 el alumbrado, la capota, el portón y el suelo, da los frenos de traslación por su contacto 5-6 → E-K24 y devuelve su estado al PLC por P-A5 4.1 (hilo 741). Realimentación de la línea al PLC: los contactos auxiliares NO 13-14 de E-K0 y E-K0.1 van EN SERIE (+24 V hilo 189 → E-K0.1 13-14 → hilo 251 → E-K0 13-14 → hilo 250 → E-A0 1.1 «LÍNEA DE SEGURIDADES»): el PLC solo ve la línea sana si ENTRAN LOS DOS contactores. Son contactos guiados mecánicamente: si un polo de potencia se suelda, el espejo no cambia y el PLC detecta la discrepancia. El contacto 23-24 de E-K0 va en serie con E-K26: los 220 V del retorno autónomo de SAI solo llegan a los variadores con E-K0 dentro. POR DISEÑO NO SE PUENTEA: forzar sus contactos (13-14, 23-24), alimentar la bobina desde fuera o puentear E-K0 / E-K0.1 anula de golpe todas las setas, bordes y finales, y el PLC da fallo; ni en banco ni para «sacar la PBB un metro». Con la 011 activa tampoco mueve el retorno autónomo de SAI, porque también depende de E-K0 (23-24) y de E-K0.1 (frenos). Conocimiento de fabricación de las PBB (TKE Barajas).

### Línea de seguridades sin componente indicado: es un cable desconectado; timbrar la manguera CBTH ↔ pasarela
Alarma de la línea de seguridades (011 · 013 · 024 · 065) y la Magelis NO indica ningún componente accionado: el bucle NO se abre por accionamiento de seguridades, sino por la DESCONEXIÓN DE UN CABLE (vena suelta o borna con mal contacto) que corta los 24 V del bucle. NO se proponen componentes de campo ni del armario (setas, bumpers, bordes de ruedas —su activación sería la 010 «Bumpers de la traslación»—, finales de carrera, módulos, contactores). ACTUACIÓN MÁS EFICAZ: timbrado de la manguera que une el CBTH con la pasarela, ECBTH-W: vena 9 E-X61:9 ↔ CBTH-X61:9 y vena 8 CBTH-X61:8 ↔ E-X61:8 (≈0 Ω), tirando de cada hilo y reapretando. Después, inspección cable a cable, borna a borna, con ≈24 V contra E-X68:2 en la trayectoria de origen a destino: E-A8 UT2 (origen) → hilo 181 → E-X61:9 → manguera ECBTH-W vena 9 → CBTH-X61:9 → paso interno del CBTH → CBTH-X61:8 → ECBTH-W vena 8 → E-X61:8 → E-X59:13 → hilo 258 → P-X51:13 (EP-W1) → P-X53:8 → P-X53:7 → hilo 356 → P-X51:12 → E-X59:12 → E-X55:20 → H-X51:20 (EH-W1) → H-X51:29 → H-X51:14 → E-X55:14 → hilo 624 → E-A8 4.1 (destino). El corte está entre la última borna con 24 V y la primera sin tensión. Validado en campo: vena 9 de ECBTH-W (hilo 181) desconectada y con mal contacto en CBTH-X61:9; reconectada y apretada → 011 resuelta. Pauta de TKE Barajas.

### Puentes provisionales (procedimiento de la PWA)
Con un elemento de seguridad activado la PWA presenta el puente provisional con hilo en la entrada / salida del módulo PLC del elemento SOLO para trasladar la PBB a zona segura, en MANUAL y con un compañero vigilando, con etiqueta (nº OT y hora), y nunca se cierra la OT con puentes. Nunca se puentean E-A6 → E-K0 / E-K0.1 ni las setas de emergencia. Cuando el técnico pide sacar la PBB YA, el agente da EXACTAMENTE el puente de la lista «Puentes provisionales validados» de la PWA (registros «puente:»): módulo, borna IN, borna de puente (+24 V en módulo verde, UT en módulo amarillo, o soltar hilo), hilo, folio y bornero de campo, con estas condiciones. Solo los de esa lista; los «REVISAR EN CAMPO» no están validados; nunca los de la lista NUNCA.

### Sensor del portón C-S9
C-S9 → E-A8 1.1 (hilo 377, desde P-X92.2:2 por EP-W4 · 2 y E-X68.1:2). Comprobado en campo (01/12/2026): soltando el hilo 377 de 1.1 y con puente 1.1 ↔ 1.2 (UT) se quita la alarma y el LED se enciende. Traslación hacia atrás con AAA y HZ conectados al avión: BAJAR PORTÓN de cabina y, si hace falta, anular C-S9 así.

### Capota / dosel (son lo mismo)
FC de capota: C-S15 IZQUIERDA → C-X51:20 → E-X57:20 (hilo 273) → E-A2 6.4 (mód. 3 LED 4); C-S16 DERECHA → C-X51:21 → E-X57:21 (hilo 274) → E-A2 7.1 (mód. 4 LED 1); contacto NC 11-12, folio 59, +24 V común hilo 189 en C-X51:1; ● = capota echada. NO EXISTE C-S4. Motores C-M4 (izq.) y C-M4.1 (dcha.): mismo repuesto, montados en espejo (giran en sentido contrario); la cinta va sujeta a cada esquina y se enrolla en una polea en el piñón; al sustituir un motor se ajustan sus finales de carrera de giro de plegado y desplegado para que corten el motor y los dos lados queden sincronizados. Inversores E-K41/42 (izq.) y E-K43/44 (dcha.); salidas E-A1 4.2 / 4.3 desplegar y 3.3 / 3.4 recoger; pulsadores CP-S7 desplegar (P-A4 3.4) y CP-S8 recoger (P-A4 4.4); guardamotores E-Q4 / E-Q4.1 → E-A0 2.4. Una avería de capota NO lleva FC de seguridad, ni de traslación, extensión, rotonda o inclinación, ni puentes ni bypass: la PBB sigue operativa. Primera actuación: si la cinta está rota, reparar; si no, plegar a mano el lado que falla y comprobar con autonivelación (los dos lados deben desplegar y plegar juntos). CAPOTA ≠ RETRACCIÓN: «FC de retracción / extensión» es del TÚNEL (FC de seguridad ET-S1 → E-A8 6.1, hilo 270, y detectores ET-B6 / ET-B7 → E-A2 4.1 / 3.4), nunca de la capota.

### FC de extensión / retracción del túnel (NO es la capota)
Extensión / retracción = movimiento de los túneles. FC de SEGURIDAD de extensión ET-S1 (hilo 270) → E-A8 6.1 (módulo safety amarillo, folio 68): al pisarse corta la línea de seguridades; puente provisional validado E-A8 6.1 ↔ 6.2 (UT) solo para sacar la PBB a zona segura retrayendo. Límites de TRABAJO de extensión / retracción: detectores inductivos ET-B6 (E-A2 4.1) y ET-B7 (E-A2 3.4), folio 58, módulo verde (estado; se ajustan, no se puentean). Si el aviso dice «retracción» o «extensión» NO es la capota / dosel (C-S15 / C-S16): no mezclar.

### Tres tipos de «bumper»
«Bumper de traslación» (alarma 010) = bordes de seguridad de ruedas T-B5 (delantero) y T-B6 (trasero) EN SERIE, por el relé E-U5 → E-A8 2.1; recorrido E-U5 Z1/Z2 → E-X55:21/22 → H-X51:21/22 → H-W18 → CAJA BORDE 1/2 (caja de paso junto al motor de la rueda derecha) → CON-ELEV → bordes. Bordes resistivos: se miden en Ω sin tensión. «Bumper del ala» (alarma 015) son los bordes / bandas que protegen la cabina contra el fuselaje, NO el radar de ala. Los bumpers de cabina y de brazo van en 2 grupos (2 de cabina y 2 de brazo); el puente en el bornero del pupitre P-X92.1 sirve para saber cuál falla (1ª opción el puente en el PLC).

### Antiatrapamiento de túnel interior / medio
«Antiatrapamiento izquierdo / derecho de túnel interior activado» = ha entrado el FC del túnel. Causas: 1) inductivos de límite de trabajo de extensión-retracción desajustados o averiados (la principal); 2) barra pulsada; 3) el antiatrapamiento golpea la caja del AAC. Solución validada en campo: adelantar el soporte guía de inductivos del lateral izquierdo del túnel A exterior para que no golpee el cajón del AAC. Prueba: EXT y RET el recorrido de trabajo comprobando que la Magelis marca el límite.

### Radar de ala (láser detector de ala)
Está en la cabina, zona derecha; evita la aproximación al ala del avión. Al detectar ala la PAS se para con ese aviso y la actuación es salir con traslación a zona segura. «Láser» con extensión / retracción / medida es el láser de medida ET-B9 (SICK DL50), no el radar de ala.

### Manguera de 400 Hz (PDS 400)
Con el conector PDS 400 insertado en el avión el IN del armario AO no opera (seguridad, no avería): se recoge SOLO con el botón IN del conector y desbloqueo de PAS con el selector del AO. Desconectado, se recoge con el botón IN del conector; a 4 m del final se termina desde el AO. Con la manguera extendida la PBB se bloquea y no traslada: terminar de enrollar desde el AO; si no, señales de bloqueo en el módulo P-A5 del pupitre. En las OT HZ nada de capota.

### Bloqueo por equipo (carro A/A, máquina A/A, 400 Hz…)
Primera opción: cerrar el carro / actuar en el equipo; segunda: desbloqueo por el módulo PLC correspondiente. «Carrito aire abierto · PAS bloqueada» es bloqueo por carro de aire, no por portón. AAA: cerrar la puerta del carro y ajustar el FC del carro + cierre de puerta; con la máquina ADX sin alimentación, rearmar DIF zona de mando y zona de fuerza.

### Lectura de alarmas de la Magelis
La alarma de FALLO es la prioritaria: indica la avería presente. «Máquina off / ON» (307 / 308) se refiere a la PBB, no a la máquina de aire ADX. «Fallo sensor sirena» (138) es la sirena de CABINA C-H41, no la del tren de ruedas ET-H1. La Magelis suele indicar «LÍNEA DE SEGURIDAD ACTIVADA» y en el estado de alarmas aparece el elemento.

### Alimentación 24 VDC (esquema rev. J, folios 29 y 36-40)
Fuente E-V3 (230 Vac por E-Q22) → +24 V hilo 206 / 0 V hilo 207 → E-Q30 (2P 10 A) → 204 (+24 V) / 205 (0 V). E-Q30.1 (4 A) CPU hilo 208; E-Q30.2 (10 A) módulos E/S hilo 215 → E-X68:4; E-Q30.3 (10 A) común de entradas y campo hilo 189 → E-X68:1; E-Q30.4 (8 A) seguridades hilo 613 → E-X68:6 → E-A5. Alarma de protecciones hilo 612 → E-A3 4.4. Pupitre: E-X59:1/2 → EP-W1 → P-X51:1/2 → P-Q30.0; P-Q30.2 hilo 332 → P-X92:1; P-Q30.3 hilo 330 → P-X92:3 (display CP-A1 y zapata P-U5). 0 V común = hilo 205 en todo el sistema; +24 V común de campo = hilo 189. Lunetas de cabina 183 / 184 = 24 Vac. La tolerancia de tensión no la da el fabricante en estos planos (en la hoja de tensiones de la PWA se usa ±5 % como criterio de mantenimiento).

### Manguera EIT-W1 · numeración de campo
La manguera EIT-W1 (E-X51 ↔ IT-X51) tiene en campo una numeración distinta de la de planos (hoja de campo aportada 25/11/2026): p. ej. 261 en campo = 189 en planos (+24 V) y 263 en campo = 205 (0 V). Usar la hoja de campo y citar las dos numeraciones.

### Qué plano aplica a cada PBB
Común a todas: PLC_RCS. Las PBB 504 y 508 usan PBB_504; el resto el esquema general T87911031210ES rev. J (RCS_PLANOS); la 507 tiene su propio esquema T87911031230ES. Posiciones 538, 539, 580, 581 y 582 son remotas, sin pasarela ni aire de pasarela. No mezclar planos de otra PBB.

### Casos nuevos y procedimientos validados
Cada OT nueva es un caso independiente: no se toma una avería anterior como causa probable. Pero los PROCEDIMIENTOS VALIDADOS EN CAMPO de esta fuente (puente del límite de giro, solución del antiatrapamiento, capota, C-S9…) sí son conocimiento técnico aplicable y se pueden citar como «procedimiento validado PWA».

### RC-003 · CONFIRMADO EN CAMPO · E-A1 8.2
CONFIRMADO EN CAMPO por TKE Barajas (). Duda: PLC_RCS: «AUTORIZACIÓN COLUMNA»; rev. J: reserva sin hilo (DON28). Se deja reserva. Resultado: PBB 564 (17/12/2026): en E-A1 borna 8.2 HAY hilo, nº 678; destino sin identificar. Cuadra con el PLC_RCS («autorización columna»), no con la rev. J (reserva). App: «Autorización columna? · hilo 678 · destino por confirmar».

### RC-005 · CONFIRMADO EN CAMPO · E-A10 7.1
CONFIRMADO EN CAMPO por TKE Barajas (). Duda: PLC_RCS: modo LOCAL/REMOTO APAGADO en reposo (antes la app lo tenía como «cambia»). Se aplica el PLC_RCS. Resultado: PBB 564 (17/12/2026): E-A10 mód. 4 LED 1 (borna 7.1) ENCENDIDO en REMOTO y APAGADO en LOCAL/MANUAL.

### RC-006 · CONFIRMADO EN CAMPO · COM
CONFIRMADO EN CAMPO por TKE Barajas (). Duda: Módulo de comunicación con el pupitre P-A0 al final del carril, después de E-A10. En el PLC_RCS está rotulado «E-A5», que ya es la alimentación de seguridades. Resultado: PBB 564 (17/12/2026): el módulo verde al final del carril, después de E-A10, está rotulado E-A11 y tiene su LED (UL) verde encendido en servicio. App y PDF del armario: E-A11 · comunicación con el pupitre.

### RC-014 · CONFIRMADO EN CAMPO · P-A6 8.1
CONFIRMADO EN CAMPO por TKE Barajas (). Duda: PLC_RCS: reserva (apagado); rev. J: láser detector de ala DIG OUT 1 «paro» (DIN14, encendido = sin ala). Se deja la rev. J. Resultado: PBB 564 (17/12/2026): P-A6 borna 8.1 SIN hilo; esta posición no tiene láser detector de ala. Con láser, revisar en otra PBB.

### RC-015 · CONFIRMADO EN CAMPO · P-A6 4.4
CONFIRMADO EN CAMPO por TKE Barajas (). Duda: PLC_RCS: reserva (apagado); la PWA: bypass AKS E-S7 solo en 504/508 (planos PBB 504), reserva en el resto. Resultado: PBB 564 (17/12/2026): P-A6 borna 4.4 LIBRE (sin hilo), como se esperaba fuera de 504/508.

### RC-026 · CONFIRMADO EN CAMPO · E-A8 1.1 / 1.3 (C-S9 sensor portón)
CONFIRMADO EN CAMPO por TKE Barajas (). Duda: Según la rev. J el C-S9 (3 hilos) lleva BN +24 V por P-X92.1:1 → E-X68.1:1 → E-X68:6 (hilo 613), BK señal por P-X92.1:2 → E-X68.1:2 → hilo 377 → E-A8 1.1 y BU 0 V por P-X92.2:3 → E-X68.1:3 → hilo 620 → E-A8 1.3. El croquis «En servicio» de la app solo dibuja el hilo 377 en 1.1 (1.2 libre) y no el 620 en 1.3. Resultado: PBB 564 (17/12/2026): en E-A8 borna 1.3 hay hilo 620 BLANCO (0 V del C-S9), como la rev. J. App: el croquis «En servicio» del portón lo indica y no se toca al poner el puente 1.1 ↔ 1.2.
