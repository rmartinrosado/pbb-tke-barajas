"""python3 tools/plc-pdf/pdf.py [E|P]  → regenera docs/PLC_armario_electrico_conjunto.pdf con los datos actuales de la PWA"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__))
ARM = (sys.argv[1] if len(sys.argv) > 1 else 'E').upper()
subprocess.check_call([sys.executable, os.path.join(AQUI, 'gen.py')], env=dict(os.environ, PLC_ARM=ARM))
OUT = os.path.join(AQUI, '..', '..', 'docs', 'PLC_armario_electrico_conjunto.pdf' if ARM == 'E' else 'PLC_pupitre_conjunto.pdf')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1587, 'height': 1123})
    pg.goto('file://' + os.path.join(AQUI, 'plc_%s.html' % ARM)); pg.wait_for_timeout(500)
    alto = pg.evaluate("[...document.querySelectorAll('.pg')].map(e=>e.scrollHeight)")
    if any(h > 1123 for h in alto): print('AVISO: alguna hoja se desborda', alto)
    pg.pdf(path=OUT, format='A3', landscape=True, print_background=True)
    b.close()
print('PDF ok', os.path.abspath(OUT))
