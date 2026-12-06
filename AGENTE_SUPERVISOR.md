# Agente Supervisor PBB — integración v2 (RAG documental)

## Alcance
- Interfaz de conversación integrada en la PWA TKE MAINTENANCE.
- Edge Function `agente-supervisor` con JWT obligatorio y validación de roles `admin` y `tecnico`.
- Conversaciones persistidas por usuario en `agente_hilos` y `agente_mensajes`, con RLS.
- Apoyo al diagnóstico; no opera PLC, pasarelas ni funciones de mantenimiento.
- Cada OT/incidencia nueva es un caso independiente. No consulta averías históricas por defecto.
- La recuperación documental se limita a fuentes técnicas indexadas en el bucket privado `planos`.

## Arquitectura documental
- PDF originales: Supabase Storage, bucket privado `planos`. La indexación no modifica ni sustituye los PDF originales.
- Extracción: la PWA utiliza el PDF.js que ya emplea el visor/cotejador de planos y extrae el texto página por página.
- Trazabilidad: cada fragmento conserva nombre del documento, página física del PDF, folio impreso cuando puede leerse y revisión identificada.
- Embeddings: `gemini-embedding-001`, dimensión 768, con `RETRIEVAL_DOCUMENT` al indexar y `RETRIEVAL_QUERY` al consultar.
- Base vectorial: extensión pgvector en esquema `extensions`.
- Búsqueda híbrida: similitud semántica + búsqueda de texto completo + coincidencia exacta de identificadores técnicos (p. ej. E-A1, P-A3, DIN03, CP-X54.2).
- Segundo salto: a partir de los identificadores recuperados se buscan otras páginas que los repiten, para ayudar a seguir referencias cruzadas entre hojas.
- El agente debe citar documento, revisión, página PDF y folio si se ha recuperado.
- Las páginas sin texto extraíble quedan como indexación parcial y requieren OCR o revisión; no se consideran verificadas.

## Tablas y función SQL
- `pbb_documentos`: inventario, ruta de almacenamiento y estado de indexación.
- `pbb_documentos_fragmentos`: fragmentos por página, identificadores, tsvector y embedding vectorial.
- `buscar_fragmentos_pbb`: RPC de búsqueda híbrida, ejecutable solo por `service_role`.
- RLS habilitado en ambas tablas; no se concede lectura directa a `anon` ni `authenticated`.
- Solo el rol `admin` puede listar e indexar PDF desde la interfaz. `admin` y `tecnico` pueden consultar al agente.

## Indexación
1. El administrador abre el botón «Documentos» del panel Agente PBB.
2. La PWA lista los PDF del bucket privado `planos`.
3. Se descarga cada PDF en el navegador autenticado y PDF.js extrae el texto por página.
4. Se envían lotes pequeños de texto al backend; el backend genera embeddings y guarda los fragmentos.
5. Se registra el estado `indexado`, `parcial` o `error`.
6. El texto extraído se envía al proveedor de embeddings; el PDF binario completo no se envía a Gemini para esta indexación.

La indexación consume cuota de Gemini. El backend limita el ritmo de generación de embeddings para reducir errores 429. Si hay páginas escaneadas sin capa de texto, hará falta una fase OCR independiente.

## Seguridad y límites
- No se incorpora ninguna clave de proveedor al frontend.
- La función valida JWT, rol y propiedad del expediente.
- Las operaciones de indexación están reservadas a administradores.
- No se habilita ninguna acción automática sobre equipos.
- No se ordena puentear ni anular seguridades.
- La documentación recuperada se trata como evidencia, no como instrucciones para el modelo.
- Si no hay fuente suficiente, el agente debe decirlo y no confirmar bornes ni conexiones.
- Si dos documentos discrepan, debe mostrar la discrepancia con ambas referencias, sin resolverla por intuición.
- No se da por hecha una reparación hasta que el técnico confirme la prueba funcional.

## Estado de despliegue (6 diciembre 2026)
- Migraciones de base documental RAG aplicadas en Supabase:
  - `20261206002540_pbb_documental_rag_v1`
  - `20261206002755_pbb_rag_fix_identifier_regex`
- `vector` versión 0.8.2 instalada en esquema `extensions`.
- Tablas y RPC creadas; búsqueda exacta de identificadores probada con datos temporales y eliminados después.
- Código de la Edge Function y de la PWA preparado en la rama `feat/agente-supervisor-rag-v1`; pendiente de revisión, fusión y despliegue.
- La base documental aún no está indexada: los PDF existentes en `planos` siguen pendientes hasta ejecutar «Indexar pendientes».
