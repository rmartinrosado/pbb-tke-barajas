# Genera el PDF de la consulta/validación a TKE (docs/CONSULTA_VALIDACION_TKE_EK0_TRASLACION_MANT.md)
# uso: python3 tools/consulta-tke/build_pdf.py [salida.pdf]
import markdown, asyncio, re, os, sys
RAIZ=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
CHROME=os.environ.get('CHROME','/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell')
SALIDA=sys.argv[1] if len(sys.argv)>1 else os.path.join(RAIZ,'Consulta validacion TKE - traslacion mantenimiento E-K0.pdf')
from playwright.async_api import async_playwright
src=open(os.path.join(RAIZ,'docs','CONSULTA_VALIDACION_TKE_EK0_TRASLACION_MANT.md'),encoding='utf-8').read()
body=markdown.markdown(src,extensions=['tables','md_in_html'])
body=re.sub(r'<h1>(PARTE [B-F])',r'<h1 style="page-break-before:always">\1',body)
css='''@page{size:A4;margin:16mm 14mm 18mm 14mm}
body{font-family:"DejaVu Sans",Arial,sans-serif;font-size:10.5pt;line-height:1.5;color:#1b1e27}
h1{font-size:18pt;color:#fff;background:linear-gradient(90deg,#8e44ff,#ff7a1a);padding:9px 14px;border-radius:8px;margin:16px 0 10px;page-break-after:avoid}
h2{font-size:13pt;color:#1e3a8a;border-bottom:2px solid #ff7a1a;padding-bottom:3px;margin:16px 0 8px;page-break-after:avoid}
table{border-collapse:collapse;width:100%;margin:8px 0 12px;font-size:9.8pt}
tr{page-break-inside:avoid}
th{background:#1e3a8a;color:#fff;text-align:left;padding:5px 7px}
td{border:1px solid #cbd5e1;padding:5px 7px;vertical-align:top}
tr:nth-child(even) td{background:#f1f5f9}
strong{color:#1b1e27}
hr{border:0;border-top:1px dashed #cbd5e1;margin:14px 0}
ul{margin:6px 0 10px}
li{margin:4px 0}
p{margin:7px 0}
.portada{text-align:center;padding:30mm 0 10mm;page-break-after:always}
.portada .t{font-size:24pt;font-weight:800;color:#1b1e27;line-height:1.2}
.portada .s{font-size:14pt;color:#8e44ff;margin-top:10px;letter-spacing:.5px}
.portada .v{margin-top:22mm;font-size:10.5pt;color:#475569;line-height:1.5}
.portada .b{display:inline-block;margin-top:14mm;padding:7px 16px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-weight:800;letter-spacing:1.5px;font-size:10pt}'''
async def run():
  html=f'<!doctype html><meta charset="utf-8"><style>{css}</style>{body}'
  tmp=os.path.join(RAIZ,'_consulta_tmp.html');open(tmp,'w',encoding='utf-8').write(html)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME)
    pg=await b.new_page();await pg.goto('file://'+tmp,wait_until='networkidle')
    await pg.pdf(path=SALIDA,format='A4',print_background=True)
    await b.close()
  os.remove(tmp);print('PDF:',SALIDA)
asyncio.run(run())
