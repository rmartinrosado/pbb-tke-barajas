"""python3 tools/plc-pdf/tensiones.py → docs/Tensiones_24V_0V_senales_de_mando.pdf (+ docs/TENSIONES_24V.md)
DOCUMENTO VIVO: se genera con los datos de la PWA (cableado.js + cableado-revj.js + cableado-fix.js + borneros-st.js).
Si en campo se detecta una variación: corregir el dato en la PWA (o anotarlo en docs/revisiones-campo.json) y volver a ejecutar
este script; después subir `rev` y `V` en plano-plc.js para que la copia nueva se suba sola a Planos."""
import json, os, html, subprocess, datetime, re
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..')); DOCS = os.path.join(RAIZ, 'docs')
HL = lambda t: re.sub(r'(?<![\d,.])(189|205)(?![\d,])', lambda m: f'<span class="h{m.group(1)}">{m.group(1)}</span>', t)
E = lambda x: HL(html.escape(str(x)))   # v1155: 189 (+24 V) en rojo y 205 (0 V) en azul en todo el documento
JS = r"""global.window=global;const st=()=>({style:{},setAttribute(){},appendChild(){},addEventListener(){}});
global.document={addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},getElementById(){return null},createElement:st,head:st(),body:st(),documentElement:st()};
global.localStorage={getItem(){return null},setItem(){}};global.MutationObserver=class{observe(){}};
for(const f of ['cableado.js','cableado-revj.js','cableado-fix.js','borneros-st.js']){try{require(process.argv[1]+'/'+f)}catch(e){console.error(f,e.message)}}
process.stdout.write(JSON.stringify({C:window.CABLEADO,B:window.BOR_ST}));"""
D = json.loads(subprocess.run(['node', '-e', JS, RAIZ], capture_output=True, text=True, check=True).stdout)
C, B = D['C'], D['B']
REV = os.environ.get('REV') or datetime.datetime.now(datetime.timezone.utc).strftime('%d/%m/%Y')

# ---------- 1. fuente y distribución (folios 29, 36-40 del esquema rev. J) ----------
FUENTE = [
 ("165 BN / 166 BU", "230 Vac", "E-Q22 (2P 3 A) → E-V3", "Alimentación de la fuente desde la línea SAI (E-S0.1 → E-X66)", "29"),
 ("206 RD", "+24 VDC", "E-V3 (+24 V) → E-Q30:1", "Salida + de la FUENTE E-V3", "29"),
 ("207 WH", "0 VDC", "E-V3 (0 V) → E-Q30:3", "Salida − de la FUENTE E-V3", "29"),
 ("204 RD", "+24 VDC", "E-Q30 (2P 10 A) → E-Q30.0 (PS) cabecera armario · E-X59:1 → EP-W1·1 → P-X51:1 → P-Q30.0", "+24 V general tras E-Q30 (armario y pupitre)", "29 · 36 · 38"),
 ("205 WH", "0 VDC", "E-Q30 → E-Q30.0 · E-X59:2 → P-X51:2 → P-Q30.0 · E-X68:2 · P-X92:2 · regleteros de campo :2", "0 V COMÚN de todo el sistema 24 VDC", "29 · 40"),
 ("208 RD", "+24 VDC", "E-Q30.1 (4 A) → CPU", "+24 V CPU del PLC del armario", "36"),
 ("215 RD", "+24 VDC", "E-Q30.2 (10 A) → E-X68:4", "+24 V módulos de E/S del armario", "36"),
 ("189 RD", "+24 VDC", "E-Q30.3 (10 A) → E-X68:1 → regleteros de campo :1", "+24 V COMÚN de entradas y de todo el campo", "37 · 40 · 48"),
 ("613 RD", "+24 VDC", "E-Q30.4 (8 A) → E-X68:6 → E-A5 1.2 / 2.1 · E-X68.1:1 · E-X70:1 · SS-B15", "+24 V módulo de seguridades y sensores de seguridad", "37"),
 ("612 RD", "señal 24 V", "E-Q30.0 (PS) Alarm → E-A3 4.4", "Estado protecciones 24 VDC (alarma de los E-Q30.x)", "36 · 60"),
 ("332 RD", "+24 VDC", "P-Q30.2 (10 A) → P-X92:1", "+24 V E/S del pupitre", "38 · 40"),
 ("330 RD", "+24 VDC", "P-Q30.3 (8 A) → P-X92:3 → display CP-A1 · relé zapata P-U5", "+24 V display y zapata", "39"),
 ("635 / 638 RD", "+24 VDC", "P-Q30.1 (2 A) → CPU pupitre", "+24 V CPU del PLC del pupitre (revisar en campo)", "38"),
 ("336 RD", "+24 VDC", "P-X92.1:1 → finales de carrera de cabina (frenos CABIZ / CABDE)", "+24 V común de señales del pupitre / cabina", "87"),
 ("181 / UT", "24 V pulsado", "E-A8 / E-A9 / E-A10 salidas de test UT → cadenas de seguridad", "Señal de test del módulo safety (el polímetro marca algo menos de 24 V)", "68-70"),
]
# ---------- 2. regleteros 24 / 0 V por ubicación (borneros-st.js) ----------
def zona_b(t):
    t = t.lstrip('+')
    for p, z in (("CBTH", "CBTH · armario AO"), ("E-", "Armario eléctrico (E)"), ("P-", "Pupitre (P)"), ("C-", "Cabina (C)"), ("H-", "Elevación y traslación (H / T)"),
                 ("ET-", "Túnel exterior · extensión (ET)"), ("MT-", "Túnel medio (MT)"), ("IT-", "Rotonda · inclinación · túnel interior (IT / CO / R)"), ("SS", "Escalera de servicio (SS)")):
        if t.startswith(p): return z
    return "Otros"
ORDZ = ["Armario eléctrico (E)", "Pupitre (P)", "Cabina (C)", "Túnel exterior · extensión (ET)", "Túnel medio (MT)", "Rotonda · inclinación · túnel interior (IT / CO / R)",
        "Elevación y traslación (H / T)", "Escalera de servicio (SS)", "CBTH · armario AO", "Otros"]
REG = {}
for r in B:
    t = r[5] or ''
    if not re.search(r'24 ?V|0 ?V', t) or re.search(r'neutro|PE|400|230', t): continue
    REG.setdefault(zona_b(r[0]), []).append(r)
# ---------- 3. señales de mando por ubicación (cableado) ----------
def zona_n(v):
    for x in v['n']:
        if x['k'] in 'EFMP' and x.get('t'):
            t = x['t'].lstrip('+')
            if '(CAB' in t or t.startswith(('C-', 'LASER')): return "Cabina (C)"
            if t.startswith(('CP-', 'P-')): return "Pupitre (P)"
            if t.startswith(('H-', 'T-')): return "Elevación y traslación (H / T)"
            if t.startswith('ET-'): return "Túnel exterior · extensión (ET)"
            if t.startswith('MT-'): return "Túnel medio (MT)"
            if t.startswith(('IT-', 'CO', 'R-')): return "Rotonda · inclinación · túnel interior (IT / CO / R)"
            if t.startswith('SS'): return "Escalera de servicio (SS)"
            if t.startswith('CBTH'): return "CBTH · armario AO"
    bs = [x['t'] for x in v['n'] if x['k'] == 'B' and x.get('t')]
    for t in reversed(bs):
        z = zona_b(t)
        if z != "Armario eléctrico (E)": return z
    return "Armario eléctrico (E)"
def vias(x):
    o = []
    for w in x.get('v', []):
        if w.get('h'): o.append(f"hilo {w['h']}" + (f" {w['c']}" if w.get('c') else ''))
        elif w.get('m'): o.append(f"{w['m']}·{w.get('d','')}")
    return ', '.join(o)
SEN = {}
def clave(k):
    m, b = (k.split('|') + ['', ''])[:2]; n = lambda x: int(re.sub(r'\D', '', x) or 0); a, c = (b.split('.') + ['0'])[:2]
    return (m == 'AUX', m[:1], n(m), n(a), n(c))
for k in sorted(C, key=clave):
    v = C[k]; z = zona_n(v)
    tipo = v.get('k', '')
    pasos, elem, com = [], [], []
    hilo = ''
    for x in v['n']:
        if x['k'] == 'B' and x.get('t'):
            pasos.append(f"{x['t'].lstrip('+')}:{x.get('p','')}" + (f" ({vias(x)})" if vias(x) else ''))
            if not hilo:
                for w in x.get('v', []):
                    if w.get('h'): hilo = w['h']; break
        elif x['k'] in 'EFMP' and x.get('t'):
            ps = '-'.join(x.get('ps') or []) or x.get('p', '')
            elem.append(f"{x['t'].lstrip('+')}" + (f" {ps}" if ps else '') + (f" ({vias(x)})" if vias(x) else ''))
            if not hilo:
                for w in x.get('v', []):
                    if w.get('h'): hilo = w['h']; break
        elif x['k'] == 'C' and x.get('w'): com.append(x['w'])
    SEN.setdefault(z, []).append(dict(plc=(f"{v.get('m','')} {v.get('b','')}" if v.get('m') and v.get('m')!='AUX' else k.split('|')[1]), tipo=tipo, d=v.get('d', ''), f=v.get('f', ''), hilo=hilo, pasos=pasos, elem=elem, com=com))
nsen = sum(len(x) for x in SEN.values())
# ---------- 4. referencias del polímetro ----------
REFS = [
 ("Armario eléctrico (E)", "E-X68:2 (hilo 205)", "E-X68:1 (189) · E-X68:4 (215) · E-X68:6 (613)", "Entre E-X68:1 y E-X68:2: 24 V. Si falta, mirar E-Q30.3 y E-Q30 / E-V3."),
 ("Fuente E-V3", "borna 0 V de E-V3 (207) o E-Q30:4", "borna +24 V de E-V3 (206) · E-Q30:2 (204)", "Fuente con 24 V en vacío y en carga; si cae con carga, buscar consumo / derivación."),
 ("Pupitre (P)", "P-X92:2 (205) · P-X51:2", "P-X92:1 (332) · P-X92:3 (330) · P-X51:1 (204) · P-X92.1:1 (336)", "P-X51:1-2 = llegada desde el armario por EP-W1 · 1/2."),
 ("Cabina (C)", "C-X51:2 (205)", "C-X51:1 (189)", "Llega por EC-W1 · 1/2 desde E-X57:1-2."),
 ("Túnel exterior (ET)", "ET-X51:2 (205)", "ET-X51:1 (189)", "Llega por EET-W1 · 1/2 desde E-X54:1-2."),
 ("Elevación / traslación (H)", "H-X51:2 o H-X51:30 (205)", "H-X51:1 · H-X51:27 (189) · H-X51:3 (298, solo con flash activo)", "Llega por EH-W1 · 1/2 desde E-X55:1-2. Electroválvulas: 0 V en H-X51:24."),
 ("Rotonda · inclinación (IT)", "IT-X51:2 (campo 263 = planos 205)", "IT-X51:1 (campo 261 = planos 189) · IT-X51:12", "Manguera EIT-W1 desde E-X51: la numeración de campo difiere de la de planos (hoja de campo EIT-W1)."),
 ("CBTH · armario AO", "E-X61:21 (205) · CBTH-X61:1 (común −24 V del CBTH)", "E-X61:10 (189) · E-X61:1 (182, 24 V del CBTH)", "Ojo: el CBTH tiene su propio 24 V (182) y común (CBTH-X61:1)."),
]
# ---------- 6. dónde aparecen el 189 y el 205 (lista final) ----------
LST = {"189": {}, "205": {}}
def apunta(h, z, txt):
    if h in LST: LST[h].setdefault(z, set()).add(txt)
for r in B:
    for h in ("189", "205"):
        if re.search(r'(?<!\d)' + h + r'(?!\d)', ' '.join(str(x) for x in r[2:5])):
            apunta(h, zona_b(r[0]), f"{r[0].lstrip('+')}:{r[1]}")
for k, v in C.items():
    z = zona_n(v)
    for x in v['n']:
        hs = [w.get('h') for w in x.get('v', []) if w.get('h')]
        if x['k'] == 'C' and x.get('w'): hs.append(x['w'].split()[0])
        for h in hs:
            if h not in LST: continue
            if x['k'] == 'B' and x.get('t'): apunta(h, zona_b(x['t']), f"{x['t'].lstrip('+')}:{x.get('p','')}")
            elif x['k'] in 'EFMP' and x.get('t'): apunta(h, z, f"{x['t'].lstrip('+')}" + (f" {'-'.join(x.get('ps') or [])}" if x.get('ps') else ''))
            elif x['k'] == 'C': apunta(h, z, f"común de {v.get('m','')} {v.get('b','')} ({v.get('d','')})".strip())
def nat(t): return [int(p) if p.isdigit() else p for p in re.split(r'(\d+)', t)]
def tabla_lista(h):
    o = []
    for z in ORDZ:
        L = LST[h].get(z)
        if not L: continue
        bor = sorted([t for t in L if not t.startswith('común')], key=nat); com = sorted([t for t in L if t.startswith('común')], key=nat)
        o.append(f"<tr><td><b>{E(z)}</b><div class=o>{len(L)} punto{"" if len(L)==1 else "s"}</div></td><td class=lst>{' · '.join(E(t) for t in bor)}{('<div class=o>'+' · '.join(E(t) for t in com)+'</div>') if com else ''}</td></tr>")
    return ''.join(o)
def tabla_fuente():
    return ''.join(f"<tr><td class=m>{E(h)}</td><td class=m>{E(t)}</td><td>{E(r)}</td><td>{E(u)}</td><td class=m>{E(f)}</td></tr>" for h, t, r, u, f in FUENTE)
def tabla_reg():
    o = []
    for z in ORDZ:
        L = REG.get(z)
        if not L: continue
        o.append(f"<tr class=z><td colspan=6>{E(z)}</td></tr>")
        for r in L:
            o.append(f"<tr><td class=m>{E(r[0].lstrip('+'))}:{E(r[1])}</td><td class=m>{E(r[2])}</td><td>{E(r[3])}</td><td>{E(r[4])}</td><td class=m>{E(r[5])}</td><td class=m>{E(str(r[6] or ''))}</td></tr>")
    return ''.join(o)
def tabla_sen():
    o = []
    for z in ORDZ:
        L = SEN.get(z)
        if not L: continue
        o.append(f"<tr class=z><td colspan=6>{E(z)} · {len(L)} señales</td></tr>")
        for s in L:
            io = 'SAL' if s['tipo'].startswith('OUT') else ('SEG' if s['tipo'].endswith('S') else 'ENT')
            o.append(f"<tr><td class=m>{E(s['plc'])}<div class=o>{io} {E(s['tipo'])}</div></td><td class=m>{E(s['hilo'])}</td><td>{E(s['d'])}</td><td>{E(' → '.join(s['pasos']))}</td><td>{E(' · '.join(s['elem']))}{('<div class=o>común: '+E(', '.join(s['com']))+'</div>') if s['com'] else ''}</td><td class=m>{E(str(s['f']))}</td></tr>")
    return ''.join(o)
def tabla_refs():
    return ''.join(f"<tr><td><b>{E(a)}</b></td><td class=m>⚫ {E(b)}</td><td class=m>🔴 {E(c)}</td><td>{E(d)}</td></tr>" for a, b, c, d in REFS)
h = f"""<!DOCTYPE html><html lang=es><head><meta charset=utf-8><style>@page{{size:A4 landscape;margin:9mm}}body{{font:10.5px/1.35 -apple-system,Roboto,Arial,sans-serif;color:#111}}
h1{{font:900 17px ui-monospace,Menlo,monospace;letter-spacing:1.5px;margin:0;border-left:6px solid #ff7a1a;padding-left:10px}}h2{{font:900 13px ui-monospace,Menlo,monospace;letter-spacing:1px;margin:16px 0 4px;color:#c2410c;break-after:avoid}}
small{{color:#555}}p{{margin:4px 0}}table{{border-collapse:collapse;width:100%;margin-top:6px}}th{{background:#222;color:#fff;font:800 9.5px ui-monospace,monospace;text-align:left;padding:4px}}
td{{border-bottom:1px solid #ccc;padding:3px 4px;vertical-align:top}}.m{{font-family:ui-monospace,monospace;white-space:nowrap;font-weight:700}}.o{{color:#777;font-size:9px;margin-top:2px;font-weight:400}}
tr{{break-inside:avoid}}tr.z td{{background:#fff3e0;font:900 11px ui-monospace,monospace;color:#c2410c;padding:5px 4px;border-top:2px solid #ff7a1a}}
span.h189{{color:#fff;background:#d32f2f;border-radius:3px;padding:0 3px;font-weight:800}}span.h205{{color:#fff;background:#1565c0;border-radius:3px;padding:0 3px;font-weight:800}}.lst{{line-height:1.7}}
.vivo{{border:1.5px solid #ff7a1a;border-radius:8px;padding:6px 10px;margin:8px 0;background:#fff7ed}}.av{{color:#b91c1c;font-weight:700}}.box{{height:18px}}</style></head><body>
<h1>TENSIONES 24 VDC / 0 VDC · FUENTE · SEÑALES DE MANDO</h1>
<small>TKE MAINTENANCE · PBB Barajas T4/T4S · esquema T87911031210ES rev. J (RCS_PLANOS) y datos de la PWA · revisión {E(REV)} · {nsen} señales de PLC</small>
<div class=vivo><b>DOCUMENTO VIVO.</b> Se genera con los datos de la PWA (cableado borna a borna y regleteros). Si en campo un hilo, una borna o una tensión no coincide, anótalo al final y comunícalo: se corrige en la PWA y se vuelve a publicar esta hoja en Planos con nueva revisión.
<br><span class=av>0 V común = hilo <span class=h205>205</span> (WH) en todo el sistema. +24 V común de campo = hilo <span class=h189>189</span> (RD).</span> Resaltados en todo el documento; lista completa en el apartado 6. En las PBB 504/508 y 507 revisar con su propio esquema. Las lunetas de cabina (hilos 183 / 184) son 24 <b>Vac</b>, no DC.</div>
<h2>1 · FUENTE DE ALIMENTACIÓN E-V3 Y DISTRIBUCIÓN DE 24 VDC</h2>
<table><thead><tr><th>Hilo</th><th>Tensión</th><th>Recorrido</th><th>Uso</th><th>Folio</th></tr></thead><tbody>{tabla_fuente()}</tbody></table>
<h2>2 · +24 VDC Y 0 VDC EN LOS REGLETEROS DE CADA UBICACIÓN</h2>
<table><thead><tr><th>Regletero:borna</th><th>Llega</th><th>Sale</th><th>Función y destino</th><th>Tensión</th><th>Folio</th></tr></thead><tbody>{tabla_reg()}</tbody></table>
<h2>3 · SEÑALES DE MANDO (24 VDC) POR UBICACIÓN DE CAMPO</h2>
<p><small>Entrada (ENT): 24 V en la borna del PLC = LED encendido. Salida (SAL): el PLC da 24 V a la bobina / piloto; vuelve por 0 V (205). Seguridad (SEG): módulo safety, alimentado por su salida de test UT. Recorrido desde el PLC hacia el campo.</small></p>
<table><thead><tr><th>PLC</th><th>Hilo</th><th>Señal</th><th>Recorrido por borneros (hilo / manguera·vena)</th><th>Elemento de campo · común</th><th>Folio</th></tr></thead><tbody>{tabla_sen()}</tbody></table>
<h2>4 · REFERENCIAS PARA EL POLÍMETRO (comprobación de 24 VDC / 0 VDC)</h2>
<p>Polímetro en <b>V DC</b> (escala 200 V o autorango). <b>⚫ Punta negra (COM)</b> al 0 V de la ubicación; <b>🔴 punta roja</b> a la borna a comprobar. Valor de referencia: <b>24 V ± 5 % (22,8 – 25,2 V)</b> — <i>criterio de mantenimiento TKE Barajas (PWA), no tolerancia indicada por el fabricante en los planos</i>; por debajo de 21,6 V (−10 %) sospechar caída de tensión o mala conexión. En las salidas de test UT del safety la lectura es algo menor por los pulsos.
Señal: con el contacto cerrado / sensor detectando → 24 V; abierto → 0 V. Para localizar un corte, ir midiendo de borna en borna desde el +24 V hacia el PLC: el punto donde aparece 0 V está justo después del corte. Continuidad en Ω <b>siempre sin tensión</b>.</p>
<table><thead><tr><th>Ubicación</th><th>Punta negra (0 V)</th><th>Punta roja (+24 V)</th><th>Comprobación</th></tr></thead><tbody>{tabla_refs()}</tbody></table>
<h2>5 · VARIACIONES DETECTADAS EN CAMPO (anotar y comunicar)</h2>
<table><thead><tr><th>Fecha</th><th>PBB</th><th>Regletero:borna / hilo</th><th>Según este documento</th><th>Encontrado en campo</th><th>Técnico</th></tr></thead><tbody>{'<tr>'+'<td class=box></td>'*6+'</tr>'}{('<tr>'+'<td class=box></td>'*6+'</tr>')*7}</tbody></table>
<p><small>Ya registradas: manguera EIT-W1 (E-X51 ↔ IT-X51) con numeración de campo distinta de la de planos (261 = 189, 263 = 205…); revisiones pendientes en «Revisiones en campo · pendientes».</small></p>
<h2>6 · DÓNDE ESTÁN EL HILO <span class=h189>189</span> (+24 VDC COMÚN) Y EL HILO <span class=h205>205</span> (0 VDC COMÚN)</h2>
<p><small>Bornas, elementos de campo y comunes de señal por ubicación, según el cableado de la PWA. Útil para elegir la referencia del polímetro y para localizar un corte del común.</small></p>
<h2 style="color:#d32f2f;font-size:12px;margin-top:8px">HILO 189 · +24 VDC (E-Q30.3)</h2>
<table><thead><tr><th style="width:22%">Ubicación</th><th>Bornas / elementos</th></tr></thead><tbody>{tabla_lista("189")}</tbody></table>
<h2 style="color:#1565c0;font-size:12px">HILO 205 · 0 VDC</h2>
<table><thead><tr><th style="width:22%">Ubicación</th><th>Bornas / elementos</th></tr></thead><tbody>{tabla_lista("205")}</tbody></table>
</body></html>"""
p = os.path.join(AQUI, 'tensiones.html'); open(p, 'w').write(h)
out = os.path.join(DOCS, 'Tensiones_24V_0V_senales_de_mando.pdf')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(); pg.goto('file://' + p); pg.pdf(path=out, format='A4', landscape=True, print_background=True); b.close()
md = [f"# Tensiones 24 VDC / 0 VDC · fuente · señales de mando (rev. {REV})", "", "Documento vivo generado con `python3 tools/plc-pdf/tensiones.py`.", "",
      "## Fuente y distribución", ""] + [f"- **{a}** · {b} · {c} · {d} (folio {e})" for a, b, c, d, e in FUENTE] + ["", f"Señales de PLC: {nsen}", "", "**Referencia de medida:** 24 V ± 5 % (22,8 – 25,2 V) es un *criterio de mantenimiento TKE Barajas (PWA)*, no una tolerancia del fabricante indicada en los planos. Por debajo de 21,6 V sospechar caída de tensión o mala conexión.", ""]
open(os.path.join(DOCS, 'TENSIONES_24V.md'), 'w').write("\n".join(md))
print('tensiones ok', nsen, {z: len(v) for z, v in SEN.items()})
