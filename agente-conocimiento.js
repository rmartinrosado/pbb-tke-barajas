/* ===== v1175 (06/12/2026): FUENTE VERIFICADA DE LA PWA PARA EL AGENTE SUPERVISOR PBB =====
   Construye, con los datos que ya usa la app, los registros de la tabla Supabase `pbb_conocimiento`:
   · regla       → criterios y correcciones confirmados en campo por TKE Barajas (prioridad máxima)
   · senal       → cada entrada / salida del PLC con su recorrido borna a borna (cableado.js + rev. J + correcciones)
   · bornero     → cada regletero con sus bornas (borneros-st.js, incluida la numeración de campo)
   · componente  → código y nombre de cada componente (nombres.js + catálogo Componentes de campo)
   · alarma      → alarmas / advertencias / eventos del PLC (manual RCS / Magelis) con su grupo (qué es · qué hacer)
   · revision    → revisiones en campo PENDIENTES de confirmar (docs/revisiones-campo.json)
   El agente consulta esta fuente ANTES que el OCR de los PDF.
   Sincronización: un ADMIN la sube sola cuando cambia la versión de la app (o con el botón del panel «Documentos»).
   En Node se usa igual: tools/agente/conocimiento.js genera el SQL inicial con esta misma función. ===== */
(function(G){"use strict";
const REGLAS=[
 // ---- límites, finales de carrera y frenos
 ["FC-LIMITE","Final de carrera de seguridad ≠ límite de trabajo",
  "Una cosa es LÍMITE DE TRABAJO activado (tope programado o de ajuste: sensor / inductivo en un módulo de entradas digitales VERDE, p. ej. E-A2, E-A3, P-A6; el PLC corta solo ese sentido, no caen los contactores) y otra FC LÍMITE activado o FRENO activado (final de carrera de SEGURIDAD pisado por sobrecarrera: módulo safety AMARILLO E-A8/E-A9/E-A10, abre la línea de seguridades, caen E-K0 / E-K0.1 y para todo). Presentar exactamente lo que dice el aviso. Si solo dice «límite» va primero el límite de trabajo (verde). Un límite de trabajo (p. ej. extensión) no activa ningún FC: sin puente en E-A8.",["E-A8","E-A2","E-A3","P-A6","E-K0","E-K0.1"]],
 ["FRENO","«Freno» = final de carrera activado",
  "«Freno» en un aviso es un final de carrera activado. «Freno de seguridad cabina activado» (alarma 009) = FC del freno del GIRO DE CABINA: IT-S3 (CABIZ) → P-A6 2.4 izquierdo e IT-S3 (CABDE) → P-A6 3.1 derecho (folio 87). Es UN SOLO final de carrera para los dos sentidos de giro de la cabina (confirmado en campo, 10/12/2026), con dos contactos NC 11-12: CABIZ → P-A6 2.4 (girando a la izquierda) y CABDE → P-A6 3.1 (girando a la derecha); el túnel B lleva otro FC propio, IT-S3 (TÚNEL) → P-A6 1.4. «Límite izquierdo / derecho de cabina» (246 / 247) es una ADVERTENCIA (límite de trabajo). Si el aviso es de cabina es giro de cabina: nada de inclinación ni extensión. IT-S3 se nombra solo «Final de carrera (FC)».",["IT-S3","P-A6","AL:009","AL:246","AL:247"]],
 ["LIM-GIRO-TRASL","Límite de giro de traslación izquierda / derecha · inductivos H-B3 / H-B4",
  "Inductivos PNP H-B3 (izquierda) y H-B4 (derecha) → E-A3 7.1 (IN13) y 8.1 (IN14), LED ● en servicio; al llegar al límite la entrada se APAGA. Procedimiento validado en campo: para liberar es PUENTE 7.2 → 7.1 (8.2 → 8.1 derecha) en el módulo verde, no soltar hilo. Reparación: ajustar el inductivo a la almena a 1-4 mm (medida de campo 2 mm), quitar el puente y dejar la .2 libre.",["H-B3","H-B4","E-A3","H-X51"]],
 ["ALMENA","Almena del giro de ruedas",
  "13 pestañas / huecos, 14° por pestaña; 4 inductivos en el mismo soporte (contaje H-B1 / H-B2 y límites H-B3 / H-B4); un único FC de límite para derecha e izquierda (FC de traslación E-A8 IN05S 5.1 · UT1 5.2, H-S1) que actúa en los extremos por un resalte. Medidas de campo: 100 mm entre columnas de inductivos, pestaña 35 mm, hueco 35 mm, resalte 70 mm, inductivo–almena 2 mm. Si no cuenta bien el giro o la Magelis no presenta los grados: inductivos de contaje H-B1 / H-B2.",["H-B1","H-B2","H-B3","H-B4","H-S1","E-A8"]],
 ["BORNAS-.2","Bornas .2 con hilo en el armario E (comprobado en campo 25/11/2026)",
  "E-A1: 1.2, 2.2, 4.2, 5.2, 7.2 y 8.2. E-A2, E-A3 y E-A4: ninguna. E-A8: 2.2 a 8.2 (1.2 libre). E-A9: 1.2, 3.2 y 4.2. E-A10: 1.2, 2.2, 5.2, 6.2, 7.2 y 8.2. El resto de .2 de esos módulos, sin hilo.",["E-A1","E-A2","E-A3","E-A4","E-A8","E-A9","E-A10"]],
 ["SOLO-ESTA-OT","Cada actuación es nueva: sin referencias a otras pasarelas ni OT anteriores",
  "Las actuaciones, resoluciones y diagnósticos se redactan SOLO para la OT y la pasarela en curso. No se citan otras pasarelas (números de PBB distintos), ni OT, órdenes o fechas de casos anteriores, ni frases del tipo «caso real / validado en la PBB …». Lo aprendido de casos anteriores se aplica sin nombrar de dónde viene. Indicación del administrador de TKE Barajas (18/12/2026).",["REDACCION"]],
 ["SEG-EK0","Cómo funciona el contactor de seguridad E-K0 / E-K0.1 (y por qué no se puentea)",
  "E-K0 es el CONTACTOR DE SEGURIDAD PRINCIPAL del 400 V: la entrada de red (CBTH → E-X11 → interruptor general E-S0) pasa por E-K0 y de ahí al distriblock E-X72, que reparte a los variadores de traslación (E-Q1), la bomba hidráulica (E-Q3), el giro de cabina y el brazo (E-Q40) y el trafo del pupitre (E-Q15); con E-K0 abierto no hay fuerza para ningún movimiento. Su bobina A1-A2 NO la manda un botón: la da la salida safety E-A6 3.1 (hilos 616 / 617), y solo cuando toda la línea de seguridad está sana (setas, bordes de ruedas, finales y zapata); al abrirse cualquier elemento, E-A6 quita la salida y E-K0 cae al instante cortando el 400 V. E-K0.1 es el segundo canal (salida E-A6 4.1, hilos 618 / 619): alimenta por E-Q150 el alumbrado, la capota, el portón y el suelo, da los frenos de traslación por su contacto 5-6 → E-K24 y devuelve su estado al PLC por P-A5 4.1 (hilo 741). Realimentación de la línea al PLC: los contactos auxiliares NO 13-14 de E-K0 y E-K0.1 van EN SERIE (+24 V hilo 189 → E-K0.1 13-14 → hilo 251 → E-K0 13-14 → hilo 250 → E-A0 1.1 «LÍNEA DE SEGURIDADES»): el PLC solo ve la línea sana si ENTRAN LOS DOS contactores. Son contactos guiados mecánicamente: si un polo de potencia se suelda, el espejo no cambia y el PLC detecta la discrepancia. El contacto 23-24 de E-K0 va en serie con E-K26: los 220 V del retorno autónomo de SAI solo llegan a los variadores con E-K0 dentro. POR DISEÑO NO SE PUENTEA: forzar sus contactos (13-14, 23-24), alimentar la bobina desde fuera o puentear E-K0 / E-K0.1 anula de golpe todas las setas, bordes y finales, y el PLC da fallo; ni en banco ni para «sacar la PBB un metro». Con la 011 activa tampoco mueve el retorno autónomo de SAI, porque también depende de E-K0 (23-24) y de E-K0.1 (frenos). Conocimiento de fabricación de las PBB (TKE Barajas).",["AL:011","AL:013","AL:024","E-K0","E-K0.1","E-A6","E-A0","E-K26","E-K24","H:616","H:617","H:618","H:250","H:741"]],
 ["SEG-SIN-ELEMENTO","Línea de seguridades sin componente indicado: es un cable desconectado; timbrar la manguera CBTH ↔ pasarela",
  "Alarma de la línea de seguridades (011 · 013 · 024 · 065) y la Magelis NO indica ningún componente accionado: el bucle NO se abre por accionamiento de seguridades, sino por la DESCONEXIÓN DE UN CABLE (vena suelta o borna con mal contacto) que corta los 24 V del bucle. NO se proponen componentes de campo ni del armario (setas, bumpers, bordes de ruedas —su activación sería la 010 «Bumpers de la traslación»—, finales de carrera, módulos, contactores). ACTUACIÓN MÁS EFICAZ: timbrado de la manguera que une el CBTH con la pasarela, ECBTH-W: vena 9 E-X61:9 ↔ CBTH-X61:9 y vena 8 CBTH-X61:8 ↔ E-X61:8 (≈0 Ω), tirando de cada hilo y reapretando. Después, inspección cable a cable, borna a borna, con ≈24 V contra E-X68:2 en la trayectoria de origen a destino: E-A8 UT2 (origen) → hilo 181 → E-X61:9 → manguera ECBTH-W vena 9 → CBTH-X61:9 → paso interno del CBTH → CBTH-X61:8 → ECBTH-W vena 8 → E-X61:8 → E-X59:13 → hilo 258 → P-X51:13 (EP-W1) → P-X53:8 → P-X53:7 → hilo 356 → P-X51:12 → E-X59:12 → E-X55:20 → H-X51:20 (EH-W1) → H-X51:29 → H-X51:14 → E-X55:14 → hilo 624 → E-A8 4.1 (destino). El corte está entre la última borna con 24 V y la primera sin tensión. Validado en campo: vena 9 de ECBTH-W (hilo 181) desconectada y con mal contacto en CBTH-X61:9; reconectada y apretada → 011 resuelta. Pauta de TKE Barajas.",["AL:011","AL:013","AL:024","AL:065","CBTH-X61","E-X61","ECBTH-W","H:181","E-A8"]],
 ["PUENTES","Puentes provisionales (procedimiento de la PWA)",
  "Con un elemento de seguridad activado la PWA presenta el puente provisional con hilo en la entrada / salida del módulo PLC del elemento SOLO para trasladar la PBB a zona segura, en MANUAL y con un compañero vigilando, con etiqueta (nº OT y hora), y nunca se cierra la OT con puentes. Nunca se puentean E-A6 → E-K0 / E-K0.1 ni las setas de emergencia. Cuando el técnico pide sacar la PBB YA, el agente da EXACTAMENTE el puente de la lista «Puentes provisionales validados» de la PWA (registros «puente:»): módulo, borna IN, borna de puente (+24 V en módulo verde, UT en módulo amarillo, o soltar hilo), hilo, folio y bornero de campo, con estas condiciones. Solo los de esa lista; los «REVISAR EN CAMPO» no están validados; nunca los de la lista NUNCA.",["E-A6","E-K0","E-K0.1"]],
 ["ROT-BARRERA-MANT","Barrera de seguridad de rotonda (294): en avería se conduce en LOCAL; en MODO MANTENIMIENTO se puede inhibir con puente provisional para mover en remoto",
  "La barrera fotoeléctrica de seguridad de rotonda (emisor R-B1 / R-B3, receptor R-B2 / R-B4 → E-A10 3.1 · IN03S «BARRERA SEGURIDAD ROTONDA», hilo 646, común 613; TEST del emisor por E-A1 4.4 · OUT16, hilo 645 → E-X70:3 → IT-X50:3 → R-B1 pin 4) es una barrera por SEÑAL al PLC, NO por contactores: no tira E-K0/E-K0.1 ni bloquea la PBB en local; mientras el haz esté cortado salta la advertencia 294 y NO deja la conducción en REMOTO, y al quedar la rotonda libre vuelve sola. POR AVERÍA O EN SERVICIO NO SE PUENTEA: para sacar la PBB ya se CONDUCE EN LOCAL desde el pupitre (la barrera no impide el movimiento) y se repara el circuito — rotonda libre y ópticas limpias; si la 294 persiste con la rotonda despejada, no es obstáculo: medir el TEST 645 borna a borna (E-X70:3 → IT-X50:3 → R-B1) y la SEÑAL 646 (→ E-A10 3.1) y localizar la borna floja. EXCEPCIÓN · SOLO EN MODO MANTENIMIENTO (protocolo del administrador de TKE Barajas): para probar en REMOTO las funciones de mantenimiento de traslación con el técnico VIGILANDO la rotonda, se puede INHIBIR la barrera con un PUENTE PROVISIONAL en su entrada de seguridad E-A10 3.1 (IN03S), forzando el canal a «barrera OK» (puente IN 3.1 ↔ UT del canal; la borna de UT se confirma en el plano, folio 70, porque la 3.2 no está confirmada en la PWA). CONDICIONES OBLIGATORIAS: solo en modo mantenimiento, el técnico vigilando la rotonda y las funciones de traslación, etiqueta (nº de OT y hora), autorización del Responsable de Turno, y RETIRAR el puente y REARMAR la barrera antes de devolver la PBB a servicio; nunca se deja en servicio con la barrera inhibida ni se cierra la OT con el puente. Nunca para «resolver» la 294 por avería (eso es conducir en local y reparar el circuito).",["AL:294","AL:022","R-B1","R-B4","E-A10","E-A1","E-X70","IT-X50","H:645","H:646","H:613"]],
 ["PORTON-C-S9","Sensor del portón C-S9",
  "C-S9 → E-A8 1.1 (hilo 377, desde P-X92.2:2 por EP-W4 · 2 y E-X68.1:2). Comprobado en campo (01/12/2026): soltando el hilo 377 de 1.1 y con puente 1.1 ↔ 1.2 (UT) se quita la alarma y el LED se enciende. Traslación hacia atrás con AAA y HZ conectados al avión: BAJAR PORTÓN de cabina y, si hace falta, anular C-S9 así.",["C-S9","E-A8","P-X92.2","E-X68.1","H:377","AL:242"]],
 // ---- capota / dosel
 ["CAPOTA","Capota / dosel (son lo mismo)",
  "FC de capota: C-S15 IZQUIERDA → C-X51:20 → E-X57:20 (hilo 273) → E-A2 6.4 (mód. 3 LED 4); C-S16 DERECHA → C-X51:21 → E-X57:21 (hilo 274) → E-A2 7.1 (mód. 4 LED 1); contacto NC 11-12, folio 59, +24 V común hilo 189 en C-X51:1; ● = capota echada. NO EXISTE C-S4. Motores C-M4 (izq.) y C-M4.1 (dcha.): mismo repuesto, montados en espejo (giran en sentido contrario); la cinta va sujeta a cada esquina y se enrolla en una polea en el piñón; al sustituir un motor se ajustan sus finales de carrera de giro de plegado y desplegado para que corten el motor y los dos lados queden sincronizados. Inversores E-K41/42 (izq.) y E-K43/44 (dcha.); salidas E-A1 4.2 / 4.3 desplegar y 3.3 / 3.4 recoger; pulsadores CP-S7 desplegar (P-A4 3.4) y CP-S8 recoger (P-A4 4.4); guardamotores E-Q4 / E-Q4.1 → E-A0 2.4. Una avería de capota NO lleva FC de seguridad, ni de traslación, extensión, rotonda o inclinación, ni puentes ni bypass: la PBB sigue operativa. Primera actuación: si la cinta está rota, reparar; si no, plegar a mano el lado que falla y comprobar con autonivelación (los dos lados deben desplegar y plegar juntos). CAPOTA ≠ RETRACCIÓN: «FC de retracción / extensión» es del TÚNEL (FC de seguridad ET-S1 → E-A8 6.1, hilo 270, y detectores ET-B6 / ET-B7 → E-A2 4.1 / 3.4), nunca de la capota.",["C-S15","C-S16","C-M4","C-M4.1","E-K41","E-K42","E-K43","E-K44","E-A2","E-A1","E-Q4","E-Q4.1","CP-S7","CP-S8","C-X51","E-X57","H:273","H:274"]],
 ["EXT-RETRAC","FC de extensión / retracción del túnel (NO es la capota)",
  "Extensión / retracción = movimiento de los túneles. FC de SEGURIDAD de extensión ET-S1 (hilo 270) → E-A8 6.1 (módulo safety amarillo, folio 68): al pisarse corta la línea de seguridades; puente provisional validado E-A8 6.1 ↔ 6.2 (UT) solo para sacar la PBB a zona segura retrayendo. Límites de TRABAJO de extensión / retracción: detectores inductivos ET-B6 (E-A2 4.1) y ET-B7 (E-A2 3.4), folio 58, módulo verde (estado; se ajustan, no se puentean). Si el aviso dice «retracción» o «extensión» NO es la capota / dosel (C-S15 / C-S16): no mezclar.",["ET-S1","ET-B6","ET-B7","E-A8","E-A2","H:270"]],
 // ---- bordes, bumpers, antiatrapamiento
 ["BUMPERS","Tres tipos de «bumper»",
  "«Bumper de traslación» (alarma 010) = bordes de seguridad de ruedas T-B5 (delantero) y T-B6 (trasero) EN SERIE, por el relé E-U5 → E-A8 2.1; recorrido E-U5 Z1/Z2 → E-X55:21/22 → H-X51:21/22 → H-W18 → CAJA BORDE 1/2 (caja de paso junto al motor de la rueda derecha) → CON-ELEV → bordes. Bordes resistivos: se miden en Ω sin tensión. «Bumper del ala» (alarma 015) son los bordes / bandas que protegen la cabina contra el fuselaje, NO el radar de ala. Los bumpers de cabina y de brazo van en 2 grupos (2 de cabina y 2 de brazo); el puente en el bornero del pupitre P-X92.1 sirve para saber cuál falla (1ª opción el puente en el PLC).",["T-B5","T-B6","E-U5","CAJA BORDE","CON-ELEV","H-X51","E-X55","P-X92.1","AL:010","AL:015"]],
 ["ANTIATRAP","Antiatrapamiento de túnel interior / medio",
  "«Antiatrapamiento izquierdo / derecho de túnel interior activado» = ha entrado el FC del túnel. Causas: 1) inductivos de límite de trabajo de extensión-retracción desajustados o averiados (la principal); 2) barra pulsada; 3) el antiatrapamiento golpea la caja del AAC. Solución validada en campo: adelantar el soporte guía de inductivos del lateral izquierdo del túnel A exterior para que no golpee el cajón del AAC. Prueba: EXT y RET el recorrido de trabajo comprobando que la Magelis marca el límite.",["AL:017","AL:018","AL:019","AL:020"]],
 // ---- radar, HZ, AAA, alarmas
 ["RADAR-ALA","Radar de ala (láser detector de ala)",
  "Está en la cabina, zona derecha; evita la aproximación al ala del avión. Al detectar ala la PAS se para con ese aviso y la actuación es salir con traslación a zona segura. «Láser» con extensión / retracción / medida es el láser de medida ET-B9 (SICK DL50), no el radar de ala.",["ET-B9","AL:268","AL:348"]],
 ["HZ-400","Manguera de 400 Hz (PDS 400)",
  "Con el conector PDS 400 insertado en el avión el IN del armario AO no opera (seguridad, no avería): se recoge SOLO con el botón IN del conector y desbloqueo de PAS con el selector del AO. Desconectado, se recoge con el botón IN del conector; a 4 m del final se termina desde el AO. Con la manguera extendida la PBB se bloquea y no traslada: terminar de enrollar desde el AO; si no, señales de bloqueo en el módulo P-A5 del pupitre. En las OT HZ nada de capota.",["P-A5","AL:263","AL:272"]],
 ["BLOQUEO-EQUIPO","Bloqueo por equipo (carro A/A, máquina A/A, 400 Hz…)",
  "Primera opción: cerrar el carro / actuar en el equipo; segunda: desbloqueo por el módulo PLC correspondiente. «Carrito aire abierto · PAS bloqueada» es bloqueo por carro de aire, no por portón. AAA: cerrar la puerta del carro y ajustar el FC del carro + cierre de puerta; con la máquina ADX sin alimentación, rearmar DIF zona de mando y zona de fuerza.",[]],
 ["ALARMAS","Lectura de alarmas de la Magelis",
  "La alarma de FALLO es la prioritaria: indica la avería presente. «Máquina off / ON» (307 / 308) se refiere a la PBB, no a la máquina de aire ADX. «Fallo sensor sirena» (138) es la sirena de CABINA C-H41, no la del tren de ruedas ET-H1. La Magelis suele indicar «LÍNEA DE SEGURIDAD ACTIVADA» y en el estado de alarmas aparece el elemento.",["C-H41","ET-H1","AL:138","AL:307","AL:308"]],
 // ---- alimentación 24 V y numeración de campo
 ["24VDC","Alimentación 24 VDC (esquema rev. J, folios 29 y 36-40)",
  "Fuente E-V3 (230 Vac por E-Q22) → +24 V hilo 206 / 0 V hilo 207 → E-Q30 (2P 10 A) → 204 (+24 V) / 205 (0 V). E-Q30.1 (4 A) CPU hilo 208; E-Q30.2 (10 A) módulos E/S hilo 215 → E-X68:4; E-Q30.3 (10 A) común de entradas y campo hilo 189 → E-X68:1; E-Q30.4 (8 A) seguridades hilo 613 → E-X68:6 → E-A5. Alarma de protecciones hilo 612 → E-A3 4.4. Pupitre: E-X59:1/2 → EP-W1 → P-X51:1/2 → P-Q30.0; P-Q30.2 hilo 332 → P-X92:1; P-Q30.3 hilo 330 → P-X92:3 (display CP-A1 y zapata P-U5). 0 V común = hilo 205 en todo el sistema; +24 V común de campo = hilo 189. Lunetas de cabina 183 / 184 = 24 Vac. La tolerancia de tensión no la da el fabricante en estos planos (en la hoja de tensiones de la PWA se usa ±5 % como criterio de mantenimiento).",["E-V3","E-Q22","E-Q30","E-Q30.1","E-Q30.2","E-Q30.3","E-Q30.4","E-X68","E-A5","P-X51","P-X92","P-Q30.2","P-Q30.3","H:189","H:205","H:204","H:613","H:612"]],
 ["EIT-W1","Manguera EIT-W1 · numeración de campo",
  "La manguera EIT-W1 (E-X51 ↔ IT-X51) tiene en campo una numeración distinta de la de planos (hoja de campo aportada 25/11/2026): p. ej. 261 en campo = 189 en planos (+24 V) y 263 en campo = 205 (0 V). Usar la hoja de campo y citar las dos numeraciones.",["EIT-W1","E-X51","IT-X51","H:261","H:263"]],
 ["PLANOS","Qué plano aplica a cada PBB",
  "Común a todas: PLC_RCS. Las PBB 504 y 508 usan PBB_504; el resto el esquema general T87911031210ES rev. J (RCS_PLANOS); la 507 tiene su propio esquema T87911031230ES. Posiciones 538, 539, 580, 581 y 582 son remotas, sin pasarela ni aire de pasarela. No mezclar planos de otra PBB.",[]],
 ["CASO-NUEVO","Casos nuevos y procedimientos validados",
  "Cada OT nueva es un caso independiente: no se toma una avería anterior como causa probable. Pero los PROCEDIMIENTOS VALIDADOS EN CAMPO de esta fuente (puente del límite de giro, solución del antiatrapamiento, capota, C-S9…) sí son conocimiento técnico aplicable y se pueden citar como «procedimiento validado PWA».",[]],
];
const nrmId=x=>String(x||"").replace(/^\+/,"").toUpperCase().trim();
const RX_ID=/\+?([A-Z]{1,4}\d?(?:\.\d)?-[A-Z]{1,4}\d+(?:\.\d+)?)/g;
function ids(txt,extra){const s=new Set((extra||[]).map(nrmId));String(txt||"").toUpperCase().replace(RX_ID,(m,a)=>{s.add(a);const b=a.split(":")[0];s.add(b);return m});
 String(txt||"").replace(/\bhilos?\s+(\d{2,4})\b/gi,(m,h)=>{s.add("H:"+h);return m});return [...s].filter(Boolean).slice(0,120)}
const vias=x=>(x.v||[]).map(w=>w.h?`hilo ${w.h}${w.c?" "+w.c:""}`:w.m?`${w.m}·${w.d||""}`:"").filter(Boolean).join(", ");
function senales(){const C=G.CABLEADO||{};const out=[];
 Object.keys(C).forEach(k=>{const v=C[k];if(!v||!Array.isArray(v.n))return;const mod=v.m||k.split("|")[0],b=v.b||k.split("|")[1];
  const pasos=[],hs=new Set(),ex=[mod];
  v.n.forEach(x=>{if(x.k=="J"){(x.br||[]).forEach((br,i)=>pasos.push(`[rama ${i+1}] `+br.map(y=>(y.t||"").replace(/^\+/,"")+(y.p?":"+y.p:"")).join(" → ")));return}
   const t=(x.t||"").replace(/^\+/,"");if(!t&&!x.w)return;
   (x.v||[]).forEach(w=>{if(w.h)hs.add(w.h)});if(x.k=="C"&&x.w){pasos.push(`común ${x.w}`);const h=String(x.w).split(/\s/)[0];if(/^\d+$/.test(h))hs.add(h);return}
   if(t)ex.push(t.split(":")[0].replace(/\(.*\)/,"").trim());
   const ps=(x.ps&&x.ps.length)?x.ps.join("-"):(x.p||"");pasos.push(`${t}${ps?(x.k=="B"?":":" ")+ps:""}${vias(x)?" ("+vias(x)+")":""}${x.d?" · "+x.d:""}${x.l?" ["+x.l+"]":""}`)});
  const tit=`${mod} ${b} · ${v.d||""}${v.f?" · folio "+v.f:""}`;
  out.push({clave:"senal:"+k,tipo:"senal",titulo:tit,prioridad:5,
   contenido:`Señal del PLC ${mod} borna ${b} (${v.k||""}) «${v.d||""}»${v.f?", folio "+v.f:""}. Recorrido borna a borna: ${pasos.join(" → ")}. Hilos: ${[...hs].join(", ")||"—"}.`,
   identificadores:ids(pasos.join(" "),ex.concat([...hs].map(h=>"H:"+h)))})});return out}
function borneros(){const B=G.BOR_ST||[];const M=new Map();B.forEach(r=>{const k=nrmId(r[0]);if(!M.has(k))M.set(k,[]);M.get(k).push(r)});const out=[];
 M.forEach((L,k)=>{const hs=new Set();const lin=L.map(r=>{String([r[2],r[3]].join(" ")).replace(/\b(\d{2,4})\b/g,(m,h)=>{hs.add(h);return m});
   return `${k}:${r[1]} · entra ${r[2]||"—"} · sale ${r[3]||"—"} · ${r[4]||""}${r[5]?" · "+r[5]:""}${r[6]?" · folio "+r[6]:""}`});
  for(let i=0;i<lin.length;i+=60){const part=lin.slice(i,i+60);out.push({clave:"bornero:"+k+(i?":"+(i/60+1):""),tipo:"bornero",titulo:`Bornero ${k}${i?" (cont.)":""}`,prioridad:4,
   contenido:`Regletero ${k}, bornas y conexiones según la PWA:\n${part.join("\n")}`,identificadores:ids(part.join(" "),[k])})}});return out}
function componentes(){const out=[],ya=new Set();const add=(id,t,extra)=>{id=nrmId(id);if(!id||ya.has(id))return;ya.add(id);
  out.push({clave:"comp:"+id,tipo:"componente",titulo:`${id} · ${t||""}`,prioridad:3,contenido:`Componente ${id}: ${t||""}.${extra?" "+extra:""}`,identificadores:ids(extra||"",[id])})};
 (G.COMP_CAMPO||[]).forEach(c=>{const esp=(c.esp||[]).map(e=>e.join(": ")).join(" · ");add(c.id,c.t,[c.fab,c.donde||c.ubi,esp].filter(Boolean).join(" · ").slice(0,1500))});
 const N=G.NOMBRES_EL||{};Object.keys(N).forEach(k=>add(k,N[k]));return out}
function alarmas(){const A=G.RCS_AL||[],GR=G.RCS_G||{};return A.map(a=>{const g=GR[a.g]||{};const fam=a.f=="A"?"ALARMA":a.f=="W"?"ADVERTENCIA":"PUESTO REMOTO";
 return {clave:"alarma:"+a.c,tipo:"alarma",titulo:`${a.c} ${a.t} (${fam})`,prioridad:4,
  contenido:`${fam} ${a.c} «${a.t}» de la Magelis / manual RCS.${g.n?` Grupo: ${g.n}. Qué es: ${g.q||""} Qué hacer: ${g.a||""}`:""}`,identificadores:["AL:"+a.c]}})}
function reglas(){return REGLAS.map(([k,t,c,i])=>({clave:"regla:"+k,tipo:"regla",titulo:t,prioridad:10,contenido:c,identificadores:ids(c,i)}))}
function revisiones(R){return confirmadas(R).concat((R||[]).filter(r=>r&&r.estado!="confirmada"&&r.estado!="descartada").map(r=>({clave:"revision:"+r.id,tipo:"revision",titulo:`${r.id} · revisión en campo PENDIENTE · ${r.modulo||""} ${r.borna||""}`,prioridad:2,
 contenido:`PENDIENTE DE CONFIRMAR EN CAMPO (${r.fecha||""}). ${r.nota||""} Comprobar: ${r.comprobar||""} Origen: ${r.origen||""}.${r.resultado?" Lo visto en campo (sin confirmar aún): "+r.resultado:""}`,identificadores:ids([r.modulo,r.nota,r.comprobar].join(" "),[r.modulo])})))}
/* v1263: revisiones CONFIRMADAS en campo (botón «Campo», ✅ del administrador) → dato confirmado, prioridad alta */
function confirmadas(R){return (R||[]).filter(r=>r&&r.estado=="confirmada"&&r.resultado).map(r=>({clave:"revision:"+r.id,tipo:"regla",titulo:`${r.id} · CONFIRMADO EN CAMPO · ${r.modulo||""} ${r.borna||""}`.trim(),prioridad:9,
 contenido:`CONFIRMADO EN CAMPO por TKE Barajas (${String(r.confirmada_en||"").slice(0,10)}). Duda: ${r.nota||""} Resultado: ${r.resultado}`,identificadores:ids([r.modulo,r.nota,r.comprobar,r.resultado].join(" "),[r.modulo])}))}
/* v1201: averías del Examen técnico COMPROBADAS EN CAMPO (✔ del administrador) → resolución contrastada (tipo regla, prioridad máxima) */
function validadas(V){const L=(G.EXAMEN_TECNICO||[]);return Object.values(V||{}).map(v=>{const a=L.find(x=>x.id==v.id);if(!a)return null;
 const f=String(v.validado_en||"").slice(0,10);
 const c=`AVERÍA COMPROBADA EN CAMPO Y PASOS VALIDADOS por TKE Barajas (${f}${v.por?" · "+String(v.por).split("@")[0]:""}). Úsala como resolución contrastada cuando el síntoma coincida.
SISTEMA: ${a.sis}.
SÍNTOMA QUE VE EL TÉCNICO: ${(a.tecnico||[]).join(" ")}
CAUSA: ${a.t}.
RECORRIDO AFECTADO: ${a.cadena}
TRAMPAS (lo que NO hay que hacer): ${(a.trampas||[]).join(" ")}
DIAGNÓSTICO CORRECTO: ${(a.diag||[]).join(" ")}
REPARACIÓN Y PRUEBA: ${(a.repara||[]).join(" ")}${a.variante?`
MISMO SÍNTOMA CON OTRA CAUSA POSIBLE: ${a.variante}`:""}${v.nota?`
NOTA DE CAMPO: ${v.nota}`:""}`;
 return {clave:"validado:"+a.id,tipo:"regla",titulo:`Resolución validada en campo · ${a.id} · ${a.t}`,prioridad:10,contenido:c,identificadores:ids(c,[...new Set([...((a.tecnico||[]).join(" ")+" "+a.t).matchAll(/«(\d{3})\s/g)].map(m=>"AL:"+m[1]))])}}).filter(Boolean)}
/* v1203: PUENTES PROVISIONALES VALIDADOS de la PWA (botón «Puentes», puentes-lista.js) → un registro por entrada + la lista NUNCA */
function puentes(){const P=G.PBB_PUENTES;if(!P)return [];const out=[];
 const COND="Condiciones obligatorias: solo para trasladar la PBB a zona segura, en MANUAL, con un compañero vigilando, etiqueta en el puente (nº OT y hora), procedimiento TKE y autorización; quitar el puente al terminar y nunca cerrar la OT con puentes.";
 const fila=(r,t)=>{const val=r[6]=="pwa";const ext=/^E-X/.test(r[3]);
  const como=t=="sol"?`SOLTAR el hilo de la entrada IN ${r[2]} del módulo ${r[0]} (aislarlo)`:ext?`PUENTE entre la entrada IN ${r[2]} del módulo ${r[0]} y ${r[3]} (+24 V del bornero)`:t=="ut"?`PUENTE IN ${r[2]} ↔ UT ${r[3]} en el módulo de SEGURIDAD amarillo ${r[0]} (salida de test UT, no +24 V)`:`PUENTE IN ${r[2]} ↔ +24 V ${r[3]} en el módulo verde ${r[0]}`;
  const c=`${val?"PUENTE PROVISIONAL VALIDADO EN LA PWA":"⚠️ REVISAR EN CAMPO (sin actuación validada)"} para: ${r[4]}. Módulo ${r[0]}, LED ${r[1]}, folio ${r[5]}. Actuación: ${como}. ${COND} CROQUIS: {"puente":{"modulo":"${r[0]}","de":"${r[2]}","a":"${t=="sol"?r[2]:r[3]}"}}`;
  out.push({clave:`puente:${r[0]}|${r[2]}`,tipo:"puente",titulo:`${val?"Puente validado":"Puente SIN validar"} · ${r[0]} ${t=="sol"?"soltar IN "+r[2]:r[2]+" ↔ "+r[3]} · ${r[4]}`,prioridad:val?9:3,contenido:c,identificadores:ids(r[4]+" "+r[0]+(ext?" "+r[3]:""),[r[0]])})};
 (P.SOL||[]).forEach(r=>fila(r,"sol"));(P.V24||[]).forEach(r=>fila(r,"v24"));(P.UT||[]).forEach(r=>fila(r,"ut"));
 out.push({clave:"puente:NUNCA",tipo:"puente",titulo:"Entradas que NUNCA se puentean",prioridad:10,
  contenido:"NUNCA se puentean (aunque se pida sacar la PBB): "+(P.NUN||[]).map(n=>`${n[0]}: ${n[2]} (${n[3]})`).join(" · ")+". Tampoco las salidas E-A6 → E-K0 / E-K0.1.",identificadores:["E-A6","E-K0","E-K0.1","E-A8","E-A3","P-A3","E-A10"]});
 return out}
/* v1205: valoraciones de campo de la resolución IA (👍 útil → regla confirmada · 👎 no útil / ❓ otra → revisión pendiente) */
function valoraciones(L){const out=[];(L||[]).forEach(x=>{if(!x||!x.voto)return;const res=String(x.resolucion||"").replace(/\s+/g," ").slice(0,1800);
 const ok=x.voto=="util";const t=ok?"RESOLUCIÓN IA VALORADA ÚTIL EN CAMPO":x.voto=="no_util"?"RESOLUCIÓN IA VALORADA NO ÚTIL EN CAMPO: no repetirla tal cual":"RESOLUCIÓN IA A LA ESPERA DE OTRA RESOLUCIÓN (no resolvió)";
 const c=`${t}. PBB ${x.pos||"?"} · ${x.tipo||""} · OT ${x.orden||x.ot_id}. SÍNTOMA: ${String(x.descripcion||"").slice(0,800)}.${x.comentario?` COMENTARIO DEL TÉCNICO: ${x.comentario}.`:""} RESOLUCIÓN IA DADA: ${res}`;
 out.push({clave:"valoracion:"+x.ot_id,tipo:ok?"regla":"revision",titulo:`${ok?"👍 Útil":x.voto=="no_util"?"👎 No útil":"❓ Otra resolución"} · PBB ${x.pos||"?"} · OT ${x.orden||x.ot_id} · ${String(x.descripcion||"").slice(0,90)}`,
  prioridad:ok?8:6,contenido:c,identificadores:ids(String(x.descripcion||"")+" "+(x.comentario||""))})});return out}
G.pbbConocimientoRegistros=function(revs,val,vals){return [].concat(reglas(),validadas(val),valoraciones(vals),puentes(),senales(),borneros(),componentes(),alarmas(),revisiones(revs))};
G.PBB_REGLAS_VERIFICADAS=REGLAS;
/* ---- sincronización (solo navegador, solo admin) ---- */
if(typeof document=="undefined")return;
async function revsJSON(){let L=[];try{const r=await fetch("docs/revisiones-campo.json?t="+Date.now(),{cache:"no-store"});L=r.ok?await r.json():[]}catch(e){L=[]}
 /* v1263: estado y resultado de campo (tabla revision_campo, botón «Campo») + dudas nuevas DC-xxx */
 try{if(typeof sb!="undefined"&&sb){const q=await sb.from("revision_campo").select("*");if(!q.error&&Array.isArray(q.data)){const D={};q.data.forEach(x=>D[x.id]=x);
  L=L.map(r=>D[r.id]?Object.assign({},r,{estado:D[r.id].estado,resultado:D[r.id].resultado,confirmada_en:D[r.id].confirmada_en}):r);
  q.data.filter(x=>!L.some(r=>r.id==x.id)).forEach(x=>L.push({id:x.id,fecha:String(x.creado_en||"").slice(0,10),modulo:x.modulo||"",borna:x.borna||"",nota:x.nota||x.titulo||"",comprobar:x.comprobar||"",origen:x.origen=="agente"?"duda anotada en el chat del agente":"duda de campo",estado:x.estado,resultado:x.resultado,confirmada_en:x.confirmada_en}))}}}catch(e){}
 return L}
function huella(R){let h=0;const s=JSON.stringify(R);for(let i=0;i<s.length;i+=7)h=(h*31+s.charCodeAt(i))|0;return String(h>>>0)+":"+R.length}
let corriendo=false;
G.pbbConocimientoSync=async function(forzar,aviso){if(corriendo)return {ok:false,msg:"ya en curso"};corriendo=true;try{
 let val={};try{const q=await sb.from("examen_validado").select("id,por,nota,validado_en");if(!q.error&&Array.isArray(q.data))q.data.forEach(x=>val[x.id]=x);else val=JSON.parse(localStorage.getItem("pbb_exval")||"{}")}catch(e){}
 let vals=[];try{const q=await sb.from("ia_valoracion").select("ot_id,orden,pos,tipo,voto,comentario,descripcion,resolucion").limit(500);if(!q.error&&Array.isArray(q.data))vals=q.data}catch(e){}
 try{const vis=new Set(vals.map(x=>String(x.ot_id)));(typeof inc!="undefined"&&Array.isArray(inc)?inc:[]).forEach(i=>{if(i&&i.iaVoto&&i.iaVoto.v&&!vis.has(String(i.id)))vals.push({ot_id:String(i.id),orden:i.orden,pos:i.pos,tipo:i.tipo,voto:i.iaVoto.v,comentario:i.iaVoto.c,descripcion:i.desc,resolucion:i.resClaude&&i.resClaude.txt})})}catch(e){}
 const R=G.pbbConocimientoRegistros(await revsJSON(),val,vals);const hu=huella(R);
 if(!forzar&&localStorage.getItem("pbb_kb_huella")===hu)return {ok:true,msg:"sin cambios",n:R.length};
 const sid=Date.now().toString(36);const T=Math.ceil(R.length/150);
 for(let i=0;i<R.length;i+=150){aviso&&aviso(`Fuente verificada: lote ${i/150+1}/${T}…`);
  const {data,error}=await sb.functions.invoke("agente-supervisor",{body:{action:"kb_sync",sync_id:sid,records:R.slice(i,i+150),final:i+150>=R.length}});
  if(error||!data||data.error)throw new Error((data&&data.error)||(error&&error.message)||"sin respuesta")}
 localStorage.setItem("pbb_kb_huella",hu);return {ok:true,msg:"actualizada",n:R.length}}catch(e){return {ok:false,msg:String(e.message||e)}}finally{corriendo=false}};
/* automática: cuando haya un admin con sesión (se comprueba cada minuto desde los 20 s), una vez por cambio de datos */
let hecho=false;const auto=async()=>{if(hecho||typeof document!="undefined"&&document.hidden)return;try{let a=false;try{a=!!admin}catch(e){}if(!a||typeof sb=="undefined")return;const r=await G.pbbConocimientoSync(false);if(r.ok)hecho=true;else console.warn("fuente verificada:",r.msg)}catch(e){}};
if(typeof document!="undefined"){setTimeout(auto,20000);setInterval(auto,60000)}
})(typeof window!="undefined"?window:globalThis);
