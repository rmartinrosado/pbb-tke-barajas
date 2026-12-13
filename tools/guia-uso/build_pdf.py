# Genera el PDF de la guía de uso (docs/GUIA_USO_PWA.md) · uso: python3 tools/guia-uso/build_pdf.py [salida.pdf]
import markdown, asyncio, re, os, sys
RAIZ=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
CHROME=os.environ.get('CHROME','/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell')
SALIDA=sys.argv[1] if len(sys.argv)>1 else os.path.join(RAIZ,'Guia de uso PWA PBB TKE (borrador).pdf')
from playwright.async_api import async_playwright
src=open(os.path.join(RAIZ,'docs','GUIA_USO_PWA.md'),encoding='utf-8').read()
# Parte E: revisiones pendientes regeneradas al hacer el PDF (docs/revisiones-campo.json)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
try:
  import rc_pendientes;src,_n=rc_pendientes.aplica(src)
except Exception as e: print('Parte E sin regenerar:',e)
m=re.search(r'Última actualización: \*\*(v\d+) · ([\d/]+)\*\*',src);VER,FECHA=(m.group(1),m.group(2)) if m else ('','')
body=markdown.markdown(src,extensions=['tables','md_in_html'])
# cada Parte empieza en página nueva
body=re.sub(r'<h1>(PARTE [B-E])',r'<h1 style="page-break-before:always">\1',body)
body=body.replace('src="img/','src="file://'+RAIZ+'/docs/img/')
css='''@page{size:A4;margin:16mm 14mm 16mm 14mm}
body{font-family:"DejaVu Sans",Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#1b1e27}
h1{font-size:20pt;color:#fff;background:linear-gradient(90deg,#8e44ff,#ff7a1a);padding:10px 14px;border-radius:8px;margin:18px 0 10px;page-break-after:avoid}
h1:first-of-type{margin-top:0}
h2{font-size:14pt;color:#1e3a8a;border-bottom:2px solid #ff7a1a;padding-bottom:3px;margin:18px 0 8px;page-break-after:avoid}
h3{font-size:12pt;color:#1e3a8a}
table{border-collapse:collapse;width:100%;margin:8px 0 12px;font-size:9.5pt;page-break-inside:auto}
tr{page-break-inside:avoid}
th{background:#1e3a8a;color:#fff;text-align:left;padding:5px 6px}
td{border:1px solid #cbd5e1;padding:4px 6px;vertical-align:top}
tr:nth-child(even) td{background:#f1f5f9}
img{border:1px solid #cbd5e1;border-radius:8px;margin:4px 6px 4px 0;vertical-align:top}
p:has(img){text-align:center;page-break-inside:avoid}
em{color:#475569}
code{background:#eef2ff;padding:1px 4px;border-radius:4px;font-size:9pt}
hr{border:0;border-top:1px dashed #cbd5e1;margin:14px 0}
ul,ol{margin:4px 0 8px}
.portada{text-align:center;padding:40mm 0 10mm}
.portada .t{font-size:26pt;font-weight:800;color:#1b1e27}
.portada .s{font-size:14pt;color:#8e44ff;margin-top:6px;letter-spacing:1px}
.portada .v{margin-top:30mm;font-size:11pt;color:#475569}
.rc{page-break-inside:avoid;border:1px solid #cbd5e1;border-left:5px solid #b91c1c;border-radius:6px;padding:2px 10px 4px;margin:0 0 10px}.rc h3{margin:6px 0 2px}.lin{display:inline-block;border-bottom:1px solid #64748b;height:1em;vertical-align:bottom}.lin.c{width:32mm}.lin.l{width:60mm}.esc{height:19mm;background:repeating-linear-gradient(to bottom,transparent 0,transparent 6mm,#94a3b8 6mm,#94a3b8 calc(6mm + 1px));margin:2px 0 4px}.rc p{margin:4px 0}
.portada .b{display:inline-block;margin-top:10mm;padding:6px 14px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-weight:800;letter-spacing:3px;font-size:10pt}'''
portada='<div class="portada" style="page-break-after:always"><div class="t">TKE MAINTENANCE</div><div class="s">Passenger Boarding Bridges · PWA PBB Barajas</div><div style="font-size:18pt;margin-top:20mm;font-weight:700">Guía de uso</div><div class="b">EN REVISIÓN · PARA CAMPO</div><div style="margin-top:8mm;font-size:12pt">Lógica completa · fases del desarrollo · objetivo final · revisiones pendientes</div><div class="v">Documento vivo · '+VER+' · '+FECHA+'</div></div>'
html=f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{portada}{body}</body></html>'
TMP=os.path.join(os.path.dirname(os.path.abspath(SALIDA)),'_guia_tmp.html');open(TMP,'w',encoding='utf-8').write(html)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME)
    pg=await b.new_page(); await pg.goto('file://'+TMP); await pg.wait_for_timeout(500)
    await pg.pdf(path=SALIDA,format='A4',print_background=True,display_header_footer=True,
      header_template='<div></div>',footer_template='<div style="font-size:8px;width:100%;text-align:center;color:#64748b">Guía de uso · PWA PBB TKE Barajas · EN REVISIÓN '+VER+' · '+FECHA+' · <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
      margin={'top':'16mm','bottom':'16mm','left':'14mm','right':'14mm'})
    await b.close()
  os.remove(TMP)
asyncio.run(main())
