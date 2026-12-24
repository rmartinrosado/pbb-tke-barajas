/* v1177 (v1212-13: botón «Aplica», pregunta lo realizado) · SUPERVISOR PBB (en segundo plano, sin IA).
   Revisa las OT con reglas fijas de TKE Barajas cada vez que se guardan o se pintan:
   · en la ficha: franja «🛡 Supervisor» con los errores y avisos de esa OT (pulsar = detalle);
   · al CERRAR una OT con errores: ventana «Reabrir y corregir» / «Mantener cerrada» (queda registrado);
   · en la lengüeta ✦ AGENTE: contador de errores pendientes; en el panel del agente, botón «🛡 Supervisor».
   Un aviso aceptado («No aplica») se guarda en la OT (i.supOk) y no vuelve a salir. */
(function () {
  if (window.__supPBB) return; window.__supPBB = 1;
  const U = (s) => String(s == null ? "" : s);
  const E = (s) => U(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = () => (typeof inc !== "undefined" && Array.isArray(inc) ? inc : []);
  /* Texto escrito por el técnico: se descarta el texto automático del SOS / primera actuación que a veces se guarda en «act». */
  const GEN = /PRIMERA ACTUACI[ÓO]N EN CAMPO|Croquis del puente provisional|SIN C[ÓO]DIGO DEL MANUAL RCS|PUENTES PROVISIONALES\n/;
  const actGen = (i) => { const a = U(i.act); return !!a && (GEN.test(a) || (i.sosAct && i.sosAct.txt && a.indexOf(U(i.sosAct.txt).slice(0, 80)) >= 0)); };
  const act = (i) => (actGen(i) ? "" : U(i.act));
  const tec = (i) => [i.desc, __oc(i.obs), act(i), i.def, i.com].map(U).join("\n");
  const cie = (i) => [act(i), i.def, i.com, __oc(i.obs)].map(U).join("\n");
  const imp = (i) => /importad/i.test(U(i.origen));   /* OT de la hoja CGA importada: registro histórico, sin reglas de cierre */
  const conPuente = (i) => { try { return !!((typeof otPrimAct == "function" && otPrimAct(i)) || (typeof puentesOT == "function" && (puentesOT(i) || []).length)); } catch (_) { return false; } };
  const min = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(U(h)); return m ? +m[1] * 60 + +m[2] : null; };
  const dia = (f) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(U(f)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : null; };
  const hoy = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
  const RXC = /\+?\b([A-Z]{1,3}\d?-[A-Z]{1,3}\d+(?:\.\d+)?)\b/g;
  const NO_EXISTE = { "C-S4": "El C-S4 no existe en el proyecto: el FC de capota es C-S15 (lado izquierdo) / C-S16 (lado derecho)." };

  let CODS = null;
  function cods() {
    if (CODS && CODS.size > 200) return CODS;
    const S = new Set(); const add = (t) => { for (const m of U(t).toUpperCase().matchAll(RXC)) S.add(m[1]); };
    try { Object.keys(window.NOMBRES_EL || {}).forEach(add); } catch (_) {}
    try { (window.COMP_PLANOS || []).forEach((x) => add(Array.isArray(x) ? x[0] : x)); } catch (_) {}
    try { (window.COMP_CAMPO || []).forEach((x) => add(x && (x.id || x.c || x[0]))); } catch (_) {}
    try { Object.keys(window.CABLEADO || {}).forEach((k) => add(k.split("|")[0])); } catch (_) {}
    try { (window.BOR_ST || []).forEach((r) => add(Array.isArray(r) ? r.join(" ") : r)); } catch (_) {}
    CODS = S; return S;
  }
  const PAL_STOP = new Set(["sobre", "desde", "hasta", "entre", "cuando", "tiene", "hace", "nada", "falla", "fallo", "averia", "avería", "pasarela", "funciona", "posicion", "posición", "alarma"]);
  const pal = (t) => new Set((U(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[a-zñ]{5,}/g) || []).filter((w) => !PAL_STOP.has(w)));

  /* ---------- REGLAS ---------- (nivel: "err" = error, "av" = aviso) */
  const REGLAS = [
    { k: "llegada", f: (i) => i.estado === "cerrada" && !imp(i) && !i.hLle ? ["err", "Cerrada sin hora de llegada a la posición."] : null },
    { k: "horas", f: (i) => {
      if (i.estado !== "cerrada" || imp(i)) return null;
      const a = min(i.hLle), c = min(i.hCie), s = min(i.hIni);
      if (a != null && c != null && c < a && a - c < 480) return ["av", `La hora de cierre (${i.hCie}) es anterior a la de llegada (${i.hLle}).`];
      if (s != null && a != null && a < s && s - a < 480) return ["av", `La hora de llegada (${i.hLle}) es anterior a la de inicio (${i.hIni}).`];
      return null; } },
    { k: "actuacion", f: (i) => {
      if (i.estado !== "cerrada" || imp(i) || (act(i) + U(i.def)).trim().length >= 12) return null;
      return actGen(i) ? ["av", "La actuación guardada es el texto automático del SOS: añade qué se encontró y qué se hizo."]
        : ["err", "Cerrada sin describir la actuación realizada (qué se encontró y qué se hizo)."]; } },
    { k: "prueba", f: (i) => {
      if (i.estado !== "cerrada" || imp(i)) return null;
      if (i.verif && i.verif.ts) return i.verif.maniobra ? null : ["av", "No se marcó «Maniobra completa en Remoto» al cerrar: falta constancia de la prueba funcional."];
      const t = cie(i);
      if (!/repar|soluc|resuel|sustitu|cambi[aoé]|ajust|apret|reconect|limpi|reapret|rearm/i.test(t)) return null;
      if (/prueba|probad|comprobad|funciona|verificad|\bok\b|operativ|en servicio|correctamente|sin incidencias/i.test(t)) return null;
      return ["av", "Se declara una reparación pero no consta la prueba funcional (qué movimiento se probó y con qué resultado)."]; } },
    { k: "noexiste", f: (i) => {
      const up = tec(i).toUpperCase(); const malos = [...new Set([...up.matchAll(RXC)].map((m) => m[1]))].filter((c) => NO_EXISTE[c]);
      return malos.length ? ["err", malos.map((c) => NO_EXISTE[c]).join(" ")] : null; } },
    { k: "codigo", f: (i) => {
      const S = cods(); if (S.size < 200) return null; const up = tec(i).toUpperCase();
      const raros = [...new Set([...up.matchAll(RXC)].map((m) => m[1]))].filter((c) => !NO_EXISTE[c] && !S.has(c) && !S.has(c.replace(/\.\d+$/, "")));
      return raros.length ? ["av", `${raros.slice(0, 4).join(", ")} no figura${raros.length > 1 ? "n" : ""} en el catálogo ni en los planos del proyecto: revisa el código.`] : null; } },
    { k: "capota", f: (i) => {
      if (!/capota|dosel|\blona\b/i.test(U(i.desc) + " " + U(__oc(i.obs)))) return null;
      return /(final(es)? de carrera|\bF\.?C\.?\b|freno)[^.\n]{0,40}(traslaci|rotonda|extensi|elevaci|giro de ruedas|inclinaci)/i.test(tec(i))
        ? ["err", "Avería de capota/dosel con finales de carrera de traslación, rotonda o extensión: no corresponde. Los FC de capota son C-S15 / C-S16."] : null; } },
    { k: "puente", f: (i) => {
      const v = i.verif || {};
      if (i.estado === "cerrada" && !imp(i) && conPuente(i) && v.puentes !== true) return ["av", "Al cerrar no se marcó «Puentes retirados» y la primera actuación proponía puente: confirma que no quedó ninguno puesto."];
      const t = tec(i); if (!/\bpuente(s|ad[oa])?\b|puenteo|bypass|by-pass/i.test(t) || /puente gr[uú]a/i.test(t)) return null;
      if (v.puentes === true || /retir|quitad|quito|elimin|deshech|desmont|sin puente/i.test(t)) return null;
      return i.estado === "cerrada"
        ? (imp(i) ? null : ["err", "Se anota un puente provisional y no consta su retirada antes del cierre."])
        : ["av", "Puente provisional anotado: solo para trasladar a zona segura, con etiqueta y compañero; retirarlo y marcarlo antes de cerrar."]; } },
    { k: "tension", f: (i) => {
      const fuera = [];
      for (const m of cie(i).matchAll(/(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:v\b|vdc|vcc|voltios)/gi)) {
        const v = parseFloat(m[1].replace(",", ".")); if (v >= 15 && v <= 30 && (v < 22.8 || v > 25.2)) fuera.push(m[1] + " V");
      }
      return fuera.length ? ["av", `Medida de ${[...new Set(fuera)].join(", ")} fuera del criterio 24 V ± 5 % (22,8–25,2 V, criterio de mantenimiento PWA): confirma que está tratada.`] : null; } },
    { k: "repetida", f: (i) => {
      const d = dia(i.fecha); if (d == null) return null; const P = pal(i.desc); const A = new Set([].concat(i.alCod || []));
      const o = L().find((x) => x.id !== i.id && x.pos == i.pos && x.tipo === i.tipo && (() => { const dx = dia(x.fecha); return dx != null && (d - dx > 0 && d - dx <= 7 || d === dx && (min(x.hIni) ?? 9999) < (min(i.hIni) ?? -1)); })()
        && ([].concat(x.alCod || []).some((c) => A.has(c)) || [...pal(x.desc)].filter((w) => P.has(w)).length >= 2));
      return o ? ["av", `Repetida: la OT ${o.orden || ""} del ${U(o.fecha).split("-").reverse().join("/")} ${dia(o.fecha) === d ? (o.hIni ? "a las " + o.hIni + " " : "(mismo día) ") : ""}en la PBB ${i.pos} tuvo un síntoma parecido. Revisa si aquella reparación fue efectiva.`] : null; } },
    { k: "plano", f: (i) => {
      const p = U(i.pos); if (!/^50[478]$/.test(p)) return null;
      return /rev\.?\s*j\b/i.test(tec(i) + " " + U(i.resClaude && i.resClaude.txt))
        ? ["av", `La PBB ${p} no usa la rev. J: tiene su propio esquema (${p === "507" ? "esquema de la 507" : "PBB_504"}). Comprueba que los folios citados son de ese plano.`] : null; } },
    { k: "abierta", f: (i) => {
      if (i.estado !== "abierta" || i.espera) return null; const d = dia(i.fecha); if (d == null) return null; const n = hoy() - d;
      return n >= 3 ? ["av", `Abierta desde hace ${n} días.`] : null; } },
    /* v1415: SUPERVISIÓN DE LA ACTUACIÓN «medir la ruta». Si se midió la ruta y la medición quedó abierta (sin cerrarla el
       técnico), el supervisor avisa y ofrece seguir o cerrar la medición. Al añadir más medidas (medCerr < nº de medidas)
       vuelve a salir; con «Cerrar medición» (medCerr = nº de medidas) se oculta. */
    { k: "medicion", f: (i) => {
      if (i.estado !== "abierta" || imp(i)) return null;
      /* v1417: si el agente ya cerró/resolvió la OT (resolución finalizada o resClaude), la medición deja de estar pendiente:
         la caja de medición desaparece de la ficha. */
      if ((i.agRc && i.agRc.fin) || i.resClaude) return null;
      const n = (i.medidas || []).length; if (!n) return null;
      if ((i.medCerr || 0) >= n) return null;
      const ko = (i.medidas || []).filter((m) => m && m.ok === false).length;
      return ["av", `Medición de la ruta abierta: ${n} medida${n > 1 ? "s" : ""}${ko ? " · " + ko + " en rojo" : ""}. Sigue midiendo o cierra la medición.`]; } },
    /* v1416: SUPERVISIÓN del DIAGNÓSTICO DEL AGENTE. Si el agente dejó un diagnóstico/primera actuación para la OT y el técnico
       no lo ha revisado (i.agRcRev < fecha del diagnóstico), el supervisor avisa y ofrece verlo o marcarlo como revisado.
       Si el agente aún está preguntando (preg/fase/ronda y sin fin), no es un diagnóstico cerrado y no se avisa. */
    { k: "agdiag", f: (i) => {
      if (i.estado !== "abierta" || imp(i)) return null;
      const r = i.agRc; if (!r || typeof r !== "object") return null;
      const hay = !!(r.fin || r.prioritaria || (r.prioridades && r.prioridades.length));
      if (!hay) return null;
      if ((r.preg || r.fase || r.ronda) && !r.fin) return null;
      const ts = Math.max(r.tsRes || 0, r.tsRev || 0, (i.resClaude && i.resClaude.ts) || 0);
      if (i.agRcRev && (!ts || i.agRcRev >= ts)) return null;
      const c = r.certeza ? ` (certeza ${r.certeza}%)` : "";
      return ["av", `Diagnóstico del agente sin revisar${c}: léelo y aplícalo, o márcalo como revisado.`]; } },
  ];

  function evalOT(i) {
    if (!i) return [];
    const ok = new Set([].concat(i.supOk || [])); const out = [];
    for (const r of REGLAS) { if (ok.has(r.k)) continue; let x = null; try { x = r.f(i); } catch (_) {} if (x) out.push({ k: r.k, n: x[0], t: x[1] }); }
    return out.sort((a, b) => (a.n === b.n ? 0 : a.n === "err" ? -1 : 1));
  }
  window.supEval = evalOT; window.supReglas = REGLAS;
  window.supTexto = (i) => evalOT(i).map((a) => (a.n === "err" ? "ERROR: " : "AVISO: ") + a.t).join("\n");

  /* ---------- estilos ---------- */
  const st = document.createElement("style");
  st.textContent = `.card>.supS{display:flex!important;visibility:visible!important;height:auto!important;overflow:visible!important}.supS{display:flex;align-items:center;gap:6px;margin:8px 0 0;padding:5px 10px;border-radius:9px;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer;background:#fff4e5;color:#8a4b00;border:1px solid #f0a33a}
.supS.err{background:#fdecec;color:#a11;border-color:#e57373}.supS b{font-weight:800}
#pbb-agent-launch[data-sup]:not([data-sup="0"])::after{content:attr(data-sup);position:absolute;left:-7px;top:-7px;min-width:20px;height:20px;border-radius:10px;background:#d32f2f;color:#fff;font:800 12px/20px system-ui;writing-mode:horizontal-tb;text-align:center;box-shadow:0 0 0 2px #fff}
#supOv{position:fixed;inset:0;z-index:2147482500;background:#000a;display:flex;align-items:flex-end;justify-content:center}
#supOv .supC{background:var(--card,#fff);color:var(--tx,#222);width:100%;max-width:640px;max-height:86vh;overflow:auto;border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 30px #0006}
#supOv h3{margin:0 0 4px;font-size:18px}#supOv .supI{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;margin:6px 0;border-radius:10px;background:#fff4e5;color:#6b3a00;font-size:14px}
#supOv .supI.err{background:#fdecec;color:#8b0000}#supOv .supI .supT{flex:1;min-width:0}#supOv .supI>i{flex:none;font-style:normal;width:22px}#supOv .supI button{flex:none;font-size:12px;padding:4px 8px;border-radius:8px}#supOv .supI .supBt{flex:none;display:flex;flex-direction:column;gap:6px}#supOv .supI .supBt button{width:100%}
#supOv .supB{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#supOv .supB button{flex:1 1 45%;min-height:44px;border-radius:10px;font-weight:700}
#supOv .supOT{margin:12px 0 2px;font-weight:800;cursor:pointer}#supOv .supR{background:#d32f2f;color:#fff;border:0}#supOv .supA{background:linear-gradient(120deg,#7a12b5,#f0700a);color:#fff;border:0}`;
  document.head.appendChild(st);

  /* ---------- ventana ---------- */
  function ventana(html) {
    cerrarV(); const ov = document.createElement("div"); ov.id = "supOv";
    ov.innerHTML = `<div class="supC">${html}</div>`;
    ov.addEventListener("click", (e) => { if (e.target === ov) cerrarV(); });
    document.body.appendChild(ov); return ov;
  }
  function cerrarV() { document.getElementById("supOv")?.remove(); }
  window.supCerrar = cerrarV;
  const tit = (i) => `PBB ${E(i.pos)} · ${E(i.tipo)}${i.orden ? " · OT " + E(i.orden) : ""}`;
  /* v1212: debajo de «No aplica», «Aplica»: da el aviso por bueno, guarda lo realizado en Observaciones y quita el aviso */
  const fila = (i, a, acepta) => {
    if (a.k === "medicion") return `<div class="supI ${a.n}"><i>📏</i><span class="supT">${E(a.t)}</span><span class="supBt"><button class="supA" onclick="supCerrar();pbbMedirRuta&&pbbMedirRuta('${i.id}',0)">Seguir midiendo</button><button class="sec" onclick="supCierraMed('${i.id}')">Cerrar medición</button></span></div>`;
    if (a.k === "agdiag") return `<div class="supI ${a.n}"><i>🤖</i><span class="supT">${E(a.t)}</span><span class="supBt"><button class="supA" onclick="supCerrar();pbbAgenteOT&&pbbAgenteOT('${i.id}')">Ver diagnóstico</button><button class="sec" onclick="supMarcaAgRev('${i.id}')">Marcar revisado</button></span></div>`;
    return `<div class="supI ${a.n}"><i>${a.n === "err" ? "⛔" : "⚠️"}</i><span class="supT">${E(a.t)}</span>${acepta ? `<span class="supBt"><button class="sec" onclick="supAcepta('${i.id}','${a.k}')">No aplica</button><button class="sec" onclick="supAplica('${i.id}','${a.k}')">Aplica</button></span>` : ""}</div>`;
  };
  window.supCierraMed = (id) => {
    const i = L().find((x) => x.id == id); if (!i) return;
    i.medCerr = (i.medidas || []).length;
    try { snapshot(); } catch (_) {} try { sv("pbb_inc", inc); } catch (_) {}
    try { render(); } catch (_) {} window.supVer(id);
  };
  window.supMarcaAgRev = (id) => {
    const i = L().find((x) => x.id == id); if (!i) return;
    i.agRcRev = Date.now();
    try { snapshot(); } catch (_) {} try { sv("pbb_inc", inc); } catch (_) {}
    try { render(); } catch (_) {} window.supVer(id);
  };
  const puede = () => (typeof admin !== "undefined" && admin) || (typeof tecnico !== "undefined" && tecnico);

  window.supVer = (id) => {
    const i = L().find((x) => x.id == id); if (!i) return; const A = evalOT(i);
    ventana(`<h3>🛡 Supervisor · ${tit(i)}</h3><div class="mu">Revisión automática con las reglas de TKE Barajas.</div>
      ${A.length ? A.map((a) => fila(i, a, puede())).join("") : `<div class="supI" style="background:#e8f5e9;color:#1b5e20"><i>✅</i><span class="supT">Sin observaciones.</span></div>`}
      <div class="supB">${puede() ? `<button class="sec" onclick="supCerrar();editar('${i.id}')">Editar OT</button>` : ""}
      <button class="supA" onclick="supCerrar();pbbAgenteOT&&pbbAgenteOT('${i.id}')">💬 Seguir con el agente</button>
      <button class="sec" onclick="supCerrar()">Cerrar</button></div>`);
  };
  window.supAcepta = (id, k) => {
    const i = L().find((x) => x.id == id); if (!i) return;
    i.supOk = [...new Set([].concat(i.supOk || [], k))]; snapshot(); sv("pbb_inc", inc);
    try { render(); } catch (_) {} window.supVer(id);
  };
  /* v1212: «Aplica» → lo realizado pasa a Observaciones de la OT, el aviso queda resuelto (i.supOk) y, si no quedan más, se cierra la caja */
  const hm = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  /* v1213: «Aplica» PREGUNTA primero qué se encontró y qué se hizo; al guardar, ese texto pasa a Observaciones */
  const PREG = {
    actuacion: ["¿Qué se encontró y qué se hizo?", "Ej.: seta VDG enclavada por golpe; se rearma, se comprueba el circuito y la PBB queda operativa."],
    prueba: ["¿Qué movimiento se probó y con qué resultado?", "Ej.: maniobra completa en Remoto (traslación, elevación y giro) correcta."],
    puente: ["¿Qué puentes se retiraron?", "Ej.: retirado el puente provisional en P-X92.2; sin puentes puestos."],
  };
  function realizado(i, k) {
    if (k === "prueba") { if (i.verif) i.verif.maniobra = true; }
    if (k === "puente") { i.verif = Object.assign({}, i.verif, { puentes: true }); }
  }
  window.supAplica = (id, k) => {
    const i = L().find((x) => x.id == id); if (!i) return;
    const a = evalOT(i).find((x) => x.k === k); const q = PREG[k] || ["¿Qué se ha revisado o corregido?", "Describe lo realizado."];
    ventana(`<h3>🛡 Supervisor · ${tit(i)}</h3>${a ? fila(i, a, false) : ""}
      <label for="supTx" style="display:block;margin:12px 0 6px;font-weight:800">${E(q[0])}</label>
      <textarea id="supTx" rows="4" placeholder="${E(q[1])}" style="width:100%;box-sizing:border-box;font-size:16px;padding:10px;border-radius:10px"></textarea>
      <div class="mu" id="supErr" style="color:#c62828;min-height:18px"></div>
      <div class="supB"><button class="supA" onclick="supAplicaOk('${i.id}','${k}')">Guardar en Observaciones</button>
      <button class="sec" onclick="supVer('${i.id}')">Volver</button></div>`);
    setTimeout(() => { try { document.getElementById("supTx").focus(); } catch (_) {} }, 80);
  };
  window.supAplicaOk = (id, k) => {
    const i = L().find((x) => x.id == id); if (!i) return;
    const tx = U((document.getElementById("supTx") || {}).value).replace(/[ \t]+/g, " ").trim();
    if (tx.length < 12) { const e = document.getElementById("supErr"); if (e) e.textContent = "Escribe lo realizado (mínimo 12 caracteres)."; return; }
    realizado(i, k);
    const ob = U(i.obs).trim(); i.obs = (ob ? ob + "\n" : "") + `[${hm()}] ${k === "actuacion" ? "Actuación realizada: " : ""}${tx}`;
    i.supOk = [...new Set([].concat(i.supOk || [], k))];
    i.supAplica = [].concat(i.supAplica || [], { k, ts: Date.now() });
    snapshot(); sv("pbb_inc", inc);
    try { render(); } catch (_) {}
    if (evalOT(i).length) window.supVer(id); else cerrarV();
    try { msg("✅ Aplicado · guardado en Observaciones de la OT"); } catch (_) {}
  };
  window.supPanel = () => {
    const ots = L().filter((i) => i.estado === "abierta" || (dia(i.fecha) != null && hoy() - dia(i.fecha) <= 7))
      .map((i) => ({ i, A: evalOT(i) })).filter((x) => x.A.length)
      .sort((a, b) => b.A.filter((x) => x.n === "err").length - a.A.filter((x) => x.n === "err").length);
    ventana(`<h3>🛡 Supervisor PBB</h3><div class="mu">OT abiertas y de los últimos 7 días con observaciones.</div>
      ${ots.length ? ots.map(({ i, A }) => `<div class="supOT" onclick="supVer('${i.id}')">${tit(i)} · ${E(U(i.desc).slice(0, 60))} ›</div>${A.map((a) => fila(i, a, false)).join("")}`).join("")
        : `<div class="supI" style="background:#e8f5e9;color:#1b5e20"><i>✅</i><span class="supT">Nada que revisar.</span></div>`}
      <div class="supB"><button class="sec" onclick="supCerrar()">Cerrar</button></div>`);
  };

  /* ---------- al cerrar una OT ---------- */
  let SNAP = new Map();
  function snapshot() { SNAP = new Map(L().map((i) => [i.id, i.estado])); }
  function alGuardar() {
    const nuevas = L().filter((i) => i.estado === "cerrada" && SNAP.has(i.id) && SNAP.get(i.id) !== "cerrada");
    snapshot();
    for (const i of nuevas) {
      const A = evalOT(i); if (!A.some((a) => a.n === "err")) continue;
      setTimeout(() => {
        ventana(`<h3>🛡 Supervisor · revisa el cierre</h3><div class="mu">${tit(i)} se ha cerrado con estos problemas:</div>
          ${A.map((a) => fila(i, a, false)).join("")}
          <div class="supB"><button class="supR" onclick="supReabre('${i.id}')">Reabrir y corregir</button>
          <button class="sec" onclick="supMantiene('${i.id}')">Mantener cerrada</button></div>`);
      }, 450);
      break;
    }
  }
  window.supReabre = (id) => {
    const i = L().find((x) => x.id == id); if (!i) return; i.estado = "abierta"; i.hCie = ""; snapshot(); sv("pbb_inc", inc); cerrarV();
    try { render(); } catch (_) {} try { editar(id); } catch (_) {}
  };
  window.supMantiene = (id) => {
    const i = L().find((x) => x.id == id); if (!i) return;
    const ks = evalOT(i).filter((a) => a.n === "err").map((a) => a.k);
    i.supOk = [...new Set([].concat(i.supOk || [], ks))]; i.supCierre = { ks, ts: Date.now() };
    snapshot(); sv("pbb_inc", inc); cerrarV(); try { render(); } catch (_) {}
  };

  /* ---------- enganches ---------- */
  try {
    const osv = sv; sv = function (k) { const r = osv.apply(this, arguments); if (k === "pbb_inc") { try { alGuardar(); } catch (e) { console.warn("supervisor", e); } } return r; };
  } catch (_) {}
  try {
    const ocard = card; card = function (i) {
      const h = ocard.apply(this, arguments); if (!i) return h; const A = evalOT(i); if (!A.length) return h;
      const ne = A.filter((a) => a.n === "err").length, na = A.length - ne;
      const s = `<div class="supS ${ne ? "err" : ""}" onclick="event.preventDefault();event.stopPropagation();supVer('${i.id}')">🛡 Supervisor · ${ne ? `<b>${ne} error${ne > 1 ? "es" : ""}</b>` : ""}${ne && na ? " · " : ""}${na ? `${na} aviso${na > 1 ? "s" : ""}` : ""} ›</div>`;
      /* v1182: al FINAL de la ficha (como primer hijo la tomaban por la cabecera de la OT y la ocultaban) */
      const k = h.lastIndexOf("</div>"); return k > 0 ? h.slice(0, k) + s + h.slice(k) : h;
    };
  } catch (_) {}
  try { const orender = render; render = function () { const r = orender.apply(this, arguments); snapshot(); marca(); return r; }; } catch (_) {}
  function marca() {
    const l = document.getElementById("pbb-agent-launch"); if (!l) return;
    if (document.documentElement.classList.contains("pbbAgOpen")) return; /* v1367: con el chat del agente abierto no trabaja (libera el táctil) */
    const n = L().filter((i) => i.estado === "abierta" || (dia(i.fecha) != null && hoy() - dia(i.fecha) <= 2)).reduce((s, i) => s + evalOT(i).filter((a) => a.n === "err").length, 0);
    l.dataset.sup = String(n);
    const p = document.getElementById("pbb-agent-head-actions");
    if (p && !document.getElementById("pbb-sup-open")) {
      const b = document.createElement("button"); b.id = "pbb-sup-open"; b.type = "button"; b.textContent = "🛡 Supervisor"; b.title = "Revisión automática de las OT";
      b.onclick = () => { document.getElementById("pbb-agent-panel")?.classList.remove("open"); window.supPanel(); };
      p.insertBefore(b, p.firstChild);
    }
  }
  /* la franja va como hijo directo de la ficha, al final (dentro de .obd quedaba oculta con la ficha plegada) */
  function coloca() { document.querySelectorAll("#app .card .supS").forEach((x) => { const c = x.closest(".card"); if (c && x.parentElement !== c) c.appendChild(x); }); }
  try { let q = 0; const ob = new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; coloca(); }); });
    const go = () => { const a = document.getElementById("app"); if (!a) return setTimeout(go, 300); ob.observe(a, { childList: true, subtree: true }); coloca(); }; go(); } catch (_) {}
  snapshot(); setInterval(marca, 3000); setTimeout(marca, 1500);
})();
