/* Indexador documental RAG para Agente Supervisor PBB.
   Lee los PDF del bucket privado "planos" con el PDF.js ya utilizado por la PWA.
   El navegador extrae texto por página; el backend genera embeddings y guarda los fragmentos. */
(() => {
  "use strict";
  if (window.__pbbRagIndexerLoaded) return;
  window.__pbbRagIndexerLoaded = true;

  const invoke = async (body) => {
    const { data, error } = await sb.functions.invoke("agente-supervisor", { body });
    if (error) {
      let detail = error.message || String(error);
      try {
        const payload = await error.context.clone().json();
        detail = payload.detail || payload.error || detail;
      } catch (_) {}
      throw new Error(detail);
    }
    if (data?.error) throw new Error(data.detail || data.error);
    return data;
  };

  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  function addStyles() {
    if (document.getElementById("pbb-rag-style")) return;
    const style = make("style");
    style.id = "pbb-rag-style";
    style.textContent = `
      #pbb-rag-open{border:1px solid #ffffff88;border-radius:9px;background:#ffffff18;color:#fff;padding:6px 9px;font-size:12px;font-weight:700;margin-left:8px}
      #pbb-rag-modal{position:fixed;inset:0;z-index:2147483000;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:12px;background:#0009;color:inherit;align-items:center;justify-content:center}
      #pbb-rag-modal:open{display:flex}
      #pbb-rag-card{width:min(720px,100%);max-height:88dvh;display:flex;flex-direction:column;background:var(--card,#fff);color:var(--tx,#222);border:1px solid var(--bd,#ccc);border-radius:16px;box-shadow:0 12px 40px #0006;overflow:hidden}
      #pbb-rag-title{padding:14px 16px;font-weight:800;border-bottom:1px solid var(--bd,#ddd);display:flex;align-items:center;justify-content:space-between}
      #pbb-rag-list{padding:12px 16px;overflow:auto;min-height:80px}
      .pbb-rag-file{padding:9px 0;border-bottom:1px solid var(--bd,#ddd);font-size:13px;overflow-wrap:anywhere}
      .pbb-rag-file small{display:block;color:var(--mu,#777);margin-top:3px}
      #pbb-rag-status{padding:10px 16px;min-height:42px;font-size:13px;white-space:pre-wrap;border-top:1px solid var(--bd,#ddd)}
      #pbb-rag-actions{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--bd,#ddd)}
      #pbb-rag-actions{flex-wrap:wrap}
      #pbb-rag-actions button{flex:1;border:0;border-radius:10px;padding:11px 12px;font-weight:700}
      #pbb-rag-select{width:100%;min-width:0;padding:11px;border:1px solid var(--bd,#ccc);border-radius:10px;background:var(--card,#fff);color:var(--tx,#222);font:inherit}
      #pbb-rag-accept{background:#7a12b5;color:white}#pbb-rag-close{background:var(--bg,#eee);color:var(--tx,#222)}
      #pbb-rag-progress{height:5px;background:var(--bd,#ddd)}#pbb-rag-progress>i{display:block;height:100%;width:0;background:#7a12b5;transition:width .2s}
    `;
    document.head.appendChild(style);
  }

  function buildModal() {
    if (document.getElementById("pbb-rag-modal")) return;
    const modal = make("dialog");
    modal.id = "pbb-rag-modal";
    const card = make("section");
    card.id = "pbb-rag-card";
    const head = make("div");
    head.id = "pbb-rag-title";
    head.append(make("span", "📚 Base documental PBB · Indexación RAG"));
    const progress = make("div");
    progress.id = "pbb-rag-progress";
    const fill = make("i");
    progress.append(fill);
    const list = make("div");
    list.id = "pbb-rag-list";
    const status = make("div", "Carga la lista de PDF del almacenamiento privado.", "");
    status.id = "pbb-rag-status";
    const actions = make("div");
    actions.id = "pbb-rag-actions";
    const select = make("select");
    select.id = "pbb-rag-select";
    select.setAttribute("aria-label", "Seleccionar documento para indexar");
    select.append(make("option", "Selecciona el documento que quieres indexar"));
    const accept = make("button", "Aceptar e indexar documento");
    accept.id = "pbb-rag-accept";
    const close = make("button", "Cerrar");
    close.id = "pbb-rag-close";
    actions.append(select, accept, close);
    card.append(head, progress, list, status, actions);
    modal.append(card);
    document.body.append(modal);
    close.onclick = () => { if (!accept.disabled && modal.open) modal.close(); };
    modal.addEventListener("click", (event) => { if (event.target === modal && !accept.disabled && modal.open) modal.close(); });
    accept.onclick = () => runSelectedIndex(select.value);
  }

  let sourceFiles = [];
  let running = false;
  const statusEl = () => document.getElementById("pbb-rag-status");
  const listEl = () => document.getElementById("pbb-rag-list");
  const progressEl = () => document.querySelector("#pbb-rag-progress i");
  function status(text) { if (statusEl()) statusEl().textContent = text; }
  function progress(value) { if (progressEl()) progressEl().style.width = Math.max(0, Math.min(100, value)) + "%"; }

  async function loadFiles() {
    status("Consultando el bucket privado planos…");
    listEl().replaceChildren();
    const data = await invoke({ action: "list_source_pdfs" });
    sourceFiles = data.files || [];
    if (!sourceFiles.length) {
      listEl().append(make("p", "No se han encontrado PDF en el bucket planos."));
      status("No hay archivos para indexar.");
      return;
    }
    const selector = document.getElementById("pbb-rag-select");
    selector.replaceChildren(make("option", "Selecciona el documento que quieres indexar"));
    for (const file of sourceFiles) {
      const option = make("option", file.name);
      option.value = file.name;
      selector.append(option);
      const row = make("div", null, "pbb-rag-file");
      const name = make("b", file.name);
      const indexed = file.indexed;
      const label = indexed
        ? `${indexed.estado_indexacion} · ${indexed.paginas_indexadas || 0}/${indexed.total_paginas || 0} páginas`
        : "pendiente de indexar";
      const small = make("small", label + (indexed?.revision ? " · " + indexed.revision : ""));
      row.append(name, small);
      listEl().append(row);
    }
    const pending = sourceFiles.filter((file) => file.indexed?.estado_indexacion !== "indexado").length;
    status(`${sourceFiles.length} PDF encontrados · ${pending} pendientes o parciales. Los archivos originales no se modificarán.`);

  }

  function metadataFromName(name) {
    const revision = name.match(/rev[_ .-]?([a-z0-9]+)/i);
    const position = name.match(/(?:pbb|pas)[_ -]?(\d{3})/i);
    let type = "DOCUMENTACIÓN";
    if (/T87911031210ES|RCS/i.test(name)) type = "RCS";
    else if (/PLC/i.test(name)) type = "PLC";
    else if (/manual/i.test(name)) type = "MANUAL";
    else if (/AAA|PCA/i.test(name)) type = "AAA/PCA";
    else if (/400|PDS/i.test(name)) type = "400 HZ";
    return { tipo: type, revision: revision ? revision[1].toUpperCase() : null, posicion: position ? position[1] : null };
  }

  async function extractPdf(fileName, docId, fileIndex, totalFiles, visualAnalysis = false) {
    if (typeof window.cargaLib === "function") await window.cargaLib();
    const pdfjs = window.pdfjsLib || window.pdfjs;
    if (!pdfjs?.getDocument) throw new Error("PDF.js no está disponible en esta PWA.");
    const { data: blob, error } = await sb.storage.from("planos").download(fileName);
    if (error || !blob) throw new Error(error?.message || "No se pudo descargar el PDF del bucket planos.");
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
    const batch = [];
    let sent = 0;
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
      const page = await pdf.getPage(pageNo);
      const textContent = await page.getTextContent();
      const items = (textContent.items || []).map((item) => String(item.str || "").trim()).filter(Boolean);
      const localIndex = items.findIndex((item) => /^LOCALIZACIÓN$/i.test(item));
      const folio = localIndex >= 0 && /^\d{1,3}$/.test(items[localIndex + 1] || "") ? items[localIndex + 1] : null;
      let text = items.join(" ").replace(/\s+/g, " ").trim();
      let extraction = "texto_pdf";
      let visualIndexed = false;
      const needsVision = visualAnalysis || !text;
      if (needsVision) {
        status(visualAnalysis
          ? `Página PDF ${pageNo}/${pdf.numPages}: análisis gráfico OCR en curso…`
          : `Página PDF ${pageNo}/${pdf.numPages} sin texto extraíble. Ejecutando OCR…`);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("No se pudo preparar la imagen para OCR en la página " + pageNo);
        await page.render({ canvasContext: context, viewport }).promise;
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        const imageBase64 = dataUrl.substring(dataUrl.indexOf(",") + 1);
        if (imageBase64.length > 7000000) {
          canvas.width = 0;
          canvas.height = 0;
          throw new Error("La imagen de la página " + pageNo + " supera el límite de OCR. Reduce la escala de renderizado.");
        }
        const ocr = await invoke({
          action: "ocr_page",
          document_id: docId,
          pagina_pdf: pageNo,
          mime_type: "image/jpeg",
          image_base64: imageBase64
        });
        const visualText = String(ocr.text || "").trim();
        canvas.width = 0;
        canvas.height = 0;
        if (visualText) {
          text = text
            ? "TEXTO EXTRAÍDO DEL PDF:\n" + text + "\n\nANÁLISIS VISUAL DE LA PÁGINA:\n" + visualText
            : visualText;
          extraction = visualAnalysis ? "texto_pdf+ocr_vision_grafica" : "ocr_vision";
          visualIndexed = visualAnalysis;
        }
      }
      batch.push({
        pagina_pdf: pageNo,
        folio,
        text,
        fuente: extraction.includes("ocr_vision") ? "gemini_vision" : "pdfjs",
        extraccion: extraction,
        analisis_grafico: visualIndexed
      });
      if (batch.length >= 1 || pageNo === pdf.numPages) {
        const result = await invoke({ action: "index_pages", document_id: docId, pages: batch.splice(0, batch.length) });
        sent += result.pages_received || 0;
      }
      const percent = Math.round(((fileIndex + pageNo / pdf.numPages) / totalFiles) * 100);
      progress(percent);
      status(`PDF ${fileIndex + 1}/${totalFiles}: ${fileName}\nPágina ${pageNo}/${pdf.numPages} · ${sent} páginas enviadas para indexación`);
      if (pageNo % 8 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
    }
    const finished = await invoke({ action: "index_finish", document_id: docId, total_pages: pdf.numPages, require_graph_analysis: visualAnalysis });
    if (typeof pdf.destroy === "function") await pdf.destroy();
    return finished;
  }

  async function runSelectedIndex(fileName) {
    if (running) return;
    if (!fileName) { status("Selecciona primero un documento de la lista."); return; }
    const file = sourceFiles.find((item) => item.name === fileName);
    if (!file) { status("El documento seleccionado ya no está disponible. Actualiza la lista."); return; }
    if (!window.confirm("Se va a indexar el documento completo:\n\n" + file.name + "\n\nLa operación puede tardar y consumir cuota de embeddings. ¿Deseas continuar?")) return;
    running = true;
    const accept = document.getElementById("pbb-rag-accept");
    const select = document.getElementById("pbb-rag-select");
    accept.disabled = true;
    select.disabled = true;
    let docId = null;
    try {
      const meta = metadataFromName(file.name);
      const started = await invoke({ action: "index_start", storage_path: file.name, file_name: file.name, ...meta });
      docId = started.document_id;
      status("Indexando documento seleccionado: " + file.name);
      const visualAnalysis = ["RCS", "PLC"].includes(meta.tipo) || /T87911031210ES_BARAJAS_T4T4S_Rev_J_ESQUEMA\.pdf$/i.test(file.name);
      if (visualAnalysis) status("Documento técnico detectado. Se analizarán gráficamente todas sus páginas, además de extraer el texto. El proceso tardará más y consumirá cuota de IA.");
      const result = await extractPdf(file.name, docId, 0, 1, visualAnalysis);
      progress(100);
      await loadFiles();
      status("Indexación terminada: " + file.name + "\\nEstado: " + result.status + " · " + result.indexed_pages + "/" + result.total_pages + " páginas procesadas. " + (visualAnalysis ? "Análisis gráfico verificado: " + (result.graph_pages ?? 0) + "/" + result.total_pages + " páginas." : "OCR aplicado cuando no había texto extraíble.") + (result.error_indexacion ? "\\nAVISO: " + result.error_indexacion : ""));
    } catch (error) {
      if (docId) { try { await invoke({ action: "index_fail", document_id: docId, reason: String(error.message || error) }); } catch (_) {} }
      status("Error al indexar " + file.name + ": " + (error.message || error));
    } finally {
      running = false;
      accept.disabled = false;
      select.disabled = false;
    }
  }

  async function indexTargetPages() {
    if (running) return;
    const targetName = "1793109967242_T87911031210ES_BARAJAS_T4T4S_Rev_J_ESQUEMA.pdf";
    const file = sourceFiles.find((item) => item.name === targetName);
    if (!file) { status("No se encuentra el PDF de esquema general revisión J en el bucket planos."); return; }
    running = true;
    const buttons = ["pbb-rag-run", "pbb-rag-test", "pbb-rag-target"];
    buttons.forEach((id) => { const el = document.getElementById(id); if (el) el.disabled = true; });
    let docId = null;
    try {
      if (typeof window.cargaLib === "function") await window.cargaLib();
      const pdfjs = window.pdfjsLib || window.pdfjs;
      if (!pdfjs?.getDocument) throw new Error("PDF.js no está disponible en esta PWA.");
      status("Descargando esquema general revisión J para leer solo la página PDF 57 (folio 58)…");
      const { data: blob, error } = await sb.storage.from("planos").download(targetName);
      if (error || !blob) throw new Error(error?.message || "No se pudo descargar el PDF.");
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
      if (pdf.numPages < 57) throw new Error("El PDF tiene " + pdf.numPages + " páginas; no existe la página 57.");
      const meta = metadataFromName(targetName);
      const started = await invoke({ action: "index_start", storage_path: targetName, file_name: targetName, ...meta });
      docId = started.document_id;
      for (const pageNo of [57]) {
        const page = await pdf.getPage(pageNo);
        const textContent = await page.getTextContent();
        const items = (textContent.items || []).map((item) => String(item.str || "").trim()).filter(Boolean);
        const localIndex = items.findIndex((item) => /^LOCALIZACIÓN$/i.test(item));
        const folio = localIndex >= 0 && /^\d{1,3}$/.test(items[localIndex + 1] || "") ? items[localIndex + 1] : null;
        const text = items.join(" ").replace(/\s+/g, " ").trim();
        if (!text) throw new Error("La página PDF " + pageNo + " no contiene texto extraíble; requiere OCR.");
        const result = await invoke({ action: "index_pages", document_id: docId, pages: [{ pagina_pdf: pageNo, folio, text }] });
        status("Página PDF " + pageNo + " (folio 58) enviada · " + result.chunks_saved + " fragmentos guardados.");
        progress(90);
      }
      const finished = await invoke({ action: "index_finish", document_id: docId, total_pages: pdf.numPages });
      if (typeof pdf.destroy === "function") await pdf.destroy();
      await loadFiles();
      progress(100);
      status("Indexación selectiva terminada. Página PDF 57 (folio 58) procesada; la página 58 (folio 59) de E-A2 ya estaba guardada. Estado global: " + finished.status + " · " + finished.indexed_pages + "/" + finished.total_pages + " páginas con texto. Los fragmentos anteriores se han conservado.");
    } catch (error) {
      if (docId) { try { await invoke({ action: "index_fail", document_id: docId, reason: String(error.message || error) }); } catch (_) {} }
      status("Error en la indexación selectiva: " + (error.message || error));
    } finally {
      running = false;
      buttons.forEach((id) => { const el = document.getElementById(id); if (el) el.disabled = false; });
    }
  }

  async function openDocuments() {
    document.getElementById("pbb-agent-panel")?.classList.remove("open");
    buildModal();
    const modal = document.getElementById("pbb-rag-modal");
    if (!modal.open) modal.showModal();
    const accept = document.getElementById("pbb-rag-accept");
    const select = document.getElementById("pbb-rag-select");
    accept.disabled = true;
    select.disabled = true;
    try {
      await loadFiles();
    } catch (error) {
      sourceFiles = [];
      select.replaceChildren(make("option", "No se pudo cargar la lista de documentos"));
      status("Error al consultar los PDF del bucket privado planos: " + (error.message || error));
    } finally {
      accept.disabled = false;
      select.disabled = false;
    }
  }

  window.addEventListener("pbb:open-documents", openDocuments);

  async function boot() {
    try {
      if (typeof sb === "undefined" || !sb?.auth) return;
      const { data } = await sb.auth.getSession();
      if (!data?.session) return;
      // La visibilidad del botón la controla el modo admin real de la PWA.
      // Las operaciones documentales se validan también en el backend.
      sb.auth.onAuthStateChange((_event, session) => {
        if (!session) document.getElementById("pbb-rag-modal")?.remove();
      });
    } catch (error) {
      console.warn("Indexador RAG no iniciado", error);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();