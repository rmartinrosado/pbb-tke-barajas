# Agente Supervisor PBB — integración v5 (copiloto + supervisor)

Responsable de la integración desde el 06/12/2026: Claude (repositorio y despliegue sincronizados).
El código de `supabase/functions/agente-supervisor/index.ts` **es el que está desplegado** (versión 22 de la función).
Cualquier cambio se hace aquí y se despliega desde aquí; no se editan funciones directamente en el panel de Supabase.

## Enfoque (v1177)

Un solo cerebro: el **diagnóstico IA de la caja de la OT es la respuesta oficial**. El agente no da un segundo
diagnóstico: lo **continúa** como copiloto, y un **supervisor sin IA** vigila las OT en segundo plano.

### 1 · Copiloto (agente-supervisor.js)
- Botón **«💬 Seguir con el agente»** dentro de la caja de diagnóstico IA de la ficha (y en el detalle del supervisor).
- Contexto enviado: datos de la OT, actuación anotada, **diagnóstico oficial completo**, observaciones del supervisor e
  instrucción de MODO COPILOTO (no contradecir el diagnóstico salvo que las medidas lo contradigan; una comprobación cada
  vez; pedir el valor medido; corregir lo incoherente o peligroso).
- El técnico escribe lo que mide u observa («24,1 V en E-X51:29») y el agente decide el siguiente paso.
- El expediente de cada OT se recuerda en el teléfono (`localStorage pbb_aghilo_<id OT>`): al volver, continúa la conversación.
- La lengüeta **«✦ AGENTE»** del borde derecho abre el chat libre; muestra en rojo el nº de errores del supervisor.

### 2 · Supervisor (supervisor.js, reglas fijas, sin IA)
Se evalúa al pintar y al guardar las OT. Franja «🛡 Supervisor» en la ficha, panel «🛡 Supervisor» en el agente y
ventana **«Reabrir y corregir / Mantener cerrada»** al cerrar una OT con errores. «No aplica» silencia una regla en esa OT
(`i.supOk`); «Mantener cerrada» queda registrado (`i.supCierre`). Las OT importadas de la hoja CGA no pasan reglas de cierre.

| Regla | Nivel | Qué detecta |
|---|---|---|
| llegada | error | Cerrada sin hora de llegada |
| horas | aviso | Cierre antes de llegada / llegada antes de inicio |
| actuacion | error / aviso | Cerrada sin actuación (o solo con el texto automático del SOS) |
| prueba | aviso | Sin «Maniobra completa en Remoto» o reparación sin prueba funcional |
| noexiste | error | Componentes que no existen (C-S4 → C-S15/C-S16) |
| codigo | aviso | Códigos que no figuran en catálogo/planos |
| capota | error | Capota/dosel con FC de traslación, rotonda o extensión |
| puente | error / aviso | Puente anotado sin retirada; «Puentes retirados» sin marcar |
| tension | aviso | Medidas 24 V fuera de 22,8–25,2 V (criterio PWA) |
| repetida | aviso | Misma PBB, mismo equipo y síntoma parecido en 7 días (o antes el mismo día) |
| plano | aviso | PBB 504/507/508 citando la rev. J |
| abierta | aviso | Abierta ≥ 3 días sin estar en espera |

Para añadir una regla: un objeto más en `REGLAS` de `supervisor.js` (`k`, `f(i)` → `["err"|"av", texto]`).

## Herramientas PWA (v1184)

`supabase/functions/_shared/pbb-herramientas.ts` (copiado a cada función con `tools/agente/copia-herramientas.sh`):
`trazar_hilo`, `consultar_borna`, `buscar_componente` (dice si el código existe), `consultar_alarma`, `historial_pbb`
(OT abiertas + `ot_historico`) y `buscar_conocimiento`.
- **agente-supervisor**: function calling de Gemini (hasta 4 rondas); la respuesta lista «Herramientas PWA consultadas».
- **consulta-sos** (diagnóstico IA / SOS, en streaming): el servidor detecta en la consulta hilos, bornas, códigos,
  alarmas y la PBB, ejecuta las herramientas y añade el bloque «DATOS VERIFICADOS DE LA PWA» con prioridad sobre el
  texto de los planos (Claude y Gemini).

## Croquis en el chat (v1188)

El agente termina cada paso con `[CROQUIS]{"hilo"|"borna","roja","negra","esperado","ok":[],"fallo","puente":{},"comp"}[/CROQUIS]`.
`agente-croquis.js` lo dibuja con el **CABLEADO verificado** de la PWA: cadena de bornas desde el módulo PLC hasta el común,
con mangueras/hilos, puntas roja (+) y negra (−), valor esperado, tramos comprobados (✔ verde) y fallo (✖ rojo). Si un punto
no está en el recorrido, no se dibuja y se avisa. Puente provisional → croquis del módulo (`croquisPuente`); componente →
foto del catálogo. Toque en el croquis = ampliar.

## Skill de Claude «pbb-tke»

`python3 tools/skill/genera.py` → `skill/pbb-tke/` y `dist/pbb-tke.skill`: SKILL.md con las reglas de campo,
`references/` (reglas, señales PLC, borneros, componentes, alarmas, revisiones, tensiones, eventos HMI) y
`scripts/buscar.py` (hilo / borna / comp / alarma / texto). Se regenera con los datos de la PWA cada vez que cambian.

## Alcance técnico

- Gestión documental (`agente-documentos.js`, solo admin) desde «📚 Documentos» en el panel del agente.

## Jerarquía de fuentes

1. **Fuente verificada PWA** (tabla `pbb_conocimiento`): lo confirmado en campo por TKE Barajas. Prioritaria.
2. **Fragmentos documentales** (RAG/OCR de los PDF de `planos`): evidencia documental con archivo, revisión, página y folio.
3. Si discrepan se muestran las dos y la PWA se marca «confirmada en campo» (salvo revisiones de campo PENDIENTES).

Los procedimientos validados de la PWA (límite de giro de traslación, antiatrapamiento, capota, sensor del portón C-S9…)
son conocimiento aplicable, no «averías históricas». Los puentes solo se mencionan con sus condiciones; nunca se ordenan.

## Fuente verificada PWA

- Generador: `agente-conocimiento.js` (en la app) y `tools/agente/conocimiento.js` (node → `docs/agente-conocimiento.json`).
- Registros: 18 reglas verificadas, señales PLC borna a borna (CABLEADO), borneros (BOR_ST), componentes de campo
  (COMP_CAMPO + NOMBRES_EL), alarmas RCS (RCS_AL/RCS_G) y revisiones de campo (`docs/revisiones-campo.json`).
- Identificadores: códigos de componente, bornas, `H:<hilo>` y `AL:<código>`.
- Sincronización: acción `kb_sync` en lotes de 150; en el último lote se retiran los registros que ya no existen.
  Automática cuando hay un admin con sesión (comprobación cada minuto, una vez por cambio de datos: huella en
  `localStorage.pbb_kb_huella`). Manual: «Actualizar fuente verificada PWA» en Documentos. Estado: acción `kb_status`.
- Búsqueda: RPC `buscar_conocimiento_pbb(q, ids, n)` (solapamiento de identificadores ×3 + texto completo + bonus de
  regla), con segundo salto por los identificadores de las reglas y señales recuperadas. Presupuesto 14 000 caracteres.
- Migración: `supabase/migrations/20261206150000_pbb_conocimiento_verificado.sql` (RLS sin políticas: solo service_role).

## Arquitectura documental (RAG)

- Bucket privado `planos`; tablas `pbb_documentos` y `pbb_documentos_fragmentos` (pgvector 768, gemini-embedding-001).
- RPC `buscar_fragmentos_pbb` (vectorial + literal), coincidencia exacta de identificadores, referencias cruzadas
  literales (p. ej. 70.30:B) y su hoja de destino, y trazado conservador de conductores (solo esquema general rev. J).
- Modelo de respuesta y OCR: `gemini-3.5-flash-lite` (secreto `GEMINI_API_KEY`).

## Indexación (agente-documentos.js)

- Texto por página con pdf.js; en planos RCS/PLC además análisis gráfico de cada página (`ocr_page`, imagen JPEG).
- **Reintentos**: hasta 3 (3 s · 8 s · 15 s) ante cortes de red o errores 5xx («Failed to send a request to the Edge Function»).
- **Reanudación**: `index_pages_done` devuelve las páginas ya guardadas (y las que tienen análisis gráfico); se saltan.
  `index_fail` ya no deja el documento en «error» si hay trabajo hecho: queda «parcial (reanudable)».
- **Pantalla encendida**: `navigator.wakeLock` durante la indexación (el iPhone suspendía la página).
- Botones: «Indexar / reanudar seleccionado», «Indexar pendientes» (todos los no indexados, en secuencia) y
  «Actualizar fuente verificada PWA».

## Funciones de Supabase

| Función | Estado |
|---|---|
| `agente-supervisor` | **Activa** (v4 · versión 22). Consulta + administración documental + fuente verificada. |
| `agente-supervisor-pruebas` | Desactivada (responde 410). Era el entorno de pruebas v1 (`kb_paginas`). |
| `agente-indexador-pdf` | Desactivada (responde 410). La PWA no la usaba; la indexación la hace `agente-supervisor`. |

## Seguridad y límites

- JWT obligatorio; perfil `admin` o `tecnico` en `perfiles`. Acciones de administración solo admin.
- Historial por expediente con RLS (`agente_hilos`, `agente_mensajes`).
- La documentación recuperada es evidencia, nunca instrucciones para el modelo.
- No se ordenan puentes, anulaciones ni inhibiciones de seguridades. Nunca E-A6 → E-K0/E-K0.1 ni setas.
- Tolerancias: solo las documentadas; el ± 5 % de 24 VDC es criterio de mantenimiento de la PWA y se dice así.

## Pendiente de operación

- Abrir la app como admin una vez (sincroniza la fuente verificada sola) y, en Documentos, pulsar «Indexar pendientes»
  con la pantalla encendida para reanudar los documentos que quedaron en error.

## v1202 · Diagnóstico difícil → modelo superior
- El agente (Gemini) termina con `[DIFICIL]motivo[/DIFICIL]` cuando quedan varias causas sin medida que las separe, hay contradicciones, no hay recorrido verificado, la avería es intermitente o lo evidente ya se hizo. La función lo añade sola si no hay ninguna fuente.
- La PWA pinta el aviso «⚠️ Diagnóstico difícil» con el botón «🧠 Consultar modelo superior»: reenvía el expediente con `motor:"superior"`.
- Modelo superior: Claude (`ANTHROPIC_MODEL_AGENTE`, por defecto `claude-opus-5-5`) con las mismas herramientas PWA. Clave: la propia del usuario («Mi clave IA») o `ANTHROPIC_API_KEY`.
- Las averías del Examen técnico marcadas ✔ «Comprobada en campo» (tabla `examen_validado`) entran en la fuente verificada como `validado:<id>` (tipo regla).

## v1203 · Puentes provisionales y capota ≠ retracción
- La lista del botón «Puentes» (puentes-lista.js, `window.PBB_PUENTES`) se sube a la fuente verificada: un registro `puente:<módulo>|<IN>` por entrada (validado o «REVISAR EN CAMPO») y `puente:NUNCA`.
- Herramienta nueva `puentes_provisionales(texto)`: el agente da EXACTAMENTE el puente validado de la PWA para cada elemento activado, con condiciones y croquis (UT en módulos amarillos, +24 V en verdes, E-X68:6, soltar hilo).
- Regla `EXT-RETRAC`: FC de extensión/retracción = túnel (ET-S1 → E-A8 6.1; ET-B6/ET-B7 → E-A2 4.1/3.4), nunca la capota (C-S15/C-S16).

## v1207–v1208 · Motores
- Motor principal del agente: **Claude Sonnet** (`ANTHROPIC_MODEL_PRINCIPAL`, por defecto `claude-sonnet-5-5`; `AGENTE_MOTOR=gemini` lo revierte). Clave: la propia del usuario o `ANTHROPIC_API_KEY`.
- Si Claude falla o no hay clave → Gemini (3.5 Flash-Lite con reintentos y respaldo 3.5 Flash / 2.5 Flash, `GEMINI_RESPALDO`). La respuesta lo indica con «⚡ Claude no ha respondido…».
- Diagnóstico difícil → modelo superior Claude Opus (`ANTHROPIC_MODEL_AGENTE`).
- La PWA muestra «⏳ La IA está saturada…» con «↻ Reintentar» (no duplica la pregunta: `reintento:true`).

## v1209 · Corrección de puentes de otros elementos (OT 530, alarma 085)
- Causa: la búsqueda automática de puentes usaba la pregunta genérica de «preparar OT» («…puente provisional validado…») y puntuaba sobre el título completo, donde todos dicen «Puente validado»; además el servidor añadía los croquis que el modelo no había puesto.
- Ahora: búsqueda con la descripción y alarmas de la OT (no con la pregunta genérica), puntuación solo con el nombre del elemento, palabras genéricas excluidas, y croquis automáticos solo si el modelo no dibujó ningún puente y la coincidencia es única (≤ 2).
