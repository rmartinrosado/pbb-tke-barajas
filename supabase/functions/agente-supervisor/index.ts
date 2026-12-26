// Agente Supervisor PBB v5 (v1184: HERRAMIENTAS PWA con function calling: trazar_hilo, consultar_borna, buscar_componente,
// consultar_alarma, historial_pbb, buscar_conocimiento) · v4 — RAG híbrido + FUENTE VERIFICADA DE LA PWA (prioritaria) + trazabilidad conservadora.
// v4 (06/12/2026, Claude): parte de la v21 desplegada (v3 de ChatGPT) y añade:
//  · consulta a `pbb_conocimiento` (cableado borna a borna, borneros, componentes, alarmas, reglas y revisiones de campo)
//    ANTES que el OCR de los PDF, con segundo salto por los identificadores de las reglas;
//  · acciones admin `kb_sync` (sube la fuente verificada desde la PWA), `index_pages_done` (reanudar indexación) y
//    `index_fail` que no borra el trabajo hecho (estado «parcial» si ya hay páginas);
//  · `context` opcional en el mensaje (OT de la PWA: posición, alarma, síntomas, componentes);
//  · corrige: filtro DIN que no casaba, escape del número de conductor, bucle vacío, return muerto, identificadores
//    pedidos solo «E-…».
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { DECLARACIONES, ejecuta, puentesProvisionales, camarasRcs } from "./herramientas.ts";
import { SYSTEM, SYS_CONSULTA } from "./sistema.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const MODEL = "gemini-3.5-flash-lite";

// v1269: SYSTEM en ./sistema.ts
const SUPERIOR = `\n\nMODO MODELO SUPERIOR: te consultan porque el diagnóstico se ha marcado como DIFÍCIL. Actúa como ingeniero superior del proyecto electromecánico de pasarelas PBB TKE: revisa el caso completo y la respuesta anterior del agente, señala lo que esté mal o incompleto, razona con el esquema (alimentación, común 0 V, módulo, bornero, manguera, campo), ordena las hipótesis por probabilidad y da el plan de comprobaciones que las separa, de la más rápida y segura a la más larga. Usa los mismos seis apartados del FORMATO FIJO. No pongas la línea [DIFICIL].`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let lastDocumentEmbeddingAt = 0;
const MIN_EMBED_INTERVAL_MS = 2500;
const MAX_RETRY_WAIT_MS = 12000;

async function embedText(text: string, taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY", key: string): Promise<number[]> {
  let last = "No se pudo generar el embedding";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (taskType === "RETRIEVAL_DOCUMENT") {
      const remaining = MIN_EMBED_INTERVAL_MS - (Date.now() - lastDocumentEmbeddingAt);
      if (remaining > 0) await wait(remaining);
      lastDocumentEmbeddingAt = Date.now();
    }
    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ model: "models/gemini-embedding-001", content: { parts: [{ text: text.slice(0, 7000) }] }, taskType, outputDimensionality: 768 }),
      });
      const data = await response.json().catch(() => ({}));
      const values = data?.embedding?.values;
      if (response.ok && Array.isArray(values) && values.length === 768) {
        const norm = Math.sqrt(values.reduce((sum: number, value: number) => sum + value * value, 0));
        if (norm > 0) return values.map((value: number) => value / norm);
      }
      last = data?.error?.message || `Gemini embeddings HTTP ${response.status}`;
      if (response.status === 429) {
        const retryText = data?.error?.details?.find((item: any) => item?.["@type"]?.includes("RetryInfo"))?.retryDelay;
        const retrySeconds = retryText ? Number.parseFloat(String(retryText).replace("s", "")) : 0;
        const waitMs = Math.min(MAX_RETRY_WAIT_MS, Math.max(2500, Number.isFinite(retrySeconds) ? retrySeconds * 1000 : 0));
        if (attempt < 2) await wait(waitMs);
        continue;
      }
      if (response.status < 500) break;
    } catch (error) {
      last = String((error as Error)?.message || error);
    }
    if (attempt < 2) await wait(700 * (attempt + 1));
  }
  throw new Error(last);
}

function splitText(text: string, maxChars = 4200, overlap = 300): string[] {
  const clean = String(text || "").replace(/\r/g, "").replace(/[\t ]+/g, " ").trim();
  if (!clean) return [];
  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + maxChars, clean.length);
    if (end < clean.length) {
      const cut = Math.max(clean.lastIndexOf("\n", end), clean.lastIndexOf(". ", end), clean.lastIndexOf(" ", end));
      if (cut > start + maxChars * 0.65) end = cut;
    }
    const part = clean.slice(start, end).trim();
    if (part) chunks.push(part);
    if (end >= clean.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}

const RX_ID = /\+?([A-Z]{1,4}\d?(?:\.\d)?-[A-Z]{1,4}\d+(?:\.\d+)?)/g;
function identifiersOf(text: string): string[] {
  const out = new Set<string>();
  const up = String(text || "").toUpperCase();
  for (const m of up.matchAll(RX_ID)) out.add(m[1]);
  for (const m of up.matchAll(/\b(PXC\.\d{5,})\b/g)) out.add(m[1]);
  for (const m of up.matchAll(/\b(DIN\d{2,3}|DOUT\d{2,3})\b/g)) out.add(m[1]);
  return [...out].slice(0, 100);
}

// Identificadores de la pregunta para la fuente verificada: códigos, hilos («hilo/cable/conductor 274») y alarmas (3 cifras).
function queryIds(message: string): string[] {
  const out = new Set<string>();
  const up = message.toUpperCase();
  for (const m of up.matchAll(RX_ID)) { out.add(m[1]); out.add(m[1].split(":")[0]); }
  for (const m of up.matchAll(/\b(?:HILO|CABLE|CONDUCTOR)S?\s+(\d{2,4})\b/g)) out.add("H:" + m[1]);
  for (const m of up.matchAll(/(?<![\d.:-])(\d{3})(?![\d.:])/g)) out.add("AL:" + m[1]);
  if (/CAJA\s+BORDE/.test(up)) out.add("CAJA BORDE");
  return [...out].slice(0, 60);
}
const STOP = new Set(["para","como","donde","cuando","desde","hasta","sobre","esta","este","esto","tiene","tengo","pero","segun","según","porque","que","con","por","del","las","los","una","uno","unos","unas","sin","hay","más","mas","dime","quiero","saber","cual","cuál","hace","hacer","sale","está","estan","están","pasarela","averia","avería","fallo","problema","favor","puedes","comprobar","revisar","ahora","solo","todo","toda"]);
function ftsQuery(message: string): string {
  const words = (message.toLowerCase().normalize("NFC").match(/[a-záéíóúüñ]{4,}/g) || []).filter((w) => !STOP.has(w));
  return [...new Set(words)].slice(0, 14).join(" OR ");
}

function extractRole(profile: any): string { return String(profile?.rol || "").toLowerCase(); }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  if (!url || !anon || !service || !geminiKey) return json({ error: "Faltan secretos de configuración de la función" }, 500);

  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sesión requerida" }, 401);
  const token = auth.slice(7);
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return json({ error: "Sesión no válida" }, 401);

  const admin = createClient(url, service);
  const { data: profile, error: profileError } = await admin.from("perfiles").select("rol").eq("id", user.id).maybeSingle();
  if (profileError) return json({ error: "No se pudo validar el perfil" }, 403);
  const role = extractRole(profile);
  if (!["admin", "tecnico", "consulta"].includes(role)) return json({ error: "Acceso reservado a admin, técnico y consulta" }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON no válido" }, 400); }

  // ===================== OPERACIONES DE ADMINISTRACIÓN (solo admin) =====================
  const action = String(body?.action || "");
  if (action) {
    if (role !== "admin") return json({ error: "La administración documental está reservada a admin" }, 403);

    if (action === "kb_sync") {
      // Fuente verificada: la PWA envía lotes de registros; en el último se retiran los que ya no existen.
      const syncId = String(body?.sync_id || "").slice(0, 40);
      const records = Array.isArray(body?.records) ? body.records : [];
      if (!syncId || records.length > 300) return json({ error: "Lote de fuente verificada no válido" }, 400);
      const rows = records.filter((r: any) => r && r.clave && r.tipo && r.titulo && r.contenido).map((r: any) => ({
        clave: String(r.clave).slice(0, 200), tipo: String(r.tipo).slice(0, 30), titulo: String(r.titulo).slice(0, 400),
        contenido: String(r.contenido).slice(0, 12000),
        identificadores: (Array.isArray(r.identificadores) ? r.identificadores : []).map((x: any) => String(x).slice(0, 60)).slice(0, 150),
        prioridad: Number.isFinite(+r.prioridad) ? +r.prioridad : 0, fuente: "PWA", sync_id: syncId, updated_at: new Date().toISOString(),
      }));
      if (rows.length) {
        const { error } = await admin.from("pbb_conocimiento").upsert(rows, { onConflict: "clave" });
        if (error) return json({ error: "No se pudo guardar la fuente verificada", detail: error.message }, 500);
      }
      let removed = 0;
      if (body?.final === true) {
        const { data: del, error } = await admin.from("pbb_conocimiento").delete().neq("sync_id", syncId).select("clave");
        if (error) return json({ error: "No se pudieron retirar registros antiguos", detail: error.message }, 500);
        removed = (del || []).length;
      }
      return json({ saved: rows.length, removed, final: body?.final === true });
    }

    if (action === "kb_status") {
      const { data, error } = await admin.from("pbb_conocimiento").select("tipo,updated_at").limit(5000);
      if (error) return json({ error: "No se pudo leer la fuente verificada", detail: error.message }, 500);
      const byType: Record<string, number> = {};
      let latest = "";
      for (const r of data || []) { byType[r.tipo] = (byType[r.tipo] || 0) + 1; if (r.updated_at > latest) latest = r.updated_at; }
      return json({ total: (data || []).length, byType, updated_at: latest || null });
    }

    if (action === "list_source_pdfs") {
      const { data: objects, error } = await admin.storage.from("planos").list("", { limit: 200, sortBy: { column: "name", order: "asc" } });
      if (error) return json({ error: "No se pudo listar el bucket planos", detail: error.message }, 500);
      const { data: indexed, error: indexError } = await admin.from("pbb_documentos")
        .select("id,storage_path,estado_indexacion,total_paginas,paginas_indexadas,revision,tipo,error_indexacion");
      if (indexError) return json({ error: "No se pudo leer el índice documental", detail: indexError.message }, 500);
      const byPath = new Map((indexed || []).map((item: any) => [item.storage_path, item]));
      const files = (objects || []).filter((item: any) => /\.pdf$/i.test(item.name)).map((item: any) => ({
        name: item.name, size: item.metadata?.size || null, indexed: byPath.get(item.name) || null,
      }));
      return json({ files, total: files.length });
    }

    if (action === "index_start") {
      const storagePath = String(body?.storage_path || "").trim();
      const fileName = String(body?.file_name || storagePath).trim();
      if (!storagePath || storagePath.includes("..") || !/\.pdf$/i.test(storagePath) || storagePath.length > 500) return json({ error: "Ruta PDF no válida" }, 400);
      const { data: objects, error: listError } = await admin.storage.from("planos").list("", { limit: 200 });
      if (listError || !(objects || []).some((item: any) => item.name === storagePath)) return json({ error: "El PDF no existe en el bucket privado planos" }, 404);
      const { data: doc, error: upsertError } = await admin.from("pbb_documentos").upsert({
        bucket_id: "planos", storage_path: storagePath, nombre_archivo: fileName, tipo: body?.tipo || null, revision: body?.revision || null,
        posicion: body?.posicion || null, estado_indexacion: "indexando", error_indexacion: null, creado_por: user.id, updated_at: new Date().toISOString(),
      }, { onConflict: "storage_path" }).select("id").single();
      if (upsertError || !doc) return json({ error: "No se pudo crear el registro documental", detail: upsertError?.message }, 500);
      // Reanudación segura: se conservan los fragmentos existentes (index_pages sustituye solo las páginas que recibe).
      return json({ document_id: doc.id, status: "indexando" });
    }

    if (action === "index_pages_done") {
      // Para reanudar: páginas ya guardadas y, de ellas, las que tienen análisis gráfico.
      const documentId = String(body?.document_id || "");
      const { data, error } = await admin.from("pbb_documentos_fragmentos").select("pagina_pdf,metadata").eq("documento_id", documentId).limit(20000);
      if (error) return json({ error: "No se pudo leer el progreso", detail: error.message }, 500);
      const pages = new Set<number>(), graph = new Set<number>();
      for (const r of data || []) { pages.add(r.pagina_pdf); if (r?.metadata?.analisis_grafico === true) graph.add(r.pagina_pdf); }
      return json({ pages: [...pages].sort((a, b) => a - b), graph_pages: [...graph].sort((a, b) => a - b) });
    }

    if (action === "ocr_page") {
      const documentId = String(body?.document_id || "");
      const pageNumber = Number(body?.pagina_pdf);
      const mimeType = String(body?.mime_type || "");
      const imageBase64 = String(body?.image_base64 || "");
      if (!documentId || !Number.isInteger(pageNumber) || pageNumber < 1) return json({ error: "Documento o número de página no válido" }, 400);
      if (!["image/jpeg", "image/png"].includes(mimeType)) return json({ error: "Formato de imagen OCR no admitido" }, 400);
      if (!imageBase64 || imageBase64.length > 7_000_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) return json({ error: "Imagen OCR vacía o superior al límite permitido" }, 413);
      const { data: doc, error: docError } = await admin.from("pbb_documentos").select("id,nombre_archivo").eq("id", documentId).maybeSingle();
      if (docError || !doc) return json({ error: "Documento de OCR no encontrado" }, 404);
      const prompt = [
        "Analiza visualmente esta página de un plano eléctrico industrial de una pasarela de embarque TKE.",
        "Primero transcribe literalmente todo el texto técnico legible: códigos de equipos, referencias, números y colores de conductores, bornes, pines, direcciones PLC, referencias cruzadas, folios y etiquetas. Respeta exactamente signos +, -, :, ., /, letras y ceros.",
        "Después añade un bloque titulado MAPA GRÁFICO. Describe solo relaciones que puedas seguir en la imagen: líneas continuas, puntos de unión visibles, cruces sin unión visible, bornes, conectores, entradas/salidas y referencias de continuación fuera de hoja.",
        "Para cada tramo visual legible indica: etiqueta exacta del conductor y color (si aparecen), origen gráfico, destino gráfico, si hay punto de unión, y la posición/zona de la hoja. Si no puedes identificar un extremo, escribe NO DETERMINADO.",
        "No infieras conexiones por proximidad, alineación aproximada, mismo número/color, potencial común ni por compartir una página. No confundas cruce de líneas con unión.",
        "Cuando una línea llegue a una referencia cruzada, transcribe la referencia exacta pero no inventes la hoja de destino.",
        "Separa claramente TEXTO TRANSCRITO de MAPA GRÁFICO. Marca [ILEGIBLE] donde corresponda. No inventes caracteres ni completes circuitos.",
        "Devuelve únicamente esos dos bloques, sin diagnóstico ni recomendaciones.",
      ].join(" ");
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: imageBase64 } }] }],
          generationConfig: { temperature: 0, maxOutputTokens: 7000 },
        }),
      });
      const result = await response.json().catch(() => ({}));
      const text = result?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("\n").trim() || "";
      if (!response.ok || !text) return json({ error: "El OCR no pudo leer la página", detail: result?.error?.message || `Gemini Vision HTTP ${response.status}` }, 502);
      return json({ document_id: documentId, pagina_pdf: pageNumber, text, extraction: "gemini_vision_ocr" });
    }

    if (action === "index_pages") {
      const documentId = String(body?.document_id || "");
      const pages = Array.isArray(body?.pages) ? body.pages : [];
      if (!documentId || pages.length < 1 || pages.length > 4) return json({ error: "Envía entre 1 y 4 páginas por lote" }, 400);
      const { data: doc, error: docError } = await admin.from("pbb_documentos").select("id").eq("id", documentId).maybeSingle();
      if (docError || !doc) return json({ error: "Documento de indexación no encontrado" }, 404);
      const rows: any[] = [];
      let indexedPages = 0;
      for (const page of pages) {
        const pageNumber = Number(page?.pagina_pdf);
        const pageText = String(page?.text || "").trim();
        if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageText.length > 50000) return json({ error: "Página o texto fuera de límites" }, 400);
        if (!pageText) continue;
        indexedPages++;
        const chunks = splitText(pageText);
        for (let i = 0; i < chunks.length; i++) {
          const vector = await embedText(chunks[i], "RETRIEVAL_DOCUMENT", geminiKey);
          rows.push({
            documento_id: documentId, pagina_pdf: pageNumber, folio: page?.folio == null ? null : String(page.folio).slice(0, 30),
            numero_fragmento: i + 1, contenido: chunks[i], identificadores: identifiersOf(chunks[i]), embedding: JSON.stringify(vector),
            metadata: {
              fuente: String(page?.fuente || "pdfjs"), extraccion: String(page?.extraccion || "texto_por_pagina"),
              ocr: page?.fuente === "gemini_vision" || String(page?.extraccion || "").includes("ocr_vision"), analisis_grafico: page?.analisis_grafico === true,
            },
          });
        }
      }
      if (rows.length) {
        const pageNumbers = [...new Set(pages.filter((p: any) => String(p?.text || "").trim()).map((p: any) => Number(p.pagina_pdf)))];
        const { error: deleteError } = await admin.from("pbb_documentos_fragmentos").delete().eq("documento_id", documentId).in("pagina_pdf", pageNumbers);
        if (deleteError) return json({ error: "No se pudieron sustituir los fragmentos anteriores de las páginas", detail: deleteError.message }, 500);
        const { error: insertError } = await admin.from("pbb_documentos_fragmentos").upsert(rows, { onConflict: "documento_id,pagina_pdf,numero_fragmento" });
        if (insertError) return json({ error: "No se pudieron guardar los fragmentos", detail: insertError.message }, 500);
      }
      return json({ document_id: documentId, pages_received: pages.length, pages_with_text: indexedPages, chunks_saved: rows.length });
    }

    if (action === "index_finish") {
      const documentId = String(body?.document_id || "");
      const totalPages = Number(body?.total_pages || 0);
      if (!documentId || !Number.isInteger(totalPages) || totalPages < 1 || totalPages > 5000) return json({ error: "Total de páginas no válido" }, 400);
      const { data: rows, error: rowsError } = await admin.from("pbb_documentos_fragmentos").select("pagina_pdf,metadata").eq("documento_id", documentId).limit(20000);
      if (rowsError) return json({ error: "No se pudo verificar el índice", detail: rowsError.message }, 500);
      const pagesIndexed = new Set((rows || []).map((row: any) => row.pagina_pdf)).size;
      const graphPages = new Set((rows || []).filter((row: any) => row?.metadata?.analisis_grafico === true).map((row: any) => row.pagina_pdf)).size;
      const graphRequired = body?.require_graph_analysis === true;
      const textComplete = pagesIndexed === totalPages;
      const graphComplete = !graphRequired || graphPages === totalPages;
      const status = textComplete && graphComplete ? "indexado" : pagesIndexed > 0 ? "parcial" : "error";
      const warning = !textComplete
        ? `Texto extraíble en ${pagesIndexed} de ${totalPages} páginas; las restantes requieren OCR o revisión.`
        : graphRequired && !graphComplete
          ? `Análisis gráfico verificado en ${graphPages} de ${totalPages} páginas. La indexación no se considera completa para planos RCS/PLC hasta procesar gráficamente todas las páginas.`
          : null;
      const { error: updateError } = await admin.from("pbb_documentos").update({
        total_paginas: totalPages, paginas_indexadas: pagesIndexed, estado_indexacion: status, error_indexacion: warning, updated_at: new Date().toISOString(),
      }).eq("id", documentId);
      if (updateError) return json({ error: "No se pudo cerrar la indexación", detail: updateError.message }, 500);
      return json({ document_id: documentId, total_pages: totalPages, indexed_pages: pagesIndexed, graph_pages: graphPages, status, error_indexacion: warning });
    }

    if (action === "index_fail") {
      // No se pierde lo hecho: si ya hay páginas guardadas queda «parcial» y se puede reanudar.
      const documentId = String(body?.document_id || "");
      const reason = String(body?.reason || "Error de indexación").slice(0, 1000);
      const totalPages = Number(body?.total_pages || 0);
      const { data: rows } = await admin.from("pbb_documentos_fragmentos").select("pagina_pdf").eq("documento_id", documentId).limit(20000);
      const done = new Set((rows || []).map((r: any) => r.pagina_pdf)).size;
      const upd: any = { estado_indexacion: done > 0 ? "parcial" : "error", error_indexacion: (done > 0 ? `Interrumpida en ${done} páginas (reanudable): ` : "") + reason, paginas_indexadas: done, updated_at: new Date().toISOString() };
      if (Number.isInteger(totalPages) && totalPages > 0) upd.total_paginas = totalPages;
      const { error } = await admin.from("pbb_documentos").update(upd).eq("id", documentId);
      if (error) return json({ error: "No se pudo registrar el error", detail: error.message }, 500);
      return json({ document_id: documentId, status: upd.estado_indexacion, indexed_pages: done });
    }

    return json({ error: "Acción documental desconocida" }, 400);
  }

  // ===================== CONSULTA AL AGENTE =====================
  // v1239: FOTO O ARCHIVO AL CHAT · hasta 3 adjuntos (fotos JPG/PNG/WEBP o PDF) que se analizan con la OT; no se guardan, solo su nombre
  const MIME_OK = /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/;
  const adjuntos = (Array.isArray(body?.adjuntos) ? body.adjuntos : []).slice(0, 3)
    .map((a: any) => ({ mime: String(a?.mime || ""), data: String(a?.data || "").replace(/\s+/g, ""), nombre: String(a?.nombre || "adjunto").slice(0, 80) }))
    .filter((a: any) => MIME_OK.test(a.mime) && a.data.length > 100 && a.data.length < 7_000_000 && /^[A-Za-z0-9+/=]+$/.test(a.data));
  if (adjuntos.reduce((n: number, a: any) => n + a.data.length, 0) > 12_000_000) return json({ error: "Adjuntos demasiado grandes", detail: "Máximo unos 9 MB entre todos los adjuntos" }, 413);
  let message = String(body?.message || "").trim();
  if (!message && adjuntos.length) message = "Analiza lo adjunto en el contexto de la OT.";
  const otContext = String(body?.context || "").trim().slice(0, 6000);
  let threadId = body?.thread_id ? String(body.thread_id) : null;
  if (!message || message.length > 12000) return json({ error: "El mensaje debe tener entre 1 y 12000 caracteres" }, 400);
  const notaAdj = adjuntos.length ? `\n📎 Adjuntos: ${adjuntos.map((a: any) => a.nombre).join(", ")}` : "";

  if (threadId) {
    const { data: thread, error } = await admin.from("agente_hilos").select("id,user_id,contexto").eq("id", threadId).maybeSingle();
    if (error || !thread || thread.user_id !== user.id) return json({ error: "Expediente no encontrado" }, 404);
    if (otContext) await admin.from("agente_hilos").update({ contexto: { ot: otContext } }).eq("id", threadId).eq("user_id", user.id);
  } else {
    const title = message.replace(/\s+/g, " ").slice(0, 72) || "Nueva consulta";
    const { data: thread, error } = await admin.from("agente_hilos").insert({ user_id: user.id, titulo: title, contexto: body?.modo === "libre" ? { modo: "libre" } : otContext ? { ot: otContext } : {} }).select("id").single();
    if (error || !thread) return json({ error: "No se pudo crear el expediente" }, 500);
    threadId = thread.id;
  }

  // v1207: «Reintentar» tras un fallo del proveedor: no se duplica la pregunta si ya es la última guardada
  let yaGuardado = false;
  if (body?.reintento === true) {
    const { data: ult } = await admin.from("agente_mensajes").select("rol,contenido").eq("hilo_id", threadId).eq("user_id", user.id).order("created_at", { ascending: false }).limit(1);
    yaGuardado = !!(ult && ult[0] && ult[0].rol === "user" && ult[0].contenido === message + notaAdj);
  }
  // v1296: «🧠 Preguntar a Claude» sobre una respuesta de Gemini: la pregunta ya está guardada (penúltimo mensaje)
  if (body?.motor === "claude" && body?.repregunta === true) {
    const { data: ult2 } = await admin.from("agente_mensajes").select("rol,contenido").eq("hilo_id", threadId).eq("user_id", user.id).order("created_at", { ascending: false }).limit(3);
    yaGuardado = !!(ult2 || []).some((m: any) => m.rol === "user" && m.contenido === message + notaAdj);
  }
  const { error: saveUserError } = yaGuardado ? { error: null } : await admin.from("agente_mensajes").insert({ hilo_id: threadId, user_id: user.id, rol: "user", contenido: message + notaAdj });
  if (saveUserError) return json({ error: "No se pudo guardar el mensaje" }, 500);
  const { data: history, error: historyError } = await admin.from("agente_mensajes").select("rol,contenido")
    .eq("hilo_id", threadId).eq("user_id", user.id).order("created_at", { ascending: true }).limit(30);
  if (historyError) return json({ error: "No se pudo recuperar el historial" }, 500);

  // v1240: MODO «💬 CLAUDE LIBRE» · conversación directa con Claude, sin el formato fijo del supervisor, sin RAG ni herramientas
  // v1240 → v1295: el modo «💬 Claude libre» ya no es una conversación «a ciegas»: va por el MODO CONSULTA (más abajo) con la fuente
  // verificada, los planos (RAG) y las herramientas de la PWA.
  // Contexto de OT guardado en el expediente (para las preguntas siguientes del mismo caso).
  let caseContext = otContext;
  if (!caseContext) {
    const { data: th } = await admin.from("agente_hilos").select("contexto").eq("id", threadId).maybeSingle();
    caseContext = String(th?.contexto?.ot || "");
  }
  const searchText = (caseContext ? caseContext + "\n" : "") + message;

  // ---- 1) FUENTE VERIFICADA PWA (prioritaria) ----
  let verified: any[] = [];
  let verifiedBlock = "";
  // v1298: las cuatro búsquedas previas (fuente verificada, planos RAG, puentes y cámaras) van EN PARALELO: la consulta tarda lo que la más lenta
  const pVer = (async () => { try {
    const ids = queryIds(searchText);
    const q = ftsQuery(searchText);
    const { data: first, error } = await admin.rpc("buscar_conocimiento_pbb", { q, ids: ids.length ? ids : null, n: 14 });
    if (error) throw new Error(error.message);
    verified = first || [];
    // Segundo salto: identificadores de las reglas y señales recuperadas → sus señales / borneros / componentes.
    const hop = [...new Set(verified.filter((r: any) => r.tipo === "regla" || r.tipo === "senal").flatMap((r: any) => r.identificadores || []))]
      .filter((x: string) => !ids.includes(x)).slice(0, 30);
    if (hop.length) {
      const { data: second } = await admin.rpc("buscar_conocimiento_pbb", { q: "", ids: hop, n: 10 });
      const seen = new Set(verified.map((r: any) => r.clave));
      for (const r of second || []) if (!seen.has(r.clave) && r.tipo !== "componente") { verified.push(r); seen.add(r.clave); }
    }
    let budget = 14000;
    const parts: string[] = [];
    for (const r of verified.slice(0, 20)) {
      const t = `[PWA · ${r.tipo.toUpperCase()} · ${r.titulo}]\n${String(r.contenido).slice(0, 2500)}`;
      if (budget - t.length < 0) break;
      budget -= t.length; parts.push(t);
    }
    verifiedBlock = parts.join("\n\n");
  } catch (error) {
    verifiedBlock = "";
    console.warn("fuente verificada", error);
  } })();

  // ---- 2) RAG documental (embeddings + literal + referencias cruzadas + conductor) ----
  let sources: any[] = [];
  let evidence = "";
  let retrievalWarning = "";
  const pRag = (async () => { try {
    const { count: indexedCount, error: countError } = await admin.from("pbb_documentos")
      .select("id", { count: "exact", head: true }).in("estado_indexacion", ["indexado", "parcial"]);
    if (countError) throw new Error(countError.message);
    if (!indexedCount) {
      retrievalWarning = "La base documental todavía no contiene PDF indexados.";
    } else {
      const queryVector = await embedText(searchText.slice(0, 6000), "RETRIEVAL_QUERY", geminiKey);
      const { data: matches, error: searchError } = await admin.rpc("buscar_fragmentos_pbb", { query_embedding: JSON.stringify(queryVector), query_text: message, match_count: 8 });
      if (searchError) throw new Error(searchError.message);
      const firstPass = matches || [];
      const requestedIds = [...new Set(identifiersOf(message))];
      let exactPass: any[] = [];
      const addDocMeta = async (rowsIn: any[], score: number) => {
        if (!rowsIn.length) return [];
        const docIds = [...new Set(rowsIn.map((row: any) => row.documento_id))];
        const { data: docs } = await admin.from("pbb_documentos").select("id,nombre_archivo,revision,tipo").in("id", docIds);
        const docMap = new Map((docs || []).map((doc: any) => [doc.id, doc]));
        return rowsIn.map((row: any) => ({ fragmento_id: row.id, ...row, ...(docMap.get(row.documento_id) || {}), puntuacion: score }));
      };
      if (requestedIds.length) {
        const { data: exactRows, error: exactError } = await admin.from("pbb_documentos_fragmentos")
          .select("id,documento_id,pagina_pdf,folio,numero_fragmento,contenido,identificadores").overlaps("identificadores", requestedIds).limit(120);
        if (!exactError && exactRows?.length) exactPass = await addDocMeta(exactRows, 0.99);
      }
      // Trazabilidad literal de conductores (modo conservador; limitado al esquema general rev. J).
      const conductorMatch = message.match(/\b(?:CONDUCTOR|CABLE|HILO)\s+(\d{1,4})\b/i);
      const conductorColorMatch = message.match(/\bCOLOR\s+([A-Z]{1,3})\b/i) || message.match(/\b(?:CONDUCTOR|CABLE|HILO)\s+\d{1,4}\s*\(\s*([A-Z]{1,3})\s*\)/i) || message.match(/\b(?:CONDUCTOR|CABLE|HILO)\s+\d{1,4}\s+(RD|BU|BN|BK|WH|GY|GN|YE|OG|VT|PK|GNYE)\b/i);
      let conductorPass: any[] = [];
      let conductorTraceLabel = "";
      let conductorAllowedDocIds: string[] = [];
      if (conductorMatch) {
        const conductorNumber = conductorMatch[1];
        const conductorColor = (conductorColorMatch?.[1] || "").toUpperCase();
        conductorTraceLabel = conductorColor ? `CONDUCTOR ${conductorNumber} COLOR ${conductorColor}` : `CONDUCTOR ${conductorNumber}`;
        const { data: generalDocs, error: generalDocsError } = await admin.from("pbb_documentos").select("id,nombre_archivo,revision,tipo")
          .ilike("nombre_archivo", "%T87911031210ES_BARAJAS_T4T4S_Rev_J_ESQUEMA%").eq("revision", "J").limit(10);
        if (generalDocsError) throw new Error("No se pudo localizar el esquema general rev. J: " + generalDocsError.message);
        const generalDocIds = (generalDocs || []).filter((doc: any) => doc.tipo === "RCS").map((doc: any) => doc.id);
        conductorAllowedDocIds = generalDocIds;
        if (generalDocIds.length) {
          const { data: candidateRows, error: conductorError } = await admin.from("pbb_documentos_fragmentos")
            .select("id,documento_id,pagina_pdf,folio,numero_fragmento,contenido,identificadores").in("documento_id", generalDocIds).ilike("contenido", "%" + conductorNumber + "%").limit(500);
          if (conductorError) throw new Error("No se pudo buscar el conductor literal: " + conductorError.message);
          const numberPattern = new RegExp("(^|[^0-9])" + conductorNumber + "([^0-9]|$)");   // solo dígitos: no hace falta escapar
          const colorPattern = conductorColor
            ? new RegExp(`(?:\\b${conductorColor}\\s+${conductorNumber}\\b|\\b${conductorNumber}\\s+${conductorColor}\\b|\\b${conductorNumber}\\s*\\(\\s*${conductorColor}\\s*\\))`, "i")
            : numberPattern;
          const hits = (candidateRows || []).filter((row: any) => { const c = String(row.contenido || ""); return numberPattern.test(c) && colorPattern.test(c); });
          conductorPass = hits.map((row: any) => ({
            fragmento_id: row.id, ...row, ...(generalDocs || []).find((doc: any) => doc.id === row.documento_id),
            puntuacion: 1.2, trazabilidad_conductor_literal: true, conductor_consultado: conductorTraceLabel,
          }));
          exactPass.push(...conductorPass);
        }
      }
      // Referencias cruzadas literales de hoja/zona (p. ej. 70.30:B) y su hoja de destino.
      const requestedCrossRefs = [...new Set(message.toUpperCase().match(/\b\d{1,3}\.\d{1,2}:[A-E]\b/g) || [])];
      const crossRefPass: any[] = [];
      const destinationIds = new Set<string>();
      for (const crossRef of requestedCrossRefs) {
        const { data: refRows, error: refError } = await admin.from("pbb_documentos_fragmentos")
          .select("id,documento_id,pagina_pdf,folio,numero_fragmento,contenido,identificadores").ilike("contenido", "%" + crossRef + "%").limit(80);
        if (refError || !refRows?.length) continue;
        for (const row of refRows) {
          crossRefPass.push(row);
          const tail = String(row.contenido || "").toUpperCase().split(crossRef)[1] || "";
          const targetMatch = tail.match(/^\s*\+?([A-Z]{1,4}\d?-[A-Z]{1,3}\d+(?:\.\d+)?)/);
          if (targetMatch?.[1]) destinationIds.add(targetMatch[1].toUpperCase());
        }
      }
      let destinationPass: any[] = [];
      if (destinationIds.size) {
        const { data: targetRows, error: targetError } = await admin.from("pbb_documentos_fragmentos")
          .select("id,documento_id,pagina_pdf,folio,numero_fragmento,contenido,identificadores").overlaps("identificadores", [...destinationIds]).limit(120);
        if (!targetError && targetRows?.length) destinationPass = targetRows;
      }
      if (crossRefPass.length || destinationPass.length) exactPass.push(...await addDocMeta([...crossRefPass, ...destinationPass], 1.0));
      // Segundo salto por identificadores.
      const linkedIds = [...new Set([...firstPass, ...crossRefPass].flatMap((item: any) => item.identificadores || []))].slice(0, 20);
      let secondPass: any[] = [];
      if (linkedIds.length) {
        const { data: related, error: relatedError } = await admin.rpc("buscar_fragmentos_pbb", { query_embedding: JSON.stringify(queryVector), query_text: message + " " + linkedIds.join(" "), match_count: 12 });
        if (!relatedError) secondPass = related || [];
      }
      if (conductorMatch) {
        const allowed = new Set(conductorAllowedDocIds);
        const belongsToGeneral = (item: any) => allowed.has(item.documento_id);
        secondPass = secondPass.filter(belongsToGeneral);
        exactPass = exactPass.filter(belongsToGeneral);
      }
      const unique = new Map<number, any>();
      for (const item of [...firstPass, ...secondPass, ...exactPass]) {
        if (item?.fragmento_id != null) {
          const previous = unique.get(item.fragmento_id);
          if (!previous || Number(item.puntuacion || 0) > Number(previous.puntuacion || 0)) unique.set(item.fragmento_id, item);
        }
      }
      const byDoc = new Map<string, any[]>();
      for (const item of unique.values()) {
        const key = String(item.nombre_archivo || item.documento_id || "sin_documento");
        if (!byDoc.has(key)) byDoc.set(key, []);
        byDoc.get(key)!.push(item);
      }
      const requestedDin = requestedIds.filter((id: string) => /^DIN\d{2,3}$/.test(id));
      for (const group of byDoc.values()) {
        group.sort((a: any, b: any) => {
          const traceScore = (item: any) => item.trazabilidad_conductor_literal ? 1 : 0;
          const score = (item: any) => requestedDin.filter((id: string) => (item.identificadores || []).includes(id)).length;
          return traceScore(b) - traceScore(a) || score(b) - score(a) || Number(b.puntuacion || 0) - Number(a.puntuacion || 0) || Number(a.pagina_pdf || 0) - Number(b.pagina_pdf || 0);
        });
      }
      if (conductorMatch) {
        sources = conductorPass.slice(0, 20);
      } else {
        sources = [];
        let depth = 0;
        while (sources.length < 16) {
          let added = false;
          for (const group of byDoc.values()) if (group[depth] && sources.length < 16) { sources.push(group[depth]); added = true; }
          if (!added) break;
          depth++;
        }
      }
      if (sources.length) {
        const byDocument = new Map<string, any[]>();
        for (const item of sources) {
          const name = String(item.nombre_archivo || "Documento sin título");
          if (!byDocument.has(name)) byDocument.set(name, []);
          byDocument.get(name)!.push(item);
        }
        evidence = [...byDocument.entries()].map(([documentName, items], docIndex) => {
          const header = `========== DOCUMENTO ${docIndex + 1}: ${documentName} | Revisión: ${items[0]?.revision || "no indicada"} | Tipo: ${items[0]?.tipo || "no indicado"} ==========`;
          const traceHeader = conductorTraceLabel && items.some((item: any) => item.trazabilidad_conductor_literal)
            ? `COINCIDENCIAS LITERALES PARA ${conductorTraceLabel}: estas páginas contienen el número/color. Esto NO demuestra continuidad entre ellas.` : "";
          const fragments = items.map((item: any, index: number) =>
            `[CITA ${documentName} · fragmento ${index + 1}] Página PDF: ${item.pagina_pdf} | Folio impreso: ${item.folio || "no recuperado"}.\n${String(item.contenido || "").slice(0, 2400)}`).join("\n\n");
          return `${header}\n${traceHeader}\n${fragments}\n========== FIN DOCUMENTO ${docIndex + 1} ==========`;
        }).join("\n\n");
      } else {
        retrievalWarning = "La búsqueda documental se ha ejecutado, pero no ha recuperado fragmentos relevantes del índice actual.";
      }
    }
  } catch (error) {
    retrievalWarning = "La búsqueda documental no ha podido completarse: " + String((error as Error)?.message || error);
  } })();

  // v1204: elemento ACTIVADO o petición de sacar la PBB → puentes validados de la PWA SIEMPRE, con su croquis (no depende de que el modelo llame a la herramienta)
  const db = { url, key: service };
  const RX_SACAR = /\b(sac[ao]r?|s[aá]came|puente[as]?|puentea|retirar? la|bloquead[ao]|activad[ao]|pisad[ao]|final(es)? de carrera|freno|fc)\b/i;
  // v1428: si piden la SIMULACIÓN / movimiento / funcionamiento normal de un componente (y NO un puente), no se disparan los puentes:
  // va la simulación de la guía de campo (brazo, almena/giro, 400 Hz, bordes, capota, hidráulica), nunca un límite/puente.
  const RX_SIM = /(simulaci|animaci|secuencia|funcionamiento|c[oó]mo funciona|en movimiento|\bmovimiento\b)/i;
  const RX_PTE = /(puente|puentea|soltar\s+(el\s+)?hilo|aislar|zona segura|sacar la (pbb|pasarela)|desatrac)/i;
  const esSimMsg = RX_SIM.test(message) && !RX_PTE.test(message);
  let puentesPre: any = null;
  // v1209: el elemento activado sale de lo que describe la OT (descripción, alarmas, componentes) y de lo que escribe el técnico
  const datosOT = caseContext.split("\n").filter((l) => /^(Descripci|Alarmas RCS|Alarma Magelis|Componentes|Observaciones)/i.test(l)).join(" ").slice(0, 800);
  // v1252: en el análisis automático de la OT (preparar) la pregunta fija siempre nombra «puente»; manda lo que trae la OT
  // (una OT de cámara no tiene elemento activado → sin bloque de puentes)
  const pPue = (async () => { if (body?.preparar === true ? (RX_SACAR.test(datosOT) || /Alarma(s RCS| Magelis)|Componentes/i.test(datosOT)) : (RX_SACAR.test(message) && !esSimMsg)) {
    // v1270: el segundo intento (con la pregunta y los mensajes anteriores) NO se hace en el análisis automático (preparar), y nunca usa
    // la pregunta fija «Analiza esta OT recién abierta…»: su texto («final de carrera, sensor de seguridad, freno…») traía puentes ajenos
    // a la OT (p. ej. el sensor del portón C-S9 · E-A8 1.1 en una OT de la 011)
    const FIJA = /^Analiza esta OT reci[eé]n abierta/i;
    try { puentesPre = await puentesProvisionales(db, (body?.preparar === true || FIJA.test(message) ? "" : message) + " " + datosOT); if (!puentesPre?.puentes?.length && body?.preparar !== true && !FIJA.test(message)) {
      const prev = (history || []).filter((m: any) => m.rol === "user" && !FIJA.test(String(m.contenido))).slice(-4, -1).map((m: any) => String(m.contenido).slice(0, 400)).join(" ");
      puentesPre = await puentesProvisionales(db, message + " " + prev + " " + datosOT); } } catch { puentesPre = null; }
    if (!puentesPre?.puentes?.length) puentesPre = null;
  } })();
  // v1218: GUÍA DE CAMPO · cámaras RCS y red de la PBB de la OT cuando se pregunta por cámaras, IP, web, red, ping o switch
  let camBlock = "";
  const pCam = (async () => { if (/c[aá]mara|v[ií]deo|\bip\b|direcci[oó]n web|\bweb\b|\burl\b|http|\bred\b|\bping\b|switch|e-v1|poe/i.test(message)) {
    const posM = (message.match(/\b(5\d\d)\b/) || caseContext.match(/\bPBB\s*(5\d\d)\b/i) || [])[1];
    if (posM) { try { const cr = await camarasRcs(db, posM, ""); if (!(cr as any).error) { camBlock = `\n\n=== GUÍA DE CAMPO · CÁMARAS RCS Y RED DE LA PBB ${posM} (PWA) ===\n${JSON.stringify(cr)}\n=== FIN GUÍA DE CAMPO ===`; } } catch { camBlock = ""; } }
  } })();
  await Promise.all([pVer, pRag, pPue, pCam]);
  const contents = (history || []).map((m: any) => ({ role: m.rol === "assistant" ? "model" : "user", parts: [{ text: String(m.contenido).slice(0, 12000) }] }));
  const last = contents[contents.length - 1];
  if (last?.role === "user") {
    const otBlock = caseContext ? `\n\n=== DATOS DE LA OT EN LA PWA (registro, no medición de campo) ===\n${caseContext}\n=== FIN DATOS OT ===` : "";
    const pwaBlock = verifiedBlock
      ? `\n\n=== FUENTE VERIFICADA PWA (prioritaria; confirmada en campo salvo «revisión PENDIENTE») ===\n${verifiedBlock}\n=== FIN FUENTE VERIFICADA ===`
      : `\n\n=== FUENTE VERIFICADA PWA ===\nSin registros aplicables para esta consulta.`;
    const ragBlock = evidence
      ? `\n\n=== FRAGMENTOS DOCUMENTALES RECUPERADOS (RAG) ===\n${evidence}\n=== FIN DE FRAGMENTOS ===\nUsa solo los datos que respaldan la fuente verificada y estos fragmentos, y cita sus referencias.`
      : `\n\n=== ESTADO DE LA BÚSQUEDA DOCUMENTAL ===\n${retrievalWarning}\nNo presentes bornes, módulos ni conexiones como confirmados sin evidencia (PWA o documental).`;
    const pzBlock = puentesPre ? `\n\n=== PUENTES PROVISIONALES VALIDADOS PWA PARA ESTA CONSULTA (preséntalos PRIMERO si el técnico tiene que sacar la PBB) ===\n${JSON.stringify({ puentes: puentesPre.puentes, nunca: puentesPre.nunca })}\n=== FIN PUENTES ===` : "";
    last.parts[0].text += otBlock + pzBlock + camBlock + pwaBlock + ragBlock;
  }

  // v1239: los adjuntos van en la última pregunta (Gemini: inlineData · Claude: image / document)
  if (adjuntos.length && last?.role === "user") {
    last.parts[0].text += `\n\n=== ADJUNTOS DEL TÉCNICO (${adjuntos.length}) ===\nSe adjuntan ${adjuntos.map((a: any) => a.mime === "application/pdf" ? "un PDF «" + a.nombre + "»" : "una foto «" + a.nombre + "»").join(", ")}. Analízalos con la OT: di lo que se ve que sea relevante para la avería (alarmas y su estado en la Magelis, LEDs del PLC, bornas, cableado, componentes, daños, lecturas del polímetro…) en «3. Hechos de campo» como observado en la foto/documento, y úsalo en las hipótesis y en la actuación. Si algo no se lee bien, dilo y pide otra foto concreta.`;
    for (const a of adjuntos) (last.parts as any[]).push({ inlineData: { mimeType: a.mime, data: a.data } });
  }
  // v1184: bucle de function calling (máx. 4 rondas de herramientas)
  const usadas: string[] = [];
  let answerText = "";
  let modeloUsado = MODEL;
  const superior = body?.motor === "superior";
  // v1202/v1207: Claude con las mismas herramientas PWA (modelo superior o respaldo si Gemini está saturado)
  const claveClaude = async () => {
    let ka = "";
    try { const { data: kp } = await admin.rpc("ia_clave_usuario", { u: user.id, p: "anthropic" }); if (typeof kp === "string") ka = kp; } catch { /* */ }
    if (!ka) ka = Deno.env.get("ANTHROPIC_API_KEY") || "";
    if (!ka) { try { const { data: kv } = await admin.rpc("clave_lector", { n: "ANTHROPIC_API_KEY" }); if (typeof kv === "string") ka = kv; } catch { /* */ } }
    return ka;
  };
  const conClaude = async (ka: string, modelo: string, extra: string, sys?: string): Promise<{ ok: boolean; texto: string; error?: string }> => {
    const tipo = (t: any): any => { if (!t || typeof t !== "object") return t; const o: any = Array.isArray(t) ? [] : {};
      for (const [k, v] of Object.entries(t)) o[k] = k === "type" && typeof v === "string" ? v.toLowerCase() : tipo(v); return o; };
    const tools = DECLARACIONES.map((d: any) => ({ name: d.name, description: d.description, input_schema: tipo(d.parameters) }));
    const msgs: any[] = [];
    for (const c of contents) {
      const role = c.role === "model" ? "assistant" : "user";
      const text = (c.parts || []).map((p: any) => p.text || "").join("").trim();
      const media = (c.parts || []).filter((p: any) => p.inlineData).map((p: any) => p.inlineData.mimeType === "application/pdf"
        ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: p.inlineData.data } }
        : { type: "image", source: { type: "base64", media_type: p.inlineData.mimeType, data: p.inlineData.data } });
      if (!text && !media.length) continue;
      const bloques: any[] = [...media, ...(text ? [{ type: "text", text }] : [])];
      const prev = msgs[msgs.length - 1];
      if (prev && prev.role === role) {
        if (typeof prev.content === "string") prev.content = [{ type: "text", text: prev.content }];
        prev.content.push(...bloques);
      } else msgs.push({ role, content: media.length ? bloques : text });
    }
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    for (let ronda = 0; ronda < 4; ronda++) { // v1298: 4 rondas (antes 6): con las búsquedas previas y herramientas en paralelo sobra
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
        headers: { "x-api-key": ka, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: modelo, max_tokens: 6000, system: (sys ?? SYSTEM) + extra, messages: msgs, ...(ronda < 3 ? { tools } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return { ok: false, texto: "", error: j?.error?.message || `Claude HTTP ${r.status}` };
      const blocks: any[] = j.content || [];
      const uses = blocks.filter((b: any) => b.type === "tool_use");
      if (!uses.length || j.stop_reason !== "tool_use") return { ok: true, texto: blocks.filter((b: any) => b.type === "text").map((b: any) => b.text).join("").trim() };
      msgs.push({ role: "assistant", content: blocks });
      // v1298: Claude exige un tool_result por CADA tool_use (antes se cortaba a 6 y fallaba «tool_use ids were found without
      // tool_result blocks»); las herramientas se ejecutan EN PARALELO; a partir de la 8.ª se contesta que no se ejecuta
      const res: any[] = await Promise.all(uses.map(async (u: any, k: number) => {
        if (k >= 8) return { type: "tool_result", tool_use_id: u.id, content: JSON.stringify({ error: "límite de consultas por ronda: pide solo lo imprescindible" }) };
        usadas.push(`${u.name}(${Object.values(u.input || {}).join(" ")})`);
        const out = await ejecuta(db, u.name, u.input || {});
        return { type: "tool_result", tool_use_id: u.id, content: JSON.stringify(out).slice(0, 12000) };
      }));
      msgs.push({ role: "user", content: res });
    }
    return { ok: true, texto: "" };
  };
  // v1295: MODO CONSULTA · «💬 Claude libre» y «🛡 Supervisor PBB» sin OT: chat abierto sobre cualquier tema de las PBB, analizado
  // como Claude libre pero con las herramientas, la fuente verificada y los planos de la PWA (qué es, qué función hace, dónde está
  // conectado y cuál es la conexión más adecuada). Con OT abierta en el chat sigue el diagnóstico del supervisor.
  // v1296: en MODO CONSULTA responde primero GEMINI (consultas de dato); pasa a CLAUDE si Gemini no lo encuentra, falla o está
  // saturado, o si el técnico pulsa «🧠 Preguntar a Claude» (motor: "claude"). El diagnóstico de OT sigue con Claude como principal.
  // v1298: también es CONSULTA una pregunta de dato dentro de un chat de OT («dame las bornas de IT-X51», «qué es el hilo 205»…)
  const PREG_DATO = /^\s*(dame|dime|ens[eé][nñ]ame|qu[eé] (es|son|hay|hace|significa)|cu[aá]l(es)?|d[oó]nde|explica|define|lista|bornas? de|recorrido del?|para qu[eé] sirve)\b/i;
  const CONSULTA = body?.modo === "libre" || (body?.preparar !== true && (!caseContext || PREG_DATO.test(message)));
  const pideClaude = body?.motor === "claude";
  if (CONSULTA && !superior && pideClaude) {
    const ka = await claveClaude();
    if (ka) {
      const m = Deno.env.get("ANTHROPIC_MODEL_LIBRE") || "claude-sonnet-5-5";
      let r = await conClaude(ka, m, "", SYS_CONSULTA + `\nFecha de hoy: ${new Date().toISOString().slice(0, 10)}.`);
      if (!r.ok && /overloaded|529|rate|limit|unavailable/i.test(r.error || "")) { await wait(2000); r = await conClaude(ka, m, "", SYS_CONSULTA); }
      if (r.ok && r.texto) { answerText = r.texto; modeloUsado = m; }
    }
  }
  if (superior) {
    const ka = await claveClaude();
    if (!ka) return json({ error: "Sin clave de Claude", detail: "Falta ANTHROPIC_API_KEY (o tu clave propia en «Mi clave IA») para consultar el modelo superior" }, 503);
    modeloUsado = Deno.env.get("ANTHROPIC_MODEL_AGENTE") || "claude-opus-5-5";
    const r = await conClaude(ka, modeloUsado, SUPERIOR);
    if (!r.ok) return json({ error: "El modelo superior ha rechazado la consulta", detail: r.error }, 502);
    answerText = r.texto.replace(/\[DIFICIL\][\s\S]*?\[\/DIFICIL\]/gi, "").trim();
    if (answerText) answerText = `🧠 MODELO SUPERIOR (${modeloUsado})\n\n` + answerText;
  }
  // v1208: CLAUDE es el motor PRINCIPAL del agente (Sonnet); Gemini queda de respaldo si Claude falla o no hay clave
  let claudeProbado = false, avisoMotor = "";
  if (!superior && !CONSULTA && !answerText && (Deno.env.get("AGENTE_MOTOR") || "claude") === "claude") {
    const ka = await claveClaude();
    if (ka) {
      claudeProbado = true;
      const m = Deno.env.get("ANTHROPIC_MODEL_PRINCIPAL") || "claude-sonnet-5-5";
      let r = await conClaude(ka, m, "");
      if (!r.ok && /overloaded|529|rate|limit|unavailable/i.test(r.error || "")) { await wait(2000); r = await conClaude(ka, m, ""); }
      if (r.ok && r.texto) { answerText = r.texto; modeloUsado = m; }
      else avisoMotor = `⚡ Claude no ha respondido (${(r.error || "sin texto").slice(0, 120)}) · responde Gemini\n\n`;
    }
  }
  // v1207: Gemini con reintentos y modelos de respaldo si está saturado (429 / 500 / 503 «high demand»)
  const MODELOS = [MODEL, ...String(Deno.env.get("GEMINI_RESPALDO") || "gemini-3.5-flash,gemini-2.5-flash").split(",").map((x) => x.trim()).filter((x) => x && x !== MODEL)];
  const saturado = (st: number, msg: string) => st === 429 || st >= 500 || /high demand|overloaded|unavailable|try again later|exhausted/i.test(msg);
  let errorGemini = "";
  const llamaGemini = async (ronda: number): Promise<any> => {
    for (const m of MODELOS) {
      for (let intento = 0; intento < 2; intento++) {
        const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: CONSULTA ? SYS_CONSULTA : SYSTEM }] }, contents,
            tools: ronda < 3 ? [{ functionDeclarations: DECLARACIONES }] : undefined,
            generationConfig: { temperature: 0.15, maxOutputTokens: 2600 } }),
        });
        const result = await ai.json().catch(() => ({}));
        if (ai.ok) { modeloUsado = m; return result; }
        errorGemini = result?.error?.message || `Gemini HTTP ${ai.status}`;
        if (ai.status === 404) break;                       // ese modelo no existe en esta cuenta: siguiente
        if (!saturado(ai.status, errorGemini)) return { __error: errorGemini, __fatal: true };
        if (intento === 0) await wait(1500);
      }
    }
    return { __error: errorGemini };
  };
  let geminiCaido = false;
  let tLlenas = 0, tVacias = 0; // v1296: lo que devuelven las herramientas a Gemini (para pasar a Claude si no hay datos)
  for (let ronda = 0; ronda < 4 && !superior && !answerText; ronda++) { // v1298: 4 rondas (antes 5)
    const result = await llamaGemini(ronda);
    if (result?.__error) {
      if (result.__fatal) return json({ error: "El proveedor IA ha rechazado la consulta", detail: result.__error }, 502);
      geminiCaido = true; break;
    }
    const content = result?.candidates?.[0]?.content;
    const parts: any[] = content?.parts || [];
    const llamadas = parts.filter((p: any) => p.functionCall);
    if (!llamadas.length) { answerText = parts.map((part: any) => part.text || "").join("").trim(); break; }
    contents.push({ role: "model", parts });
    const respuestas: any[] = [];
    // v1298: herramientas de Gemini EN PARALELO y una respuesta por cada llamada
    respuestas.push(...await Promise.all(llamadas.map(async (p: any, k: number) => {
      const nombre = String(p.functionCall.name || ""), args = p.functionCall.args || {};
      if (k >= 8) return { functionResponse: { name: nombre, response: { resultado: { error: "límite de consultas por ronda" } } } };
      usadas.push(`${nombre}(${Object.values(args).join(" ")})`);
      const r = await ejecuta(db, nombre, args);
      if (/"registros":\[\]|Sin registros|no figura|no tiene esa borna|"existe":false|"error"/.test(JSON.stringify(r))) tVacias++; else tLlenas++;
      return { functionResponse: { name: nombre, response: { resultado: r } } };
    })));
    contents.push({ role: "user", parts: respuestas });
  }
  let escalado = "";
  if (CONSULTA && !superior && !pideClaude) {
    const NOENC = /no (est[aá]|aparece|figura|consta|lo encuentro|se (encuentra|ha encontrado|localiza))|no confirmad|sin registros|no (tengo|dispongo de) (datos|informaci)|no puedo (confirmar|determinar|localizar)/i;
    const motivo = geminiCaido ? "Gemini saturado" : !answerText ? "Gemini sin respuesta"
      : NOENC.test(answerText) ? "Gemini no lo ha encontrado" : (tLlenas === 0 && tVacias > 0) ? "Gemini no ha obtenido datos de la PWA" : "";
    if (motivo) {
      const ka = await claveClaude();
      if (ka) {
        for (let k = contents.length - 1; k >= 0; k--) if ((contents[k].parts || []).some((p: any) => p.functionCall || p.functionResponse)) contents.splice(k, 1);
        if (contents[contents.length - 1]?.role === "model") contents.pop();
        const m = Deno.env.get("ANTHROPIC_MODEL_LIBRE") || "claude-sonnet-5-5";
        let r = await conClaude(ka, m, "", SYS_CONSULTA);
        if (!r.ok && /overloaded|529|rate|limit|unavailable/i.test(r.error || "")) { await wait(2000); r = await conClaude(ka, m, "", SYS_CONSULTA); }
        if (r.ok && r.texto) { answerText = `🔁 ${motivo} · responde Claude\n\n` + r.texto; modeloUsado = m; escalado = motivo; geminiCaido = false; }
        else if (geminiCaido) return json({ error: "IA saturada", detail: "Google Gemini y Claude no han respondido. Reintenta en un minuto." }, 503);
      }
    }
  }
  if (geminiCaido && claudeProbado) return json({ error: "IA saturada", detail: "Claude y Google Gemini están saturados en este momento. Reintenta en un minuto." }, 503);
  if (answerText && avisoMotor) answerText = avisoMotor + answerText;
  if (geminiCaido) {
    // Respaldo final: Claude (rápido) con las mismas herramientas, si hay clave
    const ka = await claveClaude();
    if (!ka) return json({ error: "Gemini saturado", detail: "Google Gemini está saturado en este momento (alta demanda) y no hay clave de Claude de respaldo. Reintenta en un minuto o guarda tu clave en «Mi clave IA»." }, 503);
    // quitar del historial las partes de herramientas de Gemini (Claude no las entiende)
    for (let k = contents.length - 1; k >= 0; k--) if ((contents[k].parts || []).some((p: any) => p.functionCall || p.functionResponse)) contents.splice(k, 1);
    modeloUsado = Deno.env.get("ANTHROPIC_MODEL_RESPALDO") || "claude-sonnet-5-5";
    const r = await conClaude(ka, modeloUsado, "", CONSULTA ? SYS_CONSULTA : undefined);
    if (!r.ok) return json({ error: "Gemini saturado y el respaldo Claude ha fallado", detail: r.error }, 502);
    answerText = r.texto ? `⚡ Gemini saturado · responde ${modeloUsado}\n\n` + r.texto : "";
  }
  if (!answerText) return json({ error: "La IA no ha devuelto una respuesta" }, 502);
  // v1204: croquis de los elementos activados como en la PWA (puente + recorrido + componente), aunque el modelo no los haya puesto
  // v1209: solo si el modelo no ha dibujado NINGÚN puente; y solo los del elemento activado (máxima coincidencia)
  const yaPuente = /\[CROQUIS\][^\n]*"puente"/i.test(answerText);
  if (puentesPre?.croquis?.length && puentesPre.croquis.length <= 2 && !yaPuente) {
    const ya = [...answerText.matchAll(/\[CROQUIS\]([\s\S]*?)\[\/CROQUIS\]/gi)].map((m) => m[1]);
    const lin = puentesPre.croquis.slice(0, 2).filter((c: any) => !ya.some((t) => t.includes(`"${c.puente.modulo}"`) && t.includes(`"${c.puente.de}"`)))
      .map((c: any) => `[CROQUIS]${JSON.stringify(c)}[/CROQUIS]`);
    if (lin.length) answerText += "\n" + lin.join("\n");
  }
  // v1225: [ESTADO]{json}[/ESTADO] validado y normalizado (una sola línea al final); si no es JSON válido se quita
  {
    const ms = [...answerText.matchAll(/\[ESTADO\]([\s\S]*?)\[\/ESTADO\]/gi)];
    answerText = answerText.replace(/\[ESTADO\][\s\S]*?\[\/ESTADO\]/gi, "").trimEnd();
    const raw = ms.length ? ms[ms.length - 1][1] : "";
    if (raw) {
      try {
        const j = JSON.parse(raw.replace(/[“”]/g, '"'));
        const lista = (x: any) => (Array.isArray(x) ? x : []).map((v: any) => String(v).trim().slice(0, 200)).filter(Boolean).slice(0, 20);
        const est = { vigentes: lista(j.vigentes), descartadas: lista(j.descartadas), ok: lista(j.ok), fallo: String(j.fallo || "").slice(0, 120), prueba: j.prueba === true, paso: String(j.paso || "").slice(0, 300) };
        answerText += `\n[ESTADO]${JSON.stringify(est)}[/ESTADO]`;
      } catch { /* JSON no válido: se descarta */ }
    }
  }
  // v1202: aviso de diagnóstico difícil (lo marca el modelo o, si no hay ninguna fuente, la propia función)
  let dificil = (answerText.match(/\[DIFICIL\]([\s\S]*?)\[\/DIFICIL\]/i) || ["", ""])[1].trim();
  if (!superior && !dificil && !verified.length && !sources.length) {
    dificil = "No hay fuente verificada ni planos recuperados para este caso";
    answerText += `\n[DIFICIL]${dificil}[/DIFICIL]`;
  }

  const pwaLines = verified.slice(0, 8).map((r: any) => `  - PWA · ${r.titulo}`);
  const sourceGroups = new Map<string, any[]>();
  for (const item of sources) {
    const name = String(item.nombre_archivo || "Documento sin título");
    if (!sourceGroups.has(name)) sourceGroups.set(name, []);
    sourceGroups.get(name)!.push(item);
  }
  const docLines = [...sourceGroups.entries()].flatMap(([name, items]) => [
    `DOCUMENTO: ${name} · revisión ${items[0]?.revision || "no indicada"} · tipo ${items[0]?.tipo || "no indicado"}`,
    ...items.slice(0, 6).map((item: any) => `  - Página PDF ${item.pagina_pdf}${item.folio ? ` · folio impreso ${item.folio}` : ""}`),
  ]);
  let tail = "";
  if (usadas.length) tail += `\n\nHerramientas PWA consultadas: ${[...new Set(usadas)].join(" · ")}`;
  if (pwaLines.length) tail += `\n\nFuente verificada PWA consultada:\n${pwaLines.join("\n")}`;
  if (docLines.length) tail += `\n\nFuentes documentales recuperadas (agrupadas por archivo; no mezclar):\n${docLines.join("\n")}`;
  if (!pwaLines.length && !docLines.length) tail += `\n\n**Cotejo documental:** ${retrievalWarning || "No se han recuperado fuentes relevantes. No se confirman asignaciones eléctricas."}`;
  const answer = answerText + tail;

  const { error: saveAssistantError } = await admin.from("agente_mensajes").insert({ hilo_id: threadId, user_id: user.id, rol: "assistant", contenido: answer });
  if (saveAssistantError) return json({ error: "Respuesta generada pero no se pudo guardar" }, 500);
  await admin.from("agente_hilos").update({ updated_at: new Date().toISOString() }).eq("id", threadId).eq("user_id", user.id);

  return json({
    thread_id: threadId,
    answer,
    verified: verified.slice(0, 10).map((r: any) => ({ clave: r.clave, tipo: r.tipo, titulo: r.titulo })),
    sources: sources.slice(0, 8).map((item: any) => ({ document: item.nombre_archivo, revision: item.revision, page_pdf: item.pagina_pdf, folio: item.folio, score: item.puntuacion })),
    retrieval: sources.length || verified.length ? "ok" : "sin_resultados",
    tools: usadas,
    dificil: dificil || null,
    modelo: modeloUsado,
    libre: CONSULTA || undefined, // v1295: respuesta de consulta abierta → la PWA la pinta en formato libre
    escalado: escalado || undefined, // v1296: motivo por el que respondió Claude en vez de Gemini
  });
});
