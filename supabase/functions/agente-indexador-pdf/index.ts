// Indexador PDF independiente del Agente Supervisor PBB.
// No se despliega automáticamente. Solo administradores pueden escribir en kb_paginas.
// Requiere confirm_index:true para persistir; por defecto ejecuta una simulación.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import * as pdfjs from "npm:pdfjs-dist@4.10.38/legacy/build/pdf.mjs";
import { normalizePdfTextItems } from "./text-utils.ts";
import { buildPageLayout } from "./layout-utils.ts";
import { validateDocumentPath, validateDeclaredPdfSize } from "./validation-utils.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const MAX_PDF_BYTES = 30 * 1024 * 1024;
const MAX_PAGES = 500;
const MAX_EXTRACTED_TEXT_BYTES = 8 * 1024 * 1024;
const BATCH_SIZE = 50;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "Faltan secretos de Supabase" }, 500);

  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "Sesión requerida" }, 401);
  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(authorization.slice(7));
  if (authError || !authData?.user) return json({ error: "Sesión no válida" }, 401);

  const admin = createClient(url, service);
  const { data: profile, error: profileError } = await admin.from("perfiles")
    .select("rol").eq("id", authData.user.id).maybeSingle();
  if (profileError) return json({ error: "No se pudo validar el perfil" }, 403);
  if (String(profile?.rol || "").toLowerCase() !== "admin")
    return json({ error: "La indexación requiere rol admin" }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON no válido" }, 400); }
  const doc = typeof body?.doc === "string" ? body.doc.trim() : "";
  const pathError = validateDocumentPath(body?.doc);
  if (pathError) return json({ error: pathError }, 400);

  // Comprueba los metadatos antes de descargar el binario para que el límite
  // de tamaño proteja también la memoria y el ancho de banda de la función.
  const slash = doc.lastIndexOf("/");
  const folder = slash >= 0 ? doc.slice(0, slash) : "";
  const filename = slash >= 0 ? doc.slice(slash + 1) : doc;
  const { data: listed, error: listError } = await admin.storage.from("planos")
    .list(folder, { search: filename, limit: 100 });
  if (listError) return json({ error: "No se pudieron consultar los metadatos del PDF" }, 500);
  const objectMeta = (listed || []).find((item: any) =>
    item.name === filename && item.metadata?.size !== undefined
  );
  if (!objectMeta) return json({ error: "No se encontró el PDF exacto en el bucket planos" }, 404);
  const sizeError = validateDeclaredPdfSize(objectMeta.metadata.size, MAX_PDF_BYTES);
  if (sizeError) {
    const tooLarge = Number(objectMeta.metadata.size) > MAX_PDF_BYTES;
    return json({ error: sizeError }, tooLarge ? 413 : 422);
  }

  const { data: file, error: downloadError } = await admin.storage.from("planos").download(doc);
  if (downloadError || !file) return json({ error: "No se pudo descargar el PDF del bucket planos" }, 404);
  if (file.size > MAX_PDF_BYTES) return json({ error: "PDF superior al límite de 30 MB" }, 413);

  let pdf: any;
  let loadingTask: ReturnType<typeof pdfjs.getDocument> | undefined;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    loadingTask = pdfjs.getDocument({
      data: bytes,
      useSystemFonts: true,
      isEvalSupported: false,
      disableFontFace: true,
    });
    pdf = await loadingTask.promise;
  } catch (error) {
    // PDF.js puede dejar recursos de carga activos si el parseo falla.
    // Intenta cerrar la tarea antes de devolver el error al cliente.
    try { await loadingTask?.destroy(); } catch { /* conserva el error original */ }
    return json({
      error: "No se pudo interpretar el PDF en este runtime",
      detail: String(error).slice(0, 500),
      runtime_test_required: true,
    }, 422);
  }

  if (!pdf.numPages || pdf.numPages > MAX_PAGES) {
    await pdf.destroy();
    return json({ error: `Número de páginas no admitido (máximo ${MAX_PAGES})` }, 413);
  }

  const pages: Array<{ doc: string; pag: number; txt: string; layout: ReturnType<typeof buildPageLayout> }> = [];
  const emptyPages: number[] = [];
  const encoder = new TextEncoder();
  let extractedTextBytes = 0;
  let extractedLayoutBytes = 0;
  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const text = normalizePdfTextItems(textContent.items as any[]);
      const viewport = page.getViewport({ scale: 1 });
      const layout = buildPageLayout(textContent.items as any[], viewport.width, viewport.height);
      extractedTextBytes += encoder.encode(text).byteLength;
      extractedLayoutBytes += encoder.encode(JSON.stringify(layout)).byteLength;
      if (extractedTextBytes + extractedLayoutBytes > MAX_EXTRACTED_TEXT_BYTES) {
        await pdf.destroy();
        return json({
          error: "El texto y la representación espacial superan el límite de seguridad de 8 MiB; no se ha escrito ninguna página",
          max_extracted_text_bytes: MAX_EXTRACTED_TEXT_BYTES,
        }, 413);
      }
      if (!text) emptyPages.push(pageNumber);
      pages.push({ doc, pag: pageNumber, txt: text, layout });
      page.cleanup();
    }
  } catch (error) {
    await pdf.destroy();
    return json({
      error: "Falló la extracción de texto; no se ha escrito ninguna página",
      detail: String(error).slice(0, 500),
    }, 422);
  }
  await pdf.destroy();

  const { data: existing, error: existingError } = await admin.from("kb_paginas")
    .select("pag").eq("doc", doc);
  if (existingError) return json({ error: "No se pudo comprobar el índice existente" }, 500);
  const existingPages = new Set((existing || []).map((row: any) => Number(row.pag)));
  // No insertar páginas sin texto: una fila vacía bloquearía una futura
  // reindexación con OCR por la restricción única (doc, pag).
  const indexablePages = pages.filter((page) => page.txt.trim().length > 0);
  const missing = indexablePages.filter((page) => !existingPages.has(page.pag));
  const layoutRows = indexablePages.map(({ doc, pag, layout }) => ({ doc, pag, layout }));
  const confirmIndex = body?.confirm_index === true;
  let submittedBatches = 0;

  let layoutRowsSubmitted = 0;
  if (confirmIndex) {
    for (let offset = 0; offset < layoutRows.length; offset += BATCH_SIZE) {
      const layoutBatch = layoutRows.slice(offset, offset + BATCH_SIZE);
      const { error: layoutError } = await admin.from("kb_paginas_layout")
        .upsert(layoutBatch, { onConflict: "doc,pag" });
      if (layoutError) {
        return json({
          error: "No se pudo guardar el índice espacial; no se ha iniciado la escritura de texto en kb_paginas",
          detail: layoutError.message,
          layout_batches_submitted: layoutRowsSubmitted,
          writes_are_not_transactional: true,
        }, 500);
      }
      layoutRowsSubmitted++;
    }
    for (let offset = 0; offset < missing.length; offset += BATCH_SIZE) {
      const batch = missing.slice(offset, offset + BATCH_SIZE);
      const { error } = await admin.from("kb_paginas")
        .upsert(batch, { onConflict: "doc,pag", ignoreDuplicates: true });
      if (error) {
        return json({
          error: "La escritura se detuvo; algunas tandas anteriores podrían haberse guardado",
          detail: error.message,
          submitted_batches: submittedBatches,
          pages_submitted_before_error: submittedBatches * BATCH_SIZE,
          writes_are_not_transactional: true,
        }, 500);
      }
      submittedBatches++;
    }
  }

  return json({
    document: doc,
    total_pdf_pages: pdf.numPages,
    extracted_text_bytes: extractedTextBytes,
    extracted_layout_bytes: extractedLayoutBytes,
    pages_already_indexed: existingPages.size,
    pages_missing_before_run: missing.length,
    pages_submitted_to_upsert: confirmIndex ? missing.length : 0,
    layout_pages_submitted: confirmIndex ? layoutRows.length : 0,
    submitted_batches: submittedBatches,
    empty_text_pages: emptyPages,
    pages_excluded_empty_text: emptyPages.length,
    mode: confirmIndex ? "indexación confirmada" : "simulación; no se ha escrito nada",
    note: "El número de páginas enviadas a upsert no garantiza cuántas filas nuevas se insertaron, porque se ignoran duplicados concurrentes. Las páginas sin texto extraíble se excluyen de la escritura y se señalan para OCR; este indexador no realiza OCR ni sustituye la revisión del contenido.",
  });
});
