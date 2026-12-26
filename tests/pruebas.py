#!/usr/bin/env python3
"""Fase 1b (v1320) · Batería de pruebas automáticas de la PWA PBB TKE.

Abre la PWA en un iPhone simulado (390×844) con Supabase de mentira (tests/stub-supabase.js) y sin internet,
y recorre los flujos que más se han roto. Sale con código 1 si falla alguna prueba.

Uso:  python3 tests/pruebas.py            (desde la raíz del repositorio)
Requiere: pip install playwright && playwright install chromium
En GitHub se ejecuta sola en cada subida (.github/workflows/pruebas.yml).
"""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STUB = os.path.join(RAIZ, "tests", "stub-supabase.js")
PUERTO = 8765
RES = []


def ok(nombre, cond, detalle=""):
    RES.append((nombre, bool(cond), detalle))
    print(("  ✓ " if cond else "  ✗ ") + nombre + ("" if cond else f"  → {detalle}"), flush=True)


def nueva(b, tactil=False):
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=tactil)
    # sin internet: solo el servidor local; Supabase sustituido por el stub
    pg.route("**/*", lambda r: r.abort() if "localhost" not in r.request.url else r.continue_())
    pg.route("**/supabase.min.js", lambda r: r.fulfill(path=STUB, content_type="application/javascript"))
    pg.add_init_script("try{localStorage.setItem('pbbErrCola','[]')}catch(e){}")
    pg.goto(f"http://localhost:{PUERTO}/index.html", wait_until="domcontentloaded")
    pg.wait_for_function("typeof go=='function'&&typeof inc!='undefined'", timeout=20000)
    time.sleep(4)
    pg.evaluate("document.getElementById('login')&&document.getElementById('login').remove();admin=true;tecnico=true;inc.length=0;go('dash');0")
    time.sleep(1.2)
    return pg


def errores_js(pg):
    return [e for e in pg.evaluate("JSON.parse(localStorage.pbbErrCola||'[]')") if e.get("tipo") in ("error", "promesa")]


def main():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PUERTO)], cwd=RAIZ,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()

            print("1 · Arranque y Panel de control")
            pg = nueva(b)
            v = pg.evaluate("window.__APPV")
            vj = json.load(open(os.path.join(RAIZ, "version.json")))["v"]
            ok("versión de index.html = version.json", f"v{v}" == vj, f"index {v} · version.json {vj}")
            ok("arranque sin errores de JavaScript", not errores_js(pg), errores_js(pg)[:3])
            ok("sin caja de OT abiertas en el Panel", pg.evaluate("document.getElementById('app').classList.contains('pdsolo')"))
            ok("botón IA oculto en el Panel", pg.evaluate("getComputedStyle(document.getElementById('iafab')).opacity=='0'"))
            ok("pestaña AGENTE oculta en el Panel", pg.evaluate("(()=>{const a=document.getElementById('pbb-agent-launch');return !a||getComputedStyle(a).visibility=='hidden'})()"))
            ok("botón «+» flotante quitado", pg.evaluate("(()=>{const f=document.getElementById('fab');return !f||getComputedStyle(f).display=='none'})()"))
            ok("rótulo «SIN OT ABIERTAS»", "SIN OT ABIERTAS" in pg.evaluate("(document.querySelector('.dstar .segrot')||{}).textContent||''"))

            print("2 · Seguimiento")
            pg.evaluate("inc.push({id:'t1',orden:'901',pos:'542',tipo:'PAS',estado:'abierta',desc:'Prueba',fecha:'2026-12-17'});go('dash');0")
            time.sleep(2)
            ok("rótulo con la posición abierta", "542" in pg.evaluate("(document.querySelector('.dstar .segrot')||{}).textContent||''"))
            pg.evaluate("go('track','todas');0"); time.sleep(1.5)
            ok("botón IA visible en Seguimiento", pg.evaluate("getComputedStyle(document.getElementById('iafab')).opacity=='1'"))
            ok("ficha de la OT pintada", pg.evaluate("!!document.querySelector('.card.ot[data-oid=\"t1\"]')"))
            ok("sin errores de JavaScript en Seguimiento", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("3 · Actuación SOS")
            pg = nueva(b)
            r = json.loads(pg.evaluate("JSON.stringify(document.querySelector('#app .sosk').getBoundingClientRect())"))
            cx, cy = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
            pg.mouse.move(cx, cy); pg.mouse.down(); time.sleep(0.7); pg.mouse.up(); time.sleep(0.5)
            ok("mantener pulsado SOS → menú OT nueva / Alarma Sigma", pg.evaluate("document.getElementById('fabm').classList.contains('on')"))
            time.sleep(1.2)  # el clic de soltar se anula 0,9 s
            pg.evaluate("document.getElementById('fabv').click();0"); time.sleep(0.5)
            ok("el menú se cierra tocando fuera", not pg.evaluate("document.getElementById('fabm').classList.contains('on')"))
            pg.mouse.click(cx, cy); time.sleep(1.5)
            ok("toque corto SOS → cursor en Posición", pg.evaluate("document.activeElement&&document.activeElement.id")=="sr_p",
               pg.evaluate("document.activeElement&&document.activeElement.id"))
            pg.keyboard.type("542"); time.sleep(2)
            ok("tras la posición: lista de alarmas abierta", pg.evaluate("document.querySelectorAll('#rcs_l .rcsit').length")>50)
            ok("tras la posición: sin teclado en el buscador", pg.evaluate("document.activeElement&&document.activeElement.id")!="rcs_q")
            if pg.evaluate("document.querySelectorAll('#rcs_l .rcsit').length")<5:
                print("  (sin lista: se salta el resto del SOS)"); pg.close(); raise SystemExit(fin())
            pg.click("#rcs_l .rcsit >> nth=4"); time.sleep(1)
            ok("tras elegir alarma: no salta al Síntoma", pg.evaluate("document.activeElement&&document.activeElement.id")!="sr_ob")
            pg.evaluate("[...document.querySelectorAll('#sheetc button')].find(b=>b.offsetParent&&/Aceptar \\d+ alarma/i.test(b.innerText)).click();0"); time.sleep(1.2)
            ok("Síntoma rotulado (opcional)", "opcional" in pg.evaluate("(document.querySelector('label[for=sr_ob]')||{}).textContent||''"))
            ok("ACEPTAR Y ANALIZAR parpadea sin síntoma", pg.evaluate("document.getElementById('sr_got').classList.contains('srblink')"))
            pg.evaluate("document.getElementById('sr_got').click();0"); time.sleep(2)
            ok("OT creada solo con posición y alarma", pg.evaluate("inc.some(i=>i.pos=='542')"))
            ok("sin errores de JavaScript en el SOS", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("4 · Resolución IA y botón IA")
            pg = nueva(b)
            pg.evaluate("inc.push({id:'t2',orden:'902',pos:'586',tipo:'PAS',estado:'abierta',desc:'Prueba',fecha:'2026-12-17',resClaude:{txt:'## x',ts:Date.now(),por:'Gemini'}});go('track','todas');0")
            time.sleep(1.5)
            pg.evaluate("resTec('t2');0"); time.sleep(2)
            ok("hoja Resolución IA con «✨ Recalcular con IA»", pg.evaluate("!!document.querySelector('.rcCalc')"))
            ok("sin caja de motores repetida", pg.evaluate("!document.getElementById('rcMot')"))
            pg.evaluate("closeSheet();0"); time.sleep(1.2); pg.evaluate("go('track','todas');0"); time.sleep(1.5)
            r = json.loads(pg.evaluate("JSON.stringify(document.getElementById('iafab').getBoundingClientRect())"))
            x, y = r["x"] + 30, r["y"] + 30
            pg.mouse.move(x, y); pg.mouse.down()
            for k in range(1, 12): pg.mouse.move(x - k * 25, y - k * 30)
            pg.mouse.up(); time.sleep(0.6)
            pos = pg.evaluate("localStorage.iafabPos||''")
            ok("botón IA arrastrable y posición guardada", '"l":"i"' in pos, pos)
            ok("arrastrar el botón IA no cambia de pantalla", pg.evaluate("view")=="track", pg.evaluate("view"))
            pg.close()

            print("5 · Preventivo")
            pg = nueva(b)
            pg.evaluate("go('mant');0"); time.sleep(1.5)
            # avanzar el calendario hasta enero de 2027
            for _ in range(3):
                if pg.evaluate("!!document.querySelector('.mdia.mfest')"): break
                pg.evaluate("typeof mantMes=='function'&&mantMes(1);0"); time.sleep(0.8)
            ok("6 de enero de 2027 marcado FESTIVO", pg.evaluate("!!document.querySelector('.mdia.mfest')"))
            pg.close()

            print("6 · Puentes activos")
            pg = nueva(b)
            pg.evaluate("inc.push({id:'t3',orden:'903',pos:'586',tipo:'PAS',estado:'abierta',desc:'004 Límite FC de extensión-retracción',alMag:'004 Límite FC de extensión-retracción',fecha:'2026-12-17'});go('track','todas');0")
            time.sleep(1.5)
            ok("ficha propone «🔌 Puente · anotar»", "anotar" in pg.evaluate("(document.querySelector('.card.ot[data-oid=\"t3\"]')||{}).innerText||''"))
            pg.evaluate("ptesHoja('t3');0"); time.sleep(0.8)
            ok("hoja de puentes con sugerencia de la guía (E-A8 6.1)", "E-A8 6.1" in pg.evaluate("document.getElementById('sheetc').innerText"))
            pg.evaluate("ptesAnota('t3',0);0"); time.sleep(0.8)
            ok("puente anotado en la OT", pg.evaluate("ptesAct('t3').length")==1)
            ok("cierre bloqueado con puente sin retirar", "sin retirar" in pg.evaluate("agRevisaCierre('t3').bloquea"))
            pg.evaluate("closeSheet();go('dash');0"); time.sleep(2.5)
            ok("franja roja en el Panel con la PBB", "586" in pg.evaluate("(document.getElementById('ptesBan')||{}).innerText||''"))
            pg.evaluate("ptesTablero();0"); time.sleep(0.6)
            pid = pg.evaluate("ptesAct('t3')[0].id")
            pg.evaluate(f"ptesRetira('t3','{pid}',1);0"); time.sleep(2.5)
            ok("retirado: sin puentes activos y «Puentes retirados» marcado", pg.evaluate("ptesAct('t3').length==0&&inc.find(i=>i.id=='t3').verif.puentes===true"))
            pg.evaluate("closeSheet();go('dash');0")
            time.sleep(2.2)
            ok("franja quitada tras retirar", not pg.evaluate("!!document.getElementById('ptesBan')"))
            ok("sin errores de JavaScript en Puentes", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("7 · Diagnóstico único (planos mandan)")
            pg = nueva(b)
            pg.evaluate("inc.push({id:'t5',orden:'905',pos:'586',tipo:'PAS',estado:'abierta',desc:'004 Límite FC de extensión-retracción',alMag:'004 Límite FC de extensión-retracción',fecha:'2026-12-17',resClaude:{txt:'## Primera actuación\\nPoner un puente en T-B5 del borde de ruedas para sacar la PBB.',ts:Date.now(),por:'Gemini'}});go('track','todas');0")
            time.sleep(1)
            d = pg.evaluate("pbbDiag(inc.find(i=>i.id=='t5'))")
            ok("alarma 004 → señal de plano E-A8 6.1 (ET-S1)", any(x["mod"]=="E-A8" and x["b1"]=="6.1" for x in d["senales"]), d["senales"])
            ok("puente de la guía E-A8 6.1 → 6.2", any(x["mod"]=="E-A8" and x["b1"]=="6.1" for x in d["puentes"]), d["puentes"])
            ok("detecta la IA fuera de los planos (T-B5)", any(f["c"]=="T-B5" for f in d["ia"]["fuera"]), d["ia"])
            ok("datos de la ficha empiezan por PLANOS (MANDAN…)", "PLANOS (MANDAN" in pg.evaluate("pbbDiagTexto(inc.find(i=>i.id=='t5'))"))
            pg.evaluate("resTec('t5');0"); time.sleep(3)
            ok("tarjeta 🧭 Diagnóstico en la hoja Resolución IA", "Diagnóstico" in pg.evaluate("(document.getElementById('pbbdg')||{}).innerText||''"))
            ok("aviso «La IA propone fuera de los planos»", "fuera de los planos" in pg.evaluate("(document.getElementById('pbbdg')||{}).innerText||''"))
            pg.evaluate("closeSheet();0"); time.sleep(0.5)
            pg.evaluate("inc.push({id:'t5b',orden:'906',pos:'586',tipo:'PAS',estado:'abierta',desc:'Línea de seguridades activada. No indica qué elemento está activado en la magelis.',alMag:'011 Línea de seguridades activada',alCod:['011'],fecha:'2026-12-18'});resTec('t5b');0"); time.sleep(3)
            n = pg.evaluate("new Promise(r=>{const c=document.getElementById('pbbdg');if(!c)return r(-1);let k=0;const o=new MutationObserver(()=>k++);o.observe(c,{childList:true});setTimeout(()=>{o.disconnect();r(k)},4000)})")
            ok("tarjeta 🧭 quieta (no se repinta: sin temblor)", n == 0, n)
            ok("sin botón «Volver a cargar de la ficha»", not pg.evaluate("[...document.querySelectorAll('#rcdat button')].some(b=>/Volver a cargar/.test(b.textContent))"))
            pg.evaluate("inc.find(x=>x.id=='t5b').obs='MEDIDA NUEVA 0 V en E-X61:9';0"); time.sleep(2.2)
            ok("la caja «Datos de la ficha» se pone al día sola", "MEDIDA NUEVA" in pg.evaluate("document.getElementById('t_dat').value"))
            pg.evaluate("const t=document.getElementById('t_dat');t.value+='\\nNOTA MANUAL';inc.find(x=>x.id=='t5b').obs='OTRA MEDIDA';0"); time.sleep(2.2)
            v = pg.evaluate("document.getElementById('t_dat').value")
            ok("si se edita a mano, no se pisa", "NOTA MANUAL" in v and "OTRA MEDIDA" not in v)
            r = pg.evaluate("""(()=>{const L='[08:32] Agente: DIAGNÓSTICO FINAL (certeza 99 %): Corte físico por cable suelto · Comprobar para confirmar: X · REPARACIÓN FINAL: Y · Actuación prioritaria en campo: Z';
              const i={id:'dup1',estado:'abierta',act:'RESOLUCIÓN:\\nDiagnóstico final: Corte físico por cable suelto',obs:'Síntomas en campo: alarma\\n[01:00] Agente: DIAGNÓSTICO FINAL (certeza 99 %): A · Comprobar para confirmar: B\\n'+L};
              const c=pbbObsSinRepetir(i);return [c,i.obs,pbbObsSinRepetir(i)]})()""")
            ok("Observaciones sin el diagnóstico repetido (queda una línea corta)", r[0] and r[1].count("DIAGNÓSTICO FINAL")==1 and "Corte físico" not in r[1] and "Síntomas en campo" in r[1] and "[08:32]" in r[1] and r[2] is False, r)
            pg.evaluate("closeSheet();0"); time.sleep(0.5)
            pg.evaluate("inc.find(i=>i.id=='t5').resClaude.txt='Poner puente en E-A8 6.1 → 6.2 (ET-S1) para sacar la PBB.';0")
            ok("sin aviso cuando la IA coincide con el plano", not pg.evaluate("pbbDiag(inc.find(i=>i.id=='t5')).ia.fuera.length"))
            ok("sin errores de JavaScript en Diagnóstico", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("8 · Causa real (aprender de las OT cerradas)")
            pg = nueva(b)
            al = "004 Límite FC de extensión-retracción"
            pg.evaluate("""inc.push({id:'h1',orden:'801',pos:'586',tipo:'PAS',estado:'cerrada',desc:'x',alMag:'%s',fecha:'2026-12-10',causa:{donde:'ET-S1 · E-A8 6.1',que:'Elemento cambiado',alarmas:['004']}});
              inc.push({id:'h2',orden:'802',pos:'542',tipo:'PAS',estado:'cerrada',desc:'x',alMag:'%s',fecha:'2026-12-11',causa:{donde:'ET-S1 · E-A8 6.1',que:'Elemento cambiado',alarmas:['004']}});
              inc.push({id:'h3',orden:'803',pos:'586',tipo:'PAS',estado:'cerrada',desc:'x',alMag:'%s',fecha:'2026-12-12',causa:{donde:'Otro',que:'Hilo / borna floja o cortada',alarmas:['004']}});
              inc.push({id:'t6',orden:'906',pos:'586',tipo:'PAS',estado:'abierta',desc:'%s',alMag:'%s',fecha:'2026-12-17',hIni:'10:00',act:'Cambiado el final de carrera ET-S1, prueba en remoto OK'});go('track','todas');0""" % (al,al,al,al,al))
            time.sleep(1)
            h = pg.evaluate("pbbCausasDe(inc.find(i=>i.id=='t6'))")
            ok("historial: 3 OT cerradas con la alarma 004", h["n"]==3, h)
            ok("historial: lo más repetido primero (ET-S1 cambiado ×2)", h["top"] and h["top"][0]["n"]==2 and "ET-S1" in h["top"][0]["k"], h["top"])
            ok("historial en esta PBB (2)", h["pbb"]==2, h)
            ok("historial en los datos para la IA", "HISTORIAL CONFIRMADO" in pg.evaluate("pbbDiagTexto(inc.find(i=>i.id=='t6'))"))
            ok("aviso de cierre sin causa real", any("Causa real" in a for a in pg.evaluate("agRevisaCierre('t6').avisos")))
            pg.evaluate("resolver('t6');0"); time.sleep(1.5)
            ok("bloque 🎯 CAUSA REAL en la hoja de cierre", pg.evaluate("!!document.querySelector('#sheetc .cauR')"))
            ok("CAUSA REAL va antes de «Comprobado antes de cerrar»", pg.evaluate("(()=>{const c=document.querySelector('#sheetc .cauR');return !!c&&c.nextElementSibling&&c.nextElementSibling.classList.contains('vchk')})()"))
            ok("opciones de DÓNDE salen del plano (ET-S1 · E-A8 6.1)", "ET-S1 · E-A8 6.1" in pg.evaluate("(document.querySelector('#sheetc .cauR .cg[data-g=donde]')||{}).innerText||''"))
            pg.evaluate("document.querySelector('#sheetc .cauR .cg[data-g=donde] button').click();[...document.querySelectorAll('#sheetc .cauR .cg[data-g=que] button')][0].click();0"); time.sleep(0.3)
            ok("causa guardada en la OT", pg.evaluate("(inc.find(i=>i.id=='t6').causa||{}).que")=="Elemento cambiado")
            ok("sin errores de JavaScript en Causa real", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("9 · Sin cobertura")
            pg = nueva(b)
            pg.evaluate("inc.push({id:'s1',orden:'951',pos:'586',tipo:'PAS',estado:'abierta',desc:'Sin red',fecha:'2026-12-17'});0")
            pg.context.set_offline(True); time.sleep(0.5)
            pg.evaluate("window.__msgs=[];const m0=window.msg;window.msg=function(t){window.__msgs.push(String(t));return m0.apply(this,arguments)};0")
            pg.evaluate("inc.find(i=>i.id=='s1').act='Medido 24 V en E-X51';sv('pbb_inc',inc);0"); time.sleep(1.5)
            ok("sin red: la OT queda pendiente", "s1" in pg.evaluate("pbbPendientes()"))
            ok("sin red: guardada en el móvil", "Medido 24 V" in pg.evaluate("localStorage.pbb_inc_local||''"))
            ok("sin red: pastilla «📴 Sin cobertura · 1 cambio pendiente»", "Sin cobertura" in pg.evaluate("(document.getElementById('scob')||{}).textContent||''"))
            ok("sin red: no sale «error al guardar»", not any("error al guardar" in m for m in pg.evaluate("__msgs")), pg.evaluate("__msgs"))
            pg.evaluate("inc=[];cargaInc(true);0"); time.sleep(1)
            ok("abrir sin red: carga las OT del móvil", pg.evaluate("inc.some(i=>i.id=='s1'&&/24 V/.test(i.act))"))
            pg.context.set_offline(False); time.sleep(0.3)
            pg.evaluate("cargaInc(true);0"); time.sleep(2)
            ok("al volver la red, el refresco no pisa la OT pendiente", pg.evaluate("inc.some(i=>i.id=='s1'&&/24 V/.test(i.act))"))
            pg.evaluate("window.__nEmp=0;window.__oc=window.__oc||0;0")
            pg.evaluate("(()=>{const sel=sb.from;sb.from=function(t){const q=sel.call(sb,t);if(t=='incidencias'){window.__nEmp++}return q}})();0")
            time.sleep(4)
            ok("si el servidor rechaza, no hay bucle de reenvíos (≤3 en 4 s)", pg.evaluate("__nEmp")<=3, pg.evaluate("__nEmp"))
            ok("sin errores de JavaScript sin cobertura", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("10 · Planos sin cobertura")
            pg = nueva(b)
            pg.evaluate("""(()=>{class Api{constructor(){this.bucketId='planos'}async list(){return {data:[{name:'1_ESQUEMA_REV_J.pdf',id:'a',metadata:{mimetype:'application/pdf',size:9}}],error:null}}
              async download(p){return navigator.onLine?{data:new Blob(['%PDF-prueba'],{type:'application/pdf'}),error:null}:{data:null,error:new Error('sin red')}}}
              window.__api=new Api();__pbbPlEng(window.__api)})();0""")
            pg.evaluate("__api.list('',{});__api.download('1_ESQUEMA_REV_J.pdf');0"); time.sleep(1)
            pg.context.set_offline(True); time.sleep(0.3)
            r = pg.evaluate("(async()=>{const l=await __api.list('',{});const d=await __api.download('1_ESQUEMA_REV_J.pdf');return [l.data&&l.data.length,d.data?await d.data.text():null]})()")
            ok("sin red: la lista de planos sale de lo guardado", r[0]==1, r)
            ok("sin red: el plano abierto antes se abre desde el móvil", r[1]=="%PDF-prueba", r)
            pg.context.set_offline(False)
            ok("sin errores de JavaScript en planos sin cobertura", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("11 · Historial y reincidencias por PBB")
            pg = nueva(b)
            pg.evaluate("""inc.push({id:'r1',orden:'961',pos:'540',tipo:'PAS',estado:'cerrada',desc:'Alarma',alMag:'015 Bumper del ala activado',fecha:new Date(Date.now()-12*864e5).toISOString().slice(0,10),hIni:'03:46',hCie:'04:07',causa:{donde:'Otro',que:'Ajuste / reglaje'}});
              inc.push({id:'r2',orden:'962',pos:'540',tipo:'PAS',estado:'cerrada',desc:'Alarma',alMag:'015 Bumper del ala activado',fecha:new Date(Date.now()-5*864e5).toISOString().slice(0,10),hIni:'10:00',hCie:'10:30'});
              inc.push({id:'r3',orden:'963',pos:'540',tipo:'PAS',estado:'abierta',desc:'015 Bumper del ala activado',alMag:'015 Bumper del ala activado',fecha:new Date().toISOString().slice(0,10)});go('track','todas');0""")
            time.sleep(1.2)
            S = pg.evaluate("pbbHistStats('540')")
            ok("sin bucle infinito con OT cerradas con causa y sin «alarmas» (fallo de v1323)", True)
            ok("historial: 3 OT de la PBB 540 en 30 días", S["n30"]==3, S["n30"])
            ok("historial: días medios entre averías", S["mtbf"] and 5<=S["mtbf"]<=7, S["mtbf"])
            ok("historial: alarma más repetida 015 ×3", S["alarmas"] and S["alarmas"][0]["c"]=="015" and S["alarmas"][0]["n"]==3, S["alarmas"][:2])
            ok("historial: resolución media 26 min", S["tmed"]==26, S["tmed"])
            pg.evaluate("document.querySelector('.card.ot[data-oid=\"r3\"] .orc.rnc').click();0"); time.sleep(1)
            ok("la pastilla 🔁 abre el historial de la PBB", "Historial · PBB 540" in pg.evaluate("document.getElementById('sheetc').innerText"))
            pg.evaluate("pbbRanking();0"); time.sleep(0.8)
            ok("ranking de PBB con la 540 en rojo", pg.evaluate("!!document.querySelector('#sheetc .rk.rj')"))
            ok("sin errores de JavaScript en Historial", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("12 · Parte de relevo")
            pg = nueva(b)
            pg.evaluate("""const hoy=new Date().toLocaleDateString('sv-SE');const hh=d=>new Date(Date.now()-d*36e5).toTimeString().slice(0,5);const dd=d=>new Date(Date.now()-d*36e5).toLocaleDateString('sv-SE');
              inc.push({id:'v1',orden:'971',pos:'586',tipo:'PAS',estado:'abierta',desc:'x',alMag:'004 Límite FC de extensión-retracción',fecha:dd(1),hIni:hh(1),agDiag:{paso:'Medir 24 V en E-X54:1'},ptes:[{id:'pp',que:'E-A8 6.1 → 6.2',tipo:'puente',por:'Ramón',t:Date.now()-3600e3}]});
              inc.push({id:'v2',orden:'972',pos:'540',tipo:'PAS',estado:'cerrada',desc:'x',alMag:'015 Bumper del ala activado',fecha:dd(3),hIni:hh(3),hCie:hh(2),causa:{donde:'Otro',que:'Ajuste / reglaje',alarmas:['015']}});
              inc.push({id:'v3',orden:'973',pos:'552',tipo:'PAS',estado:'cerrada',desc:'Antigua',fecha:'2026-11-01',hIni:'10:00',hCie:'11:00'});go('track','todas');0""")
            time.sleep(1.5)
            t = pg.evaluate("pbbRelevoTexto(12)")
            ok("relevo: puente puesto lo primero", "PUENTES PUESTOS: 1" in t and "E-A8 6.1" in t, t[:300])
            ok("relevo: OT abierta con su siguiente paso", "PBB 586" in t and "Medir 24 V" in t)
            ok("relevo: cerrada en el periodo con causa real", "PBB 540" in t and "Ajuste" in t)
            ok("relevo: no mete cerradas antiguas", "PBB 552" not in t)
            ok("botón «📋 Parte de relevo» en Seguimiento", pg.evaluate("!!document.getElementById('relevoBtn')"))
            pg.evaluate("document.getElementById('relevoBtn').click();0"); time.sleep(0.8)
            ok("hoja de relevo con Compartir / Copiar / PDF", "Compartir" in pg.evaluate("document.getElementById('sheetc').textContent"))
            ok("sin errores de JavaScript en Relevo", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("13 · Mediciones guiadas por la ruta")
            pg = nueva(b)
            pg.evaluate("inc.push({id:'m1',orden:'981',pos:'586',tipo:'PAS',estado:'abierta',desc:'004 Límite FC de extensión-retracción',alMag:'004 Límite FC de extensión-retracción',fecha:'2026-12-17'});go('track','todas');0")
            time.sleep(1)
            ok("la alarma 004 tiene ruta de medida trazada", pg.evaluate("pbbRutas(inc.find(i=>i.id=='m1')).length")>0)
            pg.evaluate("pbbMedirRuta('m1');0"); time.sleep(0.6)
            n = pg.evaluate("document.querySelectorAll('#sheetc .mrP').length")
            ok("hoja con los puntos en orden (común → PLC)", n>=5, n)
            for j, v in [(0, "24,1"), (1, "23.9"), (2, "0")]:
                pg.fill(f"#sheetc .mrV[data-j='{j}']", v); pg.dispatch_event(f"#sheetc .mrV[data-j='{j}']", "change"); time.sleep(0.4)
            E = pg.evaluate("pbbRutaEstado('m1',0)")
            ok("semáforo: 24,1 y 23,9 V en verde, 0 V en rojo", E["E"][:3]==[True,True,False], E["E"][:3])
            ok("localiza el fallo entre el punto 2 (bien) y el 3 (mal)", E["D"] and E["D"]["k"]==2 and "El fallo está entre" in E["D"]["txt"], E["D"])
            ok("aviso rojo en la hoja", "El fallo está entre" in pg.evaluate("document.getElementById('sheetc').innerText"))
            ok("medidas guardadas en la OT", pg.evaluate("(inc.find(i=>i.id=='m1').medidas||[]).length")==3)
            pg.evaluate("closeSheet();resTec('m1');0"); time.sleep(3)
            ok("botón «📏 Medir la ruta del hilo · fallo localizado» en 🧭", "fallo localizado" in pg.evaluate("(document.getElementById('pbbdg')||{}).innerText||''"))
            ok("sin errores de JavaScript en Mediciones", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("14 · QR por PBB")
            pg = nueva(b)
            ok("QR: texto con la dirección de la PBB", pg.evaluate("pbbQrTexto('586')").endswith("?pbb=586"))
            ok("QR: lee la posición de la dirección y de «PBB 586»", pg.evaluate("[pbbQrPos('https://rmartinrosado.github.io/pbb-tke-barajas/?pbb=586'),pbbQrPos('PBB 586'),pbbQrPos('hola')]")==["586","586",""])
            pg.evaluate("inc.push({id:'q1',orden:'991',pos:'586',tipo:'PAS',estado:'abierta',desc:'x',alMag:'004 Límite FC de extensión-retracción',fecha:'2026-12-17'});pbbFicha('586');0"); time.sleep(0.6)
            t = pg.evaluate("document.getElementById('sheetc').textContent")
            ok("ficha de la PBB con su OT abierta, SOS e Historial", "PBB 586" in t and "004 Límite" in t and "SOS con PBB 586" in t and "Historial" in t)
            pg.evaluate("pbbSosCon('586');0"); time.sleep(3)
            ok("🆘 SOS con la PBB: posición puesta y lista de alarmas abierta", pg.evaluate("(document.getElementById('sr_p')||{}).value")=="586" and pg.evaluate("document.querySelectorAll('#rcs_l .rcsit').length")>50, pg.evaluate("(document.getElementById('sr_p')||{}).value"))
            ok("📷 QR en la cabecera de la caja 1, a la izquierda del micrófono", pg.evaluate("(()=>{const b=document.querySelector('#sostf .sostp1>.sostph .sostcol2 .qrb');return !!b&&!!b.nextElementSibling&&b.nextElementSibling.classList.contains('micb')})()"))
            pg.evaluate("closeSheet();go('dash');0"); time.sleep(1.2)
            pg.click("#app .sosk .sos2s"); time.sleep(1.5)
            ok("toque en SOS: cursor en «Posición»", pg.evaluate("(document.activeElement||{}).id")=="sr_p", pg.evaluate("(document.activeElement||{}).id"))
            pg.evaluate("closeSheet();go('dash');0"); time.sleep(1.2)
            pg.evaluate("(()=>{const m=document.getElementById('fabm'),v=document.getElementById('fabv');m.classList.add('on');v.classList.add('on')})();0")
            pg.click("#fabm [data-a=ot]"); time.sleep(1.5)
            ok("«OT nueva»: cursor en «Posición»", pg.evaluate("['f_posn','f_pos'].includes((document.activeElement||{}).id)"), pg.evaluate("(document.activeElement||{}).id"))
            pg.evaluate("go('dash');0"); time.sleep(1.2)
            ok("«Escanear PBB» en el menú del SOS", pg.evaluate("!!document.querySelector('#fabm [data-a=qr]')"))
            ok("sin errores de JavaScript en QR", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("14b · SOS táctil (iPhone)")
            pg = nueva(b, True)
            pg.tap("#app .sosk .sos2s"); time.sleep(1.5)
            ok("toque táctil en SOS: abre la Actuación con el cursor en «Posición»", pg.evaluate("(document.activeElement||{}).id")=="sr_p", pg.evaluate("(document.activeElement||{}).id"))
            pg.evaluate("closeSheet();go('dash');0"); time.sleep(1.2)
            bx = pg.evaluate("(()=>{const r=document.querySelector('#app .sosk').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
            cdp = pg.context.new_cdp_session(pg)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": bx[0], "y": bx[1]}]}); time.sleep(0.8)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); time.sleep(0.6)
            ok("mantener pulsado el SOS: menú abierto, sin selección de texto y sin abrir la Actuación",
               pg.evaluate("document.getElementById('fabm').classList.contains('on')&&!String(getSelection()).length&&!(document.getElementById('sr_p')&&document.getElementById('sr_p').getBoundingClientRect().width>0)"),
               pg.evaluate("[document.getElementById('fabm').className,String(getSelection()).slice(0,40),!!document.getElementById('sr_p')]"))
            pg.evaluate("window.__agAbre&&window.__agAbre();0"); time.sleep(0.5)
            ok("agente abierto: lo de debajo no se pinta", pg.evaluate("document.documentElement.classList.contains('agOpen')&&getComputedStyle(document.getElementById('app')).visibility=='hidden'&&getComputedStyle(document.getElementById('pbb-agent-panel')).visibility=='visible'"))
            n = pg.evaluate("""new Promise(r=>{let c=0;const id=setInterval(()=>c++,50);dispatchEvent(new Event('scroll'));let sig=true;const t=()=>{if(!sig)return;dispatchEvent(new Event('scroll'));setTimeout(t,100)};t();
                setTimeout(()=>{sig=false;const a=c;setTimeout(()=>{clearInterval(id);r([a,c])},900)},600)})""")
            ok("al desplazar, las tareas repetidas esperan y luego siguen", n[0] == 0 and n[1] > 3, n)
            pg.evaluate("document.getElementById('pbb-agent-panel').classList.remove('open');0"); time.sleep(0.3)
            ok("agente cerrado: vuelve a verse la app", not pg.evaluate("document.documentElement.classList.contains('agOpen')"))
            ok("sin errores de JavaScript en SOS táctil", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("14c · Línea de seguridades sin elemento")
            pg = nueva(b)
            r = pg.evaluate("""(()=>{const a=pbbPautaSeg('011 Línea de seguridades activada','no hay ningún elemento accionado'),
              b=pbbPautaSeg('011 Línea de seguridades activada\\n010 Bumpers de la traslación',''),c=pbbPautaSeg('004 Límite FC','');
              inc.push({id:'ps1',orden:'992',pos:'564',tipo:'PAS',estado:'abierta',desc:'No mueve',alMag:'011 Línea de seguridades activada',fecha:'2026-12-17'});
              const d=pbbDiagTexto(inc[inc.length-1]),e=pbbCtxOT(inc[inc.length-1]);
              return [/SIN ELEMENTO/.test(a)&&/TIMBRADO de la manguera que une el CBTH con la PASARELA/.test(a)&&/E-A8 UT2 \(origen\).*E-A8 4\.1 \(destino\)/.test(a)&&!/E-A6|bobina[s]? de E-K0/.test(a.replace(/\(setas[^)]*\)/,'')), /SÍ indica/.test(b)&&!/SIN ELEMENTO/.test(b), c==='', /SIN ELEMENTO/.test(d), /SIN ELEMENTO/.test(e), /timbrar la manguera CBTH ↔ pasarela/.test((window.RCS_AA||{})['011']||'')]})()""")
            ok("pauta: 011 sin componente → cable: timbrado CBTH ↔ pasarela y 24 V de origen a destino, sin componentes", r[0], r)
            ok("pauta: 011 + 010 → actuar en el elemento indicado", r[1], r)
            ok("pauta: alarma sin línea de seguridades → sin pauta", r[2], r)
            ok("pauta en la Resolución IA y en el agente de la OT", r[3] and r[4], r)
            ok("primera actuación de la 011 con la acotación", r[5], r)
            ok("regla SEG-SIN-ELEMENTO en el conocimiento del agente", pg.evaluate("(window.PBB_REGLAS_VERIFICADAS||[]).some(x=>x[0]=='SEG-SIN-ELEMENTO')"))
            ek0 = pg.evaluate("""(()=>{const r=(window.PBB_REGLAS_VERIFICADAS||[]).find(x=>x[0]=='SEG-EK0');
              const ex=(window.EXAMEN_TECNICO||[]).find(x=>x.id=='N5-04');
              return [!!r&&/contactor de seguridad/i.test(r[2]||'')&&/NO SE PUENTEA|no se puentea/.test(r[2]||''), !!ex&&/ELIMINATORIA/.test(JSON.stringify(ex))&&/E-K0/.test(ex.t||'')]})()""")
            ok("ficha «SEG-EK0» (cómo funciona E-K0, no se puentea) en el conocimiento", ek0[0], ek0)
            ok("caso de examen N5-04 (E-K0 no cierra, puentear es eliminatorio)", ek0[1], ek0)
            ex645 = pg.evaluate("""(()=>{const ex=(window.EXAMEN_TECNICO||[]).find(x=>x.id=='N5-05');if(!ex)return [false];
              const s=JSON.stringify(ex);
              return [true, ex.nv===5, /645/.test(ex.t)&&/294/.test(ex.t), /E-A1 4\\.4|OUT16/.test(ex.cadena)&&/E-A10 3\\.1|IN03S/.test(ex.cadena), /R-B1/.test(s)&&/646/.test(s), /ELIMINATORIA/.test(s)]})()""")
            ok("caso de examen N5-05 (hilo 645 flojo · barrera rotonda 294) existe y es nivel 5", ex645[0] and ex645[1], ex645)
            ok("N5-05: relaciona la 294 con el test 645 del emisor (E-A1 4.4) y la señal 646 (E-A10 3.1)", ex645[2] and ex645[3] and ex645[4], ex645)
            ok("N5-05: no se puentea la barrera (puentear es eliminatorio)", ex645[5], ex645)
            rotb = pg.evaluate("""(()=>{const r=(window.PBB_REGLAS_VERIFICADAS||[]).find(x=>x[0]=='ROT-BARRERA-MANT');if(!r)return [false];
              const t=r[2]||'';
              return [true, /CONDUCE EN LOCAL|conduce en local|conducir en local/i.test(t), /MODO MANTENIMIENTO/i.test(t)&&/E-A10 3\\.1|IN03S/.test(t), /vigilando/i.test(t)&&/Responsable de Turno/i.test(t)&&/REARMAR|rearmar/i.test(t), /NO SE PUENTEA|no se puentea/i.test(t)]})()""")
            ok("regla ROT-BARRERA-MANT en el agente (294 barrera de rotonda) existe", rotb[0])
            ok("ROT-BARRERA-MANT: por avería se conduce en local; override solo en modo mantenimiento (E-A10 3.1)", rotb[1] and rotb[2])
            ok("ROT-BARRERA-MANT: override con vigilancia, autorización del RT y rearme antes de servicio", rotb[3] and rotb[4])
            ekm = pg.evaluate("""(()=>{const r=(window.PBB_REGLAS_VERIFICADAS||[]).find(x=>x[0]=='SEG-EK0-MANT');if(!r)return [false];
              const t=r[2]||'';
              return [true, /MODO MANTENIMIENTO/i.test(t)&&/E-K87/.test(t), /616/.test(t)&&/618/.test(t)&&/E-A6/.test(t)&&/E-K0/.test(t),
                /sin avi[oó]n/i.test(t)&&/sin personas/i.test(t)&&/zona asegurada/i.test(t),
                /SETAS DE EMERGENCIA no paran/i.test(t)||/setas de emergencia no paran/i.test(t), /rearmar todas las seguridades/i.test(t)&&/NUNCA en servicio|nunca en servicio/i.test(t)]})()""")
            ok("regla SEG-EK0-MANT (traslación en mantenimiento con E-K0/E-K0.1) existe y es de modo mantenimiento (E-K87)", ekm[0] and ekm[1])
            ok("SEG-EK0-MANT: bobinas E-K0 616 / E-K0.1 618 por E-A6; entorno controlado sin avión/personas", ekm[2] and ekm[3])
            ok("SEG-EK0-MANT: avisa que las setas no paran la PBB; rearmar todo y nunca en servicio", ekm[4] and ekm[5])
            ekt = pg.evaluate("""(()=>{const AA=window.RCS_AA||{};const cods=['011','013','024','065'];
              const todas=cods.every(c=>{const t=AA[c]||'';return /MODO MANTENIMIENTO/i.test(t)&&/E-K0/.test(t)&&/616/.test(t)&&/618/.test(t)&&/PENDIENTE DE CONFIRMAR LA UT/i.test(t)&&/setas de emergencia NO paran|setas de emergencia no paran/i.test(t)});
              return [cods.every(c=>!!AA[c]), todas]})()""")
            ok("texto RCS línea de seguridades (011/013/024/065) existe", ekt[0])
            ok("011/013/024/065: excepción de mantenimiento E-K0/E-K0.1 (616/618) con nota ⏳ pendiente de UT y aviso de setas", ekt[1])
            rot = pg.evaluate("""(()=>{const AA=window.RCS_AA||{};const t139=AA['139']||'';
              let cro139='',cro294='';try{cro139=(window.rcsSacarHTML(['139'])||{}).croH||''}catch(e){}
              try{cro294=(window.rcsSacarHTML(['294'])||{}).croH||''}catch(e){}
              return [/4º/.test(t139)&&/E-A10 3\\.1 \\(IN03S\\) ↔ 3\\.2/.test(t139)&&/sacar la PBB ya/i.test(t139),
                /para sacar la PBB ya/i.test(cro139)&&/E-A10/.test(cro139)&&/3\\.2/.test(cro139),
                /para sacar la PBB ya/i.test(cro294)&&/E-A10/.test(cro294)]})()""")
            ok("139: paso 4 excepción mantenimiento con puente E-A10 3.1↔3.2 para sacar la PBB ya", rot[0])
            ok("139: croquis del puente de rotonda en «sacar en servicio ya» (excepción mantenimiento)", rot[1])
            ok("294: croquis del puente de rotonda también en «sacar en servicio ya»", rot[2])
            paa = pg.evaluate("""(()=>{let bak=[];try{bak=inc.slice();inc.length=0;inc.push({id:'t139a',pos:'540',orden:'627909',tipo:'PAS',estado:'abierta',desc:'Pasarela no autoriza en remoto',alCod:'139',fecha:'2026-12-23',agRc:{prioritaria:'Acudir a la rotonda',estado:'no',certeza:99,prioridades:['Acudir a la rotonda']}});
              window.paAgente('t139a');const sc=document.getElementById('sheetc');const h=sc?sc.innerHTML:'';
              const r=[/SACAR EN SERVICIO YA/.test(h)&&/E-A10/.test(h)&&/para sacar la PBB ya/i.test(h), /Guía de campo de la OT/.test(h)];
              try{if(typeof closeSheet=='function')closeSheet()}catch(e){}
              inc.length=0;Array.prototype.push.apply(inc,bak);return r}catch(e){inc.length=0;Array.prototype.push.apply(inc,bak);return [false,String(e)]}})()""")
            ok("hoja del agente (paAgente) incluye «sacar en servicio ya» con paso 4 y croquis de rotonda", paa[0])
            ok("hoja del agente conserva su contenido propio (guía de campo)", paa[1]==True)
            lim = pg.evaluate("""(()=>{const t=c=>{try{const s=window.rcsSacar(c);return s?s.tipo:'(null)'}catch(e){return 'ERR'}};
              return {d113:t('113'),d009:t('009'),n112:t('112'),n114:t('114'),s011:t('011'),s013:t('013'),s024:t('024')}})()""")
            ok("límite de trabajo con puente (113, E-A2 2.4↔2.5) dibuja croquis en «sacar en servicio ya»", lim['d113']=='puente')
            ok("límites/líneas sin puente no dibujan (112/114 soltar-hilo·no-puentea, 011/013/024 línea de seguridades)",
               lim['n112']!='puente' and lim['n114']!='puente' and lim['s011']!='puente' and lim['s013']!='puente' and lim['s024']!='puente')
            dsc = pg.evaluate("""(()=>{let ph='',star=true;try{if(typeof vNew=='function')vNew()}catch(e){}
              const t=document.getElementById('f_desc');const l=t&&t.previousElementSibling;
              const sp=l&&l.querySelector('span');star=!!(sp&&sp.textContent.trim()=='*');ph=(t&&t.placeholder)||'';
              try{if(typeof go=='function')go('track')}catch(e){}
              return [typeof descVacia==='undefined', !star, !/Obligatorio/i.test(ph)]})()""")
            ok("«Descripción de la incidencia» ya NO es obligatoria (sin bloqueo al guardar)", dsc[0])
            ok("campo descripción sin asterisco y con placeholder no obligatorio", dsc[1] and dsc[2])
            pte = pg.evaluate("""(()=>{const bak=inc.slice();let sug=[],anot=[];try{
              inc.length=0;inc.push({id:'t004p',pos:'542',tipo:'PAS',estado:'resuelta',desc:'No traslada',alMag:'004 FC extensión',alCod:'004',fecha:'2026-12-23'});
              window.ptesHoja('t004p');sug=(window.__ptesSug||[]).map(s=>s.que);
              const q=document.getElementById('ptes_q');if(q)q.value='';window.ptesAnota('t004p',-1);
              const i=inc.find(x=>x.id=='t004p');anot=(i&&i.ptes||[]).map(p=>p.que);
              try{if(typeof closeSheet=='function')closeSheet()}catch(e){}
            }catch(e){}inc.length=0;Array.prototype.push.apply(inc,bak);try{go('track')}catch(e){}
              return [sug.length>0 && /E-A8 6\\.1/.test(sug.join('|')), anot.length>0]})()""")
            ok("puentes: hay sugerencia del croquis aunque la OT esté resuelta (vía rcsSacar, no solo segOT)", pte[0])
            ok("puentes: «anotar puesto ahora» con el campo vacío registra la sugerencia (no se queda sin guardar)", pte[1])
            sup = pg.evaluate("""(()=>{try{const i={id:'sm1',pos:'542',tipo:'PAS',estado:'abierta',fecha:'2026-12-24',
                medidas:[{k:'a',ok:true},{k:'b',ok:false},{k:'c',ok:null}]};
              const a1=window.supEval(i).find(x=>x.k=='medicion');
              i.medCerr=i.medidas.length;const a2=window.supEval(i).some(x=>x.k=='medicion');
              i.medidas.push({k:'d',ok:true});const a3=window.supEval(i).some(x=>x.k=='medicion');
              const cerr=Object.assign({id:'sm2',pos:'542',tipo:'PAS',estado:'abierta',fecha:'2026-12-24',medidas:[{k:'a',ok:true}]},{agRc:{fin:true}});
              const a4=window.supEval(cerr).some(x=>x.k=='medicion');
              return [!!a1 && /abierta/i.test(a1.t), !a2, a3, !a4]}catch(e){return [false,false,false,false]}})()""")
            ok("supervisor: avisa de «medición de la ruta abierta» con medidas sin cerrar", sup[0])
            ok("supervisor: «cerrar medición» oculta el aviso y una medida nueva lo reabre", sup[1] and sup[2])
            ok("supervisor: si el agente cierra/resuelve, la caja de medición desaparece", sup[3])
            agd = pg.evaluate("""(()=>{try{const now=Date.now();
              const s={id:'ad1',pos:'542',tipo:'PAS',estado:'abierta',fecha:'2026-12-24',agRc:{fin:true,certeza:99,prioritaria:'x',tsRes:now}};
              const a1=window.supEval(s).find(x=>x.k=='agdiag');
              const rev=Object.assign({},s,{agRcRev:now+1000});const a2=window.supEval(rev).some(x=>x.k=='agdiag');
              const preg={id:'ad2',pos:'542',tipo:'PAS',estado:'abierta',fecha:'2026-12-24',agRc:{preg:'?',fase:1,prioritaria:'x'}};
              const a3=window.supEval(preg).some(x=>x.k=='agdiag');
              return [!!a1 && /sin revisar/i.test(a1.t), !a2, !a3]}catch(e){return [false,false,false]}})()""")
            ok("supervisor: avisa de «diagnóstico del agente sin revisar»", agd[0])
            ok("supervisor: al marcar revisado se oculta; mientras el agente pregunta no sale", agd[1] and agd[2])
            q = pg.evaluate("""(()=>{const i=inc[inc.length-1];const T=[JSON.stringify(window.RCS_AA),pbbPautaSeg('011 Línea',''),JSON.stringify(pbbBucleRutas(i)),JSON.stringify(PLC)].join(' ');
              return [(T.match(/PBB (586|564|542|546|528|579)|OT 6\\d{5}|orden 6\\d{5}/g)||[]),/SOLO para ESTA OT/.test(pbbDiagTexto(i))&&/SOLO para ESTA OT/.test(pbbCtxOT(i)),(window.PBB_REGLAS_VERIFICADAS||[]).some(x=>x[0]=='SOLO-ESTA-OT')]})()""")
            ok("actuaciones sin referencias a otras pasarelas ni OT antiguas", q[0]==[], q)
            sol = pg.evaluate("""(()=>{
              const a={id:'sol1',estado:'abierta',pos:'586',alMag:'011 Línea de seguridades activada',alCod:['011'],desc:'Alarma',act:'RESOLUCIÓN: cable suelto o mal contacto en el bucle (hilos 181, 258). Timbrar la manguera.'};
              const b={id:'sol2',estado:'abierta',pos:'540',desc:'Límite giro traslación izquierda',act:'Soltar el hilo 678 de E-A1 1.1 y anotar'};
              const c={id:'sol3',estado:'abierta',pos:'541',desc:'FC extensión',act:'Puente provisional 6.1 a UT 6.2'};
              return [pbbTipoActuacion(a),pbbTipoActuacion(b),pbbTipoActuacion(c)]})()""")
            gate = pg.evaluate("""(()=>{const g=window.g80AuxGate;
              const ot011='linea de seguridades activada no indica componente cable suelto en el bucle timbrar la manguera e-a8 e-x61';
              const otCam='no se ve la camara de ruedas et-p2 imagen en negro revisar ip y switch';
              return [g('camaras rcs',' CAM ',ot011), g('camaras rcs','CAM',otCam), g('iluminacion de cabina','',ot011), g('hidraulica no sube','',ot011), g('climatizacion de cabina','',otCam)]})()""")
            ok("compuerta: una avería de seguridades NO saca «Cámaras RCS»", gate[0] is False, gate)
            ok("compuerta: una avería de cámaras SÍ saca «Cámaras RCS»", gate[1] is True, gate)
            ok("compuerta: «Iluminación» no sale en una avería de seguridades", gate[2] is False, gate)
            ok("compuerta: una caja no auxiliar (hidráulica) no se filtra", gate[3] is True, gate)
            ok("«cable suelto» de la 011 NO saca «Soltar hilo»", sol[0]=="", sol)
            ok("una actuación de soltar hilo de verdad sí la marca", sol[1]=="cor", sol)
            ok("un puente de verdad se marca como puente", sol[2]=="pte", sol)

            ok("la IA y el agente reciben «solo esta OT»", q[1] and q[2], q)
            t = pg.evaluate("""(()=>{const i=inc[inc.length-1];const R=pbbBucleRutas(i);
              i.medidas=[{k:'ruta:BUCLE-TIMBRE:'+R[0].S.p[0].nodo.slice(0,40),v:'OL',ok:null},{k:'ruta:BUCLE-TIMBRE:'+R[0].S.p[0].nodo.slice(0,40),v:'250 Ω',ok:false}];
              return [R.map(r=>r.S.t),R[1]&&R[1].S.p.some(x=>/CBTH-X61:9/.test(x.nodo))&&/E-A8:UT2/.test(R[1].S.p[0].nodo)&&/E-A8:4\.1/.test(R[1].S.p[R[1].S.p.length-1].nodo),pbbRutas(i).map(r=>r.S.t),pbbRutaEstado(i.id,0).E,
                pbbBucleRutas({id:'q',pos:'1',alMag:'009 Freno de seguridad cabina activado'}).length]})()""")
            ok("bucle de seguridad: timbrado CBTH ↔ pasarela, 24 V de origen a destino y alimentación", t[0]==["1 · Timbrado CBTH ↔ pasarela","2 · 24 V origen → destino","3 · Alimentación 24 V"] and t[1], t)
            ok("timbrado en ohmios: 250 Ω en la vena 9 → fuera (≈0 Ω)", t[3][:1]==[False], t)
            ok("bucle: otras alarmas siguen con su ruta normal", t[4]==0, t)
            pg.evaluate("pbbMedirRuta(inc[inc.length-1].id,1);0"); time.sleep(0.6)
            nb = pg.evaluate("document.querySelectorAll('#sheetc .mrB').length")
            pg.evaluate("[...document.querySelectorAll('#sheetc .mrB')].find(b=>b.dataset.bor=='CBTH-X61').click();0"); time.sleep(0.8)
            bc = pg.evaluate("(()=>{const o=document.getElementById('borCapa');if(!o)return null;const r=o.getBoundingClientRect();return [o.innerText.slice(0,60),!!o.querySelector('.bcon'),o.querySelectorAll('.bcr').length,getComputedStyle(o).zIndex,r.width>0]})()")
            ok("medir la ruta: los borneros abren su ficha con todas las bornas y la medida marcada", nb >= 8 and bc and "CBTH-X61" in bc[0] and bc[1] and bc[2] >= 2 and bc[4], [nb, bc])
            etq = pg.evaluate("""(()=>{const h=window.regleteroHTML?regleteroHTML('P-X53',''):'';const d=document.createElement('div');d.innerHTML=h;
              const g=d.querySelector('.cicg');const chip=d.querySelector('.cict'),lab=d.querySelector('.cicd');
              return [!!g, chip?chip.textContent:'', lab?lab.textContent:'', d.querySelectorAll('.cicg .cicd').length]})()""")
            ok("en el bornero numerado, cada código lleva al lado la descripción del componente en pequeño", bool(etq[0]) and len(etq[2])>0 and etq[3]>=1, etq)
            pg.evaluate("(document.querySelector('#borCapa .bcx')||{click(){}}).click();closeSheet();0"); time.sleep(0.4)
            ok("sin errores de JavaScript en la pauta", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("15 · Voz manos libres")
            pg = nueva(b)
            r = pg.evaluate("['veinticuatro coma uno','23,9','cero','veintitrés con ocho','no hay tensión','24 voltios','hola'].map(pbbNumeroVoz)")
            ok("voz → número (24,1 · 23,9 · 0 · 23,8 · 0 · 24 · nada)", r==[24.1,23.9,0,23.8,0,24,None], r)
            pg.evaluate("""inc.push({id:'z1',orden:'995',pos:'586',tipo:'PAS',estado:'abierta',desc:'004 Límite FC de extensión-retracción',alMag:'004 Límite FC de extensión-retracción',fecha:'2026-12-17'});
              window.__dicho=[];window.pbbHabla=t=>{window.__dicho.push(t);return Promise.resolve()};
              window.__oye=['veinticuatro coma uno','veintitrés con nueve','cero'];window.pbbEscucha=()=>Promise.resolve(window.__oye.shift()||'para');
              go('track','todas');pbbMedirRuta('z1');0""")
            time.sleep(1.2)
            ok("botón «🎙 Manos libres» en Medir la ruta", pg.evaluate("!!document.querySelector('#sheetc .mrVz')"))
            pg.evaluate("pbbManosLibres(true);0"); time.sleep(4)
            E = pg.evaluate("pbbRutaEstado('z1',0)")
            ok("manos libres: dicta 24,1 · 23,9 · 0 y los anota en orden", E["E"][:3]==[True,True,False], E["E"][:3])
            d = pg.evaluate("__dicho")
            ok("manos libres: lee el punto y dice bien / mal", any("Punto 1" in x for x in d) and any("bien" in x for x in d) and any("mal" in x for x in d), d[:4])
            ok("manos libres: dice el fallo localizado y para", any("Fallo localizado" in x for x in d) and not pg.evaluate("!!document.querySelector('#sheetc .mrVz .on')"), d[-1:])
            ok("sin errores de JavaScript en Voz", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("16 · Barra inferior y ajustes")
            pg = nueva(b)
            ok("barra inferior visible en el Panel", pg.evaluate("getComputedStyle(document.getElementById('bbar')).display")=="grid")
            ok("las barras laterales siguen", pg.evaluate("!!document.getElementById('navtab')||!!document.getElementById('navdtab')"))
            pg.click("#bbar [data-k=seg]"); time.sleep(1)
            ok("Seguimiento desde la barra (y marcado)", pg.evaluate("view")=="track" and pg.evaluate("document.querySelector('#bbar [data-k=seg]').classList.contains('on')"))
            pg.click("#bbar [data-k=panel]"); time.sleep(1)
            ok("Panel desde la barra", pg.evaluate("view")=="dash")
            pg.click("#bbar [data-k=sos]"); time.sleep(1.5)
            ok("SOS desde la barra abre la Actuación", pg.evaluate("!!document.getElementById('sr_p')"))
            ok("la barra se oculta con la hoja abierta", pg.evaluate("getComputedStyle(document.getElementById('bbar')).display")=="none")
            pg.evaluate("closeSheet();0"); time.sleep(0.8)
            pg.click("#bbar [data-k=mas]"); time.sleep(0.8)
            t = pg.evaluate("document.getElementById('sheetc').textContent")
            ok("«Más» con relevo, puentes, QR, preventivo, planos y ajustes", all(x in t for x in ["Parte de relevo","Puentes puestos","Escanear PBB","Preventivo","Planos","Botones grandes","Alto contraste"]))
            pg.evaluate("document.querySelector('#bbmas input[data-aj=big]').click();document.querySelector('#bbmas input[data-aj=con]').click();0"); time.sleep(0.3)
            ok("ajustes: botones grandes y alto contraste", pg.evaluate("document.documentElement.classList.contains('uiBig')&&document.documentElement.classList.contains('uiCon')"))
            pg.evaluate("document.querySelector('#bbmas input[data-aj=bar]').click();0"); time.sleep(0.3)
            ok("ajustes: quitar la barra inferior", not pg.evaluate("document.documentElement.classList.contains('bbarOn')"))
            pg.evaluate("localStorage.removeItem('pbb_ui_barra');localStorage.removeItem('pbb_ui_grandes');localStorage.removeItem('pbb_ui_contraste');pbbUiAplica();closeSheet();0")
            ok("sin errores de JavaScript en la barra", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("17 · Barras laterales compactas")
            pg = nueva(b)
            time.sleep(1)
            pg.evaluate("window.__hk=[];const n=document.getElementById('nav');new MutationObserver(()=>__hk.push(n.style.getPropertyValue('--hkS'))).observe(n,{attributes:true,attributeFilter:['style']});0")
            pg.evaluate("document.getElementById('navtab').click();0"); time.sleep(1.2)
            ok("al abrir la barra lateral no cambia el tamaño (sin temblor)", pg.evaluate("__hk.length")==0, pg.evaluate("__hk"))
            r = pg.evaluate("(()=>{const n=document.getElementById('nav');return [n.scrollHeight,n.clientHeight,n.querySelectorAll(':scope>button').length]})()")
            ok("barra lateral izquierda: todos los botones caben sin desplazar", r[0]<=r[1]+1 and r[2]>=10, r)
            ok("con la barra lateral abierta, la barra inferior se oculta", pg.evaluate("getComputedStyle(document.getElementById('bbar')).display")=="none")
            pg.evaluate("document.getElementById('navbg')&&document.getElementById('navbg').click();0"); time.sleep(0.6)
            pg.evaluate("""(()=>{let hk=document.getElementById('hk');if(!hk){hk=document.createElement('div');hk.id='hk';hk.style.display='none';document.body.appendChild(hk)}
              const sv='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>';
              hk.innerHTML='<div class="hk2">'+['Técnico','Operador','Turno','Admin','Gestión','Actualizar'].map(t=>'<button class="hki" type="button">'+sv+'<span>'+t+'</span></button>').join('')+'</div>'})();0""")
            time.sleep(2.5); pg.evaluate("modosAbre();0"); time.sleep(1.2)
            d = pg.evaluate("(()=>{const n=document.getElementById('navd');const it=[...n.querySelectorAll('.hki')];return {sh:n.scrollHeight,ch:n.clientHeight,n:it.length,cols:getComputedStyle(n).gridTemplateColumns,cort:it.filter(e=>{const s=e.querySelector('span');return s&&s.scrollWidth>e.clientWidth-4}).map(e=>e.textContent.trim()),min:Math.min(...it.map(e=>{const s=e.querySelector('span');return s?parseFloat(getComputedStyle(s).fontSize):99}))}})()")
            ok("barra derecha en dos columnas con todos los botones a la vista", d["sh"]<=d["ch"]+1 and d["n"]>=12 and len(d["cols"].split())==2, d)
            ok("barra derecha: ningún texto cortado y letra de 8,5 px o más", not d["cort"] and d["min"]>=8.5, d)
            pg.evaluate("modosCierra();document.getElementById('navtab').click();0"); time.sleep(1.3)
            e = pg.evaluate("(()=>{const f=id=>{const n=document.getElementById(id);const b=n.querySelector(':scope>button,:scope>.hki');return [n.offsetHeight,n.offsetWidth,b.offsetWidth,Math.round(parseFloat(getComputedStyle(b.querySelector('svg')).width)),getComputedStyle(n).gridTemplateColumns.split(' ').length]};return [f('nav'),f('navd')]})()")
            ok("las dos barras iguales: altura, ancho, botón, icono y dos columnas", e[0]==e[1] and e[0][4]==2, e)
            ok("sin errores de JavaScript en barras laterales", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("18 · Registro de errores")
            pg = nueva(b)
            pg.evaluate("setTimeout(()=>{null.prueba},5);0"); time.sleep(0.6)
            ok("un error de JavaScript queda en la cola", any("prueba" in e["mensaje"] for e in errores_js(pg)))
            pg.close()

            print("19 · Índice ascendente, Seguridad la 1 y LMRA por tipo con Sí/No")
            pg = nueva(b)
            r = pg.evaluate("""(()=>{
              const app=document.getElementById('app');app.className='';app.innerHTML='';
              const cab=document.createElement('div');cab.className='card';cab.style.display='block';cab.innerHTML='<h3>Guía de campo</h3>';app.appendChild(cab);
              function box(k,tit){const d=document.createElement('details');d.className='card gd';d.setAttribute('data-k',k);d.open=true;d.style.display='block';d.innerHTML='<summary><b>'+tit+'</b></summary><div style=\"min-height:20px\">x</div>';app.appendChild(d);return d}
              /* estado ADVERSARIO (como al asignar una OT): el aviso «Guía 90%» y el 🔑 bypass van ANTES de Seguridad */
              const av=document.createElement('div');av.id='g80av';av.style.display='block';av.innerHTML='aviso';app.appendChild(av);
              const rb=document.createElement('details');rb.className='rbyp rbtop';rb.open=true;rb.style.display='block';rb.innerHTML='<summary><b>🔑 bypass</b></summary><div>x</div>';app.appendChild(rb);
              const seg=box('SEG','⚠️ Seguridad antes de intervenir');  /* a propósito NO la primera */
              box('BBB','Caja tres');box('CCC','Caja cuatro');box('DDD','Caja cinco');
              const prev=view,pt=(typeof gTipo!='undefined'?gTipo:''),po=(typeof gOT!='undefined'?gOT:'');view='tec';gTipo='HZ';gOT='d1';
              window.pbbOrdena&&window.pbbOrdena();   /* coloca Seguridad la primera, físicamente */
              window.pbbIndice&&window.pbbIndice();    /* numera en orden de pantalla */
              window.pbbLMRA&&window.pbbLMRA();        /* LMRA del tipo HZ */
              const r={segPrimera:(seg.previousElementSibling&&seg.previousElementSibling.id)==='g80av',  /* solo el aviso (no numerado) delante */
                colorBlanco:(()=>{const s=seg.querySelector(':scope>summary>.gnum');return !!s&&getComputedStyle(s).color==='rgb(255, 255, 255)'})(),
                seg:seg.getAttribute('data-gidn'),
                btns:[...document.querySelectorAll('#gidx button b')].map(b=>b.textContent),
                first:((document.querySelector('#gidx button span')||{}).textContent||''),
                gidxEnCab:!!cab.querySelector(':scope>#gidx'),
                lmra:!!seg.querySelector(':scope>.lmra'),
                filas:seg.querySelectorAll(':scope>.lmra .lmrac').length,
                sino:[...seg.querySelectorAll(':scope>.lmra .lmrac')].every(f=>f.querySelectorAll('.lmrasn button').length===2),
                tipoHZ:/Convertidor 400 Hz/.test(seg.querySelector(':scope>.lmra').textContent),
                lmraPrimero:seg.querySelector(':scope>summary').nextElementSibling.classList.contains('lmra')};
              /* marca un NO → debe saltar la ventana STOP parpadeante */
              const no=seg.querySelector(':scope>.lmra .lmrasn button[data-v=\"no\"]');no.click();
              r.stopVisible=document.getElementById('lmrastop').classList.contains('on');
              r.filaNo=no.closest('.lmrac').classList.contains('lmno');
              /* «Parar el trabajo» → cierra y marca trabajo detenido */
              document.querySelector('.lmrastopp').click();
              r.stopCerrada=!document.getElementById('lmrastop').classList.contains('on');
              r.detenido=seg.querySelector(':scope>.lmra').classList.contains('lmrapar');
              /* estabilidad: recomponer dos veces no cambia el índice y todas siguen numeradas */
              const h1=document.getElementById('gidx').innerHTML;
              window.pbbRecompone&&window.pbbRecompone();window.pbbRecompone&&window.pbbRecompone();
              r.estable=(document.getElementById('gidx').innerHTML===h1);
              r.numeradasTodas=[...app.children].filter(e=>e!==cab&&e.id!='gidx'&&e.matches&&e.matches('details.gd')).every(e=>!!e.getAttribute('data-gidn'));
              /* el número es un ELEMENTO real visible (.gnum), no un ::before que el tema taparía */
              r.gnumVisibles=[...app.children].filter(e=>e!==cab&&e.id!='gidx'&&e.matches&&e.matches('details.gd')).every(e=>{const h=e.querySelector(':scope>summary')||e;const s=h.querySelector(':scope>.gnum');return !!(s&&s.textContent&&s.offsetWidth>0)});
              /* sin OT asignada (guía completa): el LMRA NO debe aparecer */
              gOT='';window.pbbLMRA&&window.pbbLMRA();
              r.lmraSinOT=!seg.querySelector(':scope>.lmra');
              view=prev;gTipo=pt;gOT=po;return r})()""")
            ok("Seguridad es la nº 1 aunque el aviso 90% y el 🔑 bypass vayan delante al asignar la OT", r["segPrimera"] and r["seg"] == "1", r)
            ok("índice ascendente: Seguridad es la nº 1 y los números van 1..N", r["seg"] == "1" and r["btns"] == ["1", "2", "3", "4", "5"] and r["first"].startswith("Seguridad"), r)
            ok("el número del círculo de la caja se ve en blanco", r["colorBlanco"], r)
            ok("el índice va en la cabecera, separado de las cajas", r["gidxEnCab"], r)
            ok("LMRA por tipo: en una avería HZ sale el punto del convertidor 400 Hz", r["lmra"] and r["tipoHZ"] and r["filas"] >= 8 and r["lmraPrimero"], r)
            ok("cada punto del LMRA tiene dos check (Sí/No)", r["sino"], r)
            ok("marcar «No» abre la ventana STOP parpadeante", r["stopVisible"] and r["filaNo"], r)
            ok("«Parar el trabajo» cierra el STOP y marca trabajo detenido", r["stopCerrada"] and r["detenido"], r)
            ok("guía estable: recomponer no cambia el índice y todas las cajas quedan numeradas", r["estable"] and r["numeradasTodas"], r)
            ok("el número de cada caja es un elemento real visible (.gnum), no tapado por el tema", r["gnumVisibles"], r)
            ok("sin OT asignada (guía completa) el LMRA no aparece", r["lmraSinOT"], r)
            rb = pg.evaluate("""(()=>{
              const app=document.getElementById('app');const prev=view;view='tec';
              window.pbbRecompone&&window.pbbRecompone();
              const antes=(document.getElementById('gidx')||{}).childElementCount||0;
              window.__agBusy=true;  /* IA/agente trabajando */
              const d=document.createElement('details');d.className='card gd';d.setAttribute('data-k','ZZZ');d.open=true;d.style.display='block';d.innerHTML='<summary><b>Caja extra</b></summary><div style=\"min-height:20px\">x</div>';app.appendChild(d);
              window.pbbRecompone&&window.pbbRecompone();window.pbbRecompone&&window.pbbRecompone();
              const durante=(document.getElementById('gidx')||{}).childElementCount||0;
              window.__agBusy=false;
              window.pbbRecompone&&window.pbbRecompone();
              const despues=(document.getElementById('gidx')||{}).childElementCount||0;
              view=prev;return {antes,durante,despues}})()""")
            ok("mientras la IA trabaja la guía no se recompone (sin saltos); al terminar, sí", rb["durante"] == rb["antes"] and rb["despues"] > rb["antes"], rb)
            ok("sin errores de JavaScript en índice/LMRA", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("20 · Supervisor activo · recálculo automático al cambiar la OT")
            pg = nueva(b)
            pg.evaluate("""(()=>{
              window.__vig=[];window.rcActualiza=id=>{window.__vig.push(id)};window.rcEnMarcha=()=>false;
              inc.length=0;
              inc.push({id:'sv1',orden:'993',pos:'542',tipo:'PAS',estado:'abierta',desc:'011 Línea de seguridades activada',alMag:'011',alCod:['011'],obs:'',act:'',resClaude:{txt:'RESOLUCIÓN ANTERIOR de prueba. '.repeat(12),ts:Date.now()}});
              gOT='sv1';try{gSyncOT='sv1'}catch(e){}
              if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();})()""")
            time.sleep(3)  # el supervisor toma la línea base
            base = pg.evaluate("window.__vig.length")
            pg.evaluate("(()=>{const i=inc.find(x=>x.id=='sv1');i.obs='Medido 0 V en E-X61:9';window.pbbVigila&&window.pbbVigila();})()")
            time.sleep(7)  # rebote de 5 s + margen
            tras = pg.evaluate("window.__vig.slice()")
            ok("sin cambios no recalcula; al cambiar la ficha el supervisor relanza el recálculo solo", base == 0 and tras == ["sv1"], [base, tras])
            pg.evaluate("(()=>{const i=inc.find(x=>x.id=='sv1');window.__vig.length=0;i.act='\\n\\nRESOLUCIÓN:\\nDiagnóstico final: X';window.pbbVigila&&window.pbbVigila();})()")
            time.sleep(7)
            solo = pg.evaluate("window.__vig.length")
            ok("el texto que escribe la propia IA (RESOLUCIÓN) no provoca un recálculo en bucle", solo == 0, solo)
            pg.evaluate("(()=>{const i=inc.find(x=>x.id=='sv1');window.__vig.length=0;i.fotosMag=['historico:fotos-actuaciones/x.jpg'];i.fotoMagT=new Date().toISOString();window.pbbVigila&&window.pbbVigila();})()")
            time.sleep(7)
            foto = pg.evaluate("window.__vig.slice()")
            ok("una foto nueva de la Magelis / alarmas relanza el recálculo", foto == ["sv1"], foto)
            ok("sin errores de JavaScript en el supervisor", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("20b · Editar OT · las fotos de la Magelis de la primera actuación aparecen y se pueden quitar/añadir")
            pg = nueva(b)
            pg.evaluate("""(()=>{
              window.confirm=()=>true;
              inc.length=0;
              inc.push({id:'fm1',orden:'994',pos:'512',tipo:'PAS',estado:'abierta',desc:'Avería',
                fotosMag:['historico:fotos-actuaciones/a.jpg','historico:fotos-actuaciones/b.jpg'],fotoMag:'historico:fotos-actuaciones/a.jpg'});
              editar('fm1');})()""")
            time.sleep(0.8)  # el MutationObserver inyecta #magbox
            r = pg.evaluate("""(()=>{const b=document.getElementById('magbox');
              return {hay:!!b, tras_e_d:!!b, n:b?b.querySelectorAll('.magt').length:-1,
                anadeFn:typeof window.fotosMagAnade=='function', quitaFn:typeof window.fotosMagQuita=='function'}})()""")
            ok("al editar la OT aparece la caja de fotos de la Magelis", r.get("hay") is True, r)
            ok("muestra las 2 fotos de la primera actuación guardadas en la OT", r.get("n") == 2, r)
            ok("existen los helpers para añadir y quitar fotos de la Magelis", r.get("anadeFn") and r.get("quitaFn"), r)
            pg.evaluate("window.fotosMagQuita('fm1',0)")
            time.sleep(0.4)
            r2 = pg.evaluate("(()=>({n:(window.fotosMagDe(inc.find(x=>x.id=='fm1'))||[]).length, box:(document.querySelectorAll('#magbox .magt').length)}))()")
            ok("quitar una foto la elimina de la OT y de la caja del editor", r2.get("n") == 1 and r2.get("box") == 1, r2)
            ok("sin errores de JavaScript al editar las fotos de la Magelis", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("21 · Geofencing · distancia, entrar/salir con histéresis, presencia y cierre")
            pg = nueva(b)
            r = pg.evaluate("""(()=>{
              const G=window.pbbGeo;if(!G)return {noGeo:true};
              const ev=[];
              addEventListener('pbbgeo:enter',e=>ev.push('IN:'+e.detail.pos));
              addEventListener('pbbgeo:exit',e=>ev.push('OUT:'+e.detail.pos));
              G._set('542',40.47000,-3.56000,15,35);         /* radio 15 entrar / 35 salir */
              const d0=Math.round(G.dist(40.47,-3.56,40.47,-3.56));
              G._gps(40.50,-3.56);        const lejos=G.presente('542').ok;   /* ~3 km → fuera */
              G._gps(40.47000,-3.56000);  const dentro=G.presente('542');      /* mismo punto → dentro */
              G._gps(40.47000+0.000225,-3.56000); const sigue=G.actual;        /* ~25 m: entre 15 y 35 → sigue dentro */
              G._gps(40.47000+0.00045,-3.56000);  const fuera=G.actual;        /* ~50 m → sale */
              G._gps(40.50,-3.56);G.marcaQR('542'); const porQR=G.presente('542'); /* QR vale aunque el GPS esté lejos */
              /* puerta de cierre: OT abierta lejos de su PBB pide confirmación y NO cierra si se cancela */
              G._set('99',40.47,-3.56,15,35);G._gps(40.50,-3.56);
              inc.length=0;inc.push({id:'g1',pos:'99',estado:'abierta',desc:'x'});
              let asked='';window.confirm=m=>{asked=m;return false};
              const envuelta=!!(window.cerrar&&window.cerrar.__geo);
              try{window.cerrar('g1')}catch(e){}
              const sigueAbierta=(inc.find(x=>x.id=='g1')||{}).estado=='abierta';
              return {d0,lejos,dentro:dentro.ok,via:dentro.via,sigue,fuera,porOk:porQR.ok,porVia:porQR.via,ev,envuelta,asked,sigueAbierta}})()""")
            ok("hay módulo de geofencing (window.pbbGeo)", not r.get("noGeo"), r)
            ok("distancia haversine = 0 m en el mismo punto", r.get("d0") == 0, r)
            ok("lejos no hay presencia; en el mismo punto sí (vía GPS)", r.get("lejos") is False and r.get("dentro") is True and r.get("via") == "GPS", r)
            ok("histéresis: a ~25 m sigue dentro; a ~50 m sale", r.get("sigue") == "542" and r.get("fuera") is None, r)
            ok("entrar/salir emiten evento una vez cada uno", r.get("ev") == ["IN:542", "OUT:542"], r)
            ok("el QR cuenta como presencia aunque el GPS esté lejos", r.get("porOk") is True and r.get("porVia") == "QR", r)
            ok("la puerta de cierre avisa y no cierra la OT si estás lejos y cancelas", r.get("envuelta") and "No pareces estar" in (r.get("asked") or "") and r.get("sigueAbierta") is True, r)
            ok("sin errores de JavaScript en geofencing", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("21b · Indicador GPS en la cabecera, centrado bajo el título (v1396)")
            pg = nueva(b)
            time.sleep(1.2)  # el header (#hk/#hkgeo) se construye al cargar
            r = pg.evaluate("""(()=>{const G=window.pbbGeo;if(!G)return {noGeo:true};
              try{G.habilita()}catch(e){}
              G._set('537',40.47,-3.56,15,35);
              G._gps(40.47000+0.000090,-3.56000);   /* ~10 m dentro */
              window.pbbGeoPinta&&window.pbbGeoPinta();
              const host=document.getElementById('hkgeo');
              const el=document.getElementById('pbbGeoInd');
              return {
                hayHost:!!host,
                hostEnHeader:!!(host&&host.closest('header')),
                hayInd:!!el,
                dentroDelHost:!!(el&&host&&el.parentNode===host),
                noFlotante:!!(el&&!el.classList.contains('flot')),
                encendido:!!(el&&el.classList.contains('on')),
                centrado:!!(host&&getComputedStyle(host).justifyContent==='center'),
                texto:el?el.textContent.replace(/\\s+/g,' ').trim():''
              }})()""")
            ok("hay contenedor #hkgeo dentro de la cabecera", r.get("hayHost") and r.get("hostEnHeader"), r)
            ok("el indicador GPS se pinta dentro de la cabecera (no flotante abajo)", r.get("hayInd") and r.get("dentroDelHost") and r.get("noFlotante"), r)
            ok("queda centrado y muestra la PBB actual", r.get("centrado") and r.get("encendido") and ("En PBB 537" in (r.get("texto") or "")), r)
            # simula la reconstrucción del header (que recrea #hkgeo vacío): pbbGeoPinta re-engancha el indicador
            r3 = pg.evaluate("""(()=>{const el=document.getElementById('pbbGeoInd');if(el)el.remove();
              window.pbbGeoPinta&&window.pbbGeoPinta();
              const host=document.getElementById('hkgeo');const e2=document.getElementById('pbbGeoInd');
              return {dentro:!!(e2&&host&&e2.parentNode===host), texto:e2?e2.textContent.replace(/\\s+/g,' ').trim():''}})()""")
            ok("tras recrearse la cabecera, el indicador se re-engancha solo", r3.get("dentro") and ("En PBB 537" in (r3.get("texto") or "")), r3)
            ok("sin errores de JavaScript con el indicador GPS en la cabecera", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("21c · La cabecera siempre fija arriba (no se oculta al hacer scroll) (v1396)")
            pg = nueva(b)
            # muchas OT abiertas para que la página tenga scroll
            pg.evaluate("""(()=>{inc.length=0;for(let i=0;i<40;i++)inc.push({id:'h'+i,orden:String(900+i),pos:'5'+(10+i),tipo:'PAS',estado:'abierta',desc:'Prueba de scroll '+i,fecha:'2026-12-22'});
              try{sv('pbb_inc',inc)}catch(e){}try{render&&render()}catch(e){}try{go&&go('dash')}catch(e){}})()""")
            time.sleep(1.5)
            r = pg.evaluate("""(()=>{const h=document.querySelector('header');if(!h)return {noH:true};
              const pos=getComputedStyle(h).position;
              const padTop=parseInt(getComputedStyle(document.body).paddingTop)||0;
              const alturaH=Math.round(h.getBoundingClientRect().height);
              return {pos, padTop, alturaH, scrollable:document.documentElement.scrollHeight>innerHeight}})()""")
            ok("la cabecera es position:fixed", r.get("pos") == "fixed", r)
            ok("el body reserva su espacio (padding-top ≈ altura de la cabecera)", r.get("padTop", 0) > 0 and abs(r.get("padTop", 0) - r.get("alturaH", 0)) <= 4, r)
            # scroll fuerte y comprobar que la cabecera sigue pegada arriba y visible
            r2 = pg.evaluate("""(()=>{window.scrollTo(0,1500);return new Promise(res=>setTimeout(()=>{
              const h=document.querySelector('header');const q=h.getBoundingClientRect();
              res({top:Math.round(q.top), visible:q.top<=1 && q.bottom>10, sy:Math.round(window.scrollY)})},150))})()""")
            ok("tras hacer scroll la cabecera sigue pegada arriba y visible", r2.get("visible") and abs(r2.get("top", 99)) <= 2, r2)
            ok("sin errores de JavaScript con la cabecera fija", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("22 · Barra lateral · arrastrar el dedo marca el botón y lo pulsa (v1369: listeners solo durante el arrastre)")
            pg = nueva(b, tactil=True)
            pg.evaluate("(()=>{const n=document.getElementById('nav');if(n){n.classList.add('abre');const g=document.getElementById('navbg');if(g)g.classList.add('abre')}})()")
            time.sleep(0.8)  # la barra se desliza en 0,32 s
            r = pg.evaluate("""(()=>{const n=document.getElementById('nav');if(!n)return {noNav:true};
              const bs=[...n.querySelectorAll('button')].filter(x=>x.offsetParent).filter(x=>{const q=x.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&q.top>=0&&q.bottom<=innerHeight&&q.width>0});
              if(bs.length<2)return {pocos:bs.length};window.__clk=[];
              bs.forEach((x,i)=>x.addEventListener('click',()=>window.__clk.push(i)));
              const a=bs[0].getBoundingClientRect(),ax=a.left+a.width/2;
              const k=bs.findIndex((x,i)=>{if(i===0)return false;const q=x.getBoundingClientRect();return Math.abs(q.left+q.width/2-ax)<12&&q.top>a.top+4});
              if(k<0)return {sinVecino:true};
              const c=bs[k].getBoundingClientRect();
              return {x:ax,y0:a.top+a.height/2,x1:ax,y1:c.top+c.height/2,k:k}})()""")
            ok("hay barra izquierda con botones", not r.get("noNav") and not r.get("pocos"), r)
            ok("hay un botón justo debajo del primero (misma columna)", not r.get("sinVecino") and "k" in r, r)
            if not r.get("noNav") and not r.get("pocos") and "k" in r:
                cdp = pg.context.new_cdp_session(pg)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": r["x"], "y": r["y0"]}]})
                time.sleep(0.1)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": r["x1"], "y": r["y1"]}]})
                time.sleep(0.15)
                marcado = pg.evaluate("(()=>{const b=[...document.querySelectorAll('#nav button')].filter(x=>x.offsetParent);const k=%d;return b.length>k&&b[k].classList.contains('nvz1')})()" % r["k"])
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                time.sleep(0.6)
                clics = pg.evaluate("window.__clk")
                ok("al arrastrar el dedo, el botón bajo el dedo queda marcado", marcado, r)
                ok("al soltar sobre el botón, se pulsa ese botón", clics == [r["k"]], clics)
                ok("sin errores de JavaScript en la barra", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("23 · Chat del agente · abrir un apartado con un solo toque (v1370: iOS necesitaba dos)")
            pg = nueva(b, tactil=True)
            tiene = pg.evaluate("typeof window.agFormatea=='function' && typeof window.__agAbre=='function' && typeof window.__agLog=='function'")
            ok("el chat del agente expone agFormatea/__agAbre/__agLog", tiene)
            if tiene:
                pg.evaluate("window.__agAbre()")
                time.sleep(0.4)
                pg.evaluate("(()=>{const log=window.__agLog();const d=document.createElement('div');d.className='pbb-agent-msg pbb-agent-ai agf-on';d.append(window.agFormatea('## HECHOS DE CAMPO\\nTexto del cuerpo.\\n\\n## ACTUACION\\nHacer esto.'));log.appendChild(d)})()")
                time.sleep(0.2)
                n = pg.evaluate("document.querySelectorAll('#pbb-agent-log details.agf-s').length")
                ok("la respuesta se parte en apartados plegables", n >= 2, n)
                # un apartado cerrado se abre con UN solo toque
                pg.evaluate("[...document.querySelectorAll('#pbb-agent-log details.agf-s')].forEach(x=>x.open=false)")
                pg.locator("#pbb-agent-log details.agf-s").first.locator("summary").tap()
                time.sleep(0.3)
                abierto = pg.evaluate("[...document.querySelectorAll('#pbb-agent-log details.agf-s')][0].open")
                ok("un toque en la cabecera abre el apartado", abierto)
                # un 2º toque lo cierra
                pg.locator("#pbb-agent-log details.agf-s").first.locator("summary").tap()
                time.sleep(0.3)
                cerrado = pg.evaluate("![...document.querySelectorAll('#pbb-agent-log details.agf-s')][0].open")
                ok("un 2º toque en la cabecera lo cierra", cerrado)
                # tocar el cuerpo no cierra el apartado
                pg.evaluate("[...document.querySelectorAll('#pbb-agent-log details.agf-s')].forEach(x=>x.open=true)")
                pg.locator("#pbb-agent-log details.agf-s").first.locator(".agf-b p").first.tap()
                time.sleep(0.3)
                sigue = pg.evaluate("[...document.querySelectorAll('#pbb-agent-log details.agf-s')][0].open")
                ok("tocar el cuerpo no cierra el apartado", sigue)
                ok("sin errores de JavaScript en el chat del agente", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("24 · Chat del agente · al abrir una OT nueva se resetea el chat anterior (v1371)")
            pg = nueva(b)
            listo = pg.evaluate("!!document.getElementById('pbb-agent-launch') && typeof window.pbbAgenteOT=='function' && typeof window.__agOT=='function'")
            ok("el agente arranca con panel y API", listo)
            if listo:
                pg.evaluate("(()=>{inc.length=0;inc.push({id:'A',orden:'900',pos:'500',tipo:'PAS',estado:'abierta',desc:'OT A'});inc.push({id:'B',orden:'901',pos:'501',tipo:'HZ',estado:'abierta',desc:'OT B'})})()")
                pg.evaluate("window.pbbAgenteOT('A')"); time.sleep(1.5)
                a = pg.evaluate("window.__agOT()")
                ok("se muestra la OT A", a == "A", a)
                # se abre OT nueva B y se reabre el agente con la lengüeta
                pg.evaluate("document.getElementById('pbb-agent-close').click()"); time.sleep(0.4)
                pg.evaluate("gOT='B';try{gSyncOT='B'}catch(e){}")
                pg.evaluate("document.getElementById('pbb-agent-launch').click()"); time.sleep(1.5)
                bb = pg.evaluate("window.__agOT()")
                ok("al abrir el agente con la OT nueva B, el chat se resetea a B (no el de A)", bb == "B", bb)
                # sin OT abierta, se conserva el chat en curso (B)
                pg.evaluate("document.getElementById('pbb-agent-close').click()"); time.sleep(0.4)
                pg.evaluate("gOT='';try{gSyncOT=''}catch(e){}")
                pg.evaluate("document.getElementById('pbb-agent-launch').click()"); time.sleep(1.0)
                cc = pg.evaluate("window.__agOT()")
                ok("sin OT abierta, se conserva el chat en curso (B)", cc == "B", cc)
                ok("sin errores de JavaScript al cambiar de OT", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("25 · Preventivo · 25/12/2026 (Navidad) es festivo (v1372)")
            pg = nueva(b)
            fest = pg.evaluate("(()=>{const F=window.MANT_FESTIVOS||{};return {nav:F['2026-12-25']||'', reyes:F['2027-01-06']||''}})()")
            ok("25/12/2026 marcado como festivo 'Navidad'", fest.get("nav") == "Navidad", fest)
            ok("se conserva el festivo de Reyes (06/01/2027)", fest.get("reyes") == "Reyes", fest)
            pg.close()

            print("26 · Planos · allPdf no revienta si el almacenamiento devuelve data nula (v1372)")
            pg = nueva(b)
            r = pg.evaluate("(async()=>{try{const l=await window.allPdf();return Array.isArray(l)?('ok:'+l.length):'no-array'}catch(e){return 'throw:'+(e&&e.message)}})()")
            ok("window.allPdf() resuelve a una lista sin lanzar error", str(r).startswith("ok:"), r)
            ok("abrir Planos no deja errores de JavaScript", (pg.evaluate("(async()=>{try{go('plans');await new Promise(r=>setTimeout(r,800));return true}catch(e){return false}})()") or True) and not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("27 · Red de seguridades · modelo, cobertura, pasos y vista (v1373)")
            pg = nueva(b)
            api = pg.evaluate("['pbbRedSeg','pbbRedChain','pbbRedPasos','pbbRedCobertura','pbbRedCtx','pbbRedVista','pbbRedCierra'].every(f=>typeof window[f]=='function')")
            ok("la API de la red de seguridades está disponible", api)
            cob = pg.evaluate("window.pbbRedCobertura()")
            ok("construye cadenas de la línea de seguridades desde CABLEADO", cob.get("cadenas", 0) >= 15 and cob.get("nodos", 0) > 0, cob)
            ok("hay al menos una cadena validada en campo (línea/E-K0, alimentación, bordes)", cob.get("validado", 0) >= 1, cob)
            ok("los antiatrapamientos quedan como 'en revisión' (pendiente)", cob.get("pendiente", 0) >= 1, cob)
            pasos = pg.evaluate("window.pbbRedPasos('F.C. TRASLACION')")
            ok("pbbRedPasos devuelve pasos con medida y valor esperado", bool(pasos) and len(pasos.get("pasos", [])) >= 2 and "24" in (pasos["pasos"][1]["esperado"]), pasos and pasos.get("conf"))
            # v1398: en los borneros intermedios el punto a medir lleva el nº de borna (H-X51:11)
            borna = pg.evaluate("""(()=>{const S=window.pbbRedSeg();let hx=false,anyB=false,medOK=false;
              for(const c of S){const ch=window.pbbRedChain(c.clave);if(!ch)continue;
                for(const p of ch.pasos){const pt=p.punto||"";
                  if(/H-X51:\\d+/.test(pt)){hx=true;if(/Medir VDC entre H-X51:\\d+/.test(p.medir||""))medOK=true;}
                  if(/-X\\d+:\\d+/.test(pt))anyB=true;}}
              return {hx,anyB,medOK}})()""")
            ok("en el bornero intermedio H-X51 el punto a medir lleva el nº de borna (H-X51:11)", borna.get("hx") is True, borna)
            ok("en general los borneros intermedios muestran su borna (BORNERO:nn)", borna.get("anyB") is True, borna)
            ok("la medida referencia el bornero con su borna (Medir VDC entre H-X51:nn)", borna.get("medOK") is True, borna)
            ctx = pg.evaluate("window.pbbRedCtx('011 Línea de seguridades activada')")
            ok("pbbRedCtx da la secuencia de confirmación para el agente", isinstance(ctx, str) and "RED DE SEGURIDADES" in ctx, (ctx or "")[:60])
            ok("pbbRedCtx incluye la alimentación soldada del grafo (hasta E-V3) para el agente y la IA", isinstance(ctx, str) and "ALIMENTACIÓN 24 V" in ctx and "E-V3" in ctx, (ctx or "")[-120:])
            vis = pg.evaluate("(()=>{window.pbbRedVista();const c=document.getElementById('rsCapa');const n=c?c.querySelectorAll('details.rsC').length:0;window.pbbRedCierra();return {ab:!!c&&n>0,cerr:c&&c.style.display=='none'}})()")
            ok("la vista de seguimiento abre con cadenas y cierra", vis.get("ab") and vis.get("cerr"), vis)
            lan = pg.evaluate("(()=>{try{abreAnalisis();const r=document.getElementById('simRed');if(!r)return {no:1};r.click();const c=document.getElementById('rsCapa');const ab=!!c&&c.style.display=='block';try{pbbRedCierra()}catch(e){};try{cierraAnalisis()}catch(e){};return {ab}}catch(e){return {err:String(e)}}})()")
            ok("el Check (simulador eléctrico) tiene el lanzador de la Red de seguridades", lan.get("ab") is True, lan)
            ok("sin errores de JavaScript en la red de seguridades", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("28 · Grafo eléctrico + motor de propagación (localizar el corte) (v1374)")
            pg = nueva(b)
            api = pg.evaluate("['pbbGrafo','pbbGrafoNodo','pbbGrafoCadena','pbbCorte','pbbGrafoCobertura'].every(f=>typeof window[f]=='function')")
            ok("la API del grafo y el motor está disponible", api)
            g = pg.evaluate("window.pbbGrafo()")
            ok("el grafo une entradas, borneros y componentes en un solo grafo", g.get("nodos",0) > 300 and g.get("borneros",0) > 50 and g.get("componentes",0) > 20 and g.get("cadenas",0) > 100, g)
            cad = pg.evaluate("window.pbbGrafoCadena('E-A8|5.1|68')")
            ok("una cadena se ordena de la entrada del PLC al elemento", bool(cad) and cad[0]["tipo"] == "plc" and any("H-S1" in n["label"] for n in cad), [n["label"] for n in (cad or [])][:3])
            dA = pg.evaluate("window.pbbCorte('E-A8|5.1|68', %s)" % json.dumps({"1":"v","2":"v","3":"v","4":"0"}))
            ok("localiza el corte entre 24V y 0V adyacentes con confianza alta", dA.get("corte") and dA["confianza"]=="alta" and "H-S1" in dA["corte"]["entre"][0], dA.get("corte"))
            dB = pg.evaluate("window.pbbCorte('E-A8|5.1|68', %s)" % json.dumps({"1":"v","5":"0"}))
            ok("con medidas no adyacentes propone la siguiente medida (bisección)", dB.get("confianza")=="media" and bool(dB.get("siguiente")), {"conf":dB.get("confianza"),"sig":dB.get("siguiente")})
            dC = pg.evaluate("window.pbbCorte('E-A8|5.1|68', %s)" % json.dumps({"0":"0"}))
            ok("sin 24V en ningún punto, apunta aguas arriba (alimentación)", bool(dC.get("corte")) and "aliment" in (dC["corte"].get("nota","").lower()), dC.get("corte"))
            cob = pg.evaluate("window.pbbGrafoCobertura()")
            ok("la cobertura es honesta sobre lo que falta para el 99%", isinstance(cob.get("nota"), str) and "99" in cob["nota"], (cob.get("nota") or "")[:40])
            loc = pg.evaluate("""(()=>{window.pbbRedVista();const box=[...document.querySelectorAll('.rsLoc')].find(x=>x.getAttribute('data-k')=='E-A8|5.1|68');if(!box)return {no:1};window.pbbRedLoc(box);
              window.pbbRedMide('E-A8|5.1|68',1,'v');window.pbbRedMide('E-A8|5.1|68',2,'v');window.pbbRedMide('E-A8|5.1|68',3,'v');window.pbbRedMide('E-A8|5.1|68',4,'0');
              const t=box.querySelector('.rsLocR').textContent;try{pbbRedCierra()}catch(e){};return {t}})()""")
            ok("el localizador interactivo de la vista Red marca el corte", "H-S1" in (loc.get("t") or "") and "Corte" in (loc.get("t") or ""), (loc.get("t") or "")[:80])
            niv = pg.evaluate("window.pbbGrafo().niveles")
            ok("grafo semántico con niveles físico/funcional/lógico", niv.get("fisico",0)>0 and niv.get("funcional",0)>0 and niv.get("logico",0)>0, niv)
            cam = pg.evaluate("(()=>{const c=window.pbbGrafoCadena('E-A8|5.1|68');const a=window.pbbGrafoCamino(c[0].id,c[c.length-1].id);const r=window.pbbGrafoCamino(c[c.length-1].id,c[0].id);return a&&r?{saltos:a.saltos,inv:r.saltos,folios:a.folios.length}:null})()")
            ok("recorrido bidireccional y multipágina entre nodos del grafo", bool(cam) and cam["saltos"]>=1 and cam["inv"]==cam["saltos"] and cam["folios"]>=2, cam)
            fv = pg.evaluate("window.pbbGrafoNodo('E-V3')")
            ok("la fuente de 24 V (folio 29 transcrito del plano) está en el grafo", bool(fv) and 29 in fv.get("folios",[]) and any("E-Q30" in v["id"] for v in fv.get("vecinos",[])), fv and {"folios":fv.get("folios"),"vec":[v["id"] for v in fv.get("vecinos",[])]})
            ok("la fuente llega al común E-X68:2 (enlace con el resto del netlist)", bool(pg.evaluate("window.pbbGrafoCamino('E-V3','E-X68:2')")), None)
            ok("la fuente queda SOLDADA a la línea de seguridades (camino E-V3 → E-K0 por folios 29/36/37)", bool(pg.evaluate("window.pbbGrafoCamino('E-V3','E-K0')")), None)
            ok("la potencia (folios 9/13/31) queda soldada: camino CBTH → E-S0 → E-K0 → E-X72 → E-K1 → variador E-U1", bool(pg.evaluate("window.pbbGrafoCamino('CBTH','E-U1')")) and bool(pg.evaluate("window.pbbGrafoCamino('E-S0','E-X72')")), None)
            ok("distribución/tierras (folios 14/15/18): E-X72 reparte a E-Q40, E-X90 tierras a E-U1, y la monofásica pasa por el contactor de seguridad E-K0.1 (E-X60 → E-Q150 → E-K0.1 → E-Q4)", bool(pg.evaluate("window.pbbGrafoCamino('E-X72','E-Q40')")) and bool(pg.evaluate("window.pbbGrafoCamino('E-X90','E-U1')")) and bool(pg.evaluate("window.pbbGrafoCamino('E-X60','E-Q4')")), None)
            ok("motores (folios 26/27/32-35) trazables desde la acometida: CBTH → … → E-U1 → T-M1 (traslación), CBTH → E-K3 → H-M1 (bomba), E-Q40 → P-Q6 → C-M1 (giro cabina)", bool(pg.evaluate("window.pbbGrafoCamino('CBTH','T-M1')")) and bool(pg.evaluate("window.pbbGrafoCamino('CBTH','H-M1')")) and bool(pg.evaluate("window.pbbGrafoCamino('E-Q40','C-M1')")), None)
            ok("pupitre (folios 38/43): el lazo de setas queda en serie (seta pupitre CP-S5 → seta izda H-S3 → seta dcha H-S4 → bornero E-X61 del módulo de seguridad) y el 24 V del pupitre cuelga de la fuente (P-Q30.0 → P-Q30.2)", bool(pg.evaluate("window.pbbGrafoCamino('CP-S5','H-S4')")) and bool(pg.evaluate("window.pbbGrafoCamino('CP-S5','E-X61:8')")) and bool(pg.evaluate("window.pbbGrafoCamino('P-Q30.0','P-Q30.2')")), None)
            ok("servicio (folios 16/19/23/25/90): iluminación (E-Q10 → E-X51 → IT-E1), enchufes (E-Q13 → IT-X1), cámara (E-Q14 → P-X3) y foco (P-U3 → C-COT1) quedan en el grafo", bool(pg.evaluate("window.pbbGrafoCamino('E-Q10','IT-E1')")) and bool(pg.evaluate("window.pbbGrafoCamino('E-Q13','IT-X1')")) and bool(pg.evaluate("window.pbbGrafoCamino('E-Q14','P-X3')")) and bool(pg.evaluate("window.pbbGrafoCamino('P-U3','C-COT1')")), None)
            ok("sin errores de JavaScript en el grafo/motor", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("30 · Vista de revisión del grafo (cobertura, explorador, camino) (v1377)")
            pg = nueva(b)
            api = pg.evaluate("['pbbGrafoVista','pbbGrafoFolios','pbbGrafoBuscar','pbbGvBuscar','pbbGvNodo','pbbGvCamino'].every(f=>typeof window[f]=='function')")
            ok("la vista del grafo y sus ayudas están disponibles", api)
            v = pg.evaluate("""(()=>{window.pbbGrafoVista();const c=document.getElementById('gvCapa');
              const ab=!!c&&c.style.display=='block';const cards=c.querySelectorAll('.gvCard').length;
              const inp=c.querySelector('input');inp.value='E-V3';pbbGvBuscar(inp);const res=document.getElementById('gvRes').querySelectorAll('.gvN').length;
              pbbGvNodo('E-V3');const det=document.getElementById('gvDet').textContent.indexOf('E-Q22')>=0;
              pbbGvFija('A','E-V3');pbbGvFija('B','E-X68:2');pbbGvCamino();const cam=document.getElementById('gvCamR').textContent;
              const si=c.querySelectorAll('.gvF b.si').length,no=c.querySelectorAll('.gvF b.no').length;
              try{pbbGrafoVistaCierra()}catch(e){};return {ab,cards,res,det,cam:(cam.indexOf('E-X68:2')>=0&&cam.indexOf('saltos')>=0),si,no,cerr:c.style.display=='none'}})()""")
            ok("la vista abre con sus tarjetas y busca nodos", v.get("ab") and v.get("cards",0)>=4 and v.get("res",0)>=1, v)
            ok("el explorador muestra los vecinos de un nodo (E-V3 → E-Q22)", v.get("det") is True, v)
            ok("traza el camino eléctrico entre dos nodos (E-V3 → E-X68:2)", v.get("cam") is True, v)
            ok("la cobertura de folios distingue presentes y ausentes", v.get("si",0)>=30 and v.get("no",0)>=1 and (v["si"]+v["no"])==97, {"si":v.get("si"),"no":v.get("no")})
            ok("la vista del grafo cierra", v.get("cerr") is True, v)
            ok("sin errores de JavaScript en la vista del grafo", not errores_js(pg), errores_js(pg)[:3])
            pg.close()

            print("31 · Plan de timbrado en campo (v1388)")
            pg = nueva(b)
            api = pg.evaluate("['pbbTimbrado','pbbTimbradoCobertura','pbbTimbradoMarca','pbbTimbradoVista','pbbTimbradoCarga','pbbTimbradoCtx'].every(f=>typeof window[f]=='function')")
            ok("el plan de timbrado y su API están disponibles", api)
            pg.evaluate("window.pbbTimbradoCarga()")
            t = pg.evaluate("""(()=>{const P=window.pbbTimbrado();const c0=window.pbbTimbradoCobertura();
              const grupos=P.map(g=>g.id).join(',');
              const seg=P.find(g=>g.id=='seg');const nCad=seg.items.filter(i=>i.origen=='cadena').length;const nRC=seg.items.filter(i=>i.origen=='RC').length;
              const rcTot=P.reduce((a,g)=>a+g.items.filter(i=>i.origen=='RC').length,0);
              const id=seg.items.find(i=>i.origen=='cadena').id;
              window.pbbTimbradoMarca(id,'ok','');const c1=window.pbbTimbradoCobertura();
              const rid=P.flatMap(g=>g.items).find(i=>i.origen=='RC').id;window.pbbTimbradoMarca(rid,'disc','prueba');
              const c2=window.pbbTimbradoCobertura();
              return {grupos,nCad,nRC,rcTot,ok0:c0.confirmados,ok1:c1.confirmados,disc:c2.discrepancias,tot:c0.total}})()""")
            ok("el plan tiene los 6 grupos de prioridad (seguridades primero)", t.get("grupos","").startswith("seg,man,pot,mot,srv,doc"), t.get("grupos"))
            ok("las 29 cadenas de seguridad entran en el grupo de seguridades", t.get("nCad")==29, t.get("nCad"))
            ok("las RC pendientes se incorporan al plan (no se obvian)", t.get("rcTot",0)>=20, t.get("rcTot"))
            ok("arranca con las cadenas ya validadas en campo como confirmadas", t.get("ok0",0)>=5, t.get("ok0"))
            ok("marcar una comprobación sube la cobertura", t.get("ok1",0)==t.get("ok0",0)+1, t)
            ok("marcar una discrepancia la contabiliza", t.get("disc",0)==1, t)
            vis = pg.evaluate("""(()=>{window.pbbTimbradoVista();const c=document.getElementById('tbCapa');
              const ab=!!c&&c.style.display=='block';const g=c.querySelectorAll('.tbG').length;const btn=c.querySelectorAll('.tbB').length;
              try{window.pbbTimbradoCierra()}catch(e){};return {ab,g,btn,cerr:c.style.display=='none'}})()""")
            ok("la vista del plan abre con sus grupos y botones y cierra", vis.get("ab") and vis.get("g",0)==6 and vis.get("btn",0)>50 and vis.get("cerr") is True, vis)
            ok("sin errores de JavaScript en el plan de timbrado", not errores_js(pg), errores_js(pg)[:3])

            # ---- Croquis del PLC (UT/terminal por canal, borneros de paso, variante J/507) ----
            cq = pg.evaluate("""(()=>{
              if(typeof plcCroquis!='function')return {err:'sin plcCroquis'};
              const mJ=window.plcCroqModelo('J'), m5=window.plcCroqModelo('507');
              plcCroquis('J');
              const c=document.getElementById('pcqCapa');
              const hJ=document.getElementById('pcqContenido').innerHTML;
              plcCroqVar('507');
              const h5=document.getElementById('pcqContenido').innerHTML;
              const r={
                nJ:mJ.n, modJ:mJ.orden.length, n5:m5.n, mod5:m5.orden.length,
                ab:c.style.display=='block',
                utJ:/class=\"pcqK k-ut\"/.test(hJ), ea8J:/E-A8/.test(hJ),
                pathJ:/pcqPath/.test(hJ), wireJ:/pcqWire\">\\s*\\d/.test(hJ), cierraPlc:(hJ.match(/nd-plc\">PLC</g)||[]).length>0,
                revj5:/revj\">rev\\.J/.test(h5), pa0_5:/P-A0/.test(h5), nota5:/Variante PBB 507/.test(h5),
                legTi:/pcqLegTi/.test(hJ), legDef:/Lógica:/.test(hJ), legEnCol:(hJ.match(/pcqLegIt/g)||[]).length
              };
              plcCroquisCierra();
              r.cerr=c.style.display=='none';
              return r;})()""")
            ok("croquis del PLC: modelo rev. J con 17 módulos y 200+ canales", cq.get("modJ")==17 and cq.get("nJ",0)>=200, cq)
            ok("croquis del PLC: variante 507 añade módulos y canales propios", cq.get("mod5",0)>cq.get("modJ",0) and cq.get("n5",0)>cq.get("nJ",0), cq)
            ok("croquis del PLC: overlay abre con UT remarcados y recorrido eléctrico", cq.get("ab") and cq.get("utJ") and cq.get("pathJ") and cq.get("ea8J"), cq)
            ok("croquis del PLC: cada recorrido lleva hilo sobre el tramo y cierra con flecha al PLC", cq.get("wireJ") and cq.get("cierraPlc"), cq)
            ok("croquis del PLC: en 507 marca los canales de la rev. J y módulos P-A0", cq.get("revj5") and cq.get("pa0_5") and cq.get("nota5"), cq)
            ok("croquis del PLC: el overlay cierra", cq.get("cerr") is True, cq)
            ok("croquis del PLC: leyenda en columna con concepto y definición técnica/lógica por color", cq.get("legTi") and cq.get("legDef") and cq.get("legEnCol")==6, cq)

            # pulsar un pin del módulo salta a la tarjeta de ese canal y la resalta
            jmp = pg.evaluate("""(()=>{
              plcCroquis('J');
              const pin=document.querySelector('#pcqCapa .pcqPin[data-jump]');
              const key=pin.getAttribute('data-jump');
              pin.dispatchEvent(new MouseEvent('click',{bubbles:true}));
              const card=document.querySelector('#pcqCapa .pcqRow[data-row=\"'+key+'\"]');
              const r={key:key, hit:!!(card&&card.classList.contains('pcqHit'))};
              plcCroquisCierra();
              return r;})()""")
            ok("croquis del PLC: al pulsar un pin del módulo salta y resalta su canal", jmp.get("hit") is True, jmp)

            # ---- Modo consulta (rol "consulta": solo el Agente) ----
            cons = pg.evaluate("""(()=>{
              const pC=consulta,pT=tecnico,pA=admin,pV=view;
              consulta=true;tecnico=false;admin=false;render();
              const app=document.getElementById('app').innerHTML;
              const navHidden=getComputedStyle(document.getElementById('nav')).display==='none';
              const viewCons=(view==='consulta');
              const before=view; try{go('new')}catch(e){} const goBloq=(view===before);
              consulta=pC;tecnico=pT;admin=pA;view=pV; render();
              const navBack=getComputedStyle(document.getElementById('nav')).display!=='none';
              return {consultaUI:/Consulta técnica/.test(app), sup:/Supervisor PBB/.test(app), libre:/Claude libre/.test(app),
                      navHidden:navHidden, viewCons:viewCons, goBloq:goBloq, navBack:navBack};})()""")
            ok("modo consulta: pantalla de solo Agente (Supervisor PBB + Claude libre)", cons.get("consultaUI") and cons.get("sup") and cons.get("libre"), cons)
            ok("modo consulta: oculta la navegación y bloquea ir a otras vistas", cons.get("navHidden") and cons.get("viewCons") and cons.get("goBloq"), cons)
            ok("modo consulta: al salir del modo se restaura la navegación normal", cons.get("navBack") is True, cons)
            qb = pg.evaluate("""(()=>{const mk=oc=>{const b=document.createElement('button');b.className='qtst';b.setAttribute('onclick',oc);document.body.appendChild(b);return b};
              const bs=['examen()','pbbRelevo()','pbbEtiquetasQR()','pbbErrores()'].map(mk);const keep=mk('abreAgente()');
              document.body.classList.add('pbbconsulta');
              const ocultos=bs.every(b=>getComputedStyle(b).display==='none');const visible=getComputedStyle(keep).display!=='none';
              document.body.classList.remove('pbbconsulta');[...bs,keep].forEach(b=>b.remove());
              return {ocultos:ocultos,visible:visible};})()""")
            ok("modo consulta: oculta Examen, Relevo, Etiquetas QR y Errores de la barra lateral", qb.get("ocultos") is True, qb)
            ok("modo consulta: no oculta otros botones (p. ej. el agente)", qb.get("visible") is True, qb)

            # «Nuevo chat» y «Claude libre» borran el chat anterior y empiezan uno nuevo
            nc = pg.evaluate("""(()=>{const log=document.getElementById('pbb-agent-log');if(!log)return {nolog:true};
              const nb=document.getElementById('pbb-agent-new-case');const lb=document.querySelector('#pbb-agent-modo button[data-m=\"libre\"]');const sb2=document.querySelector('#pbb-agent-modo button[data-m=\"sup\"]');
              if(!nb||!lb||!sb2)return {nobtns:true};
              const ensucia=()=>{['hola que pasa','respuesta del agente'].forEach((t,i)=>{const d=document.createElement('div');d.className='pbb-agent-msg '+(i?'pbb-agent-ai':'pbb-agent-user');d.textContent=t;log.appendChild(d)})};
              ensucia();const antes=log.querySelectorAll('.pbb-agent-user').length;
              nb.click();
              const trasNuevo=log.querySelectorAll('.pbb-agent-user').length;const soloBienv=log.children.length===1;
              ensucia();lb.click();
              const trasLibre=log.querySelectorAll('.pbb-agent-user').length;const libreWel=/Claude libre/i.test(log.textContent);
              sb2.click();/* deja el estado como estaba */
              return {antes:antes, trasNuevo:trasNuevo, soloBienv:soloBienv, trasLibre:trasLibre, libreWel:libreWel};})()""")
            ok("agente: «Nuevo chat» borra el chat anterior y deja solo la bienvenida", nc.get("antes",0)>0 and nc.get("trasNuevo")==0 and nc.get("soloBienv") is True, nc)
            ok("agente: «Claude libre» empieza chat nuevo, sin el chat anterior", nc.get("trasLibre")==0 and nc.get("libreWel") is True, nc)

            # ---- Agente · simulación de FUNCIONAMIENTO de la guía de campo, nunca un puente (v1428) ----
            sim = pg.evaluate("""(()=>{const H=m=>window.agSimGuiaHTML?window.agSimGuiaHTML(m):'';return {
              esBrazo: !!(window.agEsSim&&window.agEsSim('Saca el dibujo de la simulación del brazo')),
              esPuente: !!(window.agEsSim&&window.agEsSim('dame el puente de las bandas de ruedas')),
              hBrazo:/data-sim=\"brazo\"/.test(H('simulación del brazo')),
              hAlmena:/data-sim=\"almena\"/.test(H('como funciona el giro de ruedas')),
              hM400:/data-sim=\"m400\"/.test(H('simulación del recogedor de 400 Hz')),
              hBordes:/Bordes de seguridad de ruedas/.test(H('funcionamiento de los bordes de ruedas')),
              hCapota:/Capota/.test(H('simulación de la capota')),
              hHidr:/data-sim=\"hidr/.test(H('funcionamiento de la hidraulica')),
              hPuenteVacio:(H('dame el puente de las bandas de ruedas'))===''};})()""")
            ok("agente: pedir simulación/movimiento/funcionamiento es simulación, no puente", sim.get("esBrazo") and not sim.get("esPuente"), sim)
            ok("agente: mapea cada componente a su simulación de la guía (brazo, almena, 400 Hz, bordes, capota, hidráulica)",
               all(sim.get(k) for k in ("hBrazo","hAlmena","hM400","hBordes","hCapota","hHidr")), sim)
            ok("agente: ante un puente no saca simulación (sigue el camino de puente)", sim.get("hPuenteVacio") is True, sim)
            pg.evaluate("""(()=>{const mk=(id,m)=>{const w=document.createElement('div');w.id=id;w.innerHTML=window.agSimGuiaHTML(m);document.body.appendChild(w);try{window.agSimGuiaMonta(w)}catch(e){}};
              mk('simtest','simulación del brazo');mk('simtest2','simulación del recogedor de 400 Hz');mk('simtest3','simulación de la capota');
              const w=document.createElement('div');w.id='simtest4';w.innerHTML=window.agSimGuiaHTML('funcionamiento de los bordes de ruedas');document.body.appendChild(w);})()""")
            time.sleep(1.6)
            mnt = pg.evaluate("""(()=>{return {brazo:!!document.querySelector('#simtest svg'),
              m400:!!document.querySelector('#simtest2 .m4sim svg'),
              capota:!!(document.querySelector('#simtest3 #capSim')||document.querySelector('#simtest3 svg')),
              bordes:!!document.querySelector('#simtest4 .brcro')};})()""")
            pg.evaluate("['simtest','simtest2','simtest3','simtest4'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});0")
            ok("agente: la simulación del brazo se monta en el chat (SVG)", mnt.get("brazo") is True, mnt)
            ok("agente: el recogedor 400 Hz y la capota se montan en el chat", mnt.get("m400") and mnt.get("capota"), mnt)
            ok("agente: los bordes de ruedas se montan en el chat (croquis de la guía)", mnt.get("bordes") is True, mnt)

            # tocar el dibujo de la simulación lo abre a pantalla completa (zoom/pellizco) y se cierra
            pg.evaluate("""(()=>{const w=document.createElement('div');w.id='simz';w.className='agsimg';w.innerHTML=window.agSimGuiaHTML('simulación del brazo');document.body.appendChild(w);try{window.agSimGuiaMonta(w)}catch(e){}})()""")
            time.sleep(1.2)
            zres = pg.evaluate("""(()=>{const svg=document.querySelector('#simz svg');if(!svg)return {nosvg:true};
              svg.dispatchEvent(new MouseEvent('click',{bubbles:true}));
              const o=document.getElementById('agzCapa');const abierto=!!o,clon=!!(o&&o.querySelector('.agzWrap svg'));
              const bg=o?getComputedStyle(o.querySelector('.agzWrap')).backgroundColor:'';
              const solido=!!bg&&!/rgba\\(0,\\s*0,\\s*0,\\s*0\\)|transparent/i.test(bg);
              if(o){const x=o.querySelector('.agzx');if(x)x.click();}
              const cerrado=!document.getElementById('agzCapa');
              const z=document.getElementById('simz');if(z)z.remove();
              return {abierto:abierto,clon:clon,cerrado:cerrado,bg:bg,solido:solido};})()""")
            ok("agente: tocar el dibujo de la simulación lo abre a pantalla completa (clon SVG)", zres.get("abierto") and zres.get("clon"), zres)
            ok("agente: el visor usa el fondo real de la tarjeta (no sale en negro)", zres.get("solido") is True, zres)
            ok("agente: el visor a pantalla completa se cierra con ✕", zres.get("cerrado") is True, zres)
            ok("croquis del PLC: sin errores de JavaScript", not errores_js(pg), errores_js(pg)[:3])
            pg.close()
            b.close()
    finally:
        srv.kill()
    sys.exit(fin())


def fin():
    mal = [r for r in RES if not r[1]]
    print(f"\n{len(RES) - len(mal)}/{len(RES)} pruebas correctas")
    return 1 if mal else 0


if __name__ == "__main__":
    main()
