#!/usr/bin/env python3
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
