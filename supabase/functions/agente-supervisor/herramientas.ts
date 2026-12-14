// Herramientas PWA PBB TKE (v1184 · v1218 camaras_rcs) · copia idéntica en agente-supervisor/herramientas.ts y consulta-sos/herramientas.ts
// (fuente: supabase/functions/_shared/pbb-herramientas.ts · tools/agente/copia-herramientas.sh).
// La IA consulta los DATOS VERIFICADOS de la PWA (tabla pbb_conocimiento: cableado borna a borna, borneros, componentes,
// alarmas, reglas y revisiones de campo; tabla ot_historico: OT cerradas) en vez de deducirlos del texto de los planos.
export type Db = { url: string; key: string };

async function rest(db: Db, path: string, body?: unknown): Promise<any> {
  const r = await fetch(`${db.url}/rest/v1/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { apikey: db.key, Authorization: `Bearer ${db.key}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${path.split("?")[0]} HTTP ${r.status}`);
  return await r.json();
}
const corta = (s: unknown, n: number) => { const t = String(s ?? ""); return t.length > n ? t.slice(0, n) + " …" : t; };
type Reg = { clave: string; tipo: string; titulo: string; contenido: string; identificadores?: string[] };

async function kb(db: Db, ids: string[], q = "", n = 12): Promise<Reg[]> {
  return (await rest(db, "rpc/buscar_conocimiento_pbb", { q, ids: ids.length ? ids : null, n })) || [];
}
async function porClave(db: Db, patron: string, n = 20): Promise<Reg[]> {
  return (await rest(db, `pbb_conocimiento?select=clave,tipo,titulo,contenido&clave=like.${encodeURIComponent(patron)}&limit=${n}`)) || [];
}
const lineas = (txt: string, rx: RegExp, max = 12) => String(txt || "").split("\n").filter((l) => rx.test(l)).slice(0, max).join("\n");
const reg = (r: Reg, n = 1600) => ({ tipo: r.tipo, titulo: r.titulo, contenido: corta(r.contenido, n) });
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------- herramientas ----------
export async function trazarHilo(db: Db, hilo: string) {
  const h = String(hilo || "").replace(/\D/g, "");
  if (!h) return { error: "número de hilo no válido" };
  const rs = await kb(db, ["H:" + h], "", 16);
  const bors: Reg[] = await rest(db, `pbb_conocimiento?select=clave,tipo,titulo,contenido,identificadores&tipo=eq.bornero&contenido=ilike.*${encodeURIComponent("hilo " + h)}*&limit=8`).catch(() => []);
  for (const b of bors || []) if (!rs.some((r) => r.clave === b.clave)) rs.push(b);
  const rx = new RegExp(`\\bhilo ${h}\\b|\\b${h} (RD|BU|BN|BK|WH|GY|GN|YE|OG|VT|PK)\\b|·${h}\\b`);
  const out = rs.filter((r) => (r.identificadores || []).includes("H:" + h) || rx.test(r.contenido)).map((r) =>
    r.tipo === "bornero" ? { tipo: r.tipo, titulo: r.titulo, contenido: lineas(r.contenido, rx) } : reg(r, 1400));
  return { hilo: h, registros: out.slice(0, 12), nota: out.length ? "Recorridos de la PWA (cableado verificado). Distingue el hilo de los comunes 189 (+24 V) y 205 (0 V)." : "Sin registros de ese hilo en la PWA." };
}
export async function consultarBorna(db: Db, modulo: string, borna: string) {
  const m = String(modulo || "").toUpperCase().replace(/^\+/, "").trim(), b = String(borna || "").trim();
  if (!m || !b) return { error: "módulo y borna obligatorios" };
  const sen = await porClave(db, `senal:${m}|${b}|*`, 6);
  const bor = await porClave(db, `bornero:${m}`, 1);
  const rx = new RegExp(`^${esc(m)}:${esc(b)}\\b`);
  const lin = bor[0] ? lineas(bor[0].contenido, rx, 6) : "";
  const res: any[] = sen.map((r) => reg(r, 1400));
  if (lin) res.push({ tipo: "bornero", titulo: bor[0].titulo, contenido: lin });
  const delMod = await kb(db, [m], "", 40);
  if (!res.length) { const rp = new RegExp(`${esc(m)}:${esc(b)}(?![\\d.])`); for (const r of delMod) if (r.tipo === "senal" && rp.test(r.contenido)) res.push(reg(r, 1200)); }
  const rev = delMod.filter((r) => r.tipo === "revision" && r.contenido.includes(b)).map((r) => reg(r, 600));
  return { modulo: m, borna: b, registros: [...res, ...rev], nota: res.length ? "" : "La PWA no tiene esa borna: no la des por confirmada." };
}
export async function buscarComponente(db: Db, codigo: string) {
  const c = String(codigo || "").toUpperCase().replace(/^\+/, "").trim();
  if (!c) return { error: "código obligatorio" };
  const rs = await kb(db, [c], c, 16);
  const comp = rs.filter((r) => r.tipo === "componente" && (r.identificadores || [])[0] === c).map((r) => reg(r, 1500));
  const otros = rs.filter((r) => r.tipo !== "componente" && (r.identificadores || []).includes(c)).slice(0, 8).map((r) => reg(r, 900));
  const existe = comp.length > 0 || rs.some((r) => ["senal", "bornero"].includes(r.tipo) && (r.identificadores || []).includes(c));
  return { codigo: c, existe, componente: comp, relacionados: otros,
    nota: existe ? "" : `${c} no figura en el catálogo ni en el cableado de la PWA: no lo des por existente (lee las reglas relacionadas, si las hay).` };
}
export async function consultarAlarma(db: Db, codigo: string) {
  const c = String(codigo || "").replace(/\D/g, "").padStart(3, "0").slice(-3);
  const rs = await kb(db, ["AL:" + c], "", 8);
  return { alarma: c, registros: rs.filter((r) => (r.identificadores || []).includes("AL:" + c)).map((r) => reg(r, 1400)) };
}
export async function historialPbb(db: Db, posicion: string, limite = 8) {
  const p = String(posicion || "").replace(/\D/g, "");
  if (!p) return { error: "posición no válida" };
  const n = Math.max(1, Math.min(20, Number(limite) || 8));
  const h = await rest(db, `ot_historico?select=orden,fecha,tipo,datos&pos=eq.${p}&order=fecha.desc.nullslast&limit=${n}`).catch(() => []);
  const a = await rest(db, `incidencias?select=datos&datos->>pos=eq.${p}&limit=10`).catch(() => []);
  const fila = (d: any) => ({ orden: d.orden, fecha: d.fecha, tipo: d.tipo, estado: d.estado, desc: corta(d.desc, 200), actuacion: corta(d.act || d.def || d.com, 300), alarmas: d.alCod || d.alMag || undefined });
  return { posicion: p, abiertas: (a || []).map((x: any) => x.datos).filter((d: any) => d && d.estado !== "cerrada").map(fila),
    cerradas: (h || []).map((x: any) => fila({ ...x.datos, orden: x.orden, fecha: x.fecha, tipo: x.tipo })),
    nota: "Historial para contexto: cada OT nueva es un caso independiente; úsalo solo para detectar reincidencias." };
}
export async function buscarConocimiento(db: Db, texto: string) {
  const t = String(texto || "");
  const rs = await kb(db, idsDeTexto(t).ids, fts(t), 10);
  return { registros: rs.map((r) => reg(r, 1200)) };
}

// v1203: puentes provisionales VALIDADOS de la PWA (lista del botón «Puentes») para sacar la PBB a zona segura
const nrm = (t: string) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export async function puentesProvisionales(db: Db, texto: string) {
  const all: Reg[] = await rest(db, "pbb_conocimiento?select=clave,tipo,titulo,contenido,identificadores&tipo=eq.puente&limit=200").catch(() => []);
  const nunca = all.find((r) => r.clave === "puente:NUNCA");
  const q = nrm(texto), ids = idsDeTexto(String(texto || "")).ids;
  // v1204: sinónimos de campo → palabra de la lista de puentes (retracción = FC de extensión ET-S1, etc.)
  const SIN: [RegExp, string][] = [[/retrac|recog.*tunel|tunel.*recog/, "extension"], [/telescop/, "extension"], [/porton|portal/, "porton"], [/radar|\bala\b/, "ala"],
    [/rueda|traslac/, "traslacion"], [/atrapa/, "antiatrapamiento"], [/(bumper|borde|banda)s?( de)? (la )?(traslac|rueda|carro)|bordes? de ruedas/, "bandas"], [/(bumper|borde|banda)s?( de)? (la )?(traslac|rueda|carro)|bordes? de ruedas/, "ruedas"], [/giro de cabina|cabina/, "cabina"], [/tunel b\b|freno.*tunel/, "tunel"]];
  // v1209: palabras genéricas (de la pregunta o de los títulos «Puente validado · …») que NO identifican el elemento activado
  const STOPW = new Set(["para", "sacar", "saca", "sacame", "puente", "puentes", "provisional", "provisionales", "pbb", "pasarela", "como", "los", "las", "del", "que", "con",
    "final", "finales", "carrera", "activado", "activada", "activo", "pisado", "tengo", "esta", "este", "dame", "ahora", "fc", "ya", "por", "una", "uno", "hay", "the",
    "validado", "validados", "valida", "pwa", "analiza", "abierta", "recien", "informacion", "introducida", "sos", "posicion", "alarma", "alarmas", "componente", "componentes",
    "sintoma", "sintomas", "campo", "causas", "posibles", "ordenadas", "primera", "comprobacion", "concreta", "instrumento", "puntos", "medida", "condicion", "maquina", "valor",
    "esperado", "elemento", "hay", "primero", "fallo", "aviso", "seleccionada", "actuacion", "observaciones", "descripcion", "estado", "tipo", "pas", "rcs", "magelis", "grupo"]);
  // v1252: palabras de lugar o lado (interior, túnel, derecha…) no identifican el elemento por sí solas: «cámara interior» no es el antiatrapamiento del túnel interior
  const GEN = new Set(["interior", "exterior", "tunel", "medio", "izquierda", "izquierdo", "derecha", "derecho", "superior", "inferior", "lateral", "delantera", "trasera", "frontal"]);
  for (const w of ["camara", "camaras", "imagen", "video", "videowall", "bien", "ver", "mal", "funciona", "ronda", "luz", "luces"]) STOPW.add(w);
  // v1269: «seguridad / seguridades / línea / contactor» son genéricas: la 011 «Línea de seguridades activada (Seguridad activada)» o
  // «Contactor de seguridades 2 activado» NO es el «Freno de seguridad túnel B» (IT-S3, 016) ni ningún otro FC de seguridad concreto
  for (const w of ["seguridad", "seguridades", "linea", "lineas", "contactor", "contactores", "rearme", "rearmar", "setas", "seta", "emergencia"]) STOPW.add(w);
  const pal = [...new Set([...(q.match(/[a-z0-9ñ.]{3,}/g) || []).filter((w) => !STOPW.has(w)), ...SIN.filter(([rx]) => rx.test(q)).map(([, w]) => w)])];
  // v1209: solo cuenta el NOMBRE DEL ELEMENTO (3.ª parte del título), nunca el texto común de condiciones ni «Puente validado»
  const elem = (r: Reg) => nrm(String(r.titulo || "").split(" · ").slice(2).join(" · "));
  // v1257: el TIPO de elemento del puente (bumper, zapata, inductivo, antiatrapamiento, bandas, láser) tiene que salir en la OT o en la pregunta,
  // o su componente / hilo: «brazo autonivelador» en una OT de autonivelación NO es el bumper del brazo (C-B27 / C-B28) si no hay alarma de bumper
  const TIPO: [RegExp, RegExp][] = [[/^bumper/, /bumper|borde|banda|choque|parachoque/], [/^zapata/, /zapata/], [/^inductivo/, /inductivo|puerta de servicio/],
    [/^antiatrapa/, /atrapa/], [/^bandas/, /banda|borde|bumper/], [/^laser/, /laser|radar|\bala\b/],
    // v1280: límites / FC de inclinación solo si la OT habla de inclinación o de no subir / no bajar
    [/inclinac/, /inclinac|\bno (sube|baja)\b|\bsubir\b|\bbajar\b/]];
  // v1280: «límite superior / inferior de ALTURA» (111…) es la medida analógica C-B14 de la autonivelación: nunca un puente de inclinación
  const ALTURA = /limite\s+(superior|inferior|maximo|minimo)?\s*(de\s+)?altura/.test(q) && !/inclinac/.test(q);
  const tipoOK = (r: Reg) => { const ti = elem(r); if (ALTURA && /inclinac/.test(ti)) return false; const t = TIPO.find(([a]) => a.test(ti)); if (!t) return true;
    return t[1].test(q) || (r.identificadores || []).some((i) => ids.includes(i) && !/^[A-Z]{1,2}-A\d+$/.test(i)); };
  const sc = (r: Reg) => { const ti = elem(r); if (!tipoOK(r)) return 0;
    return (r.identificadores || []).filter((i) => ids.includes(i) && !/^[A-Z]-A\d+$/.test(i)).length * 3 + pal.filter((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.]/g, "\\.")}`).test(ti))
      .reduce((t, w) => t + (GEN.has(w) ? 0.5 : 2), 0); };
  // v1281: con un límite de ALTURA (medida analógica, «No se puentea») no hay ningún puente: ni de inclinación ni de brazo ni de otro elemento
  if (ALTURA) return { puentes: [], croquis: [], nunca: nunca ? corta(nunca.contenido, 1600) : "",
    nota: "Límite de altura (111 / 112 …): es el límite programado de la medida analógica de altura (ultrasonido C-B14 → E-A4 1.1) en la autonivelación. NO se puentea y no hay puente provisional: pasar a MANUAL, mover en sentido contrario y revisar la medida de altura." };
  // v1281: los puentes «SIN validar» (REVISAR EN CAMPO) solo salen si el técnico los pide expresamente; nunca en el análisis automático
  const pideSinValidar = /sin validar|no validad|revisar en campo|todos los puentes/.test(q);
  const L0 = all.filter((r) => r.clave !== "puente:NUNCA" && (pideSinValidar || !/sin validar/i.test(r.titulo || ""))).map((r) => ({ r, s: sc(r) })).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s);
  const top = L0[0]?.s || 0;
  const L = L0.filter((x) => x.s >= top - 1).slice(0, 4);
  const croquis = L.filter((x) => x.s >= top && /VALIDADO EN LA PWA/.test(x.r.contenido)).map((x) => {
    try { const j = JSON.parse((x.r.contenido.match(/CROQUIS: (\{.*\})\s*$/) || [])[1] || "null"); if (!j?.puente) return null;
      const comp = (x.r.titulo.match(/\b([A-Z]{1,2}-[A-Z]{1,2}\d+(?:\.\d)?)\b/g) || []).find((c) => c !== j.puente.modulo);
      return { borna: `${j.puente.modulo} ${j.puente.de}`, puente: j.puente, ...(comp ? { comp } : {}) }; } catch { return null; } }).filter(Boolean);
  return { puentes: L.map((x) => ({ titulo: x.r.titulo, contenido: x.r.contenido })), croquis, nunca: nunca ? corta(nunca.contenido, 1600) : "",
    nota: L.length ? "Da EXACTAMENTE estos puentes de la PWA (uno por elemento activado) con sus condiciones y una línea [CROQUIS] por cada uno (campo croquis); los «REVISAR EN CAMPO» no están validados." : "No hay puente validado en la PWA para eso: no inventes uno; indica la actuación de reparación." };
}

// v1218: GUÍA DE CAMPO · Cámaras RCS y red de la PBB (lo mismo que la caja «📹 Cámaras RCS» de la guía de campo de la OT).
// IP por posición en la tabla camaras_ip; ubicación, switch y cable del ESQUEMA GENERAL rev. J (folios 25, 93-95).
const CAMARAS: [string, string, string, string, string][] = [
  ["ET-P2", "Túnel exterior · ruedas (Cámara Ruedas Delantera PBB)", "Exterior, bajo el túnel exterior: carro de ruedas y traslación", "X4", "EET-W12"],
  ["ET-P3", "Interior ronda / rotonda (Cámara Interior Ronda, 360°)", "Interior, techo de la rotonda / inicio del túnel exterior", "X7", "EET-W20"],
  ["IT-P2", "Interior túnel A (Cámara Interior Túnel Int.)", "Interior, techo del túnel A", "X6", "EIT-W20"],
  ["BR", "Bajo ronda (Cámara Bajo Ronda)", "Exterior, bajo la rotonda (solo en la tabla de direcciones TKE)", "—", "—"],
  ["C-P4", "Frontal bajo luneta · operador (Cámara Frontal Cabina)", "Cabina interior, bajo la luneta, sobre el pupitre", "X5", "EC-W22"],
  ["C-P3", "Cabina frontal superior · suelo basculante (Cámara Cabina Superior)", "Cabina exterior, frontal superior: suelo basculante y puerta del avión", "X3", "EC-W23"],
  ["C-P1", "Cabina superior derecha · brazo autonivelador (Cámara Cabina Derecha)", "Cabina exterior, esquina superior derecha", "X1", "EC-W24"],
  ["C-P5", "Cabina inferior izquierda · zapata (Cámara Cabina Inf. Izq.)", "Cabina exterior, esquina inferior izquierda", "X2", "EC-W21"],
  ["SS-P1", "Escalera de servicio · motores avión (Cámara Escalera)", "Exterior, escalera de servicio (solo algunas posiciones)", "X8", "ESS-W21"],
];
const EQUIPOS_RED: Record<string, string> = { PLC: "PLC E-A0 (armario E)", HMI: "HMI · Magelis CP-A1 del pupitre", ENC: "Encoder de la rotonda", SW: "Switch PoE E-V1 (MikroTik CRS112)", ANT: "PLC anticolisión" };
export async function camarasRcs(db: Db, posicion: string, camara = "") {
  const p = String(posicion || "").replace(/\D/g, "");
  if (!p) return { error: "posición no válida (p. ej. 520)" };
  const filas: any[] = await rest(db, `camaras_ip?select=cam,ip&pos=eq.${p}`).catch(() => []);
  const ip: Record<string, string> = {}; for (const f of filas || []) if (f?.cam && f?.ip) ip[String(f.cam)] = String(f.ip).trim();
  const q = nrm(camara);
  const cams = CAMARAS.filter(([id]) => ip[id] || !["SS-P1", "BR"].includes(id)).map(([id, nombre, ubic, puerto, cable]) => ({
    camara: id, nombre, ubicacion: ubic, switch: puerto === "—" ? "—" : `E-V1 puerto ${puerto} PoE`, cable,
    ip: ip[id] || "no cargada", web: ip[id] ? `http://${ip[id]}` : "", ping: ip[id] ? `ping -n 4 ${ip[id]}` : "" }))
    .filter((c) => !q || nrm(c.camara + " " + c.nombre + " " + c.ubicacion).includes(q) || q.split(/\s+/).some((w) => w.length > 3 && nrm(c.nombre + " " + c.ubicacion).includes(w)));
  const red = Object.entries(EQUIPOS_RED).filter(([k]) => ip[k]).map(([k, n]) => ({ equipo: n, ip: ip[k], web: `http://${ip[k]}` }));
  return { posicion: p, fuente: "Guía de campo de la PWA · 📹 Cámaras RCS (tabla de direcciones TKE + ESQUEMA GENERAL rev. J folios 25, 93-95)",
    camaras: cams, otros_equipos: red,
    nota: Object.keys(ip).length ? "La dirección web de cada cámara es http://<IP>; se abre solo desde la red del aeropuerto (red de las PBB). Si no responde: ping; «tiempo de espera agotado» → PoE del puerto en E-V1, cable de la cámara y alimentación E-Q18 / E-Q14 + E-K14 (sistema de vídeo)."
      : `La PBB ${p} no tiene direcciones IP cargadas en la PWA (la tabla de direcciones TKE importada es la de T4S): dilo así y que el administrador las cargue en la guía de campo.` };
}

// ---------- declaraciones para Gemini (function calling) ----------
export const DECLARACIONES = [
  { name: "trazar_hilo", description: "Recorrido verificado borna a borna de un hilo/cable/conductor del proyecto (cableado de la PWA): módulo PLC, bornas, borneros, mangueras y elemento de campo.", parameters: { type: "OBJECT", properties: { hilo: { type: "STRING", description: "Número de hilo, p. ej. 274" } }, required: ["hilo"] } },
  { name: "consultar_borna", description: "Qué hay en una borna concreta de un módulo PLC (E-A2 7.1) o de un bornero (E-X51 29): señal, hilo, recorrido y revisiones de campo pendientes.", parameters: { type: "OBJECT", properties: { modulo: { type: "STRING", description: "Módulo o bornero, p. ej. E-A2 o E-X51" }, borna: { type: "STRING", description: "Borna, p. ej. 7.1 o 29" } }, required: ["modulo", "borna"] } },
  { name: "buscar_componente", description: "Ficha de un componente por su código (C-S15, ET-B9, E-K0…): si existe en el proyecto, función, datos técnicos y señales/reglas donde interviene.", parameters: { type: "OBJECT", properties: { codigo: { type: "STRING" } }, required: ["codigo"] } },
  { name: "consultar_alarma", description: "Texto, grupo y actuación de una alarma, advertencia o evento de la Magelis/RCS por su número de 3 cifras.", parameters: { type: "OBJECT", properties: { codigo: { type: "STRING", description: "p. ej. 009" } }, required: ["codigo"] } },
  { name: "historial_pbb", description: "OT abiertas y últimas OT cerradas de una posición PBB (para detectar reincidencias).", parameters: { type: "OBJECT", properties: { posicion: { type: "STRING", description: "p. ej. 524" }, limite: { type: "NUMBER" } }, required: ["posicion"] } },
  { name: "puentes_provisionales", description: "Puentes provisionales VALIDADOS en la PWA para sacar la PBB a zona segura con un elemento activado (frenos = finales de carrera, FC de seguridad, límites, bumpers, antiatrapamientos, portón, láser de ala…): módulo, borna IN, borna de puente o soltar hilo, condiciones; y la lista de lo que NUNCA se puentea.", parameters: { type: "OBJECT", properties: { texto: { type: "STRING", description: "Elemento, alarma o síntoma, p. ej. «FC extensión», «freno cabina 009», «límite giro derecha»" } }, required: ["texto"] } },
  { name: "camaras_rcs", description: "GUÍA DE CAMPO de la OT · Cámaras RCS y red de una PBB: por cada cámara (ET-P2, ET-P3, IT-P2, C-P1, C-P3, C-P4, C-P5, SS-P1, BR) su ubicación, dirección IP, dirección web http://IP, puerto del switch E-V1 y cable; y la IP del PLC, Magelis, encoder, switch y anticolisión. Úsala siempre que pregunten por cámaras, vídeo, IP, dirección web, red, ping o switch.", parameters: { type: "OBJECT", properties: { posicion: { type: "STRING", description: "PBB, p. ej. 520" }, camara: { type: "STRING", description: "Opcional: cámara o zona, p. ej. «cabina», «ruedas», «C-P4»" } }, required: ["posicion"] } },
  { name: "buscar_conocimiento", description: "Búsqueda libre en la fuente verificada de la PWA (reglas, procedimientos validados en campo, señales, componentes).", parameters: { type: "OBJECT", properties: { texto: { type: "STRING" } }, required: ["texto"] } },
];
export async function ejecuta(db: Db, nombre: string, a: any): Promise<any> {
  try {
    switch (nombre) {
      case "trazar_hilo": return await trazarHilo(db, a?.hilo);
      case "consultar_borna": return await consultarBorna(db, a?.modulo, a?.borna);
      case "buscar_componente": return await buscarComponente(db, a?.codigo);
      case "consultar_alarma": return await consultarAlarma(db, a?.codigo);
      case "historial_pbb": return await historialPbb(db, a?.posicion, a?.limite);
      case "buscar_conocimiento": return await buscarConocimiento(db, a?.texto);
      case "puentes_provisionales": return await puentesProvisionales(db, a?.texto);
      case "camaras_rcs": return await camarasRcs(db, a?.posicion, a?.camara);
    }
    return { error: "herramienta desconocida" };
  } catch (e) { return { error: String((e as Error)?.message || e) }; }
}

// ---------- detección en texto libre (para la consulta SOS, que va en streaming sin function calling) ----------
const RX_ID = /\+?\b([A-Z]{1,4}\d?(?:\.\d)?-[A-Z]{1,4}\d+(?:\.\d+)?)\b/g;
export function idsDeTexto(t: string) {
  const up = String(t || "").toUpperCase();
  const codigos = [...new Set([...up.matchAll(RX_ID)].map((m) => m[1]))].slice(0, 12);
  const hilos = [...new Set([...up.matchAll(/\b(?:HILO|CABLE|CONDUCTOR)S?\s+(?:N[ºO.]*\s*)?(\d{2,4})\b/g)].map((m) => m[1]))].slice(0, 6);
  const bornas = [...up.matchAll(/\b([A-Z]{1,3}\d?-[A-Z]\d+(?:\.\d)?)(?:\s*(?:BORNA\s*|:\s*)(\d{1,2}(?:\.\d)?)|\s+(\d\.\d))\b/g)].map((m) => ({ modulo: m[1], borna: m[2] || m[3] })).slice(0, 6);
  const alarmas = [...new Set([...up.matchAll(/(?:ALARMA|ADVERTENCIA|AVISO|EVENTO|\bAL)\s*(?:N[ºO.]*\s*)?(\d{3})\b/g), ...up.matchAll(/(?:^|\n|·|\|)\s*(\d{3})\s+[A-ZÁÉÍÓÚ]{3,}/g)]
    .map((m) => m[1]).filter((n) => +n > 0 && +n < 400))].slice(0, 6);
  const pos = [...new Set([...up.matchAll(/\b(?:PBB|POSICI[ÓO]N|PASARELA)\s*:?\s*(5\d\d)\b/g)].map((m) => m[1]))].slice(0, 2);
  const ids = [...codigos, ...hilos.map((h) => "H:" + h), ...alarmas.map((a) => "AL:" + a)];
  return { codigos, hilos, bornas, alarmas, pos, ids };
}
const STOP = new Set(["para", "como", "donde", "cuando", "desde", "hasta", "sobre", "esta", "este", "tiene", "pero", "porque", "pasarela", "averia", "avería", "fallo", "problema", "favor", "ahora", "solo", "todo"]);
function fts(t: string) { return [...new Set((String(t).toLowerCase().match(/[a-záéíóúüñ]{4,}/g) || []).filter((w) => !STOP.has(w)))].slice(0, 12).join(" OR "); }

// Bloque «DATOS VERIFICADOS DE LA PWA» con todo lo que se detecta en el texto (hilos, bornas, códigos, alarmas, PBB).
export async function datosVerificados(db: Db, texto: string, max = 12000): Promise<{ bloque: string; usados: string[] }> {
  const d = idsDeTexto(texto); const partes: string[] = []; const usados: string[] = [];
  const add = (t: string, o: unknown) => { const s = JSON.stringify(o); if (s.length > 40) { partes.push(`## ${t}\n${s}`); usados.push(t); } };
  try {
    for (const h of d.hilos) add(`trazar_hilo(${h})`, await trazarHilo(db, h));
    for (const b of d.bornas) add(`consultar_borna(${b.modulo} ${b.borna})`, await consultarBorna(db, b.modulo, b.borna));
    for (const a of d.alarmas) add(`consultar_alarma(${a})`, await consultarAlarma(db, a));
    for (const c of d.codigos.slice(0, 6)) { const r = await buscarComponente(db, c); add(`buscar_componente(${c})`, { ...r, relacionados: (r as any).relacionados?.slice(0, 3) }); }
    for (const p of d.pos) add(`historial_pbb(${p})`, await historialPbb(db, p, 6));
  } catch (e) { console.warn("datosVerificados", e); }
  let bloque = partes.join("\n\n");
  if (bloque.length > max) bloque = bloque.slice(0, max) + "\n…";
  return { bloque, usados };
}
