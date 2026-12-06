/* Indexador documental RAG para Agente Supervisor PBB.
   Lee los PDF del bucket privado "planos" con el PDF.js ya utilizado por la PWA.
   El navegador extrae texto por página; el backend genera embeddings y guarda los fragmentos. */
(() => {
  "use strict";
  if (window.__pbbRagIndexerLoaded) return;
  window.__pbbRagIndexerLoaded = true;

  /* v1175: reintentos. «Failed to send a request to the Edge Function» es casi siempre un corte de red o el iPhone que
     suspende la página (pantalla bloqueada): se reintenta hasta 3 veces (3 s · 8 s · 15 s) antes de dar el error. */
  const invokeOnce = async (body) => {
    const { data, error } = await sb.functions.invoke("agente-supervisor", { body });
    if (error) {
      let detail = error.message || String(error), status = 0;
      try { status = error.context?.status || 0; const payload = await error.context.clone().json(); detail = payload.detail || payload.error || detail; } catch (_) {}
      const e = new Error(detail); e.status = status; e.red = !status || status >= 500 || /Failed to send|fetch|network|load failed|timeout/i.test(detail); throw e;
    }
    if (data?.error) { const e = new Error(data.detail || data.error); e.status = 400; throw e; }
    return data;
  };
  const invoke = async (body) => {
    const esperas = [3000, 8000, 15000];
    for (let i = 0; ; i++) {
      try { return await invokeOnce(body); }
      catch (e) {
        if (!e.red || i >= esperas.length) throw e;
        status(`Conexión interrumpida (${e.message}). Reintento ${i + 1}/3 en ${esperas[i] / 1000} s…`);
        await new Promise((r) => setTimeout(r, esperas[i]));
      }
    }
  };
  let wakeLock = null;
  const mantenPantalla = async (on) => {
    try { if (on && "wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen"); else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (_) {}
  };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && running) mantenPantalla(true); });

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
      #pbb-rag-accept{background:#7a12b5;color:white}#pbb-rag-all{background:#f0700a;color:white}#pbb-rag-kb{background:#2e7d32;color:white;flex-basis:100%!important}#pbb-rag-close{background:var(--bg,#eee);color:var(--tx,#222)}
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
    const accept = make("button", "Indexar / reanudar seleccionado");
    accept.id = "pbb-rag-accept";
    const all = make("button", "Indexar pendientes");
    all.id = "pbb-rag-all";
    const kb = make("button", "Actualizar fuente verificada PWA");
    kb.id = "pbb-rag-kb";
    const close = make("button", "Cerrar");
    close.id = "pbb-rag-close";
    actions.append(select, accept, all, kb, close);
    card.append(head, progress, list, status, actions);
    modal.append(card);
    document.body.append(modal);
    close.onclick = () => { if (!running && modal.open) modal.close(); };
    modal.addEventListener("click", (event) => { if (event.target === modal && !running && modal.open) modal.close(); });
    accept.onclick = () => runSelectedIndex(select.value);
    all.onclick = () => runAllPending();
    kb.onclick = () => syncKnowledge();
  }

  let sourceFiles = [];
  let running = false;
  let currentTotal = 0;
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
      const small = make("small", label + (indexed?.revision ? " · rev. " + indexed.revision : "") + (indexed?.error_indexacion ? " · " + indexed.error_indexacion : ""));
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
    currentTotal = pdf.numPages;
    // v1175: reanudar → se saltan las páginas ya guardadas (con análisis gráfico si el documento lo exige).
    let hechas = new Set();
    try { const d = await invoke({ action: "index_pages_done", document_id: docId }); hechas = new Set(visualAnalysis ? d.graph_pages : d.pages); } catch (_) {}
    if (hechas.size) status(`Reanudando ${fileName}: ${hechas.size}/${pdf.numPages} páginas ya indexadas se conservan.`);
    const batch = [];
    let sent = 0;
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
      if (hechas.has(pageNo)) { progress(Math.round(((fileIndex + pageNo / pdf.numPages) / totalFiles) * 100)); continue; }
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

  async function indexOne(file, fileIndex, totalFiles) {
    let docId = null;
    currentTotal = 0;
    try {
      const meta = metadataFromName(file.name);
      const started = await invoke({ action: "index_start", storage_path: file.name, file_name: file.name, ...meta });
      docId = started.document_id;
      const visualAnalysis = ["RCS", "PLC"].includes(meta.tipo) || /T87911031210ES_BARAJAS_T4T4S_Rev_J_ESQUEMA\.pdf$/i.test(file.name);
      status((visualAnalysis ? "Plano técnico: texto + análisis gráfico de cada página. " : "") + "Indexando " + file.name + "…");
      const result = await extractPdf(file.name, docId, fileIndex, totalFiles, visualAnalysis);
      return { ok: true, file: file.name, result, visualAnalysis };
    } catch (error) {
      if (docId) { try { await invokeOnce({ action: "index_fail", document_id: docId, reason: String(error.message || error), total_pages: currentTotal || 0 }); } catch (_) {} }
      return { ok: false, file: file.name, error: String(error.message || error) };
    }
  }

  function lockUI(on) {
    ["pbb-rag-accept", "pbb-rag-select", "pbb-rag-all", "pbb-rag-kb"].forEach((id) => { const el = document.getElementById(id); if (el) el.disabled = on; });
  }

  async function runSelectedIndex(fileName) {
    if (running) return;
    if (!fileName) { status("Selecciona primero un documento de la lista."); return; }
    const file = sourceFiles.find((item) => item.name === fileName);
    if (!file) { status("El documento seleccionado ya no está disponible. Actualiza la lista."); return; }
    if (!window.confirm("Se va a indexar (o reanudar) el documento:\n\n" + file.name + "\n\nPuede tardar y consume cuota de IA. Mantén la pantalla encendida y la app abierta. ¿Continuar?")) return;
    running = true; lockUI(true); await mantenPantalla(true);
    try {
      const r = await indexOne(file, 0, 1);
      progress(100);
      await loadFiles();
      if (r.ok) status("Indexación terminada: " + file.name + "\nEstado: " + r.result.status + " · " + r.result.indexed_pages + "/" + r.result.total_pages + " páginas." + (r.visualAnalysis ? " Análisis gráfico: " + (r.result.graph_pages ?? 0) + "/" + r.result.total_pages + "." : "") + (r.result.error_indexacion ? "\nAVISO: " + r.result.error_indexacion : ""));
      else status("Interrumpida " + file.name + ": " + r.error + "\nLo ya indexado se conserva: vuelve a pulsar para reanudar.");
    } finally { running = false; lockUI(false); await mantenPantalla(false); }
  }

  async function runAllPending() {
    if (running) return;
    const pend = sourceFiles.filter((f) => f.indexed?.estado_indexacion !== "indexado");
    if (!pend.length) { status("No hay documentos pendientes: todo indexado."); return; }
    if (!window.confirm(`Se van a indexar o reanudar ${pend.length} documentos pendientes, uno tras otro.\n\nPuede tardar bastante y consume cuota de IA. Mantén la pantalla encendida y la app abierta. ¿Continuar?`)) return;
    running = true; lockUI(true); await mantenPantalla(true);
    const res = [];
    try {
      for (let i = 0; i < pend.length; i++) res.push(await indexOne(pend[i], i, pend.length));
      progress(100);
      await loadFiles();
      const ok = res.filter((r) => r.ok), ko = res.filter((r) => !r.ok);
      status(`Terminado: ${ok.length} completados, ${ko.length} interrumpidos.` + (ko.length ? "\n" + ko.map((r) => "· " + r.file + ": " + r.error).join("\n") + "\nVuelve a pulsar «Indexar pendientes» para reanudarlos." : ""));
    } finally { running = false; lockUI(false); await mantenPantalla(false); }
  }

  async function syncKnowledge() {
    if (running) return;
    if (typeof window.pbbConocimientoSync !== "function") { status("La fuente verificada no está cargada en esta versión de la app."); return; }
    running = true; lockUI(true);
    try {
      const r = await window.pbbConocimientoSync(true, status);
      let extra = "";
      try { const st = await invoke({ action: "kb_status" }); extra = ` · ${st.total} registros (` + Object.entries(st.byType).map(([k, v]) => `${k} ${v}`).join(", ") + ")"; } catch (_) {}
      status(r.ok ? "Fuente verificada de la PWA actualizada" + extra + ". El agente la consulta antes que los PDF." : "No se pudo actualizar la fuente verificada: " + r.msg);
    } finally { running = false; lockUI(false); }
  }

  async function openDocuments() {
    document.getElementById("pbb-agent-panel")?.classList.remove("open");
    buildModal();
    const modal = document.getElementById("pbb-rag-modal");
    if (!modal.open) modal.showModal();
    const select = document.getElementById("pbb-rag-select");
    lockUI(true);
    try {
      await loadFiles();
    } catch (error) {
      sourceFiles = [];
      select.replaceChildren(make("option", "No se pudo cargar la lista de documentos"));
      status("Error al consultar los PDF del bucket privado planos: " + (error.message || error));
    } finally {
      lockUI(false);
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