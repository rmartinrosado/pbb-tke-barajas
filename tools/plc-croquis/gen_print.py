import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__))
FOOT='<div style="font-size:8px;width:100%;text-align:center;color:#94a3b8;font-family:Arial;padding:0 10mm;">Croquis general del PLC · PBB TKE Barajas — página <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
HEAD='<div></div>'
# (fichero, salida, landscape)
jobs=[("croquis_J_print.html","Croquis_PLC_rev_J_imprimir.pdf",True),
      ("croquis_507_print.html","Croquis_PLC_507_imprimir.pdf",True),
      ("croquis_J_vert.html","Croquis_PLC_rev_J_vertical.pdf",False),
      ("croquis_507_vert.html","Croquis_PLC_507_vertical.pdf",False)]
with sync_playwright() as p:
  b=p.chromium.launch()
  for src,out,land in jobs:
    pg=b.new_page()
    pg.goto("file://"+os.path.join(D,src),wait_until="networkidle")
    pg.pdf(path=os.path.join(D,out),format="A4",landscape=land,print_background=True,
      display_header_footer=True,header_template=HEAD,footer_template=FOOT,
      margin={"top":"8mm","bottom":"12mm","left":"8mm","right":"8mm"})
    print("PDF",out)
    pg.close()
  b.close()
