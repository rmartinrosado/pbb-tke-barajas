// agente-datos (v1235, 08/12/2026): revisión RÁPIDA de los datos de una OT antes de «Aceptar y analizar».
// La PWA envía lo que hay en la OT y en la Actuación (SOS) y el agente responde qué falta, en 1-3 preguntas cortas de campo.
// No guarda nada ni abre hilo: es solo un aviso. Solo admin y técnico.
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

  const modelos = ["gemini-3.5-flash-lite", ...String(Deno.env.get("GEMINI_RESPALDO") || "gemini-3.5-flash,gemini-2.5-flash").split(",").map((x) => x.trim()).filter(Boolean)];
  let ultimo = "";
  for (const m of modelos) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: "user", parts: [{ text: texto }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 600, responseMimeType: "application/json" } }),
      });
      const j = await r.json().catch(() => ({}));
      const t = j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("").trim() || "";
      if (!r.ok || !t) { ultimo = j?.error?.message || `HTTP ${r.status}`; continue; }
      let o: any = {};
      try { o = JSON.parse(t.replace(/^```(?:json)?|```$/g, "")); } catch { ultimo = "respuesta no válida"; continue; }
      const faltan = (Array.isArray(o?.faltan) ? o.faltan : []).slice(0, 3)
        .map((x: any) => ({ campo: ["alarma", "foto", "sintoma"].includes(String(x?.campo)) ? String(x.campo) : "otro", pregunta: s(x?.pregunta, 160) }))
        .filter((x: any) => x.pregunta);
      return json({ faltan, modelo: m });
    } catch (e) { ultimo = String((e as Error)?.message || e); }
  }
  return json({ error: "El agente no ha podido revisar los datos", detail: ultimo }, 502);
});
