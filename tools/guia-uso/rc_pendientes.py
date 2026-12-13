# Regenera la PARTE E de docs/GUIA_USO_PWA.md (entre <!-- RC-INICIO --> y <!-- RC-FIN -->) con las revisiones en campo pendientes.
# Fuente: docs/revisiones-campo.json (listado RC del repo). Opcional: export JSON de la tabla Supabase `revision_campo`
# (estado de campo de cada RC y dudas DC nuevas):  python3 tools/guia-uso/rc_pendientes.py [revision_campo.json]
import json, os, sys, re
from datetime import date
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GUIA = os.path.join(RAIZ, 'docs', 'GUIA_USO_PWA.md')

# Comprobaciones abiertas que no son RC (se editan aquí)
OTRAS = [
    ("Safety · potencia de E-K0 / E-K0.1", "Folios 13, 14, 18, 26 y 29-33: la potencia de los contactores sale del OCR de los planos. Cotejar en el armario E qué alimenta cada contacto (1-6 de E-K0, 1-4 y 5-6 de E-K0.1, 23-24 de E-K0)."),
    ("Safety · salidas de test de E-A9", "Las salidas UT de E-A9 no tienen recorrido cargado en la PWA: comprobar desde dónde se alimentan los antiatrapamientos y demás entradas (hilo 613 / E-X68:6 o UT del módulo)."),
    ("Alarma 024 · Contactor de seguridades 2", "Cambiada en el catálogo (antes «Desgaste de rodillos TB derecho»). Confirmar en otra Magelis que el texto es el mismo en todas las PBB."),
    ("Examen nivel 5 (N5-01 a N5-03)", "Confirmar en campo los textos exactos de las alarmas simuladas y las bornas E-X56 / H-X52 de los frenos de traslación con SAI."),
    ("Freno de cabina IT-S3 (009)", "Confirmado: un solo FC para los dos sentidos (CABIZ → P-A6 2.4, CABDE → P-A6 3.1) y otro en el túnel B (P-A6 1.4). Queda revisar el croquis de puente en otra PBB."),
    ("PBB 504 / 508 y 507", "Los recorridos de la guía y del documento Safety son de la rev. J. Revisar las bornas que cambian en el plano PBB_504 y en el esquema de la 507."),
]

def carga():
    R = json.load(open(os.path.join(RAIZ, 'docs', 'revisiones-campo.json'), encoding='utf-8'))
    db = {}
    if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1].endswith('.json') and os.path.exists(sys.argv[1]):
        for x in json.load(open(sys.argv[1], encoding='utf-8')):
            db[x['id']] = x
    out = []
    for r in R:
        x = db.get(r['id'], {})
        r = dict(r); r['estado'] = x.get('estado') or r.get('estado') or 'pendiente'
        if x.get('resultado'): r['resultado'] = x['resultado']
        out.append(r)
    for k, x in db.items():
        if k.startswith('DC-'):
            out.append({'id': k, 'fecha': (x.get('creado_en') or '')[:10], 'modulo': x.get('modulo') or '', 'borna': x.get('borna') or '',
                        'estado': x.get('estado') or 'pendiente', 'nota': x.get('nota') or x.get('titulo') or '', 'comprobar': x.get('comprobar') or '', 'resultado': x.get('resultado') or ''})
    return [r for r in out if r['estado'] != 'confirmada']

def fecha(f):
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})', f or '')
    return f'{m.group(3)}/{m.group(2)}/{m.group(1)}' if m else (f or '')

def md(L, hoy):
    t = [f'_Revisiones en campo sin confirmar a **{hoy}**: {len(L)}. Fuente: `docs/revisiones-campo.json` (botón **Campo** de la PWA). '
         'Cada una se marca **✔ Hecha** en campo con lo encontrado y el administrador la **✅ Confirma**; lo confirmado pasa al agente como «CONFIRMADO EN CAMPO»._', '',
         '## E1. Resumen', '', '| ☐ | RC | Dónde | Estado | Fecha |', '|---|---|---|---|---|']
    for r in L:
        donde = ' · '.join(x for x in [r.get('modulo', ''), r.get('borna', '')] if x)
        t.append(f"| ☐ | **{r['id']}** | {donde} | {r['estado']} | {fecha(r.get('fecha'))} |")
    t += ['', '## E2. Ficha de cada revisión', '']
    for r in L:
        donde = ' · '.join(x for x in [r.get('modulo', ''), r.get('borna', ''), ('LED ' + r['led']) if r.get('led') else ''] if x)
        t += [f'<div class="rc" markdown="1">', '', f"### {r['id']} · {donde}", '',
              f"_Abierta el {fecha(r.get('fecha'))} · estado: **{r['estado']}**_", '',
              f"**Qué pasa:** {r.get('nota', '').strip()}", '',
              f"**Qué comprobar en campo:** {r.get('comprobar', '').strip()}", '']
        if r.get('resultado'):
            t += [f"**Resultado anotado:** {r['resultado']}", '']
        t += ['☐ Hecha &nbsp; ☐ Confirmada &nbsp;· Fecha: <span class="lin c"></span> · Técnico: <span class="lin l"></span>', '',
              'Resultado en campo:', '', '<div class="esc"></div>', '', '</div>', '']
    t += ['## E3. Otras comprobaciones abiertas (no RC)', '', '| ☐ | Qué | Qué comprobar |', '|---|---|---|']
    for a, b in OTRAS:
        t.append(f'| ☐ | **{a}** | {b} |')
    return '\n'.join(t)

def aplica(texto=None):
    L = carga(); hoy = date.today().strftime('%d/%m/%Y')
    g = texto if texto is not None else open(GUIA, encoding='utf-8').read()
    a, b = '<!-- RC-INICIO -->', '<!-- RC-FIN -->'
    i, j = g.index(a) + len(a), g.index(b)
    g = g[:i] + '\n' + md(L, hoy) + '\n' + g[j:]
    return g, len(L)

if __name__ == '__main__':
    g, n = aplica()
    open(GUIA, 'w', encoding='utf-8').write(g)
    print('Parte E regenerada ·', n, 'revisiones pendientes')
