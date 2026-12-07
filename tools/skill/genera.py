#!/usr/bin/env python3
"""Genera la skill «pbb-tke» (Claude) a partir de los datos verificados de la PWA.
Salida: skill/pbb-tke/ (carpeta) y dist/pbb-tke.skill (zip). Uso: python3 tools/skill/genera.py"""
import json, os, shutil, zipfile, datetime, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(R, 'skill', 'pbb-tke'); DIST = os.path.join(R, 'dist')
subprocess.run(['node', os.path.join(R, 'tools/agente/conocimiento.js')], stdout=open(os.path.join(R, 'docs/agente-conocimiento.json'), 'w'), check=True)
KB = json.load(open(os.path.join(R, 'docs/agente-conocimiento.json')))
hoy = datetime.date.today().strftime('%d/%m/%Y')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/references'); os.makedirs(OUT + '/scripts'); os.makedirs(OUT + '/data')
by = {}
for r in KB: by.setdefault(r['tipo'], []).append(r)

def md(nombre, titulo, intro, regs, fmt=lambda r: f"### {r['titulo']}\n{r['contenido']}\n"):
    open(f'{OUT}/references/{nombre}', 'w').write(f"# {titulo}\n\n{intro}\n\n" + "\n".join(fmt(r) for r in regs))

md('reglas.md', 'Reglas y procedimientos validados en campo (TKE Barajas)', 'Conocimiento confirmado en campo. Prioridad máxima.', by.get('regla', []))
sen = sorted(by.get('senal', []), key=lambda r: r['clave'])
md('senales-plc.md', 'Señales del PLC · recorrido borna a borna', 'Una entrada por borna de módulo PLC (clave MÓDULO|borna|folio). Comunes: +24 V hilo 189, 0 V hilo 205.', sen,
   lambda r: f"- **{r['titulo']}** — {r['contenido'].split('Recorrido borna a borna: ',1)[-1]}")
md('borneros.md', 'Borneros / regleteros', 'Cada línea: BORNERO:borna · entra · sale · función · folio.', sorted(by.get('bornero', []), key=lambda r: r['clave']))
md('componentes.md', 'Catálogo de componentes de campo', 'Si un código no aparece aquí ni en señales/borneros, no lo des por existente (p. ej. C-S4 no existe).', sorted(by.get('componente', []), key=lambda r: r['clave']),
   lambda r: f"- **{r['titulo']}** — {r['contenido']}")
md('alarmas.md', 'Alarmas, advertencias y eventos (Magelis / manual RCS)', '001-143 alarmas · 241-363 advertencias · R001-R016 puesto remoto · eventos HMI fuera del manual (estado normal).', sorted(by.get('alarma', []), key=lambda r: r['clave']),
   lambda r: f"- **{r['titulo']}** — {r['contenido']}")
md('revisiones-campo.md', 'Revisiones en campo PENDIENTES', 'Dudas entre planos sin confirmar: NO darlas por confirmadas.', by.get('revision', []))
for src, dst in [('docs/TENSIONES_24V.md', 'tensiones-24v.md'), ('docs/ADVERTENCIAS_HMI_MAGELIS.md', 'advertencias-hmi-magelis.md')]:
    p = os.path.join(R, src)
    if os.path.exists(p): shutil.copy(p, f'{OUT}/references/{dst}')
json.dump(KB, open(f'{OUT}/data/conocimiento.json', 'w'), ensure_ascii=False)
open(f'{OUT}/scripts/buscar.py', 'w').write(r'''#!/usr/bin/env python3
"""Busca en la fuente verificada PBB TKE. Uso:
  python3 buscar.py hilo 274        · recorrido de un hilo
  python3 buscar.py borna E-A2 7.1  · qué hay en una borna (módulo PLC o bornero)
  python3 buscar.py comp C-S15      · ficha de componente (y si existe)
  python3 buscar.py alarma 009      · alarma / advertencia / evento
  python3 buscar.py texto capota    · búsqueda libre"""
import json, os, re, sys
KB = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'data', 'conocimiento.json')))
def show(r, n=1800): print(f"\n[{r['tipo'].upper()}] {r['titulo']}\n{r['contenido'][:n]}")
a = sys.argv[1:]
if not a: print(__doc__); sys.exit()
k, v = a[0].lower(), [x.upper() for x in a[1:]]
if k == 'hilo':
    h = re.sub(r'\D', '', v[0]); rx = re.compile(rf'\bhilo {h}\b|\b{h} (RD|BU|BN|BK|WH|GY|GN|YE|OG|VT|PK)\b|·{h}\b')
    for r in KB:
        if 'H:' + h in r.get('identificadores', []) and r['tipo'] != 'bornero': show(r)
        elif r['tipo'] == 'bornero' and rx.search(r['contenido']):
            print(f"\n[BORNERO] {r['titulo']}"); [print(l) for l in r['contenido'].split('\n') if rx.search(l)]
elif k == 'borna':
    m, b = v[0].lstrip('+'), v[1]; hit = False
    for r in KB:
        if r['clave'].startswith(f'senal:{m}|{b}|'): show(r); hit = True
        if r['clave'] == f'bornero:{m}':
            ls = [l for l in r['contenido'].split('\n') if re.match(rf'{re.escape(m)}:{re.escape(b)}\b', l)]
            if ls: print(f"\n[BORNERO] {r['titulo']}"); [print(l) for l in ls]; hit = True
        if r['tipo'] == 'revision' and m in r.get('identificadores', []) and b in r['contenido']: show(r, 600)
    if not hit:
        rx = re.compile(rf'{re.escape(m)}:{re.escape(b)}(?![\d.])')
        for r in KB:
            if r['tipo'] == 'senal' and rx.search(r['contenido']): show(r, 900); hit = True
    if not hit: print(f'{m} {b}: sin datos en la PWA (no la des por confirmada).')
elif k == 'comp':
    c = v[0].lstrip('+'); comp = [r for r in KB if r['tipo'] == 'componente' and r.get('identificadores', [''])[0] == c]
    cab = [r for r in KB if r['tipo'] in ('senal', 'bornero') and c in r.get('identificadores', [])]
    for r in comp: show(r)
    for r in cab[:8]: show(r, 500)
    for r in [r for r in KB if r['tipo'] == 'regla' and c in r.get('identificadores', [])]: show(r, 900)
    if not comp and not cab: print(f'\n{c}: NO figura en el catálogo ni en el cableado de la PWA (no lo des por existente).')
elif k == 'alarma':
    c = re.sub(r'\D', '', v[0]).zfill(3)
    for r in KB:
        if 'AL:' + c in r.get('identificadores', []): show(r)
else:
    q = [w.lower() for w in a[1:] or a]
    sc = sorted(((sum(r['contenido'].lower().count(w) + 3 * r['titulo'].lower().count(w) for w in q), r) for r in KB), key=lambda x: -x[0])
    for s, r in sc[:8]:
        if s: show(r, 900)
''')
SK = f"""---
name: pbb-tke
description: Asistente técnico de campo para las pasarelas de embarque PBB TKE del aeropuerto de Madrid-Barajas (T4/T4S, sistema RCS). Úsalo para averías, alarmas de la Magelis, recorridos de hilos borna a borna, bornas de módulos PLC y borneros, componentes de campo, puentes provisionales, tensiones de 24 VDC y procedimientos validados en campo por TKE Barajas.
---

# PBB TKE Barajas · asistente de campo

Datos verificados de la PWA «TKE MAINTENANCE · PBB TKE Barajas» (generados el {hoy}). Respondes en castellano, como técnico
experto de TKE, a un técnico que está delante de la pasarela con el polímetro.

## Cómo trabajar
1. **Antes de dar un hilo, borna, recorrido o código, búscalo** con `scripts/buscar.py` (o leyendo el archivo de `references/`):
   - `python3 scripts/buscar.py hilo 274` · `borna E-A2 7.1` · `borna E-X51 29` · `comp C-S15` · `alarma 009` · `texto capota`
2. Prioridad de fuentes: `references/reglas.md` (confirmado en campo) > señales/borneros/componentes > tu conocimiento general.
   Lo que no esté en estos datos, dilo como «no confirmado en la PWA» y pide la medida o la foto.
3. Las entradas de `references/revisiones-campo.md` están **PENDIENTES**: nunca las des por confirmadas.
4. Una comprobación cada vez: instrumento, puntos de medida (BORNERO:borna), condición de máquina y valor esperado. Espera el resultado.

## Reglas que no se rompen
- **Final de carrera (FC) de seguridad ≠ límite de trabajo.** FC/«freno» → módulo safety amarillo (E-A8/E-A9/E-A10), caen E-K0/E-K0.1.
  Límite de trabajo → módulo de entradas verde (E-A2/E-A3/P-A6), solo corta ese sentido. «Freno» = FC activado.
- **Capota = dosel.** FC de capota **C-S15 (izquierda) / C-S16 (derecha)**. **El C-S4 NO existe.** Una avería de capota no lleva FC
  de seguridad, traslación, extensión, rotonda ni inclinación, ni puentes.
- **Puentes:** solo el procedimiento provisional de la PWA (para sacar la PBB a zona segura, en MANUAL, con compañero vigilando,
  etiqueta con nº de OT y hora, autorización del Responsable de Turno). Nunca E-A6 → E-K0/E-K0.1 ni setas. Nunca se cierra una OT con puentes.
  No ordenes puentear: indica que existe el procedimiento y sus condiciones.
- **Comunes:** +24 V de campo = hilo **189** (E-Q30.3 → E-X68:1); 0 V = hilo **205**. 24 V ± 5 % (22,8-25,2 V) es **criterio de
  mantenimiento TKE**, no tolerancia del fabricante. No midas continuidad con tensión.
- **Planos:** PBB 504 y 508 → PBB_504; 507 → su esquema (T87911031230); resto → esquema general rev. J (T87911031210).
  Distingue página PDF de folio impreso.
- **Alarmas de la Magelis:** la de FALLO es la prioritaria. 289/290/300/309 son eventos HMI de estado normal (no averías).
  «Máquina» = la pasarela, no la máquina de aire.
- Cada OT nueva es un caso independiente; los procedimientos validados sí se aplican.

## Referencias
| Archivo | Contenido |
|---|---|
| references/reglas.md | {len(by.get('regla', []))} reglas y procedimientos validados en campo |
| references/senales-plc.md | {len(by.get('senal', []))} señales del PLC con recorrido borna a borna |
| references/borneros.md | {len(by.get('bornero', []))} borneros con todas sus bornas |
| references/componentes.md | {len(by.get('componente', []))} componentes de campo |
| references/alarmas.md | {len(by.get('alarma', []))} alarmas, advertencias y eventos |
| references/revisiones-campo.md | revisiones en campo pendientes |
| references/tensiones-24v.md | hilos de 24 VDC / 0 VDC y puntos de medida |
| references/advertencias-hmi-magelis.md | eventos de la Magelis fuera del manual |

## Formato de respuesta
Breve y de campo: **Primera actuación**, **Diagnóstico paso a paso** (Elemento · Medida · Correcto → · Incorrecto →),
**Reparación** y **Comprobación final**. Cita «PWA · …» con módulo, borna, hilo y folio. Sin inventar referencias.
"""
open(f'{OUT}/SKILL.md', 'w').write(SK)
os.makedirs(DIST, exist_ok=True); z = os.path.join(DIST, 'pbb-tke.skill')
if os.path.exists(z): os.remove(z)
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as f:
    for base, _, files in os.walk(OUT):
        for n in files:
            p = os.path.join(base, n); f.write(p, os.path.join('pbb-tke', os.path.relpath(p, OUT)))
print(z, os.path.getsize(z), 'bytes')
