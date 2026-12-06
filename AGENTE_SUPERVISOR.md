# Agente Supervisor PBB — integración v4

Responsable de la integración desde el 06/12/2026: Claude (repositorio y despliegue sincronizados).
El código de `supabase/functions/agente-supervisor/index.ts` **es el que está desplegado** (versión 22 de la función).
Cualquier cambio se hace aquí y se despliega desde aquí; no se editan funciones directamente en el panel de Supabase.

## Alcance

- Panel «Agente Supervisor · PBB» (`agente-supervisor.js`) para admin y técnico con sesión.
- Botón **✦ Agente** en la ficha de cada OT: abre un expediente nuevo con los datos de la OT como contexto
  (posición, tipo, OT, estado, descripción, observaciones, alarmas RCS con texto, alarma Magelis, componentes señalados
  y resumen del diagnóstico IA) y lanza la primera consulta. El contexto queda guardado en `agente_hilos.contexto.ot`
  y se reutiliza en las preguntas siguientes del mismo expediente.
- Lanzador **✦** pequeño en el borde derecho, arrastrable en vertical (posición recordada). Se oculta mientras hay una
  hoja (`#sheet`), una pantalla completa (`.insov`), un diálogo, el modo arrastre o el propio panel abiertos, para no
  tapar la fila del SOS, CIERRE CGA ni el simulador.
- Gestión documental (`agente-documentos.js`, solo admin) desde «📚 Documentos» en el panel.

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
