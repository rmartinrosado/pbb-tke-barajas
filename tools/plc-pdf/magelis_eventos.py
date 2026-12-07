#!/usr/bin/env python3
"""Documento vivo «Advertencias HMI Magelis» (eventos que no están en el manual RCS).
Fuente única: magelis-eventos.js (MAG_EV). Genera docs/Advertencias_HMI_Magelis.pdf y docs/ADVERTENCIAS_HMI_MAGELIS.md.
Uso: python3 tools/plc-pdf/magelis_eventos.py"""
import json, os, html, subprocess, datetime, base64
from playwright.sync_api import sync_playwright

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
js = ("global.window=global;global.RCS_AL=[];require(process.argv[1]+'/magelis-eventos.js');"
      "console.log(JSON.stringify(window.MAG_EV))")
EV = json.loads(subprocess.check_output(['node', '-e', js, R]).decode())
hoy = datetime.datetime.now().strftime('%d/%m/%Y %H:%M')
E = html.escape
fotos = []
for e in EV:
    f = e.get('foto')
    if f and f not in [x[0] for x in fotos] and os.path.exists(os.path.join(R, 'docs/img', f)):
        fotos.append((f, base64.b64encode(open(os.path.join(R, 'docs/img', f), 'rb').read()).decode(), [x['c'] for x in EV if x.get('foto') == f or (f == 'magelis_eventos_2026-12-07.jpg' and x['c'] in ('289', '290', '300', '309'))]))

filas = ''.join(f"""<tr><td class=c>{E(e['c'])}</td><td><b>{E(e['t'])}</b></td><td>{E(e['sig'])}</td>
<td>{E(e['acc'])}</td><td>{E(e['campo'])}</td></tr>""" for e in EV)
H = f"""<!doctype html><html><head><meta charset=utf-8><style>
body{{font:11px/1.4 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1d1d1f;margin:0}}
.h{{background:linear-gradient(110deg,#7a12b5,#f0700a);color:#fff;padding:14px 18px}}.h h1{{margin:0;font-size:20px}}.h div{{opacity:.9}}
.w{{padding:12px 18px}}table{{width:100%;border-collapse:collapse;margin:8px 0}}th{{background:#2b2b33;color:#fff;text-align:left;padding:6px}}
td{{border-bottom:1px solid #ddd;padding:6px;vertical-align:top}}td.c{{font:700 15px monospace;color:#b26a00;width:42px}}
.ok{{background:#e8f5e9;border-left:4px solid #2e7d32;padding:8px 10px;margin:8px 0}}.nota{{background:#fff4e5;border-left:4px solid #f0a33a;padding:8px 10px;margin:8px 0}}
img{{max-width:62%;border:1px solid #ccc;border-radius:6px}}h2{{font-size:14px;margin:14px 0 4px}}
</style></head><body><div class=h><h1>Advertencias HMI Magelis · eventos fuera del manual RCS</h1>
<div>TKE MAINTENANCE · PBB TKE Barajas · documento vivo · actualizado {hoy}</div></div><div class=w>
<div class=ok><b>Estado comprobado en campo:</b> con los eventos 289, 290, 300 y 309 en la Magelis la PBB se encontraba <b>operativa, en modo remoto y conectada al avión. Estado OK.</b>
La tabla de ALARMAS estaba vacía (0). El 307 «Máquina off remoto» es la PBB apagada desde el remoto (estado de operación, no avería).</div>
<div class=nota>Estos códigos no figuran en el manual de operación MAX Automate RCS (F8-690.0312-51), que salta del 288 al 294 y del 294 al 337 (el 307/308 «Máquina off / ON» solo figura como regla de la PWA).
<b>No son averías:</b> no se abre OT por ellos. Si la PBB falla, se analizan las <b>ALARMAS</b> (tabla superior de la Magelis), no los eventos.</div>
<h2>Eventos registrados</h2><table><tr><th>Cód.</th><th>Texto en la Magelis</th><th>Significado</th><th>Acción</th><th>Visto en campo</th></tr>{filas}</table>
<h2>Cómo ampliar este documento</h2><div>Al ver en la Magelis un evento o advertencia que no está en el manual: foto de la pantalla + estado real de la PBB
(operativa o no, local/remoto, conectada o no). Se añade en <code>magelis-eventos.js</code> y se regenera este PDF.</div>
{''.join(f'<h2>Foto de referencia · eventos {", ".join(c)}</h2><img src="data:image/jpeg;base64,{b}">' for _, b, c in fotos)}
</div></body></html>"""
tmp = '/tmp/magelis_eventos.html'; open(tmp, 'w').write(H)
out = os.path.join(R, 'docs/Advertencias_HMI_Magelis.pdf')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(); pg.goto('file://' + tmp); pg.pdf(path=out, format='A4', print_background=True); b.close()
md = [f"# Advertencias HMI Magelis · eventos fuera del manual RCS", "", f"Documento vivo · actualizado {hoy}", "",
      "**Estado comprobado en campo:** PBB operativa, en modo remoto y conectada al avión. Estado OK (0 alarmas).", "",
      "No figuran en el manual MAX Automate RCS (F8-690.0312-51). No son averías: no se abre OT por ellos.", "",
      "| Cód. | Texto | Significado | Acción | Visto en campo |", "|---|---|---|---|---|"]
md += [f"| {e['c']} | {e['t']} | {e['sig']} | {e['acc']} | {e['campo']} |" for e in EV]
open(os.path.join(R, 'docs/ADVERTENCIAS_HMI_MAGELIS.md'), 'w').write("\n".join(md) + "\n")
print(out, len(EV), 'eventos')
