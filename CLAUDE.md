# PWA TKE MAINTENANCE · PBB Barajas

## Guía de uso: documento vivo (obligatorio)
- `docs/GUIA_USO_PWA.md` es la guía de uso de la PWA, escrita para el administrador. Se mantiene viva hasta la versión final de producción.
- **Cada cambio** de pantalla, botón, flujo o lógica (filtros, orden de cajas, agente, IA…) se incorpora a la guía **en el mismo commit**:
  - Parte A: ruta de una OT, con lo que hace cada botón.
  - Parte B: complementos independientes de la ruta de una OT (importación de hojas, preventivo, SOS, planos, componentes, gestión…).
  - Parte C: lógica interna, con el archivo que hace cada cosa.
- Actualiza la línea «Última actualización» con la versión y la fecha.
- Las capturas van en `docs/img/guia-uso/`, a 600 px de ancho, en JPG, con la versión en que se tomaron en el pie. Las que faltan se marcan con 📷.
- PDF de revisión: `python3 tools/guia-uso/build_pdf.py [salida.pdf]`.

## Versión
- Cada cambio de la app sube `window.__APPV` en `index.html`, `version.json` y el `?v=` de los scripts tocados.

## Pruebas (desde v1320)
- Antes de cada commit: `python3 tests/pruebas.py` (27+ pruebas). No se sube nada en rojo.
- Cada fallo corregido añade su prueba en `tests/pruebas.py`.
- Errores reales de los móviles: tabla `pbb_errores` (menú admin → Errores). Revisarla al empezar cada sesión.
