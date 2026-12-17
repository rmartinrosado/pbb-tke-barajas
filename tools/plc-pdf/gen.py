import json, html
import os, subprocess
AQUI = os.path.dirname(os.path.abspath(__file__))
subprocess.check_call(['node', os.path.join(AQUI, 'datos.js')])
D = json.load(open(os.path.join(AQUI, 'datos.json')))
CAB = D['cab']; PLC = {m['id']: m for m in D['PLC']}; PL = D['pl']
E = lambda s: html.escape(str(s if s is not None else ''))

ARM = os.environ.get('PLC_ARM', 'E')
ORDER = ['E-A0', 'E-A1', 'E-A2', 'E-A3', 'E-A4', 'E-A5', 'E-A6', 'E-A7', 'E-A8', 'E-A9', 'E-A10', 'COM'] if ARM == 'E' else ['P-A0', 'P-A1', 'P-A2', 'P-A3', 'P-A4', 'P-A5', 'P-A6']
SAFE = {'E-A6', 'E-A7', 'E-A8', 'E-A9', 'E-A10'}
FACE = {'P-A0': '#f39a2b', 'P-A1': '#ec6fa8', 'P-A2': '#ec6fa8', 'P-A3': '#5cc2ec', 'P-A4': '#5cc2ec', 'P-A5': '#5cc2ec', 'P-A6': '#5cc2ec', 'COM': '#f39a2b', 'E-A0': '#f39a2b', 'E-A1': '#ec6fa8', 'E-A2': '#5cc2ec', 'E-A3': '#5cc2ec', 'E-A4': '#7fd36b', 'E-A5': '#26282c',
        'E-A6': '#f39a2b', 'E-A7': '#ec6fa8', 'E-A8': '#5cc2ec', 'E-A9': '#5cc2ec', 'E-A10': '#5cc2ec'}
TIPO = {'COM': 'E-A11 · Comunicación con el pupitre P-A0 (LED UL verde en servicio)', 'DI': 'Entradas digitales', 'DO': 'Salidas digitales', 'SDI': 'Entradas de seguridad', 'SDO': 'Salidas de seguridad',
        'AI': 'Entradas analógicas', 'PWR': 'Alimentación módulos de seguridad'}

# acciones por (módulo, borna IN)
ACC = {}
for r in PL['SOL']: ACC[(r[0], r[2])] = ('sol', '✂️ Soltar hilo de ' + r[2], r[6])
for r in PL['V24']: ACC[(r[0], r[2])] = ('v24', f'🔌 Puente {r[2]} ↔ {r[3]} (+24 V)', r[6])
for r in PL['UT']: ACC[(r[0], r[2])] = ('ut', f'🔌 Puente {r[2]} ↔ {r[3]} (UT)', r[6])
# módulos de seguridad: manda el CABLEADO rev. J (puentePlanos de la PWA), igual que los croquis de la app
for k, P in D['pp'].items():
    m, b = k.split('|')
    if P is None: continue
    if P.get('no'): ACC[(m, b)] = ('nun', '⛔ No se puentea · ' + P['no'].split(':')[0].split('.')[0], 'pwa')
    elif str(P.get('b2', '')).startswith('E-X'): ACC[(m, b)] = ('v24', f"🔌 Puente {b} ↔ {P['b2']} (+24 V · hilo 613)", 'pwa')
    else: ACC[(m, b)] = ('ut', f"🔌 Puente {b} ↔ {P['b2']} ({P.get('k2') or 'UT'})", 'pwa')

REV = json.load(open(os.path.join(AQUI, '..', '..', 'docs', 'revisiones-campo.json')))
NOTA = {}
for r in REV:
    if r.get('estado') == 'pendiente' and r.get('modulo') and r.get('led'): NOTA[(r['modulo'], r['led'])] = r

def cab(mod, code):
    for v in CAB.values():
        if v['m'] == mod and v['c'] == code: return v
    return None

def canales(mid):
    """lista de submódulos: cada uno lista de canales {led, txt, st, borna, code, hilo, folio, kind}"""
    if mid == 'E-A4':
        ch = []
        for i in range(1, 5):
            v = cab('E-A4', 'AI%02d' % i) or {}
            ch.append(dict(led='1.%d' % i, txt=v.get('d', ''), st=2, borna=v.get('b', ''), code=v.get('k', ''), hilo=v.get('h', ''), folio=v.get('f', ''), kind='AI'))
        return [ch], 'AI'
    if mid == 'COM':
        return [[dict(led='—', txt='Comunicación con el pupitre P-A0 (bus de E/S del pupitre)', st=1, borna='', code='—', hilo='', folio='', kind='PWR', nota=next((r for r in REV if r['modulo']=='COM' and r['estado']=='pendiente'), None))]], 'COM'
    if mid == 'E-A5':
        v = cab('E-A5', 'US') or {}
        return [[dict(led='PWR', txt=v.get('d', ''), st=1, borna='1.1 · 1.2 · 2.1', code='US / UM', hilo='', folio=v.get('f', ''), kind='PWR')]], 'PWR'
    M = PLC[mid]; t = M['t']; subs = []
    if t == 'PWR' and ARM == 'P':  # cabecera del pupitre P-A0: un LED por módulo
        return [[dict(led='%d.1' % (k + 1), txt=sub[0][0], st=sub[0][1], borna='', code='bus' if k == 0 else ('—' if 'Reserva' in sub[0][0] else 'US / UM' if k == 3 else 'UL'), hilo='', folio=(M.get('f') or [''])[k], kind='PWR', nota=NOTA.get((mid, '%d.1' % (k + 1))))] for k, sub in enumerate(M['m'])], 'PWR'
    nIn = nOut = 0
    for k, sub in enumerate(M['m']):
        ch = []
        for l, L in enumerate(sub):
            txt, st = L[0], L[1]
            if mid == 'E-A0':
                if k == 0: ch.append(dict(led='—', txt=txt, st=st, borna='', code='bus / CPU', hilo='', folio=52, kind='HEAD')); continue
                if k == 1: nOut += 1; code = 'DON%02d' % nOut; kind = 'DO'
                else: nIn += 1; code = 'DIN%02d' % nIn; kind = 'DI'
            else:
                n = sum(len(s) for s in M['m'][:k]) + l + 1
                code = {'DI': 'DIN%02d', 'DO': 'DON%02d', 'SDI': 'DIS%02d', 'SDO': 'DOS%02d'}[t] % n; kind = t
            v = cab(mid, code) or {}
            ch.append(dict(led='%d.%d' % (k + 1, l + 1), txt=txt, st=st, borna=v.get('b', ''), code=v.get('k', code), hilo=v.get('h', ''), folio=v.get('f', ''), kind=kind,
                           cdesc=v.get('d', '')))
            nt = NOTA.get((mid, '%d.%d' % (k + 1, l + 1)))
            if nt: ch[-1]['nota'] = nt
        subs.append(ch)
    return subs, t

def led_svg(x, y, r, st, uid):
    if st == 1:
        return f'<circle cx="{x}" cy="{y}" r="{r+3}" fill="#39ff6a" opacity=".28"/><circle cx="{x}" cy="{y}" r="{r}" fill="#3dff72" stroke="#0b6b2a" stroke-width="1"/>'
    if st == 2:
        return f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#half)" stroke="#8a6d00" stroke-width="1"/>'
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3a3f47" stroke="#111" stroke-width="1"/>'

DEFS = '''<defs><linearGradient id="half" x1="0" x2="1"><stop offset="50%" stop-color="#ffd23f"/><stop offset="50%" stop-color="#3a3f47"/></linearGradient>
<pattern id="rail" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#9aa0a6"/><rect width="4" height="8" fill="#8a9096"/></pattern></defs>'''

def slice_svg(x, y, w, mid, k, sub, scale=1.0, bornas=True):
    """un submódulo: tapa de color con LED + bornero debajo"""
    s = scale; base = '#f2cf1d' if mid in SAFE else '#4fae58'
    face = FACE[mid] if not ((mid == 'E-A0' and k == 0) or (mid == 'P-A0' and k == 3)) else '#26282c'
    fh = 92 * s; bh = 120 * s
    o = [f'<rect x="{x}" y="{y}" width="{w}" height="{fh+bh}" rx="{3*s}" fill="{base}" stroke="#1b1b1b" stroke-width="{1*s}"/>',
         f'<rect x="{x+3*s}" y="{y+4*s}" width="{w-6*s}" height="{fh-8*s}" rx="{3*s}" fill="{face}" stroke="#0005" stroke-width="{1*s}"/>']
    n = len(sub)
    if mid == 'E-A0' and k == 0:
        # CPU ILC 191 ETH 2TX: LED, selector RUN/STOP y dos puertos de red (cable al switch E-V1)
        o[1] = f'<rect x="{x+3*s}" y="{y+4*s}" width="{w-6*s}" height="{fh+bh-8*s}" rx="{3*s}" fill="#4fae58" stroke="#0005" stroke-width="{1*s}"/>'
        o.append(f'<text x="{x+w/2}" y="{y+14*s}" font-size="{6.2*s}" font-weight="900" text-anchor="middle" fill="#111">ILC 191</text><text x="{x+w/2}" y="{y+21*s}" font-size="{5.2*s}" font-weight="800" text-anchor="middle" fill="#111">ETH 2TX</text>')
        for i in range(3): o.append(led_svg(x + 9*s, y + (30 + i*9)*s, 2.8*s, 1, ''))
        o.append(f'<circle cx="{x+w/2}" cy="{y+70*s}" r="{8*s}" fill="#9aa0a6" stroke="#333" stroke-width="{.8*s}"/><text x="{x+w/2}" y="{y+84*s}" font-size="{4.6*s}" text-anchor="middle" fill="#111">RUN/STOP</text>')
        for i in range(2):
            py = y + (110 + i*44)*s
            o.append(f'<rect x="{x+w/2-11*s}" y="{py}" width="{22*s}" height="{20*s}" rx="{2*s}" fill="#222" stroke="#000"/><rect x="{x+w/2-7*s}" y="{py+4*s}" width="{14*s}" height="{10*s}" fill="#555"/><text x="{x+w/2}" y="{py+29*s}" font-size="{5*s}" text-anchor="middle" fill="#111">X{i+1} ETH</text>')
        return ''.join(o), fh + bh
    if mid == 'E-A4':
        o.append(led_svg(x + w / 2 - 5 * s, y + 18 * s, 4.2 * s, 1, ''))
        o.append(f'<text x="{x + w/2 + 3*s}" y="{y + 21.5*s}" font-size="{7*s}" font-weight="800" fill="#111">AI</text>')
        o.append(f'<text x="{x + w/2}" y="{y + 40*s}" font-size="{5.2*s}" text-anchor="middle" fill="#111">4 × 4-20 mA</text>')
        n = -1
    if mid == 'COM':
        o.append(f'<rect x="{x+w/2-8*s}" y="{y+14*s}" width="{16*s}" height="{18*s}" fill="#f39a2b" stroke="#0006"/>')
        o.append(f'<text x="{x+w/2}" y="{y+46*s}" font-size="{5.2*s}" text-anchor="middle" fill="#111">P-A0</text>')
        n = -1
    if n == -1: pass
    elif n <= 4:
        for i, c in enumerate(sub):
            ly = y + (14 + i * 18) * s
            o.append(led_svg(x + w / 2 - 6 * s, ly, 4.2 * s, c['st'], ''))
            o.append(f'<text x="{x + w/2 + 3*s}" y="{ly + 3.5*s}" font-size="{9*s}" font-weight="700" fill="#111">{i+1}</text>')
    else:
        for i, c in enumerate(sub):
            col = i // 4; row = i % 4
            lx = x + w / 2 + (-8 if col == 0 else 8) * s; ly = y + (14 + row * 18) * s
            o.append(led_svg(lx, ly, 3.8 * s, c['st'], ''))
    if bornas:
        # bornero: 2 columnas x 4 filas
        cols = sorted({c['borna'].split('.')[0] for c in sub if c.get('borna') and '.' in str(c['borna'])}, key=lambda z: int(z) if z.isdigit() else 0)[:2]
        if not cols: cols = ['', '']
        if len(cols) == 1: cols.append('')
        for ci, cn in enumerate(cols):
            cx = x + w * (0.3 if ci == 0 else 0.7)
            o.append(f'<text x="{cx}" y="{y + fh + 11*s}" font-size="{7.5*s}" font-weight="800" text-anchor="middle" fill="#111">{cn}</text>')
            for r in range(4):
                cy = y + fh + (22 + r * 24) * s
                lab = f'{cn}.{r+1}' if cn else ''
                hot = bool(lab) and any(c.get('borna') == lab for c in sub)
                o.append(f'<rect x="{cx-6*s}" y="{cy-7*s}" width="{12*s}" height="{17*s}" rx="{2*s}" fill="{"#fff8" if hot else "#0002"}" stroke="#0006" stroke-width="{.6*s}"/>')
                o.append(f'<circle cx="{cx}" cy="{cy}" r="{3.6*s}" fill="{"#c62828" if hot else "#7a7a7a"}" stroke="#000" stroke-width="{.5*s}"/>')
                o.append(f'<text x="{cx}" y="{cy + 9.5*s}" font-size="{5.6*s}" text-anchor="middle" fill="#111">{lab}</text>')
    return ''.join(o), fh + bh

# ---------- página 1: vista de conjunto ----------
def conjunto():
    W = 1530; x0 = 16; y0 = 70; sw = 30.5; gap = 3
    out = [f'<svg viewBox="0 0 {W} 520" width="100%" xmlns="http://www.w3.org/2000/svg">', DEFS,
           f'<rect x="0" y="{y0+40}" width="{W}" height="150" fill="url(#rail)" opacity=".5"/>']
    x = x0
    for mid in ORDER:
        subs, t = canales(mid)
        xs = x
        for k, sub in enumerate(subs):
            w = (54 if (mid == 'E-A0' and k == 0) else (40 if mid in ('E-A4','E-A5') else (30 if mid == 'COM' else sw)))
            sv, h = slice_svg(x, y0, w, mid, k, sub, 1.0)
            out.append(sv); x += w + 1
        # etiqueta amarilla del módulo como en la foto
        mw = x - xs
        out.append(f'<rect x="{xs+4}" y="{y0-24}" width="{min(46, mw-8)}" height="17" rx="2" fill="#ffe94a" stroke="#0006"/>'
                   f'<text x="{xs+6+min(46,mw-8)/2-2}" y="{y0-11.5}" font-size="{9 if mid=="COM" else 11}" font-weight="900" text-anchor="middle" fill="#111">{'E-A11' if mid=='COM' else mid}</text>')
        # llave inferior con tipo
        out.append(f'<path d="M{xs+2} {y0+222} v8 h{mw-4} v-8" fill="none" stroke="#9aa3ad" stroke-width="1.5"/>'
                   f'<text x="{xs+mw/2}" y="{y0+246}" font-size="10.5" font-weight="800" text-anchor="middle" fill="#e8eaed">{E(t)}</text>')
        x += gap + 4
    if ARM == 'P': out.append(f'<text x="{x0}" y="{y0+275}" font-size="11" fill="#aeb4bb">Carril DIN del pupitre (P): cabecera P-A0 (comunicación con el armario E, alimentaciones P-Q30.1 y P-X92:1 en negro) · salidas P-A1 / P-A2 (rosa) · entradas P-A3 … P-A6 (azul). LED según el estado en reposo con la PBB en servicio.</text>')
    else: out.append(f'<text x="{x0}" y="{y0+275}" font-size="11" fill="#aeb4bb">Carril DIN del armario eléctrico (E): módulos estándar en verde (E-A0 … E-A4) · alimentación de seguridades E-A5 (negro) · módulos de seguridad en amarillo (E-A6 … E-A10). LED según el estado en reposo con la PBB en servicio.</text>')
    out.append('</svg>')
    return ''.join(out)

def leyenda():
    def l(st, t): return f'<span class="lg"><svg width="22" height="22" viewBox="0 0 22 22">{DEFS}{led_svg(11,11,6,st,"")}</svg>{t}</span>'
    return f'''<div class="leg">{l(1,"LED encendido en reposo (●)")}{l(0,"LED apagado en reposo (○)")}{l(2,"Cambia con la maniobra / analógica")}
<span class="lg"><b class="tg v24">🔌 +24 V</b> puente IN ↔ +24 V (módulo verde)</span><span class="lg"><b class="tg ut">🔌 UT</b> puente IN ↔ UT (módulo amarillo)</span>
<span class="lg"><b class="tg sol">✂️</b> soltar hilo de la entrada</span><span class="lg"><b class="tg nun">—</b> no se anula / salida</span></div>'''

REGLA = '''<div class="regla"><h3>Cómo se comportan las entradas · puente o soltar hilo</h3>
<div class="rg"><div><b class="tg v24">🔌 PUENTE</b><p>La entrada está <b>encendida (●) en servicio</b> y se <b>apaga</b> cuando actúa el elemento (inductivo que deja de ver, FC que abre, límite alcanzado). Para sacar la PBB se devuelve la tensión a la entrada: <b>IN ↔ +24 V</b> en el módulo verde; en el módulo amarillo de seguridad <b>IN ↔ UT</b> si es un contacto, o <b>IN ↔ E-X68:6 (+24 V, hilo 613)</b> si es un sensor de 3 hilos (antiatrapamientos, puerta de servicio SS-B15). El portón C-S9 (E-A8 1.1) va a UT 1.2 con el hilo 377 soltado: validado en campo. Ej.: límite giro traslación izquierda H-B3 → E-A3 7.2 → 7.1.</p></div>
<div><b class="tg sol">✂️ SOLTAR HILO</b><p>La entrada está <b>apagada (○) en servicio</b> y se <b>enciende</b> cuando actúa el elemento (bloqueo de carro A/A, 90 % conector, contacto avión…). Se suelta y aísla el hilo de campo de la borna IN para quitar la señal. Ej.: bloqueo PBB carro A/A → E-A2 5.1.</p></div>
<div><b class="tg nun">⛔ NUNCA</b><p>Setas de emergencia, bypass y selectores, protecciones y potencia (disyuntores, fallo variador, freno perdido) y las seguridades con rearme propio. Las salidas (E-A1, E-A6, E-A7) no se puentean.</p></div></div>
<p class="nota">Al poner un puente en un módulo del PLC: sacar el hilo de campo de la borna cuando lo indique el croquis, aislarlo y etiquetarlo; trasladar con un compañero vigilando; al terminar, quitar el puente, reponer el hilo hasta el fondo y comprobar la Magelis sin alarma. Las bornas .2 de E-A3 no llevan hilo.</p></div>'''

def detalle(mid, sc=1.15):
    subs, t = canales(mid)
    nsub = len(subs); sw = 31.5 * sc
    W = 40 + sum((54 * sc if (mid == 'E-A0' and k == 0) else (30 * sc if mid == 'COM' else sw)) + 4 for k in range(nsub)) + 20
    svg = [f'<svg viewBox="0 0 {W} {(212+30)*sc}" width="{W}" xmlns="http://www.w3.org/2000/svg">', DEFS]
    x = 20
    for k, sub in enumerate(subs):
        w = 54 * sc if (mid == 'E-A0' and k == 0) else (30 * sc if mid == 'COM' else sw)
        sv, h = slice_svg(x, 26 * sc, w, mid, k, sub, sc)
        svg.append(sv)
        svg.append(f'<text x="{x + w/2}" y="{18*sc}" font-size="{8*sc}" font-weight="800" text-anchor="middle" fill="#e8eaed">{"cab." if (mid=="E-A0" and k==0) else "mód. "+str(k+1)}</text>')
        x += w + 4
    svg.append('</svg>')
    rows = []
    for k, sub in enumerate(subs):
        for c in sub:
            a = ACC.get((mid, c.get('borna', '')))
            if c['kind'] in ('DO', 'SDO'): act = '<span class="tg nun">salida · no se puentea</span>'
            elif c['kind'] in ('HEAD', 'PWR'): act = '<span class="tg nun">alimentación</span>'
            elif c['kind'] == 'AI': act = '<span class="tg nun">analógica · nunca puente</span>'
            elif a: act = f'<span class="tg {a[0]}">{E(a[1])}</span>' + (' <small class="rev">revisar en campo</small>' if a[2] == 'rev' else '')
            else: act = '<span class="tg nun">—</span>'
            st = {1: '<b class="on">● enc.</b>', 0: '<b class="off">○ apag.</b>', 2: '<b class="var">◐ varía</b>'}[c['st']]
            rows.append(f'<tr><td>{E(c["led"])}</td><td class="mono">{E(c.get("borna",""))}</td><td class="mono">{E(c.get("code",""))}</td><td>{E(c["txt"])}{('<div class="rvn">🔎 REVISAR EN CAMPO · ' + E(c['nota']['id']) + ('' if 'Tabla de puentes' in c['nota']['origen'] else ' · ' + E(c['nota']['nota'])) + '</div>') if c.get('nota') else ''}</td><td class="mono">{E(c.get("hilo",""))}</td><td>{st}</td><td>{act}</td><td class="mono">{E(c.get("folio",""))}</td></tr>')
    nombre = PLC[mid]['n'] if mid in PLC else ('Módulo de comunicación con el pupitre (P-A0)' if mid == 'COM' else TIPO.get(t, ''))
    return f'''<section class="mod"><div class="mh"><span class="tag">{mid}</span><div><h2>{E(nombre)}</h2><small>{E(TIPO.get(t,t))}{(" · " + E(PLC[mid].get("p",""))) if mid in PLC and PLC[mid].get("p") else ""}</small></div></div>
<div class="mb"><div class="ms">{"".join(svg)}</div><table><thead><tr><th>LED</th><th>Borna</th><th>Código</th><th>Señal</th><th>Hilo</th><th>Reposo</th><th>Actuación para sacar la PBB</th><th>Folio</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div></section>'''

CSS = '''@page{size:A3 landscape;margin:0}html,body{background:#0f1115}.pg{width:420mm;height:297mm;padding:11mm 12mm;overflow:hidden;page-break-after:always;break-after:page}
*{box-sizing:border-box}body{margin:0;background:#0f1115;color:#e8eaed;font:13px/1.35 -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hd{display:flex;align-items:center;gap:14px;border-bottom:3px solid #ff7a1a;padding:0 0 10px;margin-bottom:12px}
.hd .bar{width:6px;height:44px;border-radius:3px;background:linear-gradient(#ff3b30,#ff7a1a)}
.hd h1{margin:0;font:900 26px/1.1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:3px;background:linear-gradient(90deg,#fff 30%,#ff7a1a);-webkit-background-clip:text;color:transparent}
.hd small{display:block;color:#aeb4bb;font:600 12px ui-monospace,Menlo,monospace;letter-spacing:.6px;margin-top:4px}
.card{border-radius:14px;padding:12px 14px;margin:0 0 12px;background:linear-gradient(#171a20,#171a20) padding-box,linear-gradient(135deg,#ff7a1a,#9b3dff 55%,#1e88e5) border-box;border:1.5px solid transparent}
.leg{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12px;color:#cfd3d8}.lg{display:inline-flex;align-items:center;gap:6px}
.tg{display:inline-block;padding:0 7px;line-height:16px;border-radius:999px;font-weight:800;font-size:10.5px;white-space:nowrap}
.tg.v24{background:#1f6f3a;color:#fff}.tg.ut{background:#b58900;color:#111}.tg.sol{background:#c62828;color:#fff}.tg.nun{background:#2b2f36;color:#aeb4bb}
.regla h3{margin:0 0 8px;font:900 14px ui-monospace,Menlo,monospace;letter-spacing:1.2px;text-transform:uppercase;color:#ffb27a}
.rg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.rg p{margin:6px 0 0;color:#d6d9dd;font-size:12.5px}.nota{margin:10px 0 0;color:#aeb4bb;font-size:12px}
.mod{break-inside:avoid;page-break-inside:avoid;margin:0 0 10px;border-radius:14px;padding:12px 14px;background:linear-gradient(#171a20,#171a20) padding-box,linear-gradient(135deg,#ff7a1a,#9b3dff 55%,#1e88e5) border-box;border:1.5px solid transparent}
.mh{display:flex;align-items:center;gap:12px;margin-bottom:8px}.mh .tag{background:#ffe94a;color:#111;font:900 16px ui-monospace,Menlo,monospace;padding:4px 10px;border-radius:4px}
.mh h2{margin:0;font:900 16px ui-monospace,Menlo,monospace;letter-spacing:1.2px;text-transform:uppercase}.mh small{color:#aeb4bb}
.mb{display:flex;gap:14px;align-items:flex-start}.ms{flex:none}
table{border-collapse:collapse;width:100%;font-size:11.5px}th{text-align:left;color:#ffb27a;font:800 10.5px ui-monospace,Menlo,monospace;letter-spacing:.8px;text-transform:uppercase;border-bottom:1.5px solid #ff7a1a66;padding:4px 6px}
td{padding:2px 6px;line-height:16px;border-bottom:1px solid #ffffff14;vertical-align:top}.mono{font-family:ui-monospace,Menlo,Consolas,monospace;white-space:nowrap}
b.on,b.off,b.var{white-space:nowrap}b.on{color:#3dff72}b.off{color:#8b949e}b.var{color:#ffd23f}.rev{color:#ffb000;font-weight:700}.rvn{margin-top:2px;color:#ffb000;font-weight:800;font-size:10.5px;line-height:13px;white-space:normal}
.pb{page-break-before:always}.foot{color:#7d848c;font-size:11px;margin-top:6px}'''

SUB = 'PLC armario eléctrico E · módulos E-A0 … E-A10 (rev. J)' if ARM == 'E' else 'PLC del pupitre P · módulos P-A0 … P-A6 (rev. J)'
HD = lambda t: f'<div class="hd"><div class="bar"></div><div><h1>{t}</h1><small>TKE MAINTENANCE · Passenger Boarding Bridges · {SUB}</small></div></div>'
if ARM == 'P':
    REGLA = REGLA.replace('Ej.: límite giro traslación izquierda H-B3 → E-A3 7.2 → 7.1.', 'Ej.: límite cabina izquierda → P-A6 1.1 → 1.2.').replace('Ej.: bloqueo PBB carro A/A → E-A2 5.1.', 'Ej.: contacto avión derecho C-B51 → P-A5 1.1.').replace('Las salidas (E-A1, E-A6, E-A7) no se puentean.', 'Las salidas (P-A1, P-A2) no se puentean. Los mandos del pupitre (P-A3) no sacan la PBB: si queda pegado se cambia el mando.').replace(' Las bornas .2 de E-A3 no llevan hilo.', '')
body = ['<div class="pg">' + HD('PLC ARMARIO ELÉCTRICO · VISTA DE CONJUNTO' if ARM == 'E' else 'PLC DEL PUPITRE · VISTA DE CONJUNTO'),
        f'<div class="card">{conjunto()}{leyenda()}</div>', f'<div class="card">{REGLA}</div>',
        f'<div class="foot">Datos de la PWA PBB TKE (cableado rev. J, folios {"52–70" if ARM == "E" else "72–88"}, tabla de puentes validados). Las marcadas «revisar en campo» salen de la regla del estado en reposo sin actuación validada. Comprobar siempre en campo con el plano antes de actuar.</div></div>']
GR = [['E-A0'],['E-A1'],['E-A2','E-A3'],['E-A4','E-A5'],['E-A6','E-A7'],['E-A8','E-A9'],['E-A10','COM']] if ARM == 'E' else [['P-A0','P-A1'],['P-A2','P-A3'],['P-A4'],['P-A5'],['P-A6']]
for i,g in enumerate(GR):
    body.append('<div class="pg">' + HD('DETALLE DE MÓDULOS · ' + ' · '.join(g)) + ''.join(detalle(m, (1.7 if m in ('E-A0','E-A1') else 2.4) if len(g)==1 else (1.45 if g==['E-A4','E-A5'] else (1.3 if ARM=='P' else 1.55))) for m in g) + f'<div class="foot">Hoja {i+2} de {len(GR)+1} · LED/borna: bloque k → bornas (2k-1).x y (2k).x · el puente va siempre en el mismo módulo de la entrada.</div></div>')
open(os.path.join(AQUI, 'plc_%s.html' % ARM), 'w').write(f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>{"PLC armario eléctrico" if ARM == "E" else "PLC del pupitre"} · vista de conjunto</title><style>{CSS}</style></head><body>{"".join(body)}</body></html>')
print('ok')
