// agente-datos (v1235, 08/12/2026): revisión RÁPIDA de los datos de una OT antes de «Aceptar y analizar».
// La PWA envía lo que hay en la OT y en la Actuación (SOS) y el agente responde qué falta, en 1-3 preguntas cortas de campo.
// No guarda nada ni abre hilo: es solo un aviso. Solo admin y técnico.
// v1248: modo «recalculo» → revisa los datos de la ficha antes de recalcular la Resolución IA y la nueva resolución después.
// v1283: certeza ≥ 99 % → sin preguntas y «reparacion» final (también en el primer análisis).
// v1282: máximo 5 preguntas (una cada vez) y «diagnostico» / «comprobar» del diagnóstico final.
// v1286: «guia» (propuestas de la guía de campo de la OT) → prioridad 1 para sacar la PBB.
// v1266: fase «despues» con «primera» (franja roja de la PWA) → «primera_ok» y «prioridades».
// v1256: modo «recalculo» con «motor: claude» (respaldo aceptado en la PWA) y, en la fase «despues», «certeza» (0-100) y «prioritaria».
// v1236: modo «guia» → revisa las cajas OCULTAS de la guía de campo (≥90 % desde v1250) y avisa de las que podrían interferir.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SYSTEM = `Eres el Agente Supervisor de TKE MAINTENANCE (pasarelas de embarque PBB TKE, Barajas, sistema RCS).
Tu único trabajo aquí: revisar si los datos de una OT recién registrada bastan para un buen análisis de la avería.
Datos útiles: posición, alarmas de la Magelis (número y texto) o foto de la Magelis, síntoma en campo concreto (qué hace o deja de hacer la pasarela, en qué movimiento o maniobra, desde qué puesto: local o remoto RCS), si la avería es fija o intermitente y si hay elementos activados.
Reglas:
- Pide SOLO lo que de verdad falte y cambie el diagnóstico. Máximo 3 preguntas. Cada una de menos de 18 palabras, en castellano, para un técnico en campo.
- No repitas lo que ya está en los datos. No des diagnóstico ni actuaciones.
- Si con lo que hay ya se puede analizar bien, devuelve la lista vacía.
- Indica en «campo» a qué caja va el dato: "alarma", "foto", "sintoma" u "otro".
Responde SOLO JSON: {"faltan":[{"campo":"...","pregunta":"..."}]}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!url || !anon || !service || !key) return json({ error: "Faltan secretos de configuración" }, 500);
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sesión requerida" }, 401);
  const { data: a, error: ae } = await createClient(url, anon, { global: { headers: { Authorization: auth } } }).auth.getUser(auth.slice(7));
  if (ae || !a?.user) return json({ error: "Sesión no válida" }, 401);
  const { data: pf } = await createClient(url, service).from("perfiles").select("rol").eq("id", a.user.id).maybeSingle();
  if (!["admin", "tecnico"].includes(String(pf?.rol || "").toLowerCase())) return json({ error: "Acceso reservado a admin y técnico" }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON no válido" }, 400); }
  const d = body?.datos || {};
  const s = (v: unknown, n = 600) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const modelos = ["gemini-3.5-flash-lite", ...String(Deno.env.get("GEMINI_RESPALDO") || "gemini-3.5-flash,gemini-2.5-flash").split(",").map((x) => x.trim()).filter(Boolean)];
  // v1316: 900 tokens de salida se quedaban cortos (los modelos que «piensan» gastan ahí el razonamiento → JSON cortado o vacío →
  // se probaban los 3 modelos y salía 502 a los ~43 s). Ahora: 4096 tokens, 22 s por modelo, 50 s en total, JSON extraído
  // aunque venga con texto alrededor y el motivo de cada fallo en el log.
  const sacaJSON = (t: string) => { const k = t.indexOf("{"), e = t.lastIndexOf("}"); if (k < 0 || e <= k) throw new Error("sin JSON"); return JSON.parse(t.slice(k, e + 1)); };
  const pide = async (sys: string, txt: string) => {
    let ultimo = ""; const t0 = Date.now();
    for (const m of modelos) {
      if (Date.now() - t0 > 50000) { ultimo = ultimo || "tiempo agotado"; break; }
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(22000),
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: txt }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 4096, responseMimeType: "application/json" } }),
        });
        const j = await r.json().catch(() => ({}));
        const t = j?.candidates?.[0]?.content?.parts?.filter((p: any) => !p.thought).map((p: any) => p.text || "").join("").trim() || "";
        if (!r.ok || !t) { ultimo = `${m}: ` + (j?.error?.message || (r.ok ? "respuesta vacía (" + (j?.candidates?.[0]?.finishReason || "?") + ")" : `HTTP ${r.status}`)); console.warn("agente-datos", ultimo); continue; }
        try { return { o: sacaJSON(t), m }; } catch { ultimo = `${m}: JSON no válido (${j?.candidates?.[0]?.finishReason || "?"})`; console.warn("agente-datos", ultimo, t.slice(0, 200)); }
      } catch (e) { ultimo = `${m}: ` + String((e as Error)?.message || e); console.warn("agente-datos", ultimo); }
    }
    return { err: ultimo.slice(0, 300) };
  };
  // v1256: motor «claude» (solo tras aceptar el coste en la PWA, cuando Gemini ha fallado): misma orden y mismo JSON
  const pideClaude = async (sys: string, txt: string) => {
    const admin = createClient(url!, service!);
    let ka = "";
    try { const { data: kp } = await admin.rpc("ia_clave_usuario", { u: a!.user!.id, p: "anthropic" }); if (typeof kp === "string") ka = kp; } catch { /* */ }
    if (!ka) ka = Deno.env.get("ANTHROPIC_API_KEY") || "";
    if (!ka) { try { const { data: kv } = await admin.rpc("clave_lector", { n: "ANTHROPIC_API_KEY" }); if (typeof kv === "string") ka = kv; } catch { /* */ } }
    if (!ka) return { err: "Sin clave de Claude" };
    const m = Deno.env.get("ANTHROPIC_MODEL_LIBRE") || "claude-sonnet-5-5";
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
        headers: { "x-api-key": ka, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: m, max_tokens: 2500, system: sys + "\nResponde solo con el JSON, sin texto alrededor.", messages: [{ role: "user", content: txt }] }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return { err: j?.error?.message || `Claude HTTP ${r.status}` };
      const t = (j.content || []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("").trim();
      const k = t.indexOf("{"), e = t.lastIndexOf("}");
      return { o: JSON.parse(t.slice(k, e + 1)), m };
    } catch (e) { return { err: String((e as Error)?.message || e) }; }
  };
  // v1236 · modo «guia»: la guía de campo enseña solo las cajas ≥90 % (v1250); el agente revisa las OCULTAS y avisa de las que podrían interferir
  if (body?.modo === "guia") {
    const lista = (v: unknown, n: number, m = 160) => (Array.isArray(v) ? v : []).slice(0, n).map((x) => s(x, m)).filter(Boolean);
    const vis = lista(d.visibles, 30), ocu = lista(d.ocultas, 60);
    const txt = [`Posición: ${s(d.pos, 20)}`, `Descripción: ${s(d.desc)}`, `Alarmas de la Magelis: ${lista(d.alarmas, 12).join(" | ") || "ninguna"}`,
      `Señales del PLC de las alarmas: ${lista(d.senales, 8).join(" | ") || "—"}`, `Resolución IA (resumen): ${s(d.ia, 2500) || "—"}`,
      `CAJAS VISIBLES: ${vis.join(" · ") || "ninguna"}`, `CAJAS OCULTAS (con su probabilidad): ${ocu.join(" · ")}`].join("\n");
    const SYS = `Eres el Agente Supervisor de TKE MAINTENANCE (pasarelas PBB TKE, Barajas, sistema RCS). La guía de campo de la OT solo enseña las cajas con al menos un 90 % de relación con la avería.
Revisa las CAJAS OCULTAS y señala solo las que, sin ser la causa más probable, podrían INTERFERIR en la resolución o explicar la avería si las visibles no la resuelven (bloqueos e interlocks como manguera 400 Hz, puerta de servicio o selector local/remoto; alimentaciones y protecciones comunes; el mismo módulo del PLC o el mismo bornero; el lado contrario; elementos mecánicos del mismo movimiento).
Máximo 5. Copia el título EXACTO de la caja (sin el %). Motivo de menos de 20 palabras, en castellano, para un técnico en campo. Si ninguna influye, lista vacía.
Responde SOLO JSON: {"avisos":[{"titulo":"...","motivo":"..."}]}`;
    const r: any = await pide(SYS, txt);
    if (r.err) return json({ error: "El agente no ha podido revisar la guía", detail: r.err }, 502);
    const avisos = (Array.isArray(r.o?.avisos) ? r.o.avisos : []).slice(0, 5)
      .map((x: any) => ({ titulo: s(x?.titulo, 160).replace(/\s*\(\d+\s*%\)\s*$/, ""), motivo: s(x?.motivo, 200) })).filter((x: any) => x.titulo);
    return json({ avisos, modelo: r.m });
  }
  // v1248 · modo «recalculo»: el agente revisa en segundo plano los datos de la ficha antes de recalcular la Resolución IA
  // (fase «antes») y la nueva resolución contra esos datos (fase «despues»); devuelve su decisión técnica y lo que falta
  if (body?.modo === "recalculo") {
    const fase = body?.fase === "despues" ? "despues" : "antes";
    const txt = [`Posición: ${s(d.pos, 20)}`, `Descripción del aviso: ${s(d.desc)}`, `Definición de la avería: ${s(d.def)}`, `Comentario: ${s(d.com)}`,
      `DATOS DE LA FICHA:\n${String(d.ficha || "").slice(0, 6000)}`, `RESOLUCIÓN ANTERIOR (cadena causal):\n${String(d.anterior || "—").slice(0, 2500)}`,
      fase === "despues" ? `NUEVA RESOLUCIÓN IA:\n${String(d.resolucion || "").slice(0, 5000)}` : "",
      fase === "despues" ? `PRIMERA ACTUACIÓN QUE PROPONE LA PWA POR SUS REGLAS (franja roja de la ficha): ${s(d.primera, 400) || "ninguna"}` : "",
      // v1286: lo que la GUÍA DE CAMPO de esta OT propone (puente provisional, soltar hilo, croquis, simulaciones)
      `GUÍA DE CAMPO DE ESTA OT (validada por la PWA): ${String(d.guia || "").slice(0, 1500) || "sin puente, sin soltar hilo y sin croquis propios"}`].filter(Boolean).join("\n\n");
    const GUIA = String(d.guia || "").trim()
      ? `GUÍA DE CAMPO: la guía de esta OT trae un puente provisional, un hilo a soltar o un croquis. PRIORIDAD 1 es esa actuación para SACAR LA PBB EN SERVICIO YA: ponla la PRIMERA en «prioridades» y en «prioritaria» (con su módulo y borna, tal como viene, sin inventar otros). Después sigue el diagnóstico de la avería (preguntas, diagnóstico final y reparación).`
      : "";
    // v1282: máximo 5 preguntas por OT, una cada vez; con la 5.ª respondida, diagnóstico final sin más preguntas
    const MAXP = Math.max(1, Math.min(5, Number(d.maxPreguntas) || 5)), hechas = Math.max(0, Math.min(MAXP, Number(d.preguntas) || 0)), quedan = MAXP - hechas;
    const LIM = quedan > 0
      ? `PREGUNTAS: llevas ${hechas} de ${MAXP}. Si con lo que hay ya llegas al 99 % de certeza (también en el PRIMER análisis), NO preguntes nada: da el diagnóstico final y la reparación. Si no llegas, haz como mucho UNA pregunta en «faltan»: la que más separe las causas que quedan (un dato medible o visible en campo).`
      : `PREGUNTAS: ya se han hecho las ${MAXP} preguntas. NO hagas más preguntas («faltan» vacío). AFIRMA el diagnóstico final con lo que hay: la causa más probable de la avería, aunque no llegues al 99 %, y di qué comprobar en campo para confirmarla.`;
    const SYS = `Eres el Agente Supervisor de TKE MAINTENANCE (pasarelas PBB TKE, Barajas, sistema RCS). Se está RECALCULANDO la Resolución IA de una OT con los datos actuales de su ficha.
${fase === "antes"
  ? "Revisa los datos ANTES del recálculo: di en «decision» (máx. 35 palabras) qué alarma es probablemente el ORIGEN según la cadena causal y los datos nuevos, o si los datos nuevos la cambian. En «faltan» pide SOLO lo que de verdad falte para un recálculo seguro (medidas clave, estado de una alarma, síntoma concreto, resultado de una comprobación ya indicada)."
  : "Revisa la NUEVA resolución contra los datos de la ficha y la cadena causal anterior: di en «decision» (máx. 40 palabras) si es coherente, qué alarma es el ORIGEN y la siguiente comprobación de campo; avisa si contradice medidas del técnico o si repite comprobaciones ya hechas. En «faltan» pide SOLO los datos que falten para cerrar el diagnóstico. En «certeza» (0-100) di cuánta certeza tienes de que la causa y la actuación prioritaria son las correctas: 99 o más SOLO si las medidas del técnico localizan el fallo o dejan una única causa posible; si quedan varias causas o faltan medidas, menos de 90. En «prioritaria» resume la ACTUACIÓN PRIORITARIA EN CAMPO (máx. 45 palabras: dónde, qué medir o hacer y valor esperado). En «primera_ok» di true si la PRIMERA ACTUACIÓN QUE PROPONE LA PWA corresponde a esta avería y es lo primero que hay que hacer en campo, o false si no corresponde o hay algo más prioritario (si la PWA no propone ninguna, false). En «prioridades» da de 2 a 4 actuaciones de campo ordenadas por prioridad (máx. 20 palabras cada una)."}
${LIM}
${GUIA}
Cada pregunta de menos de 18 palabras, en castellano, para un técnico en campo; nunca repitas una pregunta ya contestada en los datos de la ficha (Observaciones). No inventes bornas ni códigos.${fase === "despues" ? "\nEn «diagnostico» AFIRMA la avería (máx. 35 palabras: qué ha fallado, dónde y por qué) cuando no preguntes nada; si aún preguntas, déjalo vacío. En «comprobar» di la comprobación de campo que confirma ese diagnóstico (máx. 30 palabras: punto, instrumento y valor esperado). En «reparacion» di la REPARACIÓN FINAL (máx. 35 palabras: qué reparar, ajustar o sustituir, con el código del componente o la borna, y la prueba funcional para dar la PBB en servicio)." : ""}
NEUTRALIDAD: redacta «decision», «diagnostico», «comprobar», «reparacion», «prioritaria» y «prioridades» SOLO para esta OT. No menciones otras pasarelas (números de PBB distintos del de esta OT) ni OT, órdenes o fechas de casos anteriores, ni «validado en la PBB …»: aplica lo aprendido sin nombrar de dónde viene.
Responde SOLO JSON: ${fase === "antes" ? '{"decision":"...","faltan":[{"campo":"otro","pregunta":"..."}]}' : '{"decision":"...","faltan":[{"campo":"otro","pregunta":"..."}],"certeza":0,"prioritaria":"...","primera_ok":true,"prioridades":["..."],"diagnostico":"...","comprobar":"...","reparacion":"..."}'}`;
    const r: any = body?.motor === "claude" ? await pideClaude(SYS, txt) : await pide(SYS, txt);
    if (r.err) return json({ error: "El agente no ha podido revisar el recálculo", detail: r.err }, 502);
    const cz = Math.max(0, Math.min(100, Math.round(Number(r.o?.certeza) || 0)));
    // v1283: con certeza ≥ 99 % no se pregunta más (ni en el primer análisis): solución final
    const faltan = quedan > 0 && !(fase === "despues" && cz >= 99) ? (Array.isArray(r.o?.faltan) ? r.o.faltan : []).slice(0, 1).map((x: any) => ({ campo: "otro", pregunta: s(x?.pregunta, 160) })).filter((x: any) => x.pregunta) : [];
    return json({ decision: s(r.o?.decision, 400), faltan, modelo: r.m, ...(fase === "despues" ? { certeza: cz, prioritaria: s(r.o?.prioritaria, 400), primera_ok: r.o?.primera_ok === true, prioridades: (Array.isArray(r.o?.prioridades) ? r.o.prioridades : []).slice(0, 4).map((x: unknown) => s(x, 200)).filter(Boolean),
      diagnostico: faltan.length ? "" : s(r.o?.diagnostico, 400), comprobar: faltan.length ? "" : s(r.o?.comprobar, 300), reparacion: faltan.length ? "" : s(r.o?.reparacion, 400), preguntas: hechas, maxPreguntas: MAXP } : {}) });
  }
  const al = Array.isArray(d.alarmas) ? d.alarmas.slice(0, 12).map((x: unknown) => s(x, 120)).filter(Boolean) : [];
  const texto = [
    `Posición: ${s(d.pos, 20) || "—"}`,
    `Equipos: ${s(d.equipos, 60) || "—"}`,
    `Descripción de la OT: ${s(d.desc) || "—"}`,
    `Síntoma en campo (Actuación): ${s(d.sint) || "—"}`,
    `Alarmas de la Magelis: ${al.length ? al.join(" | ") : "ninguna"}`,
    `Foto de la Magelis: ${d.foto ? "sí" : "no"}`,
    `Observaciones: ${s(d.obs, 400) || "—"}`,
  ].join("\n");

  const r: any = await pide(SYSTEM, texto);
  if (r.err) return json({ error: "El agente no ha podido revisar los datos", detail: r.err }, 502);
  const faltan = (Array.isArray(r.o?.faltan) ? r.o.faltan : []).slice(0, 3)
    .map((x: any) => ({ campo: ["alarma", "foto", "sintoma"].includes(String(x?.campo)) ? String(x.campo) : "otro", pregunta: s(x?.pregunta, 160) }))
    .filter((x: any) => x.pregunta);
  return json({ faltan, modelo: r.m });
});
