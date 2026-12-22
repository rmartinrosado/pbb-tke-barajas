import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

// Revisa cada minuto (pg_cron «push-preventivos») el programa de mantenimientos y, 5 minutos antes del INICIO
// y 5 minutos antes del FINAL de cada preventivo de las posiciones de T4S, envía una notificación push a todos
// los móviles suscritos (los mismos de los avisos de llegada). De momento SOLO T4S.
// Reutiliza la infraestructura existente: claves VAPID en public.push_config, suscripciones en public.push_subs,
// avisos ya enviados en public.push_avisos (clave «prev-<id>-ini» / «prev-<id>-fin», una sola vez cada uno).
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...cors, "Content-Type": "application/json" } });

const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
function partes(ms: number) { const p: Record<string, number> = {}; for (const x of fmt.formatToParts(new Date(ms))) if (x.type !== "literal") p[x.type] = +x.value; return p; }
function madridAUtc(y: number, mo: number, d: number, h: number, mi: number) {
  const obj = Date.UTC(y, mo - 1, d, h, mi);
  let g = obj;
  for (let k = 0; k < 2; k++) { const p = partes(g); g = g - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - obj); }
  return g;
}
const iso = (p: Record<string, number>) => `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;

// Terminal de una posición (igual que termMant del cliente): T+dígito → T123; 3x → T4; el resto → T4S.
function esT4S(pos: unknown) {
  const P = String(pos ?? "").toUpperCase().trim();
  const a = P.split(/[\/\s-]+/)[0];
  if (/^T\d/.test(a)) return false; // T123
  if (/^3\d/.test(a)) return false; // T4
  return true;                      // T4S (por defecto)
}

async function config() {
  const { data } = await sb.from("push_config").select("clave,valor");
  const c: Record<string, string> = {}; for (const r of data || []) c[r.clave] = r.valor;
  webpush.setVapidDetails(c.vapid_subject, c.vapid_public, c.vapid_private);
}
async function enviar(subs: any[], payload: unknown) {
  let ok = 0; const errores: string[] = []; const cuerpo = JSON.stringify(payload);
  for (const s of subs) {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, cuerpo, { TTL: 600, urgency: "high" }); ok++; }
    catch (e: any) {
      errores.push(`${e?.statusCode ?? "?"} ${String(e?.body || e?.message || e).slice(0, 160)}`);
      if (e && (e.statusCode === 404 || e.statusCode === 410)) await sb.from("push_subs").delete().eq("endpoint", s.endpoint);
    }
  }
  if (errores.length) console.log("push errores", errores);
  return { ok, errores };
}

const TIPO: Record<string, string> = { M: "Mensual", S: "Semestral", C: "Correctivo" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  await config();
  let body: any = {}; try { body = await req.json(); } catch (_) { /* sin cuerpo */ }

  // Prueba: solo al móvil que la pide (debe estar ya suscrito). Usa el preventivo T4S de hoy como ejemplo real.
  if (body.prueba && body.endpoint) {
    const { data } = await sb.from("push_subs").select("*").eq("endpoint", body.endpoint);
    const hoyP = iso(partes(Date.now()));
    const { data: mp } = await sb.from("mantenimientos").select("pos,tipo,hora_ini,hora_fin").eq("fecha", hoyP).neq("estado", "cancelado");
    const ej = (mp || []).find((m: any) => esT4S(m.pos));
    let title = "🔧 Prueba · Preventivo T4S", cuerpo = "Así llegará el aviso 5 min antes del inicio y del final de los preventivos de T4S.";
    if (ej) {
      const tp = TIPO[ej.tipo] || ej.tipo;
      const hi = String(ej.hora_ini || "").slice(0, 5), hf = String(ej.hora_fin || "").slice(0, 5);
      title = `🔧 Prueba · Preventivo T4S · PBB ${ej.pos} (${ej.tipo})`;
      cuerpo = `PBB ${ej.pos}${hi ? " · Inicio " + hi : ""}${hf ? " · Termina " + hf : ""} · ${tp}`;
    }
    const r = await enviar(data || [], { title, body: cuerpo, tag: "prev-prueba" });
    return json({ enviados: r.ok, errores: r.errores, ejemplo: ej ? ej.pos : null });
  }

  const ahora = Date.now();
  const hoy = iso(partes(ahora));
  const man = iso(partes(ahora + 86400e3)); // también mañana, por si un aviso cae de madrugada

  const { data: mant } = await sb.from("mantenimientos").select("id,fecha,pos,tipo,hora_ini,hora_fin,estado,ref").in("fecha", [hoy, man]).neq("estado", "cancelado");

  type Due = { clave: string; pos: string; tipo: string; fase: "ini" | "fin"; hora: string; hini: string; hfin: string; ref: string };
  const due: Due[] = [];
  for (const m of mant || []) {
    if (!esT4S(m.pos)) continue;
    const hini = String(m.hora_ini || "").slice(0, 5);
    const hfin = String(m.hora_fin || "").slice(0, 5);
    for (const fase of ["ini", "fin"] as const) {
      const hora: string = fase === "ini" ? m.hora_ini : m.hora_fin;
      if (!hora || !/^\d{1,2}:\d{2}/.test(String(hora))) continue;
      const [y, mo, d] = String(m.fecha).split("-").map(Number);
      const [hh, mi] = String(hora).slice(0, 5).split(":").map(Number);
      const evento = madridAUtc(y, mo, d, hh, mi);
      const alerta = evento - 5 * 60e3;          // 5 min antes del inicio/fin
      const rest = alerta - ahora;
      if (rest <= 75e3 && rest > -90e3) due.push({ clave: `prev-${m.id}-${fase}`, pos: String(m.pos), tipo: m.tipo, fase, hora: String(hora).slice(0, 5), hini, hfin, ref: m.ref || "" });
    }
  }
  if (!due.length) return json({ pendientes: 0 });

  const { data: hechos } = await sb.from("push_avisos").select("inc_id").in("inc_id", due.map((d) => d.clave));
  const ya = new Set((hechos || []).map((h: any) => h.inc_id));
  const { data: subs } = await sb.from("push_subs").select("*");
  const res: unknown[] = [];
  for (const d of due) {
    if (ya.has(d.clave)) continue;
    const { error } = await sb.from("push_avisos").insert({ inc_id: d.clave, destinos: (subs || []).length });
    if (error) continue; // otra ejecución ya lo envió
    const tip = TIPO[d.tipo] || d.tipo;
    const r = await enviar(subs || [], {
      title: `🔧 Preventivo T4S · PBB ${d.pos} (${d.tipo})`,
      body: d.fase === "ini"
        ? `PBB ${d.pos} · Empieza en 5 min (${d.hini})${d.hfin ? " · Termina " + d.hfin : ""} · ${tip}${d.ref ? " · " + d.ref : ""}`
        : `PBB ${d.pos} · Termina en 5 min (${d.hfin || d.hora}) · ${tip}`,
      tag: d.clave, id: d.clave,
    });
    res.push({ clave: d.clave, enviados: r.ok, errores: r.errores.length });
  }
  return json({ avisos: res });
});
