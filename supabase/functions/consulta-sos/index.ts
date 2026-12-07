import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { datosVerificados } from "./herramientas.ts";

// v1184: DATOS VERIFICADOS DE LA PWA (hilos, bornas, componentes, alarmas, historial de la PBB) consultados en el servidor y
// añadidos a la consulta con prioridad sobre el texto extraído de los planos.
// v351 (v362: tiempos máximos por modelo y sin datos; v364: modo croquis; v373: gemini-3.8-flash, sin 2.5-flash retirado; v377: croquis estricto; v379: Claude primero y Gemini de reserva si Claude falla o agota su uso; v403: procedimiento FC de seguridad validado en campo; v617: posiciones del selector CP-S16; v760: clave IA propia del usuario) · Consulta IA del SOS (actuación directa) en segundo plano.
// La PWA manda el texto de la consulta (posición, alarma, observaciones) y el CONTEXTO ya preparado en el móvil:
// guía de campo, comprobaciones por sistema, primera actuación, casos parecidos y las páginas de los planos
// (texto extraído del bucket «planos», tabla kb_paginas) que mejor encajan con lo detectado.
// La respuesta se devuelve EN STREAMING como texto plano (Markdown) para que la PWA pinte la barra de progreso real
// y, al terminar, genere el PDF A4. Cabecera «x-motor»: modelo que ha respondido.
// Claves: ANTHROPIC_API_KEY (Claude, preferente) o GEMINI_API_KEY (reserva), como secreto o en el Vault (clave_lector).
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Access-Control-Expose-Headers": "x-motor",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-region, prefer, accept, accept-language, content-language",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const SISTEMA = `Eres el técnico experto de TK Elevator (TKE) en las pasarelas de embarque PBB del Aeropuerto Adolfo Suárez Madrid-Barajas (T4/T4S, sistema APRON DRIVE RCS).
Respondes SIEMPRE en castellano, con instrucciones de campo de nivel profesional, para un técnico que está delante de la pasarela con el polímetro.

Reglas:
- Basa la respuesta en la DOCUMENTACIÓN que se adjunta (guía de campo, comprobaciones por sistema, estado de LEDs del PLC, páginas de los planos eléctricos/hidráulicos y casos anteriores). Cita siempre la referencia: folio, borne, hilo, módulo PLC, entrada/salida y LED.
- Plano de cotejo: ESQUEMA GENERAL rev. J (T87911031210) en todas las posiciones salvo 504/508 (T87911031260) y 507 (T87911031230). En el texto de los planos, cada «=== Pág. N ===» lleva dentro «FOLIO x / y»: cita el FOLIO.
- El texto de los planos viene de una extracción automática del PDF (EPLAN) y puede salir desordenado: deduce las conexiones por las referencias cruzadas (p. ej. «23.36:C +H-H3» = folio 23, columna 36, fila C) y di cuándo algo es una deducción.
- Si algo no se puede confirmar con la documentación, dilo claramente y pide el dato o la medida que falta. No inventes referencias.
- Valores de medida: indica magnitud (VDC, VAC, Ω, mA, bar), puntos exactos de medida y valor esperado. Si el valor es estándar del sector y no viene en los planos, dilo.
- Seguridad: nunca propongas dejar puenteadas setas, finales de carrera de seguridad, bordes, bumpers ni zapata salvo los puentes provisionales que ya recoge la guía, con autorización del Responsable de Turno.
- Selector del pupitre CP-S16, 4 posiciones de izquierda a derecha: REMOTO (izquierda del todo) · 0 = PBB apagada, alimentación de mando sin tensión · 1 = LOCAL / MANUAL (en las OT «selector en ON», «modo ON» o «PBB activada») · 2 = AUTO (autonivelación). Entradas del módulo de seguridad E-A10 (folio 70): DIS05 «Modo auto» (5.1/5.2, hilos 684/685, contactos 1-2) · DIS06 «Modo manual» (6.1/6.2, hilos 686/687, contactos 3-4) · DIS07 «Modo local/remoto» (7.1/7.2, hilos 688/689, contactos 5-6). Úsalo para interpretar el aviso: «selector en ON» es posición 1 LOCAL/MANUAL (entrada DIS06); «en AUTO», autonivelación (DIS05); «en REMOTO», izquierda del todo (DIS07).
- Final de carrera de SEGURIDAD pisado (alarmas «Límite FC …», «Línea de seguridades activada», «Contactor de seguridades 1/2»): en «Primera actuación en campo» da SIEMPRE este procedimiento validado en campo (PBB 546, 11/11/2026), en este orden: 1) puente provisional indicado en el módulo del PLC (entrada safety del FC); 2) accionar el bypass CP-S33 ANTES de encender la PBB en LOCAL; 3) encender en LOCAL y, con el bypass + sentido contrario al FC pisado (p. ej. FC de retracción → mover en EXTENSIÓN), liberar el final de carrera; 4) quitar el puente, bypass a normal, comprobar LED y alarmas, y buscar la causa de la sobrecarrera.
- No generes ni registres órdenes de trabajo (OT).
- DATOS VERIFICADOS DE LA PWA (bloque propio, si viene): cableado borna a borna, borneros, componentes, alarmas y revisiones confirmados por TKE Barajas. Tienen PRIORIDAD sobre el texto extraído de los planos: úsalos para bornas, hilos y recorridos y cítalos como «PWA». Si un componente figura como «no existe en la PWA», no lo uses (p. ej. C-S4 no existe; FC de capota C-S15/C-S16). Las revisiones «PENDIENTE» no están confirmadas. El historial de la PBB solo sirve para detectar reincidencias.

Formato (Markdown sencillo, se convierte a un PDF A4):
- Título con «# ».
- Apartados con «## »: «Primera actuación en campo», «Diagnóstico paso a paso», «Reparación propuesta», «Comprobación final» y, si procede, «Datos que faltan».
- Pasos numerados «1. » breves. Dentro de cada paso del diagnóstico usa líneas «- Elemento:», «- Medida:», «- Correcto →», «- Incorrecto →».
- Puedes usar tablas «| a | b |» cortas (máx. 4 columnas) y **negrita** para referencias clave. Sin emojis.`;

async function deVault(n: string): Promise<string> {
  try {
    const u = Deno.env.get("SUPABASE_URL"), k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!u || !k) return "";
    const r = await conTiempo(`${u}/rest/v1/rpc/clave_lector`, { method: "POST", headers: { apikey: k, Authorization: `Bearer ${k}`, "Content-Type": "application/json" }, body: JSON.stringify({ n }) }, 8000);
    if (!r.ok) return "";
    const v = await r.json();
    return typeof v === "string" ? v : "";
  } catch { return ""; }
}

// v362: fetch con tiempo máximo hasta recibir las cabeceras (si el modelo no contesta, se pasa al siguiente en vez de colgar 150 s)
async function conTiempo(url: string, init: RequestInit, ms: number): Promise<Response> {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, { ...init, signal: ac.signal }); }
  catch (e) { if ((e as Error).name === "AbortError") return new Response(JSON.stringify({ error: { message: `sin respuesta en ${Math.round(ms / 1000)} s` } }), { status: 504 }); throw e; }
  finally { clearTimeout(t); }
}

// Lee un stream SSE y llama a onData con cada «data: …» ya parseado
async function sse(body: ReadableStream<Uint8Array>, onData: (d: any) => void) {
  const rd = body.getReader(), dec = new TextDecoder();
  let buf = "";
  for (;;) {
    let tm: number | undefined;
    const { done, value } = await Promise.race([rd.read(), new Promise<never>((_, rej) => { tm = setTimeout(() => rej(new Error("el modelo dejó de responder (45 s sin datos)")), 45000); })]).finally(() => clearTimeout(tm));
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let k;
    while ((k = buf.indexOf("\n")) >= 0) {
      const l = buf.slice(0, k).trim(); buf = buf.slice(k + 1);
      if (!l.startsWith("data:")) continue;
      const p = l.slice(5).trim();
      if (!p || p === "[DONE]") continue;
      try { onData(JSON.parse(p)); } catch { /* línea incompleta */ }
    }
  }
}

async function claude(key: string, usuario: string): Promise<{ r: Response; modelo: string }> {
  const modelo = Deno.env.get("ANTHROPIC_MODEL_SOS") || Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5";
  const r = await conTiempo("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: modelo, max_tokens: 7000, stream: true, system: SISTEMA, messages: [{ role: "user", content: usuario }] }),
  }, 60000);
  return { r, modelo };
}

async function gemini(key: string, usuario: string): Promise<{ r: Response; modelo: string }> {
  const lista = [Deno.env.get("GEMINI_MODEL"), "gemini-3.8-flash", "gemini-flash-latest", "gemini-3-flash-preview"].filter(Boolean) as string[];
  let ult: Response | null = null, mod = "";
  for (const m of [...new Set(lista)]) {
    const cfg: Record<string, unknown> = { temperature: 0.2, maxOutputTokens: 8192 };
    if (/gemini-3/.test(m)) cfg.thinkingConfig = { thinkingLevel: "low" };
    else if (/2\.5-flash/.test(m)) cfg.thinkingConfig = { thinkingBudget: 1024 };
    const r = await conTiempo(`https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse`, {
      method: "POST", headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SISTEMA }] }, contents: [{ role: "user", parts: [{ text: usuario }] }], generationConfig: cfg }),
    }, 30000);
    if (r.ok) return { r, modelo: m };
    ult = r; mod = m;
    console.log("consulta-sos: gemini", m, r.status);
    if (![400, 404, 429, 500, 503, 504].includes(r.status)) break;
  }
  return { r: ult!, modelo: mod };
}

// v364 · modo «croquis»: a partir de la resolución devuelve en JSON la cadena de conexión ORIGEN → DESTINO
// del elemento a inspeccionar, para dibujar el croquis por bloques al final del PDF A4.
const SIST_CROQUIS = `Eres ingeniero eléctrico de TK Elevator (TKE) en las pasarelas PBB de Madrid-Barajas.
A partir de la RESOLUCIÓN de una avería, devuelve SOLO un objeto JSON (sin texto alrededor) con el croquis de conexión por bloques del elemento a inspeccionar, desde el ORIGEN (fuente / PLC / armario) hasta el DESTINO (elemento de campo), pasando por relés, borneros de interconexión, mangueras, cajas y conectores.
Usa EXCLUSIVAMENTE referencias que aparezcan en la resolución (rótulos de equipos, borneros, bornas, hilos, mangueras, folios). No inventes; si falta un dato deja el campo vacío.
Incluye SOLO los elementos que forman el circuito eléctrico que se inspecciona (los que intervienen en las medidas y el elemento averiado). NO incluyas elementos que la resolución cita como comprobados correctos, descartados, o que solo se usan para maniobrar (bypass, selectores, setas, pulsadores de movimiento).
La «desc» de cada nodo es la función que le da la resolución (bumper, potenciómetro, inductivo, relé…); no supongas funciones (no pongas «final de carrera» si la resolución no lo dice).
Si con la resolución no puedes trazar con seguridad la cadena (al menos 2 elementos conectados y 1 medida), devuelve {"nodos":[],"cables":[],"medidas":[]}: es preferible no dar croquis a inventarlo.
Esquema:
{"titulo":"Semáforo R-H1 · alimentación y señales","elemento":"R-H1","tension":"24 VDC","plano":"ESQUEMA GENERAL rev. J",
 "nodos":[{"id":"N1","tipo":"fuente|plc|rele|bornero|conector|caja|motor|lampara|sensor|pulsador|valvula|equipo","ref":"P-A2","desc":"Módulo salidas PLC pupitre","folio":"79","bornas":[{"n":"5.1","hilo":"","senal":"Rojo"}]}],
 "cables":[{"de":"N1","a":"N2","ref":"EP-W4","tipo":"12x1,5","hilos":["332","205"]}],
 "medidas":[{"id":"M1","nodo":"N2","magnitud":"VDC","roja":"P-X92.1:23","negra":"P-X92.1:14 (0 V, hilo 205)","esperado":"+24 VDC con la salida activa","si_no":"Revisar cableado P-A2 → P-X92.1"}]}
Reglas: nodos en orden de la cadena (máx. 8), máx. 8 bornas por nodo (las relevantes), un cable entre cada par de nodos consecutivos, medidas (máx. 6) en el orden de la resolución; en «roja» y «negra» usa el formato «BORNERO:BORNA» cuando haya borna para poder dibujar la punta en ella. Textos breves, en castellano.`;

function sacaJSON(t: string): unknown {
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("sin JSON");
  return JSON.parse(t.slice(a, b + 1));
}

async function croquis(ka: string, kg: string, texto: string, info: string): Promise<{ c: unknown; modelo: string }> {
  const usuario = `POSICIÓN: ${info}\n\nRESOLUCIÓN:\n\n${texto}`;
  let err = "";
  if (ka) {
    try {
      const modelo = Deno.env.get("ANTHROPIC_MODEL_SOS") || Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5";
      const r = await conTiempo("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": ka, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: modelo, max_tokens: 4000, system: SIST_CROQUIS, messages: [{ role: "user", content: usuario }] }) }, 90000);
      const j = await r.json().catch(() => ({}));
      if (r.ok) return { c: sacaJSON((j.content || []).map((p: { text?: string }) => p.text || "").join("")), modelo };
      err = j?.error?.message || `Claude ${r.status}`; console.log("consulta-sos croquis: claude", r.status, err.slice(0, 160));
    } catch (e) { err = String((e as Error).message || e); console.log("consulta-sos croquis: claude error", err.slice(0, 160)); }
  }
  if (!kg) throw new Error(err || "sin clave de Gemini");
  const lista = [Deno.env.get("GEMINI_MODEL"), "gemini-3.8-flash", "gemini-flash-latest", "gemini-3-flash-preview"].filter(Boolean) as string[];
  for (const m of [...new Set(lista)]) {
    const cfg: Record<string, unknown> = { temperature: 0.1, maxOutputTokens: 6000, responseMimeType: "application/json" };
    if (/gemini-3/.test(m)) cfg.thinkingConfig = { thinkingLevel: "low" };
    else if (/2\.5-flash/.test(m)) cfg.thinkingConfig = { thinkingBudget: 512 };
    const r = await conTiempo(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "x-goog-api-key": kg, "content-type": "application/json" },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SIST_CROQUIS }] }, contents: [{ role: "user", parts: [{ text: usuario }] }], generationConfig: cfg }) }, 30000);
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      const t = (j.candidates?.[0]?.content?.parts || []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text || "").join("");
      try { return { c: sacaJSON(t), modelo: m }; } catch (e) { err = String((e as Error).message); continue; }
    }
    err = j?.error?.message || `Gemini ${r.status}`;
    console.log("consulta-sos croquis: gemini", m, r.status);
  }
  throw new Error(err || "sin respuesta");
}

// v760: clave IA PROPIA del usuario (Vault «ia_<proveedor>_<uid>», se guarda desde la PWA en «Mi clave IA»).
// Si el usuario tiene la suya, el consumo va a SU cuenta; si no, se usa la clave central.
function uidDe(req: Request): string {
  try {
    const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").split(".")[1] || "";
    const b = t.replace(/-/g, "+").replace(/_/g, "/"), p = JSON.parse(atob(b + "===".slice((b.length + 3) % 4)));
    return p.role === "authenticated" && typeof p.sub === "string" ? p.sub : "";
  } catch { return ""; }
}
async function propia(req: Request, p: string): Promise<string> {
  const id = uidDe(req); if (!id) return "";
  try {
    const u = Deno.env.get("SUPABASE_URL"), k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"); if (!u || !k) return "";
    const r = await fetch(`${u}/rest/v1/rpc/ia_clave_usuario`, { method: "POST", headers: { apikey: k, Authorization: `Bearer ${k}`, "Content-Type": "application/json" }, body: JSON.stringify({ u: id, p }) });
    if (!r.ok) return "";
    const v = await r.json(); return typeof v === "string" ? v : "";
  } catch { return ""; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    const h = req.headers.get("access-control-request-headers");
    return new Response("ok", { headers: h ? { ...cors, "Access-Control-Allow-Headers": h } : cors });
  }
  let pregunta = "", contexto = "", modo = "", motor = "";
  try { const b = await req.json(); pregunta = String(b.pregunta || ""); contexto = String(b.contexto || ""); modo = String(b.modo || ""); motor = String(b.motor || ""); } catch { /* */ }
  if (!pregunta.trim()) return json({ error: "sin_pregunta" }, 400);
  if (contexto.length > 400_000) contexto = contexto.slice(0, 400_000);
  let verificados = "";
  if (modo !== "croquis") {
    try {
      const u = Deno.env.get("SUPABASE_URL"), k = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (u && k) { const t0 = Date.now(); const v = await datosVerificados({ url: u, key: k }, pregunta, 14000); verificados = v.bloque; console.log(`consulta-sos: datos PWA ${v.usados.join(", ") || "ninguno"} · ${Date.now() - t0} ms`); }
    } catch (e) { console.log("consulta-sos: datos PWA error", String((e as Error).message || e).slice(0, 160)); }
  }
  const usuario = `DOCUMENTACIÓN DEL PROYECTO PBB TKE (seleccionada para esta consulta):\n\n${contexto}\n\n` +
    (verificados ? `==============================\nDATOS VERIFICADOS DE LA PWA (prioritarios sobre el texto de los planos):\n\n${verificados}\n\n` : "") +
    `==============================\nCONSULTA DEL TÉCNICO:\n\n${pregunta}`;

  let ka = (await propia(req, "anthropic")) || Deno.env.get("ANTHROPIC_API_KEY") || await deVault("ANTHROPIC_API_KEY");
  let kg = (await propia(req, "gemini")) || Deno.env.get("GEMINI_API_KEY") || await deVault("GEMINI_API_KEY");
  if (motor === "gemini") ka = ""; else if (motor === "claude") kg = ""; /* v522: motor elegido en la PWA (Gemini gratis primero; Claude solo aceptando el coste) */
  if (!ka && !kg) return json({ error: "sin_clave", mensaje: "Falta ANTHROPIC_API_KEY (o GEMINI_API_KEY de reserva) en los secretos de Supabase" }, 503);

  if (modo === "croquis") {
    try { const t0 = Date.now(); const { c, modelo } = await croquis(ka, kg, pregunta.slice(0, 30000), contexto.slice(0, 200)); console.log(`consulta-sos: croquis ${modelo} · ${Math.round((Date.now() - t0) / 1000)} s`); return json({ croquis: c, modelo }); }
    catch (e) { return json({ error: "croquis", mensaje: String((e as Error).message || e) }, 502); }
  }

  const ini = Date.now();
  /* v379: primero Claude; si falla (sin crédito, límite de uso, caído…) se pasa a Gemini */
  let up: { r: Response; modelo: string } | null = null, esClaude = false, errClaude = "";
  if (ka) {
    try { const c = await claude(ka, usuario); if (c.r.ok && c.r.body) { up = c; esClaude = true; } else { const d = await c.r.json().catch(() => ({})); errClaude = d?.error?.message || `Claude ${c.r.status}`; console.log("consulta-sos: claude", c.r.status, errClaude.slice(0, 160)); } }
    catch (e) { errClaude = String((e as Error).message || e); console.log("consulta-sos: claude error", errClaude.slice(0, 160)); }
  }
  if (!up) {
    if (!kg) return json({ error: "api", mensaje: errClaude || "sin clave de Gemini" }, 502);
    try { up = await gemini(kg, usuario); }
    catch (e) { return json({ error: "api", mensaje: String((e as Error).message || e), claude: errClaude }, 502); }
    if (!up.r.ok || !up.r.body) {
      const d = await up.r.json().catch(() => ({}));
      return json({ error: "api", mensaje: d?.error?.message || up.r.statusText || "sin respuesta del modelo", claude: errClaude, sinCupo: up.r.status === 429 }, 502);
    }
  }
  const U = up!;
  console.log(`consulta-sos: ${U.modelo} · contexto ${Math.round(contexto.length / 1024)} KB`);
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(c) {
      let n = 0;
      try {
        await sse(U.r.body!, (d) => {
          let t = "";
          if (esClaude) { if (d.type === "content_block_delta" && d.delta?.type === "text_delta") t = d.delta.text || ""; else if (d.type === "error") t = `\n\n[ERROR DEL MODELO: ${d.error?.message || "desconocido"}]`; }
          else t = (d.candidates?.[0]?.content?.parts || []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text || "").join("");
          if (t) { n += t.length; c.enqueue(enc.encode(t)); }
        });
      } catch (e) { c.enqueue(enc.encode(`\n\n[CORTE DE LA CONSULTA: ${String((e as Error).message || e)}]`)); }
      console.log(`consulta-sos: fin ${n} caracteres · ${Math.round((Date.now() - ini) / 1000)} s`);
      c.close();
    },
  });
  return new Response(stream, { headers: { ...cors, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "x-motor": esClaude ? `Claude - ${up!.modelo}` : `Gemini (reserva) - ${up!.modelo}` } });
});
