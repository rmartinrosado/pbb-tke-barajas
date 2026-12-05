// Buscador documental independiente del Agente Supervisor PBB.
// Solo lectura: no modifica kb_paginas ni objetos del bucket privado "planos".
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "Faltan secretos de Supabase" }, 500);

  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Sesión requerida" }, 401);
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: authData, error: authError } = await userClient.auth.getUser(auth.slice(7));
  if (authError || !authData?.user) return json({ error: "Sesión no válida" }, 401);

  const admin = createClient(url, service);
  const { data: profile, error: profileError } = await admin.from("perfiles")
    .select("rol").eq("id", authData.user.id).maybeSingle();
  if (profileError) return json({ error: "No se pudo validar el perfil" }, 403);
  if (!["admin", "tecnico"].includes(String(profile?.rol || "").toLowerCase()))
    return json({ error: "Acceso reservado a admin y técnico" }, 403);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON no válido" }, 400); }
  const query = String(body?.query || "").trim();
  if (query.length < 2 || query.length > 1200) return json({ error: "La consulta debe tener entre 2 y 1200 caracteres" }, 400);

  // Limitar y normalizar términos para evitar expresiones PostgREST arbitrarias.
  const terms = [...new Set((query.toLocaleLowerCase("es").match(/[a-z0-9áéíóúüñ_-]{2,}/g) || []))].slice(0, 6);
  if (!terms.length) return json({ query, results: [], note: "No se han encontrado términos de búsqueda válidos." });

  const lookups = await Promise.all(terms.map((term) =>
    admin.from("kb_paginas").select("doc,pag,txt").ilike("txt", `%${term}%`).limit(60)
  ));
  const byPage = new Map<string, { doc: string; pag: number; txt: string; score: number }>();
  for (const result of lookups) {
    if (result.error) return json({ error: "Error consultando el índice documental" }, 500);
    for (const row of result.data || []) {
      const key = `${row.doc}::${row.pag}`;
      const current = byPage.get(key) || { ...row, score: 0 };
      current.score += 1;
      byPage.set(key, current);
    }
  }
  const ranked = [...byPage.values()].sort((a, b) => b.score - a.score || a.doc.localeCompare(b.doc) || a.pag - b.pag).slice(0, 8);

  const results = await Promise.all(ranked.map(async (row) => {
    // Los nombres almacenados llevan un prefijo temporal; se exige sufijo exacto.
    const { data: objects, error: objectError } = await admin.storage.from("planos")
      .list("", { search: row.doc, limit: 100 });
    let signedUrl: string | null = null;
    let originalStatus = "no localizado en almacenamiento";
    if (!objectError && objects) {
      const matches = objects.filter((item: any) => item.name === row.doc || item.name.endsWith("_" + row.doc));
      if (matches.length === 1) {
        const { data: signed, error: signedError } = await admin.storage.from("planos")
          .createSignedUrl(matches[0].name, 300);
        if (!signedError && signed?.signedUrl) {
          signedUrl = signed.signedUrl;
          originalStatus = "enlace temporal válido durante 5 minutos";
        } else originalStatus = "error generando enlace temporal";
      } else if (matches.length > 1) originalStatus = "hay varios originales coincidentes; requiere resolver duplicidad";
    }
    const clean = String(row.txt || "").replace(/\s+/g, " ").trim();
    return {
      document: row.doc,
      page: row.pag,
      score: row.score,
      excerpt: clean.slice(0, 1800),
      original_status: originalStatus,
      original_signed_url: signedUrl,
    };
  }));

  return json({
    query,
    indexed_search: true,
    results,
    limitation: "La búsqueda solo cubre el texto presente en kb_paginas. Los PDF sin indexar y las páginas escaneadas sin OCR no aparecen todavía.",
  });
});
