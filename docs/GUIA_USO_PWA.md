# Guía de uso · TKE MAINTENANCE · Passenger Boarding Bridges (PWA PBB Barajas)

Documento vivo, escrito para el administrador. Explica cada pantalla, qué hace cada botón y la lógica que hay detrás.
Se amplía con cada cambio de la PWA hasta el paso a producción.

- **Parte A** sigue la ruta de una OT, de principio a fin.
- **Parte B** recoge los complementos del proyecto PBB Maintenance. Son botones con acciones independientes de la ruta de una OT: importación de hojas, mantenimiento preventivo, SOS, planos, componentes, gestión…
- **Parte C** recoge la lógica interna, para mantenimiento de la app.
- **Parte D** resume la lógica completa de la PWA, su **arquitectura funcional** (simulador, netlist enriquecido, indexación de planos y grafo eléctrico semántico · D4), el **estado del desarrollo** (D5), las fases y el objetivo final.
- **Parte E** lista las revisiones pendientes en campo (RC) a la fecha de la guía, con hueco para anotar el resultado.

Las capturas se toman de la PWA real en desarrollo; cada una indica la versión en la que se tomó.
Las marcadas con 📷 están pendientes: se añaden cuando haya captura de esa pantalla.

Última actualización: **v1432 · 26/12/2026**

---

# PARTE A · RUTA DE UNA OT

## A0. Mapa rápido de la pantalla

| Zona | Qué es | Qué hace |
|---|---|---|
| Cabecera | Logo TKE con la versión (p. ej. v1222), «TKE MAINTENANCE · Passenger Boarding Bridges» | Solo informa. La franja verde avisa cuando hay versión nueva |
| ☀ (cabecera) | Modo exterior | Alto contraste para trabajar al sol |
| ⏻ rojo (cabecera) | Apagado | Cierra turno o sesión (después pide turno e integrantes) |
| **+** flotante (arriba izquierda) | Nueva OT / SOS | Abre el registro de una OT nueva. Doble toque en cualquier pantalla hace lo mismo |
| **←** flotante (arriba derecha) | Atrás | Vuelve a la pantalla anterior o quita el filtro aplicado |
| Pestaña ☰ abajo izquierda | Barra lateral izquierda | Navegación: Inicio, Seguimiento OT, Planos, Guía, Check, **Safety**, Comp., Puentes, Campo, Clave IA… (ver Parte B) |
| Pestaña ☰ abajo derecha | Barra lateral derecha | Modos (Técnico, Operador, Admin), Gestión y Actualizar |
| AGENTE (borde lateral) | Agente supervisor | Chat técnico de la OT; un globo con número avisa de avisos pendientes |

## A1. Registrar la OT
📷 _Captura pendiente: pantalla «Registrar OT»._

1. **+** (o doble toque en cualquier pantalla).
2. **Terminal** → **PBB** (desplegable o «Teclear nº», que escribe al primer toque).
3. **Nº de OT**, **Reportado por**, **Tipo** (PAS, AAA, HZ…).
4. **Descripción**: el aviso tal como lo da CGA.
5. **Alarma de la Magelis**: desplegable de alarmas y eventos, igual que en el SOS. La alarma no va en la descripción; sale en la ficha y se cambia al editar.
   En todos los listados de alarmas (registro, edición de la OT y SOS): tocar una alarma la **marca ☑**; se pueden marcar varias, también cambiando la búsqueda, y **«✓ Aceptar N alarmas»** las añade todas de una vez. Tocar otra vez una marcada la desmarca.
6. **Guardar incidencia** → empieza el tiempo. Si hay una primera actuación rápida para esa avería, la ficha lo marca.
   **(v1235) OT nueva y Actuación van unidas**: al guardar se abre su ficha en Seguimiento y, encima, la **Actuación (SOS) de esa OT** con los datos ya puestos: PBB en la caja 2, la descripción en «Síntoma en campo» y las alarmas de la Magelis en «Alarma registrada».
   - Arriba sale la caja **📋 Datos de la OT**: ✔ en verde lo que está bien, ⚠️ en naranja lo que falta (PBB, nº CGA, equipo, síntoma demasiado corto, ni alarma ni foto) y 💡 lo recomendable (foto de la Magelis, llegada). Cada aviso lleva su botón (**✍️ Escribir**, **🔔 Elegir**, **📷 Foto**) que lleva a la caja donde se pone.
   - **💬 El agente pregunta**: en segundo plano el agente revisa los datos y, si le falta algo para un buen análisis, lo pide en 1-3 preguntas cortas (pita y vibra). Se vuelve a revisar solo cuando cambian el síntoma, las alarmas o la foto.
   - Completa lo que falte y pulsa **✅ ACEPTAR Y ANALIZAR**: completa **esa misma OT** (no crea otra): suma las alarmas nuevas, anota los síntomas en Observaciones, pone la llegada y lanza el análisis y el agente.
   - Si sales sin aceptar, sale el aviso «Avería sin aceptar». La OT queda guardada igualmente y la Actuación se puede abrir después desde la ficha.
7. Si se acerca el tiempo límite, suena una alarma con la OT prioritaria y el aviso de llamar a CGA, también con el móvil bloqueado.

### A1.1 · OT nueva o Actuación directa: cuándo usar cada una

Las dos terminan en lo mismo: una OT abierta en Seguimiento, analizada por la IA y revisada por el agente. Cambia el punto de partida y los datos y tiempos que se registran.

| | **OT nueva** (**+** flotante o doble toque) | **Actuación directa** (**+** del SOS en el Panel) |
|---|---|---|
| Cuándo | Llega un **aviso de CGA** | Estás **ya en la pasarela** con una alarma, sin aviso ni nº de OT |
| Datos | Terminal, PBB, **nº de OT de CGA**, reportado por, tipo (PAS, AAA, HZ…), descripción de CGA y alarmas de la Magelis | Posición, síntoma en campo, alarmas y hasta 4 fotos de la Magelis |
| Tiempos | Al guardar empieza el tiempo con la **cuenta atrás de CGA**; la llegada queda pendiente (ficha verde hasta «He llegado») | Al aceptar, **inicio y llegada a la misma hora**, la de ese momento (ficha amarilla, sin cuenta atrás de llegada) |
| La OT | Se crea al **guardar**; se abre sola su **Actuación (SOS) unida**, con PBB, síntoma y alarmas ya puestos | **No hay OT** hasta pulsar **✅ Aceptar y analizar**; entonces se crea sola: «Reportado por» = Responsable Turno, tipo PAS, **sin nº de OT**, descripción = síntoma en campo |
| Aceptar y analizar | Completa **esa misma OT**: suma alarmas, anota la llegada y lanza la IA y el agente | Crea la OT y lanza la IA y el agente. Si ya hay una OT abierta igual en esa PBB y del mismo día, no crea otra: lleva a esa |
| Si no se acepta | La OT queda guardada (aviso «Avería sin aceptar»); la Actuación se abre después desde la ficha | Queda solo en **🕘 Histórico** del SOS; desde allí se **asocia** a una OT abierta o se crea una **OT nueva** con esos datos |

**En la práctica:** con aviso de CGA → **OT nueva** (nº de orden y tiempos correctos desde el principio). Avería encontrada en campo → **Actuación directa**, y después **ABIERTA ▾ › EDITAR OT** para poner el nº de CGA y cambiar el tipo si no es PAS.

## A2. Panel de control y llegada
📷 _Captura pendiente: Panel de control con una OT abierta._

- **Contadores** (OT abiertas · OT cerradas · OT espera condiciones). Al tocar uno se aplica ese filtro; la flecha atrás lo quita.
  Pilotos: gris = 0 · verde parpadeando = abiertas · rojo fijo = cerradas · amarillo parpadeando = en espera.

- Botones del Panel:
  - **Seguimiento**: abre Seguimiento OT con el filtro «OT abiertas».
  - **Claude · Resolución IA**: consulta IA de la avería.
  - **+ (SOS)**: SOS técnico (Parte B).
- La ficha del Panel solo se ve hasta la línea «HOY»; para actuar se entra en Seguimiento. Un dedo parpadeando señala «Seguimiento» cuando hay OT abiertas.
- **He llegado a la posición** (caja parpadeando): obligatorio antes de actuar. Si se intenta actuar sin llegada, sale un aviso para registrarla.

## A3. Seguimiento OT · la ficha de la OT

<img src="img/guia-uso/02-seguimiento-ot-analizando.jpg" width="300" alt="Seguimiento OT con una OT abierta en análisis"> <img src="img/guia-uso/01-seguimiento-ot-ia-cierre.jpg" width="300" alt="Seguimiento OT con el informe IA y Cierre CGA">

_Izquierda (v1215): OT abierta con la primera actuación y la IA consultando. Derecha (v1213): OT con el informe IA y el botón Cierre CGA. Desde la v1214, mientras se actúa sobre una OT abierta solo se ven las fichas abiertas._

| Elemento de la ficha | Qué hace |
|---|---|
| Nº de PBB + tipo (PAS…) + título | Identifica la OT. Un toque despliega o pliega la ficha. El número de la posición va un 20 % más grande desde la v1279 |
| DÍA · INI · LLE · CIE | Fecha y horas de inicio, llegada y cierre |
| 🔔 Magelis + alarmas | Alarmas de la Magelis de la OT en una columna: la primera junto a «Magelis» y las demás debajo, alineadas; justo debajo de la última sigue la hora de inicio, sin hueco (v1234) |
| 🔔 Alarmas descartadas · v1245 | Las alarmas de OPERACIÓN leídas en las fotos (p. ej. «141 Esperando autorización remota», máquina ON/OFF) salen en la misma columna, en gris y tachadas, con «⊘ operación · no interviene»: no entran en el análisis |
| 📷 Fotos Magelis · v1242-v1244 | Hasta 4 fotos por OT. Si en la Actuación se cargaron fotos de la Magelis y se guardó la OT («Guardar OT», «✅ Aceptar y analizar» o «Analizar» con la Actuación unida a la OT), salen aquí en miniatura, debajo de las alarmas. Un toque abre cada una a pantalla completa con zoom de dos dedos y ✕ para volver. Se guarda en el almacén privado del histórico (carpeta «fotos-actuaciones») y también se ve al abrir la OT en Gestión › Histórico OT |
| Tiempo total | Tiempo transcurrido desde el inicio |
| **PRIMERA ACTUACIÓN** (caja roja) | Lo que saca la pasarela ya: puente provisional validado o soltar hilo, con croquis del PLC |
| Primera actuación tras ANALIZAR · v1266 | Mientras el motor IA analiza (GUARDAR Y ANALIZAR, ANALIZAR o recálculo) la caja roja **no se abre con lo anterior**: sale un recuadro gris «⏳ Primera actuación en campo · esperando a que termine el análisis del motor IA» y después «· el agente está revisando el análisis» (hasta 90 s). Al terminar, el agente revisa la resolución y dice si la primera actuación de las reglas corresponde: **sí** → la caja roja de siempre con «✔ confirmada por el agente»; **no** → la caja roja pasa a ser la del agente (🤖 PRIMERA ACTUACIÓN EN CAMPO + su actuación prioritaria). Al tocarla: **prioridades en campo** (2–4, por orden), decisión y certeza del agente, **💬 Seguir con el agente** (chat de la OT) y **📘 Guía de campo de la OT** (cajas recalculadas con la resolución nueva). Sin respuesta del agente en 90 s sale la caja de las reglas, como antes |
| Sin ventana «Consultando…» · v1275 | Ya no sale la ventana azul «🤖 Consultando…» en el centro de la pantalla. Que la IA está trabajando se ve en la propia ficha (barra «Consultando motor IA», chip «⏳ Consultando…» de la cabecera, recuadro de espera de la primera actuación) y en la barra fina del agente |
| Diagnóstico en 5 preguntas · v1282 | El agente pregunta **una cosa cada vez** y como mucho **5 veces** por OT («Pregunta 1 de 5»…), siempre la que más separa las causas que quedan y sin repetir lo ya contestado. Al llegar al 99 % de certeza, o con la 5.ª respuesta, **deja de preguntar** y sale «✅ DIAGNÓSTICO FINAL» con **🎯 AVERÍA**, la certeza y **✔ COMPROBAR PARA CONFIRMARLA**; la consulta se cierra sola y el diagnóstico se escribe en Observaciones y en «RESOLUCIÓN:» de la Actuación. Si tras 5 preguntas no llega al 99 %, da la causa más probable y lo indica. Un recálculo a mano después reabre otra tanda de 5. **v1283:** en cuanto llega al 99 % (también en el **primer análisis**, sin ninguna pregunta) no pregunta más y presenta la **solución final** con **🔧 REPARACIÓN FINAL** (qué reparar, ajustar o sustituir y la prueba funcional para dar la PBB en servicio), que también va a Observaciones y a «RESOLUCIÓN:» |
| Ficha editada → recálculo automático · v1284 | El agente **vigila la ficha de la OT** (cada 2 s). Si cambian descripción, definición, comentario, alarmas de la Magelis, tipo, posición o fotos (Magelis / PLC), en cuanto se cierra *Editar OT* y pasan 4 s sin más cambios: lo apunta en Observaciones («Ficha editada (alarmas: …)»), da por contestada la pregunta pendiente con ese dato (cuenta como una de las 5), reabre el diagnóstico si estaba cerrado y **recalcula la Resolución IA** con la ficha nueva; el agente vuelve a revisarla. Si el chat del agente está abierto en esa OT, avisa con «🔄 La ficha de la OT ha cambiado…». Solo OT abiertas que ya tienen Resolución IA. |
| Hilo del diagnóstico en el chat · v1285 | Al recalcular, el chat del agente **mantiene visibles todas las preguntas y respuestas** de la OT en el bloque «🧵 Hilo del diagnóstico» (naranja la pregunta con su número «n de 5» y hora, azul la respuesta: «👷 Respuesta» si la escribiste en el chat, «📝 Ficha editada» si salió de editar la OT). Debajo sigue el estado: recalculando, pregunta siguiente o diagnóstico final. Se conserva al cerrar y reabrir el chat; un recálculo a mano añade la marca «— Nueva consulta —». Las OT anteriores lo reconstruyen desde Observaciones. |
| Guía de campo dentro del chat del agente · v1286 | El agente **revisa la guía de campo de la OT** y la trae al chat, sin entrar en la guía. Si la guía propone **puente provisional, soltar y aislar un hilo**, un límite de trabajo, la primera actuación de manguera 400 Hz o la de hidráulica, sale arriba en rojo **«🚨 PRIORIDAD 1 · SACAR LA PBB YA»** con sus croquis (se deslizan si hay varios). Debajo, las cajas de la guía con **croquis o simulación** que corresponden a la OT (almena, brazo, bordes de ruedas, capota, atraque…), con la simulación funcionando. Si no hay nada urgente, el bloque sale en azul «📘 Guía de campo de esta OT». El agente recibe esas propuestas y las pone como **prioridad 1**; después sigue con el diagnóstico (máx. 5 preguntas) y la reparación final. |
| Corrección ET-S1 · v1287 | En el recorrido de E-A8 6.1 / 6.2 (folio 68) el **ET-S1** aparecía como «F.C. 12 F.C. TRASLACION» (texto del plano mal leído). Es el **FC de seguridad de extensión de túneles** (contacto NC 11-12). Corregido en el cableado, en el conocimiento del agente (señales E-A8 6.1 y 6.2) y en la skill. El FC de traslación es el **H-S1** (E-A8 5.1 / 5.2). |
| Chat del agente: conversación sin repeticiones · v1288 | **Sin repetir:** un párrafo que el agente ya dijo en un mensaje anterior se oculta (y el apartado entero si queda vacío); un croquis ya mostrado (mismo puente o soltar hilo en el mismo módulo y borna, o el mismo recorrido) se sustituye por «🔁 Croquis … ya mostrado arriba», que lleva a él. Los croquis de la guía de campo cuentan como ya mostrados. **Hilo:** cada pregunta del agente queda fija en el chat («💬 Agente · Pregunta n de 5») y debajo tu respuesta (o «📝 Ficha editada: …»); al recalcular no se borra y al reabrir el chat se reponen en orden. Solo el bloque de estado (recalculando / diagnóstico final) se sustituye, al final. **Pantalla:** el chat se coloca en **tu último mensaje** (o en la última pregunta) y la respuesta se lee debajo; ya no salta al final del texto, y si te mueves por el chat no te lo cambia de sitio. El bloque de la guía de campo queda fijo arriba, tras la cabecera. Sustituye al bloque «🧵 Hilo del diagnóstico» de la v1285. |
| Alarma de la Magelis en la ficha · v1289 | La alarma de la Magelis (p. ej. «004 Límite FC de extensión-retracción») va en **su propia línea, justo debajo de la descripción** y en la misma columna, encima de «Inicio · Llegada». Si hay varias, una debajo de otra. Ya no lleva la etiqueta «🔔 Magelis» a la izquierda. Estilo en `card-ot.js`. |
| Respuestas del agente plegadas y entrada al final · v1290 | En cada respuesta del agente los **apartados numerados salen plegados**; solo se abre el de **diagnóstico / reparación / resolución final**. Los **croquis** (puente provisional, soltar hilo, recorrido) van **los primeros**, a la vista, y arriba del chat sigue el bloque de la guía de campo (puente, hilo suelto, croquis y simulación). Al **salir del agente y volver a entrar** (lengüeta o «Seguir con el agente» en una OT con conversación) el chat se coloca **al final de la conversación** para seguir actuando. Mientras escribes y respondes, sigue colocándose en tu último mensaje (v1288). `agente-formato.js` (plegado), `agente-supervisor.js` (`__agFinal`, croquis delante). |
| Las reglas no leen el texto del agente · v1291 | **Fallo corregido:** en la OT 586 (004 FC extensión-retracción) la guía y el agente sacaban también el puente de **bordes de ruedas (E-A8 2.1)**. Causa: el agente había escrito en Observaciones su DIAGNÓSTICO FINAL («…bloqueando el movimiento… CP-S16… CP-S33…») y las reglas de la PWA lo leían como si fuera un dato de campo. Ahora **las reglas** (análisis de OT, puentes, croquis, primera actuación, guía, límites, hidráulica, manguera, portón…) **ignoran lo que escribe el agente**: líneas «[hh:mm] Agente…», «Ficha editada…», «Consulta con el agente finalizada…» y la RESOLUCIÓN que pone en Actuación. De cada pregunta del agente solo cuenta **tu respuesta**. Lo que escribes tú sigue contando igual. Todo sigue a la vista en Observaciones. |
| Frases de operación = complemento, no avería · v1292 | Una frase de operación en Observaciones, Comentario o Descripción («**Trasladar desde remoto**», «Mover a posición de aparcamiento», «Retraer hasta reposo»…) **no cuenta como avería**: las reglas de la PWA no la leen (no mete elementos de traslación en el análisis ni cambia el orden de las cajas). Se pasa a la IA y al agente como **«Complemento para la resolución (instrucción de operación, NO es la avería)»**, para tenerla en cuenta en la actuación y la prueba final. Si la frase habla de fallo («**No** traslada desde remoto», «bloqueada», «alarma»…) sí cuenta como avería. `index.html` (`__opRe`, `__opFrases`, `__ocOp`), `res-recalculo.js` (compila), `agente-supervisor.js` (contexto de la OT). |
| Descripción delante del código en el agente · v1293 | En el chat del agente (respuestas, preguntas, avería, comprobar, reparación final, actuación prioritaria y bloque de la guía) cada código de componente lleva **delante su descripción**, en verde: «FC traslación H-S1», «Inductivo límite giro izda H-B3 / Inductivo límite giro dcha H-B4», «Llave bypass seguridades CP-S33», «Selector de modo CP-S16», «Módulo entradas de seguridad E-A8». Si el texto ya lo dice, no se repite («FC H-S1» → «FC traslación H-S1»; «los inductivos H-B3» → «los inductivos límite giro izda H-B3»). Mismos nombres que la guía (`nombres.js`). También se corrige que «H-B3/H-B4» se partía mal (`texto.js`). |
| Apartados del agente al ancho del chat · v1294 | Las cajas de los apartados numerados del agente se ajustan al ancho del chat y el texto parte línea, también los códigos con su descripción («Módulo entradas digitales AE E-A3 7.1↔7.2»); las tablas largas se desplazan de lado. Nada se corta por la derecha. `agente-formato.js`. |
| Agente en modo consulta (libre y Supervisor sin OT) · v1295 | **«💬 Claude libre»** y **«🛡 Supervisor PBB» sin OT** son un **chat abierto sobre cualquier tema de las PBB**: hilos («¿qué es el hilo 205?»), bornas, borneros, mangueras, elementos de campo, componentes, alarmas y advertencias, conceptos, definiciones y todo lo de los planos subidos. Claude analiza la pregunta con libertad (como Claude libre), pero **con los datos de la PWA**: herramientas (trazar hilo, consultar borna, buscar componente, consultar alarma, buscar conocimiento, puentes, cámaras, historial), fuente verificada y fragmentos de los planos (cita documento y folio). Responde siempre: **qué es y qué función hace**, **en qué sistema/circuito está y cómo está conectado** (módulo, borna, borneros, manguera, folio) y, si se pregunta, **la conexión más adecuada** y por qué. Si no aparece en la PWA ni en los planos lo dice y marca su razonamiento como NO CONFIRMADO. Con una OT abierta en el chat sigue el diagnóstico del supervisor (6 apartados, preguntas, croquis). Función `agente-supervisor` (`SYS_CONSULTA` en `sistema.ts`, bloque «MODO CONSULTA» en `index.ts`); `agente-supervisor.js` (bienvenida y formato libre). |
| Motores del agente: Gemini primero, Claude si no lo encuentra · v1296 | **Consultas** («💬 Claude libre» y «🛡 Supervisor PBB» sin OT): responde primero **Google Gemini** con las mismas herramientas y datos de la PWA. Pasa **solo a Claude** si Gemini está saturado, no responde, dice que no lo encuentra / no confirmado, o sus herramientas no devolvieron datos; la respuesta lo indica arriba («🔁 Gemini no lo ha encontrado · responde Claude»). Debajo de cada respuesta de Gemini sale **«🧠 Preguntar a Claude»** (misma pregunta, sin duplicarla en el chat). **Diagnóstico de OT, puentes, fotos del PLC y diagnóstico final**: sigue **Claude** como motor principal (Gemini de respaldo), porque acaban en una actuación en campo. Cada respuesta muestra el motor. Función `agente-supervisor` (bloque «MODO CONSULTA» y escalado en `index.ts`); `agente-supervisor.js` (`preguntaClaude`). |
| Instrucciones del agente en letra pequeña · v1297 | La caja de instrucciones al abrir un chat («Asistente técnico PBB…» en Supervisor y «💬 Claude libre…» en libre) sale en **letra pequeña y atenuada** (11,5 px), legible pero sin quitar sitio a la conversación. `agente-supervisor.js` (clase `agwel`). |
| Agente más rápido y fallo de Claude corregido · v1298 | **Fallo corregido:** «Claude no ha respondido (tool_use ids were found without tool_result…)». Cuando Claude pedía más de 6 consultas a la vez, solo se contestaban 6 y la API rechazaba la petición; ahora se contesta cada una (hasta 8 se ejecutan; el resto recibe «límite»). **Más rápido:** las cuatro búsquedas previas (fuente verificada, planos RAG, puentes validados y cámaras) van en paralelo; las herramientas que pide el motor se ejecutan a la vez; menos rondas (Claude 4, Gemini 4) y resultados más cortos. **Preguntas de dato dentro de una OT** («dame las bornas de IT-X51», «qué es el hilo 205», «dónde…») van por el modo consulta (Gemini primero, Claude si no lo encuentra) en vez del diagnóstico de 6 apartados. Función `agente-supervisor` (`index.ts`). |
| Fuentes plegadas, bornas en negrita y títulos más grandes · v1299 | En **todas** las respuestas del agente (diagnóstico de OT, consulta libre, Supervisor sin OT, «Preguntar a Claude» y chats reabiertos) las **herramientas consultadas, la fuente verificada y las fuentes documentales** van juntas en un desplegable **«📎 Fuentes · n consultas PWA · n registros · n documentos», plegado**. La **numeración de las bornas** sale en **negrita** («IT-X51:16», «E-A8 8.1 ↔ 8.2», «bornas 17, 18 y 19», «IN 6.1»). Los **títulos de los apartados** son más grandes. `agente-supervisor.js` (`srcDet`, `libreConFuentes`), `agente-dedup.js` (`negrita`), `agente-formato.js`, `nombres.js`. |
| PDF descargable desde el agente · v1300 | Si en el mensaje pides un **PDF** («hazme un PDF de…», «en PDF», «descargable»), al llegar la respuesta la PWA genera **sola** un **PDF A4** con la respuesta del agente y, en página aparte, el **croquis de bloques** de lo pedido: cadena **origen → destino**, **borneros de interconexión**, mangueras, módulos PLC y **elementos de campo**, con bornas e hilos (mismo motor de croquis que el PDF del SOS y de la Resolución IA; si la IA del croquis no responde, croquis automático sacado de las referencias de la respuesta). Queda en el chat con **⬇ Descargar · Abrir · Compartir**. Debajo de **cada** respuesta hay además un botón **«📄 PDF»** para sacarlo cuando quieras. El agente ya no dice que no puede hacer PDF: ordena la respuesta siguiendo la cadena para el croquis. `agente-pdf.js`; `agente-supervisor.js`; función `agente-supervisor` (`sistema.ts`). |
| Instrucciones del agente siempre pequeñas y sin parpadeo de Face ID · v1301 | Al **entrar** en el agente la caja de instrucciones ya sale en letra pequeña desde el primer momento (antes salía un texto antiguo en grande y luego se cambiaba). Al **arrancar la app** ya no aparece un instante el candado de Face ID: la decisión de mostrarlo espera a que la app haya cargado entera (antes, con la red lenta, se pintaba antes de que el modo desarrollo lo quitara). `agente-supervisor.js`, `acceso-faceid.js`. |
| Texto de ayuda de la caja de preguntar en pequeño · v1302 | El texto gris que sale por defecto en la caja de preguntar al agente («Pregunta cualquier cosa de las PBB o describe una avería…», «Pregunta lo que quieras de las PBB…», «Escribe lo que mides u observas…») sale en **letra pequeña (12 px)** en Supervisor y en Claude libre, también al abrir el agente. Lo que escribes sigue a 16 px (así el iPhone no amplía la pantalla al escribir). `agente-supervisor.js`. |
| Atrás con un gesto (sin flecha flotante) · v1303 | Se quita la **flecha flotante «Atrás»**: ya no tapa la pantalla. Para ir atrás, **desliza el dedo desde el borde izquierdo hacia la derecha**: sale una pestaña con la flecha que crece; al pasar el punto de corte se pone **naranja** y vibra: suelta y va atrás (si vuelves el dedo al borde, no hace nada). Hace lo mismo que la flecha: cierra el menú del «+», la ventana o visor de encima, la hoja inferior y, si no hay nada abierto, vuelve a la pantalla anterior con su estado; la pantalla de la que sales no se pierde. En Inicio sin nada abierto la pestaña sale gris. `gesto-atras.js` (usa `atras.js`). |
| Botón flotante de la IA (Claude + Gemini) y barras laterales sin gesto · v1304 | La caja «Claude · Gemini» sale del **Panel de control** (Seguimiento ocupa su sitio) y pasa a un **botón redondo flotante** abajo a la derecha con los **dos logotipos**, como el acceso a la IA de WhatsApp. **Siempre apunta a la OT actual**: la de la guía de campo abierta, la del chat del agente o la última ficha de OT que has tocado (si sigue abierta); con una sola OT abierta, esa. Debajo del botón sale «OT 586» (o «Elegir OT» si hay varias y ninguna tocada). Al tocarlo abre la **Resolución IA** de esa OT y en la misma hoja puedes elegir cualquier otra OT abierta. El globo naranja cuenta las OT abiertas; sin OT abiertas sale apagado. Se oculta con el agente abierto o una hoja encima. **Barras laterales:** la izquierda y la derecha ya **no se abren deslizando el dedo** desde el borde (chocaban con «Atrás»): se abren con su pestaña; se siguen cerrando tocando fuera o deslizando. `ia-flotante.js`, `index.html`, `nav-derecha.js`. |
| Festivos en el preventivo · v1305 (Navidad añadida en v1372) | El **6 de enero de 2027 (Reyes)** y el **25 de diciembre de 2026 (Navidad)** salen en el calendario de Mantenimiento preventivo como **FESTIVO** (rayado rojo). Al tocarlo: «🎉 FESTIVO · Reyes · No se hacen revisiones». Ese día no se puede programar ninguna revisión: el alta manual avisa y no guarda, y la importación descarta las revisiones de ese día. Los festivos están en `FESTIVOS` de `mantenimiento.js` (añadir más: `"aaaa-mm-dd":"nombre"`). |
| Menos botones IA · v1306 | En la hoja **Resolución IA** se quita la caja «Selecciona el motor de búsqueda (IA)» (GEMINI / CLAUDE). La consulta se lanza con **✨ Calcular con IA** junto a «↻ Volver a cargar de la ficha»: va con **Gemini** (gratis) y, si Gemini falla, la caja del agente ofrece **🧠 Seguir con Claude** (con aviso de coste). Para preguntar a Claude en el chat sigue el botón 🧠. Fuera de la hoja quedan dos accesos IA: el **botón flotante IA** (Resolución IA de la OT actual) y la pestaña **✦ AGENTE** (chat). La pastilla DIAGNÓSTICO IA de Seguimiento pasa a ser solo informativa y se quita el botón Claude/Gemini de la ficha |
| Rótulo luminoso en Seguimiento · v1307 (v1308: solo el número de posición) | La caja **Seguimiento** del Panel de control lleva debajo del título un **rótulo de LED** (ámbar, puntos de matriz) donde las posiciones con OT abiertas pasan **de derecha a izquierda, una detrás de otra**: «586 ◆ R12 ◆ …». Si una posición tiene varias OT abiertas sale con «×N». Las OT en espera de condiciones y las cerradas no salen. Sin OT abiertas: «SIN OT ABIERTAS» fijo y apagado. Se actualiza solo al abrir o cerrar OT. Tocar la caja sigue abriendo Seguimiento |
| Inicio solo con el Panel de control · v1309 | Se quitan del Inicio el rótulo **«ÓRDENES DE TRABAJO ABIERTAS»** y la caja de debajo (fichas de OT o «Sin Órdenes de Trabajo abiertas»). Queda solo la caja **Panel de control**, ajustada con su margen inferior. Las posiciones abiertas se ven en el rótulo luminoso de **Seguimiento**, y las fichas en la pantalla Seguimiento |
| Botón flotante IA movible · v1310 | El **botón flotante IA** (Claude + Gemini) se puede **arrastrar** con el dedo a cualquier altura. Al soltarlo se pega al borde izquierdo o derecho más cercano y **se queda ahí** también al volver a abrir la PWA (se guarda en el móvil). Un toque sin arrastrar abre la Resolución IA como siempre. Arrastrar el botón junto al borde izquierdo no dispara el gesto de «atrás» |
| «+» dentro del botón SOS · v1311 | Se quita el **botón flotante «+»**. Su menú está ahora en el botón **SOS (actuación directa)** del Panel de control (la caja roja rayada): **toque corto** → actuación directa, como siempre; **mantener pulsado** (medio segundo) → el iPhone **vibra** (háptica, con iOS 18 o posterior) y sale el menú **OT NUEVA** / **ALARMA SIGMA**. Mientras se mantiene, la caja se encoge un poco con borde naranja. Si mueves el dedo antes de tiempo, no sale el menú. Desde v1312, al mantener pulsado ya no aparece la selección azul de texto ni el menú «Copiar / Consultar / Traducir» de iOS. v1314: ese bloqueo ya no afecta a los campos de texto (en el iPhone quitaba el cursor de «Posición» al abrir el SOS) |
| Cursor en Posición y SOS sin selección · v1339 | Al abrir una **OT nueva** (menú del «+» o «Registrar») o una **Actuación** (toque en el SOS o «Actuación» de la barra inferior), el **cursor ya está en la caja de la Posición** y el iPhone saca el **teclado numérico**: se teclea el número directamente. **Mantener pulsado el SOS** ya no selecciona texto en azul ni saca «Copiar · Consultar · Traducir»: solo sale el menú. La **vibración (háptica)** del iPhone se nota al **levantar el dedo** tras mantener pulsado (iOS solo deja vibrar dentro de un toque); en los iPhone que lo permiten se nota también al abrirse el menú. El botón **📷 QR** pasa a la cabecera de la caja 1 «Avería detectada», **al lado del micrófono** |
| Desplazamiento fluido · v1340 | El chat del **AGENTE** (y el resto de pantallas) se desplaza con el dedo **sin tirones**. Con el agente abierto, la app que queda debajo deja de pintarse (vuelve a verse al cerrarlo), y mientras se desplaza la pantalla las tareas de fondo esperan medio segundo. No cambia nada de lo que se ve |
| Línea de seguridades sin elemento · v1341 | Con alarma de la **línea de seguridades** (011 · 013 · 024 · 065) y **sin ningún elemento de campo indicado** en la Magelis (o si el técnico dice que no hay ninguno accionado), la Resolución IA, el SOS con IA, el agente y la primera actuación **ya no mandan a mirar los elementos de campo** y, sobre todo, **no mandan a los bordes de ruedas** (su activación sale en la Magelis como **010 «Bumpers de la traslación»**). Se **acota en el armario**: LED de E-A8 / E-A9 / E-A10 → uno apagado sin alarma de su elemento = **cable suelto o borna floja** en esa entrada (medir 24 V borna a borna hacia el elemento); todos encendidos → E-A6, bobinas y retornos de E-K0 / E-K0.1 (hilos 250 / 741). En la tarjeta **🧭 Diagnóstico** sale la fila **🎯 pauta**. Si la Magelis sí indica el elemento, se actúa en ese elemento. Las resoluciones IA ya guardadas se corrigen con **✨ Recalcular con IA** |
| 📏 Medir el bucle de seguridad · v1342 | En una OT de la línea de seguridades sin elemento indicado, **📏 Medir la ruta del hilo** (tarjeta 🧭) abre el **bucle entero** en pestañas: **1 · LED del bucle** (cada entrada de E-A8 / E-A9 / E-A10 en su borna: 24 V o 0 V según su estado en reposo), **2 · Bobinas E-K0 / E-K0.1** (E-A6 3.1 / 4.1, hilos 616-617 y 618-619, retorno 250, medidas al rearmar), **3 · Alimentación 24 V** (E-Q30.4, hilos 613, 189 y 205) y **4 · Setas → CBTH** (de E-A8 UT2 a la seta del AO en el CBTH, pupitre, hidráulico y E-A8 4.1, borna a borna). Si una entrada de la pestaña 1 está fuera de su estado, aparece **su pestaña** con el recorrido completo para encontrar el hilo suelto. Las medidas quedan en la OT |
| Resolución IA sin temblor · v1343 | La tarjeta **🧭 Diagnóstico** de la hoja Resolución IA ya **no tiembla**: antes se volvía a pintar cada 1,2 s (se notaba sobre todo con la fila 🎯 pauta) |
| Bornero desde «Medir la ruta» · v1344 | En **📏 Medir la ruta**, los pasos que son una borna de un bornero (p. ej. **E-X61:9**, **CBTH-X61:9**, P-X92.1:5) llevan la etiqueta **🔢 ver bornero**. Al tocar el nombre se abre la **ficha del bornero**: foto del componente de campo, su ubicación y **todas sus bornas numeradas con su denominación** (componente, conductor, circuito), con la borna de la medida marcada. Con **←** se vuelve a la medida |
| Datos de la ficha al día · v1345 | En la hoja **Resolución IA** se quita el botón **«↻ Volver a cargar de la ficha»**. La caja **«Datos de la ficha para el recálculo»** se pone al día **sola** cuando cambia la OT (medidas de 📏 Medir la ruta, respuestas al agente, comentario…). Si la has editado a mano, se respetan tus cambios. Queda solo **✨ Recalcular con IA**, a todo el ancho |
| Seguridades sin componente = cable · v1346 | Pauta **validada en campo** (PBB 586, 18/12/2026: vena 9 de la manguera ECBTH-W, hilo 181, suelta en **CBTH-X61:9**). Con la **011 / 013 / 024 / 065** y **sin componente accionado** en la Magelis, la IA, el agente, la primera actuación y la tarjeta 🎯 dicen que **es un cable desconectado** y **no proponen componentes**. **1º Timbrado de la manguera CBTH ↔ pasarela** (ECBTH-W: vena 9 E-X61:9 ↔ CBTH-X61:9, vena 8 CBTH-X61:8 ↔ E-X61:8, ≈0 Ω) y reapriete. **2º 24 V borna a borna de origen a destino**: E-A8 UT2 → E-X61:9 → CBTH-X61:9 → CBTH-X61:8 → E-X61:8 → … → E-A8 4.1. En **📏 Medir la ruta** las pestañas son **1 · Timbrado CBTH ↔ pasarela** (se escriben ohmios), **2 · 24 V origen → destino** y **3 · Alimentación 24 V** |
| Ficha de la OT sin repeticiones · v1347 | El **diagnóstico final del agente** se escribe **solo en «Actuación»** (bloque RESOLUCIÓN). En **Observaciones** queda una única línea corta: «[hh:mm] Agente: DIAGNÓSTICO FINAL (certeza …) → anotado en «Actuación»», que sustituye a la anterior en cada recálculo. Las OT abiertas que ya tenían el texto repetido se limpian solas |
| Actuaciones sin referencias a otras OT · v1348 | Cada actuación es **nueva**: la primera actuación, la Resolución IA, el SOS con IA, el agente, las pestañas de 📏 Medir la ruta y la tabla PLC **ya no citan otras pasarelas ni OT antiguas** (se quitan «validado en campo, PBB 586», «Caso registrado: PBB 528 · orden 600500», «campo PBB 564»…). Lo aprendido se sigue aplicando, sin nombrar de dónde viene. Las variantes de planos (PBB 504 / 507 / 508) se mantienen porque son planos, no casos |
| Barrera de rotonda (294): local por avería · override en mantenimiento · v1400 | Se aclara en el **agente y en Claude libre** (y en el texto de la 294) cómo sacar la PBB con la barrera de rotonda activa: la 294 es barrera por **señal al PLC, no por contactores** (no bloquea la PBB en local, solo impide el **remoto**). **Por avería o en servicio NO se puentea:** se **conduce en LOCAL** y se repara el circuito (test 645 del emisor → E-X70:3 → IT-X50:3 → R-B1; señal 646 → E-A10 3.1). **Excepción, solo en MODO MANTENIMIENTO** (protocolo del técnico): para probar en remoto las funciones de traslación con el técnico **vigilando la rotonda**, se puede **inhibir la barrera** con puente provisional en su entrada de seguridad **E-A10 3.1 (IN03S)** (puente IN 3.1 ↔ UT del canal; borna de UT a confirmar en el plano, folio 70), con etiqueta (OT y hora), autorización del Responsable de Turno, y **retirando el puente y rearmando la barrera antes de devolver a servicio**. `agente-conocimiento.js` (regla `ROT-BARRERA-MANT`) · `alarmas-rcs.js` (texto de la 294) · skill actualizada. El «sacar en servicio ya» de la app sigue sin ofrecer puente para la barrera (el override es solo del técnico en mantenimiento) |
| Línea de seguridades E-K0/E-K0.1: override de traslación en mantenimiento · v1402 | Se añade, junto a la barrera de rotonda, el **procedimiento del cliente** para trasladar la pasarela en **MODO MANTENIMIENTO** controlado (sin avión, sin personas, sin peligros, provisional y supervisado) con **E-K0 y E-K0.1 activados**: para dar 400 V a los variadores de traslación se **mantienen activadas** las bobinas de los contactores de seguridad E-K0 (A1, hilo 616, salida E-A6 3.1) y E-K0.1 (A1, hilo 618, salida E-A6 4.1), folio 64. **Condiciones obligatorias:** solo modo mantenimiento (E-K87), zona asegurada, control directo en LOCAL/MANUAL a hombre-muerto, etiqueta (OT y hora), autorización del Responsable de Turno, y **retirar el puente y rearmar TODAS las seguridades antes de devolver a servicio**; nunca en servicio. **Aviso:** con las bobinas forzadas las **setas de emergencia no paran la PBB** (la única protección es la zona asegurada y el control directo), y por ser contactos guiados el PLC puede dar **fallo de discrepancia**; el punto y el método exactos (y el enlace con el modo mantenimiento E-K87) los fija el procedimiento documentado del cliente / el plano (folio 64). `agente-conocimiento.js` (regla `SEG-EK0-MANT`, apuntador desde `SEG-EK0`) · `alarmas-rcs.js` (texto de las alarmas de línea de seguridades 011/013/024/065: excepción de mantenimiento añadida) · skill actualizada. ⏳ **Pendiente de confirmar la UT** (punto exacto del puente), como se hizo con la rotonda |
| Barrera de rotonda (139/294): paso 4 + croquis del puente en «sacar en servicio ya» · v1405 | En el **«SACAR EN SERVICIO YA»** de las alarmas **139** (acceso por rotonda no autorizado) y **294** se añade un **paso 4 · EXCEPCIÓN · SOLO EN MODO MANTENIMIENTO, para sacar la PBB ya**: anular la barrera óptica de rotonda con puente provisional **E-A10 3.1 (IN03S) ↔ 3.2 (UT · folio 70)** — UT **confirmada** —, con el técnico vigilando la rotonda, etiqueta (OT y hora), autorización del Responsable de Turno, y retirar el puente y rearmar la barrera antes de servicio; nunca en servicio ni con avión/personas. Se dibuja el **croquis del puente** (E-A10 3.1↔3.2) en esa vista. `alarmas-rcs.js` (paso 4 en el texto de la 139) · `sos-valida.js` (bloque de croquis de excepción en `sacarHTML`) |
| Hoja del agente incluye «SACAR EN SERVICIO YA» · v1406 | Cuando el agente ya ha resuelto la OT, la franja roja de primera actuación abre la hoja del agente (`paAgente`). Antes esa hoja solo mostraba las prioridades del agente; ahora incluye también el **«SACAR EN SERVICIO YA» según planos** (puentes y croquis, p. ej. el paso 4 + croquis del puente de la barrera de rotonda), para que esté siempre a mano aunque la primera actuación sea la del agente. `primera-agente.js` (`paAgente` añade `paHTML(i)`) |
| Croquis del puente también en las OT de LÍMITE de trabajo · v1407 | Antes el «SACAR EN SERVICIO YA» solo dibujaba el croquis del puente para los FC de seguridad (módulo amarillo E-A8/E-A9/E-A10) y 4 códigos del pupitre. Ahora también dibuja el croquis para los **límites de trabajo** (módulo verde E-A2/E-A3/P-A6) cuya alarma **documenta un puente provisional** (puente IN ↔ +24 V, p. ej. la **113** en E-A2 2.4 ↔ 2.5). Se respetan los que dicen «no se puentea» o «soltar el hilo» (112, 114 → sin croquis, se mueve en sentido contrario) y **nunca** se dibuja sobre E-A6/E-K0/E-K0.1 ni setas. `alarmas-rcs.js` (`rcsSacar`: el filtro del puente admite módulo verde de límite cuando el texto documenta el puente) · `agente-conocimiento.js` (regla `PUENTES` ampliada) |
| «Descripción de la incidencia» pasa a OPCIONAL · v1408 | El campo 5 del alta de OT («Descripción de la incidencia») deja de ser obligatorio: ya **no bloquea el guardado** ni en alta ni en edición, se le quita el asterisco (\*) y el placeholder pasa a «Opcional · descripción del aviso de CGA». Sigue siendo un **campo complementario** que alimenta la ficha y la resolución (se copia a «Definición de la avería» si está relleno). `index.html` (bloque v82 → v1408: se elimina `descVacia` y el bloqueo de `guardar`/`guardaEdit`) · `i18n.js` (placeholder) |
| Puentes activos: sugerencia del croquis aunque la OT esté resuelta · v1409 | El panel «🔌 Puentes» proponía el puente del croquis solo cuando `segOT` detectaba la señal, y `segOT` solo trabaja con OT «abierta»; en una OT ya resuelta no salía sugerencia y, con el campo «Dónde» vacío, «ANOTAR PUESTO AHORA» no guardaba. Ahora la sugerencia sale **también de las alarmas de la OT** (`rcsSacar`, que no depende del estado), y si se pulsa «ANOTAR PUESTO AHORA» con el campo vacío se **anota la sugerencia** (el puente del croquis) en vez de no hacer nada. `puentes-activos.js` (`sugerencias` + `ptesAnota`) |
| Agente: conserva la última conversación y sube a la primera actuación · v1410 | Al **volver a entrar** en el agente se **conserva la última conversación** (antes, si había otra OT abierta, reseteaba el chat en pantalla): solo abre/analiza una OT si no hay chat en curso. Y al entrar o al recuperar un expediente, el chat se coloca en la **primera actuación** (parte de arriba: el análisis/diagnóstico) en vez de ir al final. Se sigue pudiendo cambiar con «＋ Nuevo chat», «↺ Último chat» o «Consultar al Agente» desde la ficha. `agente-supervisor.js` (nueva `__agArriba`; apertura conserva `threadId`; rutas de restaurar expediente suben a la primera actuación) |
| Agente: al volver se coloca en la ÚLTIMA parte del chat para seguir · v1411 | Ajuste de v1410: al volver a entrar con un chat en curso (OT abierta), el agente **conserva la conversación** y se posiciona en la **última parte del chat** (lo más reciente) para seguir, en vez de subir a la primera actuación. `agente-supervisor.js` (apertura y rutas de restaurar usan `__agFinal`, conservando `threadId`) |
| Croquis del puente: se quita el temblor de la línea superior · v1411 | La animación de la puntera y del anillo re-rasterizaba el SVG en iOS y hacía «temblar» la línea de arriba del croquis. Se compositan aparte (`will-change` + capa propia). `puente-croquis.js` (CSS `.pin` / `.ring` / `.wire` / `.led`) |
| Chat del agente: la X y «Enviar» responden al primer toque · v1411 | Con el teclado abierto, iOS usaba el primer toque para cerrar el teclado y desplazaba el botón, por lo que cerrar (✕) y «Enviar» pedían dos toques. Ahora actúan en el **primer toque** (`pointerdown` con guardia anti-doble). `agente-supervisor.js` (helper `unTap` en `#pbb-agent-close` y `#pbb-agent-send`) |
| Resolución IA · rediseño de cajas · v1412 | (1) **Caja amarilla** (la IA propone fuera de planos): el código ya no sale en blanco; se muestra como **chip legible** (texto oscuro sobre amarillo). (2) **Datos de la ficha para el recálculo**: deja de ser un textarea plano y pasa a un **panel** con los **títulos en negrita** y una **línea separadora** entre apartados, **más alto** (hasta 46 % de la pantalla) para ver lo que va añadiendo el agente; se mantiene editable con el botón **«✏️ editar a mano»** (abre el textarea oculto, que es lo que usa el recálculo). (3) Botones **«Foto PLC»** y **«Planos y documentación»** más **pequeños** (una línea, icono menor). (4) Cajas **Definición/Comentario** ajustadas (min-height menor) para hacer hueco. `diagnostico.js` (CSS `.dgw b`) · `res-recalculo.js` (panel `fmtDatos`, `rcDatEdita`, CSS) · `index.html` (clase `rcFotoRow`) |
| Medir la ruta: descripción del elemento al lado del código · v1413 | En «📏 Medir la ruta», cada punto muestra ahora el **nombre del elemento/componente** en la **misma línea** del código (de `COMP_PLANOS`): p. ej. «E-A8 borna 5.2 · **Módulo entradas de seguridad**», «+E-X55:13 · **Bornero AE setas / seguridades**», «+H-S1 borna 12 · **FC traslación**». `medir-ruta.js` (`nomPunto` + `borB`, estilo `.mrDesc`) |
| Agente y Claude libre: pintan el croquis del puente / soltar hilo · v1414 | En el chat del agente (Supervisor PBB **y** Claude libre), cuando se pide «el croquis del puente / soltar hilo» de un **FC de seguridad** o un **límite de trabajo**, se **dibuja el croquis** a partir de los datos **verificados** de la PWA (`rcsSacar` → `croquisPuente`), no de lo que diga el modelo. (1) **Claude libre** ahora también parsea los bloques `[CROQUIS]` (antes no los pintaba). (2) Nuevo **resolvedor desde la pregunta**: detecta la intención (croquis/puente/soltar hilo) y el elemento/alarma (p. ej. «fc de extensión» → E-A8 6.1→6.2; «inclinación» → FC **y** límite) y dibuja el croquis aunque el modelo no lo emita. `agente-supervisor.js` (`croquisUsuario`/`croquisUsuarioHTML`, `libreConFuentes` parsea `[CROQUIS]`) |
| Agente: «simulación/movimiento/funcionamiento de X» saca la simulación de la guía, no un puente · v1428 | **Fallo corregido:** al pedir «saca el dibujo de la **simulación del brazo**» el agente sacaba un **puente/límite** (E-A3 7.1 giro traslación) porque la palabra «saca» disparaba la lógica de puentes. Ahora, cuando la pregunta pide **simulación, movimiento, funcionamiento, cómo funciona o secuencia** de un componente (y **no** puente/soltar hilo/sacar la PBB), el agente responde con la **misma simulación de la guía de campo** y **no** dibuja ningún puente: **brazo** (secuencia de P-A5, folio 86), **almena / giro de ruedas**, **recogedor 400 Hz**, **bordes de ruedas (T-B5/T-B6)**, **capota / dosel** e **hidráulica**. Reutiliza los módulos de la guía (`sim-brazo`, `sim-almena`, `manguera400`, `bordes-ruedas`/`bordes-sim`, `capota-sim`, `hidraulica`): las `.gsim[data-sim]` se auto-montan, el 400 Hz y la capota se montan a mano. El camino de **puente** (para sacar la PBB a zona segura) no cambia. `agente-sim-guia.js` (nuevo: `agEsSim`, `agSimGuiaHTML`, `agSimGuiaMonta`) y `agente-supervisor.js` (`ponSim`; `croquisUsuario` no saca puente si es simulación). **Backend (commiteado, PENDIENTE de desplegar):** `index.ts` no dispara los puentes cuando el mensaje pide simulación/movimiento/funcionamiento (`esSimMsg` = `RX_SIM` y no `RX_PTE`), y `sistema.ts` añade la regla en `SYSTEM` y `SYS_CONSULTA`. Se despliega junto con el arreglo de `rol='consulta'` con `supabase functions deploy agente-supervisor`. |
| «Nuevo chat» y «Claude libre» empiezan un chat en blanco · v1432 | Al pulsar **＋ Nuevo chat** (y al cambiar a **💬 Claude libre** o **🛡 Supervisor PBB**) el agente **borra de la pantalla el chat anterior** y empieza uno **nuevo en blanco** (sin hilo, sin contexto de OT). Además, un chat nuevo empezado a mano **ya no se re-referencia** al reabrir el agente: se mantiene en blanco hasta que se cargue el anterior desde el menú (**↺ Último chat**) o se abra una OT («Consultar al Agente» / «Seguir con el agente»). Antes, al reabrir, se volvía a cargar solo la OT/chat anterior. `agente-supervisor.js` (marca `nuevoManual`: la pone `＋ Nuevo chat`; el cambio de modo la hereda; la quitan «Último chat» y la apertura de OT; `launch.onclick` respeta la marca). |
| Simulaciones del agente a pantalla completa (zoom y arrastre) · v1429 | **Al tocar el dibujo** de una simulación o croquis en el chat del agente (las de la guía de campo —brazo, almena, 400 Hz, bordes, capota, hidráulica— y los croquis de la OT) se abre **a pantalla completa**: **pellizco** con dos dedos para ampliar (1×–8×) en el punto donde pellizcas, **arrastre** con un dedo para desplazarse, **doble toque** para acercar/alejar, rueda del ratón y **✕** (o Escape) para cerrar. Se muestra un **clon** del SVG (zoom vectorial nítido, sin tocar el widget vivo; las animaciones CSS siguen). `agente-sim-zoom.js` (nuevo: `agSimZoom`, visor `#agzCapa`, delegación de toque en `.agsimg`/`.agguia`, mismo motor de gestos que `visor-zoom.js`); aviso «🔍 Toca el dibujo para ampliar» en la tarjeta (`agente-sim-guia.js`). |
| Supervisor: avisa de la «medición de la ruta» que quedó abierta · v1415 | El supervisor en segundo plano (badge del ✦ AGENTE y franja «🛡 Supervisor» de la ficha) ahora **vigila la actuación «Medir la ruta»**: si se midió la ruta y la medición quedó **abierta** (sin cerrarla), avisa («Medición de la ruta abierta: N medidas · M en rojo») y ofrece **«Seguir midiendo»** (reabre la medición) o **«Cerrar medición»**. Si luego se añaden más medidas, el aviso vuelve a salir. `supervisor.js` (regla `medicion` + `supCierraMed`) |
| Supervisor: avisa de «diagnóstico del agente sin revisar» · v1416 | El supervisor en segundo plano vigila también el **diagnóstico del agente**: si el agente dejó un diagnóstico / primera actuación para la OT y el técnico **no lo ha revisado**, avisa («Diagnóstico del agente sin revisar (certeza X%)») y ofrece **«Ver diagnóstico»** (abre el agente en esa OT) o **«Marcar revisado»**. No sale mientras el agente aún está preguntando (diagnóstico no cerrado), y reaparece si el agente emite un diagnóstico nuevo posterior. `supervisor.js` (regla `agdiag` + `supMarcaAgRev`, marca `i.agRcRev`) |
| Supervisor: la caja de medición desaparece si el agente cierra/resuelve · v1417 | Ajuste de la regla `medicion`: si el agente ya ha **cerrado / resuelto** la OT (resolución finalizada `i.agRc.fin` o `i.resClaude`), el aviso de «medición de la ruta abierta» **desaparece** de la ficha, porque el caso ya está cerrado y la medición deja de estar pendiente. `supervisor.js` (regla `medicion`) |
| Ficha: la pastilla «📏 N medidas» desaparece si el agente cerró/resolvió · v1418 | Además del aviso del supervisor, la **pastilla de medición** de la propia tarjeta de la OT («📏 N medidas · M ✗») deja de mostrarse cuando el agente ya ha cerrado/resuelto la OT (`i.agRc.fin` o `i.resClaude`). Las medidas siguen guardadas en la OT (las ven la IA y el agente); solo se oculta la pastilla de la ficha. `seg-resumen.js` (`chips`) |
| Croquis general del PLC (botón en Planos) + variante 507 · v1419 | Nuevo botón **«Abrir croquis del PLC»** en **Planos y esquemas**. Abre a pantalla completa el **croquis de los 17 módulos del PLC** (armario E-A0…E-A10 + pupitre P-A1…P-A6): por módulo, un **bloque con sus pines** (borna + terminal **IN/OUT/UT/GND**, con los **UT remarcados**) y, canal a canal, **borna del PLC → borneros de paso (regletas -X) → componente de campo**, con hilos y folio. Selector de variante **General (rev. J)** / **PBB 507** (en la 507 se usa su cableado propio; lo no trazado cae a la rev. J, marcado `rev.J`). Se dibuja en vivo desde el netlist del propio app (`CABLEADO` / `CABLEADO507` / `COMP_PLANOS`), así que funciona sin red y siempre va sincronizado. También en PDF: `tools/plc-croquis`. `plc-croquis.js` (`plcCroquis`, `plcCroqModelo`, `plcCroqHTML`), botón en `index.html` (`vPlans`). Prueba: sección Croquis del PLC. |
| Croquis del PLC: leyenda con definición por color · v1420 | La leyenda del croquis pasa a **columna**: cada color es una tarjeta con, **arriba**, el **concepto/significado** y una **definición técnica y lógica** (DIN/DON/DIS/DOS/UT/GND — qué es y cómo actúa) y, **debajo**, el color (insignia del terminal, igual que en el croquis). `plc-croquis.js` (`LEG`, `leyenda()`, CSS `.pcqLeg`/`.pcqLegIt`). |
| Croquis del PLC: tocar un pin salta a su canal · v1421 | En el overlay del croquis, al **pulsar una entrada o salida** (el recuadro del pin) en el bloque del módulo, la vista **salta a la tarjeta de ese canal** en la lista de abajo y la **resalta** un momento. Cada pin lleva `data-jump="módulo|borna"` y cada tarjeta `data-row`; clic delegado en la capa → `plcCroqSalta` (scroll + `pcqHit`). Solo en la PWA (el PDF no es interactivo). `plc-croquis.js`. |
| Croquis del PLC: recorrido eléctrico con hilo por tramo y cierre al PLC · v1422 | En cada canal (tarjeta del overlay y fila del PDF) el camino se dibuja como **recorrido eléctrico**: desde el **PLC**, flechas largas con el **hilo de cada tramo encima** de la flecha, pasando por los borneros de paso (azul) y componentes/relés hasta el **componente de campo** (verde), y **cierre del circuito con flecha hasta el PLC** por el común/módulo de retorno. Se construye tramo a tramo desde los nodos `n[]` del netlist (cada `v` es el hilo del tramo; nodos `C`=común y `M`=módulo = retorno). En el PDF sustituye a las columnas de borneros/componente/hilos por una sola de «Recorrido eléctrico». `plc-croquis.js` (`fila` → `hops`, `flowHTML`, `nodoChip`, CSS `.pcqPath`/`.pcqSeg`/`.pcqArrow`/`.pcqWire`). |
| Croquis del PLC: número de cable en todos los tramos · v1423 | Faltaba el número en los tramos que van por **cable multipolar**: su identificación no está en `v[0].h` (hilo directo) sino en `v[0].d` (núcleo del mazo, p.ej. «13», «669 BK»). Ahora `hiloTramo(v)` lee `h` y, si no, `d` (quitando el color final) → se rotulan también los tramos entre borneros, componentes y campo. Quedan sin número solo los que el netlist no trae: el retorno al **común** (carril de 0 V, sin hilo propio) y algún tramo no numerado en el plano. `plc-croquis.js` (`hiloTramo`). |
| Croquis del PLC: PDF para imprimir (un módulo por A4) · v1424 | Versión del PDF pensada para imprimir y archivar: **un módulo por página A4** (apaisado), con portada+leyenda, cabecera por módulo (sección Armario/Pupitre) y **número de página** en el pie. Modo `print` de `plc-croquis.js` (`htmlPDF(v,{print:true})`: `page-break-before` por módulo, filas sin cortar). Generación: `tools/plc-croquis/gen_print.js` (HTML) + `gen_print.py` (Playwright → A4 apaisado con pie «página X / N»). Ficheros: `Croquis_PLC_rev_J_imprimir.pdf` (24 pág.) y `Croquis_PLC_507_imprimir.pdf` (23 pág.). El PDF continuo anterior se mantiene. |
| Acceso de consulta para técnico (rol `consulta`) · v1426 | Nuevo rol **`consulta`** para dar acceso de **solo consulta** a un técnico: entra directo a una pantalla «Consulta técnica» con **únicamente el Agente** (🛡 Supervisor PBB + 💬 Claude libre, con toda la base de la PWA y los planos). Se ocultan gestión de OT, importación, preventivo, planos/admin y los botones de cabecera; la navegación queda bloqueada. En el cliente: `rol=="consulta"` → `consulta=true`, `tecnico=false`; `render()` fuerza `view="consulta"`, clase `body.pbbconsulta` y oculta `#nav`/`#navtab`; `vConsulta()`. **Importante:** el Agente necesita **sesión real de Supabase** (la edge function exige usuario válido), así que para activarlo hay que crear el usuario del técnico con `perfiles.rol="consulta"` (paso en Supabase, pendiente del OK). El agente responde con Gemini y, de respaldo/al pulsarlo, Claude, con las claves del proyecto. |
| Modo consulta activable por `codigo` del perfil · v1427 | La edge function del agente solo admite `rol` admin/tecnico. Para no desplegar la función, el modo consulta también se activa con **`perfiles.codigo = "consulta"`** (independiente del rol): el cliente lee `rol,codigo` y pone `consulta=true` (y `tecnico=false`) si `rol=="consulta"` **o** `codigo=="consulta"`. Así un usuario con `rol="tecnico"` + `codigo="consulta"` pasa el filtro de la edge y en la interfaz ve **solo el Agente**. Cuando se despliegue la edge con `rol="consulta"` admitido (`supabase functions deploy agente-supervisor`, arreglo ya commiteado), se puede volver a `rol="consulta"` puro. `index.html` (`vConsulta`, mapeo de login). |
| Modo consulta: oculta Examen, Relevo, Etiquetas QR y Errores de la barra lateral · v1430 | Además de la navegación, en modo consulta se **ocultan** de la barra lateral derecha los botones **Examen**, **Relevo (parte de relevo)**, **Etiquetas QR** y **Errores**, para que el técnico de consulta no acceda a funciones de administración. Regla CSS en `index.html`: `body.pbbconsulta [onclick^="examen("], [onclick^="pbbRelevo("], [onclick^="pbbEtiquetasQR("], [onclick^="pbbErrores("]{display:none!important}`. El resto del modo consulta (solo el Agente) no cambia. |
| Croquis del PLC: PDF vertical compacto (varios módulos por A4) · v1425 | Variante **A4 vertical** que **agrupa varios módulos por página** (~12 pág. frente a 24). Modo `compact` de `plc-croquis.js` (`htmlPDF(v,{compact:true})`): oculta el bloque de pines, quita la columna E/S (el color del terminal ya la indica), reduce tipografía y flechas, y deja fluir los módulos con `page-break-inside:avoid` (los pequeños se agrupan; E-A1 llena su hoja). Se genera con `gen_print.js`/`gen_print.py` (Playwright, A4 vertical, pie «página X / N»). Ficheros `Croquis_PLC_rev_J_vertical.pdf` y `Croquis_PLC_507_vertical.pdf`. Las versiones apaisada (un módulo/pág) y continua se mantienen. |
| Examen: barrera de rotonda · hilo 645 · v1399 | Nueva avería de examen **N5-05** (Admin → Examen, nivel Experto): «294 Barrera de seguridad de rotonda con la rotonda LIBRE · hilo 645 (TEST del emisor R-B1) flojo en E-X70:3». La alarma engaña (tienta limpiar ópticas o buscar obstáculo); el fallo está en el circuito del **TEST del emisor** (E-A1 4.4/OUT16 → E-X70:3 → IT-X50:3 → R-B1), no en el haz. Enseña a **distinguir el TEST 645 (emisor) de la SEÑAL 646 (receptor → E-A10 3.1)** y que la 294 es barrera por señal al PLC (no contactores): **puentearla es eliminatorio**. `examen.js` (caso `N5-05`) |
| Examen: contactor E-K0 · v1349 | Nueva avería de examen **N5-04** (Admin → Examen, nivel Experto): «E-K0 no cierra · hilo 616 suelto de E-A6 3.1», para entender cómo la línea de seguridades manda el contactor principal del 400 V. Puentear la línea es **prueba eliminatoria**. El agente conoce la ficha **«Cómo funciona E-K0 / E-K0.1 y por qué no se puentea»** |
| Sin «Soltar hilo» falso · v1351 | En el Seguimiento, una OT de la **011 sin componente** (resolución de «cable suelto») ya **no muestra el botón rojo «✂️ Soltar hilo · anotar»**: ese botón es para la acción de soltar un hilo a propósito, no para la avería de un cable suelto. El botón sigue saliendo cuando la actuación de verdad es soltar un hilo (p. ej. límite de giro de traslación) |
| Guía de campo más acotada · v1352 | Las cajas de **sistemas auxiliares independientes** (Cámaras RCS, Iluminación/Señalización, Climatización/Caldeo, Megafonía/Interfonía, Enchufes) **solo aparecen si la OT menciona ese sistema**. Así una avería de seguridades, traslación o hidráulica ya no abre la caja de Cámaras RCS ni datos de sistemas que no intervienen |
| Procedimiento de comunicaciones · v1353 | En **Planos y documentación** se añade el documento **«Flujo de comunicación de incidencias (TKE-AENA)»**: el circuito de aviso y cierre de OT (detección → Coordinación de Pasarelas → CGA/SGC → Mantenimiento TKE → cierre) y el protocolo de caída de la sala RCS. Es un procedimiento **organizativo**: no cambia el diagnóstico técnico ni las decisiones del agente, y **no se indexa al RAG** del agente (el admin decidiría indexarlo si alguna vez quisiera) |
| Descripción junto al código del bornero · v1354 | En el **bornero numerado** (ficha de borneros, al tocar un bornero en un croquis o en 📏 Medir la ruta), cada **chip de código de componente** (CP-S5, CP-H1…) lleva **al lado, en pequeño, la descripción del componente** (CP-S5 → «Seta pupitre», CP-H1 → «Piloto estado»). El chip sigue abriendo la ficha del componente |
| Código del manual RCS antes del índice · v1355 | En la guía de campo, el recuadro **«📘 Código del manual RCS»** pasa a la **cabecera de la guía**, justo **antes del «Índice de la guía»** (antes salía después, bajo el índice). Así se lee primero el código y luego el índice de apartados |
| Índice numerado, Seguridad la 1 y LMRA · v1356 | **Tres cosas:** (1) el **«Índice de la guía»** queda **separado** de las cajas con una línea, dentro de la cabecera; (2) **cada caja de campo lleva su número del índice** en un círculo en la **esquina superior izquierda** (azul; naranja en la «Actuación prioritaria», gris en «Estado operativo»), sin mover el texto, para localizarla desde el índice; (3) **«⚠️ Seguridad antes de intervenir» es siempre la nº 1**, y dentro estrena un **🦺 LMRA (Evaluación de Riesgos del Último Minuto)**: puntos de chequeo del entorno que el técnico marca antes de tocar nada. Montaje previo, a perfeccionar |
| Planos sin error con almacenamiento vacío · v1372 | Al abrir **Planos**, si el almacenamiento devuelve una lista nula (sin planos aún), la app ya **no lanza un error** de JavaScript (`allPdf` protege el caso `data` nula). |
| Avisos push de preventivos de T4S (5 min antes) · backend · 22/12/2026 | Nueva **edge function `push-preventivos`** (Supabase) con su **cron cada minuto**. Envía una **notificación push** a los móviles suscritos **5 minutos antes del inicio y 5 minutos antes del final** de cada preventivo de las **posiciones de T4S** (suena/vibra aunque la PWA esté cerrada, iPhone con la app en la pantalla de inicio). **De momento solo T4S** (filtro: `T`+dígito→T123, `3x`→T4, el resto→T4S). Reutiliza la infraestructura push que ya existía: claves VAPID en `push_config`, suscripciones en `push_subs` (las mismas de los avisos de llegada), dedupe en `push_avisos` (clave `prev-<id>-ini` / `prev-<id>-fin`). El service worker (`sw.js`) ya pintaba la notificación. El aviso muestra la **posición** (en el título) y, en el cuerpo, la **hora de inicio y la hora de finalización** del preventivo (p. ej. «PBB 562 · Empieza en 5 min (17:00) · Termina 20:00 · Mensual»). **Sin cambio de cliente** (no sube `__APPV`): quien ya tenga los avisos push activados recibirá también los de preventivos. Horas en hora local de Madrid. Para probarlo: `POST` a la función con `{"prueba":true,"endpoint":"<endpoint del móvil>"}` — usa el preventivo T4S de hoy como ejemplo real. |
| ✕ para borrar fotos de DETALLES DE CAMPO · v1394 | Cada foto de **DETALLES DE CAMPO** (fotos de campo del componente) vuelve a llevar una **✕ roja** en la esquina (solo administrador), sin tener que entrar en «✏️ Editar ficha». Al tocarla, la foto se marca como quitada y aparece la barra «🗑 N fotos quitadas · ↩️ Deshacer · 💾 Guardar»; solo al **Guardar** se borra de la ficha en Supabase para todos los técnicos. Se reutiliza el mecanismo v581 (`compFichaX`); en la v582 se había dejado solo dentro del editor. Fichero: `componentes.js` (botón `.cfx`/`data-fi` en cada `.cmpfo`). Se revierte la X que la v1393 había puesto en las fotos de la *ficha técnica* (se prefiere esta, en DETALLES DE CAMPO). |
| Caja Seguimiento sin título y caja + sin icono · v1392 | En la caja **Seguimiento** se **oculta el título** «Seguimiento»: queda solo el icono de llaves + reloj a la izquierda y el banner luminoso centrado a su lado. La caja **+ (SOS)** del panel **vuelve a mostrar el «+»** (se quita el icono `ico-sos.png`); el botón compacto y el fab flotante siguen con el «+». Ficheros: `seg-rotulo.js`, `panel-mas.js`. |
| Panel de control: 6 cajas iguales, Preventivo y iconos · v1390 | El Panel queda con **6 cajas iguales**: 3 contadores (OT abiertas · cerradas · espera) y una fila de botones **Seguimiento · Preventivo · SOS**. La caja **central inferior es «Preventivo»** (`go('mant')`), que **sale del sidebar derecho** y vuelve al Panel. El botón **+ (SOS)** del Panel (la caja `sosk`) pasa a mostrar el **icono de llave + engranaje** (`ico-sos.png`); el botón **+** flotante (fab) se mantiene como estaba. Caja **Seguimiento**: título «Seguimiento» con el **mismo estilo que las demás** (antes salía en verde porque la regla de la estrella coloreaba el título), **sin varita**, con el **icono de llaves + reloj** (`ico-seg.png`) a la izquierda y el **banner luminoso debajo del título**, ajustado desde el icono. Ficheros: `panel9.js`, `ia-flotante.js`, `panel-mas.js`, `seg-rotulo.js`, `nav-derecha.js`, `index.html` + `ico-sos.png`, `ico-seg.png`. |
| Plan de timbrado en campo · camino al 99 % real · v1388 | Nueva pantalla **Check → 🔧 Plan de timbrado** (`red-timbrado.js` + `timbrado-vista.js`). Reúne en **una sola lista priorizada** todas las comprobaciones de campo para pasar el netlist de «según esquema rev. J» a «confirmado»: (1) las **29 cadenas de la línea de seguridades** con sus pasos de medida (bornero:borna · condición · valor esperado); (2) las **22 RC pendientes** repartidas por zona —**no se obvian**: son justo los puntos dudosos del esquema, entran como comprobaciones prioritarias; (3) **chequeos de potencia, motores y servicio** (400 V en E-X72, cierre de E-K0/E-K0.1, bornes de cada motor, enchufes…). Grupos por prioridad: **1 Seguridades · 2 Maniobra/válvulas/pupitre · 3 Potencia · 4 Motores · 5 Servicio · 6 Rótulos**. Cada ítem se marca **✅ confirmado / ⚠️ discrepancia / ↺ pendiente** (se guarda en el móvil) y la barra muestra el **% de timbrado real**. Arranca con las cadenas ya validadas en campo como confirmadas. El agente recibe el estado del timbrado (`pbbTimbradoCtx`). |
| Servicio soldado · netlist de potencia completo (folios 16, 19, 23, 25, 90) · v1387 | Se añaden los circuitos auxiliares de 230 V (`red-servicio.js`): iluminación de túnel y escalera (E-Q10 → E-K10/E-K18 → E-X51/IT-X51 → luminarias SS-E1/IT-E1…), enchufes (E-Q12 → diferencial **E-Q13** → tomas de túnel, armario, pupitre, elevación y línea telefónica), cámara de vídeo (E-Q15.1 → E-Q14 → E-K14 → toma P-X3), foco Cotelo (dimmer DALI **P-U3** → C-COT1) y la 2ª barra de tierras **E-X91** (de E-X90). Con esto el grafo recorre **toda la máquina**: fuente, acometida, distribución, variadores, motores, seguridades, setas, pupitre y servicio. Grafo: 65 folios, 768 nodos. Queda el **timbrado en campo** para pasar de «según esquema» a «confirmado». |
| Pupitre y lazo de setas soldados (folios 38, 43) · v1386 | Se añade el pupitre (`red-pupitre.js`): folio **38** (el 24 V del pupitre, P-Q30.0 → cabecera del PLC P-Q30.1 y E/S P-Q30.2, colgado de la fuente) y folio **43** «Paradas de emergencia», el **lazo de setas en serie**: seta pupitre **CP-S5** → seta izquierda de elevación **H-S3** → seta derecha **H-S4** → bornero **E-X61** (que entra al módulo de seguridad **E-A8**). Ahora el diagnóstico tiene el lazo completo: si se pulsa una seta o se rompe un hilo del lazo, E-A8 cae y abren E-K0/E-K0.1 → se corta la potencia (una de las causas más típicas de «máquina parada»). La botonera y los selectores del pupitre ya estaban en el netlist (folios 71/72/80). Grafo: 60 folios, 751 nodos. |
| Motores soldados al grafo (folios 26, 27, 32-35) · v1385 | Se transcriben las **cargas finales** (`red-motores.js`): traslación (variadores E-U1/E-U2 → motores **T-M1/T-M2**), capota/dosel (E-Q4/E-Q4.1 → **C-M4/C-M4.1**), portón enrollable (E-Q8 → **C-M6**), suelo basculante (P-Q7 → **C-M5**), bomba hidráulica (E-Q3 → E-K3 → **H-M1**) y motores de cabina (E-Q40 → P-X52 → P-Q6/P-Q5 → giro cabina **C-M1** y brazo autonivelador **C-M2**). Ahora **cada motor es trazable desde la acometida**: p. ej. CBTH → E-S0 → E-K0 → … → E-U1 → T-M1, o CBTH → E-K3 → H-M1. El diagnóstico recorre toda la cadena de un movimiento, del enchufe al motor, pasando por sus contactores de seguridad. Grafo: 58 folios, 748 nodos. |
| Distribución y tierras soldadas (folios 14, 15, 18) · v1384 | Se completan tres folios más en `red-potencia.js`: folio **14** «Distriblock E-X72» (E-X72 reparte a **E-Q40** motores cabina, **E-Q1** variadores y **E-Q3** bomba hidráulica), folio **15** «Barra de tierras E-X90» (punto estrella de PE: E-X90 → PE de variadores E-U1/E-U2, E-X91, enchufes, protector) y folio **18** «Alimentación monofásica» (E-X60 → magnetotérmico **E-Q150** → automáticos E-Q10 y, por el **contactor de seguridad secundario E-K0.1**, → motores de cabina E-Q4). Lo importante: ahora **los dos contactores de seguridad gobiernan potencia** — E-K0 el distriblock 400 V y **E-K0.1 la monofásica/motores de cabina** —, así que el diagnóstico ya sabe que un fallo de seguridad corta también esas cargas. Grafo: 52 folios, 732 nodos. |
| Potencia 400 V soldada al grafo (folios 9, 13, 31) · v1383 | Se transcriben los tres folios de la **espina de potencia** (`red-potencia.js`): folio **9** «Alimentación pasarela desde CBTH» (acometida 400 V 3F: CBTH → filtro Z0 → CBTH-X11 → interruptor general **E-S0**; y SAI 220 V: CBTH-X12 → **E-S0.1 / E-X66**, que ya estaban → **suelda con la fuente**), folio **13** «Distribuidor de tensión 1» (E-S0 → polos de potencia del contactor de seguridad **E-K0** → distriblock **E-X72**) y folio **31** «Alimentación variadores» (E-X72 → guardamotor E-Q1 → contactor **E-K1** → variadores E-U1/E-U2). Como E-K0 y E-K1 ya estaban en el grafo, ahora hay **camino eléctrico completo CBTH → E-S0 → E-K0 → E-X72 → E-K1 → variador**. El diagnóstico ya razona que **si E-K0 no cierra, no hay potencia** aguas abajo. «Según esquema rev. J» hasta timbrar. |
| El grafo llega al agente Y a la IA · v1382 | Ahora la **resolución de la IA** (caja IA, `res-claude`) también recibe el contexto del grafo (`pbbRedCtx`), no solo el agente. Y `pbbRedCtx` añade la **alimentación 24 V aguas arriba tomada del grafo** (E-X68:6 ← … ← fuente E-V3), que **incluye los folios ya soldados y crece sola** al transcribir más. Así cada folio nuevo que se suelda cuenta en el diagnóstico del agente y de la IA, sin tocar más código: es la vía al 99 %. |
| Vistas Grafo/Red legibles en tema claro · v1381 | En las vistas **🔌 Grafo eléctrico** y **🛡️ Red seguridades** los chips de fondo oscuro (nodos, aristas, folios, cadenas…) tenían el texto en oscuro y no se veían con el tema claro. Ahora esas vistas van en **fondo oscuro fijo** (están diseñadas así) con el **texto en claro**, y el buscador queda legible. |
| Indicador de ubicación centrado · v1380 | El botón/indicador de ubicación (**📍 Activar ubicación** / «En PBB X» / «Fuera de pasarela») pasa de la esquina inferior izquierda a estar **centrado horizontalmente** en la pantalla (misma altura inferior). |
| Botón «Grafo eléctrico» a prueba de fallos + purga de caché · v1379 | Los botones del Check (**🔌 Grafo eléctrico** y **🛡️ Red seguridades**) se crean **siempre** y comprueban al pulsar (antes se omitían si el módulo aún no había cargado, y no aparecían). Se **fuerza la purga de caché** (nuevo nombre de caché en `sw.js`) y se sube el `?v` de los scripts para que los móviles bajen la versión nueva. |
| Fuente soldada al grafo (folios 36-37) · v1378 | Se transcriben los folios **36-37 «Alimentación 24VDC E»**: el reparto **E-Q30.3 → E-X68:1** (hilo 189, común +24 V) y **E-Q30.4 → E-X68:6** (hilo 613, seguridades → E-A5). Como E-X68:1 y E-X68:6 ya estaban en el grafo, la **isla de la fuente queda soldada** al resto: ahora hay camino eléctrico **E-V3 → … → E-X68:1 → E-K0** (la fuente llega a la línea de seguridades). |
| Pantalla de revisión del grafo eléctrico · v1377 | Nueva vista (Check → **🔌 Grafo eléctrico**) para revisar en el móvil lo que antes era interno: **resumen** (nodos/niveles), **cobertura de folios** (verde = ya en el grafo, rojo = por transcribir; con el folio 29 ya en verde), **explorador de nodo** (busca E-V3, E-K0, un bornero… y ve sus vecinos con hilo y folio) y **camino** eléctrico entre dos nodos (bidireccional y multipágina). |
| Empieza la digitalización de planos al grafo · fuente de 24 V · v1376 | Se arranca a **llevar al grafo los planos que faltaban** (CABLEADO solo cubría los folios 52–88, las E/S del PLC). Primer folio transcrito: **folio 29 «Fuente de alimentación 24 VDC»** (E-V3 → magnetotérmicos E-Q22/E-Q30 → +24 V/0 V), el **origen** del que depende toda la línea de seguridades. Mecanismo `RED_EXTRA`: cada folio nuevo se añade como aristas con su hilo y folio y se fusiona en el grafo. Es «según esquema» hasta timbrar en campo. |
| Grafo semántico (niveles y recorrido) + arquitectura en la guía · v1375 | El grafo pasa a ser **semántico**: cada nodo tiene **nivel físico / funcional / lógico**, y el recorrido es **bidireccional y multipágina** (salta de folio a folio por las bornas compartidas, `pbbGrafoCamino`). Se documenta toda la **arquitectura funcional** en la guía (Parte **D4**: capas de la PWA, netlist enriquecido, indexación de planos, simulador de tensiones, grafo semántico y motor de propagación) y el **estado del desarrollo** (Parte **D5**). |
| Grafo eléctrico unificado + motor que localiza el corte · v1374 | Se **enlazan todos los borneros y componentes** del netlist (CABLEADO) en **un solo grafo** (entradas del PLC, bornas y componentes como nodos; hilos como aristas). Nuevo **motor de propagación**: en la vista Red, cada cadena tiene **🔎 Localizar el corte con medidas**; marcas 24 V / 0 V en los puntos que mides y el motor **señala el tramo roto** (entre el último 24 V y el primer 0 V) y **propone la siguiente medida** (bisección), con nivel de confianza. Cobertura honesta: el grafo cubre las cadenas de E/S del PLC; para el 99% de toda la máquina faltan por incorporar al netlist los circuitos de servicio y la potencia. |
| Red de seguridades · seguimiento y apoyo al agente (prototipo) · v1373 | Primer paso del **simulador eléctrico ejecutable**: desde el **Check** (botón **🛡️ Red seguridades**, abajo a la izquierda) se abre el **seguimiento de la línea de seguridades**. Cada cadena (línea general, alimentación, bordes/bumpers, finales de carrera, antiatrapamientos, setas, portón, zapata) se recorre **nodo a nodo** con la **medida que la confirma** (punto, 24 V vs 0 V, valor esperado). **v1398:** en los **borneros intermedios** el punto a medir lleva su **nº de borna** (p. ej. `H-X51:11`), para localizarla directamente en campo y una **marca de confianza**: validado en campo / en revisión / según esquema. El **agente** recibe esa secuencia de confirmación para las alarmas de la línea de seguridades. Es ayuda, **no sustituye el timbrado en campo**. |
| Navidad festivo en el preventivo · v1372 | El **25 de diciembre de 2026 (Navidad)** sale en el calendario de Mantenimiento preventivo como **FESTIVO · No se hacen revisiones**: no se puede programar nada ese día y la importación se lo salta (igual que Reyes). |
| OT nueva: chat reseteado y sin vibración en la consulta · v1371 | **Dos cosas en el chat del agente.** (1) Al abrir el agente **manda la OT abierta ahora**: si es otra distinta de la del chat en pantalla, se **resetea el chat anterior** y el agente **analiza la OT nueva** (antes seguía mostrando el chat de la OT anterior). Sin ninguna OT abierta, se conserva el chat en curso. (2) Durante la **consulta del motor IA**, la **barra de progreso** ya no mueve la pantalla: el contador de segundos y el texto que fluye se actualizan sin reconstruir el bloque y la caja de texto tiene **alto fijo**. |
| Apartados del chat del agente a un toque · v1370 | En el **chat del agente**, las cabeceras de los **apartados plegables** (y «📎 Fuentes») se abrían **al segundo toque** en el iPhone: son `<summary>` en flex, y iOS Safari tiene un fallo conocido por el que no alternan al primer toque. Ahora un **solo toque** abre o cierra el apartado; tocar el cuerpo no lo cierra. |
| Barra lateral sin esperas en el táctil · v1369 | Arrastrar el dedo por la **barra lateral** sigue marcando el botón bajo el dedo y lo pulsa al soltar, igual que antes. Lo que cambia es que **toda la app deja de esperar a la barra** en cada toque y en cada desplazamiento (cajas, chat del agente, pantallas), porque la barra ya no tiene escuchas táctiles activas cuando no la arrastras. |
| Abrir cajas más ágil · v1368 | Al pulsar una caja de la guía se ejecutaba, **en el mismo toque y de forma síncrona**, el repintado de todos los iconos (`iconos.js`) y el reajuste del texto con `getComputedStyle` (`texto.js`), lo que forzaba cálculos de pantalla antes de abrirse la caja y daba sensación de retardo. Ahora la caja **abre al instante** y esos retoques se hacen **justo después, fuera del toque** (el reajuste de texto ya lo hacía su propio observador; el de iconos pasa a diferido) |
| Táctil del chat del agente · v1367 | El retardo al pulsar en el chat del agente era el de **doble toque**: el arreglo anterior (`touch-action`) solo cubría la guía (`#app`) y el chat del agente va aparte. Ahora el **panel del agente y sus tarjetas** responden al instante, y el registro sigue desplazándose. Además, con el **chat abierto**, los vigilantes de fondo que trabajan sobre la guía oculta (resumen de seguridad y numeración ya estaban; ahora también el supervisor del maletín, el LMRA y el vigilante de recálculo) **se pausan**, para liberar el hilo y que el dedo responda mejor |
| Menos parpadeo aún y mejor táctil · v1365 | Afinado de lo anterior. La causa de fondo: la **barra de progreso** de la resolución IA se repintaba **en cada trozo recibido** (muchas veces por segundo) y, como muchos módulos vigilan toda la página, cada repintado los disparaba y recolocaban cajas. Ahora la barra se refresca **como mucho ~2 veces por segundo** y solo si cambia algo. Además, los módulos que **mueven o repintan cajas** (orden de la guía, 🔑 bypass, mostrar/ocultar apartados, resumen de seguridad) **se congelan mientras cualquier motor de IA o el agente trabaja**. Y se añade respuesta táctil inmediata (`touch-action`) a las cajas y botones de la guía |
| Sin parpadeos mientras la IA trabaja · v1364 | Mientras un **motor de IA o el agente están trabajando** (resolución, recálculo o chat del agente), o con el **panel del agente abierto**, la guía **deja de recomponerse**: no se recolocan las cajas ni los botones, así no se aprecian saltos ni parpadeos. Al terminar, se recoloca una sola vez. Además, al no recomponer con el chat del agente abierto, el **táctil responde mejor** (menos trabajo en pantalla al pulsar cajas y botones) |
| Una foto de la Magelis/alarmas relanza el recálculo · v1363 | El supervisor ahora también se fija en las **fotos de la Magelis / alarmas** de la OT (`fotoMagT` / `fotosMag`): al añadir una, **relanza solo el recálculo de la Resolución IA**. Las **fotos de componentes** (otra tabla) **no** lo disparan |
| Geofencing de las PBB (fase 1) · v1362 | La app detecta **con la app abierta** en qué pasarela estás, a partir de las coordenadas GPS que el admin fija en campo. Hace: (1) **avisa y sugiere** la PBB al entrar en su radio (indicador en la cabecera, centrado bajo el título «Passenger Boarding Bridges»; tócalo para abrir la ficha); (2) **registra entrada/salida** (tiempos, tabla `pbb_presencia`); (3) **exige presencia** para cerrar la OT —si estás lejos y sin QR reciente, pide confirmación (aviso, no bloqueo)—; (4) **avisa si sales** del radio con una OT abierta. Histéresis (por defecto, v1366): entras a ≤ 10 m, sales a ≥ 20 m (ajustable por pasarela al fijarla). El **QR de la posición** también vale como presencia. **Importante:** iOS no permite geofencing en segundo plano; funciona con la app a la vista. **Admin → «Ubicación GPS»**: ponte en la pasarela y pulsa «Fijar con mi GPS». Pendiente: enganchar la subida de fotos de componentes |
| Supervisor activo · recálculo IA automático al cambiar la OT · v1361 | El agente supervisor **vigila la OT en curso** y, en cuanto cambia algo de la ficha —descripción, definición, comentario, **observaciones de campo**, actuación, el **elemento elegido en «estado de alarmas»**, las alarmas o las medidas—, **relanza solo el recálculo de la Resolución IA** sin que el técnico pulse nada. Con rebote (espera a que se deje de tocar), sin pisar una consulta en marcha ni mientras se escribe, con un tope por OT (si se supera, queda el botón «Actualizar resolución»); e ignora lo que escribe la propia IA (la «RESOLUCIÓN» y las líneas «Agente:») para no entrar en bucle. Al actualizarse la resolución, el agente del recálculo la revisa solo |
| Seguridad la 1 con OT, número en blanco y LMRA solo con OT · v1360 | **Tres ajustes:** (1) al **asignar una OT** la numeración ya no baila: el aviso «Guía al 90 %» se pega a la cabecera **antes** del 🔑 bypass y Seguridad va tras el aviso, así **Seguridad es siempre la nº 1** (antes, si el bypass quedaba delante del aviso, salía la 2). (2) El **número del círculo azul** de cada caja se fuerza a **blanco** (el tema lo oscurecía y casi no se veía). (3) **Sin OT asignada** (guía completa), la caja de Seguridad **no muestra el LMRA** (no hay intervención que valorar) |
| Números visibles y Seguridad la 1 de verdad · v1359 | **Dos arreglos:** (1) los números **ya se ven en todas las cajas**: antes se dibujaban con el `::before` de la caja, pero el tema usa ese mismo `::before` como veladura de `.card` y lo tapaba en casi todas; ahora el número es un **elemento real** en la esquina, que no se puede tapar. (2) **«Seguridad antes de intervenir» queda realmente la nº 1**: el recuadro **🔑 bypass** (`rescate-bypass.js`) y el aviso «Guía al 90 %» se peleaban por el primer sitio con el orden de la guía y Seguridad bailaba entre el 1 y el 2; ahora el bypass se ancla **detrás de Seguridad**, así coinciden los dos módulos y no hay parpadeo |
| Guía de campo estable (sin parpadeo) · v1358 | La guía dejaba de verse estable: los números de las cajas salían «cuando querían», faltaban algunos y los textos parpadeaban al recomponerse. Ahora hay **un solo recomponedor** (ordenar + numerar): tras cada render se ordena y numera **antes de pintar** (los números salen a la primera y todas las cajas quedan numeradas) y los cambios de otros módulos se **juntan con un rebote**, de modo que cada repintado muestra un estado estable y **no se aprecian los saltos** mientras las cajas se recomponen. «Seguridad antes de intervenir» sigue siendo siempre la nº 1 |
| Cajas ordenadas, LMRA por tipo y STOP · v1357 | **Mejoras sobre el LMRA y el índice:** (1) las cajas de la guía salen **ordenadas de forma ascendente** (el número de la esquina coincide con el orden en pantalla) y **«Seguridad antes de intervenir» siempre la primera**, aunque haya puente o línea de seguridad; (2) los puntos del LMRA se **adaptan al tipo de avería** (en PAS sale «Pasarela y rotonda»; en 400 Hz, «Convertidor 400 Hz»; en climatización, «Climatización / PCA»); (3) cada punto tiene **dos checks: Sí / No**; si se marca **NO** en alguno, salta una **ventana STOP parpadeante** con dos opciones: **parar el trabajo** (marca «trabajo detenido» en el LMRA) o **continuar bajo responsabilidad** |
| Agente y Resolución IA neutros · v1350 | El **agente supervisor** y la **Resolución IA** redactan el diagnóstico, las actuaciones y el chat **solo para la OT en curso**: ya **no nombran otras pasarelas ni OT anteriores** («validado en la PBB 586», «caso de la OT …»). Siguen aprendiendo de todo lo que se registra en la PWA (causas reales, resoluciones, actuaciones finales) para diagnosticar mejor, pero sin citar de dónde viene. Solo comparan con otra avería si el técnico lo pide |
| Alarma Magelis sin teclado · v1313 | En la **Actuación (SOS)**, al escribir la posición (3 cifras o Intro) se pasa a **2 · Alarma Magelis** con la **lista desplegada y sin teclado**: la caja sube arriba con su título y se elige la alarma tocándola. Para escribir el número o el texto en el buscador, **tocar otra vez la caja** con la lista abierta y sale el teclado. Igual desde el enlace «alarma» de la OT |
| Síntoma en campo opcional · v1315 | En la **Actuación (SOS)** el **Síntoma en campo** es un **complemento** para el análisis, no obligatorio: el rótulo pone «(opcional)». Al elegir la alarma ya **no salta el cursor al síntoma**. Con posición y alarma basta para **✅ ACEPTAR Y ANALIZAR**, que parpadea en cuanto hay una alarma aceptada (antes solo con síntoma escrito). En la caja «📋 Datos de la OT» el síntoma vacío sale como información, no como fallo. La descripción de la OT, si no hay síntoma, es la alarma |
| Agente sin «non-2xx» · v1316 | Si la revisión del agente con **Gemini** falla, la PWA **reintenta sola una vez** antes de avisar. Si vuelve a fallar, el aviso dice el **motivo real** (p. ej. «gemini-…: respuesta vacía», «tiempo agotado») en vez de «Edge Function returned a non-2xx status code», y siguen los botones **🧠 Seguir con Claude** / **Esperar y reintentar con Gemini**. En el servidor (`agente-datos`) Gemini tiene más margen de respuesta (antes se cortaba y fallaban los 3 modelos) |
| Botón IA oculto en el Panel · v1317 (v1318: también la pestaña AGENTE) | En el **Panel de control** (Inicio) no aparecen el **botón flotante IA** (ni logos, ni contador, ni «OT …») ni la pestaña **✦ AGENTE** con su globo 💬. Los dos se activan al entrar en **Seguimiento** y siguen en el resto de pantallas |
| Registro de errores · v1319 (Fase 1a) | Lo que falla en el móvil de cada técnico se guarda solo: errores de la app, funciones del servidor que responden con error (como el «non-2xx» del agente) y avisos tipo «error / no se pudo». Cada fallo lleva **versión, pantalla y OT**. Sin cobertura se guardan en el móvil y se envían al volver la red. El **administrador** los ve en el menú lateral → **🐞 Errores**: lista de los últimos 150, cada uno se despliega con el detalle técnico; **✓ Revisado** y **Borrar revisados**. El técnico no ve nada distinto |
| Pruebas automáticas · v1320 (Fase 1b) | Cada cambio de la PWA pasa antes por **27 pruebas** en un iPhone simulado (arranque, Panel, Seguimiento, SOS, Resolución IA, botón IA, preventivo, errores). En GitHub se pasan solas en cada subida. Ya han encontrado un fallo: **arrastrar el botón IA en Seguimiento** podía no moverlo y devolver al Panel (el toque final caía en el fondo). Corregido en v1320 |
| 🔌 Puentes activos · v1321 (Fase 2) | Registro de los **puentes provisionales e hilos soltados que se dejan puestos** en campo. **Anotar:** en Seguimiento, la pastilla **«🔌 Puente · anotar»** de la ficha (sale cuando la guía de campo propone puente) abre la hoja de puentes de la OT: un toque en la propuesta de la guía (p. ej. «F.C. extensión túneles · E-A8 6.1 → 6.2») o escribirlo a mano, elegir **Puente** o **Hilo soltado** y **Anotar puesto ahora**. Queda con hora y técnico, y se apunta en Observaciones. La pastilla pasa a roja **«🔌 N puesto(s)»**. **Panel de control:** mientras quede alguno, franja roja **«🔌 N puentes puestos · PBB …»**; tocándola, el tablero con todos (en rojo los de más de 4 h) y **✓ Retirado** en cada uno. **Aviso** cada hora si alguno lleva más de 4 h. **Cierre:** la OT **no se cierra** con un puente anotado sin retirar; al retirar el último se marca solo «Puentes retirados» |
| 🧭 Diagnóstico único · v1322 (Fase 3) | **Los planos mandan sobre la IA.** En la hoja **Resolución IA**, encima de los datos de la ficha, sale la tarjeta **🧭 Diagnóstico** con la cadena de la OT y su fuente: **1 · Alarma** (datos) → **2 · Señal del PLC** de esa alarma según el esquema (módulo, bornas, elemento) → **3 · Puente o hilo** que propone la guía de campo, y un % de certeza. Si la IA o el agente proponen un puente o un elemento **fuera de esas señales** (p. ej. borde de ruedas T-B5 en una alarma de F.C. extensión), sale el aviso amarillo **«⚠ La IA propone fuera de los planos»** con la frase de la IA. Además, los datos que se envían a la IA y al agente **empiezan por «PLANOS (MANDAN SOBRE LA IA)»** con esas señales y la regla de no salirse de ellas |
| 🎯 Causa real · v1323 (Fase 4) | **La app aprende de las OT cerradas.** En la hoja de **Cierre OT**, antes de «Comprobado antes de cerrar», sale **🎯 CAUSA REAL**: **dónde** (los elementos de la señal del plano de su alarma, p. ej. «ET-S1 · E-A8 6.1», u «Otro») y **qué** (Elemento cambiado · Hilo / borna floja o cortada · Ajuste / reglaje · Suciedad / agua / golpe · Rearme sin causa encontrada · Operación (no avería) · Otro), más una nota opcional. Se guarda con las alarmas de la OT. Si no se marca, el supervisor de cierre **avisa** (no bloquea). Con eso, la tarjeta **🧭 Diagnóstico** de las siguientes OT con la misma alarma añade **4 · Otras veces fue: ET-S1 · Elemento cambiado ×2 (1 en esta PBB)**, y la IA y el agente reciben ese **historial confirmado** para empezar por lo más repetido |
| 📴 Sin cobertura · v1324 (Fase 5, 1ª parte) | Se puede trabajar las OT **sin red** (túnel, foso, plataforma): cada cambio se guarda también **en el móvil**. Sin red sale arriba la pastilla **«📴 Sin cobertura · N cambios pendientes»** y ya no sale «Sin permiso o error al guardar». Al volver la red se envían solos (**«⟳ Enviando…»** y **«✓ Todo enviado»**). Si el servidor no acepta un cambio, la pastilla queda en **«⚠ N cambios sin enviar · se reintenta»** y se reintenta cada vez más espaciado. Si se abre la PWA sin red, salen las OT guardadas en el móvil. **Antes**, al volver la red, el refresco automático podía **borrar** lo hecho sin cobertura: ahora lo del móvil manda y se envía. Si dos técnicos cambian la misma OT a la vez, queda el último que envía |
| 📥 Planos sin cobertura · v1325 (Fase 5, 2ª parte) | Los **planos** se guardan en el móvil para abrirlos sin red. Cada plano que se abre con red queda guardado solo. En **Planos y esquemas** sale la caja **«📥 Planos en el móvil: N de M»** con **Guardar todos** (con barra de progreso; conviene hacerlo con wifi) y **Borrar del móvil**. Sin red, la lista y los planos salen de lo guardado en cualquier sitio de la app que abra un plano (visor, guía de campo, cotejo). La guía de campo y los croquis ya funcionaban sin red |
| 📊 Historial por PBB · v1326 (Fase 6.1) | La pastilla **«🔁 Nª en 30 días»** de la ficha en Seguimiento (antes no hacía nada) abre **📊 Historial · PBB nnn**: OT en 30 / 90 días y en total, **días medios entre averías**, **resolución media** (inicio → cierre), causas confirmadas, **alarmas que más se repiten** (por código de la Magelis), **🎯 causas reales confirmadas** y **últimas OT** con su duración y causa. Con 3 o más OT en 30 días sale en rojo «La causa de fondo no está resuelta». Abajo, **Ver todas las PBB**: ranking de 90 días (en rojo las de 3+ en 30 días); el admin también lo tiene en el menú lateral → **Reincidencias**. **Ahora cuentan también las OT archivadas** en el cambio de turno y las que tienen **la misma alarma** aunque la descripción sea distinta |
| 📋 Parte de relevo · v1327 (Fase 6.2) | En **Seguimiento**, debajo de Filtros, botón **📋 Parte de relevo** (el admin también en el menú lateral → **Relevo**). Resume lo que tiene que saber el turno que entra, de las últimas **8 / 12 / 24 h**: **puentes puestos** (lo primero), **OT abiertas** con su alarma, si están en espera, sus puentes y el **siguiente paso** que dejó el agente, **OT cerradas** en el periodo con su duración y **🎯 causa real**, y **reincidencias** (PBB con 3+ OT en 30 días). Caja de **notas** para el turno siguiente (se recuerda en el móvil). **📤 Compartir** abre la hoja de compartir del iPhone (WhatsApp, correo…); **📋 Copiar** lo deja en el portapapeles; **📄 PDF** genera el parte en PDF (necesita red la primera vez) |
| 📏 Medir la ruta del hilo · v1328 (Fase 6.3) | En la tarjeta **🧭 Diagnóstico** (hoja Resolución IA) y en la pastilla **«📏 N medidas»** de la ficha: **📏 Medir la ruta del hilo**. Salen en orden los puntos de la señal, desde el **común de +24 V** hasta la **entrada del PLC** (bornas, hilos y mangueras del esquema rev. J, con su folio), cada uno con el **valor esperado**. Se mide entre cada punto y el 0 V y se escribe el valor: **🟢 dentro de rango / 🔴 fuera**. El primer punto en rojo después de uno en verde **localiza el fallo**: «⚠ El fallo está entre +E-X54:1 (bien) y +ET-X51:1 (mal)» y **qué revisar** según el plano (p. ej. «manguera EET-W1 cond. 1: cortado, flojo o mal apretado»). Si la alarma tiene varias señales, pestañas arriba. Las medidas quedan en la OT (la IA y el agente las reciben) y el botón de 🧭 dice cuántas hay y si ya hay fallo localizado. La pastilla «📴 Sin cobertura» baja un poco para no tapar el rótulo DESARROLLO |
| 📍 Geofencing (Ubicación GPS) · v1362 | **Admin → «Ubicación GPS»**: estando físicamente en cada pasarela, «Fijar con mi GPS ahora» guarda sus coordenadas y radios (entrar/salir). Con la app abierta, el **indicador de la cabecera** (centrado, justo debajo del título «Passenger Boarding Bridges») muestra «En PBB nnn · m» cuando entras; tócalo para abrir la ficha. (v1396: antes era un pill flotante abajo.) Registra entrada/salida en tiempos. Al **cerrar** una OT lejos de su pasarela (y sin QR reciente) pide confirmación. Solo funciona con la app a la vista (iOS no permite segundo plano) |
| 📷 QR por PBB · v1329 (Fase 6.4) | Cada pasarela puede llevar una **etiqueta QR**. El admin las saca en el menú lateral → **Etiquetas QR** (PDF A4, 15 por hoja, una por posición, para imprimir y pegar). **Escanear dentro de la app:** en la **Actuación (SOS)**, el **📷 QR** (cabecera de la caja 1, al lado del micrófono; antes en la caja «Posición») pone la posición y pasa a la Alarma Magelis; y en el menú de **mantener pulsado el SOS**, **ESCANEAR PBB** abre la **ficha de la PBB**: puentes puestos, OT abiertas (cada una abre su Resolución IA), **🆘 SOS con PBB nnn** (posición puesta y lista de alarmas abierta), **📊 Historial** y **Escanear otra PBB**. Con la **cámara del iPhone**, la etiqueta abre la dirección en Safari y, si hay sesión, la misma ficha. La primera vez el lector necesita red (luego queda guardado) y permiso de cámara |
| 🎙 Manos libres · v1330 (Fase 6.5) | En **📏 Medir la ruta del hilo**, botón **🎙 Manos libres**: el móvil **lee en voz alta** el punto («Punto 4: ET-X51 1, esperado 24 voltios»), **escucha** el valor que dices («veinticuatro coma uno», «23,9», «cero», «no hay tensión»), lo escribe, responde «bien» o «mal» y pasa al siguiente. Al localizar el fallo lo **dice en voz alta** (entre qué bornas está y qué revisar) y se para. Mientras habla: «**repite**» vuelve a leer el punto, «**salta**» pasa al siguiente y «**para**» lo detiene (o el botón ⏹). **🔊 Leer punto** solo lee el punto pendiente. La primera vez el iPhone pide permiso de micrófono y de reconocimiento de voz; si no deja escuchar seguido, cada punto pide un toque en el botón |
| 📱 Barra inferior · v1331 (Fase 7) | Barra fija abajo con cinco accesos grandes: **Panel · Seguimiento · SOS (Actuación) · IA** (Resolución IA de la OT actual) **· Más**. Se marca dónde estás y se oculta sola con una hoja abierta, con el teclado y con el chat del agente. **Convive** con las barras laterales ☰ y la pestaña AGENTE, que suben un poco para no quedar debajo. **☰ Más**: Parte de relevo, Puentes puestos, Escanear PBB, Preventivo, Planos, Reincidencias, Agente (chat) y Errores (admin), y los **ajustes de la interfaz** de ese móvil: **Barra inferior** sí/no (si no gusta, se quita aquí), **Botones grandes** (guantes) y **Alto contraste** (sol). «Más y ajustes» también está en la barra lateral izquierda, para volver a poner la barra si se quitó |
| Barras laterales compactas · v1332 (v1333: sin temblor · v1334: derecha en dos columnas · v1335: las dos iguales) | Al abrir la barra lateral **izquierda** o **derecha**, los botones se ajustan de tamaño para que **salgan todos a la vista sin desplazar** (icono y texto más pequeños si hace falta; el número 01, 02… se oculta en botones pequeños). Desde v1333 el tamaño se calcula antes de abrirla, así sale directamente con su tamaño final, sin «temblor». Desde v1334 la barra **derecha** es más **ancha**, en **dos columnas**: caben todos los botones (Accesos y Admin) a la vista, más grandes, y con letra de hasta 11 px, que solo se reduce en los rótulos largos (Etiquetas QR, Reincidencias) lo justo para que no se corten. Desde v1335 la **izquierda** es igual: **dos columnas**, y las dos barras tienen **el mismo tamaño de botón, de icono y de letra y la misma altura** (la de la barra con más filas). Con una barra lateral abierta, la barra inferior se oculta. En la izquierda, el botón de «Más y ajustes» pasa a llamarse **Más** |
| Revisiones en campo PBB 564 · v1336 | Primeras RC hechas en campo (17/12/2026, PBB 564): **RC-005** E-A10 mód. 4 LED 1 encendido en REMOTO · **RC-003** E-A1 borna 8.2 con hilo 678 («autorización columna?», destino por confirmar) · **RC-026** E-A8 1.3 hilo 620 blanco (0 V del C-S9): el croquis «En servicio» del portón lo indica · **RC-006** módulo de comunicación rotulado **E-A11** (LED UL verde) · **RC-015** P-A6 4.4 libre fuera de 504/508 · **RC-001** (parcial) hilo 600 en E-A1 3.1. Quedan **hechas** en **Campo** (pendientes de ✅ Confirmar) y regenerados los PDF del armario y de revisiones pendientes |
| Revisiones en campo PBB 564 (2) · v1337 → corregido en v1338 | **RC-005** completo: E-A10 mód. 4 LED 1 encendido en REMOTO y apagado en LOCAL/MANUAL · **RC-014** P-A6 8.1 sin hilo (564 sin láser de ala) · **«OK Handling»** enciende P-A6 mód. 3 LED 4, como tenía la app (confirmado). v1338: lo que en v1337 se atribuyó al «OK retirada PBB» era el «OK Handling»; se deshace y **RC-004/013 vuelven a pendientes** (falta pulsar el «OK retirada PBB» H-S11). PDF regenerados (22 pendientes) |
| Ficha mientras consulta · v1277 (antes v1267-v1268) | Mientras el motor IA o el agente consultan, la ficha **se abre y se pliega con normalidad** y se pueden consultar todos sus datos; en su cabecera parpadea «⏳ Consultando…» y solo la caja roja de primera actuación queda en espera (recuadro gris). Al terminar, el agente **pita dos veces** (y vibra) y su **globo 💬 se pone azul**; vuelve a su color al abrir el agente. Si la ficha estaba cerrada, se abre sola en la primera actuación; si estaba abierta, no se mueve la pantalla. Una consulta colgada deja de contar a los 5 min |
| Rótulo del croquis · v1260 | Dice qué elemento es: **FC ACTIVADO (final de carrera)** si es un freno o un F.C. (p. ej. 009 freno de cabina: IT-S3 CABIZ / CABDE → P-A6 2.4 / 3.1, folio 87, aunque su entrada esté en un módulo verde) o **Límite de trabajo** si es un límite (p. ej. límite cabina P-A6 1.1 / 2.1) |
| Freno de cabina (009) · v1261 | Confirmado en campo: **un solo FC de freno para los dos sentidos** de giro de cabina (IT-S3), con un contacto por sentido: CABIZ → P-A6 2.4 (izquierda) y CABDE → P-A6 3.1 (derecha). El túnel B lleva otro FC (IT-S3 TÚNEL → P-A6 1.4). Se puentea solo la entrada del lado apagado |
| Obs. + papelera | Observaciones de la OT; la papelera las borra |
| Barra «Consultando motor IA · Gemini/Claude» | Progreso de la Resolución IA de la OT |
| Fila del informe (logo IA · PBB · fecha · motor) + **PDF** + **WhatsApp** | Informe IA de la OT: ver el PDF o compartirlo |
| **CIERRE CGA** | Cierre de la OT (A7) |
| **Puente puesto / Soltar hilo** | Aparece si la actuación lleva puente o soltar hilo; recuerda quitarlo antes de cerrar |
| Icono IA + **Instrucciones** | Si se usó IA, «Actuación» pasa a «Instrucciones»: abre «Componentes a intervenir» (o la actuación más eficaz si no hay componentes) |
| 📷 **Fotos de la Magelis** (Editar OT, debajo de la Descripción / de las Fotos del PLC) · v1395 | Muestra en miniatura las fotos de la Magelis que se hicieron en la **primera actuación** (SOS) y que quedaron guardadas con la OT (`i.fotosMag`). Antes solo se veían en la tarjeta de la OT, no al editar. ✕ quita una foto; **＋ Añadir fotos** permite sumar más (cámara o carrete, hasta 8), que se guardan igual que las de la actuación (almacén privado `historico/fotos-actuaciones/`; sin cobertura, reducidas dentro de la OT). Al cambiar el nº de fotos, el agente lo detecta por la huella de la ficha y, si la OT está abierta y ya analizada, **recalcula sola** la Resolución IA. |
| 📷 **Fotos del PLC** (Editar OT, debajo de la Descripción) · v1271 | Una o varias fotos (hasta 12) de los módulos del PLC con sus LED. Se guardan con la OT (almacén privado; sin cobertura, reducidas dentro de la OT). ✕ quita una foto; «✔ visto» = el agente ya la ha recibido. **🤖 Que el agente las interprete** abre el chat del agente de la OT y le envía las fotos sin ver: identifica cada módulo por su rótulo, dice qué LED están encendidos y apagados y el siguiente paso. Además, cada mensaje que escribes en el chat de esa OT (tensiones medidas, comentarios de campo) lleva solas las fotos del PLC que el agente aún no ha visto, hasta 3 por mensaje (el resto, en el siguiente). En la ficha salen en miniatura como «📷 Fotos PLC» |
| **ABIERTA ▾** (botón de estado) · v1278 | En una OT abierta, tocar el estado despliega un menú con **EDITAR OT** (azul claro: estado, alarmas, S/Condiciones, fotos del PLC…), **CERRAR** (naranja: Cierre CGA con su supervisor) y **ELIMINAR OT** (rojo), con los colores de siempre. Tocar fuera, desplazar la pantalla o volver a tocar el estado lo cierra. Los botones sueltos CERRAR y la fila EDITAR OT · ELIMINAR OT ya no salen en la ficha. «S/CONDICIONES» sigue reanudando la OT al tocarlo y las OT cerradas mantienen ABRIR / ELIMINAR |
| **ACTUACIÓN** (naranja) | Abre el SOS con la posición de la OT para analizar la alarma o el síntoma. Con IA en la OT pasa a **ANALIZAR** |
| **GUÍA DE CAMPO** | Abre la guía de campo de esa OT (A4). Solo aparece después de actuar en ACTUACIÓN (SOS analizado o ANALIZAR pulsado), para que la guía salga ya personalizada a la OT |
| **2.ª en 30 días** | Aviso de reincidencia en esa posición |
| **Supervisor · N avisos** | Avisos del supervisor de reglas (A6) |
| **S/CONDICIONES** (azul, parpadea) | OT en espera de condiciones (CGA o especialista); un toque la reanuda |
| Fichas cerradas: **CERRADA ▾ · ABRIR · ELIMINAR** | Una OT cerrada no se edita ni se comparte hasta reabrirla con **ABRIR** (solo se borra la hora de cierre) |
| **DIAGNÓSTICO IA** (en cerradas) | Ver el diagnóstico IA guardado |
| **DIAGNÓSTICO IA** (en abiertas) · v1306 | Ya **no es botón**: solo informa del motor usado (icono Gemini y/o Claude) y sale cuando la OT ya tiene análisis IA. Para abrir la Resolución IA de la OT se usa el **botón flotante IA** (Claude + Gemini). La ficha tampoco lleva ya el botón Claude/Gemini que salía con actuación guiada |
| Hoja **Resolución IA** (recálculo) · v1248 | Se autorrellena con la ficha: «Definición de la avería» (si está vacía, la descripción), «Comentario» y la caja nueva **📋 Datos de la ficha para el recálculo** (editable): alarmas de campo y descartadas, síntomas y observaciones, actuación hecha, medidas, estado del diagnóstico del agente (bornas OK, fallo, hipótesis, siguiente paso), fotos y la **cadena causal de la resolución anterior** (alarma origen y consecuencias) con su primera actuación. **↻ Volver a cargar de la ficha** la rehace. Al pulsar **✨ Calcular con IA** (o **✨ Recalcular con IA** si ya hay resolución) al lado, la consulta lleva todo eso y la orden de recalcular a partir de la cadena anterior, con un apartado «Cambios respecto a la resolución anterior» y sin repetir comprobaciones ya correctas |
| **💬 Agente** en la hoja y **💬 Agente · recálculo** en la ficha · v1248 | El agente trabaja en segundo plano: al abrir la hoja (y 5 s después de cada cambio) revisa los datos, dice qué alarma ve como origen y avisa de lo que falta para recalcular con seguridad; cuando llega la nueva resolución la revisa contra la ficha y deja en la ficha su decisión técnica y los datos que falten. Si falta algo, pita y vibra. Desde la v1251, este aviso desplegado en la ficha ya no pliega el Panel de control al inicio |
| **💬 Responder en el chat del agente** (hoja) · v1256 | Si al agente le faltan datos para el recálculo, abre su chat en esa OT con las preguntas. Debajo de la caja del agente, **barra fina de progreso** mientras el agente o la IA consultan, con la fase |

**Filtros de Seguimiento**

- Contadores de arriba: abiertas, cerradas o en espera.
- Lupa: búsqueda por texto y por fecha.
- **OT en espera de condiciones**: no salen en la lista hasta pulsar su contador «OT ESPERA CONDICIONES» (o el estado S/Condiciones en Filtros). Con la lupa o la fecha sí se encuentran.
- **Cambio de turno (07:01, 15:01 y 23:01)**: las OT cerradas salen de Seguimiento y quedan guardadas en el histórico; solo se consultan en Gestión › «Histórico OT». Las abiertas y las de espera de condiciones siguen en Seguimiento.
- Mientras se actúa sobre una OT abierta con resolución IA o aviso del agente, solo se ven las abiertas. La flecha atrás enseña todas.

## A4. Guía de campo de la OT

<img src="img/guia-uso/05-guia-campo-grupos.jpg" width="300" alt="Guía de campo con grupos de casos">

_Captura v1217, antes de la reorganización (v1218-v1222): «Medidas analógicas» ya va en su propia caja, el grupo se llama «Auxiliares y cámaras» y las comprobaciones de sistema van dentro de cada grupo._

**Para qué sirve:** es la herramienta de diagnóstico. Solo enseña lo relacionado con la OT y en el orden en que se trabaja en campo.

**Orden de las cajas**

| # | Caja | Para qué |
|---|---|---|
| — | Cabecera + **Índice de la guía** | Tipo de incidencia y plano. El índice (separado con una línea) numera los apartados visibles, uno por línea y con el título completo; un toque salta al apartado. **El mismo número sale en la esquina superior izquierda de cada caja** (v1356) |
| — | **🔋 CT de SAI** (caja verde de la cabecera) | CT (cuarto de baja tensión) y automático de la UPS de la PBB. Botón **Traslación con SAI**: abre la guía «Traslación con alimentación de SAI (retorno autónomo)» y salta a ella. Se ve siempre, aunque la guía esté cerrada hasta el análisis o no llegue al 90 % (v1249) |
| 1 | ⚠️ Seguridad antes de intervenir | **Siempre la primera** (la nº 1 del índice), aunque haya puente o línea de seguridad. Arriba, el **🦺 LMRA**: puntos de chequeo del entorno **adaptados al tipo de avería**, cada uno con **Sí / No**; un **No** lanza la **ventana STOP** (parar o continuar bajo responsabilidad). Debajo, los pasos de seguridad de siempre (v1357) |
| 2 | Cotejo entre planos | Si hay planos que cotejar |
| 3 | 🚩 **ACTUACIÓN PRIORITARIA EN CAMPO** · Análisis de la OT | Lo primero que hay que hacer (naranja en el índice). Dentro, al final y plegada, la **🔌 Inspección completa cable a cable · origen → destino** de cada señal implicada (v1237: se ve siempre; «🔄 Recalcular con IA» pide los tramos del lado de los equipos) |
| 4 | 🔍 LEDs del PLC en reposo · foto y cotejo | Foto del PLC, lectura de LEDs con IA y cotejo con el estado en reposo (solo si la avería pasa por el PLC) |
| 5 | 📏 Inspección cable a cable · señales del PLC | Recorrido borna a borna por módulo y señal del PLC; con alarma, debajo del título «🎯 Alarma 085 → E-A3 6.1 · T-S6 · bornas…» y la señal ya elegida |
| 6 | Grupos de casos por sistema | Hidráulica · Traslación · Seguridades · Cabina, capota y portón · A/A, 400 Hz y carro · Iluminación y señalización · Climatización · Auxiliares y cámaras |
| 7 | 🧰 Comprobaciones de otros sistemas | Solo los sistemas sin grupo en esa OT |
| 8 | Mapa de alimentaciones | Solo si la OT habla de tensión, alimentación o protecciones |
| 9 | 📘 **ACTUACIÓN EN ESTADO OPERATIVO (Descripción)** | Antes «Actuación más eficaz». Cómo funciona bien el circuito de la OT, con croquis y simulador. Al final, plegada y con borde gris discontinuo, para consulta |
| 10 | Componentes de campo / Repuestos | Consulta |
| 11 | Cierre de la actuación | Siempre la última |

**Dentro de cada caso**

- Pasos numerados con casilla ✔. Lo marcado se pasa a la OT con **Pasar a «Actuación guiada» de la OT**.
- Botón de plano en cada paso: abre el plano en su página.
- «Elementos y referencias» plegado: datos de consulta.
- «📝 Observaciones · explicación del puente» con su croquis.
- Dentro de cada grupo, al final: «🧰 Comprobaciones del sistema · …».
- 📹 **Cámaras RCS**: IP, dirección web, ubicación, puerto del switch E-V1 y cable de cada cámara, con sus casos y comprobaciones dentro.

**Qué cajas salen en cada OT (v1236 · guía al 90 % desde v1250; antes 80 %)**

- **Cerrada hasta el análisis**: al entrar no sale ninguna caja. El aviso 🔒 pide pulsar **ANALIZAR** (o **✅ ACEPTAR Y ANALIZAR** en la Actuación); mientras el motor IA trabaja pone «🤖 Consultando el motor IA…». «Ver la guía completa igualmente» la abre entera.
- **Puntuación de cada caja (0-100 %)**, con varias pruebas juntas:
  - la caja nombra el **componente o la señal del PLC de la alarma** (alarma → canal del PLC → elemento de campo; ej. 085 → E-A3 6.1 → T-S6);
  - su título dice la alarma («freno manual»), es del sistema de la alarma (Manual RCS) o tiene una palabra de la alarma;
  - la **Resolución IA** nombra un componente suyo (más peso si ese componente sale en pocas cajas);
  - su título habla de lo descrito en la OT.
- **Solo se ven las cajas con 90 % o más** (v1250; antes 80 %), con el % en verde en su título. Fijas: cabecera, puente provisional, Seguridad, Cotejo entre planos, Análisis de la OT, Componentes y Cierre. **Inspección cable a cable** y **LEDs del PLC** solo si la avería pasa por una señal del PLC. El nombre del grupo ya no cuenta. Si nada llega al 80 % y no hay señal del PLC, se ve la mejor si pasa del 50 %.
- **📘 Actuación en estado operativo (Descripción)** = la caja de avería de más puntuación, si llega al 90 %. Va al final, plegada. Si la alarma da una señal del PLC, la **Inspección cable a cable · señales del PLC** abre con el módulo y la señal ya elegidos y lo indica bajo su título («🎯 Alarma 085 → E-A3 6.1 · T-S6 · bornas E-X55:8 → H-X51:8»).
- **⚠️ El agente avisa**: revisa las cajas ocultas y señala hasta 5 que podrían interferir (bloqueos como la manguera 400 Hz o la puerta de servicio, alimentaciones comunes, el mismo módulo o bornero, el lado contrario…). Cada una tiene **Ver** para abrirla. El chat del agente recibe también qué cajas se ven y cuáles no.
- El aviso azul de arriba dice las alarmas, la señal del PLC, cuántas cajas se ven y cuántas se ocultan, con **Ver toda la guía** / **Ver solo lo de la OT (≥90 %)**.
- Palabras parecidas de otro sistema no traen cajas ajenas: una OT de **autonivelación** (brazo autonivelador, alarmas 06x «Fallo Auto») no saca «Suelo basculante · nivelación automática», salvo que la OT hable del suelo.
- Aviso «🎯 Guía filtrada…» con lo ocultado y **Ver todo**.
- Todo, salvo Seguridad, entra plegado al abrir la OT (v1237: también la Actuación prioritaria y la de estado operativo). Las cajas son más bajas para hacer menos scroll; el índice salta a cada una.

## A5. Resolución IA
📷 _Captura pendiente: pantalla Resolución IA con «Componentes a intervenir»._

- Motores: **Gemini** (gratuito) primero; **Claude** solo después de avisar del consumo y aceptarlo. Cada técnico puede usar su clave (Parte B · Clave IA).
- **Instrucciones IA** lleva la definición y el comentario de la OT al análisis.
- **AJUSTAR RESOLUCIÓN**: las respuestas a «Datos que faltan» se añaden a la consulta y se vuelve a analizar.
- Lo pasado a «Actuación guiada» se analiza y al terminar sale el **PDF** para compartir.
- **Manos libres** (v1238): lee en voz alta empezando por la **🚩 actuación prioritaria en campo**: la señal de la alarma (elemento, entrada del PLC y bornas) y la inspección completa cable a cable de origen a destino, punto por punto con dónde medir. Sigue con la **📘 actuación en estado operativo (Descripción)**. Se avanza con «siguiente», «anterior», «repite» o «para».

## A6. Agente supervisor

<img src="img/guia-uso/03-agente-inicio.jpg" width="260" alt="Agente supervisor al abrir"> <img src="img/guia-uso/04-agente-respuesta.jpg" width="260" alt="Respuesta del agente">

_Capturas v1215 y v1217. Desde la v1217 las respuestas salen en apartados numerados y plegables._

| Botón | Qué hace |
|---|---|
| **AGENTE** (pestaña lateral) | Abre el chat; un número avisa de avisos pendientes |
| **Supervisor** | Avisos del supervisor de reglas de la OT. «Aplica» pregunta qué se encontró y qué se hizo, lo guarda en Observaciones y resuelve el aviso; «No aplica» lo descarta |
| **+ Nuevo chat** | Conversación nueva |
| **🛡 Supervisor PBB · 💬 Claude libre** (bajo la cabecera) · v1240 | Elige el modo del chat; al cambiar se abre un chat nuevo. **Supervisor PBB** (morado): el agente técnico de siempre, con la OT, la fuente verificada de la PWA, los planos, los puentes y el formato de 6 apartados. **Claude libre** (naranja): conversación directa con Claude (Sonnet) sobre cualquier tema, sin formato fijo, sin OT y sin las fuentes de la PWA; también admite 📎. «Consultar al agente» desde una OT abre siempre en Supervisor. «↺ Último chat» recupera el chat en su modo. Cada mensaje gasta de la clave de Claude |
| **↺ Último chat** | Recupera la última conversación |
| **Documentos** | Documentación indexada que consulta el agente |
| Caja de texto + **Enviar** | Medidas u observaciones de campo (p. ej. «24,1 V en E-X51:29») |
| **📎** (clip blanco a la izquierda de la caja de texto; gris oscuro en el tema claro) · v1239-v1241 | Adjunta hasta 3 fotos o PDF (≤ 4 MB) al mensaje: foto de la Magelis, de los LEDs del PLC, de unas bornas, de un daño, o un documento. Las fotos se reducen a 1600 px antes de enviarse. Salen en miniatura con ✕ para quitarlas, y en el mensaje enviado. Se puede enviar solo la foto: el agente la analiza con la OT y pone lo que ve en «3. Hechos de campo». Las fotos no se guardan: en el historial queda «📎 Adjuntos: nombre» y lo que el agente dijo de ellas |
| **Motor:** (al pie de cada respuesta) · v1239 | Qué IA ha contestado: Claude Sonnet (motor principal), Claude Opus (modelo superior de «diagnóstico difícil») o Google Gemini (respaldo si Claude no responde) |
| **📋 A Actuación guiada** (bajo cada respuesta de una OT) | Copia a la OT los apartados 1 «Actuación inmediata» y 2 «Mediciones en campo», con fecha y hora |
| **📝 A Observaciones** (bajo cada respuesta de una OT) | Pregunta qué se encontró y qué se hizo, con lo de «Hechos de campo» ya escrito, y lo añade a Observaciones de la OT |
| **📍 Estado del diagnóstico** (arriba del chat de la OT) | Medidas del técnico con su hora, bornas comprobadas OK (en verde), fallo localizado, siguiente paso, hipótesis vigentes y descartadas (tachadas) y prueba funcional |

**Formato fijo de las respuestas**

1. Actuación inmediata
2. Mediciones en campo
3. Hechos de campo
4. Hipótesis
5. Comprobaciones pendientes
6. Hechos documentales

Los apartados de campo salen abiertos. Las hipótesis y la documentación salen plegadas. Los valores medidos van en amarillo y las bornas en negrita.

**Estado del diagnóstico (v1223)**

- Se guarda en la propia OT y se sincroniza: al volver a la OT horas después, o desde el móvil del turno siguiente, se ve en qué punto está sin releer el chat.
- Cada mensaje del técnico con una medida (valor con unidad, o borna con su resultado) se anota solo. La respuesta que el agente prepara en segundo plano también alimenta el estado al abrir el chat.
- El servidor del agente marca él mismo el estado en cada respuesta (v1225): hipótesis vigentes y descartadas, bornas OK, fallo, siguiente paso y prueba funcional (solo cuando el técnico confirma que la PBB funciona). Nunca descarta una hipótesis sin una medida u observación del técnico. Si una respuesta no lo trae, la PWA lo saca del texto de los apartados.
- El estado viaja al agente en cada pregunta, para que no vuelva a pedir lo ya medido. El croquis pinta en verde las bornas ya comprobadas.
- **El agente lee las alarmas antes de dar un puente (v1281)**: en una OT de límite de altura (111, 112…) el agente **no da ningún puente** (ni de inclinación, ni del brazo P-A5, ni de bumper): es la medida analógica C-B14 y se resuelve en MANUAL. Los puentes **«SIN validar»** (REVISAR EN CAMPO) ya no salen en el análisis de la OT ni con croquis; solo si se piden expresamente («puentes sin validar»). Si todas las alarmas de la OT dicen «No se puentea» y la OT no nombra otro elemento activado, el chat no dibuja puentes
- **Límite de altura ≠ límite de inclinación (v1280)**: «límite superior / inferior de altura» (p. ej. 111 «Fallo auto: Límite superior de altura») es el límite de la medida analógica de altura (ultrasonido C-B14 → E-A4 1.1) en la autonivelación: **no se puentea** y ya no saca el croquis de soltar E-A2 3.1 (límite superior de inclinación IT-B11) ni el de E-A2 2.4. Los puentes de inclinación (E-A2 2.4 / 3.1, E-A8 8.1) solo salen si la OT habla de inclinación o de que la PBB no sube / no baja. Vale para la caja roja, la Actuación (SOS), el agente y sus croquis. Además, si la actuación de una alarma dice «No se puentea», la Actuación no dibuja croquis de puente
- **Sin puentes ajenos a la OT (v1270)**: el análisis automático de la OT ya no busca puentes con el texto de su pregunta fija («final de carrera, sensor de seguridad, freno…»), que traía p. ej. el puente del sensor del portón C-S9 (E-A8 1.1 ↔ UT 1.2) en una OT de la 011. En el chat, el croquis del puente del portón o del freno del túnel B solo se dibuja si la OT nombra el portón (C-S9) o el freno / túnel B (016)
- **Línea de seguridades ≠ freno de seguridad del túnel (v1269)**: en una OT de la 011 «Línea de seguridades activada» o «Contactor de seguridades activado» el agente ya no recibe el puente del FC de freno de seguridad del túnel B (IT-S3, alarma 016). Las palabras «seguridad», «seguridades», «línea», «contactor», «setas», «emergencia» y «rearme» no identifican ningún elemento para buscar puentes
- **Puentes solo del elemento activado (v1257)**: el croquis de puente de un bumper, zapata, inductivo, antiatrapamiento, bandas o láser solo se dibuja si la OT nombra ese elemento (descripción, alarmas, definición, comentario u observaciones). Un fallo de autonivelación ya no saca el puente del bumper del brazo (E-A10 1.1). El servidor del agente (`puentes_provisionales`) aplica la misma regla.
- **Croquis de medida (v1255)**: si las puntas están fuera del recorrido de la entrada del PLC, el croquis sigue por el circuito verificado que la continúa (p. ej. E-A8 2.1 → relé E-U5 → bucle de bordes E-X55:21/22 → H-X51:21/22 → CAJA BORDE → T-B5/T-B6, folio 41), con una caja «Continúa · folio N». Solo enlaza circuitos que nombran un componente del recorrido; si no, sigue el aviso «fuera del recorrido verificado».

**Recálculo en conversación (v1256)**

- Lo que el agente pide antes o después de un recálculo sale en su chat de la OT, con pitido. La lengüeta del agente abre esa OT sin lanzar una pregunta nueva.
- La respuesta del técnico en el chat se anota en **Observaciones** de la OT («[hora] Agente: pregunta → respuesta») y la Resolución IA **se recalcula sola con Gemini**. Máximo 5 recálculos automáticos por OT (v1273; antes 3); después, «↻ Recalcular otra vez» a mano.
- Si Gemini da error, avisa: «Siguiente motor: **Claude (con coste)**», con «🧠 Seguir con Claude» (pide aceptar el coste) o «↻ Esperar y reintentar con Gemini». Vale para la Resolución IA y para la revisión del agente.
- Tras cada recálculo el agente da su **certeza**. Sin preguntas, con certeza ≥ 99 % y con el **fallo localizado o una sola hipótesis vigente**, la resolución queda **✅ FINALIZADA**: chat y ficha muestran la **ACTUACIÓN PRIORITARIA EN CAMPO** y se anota en Observaciones.
- Sin preguntas pendientes sale **✅ Finalizar consulta con el agente**: resumen a Observaciones y fin del ciclo. Un recálculo a mano desde la hoja reabre la consulta.
- **Resolución a la Actuación (v1258)**: al finalizar la consulta (por el agente o con «Finalizar consulta»), al final de la caja **Actuación** de la OT (la del SOS y del Cierre OT) se escribe «RESOLUCIÓN:» con la decisión del agente y la actuación prioritaria en campo (y la certeza). Si ya había una, se sustituye.
- **Barra fina de progreso** sobre la caja de texto del chat mientras el agente o la IA consultan.

**Comportamiento**

- Antes de decir que no sabe algo, consulta la guía de campo de la OT (cámaras RCS, IP, red, PLC, Magelis…).
- Si el caso es difícil, avisa para consultar el modelo superior.

## A7. Cierre CGA
📷 _Captura pendiente: Cierre CGA._

**🛡️ Supervisor de cierre (v1223)**: al pulsar «Cerrar OT» revisa:

- **Puentes**: si la OT tuvo puente provisional o soltar hilo, no deja cerrar hasta marcar «Puentes retirados».
- **Horas coherentes**: llegada no anterior al inicio y cierre no anterior a la llegada.
- **Prueba funcional**: «Maniobra completa en Remoto» marcada, o confirmada en el chat del agente.
- **Observaciones**: que Actuación y Observaciones digan qué se encontró y qué se hizo.

Los avisos se pueden aceptar y cerrar igualmente; los puentes, no. Lo revisado queda guardado en la OT.

1. Las tres horas: inicio, llegada y cierre. La llegada nunca puede ser anterior al inicio. La hora de cierre se elige con el selector de horas del teléfono.
2. Observaciones e **Informe de la OT** (entre Observaciones y «Cerrar OT»).
3. Si había puentes: quitarlos antes de cerrar. Nunca se cierra una OT con puentes puestos.
4. **Cerrar OT** → vuelve a Inicio. La OT pasa al histórico del día.

## A8. Caso práctico completo
📷 _Pendiente: un caso completo con capturas, p. ej. una OT de bumper de cabina activado, desde el registro hasta el cierre._

---

# PARTE B · COMPLEMENTOS DEL PROYECTO PBB MAINTENANCE
_Acciones independientes de la ruta de una OT._

| Complemento | Dónde | Qué hace |
|---|---|---|
| **Importar OT · hoja / foto** | Barra derecha, grupo Admin | Importa las hojas manuscritas del registro diario (del día o antiguas): foto → lectura IA → revisión con la foto → fichas en el Panel. Una OT por línea. Las hojas «400 HERTZIOS» siempre son tipo HZ. Una línea sin horas, o con llegada o cierre en blanco, pasa a S/Condiciones. Desde la v1264 con el formato inicial de la PWA (letra del sistema, sin mayúsculas, botones azules como «Campo») |
| **Mantenimiento preventivo** | Barra derecha, grupo Admin, y Panel «Mantenimiento preventivo hoy» | Posiciones del día por terminal (tipos M, S y C). Los correctivos C parpadean. Cada caja tiene «Incidencias anteriores» y «Trabajos realizados». Importa la hoja semanal de AENA («CALENDARIO SEMANAL DE INCIDENCIAS») |
| **SOS técnico** | **+** del Panel | Actuación directa por alarma o síntoma, con lupa, desplegable de la Magelis, **📷 Hacer o elegir fotos** (hasta 4 fotos de la Magelis: se eligen varias a la vez o se añaden de una en una; cada una con ✕ para quitarla y zoom al tocarla; se leen todas con IA y se juntan sus alarmas · v1244) e histórico. Desde el Histórico se asocia a una OT nueva. **Siempre nueva (v1254):** cada vez que se abre, la Actuación sale vacía (o con los datos de su OT si viene de una OT): no recupera la consulta IA, la foto ni las alarmas de la anterior. La anterior se ve en **🕘 Histórico** › «👁 Ver», que marca en azul «🤖 Consulta IA en marcha» o «terminada»; también desde el aviso «Consultando…». Al abrirse, el cursor queda en **Posición**, que se teclea (sin desplegable de posiciones, v1259) |
| **Planos y esquemas** | Barra izquierda · Planos | Planos, esquemas, croquis y fotos de instalación por zona de la PBB, con los PDF de conjunto del PLC |
| **Check de borneros** | Barra izquierda · Check | Simulador de tensiones energizando desde el CBTH (sin programa del PLC): cada bornero con todas sus bornas, «Llega desde» / «Sale a» con folio, dónde poner las puntas y qué medir, interconexión entre mangueras y enlace al plano de cada folio. Las bornas pendientes de campo salen con «revisar en campo» (RC-023). 📷 _Captura pendiente_ |
| **🔧 Plan de timbrado** · v1388 | Check → botón 🔧 Plan de timbrado (capa del Check) | Lista priorizada de todas las comprobaciones de campo para llegar al **99 % real**: las 29 cadenas de seguridad con sus pasos de medida, las **RC pendientes** (no se obvian: entran como comprobaciones) y los chequeos de potencia/motores/servicio. Grupos: 1 Seguridades · 2 Maniobra/válvulas/pupitre · 3 Potencia · 4 Motores · 5 Servicio · 6 Rótulos. Cada ítem se marca **✅ confirmado / ⚠️ discrepancia / ↺ pendiente** (se guarda en el móvil); la barra muestra el **% de timbrado real**. Arranca con las cadenas ya validadas en campo como confirmadas. 📷 _Captura pendiente_ |
| **Safety · canales de seguridad** · v1274 | Barra izquierda · Safety (justo después de Check) | Documento **provisional para revisión** de los canales de seguridad: arquitectura, resumen de las 23 entradas de E-A8 / E-A9 / E-A10, un croquis por entrada del origen de los 24 V (UT del módulo o hilo 613) a la entrada IN con todos los borneros de paso, mangueras, hilos y elementos de campo, bucles de E-U5 / P-U5, salidas de E-A6, dónde intervienen E-K0 y E-K0.1 y puntos pendientes. Es **vivo**: se genera al abrirlo con el cableado actual de la PWA y las revisiones de campo (↻ lo vuelve a generar). **Buscador** de texto con ▲ ▼ entre coincidencias (también dentro de los croquis); el índice salta a cada sección; **🖨 PDF** abre la impresión para guardarlo como PDF. Desde la v1276 cada elemento de campo lleva al lado la descripción del componente (p. ej. «H-S3 22-21 (Seta emergencia)») y las tablas van debajo del croquis, a todo el ancho y sin cortar texto |
| **Componentes de campo / Repuestos** | Barra izquierda · Comp. | Catálogo de componentes: incorporar desde el móvil, recortes, borneros |
| **Puentes** | Barra izquierda · Puentes | Lista de puentes provisionales validados, soltar hilo y revisiones de campo pendientes |
| **Clave IA** | Barra izquierda · Clave IA | Cada técnico guarda su clave de Gemini o Claude para que el consumo vaya a su cuenta |
| **Gestión** | Barra derecha | «Histórico OT» (único sitio donde se ven las OT cerradas de turnos anteriores) (búsqueda por nº de OT; edición solo en Admin), borrar listas |
| **Modos** | Barra derecha | Técnico · Operador · Admin. Cambiar de modo no pide turno; entrar en Admin pide código y contraseña |
| **Actualizar** | Barra derecha | Carga la última versión de la PWA |
| **QR de PBB** | Solo en modo Admin | QR por posición para abrir su información |
| **Campo** (barra izquierda, junto a Puentes) · v1263 | Admin y técnico | **Dudas y revisiones en campo**: une las revisiones del listado (RC-xxx) con las dudas nuevas (DC-xxx, tabla `revision_campo`). Cada una con *Qué pasa*, *Pasos en campo* con check, *Qué has encontrado*, **✔ Hecha** → **✅ Confirmar** (administrador) o **↺ Reabrir**; filtros Pendientes / Hechas / Confirmadas y buscador; **💬 Preguntar al agente** y **🤖 Revisar las pendientes con el agente**; **＋ Nueva duda de campo**. En el chat del agente, un mensaje que empieza por **«duda:»** se anota como duda nueva. Lo confirmado pasa al agente como *CONFIRMADO EN CAMPO* al sincronizar la fuente verificada (modo Admin) |
| **Examen de técnicos** | Admin (ubicación del botón por confirmar con captura) | Averías simuladas para valorar el nivel técnico y eléctrico, en 5 niveles (1 Básico · 2 Intermedio · 3 Avanzado · 4 Profesional · 5 Experto). Nivel 5 (v1262): N5-01 parada de emergencia con las setas rearmadas (conductor 9 suelto en CBTH-X61:9), N5-02 setas + bloqueo carro A/A (conductor 8 flojo en E-X61:8), N5-03 no traslada con los variadores bien (frenos sin 220 V de SAI, H-X52:1), N5-04 el contactor de seguridad E-K0 no cierra (hilo 616 suelto), N5-05 barrera de rotonda 294 con la rotonda libre (hilo 645 del test del emisor flojo en E-X70:3) |

📷 _Capturas pendientes: las dos barras laterales abiertas, Importar, Preventivo, SOS, Planos, Check, Componentes, Puentes, Gestión._

---

# PARTE C · LÓGICA INTERNA (administrador)

| Pieza | Archivo | Qué hace |
|---|---|---|
| Pinta la guía | `index.html` · `vTec()` | Cabecera, Seguridad, LEDs del PLC, Inspección, casos, Mapa y Cierre |
| Comprobaciones por sistema | `sistemas.js` | Sistemas con sus comprobaciones y folios |
| Grupos, cámaras y sin duplicados | `guia-grupos.js` | Agrupa casos, mete Cámaras RCS en su grupo, reparte las comprobaciones de cada sistema y coloca los grupos detrás de las cajas de trabajo |
| Filtro por OT | `ana-ia.js` | Oculta lo que no tiene que ver con la OT (por IA o por descripción) |
| Orden, plegado e índice | `guia-niveles.js` | Seguridad → Actuación prioritaria (Análisis con la inspección completa dentro, `ins-completa.js`) → … → Estado operativo antes de Componentes y Cierre; pliega y pinta el índice |
| Número de cada caja = índice · v1356→v1364 | **v1364:** `recompose()` no hace nada mientras `iaOcupada()` (resolución `rcEnMarcha`, agente del recálculo `rcAgenteOcupado`, chat del agente `window.__agBusy`) o con el panel del agente abierto (`html.pbbAgOpen`): sin saltos ni parpadeos mientras la IA trabaja y mejor respuesta táctil. `res-recalculo.js` expone `window.rcAgenteOcupado`; `agente-supervisor.js` marca `window.__agBusy` al enviar/terminar. · `guia-niveles.js` · `ordena()` coloca «Seguridad» (`data-k="SEG"`) **siempre tras la cabecera / aviso 90 %** y detrás el 🔑 bypass, la línea/puente, el Cotejo y los niveles, en orden ascendente; `indice()` numera `L` en **orden de pantalla**. **v1359:** `numera(L)` pinta el número como **elemento real `.gnum`** (en el `summary` si es `details`, o de primer hijo) porque el `::before` chocaba con la veladura de `.card` del tema y tapaba el número; mantiene `data-gidn` para el `position:relative` y las pruebas. El `#gidx` se separa con `border-top`. **Estabilidad (v1358):** un único `recompose()` (ordena + indice) **síncrono tras `vTec`** y con **rebote** para los cambios asíncronos; `visible()` ya no exige `offsetHeight>0` y el índice no se vacía a la primera si cae por debajo de 4 (contador `pocos`). Expone `window.pbbIndice`, `window.pbbOrdena` y `window.pbbRecompone`. **El 🔑 bypass se ancla tras Seguridad** (`rescate-bypass.js`) para no pelearse con el orden (sin parpadeo 1↔2) |
| Supervisor activo (recálculo automático) · v1361/v1363 | `agente-vigila.js` (`vigila()` cada 2 s sobre la OT en curso `gOT` / `#t_sel`: calcula una **firma** de los campos del técnico —`desc`, `def`, `com`, `obs` limpias, `act` sin la «RESOLUCIÓN», `alMag`, `alCod`, `medidas` y, desde v1363, `fotoMagT` + nº de `fotosMag` (foto de la Magelis/alarmas)—; al cambiar, con rebote de 5 s, llama a `rcActualiza(id)`; no si hay consulta en marcha (`rcEnMarcha`) o se escribe; tope `MAX` por OT). `res-claude.js`: expone `window.rcEnMarcha` y añade las Observaciones de campo al prompt de `prDe` |
| LMRA por tipo con Sí/No y STOP · v1356/v1357/v1360 | `lmra.js` · v1360: `pon()` NO inserta el LMRA si no hay OT asignada (`gOT` vacío / guía completa), y lo retira si estaba. · `pon()` inserta/renueva el bloque `.lmra` tras el `<summary>` de la caja SEG según `gTipo` (`data-tipo`); `items(tipo)` = 7 puntos base + 1 específico del tipo (`POR_TIPO`); cada punto con botones **Sí/No** (`.lmrasn`); un listener delegado marca el punto y, al pulsar **No**, abre la ventana `#lmrastop` (parpadeo CSS `lmrablink`/`lmratxt`); «Parar» añade `.lmrapar` (banda «trabajo detenido»), «Continuar» cierra. Sobrevive a `SEG_HZ`/`SEG_REM` (solo tocan la `<ol class="gol">`). Expone `window.pbbLMRA` |
| Archivo en el cambio de turno | `supabase/migrations/20261208060000_archiva_cambio_turno.sql` | Tarea programada a las 07:01, 15:01 y 23:01 (hora de Madrid): borra de `incidencias` las OT cerradas; el disparador las guarda antes en `ot_historico` |
| Filtro de Seguimiento | `seg-kpi.js` | Contadores como filtro y «solo abiertas» mientras se actúa sobre una OT con IA |
| Formato inicial (v1265) | `estilo-plano.js` | Registrar OT, Actuación (SOS), Histórico de actuaciones y Alarma Sigma con el aspecto de «Campo» e «Importar»: letra del sistema, sin mayúsculas forzadas ni letras espaciadas, sin cuadrícula de fondo, títulos sin degradado y botones principales azules. Mismas cajas, datos y lógica |
| Dudas y revisiones en campo | `revisiones-campo.js` (vista `rvc`, tabla `revision_campo`) · `agente-conocimiento.js` (`revsJSON` mezcla el JSON con la tabla; `confirmadas()` → regla CONFIRMADO EN CAMPO) · `puentes-lista.js` (pendientes según el estado de campo) · `agente-supervisor.js` («duda:» → `agDudaCampo`) | Revisiones RC del repo + dudas DC de campo con pasos, resultado y confirmación |
| Croquis del agente | `agente-croquis.js` (`continua()`) | Dibuja el [CROQUIS] con `window.CABLEADO`; si una punta no está en la entrada, añade el circuito verificado que la continúa (AUX, folio 41…); `puenteAplica()` no dibuja el puente si la OT no nombra el tipo de elemento (bumper, zapata, inductivo, antiatrapamiento, bandas, láser) · v1257 |
| Formato del agente | `agente-formato.js` | Apartados numerados y plegables de las respuestas |
| Agente sobre la OT | `agente-ot.js` | Botones «A la OT», estado del diagnóstico (`i.agDiag`) y supervisor de cierre (envuelve `cerrar()`) |
| OT nueva → Actuación | `ot-sos-enlace.js` | Envuelve `guardar()`: abre la ficha y la Actuación unida a la OT (`window.__sosOT`), la rellena, pinta «📋 Datos de la OT» y pide la revisión al agente |
| OT nueva / Actuación directa (A1.1) | `ot-sos-enlace.js` (OT nueva → Actuación unida, `__sosOT`) · `sos-guarda-ot.js` (`creaOT`: OT desde la Actuación con inicio = llegada, Responsable Turno, PAS, sin nº; `completaOT`: completa la OT unida; evita duplicar una OT abierta igual del día) · `sos-historial.js` (Asociar / OT nueva desde el Histórico) | Dos entradas al mismo flujo de diagnóstico |
| Actuación siempre nueva | `sos-ia.js` · `sos-historial.js` · `consultando.js` · `sos-ia-rellena.js` | Al abrir `sosRap()` las consultas IA de la hoja anterior se desenganchan (`S.fuera`, lista `ANT`): siguen trabajando y guardan su resolución en su OT, pero no se pintan ni rellenan la hoja nueva; se borran `__sosFotoAl`, `__sosFotoHTML` y `__sosMagFilas`. «👁 Ver» del histórico pone `__sosVerIA` (posición + avería) y la consulta que coincide se vuelve a enganchar; `sosIaEstado(pos,ob)` da «marcha» o «lista» para el aviso azul; `sosIaReabre()` la abre desde «Consultando…» (v1254) |
| Aceptar sobre una OT unida | `sos-guarda-ot.js` · `completaOT()` | Con la Actuación unida a una OT abierta de la misma PBB, «Aceptar y analizar» completa esa OT en vez de crear otra |
| Guía al 90 % | `guia-80.js` | Cierra la guía hasta el análisis IA, puntúa cada caja (alarma → señal del PLC → elemento, Resolución IA, descripción), oculta lo que no llega al 90 %, elige la «más eficaz» (`anaOT` envuelto; si no, Inspección cable a cable con `gIAuto` envuelto) y pide al agente que revise las ocultas |
| Agente: modo libre y adjuntos | `agente-supervisor.js` (selector `#pbb-agent-modo`, 📎, `libreHTML`) · `supabase/functions/agente-supervisor` (`modo: "libre"` → Claude sin RAG ni herramientas; `adjuntos` → image/document de Claude e inlineData de Gemini) | El hilo libre se guarda con `contexto.modo = "libre"` |
| Foto de la Magelis en la OT | `ot-foto-magelis.js` · `sos.js` (`sosFotoBlob`, `sosFotoVer(src)`) · `historico-ot.js` | Al guardar o analizar desde la Actuación sube las fotos (hasta 4, `sosFotosBlobs`) al almacén PRIVADO «historico», carpeta `fotos-actuaciones/` (migración `20261209020000_almacen_historico.sql`: solo usuarios con sesión suben y ven), y guarda `historico:<ruta>` de cada una en `fotosMag` de la OT (la primera también en `fotoMag`); sin cobertura, la guarda reducida dentro de la OT. Se enseña con enlace firmado de 24 h en la ficha (`card()`, debajo de las alarmas) y en Histórico OT |
| Alarmas de la Magelis separadas | `magelis-foto.js` · `alarmas-segrega.js` | La lectura de las fotos toma TODAS las alarmas de la tabla ALARMAS (activas y desactivadas): las de componente de campo van a «Alarma registrada» y al análisis; las de operación se apartan. Se guardan en la OT (`magFilas`, `alMagOpe`) y las de campo se suman a las alarmas de la OT (`alMag`) aunque la foto se lea después de guardarla (v1246; los números leídos sin ceros, «72», se pasan a «072»). Cada consulta a consulta-sos (Gemini y Claude) recibe la lista separada y la orden de empezar con «## Alarmas de la Magelis» (todas en columna con su papel: ORIGEN, CONSECUENCIA de…, independiente o DESCARTADA) y de resolver según la cadena causal y la prioridad (seguridad y FC → motor/accionamiento y alimentación → consecuencias automáticas) |
| Recálculo de la Resolución IA | `res-recalculo.js` · `agente-datos` (modo «recalculo», fases «antes» y «despues») | Autorrelleno de la hoja `resTec` (caja `#t_dat`), `guardaTec` envuelto (guarda `datRecalc` y `recalc` en la OT), la consulta a consulta-sos recibe «[DATOS DE LA FICHA · RECÁLCULO]» con la cadena causal anterior; el agente revisa antes y después y guarda `agRecalc` en la OT. El «modo foco» de `res-claude.js` (pliega el Panel mientras hay una resolución abierta) no cuenta el aviso `details.rcagc` de la ficha (v1251) |
| Revisión de datos (servidor) | `supabase/functions/agente-datos` | Gemini: con los datos de la OT y de la Actuación devuelve hasta 3 preguntas de lo que falta; en modo «guia» revisa las cajas ocultas y devuelve hasta 5 avisos. No guarda nada ni abre chat |
| Alarma 024 · v1272 | `alarmas-rcs.js` (TXT y actuación `RCS_AA["024"]`, grupo de seguridad), `comp-alarmas.js` y `alarmas-comp.js` (E-K0.1 / contactor de seguridad → 024) | La 024 es **«Contactor de seguridades 2»** (E-K0.1), confirmada en la Magelis de campo; antes figuraba como desgaste de rodillos del túnel B derecho. El agente la recibe con la sincronización automática del modo Administrador |
| Menú del estado de la OT | `ot-menu-estado.js` (clase `.otmenu` en las fichas abiertas; menú `#otMenuPop` fijo bajo la caja «ABIERTA»; llama a `editar(id)`, `resolver(id)` y `borrar(id)`; oculta `.otcerr` de `reabrir-ot.js` y `.gedit` / `.gotdel` de la fila `.otcol`) | Editar, cerrar y eliminar desde el botón de estado |
| Señal de consulta IA | `consultando.js` (v1275: `#iaCons` oculto siempre; la clase `.on` sigue indicando consulta en marcha y la lee `primera-agente.js`) | Indicador interno, sin ventana en pantalla |
| Safety (documento de los canales de seguridad) | `seguridades.js` (`descComp`: descripción desde `COMP_PLANOS` / `COMP_CAMPO` y `MANUAL`; tablas `table-layout:fixed` con anchos por columna; `abreSafety`, `documento()`, buscador `busca`/`va`, `imprime`, tabla editable `DONDE_K0`, botón `[data-sgv]` tras `[data-simv]` de `simulador.js`) · datos de `window.CABLEADO` y `docs/revisiones-campo.json` | Para corregir la tabla de E-K0 / E-K0.1 se edita `DONDE_K0`; el resto sale del cableado |
| Fotos del PLC para el agente | `fotos-plc.js` (caja `#plcbox` tras `#e_d` en `editar()`, `i.fotosPlc = [{u, t, env}]`, subida a `historico/fotos-plc/`, `agFotosPlcPend`, `agFotosPlcTexto`, `plcInterpreta`, miniaturas `.otplcf` en `card()`) · `agente-supervisor.js` (al enviar en el chat de la OT añade las fotos pendientes a `adjuntos`) | Fotos de los LED del PLC que el agente interpreta |
| Fotos de la Magelis en el editor | `fotos-mag-edita.js` (caja `#magbox` tras `#plcbox`/`#e_d` en `editar()`; usa `window.fotosMagDe` / `fotoMagHTML` / `fotosMagAnade` / `fotosMagQuita` de `ot-foto-magelis.js`, que suben a `historico/fotos-actuaciones/` y guardan en `i.fotosMag`). La huella de `res-recalculo.js` ya incluía el nº de `fotosMag`, así que añadir/quitar dispara el recálculo del agente | Ver y editar en «Editar OT» las fotos de la Magelis de la primera actuación |
| Diagnóstico en 5 preguntas | `res-recalculo.js` (`MAXPREG = 5`, `agRc.nPreg`, una pregunta por ronda, cierre `finPor = "agente" / "agente5"`, `agRc.diagnostico` y `agRc.comprobar`) · `agente-datos` (modo recálculo: `preguntas` / `maxPreguntas`, una pregunta como mucho, «diagnostico» y «comprobar») · `agente-supervisor/sistema.ts` (regla de 5 preguntas en el chat) | El agente cierra el diagnóstico en un máximo de 5 preguntas |
| Primera actuación según el agente | `primera-agente.js` (v1277: sin bloqueo del toque ni pliegue; `globo()` pone `#pbb-agent-launch.agazul`; la barra fina cuenta solo con `.on`; conversación del agente y `rcJob` con tope de tiempo; v1268: `consultaGlobal` (#iaCons, #pbb-agent-prog), `deEstaOT`, 3 s de margen `LIB` y `.paesp>.obd` oculto por CSS; v1267: pliegue de la ficha y bloqueo del toque mientras consulta con `click` en captura, chip `.pahd`, `pita2` dos pitidos y `abre` que despliega con `segAb`; estados «ia», «ag», «no», «ok» por OT; oculta `.pact`/`.pactrow`/`.segpro` mientras analiza; franja `.paag` y hoja `paAgente`) · `res-recalculo.js` (vigilante cada 2,5 s: toda resolución IA nueva de una OT abierta la revisa el agente en fase «despues»; envía `datos.primera` = `otPrimAct(i)`; guarda en `i.agRc` `primeraOk`, `prioridades`, `tsRes`; `agRevisando(id)`) · `agente-datos` (fase «despues»: `primera_ok` y `prioridades`) | El agente observa cada análisis, valida o sustituye la primera actuación de la franja roja y da las prioridades de campo |
| Recálculo en el chat del agente | `res-recalculo.js` (`agRcPinta`, `agRcResponde`, `agRcReintenta`, `agRcFinaliza`, `agRcChat`; estado `i.agRc`) · `agente-supervisor.js` (desvío del mensaje a `agRcResponde`, `sinPregunta`, `#pbb-agent-prog`) · `res-claude.js` (`rcMotorSet`, `rcJob`) · `agente-datos` (fase «despues»: `certeza` y `prioritaria`; `motor: "claude"` de respaldo) | Preguntas del agente al chat, respuestas a Observaciones, recálculo automático (máx. 5), aviso de motor siguiente, finalización con certeza ≥ 99 % y fallo localizado o una sola hipótesis, barra de progreso |
| Vigilancia de la ficha (v1284) | `res-recalculo.js` (`huella`, temporizador de 2 s; huella guardada en `i.agFp`; `window.agFichaCambia(id)` para depurar). No relanza si `res-claude.js` ya está recalculando por cambio de descripción. |
| Lanzar la Resolución IA (v1306) | `res-recalculo.js` (`window.rcCalcula`: `rcMotorSet("gemini")` + `guardaTec()`; botón `.rcCalc` en `#rcdat .rcdb`) · `res-claude.js` (caja `#rcMot` ya no se crea; botón Claude original oculto) · `seg-resumen.js` (pastilla `.oria` solo informativa) · `index.html` (sin botón `.otcl` en la ficha) |
| Rótulo de posiciones abiertas (v1307) | `seg-rotulo.js` (`.segrot` dentro de `.dstar`; lista = `inc` con `estado!="cerrada"` y sin `espera`, agrupada por `pos`; revisa cada 1,5 s y solo repinta si cambia la lista; velocidad ≈38 px/s; `window.segRotulo()` fuerza el repintado) |
| Inicio solo Panel (v1309) | `panel-solo.js` (clase `#app.pdsolo` en la vista `dash`: oculta todo lo que no sea `#pfix` y el `<h3>` «Órdenes de Trabajo Abiertas», que se queda en el DOM porque `sigma.js` y el panel fijo lo usan de referencia) |
| Arrastre del botón IA (v1310) | `ia-flotante.js` (pointer events; umbral 8 px; `coloca(lado,y)` con estilos en línea `!important`; `localStorage.iafabPos` = `{l:"i"|"d", f: alto relativo}`; tras arrastrar se anula el clic 400 ms) · `gesto-atras.js` (excluye `#iafab` del gesto de atrás) |
| Menú del «+» en el SOS (v1311) | `sos-mantener.js` (oculta `#fab`; pulsación larga 450 ms en `#app .sosk` y `#pmini .pms` → `pbbHaptica()` + `#fabm` de `fab.js` anclado bajo la caja; háptica con `navigator.vibrate` o, en iPhone, clic en un `<input type=checkbox switch>` oculto; anula el clic de soltar 900 ms) |
| Foco en Posición y SOS táctil (v1339) | `foco-posicion.js` (`pbbFocoPosicion()`: en el mismo toque enfoca un campo numérico invisible `#pbbFocoProxy` para que iOS abra el teclado y pasa el foco a `#sr_p` o `#f_posn`/`#f_pos` en cuanto es visible; disparadores `#app .sosk`, `#pmini .pms`, `#fabm [data-a=ot]`, `#bbar [data-k=sos]`, `go('new')`) · `sos-mantener.js` (`touchstart` con `preventDefault` en el SOS: sin selección ni menú de iOS; el toque corto lo da la app con `click()` al levantar el dedo; háptica también en `touchend` tras pulsación larga; `user-select:none` en el Panel) · `qr-pbb.js` (`.qrb` en `.sostp1>.sostph .sostcol2`, antes del `.micb`) |
| Fluidez (v1340) | `fluidez.js` (se carga el primero: envuelve `setInterval` ≤ 1 s para que no corra mientras hay dedo o desplazamiento, `window.__pbbQuieto()`; clase `html.agOpen` con `#pbb-agent-panel.open` → `visibility:hidden` de `#app`, `#pmini`, `#bbar`, `#iafab`, lengüetas, y animaciones en pausa; `#pbb-agent-log` con `touch-action:pan-y`, capa propia y `contain`) |
| Pauta seguridades sin elemento (v1341) | `pauta-seguridades.js` (`pbbPautaSeg(alarmas, síntoma)`, `pbbPautaSegInfo`: línea 011/013/024/065 sin alarma de elemento 001-010, 012, 014, 015, 021, 028, 060) · `diagnostico.js` (`pbbPautaOT(i)`, va en `pbbDiagTexto` y fila 🎯 de `pbbDiagHTML`) · `sos-ia.js` (en la pregunta del SOS con IA) · `agente-supervisor.js` (`ctxOT`) · `alarmas-rcs.js` (`RCS_AA` 011 / 013 / 024) · `agente-conocimiento.js` (regla `SEG-SIN-ELEMENTO`, se sube al abrir la app un admin) · skill regenerada con `tools/skill/genera.py` |
| Bucle de seguridad (v1342) | `bucle-seguridad.js` (`pbbBucleRutas(i)`: pestañas del bucle desde la tabla `PLC` y el cableado verificado) · `seguridades.js` (`safetyCadena(mod,borna,inv)`, `safetyPunto`) · `medir-ruta.js` (usa `pbbBucleRutas` si aplica; modo lista `p.lista` con aviso «Fuera de su estado»; añade la pestaña de la entrada en rojo) |
| Tarjeta 🧭 quieta (v1343) | `diagnostico.js` compara el HTML nuevo con el último pintado (`c.__h`), no con `innerHTML`, que otros módulos de formato modifican: con `innerHTML` la tarjeta se repintaba cada 1,2 s |
| Bornero en la medida (v1344) | `medir-ruta.js` (`pbbBorDePunto`, botón `.mrB` en el nombre del punto → `verBornero(bornero, bornero:borna)` de `comp-salto.js`, capa `#borCapa` por encima de la hoja) |
| Ficha del recálculo (v1345) | `res-recalculo.js` (sin `recalculoRecarga` en pantalla; cada 1,5 s compara `compila(i)` con lo último puesto `t.__auto` y actualiza `#t_dat` si no se ha editado ni tiene el foco) |
| Pauta cable (v1346) | `pauta-seguridades.js` (texto de la pauta: timbrado ECBTH-W y trayectoria de 24 V, sin componentes) · `bucle-seguridad.js` (pestañas Timbrado / 24 V origen → destino / Alimentación) · `medir-ruta.js` (`esp()` admite **Ω**: «≈0 Ω» = 0 a 2 Ω; la medida se guarda con su unidad) · `diagnostico.js` (fila 🎯) · `alarmas-rcs.js` (011 / 013 / 024) · `agente-conocimiento.js` (regla `SEG-SIN-ELEMENTO` con el caso real) · skill regenerada |
| Obs. sin repetir (v1347) | `res-recalculo.js` (`quitaFinalesObs` antes de anotar el final; `pbbObsSinRepetir(i)` cambia las líneas largas por una corta si `act` ya tiene la RESOLUCIÓN; repaso cada 5 s de las OT no cerradas) |
| Solo esta OT (v1348) | `pauta-seguridades.js` (`window.PBB_SOLO_ESTA_OT`, instrucción de redacción) → en `diagnostico.js` (`pbbDiagTexto`), `sos-ia.js` (pregunta del SOS) y `agente-supervisor.js` (`ctxOT`) · `agente-conocimiento.js` (regla `SOLO-ESTA-OT`; reglas sin números de PBB ni OT) · textos limpiados en `alarmas-rcs.js`, `bucle-seguridad.js`, `sistemas-guia.js` e `index.html` (guía y tabla `PLC`; PDF del PLC regenerados, `plano-plc.js` V=1348) |
| Ficha E-K0 (v1349) | `agente-conocimiento.js` (regla `SEG-EK0`: contactor de seguridad principal del 400 V, bobina por E-A6 3.1 / 4.1, realimentación 13-14 en serie → E-A0 1.1, enclavamiento 23-24 con E-K26, por qué no se puentea) · `examen.js` (caso `N5-04`) |
| Tipo de actuación (v1351) | `seg-resumen.js` (`puente(i)`, expuesto como `window.pbbTipoActuacion`): si `pbbPautaSegInfo` marca la OT como línea de seguridades sin componente → `""`; el disparador de «soltar hilo» ya no es el adjetivo «suelto/suelta» (avería) sino el verbo «soltar/soltado» o «aislar» (acción) |
| Compuerta de auxiliares (v1352) | `guia-80.js` (`auxGate(títuloN, dataK, textoOT)`, expuesto como `window.g80AuxGate`): una caja de dominio auxiliar se descarta de las visibles —aunque puntúe ≥90 %— si el texto de la OT no menciona su dominio; se aplica a las visibles y al mejor candidato de reserva |
| Documento de comunicaciones (v1353) | `docs/FLUJO_COMUNICACION_INCIDENCIAS.md` (fuente legible) · `tools/plc-pdf/flujo_comunicacion.py` → `docs/Flujo_comunicacion_incidencias.pdf` (reportlab) · entrada en `DOCS` de `plano-plc.js` (sube al bucket `planos` como documento vivo, `V="1353"`); no se indexa al RAG salvo que el admin lo seleccione en 📚 Base documental |
| Etiqueta de componente (v1354) | `comp-salto.js` (`regleteroHTML`: cada chip `.cict` se envuelve en `.cicg` con un `.cicd` que muestra `descComp(código)` = `window.nombreElemento`, recortada a 34 caracteres) |
| Orden del código del manual (v1355) | `guia-niveles.js` (`indice()`: el índice `#gidx` siempre al final de la cabecera y el `.rcsw` del código del manual se recoloca dentro de la cabecera, justo antes del índice) · `alarmas-rcs.js` (inserta `.rcsw` en la cabecera antes de `#gidx`; CSS `#app .card .rcsw`) |
| Agente neutro (v1350) | `supabase/functions/agente-supervisor/sistema.ts` (regla NEUTRALIDAD en `SYSTEM` y en `SYS_CONSULTA`) · `supabase/functions/agente-datos/index.ts` (regla de neutralidad en el `SYS` del recálculo) · requieren desplegar las dos funciones |
| Paso a la alarma sin teclado (v1313) | `sos-flujo.js` (`window.sosAlarmaLista`: quita el foco, abre `#rcs_l` con eventos `focus`/`click` simulados sin enfocar `#rcs_q` y desplaza el contenedor hasta la caja «Alarma Magelis» descontando la cabecera fija) · `ot-sos-enlace.js` (el enlace «alarma» usa `sosAlarmaLista`) |
| Síntoma opcional (v1315) | `sos-guarda-ot.js` (`pendiente()`: síntoma escrito o alarma en `#sr_t`/`#sr_a`) · `sos-flujo.js` (sin salto a `#sr_ob` tras elegir alarma) · `ot-sos-enlace.js` (fila «Síntoma en campo» como `info`) · `sos-tecnico.js` (rótulo «(opcional)») |
| Errores del agente (v1316) | `res-recalculo.js` (`llama()`: lee `error.context.json()` → `detail`; 1 reintento a los 2,5 s si no es Claude) · `supabase/functions/agente-datos/index.ts` (`pide`: `maxOutputTokens` 4096, 22 s por modelo y 50 s en total, `sacaJSON`, `console.warn` con el motivo de cada modelo; Claude `max_tokens` 2500) |
| Botón IA fuera del Panel (v1317) | `ia-flotante.js` (`pinta()`: clase `.oc` —opacidad 0, sin toques— también cuando `view=="dash"`) | · `panel-solo.js` (v1318: clase `html.vdash` en la vista `dash` → oculta `#pbb-agent-launch` y su globo)
| Registro de errores (v1319) | `errores.js` (se carga el primero; `error`/`unhandledrejection`, envoltura de `sb.functions.invoke` y `msg`; cola `localStorage.pbbErrCola` máx. 60, se envía cada 30 s; `window.pbbApuntaError`, `window.pbbErrores()`) · tabla `pbb_errores` (migración `20261217130000_pbb_errores.sql`; insertar solo lo propio, leer/marcar/borrar solo admin) · `nav-derecha.js` (entrada «Errores» del admin) |
| Pruebas (v1320) | `tests/pruebas.py` (Playwright; `tests/stub-supabase.js`; sin internet) · `.github/workflows/pruebas.yml` · `ia-flotante.js` (arrastre escuchado en la ventana y clic posterior anulado en todo el documento) |
| Puentes activos (v1321) | `puentes-activos.js` (campo `ptes` de la OT; `ptesAct`, `ptesTodos`, `ptesHoja`, `ptesAnota`, `ptesRetira`, `ptesTablero`; franja `#ptesBan` en `#pfix`; sugerencias de `_croqLista`) · `seg-resumen.js` (pastilla 🔌) · `agente-ot.js` (`revisaCierre` bloquea con puentes sin retirar) · plan de fases en `docs/PLAN_DESARROLLO.md` |
| Diagnóstico único (v1322) | `diagnostico.js` (`pbbDiag`: alarmas → `segOT` itSeg/itNor → `_croqLista`; revisa códigos de la IA/agente en frases de puente frente a las señales; `pbbDiagTexto`, `pbbDiagHTML`; tarjeta `#pbbdg` antes de `#rcdat`) · `res-recalculo.js` (`compila` empieza por `pbbDiagTexto`) |
| Causa real (v1323) | `causas.js` (bloque `.cauR` en la hoja de cierre; `i.causa`; tabla `pbb_causas` con `upsert` por `ot_id` al cerrar; `pbbCausasDe(i)`: OT cerradas con alguna alarma igual, más repetida primero) · `diagnostico.js` (`hist`, fila 4 y texto HISTORIAL) · `agente-ot.js` (aviso sin causa) · `cierre-plus.js` (`.cauR` en el orden de la hoja) · migración `20261217143000_pbb_causas.sql` |
| Sin cobertura (v1324) | `sin-cobertura.js` (envuelve `empuja` y `cargaInc`; espejo `localStorage.pbb_inc_local`; pendientes `pbb_inc_pend` calculados como `empuja` frente a `remoto`; reenvío al evento `online`, al volver a primer plano y cada 20 s con espera creciente hasta 5 min; nunca reenvía en bucle si el servidor rechaza; `window.pbbPendientes()`; pastilla `#scob`) |
| Planos sin cobertura (v1325) | `planos-sin-cobertura.js` (envuelve `list`/`download` del prototipo `StorageFileApi` para el bucket `planos`; caché `pbb-planos`; lista en `localStorage.pbb_planos_lista`; caja `#plOff`; `pbbPlanosGuarda`, `pbbPlanosBorra`) |
| Historial por PBB (v1326) | `historial-pbb.js` (lee `ot_historico` + `inc`; `pbbOTsDe`, `pbbHistStats`, `pbbHistPBB`, `pbbRanking`; envuelve `reincidencias` para sumar misma alarma y archivadas; clic en `.orc.rnc`) · `causas.js` (`pbbCausasTodas`; **arreglo**: `codigos` ya no llama a `pbbDiag`, que hacía un bucle `pbbDiag → pbbCausasDe → codigos → pbbDiag` y podía colgar la hoja Resolución IA o el cierre desde v1323) · `nav-derecha.js` (entrada admin «Reincidencias») |
| Parte de relevo (v1327) | `relevo.js` (`pbbRelevo(h)`, `pbbRelevoTexto(h)`, `pbbRelevoComparte` —`navigator.share` o `wa.me`—, `pbbRelevoCopia`, `pbbRelevoPdf` —jsPDF—; notas en `localStorage.pbb_relevo_notas`; cerradas por fecha + hora de cierre, cruzando medianoche; botón `#relevoBtn` en Seguimiento) · `nav-derecha.js` (entrada admin «Relevo») |
| Medir la ruta (v1328) | `medir-ruta.js` (`pbbRutas(i)` = rutas de `anaOT(i).rel` con la del plano de la alarma primero; `pbbMedirRuta(id,k)`; `pbbRutaEstado`; medidas con clave `ruta:<señal>:<nodo>` en `i.medidas`; tolerancia ±15 %, 0 V < 1,5 V; actualización en el sitio y la OT se busca por id en cada cambio) · `diagnostico.js` (botón `.dgm`) |
| Geofencing (v1362) | `geofence.js` · tablas `pbb_geo` (pos, lat, lng, radio, radio_sal — alta/edición solo admin) y `pbb_presencia` (entrada/salida/seg). `dist()` haversine; `watchPosition` (alta precisión, solo con la app a la vista: `visibilitychange` para/arranca); `evalua()` con histéresis (entra ≤ `radio`, sale ≥ `radio_sal`); eventos `pbbgeo:enter`/`pbbgeo:exit`; `presente(pos)` = GPS dentro del radio **o** QR < 10 min. Envuelve `window.cerrar` (pide confirmación si no hay presencia) y `window.pbbEscanear` (el QR marca presencia). Indicador `#pbbGeoInd` dentro de `#hkgeo` (contenedor centrado que crea la cabecera `#hk` bajo el título; el constructor del header llama a `window.pbbGeoPinta` tras cada reconstrucción, y `pintaInd()` lo re-engancha; si no hay cabecera, cae a un pill flotante `.flot`). API `window.pbbGeo` (`habilita`, `admin`/`window.pbbGeoFijar`, `actual`, `presente`, `marcaQR`). Entrada admin en `nav-derecha.js` |
| Red de seguridades (v1373) | `red-seguridad.js`: construye desde `window.CABLEADO` (netlist del esquema rev. J) las cadenas de la línea de seguridades (módulos safety E-A8 y de seguridad de E-A9/E-A10, línea E-A0, alimentación E-A5), las recorre nodo a nodo con la medida de 24 V vs 0 V (hilo 205) y marca de confianza. **v1398:** `nodo()`/`cadena()` añaden el nº de borna del bornero (`nd.p`, nodos `k:"B"`) al `punto` y a la medida (`H-X51:11`); la confianza se calcula con el punto base (sin borna) para no cambiar la clasificación (reglas validadas / revisiones pendientes / esquema). API: `pbbRedSeg`, `pbbRedChain`, `pbbRedPasos`, `pbbRedCobertura`, `pbbRedCtx`, `pbbRedVista`/`pbbRedCierra`. Lanzador en `simulador.js` (capa del Check, `#simRed`). El agente lo usa vía `pbbRedCtx` en `ctxOT` de `agente-supervisor.js`. Prueba: sección 27. No inventa recorridos: todo sale de CABLEADO. |
| Grafo eléctrico + motor de propagación (v1374) | `grafo-electrico.js`: construye desde `window.CABLEADO` un grafo único (nodos: entradas PLC, bornas de bornero, componentes; aristas: hilos con nº/color/folio). API: `pbbGrafo`, `pbbGrafoNodo`, `pbbGrafoCadena`, `pbbGrafoCobertura` y `pbbCorte(clave,medidas)` (localizador: corte entre el último 24 V y el primer 0 V, siguiente medida por bisección, confianza). OJO: la función se llama `pbbCorte`, no `pbbDiag` (ese es el diagnóstico de `diagnostico.js`). Interfaz en `red-seguridad.js` (botón «🔎 Localizar el corte», `pbbRedLoc`/`pbbRedMide`). Grafo ~700 nodos · 229 cadenas · 300 borneros · 177 componentes. Prueba: sección 28. |
| Grafo semántico: niveles y recorrido (v1375) | `grafo-electrico.js`: cada nodo lleva `nivel` (fisico = bornas, funcional = componentes, logico = E/S PLC). Nuevo `pbbGrafoCamino(a,b)`: camino más corto por hilos, **bidireccional** y **multipágina** (cruza folios por bornas compartidas); devuelve nodos, niveles y folios atravesados. `pbbGrafo().niveles` da el recuento por nivel. Prueba: sección 28. |
| Digitalización de planos al grafo (v1376) | `red-fuente.js` define `window.RED_EXTRA` (aristas `{from,to,hilo,color,f,desc}` transcritas del plano); `grafo-electrico.js` las **fusiona** al construir el grafo (crea nodos si faltan, enlaza bidireccional con hilo y folio). Primer folio: **29** (fuente 24 V). Así se irán añadiendo los folios que faltan (potencia, servicio) sin tocar CABLEADO. Prueba: sección 28. |
| Vista de revisión del grafo (v1377) | `grafo-vista.js` (`pbbGrafoVista`): capa colgada del Check (`#simGraf` en `simulador.js`). Usa `pbbGrafo`, `pbbGrafoFolios`, `pbbGrafoBuscar`, `pbbGrafoNodo`, `pbbGrafoCamino`. Secciones: resumen, cobertura de folios (1–97), explorador de nodo (vecinos con hilo/folio) y camino A→B. Prueba: sección 30. |
| Croquis general del PLC (v1419) | `plc-croquis.js`: fuente única del croquis para la PWA y el PDF. Lee `window.CABLEADO` (rev. J), `window.CABLEADO507` (variante 507) y `window.COMP_PLANOS` (nombres) y, por módulo/canal, extrae borna del PLC, terminal (`k` = IN/OUT/**UT**/GND), E/S (prefijo `c`: DIN/DON/DIS/DOS), señal, **borneros de paso** (nodos `k:"B"`), **componente de campo** (nodo `k:"F"`/`E`), hilos y folio. API sin DOM: `plcCroqModelo(variante)` y `plcCroqHTML(variante,{mode})` (`"pdf"` tabla / `"app"` tarjetas). UI: `plcCroquis(variante)` abre el overlay `#pcqCapa` con selector J/507 (`plcCroqVar`, `plcCroquisCierra`). La 507 usa su cableado propio donde está trazado y cae a la rev. J en lo demás (marcado `rev.J`). El PDF (`tools/plc-croquis/gen.js`) reutiliza `plcCroqHTML(...,{mode:"pdf"})` → Chromium headless. Botón en `index.html` (`vPlans`). Prueba: sección Croquis del PLC. |
| Plan de timbrado en campo (v1388) | `red-timbrado.js` construye el plan: cadenas de `pbbRedSeg`/`pbbRedChain`, RC de `docs/revisiones-campo.json` clasificadas por zona (`zonaRC`) y chequeos sintetizados de potencia/motores/servicio. API: `pbbTimbrado`, `pbbTimbradoCobertura`, `pbbTimbradoMarca`, `pbbTimbradoCarga`, `pbbTimbradoCtx`. Estado por ítem en `localStorage` (`pbbTimbradoEstado`): `ok`/`disc`/`pend`. La vista es `timbrado-vista.js` (`pbbTimbradoVista`, capa `#tbCapa`, lanzador `#simTimb` en `simulador.js`, fondo oscuro fijo). El agente lo usa vía `pbbTimbradoCtx` en `ctxOT` de `agente-supervisor.js`. Prueba: sección 31. |
| Barra lateral sin listeners permanentes · v1369 | `nav-dedo.js` (`engancha()` / `suelta()`): los `touchmove` y `touchend` **no pasivos** solo se registran durante un arrastre sobre `#nav`/`#navd`. Antes estaban siempre en `document`, y cada listener no pasivo ahí obliga al navegador a esperar al JavaScript en cada toque y desplazamiento. Pendientes de revisar (sin cambiar): `sos-mantener.js` (touchstart no pasivo, necesario para que iOS no seleccione el SOS), `planos-orden.js`, `visor-zoom.js`, `croquis-zoom.js`, `pdf-pellizco.js` y `sin-gesto.js`. Prueba: sección 22 de `tests/pruebas.py`. |
| Apartados del chat a un toque · v1370 | `agente-supervisor.js`: escucha delegada de `click` (captura) en `#pbb-agent-log` que, al tocar un `summary` de un `<details>` del chat, hace `preventDefault()` y alterna `details.open` por código. Evita el fallo de iOS Safari con `<summary>` en `display:flex` (`agente-formato.js`, `.agf-s>summary`), sin romper el resto de navegadores (una sola alternancia por toque). Prueba: sección 23 de `tests/pruebas.py`. |
| OT nueva en el chat y barra de progreso estática · v1371 | `agente-supervisor.js`: al abrir la lengüeta, si `gOT` (OT abierta) es una OT abierta distinta de `caseOT`, se resetea (`newCaseButton`) y se llama a `pbbAgenteOT(gOT)`. `res-claude.js` `pbar()`: el bloque `#rc_prog` se construye una vez (`__forma`) y después solo se parchean anchura y textos (fase, %, segundos, vista); `.rcPgV` pasa a alto fijo. Evita reconstruir todo el bloque en cada tic (antes la firma cambiaba cada segundo). Pruebas: sección 24. |
| QR por PBB (v1329) | `qr-pbb.js` (`pbbQrTexto` → `…/?pbb=nnn`; `pbbQrPos`; `pbbEscanear(cb)` con cámara trasera + jsQR 1.4.0; `pbbFicha(pos)`; `pbbSosCon(pos)`; `pbbEtiquetasQR()` con qrcode-generator 1.4.4 dibujado en vectorial con jsPDF; botón `.qrb` junto al micrófono de la caja 1 (v1339); botón `[data-a=qr]` en `#fabm`; arranque con `?pbb=`) · `nav-derecha.js` (entrada admin «Etiquetas QR») · Pendiente en revisión anotado en `docs/PLAN_DESARROLLO.md` (rutas de módulos de seguridad) |
| Voz manos libres (v1330) | `voz.js` (`pbbHabla` con `speechSynthesis` es-ES; `pbbEscucha` con `webkitSpeechRecognition` es-ES, 1 frase, 9 s; `pbbNumeroVoz` números hablados en castellano con «coma / con / punto»; `pbbManosLibres(on)` bucle sobre los `.mrV` vacíos de la hoja de medir; `pbbLeePunto`) |
| Barra inferior (v1331) | `barra-inferior.js` (`#bbar`; clases `html.bbarOn` / `bbarOc` / `uiBig` / `uiCon`; ajustes en `localStorage.pbb_ui_barra`, `pbb_ui_grandes`, `pbb_ui_contraste`; `pbbMas()`, `pbbUiAplica()`; SOS → `sosRap()`, IA → clic en `#iafab`; sube `#navtab`/`#navdtab` y `#iafab` la altura de la barra; alto contraste con filtro en `#app`, `#sheetc` y cabecera, no en `body`) |
| Barras laterales compactas (v1332) | `nav-compacta.js` (v1335: `ajustaAmbas()` mide las dos barras —filas y rótulos— y pone el MISMO `--hkS` (el menor que necesitan) y la MISMA altura `--hkH` (la mayor) en `#nav` y `#navd`, ambas en 2 columnas · v1334: `#navd.nd2` en rejilla de 2 columnas, `--hkS` por filas —cada rótulo Accesos/Admin empieza fila— entre 40 y 76 px; la letra la ajusta `nav-derecha.js` con base 11 px · v1333: se calcula siempre, también con la barra cerrada, con `max-height` y la separación real entre botones (`offsetTop`), sin medir lo que ya ocupa; al abrir `#nav` —botones directos— o `#navd` —`.hki`—: `--hkS` = alto disponible (cabecera → pie de la barra, `max-height`) / nº de botones, entre 34 y 61 px, y reduce si aún se desborda; clases `hkc`/`hkcs`; `html.navAb` oculta `#bbar`) |
| Hilo del diagnóstico (v1285) | `res-recalculo.js` (`regQA` guarda en `i.agRc.hist`; `histDe` lo reconstruye desde Observaciones; `hiloHTML` lo pinta dentro de `agRcPinta`). |
| Guía de campo en el chat (v1286) | `agente-guia.js` (`agGuiaPinta` cada 2 s y al pintar el recálculo; `agGuiaTexto` → campo `guia` del recálculo en `res-recalculo.js`). Usa `_croqLista` (index.html), `croquisPuente`, `anaOT(i).guia` + `gCroquisHTML`/`obsCro`, `m400CardHTML` (`manguera400.js`) y `hidrHTML` (`hidraulica.js`). Función `agente-datos`: con «guia», prioridad 1 = esa actuación. |
| Conversación del agente (v1288) | `agente-dedup.js` (oculta repetidos: `.agdup`, nota `.agdupn`); `res-recalculo.js` (`hilo`, `qKey`: preguntas fijas `.agrcqm`, respuestas `.agrca`); `agente-supervisor.js` (`ultimo` = `window.__agUltimo`: coloca el chat en tu último mensaje); `agente-guia.js` (bloque fijo arriba). |
| Texto de campo para las reglas (v1291) | `index.html` (al principio: `__oc` limpia Observaciones, `__ac` quita la RESOLUCIÓN de Actuación, `otCampo`); `alias-campo.js` (`fixOT` usa `otCampo`: anaOT, puentesOT, segOT, resetAplica, _croqLista) y cada regla que junta desc/def/com/obs usa `__oc(i.obs)`. |
| Agente (servidor) | `supabase/functions/agente-supervisor` | Seis apartados fijos, línea [ESTADO] con el estado del diagnóstico y herramientas PWA (hilos, bornas, componentes, alarmas, puentes, cámaras RCS…). Las instrucciones fijas del agente (SYSTEM) están en `agente-supervisor/sistema.ts` (v1269) para poder desplegar la función en partes de menos de 64 KB. **Puentes (v1281):** `puentesProvisionales` devuelve vacío con límite de altura y excluye los «SIN validar» salvo petición expresa; `sistema.ts` obliga a leer las alarmas (`consultar_alarma`) antes de dar un puente; `agente-croquis.js` (`puenteAplica`) no dibuja puentes sin validar (`PBB_PUENTES`, origen ≠ «pwa»), ni con límite de altura, ni si todas las alarmas dicen «No se puentea». **Puentes (v1280):** `segOT` (index.html) no marca límite con «límite … de altura» y la zona de inclinación ya no incluye «altura»; `sos-valida.js` no dibuja croquis si la actuación de la alarma dice «No se puentea»; `agente-croquis.js` (`puenteAplica`) y `puentesProvisionales` de `herramientas.ts` filtran los puentes de inclinación. **Puentes (v1270):** `index.ts` no repite la búsqueda de puentes con la pregunta fija «Analiza esta OT recién abierta…» ni en el análisis automático (`preparar`); `agente-croquis.js` (`puenteAplica`) filtra también portón y freno del túnel B. **Puentes (v1269):** `puentesProvisionales` de `herramientas.ts` (y sus copias `_shared/pbb-herramientas.ts` y `consulta-sos/herramientas.ts`) trata como genéricas «seguridad/es», «línea», «contactor», «setas», «emergencia» y «rearme». **Puentes (v1252):** en el análisis automático de una OT nueva (`agente-prepara.js`, `preparar:true`) el bloque de puentes solo se añade si la OT trae alarmas, componentes o palabras de elemento activado (FC, freno, activado, bloqueada…); una OT de cámara, iluminación o red no lleva puentes y el agente no habla de ellos. En `puentesProvisionales` (`herramientas.ts`) las palabras de lugar o lado (interior, exterior, túnel, derecha…) puntúan 0,5 y no bastan para elegir un puente: «cámara interior» ya no trae el antiatrapamiento del túnel interior |

| Cabecera siempre fija (v1397) | La cabecera es `position:fixed` (nunca se oculta al hacer scroll; en la PWA de iPhone `position:sticky` podía fallar y dejarla irse con el scroll). Se reserva su hueco con `body{padding-top:var(--hkh)}`, donde `--hkh` es la altura real del header (la calcula el constructor del header y un `setInterval`). El `#pfix` se pega justo debajo (`top:var(--hkh)`). Los sheets (z-index 9) siguen tapándola | `index.html` (bloque de estilo tras el constructor `#hk`) |
| Guía de uso en PDF | `tools/guia-uso/build_pdf.py` (portada «EN REVISIÓN», versión y fecha sacadas de «Última actualización», cada Parte en página nueva) · `tools/guia-uso/rc_pendientes.py` (regenera la Parte E desde `docs/revisiones-campo.json`; con un export JSON de la tabla `revision_campo` añade su estado y las dudas DC; la lista «Otras comprobaciones abiertas» se edita en `OTRAS`) | `python3 tools/guia-uso/build_pdf.py [salida.pdf]` |

## C-SKILL · Skill de campo «pbb-tke» (asistente en Claude libre)

La **skill `pbb-tke`** es un asistente técnico de campo que se usa **en la app de Claude** (chat libre / «Claude libre»), **aparte de la PWA**. Lleva una **copia de los datos verificados de la PWA** (hilos, bornas, borneros, componentes, alarmas, reglas y tensiones), generada con `tools/skill/genera.py`, y responde en castellano como técnico experto de TKE a un técnico que está delante de la pasarela con el polímetro. No sustituye el timbrado ni la PWA: es una ayuda portátil con los mismos datos.

- **Cómo trabaja:** antes de dar un hilo, borna, recorrido o código lo **busca** (`scripts/buscar.py` o los ficheros de `references/`). Prioridad de fuentes: `reglas.md` (confirmado en campo) > señales/borneros/componentes > conocimiento general; lo que no esté en los datos lo marca como «no confirmado en la PWA». Va **una comprobación cada vez** (instrumento · **BORNERO:borna** · condición de máquina · valor esperado) y espera el resultado.
- **Reglas que no rompe:** FC de seguridad ≠ límite de trabajo; capota = dosel (**C-S15** izq. / **C-S16** dcha.; **el C-S4 no existe**); 24 V de campo = hilo **189**, 0 V = hilo **205**, 24 V ±5 % como criterio TKE; planos por PBB (504/508 → PBB_504; 507 → su esquema; resto → rev. J); en la Magelis la alarma de **FALLO** es la prioritaria; cada OT es un caso independiente.
- **Puentes provisionales (v1398):** cuando el técnico **pide el puente provisional**, la skill **se lo presenta** (ya no solo dice que existe): con el elemento de seguridad activado, el puente va **con hilo en la entrada/salida de su módulo PLC** (normalmente `.1 ↔ .2` UT del canal), localizando el **BORNERO:borna** por el elemento. Siempre con sus **condiciones obligatorias**: en **MANUAL**, **compañero vigilando**, **etiqueta** (nº de OT y hora), **autorización del Responsable de Turno**, y **nunca se cierra la OT con puentes**. **Nunca** se puentean **E-A6 → E-K0/E-K0.1** ni las **setas de emergencia**. Solo sirve para **trasladar la PBB a zona segura**.
- **Referencias de la skill:** `reglas.md` (reglas y procedimientos validados), `senales-plc.md` (229 señales borna a borna), `borneros.md` (20 borneros), `componentes.md` (383 componentes), `alarmas.md` (217 alarmas/eventos), `revisiones-campo.md` (RC pendientes), `tensiones-24v.md` (24 VDC / 0 VDC), `advertencias-hmi-magelis.md`.
- **Regenerar la skill:** `tools/skill/genera.py` (vuelca los datos de la PWA a `references/`). No confundir con el **«💬 Claude libre» de la PWA** (Parte A6), que es un modo de chat **dentro** de la app y es otra cosa.

**Reglas de la casa para cambios**

- Cada cambio sube la versión (`__APPV` y `version.json`), y los avisos de versión nueva salen en la franja verde.
- Cada cambio de una pantalla se anota en esta guía.

---

# PARTE D · LÓGICA COMPLETA, FASES DEL DESARROLLO Y OBJETIVO FINAL

## D1. Objetivo final de la aplicación

Una herramienta de diagnóstico en campo para las pasarelas PBB TKE de Barajas (T4 / T4S), en el móvil del técnico, que:

1. **Saca la PBB ya** cuando hay un elemento de seguridad activado: puente provisional validado de la PWA (o soltar hilo) con su croquis del módulo PLC, condiciones y cómo revertirlo.
2. **Resuelve la avería** con la menor cantidad de pasos: alarma → señal del PLC → elemento de campo → recorrido borna a borna, con una comprobación cada vez (instrumento, puntas, condición y valor esperado).
3. **Registra y cierra la OT** con horas, actuación, observaciones, informe y supervisor de cierre (nunca con puentes puestos).
4. **Aprende de campo**: cada duda o discrepancia con los planos se convierte en revisión en campo (RC / DC); lo confirmado pasa a la fuente verificada que usan la IA y el agente.
5. **Se comparte con toda la plantilla** sin edición, gratis y sin depender de una persona: cada técnico con su modo, su turno y, si quiere, su clave de IA.

## D2. Lógica completa (de la alarma al cierre)

| # | Paso | Qué pasa por dentro | Dónde |
|---|---|---|---|
| 1 | Registrar la OT | PBB, nº de OT, tipo, descripción de CGA y alarmas de la Magelis (marcadas en la lista o leídas de la foto). Empieza el tiempo y la cuenta atrás de CGA | A1 · `ot-sos-enlace.js` |
| 2 | Actuación (SOS) unida a la OT | La ficha se completa con síntoma, alarmas y fotos de la Magelis; el agente revisa en segundo plano qué falta (1-3 preguntas) | A1 · `agente-datos` |
| 3 | ✅ Aceptar y analizar | Motor IA (Gemini primero, Claude con aviso de coste) con la fuente verificada de la PWA: alarmas separadas (campo / operación) y cadena causal (origen → consecuencias) | A5 · `consulta-sos` |
| 4 | El agente observa el análisis | Revisa la resolución, valida o sustituye la primera actuación de las reglas y da las prioridades de campo. Mientras, la ficha queda cerrada; al terminar pita dos veces y se abre | A3 · `primera-agente.js` · `res-recalculo.js` |
| 5 | Primera actuación (caja roja) | Puente provisional validado / soltar hilo con croquis, o la actuación prioritaria del agente | A3 |
| 6 | Guía de campo de la OT | Solo las cajas con ≥ 90 % para esa avería; Actuación prioritaria con la inspección completa cable a cable; el agente avisa de cajas ocultas que podrían interferir | A4 · `guia-80.js` |
| 7 | Medidas y fotos en campo | El técnico escribe tensiones y observaciones en el chat del agente y añade fotos del PLC en Editar OT. El agente actualiza el estado del diagnóstico (bornas OK, fallo, hipótesis) y propone la siguiente comprobación | A6 · `fotos-plc.js` · `agente-supervisor` |
| 8 | Recálculo conversado | **Máximo 5 preguntas**, una cada vez («Pregunta n de 5»); las respuestas van a Observaciones y la IA se recalcula sola. Con certeza ≥ 99 % o tras la 5.ª respuesta el agente deja de preguntar y **afirma el diagnóstico final** (avería, certeza y comprobación que lo confirma), que va a Observaciones y a «RESOLUCIÓN:» de la Actuación | A6 · `res-recalculo.js` |
| 9 | Cierre CGA | Supervisor de cierre: puentes retirados, horas coherentes, prueba funcional y observaciones | A7 · `agente-ot.js` |
| 10 | Histórico y aprendizaje | En el cambio de turno la OT cerrada pasa al histórico; las dudas y discrepancias quedan como RC / DC y lo confirmado vuelve al agente como «CONFIRMADO EN CAMPO» | B · Campo · `revisiones-campo.js` |

**Fuentes de conocimiento, por orden de prioridad**

1. **Confirmado en campo** (revisiones RC / DC confirmadas y resoluciones validadas N4-xx).
2. **Fuente verificada de la PWA**: cableado borna a borna (rev. J, 504 y 507) con sus correcciones de campo, borneros, componentes con fotos, catálogo de alarmas, puentes validados y reglas. Se sincroniza sola al servidor (tabla `pbb_conocimiento`) al abrir la PWA en modo Administrador.
3. **Planos y manuales indexados** (lectura OCR por página y folio): evidencia documental; si discrepan de la PWA se muestran las dos.

## D3. Fases del desarrollo

| Fase | Contenido | Estado a 13/12/2026 |
|---|---|---|
| 1 · Base operativa | Registro de OT, Panel de control, Seguimiento, turnos y modos, cuenta atrás de CGA, histórico por cambio de turno, importación de hojas manuscritas, mantenimiento preventivo, gestión | ✅ En uso; ajustes de aspecto |
| 2 · Diagnóstico | Guía de campo por OT, primera actuación y puentes con croquis, Check de borneros, Planos, Componentes de campo, SOS con fotos de la Magelis, Resolución IA (Gemini / Claude), manos libres | ✅ En uso; afinando el filtro de cajas (90 %) |
| 3 · Agente supervisor y validación en campo | Agente con herramientas de la PWA, estado del diagnóstico, recálculo conversado, primera actuación revisada por el agente, fotos del PLC interpretadas, supervisor de cierre, documento Safety, revisiones RC / DC, examen de técnicos | 🔄 **Fase actual**: probando en averías reales y cerrando las RC de la Parte E |
| 4 · Documentación | Guía de uso viva (este documento), capturas 📷, caso práctico completo, PDF de revisiones | 🔄 En curso: faltan capturas y el caso práctico (A8) |
| 5 · Paso a producción | Reactivar contraseñas y códigos de acceso; solo el administrador acepta el coste de Claude (técnicos solo Gemini); funciones de IA solo con sesión iniciada; compartir con la plantilla sin edición y ocultar la cuenta del administrador en la dirección; documentación de AAA y convertidores de 400 Hz para el agente | ⏳ Pendiente: se activa cuando el administrador lo indique |

**Condiciones para pasar a producción (lista de revisión)**

- [ ] RC de seguridad (setas, FC, antiatrapamientos, portón, bordes, bumpers) comprobadas en campo y confirmadas (Parte E).
- [ ] Documento **Safety** revisado en campo: recorridos de E-A8 / E-A9 / E-A10 y potencia de E-K0 / E-K0.1.
- [ ] Puentes provisionales de la lista revisados uno a uno con su croquis.
- [ ] Al menos un caso práctico completo documentado con capturas (A8).
- [ ] Accesos, permisos de IA y modo solo lectura para la plantilla activados.


## D4. Arquitectura funcional del simulador y de la PWA

La PWA está pensada por **capas**: cada una se apoya en la de abajo y no duplica sus datos.

| Capa | Qué es | Dónde vive |
|---|---|---|
| 1 · Datos | OT, históricos, causas, revisiones, mantenimientos, errores, geo, presencia | Supabase (+ espejo local para trabajar sin cobertura) |
| 2 · Netlist enriquecido | El cableado del esquema trazado como datos (E/S del PLC borna a borna) | `cableado.js` + `cableado-revj.js` + `cableado-fix.js` + `cableado507.js` |
| 3 · Índice de planos | Borneros, mangueras, componentes y folios derivados del netlist y del texto del esquema; PDFs de los planos | `borneros.js`, `borneros-doc.js`, `componentes.js`, visor de PDF (`allPdf`) |
| 4 · Simulador de tensiones (Check) | «Ejecuta» una cadena: propaga 24 V / 0 V, contactos conmutables, potencia y analógicas | `simulador.html` (`simulate()`) |
| 5 · Grafo eléctrico semántico | Une todo el netlist en un grafo único con niveles y recorrido | `grafo-electrico.js` |
| 6 · Análisis por OT | De la alarma al recorrido borna a borna con valor esperado | `anaOT`, `analisis-canal.js`, `medir-ruta.js`, `diagnostico.js` |
| 7 · Localización de averías | Línea de seguridades, motor de propagación (tramo roto desde medidas) | `red-seguridad.js`, `pbbCorte` |
| 8 · Agente / IA | Diagnóstico oficial (caja IA) y agente supervisor con las herramientas de la PWA | `res-claude.js`, `agente-*.js`, edge functions |
| 9 · Interfaz | Guía de campo, Panel, Seguimiento, Check, vistas y gestos | el resto de scripts |

### D4.1 · Netlist enriquecido
`window.CABLEADO` es el cableado **trazado automáticamente del esquema general rev. J** (base rev. D, entradas E-A9 a rev. J, parches de campo), con la variante propia de la **PBB 507** (`cableado507.js`). Cada clave es `módulo|borna|folio` (p. ej. `E-A8|5.1|68`) y su recorrido `n` es la **cadena de nodos** desde la entrada del PLC hasta el elemento de campo. Cada nodo lleva **componente/bornero, pin, nº de hilo, color, sección y folio** — por eso es «enriquecido»: no es una lista de hilos, es el recorrido con su significado eléctrico. Cubre las **E/S del armario (E-A0…E-A10) y del pupitre (P-A1…P-A6)**, unas **225 entradas** en **43 folios**.

### D4.2 · Indexación de planos
El índice **no se teclea a mano**: se **deriva del netlist**. `borneros.js` arma cada bornero (qué hilo llega, qué manguera/conductor sale y hacia dónde) desde CABLEADO más los regleteros de alimentación; `borneros-doc.js` añade las bornas que el esquema solo cita en notas (circuitos de servicio); `componentes.js` guarda la ficha de cada elemento de campo. Se distingue **folio del esquema** de **página del PDF**, y cada PBB usa su juego de planos (general rev. J; 504/508; 507). Los PDF de los planos se guardan y se listan con `allPdf`, y el análisis de cada OT trae su contexto de planos (`planosCtx`).

### D4.3 · Simulador de tensiones (Check)
`simulate()` **ejecuta una cadena**: parte del origen de +24 V y va propagando la tensión nodo a nodo hasta la entrada del PLC; si un **contacto está abierto**, de ahí hacia el PLC cae a 0 V. Tiene **fase 1** (24 V de E/S), **fase 2** (potencia: red 400 V y SAI 230 V desde el CBTH, con enlace a las protecciones: si la protección que alimenta un común está abierta, toda la cadena queda a 0 V), y tratamientos de **analógicas** y **masas (GND)**. Los contactos son **conmutables** (what-if): se abre uno y se ve cómo cambian las tensiones.

### D4.4 · Grafo eléctrico semántico
`grafo-electrico.js` une **todo** el netlist en **un solo grafo**: los **nodos** son entradas del PLC, bornas de bornero y componentes de campo; las **aristas** son los **hilos** (con nº, color y folio). Tiene **tres niveles semánticos**:

- **Físico** — bornas y hilos (el cable real): las bornas de los borneros.
- **Funcional** — los componentes de campo que **actúan** (contactos, finales de carrera, relés, sensores).
- **Lógico** — las **E/S del PLC** y su canal / alarma.

El grafo es **bidireccional** (cada hilo se puede recorrer en los dos sentidos) y **multipágina** (una borna compartida enlaza cadenas y **folios distintos**, así que el recorrido salta de página a página siguiendo el cobre). `pbbGrafoCamino(a,b)` da el camino eléctrico entre dos nodos cruzando folios; `pbbGrafoCadena`, `pbbGrafoNodo`, `pbbGrafo` y `pbbGrafoCobertura` dan la estructura y la cobertura. Tamaño actual: **~700 nodos · 644 aristas · 229 cadenas · 300 borneros · 177 componentes · 43 folios**.

### D4.5 · Motor de propagación (localización del corte)
`pbbCorte(clave, medidas)` es el **localizador de averías**: una cadena de seguridad es una **serie** (con todo cerrado, 24 V en cada punto hasta el PLC). Dadas las **medidas** del técnico (24 V / 0 V en los puntos que haya medido), el motor **sitúa el corte entre el último 24 V y el primer 0 V**, propone la **siguiente medida por bisección** para acotarlo y da un **nivel de confianza**. En la vista **Red de seguridades** cada cadena tiene **🔎 Localizar el corte con medidas**; el **agente** recibe la secuencia de confirmación (`pbbRedCtx`). *(Ojo: el localizador es `pbbCorte`; `pbbDiag` es el diagnóstico oficial de `diagnostico.js`, son cosas distintas.)*

## D5. Estado del desarrollo del grafo y el motor (a 20/12/2026)

| Pieza | Estado | Detalle |
|---|---|---|
| Netlist enriquecido de E/S del PLC | ✅ | 225 entradas · 43 folios · armario y pupitre · con variante 507 |
| Índice de borneros / componentes | ✅ | Derivado del netlist + notas del esquema + fichas de componente |
| Simulador de tensiones (Check) | ✅ | Fase 1 (24 V), fase 2 (potencia), analógicas y GND; contactos conmutables |
| Grafo semántico unificado | ✅ | ~700 nodos; niveles físico/funcional/lógico; bidireccional; multipágina |
| Recorrido eléctrico entre nodos | ✅ | `pbbGrafoCamino` cruza cadenas y folios |
| Motor de propagación / tramo roto | ✅ (prototipo) | `pbbCorte`: localiza el corte desde medidas y propone la siguiente, con confianza |
| Localizador en la vista Red + apoyo al agente | ✅ | Botón 🔎 por cadena; `pbbRedCtx` al agente |
| Cobertura de la línea de seguridades validada en campo | 🔄 | ~24 % de cadenas «validadas»; el resto «según esquema» o «en revisión» |
| Netlist de **circuitos de servicio** (iluminación, enchufes, focos, gálibos) | ⏳ | Parcial en `borneros-doc.js`; falta llevarlos al grafo como cadenas |
| Netlist de **potencia** (distribución 400 V / SAI) como datos del grafo | ⏳ | Hoy vive en la lógica del Check, no como nodos/aristas del grafo |
| Objetivo **99 % de toda la máquina** | ⏳ | Se alcanza **completando el netlist** (servicio + potencia) y **validando cadenas en campo**; no es cuestión de código, el motor ya está listo para ese dato |

### D5.1 · Estado de la digitalización de planos al grafo

El esquema rev. J tiene **97 folios**; el netlist `CABLEADO` cubre las E/S del PLC (folios **52–88**). Con lo transcrito a mano, el grafo toca ya **65 folios** (de los 97; el resto son portadas, índices y páginas de símbolos sin circuito, más alguna variante de iluminación ya representada por sus borneros). El netlist eléctrico está **completo de punta a punta**; lo que falta para el 99 % ya no es transcribir, sino **timbrar en campo**:

- **Potencia, fuente y motores**: **Hecho (toda la cadena de potencia, del enchufe al motor)**: folios **29, 36, 37** (fuente 24 VDC, `red-fuente.js`); **9, 13, 14, 15, 18, 31** (acometida 400 V + SAI + distribución + tierras + monofásica + variadores, `red-potencia.js`); y **26, 27, 32-35** (motores de traslación, capota, portón, suelo, bomba hidráulica y cabina, `red-motores.js`). Cada motor es trazable desde la acometida: **CBTH → E-S0 → E-K0 → … → E-U1 → T-M1** (traslación), **CBTH → E-K3 → H-M1** (bomba), **E-K0.1 → E-Q4 → C-M4** (capota)… Los folios 6, 7 y 8 son páginas de **símbolos** (no se transcriben).
- **Pupitre / RCC**: **Hecho**: folios **38** (24 V del pupitre) y **43** (lazo de setas CP-S5/H-S3/H-S4 → E-A8), en `red-pupitre.js`; la botonera y los selectores ya estaban en el netlist (folios 71/72/80). El folio 46 «Luces de flash» es señalización (no se transcribe).
- **Servicio**: **Hecho**: folios **16** (2ª barra de tierras E-X91), **19** (iluminación túnel/escalera), **23** (enchufes), **25** (cámara) y **90** (foco Cotelo), en `red-servicio.js`.

El netlist de transcripción está **cerrado**. El único camino que queda hacia el 99 % real es el **timbrado en campo**, y ya tiene su herramienta: el **Plan de timbrado** (Check → 🔧). Ahí están, en una sola lista priorizada, las cadenas de seguridad, las **RC pendientes** (no se obvian: entran como comprobaciones) y los chequeos de potencia/motores/servicio. Cada medida que confirma el técnico sube el **% de timbrado real** y lo confirmado pasa a ser la fuente fiable para el agente y la IA.
- **Potencia 400 V / SAI**: acometida y protecciones (CBTH, variadores, frenos).
- **Servicio**: iluminación, enchufes, focos, gálibos (varios folios &lt; 52).

El grafo alimenta **al agente y a la IA** (`pbbRedCtx` en `ctxOT` y en `res-claude`), incluida la alimentación 24 V soldada; así cada folio nuevo cuenta en el diagnóstico sin tocar más código.

Flujo por folio: se lee la página del PDF, se transcriben sus conexiones a `RED_EXTRA` (con hilo, color y folio) y se fusionan al grafo. Cada folio nuevo queda **«según esquema rev. J»** hasta timbrarlo en campo. Los contactores y bornas compartidos (p. ej. E-X68, E-K0) **enlazan** los folios nuevos con lo que ya había (multipágina).

**En una frase:** la columna vertebral (netlist enriquecido + simulador de tensiones + grafo semántico bidireccional y multipágina + motor que localiza el corte) **ya existe y funciona** sobre las E/S del PLC; para llegar al 99 % de toda la máquina falta **digitalizar al grafo los circuitos de servicio y la potencia** e **ir validando cadenas en campo** (eso es lo que mide la Parte E).


---

# PARTE E · REVISIONES PENDIENTES EN CAMPO

<!-- RC-INICIO -->
_Revisiones en campo sin confirmar a **17/12/2026**: 22. Fuente: `docs/revisiones-campo.json` (botón **Campo** de la PWA). Cada una se marca **✔ Hecha** en campo con lo encontrado y el administrador la **✅ Confirma**; lo confirmado pasa al agente como «CONFIRMADO EN CAMPO»._

## E1. Resumen

| ☐ | RC | Dónde | Estado | Fecha |
|---|---|---|---|---|
| ☐ | **RC-001** | E-A1 · 3.1 | pendiente | 30/11/2026 |
| ☐ | **RC-002** | E-A1 · 4.1 | pendiente | 30/11/2026 |
| ☐ | **RC-004** | E-A9 · 1.1 | pendiente | 30/11/2026 |
| ☐ | **RC-007** | P-A5 · 1.4 | pendiente | 30/11/2026 |
| ☐ | **RC-008** | P-A5 · 2.4 | pendiente | 30/11/2026 |
| ☐ | **RC-009** | P-A5 · 3.1 | pendiente | 30/11/2026 |
| ☐ | **RC-010** | P-A5 · 5.1 | pendiente | 30/11/2026 |
| ☐ | **RC-011** | P-A5 · 6.1 | pendiente | 30/11/2026 |
| ☐ | **RC-012** | P-A5 · 5.4 | pendiente | 30/11/2026 |
| ☐ | **RC-013** | P-A6 · 7.1 | pendiente | 30/11/2026 |
| ☐ | **RC-016** | ACR | pendiente | 30/11/2026 |
| ☐ | **RC-017** | CBTH · X2 / X61 | pendiente | 30/11/2026 |
| ☐ | **RC-018** | AO | pendiente | 30/11/2026 |
| ☐ | **RC-019** | AO | pendiente | 30/11/2026 |
| ☐ | **RC-020** | E-A8 · 5.1 / 5.2 | pendiente | 01/12/2026 |
| ☐ | **RC-021** | H-X51 · H-X51:24 / 25 | pendiente | 01/12/2026 |
| ☐ | **RC-022** | H-X51 · H-X51:27 | pendiente | 01/12/2026 |
| ☐ | **RC-023** | Borneros de servicio · varios (ver «revisar en campo» en el simulador) | pendiente | 01/12/2026 |
| ☐ | **RC-024** | E-A10 · IN02S · P-X92.1:14-29-15 | pendiente | 01/12/2026 |
| ☐ | **RC-025** | E-A9 · IN02S · 5.1 · 6.1 · 8.1 (antiatrapamientos) y E-A10 4.1 (SS-B15) | pendiente | 01/12/2026 |
| ☐ | **RC-027** | CAJA BORDE · ida / retorno (bucle E-U5 · H-X51:21-22) | pendiente | 02/12/2026 |
| ☐ | **RC-028** | CON-ELEV / T-CON10 · pin 1 (ida del bucle E-U5 · H-X51:21) | pendiente | 09/12/2026 |

## E2. Ficha de cada revisión

<div class="rc" markdown="1">

### RC-001 · E-A1 · 3.1 · LED 2.1

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** PLC_RCS: «válvula SUBIR elevación»; rev. J: «BAJA 1 ELEVACIÓN» (DON09, hilo 600). Se deja la rev. J.

**Qué comprobar en campo:** Etiqueta y destino del hilo de E-A1 3.1: ¿válvula de subida o primera válvula de bajada? Mirar qué LED se enciende al subir y al bajar la PBB.

**Resultado anotado:** PBB 564 (17/12/2026, parcial): en E-A1 borna 3.1 hay hilo 600 rojo (como la rev. J). Falta ver qué LED se enciende al subir y al bajar la PBB.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-002 · E-A1 · 4.1 · LED 2.2

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** PLC_RCS: «válvula BAJAR elevación»; rev. J: «BAJA 2 ELEVACIÓN» (DON10, hilo 601). Se deja la rev. J.

**Qué comprobar en campo:** Junto con RC-001: al BAJAR la PBB, ¿se encienden los LED 1 y 2 del módulo 2 de E-A1, o solo el 2?

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-004 · E-A9 · 1.1 · LED 1.1

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** PLC_RCS: «AUTORIZACIÓN COLUMNA»; rev. J: «pulsador luminoso OK retirada PBB H-S11» (DIS01, hilo 680). Se deja la rev. J (no se puentea).

**Qué comprobar en campo:** Etiqueta del hilo de E-A9 1.1 y si el LED 1 del módulo 1 se enciende al pulsar «OK retirada PBB» en el pupitre.

**Resultado anotado:** PBB 564 (17/12/2026, parcial): E-A9 borna 1.1 lleva hilo 680; LED 1 del mód. 1 apagado en reposo, LED 2 encendido. Falta pulsar el «OK retirada PBB» (H-S11) y ver si enciende.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-007 · P-A5 · 1.4 · LED 1.3

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Suelo sube derecha → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.

**Qué comprobar en campo:** Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-008 · P-A5 · 2.4 · LED 1.4

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Suelo sube izquierda → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.

**Qué comprobar en campo:** Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-009 · P-A5 · 3.1 · LED 2.1

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Sensores presencia de avión → soltar hilo (folio 85). Sale de la regla del estado en reposo, sin validar en campo.

**Qué comprobar en campo:** Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-010 · P-A5 · 5.1 · LED 3.1

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Brazo autonivelador contacto → soltar hilo (folio 86). Sale de la regla del estado en reposo, sin validar en campo.

**Qué comprobar en campo:** Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-011 · P-A5 · 6.1 · LED 3.2

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Brazo autonivelador arriba 2 → puente 6.1 ↔ 6.2 (+24 V) (folio 86). Sale de la regla del estado en reposo, sin validar en campo.

**Qué comprobar en campo:** Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-012 · P-A5 · 5.4 · LED 3.3

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Brazo autonivelador arriba 1 → puente 5.4 ↔ 5.5 (+24 V) (folio 86). Sale de la regla del estado en reposo, sin validar en campo.

**Qué comprobar en campo:** Confirmar con la PBB en servicio el estado del LED y que la actuación saca la pasarela.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-013 · P-A6 · 7.1 · LED 4.1

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** PLC_RCS: «PULSADOR LUMINOSO OK RETIRADA PBB» (apagado); rev. J: láser detector de ala DIG OUT 3 «velocidad lenta» (DIN13). Se deja la rev. J. Va con RC-004 (en el PLC_RCS el OK retirada está aquí y E-A9 1.1 es «autorización columna»).

**Qué comprobar en campo:** Qué hay cableado en P-A6 borna 7.1: el pulsador OK retirada PBB (H-S11) o la salida del láser de ala. Pulsar «OK retirada PBB» y ver si se enciende P-A6 mód. 4 LED 1 o E-A9 mód. 1 LED 1.

**Resultado anotado:** PBB 564 (17/12/2026, parcial): el pulsador «OK Handling» enciende P-A6 mód. 3 LED 4 (correcto, como la app). Falta: pulsar «OK retirada PBB» y ver qué LED enciende, y si hay hilo en P-A6 borna 7.1.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-016 · ACR

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Caja de bornas de 40 bornas (1-15 + PE 16 · 17-39 + PE 40) en el tren de rodaje, unida al armario AO por la manguera ACRAO-W1. No aparece en el esquema PBB 504/508, ni en el CBTH 504, ni en el AAA (PCA RDX 1520-4UG).

**Qué comprobar en campo:** Etiqueta de la regleta (código +ACR-X…), a qué va cada manguera que sale (cuántas y su rótulo) y la relación con las señales AO del CBTH (X3:25-43).

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-017 · CBTH · X2 / X61

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** El plano del CBTH llama X2 al regletero de señales de la pasarela; el esquema PBB lo llama +CBTH-X61. Las bornas coinciden por función (8-9 seta AO, 13 desbloqueo AO, 16 bloqueo seta AO…). La PWA los trata como el mismo.

**Qué comprobar en campo:** Etiqueta real del regletero en el armario CBTH (X2 o X61) y que la borna 13 lleva el desbloqueo AO hacia E-X61:13.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-018 · AO

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** No hay plano del armario AO. La PWA deduce su cableado del CBTH (X3:25-44): selector DESBLOQUEO «400Hz-PBB-PCA» → X3:38, MARCHA/PARADA A/A → X3:32/33, selector NB/WB/1T → X3:34/35/36, ENROLLAR/DESENROLLAR manguera A/A → X3:43/44.

**Qué comprobar en campo:** Que cada mando del AO llega a su borna del CBTH X3 (medir 24 V al accionarlo) y de dónde salen los pilotos SERVICIO/ALARMA de 400 Hz, PCA y PBB. Conseguir el plano del AO (AENA / instalador).

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-019 · AO

_Abierta el 30/11/2026 · estado: **pendiente**_

**Qué pasa:** Mandos del AO que no aparecen en el CBTH X3: selector REFRIGERACIÓN/CALEFACCIÓN, pilotos MANGUERA RECOGIDA / COMPLETAMENTE EXTENDIDA y pulsadores ENROLLAR/DESENROLLAR del 400 Hz. Irían directos a la PCA o al recogedor 400 Hz (quizá por la caja +ACR del tren de rodaje, RC-016).

**Qué comprobar en campo:** A dónde van esos mandos: seguir sus hilos desde el AO (¿manguera ACRAO-W1 a la caja +ACR, a la PCA o al recogedor del 400 Hz?).

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-020 · E-A8 · 5.1 / 5.2 · LED 3.1

_Abierta el 01/12/2026 · estado: **pendiente**_

**Qué pasa:** El plano se leyó como H-X51:3 y H-X51:12 con los conductores 12/13 cruzados. Se corrige a H-X51:12 (EH-W1 cond. 12, H-W11 BK) y H-X51:13 (EH-W1 cond. 13, H-W11 GY 285), como el resto de la manguera EH-W1 (mismo número de conductor y de borna en E-X55 y H-X51).

**Qué comprobar en campo:** En la caja de elevación H-X51: ¿el F.C. de traslación H-S1 (manguera H-W11) entra por las bornas 12 (BK) y 13 (GY, hilo 285)? ¿Llegan a E-X55:12 y E-X55:13?

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-021 · H-X51 · H-X51:24 / 25

_Abierta el 01/12/2026 · estado: **pendiente**_

**Qué pasa:** En el folio 44 (electroválvulas) el texto del plano cita H-X51:24 y H-X51:25 junto al 0 V (205) y la tierra GNYE de las mangueras H-W6…H-W10. Se han puesto 24 = 0 V común de las electroválvulas (continúa a H-X51:23) y 25 = PE. Foto de la caja de elevación (01/12/2026): la regleta H-X51 tiene bornas verde-amarillo (PE) en la zona 24-25; comprobar si la 24 también es PE.

**Qué comprobar en campo:** En la caja de elevación: ¿a qué bornas llegan los BU (0 V) y los GNYE (PE) de las electroválvulas H-Y1…H-Y5? ¿Hay puente 24 → 23?

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-022 · H-X51 · H-X51:27

_Abierta el 01/12/2026 · estado: **pendiente**_

**Qué pasa:** En el folio 61 (frenos y límites de traslación) salen H-X51:26, 27 y 30 con el +24 V (189) de las mangueras H-W19 y H-W20. Los datos llevan todos los retornos 189 a la 26; se ha añadido la 27 como +24 V común puenteado.

**Qué comprobar en campo:** ¿Qué retornos 189 de H-W19 (motor izquierdo T-S5/T-S6) y H-W20 (motor derecho T-S7/T-S8) van a la 26 y cuáles a la 27?

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-023 · Borneros de servicio · varios (ver «revisar en campo» en el simulador)

_Abierta el 01/12/2026 · estado: **pendiente**_

**Qué pasa:** Se han añadido 193 bornas de iluminación, enchufes, focos, gálibos, lunetas, capota, portón, suelo basculante, suelo térmico, motores de cabina, bomba, frenos, megafonía, flash, semáforo y señales al CBTH (E-X53, E-X54, E-X56, E-X57, E-X59, E-X68.1, E-X70, E-X78, C-X51, C-X55, ET-X51, H-X52, IT-X50, IT-X52, MT-X51, P-X50, P-X51, P-X55, P-X60, P-X92, P-X92.1, P-X92.3, C4-X64, CBTH-X60). El circuito de cada grupo es seguro; el orden exacto de algunas bornas dentro del grupo no.

**Qué comprobar en campo:** Al pasar por cada caja, cotejar las bornas marcadas «revisar en campo» (fases, neutro y PE de motores, capota, portón, cámara, megafonía, semáforo y señales P-X60 / CBTH-X60).

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-024 · E-A10 · IN02S · P-X92.1:14-29-15 · LED 2.1

_Abierta el 01/12/2026 · estado: **pendiente**_

**Qué pasa:** El bumper lateral izquierdo de cabina (C-B29 + C-B30 en serie, E-A10 2.1) no tiene alarma propia en el catálogo de la Magelis. Se ha asociado a 262 «Parada por detección lateral» (ya estaba) y también a 015 «Bumper del ala activado» (que la app tenía solo con el láser de ala). En la 015 la primera actuación mira el LED de E-A10 2.1 antes de ir al láser. 01/12/2026: confirmado el concepto (bumper de ala = bordes o bandas que protegen la cabina contra el fuselaje, no el radar de ala); en la app la 015 ya no lleva al láser de ala. Falta ver en campo que la 015 apaga el LED de E-A10 2.1.

**Qué comprobar en campo:** Pisar el bumper lateral izquierdo de cabina (con la PBB parada y segura) y anotar qué alarma da la Magelis: 015, 262 u otra. Confirmar también en el manual RCS.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-025 · E-A9 · IN02S · 5.1 · 6.1 · 8.1 (antiatrapamientos) y E-A10 4.1 (SS-B15) · LED 2.1

_Abierta el 01/12/2026 · estado: **pendiente**_

**Qué pasa:** En el portón C-S9 (E-A8 1.1, sensor de 3 hilos sin hilo en la n.2) el puente a UT funciona (hilo 377 soltado, 1.1 ↔ 1.2: sin 108 y LED 1 encendido). Los antiatrapamientos (E-A9 2.1 / 5.1 / 6.1 / 8.1) y la puerta de servicio SS-B15 (E-A10 4.1) están en la misma situación y la app sigue dibujando IN ↔ +24 V hilo 613.

**Qué comprobar en campo:** Con el elemento activado, soltar y aislar el hilo de campo de la entrada y probar el puente IN n.1 ↔ UT n.2: anotar si se quita la alarma y se enciende el LED sin fallo. Si funciona, pasar esos puentes a UT como en el portón.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-027 · CAJA BORDE · ida / retorno (bucle E-U5 · H-X51:21-22)

_Abierta el 02/12/2026 · estado: **pendiente**_

**Qué pasa:** Entre el conector de bordes CON-ELEV y el bornero H-X51:21-22 hay una caja de conexiones intermedia (CAJA BORDE) al lado del motor de la rueda derecha, que no sale en el folio 41. Tiene 3 prensaestopas: uno a la izquierda (cable negro) y dos a la derecha (cables grises FACAB EFK 300 P 2×1 mm²). El plano da H-W18 como H07RN-F 3×1,5 BN/BK de H-X51 al conector. En la app: H-X51:21 → H-W18 → CAJA BORDE:1 → CON-ELEV … CON-ELEV → CAJA BORDE:2 → H-W18 → H-X51:22.

**Qué comprobar en campo:** Abrir la CAJA BORDE: ¿qué cable sube a H-X51 (¿el negro, H-W18?) y cuál va a CON-ELEV? ¿Para qué es el segundo cable gris? Anotar la numeración de bornas o empalmes de dentro (ida = H-X51:21, retorno = H-X51:22) y colores. Foto del interior para la ficha.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-028 · CON-ELEV / T-CON10 · pin 1 (ida del bucle E-U5 · H-X51:21)

_Abierta el 09/12/2026 · estado: **pendiente**_

**Qué pasa:** En el cableado de la PWA (folio 41) el tramo CAJA BORDE → conector de bordes figura como «T-CON10:1», y T-CON10 vuelve a salir entre T-B5 y T-B6 (pines 3 y 2). El resto de la documentación de la app (examen, componentes, simulador) dice CON-ELEV → T-B5 → T-CON10 → T-B6: dos conectores distintos. Puede que el plano llame T-CON10 a los dos o que CON-ELEV sea otra referencia.

**Qué comprobar en campo:** En el tren de ruedas: ¿cómo se rotula el conector al que llega H-W18 desde la CAJA BORDE (CON-ELEV o T-CON10)? ¿Es el mismo conector que une el delantero T-B5 con el trasero T-B6 o son dos? Anotar referencia, nº de pines y qué pin es ida (H-X51:21) y retorno (H-X51:22). Foto del rótulo.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

<div class="rc" markdown="1">

### RC-029 · 013 Alarma de seguridad principal · CBTH-X61:9 / manguera ECBTH-W

_Abierta el 20/12/2026 · estado: **pendiente**_

**Qué pasa:** En una OT de la PBB 537 con alarma **013 «Alarma de seguridad principal»**, el diagnóstico guardado (la resolución de la caja IA, hecha por Gemini de reserva, y la «RESOLUCIÓN» anotada en la Actuación, al 99 %) sitúa la avería en una **vena floja en CBTH-X61:9** de la **manguera ECBTH-W**, tratada como bucle de seguridades de 24 V. En los **datos verificados de la PWA no aparece ese recorrido**: la línea de seguridades va por el **hilo 613 → E-X68:6 → E-A5** (24 V), y la manguera **ECBTH-W es la acometida de potencia** (400 V / SAI, borneros CBTH-X11 / CBTH-X12), no un bucle de 24 V. El bornero **CBTH-X61 no está documentado** en la PWA. El «99 %» cita, por tanto, un recorrido que no cuadra con los planos indexados.

**Qué comprobar en campo:** (1) Timbrar la línea de seguridades de la 013 desde **E-A5 / E-X68:6 (hilo 613)** hasta el elemento activado, identificándolo en el estado de alarmas de la Magelis. (2) Confirmar si existe el bornero **CBTH-X61** y, en su caso, qué son las bornas **8 y 9** y a qué manguera pertenecen. (3) Verificar si la manguera **ECBTH-W** lleva algún 24 V de seguridades o solo potencia. Anotar referencia real, bornas, hilos y foto del rótulo. Hasta confirmarlo, el diagnóstico CBTH-X61:9 **no se da por bueno**.

☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>

Resultado en campo:

<div class="esc"></div>

</div>

## E3. Otras comprobaciones abiertas (no RC)

| ☐ | Qué | Qué comprobar |
|---|---|---|
| ☐ | **Safety · potencia de E-K0 / E-K0.1** | Folios 13, 14, 18, 26 y 29-33: la potencia de los contactores sale del OCR de los planos. Cotejar en el armario E qué alimenta cada contacto (1-6 de E-K0, 1-4 y 5-6 de E-K0.1, 23-24 de E-K0). |
| ☐ | **Safety · salidas de test de E-A9** | Las salidas UT de E-A9 no tienen recorrido cargado en la PWA: comprobar desde dónde se alimentan los antiatrapamientos y demás entradas (hilo 613 / E-X68:6 o UT del módulo). |
| ☐ | **Alarma 024 · Contactor de seguridades 2** | Cambiada en el catálogo (antes «Desgaste de rodillos TB derecho»). Confirmar en otra Magelis que el texto es el mismo en todas las PBB. |
| ☐ | **Examen nivel 5 (N5-01 a N5-03)** | Confirmar en campo los textos exactos de las alarmas simuladas y las bornas E-X56 / H-X52 de los frenos de traslación con SAI. |
| ☐ | **Freno de cabina IT-S3 (009)** | Confirmado: un solo FC para los dos sentidos (CABIZ → P-A6 2.4, CABDE → P-A6 3.1) y otro en el túnel B (P-A6 1.4). Queda revisar el croquis de puente en otra PBB. |
| ☐ | **PBB 504 / 508 y 507** | Los recorridos de la guía y del documento Safety son de la rev. J. Revisar las bornas que cambian en el plano PBB_504 y en el esquema de la 507. |
<!-- RC-FIN -->
