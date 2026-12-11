# Guía de uso · TKE MAINTENANCE · Passenger Boarding Bridges (PWA PBB Barajas)

Documento vivo, escrito para el administrador. Explica cada pantalla, qué hace cada botón y la lógica que hay detrás.
Se amplía con cada cambio de la PWA hasta el paso a producción.

- **Parte A** sigue la ruta de una OT, de principio a fin.
- **Parte B** recoge los complementos del proyecto PBB Maintenance. Son botones con acciones independientes de la ruta de una OT: importación de hojas, mantenimiento preventivo, SOS, planos, componentes, gestión…
- **Parte C** recoge la lógica interna, para mantenimiento de la app.

Las capturas se toman de la PWA real en desarrollo; cada una indica la versión en la que se tomó.
Las marcadas con 📷 están pendientes: se añaden cuando haya captura de esa pantalla.

Última actualización: **v1276 · 11/12/2026**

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
| Pestaña ☰ abajo izquierda | Barra lateral izquierda | Navegación: Inicio, Seguimiento OT y herramientas (ver Parte B) |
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
| Nº de PBB + tipo (PAS…) + título | Identifica la OT. Un toque despliega o pliega la ficha |
| DÍA · INI · LLE · CIE | Fecha y horas de inicio, llegada y cierre |
| 🔔 Magelis + alarmas | Alarmas de la Magelis de la OT en una columna: la primera junto a «Magelis» y las demás debajo, alineadas; justo debajo de la última sigue la hora de inicio, sin hueco (v1234) |
| 🔔 Alarmas descartadas · v1245 | Las alarmas de OPERACIÓN leídas en las fotos (p. ej. «141 Esperando autorización remota», máquina ON/OFF) salen en la misma columna, en gris y tachadas, con «⊘ operación · no interviene»: no entran en el análisis |
| 📷 Fotos Magelis · v1242-v1244 | Hasta 4 fotos por OT. Si en la Actuación se cargaron fotos de la Magelis y se guardó la OT («Guardar OT», «✅ Aceptar y analizar» o «Analizar» con la Actuación unida a la OT), salen aquí en miniatura, debajo de las alarmas. Un toque abre cada una a pantalla completa con zoom de dos dedos y ✕ para volver. Se guarda en el almacén privado del histórico (carpeta «fotos-actuaciones») y también se ve al abrir la OT en Gestión › Histórico OT |
| Tiempo total | Tiempo transcurrido desde el inicio |
| **PRIMERA ACTUACIÓN** (caja roja) | Lo que saca la pasarela ya: puente provisional validado o soltar hilo, con croquis del PLC |
| Primera actuación tras ANALIZAR · v1266 | Mientras el motor IA analiza (GUARDAR Y ANALIZAR, ANALIZAR o recálculo) la caja roja **no se abre con lo anterior**: sale un recuadro gris «⏳ Primera actuación en campo · esperando a que termine el análisis del motor IA» y después «· el agente está revisando el análisis» (hasta 90 s). Al terminar, el agente revisa la resolución y dice si la primera actuación de las reglas corresponde: **sí** → la caja roja de siempre con «✔ confirmada por el agente»; **no** → la caja roja pasa a ser la del agente (🤖 PRIMERA ACTUACIÓN EN CAMPO + su actuación prioritaria). Al tocarla: **prioridades en campo** (2–4, por orden), decisión y certeza del agente, **💬 Seguir con el agente** (chat de la OT) y **📘 Guía de campo de la OT** (cajas recalculadas con la resolución nueva). Sin respuesta del agente en 90 s sale la caja de las reglas, como antes |
| Sin ventana «Consultando…» · v1275 | Ya no sale la ventana azul «🤖 Consultando…» en el centro de la pantalla. Que la IA está trabajando se ve en la propia ficha (barra «Consultando motor IA», chip «⏳ Consultando…» de la cabecera, recuadro de espera de la primera actuación) y en la barra fina del agente |
| Ficha fija mientras consulta · v1268 | La ficha ya no se pliega y despliega a saltos: el cuerpo queda oculto todo el tiempo que dure la consulta, tanto si consulta el motor IA como si consulta el agente (también en la conversación del agente). Cuenta cualquier «🤖 Consultando…» en pantalla para la OT que se está tratando: conversación del agente sin finalizar, análisis de los últimos 15 min o SOS de esa OT. Solo se abre cuando pasan **3 s seguidos sin consulta**; entonces pita dos veces y se despliega |
| Ficha plegada mientras consulta · v1267 | Mientras el motor IA o el agente consultan, la ficha se **pliega** y en su cabecera parpadea «⏳ Consultando…»; tocarla **no la despliega** (aviso «la ficha se abrirá sola al terminar»). Al terminar, el agente **pita dos veces** (y vibra) y la ficha **se despliega sola** centrada en la primera actuación: la del agente si la de la PWA no corresponde, o la de la PWA grabada (confirmada por el agente, o sin respuesta del agente en 90 s) |
| Rótulo del croquis · v1260 | Dice qué elemento es: **FC ACTIVADO (final de carrera)** si es un freno o un F.C. (p. ej. 009 freno de cabina: IT-S3 CABIZ / CABDE → P-A6 2.4 / 3.1, folio 87, aunque su entrada esté en un módulo verde) o **Límite de trabajo** si es un límite (p. ej. límite cabina P-A6 1.1 / 2.1) |
| Freno de cabina (009) · v1261 | Confirmado en campo: **un solo FC de freno para los dos sentidos** de giro de cabina (IT-S3), con un contacto por sentido: CABIZ → P-A6 2.4 (izquierda) y CABDE → P-A6 3.1 (derecha). El túnel B lleva otro FC (IT-S3 TÚNEL → P-A6 1.4). Se puentea solo la entrada del lado apagado |
| Obs. + papelera | Observaciones de la OT; la papelera las borra |
| Barra «Consultando motor IA · Gemini/Claude» | Progreso de la Resolución IA de la OT |
| Fila del informe (logo IA · PBB · fecha · motor) + **PDF** + **WhatsApp** | Informe IA de la OT: ver el PDF o compartirlo |
| **CIERRE CGA** | Cierre de la OT (A7) |
| **Puente puesto / Soltar hilo** | Aparece si la actuación lleva puente o soltar hilo; recuerda quitarlo antes de cerrar |
| Icono IA + **Instrucciones** | Si se usó IA, «Actuación» pasa a «Instrucciones»: abre «Componentes a intervenir» (o la actuación más eficaz si no hay componentes) |
| 📷 **Fotos del PLC** (Editar OT, debajo de la Descripción) · v1271 | Una o varias fotos (hasta 12) de los módulos del PLC con sus LED. Se guardan con la OT (almacén privado; sin cobertura, reducidas dentro de la OT). ✕ quita una foto; «✔ visto» = el agente ya la ha recibido. **🤖 Que el agente las interprete** abre el chat del agente de la OT y le envía las fotos sin ver: identifica cada módulo por su rótulo, dice qué LED están encendidos y apagados y el siguiente paso. Además, cada mensaje que escribes en el chat de esa OT (tensiones medidas, comentarios de campo) lleva solas las fotos del PLC que el agente aún no ha visto, hasta 3 por mensaje (el resto, en el siguiente). En la ficha salen en miniatura como «📷 Fotos PLC» |
| **EDITAR OT** (azul) · **ELIMINAR OT** (rojo) | Editar el registro (estado, alarmas, S/Condiciones…) o borrarlo |
| **ACTUACIÓN** (naranja) | Abre el SOS con la posición de la OT para analizar la alarma o el síntoma. Con IA en la OT pasa a **ANALIZAR** |
| **GUÍA DE CAMPO** | Abre la guía de campo de esa OT (A4). Solo aparece después de actuar en ACTUACIÓN (SOS analizado o ANALIZAR pulsado), para que la guía salga ya personalizada a la OT |
| **2.ª en 30 días** | Aviso de reincidencia en esa posición |
| **Supervisor · N avisos** | Avisos del supervisor de reglas (A6) |
| **S/CONDICIONES** (azul, parpadea) | OT en espera de condiciones (CGA o especialista); un toque la reanuda |
| Fichas cerradas: **CERRADA ▾ · ABRIR · ELIMINAR** | Una OT cerrada no se edita ni se comparte hasta reabrirla con **ABRIR** (solo se borra la hora de cierre) |
| **DIAGNÓSTICO IA** (en cerradas) | Ver el diagnóstico IA guardado |
| **DIAGNÓSTICO IA ↻** (en abiertas) · v1247 | Abre la hoja de Resolución IA de esa OT: «Selecciona el motor de búsqueda (IA)» → **GEMINI** (gratis) o **CLAUDE** (con coste) para lanzar o repetir el análisis con todas las alarmas y datos actuales de la OT. Lleva los iconos del motor ya usado |
| Hoja **Resolución IA** (recálculo) · v1248 | Se autorrellena con la ficha: «Definición de la avería» (si está vacía, la descripción), «Comentario» y la caja nueva **📋 Datos de la ficha para el recálculo** (editable): alarmas de campo y descartadas, síntomas y observaciones, actuación hecha, medidas, estado del diagnóstico del agente (bornas OK, fallo, hipótesis, siguiente paso), fotos y la **cadena causal de la resolución anterior** (alarma origen y consecuencias) con su primera actuación. **↻ Volver a cargar de la ficha** la rehace. Al elegir GEMINI o CLAUDE, la consulta lleva todo eso y la orden de recalcular a partir de la cadena anterior, con un apartado «Cambios respecto a la resolución anterior» y sin repetir comprobaciones ya correctas |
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
| — | Cabecera + **Índice de la guía** | Tipo de incidencia y plano. El índice numera los apartados visibles, uno por línea y con el título completo; un toque salta al apartado |
| — | **🔋 CT de SAI** (caja verde de la cabecera) | CT (cuarto de baja tensión) y automático de la UPS de la PBB. Botón **Traslación con SAI**: abre la guía «Traslación con alimentación de SAI (retorno autónomo)» y salta a ella. Se ve siempre, aunque la guía esté cerrada hasta el análisis o no llegue al 90 % (v1249) |
| 1 | ⚠️ Seguridad antes de intervenir | Siempre la primera (detrás, el puente provisional si lo hay) |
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
| **Check de borneros** | Barra izquierda · Check | Comprobación de borneros y señales (detalle por completar con captura) |
| **Safety · canales de seguridad** · v1274 | Barra izquierda · Safety (justo después de Check) | Documento **provisional para revisión** de los canales de seguridad: arquitectura, resumen de las 23 entradas de E-A8 / E-A9 / E-A10, un croquis por entrada del origen de los 24 V (UT del módulo o hilo 613) a la entrada IN con todos los borneros de paso, mangueras, hilos y elementos de campo, bucles de E-U5 / P-U5, salidas de E-A6, dónde intervienen E-K0 y E-K0.1 y puntos pendientes. Es **vivo**: se genera al abrirlo con el cableado actual de la PWA y las revisiones de campo (↻ lo vuelve a generar). **Buscador** de texto con ▲ ▼ entre coincidencias (también dentro de los croquis); el índice salta a cada sección; **🖨 PDF** abre la impresión para guardarlo como PDF. Desde la v1276 cada elemento de campo lleva al lado la descripción del componente (p. ej. «H-S3 22-21 (Seta emergencia)») y las tablas van debajo del croquis, a todo el ancho y sin cortar texto |
| **Componentes de campo / Repuestos** | Barra izquierda · Comp. | Catálogo de componentes: incorporar desde el móvil, recortes, borneros |
| **Puentes** | Barra izquierda · Puentes | Lista de puentes provisionales validados, soltar hilo y revisiones de campo pendientes |
| **Clave IA** | Barra izquierda · Clave IA | Cada técnico guarda su clave de Gemini o Claude para que el consumo vaya a su cuenta |
| **Gestión** | Barra derecha | «Histórico OT» (único sitio donde se ven las OT cerradas de turnos anteriores) (búsqueda por nº de OT; edición solo en Admin), borrar listas |
| **Modos** | Barra derecha | Técnico · Operador · Admin. Cambiar de modo no pide turno; entrar en Admin pide código y contraseña |
| **Actualizar** | Barra derecha | Carga la última versión de la PWA |
| **QR de PBB** | Solo en modo Admin | QR por posición para abrir su información |
| **Campo** (barra izquierda, junto a Puentes) · v1263 | Admin y técnico | **Dudas y revisiones en campo**: une las revisiones del listado (RC-xxx) con las dudas nuevas (DC-xxx, tabla `revision_campo`). Cada una con *Qué pasa*, *Pasos en campo* con check, *Qué has encontrado*, **✔ Hecha** → **✅ Confirmar** (administrador) o **↺ Reabrir**; filtros Pendientes / Hechas / Confirmadas y buscador; **💬 Preguntar al agente** y **🤖 Revisar las pendientes con el agente**; **＋ Nueva duda de campo**. En el chat del agente, un mensaje que empieza por **«duda:»** se anota como duda nueva. Lo confirmado pasa al agente como *CONFIRMADO EN CAMPO* al sincronizar la fuente verificada (modo Admin) |
| **Examen de técnicos** | Admin (ubicación del botón por confirmar con captura) | Averías simuladas para valorar el nivel técnico y eléctrico, en 5 niveles (1 Básico · 2 Intermedio · 3 Avanzado · 4 Profesional · 5 Experto). Nivel 5 (v1262): N5-01 parada de emergencia con las setas rearmadas (conductor 9 suelto en CBTH-X61:9), N5-02 setas + bloqueo carro A/A (conductor 8 flojo en E-X61:8), N5-03 no traslada con los variadores bien (frenos sin 220 V de SAI, H-X52:1) |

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
| Archivo en el cambio de turno | `supabase/migrations/20261208060000_archiva_cambio_turno.sql` | Tarea programada a las 07:01, 15:01 y 23:01 (hora de Madrid): borra de `incidencias` las OT cerradas; el disparador las guarda antes en `ot_historico` |
| Filtro de Seguimiento | `seg-kpi.js` | Contadores como filtro y «solo abiertas» mientras se actúa sobre una OT con IA |
| Formato inicial (v1265) | `estilo-plano.js` | Registrar OT, Actuación (SOS), Histórico de actuaciones y Alarma Sigma con el aspecto de «Campo» e «Importar»: letra del sistema, sin mayúsculas forzadas ni letras espaciadas, sin cuadrícula de fondo, títulos sin degradado y botones principales azules. Mismas cajas, datos y lógica |
| Dudas y revisiones en campo | `revisiones-campo.js` (vista `rvc`, tabla `revision_campo`) · `agente-conocimiento.js` (`revsJSON` mezcla el JSON con la tabla; `confirmadas()` → regla CONFIRMADO EN CAMPO) · `puentes-lista.js` (pendientes según el estado de campo) · `agente-supervisor.js` («duda:» → `agDudaCampo`) | Revisiones RC del repo + dudas DC de campo con pasos, resultado y confirmación |
| Croquis del agente | `agente-croquis.js` (`continua()`) | Dibuja el [CROQUIS] con `window.CABLEADO`; si una punta no está en la entrada, añade el circuito verificado que la continúa (AUX, folio 41…); `puenteAplica()` no dibuja el puente si la OT no nombra el tipo de elemento (bumper, zapata, inductivo, antiatrapamiento, bandas, láser) · v1257 |
| Formato del agente | `agente-formato.js` | Apartados numerados y plegables de las respuestas |
| Agente sobre la OT | `agente-ot.js` | Botones «A la OT», estado del diagnóstico (`i.agDiag`) y supervisor de cierre (envuelve `cerrar()`) |
| OT nueva → Actuación | `ot-sos-enlace.js` | Envuelve `guardar()`: abre la ficha y la Actuación unida a la OT (`window.__sosOT`), la rellena, pinta «📋 Datos de la OT» y pide la revisión al agente |
| Actuación siempre nueva | `sos-ia.js` · `sos-historial.js` · `consultando.js` · `sos-ia-rellena.js` | Al abrir `sosRap()` las consultas IA de la hoja anterior se desenganchan (`S.fuera`, lista `ANT`): siguen trabajando y guardan su resolución en su OT, pero no se pintan ni rellenan la hoja nueva; se borran `__sosFotoAl`, `__sosFotoHTML` y `__sosMagFilas`. «👁 Ver» del histórico pone `__sosVerIA` (posición + avería) y la consulta que coincide se vuelve a enganchar; `sosIaEstado(pos,ob)` da «marcha» o «lista» para el aviso azul; `sosIaReabre()` la abre desde «Consultando…» (v1254) |
| Aceptar sobre una OT unida | `sos-guarda-ot.js` · `completaOT()` | Con la Actuación unida a una OT abierta de la misma PBB, «Aceptar y analizar» completa esa OT en vez de crear otra |
| Guía al 90 % | `guia-80.js` | Cierra la guía hasta el análisis IA, puntúa cada caja (alarma → señal del PLC → elemento, Resolución IA, descripción), oculta lo que no llega al 90 %, elige la «más eficaz» (`anaOT` envuelto; si no, Inspección cable a cable con `gIAuto` envuelto) y pide al agente que revise las ocultas |
| Agente: modo libre y adjuntos | `agente-supervisor.js` (selector `#pbb-agent-modo`, 📎, `libreHTML`) · `supabase/functions/agente-supervisor` (`modo: "libre"` → Claude sin RAG ni herramientas; `adjuntos` → image/document de Claude e inlineData de Gemini) | El hilo libre se guarda con `contexto.modo = "libre"` |
| Foto de la Magelis en la OT | `ot-foto-magelis.js` · `sos.js` (`sosFotoBlob`, `sosFotoVer(src)`) · `historico-ot.js` | Al guardar o analizar desde la Actuación sube las fotos (hasta 4, `sosFotosBlobs`) al almacén PRIVADO «historico», carpeta `fotos-actuaciones/` (migración `20261209020000_almacen_historico.sql`: solo usuarios con sesión suben y ven), y guarda `historico:<ruta>` de cada una en `fotosMag` de la OT (la primera también en `fotoMag`); sin cobertura, la guarda reducida dentro de la OT. Se enseña con enlace firmado de 24 h en la ficha (`card()`, debajo de las alarmas) y en Histórico OT |
| Alarmas de la Magelis separadas | `magelis-foto.js` · `alarmas-segrega.js` | La lectura de las fotos toma TODAS las alarmas de la tabla ALARMAS (activas y desactivadas): las de componente de campo van a «Alarma registrada» y al análisis; las de operación se apartan. Se guardan en la OT (`magFilas`, `alMagOpe`) y las de campo se suman a las alarmas de la OT (`alMag`) aunque la foto se lea después de guardarla (v1246; los números leídos sin ceros, «72», se pasan a «072»). Cada consulta a consulta-sos (Gemini y Claude) recibe la lista separada y la orden de empezar con «## Alarmas de la Magelis» (todas en columna con su papel: ORIGEN, CONSECUENCIA de…, independiente o DESCARTADA) y de resolver según la cadena causal y la prioridad (seguridad y FC → motor/accionamiento y alimentación → consecuencias automáticas) |
| Recálculo de la Resolución IA | `res-recalculo.js` · `agente-datos` (modo «recalculo», fases «antes» y «despues») | Autorrelleno de la hoja `resTec` (caja `#t_dat`), `guardaTec` envuelto (guarda `datRecalc` y `recalc` en la OT), la consulta a consulta-sos recibe «[DATOS DE LA FICHA · RECÁLCULO]» con la cadena causal anterior; el agente revisa antes y después y guarda `agRecalc` en la OT. El «modo foco» de `res-claude.js` (pliega el Panel mientras hay una resolución abierta) no cuenta el aviso `details.rcagc` de la ficha (v1251) |
| Revisión de datos (servidor) | `supabase/functions/agente-datos` | Gemini: con los datos de la OT y de la Actuación devuelve hasta 3 preguntas de lo que falta; en modo «guia» revisa las cajas ocultas y devuelve hasta 5 avisos. No guarda nada ni abre chat |
| Alarma 024 · v1272 | `alarmas-rcs.js` (TXT y actuación `RCS_AA["024"]`, grupo de seguridad), `comp-alarmas.js` y `alarmas-comp.js` (E-K0.1 / contactor de seguridad → 024) | La 024 es **«Contactor de seguridades 2»** (E-K0.1), confirmada en la Magelis de campo; antes figuraba como desgaste de rodillos del túnel B derecho. El agente la recibe con la sincronización automática del modo Administrador |
| Señal de consulta IA | `consultando.js` (v1275: `#iaCons` oculto siempre; la clase `.on` sigue indicando consulta en marcha y la lee `primera-agente.js`) | Indicador interno, sin ventana en pantalla |
| Safety (documento de los canales de seguridad) | `seguridades.js` (`descComp`: descripción desde `COMP_PLANOS` / `COMP_CAMPO` y `MANUAL`; tablas `table-layout:fixed` con anchos por columna; `abreSafety`, `documento()`, buscador `busca`/`va`, `imprime`, tabla editable `DONDE_K0`, botón `[data-sgv]` tras `[data-simv]` de `simulador.js`) · datos de `window.CABLEADO` y `docs/revisiones-campo.json` | Para corregir la tabla de E-K0 / E-K0.1 se edita `DONDE_K0`; el resto sale del cableado |
| Fotos del PLC para el agente | `fotos-plc.js` (caja `#plcbox` tras `#e_d` en `editar()`, `i.fotosPlc = [{u, t, env}]`, subida a `historico/fotos-plc/`, `agFotosPlcPend`, `agFotosPlcTexto`, `plcInterpreta`, miniaturas `.otplcf` en `card()`) · `agente-supervisor.js` (al enviar en el chat de la OT añade las fotos pendientes a `adjuntos`) | Fotos de los LED del PLC que el agente interpreta |
| Primera actuación según el agente | `primera-agente.js` (v1268: `consultaGlobal` (#iaCons, #pbb-agent-prog), `deEstaOT`, 3 s de margen `LIB` y `.paesp>.obd` oculto por CSS; v1267: pliegue de la ficha y bloqueo del toque mientras consulta con `click` en captura, chip `.pahd`, `pita2` dos pitidos y `abre` que despliega con `segAb`; estados «ia», «ag», «no», «ok» por OT; oculta `.pact`/`.pactrow`/`.segpro` mientras analiza; franja `.paag` y hoja `paAgente`) · `res-recalculo.js` (vigilante cada 2,5 s: toda resolución IA nueva de una OT abierta la revisa el agente en fase «despues»; envía `datos.primera` = `otPrimAct(i)`; guarda en `i.agRc` `primeraOk`, `prioridades`, `tsRes`; `agRevisando(id)`) · `agente-datos` (fase «despues»: `primera_ok` y `prioridades`) | El agente observa cada análisis, valida o sustituye la primera actuación de la franja roja y da las prioridades de campo |
| Recálculo en el chat del agente | `res-recalculo.js` (`agRcPinta`, `agRcResponde`, `agRcReintenta`, `agRcFinaliza`, `agRcChat`; estado `i.agRc`) · `agente-supervisor.js` (desvío del mensaje a `agRcResponde`, `sinPregunta`, `#pbb-agent-prog`) · `res-claude.js` (`rcMotorSet`, `rcJob`) · `agente-datos` (fase «despues»: `certeza` y `prioritaria`; `motor: "claude"` de respaldo) | Preguntas del agente al chat, respuestas a Observaciones, recálculo automático (máx. 5), aviso de motor siguiente, finalización con certeza ≥ 99 % y fallo localizado o una sola hipótesis, barra de progreso |
| Agente (servidor) | `supabase/functions/agente-supervisor` | Seis apartados fijos, línea [ESTADO] con el estado del diagnóstico y herramientas PWA (hilos, bornas, componentes, alarmas, puentes, cámaras RCS…). Las instrucciones fijas del agente (SYSTEM) están en `agente-supervisor/sistema.ts` (v1269) para poder desplegar la función en partes de menos de 64 KB. **Puentes (v1270):** `index.ts` no repite la búsqueda de puentes con la pregunta fija «Analiza esta OT recién abierta…» ni en el análisis automático (`preparar`); `agente-croquis.js` (`puenteAplica`) filtra también portón y freno del túnel B. **Puentes (v1269):** `puentesProvisionales` de `herramientas.ts` (y sus copias `_shared/pbb-herramientas.ts` y `consulta-sos/herramientas.ts`) trata como genéricas «seguridad/es», «línea», «contactor», «setas», «emergencia» y «rearme». **Puentes (v1252):** en el análisis automático de una OT nueva (`agente-prepara.js`, `preparar:true`) el bloque de puentes solo se añade si la OT trae alarmas, componentes o palabras de elemento activado (FC, freno, activado, bloqueada…); una OT de cámara, iluminación o red no lleva puentes y el agente no habla de ellos. En `puentesProvisionales` (`herramientas.ts`) las palabras de lugar o lado (interior, exterior, túnel, derecha…) puntúan 0,5 y no bastan para elegir un puente: «cámara interior» ya no trae el antiatrapamiento del túnel interior |

**Reglas de la casa para cambios**

- Cada cambio sube la versión (`__APPV` y `version.json`), y los avisos de versión nueva salen en la franja verde.
- Cada cambio de una pantalla se anota en esta guía.
