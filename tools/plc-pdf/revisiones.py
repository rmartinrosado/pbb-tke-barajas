"""python3 tools/plc-pdf/revisiones.py → docs/REVISIONES_CAMPO.md y docs/Revisiones_en_campo_pendientes.pdf desde docs/revisiones-campo.json"""
import json, os, html
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); DOCS = os.path.join(AQUI, '..', '..', 'docs')
R = json.load(open(os.path.join(DOCS, 'revisiones-campo.json'))); E = html.escape
pend = [r for r in R if r['estado'] == 'pendiente']; hech = [r for r in R if r['estado'] != 'pendiente']
md = ["# Revisiones en campo · PWA PBB TKE", "", f"Pendientes: {len(pend)} · Hechas: {len(hech)}", ""]
for r in pend + hech:
    md.append(f"## {r['id']} · {r['modulo']}{' · LED '+r['led'] if r['led'] else ''}{' · borna '+r['borna'] if r['borna'] else ''} · {r['estado'].upper()}")
    md += [f"- Origen: {r['origen']} ({r['fecha']})", f"- Qué pasa: {r['nota']}", f"- Qué comprobar: {r['comprobar']}"] + ([f"- Resultado: {r['resultado']}"] if r.get('resultado') else []) + [""]
open(os.path.join(DOCS, 'REVISIONES_CAMPO.md'), 'w').write("\n".join(md))
fila = lambda r: f"<tr><td class=m>{E(r['id'])}</td><td class=m>{E(r['modulo'])}</td><td class=m>{E(r['led'])}</td><td class=m>{E(r['borna'])}</td><td>{E(r['nota'])}<div class=o>{E(r['origen'])} · {E(r['fecha'])}</div></td><td>{E(r['comprobar'])}</td><td class=c><span class=box></span></td><td class=res>{E(r.get('resultado',''))}</td></tr>"
h = f"""<!DOCTYPE html><html lang=es><head><meta charset=utf-8><style>@page{{size:A4 landscape;margin:10mm}}body{{font:11px/1.35 -apple-system,Roboto,Arial,sans-serif;color:#111}}
h1{{font:900 18px ui-monospace,Menlo,monospace;letter-spacing:2px;margin:0;border-left:6px solid #ff7a1a;padding-left:10px}}small{{color:#555}}
table{{border-collapse:collapse;width:100%;margin-top:10px}}th{{background:#222;color:#fff;font:800 10px ui-monospace,monospace;text-align:left;padding:5px}}td{{border-bottom:1px solid #ccc;padding:5px;vertical-align:top}}
.m{{font-family:ui-monospace,monospace;white-space:nowrap;font-weight:700}}.o{{color:#777;font-size:9.5px;margin-top:3px}}.box{{display:inline-block;width:14px;height:14px;border:1.5px solid #111}}.res{{min-width:130px}}tr{{break-inside:avoid}}</style></head><body>
<h1>REVISIONES EN CAMPO · PENDIENTES ({len(pend)})</h1><small>TKE MAINTENANCE · PBB Barajas · dudas entre planos (PLC_RCS, esquema rev. J) y actuaciones sin validar. Marcar ✓ y anotar el resultado.</small>
<table><thead><tr><th>Nº</th><th>Módulo</th><th>LED</th><th>Borna</th><th>Qué pasa</th><th>Qué comprobar en campo</th><th>✓</th><th>Resultado</th></tr></thead><tbody>{''.join(fila(r) for r in pend)}</tbody></table></body></html>"""
p = os.path.join(AQUI, 'rev.html'); open(p, 'w').write(h)
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(); pg.goto('file://' + p); pg.pdf(path=os.path.join(DOCS, 'Revisiones_en_campo_pendientes.pdf'), format='A4', landscape=True, print_background=True); b.close()
print('revisiones ok', len(pend))
